/*
 * GreenSkill browser probe: counts resource-relevant work in a page so a scripted interaction
 * can be measured before and after an optimization with the same command.
 *
 * Load it before any page script, for example with Playwright:
 *   await page.addInitScript({ path: '.claude/skills/greenskill-analyser/scripts/browser-probe.js' });
 * then drive the interaction and read the counters:
 *   await page.evaluate(() => window.__greenskill.reset());
 *   ... clicks ...
 *   const counts = await page.evaluate(() => window.__greenskill.snapshot());
 *
 * What it counts (all since the last reset):
 * - React: commits and component renders. It registers a minimal React DevTools hook and,
 *   on each commit, counts class, function, forwardRef and memo fibers that mounted or carry the
 *   PerformedWork flag. React DevTools uses the same signal to highlight renders. Subtrees that
 *   React reused without rendering are skipped. Works with production builds; relies on React
 *   internals (fiber tags, flag bit 1), stable since React 16 but not a public API.
 * - Web Storage: setItem/getItem/removeItem calls and characters written (key + value).
 * - Timers: setInterval/setTimeout/requestAnimationFrame calls and intervals still active.
 * - Event listeners: addEventListener/removeEventListener calls.
 * - Network: fetch and XMLHttpRequest calls.
 *
 * It only observes: every wrapper calls the original API with the same arguments.
 * Measurement tooling only. Never ship it in application code.
 */
(() => {
  if (window.__greenskill) return;

  // React fiber tags: Function 0, Class 1, ForwardRef 11, SimpleMemo 15. A Memo (14) wrapper is
  // left out: its inner component has its own fiber, which is counted.
  const COMPONENT_TAGS = new Set([0, 1, 11, 15]);
  // HostComponent 5, HostText 6, HostHoistable 26, HostSingleton 27.
  const HOST_TAGS = new Set([5, 6, 26, 27]);
  const PERFORMED_WORK = 1;
  // Keep the probe itself bounded: host nodes are only needed for `touched()`.
  const MAX_HOSTS = 20000;

  const counts = {};
  let hosts = [];
  const activeIntervals = new Set();

  function reset() {
    Object.assign(counts, {
      reactCommits: 0,
      reactRenders: 0,
      storageSetItem: 0,
      storageGetItem: 0,
      storageRemoveItem: 0,
      storageCharsWritten: 0,
      setIntervalCalls: 0,
      setTimeoutCalls: 0,
      requestAnimationFrameCalls: 0,
      addEventListenerCalls: 0,
      removeEventListenerCalls: 0,
      fetchCalls: 0,
      xhrCalls: 0,
    });
    hosts = [];
  }
  reset();

  // --- React renders -------------------------------------------------------------------------
  function hostOf(fiber) {
    for (let node = fiber; node; node = node.child) {
      if (HOST_TAGS.has(node.tag)) return node.stateNode;
    }
    return null;
  }

  function countCommit(rootFiber) {
    const stack = [[rootFiber, false]];
    while (stack.length > 0) {
      const [fiber, parentMounting] = stack.pop();
      const previous = fiber.alternate;
      const mounting = parentMounting || previous === null;
      if (COMPONENT_TAGS.has(fiber.tag) && (mounting || (fiber.flags & PERFORMED_WORK) !== 0)) {
        counts.reactRenders += 1;
        if (hosts.length < MAX_HOSTS) hosts.push(hostOf(fiber));
      }
      // Same child pointer as the previous tree: React skipped this whole subtree.
      if (!mounting && fiber.child === previous.child) continue;
      for (let child = fiber.child; child; child = child.sibling) stack.push([child, mounting]);
    }
  }

  if (!window.__REACT_DEVTOOLS_GLOBAL_HOOK__) {
    const renderers = new Map();
    window.__REACT_DEVTOOLS_GLOBAL_HOOK__ = {
      renderers,
      supportsFiber: true,
      inject(renderer) {
        const id = renderers.size + 1;
        renderers.set(id, renderer);
        return id;
      },
      onCommitFiberRoot(_id, root) {
        counts.reactCommits += 1;
        try {
          countCommit(root.current);
        } catch {
          // Never break the page under measurement.
        }
      },
      onCommitFiberUnmount() {},
      onPostCommitFiberRoot() {},
      checkDCE() {},
    };
  }

  // --- Web Storage ---------------------------------------------------------------------------
  const storageProto = Storage.prototype;
  const { setItem, getItem, removeItem } = storageProto;
  storageProto.setItem = function (key, value) {
    counts.storageSetItem += 1;
    counts.storageCharsWritten += String(key).length + String(value).length;
    return setItem.call(this, key, value);
  };
  storageProto.getItem = function (key) {
    counts.storageGetItem += 1;
    return getItem.call(this, key);
  };
  storageProto.removeItem = function (key) {
    counts.storageRemoveItem += 1;
    return removeItem.call(this, key);
  };

  // --- Timers --------------------------------------------------------------------------------
  const { setInterval, clearInterval, setTimeout, requestAnimationFrame } = window;
  window.setInterval = function (...args) {
    counts.setIntervalCalls += 1;
    const id = setInterval.apply(window, args);
    activeIntervals.add(id);
    return id;
  };
  window.clearInterval = function (id) {
    activeIntervals.delete(id);
    return clearInterval.call(window, id);
  };
  window.setTimeout = function (...args) {
    counts.setTimeoutCalls += 1;
    return setTimeout.apply(window, args);
  };
  window.requestAnimationFrame = function (callback) {
    counts.requestAnimationFrameCalls += 1;
    return requestAnimationFrame.call(window, callback);
  };

  // --- Event listeners -----------------------------------------------------------------------
  const { addEventListener, removeEventListener } = EventTarget.prototype;
  EventTarget.prototype.addEventListener = function (...args) {
    counts.addEventListenerCalls += 1;
    return addEventListener.apply(this, args);
  };
  EventTarget.prototype.removeEventListener = function (...args) {
    counts.removeEventListenerCalls += 1;
    return removeEventListener.apply(this, args);
  };

  // --- Network -------------------------------------------------------------------------------
  if (typeof window.fetch === 'function') {
    const { fetch } = window;
    window.fetch = function (...args) {
      counts.fetchCalls += 1;
      return fetch.apply(window, args);
    };
  }
  const { open } = XMLHttpRequest.prototype;
  XMLHttpRequest.prototype.open = function (...args) {
    counts.xhrCalls += 1;
    return open.apply(this, args);
  };

  window.__greenskill = {
    /** Zeroes every counter, e.g. once the page is ready and before the measured interaction. */
    reset,
    /** Plain copy of the counters, plus intervals still active right now. */
    snapshot() {
      return { ...counts, activeIntervals: activeIntervals.size };
    },
    /**
     * Number of distinct elements matching `selector` that contain the host node of at least
     * one component rendered since the last reset, e.g. how many list rows re-rendered.
     */
    touched(selector) {
      const matched = new Set();
      for (const node of hosts) {
        const element = node && (node.nodeType === 1 ? node : node.parentElement);
        const match = element && element.isConnected ? element.closest(selector) : null;
        if (match) matched.add(match);
      }
      return matched.size;
    },
  };
})();

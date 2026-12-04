## 1. Fix

- [x] Close gallery panels in the same task on Escape and on the Close button, and ignore the queued native `close` event once a panel has closed.

## 2. Verify

- [x] Reproduce #61 locally. With CI settings and two workers, the e2e suite failed the keyboard journey. A logged replay showed the late `close` event closing the next panel or moving focus back.
- [x] With the fix, 16 parallel repeats of the logged replay pass, and so do two full e2e runs with CI settings, two workers and no retries.
- [x] Run lint, typecheck, unit tests, build and `npx openspec validate d1-fix-panel-close-race`.

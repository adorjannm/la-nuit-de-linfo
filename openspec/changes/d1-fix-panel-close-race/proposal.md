## Why

Issue #61: main's CI went red after the merges between 00:32 and 00:34 on 4 December. A gallery panel told the room it had closed only when the browser's queued `close` event arrived. On a busy machine that event came after a fast keyboard visitor, here the e2e journeys, had already focused or opened the next station. The late event then closed the new panel or moved focus back to the previous station. Each merged PR had passed CI on its own. The heavier room restyle only changed the timing.

## What Changes

- Escape and the Close button close the panel and notify the room in the same task. The room then returns focus to the station.
- A panel that has already closed ignores the queued `close` event when it arrives. Other native closes, such as the strategy form's `method="dialog"` submit, still close the panel as before.

## Capabilities

### New Capabilities

None.

### Modified Capabilities

- `gallery-visit`: adds a requirement that closing a panel finishes within the visitor's action.

## Impact

One runtime file changes: `src/features/gallery/gallery-panel.tsx`, D3's room panel. Shared contracts, the store, content and tests are unchanged. The existing first-visit and two-galleries journeys cover the fix.

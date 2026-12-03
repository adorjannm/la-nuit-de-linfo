## Why

Issue #21: the museum must prove that more than one sourced gallery works through the same room template and Hall registry. Essentials content and its wiring land in #29 (D5); nothing yet verifies two real galleries together.

## What Changes

- Use The Essentials (#29) as the second sourced gallery.
- Add a focused outcome test: each saved strategy in Planet and Essentials selects that gallery's real 2046 exhibit, from the same registry the room and Hall read.
- Add a static-export browser journey: complete Planet and Essentials by keyboard with different strategies, reload, and check that both rooms keep their choice and scenario, the atrium shows 2 of 6 and the Hall stays sealed on direct entry. Runs on desktop and mobile.

## Capabilities

### New Capabilities

- `hall-integration`: real gallery content resolves consistently from room to Hall.

### Modified Capabilities

None.

## Impact

Tests and the OpenSpec change only; no runtime code beyond #29. Depends on #29 being merged first (its commits are included here). No shared contract changes.

# Design

## Context

The Planet route already supplies reviewed content to the client-side gallery shell. The shell opens the exhibit and strategy dialogs and records visits through the shared visitor store.

## Decisions

- Add a static route for the experiment and link it from the standard Planet view. An optional room renderer in the gallery shell supplies the current exhibit data and the existing dialog actions.
- Lazy-load one React Three Fiber scene from a client component. Use original geometry for the room, exhibits, and visitor. Three fixed destinations keep movement predictable across pointer and touch inputs.
- Track the selected destination and arrival in the walkthrough. Keep continuous position and camera state in the canvas. A holographic marker and a regular examine button appear when the visitor reaches a station.
- Use the entrance orbit camera before the first selection. Interpolate the camera's position and orientation from its current pose to the selected station at eye level. Later moves keep the eye-level view. Pointer drag changes the view direction while the visitor is stopped.
- Fire the curator event when the existing exhibit panel opens. Progress continues through the shell's established persistence path.

## Risks and verification

Visitors may have WebGL disabled or prefer less motion. The station controls can select an exhibit in either case. Verify the camera transition, keyboard focus restoration, and shared progress against the static export. Exercise Chromium, Firefox, and WebKit with desktop and mobile Playwright profiles.

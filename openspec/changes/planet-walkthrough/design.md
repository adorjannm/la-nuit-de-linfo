# Design

## Context

The Planet route already supplies reviewed content to the client-side gallery shell. The shell opens the exhibit and strategy dialogs and records visits through the shared visitor store.

## Decisions

- Add a static route for the experiment and link it from the standard Planet view. An optional room renderer in the gallery shell supplies the current exhibit data and the existing dialog actions.
- Lazy-load one React Three Fiber scene from a client component. Use original geometry for the room, exhibits, and visitor. Three fixed destinations keep movement predictable across pointer and touch inputs.
- Track the selected destination and arrival in the walkthrough. Keep continuous position and camera state in the canvas. A holographic marker and a regular examine button appear when the visitor reaches a station.
- Use the entrance orbit camera before the first selection. Interpolate the camera's position and orientation from its current pose to the selected station at eye level. Later moves keep the eye-level view. Pointer drag changes the view direction while the visitor is stopped.
- Fire the curator event when the existing exhibit panel opens. Progress continues through the shell's established persistence path.

## Immersive redesign

- The shell wraps the heading, progress and back link in an intro block when a room renderer is supplied. On wide screens the page is a single grid cell. The intro and the room's control dock overlay the full-bleed stage, and gradient scrims keep the text readable. Below 48rem the intro and dock return to normal flow above and below the stage.
- The stage height is `100svh` minus the site header, with a minimum so short windows still show the room. The camera keeps a constant horizontal field of view, so all three plinths stay in frame from wide desktop to portrait phone.
- Lighting uses ACES tone mapping, a procedural environment built once from drei `Lightformer` panels (no downloaded HDR files), one shadow-casting key light with a tight orthographic frustum, warm track spotlights over each plinth, emissive ceiling strips and lightboxes, and fog matched to the background. Materials are shared instances with tuned roughness and metalness, so brass and the polished floor pick up the environment.
- Budget: `frameloop="demand"`, DPR capped at 1.75, and `shadowMap.autoUpdate = false`. Shadows redraw only on frames where the avatar moves. Orbit dragging re-renders without a shadow pass. Software renderers (SwiftShader, llvmpipe, WARP under Remote Desktop) get a lite tier: no shadow map, no track spotlights, DPR 1 and a stronger hemisphere fill. Travel runs on wall-clock time, so a slow device takes larger steps and still arrives on time.
- Travel duration scales with distance at a constant walking speed. Reduced motion skips travel as before and shows a notice. The notice does not override the preference.

## Risks and verification

Visitors may have WebGL disabled or prefer less motion. The station controls can select an exhibit in either case. Verify the camera transition, keyboard focus restoration, and shared progress against the static export. Exercise Chromium, Firefox, and WebKit with desktop and mobile Playwright profiles.

## Context

The accessible Planet visit already has one shell that owns the exhibit and strategy dialogs. Spatial navigation needs to call the same actions.

## Decisions

- Lazy-load the Three Fiber canvas after hydration. The room uses gallery theme colours and reusable geometry. It renders on demand with a pixel-ratio cap.
- Keep camera targets and drag offsets in the shell. A display moves the camera to a fixed target, while the nearby exhibit control opens the shared dialog.
- Suppress click handling after a drag crosses the movement threshold. Bound yaw and pitch and snap between camera positions when reduced motion is enabled.
- Feature-detect WebGL2 and keep the station buttons available after initialization failures or loss of the rendering context.
- Emit the shared AURA exhibit event when the dialog opens in either view. If the visit completes the gallery, the completion message takes precedence. AURA already handles arrival and completion through route and progress changes.

# Tasks

## 1. Gallery integration

- [x] 1.1 Export the experimental Planet route and connect it to the shared gallery shell.
- [x] 1.2 Reuse the exhibit dialog, progress, and AURA events from the walkthrough controls.

## 2. Spatial walkthrough

- [x] 2.1 Build the original Planet room, visible walking avatar, draggable view, and arrival hologram.
- [x] 2.2 Provide accessible station controls, reduced motion, and a WebGL fallback.
- [x] 2.3 Animate the first selection into first person and keep eye-level navigation for later selections.

## 3. Verification

- [x] 3.1 Test the static-export route, desktop and touch travel, WebGL-disabled selection, and shared progress.
- [x] 3.2 Review the rendered room on desktop and mobile and run the project's checks.
- [x] 3.3 Verify the camera transition, fallback, and exhibit controls in the desktop and mobile browser matrix.

## 4. Immersive redesign

- [x] 4.1 Show a reduced-motion notice that explains instant travel when the system requests reduced motion.
- [x] 4.2 Make the stage full-bleed and viewport-tall, with the intro and control dock overlaid on wide screens and stacked on narrow ones.
- [x] 4.3 Upgrade lighting, environment, shadows, fog, ceiling and lightbox detail, and materials. Keep the camera's horizontal field of view constant.
- [x] 4.4 Enforce the rendering budget: on-demand frames, DPR cap, and shadow updates only while the avatar moves.
- [x] 4.5 Extend e2e coverage for the notice and layout, then re-run checks and review desktop and mobile renders.

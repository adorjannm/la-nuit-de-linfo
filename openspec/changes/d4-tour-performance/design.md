## Context

The same architecture repeats in every themed room. The existing kit scales a shared unit box for each detail, which saves geometry memory but still submits each visible box separately.

## Decisions

Bake the fixed box transforms into indexed geometry once at module load. Reuse that geometry across rooms and supply the material on the mesh so erased colours can still change. Keep each doorway and exhibit independently cullable. Keep labels and moving gates separate. Group timeline marks by brightness.

## Risks / Trade-offs

The renderer can submit a few extra box triangles near the edge of a batch. Verify the total draw calls at fixed camera positions and compare screenshots for visual changes.

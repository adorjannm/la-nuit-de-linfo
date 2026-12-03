## Context

Planet is the first route wired to the shell. The route passes a serializable `Gallery` to a client component. D5 owns the reviewed exhibits.

## Decisions

- Reuse the same native dialog for exhibits and the decision chamber. Native dialog behavior keeps keyboard focus inside; the shell returns focus to the control that opened it.
- Read gallery progress from the shared store after hydration. The shell opens an exhibit before recording the station and persists strategy changes only on form submission.
- Keep demo data in the gallery feature. The route can substitute the reviewed content without changing the controls.

## Risks

Demo copy must be replaced before release. The first slice validates the accessible view; D3 still needs a spatial view and coordination with D2, D4 and the content owners.

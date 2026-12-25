# Accessibility

Accessibility is built into the design-system components once, then protected by tests
that query the way a person finds things. It is not a pass at the end.

## Rules

1. **Use the design-system control, not a raw element.** The component carries the label
   association, `aria-invalid`, `aria-describedby` and focus behaviour. Wrapping a
   third-party primitive by hand silently drops them: a select wrapped in a field once
   lost its error and label wiring on every form that used it.
2. **Every control has an accessible name.** An icon button has a label. A test that
   finds a control by role and name fails when the name is missing, which is the point.
3. **Everything works with a keyboard:** reachable in a sensible order, visible focus,
   Escape closes overlays, focus returns to what opened them.
4. **A dialog traps focus while open and restores it on close,** without scrolling the
   page. Check the component does this before writing a workaround.
5. **Target size:** at least 24 by 24 CSS pixels (WCAG 2.2, 2.5.8). Aim higher for
   things people press often: text links about 28 px tall, 36 px on touch screens.
6. **Colour is never the only signal.** A status has text or an icon as well as a colour.
7. **Contrast** of at least 4.5:1 for text and 3:1 for large text and control boundaries,
   in both light and dark themes.
8. **Errors are announced and tied to their field,** and a stale error is cleared when
   its input changes, not only on success.
9. **Loading and result messages are announced** to assistive technology (a live region),
   and important results stay on the page until dismissed.
10. **Respect reduced motion.** Motion that answers an action may stay short; decorative
    motion stops.
11. **A table is a table,** with header cells; a sortable header says its sort state.
12. **Hidden content is really hidden:** not focusable and not read.

## How it is checked

- Lint rules for the mechanical part (button type, alt text, label association).
- Behaviour tests that query by role and accessible name.
- A scripted browser pass that records, per page, controls without an accessible name and
  sideways scroll at phone width.
- A person with a keyboard on the main flows before a release. No tool replaces this.

## Sources

- WCAG 2.2: <https://www.w3.org/TR/WCAG22/>
- Target Size (Minimum), 2.5.8: <https://www.w3.org/WAI/WCAG22/Understanding/target-size-minimum.html>
- Contrast (Minimum), 1.4.3: <https://www.w3.org/WAI/WCAG22/Understanding/contrast-minimum.html>
- ARIA Authoring Practices Guide: <https://www.w3.org/WAI/ARIA/apg/>
- Dialog (modal) pattern: <https://www.w3.org/WAI/ARIA/apg/patterns/dialog-modal/>
- `prefers-reduced-motion`: <https://developer.mozilla.org/en-US/docs/Web/CSS/@media/prefers-reduced-motion>

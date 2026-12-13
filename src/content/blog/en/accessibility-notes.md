---
title: Accessibility is not extra work
description: Notes from making this site keyboard-friendly, screen-reader friendly, and respectful of user preferences, plus a few easily missed details.
date: 2026-11-20
tags: [Accessibility, Frontend]
---

Many teams treat accessibility as a checklist item at the end of a project: finish the interface, then sprinkle on some aria labels. In practice it's closer to a constraint — the earlier you accept it, the clearer the design and the simpler the code.

## Keyboard first

Walking through a site with <kbd>Tab</kbd> is the cheapest usability test there is. This site does a few small things:

- A "Skip to content" link appears on the first Tab press
- Every interactive element has a visible focus ring
- The search box opens with <kbd>/</kbd>, navigates with <kbd>↑</kbd><kbd>↓</kbd>, and closes with <kbd>Esc</kbd>

Focus styles should never be wiped out with a blunt `outline: none`. A more careful approach distinguishes input methods:

```css
:focus-visible {
  outline: 2px solid currentColor;
  outline-offset: 2px;
}

/* No ring for mouse clicks, keep it for keyboard navigation */
:focus:not(:focus-visible) {
  outline: none;
}
```

## Respect system preferences

If someone enables "reduce motion" at the system level, the site's animations should calm down:

```css
@media (prefers-reduced-motion: reduce) {
  *,
  *::before,
  *::after {
    animation-duration: 0.01ms !important;
    transition-duration: 0.01ms !important;
  }
}
```

The same applies to dark mode. Follow the system by default, allow a manual override, and remember the choice in `localStorage`.

## Contrast and semantics

The body text isn't pure black; it's a warm dark gray with a contrast ratio above 7:1 against the paper-white background. Structurally, the site leans on `header`, `nav`, `main`, `article`, and `footer`, and heading levels never skip — screen readers rely on that structure.

One easily missed detail: **keep headings available to screen readers by hiding them visually rather than with `display: none`**.

```css
.visually-hidden {
  position: absolute;
  width: 1px;
  height: 1px;
  overflow: hidden;
  clip: rect(0, 0, 0, 0);
}
```

## A checklist you can copy

1. Walk through every flow using only the keyboard
2. Check that focus is always visible and in a sensible order
3. Look at the site in system dark mode and with reduced motion on
4. Verify text contrast meets WCAG AA
5. Write alt text for images and aria-label for icon-only buttons
6. Listen to the home page and one article with a screen reader (VoiceOver or NVDA)

All of that takes less than half an hour, yet it decides whether some people can finish reading your writing at all. Accessibility isn't special accommodation for a small group — any of us can be that small group at some point.

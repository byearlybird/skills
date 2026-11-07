---
name: styling-with-tailwind
description: Rules for writing Tailwind className strings in JSX. Keep classes on the element they style, join conditional classes with a helper instead of template literals or +, extract a component when styles repeat, and use theme tokens over arbitrary values. Use this whenever you write, edit or review a React/JSX/TSX component styled with Tailwind, even a small one or a one-line tweak, and especially when a class depends on a prop or state (active, selected, disabled, complete, error), when markup repeats the same utilities, or when clsx, cx, cn or values like w-[13px] come up.
license: MIT
metadata:
  author: byearlybird
---

# Tailwind

Class strings stay where they are used. When a class string needs to vary, it is
joined with a helper, never assembled with string operators. When a group of
styles always travels together, it becomes a component rather than a shared
string.

The point is that a reader looking at an element can see what it looks like
without following an indirection.

For components with several visual states, the `declaring-cva-variants` skill covers declaring
them as variants.

## Quick Reference

### 1. Class Composition (CRITICAL)

- [`composition-no-string-building`](rules/composition-no-string-building.md) - Never build class strings at the call site with template
  literals, `+`, or `join`; use a joining helper such as `cx` or `clsx`

### 2. Class Locality (HIGH)

- [`locality-inline-at-element`](rules/locality-inline-at-element.md) - Write the class string on the element it
  styles
- [`locality-no-class-constants`](rules/locality-no-class-constants.md) - Never assign a bare class string to a
  constant; repeating one across elements is fine

### 3. Theme Tokens (HIGH)

- [`tokens-prefer-scale-over-arbitrary`](rules/tokens-prefer-scale-over-arbitrary.md) - Use the closest standard token instead
  of an arbitrary value like `w-[10px]`

### 4. Component Extraction (MEDIUM)

- [`extraction-group-into-components`](rules/extraction-group-into-components.md) - Styles that always travel together
  belong to a component, not a shared string

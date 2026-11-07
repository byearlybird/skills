---
name: styling-with-tailwind
description: Tailwind class-string conventions. Use when writing or reviewing any component that carries className, when a class string is being built conditionally, or when a block of markup keeps repeating the same styles. Triggers on tasks involving Tailwind utilities, arbitrary values like w-[10px], cx or clsx, or extracting a styled component.
license: MIT
metadata:
  author: byearlybird
  version: '1.0.0'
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

## When to Apply

Reference these guidelines when:

- Writing any element that carries a `className`
- Building a class string that depends on state, a prop, or a condition
- Reviewing a component that has grown a lot of repeated utility strings
- Deciding whether to extract a styled component

## Rule Categories by Priority

| Priority | Category             | Impact   | Prefix         |
| -------- | -------------------- | -------- | -------------- |
| 1        | Class Composition    | CRITICAL | `composition-` |
| 2        | Class Locality       | HIGH     | `locality-`    |
| 3        | Theme Tokens         | HIGH     | `tokens-`      |
| 4        | Component Extraction | MEDIUM   | `extraction-`  |

## Quick Reference

### 1. Class Composition (CRITICAL)

- `composition-no-string-building` - Never build class strings at the call site with template
  literals, `+`, or `join`; use a joining helper such as `cx` or `clsx`

### 2. Class Locality (HIGH)

- `locality-inline-at-element` - Write the class string on the element it
  styles
- `locality-no-class-constants` - Never assign a bare class string to a
  constant; repeating one across elements is fine

### 3. Theme Tokens (HIGH)

- `tokens-prefer-scale-over-arbitrary` - Use the closest standard token instead
  of an arbitrary value like `w-[10px]`

### 4. Component Extraction (MEDIUM)

- `extraction-group-into-components` - Styles that always travel together
  belong to a component, not a shared string

## How to Use

Read individual rule files for detailed explanations and code examples:

```
rules/composition-no-string-building.md
rules/locality-no-class-constants.md
```

Each rule file contains:

- Brief explanation of why it matters
- Incorrect code example with explanation
- Correct code example with explanation
- Additional context and references

## Full Compiled Document

For the complete guide with all rules expanded: `AGENTS.md`

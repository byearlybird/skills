---
name: styling-with-tailwind
description: Conventions for Tailwind className strings in JSX. Covers keeping classes on the element they style, joining conditional classes with a helper, when repeated styles should become a component, and using theme tokens over arbitrary values. Use when writing, editing or reviewing React/JSX/TSX styled with Tailwind, even a one-line tweak, including when a class depends on a prop or state, when markup repeats the same utilities, or when clsx, cx, cn or values like w-[13px] come up.
license: MIT
metadata:
  author: nickrmurphy
---

# Styling with Tailwind

A reader looking at an element should see what it looks like without following
an indirection.

## Keep classes on the element

Write the class string on the element it styles. Don't move it to a constant, a
`styles` object or a function that returns it.

Repeating a class string is fine. Two elements that match today usually match by
coincidence, and a shared constant turns that into a contract: changing one
means editing both or undoing the extraction.

```tsx
// Avoid: SLOT names nothing a reader can picture.
const SLOT = "w-4 shrink-0 self-center";
<span className={cx(SLOT, "text-gray-500")} />

// Prefer
<span className="w-4 shrink-0 self-center text-gray-500" />
```

## Extract a component when copies must change together

A component keeps the structure, classes, ARIA attributes and event handlers
together. A shared string covers only the classes, so the rest drifts. Extract
when both are true:

1. The copies would have to change together, rather than happening to match.
2. You can name it. `TypePicker` names something; `Wrapper` and `StyledBox`
   don't.

## Join conditional classes with a helper

```tsx
// Avoid
<p className={`min-w-0 flex-1 ${isComplete ? "line-through" : ""}`}>{text}</p>

// Prefer
<p className={cx("min-w-0 flex-1", isComplete && "line-through")}>{text}</p>
```

- Don't build class strings with template literals, `+` or `join`. Tailwind only
  generates classes it finds whole in the source, so `` `text-${color}` ``
  produces no CSS. Map the value to complete class names instead.
- Use the helper the project already has (`cx`, `clsx`, `classnames` or `cn`),
  and don't add a second one. If there is none, write a small one rather than
  adding a dependency:

  ```ts
  export function cx(...classes: Array<string | false | null | undefined>): string {
    return classes.filter(Boolean).join(" ");
  }
  ```

- Beyond one or two independent conditions, or when classes depend on a
  combination of props, declare variants with the `declaring-cva-variants`
  skill.

## Use theme tokens, not arbitrary values

Use the closest token instead of a value like `w-[10px]` or `text-[#9a948d]`. An
arbitrary value is out of reach of theme changes, and the next reader can't tell
whether it was deliberate. A pixel or two of difference is rarely worth it. In
Tailwind v4 a spacing token almost always exists: `w-2.5` is 10px and `w-13` is
52px.

Arbitrary values are fine when no token can express them:

- Computed values: `w-[min(22.5rem,calc(100vw-2.5rem))]`
- Runtime CSS variables: `translate-x-[var(--drawer-swipe-movement-x,0px)]`
- Lists with no utility: `transition-[opacity,translate]`

Arbitrary variants, such as `data-[slot=input]:`, are selectors, so this doesn't
apply to them. If the same off-scale value keeps appearing, add it to the theme
as a named token.

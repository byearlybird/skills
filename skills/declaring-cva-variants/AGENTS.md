# cva

Conventions for class-variance-authority (cva). Every visual state of a component is declared as a cva variant, combinations go in compoundVariants, and the component's props are typed from the cva with VariantProps.

Version 1.0.0 — byearlybird

---

## Table of Contents

1. [Variants](#1-variants-critical) — **CRITICAL**
   - 1.1 [Declare State-Dependent Classes As cva Variants](#declare-state-dependent-classes-as-cva-variants)
   - 1.2 [Type Variant Props With VariantProps](#type-variant-props-with-variantprops)

---

# 1. Variants (CRITICAL)

## Declare State-Dependent Classes As cva Variants

Once a class string varies by more than a single flag, inline conditionals stop
answering the question a reader actually has: *what are all the states this
thing can be in?* A `cva` call answers it, because every variant is listed in
one place.

Prefer string unions over booleans for variant names. `status: { complete,
incomplete }` extends to a third state without touching call sites; `complete:
{ true, false }` does not, and it forces an empty `false` branch.

**Incorrect:**

```tsx
<button
  className={cx(
    "flex size-6 items-center justify-center rounded-content",
    selected ? "bg-surface text-text" : "text-text-disabled hover:text-text-muted",
  )}
/>
```

Readable at one variant, but the second and third conditions turn this into a
thicket, and nothing names the states.

**Correct:**

```tsx
const typeButton = cva("flex size-6 items-center justify-center rounded-content", {
  variants: {
    selected: {
      true: "bg-surface text-text",
      false: "text-text-disabled hover:text-text-muted",
    },
  },
});

<button className={typeButton({ selected: type === value })} />;
```

A `cva` defined at module scope is **not** a bare class constant (the
`styling-with-tailwind` skill's `locality-no-class-constants` rule). That rule bans opaque string aliases; a
`cva` is a named, typed declaration of a component's visual states, and it is
the sanctioned way to share a definition between elements.

`cva`'s `className` argument appends element-specific utilities, so the classes
unique to one element still live at that element:

```tsx
<input className={entryText({ status, className: "bg-transparent outline-none" })} />
<p className={entryText({ status, className: "cursor-text" })} />
```

When classes depend on a *combination* of variants, declare it with
`compoundVariants` rather than a condition at the call site, so the combination
is listed with the rest of the states:

```tsx
const button = cva("inline-flex items-center", {
  variants: {
    intent: { primary: "bg-accent text-on-accent", quiet: "text-text-muted" },
    size: { sm: "h-7 px-2", md: "h-9 px-3" },
  },
  compoundVariants: [{ intent: "quiet", size: "sm", className: "px-1" }],
});
```

Reference: [cva docs](https://cva.style/docs)

---

## Type Variant Props With VariantProps

A component built on a `cva` already declares its variants once, in the `cva`
call. Writing the same unions again in the props type gives them two sources of
truth: add a `size` to the `cva` and the props don't accept it, or remove one
and the props still promise it. `VariantProps<typeof x>` derives the props from
the `cva` itself, so the two cannot disagree.

**Incorrect:**

```tsx
const button = cva("inline-flex items-center rounded-content", {
  variants: {
    intent: { primary: "bg-accent text-on-accent", quiet: "text-text-muted" },
    size: { sm: "h-7 px-2 text-label", md: "h-9 px-3 text-body" },
  },
});

type ButtonProps = ComponentProps<"button"> & {
  intent?: "primary" | "quiet";
  size?: "sm" | "md";
};
```

The unions repeat the `cva` by hand, and nothing fails when they stop matching.

**Correct:**

```tsx
import { cva, type VariantProps } from "class-variance-authority";

const button = cva("inline-flex items-center rounded-content", {
  variants: {
    intent: { primary: "bg-accent text-on-accent", quiet: "text-text-muted" },
    size: { sm: "h-7 px-2 text-label", md: "h-9 px-3 text-body" },
  },
  defaultVariants: { intent: "primary", size: "md" },
});

type ButtonProps = ComponentProps<"button"> & VariantProps<typeof button>;

export function Button({ intent, size, className, ...props }: ButtonProps) {
  return <button className={button({ intent, size, className })} {...props} />;
}
```

Adding a variant to the `cva` now adds the prop, with no second edit.

`VariantProps` makes every variant optional and also allows `null`, because
`cva` falls back to `defaultVariants` for both. Give each variant a default so
an omitted prop still renders a deliberate state. When a caller must choose, say
so in the type instead of relying on the default:

```tsx
type BadgeProps = ComponentProps<"span"> &
  Omit<VariantProps<typeof badge>, "status"> & {
    status: NonNullable<VariantProps<typeof badge>["status"]>;
  };
```

Reference: [cva TypeScript docs](https://cva.style/docs/getting-started/typescript)

---

---
title: Type Variant Props With VariantProps
impact: HIGH
impactDescription: keeps a component's props and its cva variants from drifting apart
tags: tailwind, cva, variants, typescript, props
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

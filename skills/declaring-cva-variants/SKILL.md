---
name: declaring-cva-variants
description: Conventions for class-variance-authority (cva). Covers when to move conditional classes into cva, naming variants, compoundVariants, and typing props with VariantProps. Use when a component's Tailwind classes depend on several props or states (variant, intent, size, tone, status), when building a Button, Badge, Alert, Tag, Chip or Input with several looks, or when writing or reviewing cva, compoundVariants, defaultVariants or VariantProps.
license: MIT
metadata:
  author: nickrmurphy
---

# Declaring cva variants

One `cva` call should list every visual state a component supports, and the
component's props should be typed from it. A reader sees all the states in one
place, and the props can't promise a state that doesn't exist.

The `styling-with-tailwind` skill covers where class strings live and how to
join them.

## When to use cva

- Keep one or two independent conditions inline with the project's joining
  helper: `cx("py-1.5", isComplete && "line-through")`.
- Use `cva` beyond that, when classes depend on a combination of props, or when
  several elements share the same states.

Define it at module scope. It is a typed declaration of states, not the bare
class constant that `styling-with-tailwind` rules out.

## Example

```tsx
import { cva, type VariantProps } from "class-variance-authority";
import type { ComponentProps } from "react";

const button = cva("inline-flex items-center rounded-md", {
  variants: {
    intent: { primary: "bg-blue-600 text-white", quiet: "text-gray-600" },
    size: { sm: "h-7 px-2", md: "h-9 px-3" },
  },
  compoundVariants: [{ intent: "primary", size: "md", className: "shadow-sm" }],
  defaultVariants: { intent: "primary", size: "md" },
});

type ButtonProps = ComponentProps<"button"> & VariantProps<typeof button>;

export function Button({ intent, size, className, ...props }: ButtonProps) {
  return <button className={button({ intent, size, className })} {...props} />;
}
```

Use the project's own theme tokens in place of these colors.

## Variants

- Name the states with strings: `status: { complete, incomplete }`, not
  `isComplete: { true, false }`. A third state can then be added without
  changing call sites. Use a boolean only for something that can never have a
  third state, such as `disabled`.
- Put classes that depend on a combination in `compoundVariants`, not in a
  condition at the call site.
- Don't override one variant's class from another. `cva` only joins strings, and
  Tailwind's stylesheet order picks the winner, not the order in `className`. A
  `px-1` added after `px-2` does nothing. Let a compound variant, or a
  `className` passed by a caller, set only properties that nothing else sets,
  unless the project merges classes with `tailwind-merge`.

## Props

- Derive props with `VariantProps<typeof button>`. A hand-written union is a
  second source of truth, and nothing fails when the two disagree.
- Give each variant a default, because `VariantProps` makes them all optional.
  Passing `null` skips the default and applies no class for that variant.
- When the caller must choose, leave out the default and require it in the type:

  ```tsx
  type BadgeVariants = VariantProps<typeof badge>;

  type BadgeProps = ComponentProps<"span"> &
    Omit<BadgeVariants, "status"> & { status: NonNullable<BadgeVariants["status"]> };
  ```

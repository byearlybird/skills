---
name: declaring-cva-variants
description: Rules for class-variance-authority (cva). Declare every visual state of a component as a cva variant, combinations in compoundVariants, and type the props with VariantProps instead of hand-written unions. Use this whenever a component's Tailwind classes change with a prop such as variant, intent, size, tone, status or state, when building a Button, Badge, Alert, Tag, Chip or Input with several looks, or when writing or reviewing cva, compoundVariants, defaultVariants or VariantProps, even if the user never says cva.
license: MIT
metadata:
  author: byearlybird
---

# cva

When a component's classes vary by state, every state is declared in one `cva`
call, and the component's props are typed from that call. A reader looking at a
`cva` can see every state the thing supports in one place, and the props can't
promise a state the `cva` doesn't have.

Pair with the `styling-with-tailwind` skill, which covers where class strings live and how
they are joined.

## Quick Reference

### 1. Variants (CRITICAL)

- [`variants-for-state`](rules/variants-for-state.md) - Declare state-dependent classes as `cva` variants, not
  inline ternaries; combinations go in `compoundVariants`
- [`variants-props`](rules/variants-props.md) - Type a component's variant props with
  `VariantProps<typeof x>`, not hand-written unions

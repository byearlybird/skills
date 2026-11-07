---
name: declaring-cva-variants
description: Conventions for class-variance-authority (cva) variants. Use when a component's classes depend on state or props, when declaring or reviewing a cva call, or when typing a component's variant props. Triggers on tasks involving cva, variants, compoundVariants, defaultVariants, or VariantProps.
license: MIT
metadata:
  author: byearlybird
  version: '1.0.0'
---

# cva

When a component's classes vary by state, every state is declared in one `cva`
call, and the component's props are typed from that call. A reader looking at a
`cva` can see every state the thing supports in one place, and the props can't
promise a state the `cva` doesn't have.

Pair with the `styling-with-tailwind` skill, which covers where class strings live and how
they are joined.

## When to Apply

Reference these guidelines when:

- A class string depends on more than one condition, prop, or state
- Writing or reviewing a `cva` call
- Typing the props of a component built on a `cva`

## Rule Categories by Priority

| Priority | Category | Impact   | Prefix      |
| -------- | -------- | -------- | ----------- |
| 1        | Variants | CRITICAL | `variants-` |

## Quick Reference

### 1. Variants (CRITICAL)

- `variants-for-state` - Declare state-dependent classes as `cva` variants, not
  inline ternaries; combinations go in `compoundVariants`
- `variants-props` - Type a component's variant props with
  `VariantProps<typeof x>`, not hand-written unions

## How to Use

Read individual rule files for detailed explanations and code examples:

```
rules/variants-for-state.md
rules/variants-props.md
```

## Full Compiled Document

For the complete guide with all rules expanded: `AGENTS.md`

---
title: Never Assemble Class Strings With String Operators
impact: CRITICAL
impactDescription: keeps class strings greppable and free of silent duplicates
tags: tailwind, classnames, cx
---

## Never Assemble Class Strings With String Operators

Template literals, `+`, and `join` all produce class strings that cannot be
searched for. Grepping `flex-1` finds nothing when the source reads
`` `${base} flex-1` ``, so a reader auditing where a utility is used gets a
false negative. They also silently emit empty strings and doubled spaces, and
they make a conditional class impossible to see at a glance.

Use a class-joining helper: a function that takes any number of arguments,
drops falsy ones, and joins the rest. Use the one the project already has, such
as `cx` from `class-variance-authority`, `clsx`, `classnames`, or a local `cn`.
Don't add a second one alongside it.

**Incorrect:**

```tsx
<p className={`min-w-0 flex-1 py-1.5 ${complete ? "line-through" : ""}`}>{text}</p>
```

The interpolation hides `line-through` from search, and the `: ""` branch is
noise that exists only to satisfy the ternary.

**Correct:**

```tsx
<p className={cx("min-w-0 flex-1 py-1.5", complete && "line-through")}>{text}</p>;
```

Every utility is now a literal in the source, and the condition reads as a
condition.

If the project has no helper, add a small one rather than a dependency:

```ts
export function cx(...classes: Array<string | false | null | undefined>): string {
  return classes.filter(Boolean).join(" ");
}
```

Its `join` is not a violation: the rule is about assembling class strings where
they are used, and every class passed to `cx` is still a literal at the call
site.

When the same element has more than one or two conditional groups, that is the
signal to declare its variants instead, with `cva` (see the `declaring-cva-variants` skill).

Reference: [clsx](https://github.com/lukeed/clsx)

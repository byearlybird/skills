---
name: writing-typescript
description: Rules for type-safe TypeScript. Prefer unknown over any, type guards over as-casts, Result types for expected failures, string unions over enums, named exports, import type, explicit return types on exports. Use this whenever you write, convert, refactor or review .ts or .tsx code, including parsing JSON, env vars or other untrusted input, converting JavaScript to TypeScript, designing a module's exports or error handling, or choosing between enums, unions and as const. Not for plain JavaScript or runtime debugging.
license: MIT
metadata:
  author: byearlybird
---

# TypeScript Best Practices

Standards for TypeScript that lean on the compiler rather than on discipline.
Types describe what is actually known — `unknown` where nothing is, a guard
where a claim needs checking — expected failures appear in return types instead
of being thrown past their callers, and module boundaries are written out
explicitly so a package's surface is something you can read.

The aim throughout is that a mistake becomes a build error in the file that
caused it, rather than a runtime surprise in someone else's.

## Out of Scope

Don't use this skill when:

- The code is plain JavaScript with no TypeScript involved
- Debugging a runtime error — that is a debugging task, not a typing one
- The question is framework-specific; see `composing-react-components` for
  React, and `styling-with-tailwind` and `declaring-cva-variants` for class strings

## Quick Reference

### 1. Type Safety (CRITICAL)

- [`types-unknown-over-any`](rules/types-unknown-over-any.md) - Use `unknown` for values you do not know; `any`
  switches the checker off
- [`types-guards-over-assertions`](rules/types-guards-over-assertions.md) - Narrow with type guards, not `as`
- [`types-explicit-return-types`](rules/types-explicit-return-types.md) - Annotate return types on exported functions;
  let inference handle locals and React components
- [`types-const-assertions`](rules/types-const-assertions.md) - `as const` to keep literal values from widening
- [`types-string-unions-over-enums`](rules/types-string-unions-over-enums.md) - String literal unions instead of enums,
  especially numeric ones

### 2. Error Handling (HIGH)

- [`errors-result-for-expected-failure`](rules/errors-result-for-expected-failure.md) - Return a `Result` for recoverable
  failure; reserve `throw` for the exceptional
- [`errors-typed-error-classes`](rules/errors-typed-error-classes.md) - Subclass `Error` with `name`, `code`, and
  context fields; never match on message strings

### 3. Code Organization (MEDIUM)

- [`organization-one-concept-per-file`](rules/organization-one-concept-per-file.md) - Name the file after the thing it
  defines
- [`organization-explicit-exports`](rules/organization-explicit-exports.md) - List barrel exports by name; never
  `export *`
- [`organization-named-imports`](rules/organization-named-imports.md) - Named imports and exports over default ones
- [`organization-import-type`](rules/organization-import-type.md) - `import type` for type-only imports
- [`organization-module-structure`](rules/organization-module-structure.md) - Types, then constants, then implementation

### 4. Language Idioms (LOW-MEDIUM)

- [`idioms-optional-chaining`](rules/idioms-optional-chaining.md) - `?.` and `??` rather than `&&` chains and `||`
  defaults
- [`idioms-iterate-values`](rules/idioms-iterate-values.md) - `for...of` and array methods; never `for...in` on
  an array

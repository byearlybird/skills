---
name: typescript
description: Conventions for writing TypeScript in my projects. Use when writing or reviewing .ts/.tsx code.
---

# TypeScript conventions

- Enable `strict` mode. Never use `any`; prefer `unknown` and narrow it.
- Prefer `type` aliases over `interface` unless declaration merging is needed.
- Use discriminated unions over optional flags for variant data.
- Prefer named exports. Avoid default exports.
- Validate external input (network, env, files) at the boundary; trust types inside.
- Use `satisfies` to check object literals without widening them.

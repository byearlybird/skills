---
name: composing-react-components
description: React composition patterns that scale. Use when refactoring components with boolean prop proliferation, building flexible component libraries, or designing reusable APIs. Triggers on tasks involving compound components, render props, context providers, or component architecture. Includes React 19 API changes.
license: MIT
metadata:
  author: vercel
---

# React Composition Patterns

Composition patterns for building flexible, maintainable React components. Avoid
boolean prop proliferation by using compound components, lifting state, and
composing internals. These patterns make codebases easier for both humans and AI
agents to work with as they scale.

## Quick Reference

### 1. Component Architecture (HIGH)

- [`architecture-avoid-boolean-props`](rules/architecture-avoid-boolean-props.md) - Don't add boolean props to customize
  behavior; use composition
- [`architecture-compound-components`](rules/architecture-compound-components.md) - Structure complex components with shared
  context

### 2. State Management (MEDIUM)

- [`state-decouple-implementation`](rules/state-decouple-implementation.md) - Provider is the only place that knows how
  state is managed
- [`state-context-interface`](rules/state-context-interface.md) - Define generic interface with state, actions, meta
  for dependency injection
- [`state-lift-state`](rules/state-lift-state.md) - Move state into provider components for sibling access

### 3. Implementation Patterns (MEDIUM)

- [`patterns-explicit-variants`](rules/patterns-explicit-variants.md) - Create explicit variant components instead of
  boolean modes
- [`patterns-children-over-render-props`](rules/patterns-children-over-render-props.md) - Use children for composition instead
  of renderX props

### 4. React 19 APIs (MEDIUM)

> **⚠️ React 19+ only.** Skip this section if using React 18 or earlier.

- [`react19-no-forwardref`](rules/react19-no-forwardref.md) - Don't use `forwardRef`; use `use()` instead of `useContext()`

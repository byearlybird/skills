# cva

Rules for class-variance-authority (cva) variants. They exist so that the set of
states a component supports is visible in one place, and so that its props
can't drift from those states.

## Structure

- `rules/` - Individual rule files (one per rule)
  - `_sections.md` - Section metadata (titles, impacts, descriptions)
  - `_template.md` - Template for creating new rules
  - `area-description.md` - Individual rule files
- `metadata.json` - Document metadata (version, organization, abstract)
- **`AGENTS.md`** - Compiled output (generated)

## Rules

### Variants (CRITICAL)

- `variants-for-state.md` - Declare state-dependent classes as `cva` variants
- `variants-props.md` - Type variant props with `VariantProps<typeof x>`

## Core Principles

1. **Variation is declared, not assembled** — `cva` lists every state; inline
   conditions hide them
2. **One source of truth** — props are derived from the `cva`, never restated

## Creating a New Rule

1. Copy `rules/_template.md` to `rules/variants-description.md`
2. Fill in the frontmatter and content
3. Ensure you have clear examples with explanations

## Related Skills

- `styling-with-tailwind` - Where class strings live and how they are joined

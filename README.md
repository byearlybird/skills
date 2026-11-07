# byearlybird/skills

My personal library of Claude skills, in `skills/`. Each one follows the [Agent Skills spec](https://agentskills.io/specification).

## Install

With the [Vercel `skills` CLI](https://github.com/vercel-labs/skills):

```sh
npx skills add byearlybird/skills
```

## Add a skill

1. Create `skills/<name>/SKILL.md`. Its frontmatter needs `name`, matching the folder, and `description`.
2. Put any rule files in `skills/<name>/rules/` and link each one from `SKILL.md`.
3. Commit and push.

## Test

`evals/` and `.claude-plugin/plugin.json` exist only for `claude plugin eval`:

```sh
claude plugin eval . --allow-tools Write Edit
```

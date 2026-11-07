# @byearlybird/skills

My personal library of Claude skills (in `skills/`), plus a tiny CLI that copies them into a project's `.claude/skills/` so they're committed with that project. Think shadcn, but much simpler.

Requires **Node ≥20.12** and **git**. Works with npm, pnpm, Bun or Deno.

## Set up a project

```sh
npm i -D @byearlybird/skills   # or: bun add -d / pnpm add -D
npx skills init                # creates skills.json (or: npx skills init <git-url>)
```

```json
{
  "$schema": "./node_modules/@byearlybird/skills/schema.json",
  "repo": "https://github.com/byearlybird/skills.git"
}
```

Optional: `"ref"` (branch or tag; default: the repo's default branch) and `"dir"` (folder in the repo with one folder per skill; default: `"skills"`).

`repo` must be a full git URL, anything `git clone` accepts: `https://…`, `ssh://…`, `git@host:owner/repo.git`, `file://…`. Shorthands like `owner/repo` are rejected.

`$schema` gives your editor autocomplete and inline errors (VS Code, JetBrains and Zed read it). `skills` also checks the file on every run and fails with the reason.

## Use

```sh
npx skills list                  # available skills (✓ = already in this project)
npx skills add writing-typescript                # copy into .claude/skills/writing-typescript/
npx skills add styling-with-tailwind declaring-cva-variants  # several at once
npx skills add                   # pick interactively
```

- `add` always replaces the project copy with the latest version from the configured repo and ref, so it also works as "update". Local edits are overwritten, but git keeps the history.
- Every run does a shallow `git clone` into a temp folder (deleted afterwards), so you always get the latest skills without upgrading the package.

**Private repo:** nothing extra. It uses your normal git auth (SSH keys, credential helpers). Git never prompts for a password; it fails instead.

## Add a skill to the library

1. Create `skills/<name>/SKILL.md` with `name` and `description` frontmatter, plus any extra files the skill needs.
2. Commit and push. The skill is then available to `skills add <name>`.

Test cases go in `evals/<name>/<case>/` at the repo root, outside the skill, so no installer copies them. `.claude-plugin/plugin.json` makes the repo a plugin, which is what lets `claude plugin eval` load the skills and compare runs with and without them:

```sh
claude plugin eval . --allow-tools Write Edit   # all cases; add --case '<glob>' or --runs 1 to narrow
```

To add a rule to an existing skill, copy `rule-template.md` to `skills/<name>/rules/<section>-<description>.md` (the prefix is the rule's category, as in the skill's `SKILL.md` table) and list it in the skill's `SKILL.md` quick reference.

## Develop

Development uses [Bun](https://bun.sh); the published package runs on Node.

```sh
bun install
bun run dev list    # run the CLI from source, no build
bun run test        # node --test: runs on Node, the runtime users get
bun run typecheck
bun fmt             # Bun's built-in formatter (bunfig.toml: 120 columns)
bun lint            # Bun's built-in linter
bun run build       # bundles src/ and @clack/prompts into dist/cli.js (no runtime dependencies)
```

Keep `src/` free of Bun APIs: `tsconfig.json` only loads Node types, so `Bun.*` fails the typecheck.

Publish: `npm publish`. The `prepublishOnly` script checks formatting and lint, typechecks, builds, and runs the tests first. Only `dist/cli.js` and `schema.json` ship; the skills are cloned at run time.

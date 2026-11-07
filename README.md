# byearlybird/skills

My personal library of Claude skills, in `skills/`. Each one follows the [Agent Skills spec](https://agentskills.io/specification), so any installer that reads it works. These docs use the [Vercel `skills` CLI](https://github.com/vercel-labs/skills).

## Install into a project

```sh
npx skills add byearlybird/skills --list                       # show available skills
npx skills add byearlybird/skills --skill writing-typescript   # one skill
npx skills add byearlybird/skills                              # pick interactively
```

- Add `-a claude-code` to skip the agent prompt, and `--copy` to copy files instead of symlinking.
- `npx skills update` pulls the latest version. `npx skills check` exits non-zero when an update is waiting, so it works as a CI check.
- To install from a branch, tag or commit, use `https://github.com/byearlybird/skills.git#<ref>`. The lockfile keeps the ref. `byearlybird/skills@<ref>` ignores the ref and installs from `main`. Tree URLs break on branch names that contain a `/`.
- The CLI sends anonymous telemetry. Set `DISABLE_TELEMETRY=1` to turn it off.

Private forks work the same way, through your normal git auth.

## Add a skill

1. Create `skills/<name>/SKILL.md`. Its frontmatter needs `name`, matching the folder, and `description`.
2. Put anything else the skill reads beside it, such as `rules/`.
3. Commit and push.

To add a rule to an existing skill, copy `rule-template.md` to `skills/<name>/rules/<section>-<description>.md` and list it in the skill's `SKILL.md` quick reference. The prefix is the rule's category, as in the skill's `SKILL.md` table.

## Test

Test cases go in `evals/<skill>/<case>/`, in the layout `claude plugin eval` reads. They live outside the skill folders so installers don't copy them.

`.claude-plugin/plugin.json` exists only so `claude plugin eval` loads the skills. The repo isn't meant to be installed as a plugin.

```sh
claude plugin eval . --allow-tools Write Edit   # every case, with and without the skills
claude plugin eval . --allow-tools Write Edit --case 'button*' --runs 1
```

Results land in `evals/results/`, which git ignores.

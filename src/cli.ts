#!/usr/bin/env node
import { join } from "node:path";
import { parseArgs } from "node:util";
import * as p from "@clack/prompts";
import pkg from "../package.json" with { type: "json" };
import { CONFIG_FILE, DEFAULT_REPO, describeSource, initConfig, isGitUrl, loadConfig } from "./config.ts";
import { addSkills, listSkills, SKILLS_DIR } from "./commands.ts";
import { cloneLibrary, type Library } from "./fetch.ts";

const HELP = `skills: copy Claude skills from a git repo into ./${SKILLS_DIR}/

Usage:
  skills init [git-url]      Create ${CONFIG_FILE}
  skills list                Show available skills (✓ = installed here)
  skills add [name...]       Add skills (or pick interactively). Always overwrites.

Options:
  -h, --help                 Show help
  -v, --version              Show version

Needs git. Private repos use your normal git auth (SSH keys, credential helpers).`;

/** Load the config, clone the library (with a spinner), run fn, then delete the clone. */
async function withLibrary<T>(cwd: string, fn: (library: Library) => Promise<T>): Promise<T> {
  const config = await loadConfig(cwd);
  const spinner = p.spinner();
  spinner.start(`Fetching ${describeSource(config)}`);

  let library;
  try {
    library = await cloneLibrary(config);
  } catch (err) {
    spinner.error("Fetch failed");
    throw err;
  }
  spinner.stop(`Found ${library.names.length} skill${library.names.length === 1 ? "" : "s"}`);

  try {
    return await fn(library);
  } finally {
    await library.cleanup();
  }
}

async function init(cwd: string, repoArg: string | undefined) {
  let repo = repoArg;
  if (!repo && process.stdin.isTTY) {
    const answer = await p.text({
      message: "Git URL of the repo that holds your skills?",
      placeholder: DEFAULT_REPO,
      defaultValue: DEFAULT_REPO,
      validate: (v) => (!v || isGitUrl(v) ? undefined : "Use a full git URL, e.g. https://host/owner/repo.git"),
    });
    if (p.isCancel(answer)) return p.cancel("Cancelled");
    repo = answer;
  }
  repo ||= DEFAULT_REPO;
  if (!isGitUrl(repo)) throw new Error(`"${repo}" isn't a full git URL (e.g. ${DEFAULT_REPO})`);

  if (await initConfig(cwd, repo)) p.log.success(`Created ${CONFIG_FILE} (repo: ${repo})`);
  else p.log.warn(`${CONFIG_FILE} already exists, leaving it alone`);
}

function list(cwd: string) {
  return withLibrary(cwd, async (library) => {
    for (const row of await listSkills(library, cwd)) {
      console.log(`${row.installed ? "✓" : " "} ${row.name.padEnd(24)} ${row.description}`);
    }
  });
}

function add(cwd: string, names: string[]) {
  // The picker needs a terminal; fail before cloning rather than mid-prompt.
  if (names.length === 0 && !process.stdin.isTTY) {
    throw new Error("Name at least one skill (e.g. `skills add writing-typescript`); the picker needs a terminal.");
  }
  return withLibrary(cwd, async (library) => {
    let chosen = names;
    if (chosen.length === 0) {
      const rows = await listSkills(library, cwd);
      const picked = await p.multiselect({
        message: "Which skills?",
        options: rows.map((row) => ({ value: row.name, label: row.name, hint: row.description })),
        required: true,
      });
      if (p.isCancel(picked)) return p.cancel("Cancelled");
      chosen = picked;
    }

    await addSkills(library, chosen, cwd);
    for (const name of chosen) p.log.success(join(SKILLS_DIR, name) + "/");
  });
}

async function main() {
  const { values, positionals } = parseArgs({
    args: process.argv.slice(2),
    allowPositionals: true,
    options: {
      help: { type: "boolean", short: "h" },
      version: { type: "boolean", short: "v" },
    },
  });

  if (values.version) {
    return console.log(pkg.version);
  }

  const [command, ...args] = positionals;
  if (values.help || !command) return console.log(HELP);

  const cwd = process.cwd();
  switch (command) {
    case "init":
      return init(cwd, args[0]);
    case "list":
      return list(cwd);
    case "add":
      return add(cwd, args);
    default:
      throw new Error(`Unknown command "${command}". Run \`skills --help\`.`);
  }
}

main().catch((err) => {
  p.log.error(err instanceof Error ? err.message : String(err));
  process.exit(1);
});

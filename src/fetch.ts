import { execFile } from "node:child_process";
import { existsSync } from "node:fs";
import { mkdtemp, readdir, rm } from "node:fs/promises";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { promisify } from "node:util";
import { describeSource, type Config } from "./config.ts";

/** A folder on disk with one sub-folder per skill. */
export type Library = { root: string; names: string[] };

/** A library inside a temporary clone. Call cleanup() when done. */
export type ClonedLibrary = Library & { cleanup: () => Promise<void> };

const run = promisify(execFile);

/** Shallow-clone the repo into a temp folder and find its skills. */
export async function cloneLibrary(config: Config): Promise<ClonedLibrary> {
  const tmp = await mkdtemp(join(tmpdir(), "skills-"));
  const cleanup = () => rm(tmp, { recursive: true, force: true });
  try {
    await gitClone(config, tmp);
    const root = join(tmp, config.dir);
    if (!existsSync(root)) throw new Error(`${describeSource(config)} has no "${config.dir}" folder`);
    return { ...(await readLibrary(root)), cleanup };
  } catch (err) {
    await cleanup();
    throw err;
  }
}

/** Every sub-folder of root that has a SKILL.md, sorted by name. */
export async function readLibrary(root: string): Promise<Library> {
  const entries = await readdir(root, { withFileTypes: true });
  const names = entries
    .filter((e) => e.isDirectory() && existsSync(join(root, e.name, "SKILL.md")))
    .map((e) => e.name)
    .sort();
  return { root, names };
}

async function gitClone(config: Config, dest: string): Promise<void> {
  const args = ["clone", "--quiet", "--depth", "1"];
  if (config.ref) args.push("--branch", config.ref);
  args.push("--", config.repo, dest);

  try {
    // Fail instead of hanging on a password prompt; SSH keys and credential helpers still work.
    await run("git", args, { env: { ...process.env, GIT_TERMINAL_PROMPT: "0" } });
  } catch (err) {
    const e = err as NodeJS.ErrnoException & { stderr?: string };
    if (e.code === "ENOENT") throw new Error("git is required but wasn't found on your PATH", { cause: err });
    const reason = e.stderr?.trim().split("\n").pop() ?? e.message;
    throw new Error(`Could not clone ${describeSource(config)}: ${reason}`, { cause: err });
  }
}

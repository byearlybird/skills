import { readFile, writeFile } from "node:fs/promises";
import { join } from "node:path";
import schema from "../schema.json" with { type: "json" };

/** skills.json, parsed. Keep the keys in sync with schema.json (a test checks). */
export type Config = {
  /** Full git URL, e.g. "https://github.com/me/skills.git" or "git@gitlab.com:me/skills.git". */
  repo: string;
  /** Branch or tag. Undefined means the repo's default branch. */
  ref?: string;
  /** Folder in the repo that holds one folder per skill. */
  dir: string;
};

export const CONFIG_FILE = "skills.json";
export const DEFAULT_REPO = "https://github.com/byearlybird/skills.git";
const SCHEMA_PATH = "./node_modules/@byearlybird/skills/schema.json";

// The pattern lives in schema.json so editors and the CLI apply the same rule.
const GIT_URL = new RegExp(schema.properties.repo.pattern, "u");

/** A full git URL: scheme://… (https, ssh, git, file, …) or scp-style user@host:path. */
export function isGitUrl(value: string): boolean {
  return GIT_URL.test(value);
}

/** "repo" or "repo (ref)", for messages. */
export function describeSource({ repo, ref }: Config): string {
  return ref ? `${repo} (${ref})` : repo;
}

/** Read and parse skills.json from the project root. */
export async function loadConfig(cwd: string): Promise<Config> {
  const path = join(cwd, CONFIG_FILE);
  let text;
  try {
    text = await readFile(path, "utf8");
  } catch (err) {
    if ((err as NodeJS.ErrnoException).code !== "ENOENT") throw err;
    throw new Error(`No ${CONFIG_FILE} found in ${cwd}. Run \`skills init\` to create one.`, { cause: err });
  }

  let json;
  try {
    json = JSON.parse(text);
  } catch (err) {
    throw new Error(`${path} isn't valid JSON: ${(err as Error).message}`, { cause: err });
  }
  return parseConfig(json, path);
}

export function parseConfig(json: unknown, path = CONFIG_FILE): Config {
  if (typeof json !== "object" || json === null || Array.isArray(json)) {
    throw new Error(`${path} must be a JSON object, e.g. { "repo": "${DEFAULT_REPO}" }`);
  }
  const { $schema, repo, ref, dir, ...unknown } = json as Record<string, unknown>;

  const unknownKeys = Object.keys(unknown);
  if (unknownKeys.length > 0) throw new Error(`${path}: unknown key(s) ${unknownKeys.join(", ")}`);
  if (typeof repo !== "string" || !isGitUrl(repo)) {
    throw new Error(`${path}: "repo" must be a full git URL, e.g. "${DEFAULT_REPO}"`);
  }
  if (ref !== undefined && (typeof ref !== "string" || ref === "")) {
    throw new Error(`${path}: "ref" must be a branch or tag name`);
  }
  if (dir !== undefined && (typeof dir !== "string" || dir === "")) {
    throw new Error(`${path}: "dir" must be a folder path`);
  }
  return { repo, ref, dir: dir ?? "skills" };
}

export function configTemplate(repo: string): string {
  return JSON.stringify({ $schema: SCHEMA_PATH, repo }, null, 2) + "\n";
}

/** Write skills.json. Returns false (and writes nothing) if it already exists. */
export async function initConfig(cwd: string, repo: string): Promise<boolean> {
  try {
    await writeFile(join(cwd, CONFIG_FILE), configTemplate(repo), { flag: "wx" });
    return true;
  } catch (err) {
    if ((err as NodeJS.ErrnoException).code === "EEXIST") return false;
    throw err;
  }
}

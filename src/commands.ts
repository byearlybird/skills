import { existsSync } from "node:fs";
import { cp, readFile, rm } from "node:fs/promises";
import { basename, join } from "node:path";
import type { Library } from "./fetch.ts";
import { parseFrontmatter } from "./frontmatter.ts";

/** Where skills go inside a project. */
export const SKILLS_DIR = join(".claude", "skills");

export type SkillRow = { name: string; description: string; installed: boolean };

/** One row per skill: its frontmatter description and whether it's already in the project. */
export function listSkills(library: Library, cwd: string): Promise<SkillRow[]> {
  return Promise.all(
    library.names.map(async (name) => ({
      name,
      description: await skillDescription(library, name),
      installed: existsSync(join(cwd, SKILLS_DIR, name)),
    })),
  );
}

/**
 * Replace <cwd>/.claude/skills/<name>/ with the library copy. Writes nothing if any name is unknown.
 * Files and folders whose name starts with "_" (evals, authoring notes) stay in the library.
 */
export async function addSkills(library: Library, names: string[], cwd: string): Promise<void> {
  assertKnown(library, names);
  for (const name of names) {
    const dest = join(cwd, SKILLS_DIR, name);
    await rm(dest, { recursive: true, force: true });
    await cp(join(library.root, name), dest, { recursive: true, filter: (src) => !basename(src).startsWith("_") });
  }
}

/** Throw one error listing every unknown name, each with the closest known name if there is one. */
export function assertKnown(library: Library, names: string[]): void {
  const problems = names
    .filter((name) => !library.names.includes(name))
    .map((name) => {
      const suggestion = closest(name, library.names);
      return `Unknown skill "${name}"` + (suggestion ? `. Did you mean "${suggestion}"?` : "");
    });
  if (problems.length) throw new Error(problems.join("\n"));
}

async function skillDescription(library: Library, name: string): Promise<string> {
  const text = await readFile(join(library.root, name, "SKILL.md"), "utf8");
  return parseFrontmatter(text).description ?? "";
}

/** The option with the smallest edit distance, if it's close enough to be a likely typo. */
function closest(input: string, options: string[]): string | undefined {
  let best: string | undefined;
  let bestDistance = Infinity;
  for (const option of options) {
    const distance = levenshtein(input, option);
    if (distance < bestDistance) [best, bestDistance] = [option, distance];
  }
  const maxDistance = Math.max(2, Math.floor(input.length / 3));
  return bestDistance <= maxDistance ? best : undefined;
}

function levenshtein(a: string, b: string): number {
  let prev = Array.from({ length: b.length + 1 }, (_, i) => i);
  for (let i = 1; i <= a.length; i++) {
    const cur = [i];
    for (let j = 1; j <= b.length; j++) {
      const substitution = prev[j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1);
      cur[j] = Math.min(prev[j] + 1, cur[j - 1] + 1, substitution);
    }
    prev = cur;
  }
  return prev[b.length];
}

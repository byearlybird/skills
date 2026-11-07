import { after, describe, test } from "node:test";
import assert from "node:assert/strict";
import { execFileSync } from "node:child_process";
import { existsSync } from "node:fs";
import { mkdir, mkdtemp, readFile, rm, writeFile } from "node:fs/promises";
import { tmpdir } from "node:os";
import { dirname, join } from "node:path";
import { pathToFileURL } from "node:url";
import { addSkills, assertKnown, listSkills } from "../src/commands.ts";
import { configTemplate, initConfig, isGitUrl, loadConfig, parseConfig } from "../src/config.ts";
import { cloneLibrary, readLibrary } from "../src/fetch.ts";
import { parseFrontmatter } from "../src/frontmatter.ts";

const md = (name: string, desc: string) => `---\nname: ${name}\ndescription: "${desc}"\n---\n\n# ${name}\n`;

const tempDirs: string[] = [];
after(() => Promise.all(tempDirs.map((dir) => rm(dir, { recursive: true, force: true }))));

async function tmp(label: string): Promise<string> {
  const dir = await mkdtemp(join(tmpdir(), `skills-test-${label}-`));
  tempDirs.push(dir);
  return dir;
}

async function writeFiles(dir: string, files: Record<string, string>): Promise<void> {
  for (const [path, data] of Object.entries(files)) {
    await mkdir(dirname(join(dir, path)), { recursive: true });
    await writeFile(join(dir, path), data);
  }
}

/** Create a local git repo with the given files and return its file:// URL. */
async function gitRepo(files: Record<string, string>, branch = "main"): Promise<string> {
  const dir = await tmp("repo");
  await writeFiles(dir, files);
  const git = (...args: string[]) =>
    execFileSync("git", ["-c", "user.name=test", "-c", "user.email=test@example.com", ...args], {
      cwd: dir,
      stdio: "ignore",
    });
  git("init", "--quiet", "--initial-branch", branch);
  git("add", "--all");
  git("commit", "--quiet", "--message", "init");
  return pathToFileURL(dir).href;
}

const FILES = {
  "README.md": "readme",
  "skills/typescript/SKILL.md": md("typescript", "TS rules"),
  "skills/typescript/ref/extra.md": "extra",
  "skills/typescript/evals/case/prompt.md": "library only",
  "skills/typescript/ref/evals/nested.md": "copied: only the top-level evals/ is skipped",
  "skills/react/SKILL.md": md("react", "React rules"),
  "skills/broken/notes.md": "no SKILL.md here",
};

/** The FILES layout as a plain folder: the library that add and list work from. */
async function library() {
  const root = await tmp("lib");
  await writeFiles(root, FILES);
  return readLibrary(join(root, "skills"));
}

describe("readLibrary", () => {
  test("lists only folders with a SKILL.md, sorted", async () => {
    assert.deepEqual((await library()).names, ["react", "typescript"]);
  });
});

describe("cloneLibrary", () => {
  test("clones the repo and finds its skills, then cleans up", async () => {
    const cloned = await cloneLibrary({ repo: await gitRepo(FILES), dir: "skills" });
    assert.deepEqual(cloned.names, ["react", "typescript"]);
    await cloned.cleanup();
    assert.equal(existsSync(cloned.root), false);
  });

  test("respects ref and a custom dir", async () => {
    const repo = await gitRepo({ "my/skills/x/SKILL.md": md("x", "x"), "skills/y/SKILL.md": md("y", "y") }, "dev");
    const cloned = await cloneLibrary({ repo, ref: "dev", dir: "my/skills" });
    assert.deepEqual(cloned.names, ["x"]);
    await cloned.cleanup();
  });

  test("reports a missing ref or dir", async () => {
    const repo = await gitRepo(FILES);
    await assert.rejects(cloneLibrary({ repo, ref: "nope", dir: "skills" }), /Could not clone .* \(nope\)/);
    await assert.rejects(cloneLibrary({ repo, dir: "missing" }), /has no "missing" folder/);
  });
});

describe("parseFrontmatter", () => {
  test("reads keys and strips quotes", () => {
    assert.deepEqual(parseFrontmatter(md("x", "hello: world")), { name: "x", description: "hello: world" });
  });
  test("returns {} with no frontmatter", () => {
    assert.deepEqual(parseFrontmatter("# hi"), {});
  });
});

describe("config", () => {
  const repo = "https://example.com/a/b.git";
  const valid = ["https://github.com/a/b.git", "ssh://git@host/a/b.git", "git@gitlab.com:a/b.git", "file:///tmp/repo"];
  const invalid = ["a/b", "github:a/b", "", "nope"];

  test("applies defaults", () => {
    assert.deepEqual(parseConfig({ repo }), { repo, ref: undefined, dir: "skills" });
  });

  test("requires a full git URL", () => {
    for (const url of valid) assert.equal(isGitUrl(url), true, url);
    for (const url of invalid) assert.equal(isGitUrl(url), false, url);
    assert.throws(() => parseConfig({}));
    assert.throws(() => parseConfig({ repo: "a/b" }));
  });

  test("rejects unknown keys and wrong types", () => {
    assert.throws(() => parseConfig({ repo, branch: "main" }), /unknown key\(s\) branch/);
    assert.throws(() => parseConfig({ repo, ref: 1 }), /"ref"/);
    assert.throws(() => parseConfig({ repo, dir: "" }), /"dir"/);
    assert.throws(() => parseConfig([repo]), /JSON object/);
  });

  test("schema.json lists the keys the parser accepts", async () => {
    const schema = JSON.parse(await readFile(new URL("../schema.json", import.meta.url), "utf8"));
    const sample = { $schema: "x", repo, ref: "v1", dir: "my/skills" };
    assert.deepEqual(Object.keys(schema.properties), Object.keys(sample));
    assert.deepEqual(parseConfig(sample), { repo, ref: "v1", dir: "my/skills" });
  });

  test("loads skills.json from cwd", async () => {
    const cwd = await tmp("cfg");
    await writeFile(join(cwd, "skills.json"), '{ "repo": "git@host:me/lib.git", "ref": "v1", "dir": "my/skills" }');
    assert.deepEqual(await loadConfig(cwd), { repo: "git@host:me/lib.git", ref: "v1", dir: "my/skills" });
  });

  test("reports invalid JSON with the file path", async () => {
    const cwd = await tmp("badjson");
    await writeFile(join(cwd, "skills.json"), "{ repo: nope }");
    await assert.rejects(loadConfig(cwd), /skills\.json isn't valid JSON/);
  });

  test("points to init when the config is missing", async () => {
    await assert.rejects(loadConfig(await tmp("nocfg")), /skills init/);
  });

  test("init writes the template once and never overwrites", async () => {
    const cwd = await tmp("init");
    const path = join(cwd, "skills.json");
    assert.equal(await initConfig(cwd, repo), true);
    assert.equal(await readFile(path, "utf8"), configTemplate(repo));
    assert.equal(await initConfig(cwd, "https://example.com/other.git"), false);
    assert.equal(await readFile(path, "utf8"), configTemplate(repo));
  });
});

describe("add / list", () => {
  test("copies files, overwrites edits, removes stale files", async () => {
    const lib = await library();
    const cwd = await tmp("add");
    const dir = join(cwd, ".claude/skills/typescript");

    await addSkills(lib, ["typescript"], cwd);
    assert.equal(await readFile(join(dir, "ref/extra.md"), "utf8"), "extra");
    assert.equal(existsSync(join(dir, "evals")), false);
    assert.equal(existsSync(join(dir, "ref/evals/nested.md")), true);

    await writeFile(join(dir, "SKILL.md"), "local edit");
    await writeFile(join(dir, "stale.md"), "old");
    await addSkills(lib, ["typescript"], cwd);
    assert.equal(await readFile(join(dir, "SKILL.md"), "utf8"), md("typescript", "TS rules"));
    assert.equal(existsSync(join(dir, "stale.md")), false);

    assert.deepEqual(await listSkills(lib, cwd), [
      { name: "react", description: "React rules", installed: false },
      { name: "typescript", description: "TS rules", installed: true },
    ]);
  });

  test("unknown names fail with suggestions and write nothing", async () => {
    const lib = await library();
    const cwd = await tmp("unknown");
    assert.throws(() => assertKnown(lib, ["typscript", "react", "zzzzzz"]), {
      message: 'Unknown skill "typscript". Did you mean "typescript"?\nUnknown skill "zzzzzz"',
    });
    await assert.rejects(addSkills(lib, ["react", "typscript"], cwd));
    assert.equal(existsSync(join(cwd, ".claude")), false);
  });
});

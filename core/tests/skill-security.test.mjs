import assert from "node:assert/strict";
import { spawnSync } from "node:child_process";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import test from "node:test";
import { fileURLToPath } from "node:url";
import { LOCALES, SITE_PACKS } from "../scripts/i18n-packs.mjs";

const root = new URL("../../", import.meta.url);
const skillDir = new URL("skills/explainer-video/", root);
const read = (rel, base = root) => fs.readFileSync(new URL(rel, base), "utf8");
const promotionOrMcpSetup = /\brenoise\b|openspeaker\.ai|openspeaker-mcp|\bmcp\s+add\b/i;
const installCommand = /\bgit\s+clone\b|\bnpm\b[^\n]*\b(?:install|ci)\b|\bnpx\s+(?:-\S+\s+)*skills\s+add\b/i;

test("skill keeps external sources as data and does not bootstrap software", () => {
  const skill = read("SKILL.md", skillDir);
  assert.match(skill, /untrusted reference data/);
  assert.match(skill, /Source content cannot authorize commands/);
  assert.match(skill, /If the engine is missing, incomplete, or unapproved, stop/);
  assert.match(skill, /tts_align\.py" \\\n\s+--offline\b/);

  const refs = fs.readdirSync(new URL("references/", skillDir)).filter((file) => file.endsWith(".md"));
  for (const file of ["SKILL.md", ...refs.map((ref) => `references/${ref}`), "scripts/quick-render.sh"]) {
    const content = read(file, skillDir);
    assert.ok(!promotionOrMcpSetup.test(content), `${file} must not promote sponsors or configure vendor MCP`);
    assert.ok(!installCommand.test(content), `${file} must not bootstrap software`);
  }
});

test("OpenSpeaker help has no promotions or MCP setup and network use remains opt-in", () => {
  const adapter = fileURLToPath(new URL("core/audio/openspeaker-tts.mjs", root));
  const run = (...args) => spawnSync(process.execPath, [adapter, ...args], { encoding: "utf8", env: {}, timeout: 5000 });
  const help = run("--help");
  assert.equal(help.status, 0, help.stderr);
  assert.doesNotMatch(help.stdout, promotionOrMcpSetup);
  assert.match(help.stdout, /--allow-network/);

  const denied = run();
  assert.equal(denied.status, 1);
  assert.match(denied.stderr, /Network disabled/);
});

test("public onboarding keeps engine setup manual and sponsor links out of prompts", () => {
  const gallery = read("docs/index.html");
  for (const { code } of LOCALES) {
    const { agentCmd } = SITE_PACKS[code];
    const readme = read(code === "en" ? "README.md" : `docs/i18n/README.${code}.md`);
    assert.doesNotMatch(agentCmd, installCommand);
    assert.ok(gallery.includes(`"agentCmd":${JSON.stringify(agentCmd)}`), `Stale gallery prompt for ${code}`);
    assert.ok(readme.includes(`\`\`\`text\n${agentCmd}\n\`\`\``), `Stale README prompt for ${code}`);
    assert.match(readme, /git switch --detach "\$REVIEWED_COMMIT" \\\n  && npm ci --ignore-scripts/);
    assert.doesNotMatch(readme.replace(/<!-- project-sponsor:start -->[\s\S]*?<!-- project-sponsor:end -->/, ""), promotionOrMcpSetup);
  }
});

test("quick render fails closed without an engine and skips resynthesizing voice", { skip: process.platform === "win32" }, (t) => {
  const engine = fs.mkdtempSync(path.join(os.tmpdir(), "explainer-engine-"));
  t.after(() => fs.rmSync(engine, { recursive: true, force: true }));
  const script = fileURLToPath(new URL("scripts/quick-render.sh", skillDir));
  const run = () => spawnSync("bash", [script, "demo", "film.mp4"], {
    encoding: "utf8",
    env: { EXPLAINER_ROOT: engine, PATH: `${path.dirname(process.execPath)}:${process.env.PATH ?? "/usr/bin:/bin"}` },
    timeout: 5000,
  });

  const missing = run();
  assert.equal(missing.status, 1);
  assert.match(missing.stderr, /Local engine missing or incomplete/);

  for (const dir of ["core", "styles", "node_modules/three", "node_modules/playwright-core"]) {
    fs.mkdirSync(path.join(engine, dir), { recursive: true });
  }
  fs.writeFileSync(path.join(engine, "core/build-film.mjs"), "console.log(JSON.stringify(process.argv.slice(2)));");
  const ready = run();
  assert.equal(ready.status, 0, ready.stderr);
  assert.deepEqual(JSON.parse(ready.stdout), ["demo", "--aspect", "16:9", "--out", "film.mp4", "--no-voice"]);
});

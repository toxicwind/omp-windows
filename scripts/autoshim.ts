#!/usr/bin/env bun
/**
 * autoshim — auto-create Windows .cmd wrappers for every bare executable in
 * ~/.local/bin (and any bin dir) so no tool needs a manual shim. Each .cmd
 * forwards args to the real exe, so both PowerShell AND git-bash resolve the
 * tool by bare name.
 *
 * Tools that are already .cmd/.bat, or are scripts needing a specific runner
 * (estatessh.ts→bun), get a tailored wrapper. Everything else gets a generic
 * `"<exe>" %*` forwarder.
 *
 * Usage:
 *   bun autoshim.ts                 # scan ~/.local/bin, create missing .cmd shims
 *   bun autoshim.ts --all           # rebuild every shim regardless of exists
 *   bun autoshim.ts --dir <path>    # scan another bin dir
 */
import { readdirSync, existsSync, writeFileSync, unlinkSync, chmodSync } from "node:fs";
import { join, basename, extname } from "node:path";
import { homedir } from "node:os";

const args = new Set(process.argv.slice(2));
const all = args.has("--all");
const dirIdx = process.argv.indexOf("--dir");
const BIN = dirIdx >= 0 ? process.argv[dirIdx + 1] : join(homedir(), ".local", "bin");
const BIN_WIN = BIN.replace(/\//g, "\\");

const RUNNER_WIN = "C:\\ProgramData\\chocolatey\\bin\\bun.exe";

/** Tools that are .ts scripts run via bun, not raw exes. */
const BUN_SCRIPTS: Record<string, true> = {
  "estatessh.ts": true,
};

let created = 0;
let updated = 0;

for (const file of readdirSync(BIN)) {
  const name = basename(file);
  // only wrap real binaries (skip dirs, .cmd/.bat we'd manage, .sh, README)
  if (!/\.(exe|com)$/i.test(name) && !BUN_SCRIPTS[name]) continue;
  if (/\.(cmd|bat)$/i.test(name)) continue;
  if (extname(name).toLowerCase() === ".sh") continue;

  const stem = name.replace(/\.(exe|com|ts)$/i, "");
  const shim = join(BIN, `${stem}.cmd`);
  const target = `${BIN_WIN}\\${name}`;

  let body: string;
  if (BUN_SCRIPTS[name]) {
    // .ts script -> invoke bun on it (estatessh.ts etc.)
    body = `@echo off\r\n"${RUNNER_WIN}" "${BIN_WIN}\\${name}" %*\r\n`;
  } else {
    body = `@echo off\r\n"${target}" %*\r\n`;
  }

  const shouldWrite = all || !existsSync(shim);
  if (!shouldWrite) continue;

  writeFileSync(shim, body);
  chmodSync(shim, 0o755);
  if (existsSync(shim)) {
    if (all) updated++; else created++;
  }
}

// Clean up stale shims for tools that no longer exist as a real target
for (const file of readdirSync(BIN)) {
  if (!/\.cmd$/i.test(file)) continue;
  const stem = file.replace(/\.cmd$/i, "");
  const realExe = join(BIN, `${stem}.exe`);
  const realCom = join(BIN, `${stem}.com`);
  const realTs = join(BIN, `${stem}.ts`);
  const source = all ? `${BIN_WIN}\\${stem}.exe` : null;
  if (!existsSync(realExe) && !existsSync(realCom) && !existsSync(realTs)) {
    // don't delete known bespoke runners (estatessh.cmd kept)
    if (stem !== "estatessh") { unlinkSync(file); console.log(`[autoshim] removed stale ${file}`); }
  }
}

console.log(`[autoshim] ${BIN}: created=${created} updated=${updated}`);
console.log(`[autoshim] shims in ${BIN} now:`);
for (const f of readdirSync(BIN)) {
  if (/\.cmd$/i.test(f)) console.log(`   ${f}`);
}
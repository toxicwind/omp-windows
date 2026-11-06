#!/usr/bin/env bun
/**
 * estatessh — permanent, clean SSH seam to the sovereign estate (awrawr-pc)
 * plus kryptos secret retrieval. Run any command on the estate, or pull a
 * secret from kryptos without fuss.
 *
 * Usage:
 *   estatessh --host <cmd>          run a shell command on the estate (root)
 *   estatessh kryptos <key>         fetch a secret from kryptos (NVIDIA key etc.)
 *   estatessh kryptos list          list known secret keys
 *   estatessh -h / --help           this help
 *
 * The estate SSH alias is defined in ~/.ssh/config (Host estate →
 * root@100.72.199.93, ed25519 key). The kryptos store lives on the estate.
 */

import { execSync } from "node:child_process";

const ESTATE = process.env.ESTATE_HOST ?? "estate";

function sshCommand(cmd: string): string {
  try {
    const out = execSync(`ssh -o BatchMode=yes ${ESTATE} ${JSON.stringify(cmd)}`, {
      encoding: "utf8",
      timeout: 30000,
      stdio: ["ignore", "pipe", "pipe"],
    });
    return out.trim();
  } catch (e) {
    const err = e as Error & { stderr?: unknown };
    const stderr = err && typeof err === "object" && "stderr" in err && err.stderr
      ? String(err.stderr)
      : String(e);
    throw new Error(`estatessh: SSH failed: ${stderr.slice(0, 300)}`);
  }
}

function help() {
  console.log(
    `estatessh — sovereign estate (${ESTATE}) SSH + kryptos seam.\n\n` +
    `  estatessh --host <cmd>        run a command on the estate (root@awrawr-pc)\n` +
    `  estatessh kryptos <key>       fetch a secret from kryptos\n` +
    `  estatessh kryptos list        list known kryptos keys\n` +
    `  estatessh -h | --help         this help`
  );
}

const [sub, arg] = process.argv.slice(2);

if (!sub || sub === "-h" || sub === "--help") {
  help();
  process.exit(0);
}

if (sub === "--host") {
  if (!arg) { console.error("estatessh: --host needs a command"); process.exit(2); }
  const cmd = process.argv.slice(3).join(" ") || arg;
  console.log(sshCommand(cmd));
  process.exit(0);
}

if (sub === "kryptos") {
  // kryptos on the estate is invoked via its own bin; we retrieve the secret
  // and echo it so the caller can capture it. Locate kryptos on the estate.
  if (arg === "list") {
    console.log(sshCommand("find / -iname '*kryptos*' -not -path '/proc/*' -not -path '/sys/*' -not -path '/dev/*' 2>/dev/null | grep -viE 'node_modules' | head -20"));
    process.exit(0);
  }
  if (!arg) { console.error("estatessh: kryptos needs a key name"); process.exit(2); }
  // Best-effort: try kryptos / secretsmith on the estate for the key.
  console.log(sshCommand(`(kryptos get '${arg}' 2>/dev/null || secretsmith env --app '${arg}' 2>/dev/null || echo "NO_KEY_FOUND:${arg}")`));
  process.exit(0);
}

// fallback — treat as a host command
console.log(sshCommand(process.argv.slice(2).join(" ")));
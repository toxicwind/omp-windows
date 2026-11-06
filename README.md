# omp-windows

Backup and reference for the Windows/tooling/omp "weirdness" on the sovereign
machine. Everything that isn't obvious or portable, captured so a fresh box
(or a confused agent) can bootstrap without rediscovering the hacks.

> **Sovereign doctrine:** nothing here is locked. Edit anything; this repo
> exists so the route is permanent, not sacred.

## Layout

```
tooling/           .cmd autoshims (ffs, estatessh, ast-grep, sg, hashline, …)
scripts/           autoshim.ts, orchestrator.ts, bootstrapper.mjs, …
config/
  omp/             ~/.omp/agent/{config.yml, mcp.json}  (API keys redacted)
  ssh/             ~/.ssh/config (estate alias)
skills/            work-in-progress
docs/              one doc per weirdness
```

## The big picture

This Windows box runs **omp** (the coding agent) on **git-bash**, with a fleet
of home-grown tools and MCP servers. The recurring pain: Windows + bash +
subprocesses fight over PATH, wrappers, line endings, and interactive prompts.
These docs capture the working seams.

## Read these (in order)

1. [docs/AUTOSHIMS.md](docs/AUTOSHIMS.md) — why every tool needs a `.cmd`
   shim and the generator that makes them.
2. [docs/GITBASH-BOOTSTRAP.md](docs/GITBASH-BOOTSTRAP.md) — how omp invokes
   bash (`-l -c`), why `.bashrc` loads, and how `PI_SHELL_PREFIX` sources the
   toolkit on every command.
3. [docs/ESTATESSH.md](docs/ESTATESSH.md) — the permanent SSH seam to the
   estate (awrawr-pc) + kryptos.
4. [docs/DESKTOP-MCP.md](docs/DESKTOP-MCP.md) — the Windows desktop-control MCP,
   banner suppression, and gate-enabling.
5. [docs/ABLETON.md](docs/ABLETON.md) — AbletonOSC + Ableton MCP (104 tools) +
   the one manual step.
6. [docs/GATEHOUSE-DOORBELL.md](docs/GATEHOUSE-DOORBELL.md) — the tailscale
   Host-header 403 fix (Bun fetch CAN override Host, Node can't).
7. [docs/NIM-PROVIDER.md](docs/NIM-PROVIDER.md) — nim-omnibus → omp provider,
   correct context/max tokens from NVIDIA model cards.
8. [docs/TOOL-BANS.md](docs/TOOL-BANS.md) — head/tail/grep bans in omp bash.
9. [docs/HEADLESS.md](docs/HEADLESS.md) — every command must be non-interactive.

## Current MCP servers (config/omp/mcp.json)

| name   | transport | purpose |
|--------|-----------|---------|
| gatehouse | http estate:25127 | estate MCP proxy (Host: localhost:25127) |
| doorbell  | http estate:25127 | same, via Host localhost (doorbell node offline) |
| ableton   | stdio | Go Ableton MCP, 104 tools |
| desktop   | stdio (python launcher) | Windows desktop control (mouse/key/window) |

## Quick reference

```bash
bun autoshim.ts --all       # rebuild all .cmd shims in ~/.local/bin
estatessh --host "echo hi"  # SSH to estate (root@awrawr-pc)
estatessh kryptos list      # list kryptos keys on estate
bun bootstrapper.mjs        # ALWAYS force-restart the dev loop (visible window)
ffs grep 'fn main'          # fast code-aware search
```

> Keys line-endings note: this repo is pinned to LF via `.gitattributes`.
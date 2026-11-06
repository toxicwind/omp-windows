# scripts/

One-shot + persistent scripts that make the machine behave. Each is
self-contained and documented.

## `autoshim.ts`

Windows auto-shim generator. Scans a bin dir (default `~/.local/bin`) and
creates a `.cmd` sibling for every `.exe`/`.com`, and a bun-invoking `.cmd`
for every `.ts` script. Regenerator for the shims in `tools/bin/`.

```bash
bun autoshim.ts            # create missing shims
bun autoshim.ts --all      # rebuild all
bun autoshim.ts --dir <p>  # scan another dir
```
→ [docs/AUTOSHIMS.md](../docs/AUTOSHIMS.md)

## `orchestrator.ts`

Steady-state supervisor for the serum dev loop: adopt-or-start **head**
(`:3000`), **browser** (`:9222`), **kit** (`:25229`); one restart-then-
stay-down watchdog. Prefer `bootstrapper.mjs` to launch.

```bash
bun orchestrator.ts             # adopt-or-start all
bun orchestrator.ts --no-kit
```

## `bootstrapper.mjs`

**Always force-restarts** the dev loop: kills anything bound to those ports,
then starts fresh in a visible console window, waits for services, prints a
status board. Run this for a guaranteed-clean session.

```bash
bun bootstrapper.mjs
bun bootstrapper.mjs --no-browser --no-kit
```

## `headed-browser.cjs`

Opens the held **headed Chrome** screen-framed with CDP on `:9222`, keeps it
alive (heartbeat), and saves a hero shot. Single long-lived browser — never
spawn a second one to probe the head; drive this one.

```bash
bun headed-browser.cjs [url]
```

- The Ableton OSC bridge lives in the **ableton-recon** repo
  (`scripts/ableton_bridge.py` + `ableton_setup.ps1`), not here. See
  [ableton-recon](https://github.com/toxicwind/ableton-recon) docs.
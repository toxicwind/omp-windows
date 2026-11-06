# Git-Bash bootstrap (why tools don't resolve — and the fix)

The recurring failure: `command -v ffs` returns nothing in agent bash, so we
reached for `powershell -Command "..."` wrappers. That was wrong and a token
waster. The bash omp-launches **is already a login shell**; the fix is
bootstrap.

## How omp invokes bash

From `pi-utils/procmgr.ts`:

```ts
function getShellArgs() {
  const noLogin = $env.PI_BASH_NO_LOGIN || $env.CLAUDE_BASH_NO_LOGIN;
  return noLogin ? ["-c"] : ["-l", "-c"];   // ← login shell by default
}
```

So every omp bash command runs `bash -l -c`, which **sources
`.bash_profile` → `.bashrc`**. The toolkit PATH (`~/.local/bin`) and
`nim-omnibus.sh` are already exported there.

## What actually broke

- A given shell **inside a nested/other context** (the `which` checks I ran in
  the tool shell, or a non-login spawn) does not source `.bashrc`, so `ffs`
  etc. appeared missing. omp's own `-l` shell has them.
- A manual `command -v` in a throwaway non-login shell will still fail. Use a
  login shell to test, or rely on the `.cmd` shims + `~/.local/bin` on PATH.

## Make bootstrapping explicit (recommended)

Set the agent's shell prefix so every command sources the toolkit regardless:

```
# ~/.omp/agent/settings.json
{ "shellPath": "C:\\Program Files\\Git\\bin\\bash.exe" }
```

And add to `.bashrc`:

```bash
# ── SOVEREIGN TOOLKIT HOOK ──
source ~/.bashrc.d/toolkit.sh 2>/dev/null
```

`tools-bin-prepend` in the toolkit hook re-adds `~/.local/bin` and defines
`ffs`/`sg`/`ast-grep` functions as aliases to the `.exe` for bash.

## The shell `prefix` knob

`procmgr.getShellPrefix()` reads `PI_SHELL_PREFIX` (or
`CLAUDE_CODE_SHELL_PREFIX`) and prepends it to every command. If you want a
guaranteed per-command source you cannot get from `.bashrc`, set:

```
PI_SHELL_PREFIX=". ~/.bashrc.d/toolkit.sh"
```

in `~/.omp/agent/settings.json` env (or your shell environment). This sources
the toolkit bootstrap on every single command, even in non-login contexts.
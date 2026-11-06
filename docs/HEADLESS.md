# Headless commands (hard rule)

Every command on this machine must be **non-interactive / headless**. No
prompts, no `[Y/N]` waits, no elevation dialogs that hang, no pre-truncating
output with `head`/`tail`.

## Why

- Interactive prompts (choco's "Do you want to continue?", pip's ask, apt's
  confirm) hang the agent when run detached; the timeout silently kills the
  job and the install never happens.
- `| tail`/`| head` pipes fight the tool's own truncation (see
  [TOOL-BANS](TOOL-BANS.md)).
- 30-second command timeouts leave partial/unknown state.

## Rules

- Package installs use their non-interactive flag always:
  `choco install X -y --no-progress`, `npm i -g`, `pip install`, `gsudo
  powershell ... '-Command "... -y"'`.
- If a tool prompts, pass `--yes` / `--force-yes` / `-y`, or pipe the default;
  never leave a command blocked.
- No `tail`, no `head`, no `find -exec ` chains as output filters. Use the
  read/search tools; the command output is already truncated + artifact-
  spilled by the tool. (Enforced by `bashInterceptor` + `stripTrailingHeadTail`
  in `config/omp/config.yml`.)
- Elevated things go through `gsudo` / `sudo -n` (never an interactive UAC
  prompt unless unavoidable).
- Builds / long runs use the `async`/named-service path so they don't block on
  a prompt and can't be half-killed by the command deadline.

## Reference

- [TOOL-BANS](TOOL-BANS.md) — head/tail/grep interceptor details.
- [GITBASH-BOOTSTRAP](GITBASH-BOOTSTRAP.md) — why shell env/prefix matters for
  non-interactive load.
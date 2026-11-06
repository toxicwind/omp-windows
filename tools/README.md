# tools/

Windows tooling shims + the autoshim generator. The real `.exe` binaries are
NOT committed (ffs.exe 38MB, ast-grep 18MB, hashline 5MB, uv 30MB, …); only
the `.cmd` shims + the generator that recreates them are kept here.

```
bin/            .cmd autoshims + the .ts scripts they invoke
bin/autoshim    (generated) — see scripts/autoshim.ts
```

## What's in `bin/`

| shim | real binary (not committed) |
|------|------------------------------|
| `ffs.cmd` | `quangdang46/fast_file_search` → `ffs.exe` |
| `estatessh.cmd` | this repo's `bin/estatessh.ts` (bun-run) |
| `ast-grep.cmd` / `sg.cmd` | `ast-grep-cli` → `sg.exe` (copied as both) |
| `hashline.cmd` | `hashline` |
| `uv.cmd` / `uvx.cmd` / `uvw.cmd` | astral `uv` |
| `gcc/gdb/ld/...cmd` | the mingw toolchain also in `~/.local/bin` |

## Recreate everything from a fresh box

```bash
# 1. drop the real exes into ~/.local/bin (from their upstream releases)
# 2. run the generator:
bun scripts/autoshim.ts --all --dir ~/.local/bin
# 3. source the bash hook for git-bash:
source omp-home/bashrc.d/toolkit.sh
```

## The shim format

Generic exe forwarder (`ffs.cmd`):
```cmd
@echo off
"C:\Users\beebe\.local\bin\ffs.exe" %*
```

Bun-script forwarder (`estatessh.cmd`):
```cmd
@echo off
"C:\ProgramData\chocolatey\bin\bun.exe" "C:\Users\beebe\.local\bin\estatessh.ts" %*
```

See [docs/AUTOSHIMS.md](../docs/AUTOSHIMS.md).

## Resolution

`~/.local/bin` is on the Windows User PATH and in git-bash `.bashrc`, so
`.cmd` shims resolve bare in **both** PowerShell and git-bash. Verified for
ffs, estatessh, ast-grep/sg, hashline, uv.
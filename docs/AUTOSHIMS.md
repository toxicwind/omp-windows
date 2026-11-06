# Autoshims

Windows won't execute a bare `estatessh` script directly (os error 193 —
"%1 is not a valid Win32 application") and shims that worked in PowerShell
don't always resolve in git-bash. **Every tool needs a `.cmd` sibling** that
forwards args to the real binary, and git-bash needs the bin dir on PATH.

## The generator

`scripts/autoshim.ts` scans a bin dir (default `~/.local/bin`) and creates a
`.cmd` for every `.exe`/`.com` and for bun-run `.ts` scripts:

```bash
bun autoshim.ts          # only missing shims
bun autoshim.ts --all    # rebuild all
bun autoshim.ts --dir <path>
```

Generic wrapper (exe):

```cmd
@echo off
"C:\Users\beebe\.local\bin\ffs.exe" %*
```

Bun-run wrapper (`.ts`):

```cmd
@echo off
"C:\ProgramData\chocolatey\bin\bun.exe" "C:\Users\beebe\.local\bin\estatessh.ts" %*
```

## Why

- `~/.local/bin` is on the **User PATH** and in git-bash `.bashrc` (line
  `export PATH="/c/Users/beebe/.local/bin:$PATH"`).
- `.cmd` resolves in both PowerShell (`Get-Command`) and git-bash (`cmd -v`).
- A bare shebang `.ts`/`.sh` file fails with os error 193 on Windows — it is
  not a valid Win32 application.

## Verified

`ffs`, `estatessh`, `ast-grep`/`sg`, `hashline`, `uv` all resolve and run from
both git-bash and PowerShell via their `.cmd` shims.

## Pitfall

Autoshim wraps gcc/gdb/ld/various mingw tools too (they're in the dir) — those
wrappers are harmless but be aware `~/.local/bin` carries a whole mingw
toolchain, not just the sovereign tools.
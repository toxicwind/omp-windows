# Desktop MCP (Windows full desktop control)

`desktop-mcp` gives the agent mouse/keyboard/window control of the Windows
desktop. It is what lets an agent click Ableton's preferences, screenshot
anything, focus windows, etc. — no more begging the user to click.

## Package

`pip install desktop-mcp` (v0.1.1, FastMCP-based). Tools: `screenshot`,
`list_windows`, `focus_window`, `mouse_move/click/drag/scroll`, `key_press`,
`hotkey`, `type_text`, `record_start/status/stop`, plus window ops.

## The banner bug (critical)

desktop-mcp's FastMCP prints a large ASCII banner to **stdout** on boot, which
corrupts the MCP stdio JSON-RPC stream (omp can't parse it). The fix is
two-fold, baked into the launcher:

1. Set `FASTMCP_SHOW_SERVER_BANNER=false` (env). FastMCP honors this before
   running; without it the banner pollutes stdout.
2. Redirect leftover banner bytes to stderr so stdout carries ONLY the MCP
   protocol.

## The launcher

`~/bin/desktop-mcp-launch.py`:

- sets `FASTMCP_SHOW_SERVER_BANNER=false` before importing the server
- enables the gated tool groups via env:
  `DESKTOP_MCP_ENABLE_WINDOW=1`, `DESKTOP_MCP_ENABLE_INPUT=1`
  (input is OFF by default for safety; window+input must be on for clicking)
- runs `desktop_mcp.server.mcp.run()`

## omp registration

```json
"desktop": {
  "type": "stdio",
  "command": "C:\\Python315\\python.exe",
  "args": ["C:\\Users\\beebe\\bin\\desktop-mcp-launch.py"],
  "env": {
    "DESKTOP_MCP_ENABLE_WINDOW": "1",
    "DESKTOP_MCP_ENABLE_INPUT": "1",
    "FASTMCP_SHOW_SERVER_BANNER": "false"
  }
}
```

## Verified

18 tools exposed cleanly over stdio (banner suppressed):
`mouse_click`, `focus_window`, `type_text`, `screenshot`, `window_info`, …
(see `docs/what-tools.md` style matrix if needed — the handshake was probed
with a Node child + full initialize → tools/list).

## Usage note

Can drive Live's Preferences → Link/Tempo/MIDI → Control Surface → AbletonOSC
(select it + restart), i.e. the "one manual step" in
[ableton-recon](https://github.com/toxicwind/ableton-recon) becomes
automatable once you point the inputs at the right window coords.
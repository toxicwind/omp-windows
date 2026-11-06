# Ableton (AKA the AbletonOSC + Ableton MCP setup)

Control the running **Ableton Live 12 Suite** from the head and the agent via
[ideoforms/AbletonOSC](https://github.com/ideoforms/AbletonOSC) + a 104-tool
MCP server.

## Parts

| piece | where |
|-------|-------|
| AbletonOSC (canonical) | submodule `modules/abletonosc` (in the serum repo, not this one) |
| our RE tools | submodule `modules/ableton-re` (toxicwind/ableton-live-1246-tools) |
| Ableton MCP (Go, 104 tools) | `~/bin/ableton-mcp/ableton-osc-mcp.exe` |
| OSC bridge (python) | `scripts/ableton-bridge.py` |

Registered in `~/.omp/agent/mcp.json` as `"ableton"` (stdio, no args):
`ableton_test`, `ableton_diagnose`, `ableton_load_device_preset`,
`ableton_set_track_input_routing`, `ableton_play`, `ableton_clip_write`, …
(see [MCP](MCP.md)).

## Headless install of AbletonOSC (done)

Copied to:
`C:\ProgramData\Ableton\Live 12 Suite\Resources\MIDI Remote Scripts\AbletonOSC`
(it has the required `__init__.py`). Writable as the current user.

## The ONE manual step

`ableton_diagnose` reports OSC not answering `:11000` + browser-patch missing
until the control surface is selected in **Ableton Live**:

1. Preferences → Link / Tempo / MIDI
2. Under **Control Surface**, select **AbletonOSC**
3. Restart Live.

Then `ableton_diagnose` → `ok:true` and every `ableton_*` tool talks over OSC
(`:11000` in, `:11001` replies). The desktop-control MCP
([DESKTOP-MCP](DESKTOP-MCP.md)) is the path to automate that click if desired.

## Agent passthrough contract

After the head generates a `.SerumPreset`, the agent should ASK the user
whether to load + test it live in Ableton, then use
`ableton_load_device_preset` / `ableton_arm_track` / `ableton_play`. Never
auto-load; propose, then confirm.

## Verify

```bash
python scripts/ableton-bridge.py test   # OK / NO_SERVER
ableton_diagnose                        # via omp MCP
```

### Why the AbletonOSC config edit was avoided

Ableton's `Preferences.cfg` is a compact binary serialization; hand-editing it
risk corrupts the file. The control-surface selection is done in the UI (the
manual step above) or via desktop-control clicking — not by text-editing the
prefs.
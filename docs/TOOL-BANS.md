# Tool bans (head, tail, grep, cat, find) in omp bash

The interceptor (`bashInterceptor`) and `bash.stripTrailingHeadTail` enforce
that the agent uses `read`/search tools instead of shell text games. This is
configured in `~/.omp/agent/config.yml`, not just declared.

## Enforced

```yaml
bash:
  stripTrailingHeadTail: true   # silently drop trailing `| head` / `| tail`
bashInterceptor:
  enabled: true
  patterns:
    - pattern: "^\\s*(cat|head|tail|less|more|grep|rg|ripgrep|find|fd)\\s+"
      suggestedTool: read
    - pattern: "\\|\\s*(cat|head|tail|grep|rg|find|fd)(\\s+-[^|]*)?$"
      suggestedTool: read
    - pattern: "\\s(grep|rg|ripgrep|find|fd|head|tail|cat)\\s"
      suggestedTool: read
    - pattern: "(\\\\n|<<(EOF|CASE|BANK|CALLOUT)|<<-)"
      suggestedTool: bash
    - pattern: "--multiline|\\\\n.*\\\\n"
      suggestedTool: read
```

## What each does

- `stripTrailingHeadTail: true` nullifies `cmd | head -N` / `cmd | tail -N`
  (output is already truncated by the tool; pre-truncating is pointless).
- The interceptor reroutes bare and piped `cat/head/tail/less/more/grep/rg/
  find/fd` to the `read` tool (respects gitignore, handles binaries).
- The heredoc/multiline patterns flag literal newlines and `<<EOF` so
  multi-line input can't smuggle around fragments.

## Reality check

- The interceptor **only blocks when its `suggestedTool` exists** in context.
- It's a *routing* tool, not a hard bash-security policy. `eval` can still
  spawn `bash -c` that bypasses it (pair `tools.approval.eval` with the bash
  ban if you must hard-block).
- Multiline/heredoc commands only retain a "complete-input" check, which is
  why disallow-multiline patterns were added.

## Wrong attempt

A `bash.patterns: deny: "\\btail\\b"` block was tried but **silently ignored**
— `bash.patterns` is NOT a valid key in this omp build. The valid knobs are
`bashInterceptor.patterns` (+ `bash.stripTrailingHeadTail`), plus approval
`tools.approval.*` for hard deny.
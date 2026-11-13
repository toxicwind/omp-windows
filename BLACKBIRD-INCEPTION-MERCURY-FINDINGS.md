# Blackbird findings — Inception / Mercury tool-calling (2026-11-13)

Searches run via blackbird MCP (external GitHub). This is the durable record of what
was found while diagnosing "the weird dialect for mercury".

## Bottom-line conclusion
- **Mercury is plain OpenAI-compatible tool calling.** Inception's official docs and a
  purpose-built `omp` integration repo both confirm it: use the OpenAI-compatible
  chat-completions adapter, structured `tool_calls`. **No custom/or dialect / source
  patch is needed** — only a provider registration.
- The `<|inc_…|>` marker that triggered this was likely a **copy-paste ASCII mangling
  artifact**, not mercury's real wire format.

## Key references found

### 1. `vantasnerdan/omp-mercury3` (the decisive hit)
- URL: https://github.com/vantasnerdan/omp-mercury3
- Emergent, 0★, updated 2026-10-07 — "Quick, credential-free Mercury 3 preview setup
  for oh-my-pi (omp), with parameter guide and safe config merging."
- Core claim: register Mercury 3 in omp using the OpenAI-compatible chat-completions
  adapter. **"No proxy, plugin, or source patch is needed."**
- Recipe (from its README):
  - Provider `inception` → `baseUrl: https://api.inceptionlabs.ai/v1`,
    `api: openai-completions`, `apiKey: INCEPTION_API_KEY` (env name only).
  - Model `id: mercury-3-preview-1002`, selected as `inception/mercury-3-preview-1002`.
  - Compat flags: `supportsReasoningParams/Effort=true`, `thinkingFormat: openai`,
    `maxTokensField: max_tokens`, `supportsDeveloperRole=false`, `supportsStore=false`.
  - Reasoning-effort translation: `minimal→instant`, `medium→medium`, `high→high`,
    `max→max`; **no `low`** (API only accepts instant/medium/high/max). `off/xhigh/auto` not used.
  - `--context-window` up to 1M, `--max-tokens` ≤ 32768.
  - Tested against omp 18.6.1.

### 2. `girishlade111/GB-CODER-PUBLIC-ALPHA/bl/scripts/verify-inception-provider.mjs`
- Verifies the Inception/Mercury provider as **OpenAI-compatible**:
  - Base URL `https://api.inceptionlabs.ai/v1`, Bearer auth, `VerifyApiKey` → `GET /models`.
  - Tool-call **ids look like `call_inc_123`** (e.g. `call_inc_` prefix) — matches the
    `inc` signal the user pointed at.
  - Streaming deltas use OpenAI `tool_calls` structure; `mercury-2.5` recommended;
    stale `mercury-coder` removed from catalog.
  - CORS restriction on browser-side `/models` GET (server-side works).

### 3. Inception docs (docs.inceptionlabs.ai)
- **Tool Use** — https://docs.inceptionlabs.ai/capabilities/tool-use
  "Mercury 3 supports OpenAI-compatible tool calling on the chat completions endpoint."
- Models / Quick Start / reasoning-efforts pages also cross-referenced.

## How we got here
1. Diagnosed local omp: `inception/mercury` exists in `models.json` but had **no dialect
   entry** → `preferredDialect` fell back to `xml` (source: `packages/catalog/src/identity/dialect.ts`).
2. Found `modelFamilyToken()` returns `""` for mercury → unknown family.
3. Searched GitHub via blackbird; the two references above resolved the actual format.
4. Conclusion: the correct fix is **provider registration (config)**, not a scanner/patch.

## Status of local artifacts
- `dev/omp-windows/register-inception-mercury.py` — helper written; **not yet re-run**
  (was paused at user request; eval shim issue). Current `~/.omp/agent/models.yml` has a
  working `inception` provider block but with a YAML anchor (`&id001`/`*id001`) that the
  helper should clean up on next clean run.
- Source edits to `dialect.ts` / `family.ts` were **reverted** (git-clean).

## Reference implementation pulled from the repo (looked back into the files)

Vendored the upstream installer into `dev/omp-windows/omp-mercury3/`:
- `setup.mjs` (the real logic), `setup.sh`, `package.json` (`yaml` dep).

How the real installer works (differs from my first Python attempt):
- Uses the `yaml` package `parseDocument` → edits the document **in place**, so
  unrelated providers, comments and formatting are preserved (no whole-file reformat).
- Registers the model under `providers.inception.models` (a **sequence**), with a full
  definition: `id`, `name`, `reasoning: true`, `thinking` (mode/efforts/defaultLevel
  **plus `effortMap: { minimal:'instant', medium:'medium', high:'high', max:'max' }`**),
  `input`, `contextWindow`, `maxTokens`, and `compat` flags.
- Sets provider `auth: apiKey` + `apiKey: INCEPTION_API_KEY` (env name only).
- Deletes any `modelOverrides[mercury-3-preview-1002]` so the definition takes precedence.
- Writes atomically (temp dir → rename), 0600 perms, UUID-named backup; validates the
  existing YAML and refuses on duplicates/malformed input.

My `register-inception-mercury.py` was superseded by this — it flattened to
`modelOverrides`, omitted `auth`/`reasoning`/`effortMap`/`contextWindow`/`maxTokens`,
and reformatted the whole file. Prefer the vendored `omp-mercury3/setup.mjs`.

Run (once eval shim is back / in a normal shell):
  cd dev/omp-windows/omp-mercury3 && npm ci && node setup.mjs
or `./setup.sh`. Afterwards `omp models inception --json` and
`omp --model inception/mercury-3-preview-1002 --thinking high`.

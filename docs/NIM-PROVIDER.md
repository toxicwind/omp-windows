# NVIDIA NIM provider in omp (context / max tokens — absolute, not guessed)

nim-omnibus exposes local vLLM NIM endpoints (e.g. `reason` →
`http://127.0.0.1:8000`, `deepseek-ai/deepseek-v4-flash-0731`). To use them in
omp, register a custom provider with `openai-models-list` discovery. Do NOT
guess context/max tokens — pull the real numbers from NVIDIA's model card.

## Model card (authoritative)

The canonical spec for the exact model:
`https://build.nvidia.com/deepseek-ai/deepseek-v4-flash-0731.md`

Absolute numbers for `deepseek-v4-flash-0731`:

- **Input context length (ISL): 1,048,576 tokens** (explicit in the card)
- **Output:** NVIDIA NIM configures output up to ~`393,216` (3/4 of context;
   omp's nvidia entry for the family uses the same cap)
- 304B params MoE (13B active), supported engines vLLM + SGLang
- Supports reasoning, function calling, structured output

## The provider config (correct)

```yaml
models:
  providers:
    nim:
      baseUrl: http://127.0.0.1:8000
      api: openai-completions
      auth: none
      discovery: openai-models-list
      disableStrictTools: false
      modelOverrides:
        "deepseek-ai/deepseek-v4-flash-0731":
          contextWindow: 1048576
          maxTokens: 393216
```

I first wrote `contextWindow: 200000, maxTokens: 32768` — wrong. The real
context is **1M**, and max output is **393216** per NVIDIA. Always verify
against the model card / NGC catalog, not the generic omp catalog (omp lists
1048576 for the family, which matches, but per-variant max output differs by
provider — NVIDIA NIM = 393216).

## Discovery

`discovery: openai-models-list` queries `{baseUrl}/v1/models` (NIM exposes an
OpenAI-compatible `/v1/models`) and auto-registers served models. The override
pins the known model ID's real context/tokens.

## NIM role reminder

nim-omnibus `NIM_ROLES` currently defines only `reason` (deepseek-v4-flash on
:8000). Other roles (`Qwen3-Coder`, `nemotron-mini`) are commented out. The
provider above only matters once NIM is actually serving on :8000
(`curl http://127.0.0.1:8000/v1/models` → 200).
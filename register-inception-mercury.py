#!/usr/bin/env python3
"""Register Inception Labs Mercury as an OpenAI-compatible provider in omp's models.yml.

Safe, idempotent merge: adds the `inception` provider + mercury model overrides,
preserves every other provider/setting, writes a unique `.bak` backup before any
change, and stores only the environment-variable NAME (INCEPTION_API_KEY), never
the key value. Mercury is plain OpenAI-compatible tool calling — no dialect patch
"""
import pathlib, sys, shutil, datetime, copy
import yaml

DEFAULT = pathlib.Path.home() / ".omp/agent/models.yml"

PROVIDER = {
    "baseUrl": "https://api.inceptionlabs.ai/v1",
    "api": "openai-completions",
    "apiKey": "INCEPTION_API_KEY",
    "discovery": {"type": "openai-models-list"},
}

# Cornerstone Mercury models to register. The preview id is the exact API string;
# `mercury-3` is the stable id used by this workstation's omp catalog.
MERCURY_OVERRIDE = {
    "input": ["text"],
    "thinking": {
        "mode": "effort",
        "efforts": ["minimal", "medium", "high", "max"],
        "defaultLevel": "high",
    },
    "compat": {
        "supportsReasoningParams": True,
        "supportsReasoningEffort": True,
        "thinkingFormat": "openai",       # translate omp level -> reasoning_effort
        "maxTokensField": "max_tokens",   # use max_tokens, not max_completion_tokens
        "supportsDeveloperRole": False,   # never send an unsupported developer role
        "supportsStore": False,           # never send OpenAI's `store` option
    },
}
MODELS = ["mercury-3-preview-1002", "mercury-3"]


def main(models_file: pathlib.Path) -> int:
    if not models_file.exists():
        print(f"config not found: {models_file}"); return 1
    data = yaml.safe_load(models_file.read_text(encoding="utf-8")) or {}
    providers = data.setdefault("providers", {})
    inception = providers.setdefault("inception", {})
    before = dict(inception)
    inception.update(PROVIDER)
    overrides = inception.setdefault("modelOverrides", {})
    for m in MODELS:
        overrides.setdefault(m, copy.deepcopy(MERCURY_OVERRIDE))
    if dict(inception) == before and all(m in overrides for m in MODELS):
        print("no change needed (inception already registered)")
        return 0
    stamp = datetime.datetime.now().strftime("%Y%m%dT%H%M%S")
    bak = models_file.with_name(models_file.name + f".bak-{stamp}")
    shutil.copy2(models_file, bak)
    models_file.write_text(yaml.safe_dump(data, sort_keys=False, allow_unicode=True), encoding="utf-8")
    print(f"backup: {bak}")
    print(f"updated: {models_file}")
    return 0


if __name__ == "__main__":
    path = pathlib.Path(sys.argv[1]) if len(sys.argv) > 1 else DEFAULT
    sys.exit(main(path))

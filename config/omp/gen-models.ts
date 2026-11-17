#!/usr/bin/env bun
/**
 * gen-models.ts — omp-windows "special generator" (modular pipeline)
 *
 * Pipeline:  explore -> filter -> emit
 *   explore: probe each provider's live /v1/models
 *   filter:  keep only the models we care about (per provider)
 *   emit:    render the effort-tier providers to models.yml
 *
 * Each stage is a pure, isolated module so stages can be swapped/extended.
 * Run:  bun run config/omp/gen-models.ts   (writes config/omp/models.yml)
 */
import { writeFileSync } from "node:fs";
import { join } from "node:path";

// ── Config (single source of truth) ─────────────────────────────
const PROVIDERS = {
  freeinference: { baseUrl: "https://freeinference.org/v1", key: "FREEINFERENCE_API_KEY" },
  nvidia: { baseUrl: "https://integrate.api.nvidia.com/v1", key: "NVIDIA_API_KEY" },
} as const;

// Which models to keep per provider (id -> display name)
const WANT: Record<string, string[]> = {
  freeinference: ["deepseek-v4-flash", "qwen3.6-35b"],
  nvidia: ["z-ai/glm-5.3-flash"],
};

// Effort tiers: provider id -> { effort, budget }
const TIERS = {
  "custom-max": { effort: "max", budget: 16384 },
  "custom-high": { effort: "high", budget: 8192 },
  "custom-medium": { effort: "medium", budget: 4096 },
} as const;

// Model metadata (id -> { ctx, maxTokens })
const META: Record<string, { ctx: number; maxTokens: number }> = {
  "deepseek-v4-flash": { ctx: 1_000_000, maxTokens: 393_216 },
  "qwen3.6-35b": { ctx: 262_144, maxTokens: 8_192 },
  "z-ai/glm-5.3-flash": { ctx: 1_048_576, maxTokens: 65_536 },
};

// ── Stage 1: EXPLORE (probe live /v1/models per provider) ───────
interface ModelRow { id: string }
interface ModelsResponse { data?: ModelRow[] }

async function explore(baseUrl: string, key: string): Promise<Set<string>> {
  const r = await fetch(`${baseUrl}/models`, { headers: { Authorization: `Bearer ${key}` } });
  if (!r.ok) throw new Error(`${baseUrl}/models -> HTTP ${r.status}`);
  const d = (await r.json()) as ModelsResponse;
  return new Set((d.data ?? []).map((m) => m.id));
}

// ── Stage 2: FILTER (keep only wanted models, flag dead ones) ───
interface Filtered {
  live: string[];   // wanted models present on the live endpoint
  dead: string[];   // wanted models missing (would 404)
}

function filter(wanted: string[], live: Set<string>): Filtered {
  return {
    live: wanted.filter((id) => live.has(id)),
    dead: wanted.filter((id) => !live.has(id)),
  };
}

// ── Stage 3: EMIT (render providers to YAML) ────────────────────
function ind(n: number): string { return "  ".repeat(n); }

function emitEffortProvider(id: string, effort: string, budget: number, f: Filtered): string {
  let s = `${ind(1)}${id}:\n`;
  s += `${ind(2)}baseUrl: ${PROVIDERS.freeinference.baseUrl}\n`;
  s += `${ind(2)}api: openai-completions\n`;
  s += `${ind(2)}apiKey: ${PROVIDERS.freeinference.key}\n`;
  s += `${ind(2)}auth: apiKey\n`;
  s += `${ind(2)}models:\n`;
  for (const mid of f.live) {
    const m = META[mid];
    s += `${ind(3)}- id: ${mid}\n`;
    s += `${ind(4)}name: "${mid} [${effort.toUpperCase()}]"\n`;
    s += `${ind(4)}contextWindow: ${m.ctx}\n`;
    s += `${ind(4)}maxTokens: ${m.maxTokens}\n`;
    s += `${ind(4)}reasoning: true\n`;
    s += `${ind(4)}thinking:\n`;
    s += `${ind(5)}mode: effort\n`;
    s += `${ind(5)}efforts: ["${effort}"]\n`;
    s += `${ind(5)}defaultLevel: ${effort}\n`;
    s += `${ind(4)}compat:\n`;
    s += `${ind(5)}thinkingFormat: openai\n`;
    s += `${ind(5)}supportsReasoningEffort: true\n`;
    s += `${ind(5)}extraBody:\n`;
    s += `${ind(6)}thinking_token_budget: ${budget}\n`;
    s += `${ind(6)}temperature: 0.7\n`;
  }
  for (const mid of f.dead) s += `${ind(3)}# ${mid}: NOT LIVE (would 404)\n`;
  return s;
}

function emitFast(f: Filtered): string {
  let s = `${ind(1)}custom-fast:\n`;
  s += `${ind(2)}baseUrl: ${PROVIDERS.freeinference.baseUrl}\n`;
  s += `${ind(2)}api: openai-completions\n`;
  s += `${ind(2)}apiKey: ${PROVIDERS.freeinference.key}\n`;
  s += `${ind(2)}auth: apiKey\n`;
  s += `${ind(2)}models:\n`;
  if (f.live.includes("qwen3.6-35b")) {
    s += `${ind(3)}- id: qwen3.6-35b\n`;
    s += `${ind(4)}name: "Qwen3.6 35B [NO THINKING]"\n`;
    s += `${ind(4)}contextWindow: ${META["qwen3.6-35b"].ctx}\n`;
    s += `${ind(4)}maxTokens: ${META["qwen3.6-35b"].maxTokens}\n`;
    s += `${ind(4)}reasoning: false\n`;
  } else {
    s += `${ind(3)}# qwen3.6-35b: NOT LIVE (would 404)\n`;
  }
  return s;
}

function emitNvidia(f: Filtered): string {
  let s = `${ind(1)}custom-nvidia:\n`;
  s += `${ind(2)}baseUrl: ${PROVIDERS.nvidia.baseUrl}\n`;
  s += `${ind(2)}api: openai-completions\n`;
  s += `${ind(2)}apiKey: ${PROVIDERS.nvidia.key}\n`;
  s += `${ind(2)}auth: apiKey\n`;
  s += `${ind(2)}models:\n`;
  if (f.live.includes("z-ai/glm-5.3-flash")) {
    s += `${ind(3)}- id: z-ai/glm-5.3-flash\n`;
    s += `${ind(4)}name: "NVIDIA GLM-5.3 Flash"\n`;
    s += `${ind(4)}contextWindow: ${META["z-ai/glm-5.3-flash"].ctx}\n`;
    s += `${ind(4)}maxTokens: ${META["z-ai/glm-5.3-flash"].maxTokens}\n`;
    s += `${ind(4)}reasoning: true\n`;
    s += `${ind(4)}thinking:\n`;
    s += `${ind(5)}mode: effort\n`;
    s += `${ind(5)}efforts: ["low", "medium", "high", "max"]\n`;
    s += `${ind(5)}defaultLevel: high\n`;
    s += `${ind(4)}compat:\n`;
    s += `${ind(5)}thinkingFormat: openai\n`;
    s += `${ind(5)}supportsReasoningEffort: true\n`;
  } else {
    s += `${ind(3)}# z-ai/glm-5.3-flash: NOT LIVE (would 404)\n`;
  }
  return s;
}

// ── Pipeline runner ─────────────────────────────────────────────
async function main() {
  console.log("explore: probing live /v1/models per provider...");
  const fiLive = await explore(PROVIDERS.freeinference.baseUrl, process.env[PROVIDERS.freeinference.key] ?? "");
  const nvLive = await explore(PROVIDERS.nvidia.baseUrl, process.env[PROVIDERS.nvidia.key] ?? "");
  console.log(`  freeinference: ${[...fiLive].join(", ")}`);
  console.log(`  nvidia: ${[...nvLive].join(", ")}`);

  console.log("filter: keeping wanted models, flagging dead...");
  const fiFiltered = filter(WANT.freeinference, fiLive);
  const nvFiltered = filter(WANT.nvidia, nvLive);
  console.log(`  freeinference live=${fiFiltered.live} dead=${fiFiltered.dead}`);
  console.log(`  nvidia live=${nvFiltered.live} dead=${nvFiltered.dead}`);

  console.log("emit: rendering providers...");
  let out = `# GENERATED by gen-models.ts (explore->filter->emit) — do not hand-edit.\nproviders:\n`;
  out += emitEffortProvider("custom-max", TIERS["custom-max"].effort, TIERS["custom-max"].budget, fiFiltered);
  out += emitEffortProvider("custom-high", TIERS["custom-high"].effort, TIERS["custom-high"].budget, fiFiltered);
  out += emitEffortProvider("custom-medium", TIERS["custom-medium"].effort, TIERS["custom-medium"].budget, fiFiltered);
  out += emitFast(fiFiltered);
  out += emitNvidia(nvFiltered);

  writeFileSync(join(import.meta.dir, "models.yml"), out);
  console.log("wrote config/omp/models.yml");
}

main().catch((e) => { console.error("gen failed:", e.message); process.exit(1); });
#!/usr/bin/env node
// Capture Inception/Mercury's RAW SSE stream (pre-parse bytes) to see the exact
// tool-call marker glyph that omp normally parses away.
// Usage: node capture-inception-raw.mjs [model] [prompt]
//   model  default mercury-3 ; prompt default a tool-requesting ask.
// Writes raw line bytes to <out> as BOTH utf8 text and hex, so the mangled
// arrow/direction token can be identified regardless of font/encoding.
import { createWriteStream } from 'node:fs';

const MODEL = process.argv[2] || 'mercury-3';
const PROMPT = process.argv[3] ||
  'Call the read_file tool with path="package.json" and report its first 3 lines.';
const OUT = process.argv[4] || 'C:/Users/beebe/AppData/Local/Temp/inception-raw.txt';
const KEY = process.env.INCEPTION_API_KEY || '';

if (!KEY) { console.error('set INCEPTION_API_KEY first'); process.exit(1); }

const url = 'https://api.inceptionlabs.ai/v1/chat/completions';
const body = {
  model: MODEL,
  messages: [{ role: 'user', content: PROMPT }],
  tools: [{
    type: 'function',
    function: {
      name: 'read_file',
      description: 'Read a file',
      parameters: { type: 'object', properties: { path: { type: 'string' } }, required: ['path'] },
    },
  }],
  stream: true,
};

const res = await fetch(url, {
  method: 'POST',
  headers: { 'content-type': 'application/json', authorization: `Bearer ${KEY}` },
  body: JSON.stringify(body),
});
if (!res.ok) { console.error('HTTP ' + res.status + ' ' + (await res.text())); process.exit(1); }

const out = createWriteStream(OUT, { flags: 'a' });
out.write(`\n##### ${new Date().toISOString()} model=${MODEL} #####\n`);
const reader = res.body.getReader();
const dec = new TextDecoder('utf-8', { fatal: false });
for (;;) {
  const { done, value } = await reader.read();
  if (done) break;
  // raw bytes -> hex
  out.write('HEX: ' + Buffer.from(value).toString('hex') + '\n');
  // decoded utf8 (shows the mangled glyph as the terminal would)
  out.write('TXT: ' + dec.decode(value, { stream: true }) + '\n');
}
out.end();
console.log('done -> ' + OUT);

#!/usr/bin/env node
// Replay fuzz findings (Go testdata/fuzz seeds and Rust findings/*.json) across all SDKs.
// Usage: node scripts/replay-fuzz-findings.mjs <dir> [--emit-vectors <out.json>]

import { readdirSync, readFileSync, statSync, writeFileSync, existsSync } from 'node:fs';
import { join, extname, basename } from 'node:path';
import { spawnSync } from 'node:child_process';

const ROOT = process.cwd();

/** Parse a Go fuzz seed file (testdata/fuzz/<FuzzName>/<hash>). */
export function parseGoSeed(text) {
  const lines = text.split(/\r?\n/);
  const inputs = [];
  for (const line of lines) {
    const m = line.match(/^\s*string\((".*")\)\s*$/);
    if (m) {
      try {
        inputs.push(JSON.parse(m[1]));
      } catch {
        inputs.push(m[1].slice(1, -1));
      }
    }
  }
  return inputs;
}

/** Parse a Rust findings/*.json file. */
export function parseRustFinding(text) {
  const data = JSON.parse(text);
  if (Array.isArray(data)) return data.map(String);
  if (typeof data === 'string') return [data];
  if (data && typeof data === 'object') {
    if (Array.isArray(data.inputs)) return data.inputs.map(String);
    if (typeof data.input === 'string') return [data.input];
    if (typeof data.address === 'string') return [data.address];
  }
  return [];
}

/** Collect all replayable inputs from a directory. */
export function collectInputs(dir) {
  const results = [];
  const walk = (d) => {
    for (const entry of readdirSync(d)) {
      const full = join(d, entry);
      const st = statSync(full);
      if (st.isDirectory()) {
        walk(full);
      } else if (extname(entry) === '.json') {
        try {
          for (const input of parseRustFinding(readFileSync(full, 'utf8'))) {
            results.push({ source: full, input });
          }
        } catch {
          // ignore non-finding JSON
        }
      } else if (basename(d).startsWith('fuzz') || full.includes('testdata/fuzz')) {
        for (const input of parseGoSeed(readFileSync(full, 'utf8'))) {
          results.push({ source: full, input });
        }
      }
    }
  };
  walk(dir);
  return results;
}

/** Deduplicate inputs by their normalized value. */
export function dedupeInputs(entries) {
  const seen = new Set();
  const out = [];
  for (const e of entries) {
    const key = e.input;
    if (seen.has(key)) continue;
    seen.add(key);
    out.push(e);
  }
  return out;
}

/** Run a command and return { ok, stdout, stderr }. */
function run(cmd, args, cwd) {
  const res = spawnSync(cmd, args, { cwd, encoding: 'utf8' });
  return { ok: res.status === 0, stdout: res.stdout || '', stderr: res.stderr || '' };
}

/** Replay a single input through each available SDK. */
function replayInput(input) {
  const outcomes = {};
  const ts = run('node', ['-e', `import('./packages/core-ts/dist/index.js').then(m=>{try{const r=m.validateAddress(${JSON.stringify(input)});console.log(JSON.stringify(r))}catch(e){console.error(e.message);process.exit(1)}})`], ROOT);
  outcomes['core-ts'] = ts.ok ? ts.stdout.trim() : `ERROR:${ts.stderr.trim()}`;

  const go = run('go', ['run', './cmd/replay', '--', input], join(ROOT, 'packages/core-go'));
  if (existsSync(join(ROOT, 'packages/core-go/go.mod'))) {
    outcomes['core-go'] = go.ok ? go.stdout.trim() : `ERROR:${go.stderr.trim()}`;
  }

  const dart = run('dart', ['run', 'bin/replay.dart', input], join(ROOT, 'packages/core-dart'));
  if (existsSync(join(ROOT, 'packages/core-dart/pubspec.yaml'))) {
    outcomes['core-dart'] = dart.ok ? dart.stdout.trim() : `ERROR:${dart.stderr.trim()}`;
  }

  return outcomes;
}

/** Compute a failure signature for deduplication. */
export function failureSignature(outcomes) {
  const parts = Object.entries(outcomes)
    .map(([sdk, out]) => `${sdk}:${out.startsWith('ERROR:') ? 'ERR' : out}`)
    .sort();
  return parts.join('|');
}

function main() {
  const args = process.argv.slice(2);
  const dir = args.find((a) => !a.startsWith('--'));
  if (!dir) {
    console.error('Usage: node scripts/replay-fuzz-findings.mjs <dir> [--emit-vectors <out.json>]');
    process.exit(2);
  }
  const emitIdx = args.indexOf('--emit-vectors');
  const emitPath = emitIdx >= 0 ? args[emitIdx + 1] : null;

  const entries = dedupeInputs(collectInputs(dir));
  if (entries.length === 0) {
    console.error(`No fuzz findings found in ${dir}`);
    process.exit(1);
  }

  const signatures = new Map();
  const candidates = [];
  let failed = false;

  for (const { source, input } of entries) {
    const outcomes = replayInput(input);
    const sig = failureSignature(outcomes);
    const hasError = Object.values(outcomes).some((o) => o.startsWith('ERROR:'));
    const values = Object.values(outcomes).filter((o) => !o.startsWith('ERROR:'));
    const diverged = new Set(values).size > 1;

    if (hasError || diverged) {
      failed = true;
      if (!signatures.has(sig)) {
        signatures.set(sig, { input, source, outcomes });
        candidates.push({ input, expected: values[0] ?? null, source });
        console.error(`FAIL ${input} (${source})\n  ${JSON.stringify(outcomes)}`);
      }
    }
  }

  if (emitPath) {
    writeFileSync(emitPath, JSON.stringify(candidates, null, 2) + '\n');
    console.error(`Wrote ${candidates.length} candidate vector(s) to ${emitPath}`);
  }

  if (failed) {
    console.error(`Replay failed: ${signatures.size} unique failure signature(s).`);
    process.exit(1);
  }
  console.error(`Replay passed: ${entries.length} input(s) consistent across SDKs.`);
}

if (import.meta.url === `file://${process.argv[1]}`) {
  main();
}

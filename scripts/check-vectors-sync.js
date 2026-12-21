#!/usr/bin/env node
'use strict';

/**
 * Verifies that every spec artifact exposed by @redishfish/bluewhale-spec
 * (packages/spec/) matches its source under spec/.
 *
 * Usage:
 *   node scripts/check-vectors-sync.js          # verify (exit 1 on drift)
 *   node scripts/check-vectors-sync.js --sync   # copy spec/ -> packages/spec/
 */

const fs = require('fs');
const path = require('path');

const ROOT = path.resolve(__dirname, '..');
const SPEC_DIR = path.join(ROOT, 'spec');
const PKG_DIR = path.join(ROOT, 'packages', 'spec');

const SYNC = process.argv.includes('--sync');

function listJson(dir) {
  if (!fs.existsSync(dir)) return [];
  return fs
    .readdirSync(dir)
    .filter((f) => f.endsWith('.json'))
    .sort();
}

function collectFiles() {
  const files = [];

  // Top-level spec artifacts bundled by the package.
  for (const name of ['vectors.json', 'schema.json', 'regex.json', 'version.json']) {
    const src = path.join(SPEC_DIR, name);
    if (fs.existsSync(src)) files.push(name);
  }

  // Individual vector suites under spec/vectors/*.json.
  for (const name of listJson(path.join(SPEC_DIR, 'vectors'))) {
    files.push(path.join('vectors', name));
  }

  return files;
}

function readIfExists(file) {
  return fs.existsSync(file) ? fs.readFileSync(file, 'utf8') : null;
}

function main() {
  const files = collectFiles();
  const drift = [];
  const synced = [];

  for (const rel of files) {
    const src = path.join(SPEC_DIR, rel);
    const dest = path.join(PKG_DIR, rel);
    const srcContent = fs.readFileSync(src, 'utf8');
    const destContent = readIfExists(dest);

    if (srcContent === destContent) continue;

    if (SYNC) {
      fs.mkdirSync(path.dirname(dest), { recursive: true });
      fs.writeFileSync(dest, srcContent);
      synced.push(rel);
    } else {
      drift.push(rel);
    }
  }

  if (SYNC) {
    if (synced.length === 0) {
      console.log('packages/spec is already in sync with spec/.');
    } else {
      console.log(`Synced ${synced.length} file(s) into packages/spec/:`);
      for (const rel of synced) console.log(`  - ${rel}`);
    }
    return;
  }

  if (drift.length > 0) {
    console.error('Drift detected between spec/ and packages/spec/:');
    for (const rel of drift) console.error(`  - ${rel}`);
    console.error('Run `node scripts/check-vectors-sync.js --sync` to fix.');
    process.exit(1);
  }

  console.log(`All ${files.length} spec file(s) in packages/spec/ match spec/.`);
}

main();

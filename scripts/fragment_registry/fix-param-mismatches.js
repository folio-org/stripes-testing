#!/usr/bin/env node
'use strict';

/**
 * fix-param-mismatches.js
 *
 * USED FOR FRAGMENT_REGISTRY MAINTENANCE ONLY (./doc/fragments) — NOT PART OF NORMAL TESTING!!!
 *
 * Applies targeted signature fixes to detail files based on the audit JSON.
 * Categories handled:
 *   spread     — detail uses (...), source has real params → replace with source sig
 *   fewer      — detail has fewer params than source → update to source sig
 *   more-real  — source genuinely removed params → update to source sig
 *   name-real  — param names differ (not source typos) → update to source sig
 *
 * Categories SKIPPED (detail is correct):
 *   more-extractor — extractor strips default-value params (createAlternativeTitleTypeViaAPI etc.)
 *   name-typo      — source has typos (lsLastPiece, credintials, etc.) → keep detail
 *   name-private   — source uses _param convention → keep detail
 */

const fs = require('fs');
const path = require('path');

const ROOT = path.join(__dirname, '..', '..');
const RESULTS_PATH = path.join(ROOT, 'doc', 'fragments', 'audit-results.json');

const DRY_RUN = !process.argv.includes('--apply');
if (DRY_RUN) console.log('DRY RUN — pass --apply to write\n');
else console.log('APPLY MODE\n');

// ── Methods to skip (detail is correct, source is wrong or limited) ───────────
const SKIP = new Set([
  // Extractor strips id=uuid() / body=fn() / destructured defaults:
  'createAlternativeTitleTypeViaAPI',
  'createClassificationTypeViaApi',
  'createInstanceNoteTypeViaApi',
  'createModesOfIssuanceViaApi',
  'getDefaultCheckInConfig',
  'createViaApi', // statisticalCodes — body=getDefaultStatisticalCode()
  'getDefaultNewOwner', // {id=uuid(), name, desc}={}
  // Source typos (detail spelling is correct):
  'verifyModalView', // source: lsLastPiece (typo)
  'verifySelectItemModal', // source: _instanceTitle (private convention)
  'createBatchGroupCredentialsViaApi', // source: credintials
  'updateBatchGroupCredentialsViaApi', // source: credintials
  'verifyPasswordDisplayed', // source: interfceCredentials
  'fillInfoSectionFields', // source: descripription
]);

// ── Load audit results ──────────────────────────────────────────────────────
const data = JSON.parse(fs.readFileSync(RESULTS_PATH, 'utf8'));
const byFile = new Map();

for (const r of data.results) {
  for (const p of r.issues.paramMismatches) {
    if (SKIP.has(p.name)) continue;
    if (!byFile.has(r.detailFile)) byFile.set(r.detailFile, []);
    byFile.get(r.detailFile).push({ ...p, sourceFile: r.sourceFile });
  }
}

// ── Signature replacement helper ────────────────────────────────────────────
// Replaces the params part of a method signature in a text string.
// Handles:
//   - name(old params)
//   - `name(old params)`  (backtick-wrapped)
// Returns updated text, or null if pattern not found.
function replaceSig(text, name, newSig) {
  // Build a regex that matches name( ... ) with any content between parens
  // We escape the name and match balanced-ish parens (single-line, non-greedy)
  // const escapedName = name.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');

  // Pattern: optional backtick, then name(anything up to balanced close paren)
  // We use a simple approach: find `name(` then find the matching `)`
  let pos = 0;
  let found = false;

  while (pos < text.length) {
    // Find next occurrence of name(
    const idx = text.indexOf(name + '(', pos);
    if (idx === -1) break;

    // Verify it's not part of a longer identifier (preceding char must be non-word)
    const before = idx > 0 ? text[idx - 1] : ' ';
    if (/\w/.test(before)) {
      pos = idx + 1;
      continue;
    }

    // Find matching close paren
    let depth = 0,
      i = idx + name.length;
    let closeIdx = -1;
    while (i < text.length) {
      if (text[i] === '(') depth++;
      else if (text[i] === ')') {
        depth--;
        if (depth === 0) {
          closeIdx = i;
          break;
        }
      }
      i++;
    }
    if (closeIdx === -1) {
      pos = idx + 1;
      continue;
    }

    // Replace name(old) with newSig
    text = text.slice(0, idx) + newSig + text.slice(closeIdx + 1);
    found = true;
    break; // only replace first occurrence per method per file
  }

  return found ? text : null;
}

// ── Process each file ────────────────────────────────────────────────────────
let totalFixed = 0,
  totalSkipped = 0;
const log = [];

for (const [detailFile, fixes] of byFile) {
  const detailPath = path.join(ROOT, detailFile);
  if (!fs.existsSync(detailPath)) {
    console.warn('MISSING:', detailFile);
    continue;
  }

  let text = fs.readFileSync(detailPath, 'utf8');
  let changed = false;
  const applied = [],
    skipped = [];

  for (const p of fixes) {
    // Extract just the params from sourceSig: "name(params)" → "params"
    const srcParamStart = p.sourceSig.indexOf('(');
    const srcParamEnd = p.sourceSig.lastIndexOf(')');
    if (srcParamStart === -1) {
      skipped.push(p.name + ' (no parens in sourceSig)');
      continue;
    }
    const srcParams = p.sourceSig.slice(srcParamStart + 1, srcParamEnd);

    // New signature = name(srcParams)
    const newSig = `${p.name}(${srcParams})`;

    const updated = replaceSig(text, p.name, newSig);
    if (updated !== null) {
      text = updated;
      changed = true;
      applied.push({ name: p.name, from: p.detailSig, to: newSig });
      totalFixed++;
    } else {
      skipped.push(p.name + ' (pattern not found in file)');
      totalSkipped++;
    }
  }

  if (changed) {
    log.push({ file: detailFile, applied, skipped });
    if (!DRY_RUN) fs.writeFileSync(detailPath, text, 'utf8');
  } else if (skipped.length) {
    log.push({ file: detailFile, applied: [], skipped });
  }
}

// ── Report ───────────────────────────────────────────────────────────────────
console.log(
  `${DRY_RUN ? '[DRY RUN] Would fix' : 'Fixed'} ${totalFixed} signatures across ${log.filter((l) => l.applied.length).length} files. ${totalSkipped} not found.\n`,
);

for (const entry of log) {
  if (entry.applied.length === 0 && entry.skipped.length === 0) continue;
  console.log('\n' + entry.file.split('/').pop());
  for (const a of entry.applied) {
    console.log(`  ✓  ${a.from}  →  ${a.to}`);
  }
  for (const s of entry.skipped) {
    console.log(`  ✗  ${s}`);
  }
}

if (DRY_RUN) console.log('\nRe-run with --apply to write.');

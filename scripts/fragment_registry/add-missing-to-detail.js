#!/usr/bin/env node
'use strict';

/**
 * add-missing-to-detail.js
 *
 * USED FOR FRAGMENT_REGISTRY MAINTENANCE ONLY (./doc/fragments) — NOT PART OF NORMAL TESTING!!!
 *
 * For each fragment detail file that has confirmed-public methods missing,
 * appends those methods at the end of the existing Functions: section.
 *
 * Rules:
 *  - Only processes confirmed-public (on export + used in tests)
 *  - Only adds; never removes or modifies existing lines
 *  - Preserves all existing formatting and descriptions
 *  - Skips any method already present in the detail file (by name)
 *  - If the detail file has no Functions: section, creates one
 *  - Accepts --module <name> to restrict to one module subtree
 *  - Dry-run by default; pass --apply to write files
 */

const fs = require('fs');
const path = require('path');

const ROOT = path.join(__dirname, '..', '..');
const RESULTS_PATH = path.join(ROOT, 'doc', 'fragments', 'audit-results.json');

const args = process.argv.slice(2);
const DRY_RUN = !args.includes('--apply');
const MODULE = (() => {
  const i = args.indexOf('--module');
  return i >= 0 ? args[i + 1] : null;
})();

if (DRY_RUN) {
  console.log('DRY RUN — pass --apply to write files\n');
} else {
  console.log('APPLY MODE — files will be modified\n');
}
if (MODULE) console.log(`Filtering to module: ${MODULE}\n`);

const data = JSON.parse(fs.readFileSync(RESULTS_PATH, 'utf8'));

// ── Detect all method names present in a detail file ─────────────
// Handles both formats used in detail files:
//   List format:   - `name(params)` description
//   Inline format: Functions: `name(params)`, `name2()` ...
//                  or mid-line: "... text. Functions: `name()` ..."
// Only method names are extracted (tokens that contain a '(' inside backticks).
function extractPresentNames(text) {
  const names = new Set();
  for (const line of text.split('\n')) {
    const t = line.trim();

    // Plain list entry: - `name( or - name(
    const listM = t.match(/^-\s+`?(\w+)\s*\(/);
    if (listM) {
      names.add(listM[1]);
      continue;
    }

    // Subheader list line: "- Label: `fn1()`, `fn2()` ..."
    // Any list line that has a word label ending in ':' before the first backtick
    if (t.startsWith('- ') && /^-\s+[^`]+:\s*`[^`]*\(/.test(t)) {
      const re = /`([^`]*\([^`]*)`/g;
      let m;
      while ((m = re.exec(t)) !== null) {
        const name = m[1].split('(')[0].trim().replace(/^`/, '');
        if (name) names.add(name);
      }
      continue;
    }

    // Inline Functions: label (at line start or mid-line after sentence)
    if (/\bFunctions\b[^:]*:/.test(t) && t.includes('`')) {
      const rest = t.replace(/^.*?\bFunctions\b[^:]*:\s*/, '');
      const re = /`([^`]*\([^`]*)`/g;
      let m;
      while ((m = re.exec(rest)) !== null) {
        const name = m[1].split('(')[0].trim().replace(/^`/, '');
        if (name) names.add(name);
      }
    }
  }
  return names;
}

// ── Convert inline Functions: line to list items ──────────────────
// Input:  "Functions: `fn1(a)` desc, `fn2()` desc2"
// Output: ["- `fn1(a)` desc", "- `fn2()` desc2"]
function inlineToListItems(inlineLine) {
  // Strip the "Functions:" prefix
  const content = inlineLine.replace(/^Functions:\s*/, '').trim();
  if (!content) return [];

  // Split on comma + optional whitespace + backtick (the start of the next entry)
  // We split on `,\s*(?=`)` to avoid splitting inside descriptions
  const parts = content.split(/,\s*(?=`)/);
  return parts
    .map((p) => p.trim())
    .filter(Boolean)
    .map((p) => `- ${p}`);
}

// ── Filter to fragments with confirmed-public missing ─────────────
let targets = data.results.filter((r) =>
  r.issues.missingFromDetail.some((i) => i.classification === 'confirmed-public'),
);
if (MODULE) {
  targets = targets.filter((r) => r.sourceFile.includes(MODULE));
}

console.log(`Fragments to update: ${targets.length}`);
let totalAdded = 0;
let filesModified = 0;
const log = [];

for (const r of targets) {
  const detailPath = path.join(ROOT, r.detailFile);
  const confirmed = r.issues.missingFromDetail
    .filter((i) => i.classification === 'confirmed-public')
    .sort((a, b) => a.name.localeCompare(b.name));

  if (confirmed.length === 0) continue;

  const original = fs.readFileSync(detailPath, 'utf8');
  const lines = original.split('\n');

  // Build set of names already present (works for both formats).
  // After inlineToListItems conversion the names appear twice — once from
  // the original inline line, once from the new list items. extractPresentNames
  // handles both, so the dedup always works correctly on the ORIGINAL text
  // before writing (we must not read the intermediate state mid-transform).
  const alreadyPresent = extractPresentNames(original);

  // Which ones are genuinely absent?
  const toAdd = confirmed.filter((i) => !alreadyPresent.has(i.name));
  if (toAdd.length === 0) continue;

  const newEntries = toAdd.map((i) => `- ${i.sig}`);

  // ── Detect format and find the Functions: line index ─────────────
  // Matches: "Functions:", "Functions (100+):", "text. Functions: ..."
  let fnLineIdx = -1;
  let isInline = false;

  for (let i = 0; i < lines.length; i++) {
    const t = lines[i].trim();
    if (/\bFunctions\b[^:]*:/.test(t)) {
      fnLineIdx = i;
      // Inline: the line has method signatures in backticks after the colon
      isInline = /\bFunctions\b[^:]*:.*`[^`]*\(/.test(t);
      break;
    }
  }

  let updated;

  if (fnLineIdx === -1) {
    // No Functions: section at all — append a new list section
    updated = original.trimEnd() + '\nFunctions:\n' + newEntries.join('\n') + '\n';
  } else if (isInline) {
    // Convert inline → list, then append new entries that aren't already in the converted list
    const listItems = inlineToListItems(lines[fnLineIdx]);
    // Names already covered by the converted list items
    const convertedNames = new Set(
      listItems
        .map((li) => {
          const m = li.match(/^-\s+`?(\w+)\s*[(\s]/);
          return m ? m[1] : null;
        })
        .filter(Boolean),
    );
    const newEntriesFiltered = newEntries.filter((e) => {
      const m = e.match(/^-\s+`?(\w+)\s*[(\s]/);
      return m ? !convertedNames.has(m[1]) : true;
    });

    const before = lines.slice(0, fnLineIdx);
    const after = lines.slice(fnLineIdx + 1);

    updated = [...before, 'Functions:', ...listItems, ...newEntriesFiltered, ...after].join('\n');
  } else {
    // List format — find last non-blank line of the Functions: section
    let insertAfter = fnLineIdx;
    for (let i = fnLineIdx + 1; i < lines.length; i++) {
      const t = lines[i].trim();
      if (/^#{1,4}\s/.test(t)) break;
      if (/^Named exports/i.test(t)) break;
      if (t !== '') insertAfter = i;
    }

    const before = lines.slice(0, insertAfter + 1);
    const after = lines.slice(insertAfter + 1);
    const sep = lines[insertAfter].trim() !== '' ? [''] : [];
    updated = [...before, ...sep, ...newEntries, ...after].join('\n');
  }

  log.push({
    file: r.detailFile,
    format: fnLineIdx === -1 ? 'no-section' : isInline ? 'inline→list' : 'list',
    added: toAdd.map((i) => i.sig),
    skippedAlreadyPresent: confirmed.length - toAdd.length,
  });

  if (!DRY_RUN) {
    fs.writeFileSync(detailPath, updated, 'utf8');
  }

  totalAdded += toAdd.length;
  filesModified++;
}

// ── Report ────────────────────────────────────────────────────────
console.log(
  `\n${DRY_RUN ? '[DRY RUN] Would modify' : 'Modified'} ${filesModified} files, adding ${totalAdded} method entries.\n`,
);

for (const entry of log) {
  console.log(`\n  ${entry.file}`);
  if (entry.skippedAlreadyPresent > 0) {
    console.log(`    (${entry.skippedAlreadyPresent} already present, skipped)`);
  }
  for (const sig of entry.added) {
    console.log(`    + ${sig}`);
  }
}

if (DRY_RUN) {
  console.log('\nRe-run with --apply to write changes.');
}

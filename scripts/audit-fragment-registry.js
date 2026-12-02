#!/usr/bin/env node
'use strict';

const fs = require('fs');
const path = require('path');

const ROOT = path.join(__dirname, '..');
const REGISTRY_PATH = path.join(ROOT, 'doc', 'fragments', 'FRAGMENT_REGISTRY.md');
const DETAILS_DIR = path.join(ROOT, 'doc', 'fragments', 'details');
const FRAGMENTS_DIR = path.join(ROOT, 'cypress', 'support', 'fragments');

// ─── Registry parser ───────────────────────────────────────────────
function parseRegistry(text) {
  const entries = [];
  for (const line of text.split('\n')) {
    const m = line.match(/^details\/([^\s]+\.md)\s+->/);
    if (m) entries.push(m[1]);
  }
  return entries;
}

// ─── Decode detail filename to source path ─────────────────────────
// Rule: strip .md, replace __ with /, prepend cypress/support/fragments/, append .js
function decodeDetailPath(detailFile) {
  const withoutExt = detailFile.replace(/\.md$/, '');
  const relPath = withoutExt.split('__').join('/');
  return path.join(FRAGMENTS_DIR, relPath + '.js');
}

// ─── Parse functions from detail file ──────────────────────────────
function parseDetailFunctions(text) {
  const lines = text.split('\n');
  let inFunctions = false;
  const fns = [];

  for (const line of lines) {
    const t = line.trim();

    if (/^Functions:\s*$/.test(t) || /^## Functions\s*$/.test(t)) {
      inFunctions = true;
      continue;
    }
    if (!inFunctions) continue;
    // Stop at next heading
    if (/^#{1,4}\s/.test(t)) { inFunctions = false; continue; }
    // Skip blank lines
    if (t === '') continue;

    if (t.startsWith('- ')) {
      let sig = t.slice(2).trim();

      // Strip backtick wrapper: `fn(a, b)` description text
      if (sig.startsWith('`')) {
        const end = sig.indexOf('`', 1);
        sig = end > -1 ? sig.slice(1, end) : sig.slice(1);
      }

      // Strip trailing description after em-dash / en-dash
      sig = sig.split(/\s+[—–]\s+/)[0].trim();

      const parenOpen = sig.indexOf('(');
      const parenClose = sig.lastIndexOf(')');

      if (parenOpen > -1 && parenClose >= parenOpen) {
        const name = sig.slice(0, parenOpen).trim();
        const rawParams = sig.slice(parenOpen + 1, parenClose).trim();
        const params = parseParams(rawParams);
        if (name) fns.push({ name, params, raw: sig });
      } else {
        // No parens — just a bare name
        const name = sig.replace(/\s.*/, '');
        if (name) fns.push({ name, params: null, raw: sig });
      }
    }
  }

  return fns;
}

// ─── Normalize a params string into a list of param names ──────────
function parseParams(str) {
  if (!str) return [];
  const result = [];
  let depth = 0;
  let current = '';

  for (const ch of str + ',') {
    if ('({['.includes(ch)) { depth++; current += ch; }
    else if (')}]'.includes(ch)) { depth--; current += ch; }
    else if (ch === ',' && depth === 0) {
      const p = normalizeParam(current.trim());
      if (p) result.push(p);
      current = '';
    } else {
      current += ch;
    }
  }
  return result;
}

function normalizeParam(p) {
  if (!p) return '';
  p = p.replace(/^\.\.\./, ''); // rest param: ...args → args
  p = p.split('=')[0].trim();   // default value: a = 1 → a
  if (p.startsWith('{')) return '{...}';
  if (p.startsWith('[')) return '[...]';
  return p;
}

// ─── Merge multiline signatures so regex can match them ────────────
function mergeMultilineSignatures(lines) {
  const result = [];
  let i = 0;
  while (i < lines.length) {
    const line = lines[i];
    const trimmed = line.trim();
    // Skip comments and strings
    if (trimmed.startsWith('//') || trimmed.startsWith('*') || trimmed.startsWith('/*')) {
      result.push(line);
      i++;
      continue;
    }
    const opens = (line.match(/\(/g) || []).length;
    const closes = (line.match(/\)/g) || []).length;
    if (opens > closes && opens > 0) {
      let merged = line;
      let totalOpens = opens;
      let totalCloses = closes;
      let j = i + 1;
      while (j < lines.length && j - i < 10 && totalCloses < totalOpens) {
        const next = lines[j].trim();
        totalOpens += (next.match(/\(/g) || []).length;
        totalCloses += (next.match(/\)/g) || []).length;
        merged += ' ' + next;
        j++;
      }
      result.push(merged);
      i = j;
    } else {
      result.push(line);
      i++;
    }
  }
  return result;
}

// ─── Keywords that should never be method names ────────────────────
const SKIP_NAMES = new Set([
  'if', 'for', 'while', 'switch', 'catch', 'try', 'do', 'with',
  'function', 'class', 'return', 'throw', 'new', 'delete', 'typeof',
  'instanceof', 'void', 'in', 'of', 'case', 'break', 'continue',
  'constructor',
]);

// ─── Extract public functions from JS source ───────────────────────
function parseSourceFunctions(text) {
  const fns = new Map();
  const lines = mergeMultilineSignatures(text.split('\n'));

  // Ordered patterns: more specific first
  const patterns = [
    // static [async] name(params) {
    [/^\s+static\s+(?:async\s+)?(\w+)\s*\(([^)]*)\)\s*[\{:]/, 'grp2'],
    // export [async] function name(params)
    [/^export\s+(?:async\s+)?function\s+(\w+)\s*\(([^)]*)\)/, 'grp2'],
    // export const name = [async] (params) =>
    [/^export\s+const\s+(\w+)\s*=\s*(?:async\s+)?\(([^)]*)\)\s*=>/, 'grp2'],
    // export const name = singleParam =>
    [/^export\s+const\s+(\w+)\s*=\s*(?:async\s+)?([A-Za-z_$][\w$]*)\s*=>/, 'single'],
    // export const name = [async] function*(params)
    [/^export\s+const\s+(\w+)\s*=\s*(?:async\s+)?function\s*\*?\s*\(([^)]*)\)/, 'grp2'],
    // name: [async] (params) =>
    [/^\s{2,}(\w+)\s*:\s*(?:async\s+)?\(([^)]*)\)\s*=>/, 'grp2'],
    // name: singleParam =>
    [/^\s{2,}(\w+)\s*:\s*(?:async\s+)?([A-Za-z_$][\w$]*)\s*=>/, 'single'],
    // name: [async] function*(params)
    [/^\s{2,}(\w+)\s*:\s*(?:async\s+)?function\s*\*?\s*\(([^)]*)\)/, 'grp2'],
    // [async] name(params) {   (object method shorthand — must come last to avoid false positives)
    [/^\s{2,}(?:async\s+)?(\w+)\s*\(([^)]*)\)\s*\{/, 'grp2'],
  ];

  for (const line of lines) {
    const t = line.trim();
    if (t.startsWith('//') || t.startsWith('*') || t.startsWith('/*')) continue;

    for (const [re, type] of patterns) {
      const m = line.match(re);
      if (!m) continue;
      const name = m[1];
      if (!name || SKIP_NAMES.has(name)) continue;
      // Skip private-convention names
      if (name.startsWith('_')) continue;
      // Skip if already found
      if (fns.has(name)) continue;

      let params;
      if (type === 'single') {
        // m[2] is a bare single param (no parens)
        const bare = normalizeParam(m[2]);
        params = bare ? [bare] : [];
      } else {
        params = parseParams(m[2] || '');
      }
      fns.set(name, { name, params, raw: t });
      break;
    }
  }

  return fns;
}

// ─── Compare two param lists ────────────────────────────────────────
function compareParams(detailParams, sourceParams) {
  if (detailParams === null || sourceParams === null) return 'unknown';
  if (detailParams.length !== sourceParams.length) return 'count-mismatch';
  for (let i = 0; i < detailParams.length; i++) {
    if (detailParams[i] !== sourceParams[i]) return 'name-mismatch';
  }
  return 'ok';
}

function fmtSig(name, params) {
  if (params === null) return name;
  return `${name}(${params.join(', ')})`;
}

// ─── Detect barrel/constants-only files ────────────────────────────
function classifyDetailFile(text) {
  const header = text.split('\n').slice(0, 5).join('\n').toLowerCase();
  if (/barrel|re-export|re-exports|contains no (interactive )?functions/.test(header)) return 'barrel';
  if (/exports.*constant|string constant|constants module|static.*data|no.*function/.test(header)) return 'constants';
  return 'normal';
}

// ─── Main ──────────────────────────────────────────────────────────
const registryText = fs.readFileSync(REGISTRY_PATH, 'utf8');
const detailFiles = parseRegistry(registryText);
console.log(`Found ${detailFiles.length} registry entries`);

const results = [];

for (const detailFileName of detailFiles) {
  const detailPath = path.join(DETAILS_DIR, detailFileName);
  const sourcePath = decodeDetailPath(detailFileName);
  const displaySource = path.relative(ROOT, sourcePath).replace(/\\/g, '/');
  const displayDetail = 'doc/fragments/details/' + detailFileName;

  const result = {
    detailFile: displayDetail,
    sourceFile: displaySource,
    status: 'ok',
    kind: 'normal',
    issues: [],
    detailFnCount: 0,
    sourceFnCount: 0,
  };

  // Check detail file exists
  if (!fs.existsSync(detailPath)) {
    result.status = 'missing-detail';
    results.push(result);
    continue;
  }

  const detailText = fs.readFileSync(detailPath, 'utf8');
  result.kind = classifyDetailFile(detailText);

  // Check source exists
  if (!fs.existsSync(sourcePath)) {
    result.status = 'missing-source';
    results.push(result);
    continue;
  }

  // For barrel/constants files skip deep comparison
  if (result.kind !== 'normal') {
    result.status = 'skipped';
    results.push(result);
    continue;
  }

  const detailFns = parseDetailFunctions(detailText);
  result.detailFnCount = detailFns.length;

  // Check if detail has no functions section at all
  if (detailFns.length === 0 && !detailText.includes('Functions:')) {
    result.status = 'no-functions-section';
    results.push(result);
    continue;
  }

  const sourceText = fs.readFileSync(sourcePath, 'utf8');
  const sourceFns = parseSourceFunctions(sourceText);
  result.sourceFnCount = sourceFns.size;

  const detailMap = new Map(detailFns.map(f => [f.name, f]));

  // 1. In detail but not in source
  for (const [name, fn] of detailMap) {
    if (!sourceFns.has(name)) {
      result.issues.push({ type: 'extra-in-detail', name, detailSig: fn.raw, sourceSig: null });
    }
  }

  // 2. In source but not in detail
  for (const [name, fn] of sourceFns) {
    if (!detailMap.has(name)) {
      result.issues.push({ type: 'missing-from-detail', name, detailSig: null, sourceSig: fmtSig(fn.name, fn.params) });
    }
  }

  // 3. Parameter mismatches (methods present in both)
  for (const [name, detailFn] of detailMap) {
    const sourceFn = sourceFns.get(name);
    if (!sourceFn) continue;
    const cmp = compareParams(detailFn.params, sourceFn.params);
    if (cmp !== 'ok' && cmp !== 'unknown') {
      result.issues.push({
        type: 'param-mismatch',
        subtype: cmp,
        name,
        detailSig: detailFn.raw,
        sourceSig: fmtSig(sourceFn.name, sourceFn.params),
      });
    }
  }

  result.status = result.issues.length === 0 ? 'ok' : 'issues';
  results.push(result);
}

// ─── Build report ──────────────────────────────────────────────────
const counts = {
  total: results.length,
  ok: results.filter(r => r.status === 'ok').length,
  issues: results.filter(r => r.status === 'issues').length,
  missingSource: results.filter(r => r.status === 'missing-source').length,
  missingDetail: results.filter(r => r.status === 'missing-detail').length,
  skipped: results.filter(r => r.status === 'skipped').length,
  noFunctionsSection: results.filter(r => r.status === 'no-functions-section').length,
};

const issueBreakdown = {};
for (const r of results.filter(r => r.status === 'issues')) {
  for (const iss of r.issues) {
    issueBreakdown[iss.type] = (issueBreakdown[iss.type] || 0) + 1;
  }
}

const now = new Date().toISOString().slice(0, 10);
const md = [];

md.push('# Fragment Registry Audit Report');
md.push('');
md.push(`**Date:** ${now}  `);
md.push(`**Total fragments in registry:** ${counts.total}  `);
md.push('');
md.push('| Status | Count |');
md.push('|--------|-------|');
md.push(`| ✅ OK (fully matching) | ${counts.ok} |`);
md.push(`| ⚠️ Has discrepancies | ${counts.issues} |`);
md.push(`| ❌ Source file not found | ${counts.missingSource} |`);
md.push(`| ❌ Detail file not found | ${counts.missingDetail} |`);
md.push(`| ℹ️ No Functions section in detail | ${counts.noFunctionsSection} |`);
md.push(`| ⏭️ Skipped (barrel/constants) | ${counts.skipped} |`);
md.push('');
md.push('**Issue breakdown (across all discrepancy fragments):**  ');
md.push('');
md.push('| Issue type | Count |');
md.push('|------------|-------|');
md.push(`| Extra in detail (documented but not in source) | ${issueBreakdown['extra-in-detail'] || 0} |`);
md.push(`| Missing from detail (in source but not documented) | ${issueBreakdown['missing-from-detail'] || 0} |`);
md.push(`| Parameter count mismatch | ${issueBreakdown['param-mismatch']?.['count-mismatch'] || (results.flatMap(r=>r.issues).filter(i=>i.type==='param-mismatch'&&i.subtype==='count-mismatch').length)} |`);
md.push(`| Parameter name mismatch | ${results.flatMap(r=>r.issues).filter(i=>i.type==='param-mismatch'&&i.subtype==='name-mismatch').length} |`);
md.push('');
md.push('> **Note on "missing from detail":** The source extractor uses regex patterns and may surface');
md.push('> internal helper functions or Cypress callback closures that are not truly public API.');
md.push('> Review these with judgment — a method genuinely added to the public interface warrants updating the detail file.');
md.push('');
md.push('---');

// ── Missing source files ──
const missingSources = results.filter(r => r.status === 'missing-source');
if (missingSources.length) {
  md.push('');
  md.push(`## ❌ Missing Source Files (${missingSources.length})`);
  md.push('');
  md.push('The detail file exists but the decoded JS path does not exist on disk.  ');
  md.push('This usually means the file was renamed, moved, or the registry decode rule is wrong.');
  md.push('');
  md.push('| Detail file | Expected source path |');
  md.push('|-------------|---------------------|');
  for (const r of missingSources) {
    md.push(`| \`${r.detailFile}\` | \`${r.sourceFile}\` |`);
  }
}

// ── Missing detail files ──
const missingDetails = results.filter(r => r.status === 'missing-detail');
if (missingDetails.length) {
  md.push('');
  md.push(`## ❌ Missing Detail Files (${missingDetails.length})`);
  md.push('');
  for (const r of missingDetails) {
    md.push(`- \`${r.detailFile}\``);
  }
}

// ── No functions section ──
const noFns = results.filter(r => r.status === 'no-functions-section');
if (noFns.length) {
  md.push('');
  md.push(`## ℹ️ No Functions Section in Detail (${noFns.length})`);
  md.push('');
  md.push('These detail files exist and have a matching source, but contain no `Functions:` section.');
  md.push('');
  for (const r of noFns) {
    md.push(`- \`${r.sourceFile}\``);
  }
}

// ── Skipped ──
const skipped = results.filter(r => r.status === 'skipped');
if (skipped.length) {
  md.push('');
  md.push(`## ⏭️ Skipped (Barrel / Constants-only) (${skipped.length})`);
  md.push('');
  md.push('<details><summary>Click to expand</summary>');
  md.push('');
  for (const r of skipped) {
    md.push(`- \`${r.sourceFile}\` _(${r.kind})_`);
  }
  md.push('');
  md.push('</details>');
}

// ── Discrepancies ──
const discrepancies = results.filter(r => r.status === 'issues');
if (discrepancies.length) {
  md.push('');
  md.push(`## ⚠️ Fragments with Discrepancies (${discrepancies.length})`);

  for (const r of discrepancies) {
    const extra = r.issues.filter(i => i.type === 'extra-in-detail');
    const missing = r.issues.filter(i => i.type === 'missing-from-detail');
    const mismatches = r.issues.filter(i => i.type === 'param-mismatch');

    md.push('');
    md.push(`### \`${r.sourceFile}\``);
    md.push('');
    md.push(`_Detail: \`${r.detailFile}\` · Detail fns: ${r.detailFnCount} · Source fns: ${r.sourceFnCount}_`);
    md.push('');

    if (extra.length) {
      md.push(`**📄 In detail but not found in source (${extra.length})**`);
      md.push('');
      md.push('| Detail signature |');
      md.push('|-----------------|');
      for (const iss of extra) {
        md.push(`| \`${iss.detailSig}\` |`);
      }
      md.push('');
    }

    if (missing.length) {
      md.push(`**🔍 In source but not in detail (${missing.length})**`);
      md.push('');
      md.push('| Source signature |');
      md.push('|-----------------|');
      for (const iss of missing) {
        md.push(`| \`${iss.sourceSig}\` |`);
      }
      md.push('');
    }

    if (mismatches.length) {
      md.push(`**📐 Parameter mismatches (${mismatches.length})**`);
      md.push('');
      md.push('| Method | Detail | Source | Mismatch type |');
      md.push('|--------|--------|--------|--------------|');
      for (const iss of mismatches) {
        md.push(`| \`${iss.name}\` | \`${iss.detailSig}\` | \`${iss.sourceSig}\` | ${iss.subtype} |`);
      }
      md.push('');
    }
  }
}

// ── OK fragments ──
const okFragments = results.filter(r => r.status === 'ok');
md.push('');
md.push(`## ✅ OK Fragments (${okFragments.length})`);
md.push('');
md.push('<details><summary>Click to expand</summary>');
md.push('');
for (const r of okFragments) {
  md.push(`- \`${r.sourceFile}\` _(${r.detailFnCount} fns)_`);
}
md.push('');
md.push('</details>');

const reportText = md.join('\n');
const outputPath = path.join(ROOT, 'doc', 'fragments', 'audit-report.md');
fs.writeFileSync(outputPath, reportText, 'utf8');

// Also write structured JSON for the HTML artifact
const jsonOutput = {
  meta: {
    date: now,
    total: counts.total,
    counts,
    issueBreakdown: {
      extraInDetail: issueBreakdown['extra-in-detail'] || 0,
      missingFromDetail: issueBreakdown['missing-from-detail'] || 0,
      paramMismatchCount: results.flatMap(r => r.issues).filter(i => i.type === 'param-mismatch' && i.subtype === 'count-mismatch').length,
      paramMismatchName: results.flatMap(r => r.issues).filter(i => i.type === 'param-mismatch' && i.subtype === 'name-mismatch').length,
    },
  },
  results: results.map(r => ({
    detailFile: r.detailFile,
    sourceFile: r.sourceFile,
    status: r.status,
    kind: r.kind,
    detailFnCount: r.detailFnCount,
    sourceFnCount: r.sourceFnCount,
    issues: r.issues,
  })),
};
const jsonPath = path.join(ROOT, 'doc', 'fragments', 'audit-results.json');
fs.writeFileSync(jsonPath, JSON.stringify(jsonOutput, null, 0), 'utf8');

console.log('\n=== AUDIT COMPLETE ===');
console.log(`Total:          ${counts.total}`);
console.log(`OK:             ${counts.ok}`);
console.log(`Discrepancies:  ${counts.issues}`);
console.log(`Missing source: ${counts.missingSource}`);
console.log(`Missing detail: ${counts.missingDetail}`);
console.log(`No fn section:  ${counts.noFunctionsSection}`);
console.log(`Skipped:        ${counts.skipped}`);
console.log(`\nReport: ${outputPath}`);

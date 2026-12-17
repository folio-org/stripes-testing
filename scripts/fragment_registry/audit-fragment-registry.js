#!/usr/bin/env node
'use strict';

/**
 * Fragment Registry Audit v2
 *
 * USED FOR FRAGMENT_REGISTRY MAINTENANCE ONLY (./doc/fragments) — NOT PART OF NORMAL TESTING!!!
 *
 * Improvements over v1:
 *  - Structure-aware source parser: only surfaces methods that sit directly
 *    on the exported object/class, not module-scope helpers
 *  - Test-usage cross-reference: confirms whether an "exported" method is
 *    actually called in cypress/e2e test files
 *  - Three-tier classification for every "missing from detail" candidate:
 *      confirmed-public  — on export AND used in tests
 *      unconfirmed       — on export but zero test-file usage
 *      likely-private    — module-scope, not on the export at all
 */

const fs = require('fs');
const path = require('path');

const ROOT = path.join(__dirname, '..', '..');
const REGISTRY_PATH = path.join(ROOT, 'doc', 'fragments', 'FRAGMENT_REGISTRY.md');
const DETAILS_DIR = path.join(ROOT, 'doc', 'fragments', 'details');
const FRAGMENTS_DIR = path.join(ROOT, 'cypress', 'support', 'fragments');
const E2E_DIR = path.join(ROOT, 'cypress', 'e2e');

const SKIP_NAMES = new Set([
  'if',
  'for',
  'while',
  'switch',
  'catch',
  'try',
  'do',
  'with',
  'function',
  'class',
  'return',
  'throw',
  'new',
  'delete',
  'typeof',
  'instanceof',
  'void',
  'in',
  'of',
  'case',
  'break',
  'continue',
  'constructor',
  'get',
  'set',
  'then',
  'catch',
  'finally',
  'describe',
  'it',
  'before',
  'after',
  'beforeEach',
  'afterEach',
  'context',
  'cy',
  'expect',
  'assert',
]);

// ─────────────────────────────────────────────────────────────────────────────
// 1. File utilities
// ─────────────────────────────────────────────────────────────────────────────

function findFiles(dir, testFn, results = []) {
  if (!fs.existsSync(dir)) return results;
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) findFiles(full, testFn, results);
    else if (testFn(entry.name)) results.push(full);
  }
  return results;
}

function parseRegistry(text) {
  const entries = [];
  for (const line of text.split('\n')) {
    const m = line.match(/^details\/([^\s]+\.md)\s+->/);
    if (m) entries.push(m[1]);
  }
  return entries;
}

function decodeDetailPath(detailFile) {
  const withoutExt = detailFile.replace(/\.md$/, '');
  const relPath = withoutExt.split('__').join('/');
  return path.join(FRAGMENTS_DIR, relPath + '.js');
}

// ─────────────────────────────────────────────────────────────────────────────
// 2. Param parsing (shared)
// ─────────────────────────────────────────────────────────────────────────────

function normalizeParam(p) {
  if (!p) return '';
  p = p.replace(/^\.\.\./, '');
  p = p.split('=')[0].trim();
  if (p.startsWith('{')) return '{...}';
  if (p.startsWith('[')) return '[...]';
  return p;
}

function parseParams(str) {
  if (!str || !str.trim()) return [];
  const result = [];
  let depth = 0,
    current = '';
  for (const ch of str + ',') {
    if ('({['.includes(ch)) {
      depth++;
      current += ch;
    } else if (')}]'.includes(ch)) {
      depth--;
      current += ch;
    } else if (ch === ',' && depth === 0) {
      const p = normalizeParam(current.trim());
      if (p) result.push(p);
      current = '';
    } else {
      current += ch;
    }
  }
  return result;
}

function fmtSig(name, params) {
  if (!Array.isArray(params)) return name;
  return `${name}(${params.join(', ')})`;
}

// ─────────────────────────────────────────────────────────────────────────────
// 3. Comment and string stripping
//    Preserves newlines so line numbers stay intact for depth tracking.
// ─────────────────────────────────────────────────────────────────────────────

function stripCommentsAndStrings(text) {
  let result = '';
  let i = 0;
  const len = text.length;

  while (i < len) {
    const ch = text[i];
    const ch2 = text[i + 1];

    // Block comment /* ... */
    if (ch === '/' && ch2 === '*') {
      i += 2;
      while (i < len) {
        if (text[i] === '\n') {
          result += '\n';
          i++;
        } else if (text[i] === '*' && text[i + 1] === '/') {
          i += 2;
          break;
        } else {
          result += ' ';
          i++;
        }
      }
      continue;
    }

    // Line comment // ...
    if (ch === '/' && ch2 === '/') {
      while (i < len && text[i] !== '\n') {
        result += ' ';
        i++;
      }
      continue;
    }

    // Single / double quoted strings
    if (ch === '"' || ch === "'") {
      result += ' ';
      i++;
      while (i < len) {
        if (text[i] === '\n') {
          result += '\n';
          i++;
          break;
        }
        if (text[i] === '\\') {
          result += '  ';
          i += 2;
          continue;
        }
        if (text[i] === ch) {
          result += ' ';
          i++;
          break;
        }
        result += ' ';
        i++;
      }
      continue;
    }

    // Template literals (simplified — doesn't recurse into ${})
    if (ch === '`') {
      result += ' ';
      i++;
      let depth = 0;
      while (i < len) {
        if (text[i] === '\\') {
          result += '  ';
          i += 2;
          continue;
        }
        if (text[i] === '$' && text[i + 1] === '{') {
          depth++;
          result += '  ';
          i += 2;
          continue;
        }
        if (depth > 0 && text[i] === '}') {
          depth--;
          result += ' ';
          i++;
          continue;
        }
        if (depth === 0 && text[i] === '`') {
          result += ' ';
          i++;
          break;
        }
        if (text[i] === '\n') {
          result += '\n';
          i++;
        } else {
          result += ' ';
          i++;
        }
      }
      continue;
    }

    result += ch;
    i++;
  }
  return result;
}

// ─────────────────────────────────────────────────────────────────────────────
// 4. Structure-aware source parser
//
//    Returns:
//      exported    Map<name, {name, params, raw, source}>
//        source values: 'named-export' | 'export-default-object' | 'export-default-class'
//      moduleScope Map<name, {name, params, raw}>  (private helpers)
// ─────────────────────────────────────────────────────────────────────────────

function tryExtractMethodLine(trimmed, context) {
  // context: 'object' | 'class' (determines whether static is required)

  // Class context: only static methods are public test API
  if (context === 'class') {
    let m = trimmed.match(/^static\s+(?:async\s+)?(\w+)\s*\(([^)]*)\)/);
    if (m && !SKIP_NAMES.has(m[1])) {
      return { name: m[1], params: parseParams(m[2] || '') };
    }
    return null;
  }

  // Object context: several sub-patterns
  // Skip lines that clearly aren't method definitions
  if (/^[}\],]/.test(trimmed)) return null;
  if (/^(\/\/|\/\*)/.test(trimmed)) return null;

  let m;

  // 1. Shorthand async/sync method: [async] name(params) {
  //    No colon before the parens.
  m = trimmed.match(/^(?:async\s+)?(\w+)\s*\(([^)]*)\)\s*[{,]?/);
  if (m && !SKIP_NAMES.has(m[1])) {
    // Reject if there's a colon immediately before the paren group
    // (that would be a property: (params) => pattern handled below)
    const colonIdx = trimmed.indexOf(':');
    const parenIdx = trimmed.indexOf('(');
    if (colonIdx === -1 || parenIdx < colonIdx) {
      // Check it's not a bare function call: must be followed by { or end of line
      const after = trimmed.slice(m[0].length).trim();
      if (!after.startsWith('(') && !after.startsWith('.') && !after.startsWith('[')) {
        return { name: m[1], params: parseParams(m[2] || '') };
      }
    }
  }

  // 2. Property with arrow: name: [async] (params) =>
  m = trimmed.match(/^(\w+)\s*:\s*(?:async\s+)?\(([^)]*)\)\s*=>/);
  if (m && !SKIP_NAMES.has(m[1])) {
    return { name: m[1], params: parseParams(m[2] || '') };
  }

  // 3. Property with function expression: name: [async] function*(params)
  m = trimmed.match(/^(\w+)\s*:\s*(?:async\s+)?function\s*\*?\s*\(([^)]*)\)/);
  if (m && !SKIP_NAMES.has(m[1])) {
    return { name: m[1], params: parseParams(m[2] || '') };
  }

  // 4. Single-param arrow without parens: name: [async] param =>
  m = trimmed.match(/^(\w+)\s*:\s*(?:async\s+)?([A-Za-z_$][\w$]*)\s*=>/);
  if (m && !SKIP_NAMES.has(m[1]) && !SKIP_NAMES.has(m[2])) {
    return { name: m[1], params: [normalizeParam(m[2])] };
  }

  return null;
}

function extractExportedMethods(rawText) {
  const stripped = stripCommentsAndStrings(rawText);
  const lines = stripped.split('\n');

  const exported = new Map();
  const moduleScope = new Map();

  // ── Pass 1: Named exports at module scope (always public) ────────
  for (let i = 0; i < lines.length; i++) {
    const line = lines[i];
    if (!/^export\s/.test(line)) continue;

    // export [async] function[*] name(params)
    let m = line.match(/^export\s+(?:async\s+)?function\s*\*?\s*(\w+)\s*\(([^)]*)\)/);
    if (m && !SKIP_NAMES.has(m[1])) {
      exported.set(m[1], {
        name: m[1],
        params: parseParams(m[2] || ''),
        raw: line.trim(),
        source: 'named-export',
      });
      continue;
    }

    // export const name = [async] (params) =>
    m = line.match(/^export\s+const\s+(\w+)\s*=\s*(?:async\s+)?\(([^)]*)\)\s*=>/);
    if (m && !SKIP_NAMES.has(m[1])) {
      exported.set(m[1], {
        name: m[1],
        params: parseParams(m[2] || ''),
        raw: line.trim(),
        source: 'named-export',
      });
      continue;
    }

    // export const name = [async] function*(params)
    m = line.match(/^export\s+const\s+(\w+)\s*=\s*(?:async\s+)?function\s*\*?\s*\(([^)]*)\)/);
    if (m && !SKIP_NAMES.has(m[1])) {
      exported.set(m[1], {
        name: m[1],
        params: parseParams(m[2] || ''),
        raw: line.trim(),
        source: 'named-export',
      });
      continue;
    }

    // export const name = [async] param =>
    m = line.match(/^export\s+const\s+(\w+)\s*=\s*(?:async\s+)?([A-Za-z_$][\w$]*)\s*=>/);
    if (m && !SKIP_NAMES.has(m[1]) && !SKIP_NAMES.has(m[2])) {
      exported.set(m[1], {
        name: m[1],
        params: [normalizeParam(m[2])],
        raw: line.trim(),
        source: 'named-export',
      });
      continue;
    }
  }

  // ── Pass 2: export default { ... } or export default class ───────
  // Find the boundary start line and type
  let exportDefaultLine = -1;
  let exportDefaultType = 'none'; // 'object' | 'class'

  for (let i = 0; i < lines.length; i++) {
    const t = lines[i].trim();
    if (/^export\s+default\s+class(\s|{)/.test(t)) {
      exportDefaultType = 'class';
      exportDefaultLine = i;
      break;
    }
    if (
      /^export\s+default\s+(?:Object\.(freeze|assign)\s*\(?\s*)?\{/.test(t) ||
      /^export\s+default\s*\{/.test(t)
    ) {
      exportDefaultType = 'object';
      exportDefaultLine = i;
      break;
    }
  }

  if (exportDefaultType !== 'none' && exportDefaultLine >= 0) {
    // Track brace depth from the opening { of the export
    let depth = 0;
    let inExport = false;

    for (let i = exportDefaultLine; i < lines.length; i++) {
      const line = lines[i];

      // Count braces character by character (stripped text has no string interference)
      let lineDepthDelta = 0;
      for (const ch of line) {
        if (ch === '{') lineDepthDelta++;
        else if (ch === '}') lineDepthDelta--;
      }

      if (!inExport) {
        // The first { we encounter on the export default line opens the boundary
        if (line.includes('{')) {
          inExport = true;
          depth = lineDepthDelta; // depth after processing this line
          // Don't try to extract on the opening line itself
        }
        continue;
      }

      // depth == 1 means we're one level inside the exported object/class
      if (depth === 1) {
        const trimmed = line.trim();
        const sig = tryExtractMethodLine(trimmed, exportDefaultType);
        if (sig && !SKIP_NAMES.has(sig.name) && !exported.has(sig.name)) {
          exported.set(sig.name, {
            ...sig,
            raw: trimmed,
            source:
              exportDefaultType === 'class' ? 'export-default-class' : 'export-default-object',
          });
        }
      }

      depth += lineDepthDelta;
      if (depth <= 0) break; // end of export default
    }
  }

  // ── Pass 3: Module-scope non-exported functions (private helpers) ─
  for (let i = 0; i < lines.length; i++) {
    const line = lines[i];

    // Must start at column 0 and must NOT start with 'export'
    if (/^\s/.test(line)) continue; // indented → inside something
    if (/^export/.test(line)) continue; // already handled
    if (/^import/.test(line)) continue;
    if (/^\/[/*]/.test(line)) continue;
    if (/^['"`]/.test(line)) continue;

    let m;

    // function name(params)
    m = line.match(/^(?:async\s+)?function\s*\*?\s*(\w+)\s*\(([^)]*)\)/);
    if (m && !SKIP_NAMES.has(m[1]) && !exported.has(m[1])) {
      moduleScope.set(m[1], { name: m[1], params: parseParams(m[2] || ''), raw: line.trim() });
      continue;
    }

    // const name = [async] (params) =>
    m = line.match(/^const\s+(\w+)\s*=\s*(?:async\s+)?\(([^)]*)\)\s*=>/);
    if (m && !SKIP_NAMES.has(m[1]) && !exported.has(m[1])) {
      moduleScope.set(m[1], { name: m[1], params: parseParams(m[2] || ''), raw: line.trim() });
      continue;
    }

    // const name = [async] function*(params)
    m = line.match(/^const\s+(\w+)\s*=\s*(?:async\s+)?function\s*\*?\s*\(([^)]*)\)/);
    if (m && !SKIP_NAMES.has(m[1]) && !exported.has(m[1])) {
      moduleScope.set(m[1], { name: m[1], params: parseParams(m[2] || ''), raw: line.trim() });
      continue;
    }

    // const name = [async] param =>  (single-param arrow)
    m = line.match(/^const\s+(\w+)\s*=\s*(?:async\s+)?([A-Za-z_$][\w$]*)\s*=>/);
    if (m && !SKIP_NAMES.has(m[1]) && !SKIP_NAMES.has(m[2]) && !exported.has(m[1])) {
      moduleScope.set(m[1], { name: m[1], params: [normalizeParam(m[2])], raw: line.trim() });
      continue;
    }
  }

  return { exported, moduleScope };
}

// ─────────────────────────────────────────────────────────────────────────────
// 5. Detail file parser (unchanged from v1)
// ─────────────────────────────────────────────────────────────────────────────

// Parse a single `name(params)` token from detail text into a {name,params,raw} entry
function parseSigToken(sig) {
  sig = sig.trim();
  // Strip backtick wrapper
  if (sig.startsWith('`')) {
    const end = sig.indexOf('`', 1);
    sig = end > -1 ? sig.slice(1, end) : sig.slice(1);
  }
  // Strip trailing description after em/en dash or plain space description
  sig = sig.split(/\s+[—–]\s+/)[0].trim();
  const parenOpen = sig.indexOf('(');
  const parenClose = sig.lastIndexOf(')');
  if (parenOpen > -1 && parenClose >= parenOpen) {
    const name = sig.slice(0, parenOpen).trim();
    if (!name || SKIP_NAMES.has(name)) return null;
    return { name, params: parseParams(sig.slice(parenOpen + 1, parenClose)), raw: sig };
  }
  const name = sig.replace(/[\s(].*/, '');
  if (!name || SKIP_NAMES.has(name)) return null;
  return { name, params: null, raw: sig };
}

function parseDetailFunctions(text) {
  const lines = text.split('\n');
  const fns = [];

  for (const line of lines) {
    const t = line.trim();

    // ── List format: "- ..." lines ──
    if (t.startsWith('- ')) {
      // If the line contains any backtick method signatures (tokens with '(' inside backticks),
      // extract all of them. This handles:
      //   - subheaders:  "- Label: `fn1()`, `fn2()` ..."
      //   - compounds:   "- `fn1()` / `fn2()` / `fn3()` description"
      //   - plain:       "- `fn(params)` description" or "- fn(params)"
      const backtickSigs = [];
      const re = /`([^`]*\([^`]*)`/g;
      let m;
      while ((m = re.exec(t)) !== null) {
        const entry = parseSigToken(m[1]);
        if (entry) backtickSigs.push(entry);
      }
      if (backtickSigs.length > 0) {
        fns.push(...backtickSigs);
        continue;
      }
      // No backtick sigs — try plain "- name(params)" format
      const entry = parseSigToken(t.slice(2));
      if (entry) fns.push(entry);
      continue;
    }

    // ── Inline format: "Functions[...]: `fn1(a)`, `fn2()` ..." ──
    // Matches lines where "Functions" is a section label (at line start, or after ". ").
    // Only processes tokens that contain '(' (i.e. are method signatures, not prose).
    if (/\bFunctions\b[^:]*:/.test(t) && t.includes('`')) {
      // Strip everything up to and including the first "Functions...:"
      const rest = t.replace(/^.*?\bFunctions\b[^:]*:\s*/, '');
      // Only capture backtick tokens that contain '(' — those are method signatures
      const re = /`([^`]*\([^`]*)`/g;
      let m;
      while ((m = re.exec(rest)) !== null) {
        const entry = parseSigToken(m[1]);
        if (entry) fns.push(entry);
      }
      continue;
    }
  }
  return fns;
}

function classifyDetailFile(text) {
  const header = text.split('\n').slice(0, 6).join('\n').toLowerCase();
  if (/barrel|re-export|re-exports|contains no (interactive )?functions/.test(header))
    return 'barrel';
  if (/exports.*constant|string constant|constants module|static.*data|no.*function/.test(header))
    return 'constants';
  return 'normal';
}

// ─────────────────────────────────────────────────────────────────────────────
// 6. Test-usage index
//    Scans all .cy.js files once and builds Map<methodName, occurrenceCount>
//    Uses the .methodName( call pattern.
// ─────────────────────────────────────────────────────────────────────────────

function buildTestUsageIndex(e2eDir) {
  console.log('Building test-usage index from cypress/e2e/ …');
  const testFiles = findFiles(e2eDir, (n) => n.endsWith('.cy.js'));
  console.log(`  Found ${testFiles.length} test files`);

  const usageCount = new Map();
  const DOT_CALL_RE = /\.([A-Za-z_$][\w$]*)\s*\(/g;

  for (const file of testFiles) {
    const text = fs.readFileSync(file, 'utf8');
    let m;
    DOT_CALL_RE.lastIndex = 0;
    while ((m = DOT_CALL_RE.exec(text)) !== null) {
      const name = m[1];
      if (!SKIP_NAMES.has(name)) {
        usageCount.set(name, (usageCount.get(name) || 0) + 1);
      }
    }
  }

  console.log(`  Index contains ${usageCount.size} unique method names`);
  return usageCount;
}

// ─────────────────────────────────────────────────────────────────────────────
// 7. Classification
// ─────────────────────────────────────────────────────────────────────────────

function classifyMissing(name, exported, moduleScope, usageIndex) {
  if (!exported.has(name)) {
    // Not on the export — check if it's a known module-scope helper
    if (moduleScope.has(name)) return 'likely-private';
    // Not found anywhere by our extractor — unknown (treat as unconfirmed)
    return 'unconfirmed';
  }
  // On the export — check test usage
  const count = usageIndex.get(name) || 0;
  return count > 0 ? 'confirmed-public' : 'unconfirmed';
}

// ─────────────────────────────────────────────────────────────────────────────
// 8. Parameter comparison
// ─────────────────────────────────────────────────────────────────────────────

function compareParams(detailParams, sourceParams) {
  if (detailParams === null || sourceParams === null) return 'unknown';
  if (detailParams.length !== sourceParams.length) return 'count-mismatch';
  for (let i = 0; i < detailParams.length; i++) {
    if (detailParams[i] !== sourceParams[i]) return 'name-mismatch';
  }
  return 'ok';
}

// ─────────────────────────────────────────────────────────────────────────────
// 9. Main
// ─────────────────────────────────────────────────────────────────────────────

const registryText = fs.readFileSync(REGISTRY_PATH, 'utf8');
const detailFiles = parseRegistry(registryText);
console.log(`Found ${detailFiles.length} registry entries`);

// Build test-usage index once
const usageIndex = buildTestUsageIndex(E2E_DIR);

// Counters for summary
const classCounts = {
  confirmedPublic: 0,
  unconfirmed: 0,
  likelyPrivate: 0,
  extraInDetail: 0,
  paramMismatch: 0,
};

const counts = {
  total: detailFiles.length,
  ok: 0,
  issues: 0,
  noFunctionsSection: 0,
  skipped: 0,
  missingSource: 0,
  missingDetail: 0,
};

const results = [];

console.log('Analysing fragments …');
let done = 0;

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
    detailFnCount: 0,
    exportedFnCount: 0,
    moduleScopeFnCount: 0,
    issues: { missingFromDetail: [], extraInDetail: [], paramMismatches: [] },
  };

  if (!fs.existsSync(detailPath)) {
    result.status = 'missing-detail';
    counts.missingDetail++;
    results.push(result);
    continue;
  }

  const detailText = fs.readFileSync(detailPath, 'utf8');
  result.kind = classifyDetailFile(detailText);

  if (!fs.existsSync(sourcePath)) {
    result.status = 'missing-source';
    counts.missingSource++;
    results.push(result);
    continue;
  }

  if (result.kind !== 'normal') {
    result.status = 'skipped';
    counts.skipped++;
    results.push(result);
    continue;
  }

  const detailFns = parseDetailFunctions(detailText);
  result.detailFnCount = detailFns.length;

  if (detailFns.length === 0 && !detailText.includes('Functions:')) {
    result.status = 'no-functions-section';
    counts.noFunctionsSection++;
    results.push(result);
    continue;
  }

  const sourceText = fs.readFileSync(sourcePath, 'utf8');
  const { exported, moduleScope } = extractExportedMethods(sourceText);
  result.exportedFnCount = exported.size;
  result.moduleScopeFnCount = moduleScope.size;

  const detailMap = new Map(detailFns.map((f) => [f.name, f]));

  // ── Missing from detail (in exported, not in detail) ─────────────
  for (const [name, fn] of exported) {
    if (!detailMap.has(name)) {
      const classification = classifyMissing(name, exported, moduleScope, usageIndex);
      const usageCount = usageIndex.get(name) || 0;
      result.issues.missingFromDetail.push({
        name,
        sig: fmtSig(fn.name, fn.params),
        source: fn.source,
        classification,
        usageCount,
      });
      classCounts[
        classification === 'confirmed-public'
          ? 'confirmedPublic'
          : classification === 'unconfirmed'
            ? 'unconfirmed'
            : 'likelyPrivate'
      ]++;
    }
  }

  // ── Extra in detail (in detail, not in exported or module scope) ──
  for (const [name, fn] of detailMap) {
    if (!exported.has(name) && !moduleScope.has(name)) {
      const usageCount = usageIndex.get(name) || 0;
      result.issues.extraInDetail.push({
        name,
        detailSig: fn.raw,
        usageCount,
        note: usageCount > 0 ? 'used-in-tests' : 'unused',
      });
      classCounts.extraInDetail++;
    }
  }

  // ── Param mismatches (in both, params differ) ─────────────────────
  for (const [name, detailFn] of detailMap) {
    const srcFn = exported.get(name);
    if (!srcFn) continue;
    const cmp = compareParams(detailFn.params, srcFn.params);
    if (cmp !== 'ok' && cmp !== 'unknown') {
      result.issues.paramMismatches.push({
        name,
        detailSig: detailFn.raw,
        sourceSig: fmtSig(srcFn.name, srcFn.params),
        subtype: cmp,
        usageCount: usageIndex.get(name) || 0,
      });
      classCounts.paramMismatch++;
    }
  }

  const hasIssues =
    result.issues.missingFromDetail.length +
      result.issues.extraInDetail.length +
      result.issues.paramMismatches.length >
    0;

  result.status = hasIssues ? 'issues' : 'ok';
  if (hasIssues) counts.issues++;
  else counts.ok++;

  results.push(result);
  done++;
  if (done % 100 === 0) process.stdout.write(`  ${done} / ${detailFiles.length}\r`);
}

console.log(`\nDone. Building output …`);

// ─────────────────────────────────────────────────────────────────────────────
// 10. Output
// ─────────────────────────────────────────────────────────────────────────────

const now = new Date().toISOString().slice(0, 10);

const output = {
  meta: {
    date: now,
    totalFragments: counts.total,
    totalTestFiles: findFiles(E2E_DIR, (n) => n.endsWith('.cy.js')).length,
    counts,
    classCounts,
  },
  results,
};

const jsonPath = path.join(ROOT, 'doc', 'fragments', 'audit-results.json');
fs.writeFileSync(jsonPath, JSON.stringify(output), 'utf8');

const bytes = fs.statSync(jsonPath).size;
console.log(`JSON: ${jsonPath} (${(bytes / 1024).toFixed(0)} KB)`);

// ── Console summary ───────────────────────────────────────────────
console.log('\n=== AUDIT v2 COMPLETE ===');
console.log(`Fragments total:     ${counts.total}`);
console.log(`  OK (fully matching): ${counts.ok}`);
console.log(`  Has issues:          ${counts.issues}`);
console.log(`  No functions section:${counts.noFunctionsSection}`);
console.log(`  Skipped:             ${counts.skipped}`);
console.log(`  Missing source:      ${counts.missingSource}`);
console.log(`  Missing detail:      ${counts.missingDetail}`);
console.log('');
console.log('Missing-from-detail classification:');
console.log(`  ✓ Confirmed public (on export + used in tests): ${classCounts.confirmedPublic}`);
console.log(`  ? Unconfirmed (on export, not in tests):        ${classCounts.unconfirmed}`);
console.log(`  ~ Likely private (module-scope, not on export): ${classCounts.likelyPrivate}`);
console.log('');
console.log(`Extra in detail:    ${classCounts.extraInDetail}`);
console.log(`Param mismatches:   ${classCounts.paramMismatch}`);

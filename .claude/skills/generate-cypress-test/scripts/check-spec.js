#!/usr/bin/env node
/*
 * Static checks for new stripes-testing specs that stripes-lint does not cover.
 * Usage: node .claude/skills/generate-cypress-test/scripts/check-spec.js <spec.cy.js> [...]
 * Exit 1 if any ERROR is found, 0 otherwise (WARN lines are advisory).
 * No dependencies; regex-based, so it can miss unusual formatting - it is a safety net, not a parser.
 */
const fs = require('fs');
const path = require('path');

const GROUPS = new Set([
  'smoke',
  'criticalPath',
  'extendedPath',
  'edgeCases',
  'smokeECS',
  'criticalPathECS',
  'extendedPathECS',
  'fse',
]);
const TEAMS = new Set([
  'promin',
  'athena',
  'thunderjet',
  'vega',
  'eureka',
  'helios',
  'corsair',
  'sif',
  'fse',
]);
const RESOLVE_EXT = ['', '.js', '.mjs', '.cjs', '.json', '/index.js'];
const CREATE_RE =
  /\b(create\w*|add\w*ViaApi|post\w*Api|upload\w*ViaApi|assign\w*ViaApi)\s*\(|cy\.createTempUser|FileManager\.createFile/;

// exact-case existence check: Windows/macOS file systems are case-insensitive, Linux CI is not
function existsExactCase(p) {
  const abs = path.resolve(p);
  const { root } = path.parse(abs);
  let cur = root;
  for (const part of abs
    .slice(root.length)
    .split(/[\\/]+/)
    .filter(Boolean)) {
    let names;
    try {
      names = fs.readdirSync(cur);
    } catch {
      return false;
    }
    if (!names.includes(part)) return false;
    cur = path.join(cur, part);
  }
  return fs.statSync(cur).isFile();
}

function resolves(fromFile, spec) {
  const base = path.resolve(path.dirname(fromFile), spec);
  return RESOLVE_EXT.some((ext) => existsExactCase(base + ext));
}

// Replace comments with spaces, keeping strings/template literals and line breaks intact.
// A tiny tokenizer: regex stripping breaks on globs like '/query/**' … '**/preview'.
function stripComments(src) {
  let out = '';
  let i = 0;
  let quote = null; // ', ", `
  while (i < src.length) {
    const c = src[i];
    const n = src[i + 1];
    if (quote) {
      out += c;
      if (c === '\\') {
        out += n || '';
        i += 2;
      } else {
        if (c === quote) quote = null;
        i += 1;
      }
    } else if (c === '/' && n === '/') {
      while (i < src.length && src[i] !== '\n') i += 1;
    } else if (c === '/' && n === '*') {
      i += 2;
      while (i < src.length && !(src[i] === '*' && src[i + 1] === '/')) {
        out += src[i] === '\n' ? '\n' : ' ';
        i += 1;
      }
      i += 2;
    } else {
      if (c === "'" || c === '"' || c === '`') quote = c;
      out += c;
      i += 1;
    }
  }
  return out;
}

// text of the balanced {...} starting at src[start] === '{' (string-aware enough for option objects)
function balancedBraces(src, start) {
  let depth = 0;
  for (let i = start; i < src.length; i += 1) {
    if (src[i] === '{') depth += 1;
    else if (src[i] === '}') {
      depth -= 1;
      if (depth === 0) return src.slice(start + 1, i);
    }
  }
  return null;
}

function checkFile(file) {
  const out = [];
  const err = (m) => out.push(`  ERROR ${m}`);
  const warn = (m) => out.push(`  WARN  ${m}`);

  if (!fs.existsSync(file)) {
    err('file not found');
    return out;
  }
  const raw = fs.readFileSync(file, 'utf8');
  const src = stripComments(raw);
  const isSpec = /\.cy\.js$/.test(file);

  // 1. relative imports resolve
  const importRe =
    /(?:import\s[^'"]*?from\s*|import\s*\(\s*|require\s*\(\s*)['"](\.{1,2}\/[^'"]+)['"]/g;
  for (let m = importRe.exec(src); m; m = importRe.exec(src)) {
    if (!resolves(file, m[1])) err(`import does not resolve: '${m[1]}'`);
  }
  if (/import\s*\{\s*getRandomPostfix\s*\}\s*from/.test(src)) {
    err(
      "getRandomPostfix is a DEFAULT export: use `import getRandomPostfix from '…/utils/stringTools'`",
    );
  }

  // 2. forbidden calls (.only / pause also checked on the raw text, as a fallback)
  if (
    /\b(it|describe|context)\.only\s*\(/.test(src) ||
    /^\s*(it|describe|context)\.only\s*\(/m.test(raw)
  ) {
    err('.only found');
  }
  if (/cy\.pause\s*\(/.test(src) || /^\s*cy\.pause\s*\(/m.test(raw)) err('cy.pause() found');
  if (/console\.log\s*\(/.test(src)) warn('console.log found');
  const waits = src.match(/cy\.wait\(\s*\d[\d_]*\s*\)/g) || [];
  if (waits.length)
    warn(`${waits.length} numeric cy.wait(...) call(s) - justify each with a comment or remove`);
  if (/\bisDefaultSearchParams\s*:/.test(src))
    err('isDefaultSearchParams is ignored - the option is isDefaultSearchParamsRequired');

  if (!isSpec) return out;

  // 3. file name
  if (/C\d{3,}/i.test(path.basename(file)))
    warn('file name contains a C-id (repo convention: no C-id in file names)');

  // 4. it() titles and tags
  const itRe = /\bit(?:\.only|\.skip)?\s*\(\s*(['"`])([\s\S]*?)\1\s*,\s*\{/g;
  const inConsortia = /[\\/]consortia[\\/]/.test(path.resolve(file));
  let count = 0;
  for (let m = itRe.exec(src); m; m = itRe.exec(src)) {
    count += 1;
    m[3] = balancedBraces(src, m.index + m[0].length - 1) || '';
    // resolve `${CONST}` placeholders from `const CONST = 'C123…'` in the same file
    const title = m[2]
      .replace(/\$\{\s*(\w+)\s*\}/g, (all, name) => {
        const c = src.match(
          new RegExp(`\\b(?:const|let)\\s+${name}\\s*=\\s*['"\`]([^'"\`]+)['"\`]`),
        );
        return c ? c[1] : all;
      })
      .replace(/\s+/g, ' ');
    const opts = m[3].replace(/\b(\w+)\b(?=\s*[,\]])/g, (all, name) => {
      const c = src.match(new RegExp(`\\b(?:const|let)\\s+${name}\\s*=\\s*['"\`]([^'"\`]+)['"\`]`));
      return c ? `'${c[1]}'` : all;
    });
    const short = title.length > 70 ? `${title.slice(0, 70)}…` : title;
    const idMatch = title.match(/^C(\d+)\b/);
    if (!idMatch)
      err(`title must start with C<digits> (TestRail reads it from the title): "${short}"`);
    const teamMatch = title.match(/\(([a-z]+)\)\s*$/);
    if (!teamMatch) warn(`title should end with "(team)": "${short}"`);

    const tagsMatch = opts.match(/tags\s*:\s*\[([\s\S]*?)\]/);
    if (!tagsMatch) {
      err(`no tags on "${short}"`);
      continue;
    }
    const tags = (tagsMatch[1].match(/['"`][^'"`]+['"`]/g) || []).map((t) => t.slice(1, -1));
    const [group, team] = tags;
    if (/Flaky|Broken|Skip|Exclude/.test(group || '')) err(`do not use "${group}" on a new spec`);
    else if (!GROUPS.has(group))
      err(`first tag "${group}" is not a known group (${[...GROUPS].join(', ')})`);
    if (!TEAMS.has(team)) warn(`second tag "${team}" is not a team used in this repo - confirm it`);
    if (teamMatch && team && teamMatch[1] !== team)
      warn(`title team "(${teamMatch[1]})" differs from tag "${team}"`);
    const ids = tags.filter((t) => /^C\d+$/.test(t));
    if (ids.length !== 1) err(`expected exactly one C-id tag, found ${ids.length} on "${short}"`);
    else if (idMatch && ids[0] !== `C${idMatch[1]}`)
      err(`C-id tag ${ids[0]} != title C${idMatch[1]}`);
    if (tags.length > 4) warn(`${tags.length} tags on "${short}" (convention: 3, rarely 4)`);
    if (/ECS$/.test(group || '') && !inConsortia)
      warn('ECS group tag but the spec is not under cypress/e2e/consortia/');
    if (inConsortia && group && !/ECS$/.test(group))
      warn(`spec under consortia/ but group "${group}" has no ECS suffix`);
    if (inConsortia && !/\(consortia\)/.test(title))
      warn(`consortia spec title should contain "(consortia)" before the team: "${short}"`);
  }
  if (count === 0) err('no it(title, { tags: [...] }, fn) block found');

  // 5. before/after balance
  const hasBefore = /\bbefore(Each)?\s*\(/.test(src);
  const hasAfter = /\bafter(Each)?\s*\(/.test(src);
  if (hasBefore && CREATE_RE.test(src) && !hasAfter)
    err('before() creates data but there is no after()');
  if (
    /cy\.createTempUser(Parameterized)?\s*\(/.test(src) &&
    !/\bUsers\.deleteViaApi\s*\(|cy\.deleteUser\w*\s*\(/i.test(src)
  ) {
    err('a temp user is created but never deleted (Users.deleteViaApi)');
  }
  if (/cy\.setTenant\s*\(/.test(src) && hasAfter) {
    const afterBody = src.slice(src.search(/\bafter(Each)?\s*\(/));
    if (!/cy\.resetTenant\s*\(/.test(afterBody.slice(0, 400)))
      warn('ECS spec: start after() with cy.resetTenant()');
  }

  // 6. step comments (in the raw source)
  if (!/\/\/\s*Steps?\s+\d+/.test(raw)) warn('no "// Step N:" comments found');

  // 7. leaked secrets / env values
  // Cypress.env('diku_password') is fine; literal values / assignments are not
  if (
    /\b(diku_login|diku_password|OKAPI_HOST|OKAPI_TENANT|EDGE_API_KEY|CI_API_KEY|TESTRAIL_\w+)\s*[:=]\s*['"`][^'"`$]{2,}['"`]/.test(
      raw,
    ) ||
    /https?:\/\/[^'"`\s]*\.(ci|int\.aws)\.folio\.org/.test(raw)
  ) {
    err('environment URL or credential literal in the spec');
  }
  return out;
}

const files = process.argv.slice(2);
if (!files.length) {
  console.error('usage: node check-spec.js <spec.cy.js|fragment.js> [...]');
  process.exit(2);
}
let errors = 0;
for (const f of files) {
  const lines = checkFile(f);
  errors += lines.filter((l) => l.includes('ERROR')).length;
  console.log(`${lines.length ? '✗' : '✓'} ${f}`);
  lines.forEach((l) => console.log(l));
}
console.log(errors ? `\n${errors} error(s)` : '\nno errors');
process.exit(errors ? 1 : 0);

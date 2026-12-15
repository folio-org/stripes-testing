#!/usr/bin/env node
/*
 * Read-only TestRail API helper for the analyze-batch-of-tests skill.
 *
 * Credentials come ONLY from environment variables (never from files or argv):
 *   TR_HOST  e.g. https://foliotest.testrail.io
 *   TR_USER  login (email)
 *   TR_PASS  password or API key
 *
 * Commands (all write JSON/files under --out, default ./tr-out):
 *   node fetch-section.js cases <projectId> <suiteId> <sectionId> [--out DIR]
 *   node fetch-section.js sections <projectId> <suiteId> [--section ID] [--out DIR]
 *   node fetch-section.js attachments <caseId> [<caseId> ...] [--out DIR]
 *   node fetch-section.js download <attachmentId> <outFile>
 *   node fetch-section.js check [<sectionId>]        (connectivity probe)
 *
 * Exit codes: 0 ok, 1 request failed (401/403/404/other), 2 bad usage or missing env.
 */
const https = require('https');
const fs = require('fs');
const path = require('path');

const fail = (code, msg) => {
  console.error(msg);
  process.exit(code);
};

function getConfig() {
  const { TR_HOST, TR_USER, TR_PASS } = process.env;
  if (!TR_HOST || !TR_USER || !TR_PASS) {
    fail(
      2,
      'Missing TR_HOST / TR_USER / TR_PASS environment variables. Credentials must be given by the user in the prompt and passed as env vars only.',
    );
  }
  let url;
  try {
    url = new URL(TR_HOST);
  } catch {
    fail(2, `TR_HOST is not a valid URL: ${TR_HOST}`);
  }
  if (url.protocol !== 'https:')
    fail(2, 'TR_HOST must be an https:// URL (credentials are sent with Basic auth).');
  return {
    host: url.hostname,
    port: url.port || 443,
    auth: Buffer.from(`${TR_USER}:${TR_PASS}`).toString('base64'),
  };
}

function request(cfg, apiPath, { binary = false } = {}) {
  return new Promise((resolve, reject) => {
    const req = https.get(
      {
        host: cfg.host,
        port: cfg.port,
        path: `/index.php?/api/v2/${apiPath}`,
        headers: { Authorization: `Basic ${cfg.auth}`, 'Content-Type': 'application/json' },
      },
      (res) => {
        const chunks = [];
        res.on('data', (c) => chunks.push(c));
        res.on('end', () => {
          const buf = Buffer.concat(chunks);
          if (res.statusCode === 200)
            return resolve(binary ? buf : JSON.parse(buf.toString('utf8') || '{}'));
          const hint =
            { 401: 'bad credentials', 403: 'no access', 404: 'not found', 429: 'rate limited' }[
              res.statusCode
            ] || '';
          let detail = '';
          try {
            detail = JSON.parse(buf.toString('utf8')).error || '';
          } catch {
            /* body is not JSON */
          }
          return reject(
            new Error(
              `HTTP ${res.statusCode} ${hint} for ${apiPath.split('&')[0]} ${detail}`.trim(),
            ),
          );
        });
      },
    );
    req.on('error', reject);
    req.setTimeout(60000, () => req.destroy(new Error('request timeout')));
  });
}

// follows TestRail's offset pagination (_links.next) and returns the concatenated list under `key`
async function getAll(cfg, apiPath, key) {
  let all = [];
  let next = `${apiPath}&limit=250&offset=0`;
  while (next) {
    const page = await request(cfg, next);
    const list = Array.isArray(page) ? page : page[key] || [];
    all = all.concat(list);
    const link = !Array.isArray(page) && page._links && page._links.next;
    // _links.next looks like "/api/v2/get_cases/14&suite_id=21&section_id=94&limit=250&offset=250"
    next = link ? link.replace(/^\/?api\/v2\//, '') : null;
  }
  return all;
}

function parseArgs(argv) {
  const pos = [];
  const opts = {};
  for (let i = 0; i < argv.length; i += 1) {
    if (argv[i].startsWith('--')) {
      opts[argv[i].slice(2)] = argv[i + 1];
      i += 1;
    } else pos.push(argv[i]);
  }
  return { pos, opts };
}

const num = (v, name) => {
  if (!/^\d+$/.test(String(v || ''))) fail(2, `${name} must be a number, got "${v}"`);
  return v;
};

const sectionPath = (sections, id) => {
  const names = [];
  let cur = sections.find((s) => s.id === Number(id));
  while (cur) {
    names.unshift(cur.name);
    cur = sections.find((s) => s.id === cur.parent_id);
  }
  return names.join(' › ');
};

async function main() {
  const [cmd, ...rest] = process.argv.slice(2);
  const { pos, opts } = parseArgs(rest);
  const out = path.resolve(opts.out || './tr-out');
  if (!cmd) fail(2, 'usage: fetch-section.js <cases|sections|attachments|download|check> …');
  const cfg = getConfig();

  if (cmd === 'check') {
    const probe = pos[0] ? `get_section/${num(pos[0], 'sectionId')}` : 'get_projects';
    await request(cfg, probe);
    console.log(`OK: ${probe}`);
  } else if (cmd === 'cases') {
    const [project, suite, section] = [
      num(pos[0], 'projectId'),
      num(pos[1], 'suiteId'),
      num(pos[2], 'sectionId'),
    ];
    const cases = await getAll(
      cfg,
      `get_cases/${project}&suite_id=${suite}&section_id=${section}`,
      'cases',
    );
    fs.mkdirSync(out, { recursive: true });
    fs.writeFileSync(path.join(out, 'cases.json'), JSON.stringify(cases, null, 1));
    const bySection = {};
    cases.forEach((c) => {
      bySection[c.section_id] = (bySection[c.section_id] || 0) + 1;
    });
    console.log(`cases: ${cases.length} -> ${path.join(out, 'cases.json')}`);
    console.log(`section ids in result: ${JSON.stringify(bySection)}`);
  } else if (cmd === 'sections') {
    const [project, suite] = [num(pos[0], 'projectId'), num(pos[1], 'suiteId')];
    const sections = await getAll(cfg, `get_sections/${project}&suite_id=${suite}`, 'sections');
    fs.mkdirSync(out, { recursive: true });
    fs.writeFileSync(path.join(out, 'sections.json'), JSON.stringify(sections, null, 1));
    console.log(`sections in suite: ${sections.length} -> ${path.join(out, 'sections.json')}`);
    if (opts.section) {
      const id = Number(num(opts.section, '--section'));
      const self = sections.find((s) => s.id === id);
      if (!self) fail(1, `section ${id} not found in suite ${suite}`);
      console.log(`section ${id}: ${sectionPath(sections, id)}`);
      const children = sections.filter((s) => s.parent_id === id);
      console.log(
        children.length
          ? 'CHILD SECTIONS (ask the user which to include):'
          : 'child sections: none',
      );
      children.forEach((c) => console.log(`  ${c.id}: ${c.name}`));
    }
  } else if (cmd === 'attachments') {
    if (!pos.length) fail(2, 'give at least one case id');
    fs.mkdirSync(out, { recursive: true });
    const result = {};
    for (const id of pos) {
      const res = await request(cfg, `get_attachments_for_case/${num(id, 'caseId')}`);
      const list = Array.isArray(res) ? res : res.attachments || [];
      const seen = new Set();
      result[id] = list
        .filter((a) => (seen.has(a.id) ? false : seen.add(a.id)))
        .map((a) => ({ id: a.id, name: a.name, size: a.size, filetype: a.filetype }));
      console.log(
        `C${id}: ${result[id].map((a) => `${a.id}|${a.name}|${a.size}B`).join('; ') || 'none'}`,
      );
    }
    fs.writeFileSync(path.join(out, 'attachments.json'), JSON.stringify(result, null, 1));
  } else if (cmd === 'download') {
    const file = pos[1];
    if (!file) fail(2, 'usage: download <attachmentId> <outFile>');
    const buf = await request(cfg, `get_attachment/${num(pos[0], 'attachmentId')}`, {
      binary: true,
    });
    fs.mkdirSync(path.dirname(path.resolve(file)), { recursive: true });
    fs.writeFileSync(file, buf);
    console.log(`saved ${buf.length} bytes -> ${file}`);
  } else {
    fail(2, `unknown command "${cmd}"`);
  }
}

main().catch((e) => fail(1, `ERROR: ${e.message}`));

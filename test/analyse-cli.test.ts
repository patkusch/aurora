// `npm run analyse`, run as a person would, with a stand-in for the model.
import { test, describe, beforeEach, afterEach } from 'node:test';
import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import { existsSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

import { CORPUS_FILES } from '../src/data/corpus.ts';

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..');
const [FILE] = Object.keys(CORPUS_FILES);
const LINE = CORPUS_FILES[FILE].content.split('\n')[0];

describe('analyse.js', () => {
  let dir: string;
  beforeEach(() => { dir = mkdtempSync(join(tmpdir(), 'aurora-cli-')); });
  afterEach(() => { rmSync(dir, { recursive: true, force: true }); });

  const run = (...replies: unknown[]) =>
    spawnSync(process.execPath, ['--import', join(ROOT, 'test/helpers/stub-genai.mjs'), join(ROOT, 'analyse.js')], {
      cwd: dir,
      encoding: 'utf8',
      env: { ...process.env, GEMINI_API_KEY: 'test', STUB_CALLS: join(dir, 'calls'), STUB_REPLIES: JSON.stringify(replies.map((r) => JSON.stringify(r))) },
    });
  const out = (name: string) => JSON.parse(readFileSync(join(dir, 'out', name), 'utf8'));
  const finding = (...citations: unknown[]) => ({ id: 'F-01', title: 't', citations });

  test('a reply that wraps its list in an object is read, not crashed on', () => {
    const r = run(
      { requirements: [{ id: 'R1' }] },
      { findings: [finding({ file: FILE, line: 1, verbatim_excerpt: LINE })] },
      { agenda: [{ finding_id: 'F-01' }] },
    );
    assert.equal(r.status, 0, r.stderr);
    assert.deepEqual(['requirements', 'findings', 'agenda'].map((n) => out(`${n}.json`).length), [1, 1, 1]);
  });

  test('a quote is checked as the app checks it, and a made-up one is marked', () => {
    const r = run([], [finding(
      { file: FILE, line: 1, verbatim_excerpt: LINE },
      { file: FILE, line: 1, verbatim_excerpt: `${FILE}:1| ${LINE}` },
      { file: FILE, line: 1, verbatim_excerpt: 'nobody ever wrote this' },
      { file: FILE, line: 1, verbatim_excerpt: 42 },
    )], []);
    assert.equal(r.status, 0, r.stderr);
    assert.deepEqual(out('findings.json')[0].citations.map((c: any) => c.verified), [true, true, false, false]);
    assert.match(r.stdout, /Verified 2 citation links, rejected 2/);
  });

  test('an output folder that cannot be made stops the run before any model call', () => {
    writeFileSync(join(dir, 'out'), 'a file, not a folder');
    const r = run([], [], []);
    assert.equal(r.status, 1);
    assert.match(r.stderr, /Cannot write to .*out/);
    assert.equal(existsSync(join(dir, 'calls')), false, 'no model call was made');
  });
});

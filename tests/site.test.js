import test from 'node:test';
import assert from 'node:assert/strict';
import { existsSync, readFileSync } from 'node:fs';
import { loadContent, render, root } from '../src/build.js';
import { safeName } from '../editor/server.js';

const pages = render(loadContent());

test('built pages are up to date (run npm run build)', () => {
  for (const file in pages) assert.equal(readFileSync(new URL(file, root), 'utf8'), pages[file], file);
});

test('links and files exist', () => {
  for (const file in pages) {
    for (const [, target] of pages[file].matchAll(/(?:href|src)="(?!https?:|mailto:)([^"]+)"/g)) {
      const [path, hash] = target.split('#');
      const page = path || file;
      assert.ok(pages[page] || existsSync(new URL(page, root)), `${file}: ${target}`);
      if (hash) assert.ok(pages[page].includes(`id="${hash}"`), `${file}: #${hash}`);
    }
  }
});

test('titles, headings and ids', () => {
  for (const file in pages) {
    const html = pages[file];
    assert.ok(html.match(/<title>(.*?)<\/title>/)[1].length <= 70, `${file} title is too long`);
    assert.equal(html.match(/<h1/g).length, 1, `${file} should have one h1`);
    const ids = [...html.matchAll(/ id="(.+?)"/g)].map((m) => m[1]);
    assert.equal(new Set(ids).size, ids.length, `${file} repeats an id`);
  }
});

test('empty media slots only show in the draft', () => {
  assert.ok(render(loadContent(), true)['index.html'].includes('class="spot"'));
  for (const file in pages) assert.ok(!pages[file].includes('class="spot"'), file);
});

test('text from the editor cannot add HTML', () => {
  const content = loadContent();
  content.references = [{ quote: '<script>alert(1)</script>', name: 'A', role: 'B' }];
  content.photos = [{ src: 'a.jpg', alt: '" onerror="x', w: 1, h: 1 }];
  const html = render(content)['index.html'];
  assert.ok(!html.includes('<script>alert'));
  assert.ok(!html.includes('" onerror="'));
});

test('upload names are cleaned up', () => {
  assert.equal(safeName('My Photo (1).JPG'), 'my-photo-1.jpg');
  assert.equal(safeName('../../index.pdf'), 'index.pdf');
  assert.equal(safeName('page.html'), null);
  assert.equal(safeName('logo.svg'), null);
});

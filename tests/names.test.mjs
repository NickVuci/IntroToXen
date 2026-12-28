import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { oddLimitIntervals } from '../shared/xen/ji.js';
import { INTERVAL_NAMES, intervalTitle } from '../shared/xen/names.js';

const read = path => readFileSync(new URL('../' + path, import.meta.url), 'utf8');

test('every 15-odd-limit interval has a name of its own', () => {
  const keys = [...oddLimitIntervals(15).map(interval => interval.key), '2/1'];
  assert.deepEqual(keys.filter(key => !INTERVAL_NAMES[key]), []);
  assert.deepEqual(Object.keys(INTERVAL_NAMES).sort(), [...new Set(keys)].sort());
  assert.equal(new Set(Object.values(INTERVAL_NAMES)).size, keys.length, 'no two intervals share a name');
  assert.equal(intervalTitle('7/5'), 'Septimal tritone');
});

test('the lab, the Library and the ear trainer read the shared names', () => {
  for (const page of ['applets/just-intonation.html', 'library/index.html', 'practice/index.html']) {
    const source = read(page);
    assert.match(source, /from "\.\.\/shared\/xen\/names\.js"/, page);
    const copies = Object.entries(INTERVAL_NAMES).filter(([key, name]) => source.includes(`"${key}":"${name}"`));
    assert.deepEqual(copies, [], page + ' keeps its own interval names');
  }
});

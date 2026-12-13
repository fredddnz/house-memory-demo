const { test } = require('node:test');
const assert = require('node:assert/strict');
const { entries, filterEntries, buyerCopy } = require('../dist/record.js');

test('filters partition the sample without changing source types or order', () => {
  const original = structuredClone(entries);
  const groups = ['document', 'recollection', 'unknown'].map(kind => {
    const matches = filterEntries(entries, kind);
    assert.ok(matches.length && matches.every(e => e.kind === kind));
    return matches;
  });
  assert.equal(groups.flat().length, entries.length);
  assert.deepEqual(filterEntries(entries, 'all'), original);
  assert.deepEqual(filterEntries(entries, 'other'), []);
  assert.deepEqual(entries, original);
});

test('buyer copy includes the five agreed entries and keeps the unresolved question even after browsing documents', () => {
  filterEntries(entries, 'document');
  const copy = buyerCopy(entries);
  assert.equal(copy.length, 5);
  assert.deepEqual(copy.map(e => e.title), entries.filter(e => e.audience === 'buyer').map(e => e.title));
  assert.ok(copy.some(e => e.title === 'Roof installation date' && e.kind === 'unknown'));
  assert.ok(entries.some(e => e.audience === 'owner'));
  for (const e of copy) {
    assert.ok(e.summary && e.source);
    if (e.kind === 'document') assert.match(e.source, /page \d+/i);
    if (e.kind === 'recollection') assert.match(e.source, /Mia.*2024/);
    if (e.kind !== 'unknown') assert.ok(e.quote);
  }
});

test('only approved fields and explicit buyer items cross into the printable view', () => {
  const example = entries.find(e => e.kind === 'document');
  const copy = buyerCopy([{...example, internal: 'SECRET'}, ...['owner','handover',undefined,'public'].map(audience => ({...example, title:'SECRET', audience}))]);
  assert.equal(copy.length, 1);
  assert.equal(JSON.stringify(copy).includes('SECRET'), false);
  assert.deepEqual(Object.keys(copy[0]).sort(), ['kind','quote','source','summary','title']);
  assert.notEqual(copy[0], example);
});

'use strict';
const { test } = require('node:test');
const assert = require('node:assert/strict');
const { entries } = require('../dist/record.js');
const {
  REVIEWABLE_IDS, SNAPSHOT_FIELDS, createReviewState,
  submitDecision, withdrawDecision, setConsent, resetReview, generateSnapshot
} = require('../dist/review.js');

const Q = ['heat-pump-service', 'gutter-maintenance', 'roof-installation-date', 'hot-water-cylinder', 'exterior-paint'];
const byId = id => entries.find(e => e.id === id);
const decideAll = state => Q.reduce(
  (s, id) => submitDecision(s, id, byId(id).kind === 'unknown' ? 'keep-unknown' : 'match'), state);
const consentAll = state => setConsent(decideAll(state), true);

test('record.js carries five stable buyer IDs and the private example stays off the queue', () => {
  assert.deepEqual([...REVIEWABLE_IDS].sort(), [...Q].sort());
  assert.ok(entries.every(e => typeof e.id === 'string' && e.id));
  assert.equal(new Set(entries.map(e => e.id)).size, entries.length, 'duplicate stable ID in source data');
  const privateIds = entries.filter(e => e.audience !== 'buyer').map(e => e.id);
  assert.ok(privateIds.length && privateIds.every(id => !REVIEWABLE_IDS.includes(id)));
});

test('unknown IDs and the private record never enter the queue', () => {
  const s = createReviewState();
  assert.throws(() => submitDecision(s, 'not-a-record', 'match'), /unknown record id/i);
  const privateId = entries.find(e => e.audience === 'owner').id;
  assert.throws(() => submitDecision(s, privateId, 'match'), /not reviewable/i);
  assert.throws(() => generateSnapshot(submitDecision(s, Q[0], 'match')), /missing/i);
});

test('each kind allows only its legal decisions', () => {
  const s = createReviewState();
  assert.throws(() => submitDecision(s, 'roof-installation-date', 'match'), /keep-unknown/i);
  assert.throws(() => submitDecision(s, 'roof-installation-date', 'flag'), /keep-unknown/i);
  for (const id of ['heat-pump-service', 'gutter-maintenance']) {
    assert.throws(() => submitDecision(s, id, 'keep-unknown'), /not allowed/i);
    assert.throws(() => submitDecision(s, id, 'nonsense'), /not allowed/i);
  }
});

test('forged source kinds and duplicate queue entries are rejected', () => {
  const s = createReviewState();
  assert.throws(() => submitDecision(s, 'garden-plans-forged', 'match'), /unknown record id|not reviewable/i);
  const original = entries.slice();
  try {
    entries.push({ ...entries[0] });
    assert.throws(() => generateSnapshot(consentAll(s)));
  } finally {
    entries.length = 0;
    original.forEach(e => entries.push(e));
  }
  try {
    entries[0] = { ...entries[0], kind: 'forged' };
    assert.throws(() => generateSnapshot(consentAll(s)));
  } finally {
    entries.length = 0;
    original.forEach(e => entries.push(e));
  }
});

test('no snapshot without every decision and a matching explicit consent', () => {
  assert.throws(() => generateSnapshot(createReviewState()), /missing/i);
  const decided = decideAll(createReviewState());
  assert.throws(() => generateSnapshot(decided), /consent/i);
  const consented = setConsent(decided, true);
  assert.ok(generateSnapshot(consented));
  assert.throws(() => generateSnapshot(setConsent(consented, false)), /consent/i);
});

test('consent is bound to the current decision combination', () => {
  let s = consentAll(createReviewState());
  assert.ok(generateSnapshot(s));
  // withdraw + re-submit a different value, then re-consent is required
  s = submitDecision(s, 'heat-pump-service', 'flag');
  assert.throws(() => generateSnapshot(s), /consent/i);
  s = setConsent(s, true);
  assert.ok(generateSnapshot(s));
});

test('repeating the same decision is idempotent; a new decision destroys snapshot and consent', () => {
  let s = consentAll(createReviewState());
  const first = generateSnapshot(s);
  s = submitDecision(s, 'heat-pump-service', 'match'); // same value
  assert.equal(generateSnapshot(s), first, 'same-value re-decision must not break a valid snapshot');
  s = withdrawDecision(s, 'hot-water-cylinder');
  assert.throws(() => generateSnapshot(s), /missing/i);
  s = submitDecision(s, 'hot-water-cylinder', 'flag');
  assert.throws(() => generateSnapshot(s), /consent/i);
});

test('reset clears every decision and the consent', () => {
  let s = consentAll(createReviewState());
  s = resetReview(s);
  assert.deepEqual(s, createReviewState());
  assert.throws(() => generateSnapshot(s), /missing/i);
});

test('the frozen snapshot carries exactly the whitelisted fields', () => {
  const snapshot = generateSnapshot(consentAll(createReviewState()));
  assert.ok(Object.isFrozen(snapshot));
  assert.deepEqual([...SNAPSHOT_FIELDS].sort(), ['decision', 'kind', 'quote', 'source', 'summary', 'title']);
  for (const item of snapshot) {
    assert.ok(Object.isFrozen(item));
    assert.deepEqual(Object.keys(item).sort(), [...SNAPSHOT_FIELDS].sort());
    for (const value of Object.values(item)) {
      assert.ok(value === null || ['string', 'number', 'boolean'].includes(typeof value), 'non-primitive leaked');
    }
  }
  const unknownItem = snapshot.find(item => item.kind === 'unknown');
  assert.equal(unknownItem.quote, null);
  assert.equal(unknownItem.decision, 'keep-unknown');
  assert.match(unknownItem.source, /no dated installation record/i);
  const text = JSON.stringify(snapshot);
  for (const banned of ['icon', 'audience', 'garden', 'lemon', 'owner-only']) {
    assert.ok(!text.toLowerCase().includes(banned), `private/internal field leaked: ${banned}`);
  }
});

test('the snapshot is an independent deep copy of frozen values', () => {
  const s = consentAll(createReviewState());
  const snapshot = generateSnapshot(s);
  const sourceEntry = byId('heat-pump-service');
  const originalSummary = sourceEntry.summary;
  sourceEntry.summary = 'MUTATED BY UI';
  assert.equal(snapshot.find(i => i.title === sourceEntry.title).summary, originalSummary);
  sourceEntry.summary = originalSummary;
  assert.throws(() => { snapshot.push({}); }, TypeError);
  assert.throws(() => { snapshot[0].title = 'x'; }, TypeError);
});

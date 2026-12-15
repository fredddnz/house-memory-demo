(function (root, factory) {
  if (typeof module !== 'undefined' && module.exports) {
    const { entries } = require('./record.js');
    module.exports = factory(entries);
  } else {
    root.HMReviewCore = factory(entries);
  }
})(typeof globalThis !== 'undefined' ? globalThis : this, function (entries) {
  'use strict';

  const VALID_KINDS = {
    'heat-pump-service': 'document',
    'gutter-maintenance': 'recollection',
    'roof-installation-date': 'unknown',
    'hot-water-cylinder': 'document',
    'exterior-paint': 'recollection'
  };

  const REVIEWABLE_IDS = Object.freeze(Object.keys(VALID_KINDS));
  const SNAPSHOT_FIELDS = Object.freeze(['title', 'kind', 'summary', 'quote', 'source', 'decision']);

  const ALLOWED_DECISIONS = {
    document: ['match', 'flag'],
    recollection: ['match', 'flag'],
    unknown: ['keep-unknown']
  };

  const stateRegistry = new WeakSet();
  const snapshotCache = new WeakMap();

  function createReviewState() {
    const state = Object.freeze({
      decisions: Object.freeze({}),
      consent: false
    });
    stateRegistry.add(state);
    return state;
  }

  function validateState(state) {
    if (!state || typeof state !== 'object' || !stateRegistry.has(state)) {
      throw new Error('Invalid state');
    }
  }

  function getEntryById(id) {
    const matches = entries.filter(e => e.id === id);
    if (matches.length > 1) {
      throw new Error('Duplicate id');
    }
    return matches[0] || undefined;
  }

  function submitDecision(state, id, decision) {
    validateState(state);

    const entry = getEntryById(id);
    if (!entry) {
      throw new Error('Unknown record id');
    }

    if (entry.audience !== 'buyer') {
      throw new Error('Not reviewable');
    }

    const expectedKind = VALID_KINDS[id];
    if (!expectedKind) {
      throw new Error('Unknown record id');
    }

    if (entry.kind !== expectedKind) {
      throw new Error('Not allowed');
    }

    const allowed = ALLOWED_DECISIONS[expectedKind];
    if (!allowed || !allowed.includes(decision)) {
      if (expectedKind === 'unknown') {
        throw new Error('keep-unknown');
      }
      throw new Error('Not allowed');
    }

    const currentDecisions = state.decisions;
    if (currentDecisions[id] === decision) {
      return state;
    }

    const newDecisions = Object.freeze({ ...currentDecisions, [id]: decision });
    const newState = Object.freeze({
      decisions: newDecisions,
      consent: false
    });
    stateRegistry.add(newState);
    return newState;
  }

  function withdrawDecision(state, id) {
    validateState(state);

    const entry = getEntryById(id);
    if (!entry) {
      throw new Error('Unknown record id');
    }

    if (entry.audience !== 'buyer') {
      throw new Error('Not reviewable');
    }

    const currentDecisions = state.decisions;
    if (!(id in currentDecisions)) {
      return state;
    }

    const newDecisions = { ...currentDecisions };
    delete newDecisions[id];

    const newState = Object.freeze({
      decisions: Object.freeze(newDecisions),
      consent: false
    });
    stateRegistry.add(newState);
    return newState;
  }

  function setConsent(state, consent) {
    validateState(state);

    if (typeof consent !== 'boolean') {
      throw new Error('Consent must be a boolean');
    }

    if (consent && !REVIEWABLE_IDS.every(id => id in state.decisions)) {
      throw new Error('Missing decisions');
    }

    if (state.consent === consent) {
      return state;
    }

    const newState = Object.freeze({
      decisions: state.decisions,
      consent: consent
    });
    stateRegistry.add(newState);
    return newState;
  }

  function resetReview(state) {
    validateState(state);
    return createReviewState();
  }

  function generateSnapshot(state) {
    validateState(state);

    const decisions = state.decisions;
    const allDecided = REVIEWABLE_IDS.every(id => id in decisions);

    if (!allDecided) {
      throw new Error('Missing decisions');
    }

    if (!state.consent) {
      throw new Error('Consent required');
    }

    const cached = snapshotCache.get(state);
    if (cached) {
      return cached;
    }

    const snapshot = Object.freeze(REVIEWABLE_IDS.map(id => {
      const entry = getEntryById(id);
      if (!entry) {
        throw new Error('Unknown record id');
      }
      if (entry.audience !== 'buyer') {
        throw new Error('Not reviewable');
      }
      if (typeof entry.title !== 'string' || !entry.title) {
        throw new Error('Malformed entry');
      }
      if (typeof entry.kind !== 'string' || !entry.kind) {
        throw new Error('Malformed entry');
      }
      if (typeof entry.summary !== 'string' || !entry.summary) {
        throw new Error('Malformed entry');
      }
      if (typeof entry.source !== 'string' || !entry.source) {
        throw new Error('Malformed entry');
      }
      if (entry.kind !== VALID_KINDS[id]) throw new Error('Invalid kind');
      if (entry.kind !== 'unknown' && !(typeof entry.quote === 'string' && entry.quote.length > 0)) throw new Error('Invalid quote');
      const decision = decisions[id];
      const kind = entry.kind;

      let quote = null;
      if (kind !== 'unknown') {
        quote = entry.quote !== undefined ? entry.quote : null;
      }

      let source = entry.source !== undefined ? entry.source : '';

      const item = Object.freeze({
        title: entry.title,
        kind: kind,
        summary: entry.summary,
        quote: quote,
        source: source,
        decision: decision
      });

      return item;
    }));

    snapshotCache.set(state, snapshot);
    return snapshot;
  }

  return {
    REVIEWABLE_IDS,
    SNAPSHOT_FIELDS,
    createReviewState,
    submitDecision,
    withdrawDecision,
    setConsent,
    resetReview,
    generateSnapshot
  };
});

(function () {
  'use strict';

  function esc(s) {
    if (s == null) return '';
    return String(s)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#39;');
  }

  function decisionLabel(value) {
    if (value === 'match') return 'Matches source';
    if (value === 'flag') return 'Flag mismatch';
    if (value === 'keep-unknown') return 'Keep as unknown';
    return 'Not decided';
  }

  function stepTitle(entry) {
    if (entry.kind === 'unknown') return 'Roof installation date';
    return entry.title;
  }

  function render(container, model, actions) {
    var queue = model.queue || [];
    var index = model.index || 0;
    var decisions = model.decisions || {};
    var summary = !!model.summary;
    var consent = !!model.consent;
    var generated = !!model.generated;

    var reviewedCount = 0;
    for (var k in decisions) {
      if (Object.prototype.hasOwnProperty.call(decisions, k) && decisions[k]) reviewedCount++;
    }

    var html = '';

    html += '<nav class="rv-nav">';
    html += '<a class="rv-nav-link" href="#home">House Memory</a>';
    html += '<a class="rv-nav-link" href="#sample">Records</a>';
    html += '<span class="rv-nav-count">' + reviewedCount + ' reviewed</span>';
    html += '</nav>';

    if (summary) {
      html += renderSummary(queue, decisions, actions, consent, generated);
    } else {
      html += renderStep(queue, index, decisions, actions);
    }

    container.replaceChildren();
    container.innerHTML = html;

    var h1 = container.querySelector('h1[tabindex="-1"]');
    if (h1) h1.focus();

    container.onclick = function (e) {
      var t = e.target;
      while (t && t !== container) {
        if (t.dataset && t.dataset.action) {
          var act = t.dataset.action;
          if (act === 'select') {
            actions.select(parseInt(t.dataset.index, 10));
          } else if (act === 'decide') {
            actions.decide(t.dataset.value);
          } else if (act === 'generate') {
            actions.generate();
          } else if (act === 'reset') {
            actions.reset();
          } else if (act === 'withdraw') {
            actions.withdraw();
          } else if (act === 'overview') {
            actions.overview();
          }
          return;
        }
        t = t.parentNode;
      }
    };

    var cb = container.querySelector('.rv-consent');
    if (cb) {
      cb.onchange = function () {
        actions.confirm(cb.checked);
        var genBtn = container.querySelector('.rv-generate');
        if (genBtn) genBtn.disabled = !cb.checked;
      };
    }
  }

  function renderStep(queue, index, decisions, actions) {
    var entry = queue[index];
    if (!entry) return '';
    var id = entry.id;
    var dec = decisions[id] || '';
    var isUnknown = entry.kind === 'unknown';
    var isRecollection = entry.kind === 'recollection';
    var isDocument = entry.kind === 'document';

    var html = '';
    html += '<div class="rv-page">';
    html += '<div class="rv-header">';
    html += '<h1 class="rv-title" tabindex="-1">' + esc(stepTitle(entry)) + '</h1>';
    html += '<div class="rv-meta">';
    html += '<span class="rv-position">Record ' + (index + 1) + ' of ' + queue.length + '</span>';
    html += '<span class="rv-fictional">Fictional sample</span>';
    html += '</div>';
    html += '</div>';

    html += '<div class="rv-columns">';

    html += '<div class="rv-col-left">';
    html += '<div class="rv-steps">';
    for (var i = 0; i < queue.length; i++) {
      var active = i === index ? ' rv-step-active' : '';
      var done = decisions[queue[i].id] ? ' rv-step-done' : '';
      var ariaCur = i === index ? ' aria-current="step"' : '';
      html += '<button class="rv-step' + active + done + '" data-action="select" data-index="' + i + '"' + ariaCur + ' aria-label="' + (i+1) + '. ' + esc(stepTitle(queue[i])) + (decisions[queue[i].id] ? (decisions[queue[i].id]==='flag' ? ' Flagged by owner' : ' Reviewed') : '') + '">';
      html += '<span class="rv-step-num">' + (i + 1) + '</span>';
      html += '<span class="rv-step-label">' + esc(stepTitle(queue[i])) + '</span>';
      html += '</button>';
    }
    html += '</div>';
    html += '</div>';

    html += '<div class="rv-col-right">';

    if (isDocument) {
      var originals = {
        'heat-pump-service': 'Cleaned indoor filters and completed the operating check.',
        'hot-water-cylinder': 'Removed old cylinder and fitted a new 180 L hot water cylinder.'
      };
      var invoiceTitles = {
        'heat-pump-service': 'Service invoice',
        'hot-water-cylinder': 'Plumbing invoice'
      };
      var invoiceCodes = {
        'heat-pump-service': 'HM-DEMO-01',
        'hot-water-cylinder': 'HM-DEMO-02'
      };
      var invTitle = invoiceTitles[id] || 'Document';
      var invCode = invoiceCodes[id] || '';
      var invDate = id === 'hot-water-cylinder' ? '8 March 2022' : '14 May 2024';
      var invPage = id === 'hot-water-cylinder' ? '2' : '1';
      html += '<div class="rv-card rv-card-document">';
      html += '<div class="rv-invoice-head">';
      html += '<span class="rv-invoice-title">' + esc(invTitle) + '</span>';
      html += '<span class="rv-invoice-code">' + esc(invCode) + '</span>';
      html += '</div>';
      html += '<div class="rv-invoice-head">';
      html += '<span class="rv-invoice-date">' + esc(invDate) + '</span>';
      html += '<span class="rv-invoice-page">Page ' + esc(invPage) + '</span>';
      html += '</div>';
      html += '<div class="rv-sheet">';
      html += '<span class="rv-eyebrow">Work recorded</span>';
      html += '<mark class="rv-quote">' + esc(originals[id] || '') + '</mark>';
      html += '</div>';
      html += '<span class="rv-eyebrow">Record summary</span>';
      html += '<p class="rv-summary">' + esc(entry.summary) + '</p>';
      html += '<p class="rv-source">' + esc(entry.source) + '</p>';
      html += '</div>';
    } else if (isRecollection) {
      html += '<div class="rv-card rv-card-recollection">';
      html += '<div class="rv-invoice-head">';
      html += '<span class="rv-eyebrow">Recollection</span>';
      html += '</div>';
      html += '<div class="rv-sheet">';
      if (entry.quote) {
        html += '<div class="rv-note">';
        html += '<span class="rv-note-author">Mia\'s note:</span>';
        html += '<span class="rv-note-text">' + esc(entry.quote) + '</span>';
        html += '</div>';
      }
      html += '<span class="rv-note-date">' + esc(id === 'gutter-maintenance' ? 'recorded 2 June 2024' : 'recorded 4 June 2024') + '</span>';
      html += '</div>';
      html += '<span class="rv-eyebrow">Record summary</span>';
      html += '<p class="rv-summary">' + esc(entry.summary) + '</p>';
      html += '<p class="rv-source">' + esc(entry.source) + '</p>';
      html += '</div>';
    } else if (isUnknown) {
      html += '<div class="rv-card rv-card-unknown">';
      html += '<div class="rv-card-label">Unknown</div>';
      html += '<p class="rv-summary">' + esc(entry.summary) + '</p>';
      html += '<div class="rv-roof-missing">';
      html += '<span class="rv-roof-icon">?</span>';
      html += '<span class="rv-roof-text">No dated installation record in this sample.</span>';
      html += '</div>';
      html += '<p class="rv-source">' + esc(entry.source) + '</p>';
      html += '</div>';
    }

    html += '<div class="rv-decisions">';
    if (isUnknown) {
      html += '<button class="rv-decision' + (dec === 'keep-unknown' ? ' rv-decision-active' : '') + '" data-action="decide" data-value="keep-unknown" aria-pressed="' + (dec === 'keep-unknown') + '">Keep as unknown</button>';
    } else {
      html += '<button class="rv-decision' + (dec === 'match' ? ' rv-decision-active' : '') + '" data-action="decide" data-value="match" aria-pressed="' + (dec === 'match') + '">Matches source</button>';
      html += '<button class="rv-decision' + (dec === 'flag' ? ' rv-decision-active' : '') + '" data-action="decide" data-value="flag" aria-pressed="' + (dec === 'flag') + '">Flag mismatch</button>';
    }
    html += '</div>';

    if (dec === 'flag') {
      html += '<div class="rv-flagged">Flagged by owner</div>';
    }

    html += '</div>';
    html += '</div>';

    html += '<div class="rv-footer">';
    if (Object.keys(decisions).length === queue.length) {
      html += '<button class="rv-btn rv-btn-next" data-action="overview">Review summary</button>';
    }
    html += '</div>';

    html += '</div>';
    return html;
  }

  function renderSummary(queue, decisions, actions, consent, generated) {
    var flagged = 0;
    var unknown = 0;
    for (var i = 0; i < queue.length; i++) {
      var e = queue[i];
      var d = decisions[e.id] || '';
      if (d === 'flag') flagged++;
      if (d === 'keep-unknown' || e.kind === 'unknown') unknown++;
    }

    var html = '';
    html += '<div class="rv-page">';
    html += '<h1 class="rv-title" tabindex="-1">Review Summary</h1>';

    html += '<div class="rv-summary-list">';
    for (var j = 0; j < queue.length; j++) {
      var entry = queue[j];
      var dec = decisions[entry.id] || '';
      var label = decisionLabel(dec);
      var flagClass = dec === 'flag' ? ' rv-item-flagged' : '';
      var unknownClass = (dec === 'keep-unknown' || entry.kind === 'unknown') ? ' rv-item-unknown' : '';
      var flagLabel = dec === 'flag' ? 'Flagged by owner' : label;

      html += '<div class="rv-item' + flagClass + unknownClass + '">';
      html += '<span class="rv-item-num">' + (j + 1) + '</span>';
      html += '<span class="rv-item-title">' + esc(entry.title) + '</span>';
      html += '<span class="rv-item-kind">' + esc(entry.kind) + '</span>';
      html += '<span class="rv-item-decision">' + esc(flagLabel) + '</span>';
      html += '<button class="rv-item-edit" data-action="select" data-index="' + j + '" aria-label="Edit ' + esc(entry.title) + '">Edit</button>';
      html += '</div>';
    }
    html += '</div>';

    html += '<div class="rv-stats">';
    html += '<span>' + flagged + ' flagged</span>';
    html += '<span>' + unknown + ' unknown</span>';
    html += '<span>1 private note excluded</span>';
    html += '</div>';

    html += '<div class="rv-consent-row">';
    html += '<label class="rv-consent-label">';
    html += '<input type="checkbox" class="rv-consent"' + (consent ? ' checked' : '') + '>';
    html += ' I agree to include these five entries in the demo.';
    html += '</label>';
    html += '</div>';

    html += '<div class="rv-actions">';
    html += '<button class="rv-btn rv-btn-reset" data-action="reset">Reset all</button>';
    html += '<button class="rv-btn rv-btn-generate rv-generate"' + (consent ? '' : ' disabled') + ' data-action="generate">Generate buyer copy</button>';
    if (generated) {
      html += '<a class="rv-btn rv-btn-buyer" href="#buyer">View buyer copy</a>';
      html += '<button class="rv-btn rv-btn-withdraw" data-action="withdraw">Withdraw</button>';
    }
    html += '</div>';

    html += '</div>';
    return html;
  }

  window.ReviewView = { render: render };
})();

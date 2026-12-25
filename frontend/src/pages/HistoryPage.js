import { icons } from '../components/icons.js';
import { showToast } from '../components/Toast.js';
import {
  clearHistory,
  deleteHistorySession,
  loadHistory,
  setPendingReopenSession,
} from '../state/store.js';

function formatDate(iso) {
  try {
    return new Date(iso).toLocaleString(undefined, {
      dateStyle: 'medium',
      timeStyle: 'short',
    });
  } catch {
    return iso;
  }
}

function formatDuration(sec) {
  const m = Math.floor((sec || 0) / 60);
  const s = (sec || 0) % 60;
  return m > 0 ? `${m}m ${s}s` : `${s}s`;
}

function escapeHtml(str) {
  return String(str)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

export function renderHistoryPage() {
  return `
    <div class="page-editorial-head">
      <div class="container page-editorial-head-row">
        <div>
          <span class="kicker">Local Session Archive</span>
          <h1>Recognition History</h1>
          <p>
            Saved signing sessions stored privately in your browser. Reopen any transcript
            in the workspace, copy it, or export a plain text record.
          </p>
        </div>
        <div style="display: flex; gap: 0.65rem; flex-wrap: wrap;">
          <a href="#/workspace" class="btn btn-forest">
            ${icons.camera(15)}
            New Session
          </a>
          <button type="button" id="btn-clear-history" class="btn btn-danger-ghost">
            ${icons.trash(15)}
            Clear All
          </button>
        </div>
      </div>
    </div>

    <section class="ledger-section">
      <div class="container">
        <div style="display: flex; align-items: center; justify-content: space-between; gap: 1rem; margin-bottom: 1.5rem; flex-wrap: wrap;">
          <input
            type="search"
            id="history-search"
            class="input"
            style="width: min(360px, 100%);"
            placeholder="Search saved transcripts..."
            aria-label="Search recognition history"
          />
          <span class="mono" style="font-size: 0.76rem; color: var(--ink-muted);" id="history-count">0 SESSIONS</span>
        </div>

        <div id="history-list"></div>
      </div>
    </section>
  `;
}

export function mountHistoryPage() {
  const listEl = document.getElementById('history-list');
  const searchEl = document.getElementById('history-search');
  const countEl = document.getElementById('history-count');
  const clearAllBtn = document.getElementById('btn-clear-history');

  function renderList() {
    const q = (searchEl.value || '').trim().toLowerCase();
    const all = loadHistory();
    const filtered = q ? all.filter((s) => s.text.toLowerCase().includes(q)) : all;

    countEl.textContent = `${filtered.length} ${filtered.length === 1 ? 'SESSION' : 'SESSIONS'}`;
    clearAllBtn.disabled = all.length === 0;
    searchEl.style.display = all.length > 0 ? 'block' : 'none';

    if (filtered.length === 0) {
      listEl.innerHTML = `
        <div style="padding: 4rem 0; border-top: 1px solid var(--rule-strong); max-width: 48ch;">
          <h2 style="font-size: 1.45rem;">${q ? 'No matching sessions' : 'No saved sessions yet'}</h2>
          <p style="margin-top: 0.55rem; color: var(--ink-secondary); font-size: 0.94rem;">
            ${
              q
                ? 'No saved transcripts matched your search term.'
                : 'When you click Save in the Recognition Workspace, your recognized text, duration, and real confidence metrics appear here.'
            }
          </p>
          ${
            !q
              ? `<a href="#/workspace" class="btn btn-forest" style="margin-top: 1.35rem;">Open Workspace</a>`
              : ''
          }
        </div>
      `;
      return;
    }

    listEl.innerHTML = `
      <div class="ledger-list">
        ${filtered
          .map(
            (s) => `
          <article class="ledger-row" data-id="${s.id}">
            <div style="flex: 1; min-width: 240px;">
              <p class="ledger-text">${escapeHtml(s.text)}</p>
              <div class="ledger-meta">
                <span>${formatDate(s.createdAt)}</span>
                <span>DURATION ${formatDuration(s.durationSec)}</span>
                <span>PREDICTIONS ${s.predictionsCount}</span>
                ${
                  typeof s.avgConfidence === 'number'
                    ? `<span>AVG CONF ${Math.round(s.avgConfidence * 100)}%</span>`
                    : ''
                }
              </div>
            </div>

            <div style="display: flex; gap: 0.45rem; flex-wrap: wrap;">
              <button type="button" class="btn btn-outline btn-sm" data-action="reopen" data-id="${s.id}">
                ${icons.external(14)}
                Reopen
              </button>
              <button type="button" class="btn btn-outline btn-sm" data-action="copy" data-id="${s.id}">
                ${icons.copy(14)}
                Copy
              </button>
              <button type="button" class="btn btn-outline btn-sm" data-action="export" data-id="${s.id}">
                ${icons.download(14)}
                Export
              </button>
              <button type="button" class="btn btn-danger-ghost btn-sm" data-action="delete" data-id="${s.id}" aria-label="Delete session">
                ${icons.trash(14)}
              </button>
            </div>
          </article>
        `
          )
          .join('')}
      </div>
    `;
  }

  listEl.addEventListener('click', async (e) => {
    const btn = e.target.closest('button[data-action]');
    if (!btn) return;
    const action = btn.getAttribute('data-action');
    const id = btn.getAttribute('data-id');
    const session = loadHistory().find((s) => s.id === id);
    if (!session) return;

    if (action === 'reopen') {
      setPendingReopenSession(session);
      window.location.hash = '#/workspace';
    } else if (action === 'copy') {
      try {
        await navigator.clipboard.writeText(session.text);
        showToast('Session text copied.');
      } catch {
        showToast('Could not access clipboard.', 'error');
      }
    } else if (action === 'export') {
      const content = [
        'GestureText AI — Recognition Session',
        `Date: ${formatDate(session.createdAt)}`,
        `Duration: ${formatDuration(session.durationSec)}`,
        `Predictions: ${session.predictionsCount}`,
        session.avgConfidence != null
          ? `Average Confidence: ${(session.avgConfidence * 100).toFixed(1)}%`
          : null,
        '',
        session.text,
      ]
        .filter((line) => line !== null)
        .join('\n');

      const blob = new Blob([content + '\n'], { type: 'text/plain;charset=utf-8' });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `gesturetext-${session.id}.txt`;
      document.body.appendChild(a);
      a.click();
      a.remove();
      URL.revokeObjectURL(url);
      showToast('Session exported (.txt).');
    } else if (action === 'delete') {
      deleteHistorySession(id);
      renderList();
      showToast('Session deleted.');
    }
  });

  searchEl.addEventListener('input', renderList);
  clearAllBtn.addEventListener('click', () => {
    if (loadHistory().length === 0) return;
    clearHistory();
    renderList();
    showToast('History cleared.');
  });

  renderList();
}

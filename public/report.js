// The form for bug reports and mission ideas in the menu. What is typed stays until it is sent, also when the menu closes.
const state = { kind: 'bug', title: '', text: '', status: '', busy: false, link: '' };
const KEY = 'waw.reports', LINK = /^https:\/\/github\.com\/[\w-]+\/[\w-]+\/issues\/(\d+)$/; // addresses of the issues made from this browser's reports
const links = () => { try { const a = JSON.parse(localStorage.getItem(KEY)); return Array.isArray(a) ? a.filter(u => LINK.test(u)) : []; } catch { return []; } };

export function reportForm(pane, T, lang, about, redraw) {
  const el = (n, props, to = pane) => { const e = Object.assign(document.createElement(n), props); to.append(e); return e; }, mission = state.kind === 'mission';
  const link = (u, to) => el('a', { href: u, target: '_blank', rel: 'noopener', textContent: `${T('repIssue')} #${LINK.exec(u)[1]}` }, to);
  if (state.status === 'sent') {
    el('p', { textContent: T('repSent') }).setAttribute('role', 'status'); if (state.link) link(state.link, el('p', { textContent: T('repFollow') + ' ' }));
    el('button', { className: 'go', textContent: T('repMore'), onclick: () => { state.status = ''; redraw(); } }); return;
  }
  const kinds = el('div', { className: 'row' });
  for (const [k, name] of [['bug', 'repBug'], ['mission', 'repMission']]) el('button', { type: 'button', textContent: T(name), className: k === state.kind ? 'sel' : '', disabled: state.busy, onclick: () => { state.kind = k; state.status = ''; redraw(); } }, kinds).setAttribute('aria-pressed', k === state.kind);
  const form = el('form', { id: 'rep' });
  if (mission) { const l = el('label', { textContent: T('repTitle') }, form); el('input', { value: state.title, required: true, minLength: 3, maxLength: 100, autocomplete: 'off', disabled: state.busy, oninput: e => { state.title = e.target.value; } }, l); }
  const l = el('label', { textContent: T(mission ? 'repIdea' : 'repWhat') }, form); el('textarea', { value: state.text, required: true, minLength: 10, maxLength: 2000, rows: 5, disabled: state.busy, oninput: e => { state.text = e.target.value; } }, l);
  const trap = el('input', { name: 'website', tabIndex: -1, autocomplete: 'off', className: 'trap' }, form); trap.setAttribute('aria-hidden', 'true');
  el('p', { className: 'cr', textContent: T('repNote') }, form);
  el('button', { className: 'go', textContent: T(state.busy ? 'repSending' : 'repSend'), disabled: state.busy }, form);
  el('p', { className: 'warn', textContent: state.status ? T(state.status) : '' }, form).setAttribute('role', 'status');
  form.onsubmit = async e => {
    e.preventDefault(); if (state.busy) return; const website = trap.value; state.busy = true; state.status = ''; redraw();
    try {
      const r = await fetch('/api/reports', { method: 'POST', headers: { 'Content-Type': 'application/json' }, signal: AbortSignal.timeout(65000), body: JSON.stringify({ kind: state.kind, title: state.title, message: state.text, lang: lang ? 'pl' : 'en', website, context: about() }) });
      if (r.ok) { const { issue } = await r.json().catch(() => ({})); state.link = LINK.test(issue) ? issue : ''; if (state.link) try { localStorage.setItem(KEY, JSON.stringify([state.link, ...links()].slice(0, 10))); } catch { }
        state.status = 'sent'; state.title = state.text = ''; } else state.status = r.status === 429 ? 'repLimit' : r.status === 400 ? 'repShort' : 'repError';
    } catch { state.status = 'repError'; }
    state.busy = false; redraw();
  };
  const mine = links(); if (mine.length) { const p = el('p', { className: 'cr', textContent: T('repMine') + ' ' }); p.style.marginTop = '18px'; mine.forEach((u, i) => { if (i) p.append(', '); link(u, p); }); }
}

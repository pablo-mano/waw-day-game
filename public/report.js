// The form for bug reports and mission ideas in the menu. What is typed stays until it is sent, also when the menu closes.
const state = { kind: 'bug', title: '', text: '', email: '', consent: false, status: '', busy: false };
// codes for taking back addresses left from this browser
const KEY = 'waw.reportMail', codes = () => { try { const a = JSON.parse(localStorage.getItem(KEY)); return Array.isArray(a) ? a : []; } catch { return []; } };
const keep = a => { try { if (a.length) localStorage.setItem(KEY, JSON.stringify(a.slice(-100))); else localStorage.removeItem(KEY); } catch { } };

export function reportForm(pane, T, lang, about, redraw) {
  const el = (n, props, to = pane) => { const e = Object.assign(document.createElement(n), props); to.append(e); return e; }, mission = state.kind === 'mission';
  if (state.status === 'sent') {
    el('p', { textContent: T(state.told ? 'repSentMail' : 'repSent') }).setAttribute('role', 'status'); el('button', { className: 'go', textContent: T('repMore'), onclick: () => { state.status = ''; redraw(); } }); return;
  }
  const kinds = el('div', { className: 'row' });
  for (const [k, name] of [['bug', 'repBug'], ['mission', 'repMission']]) el('button', { type: 'button', textContent: T(name), className: k === state.kind ? 'sel' : '', disabled: state.busy, onclick: () => { state.kind = k; state.status = ''; redraw(); } }, kinds).setAttribute('aria-pressed', k === state.kind);
  const form = el('form', { id: 'rep' });
  if (mission) { const l = el('label', { textContent: T('repTitle') }, form); el('input', { value: state.title, required: true, minLength: 3, maxLength: 100, autocomplete: 'off', disabled: state.busy, oninput: e => { state.title = e.target.value; } }, l); }
  const l = el('label', { textContent: T(mission ? 'repIdea' : 'repWhat') }, form); el('textarea', { value: state.text, required: true, minLength: 10, maxLength: 2000, rows: 5, disabled: state.busy, oninput: e => { state.text = e.target.value; } }, l);
  const m = el('label', { textContent: T('repMail') }, form), mail = el('input', { type: 'email', value: state.email, maxLength: 254, autocomplete: 'email', pattern: '[^@]+@[^@]+\\.[^@.]+', title: 'name@example.com', disabled: state.busy }, m);
  const a = el('label', { className: 'agree' }, form), agree = el('input', { type: 'checkbox', checked: state.consent, disabled: state.busy }, a), words = el('span', { textContent: T('repConsent') + ' ' }, a);
  el('a', { href: './privacy.html' + (lang ? '#pl' : '#en'), target: '_blank', rel: 'noopener', textContent: T('savePriv') }, words);
  const both = () => { state.email = mail.value; state.consent = agree.checked; agree.required = !!mail.value.trim(); mail.required = agree.checked; }; mail.oninput = agree.onchange = both; both(); // one is no use without the other
  const trap = el('input', { name: 'website', tabIndex: -1, autocomplete: 'off', className: 'trap' }, form); trap.setAttribute('aria-hidden', 'true');
  el('p', { className: 'cr', textContent: T('repNote') }, form);
  el('button', { className: 'go', textContent: T(state.busy ? 'repSending' : 'repSend'), disabled: state.busy }, form);
  el('p', { className: 'warn', textContent: state.status ? T(state.status) : '' }, form).setAttribute('role', 'status');
  form.onsubmit = async e => {
    e.preventDefault(); if (state.busy) return; const website = trap.value; state.busy = true; state.status = ''; redraw();
    try {
      const r = await fetch('/api/reports', { method: 'POST', headers: { 'Content-Type': 'application/json' }, signal: AbortSignal.timeout(20000), body: JSON.stringify({ kind: state.kind, title: state.title, message: state.text, lang: lang ? 'pl' : 'en', website, context: about(), ...(state.email.trim() ? { email: state.email.trim(), consent: state.consent } : {}) }) });
      const answer = await r.json().catch(() => ({}));
      if (r.ok) { state.status = 'sent'; state.told = !!answer.stop; if (answer.stop) keep([...codes(), answer.stop]); state.title = state.text = state.email = ''; state.consent = false; } else state.status = r.status === 429 ? 'repLimit' : r.status === 400 ? (answer.error === 'email' ? 'repMailBad' : 'repShort') : 'repError';
    } catch { state.status = 'repError'; }
    state.busy = false; redraw();
  };
  if (codes().length) {
    el('p', { className: 'cr', textContent: T('repHas') }).style.marginTop = '20px';
    el('button', { type: 'button', textContent: T('repStop'), disabled: state.busy, onclick: async () => {
      state.busy = true; state.status = ''; redraw(); const stop = codes();
      try { const r = await fetch('/api/reports', { method: 'DELETE', headers: { 'Content-Type': 'application/json' }, signal: AbortSignal.timeout(20000), body: JSON.stringify({ stop }) }); if (r.ok) keep([]); state.status = r.ok ? 'repStopped' : 'repStopNo'; } catch { state.status = 'repStopNo'; }
      state.busy = false; redraw();
    } }, el('div', { className: 'row' }));
  }
}

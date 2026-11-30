(function () {
  'use strict';

  const MACHINES = [
    { id: 'mac', name: 'Mac', file: 'data/mac.json', staleAfterMin: 30 },
    { id: 'server', name: 'Server', file: 'data/server.json', staleAfterMin: 15 },
    { id: 'cad', name: 'CAD', file: 'data/cad.json', staleAfterMin: 15 },
  ];
  const REFRESH_MS = 60000;

  const nf = new Intl.NumberFormat('de-DE');
  const pf = new Intl.NumberFormat('de-DE', { minimumFractionDigits: 1, maximumFractionDigits: 1 });
  const usd = new Intl.NumberFormat('de-DE', { minimumFractionDigits: 4, maximumFractionDigits: 4 });

  function el(tag, className, text) {
    const node = document.createElement(tag);
    if (className) node.className = className;
    if (text !== undefined) node.textContent = text;
    return node;
  }

  async function load(machine) {
    try {
      const response = await fetch(`${machine.file}?t=${Date.now()}`, { cache: 'no-store' });
      if (!response.ok) throw new Error(`HTTP ${response.status}`);
      return { machine, data: await response.json() };
    } catch (error) {
      return { machine, data: { ok: false, error: error.message } };
    }
  }

  function ageMinutes(data) {
    return data.fetched_at ? (Date.now() / 1000 - data.fetched_at) / 60 : Infinity;
  }

  function formatAge(minutes) {
    if (!isFinite(minutes)) return 'nie';
    if (minutes < 1) return 'gerade eben';
    if (minutes < 60) return `vor ${Math.round(minutes)} Min`;
    return `vor ${Math.round(minutes / 60)} Std`;
  }

  function heroTile(label, value, sub) {
    const tile = el('div', 'hero-tile');
    tile.append(el('div', 'hero-label', label), el('div', 'hero-value', value), el('div', 'hero-sub', sub));
    return tile;
  }

  function statRow(label, window) {
    const row = el('div', 'stat-row');
    row.append(
      el('dt', '', label),
      el('dd', '', `${nf.format(window.tokens_saved)} Tokens`),
      el('dd', 'cost', `$${usd.format(window.cost_effective_usd)}`)
    );
    return row;
  }

  function machineCard(result) {
    const { machine, data } = result;
    const card = el('article', 'card');
    const header = el('div', 'card-header');
    header.append(el('h2', '', machine.name));

    if (!data.ok) {
      card.classList.add('is-error');
      header.append(el('span', 'card-count', 'Fehler'));
      const body = el('div', 'card-body');
      body.append(el('p', 'error-text', `Keine Daten: ${data.error || 'unbekannt'}`));
      card.append(header, body);
      return card;
    }

    const report = data.report;
    const today = report.windows.today;
    const week = report.windows.last_7_days;
    const life = report.lifetime;
    const age = ageMinutes(data);
    const stale = age > machine.staleAfterMin;

    header.append(el('span', 'card-count', `${today.calls} Calls heute`));

    const body = el('div', 'card-body');

    const meterWrap = el('div');
    const meter = el('div', 'meter');
    meter.setAttribute('role', 'img');
    meter.setAttribute('aria-label', `${pf.format(today.savings_percent)} Prozent heute gespart`);
    const fill = el('div', 'meter-fill');
    meter.append(fill);
    const meta = el('div', 'meter-meta');
    meta.append(
      el('span', '', `${nf.format(today.tokens_saved)} von ${nf.format(today.tokens_before)}`),
      el('span', '', `${pf.format(today.savings_percent)} %`)
    );
    meterWrap.append(meter, meta);
    requestAnimationFrame(() => { fill.style.width = `${Math.min(100, Math.max(2, today.savings_percent * 10))}%`; });

    const stats = el('dl', 'stats');
    stats.append(statRow('Heute', today), statRow('7 Tage', week), statRow('Gesamt', life));

    const models = el('div', 'models');
    (report.by_model || []).forEach((model) => {
      models.append(el('span', 'badge', `${model.model} · ${nf.format(model.tokens_saved)}`));
    });

    const foot = el('div', stale ? 'card-foot is-stale' : 'card-foot', `Stand: ${formatAge(age)}${stale ? ' – veraltet' : ''}`);
    body.append(meterWrap, stats, models, foot);
    card.append(header, body);
    return card;
  }

  function renderHero(results) {
    const ok = results.filter((r) => r.data.ok);
    const saved = ok.reduce((sum, r) => sum + r.data.report.windows.today.tokens_saved, 0);
    const before = ok.reduce((sum, r) => sum + r.data.report.windows.today.tokens_before, 0);
    const cost = ok.reduce((sum, r) => sum + r.data.report.windows.today.cost_effective_usd, 0);
    const calls = ok.reduce((sum, r) => sum + r.data.report.windows.today.calls, 0);
    const lifeSaved = ok.reduce((sum, r) => sum + r.data.report.lifetime.tokens_saved, 0);
    const lifeCost = ok.reduce((sum, r) => sum + r.data.report.lifetime.cost_effective_usd, 0);
    const pct = before ? (100 * saved / before) : 0;

    const hero = document.getElementById('hero');
    hero.replaceChildren(
      heroTile('Heute gespart', `${nf.format(saved)}`, `Tokens · ${pf.format(pct)} % von ${nf.format(before)}`),
      heroTile('Heute in Dollar', `$${usd.format(cost)}`, `${calls} Calls auf ${ok.length} von ${results.length} Maschinen`),
      heroTile('Seit Start', `${nf.format(lifeSaved)}`, `Tokens · $${usd.format(lifeCost)}`)
    );
  }

  async function refresh() {
    const results = await Promise.all(MACHINES.map(load));
    renderHero(results);
    document.getElementById('machines').replaceChildren(...results.map(machineCard));

    const anyStale = results.some((r) => !r.data.ok || ageMinutes(r.data) > r.machine.staleAfterMin);
    document.getElementById('statusDot').classList.toggle('is-stale', anyStale);
    document.getElementById('liveTime').textContent =
      new Date().toLocaleTimeString('de-DE', { hour: '2-digit', minute: '2-digit', second: '2-digit' });
  }

  refresh();
  setInterval(refresh, REFRESH_MS);
})();

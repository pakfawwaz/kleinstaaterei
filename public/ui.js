// PROTOTYPE - NOT FOR PRODUCTION
// Question: Is surviving as a small state, through marriage, patrons and armies that can turn on you, tense and readable over centuries of one-year turns?
// Date: 2026-12-10
// The interface: top bar, side panel tabs, event window, ruler choice, end screens. Plain DOM.
'use strict';

const UI = (() => {
  const U = { tab: 'year', msg: '', sel: null, chooseIdx: 0, siteSel: null, chart: false };
  const $ = id => document.getElementById(id);
  const esc = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
  const st = () => SIM.get();
  const money = v => `${Math.round(v).toLocaleString('en')} ${currencyOf(st().year)}`;
  const pct = v => `${Math.round(v * 100)}%`;
  const bar = (v, max, col) => `<span class="bar"><i style="width:${Math.max(0, Math.min(100, v / max * 100))}%;background:${col}"></i></span>`;
  const arms = (a, w = 22) => `<img class="arms" src="${ART.armsURL(a, 40, 46)}" style="width:${w}px;height:${Math.round(w * 1.15)}px" alt="">`;
  const myArms = () => { const s = st().states[st().player]; return st().me.quarters.length ? { ...s.arms, q: st().me.quarters } : s.arms; };
  U.myArms = myArms;
  const TABS = [['year', 'Year'], ['court', 'Court'], ['ministries', 'Ministries'], ['forces', 'Forces'], ['treasury', 'Treasury'], ['research', 'Research'], ['diplomacy', 'Diplomacy'], ['overseas', 'Overseas'], ['wars', 'Wars']];
  U.TABS = TABS;

  U.init = function () {
    const side = $('side');
    side.addEventListener('click', onAct); $('modal').addEventListener('click', onAct); $('inspector').addEventListener('click', onAct); $('choose').addEventListener('click', onAct); $('end').addEventListener('click', onAct); $('mapbtns').addEventListener('click', onAct); $('top').addEventListener('click', onAct);
    side.addEventListener('change', onAct);
  };
  function onAct(e) {
    const el = e.target.closest('[data-act]'); if (!el) return;
    if (e.type === 'click' && (el.tagName === 'SELECT' || (el.tagName === 'INPUT' && el.type !== 'button'))) return;
    const a = el.dataset.act, x = el.dataset.arg, y = el.dataset.arg2;
    const v = el.tagName === 'SELECT' || el.tagName === 'INPUT' ? el.value : null;
    const r = ACT[a] && ACT[a](x, y, v, el);
    if (typeof r === 'string') U.msg = r; else if (r === null) U.msg = '';
    U.refresh();
  }
  const valOf = id => { const el = $(id); return el ? el.value : null; };
  const ACT = {
    tab: x => { U.tab = x; U.msg = ''; return undefined; },
    endYear: () => { window.GAMEHOOK.endYear(); return undefined; },
    auto: () => { window.GAMEHOOK.toggleAuto(); return undefined; },
    chart: x => { U.chart = x === '1'; return undefined; },
    credits: () => { window.toggleCredits(); return undefined; },
    zoom: x => { window.GAMEHOOK.zoom(Number(x)); return undefined; },
    choose: k => { const ev = st().pending[0]; SIM.choose(Number(k)); window.GAMEHOOK.afterChoice(ev); return undefined; },
    pickRuler: x => { U.chooseIdx = Number(x); window.GAMEHOOK.start(Object.keys(RULERS)[U.chooseIdx]); return undefined; },
    hoverRuler: x => { U.chooseIdx = Number(x); return undefined; },
    restart: () => { window.GAMEHOOK.restart(); return undefined; },
    found: () => { const t = valOf('foundTask'), k = Number(valOf('foundCand') || 0); if (!t) return 'Choose a task first.'; return SIM.foundMinistry(t, SIM.candidates(99)[k]); },
    addTask: (mid, _, v) => { if (v) SIM.addTask(Number(mid), v); return null; },
    rmTask: (mid, t) => { SIM.removeTask(Number(mid), t); return null; },
    appoint: (mid, k) => { SIM.appoint(Number(mid), SIM.candidates(Number(mid))[Number(k)]); return null; },
    dissolve: mid => { SIM.dissolve(Number(mid)); return null; },
    raiseNew: () => { const m = Number(valOf('newMin')), t = valOf('newType'); if (!m) return 'Found a ministry first: every force answers to one.'; return SIM.raise(m, t); },
    addBn: fid => { const t = valOf('add' + fid); const f = st().me.forces.find(x => x.id === Number(fid)); return SIM.raise(f.min, t, f.id); },
    rmBn: (fid, k) => { SIM.removeBn(Number(fid), Number(k)); return null; },
    modern: (fid, k) => SIM.modernize(Number(fid), Number(k)),
    retype: (fid, k, v) => v ? SIM.retype(Number(fid), Number(k), v) : undefined,
    split: fid => { SIM.split(Number(fid)); return null; },
    merge: (fid, _, v) => { if (v) SIM.merge(Number(fid), Number(v)); return null; },
    transfer: (fid, _, v) => v ? SIM.transfer(Number(fid), Number(v)) : undefined,
    refill: fid => SIM.refill(Number(fid)),
    disband: fid => { st().me.forces = st().me.forces.filter(f => f.id !== Number(fid)); return null; },
    rename: (fid, _, v) => { SIM.rename(Number(fid), v); return null; },
    tax: (_, __, v) => { st().me.tax = Number(v) / 100; return null; },
    inv: (k, _, v) => { const me = st().me; me.inv[k] = Number(v) / 100; const tot = Object.values(me.inv).reduce((a, b) => a + b, 0); if (tot > 0.9) me.inv[k] -= tot - 0.9; return null; },
    marry: pid => { const sid = valOf('marry' + pid); if (!sid) return 'Choose a house.'; return SIM.proposeMarriage(Number(pid), sid); },
    improve: sid => SIM.improve(sid),
    elevate: () => SIM.elevate(),
    release: () => { const son = Number(valOf('relSon')); const pids = [...document.querySelectorAll('.relProv:checked')].map(e => Number(e.value)); return SIM.release(son, pids); },
    ally: sid => SIM.proposeAlliance(sid),
    unally: sid => { SIM.breakAlliance(sid); return null; },
    protect: (sid, type) => SIM.requestOverlord(sid, type),
    independence: () => SIM.assertIndependence(),
    war: sid => { const r = SIM.declareWar(sid); if (r !== null) return r; U.tab = 'wars'; return st().me.alliances.length ? 'War declared. Call your allies to arms below: they join a war you start less readily than a defence.' : 'War declared.'; },
    stance: (wid, s) => { const w = st().me.wars.find(x => x.id === Number(wid)); if (w) w.stance = s; return null; },
    peace: (wid, k) => { const w = st().me.wars.find(x => x.id === Number(wid)); return w ? SIM.offerPeace(w, k) : null; },
    callAlly: (wid, a) => { const w = st().me.wars.find(x => x.id === Number(wid)); return w ? SIM.callAlly(w, a) : null; },
    colony: (site, k) => SIM.found(site, k),
    advance: k => SIM.advanceColony(Number(k)),
    site: id => { U.siteSel = id; U.tab = 'overseas'; return undefined; },
    alert: (k, _, __, el) => { st().alerts[k] = el.checked; return undefined; },
    selProv: id => { U.sel = Number(id); return undefined; },
    focusState: sid => { U.tab = 'diplomacy'; U.focus = sid; return undefined; },
    closeInspect: () => { U.sel = null; return undefined; },
  };
  U.ACT = ACT;

  U.refresh = function () { U.renderTop(); U.renderSide(); U.renderModal(); U.renderInspector(); U.renderMapBtns(); };

  // ---------------------------------------------------------------- top bar
  U.renderTop = function () {
    const s = st(); if (!s || !s.me) return; const me = s.me, L = me.ledger, ws = s.states[s.player];
    const stat = (label, v, col, tip) => `<span class="stat" title="${esc(tip)}"><b>${label}</b> ${v}${col ? bar(parseFloat(v), 100, col) : ''}</span>`;
    const tm = SIM.techMul(me.tech);
    $('top').innerHTML = `
      ${arms(myArms(), 30)}
      <div class="who"><div class="sname">${esc(ws.full)}</div><div class="rname">${esc(SIM.rulerName())}${me.republic ? '' : ', House of ' + esc(me.house)}</div></div>
      <div class="when"><div class="yr">${s.year}</div><div class="era">${esc(ERAS[eraOf(s.year)].name)}</div></div>
      <div class="stats">
        ${stat('Treasury', money(me.treasury), null, `Debt ${money(me.debt)}`)}
        ${stat(L.net >= 0 ? 'Net' : 'Deficit', (L.net >= 0 ? '+' : '') + Math.round(L.net), null, 'Change in treasury next year, after investment')}
        ${stat('Stability', Math.round(me.stability), '#6f8f3a', 'Below 20: taxes fall and coups come easier')}
        ${stat('Legitimacy', Math.round(me.legit), '#c89b3c', 'Low legitimacy makes armies disloyal')}
        ${stat('Unrest', Math.round(me.unrest), '#b0242c', 'At 75 the countryside rises')}
        ${stat('Prestige', Math.round(me.prestige), null, `With ${tune.electMinPrestige}+ prestige or ${tune.electMinProvinces}+ provinces the estates can elect a new house`)}
        ${stat('Tech', `x${tm.toFixed(2)}`, null, `Technology ${me.tech.toFixed(2)} against the world's ${SIM.baseline().toFixed(2)}: battle multiplier`)}
        ${stat('Provinces', SIM.mine().length, null, 'Your provinces')}
      </div>
      <button class="auto ${window.GAMEHOOK.auto ? 'on' : ''}" data-act="auto" title="A: keep ending years until something needs you">Auto ${window.GAMEHOOK.auto ? 'on' : 'off'}</button>
      <button class="endyear" data-act="endYear" ${s.pending.length || s.over ? 'disabled' : ''} title="Space">End year</button>`;
  };

  // ---------------------------------------------------------------- side panel
  U.renderSide = function () {
    const s = st(); if (!s || !s.me) return;
    const side = $('side'); const scroll = side.querySelector('.body') ? side.querySelector('.body').scrollTop : 0;
    const counts = { ministries: SIM.activeTasks().filter(t => !SIM.covers(t.id)).length + s.me.ministries.filter(m => !m.minister).length, wars: s.me.wars.length, court: SIM.eligible().length ? 1 : 0 };
    const tabs = TABS.map(([id, n], k) => `<button class="tab ${U.tab === id ? 'on' : ''}" data-act="tab" data-arg="${id}" title="Key ${k + 1}">${n}${counts[id] ? `<span class="badge">${counts[id]}</span>` : ''}</button>`).join('');
    const body = (PANELS[U.tab] || PANELS.year)(s);
    side.innerHTML = `<div class="tabs">${tabs}</div>${U.msg ? `<div class="msg">${esc(U.msg)}</div>` : ''}<div class="body">${body}</div>`;
    side.querySelector('.body').scrollTop = scroll;
  };
  const kindName = { era: 'Age', task: 'Government', war: 'War', death: 'Court', birth: 'Court', money: 'Treasury', forces: 'Forces', diplo: 'Diplomacy', inventor: 'Research', colony: 'Overseas', event: 'Event', court: 'Court' };
  const PANELS = {
    year(s) {
      const me = s.me, uncovered = SIM.activeTasks().filter(t => !SIM.covers(t.id));
      const needs = [];
      if (uncovered.length) needs.push([`${uncovered.length} task${uncovered.length > 1 ? 's' : ''} uncovered: ${uncovered.map(t => SIM.taskName(t.id)).join(', ')}`, 'ministries']);
      me.ministries.filter(m => !m.minister).forEach(m => needs.push([`The ${SIM.ministryName(m)} has no head`, 'ministries']));
      if (!me.forces.length) needs.push(['You have no armed forces at all', 'forces']);
      me.wars.forEach(w => needs.push([`At war with ${s.states[w.enemy].name} (score ${Math.round(w.score)})`, 'wars']));
      if (me.ledger.net < 0) needs.push(['The budget is in deficit', 'treasury']);
      me.forces.filter(f => SIM.coupRisk(f) > 0).forEach(f => needs.push([`The ${f.name} could launch a coup (${pct(SIM.coupRisk(f))} a year)`, 'forces']));
      const el = SIM.eligible(); if (el.length) needs.push([`${el.map(p => p.name).join(', ')} can be married`, 'court']);
      return `<h2>${s.year}: ${esc(ERAS[eraOf(s.year)].name)}</h2>
        <div class="sub">The map is drawn as ${esc(MAP.STYLES[mapStyleOf(s.year)].name.toLowerCase())}. Space ends the year.</div>
        <h3>This year</h3>
        ${s.log.length ? s.log.map(l => `<div class="logline ${l.decide ? 'decide' : ''}"><span class="kind">${kindName[l.kind] || l.kind}</span> ${esc(l.text)} ${l.tab && l.tab !== 'year' ? `<a data-act="tab" data-arg="${l.tab}">open</a>` : ''}</div>`).join('') : '<div class="sub">A quiet year.</div>'}
        <h3>Needs you</h3>
        ${needs.length ? needs.map(([t, tab]) => `<div class="logline decide">${esc(t)} <a data-act="tab" data-arg="${tab}">open</a></div>`).join('') : '<div class="sub">Nothing urgent.</div>'}
        <h3>Auto-advance stops on</h3>
        <div class="alerts">${Object.entries({ war: 'wars', death: 'deaths', birth: 'births', inventor: 'inventors', colony: 'colonies', forces: 'forces', money: 'money', task: 'government', diplo: 'diplomacy', era: 'new ages' }).map(([k, n]) => `<label><input type="checkbox" data-act="alert" data-arg="${k}" ${s.alerts[k] ? 'checked' : ''}> ${n}</label>`).join('')}</div>
        <h3>Chronicle</h3>${s.history.slice(0, 14).map(h => `<div class="hist">${esc(h)}</div>`).join('') || '<div class="sub">Nothing yet.</div>'}`;
    },
    court(s) {
      const me = s.me, r = SIM.ruler(), h = SIM.heir();
      if (me.republic) return `<h2>The Republic</h2><div class="card">Head of state: <b>${esc(SIM.rulerName())}</b>, elected ${r && r.elected}. Elections every five years. No succession crises, no royal marriages.</div>`;
      const claim = me.ties.filter(id => s.states[id] && s.states[id].alive).sort((a, b) => SIM.provsOf(b).length - SIM.provsOf(a).length)[0];
      const big = SIM.bigEnough();
      const fam = me.family.filter(p => p.alive && p.id !== me.ruler);
      // how each person stands to the ruler now on the throne (not to the one who fathered them)
      const ruler = SIM.ruler(), byId = id => me.family.find(q => q.id === id) || (ruler && ruler.id === id ? ruler : null);
      const relOf = p => { const m = p.sex === 'm';
        if (ruler && p.parent === ruler.id) return m ? 'son' : 'daughter';
        if (ruler && ruler.parent !== null && ruler.parent !== undefined && p.parent === ruler.parent) return m ? 'brother' : 'sister';
        const par = byId(p.parent); if (ruler && par && par.parent === ruler.parent && ruler.parent !== null) return m ? 'nephew' : 'niece';
        return m ? 'kinsman' : 'kinswoman'; };
      const wedOf = p => { const h = s.states[p.spouse] ? 'House of ' + s.states[p.spouse].house : p.spouse; return p.sex === 'm' ? `married to a lady of the ${esc(h)}` : `married into the ${esc(h)}`; };
      const partners = Object.values(s.states).filter(x => x.alive && x.house && x.id !== s.player && x.kind !== 'church' && x.kind !== 'city' && x.kind !== 'republic')
        .sort((a, b) => SIM.provsOf(b.id).length - SIM.provsOf(a.id).length).slice(0, 40);
      const marryRow = p => `<div class="row"><select id="marry${p.id}"><option value="">Choose a house...</option>${partners.map(x => `<option value="${x.id}">${esc(x.house)} of ${esc(x.name)} (${SIM.provsOf(x.id).length} prov., ${pct(SIM.marriageChance(x.id))})</option>`).join('')}</select><button data-act="marry" data-arg="${p.id}">Propose</button></div>`;
      return `<h2>The House of ${esc(me.house)}</h2>
        <div class="card"><div class="cardhead">${arms(myArms(), 34)}<div><b>${esc(SIM.rulerName())}</b>, aged ${r ? SIM.age(r) : '?'}<br>Spouse: ${r && r.spouse ? esc(s.states[r.spouse] ? 'House of ' + s.states[r.spouse].house : r.spouse) : 'unmarried'}</div></div>
        Legitimacy ${Math.round(me.legit)} ${bar(me.legit, 100, '#c89b3c')} · Rulers so far: ${me.rulers}
        ${r && !r.spouse && SIM.age(r) >= 14 ? marryRow(r) : ''}</div>
        <div class="card ${h ? '' : 'warn'}"><b>Heir:</b> ${h ? `${esc(h.name)} (${h.sex === 'm' ? 'son' : 'daughter'}${h.parent !== r.id ? ', sibling' : ''}, ${SIM.age(h)})` : 'none. If the ruler dies now, the line is extinct.'}<br>
        <b>If the line ends:</b> ${claim ? `the House of ${esc(s.states[claim].house)} (${esc(s.states[claim].name)}, ${s.states[claim].offmap && !SIM.provsOf(claim).length ? "a crown outside the Empire" : SIM.provsOf(claim).length + " prov."}) would claim your lands.` : 'a distant cousin would succeed.'}<br>
        <b>Big enough to elect a new house:</b> ${big ? 'yes' : `no (needs ${tune.electMinProvinces} provinces or ${tune.electMinPrestige} prestige)`}</div>
        <h3>Family</h3>
        ${fam.length ? fam.map(p => `<div class="card small"><b>${esc(p.name)}</b>, ${relOf(p)}, ${SIM.age(p)}${p.spouse ? ` · ${wedOf(p)}` : ''}${!p.spouse && SIM.age(p) >= 14 && SIM.age(p) <= 40 ? marryRow(p) : ''}</div>`).join('') : '<div class="sub">No living children or kin.</div>'}
        <h3>Marriage ties</h3>
        <div class="sub">A tie lets you inherit their lands if their line dies out, and lets them claim yours if your line dies first.</div>
        ${me.ties.filter(id => s.states[id] && s.states[id].alive).map(id => `<div class="row">${arms(s.states[id].arms)} ${esc(s.states[id].full)} (House of ${esc(s.states[id].house)}, ${SIM.provsOf(id).length} prov.)</div>`).join('') || '<div class="sub">None.</div>'}`;
    },
    ministries(s) {
      const me = s.me, tasks = SIM.activeTasks(), e = eraOf(s.year);
      const uncovered = tasks.filter(t => !SIM.covers(t.id));
      const taskRows = tasks.map(t => { const m = SIM.ministryOf(t.id); return `<div class="task ${m ? '' : 'lack'}"><b>${esc(SIM.taskName(t.id))}</b> ${m ? `covered by the ${esc(SIM.ministryName(m))} (${pct(SIM.eff(t.id))})` : `<span class="red">uncovered: ${esc(t.lack)}</span>`}${t.fitText ? `<div class="fit">Fitting force: ${esc(t.fitText)}</div>` : ''}</div>`; }).join('');
      const cands = SIM.candidates(99);
      const found = uncovered.length ? `<div class="card"><b>Found a ministry</b> (${money(20 * SIM.cs())})<div class="row"><select id="foundTask">${uncovered.map(t => `<option value="${t.id}">${esc(SIM.taskName(t.id))}: ${esc(t.min[e])}</option>`).join('')}</select></div>
        <div class="row"><select id="foundCand">${cands.map((c, k) => `<option value="${k}">${esc(c.name)}: skill ${c.skill}, loyalty ${c.loyalty}, ambition ${c.ambition}</option>`).join('')}</select><button data-act="found">Found</button></div></div>` : '<div class="sub">Every task is covered.</div>';
      const cards = me.ministries.map(m => {
        const forces = me.forces.filter(f => f.min === m.id);
        const free = uncovered.filter(t => !m.tasks.includes(t.id));
        const mc = SIM.candidates(m.id);
        return `<div class="card"><div class="cardhead"><div><b>${esc(SIM.ministryName(m))}</b><br><span class="sub">${esc(SIM.ministerTitle(m))}: ${m.minister ? `${esc(m.minister.name)} (skill ${m.minister.skill}, loyalty ${Math.round(m.minister.loyalty)}, ambition ${m.minister.ambition})` : '<span class="red">vacant</span>'}</span></div></div>
          <div class="chips">${m.tasks.map(t => `<span class="chip">${esc(SIM.taskName(t))}${m.tasks.length > 1 ? ` <a data-act="rmTask" data-arg="${m.id}" data-arg2="${t}">remove</a>` : ''}</span>`).join('')}</div>
          ${free.length ? `<div class="row"><select data-act="addTask" data-arg="${m.id}"><option value="">Add a task...</option>${free.map(t => `<option value="${t.id}">${esc(SIM.taskName(t.id))}</option>`).join('')}</select></div>` : ''}
          <div class="sub">Efficiency ${pct(SIM.eff(m.tasks[0]))} (each extra task costs ${pct(tune.multiTaskPenalty)}) · ${forces.length ? `${forces.length} force${forces.length > 1 ? 's' : ''} under it: ${forces.map(f => esc(f.name)).join(', ')}` : 'no armed forces'}${SIM.isNavalMin(m) ? ' · <b>its forces are the navy</b>' : ''}</div>
          <div class="row">${m.minister ? 'Replace with:' : 'Appoint:'} ${mc.map((c, k) => `<button class="small" data-act="appoint" data-arg="${m.id}" data-arg2="${k}" title="skill ${c.skill}, loyalty ${c.loyalty}, ambition ${c.ambition}">${esc(c.name.split(' ').slice(-1)[0])} ${c.skill}/${c.loyalty}/${c.ambition}</button>`).join('')}</div>
          <div class="row"><button class="small danger" data-act="dissolve" data-arg="${m.id}">Dissolve</button></div></div>`;
      }).join('');
      return `<h2>Ministries</h2><div class="sub">Each task of the age needs a ministry. One ministry may cover several tasks, less well. Any armed force can serve under any ministry; a fitting pair earns a bonus.</div>
        <h3>Tasks of the ${esc(ERAS[e].name)}</h3>${taskRows}<h3>Your ministries</h3>${cards || '<div class="sub">None yet.</div>'}${found}`;
    },
    forces(s) {
      const me = s.me, naval = SIM.navalMinistry();
      const types = m => SIM.available(m && SIM.isNavalMin(m));
      const raise = me.ministries.length ? `<div class="card"><b>Raise a new formation</b><div class="row"><select id="newMin">${me.ministries.map(m => `<option value="${m.id}">${esc(SIM.ministryName(m))}</option>`).join('')}</select>
        <select id="newType">${SIM.available(true).map(u => `<option value="${u.id}">${esc(u.name)} (${CAT_NAME[u.cat]}, ${money(SIM.raiseCost(u.id))})</option>`).join('')}</select><button data-act="raiseNew">Raise</button></div><div class="sub">Ships only under a ministry with Naval Affairs.</div></div>` : '<div class="card warn">Found a ministry first: every armed force answers to a ministry.</div>';
      const cards = me.forces.map(f => {
        const m = me.ministries.find(x => x.id === f.min); const men = f.bns.reduce((a, b) => a + b.men, 0); const cr = SIM.coupRisk(f);
        const fit = SIM.fits(f);
        return `<div class="card force"><div class="cardhead"><input class="fname" value="${esc(f.name)}" data-act="rename" data-arg="${f.id}"> <span class="ech">${SIM.echelon(f)}</span></div>
          <div class="row">Under <select data-act="transfer" data-arg="${f.id}">${me.ministries.map(x => `<option value="${x.id}" ${x.id === f.min ? 'selected' : ''}>${esc(SIM.ministryName(x))}</option>`).join('')}${m ? '' : '<option selected>(no ministry)</option>'}</select>
            <span class="${fit ? 'good' : 'sub'}">${fit ? 'fitting pair: bonus' : 'unusual chain of command'}</span></div>
          <div class="sub">${men.toLocaleString('en')} men · power ${Math.round(SIM.forcePower(f)).toLocaleString('en')} · cohesion ${SIM.cohesion(f).toFixed(2)} · loyalty ${Math.round(f.loyalty)} ${bar(f.loyalty, 100, f.loyalty < tune.mutinyLoyalty ? '#b0242c' : '#6f8f3a')} · share ${pct(SIM.share(f))}${cr ? ` · <span class="red">coup risk ${pct(cr)} a year</span>` : ''}</div>
          <div class="bns">${f.bns.map((b, k) => { const u = UNIT[b.t]; const newer = SIM.available(true).some(x => x.cat === u.cat && x.era > u.era); return `<div class="bn"><img src="${ART.unitURL(b.t)}" alt=""><div><b>${esc(u.name)}</b><br>${Math.round(b.men)} men${b.exp > 0.5 ? `, veteran ${b.exp.toFixed(1)}` : ''}<br>
            <select data-act="retype" data-arg="${f.id}" data-arg2="${k}"><option value="">Retype...</option>${types(m).filter(x => x.id !== b.t).map(x => `<option value="${x.id}">${esc(x.name)}</option>`).join('')}</select>
            ${newer ? `<a data-act="modern" data-arg="${f.id}" data-arg2="${k}">modernize</a> ` : ''}<a data-act="rmBn" data-arg="${f.id}" data-arg2="${k}">remove</a></div></div>`; }).join('')}</div>
          <div class="row"><select id="add${f.id}">${types(m).map(u => `<option value="${u.id}">${esc(u.name)} (${money(SIM.raiseCost(u.id))})</option>`).join('')}</select><button class="small" data-act="addBn" data-arg="${f.id}">Add battalion</button></div>
          <div class="row"><button class="small" data-act="split" data-arg="${f.id}" ${f.bns.length < 2 ? 'disabled' : ''}>Split in two</button>
            <select data-act="merge" data-arg="${f.id}"><option value="">Merge into...</option>${me.forces.filter(x => x !== f).map(x => `<option value="${x.id}">${esc(x.name)}</option>`).join('')}</select>
            <button class="small" data-act="refill" data-arg="${f.id}">Refill</button><button class="small danger" data-act="disband" data-arg="${f.id}">Disband</button></div></div>`;
      }).join('');
      return `<h2>Armed Forces</h2>
        <div class="card">${SIM.totalMen().toLocaleString('en')} of ${Math.round(SIM.manpower()).toLocaleString('en')} men (manpower) · land power ${Math.round(SIM.landPower()).toLocaleString('en')} · naval power ${Math.round(SIM.navalPower()).toLocaleString('en')}<br>
        Discipline ${SIM.discipline().toFixed(2)} · technology x${SIM.techMul(me.tech).toFixed(2)} · upkeep ${money(me.ledger.forces)} a year${naval ? ` · navy: the ${esc(SIM.ministryName(naval))}` : ''}</div>
        <div class="sub">One battalion stays a battalion; more become a regiment, brigade, division, corps, army. Big formations fight with more cohesion, but if one holds a large share of your men and turns disloyal, it can seize the state. Splitting lowers both.</div>
        ${cards || '<div class="sub">No formations.</div>'}${raise}`;
    },
    treasury(s) {
      const me = s.me, L = me.ledger, ind = s.year >= tune.industryStartYear;
      const slider = (k, label, max, val, dis) => `<div class="slider"><label>${label}: <b>${Math.round(val * 100)}%</b> <span class="sub">${k === 'tax' ? '' : money(L.gross * val)}</span></label><input type="range" min="0" max="${max}" step="1" value="${Math.round(val * 100)}" ${dis ? 'disabled' : ''} data-act="${k === 'tax' ? 'tax' : 'inv'}" data-arg="${k}"></div>`;
      const line = (n, v, neg) => `<div class="ledger"><span>${n}</span><span class="${neg ? 'red' : ''}">${neg ? '-' : ''}${money(v)}</span></div>`;
      return `<h2>Treasury</h2>
        <div class="card">${line('Taxes', L.tax)}${line('Trade & resources', L.trade)}${line('Colonies', L.colonies)}<hr>${line('Ministries', L.ministries, 1)}${line('Armed forces', L.forces, 1)}${L.tribute ? line('Tribute to overlord', L.tribute, 1) : ''}${L.interest ? line('Interest', L.interest, 1) : ''}${L.colUp ? line('Colonial upkeep', L.colUp, 1) : ''}
        ${line('Economy investment', L.inv.econ, 1)}${line('Research', L.inv.research, 1)}${ind ? line('Industry', L.inv.industry, 1) : ''}${line('Court', L.inv.court, 1)}<hr>${line('Net', Math.abs(L.net), L.net < 0)}
        <div class="sub">Treasury ${money(me.treasury)} · debt ${money(me.debt)} (bankruptcy above ${money(tune.debtLimit * Math.max(30, L.gross))})</div></div>
        ${slider('tax', 'Tax rate', 50, me.tax)}
        <div class="sub">Above 15%, taxes raise unrest.</div>
        ${slider('econ', 'Invest in the economy', 60, me.inv.econ)}${slider('research', 'Invest in research', 60, me.inv.research)}${slider('industry', ind ? 'Invest in industry' : `Industry (from ${tune.industryStartYear})`, 60, me.inv.industry, !ind)}${slider('court', 'Court and ceremony (prestige)', 40, me.inv.court)}
        ${(() => { const r = SIM.econReturns(), c = SIM.devCeil(); return `<div class="sub ${r < 0.35 ? "red" : ""}">Economy returns <b>${Math.round(r * 100)}%</b>: development ceiling of this age is <b>${c % 1 ? c.toFixed(1) : c}</b>. ${r <= 0 ? "Every province has reached it; economy investment is wasted until a new age or more industry raises it." : r < 0.35 ? "Your provinces are near the ceiling; each coin buys little now." : "Each step costs more as a province nears the ceiling."}</div>`; })()}
        <div class="sub">Industry ${Math.round(me.industry)} (raises all wealth by up to ${Math.round(100 / 60 * 100)}%). Coal and iron in your provinces speed it.</div>
        <h3>Provinces</h3>${SIM.mine().map(p => `<div class="prov"><b>${esc(p.name)}</b>${s.states[s.player].capital === p.id ? ' (capital)' : ''} · ${Math.round(p.pop)}k people · development ${p.dev}${MAP.provinces[p.id].coastal ? ' · coast' : ''}<div class="chips">${p.res.map(r => `<span class="chip res" title="${esc(RESOURCE_INFO[r])}">${r}</span>`).join('')}</div></div>`).join('')}`;
    },
    research(s) {
      const me = s.me, L = me.ledger, e = eraOf(s.year);
      const learn = e >= 2 ? (SIM.covers('learning') ? 1 + 0.5 * SIM.eff('learning') : 0.65) : 1;
      const ch = SIM.inventorChance(L);
      return `<h2>Research</h2>
        <div class="card">Your technology <b>${me.tech.toFixed(2)}</b> against the world's <b>${SIM.baseline().toFixed(2)}</b>: battle multiplier x${SIM.techMul(me.tech).toFixed(2)}<br>
        Research spending ${money(L.inv.research)} a year${e >= 2 ? ` · learning ${SIM.covers('learning') ? 'covered' : '<span class="red">uncovered (-35%)</span>'}` : ''}<br>
        Chance of a new inventor this year: <b>${pct(ch)}</b>. Spend more to find more of them; several can work at once.</div>
        <h3>Inventors at work</h3>${me.inventors.filter(i => i.active).map(i => `<div class="row"><b>${esc(i.name)}</b> · ${FIELDS[i.field].name} · since ${i.since}</div>`).join('') || '<div class="sub">None. Raise the research budget in the Treasury.</div>'}
        <div class="sub">Military inventors add discipline, economists wealth, industrialists industry, navigators naval power and colonies, physicians growth, administrators ministry efficiency.</div>
        <h3>Inventions</h3>${me.inventions.slice(0, 20).map(i => `<div class="hist">${i.year}: ${esc(i.what)} (${esc(i.by)})</div>`).join('') || '<div class="sub">None yet.</div>'}`;
    },
    diplomacy(s) {
      const me = s.me, o = me.overlord;
      const status = o ? `<div class="card warn"><b>${{ protectorate: 'Protectorate', junior: 'Junior partner', autonomous: 'Autonomous monarchy' }[o.type]}</b> of ${esc(s.states[o.id].full)} since ${o.since}. You pay ${{ protectorate: '10', junior: '20', autonomous: '30' }[o.type]}% tribute; they defend you. You may not declare wars.<div class="row"><button data-act="independence">Assert independence</button></div></div>` : '<div class="card">Sovereign. You answer to no one.</div>';
      const mine = s.player, nbs = SIM.neighbours(mine);
      const list = Object.values(s.states).filter(x => x.alive && x.id !== mine && (nbs.includes(x.id) || x.major || me.alliances.includes(x.id) || me.ties.includes(x.id) || U.focus === x.id))
        .sort((a, b) => (U.focus === b.id) - (U.focus === a.id) || nbs.includes(b.id) - nbs.includes(a.id) || SIM.provsOf(b.id).length - SIM.provsOf(a.id).length);
      const ri = SIM.rankInfo(), ladder = RANKS.filter(r => !(r.lvl === 4 && r.t !== (s.year < 1806 ? 'Elector' : 'Grand Duke'))).map(r => (r.lvl === ri.lvl ? `<b style="color:var(--ink)">${r.state}</b>` : `<span>${r.state}</span>`)).join(' › ');
      const rank = `<div class="card"><b>Rank: ${esc(SIM.title())}</b> of ${esc(s.states[mine].full.replace(RANK_STATE_WORD, ''))}<div class="sub">${ladder}</div>
        ${ri.next ? `<div style="margin-top:6px">Next: <b>${ri.next.state}</b> (${ri.next.t}). ${ri.imperial ? 'The Emperor grants it by patent.' : 'Proclaim it yourself.'} Higher rank brings prestige and better marriages.</div>
          ${ri.reqs.map(q => `<div class="${q.ok ? '' : 'red'}">${q.ok ? '✓' : '✗'} ${esc(q.label)}</div>`).join('')}
          <div class="row"><button class="small" data-act="elevate" ${ri.ok ? '' : 'disabled'}>${ri.imperial ? 'Petition the Emperor' : 'Proclaim'}: ${ri.next.state}</button></div>`
        : `<div class="sub" style="margin-top:6px">${esc(ri.why)}</div>`}</div>`;
      const rl = SIM.releaseInfo();
      const release = `<div class="card"><b>Release a territory</b><div class="sub">Grant provinces to a younger son as a ${rl.rank ? esc(rl.rank.state) : 'lesser state'}, one rank below yours. His cadet line is your ally and comes home if either line dies out. You lose the provinces' taxes and men.</div>
        ${rl.why ? `<div class="sub red" style="margin-top:4px">${esc(rl.why)}</div>` : `<div class="row"><select id="relSon">${rl.sons.map(p => `<option value="${p.id}">${esc(p.name)}, ${s.year - p.born}</option>`).join('')}</select></div>
          <div class="chips">${rl.provs.map(p => `<label class="chip"><input type="checkbox" class="relProv" value="${p.id}"> ${esc(p.name)} (dev ${p.dev})</label>`).join('')}</div>
          <div class="row"><button class="small" data-act="release">Install him as ${esc(rl.rank.t)}</button></div>`}</div>`;
      const def = SIM.defence();
      const rows = list.map(x => {
        const pw = SIM.aiPower(x.id), n = SIM.provsOf(x.id).length; const flags = [];
        if (x.cadet && x.vassalOf === mine) flags.push('cadet line'); if (nbs.includes(x.id)) flags.push('neighbour'); if (me.alliances.includes(x.id)) flags.push('ally'); if (me.ties.includes(x.id)) flags.push('marriage tie'); if (o && o.id === x.id) flags.push('overlord'); if (SIM.atWarWith(x.id)) flags.push('<span class="red">at war</span>');
        const threat = pw > def * 1.15 && nbs.includes(x.id) && !me.alliances.includes(x.id);
        return `<div class="card small ${U.focus === x.id ? 'focus' : ''}"><div class="cardhead">${arms(x.arms, 24)}<div><b>${esc(x.full)}</b>${x.house ? ` · House of ${esc(x.house)}` : ''}<br><span class="sub">${n} prov. · army ~${Math.round(SIM.aiMen(x.id)).toLocaleString('en')} · power x${(pw / Math.max(1, def)).toFixed(1)} yours · relations ${Math.round(x.rel)} · ${flags.join(', ')}</span>${threat ? '<br><span class="red">Stronger than your defence</span>' : ''}</div></div>
          <div class="row"><button class="small" data-act="improve" data-arg="${x.id}">Improve relations (${money(8 * SIM.cs())})</button>
          ${me.alliances.includes(x.id) ? `<button class="small" data-act="unally" data-arg="${x.id}">Break alliance</button>` : SIM.canAlly() && !SIM.atWarWith(x.id) ? `<button class="small" data-act="ally" data-arg="${x.id}">Propose alliance</button>` : ''}
          ${!o && n >= SIM.mine().length * 1.5 ? `<button class="small" data-act="protect" data-arg="${x.id}" data-arg2="protectorate">Ask protection</button><button class="small" data-act="protect" data-arg="${x.id}" data-arg2="junior">Junior partner</button>${eraOf(s.year) >= 4 ? `<button class="small" data-act="protect" data-arg="${x.id}" data-arg2="autonomous">Autonomous monarchy</button>` : ''}` : ''}
          ${!o && nbs.includes(x.id) && !SIM.atWarWith(x.id) ? `<button class="small danger" data-act="war" data-arg="${x.id}">Declare war</button>` : ''}</div></div>`;
      }).join('');
      return `<h2>Diplomacy</h2>${rank}${release}${status}<div class="sub">Protectorate, junior partner and autonomous monarchy all keep your state alive with less control. Only conquest or being inherited ends it.</div><h3>Courts that matter to you</h3>${rows}`;
    },
    overseas(s) {
      const me = s.me, why = SIM.canColonise(), e = eraOf(s.year);
      const cols = me.colonies.map((c, k) => { const site = SITE[c.site], inc = SIM.colonyIncome(c); const ready = s.year - c.stageSince >= tune.stageYears;
        return `<div class="card small"><b>${esc(site.name)}</b> · ${KIND_NAME[c.kind]} · <b>${STAGES[c.stage]}</b><br><span class="sub">${esc(site.region)} · founded ${c.founded} · ${c.kind === 's' ? Math.round(c.pop * 1000).toLocaleString('en') + ' settlers · ' : ''}income ${money(inc.inc - inc.up)} · unrest ${Math.round(c.unrest)}</span>
          ${c.stage < 4 ? `<div class="row"><button class="small" data-act="advance" data-arg="${k}" ${ready ? '' : 'disabled'}>Advance to ${STAGES[c.stage + 1]} (${money(30 * SIM.cs() * (c.stage + 1))})</button>${ready ? '' : `<span class="sub">from ${c.stageSince + tune.stageYears}</span>`}</div>` : ''}</div>`; }).join('');
      const regions = [...new Set(SITES.map(x => x.region))];
      const sites = regions.map(rg => `<h3>${esc(rg)}</h3>` + SITES.filter(x => x.region === rg).map(x => {
        const mineC = me.colonies.find(c => c.site === x.id), taken = s.sitesTaken[x.id];
        const state = mineC ? `<span class="good">yours</span>` : taken ? `held by ${esc(taken)}` : e < x.era ? `opens in the ${esc(ERAS[x.era].name)}` : 'open';
        const btns = !mineC && !taken && e >= x.era ? x.kinds.split('').map(k => `<button class="small" data-act="colony" data-arg="${x.id}" data-arg2="${k}" ${why ? 'disabled' : ''}>${KIND_NAME[k]} (${money(SIM.colonyCost(k))})</button>`).join('') : '';
        return `<div class="site ${U.siteSel === x.id ? 'focus' : ''}"><a data-act="site" data-arg="${x.id}">${esc(x.name)}</a> · ${state}${btns ? `<div class="row">${btns}</div>` : ''}</div>`;
      }).join('')).join('');
      return `<h2>Overseas</h2>${why ? `<div class="card warn">${esc(why)}</div>` : `<div class="card">Expeditions succeed ${pct(SIM.colonyChance())} of the time.</div>`}
        <div class="sub">Trade posts are cheap and earn from trade. Port cities (like Goa or Macau) cost more and earn more. Settler colonies start poor and grow. Each colony can rise from Colony to Vassal State; more self-rule means less income but less unrest. You may hold as many as you can pay for.</div>
        <h3>Your colonies</h3>${cols || '<div class="sub">None yet.</div>'}${sites}`;
    },
    wars(s) {
      const me = s.me;
      const rows = me.wars.map(w => { const x = s.states[w.enemy], fc = SIM.forecast(w.enemy, w.stance);
        return `<div class="card"><div class="cardhead">${arms(x.arms, 28)}<div><b>War with ${esc(x.full)}</b><br><span class="sub">${w.attacker === 'me' ? 'You attacked' : 'They attacked'} in ${w.start} · ${w.years} year${w.years === 1 ? '' : 's'}${w.allies.length ? ' · allies: ' + w.allies.map(a => esc(s.states[a].name)).join(', ') : ''}</span></div></div>
          <div class="score"><span>Them</span><span class="track"><i style="left:${50 + w.score / 2}%"></i></span><span>You</span></div><div class="sub">War score ${Math.round(w.score)}: at +100 you take a province, at -100 you lose one.</div>
          <div class="row"><button class="small ${w.stance === 'battle' ? 'on' : ''}" data-act="stance" data-arg="${w.id}" data-arg2="battle">Seek battle</button><button class="small ${w.stance === 'defend' ? 'on' : ''}" data-act="stance" data-arg="${w.id}" data-arg2="defend">Defend fortresses</button></div>
          <div class="forecast"><b>Forecast</b> (${w.stance === 'battle' ? 'next battle' : 'holding the forts'}): your power ${Math.round(fc.ours).toLocaleString('en')} against ${Math.round(fc.theirs).toLocaleString('en')}. ${w.stance === 'battle' ? `Win chance <b>${pct(fc.P)}</b>. If you win you lose about ${pct(fc.winLoss)} of your men; if you lose, ${pct(fc.loseLoss)}.` : (fc.theirs > fc.ours * 1.2 ? 'They will grind your forts down (score -14 a year).' : 'Your forts hold.')}
          <br><span class="sub">Power = men x unit strength x technology x discipline x cohesion.</span></div>
          ${(() => { const c = SIM.callable(w); return c.length ? `<div class="row"><span class="sub">Call to arms (${w.attacker === "me" ? "your war: allies are reluctant" : "defence"}):</span> ${c.map(a => `<button class="small" data-act="callAlly" data-arg="${w.id}" data-arg2="${a}" title="Chance they answer">${esc(s.states[a].name)} · ${pct(SIM.callChance(w, a))}</button>`).join("")}</div>` : (me.alliances.length ? "" : `<div class="sub">No allies to call. Seek alliances in the Diplomacy tab.</div>`); })()}
          <div class="row"><button class="small" data-act="peace" data-arg="${w.id}" data-arg2="white">Offer white peace</button><button class="small" data-act="peace" data-arg="${w.id}" data-arg2="pay">Pay for peace</button>${w.score < 0 ? `<button class="small danger" data-act="peace" data-arg="${w.id}" data-arg2="cede">Cede a province</button>` : ''}${w.score >= 20 ? `<button class="small" data-act="peace" data-arg="${w.id}" data-arg2="demand">Demand a province</button>` : ''}</div></div>`; }).join('');
      const def = SIM.defence();
      const threats = SIM.neighbours(s.player).filter(id => SIM.aiPower(id) > def * 1.15 && !SIM.atWarWith(id) && !me.alliances.includes(id) && !(me.overlord && me.overlord.id === id) && s.states[id].kind !== 'church');
      return `<h2>Wars</h2>${rows || '<div class="card">At peace.</div>'}<h3>Neighbours stronger than your defence</h3>${threats.map(id => `<div class="row">${arms(s.states[id].arms)} ${esc(s.states[id].full)}: x${(SIM.aiPower(id) / Math.max(1, def)).toFixed(1)} your defence, relations ${Math.round(s.states[id].rel)} <a data-act="focusState" data-arg="${id}">diplomacy</a></div>`).join('') || '<div class="sub">None. Your defence (army, allies, overlord) holds them off.</div>'}`;
    },
  };

  // ---------------------------------------------------------------- event window
  U.renderModal = function () {
    const s = st(), m = $('modal');
    if (!s || !s.me || !s.pending.length || s.over) { m.style.display = 'none'; return; }
    const v = SIM.eventView(s.pending[0]);
    m.style.display = 'block';
    m.innerHTML = `<div class="ev${v.kind === "war" ? " war" : ""}">${v.kind === "war" ? `<div class="warbanner">⚔ War is declared</div>` : ""}<div class="evhead">${arms(myArms(), 30)}<div><div class="evyear">${s.year}${s.pending.length > 1 ? ` · ${s.pending.length - 1} more waiting` : ''}</div><h2>${esc(v.title)}</h2></div></div><p>${esc(v.text)}</p>
      ${v.choices.map((c, k) => `<button class="choice" data-act="choose" data-arg="${k}" ${c.ok === false ? 'disabled' : ''}><b>${k + 1}. ${esc(c.label)}</b>${c.hint ? `<br><span>${esc(c.hint)}</span>` : ''}</button>`).join('')}</div>`;
  };

  // ---------------------------------------------------------------- province inspector
  U.renderInspector = function () {
    const s = st(), el = $('inspector');
    if (!s || !s.me || U.sel === null || U.chart) { el.style.display = 'none'; return; }
    const p = s.provinces[U.sel]; if (!p) { el.style.display = 'none'; return; }
    const o = s.states[p.owner], mine = p.owner === s.player, nb = SIM.neighbours(s.player).includes(p.owner);
    el.style.display = 'block';
    el.innerHTML = `<div class="cardhead">${arms(mine ? myArms() : o.arms, 26)}<div><b>${esc(p.name)}</b><br><span class="sub">${esc(o.full)}</span></div></div>
      <div class="sub">${Math.round(p.pop)}k people · development ${p.dev}${MAP.provinces[p.id].coastal ? ' · coast' : ''}<br>${p.res.map(r => esc(RESOURCE_INFO[r])).join('<br>')}</div>
      ${mine ? '' : `<div class="sub">Army ~${Math.round(SIM.aiMen(p.owner)).toLocaleString('en')} · relations ${Math.round(o.rel)}</div><div class="row"><button class="small" data-act="focusState" data-arg="${o.id}">Diplomacy</button>${nb && !s.me.overlord && !SIM.atWarWith(o.id) ? `<button class="small danger" data-act="war" data-arg="${o.id}">Declare war</button>` : ''}</div>`}
      <a class="close" data-act="closeInspect">close</a>`;
  };
  U.renderMapBtns = function () {
    const s = st(); if (!s || !s.me) return;
    $('mapbtns').innerHTML = `<button class="${U.chart ? '' : 'on'}" data-act="chart" data-arg="0">Empire map</button><button class="${U.chart ? 'on' : ''}" data-act="chart" data-arg="1" title="O">Overseas chart</button><button data-act="zoom" data-arg="1.25">Zoom in</button><button data-act="zoom" data-arg="0.8">Zoom out</button><button data-act="credits" title="K">Credits</button>`;
  };

  // ---------------------------------------------------------------- choose a ruler
  U.renderChoose = function (provCount) {
    const ids = Object.keys(RULERS);
    $('choose').innerHTML = `<h1>Choose your ruler, 1356</h1><div class="sub center">The year of the Golden Bull. Arrow keys and Enter, or click a card.</div><div class="grid">${ids.map((id, k) => { const r = RULERS[id], d = STATES.find(x => x.id === id);
      return `<div class="rcard ${U.chooseIdx === k ? 'on' : ''}" data-act="pickRuler" data-arg="${k}">${arms(d.arms, 40)}<div><b>${esc(r.person)} ${r.reg}, ${r.title}</b><div class="sname">${esc(r.state)}</div><div class="sub">Aged ${r.age} · ${provCount(id)} provinces · ${r.diff}</div><div class="sub">${MAP.built && MAP.forced[id] !== undefined ? (MAP.provinces[MAP.forced[id]].coastal ? 'Coast · ' : 'Inland · ') + MAP.provinces[MAP.forced[id]].res.join(', ') : ''}</div><div class="blurb">${esc(r.blurb)}</div></div></div>`; }).join('')}</div>`;
  };
  U.renderEnd = function () {
    const s = st(), el = $('end');
    if (!s || !s.over) { el.style.display = 'none'; return; }
    const won = s.won;
    const lines = [`Rulers: ${s.me.rulers}`, `Provinces: ${SIM.mine().length}`, `Colonies: ${s.me.colonies.length}`, `Inventions: ${s.me.inventions.length}`, `Battles: ${s.me.won} won of ${s.me.battles}`, s.me.overlord ? `Status: ${s.me.overlord.type} of ${s.states[s.me.overlord.id].full}` : 'Status: sovereign'];
    el.style.display = 'block';
    el.innerHTML = `<div class="ev">${arms(myArms(), 60)}<h1>${won ? 'You survived' : { conquered: 'Conquered', inherited: 'Inherited', mediatised: 'Mediatised', annexed: 'Annexed' }[s.over.reason] || 'The end'}</h1><p>${esc(s.over.text)}</p>
      <p>${s.year - s.startYear} years from ${s.startYear}. Score <b>${SIM.score()}</b>.</p><div class="sub">${lines.map(esc).join(' · ')}</div>
      <h3>Chronicle</h3><div class="chron">${s.history.slice(0, 12).map(h => `<div class="hist">${esc(h)}</div>`).join('')}</div>
      <button class="endyear" data-act="restart">Play again (Enter)</button></div>`;
  };
  return U;
})();

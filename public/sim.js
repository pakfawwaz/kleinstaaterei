// PROTOTYPE - NOT FOR PRODUCTION
// Question: Is surviving as a small state, through marriage, patrons and armies that can turn on you, tense and readable over centuries of one-year turns?
// Date: 2026-12-10
// The simulation: one call to SIM.endYear() is one year. State is plain data (saved as JSON).
'use strict';

const SIM = (() => {
  const S = {};
  let st; // the game state (also window.game.state)
  const R = () => rng();
  const pick = a => a[Math.floor(R() * a.length)];
  const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
  const era = () => eraOf(st.year);
  const econ = () => ERA_ECON[era()];
  // what things cost: the era's money, or your own income if that has outgrown it, so a choice keeps its weight
  const cs = () => Math.max(econ(), (st.me.lastIncome || 0) / tune.costIncomeDiv);
  S.cs = cs;
  const TASK = Object.fromEntries(TASKS.map(t => [t.id, t]));
  S.TASK = TASK;
  const PALETTE = ['#4a6fa5', '#5e8c61', '#8a6aa8', '#c89b3c', '#7d7d74', '#b5715a', '#5c9a9a', '#a88b5a', '#6f8f3a', '#9a5a7a', '#3f7f9f', '#b08a2e'];

  // ---------------------------------------------------------------- setup
  S.newGame = function (pid) {
    const r0 = MAP.mkrng(CONFIG.seed * 31 + 7);
    st = {
      v: 1, year: 1356, startYear: 1356, player: pid, nextId: 1, log: [], pending: [], flags: {}, history: [],
      provinces: [], states: {}, sitesTaken: {}, over: null, won: false,
      alerts: { war: true, death: true, birth: false, inventor: false, colony: true, forces: true, money: true, task: true, diplo: true, era: true },
    };
    // states
    for (const d of STATES) st.states[d.id] = mkState(d, d.full || (RULERS[d.id] ? RULERS[d.id].state : d.name));
    // assign provinces: named states grow from their capitals, round robin
    const P = MAP.provinces;
    const owner = new Array(P.length).fill(null);
    const frontier = {};
    for (const d of STATES) { const c = MAP.forced[d.id]; if (c !== undefined && owner[c] === null) { owner[c] = d.id; frontier[d.id] = [c]; st.states[d.id].capital = c; } }
    for (let round = 1; round < 9; round++) for (const d of STATES) {
      const have = owner.filter(o => o === d.id).length; if (have >= d.size || !frontier[d.id]) continue;
      const cands = new Set(); owner.forEach((o, i) => { if (o === d.id) P[i].nb.forEach(n => { if (owner[n] === null) cands.add(n); }); });
      if (!cands.size) continue;
      const cap = P[st.states[d.id].capital]; let best = null, bd = 1e9;
      cands.forEach(n => { const dd = Math.hypot(P[n].cx - cap.cx, P[n].cy - cap.cy); if (dd < bd) { bd = dd; best = n; } });
      owner[best] = d.id;
    }
    // provinces data + minors
    P.forEach((p, i) => {
      let o = owner[i];
      const lang = o ? st.states[o].lang : nearestLang(p);
      const name = o && st.states[o].capital === i ? CAPITAL_NAMES[o] : provName(lang, r0);
      if (!o) { o = 'm' + i; st.states[o] = mkMinor(o, name, lang, r0); st.states[o].capital = i; }
      const big = st.states[o].foreign ? 1.2 : 1;
      st.provinces.push({ id: i, owner: o, name, pop: Math.round((32 + r0() * 50) * big), dev: 2 + Math.floor(r0() * 2) + (st.states[o].capital === i ? 1 : 0), res: p.res, prog: 0, orig: o });
    });
    colourStates();
    // the player
    const me = st.states[pid], rd = RULERS[pid];
    st.me = {
      house: rd.house, legit: 70, stability: 55, prestige: 20, unrest: 10, treasury: 160, debt: 0, tax: tune.taxStart,
      inv: { econ: 0.1, research: 0.15, industry: 0, court: 0.05 }, tech: 0, industry: 0, ministries: [], forces: [], colonies: [], inventors: [], inventions: [],
      overlord: null, alliances: [], ties: [], wars: [], republic: false, family: [], ruler: null, regnal: {}, rulers: 0, faith: 'catholic',
      quarters: [], titleRank: rd.title, devProgress: 0, indProgress: 0, lastIncome: 0, ledger: null, battles: 0, won: 0, occupied: 0, suspended: 0, ec: false,
      claimYear: 1356 + tune.firstClaimMin + Math.floor(R() * (tune.firstClaimMax - tune.firstClaimMin + 1)),
    };
    me.color = '#a3202b';
    const ruler = person(rd.person, 'm', 1356 - rd.age); ruler.regnal = rd.reg; st.me.regnal[rd.person] = romanToInt(rd.reg);
    st.me.ruler = ruler.id; st.me.rulers = 1;
    if (rd.spouse) { ruler.spouse = rd.spouse === 'minor' ? 'a minor house' : rd.spouse; if (rd.spouse !== 'minor') addTie(rd.spouse); }
    if (rd.spouse && rd.age >= 24) { const n = Math.min(3, Math.floor((rd.age - 20) / 9)); for (let k = 0; k < n; k++) { const c = person(null, R() < 0.5 ? 'm' : 'f', 1356 - Math.floor(2 + R() * (rd.age - 22))); c.parent = ruler.id; } }
    for (const s of Object.values(st.states)) if (s.id !== pid) s.rel = Math.round((R() - 0.5) * 30);
    st.me.ledger = ledger();
    log('era', `${ERAS[0].name}. ${rulerName()} rules ${me.full}. The court waits for your first orders.`, 'year');
    log('task', 'No ministries yet: Justice, Revenue and Defence are uncovered. Found ministries in the Ministries tab.', 'ministries', true);
    S.st = st; return st;
  };
  function mkState(d, full) {
    return { id: d.id, name: d.name, full, kind: d.kind, lean: d.lean, major: !!d.major, foreign: !!d.foreign, offmap: !!d.offmap, outside: !!d.outside, men: d.men || 0, house: d.house || (RULERS[d.id] && RULERS[d.id].house) || null,
      arms: d.arms, lang: d.lang, alive: true, rel: 0, tech: (R() - 0.5) * 0.3, exhaust: 0, color: '#777', vassalOf: null };
  }
  function mkMinor(id, name, lang, r0) {
    let tot = MINOR_KINDS.reduce((a, b) => a + b.w, 0), x = r0() * tot, k = MINOR_KINDS[0];
    for (const m of MINOR_KINDS) { x -= m.w; if (x <= 0) { k = m; break; } }
    const foreignLang = !['de', 'nl'].includes(lang);
    return { id, name, full: k.fmt.replace('{}', name), kind: k.kind, lean: pick(['builder', 'warlike', 'diplomat']), major: false, foreign: foreignLang,
      house: k.kind === 'lay' ? 'von ' + name : null, arms: ART.randomArms(r0), lang, alive: true, rel: 0, tech: (r0() - 0.5) * 0.3, exhaust: 0, color: '#777', minor: true, vassalOf: null };
  }
  function nearestLang(p) { let best = 'de', bd = 1e9; for (const d of STATES) { if (d.offmap) continue; const dd = Math.hypot((p.lon - d.lon) * 0.63, p.lat - d.lat); if (dd < bd) { bd = dd; best = d.lang; } } return bd > 2.2 ? 'de' : best; }
  const usedNames = new Set();
  function provName(lang, r0) {
    const n = NAMES[lang] || NAMES.de;
    for (let k = 0; k < 40; k++) { const s = n.a[Math.floor(r0() * n.a.length)] + n.b[Math.floor(r0() * n.b.length)]; const nm = s.charAt(0).toUpperCase() + s.slice(1); if (!usedNames.has(nm)) { usedNames.add(nm); return nm; } }
    return 'Neuland';
  }
  function colourStates() {
    const ids = Object.keys(st.states); const adj = {};
    for (const p of st.provinces) for (const n of MAP.provinces[p.id].nb) { const a = p.owner, b = st.provinces[n].owner; if (a !== b) { (adj[a] = adj[a] || new Set()).add(b); } }
    ids.forEach((id, k) => {
      const used = new Set([...(adj[id] || [])].map(o => st.states[o].color));
      const s = st.states[id]; s.color = PALETTE.find((c, i) => !used.has(PALETTE[(i + k) % PALETTE.length]) && (c = PALETTE[(i + k) % PALETTE.length])) || PALETTE[k % PALETTE.length];
      s.color = PALETTE.map((c, i) => PALETTE[(i + k) % PALETTE.length]).find(c => !used.has(c)) || PALETTE[k % PALETTE.length];
    });
  }
  function romanToInt(r) { const m = { I: 1, V: 5, X: 10 }; let n = 0; for (let i = 0; i < r.length; i++) { const a = m[r[i]], b = m[r[i + 1]] || 0; n += a < b ? -a : a; } return n; }
  function roman(n) { const t = [[10, 'X'], [9, 'IX'], [5, 'V'], [4, 'IV'], [1, 'I']]; let s = ''; for (const [v, l] of t) while (n >= v) { s += l; n -= v; } return s; }
  function person(name, sex, born) {
    const p = { id: st.nextId++, name: name || pick(sex === 'm' ? NAMES_M : NAMES_F), sex, born, alive: true, spouse: null, parent: null };
    st.me.family.push(p); return p;
  }
  const byId = id => st.me.family.find(p => p.id === id);
  S.ruler = () => byId(st.me.ruler);
  const age = p => st.year - p.born;
  S.age = age;
  function rulerName() { const r = S.ruler(); if (!r) return 'the Regency'; if (st.me.republic) return `President ${r.name} ${st.me.presName || ''}`.trim(); return `${S.title()} ${r.name}${r.regnal ? ' ' + r.regnal : ''}`; }
  S.rulerName = rulerName;
  S.title = function () {
    const r = S.ruler(); const f = r && r.sex === 'f';
    const t = st.me.titleRank;
    const fem = { Lord: 'Lady', Marquis: 'Marchioness', Archduke: 'Archduchess', Duke: 'Duchess', Count: 'Countess', Landgrave: 'Landgravine', Margrave: 'Margravine', 'Grand Duke': 'Grand Duchess', King: 'Queen', Prince: 'Princess', Elector: 'Electress' };
    return f ? (fem[t] || t) : t;
  };
  // ---- Rank: climbing the ladder of titles ----
  function inEmpire(lon, lat) { let c = false; const P = HRE_BORDER; for (let i = 0, j = P.length - 1; i < P.length; j = i++) { const [xi, yi] = P[i], [xj, yj] = P[j]; if ((yi > lat) !== (yj > lat) && lon < (xj - xi) * (lat - yi) / (yj - yi) + xi) c = !c; } return c; }
  S.rankLevel = () => { const l = RANK_LEVEL[st.me.titleRank]; return l === undefined ? 1 : l; };
  S.rankInfo = function () {
    const lvl = S.rankLevel(), y = st.year, imperial = y < 1806;
    const next = RANKS.find(r => r.lvl === lvl + 1 && (!r.from || y >= r.from) && (!r.before || y < r.before));
    const later = RANKS.find(r => r.lvl === lvl + 1);
    if (st.me.republic) return { lvl, why: 'A republic has no titles to climb.' };
    if (!next) return { lvl, why: lvl >= 5 ? 'You wear a crown: there is no higher title.' : later ? `The next title, ${later.t}, can be taken from ${later.from}.` : 'No higher title is open in this age.' };
    const o = st.me.overlord, emp = st.states.aut, n = S.mine().length;
    const needN = 1 + tune.rankProvinces * (next.lvl - 1), needP = tune.rankPrestige * Math.max(0, next.lvl - 1), cost = Math.round(tune.rankCost * next.lvl * next.lvl * cs());
    const reqs = [
      { label: `${needN} provinces (you hold ${n})`, ok: n >= needN },
      { label: `${needP} prestige (you have ${Math.round(st.me.prestige)})`, ok: st.me.prestige >= needP },
      { label: `${cost.toLocaleString('en')} fl. for ${imperial ? 'the patent and the Emperor\'s chancery' : 'the proclamation and coronation'}`, ok: st.me.treasury >= cost },
    ];
    if (imperial && emp && emp.alive && st.player !== 'aut') reqs.push({ label: `The Emperor's goodwill (relations ${Math.round(emp.rel)}, need 0; not at war)`, ok: emp.rel >= 0 && !S.atWarWith('aut') });
    if (o && o.type !== 'autonomous') reqs.push({ label: `Your overlord's consent (a ${o.type === 'junior' ? 'junior partner' : 'protectorate'} may not raise itself)`, ok: false });
    if (next.t === 'King' && imperial) reqs.push({ label: 'Land outside the Empire to be crowned in, as Prussia was', ok: S.mine().some(p => { const m = MAP.provinces[p.id]; return !inEmpire(m.lon, m.lat); }) });
    return { lvl, next, reqs, cost, imperial, ok: reqs.every(r => r.ok) };
  };
  S.elevate = function () {
    const r = S.rankInfo(); if (!r.next) return r.why; if (!r.ok) return 'Not all the conditions are met.';
    const me = st.states[st.player], old = st.me.titleRank, base = me.full.replace(RANK_STATE_WORD, '');
    st.me.treasury -= r.cost; st.me.titleRank = r.next.t; me.full = `${r.next.state} of ${base}`;
    st.me.prestige += 10 * r.next.lvl; st.me.legit = clamp(st.me.legit + 5, 0, 100);
    if (r.imperial && st.states.aut && st.states.aut.alive) st.states.aut.rel -= 5;
    if (r.next.lvl >= 4) for (const id of S.neighbours(st.player)) st.states[id].rel -= 8;
    hist(`raised from ${old} to ${r.next.t}: ${me.full}`);
    log('court', `${r.imperial ? 'By imperial patent' : 'By proclamation'}, ${me.full} is raised: your ruler is now ${S.title()}.${r.next.lvl >= 4 ? ' The neighbours resent it.' : ''}`, 'diplomacy');
    S.dirty = true; return null;
  };
  // ---- Appanage: release a territory as a lower-ranked state under a son ----
  /** The title a released territory takes: one step below yours, in a form that exists this year. */
  function rankBelow() {
    const lvl = S.rankLevel() - 1, y = st.year;
    return RANKS.find(r => r.lvl === lvl && (!r.from || y >= r.from) && (!r.before || y < r.before)) || RANKS.filter(r => r.lvl < lvl + 1 && !r.from).pop();
  }
  /** What releasing needs: a son of age who is not the heir, and a province besides the capital. */
  S.releaseInfo = function () {
    if (st.me.republic) return { why: 'A republic has no princes to endow.' };
    if (S.rankLevel() < 1) return { why: 'A lordship is the lowest rank: there is nothing lower to release.' };
    const r = S.ruler(), heir = heirOf(), cap = st.states[st.player].capital;
    // sons first, then brothers, nephews, uncles and cousins: any grown man of the house but the heir
    const sons = st.me.family.filter(p => p.alive && p.sex === 'm' && r && p !== r && p !== heir && age(p) >= tune.cadetMinAge)
      .sort((a, b) => S.kinDistance(a) - S.kinDistance(b) || a.born - b.born);
    const provs = S.mine().filter(p => p.id !== cap);
    const kids = st.me.family.filter(p => p.alive && p.sex === 'm' && r && p !== r).length;
    const why = !provs.length ? 'You hold only your capital.' : !sons.length ? (kids ? `Your heir stays at court; another man of the house must be ${tune.cadetMinAge} or older.` : 'There is no other man in the house.') : null;
    return { rank: rankBelow(), sons, provs, why };
  };
  /** Release provinces pids as a cadet state ruled by son sonId. */
  S.release = function (sonId, pids) {
    const info = S.releaseInfo(); if (info.why) return info.why;
    const son = info.sons.find(p => p.id === sonId); if (!son) return 'Choose a son.';
    const provs = info.provs.filter(p => pids.includes(p.id)); if (!provs.length) return 'Choose at least one province.';
    const me = st.states[st.player], id = 'cad' + st.nextId++, rk = info.rank, name = provs[0].name;
    const used = new Set(); for (const p of provs) for (const n of MAP.provinces[p.id].nb) used.add(st.states[st.provinces[n].owner].color);
    st.states[id] = { id, name, full: `${rk.state} of ${name}`, kind: 'lay', lean: 'diplomat', major: false, foreign: me.foreign, outside: false, men: 0, house: st.me.house,
      arms: st.me.quarters.length ? { ...me.arms, q: st.me.quarters.slice() } : me.arms, lang: me.lang, alive: true, rel: 80, tech: 0, exhaust: 0,
      color: PALETTE.find(c => !used.has(c)) || PALETTE[0], minor: true, cadet: true, vassalOf: st.player, founder: son.name, capital: provs[0].id };
    for (const p of provs) p.owner = id;
    const rel = S.relation(son), gone = new Set([son.id]); for (let k = 0; k < 6; k++) for (const p of st.me.family) if (gone.has(p.parent)) gone.add(p.id);
    st.me.family = st.me.family.filter(p => !gone.has(p.id)); // he and his children found the cadet line
    if (!st.me.alliances.includes(id)) st.me.alliances.push(id); addTie(id);
    st.me.prestige += tune.cadetPrestige;
    hist(`${son.name} installed as ${rk.t} of ${name}: a cadet line of the House of ${st.me.house}`);
    log('court', `${son.name}, your ${rel}, rides out to rule ${provs.map(p => p.name).join(', ')} as ${rk.t} of ${name}. The cadet line is your ally, and its lands return to you if it dies out.`, 'diplomacy');
    S.dirty = true; return null;
  };
  function addTie(id) { if (!st.me.ties.includes(id)) st.me.ties.push(id); }
  function log(kind, text, tab, decide) { st.log.push({ kind, text, tab, decide: !!decide }); }
  S.log = log;
  function hist(text) { st.history.unshift(`${st.year}: ${text}`); if (st.history.length > 120) st.history.pop(); }

  // ---------------------------------------------------------------- queries
  S.mine = () => st.provinces.filter(p => p.owner === st.player);
  S.provsOf = id => st.provinces.filter(p => p.owner === id);
  S.coastal = () => S.mine().some(p => MAP.provinces[p.id].coastal);
  S.neighbours = function (id) {
    const set = new Set();
    for (const p of st.provinces) if (p.owner === id) for (const n of MAP.provinces[p.id].nb) { const o = st.provinces[n].owner; if (o !== id) set.add(o); }
    return [...set];
  };
  S.border = function (a, b) { return st.provinces.filter(p => p.owner === a && MAP.provinces[p.id].nb.some(n => st.provinces[n].owner === b)); };
  S.baseline = function (y = st.year) { const e = eraOf(y); const s = ERAS[e].start, n = e < 6 ? ERAS[e + 1].start : 2026; return e + (y - s) / (n - s); };
  S.pace = function () { const e = era(), s = ERAS[e].start, n = e < 6 ? ERAS[e + 1].start : 2026; return 1 / (n - s); }; // world technology per year in this age
  S.inventorChance = function (L = st.me.ledger) { const e = era(), learn = e >= 2 ? (S.covers('learning') ? 1 + 0.5 * S.eff('learning') : 0.65) : 1; return clamp(L.inv.research / Math.max(1, L.gross) * learn * tune.inventorRate, 0, 0.6); };
  S.manpower = () => S.mine().reduce((a, p) => a + p.pop, 0) * 1000 * ERA_MOB[era()] * tune.manpowerMul;
  S.techMul = t => clamp(1 + tune.techBattleWeight * (t - S.baseline()), 0.45, 1.7);
  S.activeTasks = function () {
    const e = era(), coast = S.coastal();
    return TASKS.filter(t => e >= (t.era || 0) && (t.until === undefined || e <= t.until) && (!t.coast || coast) && (!t.needs || S.covers(t.needs)) && !(t.id === 'foreign' && st.me.overlord && st.me.overlord.type === 'autonomous'));
  };
  S.ministryOf = taskId => st.me.ministries.find(m => m.tasks.includes(taskId));
  S.covers = taskId => !!S.ministryOf(taskId);
  S.ministryName = m => TASK[m.tasks[0]].min[era()] || TASK[m.tasks[0]].min.find(x => x) || 'Office';
  S.ministerTitle = m => TASK[m.tasks[0]].who[era()] || TASK[m.tasks[0]].who.find(x => x) || 'Minister';
  S.taskName = id => TASK[id].task[era()] || TASK[id].task.find(x => x);
  S.inventorCount = f => st.me.inventors.filter(i => i.active && i.field === f).length;
  S.eff = function (taskId) {
    const m = S.ministryOf(taskId); if (!m || !m.minister) return 0;
    if (st.me.suspended) return 0.2;
    return clamp(m.minister.skill / 10 * (1 - tune.multiTaskPenalty * (m.tasks.length - 1)) * (1 + 0.05 * S.inventorCount('admin')), 0.1, 1.2);
  };
  S.isNavalMin = m => m.tasks.includes('navy');
  S.navalMinistry = () => st.me.ministries.find(S.isNavalMin);
  const typeCost = { inf: 1, cav: 1.6, art: 1.5, arm: 3, pol: 0.6, ship: 2.4, mar: 1.1 };
  S.upkeep = function (t) {
    const u = UNIT[t]; let c = ERA_UPKEEP[era()] * typeCost[u.cat] * tune.upkeepMul;
    if (!S.covers('defence') && u.cat !== 'ship' && u.cat !== 'pol') c *= 1.25;
    if (S.mine().some(p => p.res.includes('iron'))) c *= 0.85;
    if (u.cat === 'ship' && S.mine().some(p => p.res.includes('timber'))) c *= 0.8;
    return c;
  };
  S.raiseCost = t => S.upkeep(t) * tune.raiseCostMul;
  S.available = function (naval) {
    const e = era();
    return UNITS.filter(u => u.era <= e && (u.cat !== 'ship' || naval) && !(u.cat === 'arm' && st.year < 1916) && u.era >= Math.max(0, e - 1));
  };
  S.landBns = f => f.bns.filter(b => UNIT[b.t].cat !== 'ship');
  S.isNavalForce = f => f.bns.length && f.bns.filter(b => UNIT[b.t].cat === 'ship').length * 2 >= f.bns.length;
  S.echelon = f => echelonOf(S.isNavalForce(f) ? f.bns.filter(b => UNIT[b.t].cat === 'ship').length : f.bns.length, S.isNavalForce(f));
  S.fits = function (f) {
    const m = st.me.ministries.find(x => x.id === f.min); if (!m || !f.bns.length) return false;
    const cats = {}; f.bns.forEach(b => { const c = UNIT[b.t].cat; cats[c] = (cats[c] || 0) + 1; });
    const main = Object.entries(cats).sort((a, b) => b[1] - a[1])[0][0];
    return m.tasks.some(t => TASK[t].fits.includes(main));
  };
  S.discipline = function () { return clamp(0.4 + (S.covers('defence') ? 0.2 + 0.3 * S.eff('defence') : 0) + 0.03 * S.inventorCount('military'), 0.3, 1.2); };
  S.cohesion = function (f) {
    const n = Math.max(1, S.landBns(f).length);
    const exp = f.bns.reduce((a, b) => a + b.exp, 0) / Math.max(1, f.bns.length);
    return clamp(tune.cohesionBase + tune.cohesionPerDoubling * Math.log2(n) + (S.fits(f) ? tune.fitBonus : 0) + Math.min(0.15, exp * 0.05) - (f.shaken || 0), 0.2, 1.15);
  };
  S.forcePower = function (f, war = true) {
    const tm = S.techMul(st.me.tech), d = S.discipline(), c = S.cohesion(f);
    let p = 0;
    for (const b of f.bns) { const u = UNIT[b.t]; if (u.cat === 'ship') continue; p += b.men * u.pow * (u.cat === 'pol' && war ? 0.4 : 1) * (1 + b.exp * 0.1); }
    return p * tm * d * c * (S.fits(f) && S.isDefenceMin(f.min) ? 1.05 : 1);
  };
  S.isDefenceMin = id => { const m = st.me.ministries.find(x => x.id === id); return m && m.tasks.includes('defence'); };
  S.navalPower = function () {
    let p = 0; for (const f of st.me.forces) { const m = st.me.ministries.find(x => x.id === f.min); for (const b of f.bns) { const u = UNIT[b.t]; if (u.cat === 'ship') p += b.men * u.pow * (m && S.isNavalMin(m) ? 1.25 : 1); } }
    return p * S.techMul(st.me.tech) * (1 + 0.1 * S.inventorCount('navigation'));
  };
  S.landPower = () => st.me.forces.reduce((a, f) => a + S.forcePower(f), 0) + (S.coastal() ? S.navalPower() * 0.2 : 0);
  S.totalMen = () => st.me.forces.reduce((a, f) => a + f.bns.reduce((x, b) => x + b.men, 0), 0);
  S.share = f => f.bns.reduce((x, b) => x + b.men, 0) / Math.max(1, S.totalMen());
  S.coupRisk = function (f) {
    const L = f.loyalty, sh = S.share(f);
    if (L >= tune.coupLoyalty + 15 || sh < tune.coupShare * 0.7) return 0;
    const lowL = clamp((tune.coupLoyalty + 15 - L) / 15, 0, 1.5), big = clamp((sh - tune.coupShare * 0.7) / 0.3, 0, 1.5);
    return clamp(tune.coupChance * lowL * big * (1 - st.me.legit / 160) * (st.me.stability < 20 ? 1.6 : 1), 0, 0.9);
  };
  // AI
  S.aiMen = function (id) {
    const s = st.states[id]; if (!s || !s.alive) return 0;
    const lean = { warlike: 1.3, builder: 0.9, diplomat: 1, pious: 0.8 }[s.lean] || 1;
    const pop = S.provsOf(id).reduce((a, p) => a + p.pop, 0);
    if (s.offmap) return s.men * OFFMAP_GROWTH[era()] * tune.offmapArmy + pop * 1000 * ERA_MOB[era()] * tune.aiMob; // an outside power: its field army, plus any Empire lands it took
    return pop * 1000 * ERA_MOB[era()] * lean * tune.aiMob * (s.foreign ? 2.4 : 1) * (s.major ? 1.1 : 1) * (id === 'bra' && st.flags.prussia ? 1.6 : 1);
  };
  S.aiPower = function (id) { const s = st.states[id]; if (!s) return 0; return S.aiMen(id) * ERA_POW[era()] * S.techMul(S.baseline() + s.tech) * 0.78 * (1 - s.exhaust); };
  S.overlordPower = () => st.me.overlord && st.states[st.me.overlord.id] && st.states[st.me.overlord.id].alive ? S.aiPower(st.me.overlord.id) : 0;
  S.defence = function () {
    let d = S.landPower() * 1.15;
    if (st.me.overlord) d += S.overlordPower() * ({ protectorate: 0.6, junior: 0.8, autonomous: 1 }[st.me.overlord.type]);
    for (const a of st.me.alliances) if (st.states[a] && st.states[a].alive) d += S.aiPower(a) * 0.35;
    return d;
  };
  S.bigEnough = () => S.mine().length >= tune.electMinProvinces || st.me.prestige >= tune.electMinPrestige;
  /** The ceiling of province development in this age: the economy plateaus as provinces near it. */
  S.devCeil = () => tune.devCap + tune.devCapPerEra * era() + Math.floor(st.me.industry / 25);
  /** Cost of raising a province from development d by one; Infinity at the ceiling. */
  S.devStepCost = function (d) {
    const ceil = S.devCeil(); if (d >= ceil) return Infinity;
    return tune.devCost * cs() * d / 3 / Math.max(0.06, 1 - Math.pow(d / ceil, tune.plateauCurve));
  };
  /** How much development a coin of investment still buys, against an unspoilt province (1 = full, 0 = plateau). */
  S.econReturns = function () {
    const mine = S.mine(); if (!mine.length) return 0;
    const d = Math.min(...mine.map(p => p.dev)), c = S.devStepCost(d);
    return isFinite(c) ? (tune.devCost * cs() * d / 3) / c : 0;
  };
  S.forecast = function (enemy, stance) {
    const war = st.me.wars.find(w => w.enemy === enemy);
    let ours = S.landPower() * (stance === 'defend' ? 1.3 : 1);
    if (war) for (const a of war.allies) if (st.states[a] && st.states[a].alive) ours += S.aiPower(a) * 0.5;
    if (st.me.overlord && war && war.attacker === 'them') ours += S.overlordPower() * ({ protectorate: 0.6, junior: 0.8, autonomous: 1 }[st.me.overlord.type]);
    const theirs = S.aiPower(enemy);
    const k = tune.battleK, P = ours ** k / (ours ** k + theirs ** k || 1);
    return { ours, theirs, P, winLoss: 0.04 + 0.1 * (1 - P), loseLoss: 0.15 + 0.15 * P };
  };
  S.atWarWith = id => st.me.wars.some(w => w.enemy === id);

  // ---------------------------------------------------------------- money
  function ledger() {
    const me = st.me, e = econ(), mine = S.mine();
    const indMul = 1 + me.industry / 60, occ = me.occupied ? 0.5 : 1, susp = me.suspended ? 0.4 : 1;
    let wealth = 0, trade = 0;
    for (const p of mine) {
      let w = p.pop * p.dev * tune.wealthPerPopDev * e * indMul * (1 + 0.03 * S.inventorCount('economy'));
      if (p.res.includes('silver') && st.year < 1650) w *= 1.15;
      wealth += w;
      let tr = 0; if (p.res.includes('salt')) tr += 0.2; if (p.res.includes('wool')) tr += 0.15; if (p.res.includes('wine')) tr += 0.1;
      if (MAP.provinces[p.id].coastal && era() >= 1) tr += 0.08;
      trade += p.pop * p.dev * e * tr * 0.5;
    }
    const taxEff = (S.covers('revenue') ? 0.6 + 0.4 * S.eff('revenue') : 0.5) * (me.stability < 20 ? 0.8 : 1);
    let customs = 0; for (const f of me.forces) if (S.fits(f) && f.bns.some(b => b.t === 'customs')) { const m = me.ministries.find(x => x.id === f.min); if (m && (m.tasks.includes('revenue') || m.tasks.includes('trade'))) customs = 0.06; }
    const tax = wealth * me.tax * (taxEff + customs) * occ * susp;
    const tradeEff = era() >= 1 ? (S.covers('trade') ? 0.8 + 0.4 * S.eff('trade') : 0.6) : 1;
    trade *= tradeEff * occ * (me.ec ? 1.1 : 1);
    let colonies = 0, colUp = 0;
    for (const c of me.colonies) { const v = colonyIncome(c); colonies += v.inc; colUp += v.up; }
    const gross = tax + trade + colonies;
    const ministries = me.ministries.reduce((a, m) => a + tune.ministryUpkeep * e * (1 + 0.4 * (m.tasks.length - 1)), 0);
    const forces = me.forces.reduce((a, f) => a + f.bns.reduce((x, b) => x + S.upkeep(b.t) * (b.men / UNIT[b.t].men * 0.5 + 0.5), 0), 0);
    const tribute = me.overlord ? gross * ({ protectorate: 0.1, junior: 0.2, autonomous: 0.3 }[me.overlord.type]) : 0;
    const interest = me.debt * 0.08;
    const inv = { econ: gross * me.inv.econ, research: gross * me.inv.research, industry: st.year >= tune.industryStartYear ? gross * me.inv.industry : 0, court: gross * me.inv.court };
    const spend = ministries + forces + tribute + interest + colUp + inv.econ + inv.research + inv.industry + inv.court;
    return { wealth, tax, trade, colonies, gross, ministries, forces, tribute, interest, colUp, inv, spend, net: gross - spend };
  }
  S.ledger = ledger;
  function colonyIncome(c) {
    const s = SITE[c.site], e = econ(), sm = [1, 1.1, 0.9, 0.75, 0.6][c.stage], um = [1, 0.9, 0.6, 0.4, 0.2][c.stage];
    const base = c.kind === 't' ? 10 : c.kind === 'p' ? 22 : 4 + c.pop * 0.35;
    return { inc: s.val * e * base * sm, up: e * (c.kind === 't' ? 3 : c.kind === 'p' ? 8 : 4) * um };
  }
  S.colonyIncome = colonyIncome;

  // ---------------------------------------------------------------- player actions
  S.canAfford = c => st.me.treasury >= c;
  S.spend = function (c) { st.me.treasury -= c; };
  S.foundMinistry = function (taskId, minister) {
    const cost = 20 * cs(); if (!S.canAfford(cost)) return 'Not enough money.';
    if (S.covers(taskId)) return 'Already covered.';
    S.spend(cost); const m = { id: st.nextId++, tasks: [taskId], minister, founded: st.year }; st.me.ministries.push(m);
    hist(`founded the ${S.ministryName(m)} under ${minister.name}`); return null;
  };
  S.candidates = function (seedKey) {
    const r = MAP.mkrng(st.year * 131 + seedKey * 7 + st.me.ministries.length * 13);
    return [0, 1, 2].map(() => ({ name: `${NAMES_M[Math.floor(r() * NAMES_M.length)]} ${SURNAMES[Math.floor(r() * SURNAMES.length)]}`, skill: 3 + Math.floor(r() * 7), loyalty: 35 + Math.floor(r() * 60), ambition: Math.floor(r() * 10), born: st.year - 30 - Math.floor(r() * 25) }));
  };
  S.addTask = function (mid, taskId) { const m = st.me.ministries.find(x => x.id === mid); if (!m || S.covers(taskId)) return; m.tasks.push(taskId); };
  S.removeTask = function (mid, taskId) { const m = st.me.ministries.find(x => x.id === mid); if (!m || m.tasks.length < 2) return; m.tasks = m.tasks.filter(t => t !== taskId); };
  S.appoint = function (mid, minister) { const m = st.me.ministries.find(x => x.id === mid); if (m) { m.minister = minister; hist(`appointed ${minister.name} as ${S.ministerTitle(m)}`); } };
  S.dissolve = function (mid) {
    const m = st.me.ministries.find(x => x.id === mid); if (!m) return;
    const other = st.me.ministries.find(x => x.id !== mid);
    for (const f of st.me.forces) if (f.min === mid) { if (other) f.min = other.id; else { f.loyalty -= 25; f.min = null; } }
    st.me.ministries = st.me.ministries.filter(x => x.id !== mid);
    st.me.forces.forEach(f => { if (f.min === null) f.loyalty -= 0; });
  };
  S.raise = function (mid, t, fid) {
    const c = S.raiseCost(t); if (!S.canAfford(c)) return 'Not enough money.';
    if (S.totalMen() + UNIT[t].men > S.manpower()) return `Not enough manpower: your people can field about ${Math.round(S.manpower()).toLocaleString('en')} men.`;
    const u = UNIT[t]; if (u.cat === 'ship') { const m = st.me.ministries.find(x => x.id === mid); if (!m || !S.isNavalMin(m)) return 'Ships can only be raised under the navy.'; }
    S.spend(c);
    const b = { t, men: u.men, exp: 0 };
    if (fid) { const f = st.me.forces.find(x => x.id === fid); f.bns.push(b); return null; }
    const f = { id: st.nextId++, name: '', min: mid, bns: [b], loyalty: 70, shaken: 0, founded: st.year };
    f.name = defaultForceName(f); st.me.forces.push(f); return null;
  };
  function defaultForceName(f) {
    const n = st.me.forces.length + 1, ord = n === 1 ? '1st' : n === 2 ? '2nd' : n === 3 ? '3rd' : n + 'th';
    const u = UNIT[f.bns[0].t];
    const flavour = { pol: 'Guard', ship: 'Squadron', mar: 'Sea Battalion', cav: 'Horse', art: 'Train', arm: 'Armoured', inf: 'Foot' }[u.cat];
    return `${ord} ${st.states[st.player].name} ${flavour}`;
  }
  S.removeBn = function (fid, k) { const f = st.me.forces.find(x => x.id === fid); if (!f) return; f.bns.splice(k, 1); if (!f.bns.length) st.me.forces = st.me.forces.filter(x => x !== f); };
  S.modernize = function (fid, k) {
    const f = st.me.forces.find(x => x.id === fid); const b = f.bns[k]; const u = UNIT[b.t];
    const opts = S.available(true).filter(x => x.cat === u.cat && x.era > u.era).sort((a, c) => c.era - a.era);
    if (!opts.length) return 'Nothing newer.';
    const nu = opts[0], c = S.raiseCost(nu.id) * 0.6; if (!S.canAfford(c)) return 'Not enough money.';
    S.spend(c); b.t = nu.id; b.men = Math.max(b.men, nu.men * 0.8); return null;
  };
  S.retype = function (fid, k, t) {
    const f = st.me.forces.find(x => x.id === fid); const b = f.bns[k]; const nu = UNIT[t];
    if (nu.cat === 'ship') { const m = st.me.ministries.find(x => x.id === f.min); if (!m || !S.isNavalMin(m)) return 'Ships only under the navy.'; }
    const c = S.raiseCost(t) * 0.5; if (!S.canAfford(c)) return 'Not enough money.';
    S.spend(c); b.t = t; b.men = nu.men * 0.9; b.exp = Math.max(0, b.exp - 1); return null;
  };
  S.refill = function (fid) {
    const f = st.me.forces.find(x => x.id === fid); let c = 0;
    for (const b of f.bns) c += (1 - b.men / UNIT[b.t].men) * S.raiseCost(b.t) * 0.6;
    if (c < 1) return 'Already at full strength.'; if (!S.canAfford(c)) return 'Not enough money.';
    S.spend(c); f.bns.forEach(b => { b.men = UNIT[b.t].men; }); return null;
  };
  S.split = function (fid) {
    const f = st.me.forces.find(x => x.id === fid); if (!f || f.bns.length < 2) return;
    const half = f.bns.splice(Math.ceil(f.bns.length / 2));
    const g = { id: st.nextId++, name: '', min: f.min, bns: half, loyalty: f.loyalty, shaken: 0.05, founded: st.year };
    st.me.forces.push(g); g.name = defaultForceName(g);
  };
  S.merge = function (fid, into) {
    const f = st.me.forces.find(x => x.id === fid), g = st.me.forces.find(x => x.id === into); if (!f || !g || f === g) return;
    const nf = f.bns.length, ng = g.bns.length;
    g.loyalty = (g.loyalty * ng + f.loyalty * nf) / (nf + ng); g.bns.push(...f.bns); g.shaken = 0.05;
    st.me.forces = st.me.forces.filter(x => x !== f);
  };
  S.transfer = function (fid, mid) {
    const f = st.me.forces.find(x => x.id === fid), m = st.me.ministries.find(x => x.id === mid); if (!f || !m) return 'No such ministry.';
    if (f.bns.some(b => UNIT[b.t].cat === 'ship') && !S.isNavalMin(m)) return 'Ships must stay under the navy.';
    f.min = mid; f.loyalty -= 3; return null;
  };
  S.rename = function (fid, name) { const f = st.me.forces.find(x => x.id === fid); if (f && name.trim()) f.name = name.trim().slice(0, 40); };

  // Diplomacy
  const foreignMul = () => era() >= 1 ? (S.covers('foreign') ? 0.9 + 0.3 * S.eff('foreign') : 0.8) : 1;
  S.marriageChance = function (id) {
    const s = st.states[id]; if (!s || !s.house || s.kind === 'church' || s.kind === 'city' || s.kind === 'republic') return 0;
    const theirP = S.provsOf(id).length * 6 + (s.major ? 25 : 0);
    return clamp((0.35 + s.rel / 150 + (st.me.prestige + S.mine().length * 6 - theirP) / 180 + tune.rankMarriage * (S.rankLevel() - 1)) * foreignMul(), 0.03, 0.95);
  };
  S.eligible = function () {
    const out = []; const r = S.ruler();
    if (r && r.alive && !r.spouse && age(r) >= 14 && !st.me.republic) out.push(r);
    for (const p of st.me.family) if (p.alive && p.id !== st.me.ruler && !p.spouse && age(p) >= 14 && age(p) <= 40 && !st.me.republic) out.push(p);
    return out;
  };
  S.proposeMarriage = function (pid, sid) {
    const p = byId(pid), s = st.states[sid]; const ch = S.marriageChance(sid);
    if (R() < ch) { p.spouse = sid; addTie(sid); s.rel += 10; hist(`${p.name} married into the house of ${s.house}`); return `Accepted. ${p.name} marries into the house of ${s.house}. A claim runs both ways now.`; }
    s.rel -= 5; return `${s.full} declined the match.`;
  };
  S.improve = function (sid) { const c = 8 * cs(); if (!S.canAfford(c)) return 'Not enough money.'; S.spend(c); st.states[sid].rel = clamp(st.states[sid].rel + Math.round(12 * foreignMul()), -100, 100); return null; };
  S.canAlly = () => !(st.me.overlord && st.me.overlord.type !== 'protectorate');
  S.proposeAlliance = function (sid) {
    const s = st.states[sid]; const ch = clamp((0.15 + s.rel / 120) * foreignMul(), 0, 0.9);
    if (s.rel >= 25 && R() < ch) { st.me.alliances.push(sid); s.rel += 5; hist(`allied with ${s.full}`); return `${s.full} agrees to an alliance.`; }
    s.rel -= 3; return `${s.full} declines (relations ${s.rel}; they want at least 25 and some luck).`;
  };
  S.breakAlliance = sid => { st.me.alliances = st.me.alliances.filter(a => a !== sid); st.states[sid].rel -= 25; st.me.prestige -= 3; };
  S.requestOverlord = function (sid, type) {
    const s = st.states[sid]; const big = S.provsOf(sid).length;
    if (big < S.mine().length * 1.5) return `${s.full} is not strong enough to protect you.`;
    const base = { protectorate: 0.45, junior: 0.55, autonomous: 0.7 }[type] + s.rel / 200 + (st.me.ties.includes(sid) ? 0.2 : 0);
    if (type === 'junior' && s.rel < 20 && !st.me.ties.includes(sid)) return `${s.full} wants a marriage tie or good relations (20+) before a union.`;
    if (R() < clamp(base * foreignMul(), 0.05, 0.95)) {
      setOverlord(sid, type); return null;
    }
    s.rel -= 5; return `${s.full} refuses for now.`;
  };
  function setOverlord(sid, type) {
    st.me.overlord = { id: sid, type, since: st.year };
    st.me.alliances = []; st.me.wars.filter(w => w.attacker === 'me').forEach(w => endWar(w, 'white'));
    const tn = { protectorate: 'a protectorate of', junior: 'the junior partner of', autonomous: 'an autonomous monarchy within' }[type];
    hist(`became ${tn} ${st.states[sid].full}`); log('diplo', `${st.states[st.player].full} is now ${tn} ${st.states[sid].full}.`, 'diplomacy');
    if (type === 'autonomous') { const fm = S.ministryOf('foreign'); if (fm) { fm.tasks = fm.tasks.filter(t => t !== 'foreign'); if (!fm.tasks.length) S.dissolve(fm.id); } }
  }
  S.setOverlord = setOverlord;
  S.assertIndependence = function () {
    const o = st.me.overlord; if (!o) return;
    const ratio = S.landPower() / Math.max(1, S.overlordPower());
    const ch = clamp(0.15 + ratio * 0.9 + st.me.prestige / 250 - (o.type === 'autonomous' ? 0.25 : 0) + (era() >= 6 ? 0.25 : 0), 0.03, 0.9);
    const s = st.states[o.id];
    if (R() < ch) { st.me.overlord = null; s.rel -= 30; st.me.prestige += 8; hist(`threw off the overlordship of ${s.full}`); return `Independence! ${s.full} lets you go.`; }
    st.me.stability -= 12; s.rel -= 20;
    if (o.type === 'protectorate' && R() < 0.5) { st.me.overlord = null; startWar(o.id, 'me', 'independence'); return `${s.full} answers with war.`; }
    return `The bid fails. ${s.full} keeps its hold, and your court is shaken.`;
  };
  S.canDeclare = () => !st.me.overlord;
  S.declareWar = function (sid) {
    if (!S.canDeclare()) return 'Your overlord forbids private wars.';
    if (!S.neighbours(st.player).includes(sid)) return 'You can only attack a neighbour.';
    if (S.atWarWith(sid)) return 'Already at war.';
    if (st.me.alliances.includes(sid)) S.breakAlliance(sid);
    startWar(sid, 'me', 'conquest'); st.me.prestige -= st.states[sid].kind === 'church' ? 6 : 1;
    for (const s of Object.values(st.states)) if (s.alive && s.id !== sid && S.neighbours(sid).includes(s.id)) s.rel -= 4;
    return null;
  };
  function startWar(sid, attacker, cause) {
    const s = st.states[sid]; if (!s || !s.alive || S.atWarWith(sid)) return;
    const w = { id: st.nextId++, enemy: sid, attacker, score: 0, years: 0, stance: 'battle', allies: [], asked: [], cause, start: st.year };
    st.me.wars.push(w); s.rel = Math.min(s.rel, -40); S.dirty = true;
    log('war', attacker === 'me' ? `War declared on ${s.full}.` : `${s.full} has declared war on you${cause === 'claim' ? ' over its claim' : ''}!`, 'wars', true);
    if (attacker === 'them') queue('warDeclared', { wid: w.id });
    hist(`war with ${s.full}`);
    return w;
  }
  S.startWar = startWar;
  /** Allies you could still call to war w: alive, not already in it, not asked before, not the enemy's own side. */
  S.callable = w => st.me.alliances.filter(a => st.states[a] && st.states[a].alive && !w.allies.includes(a) && !(w.asked || []).includes(a) && a !== w.enemy);
  /** Chance that ally a answers a call to war w: better in defence, with good relations, family ties and a weaker enemy. */
  S.callChance = function (w, a) {
    const s = st.states[a];
    const fear = S.aiPower(w.enemy) / Math.max(1, S.aiPower(a));
    const ch = (w.attacker === 'them' ? tune.callDefence : tune.callOffence) + s.rel / 200 + (st.me.ties.includes(a) ? 0.1 : 0) + (s.cadet ? 0.3 : 0)
      - 0.15 * Math.min(2, Math.max(0, fear - 1)) - (st.states[w.enemy].vassalOf === a || s.vassalOf === w.enemy ? 0.6 : 0);
    return clamp(ch, 0.03, 0.95);
  };
  /** Call ally a to war w. Returns a line for the chronicle. */
  S.callAlly = function (w, a) {
    const s = st.states[a]; if (!s || !s.alive || w.allies.includes(a)) return '';
    (w.asked = w.asked || []).push(a);
    if (R() < S.callChance(w, a)) { w.allies.push(a); s.rel += 3; return `${s.full} answers the call and marches with you.`; }
    s.rel -= tune.callRefuseRel; return `${s.full} refuses the call to arms.`;
  };
  S.offerPeace = function (w, kind) {
    const s = st.states[w.enemy];
    if (kind === 'white') { const ch = clamp(0.25 + w.score / 120 + w.years * 0.06, 0.02, 0.95); if (w.score > -30 && R() < ch) { endWar(w, 'white'); return `${s.full} accepts a white peace.`; } return `${s.full} refuses a white peace.`; }
    if (kind === 'pay') { const c = 30 * cs() * (1 + Math.max(0, -w.score) / 50); if (!S.canAfford(c)) return `They want ${Math.round(c)} ${currencyOf(st.year)}; you do not have it.`; S.spend(c); endWar(w, 'paid'); return `You buy peace for ${Math.round(c)}.`; }
    if (kind === 'cede') { endWar(w, 'lost'); return 'You cede a province for peace.'; }
    if (kind === 'demand') { if (w.score >= 50 || R() < w.score / 100) { endWar(w, 'won'); return `${s.full} cedes a province.`; } return `${s.full} refuses your demands.`; }
  };
  function endWar(w, how) {
    S.dirty = true;
    st.me.wars = st.me.wars.filter(x => x !== w);
    const s = st.states[w.enemy];
    if (how === 'won') {
      const bp = S.border(w.enemy, st.player); const cands = bp.length ? bp : S.provsOf(w.enemy);
      const p = cands.sort((a, b) => (st.states[w.enemy].capital === a.id) - (st.states[w.enemy].capital === b.id))[0];
      if (p) { gainProvince(p, w.enemy, 'conquest'); }
      st.me.prestige += 6; log('war', `Peace with ${s.full}: you gain ${p ? p.name : 'nothing'}.`, 'wars');
    } else if (how === 'lost') {
      const bp = S.border(st.player, w.enemy); const mine = S.mine(); const cands = bp.length ? bp : mine;
      const p = cands.sort((a, b) => (st.states[st.player].capital === a.id) - (st.states[st.player].capital === b.id))[0];
      if (p) { p.owner = w.enemy; S.dirty = true; log('war', `Peace with ${s.full}: ${p.name} is lost.`, 'wars'); hist(`lost ${p.name} to ${s.full}`); }
      st.me.prestige -= 6; st.me.stability -= 6;
      if (!S.mine().length) gameOver('conquered', `${s.full} took the last of your lands in ${st.year}.`);
      else if (st.states[st.player].capital === (p && p.id)) st.states[st.player].capital = S.mine()[0].id;
    } else { log('war', `Peace with ${s.full} (${how === 'paid' ? 'bought' : 'white peace'}).`, 'wars'); }
    s.exhaust = Math.min(0.5, s.exhaust + 0.2);
    st.me.truce = st.me.truce || {}; st.me.truce[w.enemy] = st.year + tune.truceYears; st.me.peaceUntil = st.year + tune.peaceBreather;
  }
  S.endWar = endWar;
  function gainProvince(p, from, how) {
    p.owner = st.player; S.dirty = true; hist(`gained ${p.name}${how === 'inherit' ? ' by inheritance' : ''}`);
    if (!S.provsOf(from).length && !st.states[from].offmap) { st.states[from].alive = false; st.me.wars.filter(w => w.enemy === from).forEach(w => st.me.wars = st.me.wars.filter(x => x !== w)); }
  }

  // Colonies
  S.canColonise = function () {
    if (era() < 1) return 'Overseas ventures begin around 1492.';
    if (!S.coastal()) return 'You need a coast.';
    if (!S.covers('navy')) return 'Found a ministry covering Naval Affairs.';
    if (!S.covers('colonies')) return 'Give a ministry the Overseas Trade task.';
    const ships = st.me.forces.some(f => f.bns.some(b => UNIT[b.t].cat === 'ship'));
    if (!ships) return 'Raise at least one ship battalion under the navy.';
    return null;
  };
  S.colonyCost = k => cs() * (k === 't' ? tune.costTradePost : k === 'p' ? tune.costPortCity : tune.costSettlerColony);
  S.colonyChance = function () { return clamp(0.55 + 0.06 * S.inventorCount('navigation') + Math.min(0.25, S.navalPower() / (3000 * ERA_POW[era()])) + 0.1 * S.eff('colonies'), 0.2, 0.97); };
  S.siteOpen = s => !st.sitesTaken[s.id] && !st.me.colonies.some(c => c.site === s.id) && era() >= s.era;
  S.found = function (siteId, kind) {
    const why = S.canColonise(); if (why) return why;
    const s = SITE[siteId]; if (!S.siteOpen(s)) return 'That site is not open.';
    const c = S.colonyCost(kind); if (!S.canAfford(c)) return 'Not enough money.';
    S.spend(c);
    if (R() < S.colonyChance()) {
      st.me.colonies.push({ site: siteId, kind, stage: 0, founded: st.year, stageSince: st.year, pop: kind === 's' ? 2 : kind === 'p' ? 5 : 1, unrest: 10 });
      hist(`founded a ${KIND_NAME[kind].toLowerCase()} at ${s.name}`); return `${KIND_NAME[kind]} founded at ${s.name}.`;
    }
    return `The expedition to ${s.name} failed: storms, fever and a hostile shore. The money is gone.`;
  };
  S.advanceColony = function (k) {
    const c = st.me.colonies[k]; if (!c || c.stage >= 4) return;
    if (st.year - c.stageSince < tune.stageYears) return `Wait until ${c.stageSince + tune.stageYears}.`;
    const cost = 30 * cs() * (c.stage + 1); if (!S.canAfford(cost)) return 'Not enough money.';
    S.spend(cost); c.stage++; c.stageSince = st.year; c.unrest = Math.max(0, c.unrest - 15); hist(`${SITE[c.site].name} became a ${STAGES[c.stage]}`); return null;
  };

  // ---------------------------------------------------------------- the year
  S.endYear = function () {
    if (st.over || st.pending.length) return false;
    st.log = [];
    const me = st.me;
    const L = ledger(); me.ledger = L;
    // money
    me.treasury += L.net;
    if (me.treasury < 0) { me.debt += -me.treasury; me.treasury = 0; }
    else if (me.debt > 0) { const pay = Math.min(me.debt, me.treasury * 0.5); me.debt -= pay; me.treasury -= pay; }
    let unpaid = false;
    if (me.debt > tune.debtLimit * Math.max(30, L.gross)) {
      unpaid = true; me.debt *= 0.3; me.stability -= 20; me.prestige -= 12;
      log('money', 'Bankruptcy! The court defaults on its loans; the armies go unpaid this year.', 'treasury', true); hist('went bankrupt');
    }
    // research & inventors
    const learn = era() >= 2 ? (S.covers('learning') ? 1 + 0.5 * S.eff('learning') : 0.65) : 1;
    const rate = L.inv.research / Math.max(1, L.gross) * learn, pace = S.pace();
    me.tech += pace * (tune.researchBase + tune.researchGain * Math.sqrt(rate) + tune.inventorBoost * me.inventors.filter(i => i.active).length);
    const invCh = S.inventorChance(L);
    if (R() < invCh) spawnInventor();
    me.inventors.forEach(i => { if (i.active && st.year - i.since > 22 + (i.id % 12)) { i.active = false; log('inventor', `${i.name} has retired.`, 'research'); } });
    // economy
    const mine = S.mine();
    // economy: each step of development costs more as the province nears the ceiling of its age, so investment plateaus
    me.devProgress += L.inv.econ;
    while (mine.length && me.devProgress > 0) {
      const p = mine.slice().sort((a, b) => a.dev - b.dev)[0];
      const cost = S.devStepCost(p.dev);
      if (!isFinite(cost)) { if (!st.flags.plateauSeen || st.flags.plateauSeen < era()) { st.flags.plateauSeen = era(); log('money', 'Every province has reached the ceiling of this age. Economy investment is wasted until a new age or more industry raises it.', 'treasury', true); } me.devProgress = 0; break; }
      if (me.devProgress < cost) { me.devProgress = Math.min(me.devProgress, cost); break; }
      me.devProgress -= cost; p.dev++; log('money', `${p.name} grows: development ${p.dev}.`, 'treasury');
    }
    if (st.year >= tune.industryStartYear) {
      const coal = mine.filter(p => p.res.includes('coal')).length, iron = mine.filter(p => p.res.includes('iron')).length;
      const indEff = era() >= 4 ? (S.covers('industry') ? 1 + 0.5 * S.eff('industry') : 0.5) : 1;
      me.industry = clamp(me.industry + L.inv.industry / (tune.industryCost * cs()) * (1 + 0.6 * coal + 0.3 * iron) * indEff * (1 + 0.08 * S.inventorCount('industry')), 0, 100);
    }
    me.prestige += L.inv.court * tune.courtPrestigeRate / cs();
    // population
    const e = era();
    const g = (e < 4 ? tune.popGrowth : e < 6 ? tune.popGrowthIndustrial : 0.003) + 0.001 * S.inventorCount('medicine') - (e >= 5 && !S.covers('welfare') ? 0.002 : 0);
    for (const p of st.provinces) {
      let gg = g + (p.res.includes('grain') ? 0.002 : 0);
      if (p.owner !== st.player) gg = (e < 4 ? 0.003 : e < 6 ? 0.008 : 0.003);
      p.pop *= 1 + gg;
    }
    // ministries: ministers age and leave
    for (const m of me.ministries) {
      if (m.minister && (age(m.minister) > 72 || R() < 0.02 + Math.max(0, age(m.minister) - 60) * 0.01)) {
        log('task', `${m.minister.name}, ${S.ministerTitle(m)}, has died or retired. The ${S.ministryName(m)} needs a new head.`, 'ministries', true); m.minister = null;
      } else if (m.minister) {
        m.minister.loyalty = clamp(m.minister.loyalty + (me.legit - 50) / 25 + (R() - 0.5) * 6, 0, 100);
      }
    }
    // stability, unrest, legitimacy
    const tasks = S.activeTasks();
    const uncovered = tasks.filter(t => !S.covers(t.id));
    let dStab = (50 - me.stability) * 0.04, dUnrest = -4 + tune.taxUnrest * Math.max(0, me.tax - 0.15) / 0.35;
    for (const t of uncovered) {
      if (t.id === 'justice') dStab -= 3; if (t.id === 'church') dStab -= st.year >= 1517 && st.year < 1650 ? 4 : 2;
      if (t.id === 'peace') dUnrest += 4; if (t.id === 'welfare') dUnrest += 3;
    }
    let polBonus = 0;
    for (const f of me.forces) if (S.fits(f)) {
      const m = me.ministries.find(x => x.id === f.min); const pol = f.bns.filter(b => UNIT[b.t].cat === 'pol').length;
      if (pol && m.tasks.includes('peace')) { dUnrest -= 3 * pol; dStab += 1; polBonus += pol; }
      if (pol && m.tasks.includes('justice')) dStab += 2;
    }
    dUnrest += 3 * me.wars.length; dStab -= me.wars.length;
    if (me.unrest > 50) dStab -= 2;
    me.stability = clamp(me.stability + dStab, 0, 100); me.unrest = clamp(me.unrest + dUnrest, 0, 100);
    me.legit = clamp(me.legit + 1.5, 0, 100); me.prestige = clamp(me.prestige * 0.99, 0, 150);
    if (me.unrest >= 75 && !st.flags['revolt' + Math.floor(st.year / 5)]) { st.flags['revolt' + Math.floor(st.year / 5)] = 1; queue('revolt'); }
    // armed forces: pay, loyalty, mutiny, coup
    forcesYear(unpaid);
    // wars
    for (const w of me.wars.slice()) warYear(w);
    // dynasty
    dynastyYear();
    // AI world
    aiYear();
    // colonies
    coloniesYear();
    // era shocks
    shocks();
    // relations drift
    for (const s of Object.values(st.states)) if (s.alive && s.id !== st.player) { s.rel += (0 - s.rel) * 0.03 + (me.ties.includes(s.id) ? 0.6 : 0) + (me.alliances.includes(s.id) ? 0.6 : 0); s.exhaust = Math.max(0, s.exhaust - 0.05); }
    // overlord gone?
    if (me.overlord && !st.states[me.overlord.id].alive) { log('diplo', `${st.states[me.overlord.id].full} is gone, and with it your overlord.`, 'diplomacy', true); me.overlord = null; }
    if (me.occupied && st.year >= me.occupied) { me.occupied = 0; log('war', 'The occupation ends. Your lands are yours again.', 'year', true); }
    if (me.suspended && st.year >= me.suspended) { me.suspended = 0; log('diplo', 'Self-government is restored.', 'year', true); }
    // tasks newly uncovered this era
    const prevEra = eraOf(st.year);
    st.year++;
    const ne = eraOf(st.year);
    if (ne !== prevEra) {
      log('era', `A new age begins: ${ERAS[ne].name}. New tasks of government, new unit types, new ministry titles.`, 'ministries', true);
      hist(`entered the ${ERAS[ne].name}`);
      const newly = S.activeTasks().filter(t => !S.covers(t.id) && (t.era || 0) === ne);
      if (newly.length) log('task', `New tasks: ${newly.map(t => S.taskName(t.id)).join(', ')}.`, 'ministries', true);
      for (const f of me.forces) for (const b of f.bns) if (UNIT[b.t].era < ne - 1) { log('forces', 'Some of your battalions are now two ages out of date. Modernize them in the Forces tab.', 'forces', true); break; }
    }
    renameAI();
    if (S.mine().length === 0 && !st.over) gameOver('conquered', 'Your last lands are gone.');
    if (st.year >= tune.endYear && !st.over) { st.won = true; st.over = { reason: 'survived', text: `You reached ${st.year}. ${st.states[st.player].full} still stands.` }; hist('reached the present day'); }
    me.stability = clamp(me.stability, 0, 100); me.unrest = clamp(me.unrest, 0, 100); me.legit = clamp(me.legit, 0, 100); me.prestige = clamp(me.prestige, 0, 150);
    me.ledger = ledger(); me.lastIncome = L.gross;
    return true;
  };

  function forcesYear(unpaid) {
    const me = st.me, total = S.totalMen();
    for (const f of me.forces.slice()) {
      const m = me.ministries.find(x => x.id === f.min);
      let dl = unpaid ? -tune.loyaltyUnpaid : tune.loyaltyPaid;
      if (m && m.minister) dl += (m.minister.loyalty - 50) / 20 - (m.minister.ambition >= 7 && S.share(f) > 0.25 ? 1.5 : 0);
      if (!m) dl -= 6;
      const n = f.bns.length; if (n > tune.sizeFreeBattalions) dl -= tune.loyaltySizePenalty * Math.sqrt(n - tune.sizeFreeBattalions);
      dl -= Math.max(0, 50 - me.legit) / 25;
      if (S.fits(f)) dl += S.isDefenceMin(f.min) ? 1 : 0.5; else dl -= 0.5;
      dl += (65 - f.loyalty) * 0.05; // drift toward a middle
      f.loyalty = clamp(f.loyalty + dl, 0, 100);
      f.shaken = Math.max(0, (f.shaken || 0) - 0.02);
      for (const b of f.bns) b.exp = Math.max(0, b.exp - 0.02);
      // mutiny
      if (f.loyalty < tune.mutinyLoyalty && R() < 0.3) {
        f.bns.forEach(b => { b.men *= 0.7; }); f.shaken = 0.15; me.stability -= 4; f.loyalty += 10;
        log('forces', `Mutiny in the ${f.name}! Men desert and officers are beaten. A third of its men are gone.`, 'forces', true); hist(`mutiny in the ${f.name}`);
      }
      // coup
      const cr = S.coupRisk(f);
      if (cr > 0 && R() < cr) coup(f, total);
    }
  }
  function coup(f, total) {
    const me = st.me, m = me.ministries.find(x => x.id === f.min);
    const leader = m && m.minister && m.minister.ambition >= 7 ? m.minister.name : `General ${pick(NAMES_M)} ${pick(SURNAMES)}`;
    const loyal = me.forces.filter(x => x !== f && x.loyalty > 50).reduce((a, x) => a + S.forcePower(x), 0);
    if (loyal > S.forcePower(f) * 1.1) {
      me.forces = me.forces.filter(x => x !== f); me.stability -= 8;
      log('forces', `Coup attempt by ${leader} with the ${f.name}! Loyal troops crushed it; the formation is disbanded.`, 'forces', true); hist(`crushed a coup by ${leader}`);
      return;
    }
    // the coup succeeds: a new ruling house
    const surname = leader.split(' ').slice(-1)[0].replace(/^von\s*/, '');
    const r = S.ruler(); if (r) r.alive = false;
    me.family.forEach(p => { p.alive = false; });
    const nr = person(leader.replace(/^General\s+/, '').split(' ')[0], 'm', st.year - 45);
    me.ruler = nr.id; me.house = surname; me.legit = 25; me.stability = clamp(me.stability - 20, 0, 100); me.rulers++;
    nr.spouse = 'a minor house'; me.ties = []; f.loyalty = 85; me.regnal = {}; nr.regnal = 'I'; me.regnal[nr.name] = 1;
    log('forces', `Coup d'état! ${leader} and the ${f.name} seize the capital. The House of ${surname} now rules. The state lives on.`, 'court', true);
    hist(`coup d'état: the House of ${surname} took power`);
  }
  function warYear(w) {
    const s = st.states[w.enemy]; if (!s || !s.alive) { st.me.wars = st.me.wars.filter(x => x !== w); return; }
    w.years++;
    const fc = S.forecast(w.enemy, w.stance);
    if (w.stance === 'defend') {
      w.score += fc.theirs > fc.ours * 1.2 ? -14 : fc.theirs > fc.ours ? -6 : 2;
      for (const f of st.me.forces) f.bns.forEach(b => { b.men *= 0.98; });
    } else {
      st.me.battles++;
      const win = R() < fc.P;
      const loss = win ? fc.winLoss : fc.loseLoss;
      for (const f of st.me.forces) { f.bns.forEach(b => { if (UNIT[b.t].cat !== 'ship') { b.men *= 1 - loss * (0.8 + R() * 0.4); b.exp = Math.min(3, b.exp + 0.4); } }); f.loyalty = clamp(f.loyalty + (win ? 5 : -6), 0, 100); }
      if (win) { w.score += tune.warScoreWin * (0.6 + fc.P * 0.8); st.me.won++; st.me.prestige += 2; s.exhaust = Math.min(0.6, s.exhaust + 0.15); }
      else w.score -= tune.warScoreWin * (0.6 + (1 - fc.P) * 0.8);
      log('war', `Battle against ${s.name}: ${win ? 'victory' : 'defeat'} (${Math.round(fc.P * 100)}% forecast). Losses ${Math.round(loss * 100)}% of the field army.`, 'wars', !win);
    }
    w.score = clamp(w.score, -100, 100);
    if (w.score >= 100) endWar(w, 'won');
    else if (w.score <= -100) endWar(w, 'lost');
    else if (w.attacker === 'them' && w.years >= 3 && w.score > -60 && R() < tune.aiWhitePeace) endWar(w, 'white');
  }
  function spawnInventor() {
    const fields = Object.keys(FIELDS).filter(f => !(f === 'industry' && era() < 2));
    const field = pick(fields);
    const i = { id: st.nextId++, name: `${pick(NAMES_M)} ${pick(SURNAMES).replace(/^von /, '')}`, field, since: st.year, active: true, inv: FIELDS[field].inv[era()] };
    if (R() < 0.2) i.name = `${pick(NAMES_F)} ${pick(SURNAMES).replace(/^von /, '')}`;
    st.me.inventors.push(i); st.me.inventions.unshift({ year: st.year, by: i.name, what: i.inv, field });
    st.me.tech += S.pace() * 2; st.me.prestige += 1.5;
    log('inventor', `${i.name} (${FIELDS[field].name}) presents ${i.inv}. Technology rises.`, 'research');
    hist(`${i.name} invented ${i.inv}`);
  }

  // ---------------------------------------------------------------- dynasty
  function dynastyYear() {
    const me = st.me; if (me.republic) { const r = S.ruler(); if (r && (st.year - (r.elected || st.year)) >= 5) { r.alive = false; electPresident(); } return; }
    const r = S.ruler();
    // births
    // every married man of the house has children (and a reigning woman), so the line branches: grandsons, nephews, cousins
    const living = me.family.filter(p => p.alive).length;
    for (const p of me.family.slice()) {
      if (!p.alive || !p.spouse || age(p) < 17 || age(p) > 45 || (p.sex !== 'm' && p !== r)) continue;
      if (p !== r && living >= tune.familyCap) continue;
      if (R() < tune.birthChance * (era() >= 4 ? 0.8 : 1)) {
        const c = person(null, R() < 0.5 ? 'm' : 'f', st.year); c.parent = p.id;
        log('birth', `A ${c.sex === 'm' ? 'son' : 'daughter'}, ${c.name}, is born to ${p === r ? p.name : `${p.name} (your ${S.relation(p)})`}.`, 'court');
      }
    }
    // grown men of the house find wives of their own if no grand match is made for them
    for (const p of me.family) if (p.alive && p.sex === 'm' && !p.spouse && age(p) >= tune.autoMatchAge && age(p) <= 50 && R() < tune.autoMatch) {
      p.spouse = 'a lady of a minor house'; log('court', `${p.name}${p === r ? '' : ` (your ${S.relation(p)})`} marries a lady of a minor house.`, 'court');
    }
    // forget the dead who have no living descendants (the ruler's own forebears stay)
    if (st.year % 10 === 0) {
      const keep = new Set(); for (const p of me.family) if (p.alive || p.id === me.ruler) for (let x = p, k = 0; x && k < 40; k++) { keep.add(x.id); x = byId(x.parent); }
      me.family = me.family.filter(p => keep.has(p.id));
    }
    // deaths
    const cd = tune.childDeath * [1, 0.9, 0.8, 0.6, 0.35, 0.15, 0.04][era()];
    for (const p of me.family) {
      if (!p.alive) continue;
      const a = age(p);
      const ch = a < 15 ? cd : 0.006 + Math.max(0, a - 40) * tune.rulerDeathAge * [1, 1, 0.9, 0.8, 0.6, 0.5, 0.35][era()];
      if (R() < ch) {
        p.alive = false;
        if (p.id === me.ruler) { log('death', `${rulerName()} has died at ${a}.`, 'court', true); hist(`${rulerName()} died`); succession(); }
        else log('death', `${p.name} has died${a < 15 ? ' in childhood' : ''}.`, 'court', a >= 14);
      }
    }
  }
  // ---- The house: succession down the eldest line ----
  const kidsOf = id => st.me.family.filter(p => p.parent === id).sort((a, b) => a.born - b.born || a.id - b.id);
  /** First living heir in the line of person id (eldest first; a dead child's line before the next child), skipping subtree skip. */
  function firstInLine(id, males, skip) {
    for (const k of kidsOf(id)) {
      if (k.id === skip || k.id === st.me.ruler) continue;
      if (males && k.sex !== 'm') continue;
      if (k.alive) return k;
      const d = firstInLine(k.id, males, skip); if (d) return d;
    }
    return null;
  }
  /** Male-line primogeniture with representation: the ruler's sons and their sons, then brothers and nephews, then uncles and cousins; only then a woman of the house. */
  function heirOf() {
    const r = S.ruler(); if (!r) return null;
    for (const males of [true, false]) {
      let h = firstInLine(r.id, males, null); if (h) return h;
      for (let prev = r, a = r.parent; a !== null && a !== undefined; ) {
        h = firstInLine(a, males, prev.id); if (h) return h;
        const ap = byId(a); if (!ap) break; prev = ap; a = ap.parent;
      }
    }
    return null;
  }
  S.heir = heirOf;
  /** How person p stands to the ruler on the throne: son, grandson, brother, nephew, uncle, cousin... */
  /** Generations from the ruler up to the nearest shared forebear (i) and from p up to it (j); null if unrelated. */
  function kin(p) {
    const r = S.ruler(); if (!r || !p) return null;
    const up = q => { const out = []; for (let x = q, k = 0; x && k < 40; k++) { out.push(x.id); x = byId(x.parent) || (x.parent !== null && x.parent !== undefined ? { id: x.parent, parent: null } : null); } return out; };
    const ra = up(r), pa = up(p); const i = ra.findIndex(id => pa.includes(id)); if (i < 0) return null;
    return { i, j: pa.indexOf(ra[i]) };
  }
  /** Closeness for sorting the court: 0 the ruler, 1 children and parents, 2 siblings and grandchildren... */
  S.kinDistance = p => { const k = kin(p); return k ? k.i + k.j : 99; };
  /** How person p stands to the ruler on the throne: son, grandson, brother, nephew, uncle, cousin, second cousin once removed... */
  S.relation = function (p) {
    const r = S.ruler(); if (!r || !p) return ''; if (p.id === r.id) return 'ruler';
    const k = kin(p), m = p.sex === 'm'; if (!k) return m ? 'kinsman' : 'kinswoman';
    const { i, j } = k, great = n => 'great-'.repeat(Math.max(0, n));
    if (i === 0) return j === 1 ? (m ? 'son' : 'daughter') : `${great(j - 2)}grand${m ? 'son' : 'daughter'}`;
    if (j === 0) return i === 1 ? (m ? 'father' : 'mother') : `${great(i - 2)}grand${m ? 'father' : 'mother'}`;
    if (i === 1) return j === 1 ? (m ? 'brother' : 'sister') : `${great(j - 3)}${j >= 3 ? 'grand' : ''}${m ? 'nephew' : 'niece'}`;
    if (j === 1) return `${great(i - 3)}${i >= 3 ? 'grand' : ''}${m ? 'uncle' : 'aunt'}`;
    const deg = Math.min(i, j) - 1, rem = Math.abs(i - j);
    if (deg > 4 || rem > 3) return m ? 'kinsman' : 'kinswoman';
    return `${['', '', 'second ', 'third ', 'fourth '][deg]}cousin${rem ? ` ${['once', 'twice', 'three times'][rem - 1]} removed` : ''}`;
  };
  function succession() {
    const me = st.me, h = heirOf();
    if (h) {
      me.regnal[h.name] = (me.regnal[h.name] || 0) + 1; h.regnal = roman(me.regnal[h.name]);
      me.ruler = h.id; me.rulers++; me.legit = clamp(me.legit - (age(h) < 16 ? 10 : 0), 0, 100);
      log('death', `${rulerName()} succeeds${age(h) < 16 ? ', a child under a regency' : ''}.`, 'court', true);
      return;
    }
    // the main line is extinct: a cadet line comes home first
    const cad = Object.values(st.states).find(s => s.alive && s.cadet && s.vassalOf === st.player && s.house === me.house);
    if (cad) {
      for (const p of S.provsOf(cad.id)) p.owner = st.player;
      cad.alive = false; me.alliances = me.alliances.filter(a => a !== cad.id); me.ties = me.ties.filter(a => a !== cad.id);
      const r = person(null, 'm', st.year - 25 - Math.floor(R() * 20)); me.regnal[r.name] = (me.regnal[r.name] || 0) + 1; r.regnal = roman(me.regnal[r.name]); r.spouse = 'a lady of a minor house';
      me.ruler = r.id; me.rulers++; me.legit = clamp(me.legit - 8, 0, 100); S.dirty = true;
      hist(`the main line died out; the cadet line of ${cad.name} inherited`);
      log('death', `The main line is extinct. The ${cad.full.replace(RANK_STATE_WORD, '') === cad.name ? 'cadet line of ' + cad.name : cad.full} comes home: ${rulerName()} unites its lands with yours.`, 'court', true);
      return;
    }
    // the line is extinct
    const claimants = me.ties.filter(id => st.states[id] && st.states[id].alive && st.states[id].house).sort((a, b) => S.provsOf(b).length - S.provsOf(a).length);
    const c = claimants[0];
    if (c && S.provsOf(c).length >= S.mine().length) queue('extinct', { claimant: c });
    else queue('cousin');
  }
  function newHouse(name, legit) {
    const me = st.me; me.house = name; me.legit = legit; me.ties = []; me.regnal = {};
    const r = person(null, 'm', st.year - 30 - Math.floor(R() * 15)); r.regnal = 'I'; me.regnal[r.name] = 1; r.spouse = 'a minor house';
    me.ruler = r.id; me.rulers++;
    for (let k = 0; k < Math.floor(R() * 3); k++) { const c = person(null, R() < 0.5 ? 'm' : 'f', st.year - Math.floor(R() * 10)); c.parent = r.id; }
  }
  function electPresident() {
    const r = person(null, R() < (era() >= 6 ? 0.35 : 0.1) ? 'f' : 'm', st.year - 50 - Math.floor(R() * 15)); r.elected = st.year;
    st.me.presName = pick(SURNAMES).replace(/^von /, ''); st.me.ruler = r.id; st.me.rulers++;
    log('death', `New head of state: President ${r.name} ${st.me.presName}.`, 'court');
  }

  // ---------------------------------------------------------------- AI world
  function aiYear() {
    const e = era(), alive = Object.values(st.states).filter(s => s.alive && s.id !== st.player);
    // extinctions and inheritance
    const hf = st.flags.heirless;
    if (hf && st.year >= hf.year) { delete st.flags.heirless; if (st.states[hf.id].alive && st.me.ties.includes(hf.id) && !S.foreignCrown(st.states[hf.id])) { log('death', `The last count of ${st.states[hf.id].name} has died without a son.`, 'court', true); queue('inherit', { from: hf.id }); } }
    for (const s of alive) {
      if (!s.house || !s.alive) continue;
      const big = S.provsOf(s.id).length;
      if (R() < (big >= 4 || s.major ? tune.extinctMajor : tune.extinctMinor)) {
        const tied = st.me.ties.includes(s.id) && !st.me.republic && !S.foreignCrown(s);
        if (tied && (s.cadet || R() < (big >= 5 ? 0.5 : 0.85))) { queue('inherit', { from: s.id }); }
        else {
          const nb = S.neighbours(s.id).filter(o => o !== st.player && st.states[o].alive && st.states[o].house && !st.states[o].minor && canGrow(o, big));
          if (nb.length && big <= 3 && R() < 0.5) { absorb(s.id, pick(nb), 'inheritance'); }
          else s.house = (s.house.startsWith('von ') ? 'von ' : '') + pick(SURNAMES).replace(/^von /, '');
        }
      }
    }
    // consolidation: the strong swallow the small
    const rate = tune.aiConsolidation * [0.6, 1, 1.4, 1.6, 1.2, 0.6, 0.2][e];
    for (const s of Object.values(st.states)) {
      if (!s.alive || s.id === st.player || s.major) continue;
      const n = S.provsOf(s.id).length; if (n > 2 || shielded(s)) continue;
      if (R() < rate) {
        const nb = S.neighbours(s.id).filter(o => o !== st.player && st.states[o].alive && !st.states[o].offmap && (st.states[o].major || S.provsOf(o).length > n + 1) && canGrow(o, n));
        if (nb.length) absorb(s.id, nb.sort((a, b) => S.provsOf(b).length - S.provsOf(a).length)[0], 'conquest');
      }
    }
    // majors trade provinces in their own wars
    if (R() < 0.08 * (e < 6 ? 1 : 0.2)) {
      const majors = Object.values(st.states).filter(s => s.alive && s.major && s.id !== st.player);
      const a = pick(majors); const nbs = a ? S.neighbours(a.id).filter(o => o !== st.player && st.states[o].alive && st.states[o].major) : [];
      if (nbs.length) { const b = pick(nbs); const win = S.aiPower(a.id) * (0.5 + R()) > S.aiPower(b) * (0.5 + R()); const [w, l] = win ? [a.id, b] : [b, a.id]; const bp = S.border(l, w); if (bp.length && S.provsOf(l).length > 2 && canGrow(w, 1) && !shielded(st.states[l])) { bp[0].owner = w; S.dirty = true; } }
    }
    // AI attacks the player
    if (st.year - st.startYear >= tune.graceYears && !st.me.occupied && !(st.me.peaceUntil > st.year) && !st.me.wars.some(w => w.attacker === 'them')) {
      const myDef = S.defence();
      const nbs = S.neighbours(st.player).filter(id => { const s = st.states[id]; return s.alive && !S.atWarWith(id) && !st.me.alliances.includes(id) && !(st.me.overlord && st.me.overlord.id === id) && s.kind !== 'church' && s.kind !== 'city'; });
      // one roll a year, by the neighbour most tempted; the Empire's public peace shields its estates until 1806
      let bestId = null, bestCh = 0;
      for (const id of nbs) {
        const s = st.states[id], ratio = S.aiPower(id) / Math.max(1, myDef);
        if (ratio < tune.attackRatio || (st.me.truce && st.me.truce[id] > st.year)) continue;
        let ch = tune.aiWarChance * Math.min(4, ratio) ** 1.3 * (s.lean === 'warlike' ? 1.5 : s.lean === 'diplomat' ? 0.6 : 0.8) * (s.rel < 0 ? 1.5 : s.rel > 40 ? 0.3 : 1);
        if (st.me.overlord) ch *= 0.15;
        if (st.year < 1806 && !s.outside) ch *= s.foreign ? tune.imperialPeace * 1.5 : tune.imperialPeace;
        if (ch > bestCh) { bestCh = ch; bestId = id; }
      }
      if (bestId && R() < Math.min(tune.aiWarCap, bestCh)) startWar(bestId, 'them', 'conquest');
    }
    // AI offers marriages and alliances
    if (!st.me.republic && S.eligible().length && !st.pending.some(e => e.id === 'marriageOffer') && R() < tune.marriageOfferChance) {
      const cands = Object.values(st.states).filter(s => s.alive && s.house && s.kind !== 'church' && s.id !== st.player && (S.neighbours(st.player).includes(s.id) || s.major) && !st.me.ties.includes(s.id));
      if (cands.length) queue('marriageOffer', { from: pick(cands).id, who: pick(S.eligible()).id });
    }
    if (S.canAlly() && R() < 0.04) {
      const threats = st.me.wars.length || S.neighbours(st.player).some(id => S.aiPower(id) > S.defence() * 1.3);
      const cands = Object.values(st.states).filter(s => s.alive && s.id !== st.player && s.rel > 20 && !st.me.alliances.includes(s.id) && !S.atWarWith(s.id));
      if (threats && cands.length) queue('allianceOffer', { from: pick(cands).id });
    }
    // world tech drift
    for (const s of Object.values(st.states)) s.tech += (R() - 0.5) * 0.02;
  }
  // ---- Historical guardrails: no AI state grows past its era's size, and the Empire shields its church states and cities until 1803 ----
  function capOf(s) { if (s.offmap) return 999; const base = s.major ? tune.capMajor : (s.kind === 'church' || s.kind === 'city' || s.kind === 'republic') ? tune.capChurch : tune.capMinor; return Math.round(base * CAP_ERA[era()]); }
  function canGrow(id, add) { const s = st.states[id]; return !!s && S.provsOf(id).length + add <= capOf(s); }
  function shielded(s) { return (s.cadet && s.vassalOf === st.player) || st.year < 1803 && !s.outside && !s.foreign && (s.kind === 'church' || s.kind === 'city'); }
  S.capOf = capOf;
  // a crown outside the Empire (France, Sweden, Poland...): marriages bring prestige and friendship, never its throne
  S.foreignCrown = s => !!s && s.foreign && (s.major || s.offmap || s.kind === 'crown');

  // ---- The great unions of history, on their dates. A union that needs a state the player holds becomes an inheritance offer instead. ----
  const aliveId = id => st.states[id] && st.states[id].alive;
  const aiId = id => aliveId(id) && id !== st.player;
  function union(victim, taker, how) {
    if (!aliveId(victim) || !aliveId(taker) || victim === st.player) return false;
    if (taker === st.player) { queue('inherit', { from: victim }); return false; }
    absorb(victim, taker, how); return true;
  }
  function moveProvs(test, to) {
    const losers = new Set(); let n = 0;
    for (const p of st.provinces) if (p.owner !== st.player && p.owner !== to && test(p, MAP.provinces[p.id])) { losers.add(p.owner); p.owner = to; n++; }
    for (const id of losers) if (!S.provsOf(id).length && !st.states[id].offmap) st.states[id].alive = false;
    if (n) { const s = st.states[to]; s.alive = true; S.dirty = true; }
    return n;
  }
  function revive(id, test, full, name) { const s = st.states[id]; if (!s || id === st.player) return 0; const n = moveProvs(test, id); if (n) { s.full = full; if (name) s.name = name; s.vassalOf = null; } return n; }
  function retitle(id, full, name, house) { const s = st.states[id]; if (!s || !s.alive) return; s.full = full; if (name) s.name = name; if (house) s.house = house; if (id === st.player) { const m = full.match(RANK_STATE_WORD), rk = m && RANKS.find(x => x.state === m[1]); if (rk && rk.lvl > S.rankLevel()) st.me.titleRank = rk.t; } }
  function news(title, text) { queue('founding', { t: title, x: text }); }
  const ITALIAN = ['mil', 'gen', 'flo', 'sie', 'luc', 'pis', 'pap', 'fer', 'cra', 'mal', 'gon', 'mon', 'sca', 'ven'];
  function foundings(y) {
    if (once('f1363', y >= 1363 && aiId('tyr') && aiId('aut'))) { absorb('tyr', 'aut', 'inheritance'); news('Tyrol passes to Austria', 'Countess Margaret "Maultasch" hands Tyrol to her Habsburg cousins: Austria now reaches the Brenner.'); }
    if (once('f1500', y >= 1500 && aiId('gor') && aiId('aut'))) { absorb('gor', 'aut', 'inheritance'); news('Gorizia passes to Austria', 'The last Count of Gorizia dies. By an old pact of inheritance his lands go to Maximilian of Habsburg.'); }
    if (once('f1415', y >= 1415)) { retitle('bra', 'Electorate of Brandenburg', null, 'Hohenzollern'); news('The Hohenzollerns in Brandenburg', 'At Constance the Emperor Sigismund invests Frederick of Hohenzollern, Burgrave of Nuremberg, with the Mark and Electorate of Brandenburg.'); }
    if (once('f1423', y >= 1423 && aliveId('sax') && aliveId('mei'))) {
      if (st.player === 'mei') queue('inherit', { from: 'sax' });
      else if (union('sax', 'mei', 'inheritance')) retitle('mei', 'Electorate of Saxony', 'Saxony');
      news('The Wettins take Saxony', 'The Ascanian dukes of Saxe-Wittenberg have died out. Their electoral vote and lands pass to the Wettin margraves of Meissen: Upper Saxony is born.');
    }
    if (once('f1466', y >= 1466 && aiId('teu'))) { moveProvs((p, m) => (p.owner === 'teu' || p.owner === 'erm') && m.lon < 19.6, 'pol'); news('The Second Peace of Thorn', 'After thirteen years of war the Teutonic Order cedes Royal Prussia and Ermland to Poland and holds the rest as a Polish fief.'); }
    if (once('f1477', y >= 1477 && aiId('brb'))) {
      for (const id of ['hld', 'hai', 'nam', 'gel', 'utr']) if (aiId(id) && canGrow('brb', S.provsOf(id).length)) absorb(id, 'brb', 'Burgundian inheritance');
      retitle('brb', 'Habsburg Netherlands', 'the Netherlands', 'Habsburg'); if (aiId('aut')) st.states.brb.vassalOf = 'aut';
      news('The Burgundian inheritance', 'Charles the Bold falls at Nancy. His daughter Mary marries Maximilian of Habsburg, and the Burgundian Netherlands pass to the House of Austria.');
    }
    if (once('f1479', y >= 1479 && aliveId('kat') && aliveId('hes'))) {
      if (st.player === 'hes') queue('inherit', { from: 'kat' }); else if (st.player !== 'kat') absorb('kat', 'hes', 'inheritance');
      news('Katzenelnbogen passes to Hesse', 'The last Count of Katzenelnbogen dies. His rich Rhine tolls pass through his daughter to the Landgraves of Hesse.');
    }
    if (once('f1766', y >= 1766)) { if (moveProvs(p => ['lor', 'bar', 'met'].includes(p.orig) && p.owner !== 'aut', 'fra')) news('Lorraine becomes French', 'Duke Stanislaus dies at Lunéville. As agreed in 1738, Lorraine and Bar fall to the King of France.'); }
    if (once('f1495', y >= 1495 && aliveId('wue'))) { retitle('wue', 'Duchy of Württemberg'); news('Württemberg becomes a duchy', 'At the Diet of Worms the Count of Württemberg is raised to Duke.'); }
    if (once('f1521', y >= 1521 && aliveId('kle'))) {
      for (const id of ['ber', 'mar', 'jul']) if (aliveId(id) && id !== st.player) { if (st.player === 'kle') queue('inherit', { from: id }); else absorb(id, 'kle', 'union'); }
      if (st.player === 'jul' || st.player === 'mar') queue('inherit', { from: 'kle' });
      retitle('kle', 'United Duchies of Jülich-Cleves-Berg', 'Jülich-Cleves-Berg');
      news('The United Duchies', 'John of Cleves, heir of the Mark, marries Mary of Jülich-Berg: the five Rhenish lands are joined under one prince.');
    }
    if (once('f1525', y >= 1525 && aiId('teu'))) { retitle('teu', 'Duchy of Prussia', 'Prussia', 'Hohenzollern'); st.states.teu.kind = 'lay'; news('The Duchy of Prussia', 'Grand Master Albert of Hohenzollern turns Lutheran, dissolves the Order in Prussia and does homage to the King of Poland as Duke.'); }
    if (once('f1526', y >= 1526 && aiId('aut'))) {
      for (const id of ['boh', 'sil']) if (aiId(id)) absorb(id, 'aut', 'Habsburg succession');
      if (aliveId('hun')) st.states.hun.vassalOf = 'aut';
      news('Mohács: the Habsburgs inherit', 'King Louis of Bohemia and Hungary drowns fleeing the Turks at Mohács. By the treaty of Vienna both crowns pass to Ferdinand of Habsburg.');
    }
    if (once('f1561', y >= 1561 && (aiId('liv') || aiId('rig')))) {
      moveProvs((p, m) => ['liv', 'rig', 'dor', 'ose'].includes(p.owner) && m.lat > 58.0, 'swe');
      moveProvs((p, m) => ['liv', 'rig', 'dor', 'ose'].includes(p.owner), 'pol');
      if (aiId('cou')) { moveProvs((p, m) => p.owner === 'pol' && m.lat < 57.0 && m.lon < 24.0, 'cou'); retitle('cou', 'Duchy of Courland', 'Courland', 'Kettler'); st.states.cou.kind = 'lay'; st.states.cou.vassalOf = 'pol'; }
      news('The end of Old Livonia', 'Under Russian attack the Livonian Order dissolves. Estonia submits to Sweden, Livonia to Poland-Lithuania; the last Master becomes Duke of Courland.');
    }
    if (once('f1618', y >= 1618 && aiId('bra') && aiId('teu'))) { absorb('teu', 'bra', 'inheritance'); retitle('bra', 'Brandenburg-Prussia', 'Brandenburg-Prussia'); news('Brandenburg-Prussia', 'Duke Albert Frederick of Prussia dies without sons. His son-in-law, the Elector of Brandenburg, inherits: one prince now rules from the Elbe to the Memel.'); }
    if (once('f1629', y >= 1629)) { moveProvs(p => p.owner === 'pol' && ['liv', 'rig', 'dor', 'ose'].includes(p.orig), 'swe'); news('Swedish Livonia', 'By the truce of Altmark Gustavus Adolphus keeps Riga and Livonia: the Baltic becomes a Swedish lake.'); }
    // The Dutch Revolt: Holland, Utrecht and Guelders, with whatever the Habsburgs hold in the north, form the Republic. If you hold Holland, there is none.
    if (once('f1581', y >= 1581 && y < 1650 && st.player !== 'hld' && st.provinces[st.states.hld.capital].owner !== st.player)) {
      const n = revive('hld', (p, m) => (p.owner === 'brb' || p.owner === 'aut' || ['hld', 'utr', 'gel'].includes(p.orig)) && m.lat > 51.45 && m.lon < 7.0 && !['kle', 'ben'].includes(p.orig), 'Republic of the Seven United Provinces', 'the Dutch Republic');
      if (n) {
        const s = st.states.hld; s.kind = 'republic'; s.house = null; st.flags.dutchRepublic = true;
        news('The Dutch Revolt', 'By the Act of Abjuration the northern provinces of the Netherlands renounce Philip II of Spain and form the Republic of the Seven United Provinces. Amsterdam turns to the sea.');
      }
    }
    if (once('f1648', y >= 1648)) {
      for (const id of ['swi']) if (aiId(id)) { st.states[id].foreign = true; }
      const dutch = st.flags.dutchRepublic && aiId('hld');
      if (dutch) st.states.hld.foreign = true;
      news(dutch ? 'Westphalia: two states leave the Empire' : 'Westphalia: the Swiss leave the Empire', dutch ? 'The Peace of Westphalia recognises the Swiss Confederation and the Dutch Republic as sovereign states outside the Empire.' : 'The Peace of Westphalia recognises the Swiss Confederation as a sovereign state outside the Empire.');
    }
    if (once('f1701', y >= 1701)) { /* the crown itself is set in renameAI */ }
    if (once('f1720', y >= 1720 && aliveId('sav'))) { retitle('sav', 'Kingdom of Sardinia', 'Sardinia-Savoy'); if (st.player === 'sav') st.me.titleRank = 'King'; news('The Kingdom of Sardinia', 'By the Treaty of The Hague the Duke of Savoy trades Sicily for Sardinia and keeps the royal crown.'); }
    if (once('f1721', y >= 1721)) { moveProvs(p => p.owner === 'swe' && st.provinces[p.id] && MAP.provinces[p.id].lon > 21, 'rus'); news('Peace of Nystad', 'Sweden cedes Estonia and Livonia to Peter the Great. Russia now looks into the Baltic.'); }
    if (once('f1795', y >= 1795)) { moveProvs((p, m) => p.owner === 'cou' || (p.owner === 'pol' && m.lat > 55.3), 'rus'); news('The partitions of Poland', 'Poland-Lithuania is partitioned out of existence. Courland and Lithuania fall to Russia.'); }
    if (once('f1797', y >= 1797 && aiId('ven'))) { if (aiId('aut')) absorb('ven', 'aut', 'Campo Formio'); news('The end of Venice', 'After a thousand years the Most Serene Republic surrenders to Bonaparte, who hands Venice to Austria at Campo Formio.'); }
    if (once('f1806', y >= 1806)) {
      retitle('bav', 'Kingdom of Bavaria'); retitle('wue', 'Kingdom of Württemberg'); retitle('mei', 'Kingdom of Saxony', 'Saxony'); retitle('sax', 'Kingdom of Saxony'); retitle('bad', 'Grand Duchy of Baden'); retitle('hes', 'Grand Duchy of Hesse');
      if (['wue', 'mei', 'sax'].includes(st.player)) st.me.titleRank = 'King';
      news('Napoleon\'s kings', 'Bonaparte rewards his German allies: Bavaria, Württemberg and Saxony become kingdoms, Baden and Hesse grand duchies.');
    }
    if (once('f1815', y >= 1815)) { retitle('bru', 'Kingdom of Hanover', 'Hanover'); if (aiId('gen') && aiId('sav')) absorb('gen', 'sav', 'Congress of Vienna'); news('The Vienna settlement', 'Hanover becomes a kingdom; Genoa is given to Sardinia-Savoy; the old free cities and church states are not restored.'); }
    if (once('f1861', y >= 1861 && aliveId('sav'))) {
      const it = ITALIAN.filter(id => id !== 'ven' && aliveId(id) && id !== st.player && id !== 'sav');
      if (st.player === 'sav') { it.forEach(id => queue('inherit', { from: id })); retitle('sav', 'Kingdom of Italy', 'Italy'); st.me.titleRank = 'King'; }
      else { it.forEach(id => absorb(id, 'sav', 'Risorgimento')); moveProvs((p, m) => m.lat < 45.0 && m.lon > 8 && p.owner === 'aut', 'sav'); retitle('sav', 'Kingdom of Italy', 'Italy'); st.states.sav.foreign = true; st.states.sav.major = true; }
      news('The Kingdom of Italy', 'Garibaldi, Cavour and the plebiscites unite the peninsula under the House of Savoy. Victor Emmanuel II is proclaimed King of Italy.');
    }
    if (once('f1866', y >= 1866 && aiId('sav') && st.states.sav.full === 'Kingdom of Italy')) { moveProvs(p => p.owner === 'aut' && (p.orig === 'ven' || p.orig === 'cra' || p.orig === 'sca'), 'sav'); }
    if (once('f1867', y >= 1867 && aiId('aut'))) { if (aliveId('hun')) st.states.hun.vassalOf = null; news('Austria-Hungary', 'The Compromise of 1867: the Habsburg lands become a Dual Monarchy, the Empire of Austria and the Kingdom of Hungary under one crown.'); }
    if (once('f1918', y >= 1918)) {
      if (aiId('aut') || !aliveId('aut')) revive('boh', p => ['boh', 'sil'].includes(p.orig) && p.owner === 'aut', 'Czechoslovak Republic', 'Czechoslovakia');
      moveProvs(p => p.owner === 'aut' && ['tre', 'gor', 'aqu'].includes(p.orig) && aliveId('sav'), 'sav');
      revive('dor', p => p.owner === 'rus' && MAP.provinces[p.id].lat > 57.6, 'Republic of Estonia', 'Estonia');
      revive('liv', p => p.owner === 'rus' && MAP.provinces[p.id].lat > 55.7, 'Republic of Latvia', 'Latvia');
      news('The empires fall', 'The Habsburg monarchy breaks apart: Czechoslovakia is proclaimed in Prague, South Tyrol and Trieste go to Italy. On the Baltic, Estonia and Latvia declare independence.');
    }
    if (once('f1940', y >= 1940)) { for (const id of ['dor', 'liv']) if (aiId(id)) absorb(id, 'rus', 'Soviet occupation'); }
    if (once('f1945', y >= 1945)) {
      moveProvs((p, m) => (p.orig === 'teu' || p.orig === 'erm') && m.lat >= 54.35, 'rus');
      moveProvs((p, m) => (p.orig === 'teu' || p.orig === 'erm' || p.orig === 'sil' || p.orig === 'pom') && m.lon > 14.6, 'pol');
      news('Potsdam', 'East Prussia, Pomerania and Silesia are taken from Germany: the north of Prussia goes to the Soviet Union, the rest to Poland. Their Germans are driven west.');
    }
    if (once('f1991', y >= 1991)) {
      revive('dor', p => p.owner === 'rus' && MAP.provinces[p.id].lat > 57.6 && MAP.provinces[p.id].lon < 28, 'Republic of Estonia', 'Estonia');
      revive('liv', p => p.owner === 'rus' && MAP.provinces[p.id].lat > 55.7 && MAP.provinces[p.id].lat <= 57.6, 'Republic of Latvia', 'Latvia');
      news('The Baltic states return', 'The Soviet Union collapses. Estonia and Latvia are free again.');
    }
  }
  // Guardrail: outside the dated events of history, no AI state may swallow a great power, nor grow past its era's size by
  // taking a whole state. A great house that dies out passes to a cousin line instead (Habsburg, Hohenzollern and Wittelsbach all had them).
  let scripted = false;
  function blocked(victim, taker) {
    if (scripted || taker === st.player) return false;
    const v = st.states[victim], t = st.states[taker];
    return (v.major && !t.offmap) || !canGrow(taker, S.provsOf(victim).length);
  }
  function cousinLine(id) {
    const s = st.states[id], old = s.house || s.name;
    s.house = pick(SURNAMES).replace(/^von /, '');
    if (S.neighbours(st.player).includes(id) || s.major) log('diplo', `The main line of ${s.full} has died out; a cousin line, the House of ${s.house}, succeeds.`, 'diplomacy');
  }
  // a state whose line is gone passes to a neighbour that may take it, or else to a cousin line
  function passOn(id) {
    const s = st.states[id];
    const nb = s.major ? [] : S.neighbours(id).filter(o => o !== st.player && st.states[o].alive && !st.states[o].offmap && !blocked(id, o));
    if (nb.length) absorb(id, nb.sort((a, b) => S.provsOf(a).length - S.provsOf(b).length)[0], 'inheritance'); else cousinLine(id);
  }
  S.passOn = passOn;
  function absorb(victim, taker, how) {
    if (blocked(victim, taker)) { if (st.states[victim].house) cousinLine(victim); return false; }
    for (const p of S.provsOf(victim)) p.owner = taker;
    st.states[victim].alive = false; S.dirty = true;
    if (st.me.alliances.includes(victim)) st.me.alliances = st.me.alliances.filter(a => a !== victim);
    st.me.ties = st.me.ties.filter(t => t !== victim);
    if (S.neighbours(st.player).includes(taker) || st.states[victim].rel > 30) log('diplo', `${st.states[victim].full} has been swallowed by ${st.states[taker].full} (${how}).`, 'diplomacy');
  }
  S.absorb = absorb;
  function renameAI() {
    const y = st.year, set = (id, full, name) => { const s = st.states[id]; if (s && s.alive) { s.full = full; if (name) s.name = name; } };
    if (y === 1453) set('aut', 'Archduchy of Austria');
    if (y === 1701) set('bra', 'Kingdom of Prussia', 'Prussia');
    if (y === 1804) set('aut', 'Austrian Empire');
    if (y === 1867) set('aut', 'Austria-Hungary');
    if (y === 1871) set('bra', 'German Empire', 'Germany');
    if (y === 1919) { set('bra', 'German Reich', 'Germany'); set('aut', 'Republic of Austria', 'Austria'); }
    if (y === 1949) set('bra', 'Federal Republic of Germany', 'Germany');
    if (y === 1792) set('fra', 'French Republic');
    if (y === 1804) set('fra', 'French Empire');
    if (y === 1815) set('fra', 'Kingdom of France');
    if (y === 1871) set('fra', 'French Republic');
    // Russia by era (checked every year, so an old save catches up)
    const rus = [[1991, 'Russian Federation', 'Russia'], [1922, 'Soviet Union', 'the Soviet Union'], [1917, 'Soviet Russia', 'Russia'], [1721, 'Russian Empire', 'Russia'], [1547, 'Tsardom of Russia', 'Russia'], [1478, 'Grand Duchy of Moscow', 'Muscovy'], [0, 'Republic of Novgorod', 'Novgorod']].find(r => y >= r[0]);
    set('rus', rus[1], rus[2]);
  }

  // ---------------------------------------------------------------- colonies
  function coloniesYear() {
    const me = st.me, e = era();
    for (const s of SITES) {
      if (st.sitesTaken[s.id] || me.colonies.some(c => c.site === s.id) || e < s.era) continue;
      const powers = RIVAL_POWERS.filter(p => p.from <= st.year && (!p.state || (aiId(p.state) && (!p.flag || st.flags[p.flag]))));
      if (powers.length && R() < tune.colonyRival * (e >= 4 ? 2 : 1)) { st.sitesTaken[s.id] = pick(powers).id; }
    }
    const colTask = S.covers('colonies'), marFit = me.forces.some(f => S.fits(f) && f.bns.some(b => UNIT[b.t].cat === 'mar') && me.ministries.find(m => m.id === f.min).tasks.includes('colonies'));
    for (const c of me.colonies.slice()) {
      c.pop *= 1 + (c.kind === 's' ? 0.025 : c.kind === 'p' ? 0.01 : 0.004);
      c.unrest = clamp(c.unrest + 2 + (e >= 3 ? 1 : 0) + (e >= 6 ? 4 : 0) - (colTask ? 3 * S.eff('colonies') : -2) - (marFit ? 2 : 0) - c.stage * 1.5, 0, 100);
      if (c.unrest >= 85) {
        if (c.stage >= 3) { c.stage = 4; c.unrest = 30; log('colony', `${SITE[c.site].name} wins self-rule and stays bound to you as a vassal state.`, 'overseas', true); }
        else { me.colonies = me.colonies.filter(x => x !== c); st.sitesTaken[c.site] = 'independent'; log('colony', `${SITE[c.site].name} has risen and broken away!`, 'overseas', true); hist(`lost ${SITE[c.site].name}`); }
      }
      if (e >= 6 && c.stage < 3 && !st.flags['decol' + c.site] && R() < 0.15) { st.flags['decol' + c.site] = 1; queue('decolonize', { site: c.site }); }
    }
  }

  // ---------------------------------------------------------------- events
  function queue(id, p = {}) { st.pending.push({ id, p }); }
  S.queue = queue;
  function gameOver(reason, text) { if (st.over) return; st.over = { reason, text }; hist(text); }
  S.gameOver = gameOver;
  function once(key, cond) { if (st.flags[key] || !cond) return false; st.flags[key] = 1; return true; }
  const W = () => st.states[st.player];
  const lonOf = () => { const m = S.mine(); return m.reduce((a, p) => a + MAP.provinces[p.id].lon, 0) / Math.max(1, m.length); };
  function shocks() {
    const y = st.year, e = era();
    // the first minute's promise: a neighbouring count with no son offers a match in 1357
    if (once('firstMatch', y >= 1357)) {
      const cands = S.neighbours(st.player).filter(id => { const s = st.states[id]; return s.alive && s.house && s.kind === 'lay' && !s.major && !s.foreign && S.provsOf(id).length <= 2 && !st.me.ties.includes(id); })
        .sort((a, b) => S.provsOf(a).length - S.provsOf(b).length);
      const fam = st.me.family.filter(p => p.alive && !p.spouse && p.id !== st.me.ruler);
      const r = S.ruler(); let who = fam[0] || (r && !r.spouse ? r : null);
      if (!who && r && !st.me.republic) { // a younger sibling at court (the late parent is id -1)
        if (r.parent === null) r.parent = -1;
        who = person(null, R() < 0.5 ? 'm' : 'f', st.year - 12 - Math.floor(R() * 5)); who.parent = r.parent;
      }
      if (cands.length && who) queue('marriageOffer', { from: cands[0], who: who.id, heirless: true });
    }    if (once('claim', y >= st.me.claimYear)) {
      const nbs = S.neighbours(st.player).filter(id => st.states[id].kind !== 'church' && st.states[id].kind !== 'city').sort((a, b) => S.aiPower(b) - S.aiPower(a));
      if (nbs.length) queue('claim', { from: nbs[0] });
    }
    if (e <= 2 && R() < 0.035) plague();
    if (R() < 0.03) queue('harvest');
    scripted = true; try { foundings(y); } finally { scripted = false; }
    if (once('hussites', y >= 1420 && lonOf() > 11)) queue('hussites');
    if (once('reform', y >= 1495)) queue('reform');
    if (once('reformation', y >= 1525)) queue('reformation');
    if (once('thirty', y >= 1618)) queue('thirty');
    if (st.flags.thirty && y < 1648) thirtyYear();
    if (once('westphalia', y >= 1648)) queue('westphalia');
    if (once('reunions', y >= 1680 && lonOf() < 8.8 && st.states.fra.alive)) queue('reunions');
    if (once('prussia', y >= 1740)) { log('diplo', 'Prussia rises: its armies are drilled to a fearsome edge.', 'diplomacy'); }
    if (once('revolutionwar', y >= 1793 && lonOf() < 9.5)) queue('revolutionwar');
    if (once('mediatisation', y >= 1803)) { scripted = true; mediatiseAI(); scripted = false; queue('mediatisation'); }
    if (once('empireEnd', y >= 1806)) queue('empireEnd');
    if (once('congress', y >= 1815)) queue('congress');
    if (once('y1848', y >= 1848)) queue('y1848');
    if (once('y1866', y >= 1866)) queue('y1866');
    if (once('y1871', y >= 1871)) { scripted = true; unifyAI(); scripted = false; queue('y1871'); }
    if (once('y1914', y >= 1914)) queue('y1914');
    if (once('y1918', y >= 1918)) queue('y1918');
    if (once('y1934', y >= 1934)) queue('y1934');
    if (once('y1940', y >= 1940)) queue('y1940');
    if (once('y1945', y >= 1945)) queue('y1945');
    if (once('y1957', y >= 1957)) queue('y1957');
  }
  function plague() {
    const hit = st.provinces.filter(() => R() < 0.45); hit.forEach(p => { p.pop *= 0.86; });
    const mineHit = hit.filter(p => p.owner === st.player).length;
    log('event', `Plague returns. ${mineHit ? mineHit + ' of your provinces lose a seventh of their people.' : 'Your lands are spared this time.'}`, 'year', mineHit > 0);
    if (!st.me.republic && R() < 0.35) { const kids = st.me.family.filter(p => p.alive && p.id !== st.me.ruler); if (kids.length) { const k = pick(kids); k.alive = false; log('death', `${k.name} died of the plague.`, 'court', true); } }
  }
  function thirtyYear() {
    const def = S.landPower(), need = 2500 * ERA_POW[era()];
    for (const p of S.mine()) if (R() < 0.12 * (1 - Math.min(0.85, def / need)) * (st.me.faith === 'neutral' ? 0.6 : 1)) { p.pop *= 0.8; p.dev = Math.max(1, p.dev - 1); log('war', `Armies of the great war ravage ${p.name}.`, 'year'); }
  }
  function mediatiseAI() {
    for (const s of Object.values(st.states)) {
      if (!s.alive || s.id === st.player || s.foreign || s.outside) continue;
      if (s.kind === 'church' || (s.kind === 'city' && !['lub'].includes(s.id)) || (s.minor && R() < 0.85)) {
        const nb0 = S.neighbours(s.id).filter(o => o !== st.player && st.states[o].alive && !st.states[o].minor && st.states[o].kind !== 'church' && !st.states[o].offmap);
        const n = S.provsOf(s.id).length, fit = nb0.filter(o => canGrow(o, n)), nb = fit.length ? fit : nb0.filter(o => st.states[o].major);
        if (nb.length) absorb(s.id, nb.sort((a, b) => S.provsOf(b).length - S.provsOf(a).length)[0], 'mediatisation');
      }
    }
  }
  function unifyAI() {
    const de = Object.values(st.states).filter(s => s.alive && !s.foreign && s.id !== st.player && s.id !== 'aut' && s.id !== 'bra' && s.id !== 'swi' && s.id !== 'lux' && s.id !== 'hld' && s.id !== 'brb');
    if (!st.states.bra.alive) return;
    for (const s of de) {
      if (S.provsOf(s.id).length >= 4) s.vassalOf = 'bra'; else absorb(s.id, 'bra', 'unification');
    }
    S.dirty = true;
  }

  // Event definitions: title, text, choices [{label, hint, ok?, do}]
  const EV = {
    claim: p => { const s = st.states[p.from]; const cap = st.states[st.player].capital; const pay = 40 * cs();
      const bp = S.border(st.player, p.from).find(x => x.id !== cap) || S.mine().find(x => x.id !== cap);
      const canCede = bp && S.mine().length > 1;
      return { title: 'A claim on your border', text: `${s.full} presses an old claim on ${bp ? bp.name : 'your lands'}. Its envoy smiles and waits. Their army is about ${Math.round(S.aiMen(p.from))} men; yours ${Math.round(S.totalMen())}.`,
        choices: [
          { label: canCede ? `Cede ${bp.name}` : 'Cede land', hint: canCede ? 'Lose the province. -5 stability, -10 prestige.' : 'You have nothing to spare: the capital is all you hold.', ok: !!canCede, do: () => { bp.owner = p.from; S.dirty = true; st.me.stability -= 5; st.me.prestige -= 10; } },
          { label: `Buy them off (${Math.round(pay)})`, hint: 'Pay and keep the land.', ok: S.canAfford(pay), do: () => { S.spend(pay); s.rel += 5; } },
          { label: 'Refuse', hint: 'They will go to war.', do: () => { startWar(p.from, 'them', 'claim'); } },
        ] }; },
    harvest: () => ({ title: 'A failed harvest', text: 'Rain, rot and hunger. The granaries are thin.', choices: [
      { label: `Open the granaries (${Math.round(15 * cs())})`, hint: 'Pay; unrest -10.', ok: S.canAfford(15 * cs()), do: () => { S.spend(15 * cs()); st.me.unrest -= 10; } },
      { label: 'Let the market decide', hint: 'Unrest +12, 3% of people starve.', do: () => { st.me.unrest += 12; S.mine().forEach(p => { p.pop *= 0.97; }); } }] }),
    revolt: () => ({ title: 'The countryside rises', text: `Unrest has boiled over (${Math.round(st.me.unrest)}). Peasants march on the towns.`, choices: [
      { label: 'Concessions', hint: 'Tax rate -5 points, stability -5, unrest -35.', do: () => { st.me.tax = Math.max(0.05, st.me.tax - 0.05); st.me.stability -= 5; st.me.unrest -= 35; } },
      { label: 'Send in the troops', hint: S.landPower() > 400 * ERA_POW[era()] ? 'Your forces can crush it: unrest -40, legitimacy -8.' : 'Your forces look too weak: a defeat loses a province.', do: () => {
        if (S.landPower() > 400 * ERA_POW[era()]) { st.me.unrest -= 40; st.me.legit -= 8; }
        else { const p = S.mine().filter(x => x.id !== W().capital)[0]; if (p) { const id = 'rebels' + st.year; st.states[id] = { id, name: p.name, full: `Free Peasants of ${p.name}`, kind: 'republic', lean: 'warlike', alive: true, rel: -50, tech: 0, exhaust: 0, color: '#7d7d74', arms: ART.randomArms(R), lang: 'de', minor: true }; p.owner = id; S.dirty = true; } st.me.unrest -= 30; st.me.stability -= 10; } } }] }),
    marriageOffer: p => { const s = st.states[p.from], who = byId(p.who); return { title: 'A marriage proposal', text: `${s.full} (House of ${s.house}) offers ${age(who) < 14 ? 'a betrothal' : 'a match'} for ${who.name}, aged ${age(who)}.${p.heirless ? ' Its count is old and has no son.' : ''} A tie means you may inherit their lands if their line dies out; it also means they may inherit yours.`,
      choices: [{ label: 'Accept the match', hint: who.spouse ? `${who.name} is already promised elsewhere.` : `Tie with ${s.name}. Relations +15.`, ok: !who.spouse && who.alive, do: () => { who.spouse = p.from; addTie(p.from); s.rel += 15; hist(`${who.name} married into the house of ${s.house}`); if (p.heirless) st.flags.heirless = { id: p.from, year: st.year + 3 + Math.floor(R() * 4) }; } }, { label: 'Decline politely', hint: 'Relations -5.', do: () => { s.rel -= 5; } }] }; },
    warDeclared: p => { const w = st.me.wars.find(x => x.id === p.wid); if (!w) return { title: 'War averted', text: 'The war has already ended.', choices: [{ label: 'Good', do: () => {} }] };
      const s = st.states[w.enemy], fc = S.forecast(w.enemy, 'battle'), can = S.callable(w);
      const cause = { claim: ' to press its claim on your lands', conquest: '', succession: ' over your succession', independence: ' to keep you under its rule' }[w.cause] || '';
      const odds = `Their power ${Math.round(fc.theirs).toLocaleString('en')} against your ${Math.round(fc.ours).toLocaleString('en')}: alone you win a battle ${Math.round(fc.P * 100)}% of the time.`;
      const list = can.map(a => `${st.states[a].name} (${Math.round(S.callChance(w, a) * 100)}%)`).join(', ');
      return { title: `War! ${s.name} attacks`, kind: 'war', text: `${s.full} has declared war on you${cause}. ${odds} ${can.length ? `Your allies may answer a call to arms: ${list}.` : 'You have no allies to call.'}`, choices: [
        ...(can.length ? [{ label: 'Call all allies to arms', hint: 'Each ally decides; one that refuses loses some regard for you.', do: () => { for (const a of can) log('war', S.callAlly(w, a), 'wars', true); } }] : []),
        { label: can.length ? 'Fight alone for now' : 'To arms', hint: 'You can still call allies from the Wars tab.', do: () => {} },
        { label: 'Buy peace at once', hint: `Pay about ${Math.round(30 * cs())} ${currencyOf(st.year)}`, ok: S.canAfford(30 * cs()), do: () => { log('war', S.offerPeace(w, 'pay'), 'wars'); } }] }; },
    allianceOffer: p => { const s = st.states[p.from]; return { title: 'An offer of alliance', text: `${s.full} proposes an alliance against common enemies.`, choices: [
      { label: 'Accept', hint: 'Allies may join your wars; you may be asked to help.', do: () => { st.me.alliances.push(p.from); } }, { label: 'Decline', do: () => { s.rel -= 5; } }] }; },
    founding: p => ({ title: p.t, text: p.x, choices: [{ label: 'So it is written', hint: 'The map of the Empire changes.', do: () => {} }] }),
    inherit: p => { const s = st.states[p.from]; const n = S.provsOf(p.from).length; return { title: 'An inheritance', text: `The House of ${s.house} has died out. Through marriage, your house holds the best claim to ${s.full} (${n} province${n > 1 ? 's' : ''}).`,
      choices: [{ label: 'Claim the inheritance', hint: n >= 4 ? 'A large prize: a rival may fight you for it.' : 'The lands join yours; your shield gains a quarter.', do: () => {
        for (const pr of S.provsOf(p.from)) gainProvince(pr, p.from, 'inherit');
        st.states[p.from].alive = false; st.me.ties = st.me.ties.filter(t => t !== p.from);
        if (st.me.quarters.length < 3) st.me.quarters.push(s.arms); st.me.prestige += 10; hist(`inherited ${s.full}`);
        if (n >= 4) { const riv = S.neighbours(st.player).filter(o => st.states[o].alive && st.states[o].major); if (riv.length) startWar(pick(riv), 'them', 'succession'); }
      } }, { label: 'Renounce it', hint: s.major ? 'Prestige -5. A cousin line takes the throne.' : 'Prestige -5. A neighbour or a cousin line takes it.', do: () => { passOn(p.from); st.me.prestige -= 5; } }] }; },
    extinct: p => { const s = st.states[p.claimant]; const big = S.bigEnough();
      return { title: 'The line is extinct', text: `No heir of the House of ${st.me.house} remains. By marriage, ${s.full} claims everything.${big ? ' But your state is big enough for the estates to choose.' : ' Your state is too small to resist the claim.'}`,
        choices: big ? [
          { label: 'The estates elect a new house', hint: 'A native noble house. Legitimacy 40, stability -10.', do: () => { newHouse(pick(SURNAMES).replace(/^von /, ''), 40); st.me.stability -= 10; hist('the estates elected a new house'); log('court', `The estates elect the House of ${st.me.house}.`, 'court'); } },
          { label: `Accept a union as junior partner of ${s.name}`, hint: 'Their ruler becomes yours; you survive as a junior partner.', do: () => { setOverlord(p.claimant, 'junior'); newHouse(s.house, 60); } },
        ] : [
          { label: 'Accept the inheritance', hint: 'GAME OVER: inherited by another state.', do: () => { for (const pr of S.mine()) pr.owner = p.claimant; S.dirty = true; gameOver('inherited', `With the House of ${st.me.house} extinct, ${s.full} inherited your lands in ${st.year}.`); } },
          { label: 'Plead for a union as junior partner', hint: 'Possible only if they like you (relations 0+).', ok: s.rel >= 0, do: () => { setOverlord(p.claimant, 'junior'); newHouse(s.house, 55); } },
        ] }; },
    cousin: () => ({ title: 'A distant cousin', text: `No direct heir remains, but a distant cousin of the House of ${st.me.house} is found.`, choices: [{ label: 'Crown the cousin', hint: 'Legitimacy -25.', do: () => { const h = st.me.house; newHouse(h, Math.max(20, st.me.legit - 25)); } }] }),
    hussites: () => ({ title: 'The Hussite raids', text: 'Hussite armies from Bohemia burn their way west. Wagon-forts and flails; the knights cannot stop them.', choices: [
      { label: `Join the imperial crusade (${Math.round(30 * cs())})`, hint: 'Pay; prestige +10.', ok: S.canAfford(30 * cs()), do: () => { S.spend(30 * cs()); st.me.prestige += 10; } },
      { label: `Fortify the towns (${Math.round(20 * cs())})`, hint: 'Pay; your lands are spared.', ok: S.canAfford(20 * cs()), do: () => S.spend(20 * cs()) },
      { label: 'Endure', hint: 'Some provinces lose development and people.', do: () => { S.mine().forEach(p => { if (R() < 0.5) { p.dev = Math.max(1, p.dev - 1); p.pop *= 0.9; } }); } }] }),
    reform: () => ({ title: 'The Imperial Reform', text: 'At Worms the Emperor proclaims the Eternal Public Peace and asks every estate for the Common Penny.', choices: [
      { label: `Pay the Common Penny (${Math.round(40 * cs())})`, hint: 'Austria +20 relations, stability +5, prestige +5.', ok: S.canAfford(40 * cs()), do: () => { S.spend(40 * cs()); st.states.aut.rel += 20; st.me.stability += 5; st.me.prestige += 5; } },
      { label: 'Refuse', hint: 'Austria -15 relations, prestige -5.', do: () => { st.states.aut.rel -= 15; st.me.prestige -= 5; } }] }),
    reformation: () => ({ title: 'The Reformation', text: 'Luther’s teaching sweeps the land. Your preachers, your peasants and your neighbours are choosing sides.', choices: [
      { label: 'Turn Lutheran', hint: `Seize church lands: +${Math.round(60 * cs())} treasury, stability -10. Catholic powers -25, Protestant +20.`, do: () => { st.me.treasury += 60 * cs(); st.me.stability -= 10; st.me.faith = 'protestant'; faithRel(-25, 20); } },
      { label: 'Stay Catholic', hint: 'Stability +5. Austria and the church princes +20.', do: () => { st.me.faith = 'catholic'; st.me.stability += 5; faithRel(20, -10); } },
      { label: 'Tolerate both', hint: 'Stability -5, nobody is pleased or angered.', do: () => { st.me.faith = 'mixed'; st.me.stability -= 5; } }] }),
    thirty: () => ({ title: 'The Thirty Years’ War', text: 'Bohemia has thrown imperial councillors from a window. Armies are gathering, and they will feed on whoever lies in their path for a generation.', choices: [
      { label: 'Join the Protestant Union', hint: 'Protestant powers +20; Catholic -20. Your army will matter.', do: () => { st.me.faith = st.me.faith === 'catholic' ? 'protestant' : st.me.faith; faithRel(-20, 20); } },
      { label: 'Join the Catholic League', hint: 'Austria and Bavaria +20; Protestant -20.', do: () => { faithRel(20, -20); } },
      { label: `Armed neutrality (${Math.round(50 * cs())})`, hint: 'Pay; armies ravage your lands less.', ok: S.canAfford(50 * cs()), do: () => { S.spend(50 * cs()); st.me.faith = 'neutral'; } }] }),
    westphalia: () => ({ title: 'The Peace of Westphalia', text: 'The war is over. Every prince of the Empire now holds the right to make treaties of his own.', choices: [{ label: 'Rebuild', hint: 'Prestige +10, stability +10.', do: () => { st.me.prestige += 10; st.me.stability += 10; } }] }),
    reunions: () => ({ title: 'The French Reunions', text: 'French lawyers find that your border lands "belonged" to France centuries ago. French dragoons follow the lawyers.', choices: [
      { label: 'Cede a border province', hint: 'Lose land, keep the peace.', do: () => { const bp = S.border(st.player, 'fra')[0] || S.mine().filter(x => x.id !== W().capital)[0]; if (bp) { bp.owner = 'fra'; S.dirty = true; } else st.me.prestige -= 15; } },
      { label: 'Resist', hint: 'War with France.', do: () => startWar('fra', 'them', 'reunions') },
      { label: 'Seek Habsburg protection', hint: 'Become a protectorate of Austria.', ok: st.states.aut.alive && !st.me.overlord, do: () => setOverlord('aut', 'protectorate') }] }),
    revolutionwar: () => ({ title: 'The Revolution marches', text: 'The French Republic sends its citizen armies across the Rhine.', choices: [
      { label: 'Join the coalition', hint: 'War with France; Austria +20.', do: () => { st.states.aut.rel += 20; startWar('fra', 'me', 'coalition'); } },
      { label: `Buy neutrality (${Math.round(60 * cs())})`, hint: 'Pay France.', ok: S.canAfford(60 * cs()), do: () => { S.spend(60 * cs()); st.states.fra.rel += 20; } },
      { label: 'Side with France', hint: 'France +30, Austria -30.', do: () => { st.states.fra.rel += 30; st.states.aut.rel -= 30; } }] }),
    mediatisation: () => { const n = S.mine().length, prot = st.me.overlord && st.states[st.me.overlord.id].major;
      if (n >= 6) return { title: 'The great mediatisation', text: 'Napoleon redraws the Empire: church lands and small states vanish into their neighbours. Your state is large enough to be rewarded.', choices: [
        { label: 'Ally with France', hint: 'Elevated to Grand Duchy. France +30.', do: () => { st.me.titleRank = 'Grand Duke'; st.me.prestige += 15; st.states.fra.rel += 30; } },
        { label: 'Stay loyal to Austria', hint: 'Prestige +5, France -20.', do: () => { st.me.prestige += 5; st.states.fra.rel -= 20; } }] };
      return { title: 'The great mediatisation', text: `Napoleon redraws the Empire: over a hundred small states are being swallowed by their neighbours. Yours (${n} province${n > 1 ? 's' : ''}) is on the list.${prot ? ' Your overlord may shield you.' : ''}`, choices: [
        { label: 'Join the Confederation of the Rhine', hint: 'Survive as a protectorate of France.', ok: st.states.fra.alive, do: () => { setOverlord('fra', 'protectorate'); st.me.titleRank = st.me.titleRank === 'Count' ? 'Prince' : st.me.titleRank; } },
        ...(prot ? [{ label: 'Trust your overlord', hint: '70% chance they shield you; otherwise you are absorbed.', do: () => { if (R() < 0.7) { st.me.prestige -= 5; } else { gameOver('mediatised', `Mediatised in ${st.year}: your house kept its castles but lost its state.`); } } }] : []),
        { label: 'Accept mediatisation', hint: 'GAME OVER: absorbed by a neighbour.', do: () => gameOver('mediatised', `Mediatised in ${st.year}: your house kept its castles but lost its state.`) },
        { label: 'Resist', hint: 'War with France.', do: () => startWar('fra', 'them', 'mediatisation') }] }; },
    empireEnd: () => ({ title: 'The end of the Holy Roman Empire', text: 'Francis II lays down the imperial crown. After a thousand years, the Empire is gone. You answer to no emperor now.', choices: [{ label: 'So be it', hint: 'Prestige +5.', do: () => { st.me.prestige += 5; } }] }),
    congress: () => ({ title: 'The Congress of Vienna', text: 'Napoleon is beaten. The powers redraw Europe and found the German Confederation.', choices: [{ label: 'Join the German Confederation', hint: st.me.overlord && st.me.overlord.id === 'fra' ? 'Your French overlordship ends.' : 'A seat at the Diet in Frankfurt.', do: () => { if (st.me.overlord && st.me.overlord.id === 'fra') st.me.overlord = null; st.me.prestige += 5; } }] }),
    y1848: () => ({ title: 'The Revolutions of 1848', text: 'Barricades in the capital. Students, workers and lawyers demand a constitution.', choices: [
      { label: 'Grant a constitution', hint: 'Stability +5, unrest -25, legitimacy -10.', do: () => { st.me.stability += 5; st.me.unrest -= 25; st.me.legit -= 10; st.me.constitution = true; } },
      { label: 'Repress', hint: S.covers('peace') && st.me.forces.some(f => f.bns.some(b => UNIT[b.t].cat === 'pol')) ? 'Your police can handle it: unrest -30.' : 'Without police under the interior: unrest +15 and the army grumbles.', do: () => { if (S.covers('peace') && st.me.forces.some(f => f.bns.some(b => UNIT[b.t].cat === 'pol'))) st.me.unrest -= 30; else { st.me.unrest += 15; st.me.forces.forEach(f => { f.loyalty -= 15; }); } } }] }),
    y1866: () => { const ch = { prussia: 'Side with Prussia', austria: 'Side with Austria', neutral: 'Stay neutral' }; const big = S.mine().length >= 8;
      const fate = (risk) => () => { if (!big && !st.me.overlord && R() < risk) queue('annexDemand'); };
      return { title: 'The Brothers’ War', text: 'Prussia and Austria fight for mastery of Germany. Small states that choose wrongly may not survive the peace.', choices: [
        { label: ch.prussia, hint: 'Prussia +30. Safe if Prussia wins.', do: () => { st.states.bra.rel += 30; st.me.prestige += 3; } },
        { label: ch.austria, hint: 'Austria +30. Risky: 60% chance Prussia then demands your annexation.', do: fate(0.6) },
        { label: ch.neutral, hint: '25% chance Prussia demands your annexation anyway.', do: fate(0.25) }] }; },
    annexDemand: () => ({ title: 'Prussia demands annexation', text: 'Berlin announces that your state "has ceased to exist". Prussian columns are on the road.', choices: [
      { label: 'Accept a place as junior partner', hint: 'Survive inside the Prussian system.', do: () => setOverlord('bra', 'junior') },
      { label: 'Fight', hint: 'War with Prussia.', do: () => startWar('bra', 'them', 'annexation') },
      { label: 'Submit', hint: 'GAME OVER: annexed.', do: () => gameOver('annexed', `Annexed by Prussia in ${st.year}.`) }] }),
    y1871: () => { const lead = S.mine().length >= 14 && S.landPower() > S.aiPower('bra');
      const outside = lonOf() < 6.8 || S.mine().length >= 8 || st.me.alliances.some(a => st.states[a].foreign);
      return { title: 'A German Empire', text: `In the Hall of Mirrors at Versailles the King of Prussia is proclaimed German Emperor. The remaining German states are expected to join.${outside ? ' Your position lets you stay outside, like Luxembourg.' : ''}`, choices: [
        { label: 'Join as an autonomous monarchy', hint: 'Like Bavaria or Saxony: survive inside the Empire with your own court.', ok: !st.me.overlord || st.me.overlord.id === 'bra', do: () => setOverlord('bra', 'autonomous') },
        { label: 'Stay outside', hint: outside ? 'Recognised as neutral and sovereign.' : 'Prussia will not like it: 50% chance of an annexation demand.', do: () => { if (!outside && R() < 0.5) queue('annexDemand'); else st.me.prestige += 5; } },
        ...(lead ? [{ label: 'Lead Germany yourself', hint: 'You are the strongest German state.', do: () => { st.me.titleRank = 'King'; st.me.prestige += 40; for (const s of Object.values(st.states)) if (s.vassalOf === 'bra') s.vassalOf = st.player; } }] : [])] }; },
    y1914: () => { const inEmp = st.me.overlord && st.me.overlord.id === 'bra'; const west = lonOf() < 8.5;
      if (inEmp) return { title: 'The Great War', text: 'The Empire mobilises. Your regiments are called to the front.', choices: [{ label: 'Send the regiments', hint: 'Heavy losses; your state is safe at home.', do: () => { st.me.forces.forEach(f => f.bns.forEach(b => { b.men *= 0.6; })); S.mine().forEach(p => { p.pop *= 0.96; }); } }] };
      return { title: 'The Great War', text: `Europe goes to war.${west ? ' Your neutrality stands in the way of the German march to the west.' : ''}`, choices: [
        { label: 'Declare neutrality', hint: west && S.defence() < S.aiPower('bra') * 0.5 ? 'You will likely be occupied until 1918 (income halved) but you survive.' : 'Pay to keep the war away.', do: () => { if (west && S.defence() < S.aiPower('bra') * 0.5) { st.me.occupied = 1918; log('war', 'German troops occupy your lands.', 'year', true); } } },
        { label: 'Join the Central Powers', hint: 'Losses at the front; Germany +30.', do: () => { st.states.bra.rel += 30; st.me.forces.forEach(f => f.bns.forEach(b => { b.men *= 0.7; })); } },
        { label: 'Join the Entente', hint: 'War with Germany.', do: () => startWar('bra', 'me', 'great war') }] }; },
    y1918: () => { const inEmp = st.me.overlord && st.me.overlord.id === 'bra' && st.me.overlord.type === 'autonomous';
      const ch = [
        { label: 'Become a republic', hint: 'The house steps down; the state goes on. No more succession crises.', do: () => { st.me.republic = true; electPresident(); st.me.legit = 60; } },
        { label: 'Keep the monarchy, under a constitution', hint: st.me.stability > 45 ? 'Your stability can carry it.' : 'Stability too low: 50% chance of a forced republic anyway.', do: () => { if (st.me.stability <= 45 && R() < 0.5) { st.me.republic = true; electPresident(); log('court', 'Revolution! The monarchy falls.', 'court', true); } } }];
      if (inEmp) ch.push({ label: 'Leave the Reich, like Liechtenstein', hint: S.mine().length <= 4 ? 'Small enough to slip away: independence.' : '35% chance; otherwise stay inside.', do: () => { if (S.mine().length <= 4 || R() < 0.35) { st.me.overlord = null; st.me.prestige += 10; log('diplo', 'You leave the German Reich. Independence!', 'diplomacy', true); } } });
      return { title: 'The end of the old order', text: 'The war is lost. Kings and princes are falling across Germany.', choices: ch }; },
    y1934: () => { const inEmp = st.me.overlord && st.me.overlord.id === 'bra';
      if (inEmp) return { title: 'Gleichschaltung', text: 'The new regime in Berlin abolishes the governments of the German states.', choices: [{ label: 'Endure', hint: 'Self-government suspended until 1945; income -60%.', do: () => { st.me.suspended = 1945; } }] };
      return { title: 'Dark times next door', text: 'A dictatorship rules in Berlin and is rearming.', choices: [
        { label: 'Seek guarantees from France and Britain', hint: 'France +20.', do: () => { st.states.fra.rel += 20; } }, { label: 'Keep quiet', do: () => {} }] }; },
    y1940: () => { const inEmp = st.me.overlord && st.me.overlord.id === 'bra'; if (inEmp) return { title: 'The Second World War', text: 'Your sons are conscripted into the Wehrmacht.', choices: [{ label: 'Endure', hint: 'Heavy losses.', do: () => { S.mine().forEach(p => { p.pop *= 0.92; }); st.me.forces.forEach(f => f.bns.forEach(b => { b.men *= 0.5; })); } }] };
      const nb = S.neighbours(st.player).includes('bra'), strong = S.defence() > S.aiPower('bra') * 0.6;
      return { title: 'Invasion', text: nb && !strong ? 'German armour crosses the border at dawn.' : 'War again. This time the storm passes you by.', choices: nb && !strong ? [
        { label: 'Government in exile', hint: 'Occupied until 1944; you survive and return.', do: () => { st.me.occupied = 1944; st.me.prestige += 5; } },
        { label: 'Fight to the last', hint: 'War with Germany.', do: () => startWar('bra', 'them', 'invasion') }] : [{ label: 'Stay neutral', do: () => {} }] }; },
    y1945: () => ({ title: 'Year Zero', text: 'The war in Europe is over. What is left must be rebuilt.', choices: [{ label: 'Rebuild', hint: st.me.suspended ? 'Your self-government returns as a federal state.' : 'Stability +10.', do: () => { st.me.suspended = 0; st.me.stability += 10; st.me.occupied = 0; } }] }),
    y1957: () => ({ title: 'The Treaties of Rome', text: 'Six states found a European Economic Community.', choices: [
      { label: 'Join Europe', hint: 'Trade +10%, prestige +10.', ok: !(st.me.overlord && st.me.overlord.type === 'autonomous'), do: () => { st.me.ec = true; st.me.prestige += 10; } },
      { label: 'Stay a neutral microstate', hint: 'Like Liechtenstein: no change.', do: () => {} }] }),
    decolonize: p => { const s = SITE[p.site]; const c = st.me.colonies.find(x => x.site === p.site); return { title: 'A call for independence', text: `${s.name} demands independence.`, choices: [
      { label: 'Let it go in friendship', hint: c && c.stage >= 2 ? 'It stays associated: becomes a vassal state.' : 'It leaves.', do: () => { if (!c) return; if (c.stage >= 2) { c.stage = 4; c.unrest = 20; } else { st.me.colonies = st.me.colonies.filter(x => x !== c); st.sitesTaken[p.site] = 'independent'; } } },
      { label: 'Hold on', hint: 'Unrest +30 there; it may break away by force.', do: () => { if (c) c.unrest += 30; } }] }; },
  };
  function faithRel(cath, prot) {
    for (const id of ['aut', 'bav', 'col', 'mai', 'tri', 'wur', 'sal']) if (st.states[id]) st.states[id].rel += cath;
    for (const id of ['sax', 'hes', 'bra', 'wue', 'pal', 'den', 'mec', 'pom']) if (st.states[id] && id !== st.player) st.states[id].rel += prot;
  }
  S.eventView = function (ev) { return EV[ev.id](ev.p); };
  S.choose = function (k) {
    const ev = st.pending[0]; if (!ev) return; const view = EV[ev.id](ev.p); const c = view.choices[k];
    if (!c || c.ok === false) return;
    st.pending.shift(); c.do(); st.me.stability = clamp(st.me.stability, 0, 100); st.me.unrest = clamp(st.me.unrest, 0, 100);
    hist(`${view.title}: ${c.label}`);
  };
  S.score = function () {
    const me = st.me; const sov = st.over && st.over.reason !== 'survived' ? 0 : !me.overlord ? 100 : { protectorate: 60, junior: 40, autonomous: 25 }[me.overlord.type];
    return Math.round((st.year - st.startYear) + S.mine().length * 5 + me.prestige / 2 + me.colonies.length * 8 + me.inventions.length * 2 + sov);
  };
  S.set = s => { st = s; S.st = s; };
  S.get = () => st;
  return S;
})();

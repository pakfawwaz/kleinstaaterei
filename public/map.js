// PROTOTYPE - NOT FOR PRODUCTION
// Question: Is surviving as a small state, through marriage, patrons and armies that can turn on you, tense and readable over centuries of one-year turns?
// Date: 2026-12-10
// The Empire map: a natural map generated from real coasts, rivers and mountains, with provinces
// grown outward from seeds so their borders follow rivers and ridges. Plus the overseas chart.
'use strict';

const MAP = (() => {
  const K = 76.3, COSL = 0.633, CELL = 3, S = 2; // px per degree of latitude, lon shrink, cell size, render scale
  const WW = Math.round((MAP_BOUNDS.lon1 - MAP_BOUNDS.lon0) * COSL * K), WH = Math.round((MAP_BOUNDS.lat1 - MAP_BOUNDS.lat0) * K);
  const GW = Math.ceil(WW / CELL), GH = Math.ceil(WH / CELL);
  const proj = (lon, lat) => [(lon - MAP_BOUNDS.lon0) * COSL * K, (MAP_BOUNDS.lat1 - lat) * K];
  // world chart
  const CW = 1440, CH = 560;
  const wproj = (lon, lat) => [(lon + 180) / 360 * CW, (80 - lat) / 140 * CH];

  let prng;
  function mkrng(s) {
    let a = s | 0;
    return () => { a = (a + 0x6D2B79F5) | 0; let t = Math.imul(a ^ (a >>> 15), a | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
  }
  function hash(i, j, k = 0) { let h = (i * 374761393 + j * 668265263 + k * 2147483647) | 0; h = Math.imul(h ^ (h >>> 13), 1274126177); return ((h ^ (h >>> 16)) >>> 0) / 4294967296; }
  function vnoise(x, y, k) { // value noise
    const xi = Math.floor(x), yi = Math.floor(y), fx = x - xi, fy = y - yi;
    const s = t => t * t * (3 - 2 * t);
    const a = hash(xi, yi, k), b = hash(xi + 1, yi, k), c = hash(xi, yi + 1, k), d = hash(xi + 1, yi + 1, k);
    return a + (b - a) * s(fx) + (c - a) * s(fy) + (a - b - c + d) * s(fx) * s(fy);
  }
  function fbm(x, y, k) { return vnoise(x, y, k) * 0.55 + vnoise(x * 2.1, y * 2.1, k + 7) * 0.3 + vnoise(x * 4.3, y * 4.3, k + 13) * 0.15; }
  function inPoly(x, y, pts) {
    let inside = false;
    for (let i = 0, j = pts.length - 1; i < pts.length; j = i++) {
      const [xi, yi] = pts[i], [xj, yj] = pts[j];
      if ((yi > y) !== (yj > y) && x < (xj - xi) * (y - yi) / (yj - yi) + xi) inside = !inside;
    }
    return inside;
  }

  const M = { WW, WH, GW, GH, CELL, S, CW, CH, proj, wproj, provinces: [], built: false };
  let seaPolys, islandPolys, riverPolys, realmPoly, hrePoly;

  M.build = function (seed) {
    prng = mkrng(seed * 9301 + 49297);
    seaPolys = SEAS.map(s => s.pts.map(p => proj(p[0], p[1])));
    islandPolys = ISLANDS.map(pts => pts.map(p => proj(p[0], p[1])));
    riverPolys = RIVERS.map(r => r.pts.map(p => proj(p[0], p[1])));
    realmPoly = PLAY_BORDER.map(p => proj(p[0], p[1])); hrePoly = HRE_BORDER.map(p => proj(p[0], p[1]));
    const N = GW * GH;
    const land = new Uint8Array(N), mount = new Float32Array(N), river = new Uint8Array(N), forest = new Uint8Array(N);
    for (let j = 0; j < GH; j++) for (let i = 0; i < GW; i++) {
      const x = (i + 0.5) * CELL, y = (j + 0.5) * CELL;
      let sea = seaPolys.some(p => inPoly(x, y, p));
      if (sea && islandPolys.some(p => inPoly(x, y, p))) sea = false;
      const c = j * GW + i;
      land[c] = sea ? 0 : (inPoly(x, y, realmPoly) ? 1 : 2); // 2: land outside the Empire
      let h = 0;
      for (const m of MOUNTAINS) {
        const [mx, my] = proj(m[0], m[1]); const r = m[2] * K;
        const d = Math.hypot(x - mx, (y - my) * 1.2) / r;
        if (d < 1.4) h = Math.max(h, m[3] * (1 - d / 1.4) * (0.7 + 0.6 * fbm(x / 30, y / 30, 3)));
      }
      mount[c] = h;
      forest[c] = h < 0.4 && fbm(x / 55, y / 55, 11) > 0.58 ? 1 : 0;
    }
    // rasterise rivers
    for (const pts of riverPolys) for (let k = 0; k < pts.length - 1; k++) {
      const [x1, y1] = pts[k], [x2, y2] = pts[k + 1];
      const n = Math.ceil(Math.hypot(x2 - x1, y2 - y1) / (CELL * 0.5));
      for (let t = 0; t <= n; t++) {
        const x = x1 + (x2 - x1) * t / n, y = y1 + (y2 - y1) * t / n;
        const i = Math.floor(x / CELL), j = Math.floor(y / CELL);
        if (i >= 0 && j >= 0 && i < GW && j < GH) river[j * GW + i] = 1;
      }
    }
    // seeds: capitals of named states first, then darts
    const seeds = [], forced = {};
    const landAt = (x, y) => { const i = Math.floor(x / CELL), j = Math.floor(y / CELL); return i >= 0 && j >= 0 && i < GW && j < GH && land[j * GW + i] === 1 && !river[j * GW + i]; };
    for (const s of STATES) {
      if (s.offmap) continue;
      let [x, y] = proj(s.lon, s.lat), tries = 0;
      while (!landAt(x, y) && tries < 200) { x += (prng() - 0.5) * 12; y += (prng() - 0.5) * 12; tries++; }
      forced[s.id] = seeds.length; seeds.push([x, y]);
    }
    const target = tune.provinceTarget;
    let landN = 0; for (let c = 0; c < N; c++) if (land[c] === 1) landN++;
    let spacing = Math.sqrt(landN * CELL * CELL / target) * 0.92, best = null;
    for (let iter = 0; iter < 8; iter++) {
      const r = mkrng(seed + iter * 17), pts = seeds.slice();
      for (let k = 0; k < 9000; k++) {
        const x = r() * WW, y = r() * WH;
        if (!landAt(x, y)) continue;
        let ok = true;
        for (const p of pts) { if ((p[0] - x) ** 2 + (p[1] - y) ** 2 < spacing * spacing) { ok = false; break; } }
        if (ok) pts.push([x, y]);
      }
      if (!best || Math.abs(pts.length - target) < Math.abs(best.length - target)) best = pts;
      if (Math.abs(pts.length - target) <= 3) break;
      spacing *= Math.sqrt(pts.length / target);
    }
    // grow provinces: multi-source Dijkstra over cells; rivers and ridges are expensive to cross
    const dist = new Float64Array(N).fill(Infinity), owner = new Int16Array(N).fill(-1);
    const heap = []; // [d, c]
    const push = (d, c) => { heap.push([d, c]); let i = heap.length - 1; while (i > 0) { const p = (i - 1) >> 1; if (heap[p][0] <= heap[i][0]) break; [heap[p], heap[i]] = [heap[i], heap[p]]; i = p; } };
    const pop = () => { const top = heap[0], last = heap.pop(); if (heap.length) { heap[0] = last; let i = 0; for (;;) { const l = 2 * i + 1, r = l + 1; let m = i; if (l < heap.length && heap[l][0] < heap[m][0]) m = l; if (r < heap.length && heap[r][0] < heap[m][0]) m = r; if (m === i) break; [heap[m], heap[i]] = [heap[i], heap[m]]; i = m; } } return top; };
    best.forEach((p, k) => { const c = Math.floor(p[1] / CELL) * GW + Math.floor(p[0] / CELL); if (land[c] === 1 && dist[c] > 0) { dist[c] = 0; owner[c] = k; push(0, c); } });
    const rc = tune.riverBorderCost, mc = tune.mountainBorderCost;
    while (heap.length) {
      const [d, c] = pop(); if (d > dist[c]) continue;
      const i = c % GW, j = (c / GW) | 0;
      for (const [di, dj] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) {
        const ni = i + di, nj = j + dj; if (ni < 0 || nj < 0 || ni >= GW || nj >= GH) continue;
        const n = nj * GW + ni; if (land[n] !== 1) continue;
        const step = 1 + fbm(ni / 9, nj / 9, 5) * 0.9 + (river[n] && !river[c] ? rc : 0) + mount[n] * mc * (mount[n] > mount[c] ? 1.5 : 0.5);
        const nd = d + step;
        if (nd < dist[n]) { dist[n] = nd; owner[n] = owner[c]; push(nd, n); }
      }
    }
    // provinces
    const P = best.map((p, k) => ({ id: k, seedX: p[0], seedY: p[1], cells: 0, sx: 0, sy: 0, coastal: false, riv: 0, mnt: 0, nb: new Set() }));
    for (let c = 0; c < N; c++) {
      const o = owner[c]; if (o < 0) continue;
      const pr = P[o]; const i = c % GW, j = (c / GW) | 0;
      pr.cells++; pr.sx += i; pr.sy += j; pr.riv += river[c]; pr.mnt += mount[c];
      for (const [di, dj] of [[1, 0], [0, 1], [-1, 0], [0, -1]]) {
        const ni = i + di, nj = j + dj; if (ni < 0 || nj < 0 || ni >= GW || nj >= GH) continue;
        const n = nj * GW + ni;
        if (!land[n]) pr.coastal = true; else if (land[n] === 2) continue; else if (owner[n] !== o && owner[n] >= 0) pr.nb.add(owner[n]);
      }
    }
    // a province whose only sea is a lake-sized sliver is still coastal: fine. Label point: the cell nearest the centroid.
    for (const pr of P) {
      if (!pr.cells) continue;
      const cx = pr.sx / pr.cells, cy = pr.sy / pr.cells; let bestD = Infinity, bc = 0;
      for (let c = 0; c < N; c++) if (owner[c] === pr.id) { const d = (c % GW - cx) ** 2 + (((c / GW) | 0) - cy) ** 2; if (d < bestD) { bestD = d; bc = c; } }
      pr.cx = (bc % GW + 0.5) * CELL; pr.cy = (((bc / GW) | 0) + 0.5) * CELL;
      pr.mnt /= pr.cells; pr.nb = [...pr.nb];
      const lon = MAP_BOUNDS.lon0 + pr.cx / (COSL * K), lat = MAP_BOUNDS.lat1 - pr.cy / K;
      pr.lon = lon; pr.lat = lat;
      // resources
      const res = [];
      for (const [r, rl, rt, rr] of RESOURCE_SPOTS) if (Math.hypot((lon - rl) * COSL, lat - rt) < rr && !res.includes(r)) res.push(r);
      if (pr.riv > 6 && lat < 50.6 && pr.mnt < 0.3 && res.length < 2) res.push('wine');
      if (pr.mnt > 0.35 && res.length < 2) res.push('timber');
      if (!res.length) res.push(lat > 51.3 || (lon > 13.5 && lat > 49.5) ? 'grain' : (hash(pr.id, 3) > 0.5 ? 'grain' : 'timber'));
      pr.res = res.slice(0, 2);
    }
    M.provinces = P.filter(p => p.cells > 0);
    // re-index ids compactly
    const remap = new Map(); M.provinces.forEach((p, k) => remap.set(p.id, k));
    M.provinces.forEach(p => { p.id = remap.get(p.id); p.nb = p.nb.filter(n => remap.has(n)).map(n => remap.get(n)); });
    for (let c = 0; c < N; c++) owner[c] = owner[c] >= 0 && remap.has(owner[c]) ? remap.get(owner[c]) : -1;
    M.forced = {}; for (const k in forced) M.forced[k] = remap.get(forced[k]);
    M.owner = owner; M.land = land; M.mount = mount; M.river = river; M.forest = forest;
    buildSegments();
    M.built = true; M.styleBuilt = -1;
  };

  // Province edges, with each grid vertex nudged so lines look drawn by hand.
  function vtx(i, j) {
    const w = tune.borderWobble;
    return [i * CELL + (hash(i, j, 21) - 0.5) * 2 * w, j * CELL + (hash(i, j, 22) - 0.5) * 2 * w];
  }
  function buildSegments() {
    const segs = []; const o = M.owner;
    for (let j = 0; j < GH; j++) for (let i = 0; i < GW; i++) {
      const a = o[j * GW + i];
      if (i + 1 < GW) { const b = o[j * GW + i + 1]; if (a !== b && (a >= 0 || b >= 0)) segs.push([a, b, vtx(i + 1, j), vtx(i + 1, j + 1), M.land[j * GW + i] && M.land[j * GW + i + 1]]); }
      if (j + 1 < GH) { const b = o[(j + 1) * GW + i]; if (a !== b && (a >= 0 || b >= 0)) segs.push([a, b, vtx(i, j + 1), vtx(i + 1, j + 1), M.land[j * GW + i] && M.land[(j + 1) * GW + i]]); }
    }
    M.segs = segs;
    M.paths = M.provinces.map(() => new Path2D());
    for (const [a, b, p, q] of segs) for (const id of [a, b]) if (id >= 0) { M.paths[id].moveTo(p[0], p[1]); M.paths[id].lineTo(q[0], q[1]); }
  }

  M.provAt = function (wx, wy) {
    const i = Math.floor(wx / CELL), j = Math.floor(wy / CELL);
    if (i < 0 || j < 0 || i >= GW || j >= GH) return -1;
    return M.owner[j * GW + i];
  };

  // ---- Styles: the map ages with the era ----
  const STYLES = [
    { name: 'Illuminated parchment', bg: '#e9d9ae', bg2: '#d9c48f', sea: '#9db5a3', ink: '#3b2a1a', fillA: 0.5, stateW: 2.4, provW: 0.8, river: '#4d7387', riverW: 1.6, font: '"Palatino Linotype", "Book Antiqua", Georgia, serif' },
    { name: 'Engraved copperplate atlas', bg: '#efe6cc', bg2: '#e2d5b2', sea: '#cbd4c4', ink: '#2c241c', fillA: 0.36, stateW: 1.8, provW: 0.6, river: '#3d4f5a', riverW: 1.1, font: 'Georgia, "Times New Roman", serif' },
    { name: 'Coloured lithograph', bg: '#ede2c6', bg2: '#e0d2b0', sea: '#a8c2cf', ink: '#2a2622', fillA: 0.62, stateW: 1.9, provW: 0.6, river: '#3a6f9a', riverW: 1.3, font: 'Georgia, "Times New Roman", serif' },
    { name: 'Modern printed map', bg: '#f5f2ea', bg2: '#ece7da', sea: '#a9c9e2', ink: '#4a4a4a', fillA: 0.72, stateW: 1.4, provW: 0.45, river: '#5b93c7', riverW: 1.2, font: '"Segoe UI", Arial, sans-serif' },
  ];
  M.STYLES = STYLES;
  const mk = (w, h) => { const c = document.createElement('canvas'); c.width = w; c.height = h; return c; };
  let baseC, terrC, fillC, bordC, chartC = [];

  function polyPath(ctx, pts, s = 1) { ctx.beginPath(); pts.forEach((p, k) => k ? ctx.lineTo(p[0] * s, p[1] * s) : ctx.moveTo(p[0] * s, p[1] * s)); ctx.closePath(); }
  function smoothLine(ctx, pts, s) {
    ctx.beginPath(); ctx.moveTo(pts[0][0] * s, pts[0][1] * s);
    for (let k = 1; k < pts.length - 1; k++) { const mx = (pts[k][0] + pts[k + 1][0]) / 2, my = (pts[k][1] + pts[k + 1][1]) / 2; ctx.quadraticCurveTo(pts[k][0] * s, pts[k][1] * s, mx * s, my * s); }
    const l = pts[pts.length - 1]; ctx.lineTo(l[0] * s, l[1] * s);
  }
  // rivers get extra wiggle between points
  function wiggle(pts, k) {
    const out = [];
    for (let i = 0; i < pts.length - 1; i++) {
      const [x1, y1] = pts[i], [x2, y2] = pts[i + 1]; const n = Math.max(2, Math.round(Math.hypot(x2 - x1, y2 - y1) / 10));
      for (let t = 0; t < n; t++) { const f = t / n; const nx = -(y2 - y1), ny = x2 - x1, l = Math.hypot(nx, ny) || 1; const w = (vnoise(i * 3 + t * 0.7, k, 31) - 0.5) * 5; out.push([x1 + (x2 - x1) * f + nx / l * w, y1 + (y2 - y1) * f + ny / l * w]); }
    }
    out.push(pts[pts.length - 1]); return out;
  }

  function buildStyle(st) {
    const sty = STYLES[st];
    baseC = baseC || mk(WW * S, WH * S); terrC = terrC || mk(WW * S, WH * S);
    let g = baseC.getContext('2d');
    g.setTransform(1, 0, 0, 1, 0, 0); g.clearRect(0, 0, baseC.width, baseC.height);
    g.fillStyle = sty.bg; g.fillRect(0, 0, baseC.width, baseC.height);
    // parchment / paper mottling
    const r = mkrng(77 + st);
    for (let k = 0; k < (st === 3 ? 60 : 420); k++) {
      const x = r() * baseC.width, y = r() * baseC.height, rad = 20 + r() * 120;
      const gr = g.createRadialGradient(x, y, 0, x, y, rad); gr.addColorStop(0, sty.bg2 + (st === 3 ? '40' : '66')); gr.addColorStop(1, sty.bg2 + '00');
      g.fillStyle = gr; g.fillRect(x - rad, y - rad, rad * 2, rad * 2);
    }
    g.save(); g.scale(S, S);
    drawOutside(g, st, sty);
    // seas
    for (const p of seaPolys) { polyPath(g, p); g.fillStyle = sty.sea; g.fill(); }
    for (const p of islandPolys) { polyPath(g, p); g.fillStyle = sty.bg; g.fill(); }
    // sea texture
    g.save(); g.beginPath(); for (const p of seaPolys) { p.forEach((q, k) => k ? g.lineTo(q[0], q[1]) : g.moveTo(q[0], q[1])); g.closePath(); } g.clip();
    g.strokeStyle = sty.ink; g.lineWidth = 0.6;
    if (st === 0) { g.globalAlpha = 0.35; for (let y = 6; y < WH; y += 14) for (let x = (y % 28 ? 0 : 10); x < WW; x += 26) { g.beginPath(); g.moveTo(x, y); g.quadraticCurveTo(x + 4, y - 3, x + 8, y); g.quadraticCurveTo(x + 12, y + 3, x + 16, y); g.stroke(); } }
    if (st === 1) { g.globalAlpha = 0.22; for (let y = 0; y < WH; y += 3) { g.beginPath(); g.moveTo(0, y); g.lineTo(WW, y); g.stroke(); } }
    if (st === 2) { g.globalAlpha = 0.25; g.fillStyle = sty.ink; const rr = mkrng(5); for (let k = 0; k < 9000; k++) g.fillRect(rr() * WW, rr() * WH, 0.7, 0.7); }
    g.restore();
    // coast ink, with a second offset line (a classic map trick)
    g.strokeStyle = sty.ink; g.lineJoin = 'round';
    for (const p of [...seaPolys, ...islandPolys]) {
      polyPath(g, p); g.globalAlpha = 0.85; g.lineWidth = st === 3 ? 0.8 : 1.2; g.stroke();
      if (st < 3) { g.globalAlpha = 0.25; g.lineWidth = 4; g.stroke(); }
    }
    g.globalAlpha = 1; g.restore();

    // terrain layer: mountains, forests, rivers (drawn over the political wash)
    g = terrC.getContext('2d'); g.setTransform(1, 0, 0, 1, 0, 0); g.clearRect(0, 0, terrC.width, terrC.height); g.save(); g.scale(S, S);
    g.strokeStyle = sty.ink; g.fillStyle = sty.ink; g.lineCap = 'round';
    for (let j = 1; j < GH; j += 5) for (let i = 1 + (j % 2) * 2; i < GW; i += 4) {
      const c = j * GW + i; if (!M.land[c]) continue;
      const h = M.mount[c], x = i * CELL + (hash(i, j, 41) - 0.5) * 6, y = j * CELL + (hash(i, j, 42) - 0.5) * 6;
      if (h > 0.3 && hash(i, j, 43) < h * 1.1) drawPeak(g, x, y, 5 + h * 7, st);
      else if (M.forest[c] && hash(i, j, 44) < 0.5) drawTrees(g, x, y, st, i, j);
    }
    g.strokeStyle = sty.river; g.lineWidth = sty.riverW; g.lineJoin = 'round';
    riverPolys.forEach((p, k) => { smoothLine(g, wiggle(p, k), 1); g.globalAlpha = 0.9; g.stroke(); });
    // the Empire's own border, dashed, only on land in play (Prussia, Livonia, Venice and the Papal lands lie beyond it)
    g.save(); g.beginPath(); realmPoly.forEach((p, k) => k ? g.lineTo(p[0], p[1]) : g.moveTo(p[0], p[1])); g.closePath(); g.clip();
    g.beginPath(); g.rect(-10, -10, WW + 20, WH + 20); for (const p of seaPolys) { p.forEach((q, k) => k ? g.lineTo(q[0], q[1]) : g.moveTo(q[0], q[1])); g.closePath(); } g.clip('evenodd');
    g.beginPath(); hrePoly.forEach((p, k) => k ? g.lineTo(p[0], p[1]) : g.moveTo(p[0], p[1])); g.closePath();
    g.strokeStyle = st === 3 ? '#6a6a6a' : '#7a2a1a'; g.globalAlpha = 0.55; g.lineWidth = 1.6; g.setLineDash([7, 4]); g.stroke(); g.setLineDash([]);
    g.restore();
    g.globalAlpha = 1; g.restore();
    M.styleBuilt = st;
    chartC[st] = null;
  }
  // Lands beyond the Empire: greyed and hatched, named, but never part of the game.
  function drawOutside(g, st, sty) {
    g.save();
    g.beginPath(); g.rect(-10, -10, WW + 20, WH + 20); realmPoly.forEach((p, k) => k ? g.lineTo(p[0], p[1]) : g.moveTo(p[0], p[1])); g.closePath(); g.clip('evenodd');
    g.fillStyle = st === 3 ? 'rgba(120,120,120,0.22)' : 'rgba(90,70,50,0.2)'; g.fillRect(0, 0, WW, WH);
    g.strokeStyle = sty.ink; g.globalAlpha = st === 3 ? 0.12 : 0.18; g.lineWidth = 0.6;
    for (let k = -WH; k < WW; k += 7) { g.beginPath(); g.moveTo(k, 0); g.lineTo(k + WH, WH); g.stroke(); }
    g.globalAlpha = 0.55; g.fillStyle = sty.ink; g.textAlign = 'center'; g.textBaseline = 'middle';
    g.font = (st === 3 ? '600 ' : 'italic ') + '13px ' + sty.font;
    for (const o of OUTSIDE_LANDS) { const [x, y] = proj(o.lon, o.lat); const s = st <= 1 ? o.old : o.new; g.fillText(st === 3 ? s.toUpperCase() : s, x, y); }
    g.restore();
  }
  function drawPeak(g, x, y, s, st) {
    g.save(); g.lineWidth = st === 3 ? 0.6 : 0.8;
    if (st === 3) { g.fillStyle = 'rgba(140,110,80,0.35)'; g.beginPath(); g.moveTo(x - s, y); g.lineTo(x, y - s); g.lineTo(x + s, y); g.closePath(); g.fill(); g.restore(); return; }
    g.beginPath(); g.moveTo(x - s, y); g.quadraticCurveTo(x - s * 0.3, y - s * 0.6, x, y - s); g.quadraticCurveTo(x + s * 0.4, y - s * 0.5, x + s, y); g.stroke();
    g.globalAlpha = 0.6; // hatch the shaded side
    for (let k = 1; k < 4; k++) { const f = k / 4; g.beginPath(); g.moveTo(x + s * f * 0.9, y - s * (1 - f) * 0.9); g.lineTo(x + s * f * 0.5, y - 0.5); g.stroke(); }
    if (st === 2) { g.globalAlpha = 0.18; g.fillStyle = '#6b4a2a'; g.beginPath(); g.moveTo(x, y - s); g.lineTo(x + s, y); g.lineTo(x, y); g.closePath(); g.fill(); }
    g.restore();
  }
  function drawTrees(g, x, y, st, i, j) {
    g.save();
    for (let k = 0; k < 3; k++) {
      const tx = x + (k - 1) * 4.5 + (hash(i, j, 50 + k) - 0.5) * 2, ty = y + (k === 1 ? -2 : 0);
      if (st === 3) { g.fillStyle = 'rgba(90,140,80,0.28)'; g.beginPath(); g.arc(tx, ty - 2, 3, 0, Math.PI * 2); g.fill(); continue; }
      g.lineWidth = 0.6; g.beginPath(); g.moveTo(tx, ty); g.lineTo(tx, ty - 2); g.stroke();
      g.fillStyle = st === 2 ? 'rgba(70,110,60,0.55)' : 'rgba(60,80,40,0.35)';
      g.beginPath(); g.moveTo(tx - 2.6, ty - 2); g.lineTo(tx, ty - 7.5); g.lineTo(tx + 2.6, ty - 2); g.closePath(); g.fill(); g.stroke();
    }
    g.restore();
  }

  // Political layer: owner wash at cell resolution, smoothed, then province and state borders.
  M.renderPolitical = function (st, colorOf, stateOf, playerSet, threatSet = new Set()) {
    if (M.styleBuilt !== st) buildStyle(st);
    const sty = STYLES[st];
    fillC = fillC || mk(WW * S, WH * S); bordC = bordC || mk(WW * S, WH * S);
    const small = mk(GW, GH), sg = small.getContext('2d'), img = sg.createImageData(GW, GH);
    const cols = M.provinces.map(p => hexRgb(colorOf(p.id)));
    const a = Math.round(sty.fillA * 255);
    for (let c = 0; c < GW * GH; c++) {
      const o = M.owner[c]; if (o < 0) continue; let [r, g2, b] = cols[o], al = a;
      if (threatSet.has(o) && ((c % GW) + ((c / GW) | 0)) % 6 < 2) { r = 176; g2 = 36; b = 44; al = 215; } // threat: red hatching
      img.data[c * 4] = r; img.data[c * 4 + 1] = g2; img.data[c * 4 + 2] = b; img.data[c * 4 + 3] = al;
    }
    sg.putImageData(img, 0, 0);
    let g = fillC.getContext('2d'); g.setTransform(1, 0, 0, 1, 0, 0); g.clearRect(0, 0, fillC.width, fillC.height);
    g.imageSmoothingEnabled = true; g.drawImage(small, 0, 0, GW * CELL * S, GH * CELL * S);
    g = bordC.getContext('2d'); g.setTransform(1, 0, 0, 1, 0, 0); g.clearRect(0, 0, bordC.width, bordC.height); g.save(); g.scale(S, S);
    g.lineCap = 'round'; g.strokeStyle = sty.ink;
    const prov = new Path2D(), state = new Path2D(), mine = new Path2D(), realm = new Path2D();
    for (const [x, y, p, q, landEdge] of M.segs) {
      if (x < 0 || y < 0) { if (landEdge) { realm.moveTo(p[0], p[1]); realm.lineTo(q[0], q[1]); } continue; } // coasts are drawn by the base layer
      const sx = stateOf(x), sy = stateOf(y);
      const path = sx !== sy ? ((playerSet.has(x) || playerSet.has(y)) ? mine : state) : prov;
      path.moveTo(p[0], p[1]); path.lineTo(q[0], q[1]);
    }
    g.globalAlpha = 0.45; g.lineWidth = sty.provW; if (st < 3) g.setLineDash([1.5, 2.2]); g.stroke(prov); g.setLineDash([]);
    g.globalAlpha = 0.85; g.lineWidth = sty.stateW; g.stroke(state);
    // the Empire's own border: a broad tinted band under a firm line
    g.globalAlpha = 0.28; g.strokeStyle = st === 3 ? '#7a7a7a' : '#7a4a2a'; g.lineWidth = sty.stateW * 3.2; g.stroke(realm);
    g.globalAlpha = 0.9; g.strokeStyle = sty.ink; g.lineWidth = sty.stateW * 1.1; g.stroke(realm); g.strokeStyle = sty.ink;
    // the player's border: crimson under gold
    g.globalAlpha = 1; g.strokeStyle = '#8e1b24'; g.lineWidth = sty.stateW + 2.2; g.stroke(mine);
    g.strokeStyle = st === 3 ? '#c8a03a' : '#d9b448'; g.lineWidth = sty.stateW * 0.55; g.stroke(mine);
    g.restore();
  };

  M.draw = function (ctx, st) {
    if (M.styleBuilt !== st) buildStyle(st);
    ctx.drawImage(baseC, 0, 0, WW, WH);
    if (fillC) ctx.drawImage(fillC, 0, 0, WW, WH);
    ctx.drawImage(terrC, 0, 0, WW, WH);
    if (bordC) ctx.drawImage(bordC, 0, 0, WW, WH);
  };

  // ---- The overseas chart ----
  M.drawChart = function (ctx, st) {
    if (!chartC[st]) {
      const sty = STYLES[st], c = mk(CW * 2, CH * 2), g = c.getContext('2d'); g.scale(2, 2);
      g.fillStyle = sty.sea; g.fillRect(0, 0, CW, CH);
      if (st === 1) { g.strokeStyle = sty.ink; g.globalAlpha = 0.16; g.lineWidth = 0.5; for (let y = 0; y < CH; y += 3) { g.beginPath(); g.moveTo(0, y); g.lineTo(CW, y); g.stroke(); } g.globalAlpha = 1; }
      // rhumb lines from two compass roses (portolan style) in the old styles; graticule in the new
      g.strokeStyle = sty.ink; g.lineWidth = 0.5;
      if (st <= 1) {
        g.globalAlpha = 0.18;
        for (const [cx, cy] of [[wproj(-30, 20)[0], wproj(-30, 20)[1]], [wproj(75, -10)[0], wproj(75, -10)[1]]]) for (let k = 0; k < 32; k++) { const a = k / 32 * Math.PI * 2; g.beginPath(); g.moveTo(cx, cy); g.lineTo(cx + Math.cos(a) * 1600, cy + Math.sin(a) * 1600); g.stroke(); }
      } else { g.globalAlpha = 0.22; for (let lon = -180; lon <= 180; lon += 30) { const x = wproj(lon, 0)[0]; g.beginPath(); g.moveTo(x, 0); g.lineTo(x, CH); g.stroke(); } for (let lat = -60; lat <= 80; lat += 20) { const y = wproj(0, lat)[1]; g.beginPath(); g.moveTo(0, y); g.lineTo(CW, y); g.stroke(); } }
      g.globalAlpha = 1;
      for (const poly of WORLD.land) {
        g.beginPath(); poly.forEach((p, k) => { const [x, y] = wproj(p[0], p[1]); k ? g.lineTo(x, y) : g.moveTo(x, y); }); g.closePath();
        g.fillStyle = sty.bg; g.fill(); g.strokeStyle = sty.ink; g.lineWidth = 0.9; g.stroke();
        if (st < 3) { g.globalAlpha = 0.2; g.lineWidth = 3; g.stroke(); g.globalAlpha = 1; }
      }
      for (const poly of WORLD.water) { g.beginPath(); poly.forEach((p, k) => { const [x, y] = wproj(p[0], p[1]); k ? g.lineTo(x, y) : g.moveTo(x, y); }); g.closePath(); g.fillStyle = sty.sea; g.fill(); g.strokeStyle = sty.ink; g.lineWidth = 0.7; g.stroke(); }
      // the Empire, marked
      const [ex, ey] = wproj(10, 50.5); g.fillStyle = '#8e1b24'; g.globalAlpha = 0.5; g.beginPath(); g.ellipse(ex, ey, 9, 7, 0, 0, Math.PI * 2); g.fill(); g.globalAlpha = 1;
      chartC[st] = c;
    }
    ctx.drawImage(chartC[st], 0, 0, CW, CH);
  };

  function hexRgb(h) { const n = parseInt(h.slice(1), 16); return [(n >> 16) & 255, (n >> 8) & 255, n & 255]; }
  M.hexRgb = hexRgb; M.hash = hash; M.mkrng = mkrng;
  return M;
})();

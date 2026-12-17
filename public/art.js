// PROTOTYPE - NOT FOR PRODUCTION
// Question: Is surviving as a small state, through marriage, patrons and armies that can turn on you, tense and readable over centuries of one-year turns?
// Date: 2026-12-10
// Drawn art: coats of arms, battalion figures, ships and small icons. No emoji anywhere.
'use strict';

const ART = (() => {
  const A = {};
  const T = k => TINCT[k] || k;

  // ---- Heraldry ----
  function shieldPath(g, x, y, w, h) {
    g.beginPath(); g.moveTo(x, y); g.lineTo(x + w, y); g.lineTo(x + w, y + h * 0.55);
    g.quadraticCurveTo(x + w, y + h * 0.88, x + w / 2, y + h);
    g.quadraticCurveTo(x, y + h * 0.88, x, y + h * 0.55); g.closePath();
  }
  const CH = {
    lion: [[.30, .10], [.42, .06], [.50, .12], [.46, .18], [.52, .22], [.60, .30], [.66, .42], [.70, .55], [.78, .50], [.86, .36], [.92, .22], [.88, .18], [.84, .30], [.78, .42], [.74, .60], [.72, .75], [.80, .88], [.86, .94], [.72, .94], [.62, .80], [.56, .70], [.50, .80], [.48, .92], [.38, .94], [.44, .82], [.46, .66], [.44, .52], [.36, .50], [.24, .56], [.16, .52], [.24, .46], [.36, .42], [.34, .34], [.22, .36], [.14, .30], [.20, .26], [.32, .26], [.30, .20], [.22, .20], [.24, .14]],
  };
  const EAGLE_R = [[.50, .22], [.56, .26], [.62, .24], [.72, .16], [.82, .12], [.94, .14], [.90, .22], [.96, .26], [.88, .32], [.94, .38], [.84, .42], [.88, .48], [.76, .50], [.64, .48], [.60, .56], [.66, .66], [.72, .74], [.64, .74], [.58, .68], [.56, .78], [.62, .90], [.50, .86]];
  CH.eagle = [...EAGLE_R, ...EAGLE_R.slice(1, -1).reverse().map(([x, y]) => [1 - x, y])];
  CH.bull = [[.22, .18], [.30, .30], [.38, .26], [.62, .26], [.70, .30], [.78, .18], [.80, .30], [.72, .40], [.70, .58], [.62, .74], [.56, .84], [.44, .84], [.38, .74], [.30, .58], [.28, .40], [.20, .30]];
  function poly(g, pts, x, y, w, h) { g.beginPath(); pts.forEach(([px, py], k) => k ? g.lineTo(x + px * w, y + py * h) : g.moveTo(x + px * w, y + py * h)); g.closePath(); }
  function charge(g, c, col, x, y, w, h) {
    g.fillStyle = col; g.strokeStyle = 'rgba(20,15,10,0.85)'; g.lineWidth = Math.max(0.6, w / 50);
    const cx = x + w / 2, cy = y + h * 0.45;
    if (CH[c]) { poly(g, CH[c], x + w * 0.1, y + h * 0.08, w * 0.8, h * 0.78); g.fill(); g.stroke(); if (c === 'eagle') { g.beginPath(); g.arc(x + w * 0.47, y + h * 0.17, w * 0.05, 0, 7); g.fill(); g.stroke(); } return; }
    if (c === 'mullet') { g.beginPath(); for (let k = 0; k < 10; k++) { const r = k % 2 ? w * 0.13 : w * 0.32, a = -Math.PI / 2 + k * Math.PI / 5; g.lineTo(cx + Math.cos(a) * r, cy + Math.sin(a) * r); } g.closePath(); g.fill(); g.stroke(); return; }
    if (c === 'wheel') { g.lineWidth = w * 0.06; g.strokeStyle = col; g.beginPath(); g.arc(cx, cy, w * 0.27, 0, 7); g.stroke(); for (let k = 0; k < 6; k++) { const a = k * Math.PI / 3; g.beginPath(); g.moveTo(cx, cy); g.lineTo(cx + Math.cos(a) * w * 0.27, cy + Math.sin(a) * w * 0.27); g.stroke(); } g.beginPath(); g.arc(cx, cy, w * 0.06, 0, 7); g.fill(); return; }
    if (c === 'tower') { const tw = w * 0.42, th = h * 0.5, tx = cx - tw / 2, ty = cy - th / 2; g.beginPath(); g.moveTo(tx, ty + th); g.lineTo(tx, ty); for (let k = 0; k < 4; k++) { const sx = tx + k * tw / 3.5; g.lineTo(sx, ty - h * 0.07); g.lineTo(sx + tw / 7, ty - h * 0.07); g.lineTo(sx + tw / 7, ty); } g.lineTo(tx + tw, ty); g.lineTo(tx + tw, ty + th); g.closePath(); g.fill(); g.stroke(); g.fillStyle = 'rgba(20,15,10,0.8)'; g.beginPath(); g.moveTo(cx - tw * 0.15, ty + th); g.lineTo(cx - tw * 0.15, ty + th * 0.6); g.arc(cx, ty + th * 0.6, tw * 0.15, Math.PI, 0); g.lineTo(cx + tw * 0.15, ty + th); g.fill(); return; }
    if (c === 'fleur') {
      g.beginPath(); g.moveTo(cx, cy - h * 0.32); g.bezierCurveTo(cx + w * 0.12, cy - h * 0.18, cx + w * 0.1, cy, cx, cy + h * 0.08); g.bezierCurveTo(cx - w * 0.1, cy, cx - w * 0.12, cy - h * 0.18, cx, cy - h * 0.32); g.fill(); g.stroke();
      for (const s of [-1, 1]) { g.beginPath(); g.moveTo(cx + s * w * 0.04, cy + h * 0.02); g.bezierCurveTo(cx + s * w * 0.32, cy - h * 0.22, cx + s * w * 0.36, cy + h * 0.06, cx + s * w * 0.2, cy + h * 0.14); g.bezierCurveTo(cx + s * w * 0.26, cy + h * 0.04, cx + s * w * 0.16, cy - h * 0.04, cx + s * w * 0.04, cy + h * 0.1); g.fill(); g.stroke(); }
      g.fillRect(cx - w * 0.2, cy + h * 0.08, w * 0.4, h * 0.06); g.strokeRect(cx - w * 0.2, cy + h * 0.08, w * 0.4, h * 0.06);
      g.beginPath(); g.moveTo(cx - w * 0.06, cy + h * 0.14); g.lineTo(cx, cy + h * 0.3); g.lineTo(cx + w * 0.06, cy + h * 0.14); g.fill(); g.stroke(); return;
    }
    if (c === 'crossp') { const a = w * 0.09; g.beginPath(); g.rect(cx - a, cy - h * 0.25, a * 2, h * 0.5); g.rect(cx - w * 0.25, cy - a, w * 0.5, a * 2); g.fill(); return; }
    if (c === 'key') { g.lineWidth = w * 0.07; g.strokeStyle = col; g.beginPath(); g.arc(cx, cy - h * 0.2, w * 0.1, 0, 7); g.stroke(); g.beginPath(); g.moveTo(cx, cy - h * 0.1); g.lineTo(cx, cy + h * 0.3); g.lineTo(cx + w * 0.12, cy + h * 0.3); g.moveTo(cx, cy + h * 0.2); g.lineTo(cx + w * 0.1, cy + h * 0.2); g.stroke(); return; }
  }
  function field(g, a, x, y, w, h) {
    g.fillStyle = T(a.f); g.fillRect(x, y, w, h);
    const c2 = T(a.d2 || 'a'); g.fillStyle = c2;
    switch (a.d) {
      case 'fess': g.fillRect(x, y + h * 0.36, w, h * 0.24); break;
      case 'pale': g.fillRect(x + w * 0.36, y, w * 0.28, h); break;
      case 'chief': g.fillRect(x, y, w, h * 0.3); break;
      case 'perfess': g.fillRect(x, y + h * 0.48, w, h * 0.52); break;
      case 'perpale': g.fillRect(x + w / 2, y, w / 2, h); break;
      case 'quarterly': g.fillRect(x + w / 2, y, w / 2, h / 2); g.fillRect(x, y + h / 2, w / 2, h / 2); break;
      case 'cross': g.fillRect(x + w * 0.4, y, w * 0.2, h); g.fillRect(x, y + h * 0.36, w, h * 0.18); break;
      case 'bend': g.beginPath(); g.moveTo(x, y); g.lineTo(x + w * 0.25, y); g.lineTo(x + w, y + h * 0.75); g.lineTo(x + w, y + h); g.lineTo(x + w * 0.75, y + h); g.lineTo(x, y + h * 0.25); g.closePath(); g.fill(); break;
      case 'barry': for (let k = 1; k < 8; k += 2) g.fillRect(x, y + h * k / 8, w, h / 8); break;
      case 'bendy': g.save(); g.beginPath(); g.rect(x, y, w, h); g.clip(); for (let k = -4; k < 8; k += 2) { g.beginPath(); g.moveTo(x + k * w / 6, y); g.lineTo(x + (k + 1) * w / 6, y); g.lineTo(x + (k + 1) * w / 6 + w, y + h); g.lineTo(x + k * w / 6 + w, y + h); g.closePath(); g.fill(); } g.restore(); break;
      case 'lozengy': { const n = 5, sw = w / n, sh = h / (n + 1); for (let i = 0; i <= n; i++) for (let j = 0; j <= n + 1; j++) if ((i + j) % 2) { const cx = x + i * sw, cy = y + j * sh; g.beginPath(); g.moveTo(cx, cy - sh / 2); g.lineTo(cx + sw / 2, cy); g.lineTo(cx, cy + sh / 2); g.lineTo(cx - sw / 2, cy); g.closePath(); g.fill(); } break; }
      case 'fesschequy': { const n = 6; for (let i = 0; i < n; i++) for (let j = 0; j < 3; j++) { g.fillStyle = (i + j) % 2 ? c2 : T('a'); g.fillRect(x + i * w / n, y + h * 0.33 + j * h * 0.1, w / n + 0.5, h * 0.1 + 0.5); } break; }
    }
  }
  // Real arms: public-domain images from Wikimedia Commons, embedded as data (assets/arms.js), keyed
  // by state id. arms.img names one; until it has loaded, or for a state without one, the drawn arms show.
  const IMG = {}; A.version = 0;
  if (typeof ARMS_IMG !== 'undefined') for (const k in ARMS_IMG) {
    const im = new Image(); im.onload = () => { A.version++; if (typeof SIM !== 'undefined') SIM.dirty = true; }; im.src = ARMS_IMG[k].src; IMG[k] = im;
  }
  const realImg = a => a && a.img && IMG[a.img] && IMG[a.img].complete && IMG[a.img].naturalWidth ? IMG[a.img] : null;
  A.hasImg = a => !!realImg(a);
  // the image's own shield fills its box; keep its proportions, centred
  function fitImg(g, im, x, y, w, h) { const s = Math.min(w / im.naturalWidth, h / im.naturalHeight), iw = im.naturalWidth * s, ih = im.naturalHeight * s; g.drawImage(im, x + (w - iw) / 2, y + (h - ih) / 2, iw, ih); }
  // a quarter: the middle of the image's field, cropped to cover the cell
  function coverImg(g, im, qx, qy, qw, qh) {
    // crop: the shield's box inside the image as fractions [x0, y0, x1, y1] (church arms sit under mitre and crozier)
    const m = ARMS_IMG[Object.keys(IMG).find(k => IMG[k] === im)] || {}, c = m.crop || [0.12, 0.1, 0.88, 0.75];
    const W = im.naturalWidth, H = im.naturalHeight, sx = W * c[0], sy = H * c[1], sw = W * (c[2] - c[0]), sh = H * (c[3] - c[1]);
    const s = Math.max(qw / sw, qh / sh), cw = qw / s, chh = qh / s;
    g.drawImage(im, sx + (sw - cw) / 2, sy + (sh - chh) / 2, cw, chh, qx, qy, qw, qh);
  }
  // arms may carry quarterings: arms.q = [other arms...] (the player's inheritances)
  A.drawArms = function (g, arms, x, y, w, h, outline = '#2a1d12') {
    const q = arms.q && arms.q.length ? [arms, ...arms.q].slice(0, 4) : null;
    const single = !q && realImg(arms);
    // a plain shield image shows whole; one under mitre and crozier is drawn into our own shield outline
    if (single && !(ARMS_IMG[arms.img] || {}).crop) { fitImg(g, single, x, y, w, h); return; }
    g.save(); shieldPath(g, x, y, w, h); g.clip();
    if (single) coverImg(g, single, x, y, w, h);
    else if (!q) { field(g, arms, x, y, w, h); if (arms.c) charge(g, arms.c, T(arms.cc || 'a'), x, y, w, h); }
    else {
      const cells = q.length === 2 ? [[0, 0, 0.5, 1], [0.5, 0, 0.5, 1]] : q.length === 3 ? [[0, 0, 0.5, 0.5], [0.5, 0, 0.5, 0.5], [0, 0.5, 1, 0.5]] : [[0, 0, 0.5, 0.5], [0.5, 0, 0.5, 0.5], [0, 0.5, 0.5, 0.5], [0.5, 0.5, 0.5, 0.5]];
      q.forEach((a, k) => {
        const [fx, fy, fw, fh] = cells[k]; const qx = x + fx * w, qy = y + fy * h, qw = fw * w, qh = fh * h; g.save(); g.beginPath(); g.rect(qx, qy, qw, qh); g.clip();
        const im = realImg(a); if (im) coverImg(g, im, qx, qy, qw, qh); else { field(g, a, qx, qy, qw, qh); if (a.c) charge(g, a.c, T(a.cc || 'a'), qx + qw * 0.05, qy + qh * 0.05, qw * 0.9, qh * 0.95); }
        g.restore();
      });
      g.strokeStyle = 'rgba(30,20,10,0.6)'; g.lineWidth = Math.max(0.8, w / 40); cells.slice(0, q.length).forEach(([fx, fy, fw, fh]) => g.strokeRect(x + fx * w, y + fy * h, fw * w, fh * h));
    }
    // sheen
    const gr = g.createLinearGradient(x, y, x + w, y + h); gr.addColorStop(0, 'rgba(255,255,255,0.22)'); gr.addColorStop(0.5, 'rgba(255,255,255,0)'); gr.addColorStop(1, 'rgba(0,0,0,0.18)');
    g.fillStyle = gr; g.fillRect(x, y, w, h); g.restore();
    shieldPath(g, x, y, w, h); g.strokeStyle = outline; g.lineWidth = Math.max(1, w / 24); g.stroke();
  };
  const armsCache = new Map();
  A.armsURL = function (arms, w = 40, h = 46) {
    const key = JSON.stringify(arms) + w + "/" + A.version;
    if (!armsCache.has(key)) { const c = document.createElement('canvas'); c.width = w * 2; c.height = h * 2; const g = c.getContext('2d'); g.scale(2, 2); A.drawArms(g, arms, 1, 1, w - 2, h - 2); armsCache.set(key, c.toDataURL()); }
    return armsCache.get(key);
  };
  A.randomArms = function (r) {
    const tk = ['o', 'a', 'g', 'z', 'v', 's', 'p'], metal = ['o', 'a'], colour = ['g', 'z', 'v', 's', 'p'];
    const pick = arr => arr[Math.floor(r() * arr.length)];
    const f = r() < 0.5 ? pick(metal) : pick(colour); const other = metal.includes(f) ? pick(colour) : pick(metal);
    const ds = ['', '', 'fess', 'pale', 'chief', 'perfess', 'perpale', 'quarterly', 'cross', 'bend', 'barry', 'bendy', 'lozengy', 'fesschequy'];
    const d = pick(ds); const a = { f, d, d2: other };
    if (!d || ['chief', 'perfess', 'perpale'].includes(d) || r() < 0.3) { a.c = pick(['lion', 'eagle', 'mullet', 'tower', 'key', 'wheel', 'bull']); a.cc = d ? pick(tk.filter(t => t !== f)) : other; }
    void tk; return a;
  };

  // ---- Battalion figures ----
  const COAT = { inf: '#8e2a2a', cav: '#2d4f93', art: '#5a4630', arm: '#4f5a3a', pol: '#2f5a3e', mar: '#1f3d6b', ship: '#3b2a1a' };
  function horse(g, x, y, s, col, barded) {
    g.fillStyle = col; g.strokeStyle = '#1d1510'; g.lineWidth = s * 0.03;
    g.beginPath(); g.moveTo(x - s * 0.42, y - s * 0.38); g.quadraticCurveTo(x - s * 0.1, y - s * 0.5, x + s * 0.25, y - s * 0.42); // back
    g.lineTo(x + s * 0.38, y - s * 0.62); g.lineTo(x + s * 0.5, y - s * 0.6); g.lineTo(x + s * 0.48, y - s * 0.5); g.lineTo(x + s * 0.36, y - s * 0.36); // head
    g.lineTo(x + s * 0.3, y - s * 0.24); g.lineTo(x + s * 0.32, y); g.lineTo(x + s * 0.26, y); g.lineTo(x + s * 0.2, y - s * 0.2); // foreleg
    g.lineTo(x - s * 0.22, y - s * 0.2); g.lineTo(x - s * 0.28, y); g.lineTo(x - s * 0.34, y); g.lineTo(x - s * 0.34, y - s * 0.24); // hindleg
    g.quadraticCurveTo(x - s * 0.5, y - s * 0.3, x - s * 0.52, y - s * 0.12); g.lineTo(x - s * 0.46, y - s * 0.34); g.closePath(); g.fill(); g.stroke();
    if (barded) { g.fillStyle = '#b0242c'; g.beginPath(); g.moveTo(x - s * 0.42, y - s * 0.4); g.lineTo(x + s * 0.28, y - s * 0.42); g.lineTo(x + s * 0.26, y - s * 0.16); g.lineTo(x - s * 0.4, y - s * 0.16); g.closePath(); g.fill(); g.stroke(); g.fillStyle = '#d4a52a'; for (let k = 0; k < 4; k++) g.fillRect(x - s * 0.36 + k * s * 0.16, y - s * 0.3, s * 0.05, s * 0.05); }
  }
  function hat(g, kind, hx, hy, r) {
    g.fillStyle = '#2a2420'; g.strokeStyle = '#1d1510'; g.lineWidth = r * 0.15;
    const steel = '#9aa1a6';
    switch (kind) {
      case 'kettle': g.fillStyle = steel; g.beginPath(); g.ellipse(hx, hy - r * 0.2, r * 1.6, r * 0.35, 0, 0, 7); g.fill(); g.stroke(); g.beginPath(); g.arc(hx, hy - r * 0.2, r * 0.95, Math.PI, 0); g.fill(); g.stroke(); break;
      case 'sallet': g.fillStyle = steel; g.beginPath(); g.moveTo(hx - r * 1.1, hy + r * 0.2); g.quadraticCurveTo(hx - r, hy - r * 1.3, hx + r * 0.4, hy - r * 1.1); g.lineTo(hx + r * 1.6, hy + r * 0.1); g.closePath(); g.fill(); g.stroke(); break;
      case 'hood': g.fillStyle = '#5a3d22'; g.beginPath(); g.arc(hx, hy, r * 1.25, Math.PI * 0.9, Math.PI * 2.1); g.lineTo(hx - r * 1.6, hy + r * 1.4); g.closePath(); g.fill(); g.stroke(); break;
      case 'greathelm': g.fillStyle = steel; g.fillRect(hx - r * 1.05, hy - r * 1.2, r * 2.1, r * 2.2); g.strokeRect(hx - r * 1.05, hy - r * 1.2, r * 2.1, r * 2.2); g.fillStyle = '#1d1510'; g.fillRect(hx - r * 0.9, hy - r * 0.3, r * 1.8, r * 0.2); g.fillStyle = '#b0242c'; g.beginPath(); g.moveTo(hx, hy - r * 1.2); g.lineTo(hx - r * 0.5, hy - r * 2.1); g.lineTo(hx + r * 0.6, hy - r * 2.0); g.closePath(); g.fill(); break;
      case 'cap': g.fillStyle = '#4a3a2a'; g.beginPath(); g.arc(hx, hy - r * 0.3, r, Math.PI, 0); g.fill(); g.stroke(); break;
      case 'beret': g.fillStyle = '#b0242c'; g.beginPath(); g.ellipse(hx + r * 0.3, hy - r * 0.7, r * 1.6, r * 0.6, -0.2, 0, 7); g.fill(); g.stroke(); g.strokeStyle = '#f1ece0'; g.lineWidth = r * 0.25; g.beginPath(); g.moveTo(hx + r, hy - r); g.quadraticCurveTo(hx + r * 2.4, hy - r * 2.5, hx + r * 2.8, hy - r * 1.2); g.stroke(); break;
      case 'morion': g.fillStyle = steel; g.beginPath(); g.moveTo(hx - r * 1.8, hy - r * 0.1); g.quadraticCurveTo(hx, hy - r * 0.6, hx + r * 1.8, hy - r * 0.1); g.quadraticCurveTo(hx + r * 0.9, hy - r * 0.9, hx, hy - r * 2.0); g.quadraticCurveTo(hx - r * 0.9, hy - r * 0.9, hx - r * 1.8, hy - r * 0.1); g.fill(); g.stroke(); break;
      case 'burgonet': g.fillStyle = steel; g.beginPath(); g.arc(hx, hy - r * 0.1, r * 1.1, Math.PI, 0); g.lineTo(hx + r * 1.6, hy - r * 0.1); g.fill(); g.stroke(); g.beginPath(); g.moveTo(hx - r, hy - r * 1.1); g.lineTo(hx + r * 0.6, hy - r * 1.4); g.stroke(); break;
      case 'tricorn': case 'cocked': g.beginPath(); g.moveTo(hx - r * 1.7, hy - r * 0.5); g.lineTo(hx, hy - r * 1.6); g.lineTo(hx + r * 1.7, hy - r * 0.5); g.lineTo(hx, hy - r * 0.8); g.closePath(); g.fill(); g.stroke(); if (kind === 'cocked') { g.fillStyle = '#f1ece0'; g.fillRect(hx - r * 0.2, hy - r * 1.3, r * 0.4, r * 0.4); } break;
      case 'mitre': g.fillStyle = '#b0242c'; g.beginPath(); g.moveTo(hx - r, hy - r * 0.5); g.lineTo(hx + r * 0.2, hy - r * 2.8); g.lineTo(hx + r, hy - r * 0.5); g.closePath(); g.fill(); g.stroke(); g.fillStyle = '#d4a52a'; g.fillRect(hx - r * 0.8, hy - r * 0.9, r * 1.6, r * 0.4); break;
      case 'lobster': g.fillStyle = steel; g.beginPath(); g.arc(hx, hy - r * 0.2, r * 1.05, Math.PI, 0); g.fill(); g.stroke(); for (let k = 0; k < 3; k++) { g.beginPath(); g.moveTo(hx - r * 1.05, hy - r * 0.2 + k * r * 0.35); g.lineTo(hx - r * 1.6, hy + k * r * 0.4); g.stroke(); } break;
      case 'shako': case 'policeshako': g.fillStyle = kind === 'shako' ? '#1d1a18' : '#26412e'; g.beginPath(); g.moveTo(hx - r * 0.9, hy - r * 0.4); g.lineTo(hx - r * 1.1, hy - r * 2.6); g.lineTo(hx + r * 1.1, hy - r * 2.6); g.lineTo(hx + r * 0.9, hy - r * 0.4); g.closePath(); g.fill(); g.stroke(); g.fillStyle = '#d4a52a'; g.fillRect(hx - r * 0.3, hy - r * 1.8, r * 0.6, r * 0.6); g.fillRect(hx - r * 1.4, hy - r * 0.6, r * 1.2, r * 0.25); break;
      case 'jaegerhat': g.fillStyle = '#2f4a2a'; g.beginPath(); g.ellipse(hx, hy - r * 0.4, r * 1.7, r * 0.4, 0, 0, 7); g.fill(); g.stroke(); g.fillRect(hx - r * 0.8, hy - r * 1.6, r * 1.6, r * 1.2); g.strokeStyle = '#1d1510'; g.beginPath(); g.moveTo(hx + r * 0.7, hy - r * 1.4); g.lineTo(hx + r * 1.6, hy - r * 2.6); g.stroke(); break;
      case 'busby': g.fillStyle = '#2a1d12'; g.beginPath(); g.ellipse(hx, hy - r * 1.1, r * 1.1, r * 1.3, 0, 0, 7); g.fill(); g.fillStyle = '#b0242c'; g.beginPath(); g.moveTo(hx + r * 0.6, hy - r * 2); g.quadraticCurveTo(hx + r * 2.2, hy - r * 1.4, hx + r * 1.4, hy); g.lineTo(hx + r, hy - r * 0.8); g.fill(); break;
      case 'bicorne': g.beginPath(); g.moveTo(hx - r * 2.2, hy - r * 0.6); g.quadraticCurveTo(hx, hy - r * 2.6, hx + r * 2.2, hy - r * 0.6); g.quadraticCurveTo(hx, hy - r * 1.1, hx - r * 2.2, hy - r * 0.6); g.fill(); g.stroke(); break;
      case 'kepi': g.fillStyle = '#26412e'; g.beginPath(); g.moveTo(hx - r, hy - r * 0.3); g.lineTo(hx - r * 0.8, hy - r * 1.8); g.lineTo(hx + r * 0.9, hy - r * 1.6); g.lineTo(hx + r, hy - r * 0.3); g.closePath(); g.fill(); g.stroke(); g.fillStyle = '#1d1510'; g.fillRect(hx, hy - r * 0.5, r * 1.6, r * 0.3); break;
      case 'pickel': g.beginPath(); g.arc(hx, hy - r * 0.2, r * 1.1, Math.PI, 0); g.fill(); g.stroke(); g.fillStyle = '#c9a227'; g.beginPath(); g.moveTo(hx - r * 0.25, hy - r * 1.25); g.lineTo(hx, hy - r * 2.3); g.lineTo(hx + r * 0.25, hy - r * 1.25); g.fill(); g.fillStyle = '#1d1510'; g.fillRect(hx, hy - r * 0.35, r * 1.7, r * 0.25); break;
      case 'czapka': g.fillStyle = '#2d4f93'; g.fillRect(hx - r * 0.7, hy - r * 1.4, r * 1.4, r); g.beginPath(); g.moveTo(hx - r * 1.3, hy - r * 1.4); g.lineTo(hx + r * 1.3, hy - r * 1.4); g.lineTo(hx + r * 0.9, hy - r * 2.6); g.lineTo(hx - r * 0.9, hy - r * 2.6); g.closePath(); g.fill(); g.stroke(); break;
      case 'sailorcap': g.fillStyle = '#1f3d6b'; g.beginPath(); g.ellipse(hx, hy - r * 0.9, r * 1.4, r * 0.45, 0, 0, 7); g.fill(); g.stroke(); g.fillRect(hx - r, hy - r * 0.9, r * 2, r * 0.6); g.strokeStyle = '#1f3d6b'; g.lineWidth = r * 0.2; g.beginPath(); g.moveTo(hx - r, hy - r * 0.5); g.lineTo(hx - r * 1.8, hy + r * 0.6); g.stroke(); break;
      case 'stahl': g.fillStyle = '#5b6150'; g.beginPath(); g.moveTo(hx - r * 1.6, hy + r * 0.3); g.lineTo(hx - r * 1.2, hy - r * 0.1); g.quadraticCurveTo(hx - r * 1.1, hy - r * 1.6, hx, hy - r * 1.6); g.quadraticCurveTo(hx + r * 1.2, hy - r * 1.6, hx + r * 1.2, hy - r * 0.1); g.lineTo(hx + r * 1.5, hy + r * 0.1); g.lineTo(hx + r * 1.2, hy + r * 0.2); g.lineTo(hx - r * 1.2, hy + r * 0.4); g.closePath(); g.fill(); g.stroke(); break;
      case 'beretmod': g.fillStyle = '#3c5a2e'; g.beginPath(); g.ellipse(hx - r * 0.3, hy - r * 0.8, r * 1.5, r * 0.6, 0.25, 0, 7); g.fill(); g.stroke(); break;
      case 'capmod': g.fillStyle = '#3a4f5f'; g.beginPath(); g.arc(hx, hy - r * 0.4, r * 1.05, Math.PI, 0); g.fill(); g.stroke(); g.fillRect(hx, hy - r * 0.5, r * 1.8, r * 0.3); break;
      case 'helmmod': g.fillStyle = '#4a5440'; g.beginPath(); g.arc(hx, hy - r * 0.1, r * 1.3, Math.PI * 1.05, Math.PI * 1.95); g.lineTo(hx + r * 1.3, hy + r * 0.2); g.lineTo(hx - r * 1.3, hy + r * 0.2); g.closePath(); g.fill(); g.stroke(); break;
    }
  }
  function weapon(g, kind, x, y, s) { // x,y: the hand
    g.strokeStyle = '#3a2a1a'; g.fillStyle = '#9aa1a6'; g.lineWidth = s * 0.035; g.lineCap = 'round';
    const L = (x1, y1, x2, y2, w, c) => { g.save(); if (c) g.strokeStyle = c; if (w) g.lineWidth = w; g.beginPath(); g.moveTo(x1, y1); g.lineTo(x2, y2); g.stroke(); g.restore(); };
    switch (kind) {
      case 'halberd': L(x, y + s * 0.3, x, y - s * 0.55); g.beginPath(); g.moveTo(x, y - s * 0.5); g.lineTo(x + s * 0.16, y - s * 0.44); g.lineTo(x + s * 0.14, y - s * 0.34); g.lineTo(x, y - s * 0.38); g.fill(); L(x, y - s * 0.55, x, y - s * 0.68, s * 0.025, '#9aa1a6'); break;
      case 'pike': L(x - s * 0.05, y + s * 0.35, x + s * 0.05, y - s * 0.85); L(x + s * 0.05, y - s * 0.85, x + s * 0.06, y - s * 0.95, s * 0.03, '#9aa1a6'); break;
      case 'crossbow': L(x - s * 0.05, y, x + s * 0.32, y - s * 0.06); g.beginPath(); g.moveTo(x + s * 0.22, y - s * 0.2); g.quadraticCurveTo(x + s * 0.3, y - s * 0.05, x + s * 0.22, y + s * 0.1); g.stroke(); break;
      case 'lance': L(x - s * 0.3, y + s * 0.1, x + s * 0.75, y - s * 0.35); g.fillStyle = '#b0242c'; g.beginPath(); g.moveTo(x + s * 0.5, y - s * 0.25); g.lineTo(x + s * 0.42, y - s * 0.12); g.lineTo(x + s * 0.6, y - s * 0.2); g.fill(); break;
      case 'lantern': L(x, y, x, y + s * 0.08); g.fillStyle = '#e8c45a'; g.fillRect(x - s * 0.05, y + s * 0.08, s * 0.1, s * 0.12); g.strokeRect(x - s * 0.05, y + s * 0.08, s * 0.1, s * 0.12); L(x - s * 0.08, y + s * 0.3, x - s * 0.08, y - s * 0.5, s * 0.03); break;
      case 'arquebus': case 'musket': case 'rifle': case 'carbine':
        L(x - s * 0.12, y + s * 0.05, x + (kind === 'carbine' ? s * 0.3 : s * 0.42), y - s * 0.12, s * 0.045);
        if (kind === 'musket') L(x + s * 0.42, y - s * 0.12, x + s * 0.55, y - s * 0.17, s * 0.02, '#9aa1a6');
        if (kind === 'arquebus') { L(x + s * 0.1, y + s * 0.05, x + s * 0.12, y + s * 0.35, s * 0.02); }
        break;
      case 'pistol': L(x, y, x + s * 0.18, y - s * 0.05, s * 0.05); break;
      case 'grenade': g.fillStyle = '#1d1510'; g.beginPath(); g.arc(x + s * 0.06, y - s * 0.12, s * 0.07, 0, 7); g.fill(); L(x + s * 0.08, y - s * 0.19, x + s * 0.12, y - s * 0.26, s * 0.02, '#d4a52a'); break;
      case 'sabre': g.beginPath(); g.moveTo(x, y); g.quadraticCurveTo(x + s * 0.2, y - s * 0.35, x + s * 0.12, y - s * 0.6); g.lineWidth = s * 0.03; g.strokeStyle = '#9aa1a6'; g.stroke(); break;
      case 'staff': L(x, y + s * 0.35, x, y - s * 0.45, s * 0.03); break;
      case 'boarding': L(x, y, x + s * 0.2, y - s * 0.3, s * 0.035, '#9aa1a6'); L(x, y, x + s * 0.06, y + s * 0.04, s * 0.06); break;
      case 'spade': L(x, y + s * 0.3, x, y - s * 0.4, s * 0.03); g.fillStyle = '#9aa1a6'; g.fillRect(x - s * 0.06, y + s * 0.3, s * 0.12, s * 0.12); L(x + s * 0.02, y, x + s * 0.35, y - s * 0.1, s * 0.04); break;
      case 'baton': L(x, y, x + s * 0.12, y + s * 0.18, s * 0.04, '#1d1510'); break;
      case 'mg': L(x - s * 0.1, y + s * 0.05, x + s * 0.5, y - s * 0.02, s * 0.07, '#2a2a2a'); L(x + s * 0.2, y + s * 0.02, x + s * 0.12, y + s * 0.22, s * 0.025); L(x + s * 0.2, y + s * 0.02, x + s * 0.3, y + s * 0.22, s * 0.025); break;
      case 'carbinemod': L(x - s * 0.1, y + s * 0.04, x + s * 0.32, y - s * 0.06, s * 0.055, '#1f1f1f'); L(x + s * 0.06, y + s * 0.02, x + s * 0.08, y + s * 0.13, s * 0.04, '#1f1f1f'); break;
    }
  }
  function soldier(g, u, x, y, s) { // x,y: feet center
    const lk = u.look, coat = COAT[u.cat];
    const r = s * 0.07, hx = x, hy = y - s * 0.78;
    g.lineCap = 'round'; g.strokeStyle = '#1d1510';
    // legs
    g.lineWidth = s * 0.07; g.strokeStyle = '#3a3026';
    g.beginPath(); g.moveTo(x - s * 0.04, y - s * 0.36); g.lineTo(x - s * 0.1, y); g.moveTo(x + s * 0.04, y - s * 0.36); g.lineTo(x + s * 0.1, y); g.stroke();
    // torso
    g.fillStyle = coat; g.strokeStyle = '#1d1510'; g.lineWidth = s * 0.02;
    g.beginPath(); g.moveTo(x - s * 0.12, y - s * 0.68); g.lineTo(x + s * 0.12, y - s * 0.68); g.lineTo(x + s * 0.14, y - s * 0.32); g.lineTo(x - s * 0.14, y - s * 0.32); g.closePath(); g.fill(); g.stroke();
    g.fillStyle = '#f1ece0'; if (u.era >= 2 && u.era <= 4) { g.beginPath(); g.moveTo(x - s * 0.1, y - s * 0.68); g.lineTo(x, y - s * 0.5); g.lineTo(x + s * 0.1, y - s * 0.68); g.stroke(); }
    // arm
    g.lineWidth = s * 0.06; g.strokeStyle = coat; g.beginPath(); g.moveTo(x + s * 0.1, y - s * 0.64); g.lineTo(x + s * 0.18, y - s * 0.48); g.stroke();
    // head
    g.fillStyle = '#e0b58f'; g.strokeStyle = '#1d1510'; g.lineWidth = s * 0.015; g.beginPath(); g.ellipse(hx, hy, r, r * 1.15, 0, 0, 7); g.fill(); g.stroke();
    hat(g, lk.hat, hx, hy - r * 0.3, r);
    weapon(g, lk.arm, x + s * 0.18, y - s * 0.48, s);
  }
  function rider(g, u, x, y, s) {
    horse(g, x, y, s, u.look.mount === 'heavyhorse' ? '#3a2a20' : u.look.mount === 'pony' ? '#8a6a4a' : '#6b4a2f', u.look.mount === 'barded');
    const coat = COAT[u.cat], r = s * 0.06, bx = x - s * 0.05, by = y - s * 0.5;
    g.fillStyle = coat; g.strokeStyle = '#1d1510'; g.lineWidth = s * 0.02;
    g.beginPath(); g.moveTo(bx - s * 0.08, by); g.lineTo(bx + s * 0.08, by); g.lineTo(bx + s * 0.06, by - s * 0.28); g.lineTo(bx - s * 0.06, by - s * 0.28); g.closePath(); g.fill(); g.stroke();
    g.strokeStyle = '#3a3026'; g.lineWidth = s * 0.05; g.beginPath(); g.moveTo(bx, by); g.lineTo(bx + s * 0.05, by + s * 0.2); g.stroke();
    g.fillStyle = '#e0b58f'; g.strokeStyle = '#1d1510'; g.lineWidth = s * 0.015; g.beginPath(); g.ellipse(bx, by - s * 0.36, r, r * 1.15, 0, 0, 7); g.fill(); g.stroke();
    hat(g, u.look.hat, bx, by - s * 0.38, r);
    weapon(g, u.look.arm, bx + s * 0.06, by - s * 0.18, s * 0.9);
  }
  function gun(g, u, x, y, s) {
    const k = u.look.gun, wood = '#6b4a2f', iron = '#3a3a3a', bronze = '#a07a3a';
    g.strokeStyle = '#1d1510'; g.lineWidth = s * 0.02;
    const wheel = (cx, cy, r) => { g.fillStyle = wood; g.beginPath(); g.arc(cx, cy, r, 0, 7); g.lineWidth = s * 0.03; g.strokeStyle = wood; g.stroke(); g.lineWidth = s * 0.012; for (let i = 0; i < 8; i++) { const a = i * Math.PI / 4; g.beginPath(); g.moveTo(cx, cy); g.lineTo(cx + Math.cos(a) * r, cy + Math.sin(a) * r); g.stroke(); } g.strokeStyle = '#1d1510'; };
    if (k === 'bombard') { g.fillStyle = wood; g.fillRect(x - s * 0.45, y - s * 0.12, s * 0.8, s * 0.12); g.strokeRect(x - s * 0.45, y - s * 0.12, s * 0.8, s * 0.12); g.fillStyle = iron; g.save(); g.translate(x, y - s * 0.22); g.rotate(-0.12); g.fillRect(-s * 0.4, -s * 0.11, s * 0.8, s * 0.22); g.strokeRect(-s * 0.4, -s * 0.11, s * 0.8, s * 0.22); for (let i = 0; i < 5; i++) { g.beginPath(); g.moveTo(-s * 0.3 + i * s * 0.15, -s * 0.11); g.lineTo(-s * 0.3 + i * s * 0.15, s * 0.11); g.stroke(); } g.fillStyle = '#1d1510'; g.beginPath(); g.ellipse(s * 0.4, 0, s * 0.03, s * 0.1, 0, 0, 7); g.fill(); g.restore(); return; }
    if (k === 'howitzer') { g.fillStyle = '#4f5a3a'; g.save(); g.translate(x, y - s * 0.3); g.rotate(-0.55); g.fillRect(-s * 0.1, -s * 0.08, s * 0.7, s * 0.16); g.strokeRect(-s * 0.1, -s * 0.08, s * 0.7, s * 0.16); g.restore(); g.fillStyle = '#4f5a3a'; g.fillRect(x - s * 0.25, y - s * 0.36, s * 0.35, s * 0.18); g.beginPath(); g.moveTo(x - s * 0.1, y - s * 0.2); g.lineTo(x - s * 0.55, y); g.lineTo(x - s * 0.5, y); g.closePath(); g.fill(); g.stroke(); wheel(x, y - s * 0.14, s * 0.14); return; }
    const bar = k === 'culverin' ? s * 0.75 : k === 'breech' ? s * 0.6 : s * 0.55, col = k === 'culverin' || k === 'fieldgun' ? bronze : iron;
    g.fillStyle = wood; g.beginPath(); g.moveTo(x - s * 0.05, y - s * 0.2); g.lineTo(x - s * 0.55, y - s * 0.02); g.lineTo(x - s * 0.5, y + s * 0.02); g.lineTo(x + s * 0.05, y - s * 0.12); g.closePath(); g.fill(); g.stroke();
    g.fillStyle = col; g.save(); g.translate(x, y - s * 0.22); g.rotate(-0.08); g.beginPath(); g.moveTo(-s * 0.15, -s * 0.06); g.lineTo(bar, -s * 0.035); g.lineTo(bar, s * 0.035); g.lineTo(-s * 0.15, s * 0.06); g.closePath(); g.fill(); g.stroke(); if (k === 'breech') { g.fillStyle = '#5b6150'; g.fillRect(-s * 0.05, -s * 0.16, s * 0.12, s * 0.24); } g.restore();
    wheel(x, y - s * 0.13, s * 0.13);
    if (k === 'horsegun') { const h = { look: { mount: 'horse' } }; void h; horse(g, x - s * 0.55, y, s * 0.6, '#6b4a2f'); }
  }
  function vehicle(g, u, x, y, s) {
    const k = u.look.veh; g.strokeStyle = '#1d1510'; g.lineWidth = s * 0.02;
    if (k === 'tankww') { g.fillStyle = '#6a6a4a'; g.beginPath(); g.moveTo(x - s * 0.5, y - s * 0.05); g.lineTo(x - s * 0.36, y - s * 0.42); g.lineTo(x + s * 0.36, y - s * 0.42); g.lineTo(x + s * 0.52, y - s * 0.05); g.quadraticCurveTo(x, y + s * 0.04, x - s * 0.5, y - s * 0.05); g.fill(); g.stroke(); g.fillStyle = '#4e4e36'; g.fillRect(x - s * 0.12, y - s * 0.34, s * 0.24, s * 0.16); g.strokeRect(x - s * 0.12, y - s * 0.34, s * 0.24, s * 0.16); g.fillStyle = '#2a2a2a'; g.fillRect(x + s * 0.1, y - s * 0.28, s * 0.18, s * 0.04); for (let i = 0; i < 7; i++) { g.beginPath(); g.arc(x - s * 0.36 + i * s * 0.12, y - s * 0.12, s * 0.035, 0, 7); g.stroke(); } return; }
    const body = k === 'mbt' ? '#5b6650' : k === 'apc' ? '#66705a' : '#5f6a55';
    g.fillStyle = '#2a2a2a'; g.beginPath(); g.moveTo(x - s * 0.5, y - s * 0.16); g.lineTo(x + s * 0.5, y - s * 0.16); g.lineTo(x + s * 0.44, y); g.lineTo(x - s * 0.44, y); g.closePath(); g.fill();
    for (let i = 0; i < 6; i++) { g.fillStyle = '#555'; g.beginPath(); g.arc(x - s * 0.38 + i * s * 0.152, y - s * 0.07, s * 0.05, 0, 7); g.fill(); }
    g.fillStyle = body;
    if (k === 'apc') { g.beginPath(); g.moveTo(x - s * 0.5, y - s * 0.16); g.lineTo(x - s * 0.46, y - s * 0.46); g.lineTo(x + s * 0.3, y - s * 0.46); g.lineTo(x + s * 0.5, y - s * 0.26); g.lineTo(x + s * 0.5, y - s * 0.16); g.closePath(); g.fill(); g.stroke(); g.fillRect(x - s * 0.1, y - s * 0.56, s * 0.16, s * 0.1); g.fillStyle = '#1d1d1d'; g.fillRect(x + s * 0.04, y - s * 0.53, s * 0.2, s * 0.03); return; }
    g.beginPath(); g.moveTo(x - s * 0.5, y - s * 0.16); g.lineTo(x - s * 0.46, y - s * 0.3); g.lineTo(x + s * 0.4, y - s * 0.3); g.lineTo(x + s * 0.5, y - s * 0.16); g.closePath(); g.fill(); g.stroke();
    if (k === 'mbt') { g.beginPath(); g.moveTo(x - s * 0.28, y - s * 0.3); g.lineTo(x - s * 0.22, y - s * 0.46); g.lineTo(x + s * 0.16, y - s * 0.46); g.lineTo(x + s * 0.24, y - s * 0.3); g.closePath(); g.fill(); g.stroke(); g.fillStyle = '#2a2a2a'; g.fillRect(x + s * 0.2, y - s * 0.41, s * 0.42, s * 0.04); }
    else { g.fillRect(x - s * 0.36, y - s * 0.5, s * 0.4, s * 0.2); g.strokeRect(x - s * 0.36, y - s * 0.5, s * 0.4, s * 0.2); g.save(); g.translate(x, y - s * 0.44); g.rotate(-0.35); g.fillStyle = '#2a2a2a'; g.fillRect(0, -s * 0.025, s * 0.5, s * 0.05); g.restore(); }
  }
  function ship(g, u, x, y, s) {
    const k = u.look.hull; g.strokeStyle = '#1d1510'; g.lineWidth = s * 0.02;
    // water
    g.strokeStyle = '#4d7387'; g.lineWidth = s * 0.02; g.beginPath(); for (let i = -5; i <= 5; i++) { g.moveTo(x + i * s * 0.1, y + s * 0.02); g.quadraticCurveTo(x + i * s * 0.1 + s * 0.05, y - s * 0.01, x + (i + 1) * s * 0.1, y + s * 0.02); } g.stroke(); g.strokeStyle = '#1d1510';
    const sail = (mx, top, bot, w) => { g.fillStyle = '#f1ece0'; g.beginPath(); g.moveTo(mx - w, top); g.quadraticCurveTo(mx, top + (bot - top) * 0.15, mx + w, top); g.lineTo(mx + w * 0.9, bot); g.quadraticCurveTo(mx, bot - (bot - top) * 0.15, mx - w * 0.9, bot); g.closePath(); g.fill(); g.stroke(); };
    const mast = (mx, top) => { g.lineWidth = s * 0.02; g.beginPath(); g.moveTo(mx, y - s * 0.12); g.lineTo(mx, top); g.stroke(); };
    const old = ['carrack', 'galleon', 'shipline', 'frigate'].includes(k);
    if (old) {
      g.fillStyle = '#6b4a2f'; g.beginPath();
      const stern = k === 'carrack' ? 0.3 : k === 'galleon' ? 0.26 : 0.18;
      g.moveTo(x - s * 0.5, y - s * stern); g.lineTo(x - s * 0.36, y - s * 0.12); g.lineTo(x + s * 0.32, y - s * 0.12); g.lineTo(x + s * 0.5, y - s * (k === 'carrack' ? 0.24 : 0.16)); g.lineTo(x + s * 0.4, y); g.lineTo(x - s * 0.42, y); g.closePath(); g.fill(); g.stroke();
      if (k === 'shipline' || k === 'frigate') { g.fillStyle = '#d4a52a'; for (let row = 0; row < (k === 'shipline' ? 2 : 1); row++) for (let i = 0; i < 7; i++) g.fillRect(x - s * 0.32 + i * s * 0.09, y - s * 0.1 + row * s * 0.045, s * 0.035, s * 0.025); }
      const masts = k === 'carrack' ? [-0.1, 0.16] : [-0.22, 0.02, 0.24], hgt = k === 'shipline' ? 0.92 : k === 'frigate' ? 0.8 : 0.72;
      masts.forEach((m, i) => { const mx = x + m * s; mast(mx, y - s * hgt); sail(mx, y - s * hgt * 0.92, y - s * hgt * 0.55, s * (0.12 - i * 0.005)); sail(mx, y - s * hgt * 0.52, y - s * 0.2, s * 0.15); });
      if (k === 'galleon' || k === 'carrack') { g.fillStyle = '#b0242c'; g.beginPath(); g.moveTo(x - s * 0.1, y - s * hgt); g.lineTo(x - s * 0.1 + s * 0.12, y - s * hgt + s * 0.03); g.lineTo(x - s * 0.1, y - s * hgt + s * 0.06); g.fill(); }
      return;
    }
    const hullCol = k === 'steamer' ? '#2a2a2a' : '#6b7178';
    g.fillStyle = hullCol; g.beginPath();
    const len = k === 'patrol' ? 0.35 : 0.5;
    g.moveTo(x - s * len, y - s * 0.14); g.lineTo(x + s * len * 1.04, y - s * 0.16); g.lineTo(x + s * len * 0.86, y); g.lineTo(x - s * len * 0.94, y); g.closePath(); g.fill(); g.stroke();
    g.fillStyle = '#8a9096';
    if (k === 'steamer') { g.fillStyle = '#2a2a2a'; g.fillRect(x - s * 0.04, y - s * 0.38, s * 0.07, s * 0.24); mast(x - s * 0.26, y - s * 0.6); mast(x + s * 0.2, y - s * 0.55); sail(x - s * 0.26, y - s * 0.56, y - s * 0.24, s * 0.1); g.fillStyle = '#6b4a2f'; g.beginPath(); g.arc(x + s * 0.06, y - s * 0.16, s * 0.08, Math.PI, 0); g.fill(); g.stroke(); return; }
    if (k === 'ironclad') { g.fillRect(x - s * 0.18, y - s * 0.28, s * 0.36, s * 0.14); g.strokeRect(x - s * 0.18, y - s * 0.28, s * 0.36, s * 0.14); g.fillStyle = '#3a3a3a'; g.fillRect(x - s * 0.04, y - s * 0.46, s * 0.08, s * 0.18); mast(x + s * 0.25, y - s * 0.5); return; }
    if (k === 'cruiser') { g.fillRect(x - s * 0.24, y - s * 0.26, s * 0.4, s * 0.12); g.fillStyle = '#3a3a3a'; for (let i = 0; i < 3; i++) g.fillRect(x - s * 0.16 + i * s * 0.11, y - s * 0.42, s * 0.06, s * 0.16); mast(x - s * 0.32, y - s * 0.56); mast(x + s * 0.26, y - s * 0.5); return; }
    if (k === 'dreadnought') { g.fillRect(x - s * 0.16, y - s * 0.3, s * 0.3, s * 0.16); g.fillStyle = '#3a3a3a'; g.fillRect(x - s * 0.06, y - s * 0.46, s * 0.07, s * 0.16); g.fillRect(x + s * 0.06, y - s * 0.44, s * 0.06, s * 0.14); for (const tx of [-0.36, -0.24, 0.24, 0.36]) { g.fillStyle = '#6b7178'; g.fillRect(x + tx * s - s * 0.05, y - s * 0.21, s * 0.1, s * 0.07); g.fillStyle = '#2a2a2a'; g.fillRect(x + tx * s + (tx > 0 ? s * 0.05 : -s * 0.13), y - s * 0.19, s * 0.08, s * 0.02); } mast(x - s * 0.12, y - s * 0.62); return; }
    if (k === 'destroyer') { g.fillRect(x - s * 0.1, y - s * 0.24, s * 0.2, s * 0.1); g.fillStyle = '#3a3a3a'; g.save(); g.translate(x + s * 0.02, y - s * 0.24); g.rotate(-0.15); g.fillRect(0, -s * 0.12, s * 0.05, s * 0.12); g.restore(); g.fillRect(x - s * 0.12, y - s * 0.34, s * 0.05, s * 0.12); mast(x - s * 0.02, y - s * 0.46); return; }
    if (k === 'missilefrig') { g.beginPath(); g.moveTo(x - s * 0.2, y - s * 0.15); g.lineTo(x - s * 0.15, y - s * 0.42); g.lineTo(x + s * 0.12, y - s * 0.42); g.lineTo(x + s * 0.18, y - s * 0.15); g.closePath(); g.fill(); g.stroke(); g.fillStyle = '#4a4f55'; g.fillRect(x + s * 0.28, y - s * 0.24, s * 0.12, s * 0.08); mast(x - s * 0.02, y - s * 0.6); g.beginPath(); g.arc(x - s * 0.02, y - s * 0.58, s * 0.05, Math.PI, 0); g.stroke(); return; }
    if (k === 'patrol') { g.fillRect(x - s * 0.1, y - s * 0.26, s * 0.18, s * 0.12); g.strokeRect(x - s * 0.1, y - s * 0.26, s * 0.18, s * 0.12); g.fillStyle = '#2a2a2a'; g.fillRect(x + s * 0.18, y - s * 0.2, s * 0.08, s * 0.03); mast(x - s * 0.02, y - s * 0.4); }
  }
  A.drawUnit = function (g, id, x, y, s) {
    const u = UNIT[id]; if (!u) return; g.save();
    if (u.cat === 'ship') ship(g, u, x, y, s);
    else if (u.look.veh) vehicle(g, u, x, y, s);
    else if (u.look.gun) gun(g, u, x, y, s);
    else if (u.look.mount) rider(g, u, x, y, s);
    else soldier(g, u, x, y, s);
    g.restore();
  };
  const unitCache = new Map();
  A.unitURL = function (id, w = 48, h = 44) {
    const k = id + w;
    if (!unitCache.has(k)) { const c = document.createElement('canvas'); c.width = w * 2; c.height = h * 2; const g = c.getContext('2d'); g.scale(2, 2); A.drawUnit(g, id, w / 2, h - 3, h * 0.95); unitCache.set(k, c.toDataURL()); }
    return unitCache.get(k);
  };

  // ---- Small drawn marks: colonial site markers, crown, sword ----
  A.siteMark = function (g, x, y, kind, col, stage) {
    g.save(); g.strokeStyle = '#1d1510'; g.lineWidth = 1.1; g.fillStyle = col;
    if (!kind) { // an open site: a small anchor
      g.strokeStyle = col; g.lineWidth = 1.4; g.beginPath(); g.arc(x, y - 5, 1.8, 0, 7); g.moveTo(x, y - 3); g.lineTo(x, y + 4); g.moveTo(x - 3, y - 1); g.lineTo(x + 3, y - 1); g.moveTo(x - 4, y + 1.5); g.quadraticCurveTo(x, y + 6.5, x + 4, y + 1.5); g.stroke(); g.restore(); return;
    }
    if (kind === 't') { g.beginPath(); g.moveTo(x - 5, y + 4); g.lineTo(x - 5, y - 1); g.lineTo(x, y - 5); g.lineTo(x + 5, y - 1); g.lineTo(x + 5, y + 4); g.closePath(); g.fill(); g.stroke(); }
    if (kind === 'p') { g.fillRect(x - 4, y - 6, 8, 10); g.strokeRect(x - 4, y - 6, 8, 10); for (let k = 0; k < 3; k++) { g.fillRect(x - 4 + k * 3, y - 8, 2, 2); } g.fillStyle = '#1d1510'; g.fillRect(x - 1, y, 2, 4); }
    if (kind === 's') { for (const dx of [-4, 3]) { g.beginPath(); g.moveTo(dx + x - 3, y + 4); g.lineTo(dx + x - 3, y); g.lineTo(dx + x, y - 3); g.lineTo(dx + x + 3, y); g.lineTo(dx + x + 3, y + 4); g.closePath(); g.fill(); g.stroke(); } }
    if (stage !== undefined) { g.fillStyle = '#d4a52a'; for (let k = 0; k < stage; k++) g.fillRect(x - 6 + k * 3.2, y + 6, 2.2, 2.2); }
    g.restore();
  };
  A.swords = function (g, x, y, s, col = '#8e1b24') { g.save(); g.strokeStyle = col; g.lineWidth = s * 0.14; g.lineCap = 'round'; g.beginPath(); g.moveTo(x - s, y - s); g.lineTo(x + s, y + s); g.moveTo(x + s, y - s); g.lineTo(x - s, y + s); g.stroke(); g.lineWidth = s * 0.1; g.beginPath(); g.moveTo(x - s * 0.9, y + s * 0.3); g.lineTo(x - s * 0.3, y + s * 0.9); g.moveTo(x + s * 0.9, y + s * 0.3); g.lineTo(x + s * 0.3, y + s * 0.9); g.stroke(); g.restore(); };
  A.compass = function (g, x, y, r, ink, st) {
    g.save(); g.translate(x, y); g.strokeStyle = ink; g.lineWidth = 0.8;
    g.beginPath(); g.arc(0, 0, r, 0, 7); g.stroke(); if (st < 3) { g.beginPath(); g.arc(0, 0, r * 0.82, 0, 7); g.stroke(); }
    for (let k = 0; k < 8; k++) { const a = k * Math.PI / 4 - Math.PI / 2, l = k % 2 ? r * 0.55 : r * 0.95; g.fillStyle = k % 2 ? ink : (k === 0 ? '#8e1b24' : ink); g.beginPath(); g.moveTo(Math.cos(a) * l, Math.sin(a) * l); g.lineTo(Math.cos(a + 0.35) * r * 0.18, Math.sin(a + 0.35) * r * 0.18); g.lineTo(Math.cos(a - 0.35) * r * 0.18, Math.sin(a - 0.35) * r * 0.18); g.closePath(); g.fill(); }
    g.fillStyle = ink; g.font = `${Math.round(r * 0.4)}px Georgia, serif`; g.textAlign = 'center'; g.fillText('N', 0, -r - 3); g.restore();
  };
  return A;
})();

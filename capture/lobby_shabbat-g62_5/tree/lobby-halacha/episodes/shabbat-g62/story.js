// shabbat-g62 story (16/12/2026) - brushing teeth on Shabbat: no paste (memare'ach); without paste only with three conditions. Objects only, no human figures.
// Built from shabbat-g61 (frame-fit block, tags, faces, camera helpers, barrier). Heroes: a blue TOOTHBRUSH and a red TOOTHPASTE TUBE, both lying FLAT on their side, side by side on the counter.
// Wall: light blue tiles, sign "שבת", flat diagrams on wall-material plates (slot plate 1-2-3, compare, shelf, calendar).
window.STORY = function (K) {
  const { THREE, box, cyl, ball, mkWorld, cuts, pullOut, truck, crane, insert, handheld, punch, pushIn, face, talkAmt,
          mark3d, shock, popE, ease, prog, lerp, texPlane, bill, fitText, FONT, glowAt, arcPt } = K;
  const PI = Math.PI, sm = ease.sm, P = (a, b, t) => prog(t, a, b);
  const HH = (c, sd) => handheld(c, .03, sd);
  const cl = (x, a, b) => Math.min(b, Math.max(a, x));
  const WZ = -1.87, WP = -1.885;                     // wall plates: texts just in front of the wall (face at -1.9); backing plates 0.015 in front, wall material, no outline
  const WALLC = 0xdbeaf1;
  const RED = 0xd42a2a, GRN = 0x3f9a4a, GOLD = 0xffd060, BLU = 0x2f6ad0, GREY = 0x9a9a9a;
  const BLK = 0x222222, WHITE = 0xfbfbfb, TUBEC = 0xe5553d, BRC = 0x3b86d8;
  const INK = '#1f2a44';
  const LC = .52, HZ0 = -.3, HS = 1.2, PY = 2.1, PSC = .75;               // counter top, hero z, hero scale
  const ST = { gold: ['#fff4c2', '#7a5a00', '#d9a63a'], green: ['#f6fff2', '#1f6a2a', '#3f9a4a'], blue: ['#d9eaff', '#14408f', '#2f6ad0'],
               orange: ['#ffe4c4', '#8a3a00', '#e07a20'], grey: ['#ececec', '#4a4a4a', '#9a9a9a'], red: ['#ffe2e0', '#8a1a1a', '#d42a2a'] };
  // ---------------------------------------------------------------- frame fit: labels and marks are slid along the camera ray into the safe frame
  // NDC x -0.80..0.80, y -0.33..0.60 (the check limit is x +-0.86, y -0.40..0.66), so no shot can cut them. An anchor that is already inside and free stays where it is.
  // Each placed item registers its screen rect for the frame (Wd.slots); the next one avoids the heroes (their whole rect), Wd.fixed objects and the earlier slots.
  const FX = .80, FYL = -.33, FYH = .60;
  const _v = new THREE.Vector3(), _q = new THREE.Quaternion(), _b = new THREE.Box3();
  function objRect(cam, o) {   // NDC rect of an object's box, projected by hand (the camera matrices are not refreshed yet when the updaters run)
    _b.setFromObject(o); if (_b.isEmpty()) return null;
    const tn = Math.tan(cam.fov * PI / 360), asp = cam.aspect || 16 / 9; _q.copy(cam.quaternion).invert();
    let x0 = 9, x1 = -9, y0 = 9, y1 = -9;
    for (const x of [_b.min.x, _b.max.x]) for (const y of [_b.min.y, _b.max.y]) for (const z of [_b.min.z, _b.max.z]) {
      _v.set(x, y, z).sub(cam.position).applyQuaternion(_q); const d = -_v.z; if (d < .3) return null;
      const nx = _v.x / (d * tn * asp), ny = _v.y / (d * tn); x0 = Math.min(x0, nx); x1 = Math.max(x1, nx); y0 = Math.min(y0, ny); y1 = Math.max(y1, ny);
    }
    return { x0, x1, y0, y1 };
  }
  const isVis = o => { for (let p = o; p; p = p.parent) if (!p.visible) return false; return true; };
  function placeFit(Wd, pos, w, h, s, maxW, maxH, tgtH, up) {
    const cam = Wd.camObj, tn = Math.tan(cam.fov * PI / 360), asp = cam.aspect || 16 / 9;
    _q.copy(cam.quaternion).invert(); _v.set(pos[0], pos[1], pos[2]).sub(cam.position).applyQuaternion(_q);
    let d = -_v.z, nx, ny;
    if (d < .8) { d = 6; nx = .5; ny = .35; } else { nx = _v.x / (d * tn * asp); ny = _v.y / (d * tn); }
    let se = s;
    if (tgtH) se = s / .9 * tgtH * d * tn / h;             // marks: constant apparent size
    se *= Math.min(1, maxW / (w * se / (d * tn * asp)), maxH / (h * se / (d * tn)));
    const hw0 = w * se / 2 / (d * tn * asp), hh0 = (h + (up || 0)) * se / 2 / (d * tn);
    const sh0 = (up || 0) * se / 2 / (d * tn);
    const rects = (Wd.slots ||= []).slice();
    for (const o of Wd.heroes || []) { if (isVis(o)) { const r = objRect(cam, o); if (r) rects.push(r); } }
    for (const o of Wd.fixed || []) { if (isVis(o)) { const r = objRect(cam, o); if (r) rects.push(r); } }
    let bx = 0, by = 0, hw = hw0, hh = hh0, found = false, shf = 0;
    for (const f of [1, .85, .72]) {   // when the crowded frame has no free spot, the item shrinks a little
      hw = hw0 * f; hh = hh0 * f; shf = sh0 * f;
      const ok = (x, y) => x - hw >= -FX && x + hw <= FX && y - hh >= FYL && y + hh <= FYH &&
        !rects.some(r => x + hw > r.x0 - .015 && x - hw < r.x1 + .015 && y + hh > r.y0 - .015 && y - hh < r.y1 + .015);
      const cx = Math.max(-FX + hw, Math.min(FX - hw, nx)), cy = Math.max(FYL + hh, Math.min(FYH - hh, ny + shf));
      if (ok(cx, cy)) { bx = cx; by = cy; found = true; }
      else for (let r = .05; r <= 2 && !found; r += .05) for (let k = 0; k < 32 && !found; k++) {
        const a = k / 32 * 2 * PI, x = cx + r * Math.cos(a), y = cy + r * Math.sin(a) * .7;
        if (ok(x, y)) { bx = x; by = y; found = true; }
      }
      if (found) { se *= f; break; }
    }
    if (!found) { hw = hw0; hh = hh0; shf = sh0; bx = Math.max(-FX + hw, Math.min(FX - hw, nx)); by = Math.max(FYL + hh, Math.min(FYH - hh, ny + shf)); }
    Wd.slots.push({ x0: bx - hw, x1: bx + hw, y0: by - hh, y1: by + hh });
    const dd = Math.min(d, 3.2);   // drawn nearer than the table edge and the props, so nothing can stand in front of it (same apparent size)
    by -= shf;
    _v.set(bx * dd * tn * asp, by * dd * tn, -dd).applyQuaternion(cam.quaternion).add(cam.position);
    return { p: [_v.x, _v.y, _v.z], s: se * dd / d, d: dd, tn };
  }
  // a mark (cross / check) fitted into the frame; returns the fitted position
  function markSet(Wd, ck, pos, s, wob) {
    if (s <= .01 || !Wd.camObj) { ck.set(pos, s, wob); return { p: pos, s }; }
    const r = placeFit(Wd, pos, .62, .62, s, .3, .4, .26); ck.set(r.p, r.s, wob); return r;
  }
  // world point below a fitted object on screen (dy in world units at its depth), along the camera's up axis
  function belowOf(Wd, p, dy) { _v.set(0, 1, 0).applyQuaternion(Wd.camObj.quaternion); return [p[0] - _v.x * dy, p[1] - _v.y * dy, p[2] - _v.z * dy]; }
  // ---------------------------------------------------------------- world: a bathroom corner
  const kW = () => mkWorld({ skyTop: 0xbfe6ff, skyBottom: 0xfff4e0, fogColor: 0xf3e6d0, fogNear: 26, fogFar: 100, hemi: 1.0, sun: .8, sunPos: [-9, 22, 12], shadowExt: 10 });
  const kWf = () => { const Wd = kW(); Wd.on((t, cam) => { Wd.camObj = cam; Wd.slots = []; }); return Wd; };
  // ---------------------------------------------------------------- tags and text planes
  function bb(Wd, w, h, draw, cw) {
    const m = texPlane(w, h, draw, { cw: cw || 512, ro: 9 }), g = new THREE.Group(), inner = new THREE.Group(); inner.add(m); g.add(inner); g.visible = false; Wd.add(g); bill(Wd, g);
    return { g, m, set(pos, s, rz, a) { g.visible = s > .01 && (a === undefined || a > .01); if (!g.visible) return; g.position.set(pos[0], pos[1], pos[2]); inner.scale.setScalar(s); inner.rotation.z = rz || 0; m.material.opacity = a === undefined ? 1 : a; } };
  }
  const drawTag = (text, st) => (c, W, H) => {
    c.fillStyle = st[0]; c.beginPath(); c.roundRect(W * .03, H * .06, W * .94, H * .88, H * .3); c.fill(); c.lineWidth = H * .07; c.strokeStyle = st[2]; c.stroke();
    c.direction = 'rtl'; c.textAlign = 'center'; c.textBaseline = 'middle'; const f = fitText(c, text, { maxW: W * .86, maxLines: 1, max: H * .62, min: H * .2, lh: 1.1 });
    c.font = `700 ${f.size}px ${FONT}`; c.fillStyle = st[1]; c.fillText(f.lines[0] || '', W / 2, H * .54);
  };
  const drawText = (text, col) => (c, W, H) => {
    c.direction = 'rtl'; c.textAlign = 'center'; c.textBaseline = 'middle'; const f = fitText(c, text, { maxW: W * .9, maxLines: 1, max: H * .66, min: H * .2, lh: 1.1 });
    c.font = `700 ${f.size}px ${FONT}`; c.fillStyle = col; c.fillText(f.lines[0] || '', W / 2, H * .54);
  };
  const tag = (Wd, text, style, w) => {
    const ww = Math.min(w, .72), hh = .42, o = bb(Wd, ww, hh, drawTag(text, ST[style]), w > 1.6 ? 900 : 520), raw = o.set;
    o.set = (pos, sc, rz, a) => {
      if (!Wd.camObj || sc <= .01 || (a !== undefined && a <= .01)) { raw(pos, sc, rz, a); return null; }
      const r = placeFit(Wd, pos, ww, hh, sc, .6, .3, 0); raw(r.p, r.s, rz, a); return r;
    };
    return o;
  };
  // N words = N text planes (one canvas per word), placed as one block, right-to-left (the first word on the right)
  const tagN = (Wd, words, style) => {
    const ww = .5, hh = .36, gp = .03, n = words.length, W = ww * n + gp * (n - 1);
    const os = words.map(w1 => bb(Wd, ww, hh, drawTag(w1, ST[style]), 360));
    return { gs: os.map(o => o.g), set(pos, sc) {
      if (!Wd.camObj || sc <= .01) { os.forEach(o => o.set(pos, 0)); return; }
      const r = placeFit(Wd, pos, W, hh, sc, .3 * n, .3, 0), rt = new THREE.Vector3(1, 0, 0).applyQuaternion(Wd.camObj.quaternion);
      os.forEach((o, i) => { const off = ((n - 1) / 2 - i) * (ww + gp) * r.s; o.set([r.p[0] + rt.x * off, r.p[1] + rt.y * off, r.p[2] + rt.z * off], r.s); });
    } };
  };
  // ---------------------------------------------------------------- flat helpers
  const flat = col => new THREE.MeshBasicMaterial({ color: col, side: THREE.DoubleSide });
  // a clear measuring plane (draws nothing) in front of a prop or diagram, so the checks see where it really is
  function ghost(par, x, y, z, w, h) { const m = texPlane(w, h, () => {}, { cw: 64 }); m.position.set(x, y, z); m.material.depthWrite = false; par.add(m); return m; }
  const shp = fn => { const s = new THREE.Shape(); fn(s); return new THREE.ShapeGeometry(s, 16); };
  const part = (par, geo, col, x, y, z) => { const m = new THREE.Mesh(geo, flat(col)); m.position.set(x || 0, y || 0, z || 0); par.add(m); return m; };
  const rect = (w, h) => new THREE.PlaneGeometry(w, h);
  const circ = r => new THREE.CircleGeometry(r, 18);
  const rr = (w, h, r) => shp(p => { const x = -w / 2, y = -h / 2; p.moveTo(x + r, y); p.lineTo(x + w - r, y); p.quadraticCurveTo(x + w, y, x + w, y + r); p.lineTo(x + w, y + h - r); p.quadraticCurveTo(x + w, y + h, x + w - r, y + h); p.lineTo(x + r, y + h); p.quadraticCurveTo(x, y + h, x, y + h - r); p.lineTo(x, y + r); p.quadraticCurveTo(x, y, x + r, y); });
  const tri = (w, h) => shp(p => { p.moveTo(-w / 2, 0); p.lineTo(w / 2, 0); p.lineTo(0, h); p.lineTo(-w / 2, 0); });
  const tr = m => { m.material.transparent = true; return m; };
  // wall diagram group at (x, y) on the wall; backing plate in the wall's own material, 0.015 in front of the wall, no outline
  function wallG(Wd, x, y, s, pw, ph) {
    const g = new THREE.Group(); g.position.set(x, y, WZ + .02); g.scale.setScalar(s); Wd.add(g);
    g.add(box(pw, ph, .02, WALLC, { pos: [0, 0, -.035 / s], ink: false }));
    ghost(g, 0, 0, .03, pw - .05, ph - .05);   // first plane of the group = what the checks measure
    return g;
  }
  const card = (g, w, h, x, y) => { part(g, rect(w, h), 0x2b2b33, x, y, 0); part(g, rect(w - .07, h - .07), 0xffffff, x, y, .004); };

  // ---------------------------------------------------------------- props
  // the set: tiled wall, counter, Shabbat sign, hero TOOTHBRUSH (blue, lying on its side, tufts up, face on the handle) and hero TOOTHPASTE TUBE (red, lying on its side, cap, face on the body)
  // options: tx tube x, bx brush x, hs hero scale, sx, sy sign position
  function mkBase(Wd, L, o) {
    o = o || {};
    const hs = o.hs || HS, tx = o.tx === undefined ? -1.9 : o.tx, bx = o.bx === undefined ? 1.2 : o.bx;
    const add = (m, p) => { m.position.set(p[0], p[1], p[2]); Wd.add(m); return m; };
    add(box(14, 6, .3, WALLC), [0, 3, -2.05]);
    for (let i = -8; i <= 8; i++) add(box(.014, 6, .004, 0xb3cfda, { ink: false }), [i * .8, 3, -1.898]);
    for (let j = 1; j <= 7; j++) add(box(14, .014, .004, 0xb3cfda, { ink: false }), [0, j * .8, -1.898]);
    add(box(14, .12, 6, 0xcfc6b8), [0, -.06, .5]);
    add(box(7.6, L, 2.25, 0xf2eee6), [0, L / 2, -.775]);
    const sign = texPlane(.62, .26, drawTag('שבת', ST.gold), { cw: 360 }); sign.position.set(o.sx === undefined ? 0 : o.sx, o.sy === undefined ? 2.1 : o.sy, WZ + .03); Wd.add(sign);
    // hero 1: TOOTHBRUSH lying on its side, handle on the right, head (with separate thin tufts standing up) on the left
    const BR = new THREE.Group(); BR.position.set(bx, L, HZ0); BR.scale.setScalar(hs); Wd.add(BR);
    BR.add(box(1.15, .46, .14, BRC, { pos: [.525, .23, 0] }));
    BR.add(box(.34, .3, .03, 0x74b9f0, { pos: [.93, .23, .075] }));
    BR.add(box(.32, .2, .1, 0x2f74bd, { pos: [-.2, .13, 0] }));
    BR.add(box(.82, .2, .12, 0x2860a6, { pos: [-.7, .13, 0] }));
    const TF = [];
    for (let i = 0; i < 6; i++) {
      const g = new THREE.Group(); g.position.set(-.7 + (i - 2.5) * .125, .23, 0); BR.add(g);
      g.add(cyl(.05, .05, .3, 0xf6f4ee, { pos: [0, .15, 0] })); g.add(cyl(.052, .052, .08, 0x4db3e6, { pos: [0, .27, 0] })); TF.push(g);
    }
    const bg = new THREE.Group(); BR.add(bg); ghost(bg, .5, .23, .3, .45, .4);         // measuring group: the handle with the face
    const HG = new THREE.Group(); BR.add(HG); ghost(HG, -.7, .38, .35, .86, .3);       // measuring group: the head with the tufts
    const brF = face(Wd, { w: .4, parent: BR, pos: [.5, .23, .082], seed: 62 });
    // hero 2: TOOTHPASTE TUBE lying on its side: flat crimp on the left, cap on the right, flattened round body, face on the body
    const TB = new THREE.Group(); TB.position.set(tx, L, HZ0); TB.scale.setScalar(hs); Wd.add(TB);
    const TI = new THREE.Group(); TI.scale.set(1, 1, .75); TB.add(TI);
    const bd = cyl(.31, .31, .95, TUBEC, { pos: [-.175, .31, 0] }); bd.rotation.z = PI / 2; TI.add(bd);
    const sh = cyl(.17, .31, .15, TUBEC, { pos: [.375, .31, 0] }); sh.rotation.z = -PI / 2; TI.add(sh);
    const st = cyl(.12, .12, .08, 0xf4f4f4, { pos: [.49, .31, 0] }); st.rotation.z = -PI / 2; TI.add(st);
    const noz = cyl(.07, .07, .012, 0x333333, { pos: [.534, .31, 0], ink: false }); noz.rotation.z = -PI / 2; TI.add(noz); noz.visible = false;
    TI.add(box(.12, .58, .08, 0xb8382a, { pos: [-.72, .31, 0] }));
    const CAP = new THREE.Group(); CAP.position.set(.59, .31, 0); TB.add(CAP);
    const cb = cyl(.2, .2, .26, 0x7ec8f0, { pos: [0, 0, 0] }); cb.rotation.z = PI / 2; CAP.add(cb);
    const cr2 = cyl(.17, .17, .05, 0x58aee0, { pos: [.15, 0, 0] }); cr2.rotation.z = PI / 2; CAP.add(cr2);
    const tg = new THREE.Group(); TB.add(tg); ghost(tg, -.15, .31, .35, .45, .45);
    const tbF = face(Wd, { w: .4, parent: TB, pos: [-.15, .31, .246], seed: 61 });
    const S = { sign, BR, TB, bg, HG, tg, brF, tbF, TI, TF, nozX: tx + .55 * hs };
    S.setCap = k => { CAP.position.set(lerp(.59, .78, k), lerp(.31, .2, k) + .45 * Math.sin(PI * k), lerp(0, -.7, k)); CAP.rotation.y = k * .5; noz.visible = k > .5; };
    S.squeeze = k => { TI.scale.y = 1 - .1 * k; };
    S.spread = (t, k, sway) => TF.forEach((g, i) => { g.position.x = -.7 + (i - 2.5) * lerp(.125, .15, k); const w1 = lerp(1.15, .7, k); g.scale.set(w1, 1, w1); g.rotation.z = (sway || 0) * .08 * Math.sin(t * 6 + i * 1.3); });
    S.faces = (t, a, b) => { brF.set(t, a); tbF.set(t, b); };
    S.setCap(0); S.spread(0, 0);
    return S;
  }
  // ---------------------------------------------------------------- flat wall diagrams
  // plate with three EMPTY round slots numbered 1 (right), 2, 3; upd(t, f1, f2, f3, rib): fills 0..1 (green), rib = the ribbon joining them
  function mkSlots(Wd, x, y, s) {
    const g = wallG(Wd, x, y, s, 2.0, 1.0); card(g, 1.85, .88, 0, 0);
    const xs = [.6, 0, -.6], fills = [], rings = [];
    const rib = part(g, rect(1.2, .08), GOLD, 0, -.1, .003);
    xs.forEach((cx, i) => {
      rings.push(part(g, circ(.27), 0x2b2b33, cx, -.1, .006)); part(g, circ(.235), 0xffffff, cx, -.1, .008);
      const f = part(g, circ(.21), GRN, cx, -.1, .011); fills.push(f);
      const nt = texPlane(.24, .24, drawText(String(i + 1), INK), { cw: 128 }); nt.position.set(cx, .3, .012); g.add(nt);
    });
    const upd = (t, f1, f2, f3, rb) => {
      [f1, f2, f3].forEach((f, i) => { const m = fills[i]; m.visible = f > .02; m.scale.setScalar(Math.max(.01, f) * (f >= .98 ? 1 + .05 * Math.sin(t * 5 + i) : 1)); });
      rib.visible = (rb || 0) > .02; rib.scale.x = Math.max(.01, rb || 0);
      rings.forEach((r, i) => r.scale.setScalar(1 + .03 * Math.sin(t * 3 + i) * (([f1, f2, f3][i] || 0) < .5 ? 1 : 0)));
    };
    upd(0, 0, 0, 0, 0);
    return { g, upd };
  }
  // flat brush icon (side view, tufts up): handle right, head left
  function brushIcon(par, x, y, n, sp, tw, col, tcol) {
    const g = new THREE.Group(); g.position.set(x, y, .008); par.add(g);
    part(g, rr(.5, .13, .04), 0x2b2b33, .22, -.02, 0); part(g, rr(.46, .09, .03), col, .22, -.02, .003);
    part(g, rect(.38, .09), 0x2b2b33, -.2, -.02, 0); part(g, rect(.35, .06), col, -.2, -.02, .003);
    const ts = [];
    for (let i = 0; i < n; i++) { const hx = -.2 + (i - (n - 1) / 2) * sp; part(g, rect(tw + .016, .22), 0x2b2b33, hx, .12, .001); ts.push(part(g, rect(tw, .2), tcol, hx, .12, .004)); }
    return { g, ts };
  }
  const dropIcon = (par, x, y, sc, col) => { const g = new THREE.Group(); g.position.set(x, y, .012); g.scale.setScalar(sc); par.add(g); part(g, circ(.062), 0x2b2b33, 0, -.04, 0); part(g, tri(.13, .16), 0x2b2b33, 0, -.01, 0); part(g, circ(.05), col, 0, -.04, .003); part(g, tri(.1, .13), col, 0, -.005, .003); return g; };
  // beat 3: dense brush icon (tight, grey, a drop squeezed out) beside a sparse brush icon (wide gaps, no drop)
  function mkCompare(Wd, x, y, s) {
    const g = wallG(Wd, x, y, s, 2.4, 1.1); card(g, 1.05, .95, .62, 0); card(g, 1.05, .95, -.62, 0);
    const dn = brushIcon(g, .62 - .13, .06, 7, .046, .044, 0x8a8f99, 0xb8bcc6);
    const sp = brushIcon(g, -.62 - .13, .06, 4, .095, .03, 0x2f74bd, 0x4db3e6);
    const d1 = dropIcon(g, .62 - .33, -.3, 1.0, 0xe9f4ff), d2 = dropIcon(g, .62 - .25, -.3, .8, 0xe9f4ff);
    const upd = (t, k) => {
      const u1 = (t * .55) % 1, u2 = (t * .55 + .5) % 1;
      d1.position.y = -.2 - .22 * u1; d1.visible = k > .1; d1.scale.setScalar(1 - .5 * u1); d2.position.y = -.2 - .22 * u2; d2.visible = k > .1; d2.scale.setScalar(.8 * (1 - .5 * u2));
      sp.ts.forEach((m, i) => { m.position.y = .12 + .008 * Math.sin(t * 4 + i); }); dn.ts.forEach((m, i) => { m.position.y = .12 + .004 * Math.sin(t * 9 + i); });
    };
    upd(0, 0);
    return { g, upd };
  }
  // beat 4: a shelf with two cups: a Shabbat cup (blue, gold glow) and a weekday cup (grey), moving apart; each cup holds a small brush
  function mkShelf(Wd, x, y, s) {
    const g = wallG(Wd, x, y, s, 2.4, 1.1); card(g, 2.25, .95, 0, 0);
    part(g, rect(2.05, .07), 0x7a5a3a, 0, -.13, .006);
    const mk = (col, lbl, lc) => {
      const c = new THREE.Group(); g.add(c);
      part(c, circ(.1), 0x2b2b33, .2, .06, .004); part(c, circ(.062), 0xffffff, .2, .06, .006);
      part(c, shp(p => { p.moveTo(-.19, .16); p.lineTo(.19, .16); p.lineTo(.14, -.16); p.lineTo(-.14, -.16); p.lineTo(-.19, .16); }), 0x2b2b33, 0, 0, .008);
      part(c, shp(p => { p.moveTo(-.165, .14); p.lineTo(.165, .14); p.lineTo(.125, -.14); p.lineTo(-.125, -.14); p.lineTo(-.165, .14); }), col, 0, 0, .010);
      part(c, rect(.05, .22), col === BLU ? 0x2f74bd : 0x8a8f99, -.03, .27, .005); part(c, rect(.09, .06), col === BLU ? 0x4db3e6 : 0xb8bcc6, -.03, .4, .005);
      const t1 = texPlane(.46, .2, drawText(lbl, lc), { cw: 256 }); t1.position.set(0, -.28, .012); c.add(t1);
      return c;
    };
    const cs = mk(BLU, 'שבת', '#14408f'), cw = mk(0xb4b8c0, 'חול', '#4a4a4a');
    const glow = tr(part(g, circ(.42), GOLD, .55, .02, .002)); glow.material.opacity = 0;
    const upd = (t, k) => { const e = k; cs.position.set(lerp(.2, .62, e), .065 + .015 * Math.sin(t * 3) * e, 0); cw.position.set(lerp(-.2, -.62, e), .065, 0); glow.position.x = cs.position.x; glow.material.opacity = .45 * e * (.7 + .3 * Math.sin(t * 4)); };
    upd(0, 0);
    return { g, upd };
  }
  // beat 5: right = a calendar row of seven plain white squares (a scan bar passes), left = a small red teardrop crossed out in a forbid ring
  function mkCal(Wd, x, y, s) {
    const g = wallG(Wd, x, y, s, 2.4, 1.1); card(g, 1.5, .95, .45, 0); card(g, .75, .95, -.85, 0);
    part(g, rect(1.42, .13), 0x5a6fa8, .45, .33, .006);
    const sqs = [];
    for (let i = 0; i < 7; i++) { const cx = .45 + (3 - i) * .2; part(g, rect(.18, .18), 0x2b2b33, cx, -.04, .006); sqs.push(part(g, rect(.15, .15), 0xffffff, cx, -.04, .01)); }
    const bar = part(g, rect(.035, .34), 0x2f6ad0, .45, -.04, .014);
    part(g, circ(.3), RED, -.85, -.04, .004); part(g, circ(.25), 0xffffff, -.85, -.04, .006);
    const dr = dropIcon(g, -.85, -.04, 1.5, RED);
    const sl = part(g, rect(.62, .06), RED, -.85, -.04, .02); sl.rotation.z = PI / 4;
    const upd = (t, k) => {
      const u = (t * .35) % 1; bar.position.x = .45 + .62 - 1.24 * u; bar.visible = k > .1;
      sqs.forEach((m, i) => { const cx = .45 + (3 - i) * .2, d = Math.abs(bar.position.x - cx); m.position.y = -.04 + .018 * Math.max(0, 1 - d * 6) * k; });
      dr.position.y = -.04 + .01 * Math.sin(t * 3); sl.scale.x = .6 + .4 * sm(k); sl.visible = k > .1;
    };
    upd(0, 0);
    return { g, upd };
  }
  // a road barrier standing at x; drop(k) lets it fall onto the counter (never on a hero)
  function mkBarrier(Wd, L, x) {
    const g = new THREE.Group(); g.position.set(x, L, HZ0 + .12); g.visible = false; Wd.add(g);
    for (const dx of [-.2, .2]) { g.add(box(.055, .66, .055, BLK, { pos: [dx, .33, 0] })); g.add(box(.1, .05, .24, BLK, { pos: [dx, .025, 0] })); }
    for (const y of [.58, .36]) for (let i = 0; i < 5; i++) g.add(box(.092, .12, .06, i % 2 ? WHITE : RED, { pos: [-.184 + .092 * i, y, .05] }));
    ghost(g, 0, .42, .1, .5, .52);
    const drop = k => { g.visible = k > 0; const f = Math.min(1, k / .75), b = k > .75 && k < 1 ? .07 * Math.sin((k - .75) / .25 * PI) : 0; g.position.y = L + 1.1 * (1 - f * f) + b; };
    return { g, drop };
  }
  // a flat ribbon of white paste lying on the counter from the nozzle toward the brush; upd(k, t): k 0..1 = how much has come out
  function mkPaste(Wd, L, x0, len) {
    const g = new THREE.Group(); g.position.set(0, L, HZ0); Wd.add(g);
    const N = 10, seg = [];
    for (let i = 0; i < N; i++) { const m = box(len / N + .03, .06, .11, 0xffffff, { pos: [x0 + (i + .5) * len / N, .04, .045 * Math.sin(i * 1.1)] }); m.rotation.y = .5 * Math.cos(i * 1.1); g.add(m); seg.push(m); }
    const pg = new THREE.Group(); g.add(pg); ghost(pg, x0 + len / 2, .2, .3, len + .1, .26);
    const upd = (k, t) => seg.forEach((m, i) => { m.visible = k * N > i + .2; m.scale.y = 1 + .15 * Math.sin(t * 6 + i) * (k < .98 ? 1 : 0); });
    upd(0, 0);
    return { g, pg, upd };
  }
  // camera: three shots (wide truck, medium push, close insert) summing to the beat; sp = [[tx, dist], [tx, dist], [tx, dist]]
  const shots = (d, sp, sd, ty) => { ty = ty || 1.2; return cuts([
    [d[0], HH(punch(truck([sp[0][0], ty, -.3], { dur: d[0], dist0: sp[0][1], dist1: sp[0][1] - .15, h0: .65, h1: .55, a0: -5, a1: 4, fov0: 42, fov1: 42 }), [2.5]), sd)],
    [d[1], HH(pushIn([sp[1][0] + .06, ty, -.3], { dur: d[1], dist0: sp[1][1], dist1: sp[1][1] - .25, h0: .85, h1: .7, a0: 5, a1: -3, fov0: 42, fov1: 42 }), sd + 1)],
    [d[2], HH(insert([sp[2][0] - .04, ty, -.3], { dur: d[2], dist0: sp[2][1], dist1: sp[2][1] - .12, h0: .4, h1: .3, a0: -4, a1: 3, fov0: 40, fov1: 40 }), sd + 2)]
  ]); };
  const finish = (Wd, S, occ, fixed) => { Wd.heroes = [S.BR, S.TB]; Wd.center = [0, 0]; Wd.occ = occ; Wd.fixed = [S.sign].concat(fixed); };
  const wob = t => .06 * Math.sin(t * 3), pulse = t => 1 + .04 * Math.sin(t * 3);

  // ---------------------------------------------------------------- 0. HOOK 0-14: extreme close-up on the bristle tufts, pull out to the brush and the tube on the counter, the sign "שבת"; "?"
  function hook(dur) {
    const Wd = kWf(); const S = mkBase(Wd, LC);
    const qT = tag(Wd, '?', 'grey', .6);
    Wd.on(t => {
      S.spread(t, .5 + .5 * Math.sin(t * 1.3), 1);
      S.sign.visible = t > 2.9;
      S.faces(t, { talk: t > 2 ? .7 * talkAmt(t, 62) : 0, smile: .1, look: [-.5, .2] }, { talk: t > 8 ? .45 * talkAmt(t, 61) : 0, smile: .2, look: [.6, .1] });
      qT.set([0, 1.7, .1], popE(P(3.5, 4.3, t)) * (1 + .09 * Math.sin(t * 4)), .08 * Math.sin(t * 3));
    });
    Wd.mustSee = [{ g: S.HG, name: 'bristle tufts', from: .3, to: 14, minW: .06 }, { g: S.tg, name: 'tube', from: 3.5, to: 14, minW: .05 }];
    finish(Wd, S, [qT.g], []); Wd.qPos = [0, -.3]; Wd.qSize = .8;
    Wd.cam = cuts([
      [3, HH(pullOut([.36, .92, -.3], { dur: 3, dist0: 2.4, dist1: 3.3, h0: .15, h1: .35, a0: -8, a1: 4, fov0: 36, fov1: 40 }), 1)],
      [5, HH(punch(truck([-.1, .95, -.3], { dur: 5, dist0: 6.3, dist1: 6.1, h0: .65, h1: .55, a0: -5, a1: 4, fov0: 42, fov1: 42 }), [1.3]), 2)],
      [6, HH(pullOut([-.1, .95, -.3], { dur: 6, dist0: 5.8, dist1: 6.4, h0: .5, h1: .9, a0: 5, a1: -4, fov0: 42, fov1: 42 }), 3)]
    ]);
    return Wd;
  }

  // ---------------------------------------------------------------- 1. BEAT 14-28 (bad): the tube squeezes, a ribbon of paste comes out toward the brush, a barrier drops between them, the ribbon stops; red cross; tags "ממרח" "אסור"
  function s1(dur) {
    const Wd = kWf(); const S = mkBase(Wd, LC); const PS = mkPaste(Wd, LC, S.nozX + .02, .42); const BA = mkBarrier(Wd, LC, -.45);
    const ck = mark3d(Wd, 'cross', .5), sk = shock(Wd, 0xff6a5a), tN = tagN(Wd, ['ממרח', 'אסור'], 'red');
    Wd.on(t => {
      S.setCap(sm(P(.2, 1.0, t)));
      const sq = t > 1.0 && t < 2.6 ? Math.pow(Math.sin((t - 1.0) * PI * 1.5), 2) : 0;
      S.squeeze(sq); PS.upd(sm(P(1.0, 2.4, t)), t);
      S.spread(t, .1, 1);
      BA.drop(P(2.4, 3.5, t));
      const cr = markSet(Wd, ck, [-.3, 1.6, .1], popE(P(3.6, 4.3, t)) * (.75 + .05 * Math.sin(t * 4)), wob(t));
      sk.set([cr.p[0], cr.p[1], cr.p[2] - .2], P(3.6, 4.3, t), 1.0);
      tN.set(belowOf(Wd, cr.p, .45), popE(P(4.5, 5.3, t)) * pulse(t));
      const bad = sm(P(3.5, 4.3, t)), sur = t > 3.7 ? 1 : 0;
      S.faces(t, { talk: .3 * talkAmt(t, 62), smile: -.6 * bad, look: [-.7, .1], surprise: sur }, { talk: .8 * talkAmt(t, 61), smile: -.6 * bad, look: [.7, .1], surprise: sur });
    });
    Wd.mustSee = [{ g: S.tg, name: 'tube', from: .5, to: 14, minW: .05 }, { g: PS.pg, name: 'paste ribbon', from: 1.8, to: 14, minW: .04 }, { g: BA.g, name: 'barrier', from: 3.6, to: 14, minW: .05 }];
    finish(Wd, S, tN.gs.concat([ck.g]), [BA.g, PS.pg]);
    Wd.cam = shots([4.6, 4.7, 4.7], [[-.3, 5.6], [-.4, 5.3], [-.5, 5.1]], 5, .85);
    return Wd;
  }

  // ---------------------------------------------------------------- 2. BEAT 28-42: the tube slides aside (sad); the wall plate with three EMPTY round slots "1" "2" "3" appears; tags "שלושה" "תנאים"
  function s2(dur) {
    const Wd = kWf(); const S = mkBase(Wd, LC); const SL = mkSlots(Wd, 1.6, PY, PSC);
    const tN = tagN(Wd, ['שלושה', 'תנאים'], 'blue');
    Wd.on(t => {
      S.TB.position.x = lerp(-1.9, -2.0, sm(P(.5, 2.0, t)));
      SL.upd(t, 0, 0, 0, 0); SL.g.scale.setScalar(PSC * (.75 + .25 * popE(P(1.0, 2.0, t)))); SL.g.visible = t > .95;
      S.spread(t, .15, 1);
      tN.set([0, 1.7, .1], popE(P(4.0, 4.8, t)) * pulse(t));
      const sad = sm(P(.6, 1.8, t));
      S.faces(t, { talk: .7 * talkAmt(t, 62), smile: .3, look: [-.6, .2] }, { talk: .15 * talkAmt(t, 61), smile: -.6 * sad, look: [.2, -.4] });
    });
    Wd.mustSee = [{ g: SL.g, name: 'slot plate', from: 2.2, to: 14, minW: .12 }];
    finish(Wd, S, tN.gs, [SL.g]);
    Wd.cam = shots([4.6, 4.7, 4.7], [[0, 5.6], [-.2, 5.3], [0, 5.1]], 9);
    return Wd;
  }

  // ---------------------------------------------------------------- 3. BEAT 42-56 (good): the tufts spread apart; compare diagram dense (grey, drop squeezed out) vs sparse (wide gaps, no drop); slot "1" fills green; check; tags "סיבים" "רחוקים"
  function s3(dur) {
    const Wd = kWf(); const S = mkBase(Wd, LC, { tx: -2.0 }); const CP = mkCompare(Wd, -1.6, PY, PSC); const SL = mkSlots(Wd, 1.6, PY, PSC);
    const ck = mark3d(Wd, 'check', .5), sk = shock(Wd, 0x66ff88), tN = tagN(Wd, ['סיבים', 'רחוקים'], 'green');
    Wd.on(t => {
      S.spread(t, .1 + .9 * sm(P(1.0, 3.4, t)), 1);
      CP.upd(t, sm(P(.8, 1.6, t))); CP.g.scale.setScalar(PSC * (.75 + .25 * popE(P(.2, 1.1, t))));
      SL.upd(t, popE(P(3.0, 3.8, t)), 0, 0, 0);
      const cr = markSet(Wd, ck, [-.2, 1.6, .1], popE(P(3.6, 4.3, t)) * (.75 + .05 * Math.sin(t * 4)), wob(t));
      sk.set([cr.p[0], cr.p[1], cr.p[2] - .2], P(3.6, 4.3, t), 1.0);
      tN.set([.3, 1.7, .1], popE(P(4.8, 5.6, t)) * pulse(t));
      const good = sm(P(3.5, 4.3, t));
      S.faces(t, { talk: .8 * talkAmt(t, 62), smile: .2 + .8 * good, look: [-.3, .2] }, { talk: .1 * talkAmt(t, 61), smile: -.3 + .7 * good, look: [.5, .1] });
    });
    Wd.mustSee = [{ g: CP.g, name: 'compare diagram', from: 1.2, to: 14, minW: .12 }, { g: SL.g, name: 'slot plate', from: 0, to: 14, minW: .12 }];
    finish(Wd, S, tN.gs.concat([ck.g]), [CP.g, SL.g]);
    Wd.cam = shots([4.6, 4.7, 4.7], [[0, 5.6], [.1, 5.3], [.15, 5.0]], 13);
    return Wd;
  }

  // ---------------------------------------------------------------- 4. BEAT 56-72 (good, 16 s): a blue tag "שבת" beside the brush; a flat shelf icon with a Shabbat cup apart from a weekday cup; slot "2" fills; check; tags "מיוחדת" "לשבת"
  function s4(dur) {
    const Wd = kWf(); const S = mkBase(Wd, LC, { tx: -2.0 }); const SH = mkShelf(Wd, -1.6, PY, PSC); const SL = mkSlots(Wd, 1.6, PY, PSC);
    const ck = mark3d(Wd, 'check', .5), sk = shock(Wd, 0x66ff88), tB = tag(Wd, 'שבת', 'blue', .6), tN = tagN(Wd, ['מיוחדת', 'לשבת'], 'green');
    Wd.on(t => {
      S.spread(t, 1, 1);
      SH.upd(t, sm(P(1.2, 3.2, t))); SH.g.scale.setScalar(PSC * (.75 + .25 * popE(P(.2, 1.1, t))));
      SL.upd(t, 1, popE(P(3.4, 4.2, t)), 0, 0);
      tB.set([2.9, 1.0, .1], popE(P(1.2, 2.0, t)) * pulse(t), .05 * Math.sin(t * 2.5));
      const cr = markSet(Wd, ck, [-.2, 1.6, .1], popE(P(4.0, 4.8, t)) * (.75 + .05 * Math.sin(t * 4)), wob(t));
      sk.set([cr.p[0], cr.p[1], cr.p[2] - .2], P(4.0, 4.8, t), 1.0);
      tN.set([.3, 1.7, .1], popE(P(5.4, 6.2, t)) * pulse(t));
      const good = sm(P(3.9, 4.7, t));
      S.faces(t, { talk: .8 * talkAmt(t, 62), smile: .3 + .7 * good, look: [.3, .2] }, { talk: .1 * talkAmt(t, 61), smile: -.2 + .5 * good, look: [.6, .1] });
    });
    Wd.mustSee = [{ g: SH.g, name: 'shelf icon', from: 1.2, to: 16, minW: .12 }, { g: SL.g, name: 'slot plate', from: 0, to: 16, minW: .12 }];
    finish(Wd, S, tN.gs.concat([ck.g, tB.g]), [SH.g, SL.g]);
    Wd.cam = shots([5.0, 5.5, 5.5], [[0, 5.6], [.1, 5.3], [.15, 5.0]], 17);
    return Wd;
  }

  // ---------------------------------------------------------------- 5. BEAT 72-86 (good): calendar row of seven plain white squares + a crossed-out red drop; slot "3" fills; check; tags "דם" "כל" "צחצוח"
  function s5(dur) {
    const Wd = kWf(); const S = mkBase(Wd, LC, { tx: -2.0 }); const CA = mkCal(Wd, -1.6, PY, PSC); const SL = mkSlots(Wd, 1.6, PY, PSC);
    const ck = mark3d(Wd, 'check', .5), sk = shock(Wd, 0x66ff88), tN = tagN(Wd, ['דם', 'כל', 'צחצוח'], 'green');
    Wd.on(t => {
      S.spread(t, 1, 1);
      CA.upd(t, sm(P(1.0, 2.0, t))); CA.g.scale.setScalar(PSC * (.75 + .25 * popE(P(.2, 1.1, t))));
      SL.upd(t, 1, 1, popE(P(3.0, 3.8, t)), 0);
      const cr = markSet(Wd, ck, [-.2, 1.6, .1], popE(P(3.6, 4.3, t)) * (.75 + .05 * Math.sin(t * 4)), wob(t));
      sk.set([cr.p[0], cr.p[1], cr.p[2] - .2], P(3.6, 4.3, t), 1.0);
      tN.set([.3, 1.7, .1], popE(P(4.8, 5.6, t)) * pulse(t));
      const good = sm(P(3.5, 4.3, t));
      S.faces(t, { talk: .8 * talkAmt(t, 62), smile: .3 + .7 * good, look: [-.4, .3] }, { talk: .1 * talkAmt(t, 61), smile: -.2 + .5 * good, look: [.6, .1] });
    });
    Wd.mustSee = [{ g: CA.g, name: 'calendar and drop icon', from: 1.2, to: 14, minW: .12 }, { g: SL.g, name: 'slot plate', from: 0, to: 14, minW: .12 }];
    finish(Wd, S, tN.gs.concat([ck.g]), [CA.g, SL.g]);
    Wd.cam = shots([4.6, 4.7, 4.7], [[0, 5.6], [-.1, 5.3], [-.2, 5.0]], 21);
    return Wd;
  }

  // ---------------------------------------------------------------- 6. BEAT 86-100 (good): all three slots turn green together, a flat ribbon joins them; the brush smiles; check; tags "שלושת" "התנאים"
  function s6(dur) {
    const Wd = kWf(); const S = mkBase(Wd, LC, { tx: -2.0 }); const SL = mkSlots(Wd, 1.6, PY, PSC);
    const ck = mark3d(Wd, 'check', .5), sk = shock(Wd, 0x66ff88), tN = tagN(Wd, ['שלושת', 'התנאים'], 'green');
    Wd.on(t => {
      S.spread(t, 1, 1);
      SL.upd(t, popE(P(.8, 1.6, t)), popE(P(.9, 1.7, t)), popE(P(1.0, 1.8, t)), sm(P(2.0, 3.2, t))); SL.g.scale.setScalar(PSC * (1 + .06 * Math.sin(t * 2.4) * sm(P(2.0, 3.2, t))));
      const cr = markSet(Wd, ck, [-.2, 1.6, .1], popE(P(3.4, 4.1, t)) * (.75 + .05 * Math.sin(t * 4)), wob(t));
      sk.set([cr.p[0], cr.p[1], cr.p[2] - .2], P(3.4, 4.1, t), 1.0);
      tN.set([.3, 1.7, .1], popE(P(4.6, 5.4, t)) * pulse(t));
      const good = sm(P(1.5, 3.0, t));
      S.faces(t, { talk: .6 * talkAmt(t, 62), smile: .3 + .7 * good, look: [.2, .3] }, { talk: .1 * talkAmt(t, 61), smile: .1 + .6 * good, look: [.5, .2] });
    });
    Wd.mustSee = [{ g: SL.g, name: 'slot plate', from: 0, to: 14, minW: .12 }];
    finish(Wd, S, tN.gs.concat([ck.g]), [SL.g]);
    Wd.cam = shots([4.6, 4.7, 4.7], [[0, 5.6], [.1, 5.3], [.1, 5.1]], 25);
    return Wd;
  }

  // ---------------------------------------------------------------- ANSWER 100-120: brush smiling, the tube aside with its cap closed, the small slot plate with three green slots on the wall; no cross
  function answerBg(dur) {
    const LIFT = 1.3;
    const Wd = kWf(); const S = mkBase(Wd, LIFT, { hs: .8, tx: -2.0, bx: 1.8, sx: -2.0, sy: LIFT + 1.0 });
    const SL = mkSlots(Wd, 2.1, 2.6, .5);
    Wd.on(t => {
      S.spread(t, 1, 1); SL.upd(t, 1, 1, 1, 1);
      S.faces(t, { talk: .25 * talkAmt(t, 62), smile: 1, look: [-.3, 0] }, { talk: .1 * talkAmt(t, 61), smile: .8, look: [.3, 0] });
    });
    finish(Wd, S, [], [SL.g]); Wd.mustSee = [{ g: S.bg, name: 'brush', from: 1, to: 20, minW: .06 }, { g: S.tg, name: 'tube', from: 1, to: 20, minW: .05 }]; Wd.ansD = 6.4;
    Wd.camAns = cuts([[20, HH(crane([0, 1.6, -1.0], { dur: 20, dist0: 5.2, dist1: 4.8, h0: .3, h1: .5, a0: 8, a1: -6, fov0: 42, fov1: 42, ease: 'out' }), 28)]]);
    return Wd;
  }

  return { hook, scenes: [s1, s2, s3, s4, s5, s6], answer: answerBg };
};

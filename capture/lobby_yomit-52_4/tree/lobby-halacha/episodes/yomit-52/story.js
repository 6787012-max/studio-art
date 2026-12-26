// yomit-52 story (26/12/2026) - Yom kippur katan: erev rosh chodesh, atonement for the month; seder alone, 13 middot with taamim. Objects only.
// Built from shabbat-g70 (room, frame-fit block, tags, camera helpers, siddur and heart-box heroes).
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
  const LC = .52, HZ0 = -.3, HS = 1.2, PY = 1.85, PSC = .7;               // counter top, hero z, hero scale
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
  // ---- world: a room corner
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
  // ---------------------------------------------------------------- props: heroes = brown SIDDUR upright (right) + low wide red HEART-BOX (left), both on the counter itself
  const DARK = 0x2b2b33, BOXRED = 0xc8323c, EMBLEM = 0xffdede, CREAM = 0xfff4d2, DAY = 0xfdfaf0, GOLDT = 0xf2b92a;
  const BO = { bx: -1.55, nx: 1.55 }, HS2 = 1.0;
  const noShadow = m => { m.g.traverse(o => { o.castShadow = false; }); return m; };   // the mark shadow on the wall read as a finger (23/12)
  const mk3 = (Wd, k) => noShadow(mark3d(Wd, k, .5));
  const word = (g, text, col, w, h, x, y, z) => { const m = texPlane(w, h, drawText(text, col), { cw: 256 }); m.position.set(x, y, z || .03); g.add(m); return m; };
  function heartShape(w) {
    const s = new THREE.Shape(), k = w / 2;
    s.moveTo(0, -.8 * k);
    s.bezierCurveTo(-.9 * k, -.25 * k, -1.15 * k, .3 * k, -.8 * k, .65 * k);
    s.bezierCurveTo(-.5 * k, .95 * k, -.1 * k, .8 * k, 0, .45 * k);
    s.bezierCurveTo(.1 * k, .8 * k, .5 * k, .95 * k, .8 * k, .65 * k);
    s.bezierCurveTo(1.15 * k, .3 * k, .9 * k, -.25 * k, 0, -.8 * k);
    return s;
  }
  function mkBase(Wd, L, o) {
    o = o || {};
    const hs = o.hs || HS2, bx = o.bx === undefined ? BO.bx : o.bx, nx = o.nx === undefined ? BO.nx : o.nx;
    const add = (m, p) => { m.position.set(p[0], p[1], p[2]); Wd.add(m); return m; };
    add(box(14, 6, .3, WALLC), [0, 3, -2.05]);
    for (let i = -8; i <= 8; i++) add(box(.014, 6, .004, 0xb3cfda, { ink: false }), [i * .8, 3, -1.898]);
    for (let j = 1; j <= 7; j++) add(box(14, .014, .004, 0xb3cfda, { ink: false }), [0, j * .8, -1.898]);
    add(box(14, .12, 6, 0xcfc6b8), [0, -.06, .5]);
    add(box(7.6, L, 2.25, 0xb98a5e), [0, L / 2, -.775]);
    // hero 1: the low wide red HEART-BOX, left
    const BT = new THREE.Group(); BT.position.set(bx, L, HZ0); BT.scale.setScalar(hs); Wd.add(BT);
    BT.add(box(1.3, .85, .55, BOXRED, { pos: [0, .425, 0] }));
    const em = new THREE.Mesh(new THREE.ExtrudeGeometry(heartShape(.3), { depth: .012, bevelEnabled: false }), box(.1, .1, .1, EMBLEM).material); em.position.set(0, .68, .278); BT.add(em);
    const tg = new THREE.Group(); BT.add(tg); ghost(tg, 0, .51, .3, 1.2, .52);
    const btF = face(Wd, { w: .6, parent: BT, pos: [0, .31, .29], seed: 71 });
    // hero 2: the brown SIDDUR standing upright on its bottom edge, right; the face is on the front cover
    const BN = new THREE.Group(); BN.position.set(nx, L, HZ0); BN.scale.setScalar(hs * .92); Wd.add(BN);
    const cov = 0x7b4b27, edge = 0x4d2c14, bxx = (w, h, d, c, p) => BN.add(box(w, h, d, c, { pos: p }));
    bxx(.74, .94, .12, 0xf3ead2, [0, .5, 0]); bxx(.8, 1.0, .04, edge, [0, .5, -.08]); bxx(.07, 1.0, .2, edge, [.385, .5, 0]);
    bxx(.8, 1.0, .035, cov, [0, .5, .09]);
    for (const y of [.9, .1]) bxx(.66, .045, .012, 0xe0b34a, [0, y, .112]);
    for (const x of [-.3, .3]) bxx(.045, .62, .012, 0xe0b34a, [x, .5, .112]);
    word(BN, 'סידור', '#ffe9a8', .46, .15, 0, .8, .12);
    const ng = new THREE.Group(); BN.add(ng); ghost(ng, 0, .61, .13, .76, .68);
    const bnF = face(Wd, { w: .5, parent: BN, pos: [0, .46, .122], seed: 31 });
    const S = { BT, BN, tg, ng, btF, bnF };
    // a = the siddur, b = the heart-box
    S.faces = (t, a, b) => { bnF.set(t, a); btF.set(t, b); };
    S.idle = t => { BN.rotation.z = .02 * Math.sin(t * 1.7); BT.rotation.z = .01 * Math.sin(t * 1.3 + 1); };
    return S;
  }
  // ---------------------------------------------------------------- flat wall icons
  const fin = (g, s, k, L2) => { g.scale.setScalar(Math.max(.001, s * (.75 + .25 * k) * (1 + .03 * (L2 || 0)))); g.visible = k > .02; };
  const plq = (g, text, x, y, w, h = .49) => { part(g, rr(w + .05, h, .09), DARK, x, y, .008).name = 'plq ' + text; part(g, rr(w, h - .05, .07), 0xfff0b0, x, y, .012); return word(g, text, INK, w - .06, Math.min(.36, h - .08), x, y, .022); };
  const sub = (par, x, y, z) => { const g = new THREE.Group(); g.position.set(x || 0, y || 0, z || 0); par.add(g); return g; };
  // a plaque as its own group, so it can pop in
  const plqG = (par, text, x, y, w, h) => { const g = sub(par, x, y, .03); plq(g, text, 0, 0, w, h); return g; };
  const popG = (g, t, t0, amp) => { const k = popE(P(t0, t0 + .7, t)); g.visible = k > .02; g.scale.setScalar(Math.max(.001, k) * (1 + (amp || 0) * Math.sin(t * 3))); };
  // flat heart outline; fill(k) raises warm red from the bottom
  function heartIc(par, x, y, w) {
    const g = sub(par, x, y, .02);
    ghost(g, 0, 0, .03, w, w * .86);
    const hg = v => new THREE.ShapeGeometry(heartShape(v), 24);
    const glow = tr(part(g, hg(w * 1.18), 0xffb060, 0, 0, -.001));
    part(g, hg(w + .09), 0x8a1420, 0, 0, 0); part(g, hg(w - .05), 0xffffff, 0, 0, .002);
    // the red fill: the heart outline cut at a rising level
    const pts = heartShape(w - .05).getPoints(24), ys = pts.map(p => p.y), lo = Math.min(...ys), hi = Math.max(...ys);
    const levels = [];
    for (let i = 1; i <= 24; i++) {
      const h = lo + (hi - lo) * i / 24, out = [];
      pts.forEach((a, j) => { const b = pts[(j + 1) % pts.length]; if (a.y <= h) out.push(a); if ((a.y <= h) !== (b.y <= h)) out.push(new THREE.Vector2(a.x + (b.x - a.x) * (h - a.y) / (b.y - a.y), h)); });
      const m = part(g, new THREE.ShapeGeometry(new THREE.Shape(out)), 0xe2414c, 0, 0, .004); m.visible = false; levels.push(m);
    }
    return { g, fill(k, t) { const n = Math.round(k * 24); levels.forEach((m, i) => { m.visible = i === n - 1; }); glow.visible = k > .3; glow.material.opacity = k * (.3 + .2 * Math.sin((t || 0) * 3.2)); } };
  }
  // the month strip: ten day tiles right to left (the tenth, on the left, is gold and bigger), a gap, then one white tile of the next month
  const DX = i => 1.67 - i * .25, GX = -.59, NX = -1.16;
  function monthStrip(W, y) {
    const g = sub(W, 0, y, .02); ghost(g, .09, 0, .05, 3.3, .42);
    const tile = (x, s, col) => { const t = sub(g, x, 0, 0); part(t, rr(s + .035, s + .035, .04), DARK, 0, 0, 0); const f = part(t, rr(s, s, .03), col, 0, 0, .002); return { g: t, f }; };
    const days = []; for (let i = 0; i < 9; i++) days.push(tile(DX(i), .2, DAY));
    const halo = tr(part(g, rr(.5, .5, .12), 0xffc030, GX, 0, -.004)); halo.visible = false;
    const gold = tile(GX, .34, GOLDT); days.push(gold);
    const next = tile(NX, .3, 0xffffff);
    return { g, days, gold, next, halo, x: i => i < 9 ? DX(i) : GX };
  }
  // irregular flat dark-brown smudge covering about 65% of a tile of side s (beat 2)
  const smudge = (par, seed, s) => {
    const sh = shp(p => { for (let k = 0; k <= 14; k++) { const j = k % 14, a = j / 14 * 2 * PI, r = s * (.455 + .05 * Math.sin(j * 2.6 + seed) + .025 * Math.sin(j * 5.1 + seed * 2)); const x = r * Math.cos(a), y = r * Math.sin(a); k ? p.lineTo(x, y) : p.moveTo(x, y); } });
    const m = tr(part(par, sh, 0x4a2610, 0, 0, .008)); m.name = 'smudge'; return m;
  };
  const PLY = 2.12;   // wall plate height: clear above the hero heads
  // camera: three shots (wide truck, medium push, close insert) summing to the beat
  const shots = (d, sp, sd, ty) => { ty = ty || 1.27; return cuts([
    [d[0], HH(punch(truck([sp[0][0], ty, -.3], { dur: d[0], dist0: sp[0][1], dist1: sp[0][1] - .15, h0: .65, h1: .55, a0: -5, a1: 4, fov0: 42, fov1: 42 }), [2.5]), sd)],
    [d[1], HH(pushIn([sp[1][0] + .06, ty, -.3], { dur: d[1], dist0: sp[1][1], dist1: sp[1][1] - .2, h0: .85, h1: .7, a0: 5, a1: -3, fov0: 42, fov1: 42 }), sd + 1)],
    [d[2], HH(insert([sp[2][0] - .04, ty, -.3], { dur: d[2], dist0: sp[2][1], dist1: sp[2][1] - .1, h0: .4, h1: .3, a0: -4, a1: 3, fov0: 40, fov1: 40 }), sd + 2)]
  ]); };
  const finish = (Wd, S, occ, fixed) => { Wd.heroes = [S.BT, S.BN]; Wd.center = [0, 0]; Wd.occ = occ; Wd.fixed = fixed; };
  const wob = t => .06 * Math.sin(t * 3), pulse = t => 1 + .04 * Math.sin(t * 3);
  const SP = [[-.05, 5.3], [0, 5.15], [0, 5.05]];
  const heroSee = (S, to, from) => [{ g: S.ng, name: 'siddur', from: from || .3, to, minW: .05 }, { g: S.tg, name: 'heart box', from: from || .3, to, minW: .05 }];
  // a green check that is a CHILD of the thing it judges (local position), with its shock ring
  const stamp = (ck, sk, t, t0, host, lp) => {
    ck.set(lp, popE(P(t0, t0 + .7, t)) * (.62 + .04 * Math.sin(t * 4)), wob(t));
    host.updateWorldMatrix(true, false); const w = host.localToWorld(new THREE.Vector3(lp[0], lp[1], lp[2] - .05)); sk.set([w.x, w.y, w.z], P(t0, t0 + .7, t), .7);
  };

  // ---------------------------------------------------------------- 0. HOOK 0-14: close-up on the siddur, pull out to both heroes and the month strip; a gold glow wanders; "?"
  function hook(dur) {
    const Wd = kWf(); const S = mkBase(Wd, LC, {});
    const W = wallG(Wd, 0, PLY, 1, 3.6, 1.0), M = monthStrip(W, 0);
    const seek = tr(part(M.g, rr(.34, .34, .09), 0xff9a00, DX(0), 0, -.006));
    const qT = tag(Wd, '?', 'grey', .6);
    Wd.on(t => {
      S.idle(t); W.visible = t > 2.9;
      const u = 4.5 - 4.5 * Math.cos(t * .75);   // 0..9 and back
      seek.position.x = lerp(M.x(Math.floor(u)), M.x(Math.min(9, Math.floor(u) + 1)), u - Math.floor(u)); seek.material.opacity = .7 + .25 * Math.sin(t * 5);
      M.gold.g.scale.setScalar(1 + .06 * Math.sin(t * 3));
      S.faces(t, { talk: t > 2 ? .7 * talkAmt(t, 31) : 0, smile: .1, look: [-.6, .5] }, { talk: t > 8 ? .45 * talkAmt(t, 71) : 0, smile: .2, look: [.6 * Math.sin(t * .75), .5] });
      qT.set([2.4, 2.1, .1], popE(P(3.8, 4.6, t)) * (1 + .09 * Math.sin(t * 4)), .08 * Math.sin(t * 3));
    });
    Wd.mustSee = [{ g: S.ng, name: 'siddur', from: .3, to: 14, minW: .05 }, { g: S.tg, name: 'heart box', from: 3.5, to: 14, minW: .05 }, { g: M.g, name: 'month strip', from: 3.5, to: 14, minW: .3 }];
    finish(Wd, S, [qT.g], [W]); Wd.noQ = true;
    Wd.cam = cuts([
      [3, HH(pullOut([1.45, 1.0, -.3], { dur: 3, dist0: 3.2, dist1: 3.9, h0: .15, h1: .35, a0: 8, a1: -4, fov0: 36, fov1: 40 }), 1)],
      [5, HH(punch(truck([0, 1.2, -.3], { dur: 5, dist0: 5.3, dist1: 5.15, h0: .65, h1: .55, a0: -5, a1: 4, fov0: 42, fov1: 42 }), [1.3]), 2)],
      [6, HH(pullOut([0, 1.2, -.3], { dur: 6, dist0: 5.0, dist1: 5.5, h0: .5, h1: .8, a0: 5, a1: -4, fov0: 42, fov1: 42 }), 3)]
    ]);
    return Wd;
  }

  // ---------------------------------------------------------------- 1. BEAT 14-28: the days light right to left, the glow stops on the LAST one, which grows; "ערב" and "ראש" "חודש"
  function s1(dur) {
    const Wd = kWf(); const S = mkBase(Wd, LC, {});
    const W = wallG(Wd, 0, PLY, 1, 4.05, 1.2), M = monthStrip(W, -.06);
    const lit = M.days.slice(0, 9).map(d => tr(part(d.g, rr(.2, .2, .03), 0xffd860, 0, 0, .004)));
    const erev = plqG(W, 'ערב', -.45, .33, .54), rosh = plqG(W, 'ראש', -1.08, .33, .54), chod = plqG(W, 'חודש', -1.72, .33, .62);
    const tN = tagN(Wd, ['היום', 'האחרון'], 'gold');
    Wd.on(t => {
      S.idle(t); fin(W, 1, popE(P(.2, 1.0, t)), 0);
      lit.forEach((m, i) => { const k = sm(P(1.2 + i * .3, 1.5 + i * .3, t)); m.visible = k > .02; m.material.opacity = k * (.85 + .15 * Math.sin(t * 3 - i * .6)); });
      const g = sm(P(3.9, 4.6, t)); M.gold.g.scale.setScalar(1 + .2 * g + .05 * g * Math.sin(t * 3.4));
      M.halo.visible = g > .02; M.halo.material.opacity = g * (.55 + .3 * Math.sin(t * 3.4));
      popG(M.next.g, t, 4.3, .03); popG(erev, t, 4.4, .02); popG(rosh, t, 4.8, .02); popG(chod, t, 5.0, .02);
      tN.set([0, 1.05, .1], popE(P(6.0, 6.8, t)) * pulse(t));
      S.faces(t, { talk: .8 * talkAmt(t, 31), smile: .3, look: [t < 4 ? lerp(.1, -.7, P(1.2, 4, t)) : -.6, .6] }, { talk: .2 * talkAmt(t, 71), smile: .3, look: [.4, .6] });
    });
    Wd.mustSee = [{ g: M.g, name: 'month strip', from: 1.2, to: 14, minW: .3 }, { g: erev, name: 'plaque erev', from: 5.2, to: 14, minW: .05 }, { g: rosh, name: 'plaque rosh', from: 5.6, to: 14, minW: .05 }, { g: chod, name: 'plaque chodesh', from: 5.8, to: 14, minW: .05 }];
    finish(Wd, S, tN.gs, [W]);
    Wd.cam = shots([4.6, 4.7, 4.7], SP, 5, 1.27);
    return Wd;
  }

  // ---------------------------------------------------------------- 2. BEAT 28-42 (good): smudges on the month tiles; a warm light runs from the gold tile rightwards and cleans them; check at the gold tile
  function s2(dur) {
    const Wd = kWf(); const S = mkBase(Wd, LC, {});
    const W = wallG(Wd, 0, 2.3, 1, 6.3, 1.0);
    // large month strip of this beat: nine day tiles right to left, the gold tenth, a gap, the next month tile
    const TS = .49, GS = .57, X = i => i < 9 ? 2.8 - i * .535 : -2.07;
    const M = sub(W, 0, 0, .02); ghost(M, 0, 0, .05, 6.0, .58);
    const tile = (x, z, col, nm) => { const g = sub(M, x, 0, 0); part(g, rr(z + .04, z + .04, .05), DARK, 0, 0, 0); part(g, rr(z, z, .04), col, 0, 0, .002).name = nm; return g; };
    const days = []; for (let i = 0; i < 9; i++) days.push(tile(X(i), TS, DAY, 'day'));
    const gold = tile(X(9), GS, GOLDT, 'gold'); days.push(gold);
    tile(-2.73, TS, 0xffffff, 'next');
    const sms = days.map((d, i) => smudge(d, 1.3 + i * 1.7, i === 9 ? GS : TS));
    const beam = tr(part(M, rr(.34, .62, .14), 0xffb020, X(9), 0, .02));
    const ck = mk3(Wd, 'check'), sk = shock(Wd, 0x66ff88), tN = tagN(Wd, ['כל', 'החודש'], 'green');
    gold.add(ck.g);
    const T0 = 2.6, T1 = 8.0;
    Wd.on(t => {
      S.idle(t); fin(W, 1, popE(P(.2, 1.0, t)), 0);
      const r = P(T0, T1, t);
      beam.position.x = lerp(X(9), X(0), r); beam.visible = t > T0 - .3 && t < T1 + .4; beam.material.opacity = .45 * sm(P(T0 - .3, T0, t)) * (1 - sm(P(T1, T1 + .4, t)));
      sms.forEach((m, i) => { const at = T0 + (T1 - T0) * (X(i) - X(9)) / (X(0) - X(9)); const k = sm(P(at, at + .7, t)); m.visible = k < .98; m.material.opacity = 1 - k; });
      days.forEach((d, i) => { if (i < 9) d.scale.setScalar(1 + .05 * Math.sin(t * 3 - i * .7) * sm(P(8.4, 9, t))); });
      gold.scale.setScalar(1 + .05 * Math.sin(t * 3.4));
      stamp(ck, sk, t, 3.6, gold, [0, -.54, .2]);
      tN.set([0, 1.05, .1], popE(P(6.0, 6.8, t)) * pulse(t));
      const good = sm(P(3.6, 4.6, t));
      S.faces(t, { talk: .8 * talkAmt(t, 31), smile: .1 + .9 * good, look: [t < T1 ? lerp(-.7, .5, r) : -.4, .6] }, { talk: .2 * talkAmt(t, 71), smile: .1 + .8 * good, look: [.5, .6] });
    });
    Wd.mustSee = [{ g: M, name: 'month strip', from: 1.2, to: 14, minW: .3 }];
    finish(Wd, S, tN.gs.concat([ck.g]), [W]);
    Wd.cam = shots([4.6, 4.7, 4.7], [[-.05, 4.85], [0, 4.75], [0, 4.65]], 9, 1.35);
    return Wd;
  }

  // ---------------------------------------------------------------- 3. BEAT 42-56: the gold tile with the plaque "אלול"; beside it a heart outline fills warm red from the bottom
  function s3(dur) {
    const Wd = kWf(); const S = mkBase(Wd, LC, {});
    const W = wallG(Wd, 0, PLY, 1, 3.0, 1.22);
    const GT = sub(W, .75, 0, .02); ghost(GT, 0, 0, .05, 1.0, 1.1);
    const halo = tr(part(GT, rr(.66, .66, .16), 0xffc030, 0, .23, 0)); part(GT, rr(.58, .58, .07), DARK, 0, .23, .003); part(GT, rr(.52, .52, .05), GOLDT, 0, .23, .006);
    const elul = plqG(GT, 'אלול', 0, -.33, .8);
    const H = heartIc(W, -.65, 0, 1.15);
    const tN = tagN(Wd, ['להכין', 'הלב'], 'orange');
    Wd.on(t => {
      S.idle(t); fin(W, 1, popE(P(.2, 1.0, t)), 0);
      popG(elul, t, 1.2, .025);
      halo.material.opacity = .45 + .35 * Math.sin(t * 3); halo.scale.setScalar(1 + .06 * Math.sin(t * 3));
      const f = sm(P(1.8, 5.6, t)); H.fill(f, t); H.g.scale.setScalar(1 + .045 * Math.sin(t * 3.2) * sm(P(5.4, 6, t)));
      tN.set([0, 1.05, .1], popE(P(6.0, 6.8, t)) * pulse(t));
      S.faces(t, { talk: .8 * talkAmt(t, 31), smile: .4, look: [-.3, .6] }, { talk: .4 * talkAmt(t, 71), smile: .3 + .6 * f, look: [.6, .6] });
    });
    Wd.mustSee = [{ g: H.g, name: 'heart icon', from: 1.2, to: 14, minW: .12 }, { g: elul, name: 'plaque elul', from: 2.0, to: 14, minW: .07 }, { g: GT, name: 'gold tile elul', from: 1.2, to: 14, minW: .1 }];
    finish(Wd, S, tN.gs, [W]);
    Wd.cam = shots([4.6, 4.7, 4.7], SP, 13, 1.27);
    return Wd;
  }

  // ---------------------------------------------------------------- 4. BEAT 56-72 (good, 16 s): a cracked tile; the halves slide together, the zigzag closes, the tile is gold; "לתקן"; check at the tile
  function s4(dur) {
    const Wd = kWf(); const S = mkBase(Wd, LC, {});
    const W = wallG(Wd, 0, PLY, 1, 3.3, 1.22);
    const T = sub(W, -.05, 0, .02); ghost(T, 0, 0, .06, 1.3, 1.04);
    const ZZ = [[.02, .48], [-.1, .29], [.09, .1], [-.08, -.12], [.1, -.31], [-.02, -.48]];
    const halo = tr(part(T, rr(1.3, 1.14, .16), 0xffc030, 0, 0, -.003));
    const half = side => {
      const g = sub(T, 0, 0, 0);
      const poly = shp(p => { p.moveTo(side * .56, .48); ZZ.forEach(q => p.lineTo(q[0], q[1])); p.lineTo(side * .56, -.48); p.lineTo(side * .56, .48); });
      const grey = part(g, poly, 0xc9c3b6, 0, 0, .004), gold = tr(part(g, poly, GOLDT, 0, 0, .006));
      const edge = [[ZZ[0][0], .48], [side * .56, .48], [side * .56, -.48], [ZZ[5][0], -.48]];
      const line = (par, a, b, th) => { const dx = b[0] - a[0], dy = b[1] - a[1], m = part(par, rr(Math.hypot(dx, dy) + th, th, th * .45), DARK, (a[0] + b[0]) / 2, (a[1] + b[1]) / 2, .01); m.rotation.z = Math.atan2(dy, dx); return m; };
      for (let i = 0; i < 3; i++) line(g, edge[i], edge[i + 1], .035);
      const crack = []; for (let i = 0; i < 5; i++) crack.push(line(g, ZZ[i], ZZ[i + 1], .045));
      return { g, gold, grey, crack };
    };
    const HL = half(-1), HR = half(1);
    const fix = plqG(W, 'לתקן', 1.12, 0, .8);
    const ck = mk3(Wd, 'check'), sk = shock(Wd, 0x66ff88), tN = tagN(Wd, ['גם', 'בלי', 'תענית'], 'green');
    T.add(ck.g);
    Wd.on(t => {
      S.idle(t); fin(W, 1, popE(P(.2, 1.0, t)), 0);
      const go = sm(P(1.8, 4.2, t)), mend = sm(P(4.2, 5.4, t)), gap = .17 * (1 - go);
      HL.g.position.x = -gap; HR.g.position.x = gap;
      for (const h of [HL, HR]) {
        h.gold.visible = mend > .01; h.gold.material.opacity = mend;
        h.crack.forEach((m, i) => { const k = sm(P(4.2 + i * .22, 4.5 + i * .22, t)); m.visible = k < .98; m.scale.set(1, Math.max(.001, 1 - k), 1); });
      }
      halo.visible = mend > .05; halo.material.opacity = mend * (.45 + .3 * Math.sin(t * 3));
      T.scale.setScalar(1 + .03 * Math.sin(t * 3.2) * mend);
      popG(fix, t, 2.4, .03);
      stamp(ck, sk, t, 4.8, T, [-.93, 0, .2]);
      tN.set([0, 1.05, .1], popE(P(7.0, 7.8, t)) * pulse(t));
      S.faces(t, { talk: .8 * talkAmt(t, 31), smile: -.2 + 1.2 * mend, look: [-.5, .6] }, { talk: .2 * talkAmt(t, 71), smile: -.2 + 1.1 * mend, look: [.5, .6] });
    });
    Wd.mustSee = [{ g: T, name: 'mended tile', from: 1.2, to: 16, minW: .14 }, { g: fix, name: 'plaque letaken', from: 3.2, to: 16, minW: .07 }];
    finish(Wd, S, tN.gs.concat([ck.g]), [W]);
    Wd.cam = shots([5.0, 5.5, 5.5], SP, 17, 1.27);
    return Wd;
  }

  // ---------------------------------------------------------------- 5. BEAT 72-86 (good): RIGHT ten small pages "ציבור", LEFT one glowing page "יחיד"; check at the single page
  function pageIc(par, x, y, w, h, n) {
    const g = sub(par, x, y, .004);
    part(g, rr(w + .03, h + .03, .03), DARK, 0, 0, 0); const f = part(g, rr(w, h, .02), DAY, 0, 0, .002);
    for (let i = 0; i < n; i++) part(g, rect(w * .72, h * .07), 0x6a6a78, 0, h * (.3 - i * .6 / (n - 1)), .004);
    return { g, f };
  }
  function s5(dur) {
    const Wd = kWf(); const S = mkBase(Wd, LC, {});
    const W = wallG(Wd, 0, PLY, 1, 3.8, 1.22);
    const R = sub(W, .85, 0, .02); ghost(R, 0, 0, .05, 1.35, 1.1);
    const ten = []; for (let r = 0; r < 2; r++) for (let c = 0; c < 5; c++) ten.push(pageIc(R, (2 - c) * .26, .4 - r * .34, .2, .27, 3).g);
    const zib = plqG(R, 'ציבור', 0, -.36, .9);
    const Lf = sub(W, -.65, 0, .02); ghost(Lf, 0, 0, .05, 1.12, 1.1);
    const halo = tr(part(Lf, rr(1.24, .86, .16), 0xffc030, 0, .2, 0));
    const one = pageIc(Lf, 0, .2, 1.08, .68, 5); one.f.material = flat(0xffe27a);
    const yach = plqG(Lf, 'יחיד', 0, -.36, .8);
    const ck = mk3(Wd, 'check'), sk = shock(Wd, 0x66ff88), tN = tagN(Wd, ['גם', 'ביחידות'], 'green');
    Lf.add(ck.g);
    Wd.on(t => {
      S.idle(t); fin(W, 1, popE(P(.2, 1.0, t)), 0);
      ten.forEach((g, i) => { popG(g, t, .9 + i * .12, 0); g.rotation.z = .04 * Math.sin(t * 2.4 + i); });
      popG(zib, t, 1.6, .015);
      const k = sm(P(2.6, 3.8, t)); popG(one.g, t, 2.2, .025); popG(yach, t, 3.0, .025);
      halo.visible = k > .02; halo.material.opacity = k * (.55 + .3 * Math.sin(t * 3.2)); halo.scale.setScalar(1 + .04 * Math.sin(t * 3.2));
      stamp(ck, sk, t, 3.8, Lf, [-.8, .2, .2]);
      tN.set([0, 1.05, .1], popE(P(6.0, 6.8, t)) * pulse(t));
      const good = sm(P(3.8, 4.6, t));
      S.faces(t, { talk: .8 * talkAmt(t, 31), smile: .3 + .7 * good, look: [t < 2.4 ? 0 : -.6, .6] }, { talk: .25 * talkAmt(t, 71), smile: .2 + .8 * good, look: [.5, .6] });
    });
    Wd.mustSee = [{ g: Lf, name: 'single page', from: 3.2, to: 14, minW: .12 }, { g: R, name: 'ten pages', from: 2.4, to: 14, minW: .14 }, { g: yach, name: 'plaque yachid', from: 3.8, to: 14, minW: .07 }, { g: zib, name: 'plaque tzibur', from: 2.4, to: 14, minW: .07 }];
    finish(Wd, S, tN.gs.concat([ck.g]), [W]);
    Wd.cam = shots([4.6, 4.7, 4.7], SP, 21, 1.27);
    return Wd;
  }

  // ---------------------------------------------------------------- 6. BEAT 86-100: a wide cream page: "י״ג" "מידות" with gold ticks, "בטעמים" lights; grey Aramaic block with a dotted jump arc over it
  function s6(dur) {
    const Wd = kWf(); const S = mkBase(Wd, LC, {});
    const W = wallG(Wd, 0, 2.05, 1, 3.4, 1.44), PG = sub(W, 0, 0, .02); ghost(PG, 0, 0, .012, 3.1, 1.08);
    part(PG, rr(3.22, 1.42, .08), DARK, 0, 0, 0); part(PG, rr(3.14, 1.34, .06), CREAM, 0, 0, .003);
    part(PG, rect(.02, .92), 0xc9b98a, -.02, 0, .006);
    plq(PG, 'י״ג', 1.26, .16, .52, .47); plq(PG, 'מידות', .44, .16, .76, .47);
    const ticks = [];
    [1.41, 1.26, 1.11, .72, .55, .38, .21].forEach((x, i) => {
      const g = sub(PG, x, .55, .03);
      if (i % 2) { const m = part(g, rr(.038, .13, .018), 0xd08a00, 0, 0, 0); m.rotation.z = i % 4 === 1 ? -.6 : .6; }
      else part(g, new THREE.RingGeometry(.032, .064, 20, 1, i % 4 ? -.2 * PI : .1 * PI, 1.25 * PI), 0xd08a00, 0, 0, 0);
      g.name = 'tick'; ticks.push(g);
    });
    const lit = tr(part(PG, rr(1.13, .53, .14), 0xffa800, .82, -.44, .005));
    const taam = plqG(PG, 'בטעמים', .82, -.44, 1.0, .47);
    const AR = sub(PG, -.82, 0, .01);
    part(AR, rr(1.26, .42, .05), 0xd2d2d6, 0, .15, 0).name = 'grey block';
    for (let i = 0; i < 3; i++) part(AR, rr(1.06 - i * .12, .045, .02), 0x77777f, .0 + i * .06, .27 - i * .12, .004);
    const aram = plqG(PG, 'ארמית', -.82, -.44, .86, .47);
    const dots = []; for (let i = 0; i < 9; i++) { const u = i / 8; const m = part(PG, circ(.034), 0x2f6ad0, lerp(-.2, -1.45, u), .46 + .11 * Math.sin(PI * u), .03); m.name = 'dot'; dots.push(m); }
    const tN = tagN(Wd, ['רק', 'בטעמים'], 'blue');
    Wd.on(t => {
      S.idle(t); fin(W, 1, popE(P(.2, 1.0, t)), 0);
      ticks.forEach((g, i) => { popG(g, t, 1.2 + i * .3, 0); g.position.y = .55 + .01 * Math.sin(t * 4 - i); });
      popG(taam, t, 3.2, .02);
      const k = sm(P(3.6, 4.2, t)); lit.visible = k > .02; lit.material.opacity = k * (.6 + .35 * Math.sin(t * 3.4));
      popG(aram, t, 3.8, .015);
      dots.forEach((m, i) => { const at = 4.2 + i * .18; m.visible = t > at; const hop = Math.max(0, Math.sin(t * 4 - i * .6)) * sm(P(6, 6.5, t)); m.scale.setScalar(1 + .25 * hop); });
      tN.set([0, 1.05, .1], popE(P(6.2, 7.0, t)) * pulse(t));
      S.faces(t, { talk: .9 * talkAmt(t, 31), smile: .4, look: [t < 4 ? .2 : -.5, .6] }, { talk: .2 * talkAmt(t, 71), smile: .3, look: [t < 4 ? .7 : .2, .6] });
    });
    Wd.mustSee = [{ g: PG, name: 'page 13 middot', from: 1.2, to: 14, minW: .24 }, { g: taam, name: 'plaque betaamim', from: 4.0, to: 14, minW: .07 }, { g: aram, name: 'plaque aramit', from: 4.6, to: 14, minW: .07 }];
    finish(Wd, S, tN.gs, [W]);
    Wd.cam = shots([4.6, 4.7, 4.7], SP, 25, 1.35);
    return Wd;
  }

  // ---------------------------------------------------------------- ANSWER 100-120: both heroes smiling, the clean month strip with the gold last tile small on the wall; no cross
  function answerBg(dur) {
    const LIFT = 1.3;
    const Wd = kWf(); const S = mkBase(Wd, LIFT, { hs: .8, bx: -1.7, nx: 1.7 });
    const W = wallG(Wd, 1.9, 2.72, .55, 3.6, .8), M = monthStrip(W, 0);
    Wd.on(t => {
      S.idle(t); M.gold.g.scale.setScalar(1.12 + .08 * Math.sin(t * 2.6));
      M.halo.visible = true; M.halo.material.opacity = .5 + .3 * Math.sin(t * 2.6);
      S.faces(t, { talk: .25 * talkAmt(t, 31), smile: 1, look: [-.3, 0] }, { talk: .1 * talkAmt(t, 71), smile: .9, look: [.3, 0] });
    });
    finish(Wd, S, [], [W]); Wd.mustSee = heroSee(S, 20, 1).concat([{ g: M.g, name: 'month strip', from: 1, to: 20, minW: .12 }]); Wd.ansD = 6.4;
    Wd.camAns = cuts([[20, HH(crane([0, 1.6, -1.0], { dur: 20, dist0: 5.2, dist1: 4.8, h0: .3, h1: .5, a0: 8, a1: -6, fov0: 42, fov1: 42, ease: 'out' }), 28)]]);
    return Wd;
  }

  return { hook, scenes: [s1, s2, s3, s4, s5, s6], answer: answerBg };
};

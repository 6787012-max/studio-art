// shabbat-g70 story (25/12/2026) - private requests in Shabbat prayer: material requests may not be said aloud (they cause sorrow), spiritual ones neither (lo plug);
// in thought permitted when it causes no sorrow; also by "mi sheberach ... Shabbat hi miliz'ok". Objects only, no human figures.
// Built from shabbat-g69 (room, frame-fit block, tags, camera helpers); siddur hero from yomit-50, heart-box hero and heart outline from halashon-50.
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
  const DARK = 0x2b2b33, BOXRED = 0xc8323c, EMBLEM = 0xffdede, PAPER = 0xfffdf2, CREAM = 0xfff4d2;
  const BO = { bx: -1.2, nx: 1.15 }, HS2 = 1.0;
  const noShadow = m => { m.g.traverse(o => { o.castShadow = false; }); return m; };   // the mark shadow on the wall read as a finger (23/12)
  const mk3 = (Wd, k) => noShadow(mark3d(Wd, k, .5));
  const word = (g, text, col, w, h, x, y, z) => { const m = texPlane(w, h, drawText(text, col), { cw: 256 }); m.position.set(x, y, z || .03); g.add(m); return m; };
  // flat heart shape, centred on the origin, about w wide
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
    const sx = o.sx === undefined ? -2.35 : o.sx, sy = o.sy === undefined ? 1.8 : o.sy;
    const add = (m, p) => { m.position.set(p[0], p[1], p[2]); Wd.add(m); return m; };
    add(box(14, 6, .3, WALLC), [0, 3, -2.05]);
    for (let i = -8; i <= 8; i++) add(box(.014, 6, .004, 0xb3cfda, { ink: false }), [i * .8, 3, -1.898]);
    for (let j = 1; j <= 7; j++) add(box(14, .014, .004, 0xb3cfda, { ink: false }), [0, j * .8, -1.898]);
    add(box(14, .12, 6, 0xcfc6b8), [0, -.06, .5]);
    add(box(7.6, L, 2.25, 0xb98a5e), [0, L / 2, -.775]);
    const sign = texPlane(.62, .3, drawTag('שבת', ST.gold), { cw: 360 }); sign.position.set(sx, sy, WZ + .03); Wd.add(sign);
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
    const lbl = word(BN, 'סידור', '#ffe9a8', .46, .15, 0, .8, .12);
    const ng = new THREE.Group(); BN.add(ng); ghost(ng, 0, .61, .13, .76, .68);
    const bnF = face(Wd, { w: .5, parent: BN, pos: [0, .46, .122], seed: 31 });
    const S = { sign, BT, BN, tg, ng, btF, bnF, lbl };
    // a = the siddur, b = the heart-box
    S.faces = (t, a, b) => { bnF.set(t, a); btF.set(t, b); };
    S.idle = t => { BN.rotation.z = .02 * Math.sin(t * 1.7); BT.rotation.z = .01 * Math.sin(t * 1.3 + 1); };
    return S;
  }
  // ---------------------------------------------------------------- flat wall icons
  // ---------------------------------------------------------------- flat wall icons
  const fin = (g, s, k, L2) => { g.scale.setScalar(Math.max(.001, s * (.75 + .25 * k) * (1 + .03 * (L2 || 0)))); g.visible = k > .02; };
  const plq = (g, text, x, y, w) => { part(g, rr(w + .05, .49, .09), DARK, x, y, .008); part(g, rr(w, .44, .07), 0xfff0b0, x, y, .012); return word(g, text, INK, w - .06, .36, x, y, .022); };
  const sub = (par, x, y, z) => { const g = new THREE.Group(); g.position.set(x || 0, y || 0, z || 0); par.add(g); return g; };
  // flat speech bubble: rounded rectangle with a tail, dark outline
  function bubbleIc(par, x, y, w, h) {
    const g = sub(par, x, y, .02);
    const tail = o => shp(p => { p.moveTo(w * .12 - o, -h / 2 + .05); p.lineTo(w * .36 + o, -h / 2 + .05); p.lineTo(w * .37 + o * .3, -h / 2 - .16 - o); p.lineTo(w * .12 - o, -h / 2 + .05); });
    part(g, tail(.03), DARK, 0, 0, 0); part(g, rr(w + .06, h + .06, h * .34), DARK, 0, 0, .001); part(g, rr(w, h, h * .32), 0xffffff, 0, 0, .003); part(g, tail(0), 0xffffff, 0, 0, .004);
    return g;
  }
  // flat heart outline; fill(k) makes it warm red
  function heartIc(par, x, y, w) {
    const g = sub(par, x, y, .02);
    const hg = v => new THREE.ShapeGeometry(heartShape(v), 24);
    const glow = tr(part(g, hg(w * 1.18), 0xffb060, 0, 0, -.001));
    part(g, hg(w + .09), 0x8a1420, 0, 0, 0); part(g, hg(w - .04), 0xffffff, 0, 0, .002);
    const red = tr(part(g, hg(w - .04), 0xe2414c, 0, 0, .004));
    return { g, fill(k, t) { red.visible = k > .01; red.material.opacity = k; glow.visible = k > .05; glow.material.opacity = k * (.35 + .2 * Math.sin((t || 0) * 3.2)); } };
  }
  function coinIc(par, x, y, s) {
    const g = sub(par, x, y, .012); g.scale.setScalar(s);
    part(g, circ(.135), DARK, 0, 0, 0); part(g, circ(.118), 0xe8a800, 0, 0, .002); part(g, circ(.082), 0xffd84a, 0, 0, .004); part(g, rr(.034, .1, .012), 0x9a6a00, 0, 0, .006);
    return g;
  }
  function bookIc(par, x, y, s) {
    const g = sub(par, x, y, .012); g.scale.setScalar(s);
    part(g, rr(.36, .25, .03), 0x2f6ad0, 0, -.008, 0);
    for (const k of [-1, 1]) { part(g, rect(.155, .21), 0xffffff, k * .082, .008, .003); for (let i = 0; i < 4; i++) part(g, rect(.11, .016), 0x55555f, k * .082, .072 - i * .045, .006); }
    part(g, rect(.016, .23), DARK, 0, 0, .007);
    return g;
  }
  // a small flat paper note with a folded corner; kind = 'coin' | 'book' | 'req'
  function note(par, x, y, kind) {
    const g = sub(par, x, y, .05), w = kind === 'req' ? .66 : .44, h = kind === 'req' ? .56 : .42;
    part(g, rr(w + .05, h + .05, .04), DARK, 0, 0, 0); part(g, rect(w, h), PAPER, 0, 0, .002);
    const c = part(g, shp(p => { p.moveTo(0, 0); p.lineTo(-.11, 0); p.lineTo(0, -.11); p.lineTo(0, 0); }), 0xd9cfa8, w / 2, h / 2, .005); c.name = 'fold';
    if (kind === 'coin') coinIc(g, 0, -.01, 1.05);
    else if (kind === 'book') bookIc(g, 0, -.01, 1);
    else { word(g, 'בקשה', INK, .6, .44, 0, 0, .014); }
    return g;
  }
  function sunIc(par, x, y, s) {
    const g = sub(par, x, y, .02); g.scale.setScalar(s);
    const rays = sub(g, 0, 0, 0);
    for (let i = 0; i < 10; i++) { const a = i / 10 * 2 * PI, m = part(rays, rr(.16, .065, .03), 0xe89a00, .38 * Math.cos(a), .38 * Math.sin(a), 0); m.rotation.z = a; }
    part(g, circ(.25), 0xe89a00, 0, 0, .002); part(g, circ(.21), 0xffd23a, 0, 0, .004);
    ghost(g, 0, 0, .02, .8, .8);
    return { g, spin: t => { rays.rotation.z = t * .35; } };
  }
  function cloudIc(par, x, y) {
    const g = sub(par, x, y, .07);
    for (const [u, v, r] of [[-.24, -.02, .17], [0, .08, .23], [.25, 0, .18]]) part(g, circ(r + .025), 0x55585f, u, v, 0);
    part(g, rr(.66, .2, .09), 0x55585f, 0, -.11, 0);
    for (const [u, v, r] of [[-.24, -.02, .17], [0, .08, .23], [.25, 0, .18]]) part(g, circ(r), 0xaab0ba, u, v, .003);
    part(g, rr(.61, .15, .07), 0xaab0ba, 0, -.11, .004);
    ghost(g, 0, -.02, .02, .7, .42);
    return g;
  }
  const PLY = 2.09;   // wall plate height: clear above the hero heads
  // camera: three shots (wide truck, medium push, close insert) summing to the beat
  const shots = (d, sp, sd, ty) => { ty = ty || 1.27; return cuts([
    [d[0], HH(punch(truck([sp[0][0], ty, -.3], { dur: d[0], dist0: sp[0][1], dist1: sp[0][1] - .15, h0: .65, h1: .55, a0: -5, a1: 4, fov0: 42, fov1: 42 }), [2.5]), sd)],
    [d[1], HH(pushIn([sp[1][0] + .06, ty, -.3], { dur: d[1], dist0: sp[1][1], dist1: sp[1][1] - .2, h0: .85, h1: .7, a0: 5, a1: -3, fov0: 42, fov1: 42 }), sd + 1)],
    [d[2], HH(insert([sp[2][0] - .04, ty, -.3], { dur: d[2], dist0: sp[2][1], dist1: sp[2][1] - .1, h0: .4, h1: .3, a0: -4, a1: 3, fov0: 40, fov1: 40 }), sd + 2)]
  ]); };
  const finish = (Wd, S, occ, fixed) => { Wd.heroes = [S.BT, S.BN]; Wd.center = [0, 0]; Wd.occ = occ; Wd.fixed = [S.sign].concat(fixed); };
  const wob = t => .06 * Math.sin(t * 3), pulse = t => 1 + .04 * Math.sin(t * 3);
  const SP = [[-.05, 5.3], [0, 5.15], [0, 5.05]];
  const heroSee = (S, to, from) => [{ g: S.ng, name: 'siddur', from: from || .3, to, minW: .05 }, { g: S.tg, name: 'heart box', from: from || .3, to, minW: .05 }];
  // a check / cross placed beside the thing it judges, with its shock ring
  const stamp = (ck, sk, t, t0, x, y) => { const cp = [x, y, WZ + .2]; ck.set(cp, popE(P(t0, t0 + .7, t)) * (.62 + .04 * Math.sin(t * 4)), wob(t)); sk.set([cp[0], cp[1], cp[2] - .05], P(t0, t0 + .7, t), .7); };

  // ---------------------------------------------------------------- 0. HOOK 0-14: close-up on the siddur, pull out to both heroes, the sign "שבת" and a swaying note; "?"
  function hook(dur) {
    const Wd = kWf(); const S = mkBase(Wd, LC, {});
    const W = wallG(Wd, -.1, PLY, 1, 1.5, 1.05), N = note(W, 0, 0, 'req'); N.scale.setScalar(1.35);
    const qT = tag(Wd, '?', 'grey', .6);
    Wd.on(t => {
      S.idle(t); S.sign.visible = t > 2.9; W.visible = N.visible = t > 3;
      N.rotation.z = .16 * Math.sin(t * 1.9); N.position.x = .16 * Math.sin(t * 1.1);
      S.faces(t, { talk: t > 2 ? .7 * talkAmt(t, 31) : 0, smile: .1, look: [-.6, .5] }, { talk: t > 8 ? .45 * talkAmt(t, 71) : 0, smile: .2, look: [.6, .4] });
      qT.set([1.3, 2.1, .1], popE(P(3.8, 4.6, t)) * (1 + .09 * Math.sin(t * 4)), .08 * Math.sin(t * 3));
    });
    Wd.mustSee = [{ g: S.ng, name: 'siddur', from: .3, to: 14, minW: .05 }, { g: S.tg, name: 'heart box', from: 3.5, to: 14, minW: .05 }, { g: S.sign, name: 'sign shabbat', from: 3.5, to: 14, minW: .05 }, { g: N, name: 'paper note', from: 3.5, to: 14, minW: .06 }];
    finish(Wd, S, [qT.g], [W]); Wd.noQ = true;
    Wd.cam = cuts([
      [3, HH(pullOut([1.15, 1.0, -.3], { dur: 3, dist0: 3.2, dist1: 3.9, h0: .15, h1: .35, a0: 8, a1: -4, fov0: 36, fov1: 40 }), 1)],
      [5, HH(punch(truck([0, 1.18, -.3], { dur: 5, dist0: 5.3, dist1: 5.15, h0: .65, h1: .55, a0: -5, a1: 4, fov0: 42, fov1: 42 }), [1.3]), 2)],
      [6, HH(pullOut([0, 1.18, -.3], { dur: 6, dist0: 5.0, dist1: 5.5, h0: .5, h1: .8, a0: 5, a1: -4, fov0: 42, fov1: 42 }), 3)]
    ]);
    return Wd;
  }

  // the two key icons: RIGHT the speech bubble "בפה", LEFT the heart "בלב"
  function mouthAndHeart(W) {
    const R = sub(W, .95, 0, 0), Lf = sub(W, -.95, 0, 0);
    ghost(R, 0, 0, .045, .92, 1.1); bubbleIc(R, 0, .23, .84, .52); plq(R, 'בפה', 0, -.33, .72);
    ghost(Lf, 0, 0, .045, .92, 1.1); const H = heartIc(Lf, 0, .22, .76); plq(Lf, 'בלב', 0, -.33, .72);
    return { R, Lf, H };
  }

  // ---------------------------------------------------------------- 1. BEAT 14-28: the note "בקשה" slides in between the bubble and the heart and wavers (no check, no cross)
  function s1(dur) {
    const Wd = kWf(); const S = mkBase(Wd, LC, {});
    const W = wallG(Wd, 0, PLY, 1, 3.0, 1.2), I = mouthAndHeart(W), N = note(W, 0, 0, 'req');
    const tN = tagN(Wd, ['בקשה', 'פרטית'], 'gold');
    Wd.on(t => {
      S.idle(t); fin(W, 1, popE(P(.2, 1.0, t)), 0);
      const inn = sm(P(1.4, 3.6, t)), wv = sm(P(3.8, 5.0, t)), k = Math.sin((t - 3.8) * 1.5) * wv;
      N.visible = t > 1.6; N.scale.setScalar(Math.max(.001, popE(P(1.6, 2.4, t)))); N.position.set(.19 * k, lerp(.25, 0, inn), .05); N.rotation.z = -.2 * k + .05 * Math.sin(t * 4);
      I.R.scale.setScalar(1 + .07 * Math.max(0, k)); I.Lf.scale.setScalar(1 + .07 * Math.max(0, -k));
      tN.set([0, 1.05, .1], popE(P(7.0, 7.8, t)) * pulse(t));
      S.faces(t, { talk: .8 * talkAmt(t, 31), smile: .2, look: [wv ? k : -.3, .6] }, { talk: .2 * talkAmt(t, 71), smile: .2, look: [wv ? k : .3, .6] });
    });
    Wd.mustSee = [{ g: W, name: 'note between icons', from: 1.2, to: 14, minW: .14 }, { g: N, name: 'note request', from: 3.8, to: 14, minW: .06 }, { g: I.R, name: 'bubble icon', from: 1.2, to: 14, minW: .08 }, { g: I.Lf, name: 'heart icon', from: 1.2, to: 14, minW: .08 }];
    finish(Wd, S, tN.gs, [W]);
    Wd.cam = shots([4.6, 4.7, 4.7], SP, 5, 1.27);
    return Wd;
  }

  // a big speech bubble "בפה" (beats 2-4)
  function bigMouth(W, x) {
    const g = sub(W, x, 0, 0); ghost(g, 0, 0, .045, 1.44, 1.16);
    bubbleIc(g, 0, .2, 1.36, .66); plq(g, 'בפה', -.12, -.39, .72);
    return g;
  }

  // ---------------------------------------------------------------- 2. BEAT 28-42 (bad): the coin note slides RIGHT into the bubble; red cross on the far side of the bubble
  function s2(dur) {
    const Wd = kWf(); const S = mkBase(Wd, LC, {});
    const W = wallG(Wd, -.1, PLY, 1, 3.0, 1.22), B = bigMouth(W, .5), N = note(B, -1.5, .1, 'coin');
    const ck = mk3(Wd, 'cross'), sk = shock(Wd, 0xff7a7a), tN = tagN(Wd, ['לא', 'בפה'], 'red');
    Wd.on(t => {
      S.idle(t); fin(W, 1, popE(P(.2, 1.0, t)), 0);
      const go = sm(P(1.6, 3.6, t));
      N.visible = t > .8; N.position.set(lerp(-1.55, 0, go), .2 + .03 * Math.sin(t * 3), .09); N.rotation.z = .12 * Math.sin(t * 4) * (1 - go) + .04 * Math.sin(t * 2.2); N.scale.setScalar(1.2);
      fin(B, 1, 1, Math.sin(t * 3.4) * sm(P(3.6, 4.2, t)));
      stamp(ck, sk, t, 3.8, W.position.x + 1.72, PLY + .2);
      tN.set([0, 1.05, .1], popE(P(6.0, 6.8, t)) * pulse(t));
      const bad = sm(P(3.8, 4.6, t));
      S.faces(t, { talk: .8 * talkAmt(t, 31), smile: .2 - .8 * bad, surprise: bad * (1 - sm(P(6.5, 7.5, t))), look: [-.4, .6] }, { talk: .2 * talkAmt(t, 71), smile: .1 - .7 * bad, look: [.5, .6] });
    });
    Wd.mustSee = [{ g: B, name: 'bubble icon', from: 1.2, to: 14, minW: .14 }, { g: N, name: 'coin note', from: 1.2, to: 14, minW: .05 }];
    finish(Wd, S, tN.gs.concat([ck.g]), [W]);
    Wd.cam = shots([4.6, 4.7, 4.7], SP, 9, 1.27);
    return Wd;
  }

  // ---------------------------------------------------------------- 3. BEAT 42-56: the coin note opens in the bubble, a grey cloud slides across the sun, the plate dims; plaque "צער" (no check, no cross)
  function s3(dur) {
    const Wd = kWf(); const S = mkBase(Wd, LC, {});
    const W = wallG(Wd, 0, PLY, 1, 3.2, 1.22), B = bigMouth(W, .78), N = note(W, .78, .2, 'coin');
    const SC = sub(W, -.8, 0, 0); ghost(SC, 0, 0, .045, 1.4, 1.16);
    const sun = sunIc(SC, 0, .18, 1), CL = cloudIc(SC, .55, .15), P1 = sub(SC, 0, 0, .06); plq(P1, 'צער', 0, -.39, .72);
    const veil = tr(part(W, rect(3.15, 1.18), 0x40444c, 0, 0, .004));
    const tN = tagN(Wd, ['גורם', 'צער'], 'grey');
    Wd.on(t => {
      S.idle(t); fin(W, 1, popE(P(.2, 1.0, t)), 0); sun.spin(t);
      const op = sm(P(2.0, 3.4, t)), cov = sm(P(2.6, 5.6, t));
      N.scale.set(lerp(.3, 1.25, op), 1.25, 1); N.rotation.z = .04 * Math.sin(t * 3);
      CL.visible = t > 2.2; CL.position.x = lerp(.62, .06, cov) + .05 * Math.sin(t * 1.4); CL.scale.setScalar(.95 + .03 * Math.sin(t * 2));
      veil.visible = cov > .02; veil.material.opacity = .2 * cov;
      P1.visible = t > 4.4; P1.scale.setScalar(Math.max(.001, popE(P(4.4, 5.2, t))));
      tN.set([0, 1.05, .1], popE(P(7.0, 7.8, t)) * pulse(t));
      S.faces(t, { talk: .8 * talkAmt(t, 31), smile: .1 - .7 * cov, look: [cov > .5 ? -.6 : .1, .6] }, { talk: .2 * talkAmt(t, 71), smile: .1 - .6 * cov, look: [-.4, .6] });
    });
    Wd.mustSee = [{ g: SC, name: 'sun and cloud', from: 1.2, to: 14, minW: .14 }, { g: CL, name: 'cloud', from: 3.6, to: 14, minW: .06 }, { g: B, name: 'bubble icon', from: 1.2, to: 14, minW: .12 }, { g: P1, name: 'plaque sorrow', from: 5.4, to: 14, minW: .06 }];
    finish(Wd, S, tN.gs, [W]);
    Wd.cam = shots([4.6, 4.7, 4.7], SP, 13, 1.27);
    return Wd;
  }

  // ---------------------------------------------------------------- 4. BEAT 56-72 (bad, 16 s): coin note and book note side by side; both go into the bubble, the sun stays clear; cross on the bubble
  function s4(dur) {
    const Wd = kWf(); const S = mkBase(Wd, LC, {});
    const W = wallG(Wd, -.1, PLY, 1, 3.3, 1.22), B = bigMouth(W, .62), N = note(B, 0, 0, 'coin'), M = note(B, 0, 0, 'book');
    const sun = sunIc(W, -1.35, .32, .5);
    const ck = mk3(Wd, 'cross'), sk = shock(Wd, 0xff7a7a), tN = tagN(Wd, ['גם', 'רוחנית'], 'red');
    Wd.on(t => {
      S.idle(t); fin(W, 1, popE(P(.2, 1.0, t)), 0); sun.spin(t);
      const a = sm(P(1.6, 3.2, t)), b = sm(P(4.0, 6.2, t));
      N.visible = M.visible = t > .8;
      N.position.set(lerp(-1.24, .3, a), lerp(-.15, .2, a) + .02 * Math.sin(t * 3), .09); N.rotation.z = .05 * Math.sin(t * 2.4);
      M.position.set(lerp(-1.78, -.28, b), lerp(-.15, .2, b) + .02 * Math.sin(t * 3 + 2), .1); M.rotation.z = .05 * Math.sin(t * 2.1 + 1); M.scale.setScalar(1.05 + .1 * Math.sin(PI * b));
      fin(B, 1, 1, Math.sin(t * 3.4) * sm(P(6.2, 6.8, t)));
      stamp(ck, sk, t, 4.6, W.position.x + 1.86, PLY + .2);
      tN.set([0, 1.05, .1], popE(P(8.0, 8.8, t)) * pulse(t));
      const bad = sm(P(4.6, 5.4, t));
      S.faces(t, { talk: .8 * talkAmt(t, 31), smile: .2 - .8 * bad, surprise: bad * (1 - sm(P(7.5, 8.5, t))), look: [t < 6 ? -.6 : -.2, .6] }, { talk: .2 * talkAmt(t, 71), smile: .1 - .7 * bad, look: [.5, .6] });
    });
    Wd.mustSee = [{ g: B, name: 'bubble icon', from: 1.2, to: 16, minW: .14 }, { g: M, name: 'book note', from: 1.2, to: 16, minW: .04 }, { g: N, name: 'coin note', from: 1.2, to: 16, minW: .04 }];
    finish(Wd, S, tN.gs.concat([ck.g]), [W]);
    Wd.cam = shots([5.0, 5.5, 5.5], SP, 17, 1.27);
    return Wd;
  }

  // ---------------------------------------------------------------- 5. BEAT 72-86 (good): the note slides LEFT into the heart, which fills warm red; the sun stays clear; check away from the bubble side
  function s5(dur) {
    const Wd = kWf(); const S = mkBase(Wd, LC, { sx: -2.75, sy: 1.5 });
    const W = wallG(Wd, 0, PLY, 1, 3.0, 1.22), Z = sub(W, -.45, 0, 0); ghost(Z, 0, 0, .045, 1.44, 1.16);
    const H = heartIc(Z, 0, .17, 1.0); plq(Z, 'בלב', 0, -.4, .72);
    const N = note(Z, 1.45, .1, 'coin'), sun = sunIc(W, 1.1, .25, .6);
    const ck = mk3(Wd, 'check'), sk = shock(Wd, 0x66ff88), tN = tagN(Wd, ['בהרהור', 'הלב'], 'green');
    Wd.on(t => {
      S.idle(t); fin(W, 1, popE(P(.2, 1.0, t)), 0); sun.spin(t);
      const go = sm(P(1.6, 3.6, t)), f = sm(P(3.4, 4.8, t));
      N.visible = t > .8; N.position.set(lerp(1.07, 0, go), lerp(-.22, .2, go) + .02 * Math.sin(t * 3), .09); N.rotation.z = .1 * Math.sin(t * 3) * (1 - go) + .03 * Math.sin(t * 2); N.scale.setScalar(1 - .15 * go);
      H.fill(f, t); H.g.scale.setScalar(1 + .035 * Math.sin(t * 3.2) * f);
      stamp(ck, sk, t, 3.8, W.position.x - 1.72, PLY + .2);
      tN.set([0, 1.05, .1], popE(P(6.0, 6.8, t)) * pulse(t));
      const good = sm(P(3.8, 4.6, t));
      S.faces(t, { talk: .25 * talkAmt(t, 31), smile: .2 + .8 * good, look: [-.5, .6] }, { talk: .8 * talkAmt(t, 71), smile: .3 + .7 * good, look: [t < 4 ? .7 : .2, .6] });
    });
    Wd.mustSee = [{ g: Z, name: 'heart icon', from: 1.2, to: 14, minW: .14 }, { g: N, name: 'coin note', from: 1.2, to: 14, minW: .04 }, { g: sun.g, name: 'clear sun', from: 1.2, to: 14, minW: .04 }];
    finish(Wd, S, tN.gs.concat([ck.g]), [W]);
    Wd.cam = shots([4.6, 4.7, 4.7], SP, 21, 1.27);
    return Wd;
  }

  // ---------------------------------------------------------------- 6. BEAT 86-100 (good): a wide cream page "מי שבירך / שבת היא מלזעוק", the words light right to left; check on the page
  function s6(dur) {
    const Wd = kWf(); const S = mkBase(Wd, LC, { sx: -2.75, sy: 1.5 });
    const W = wallG(Wd, -.1, PLY, 1, 2.9, 1.22), PG = sub(W, 0, 0, .02); ghost(PG, 0, 0, .1, 2.7, 1.1);
    part(PG, rr(2.76, 1.12, .08), DARK, 0, 0, 0); part(PG, rr(2.68, 1.04, .06), CREAM, 0, 0, .003);
    const WORDS = [['מי', .4, .25, .5], ['שבירך', -.36, .25, .86], ['שבת', .82, -.25, .66], ['היא', .08, -.25, .58], ['מלזעוק', -.78, -.25, .86]];
    const hl = WORDS.map(([tx, x, y, w]) => { const m = part(PG, rr(w, .44, .1), 0xffd860, x, y, .008); word(PG, tx, INK, w - .03, .44, x, y, .02); return m; });
    const ck = mk3(Wd, 'check'), sk = shock(Wd, 0x66ff88), tN = tagN(Wd, ['מי', 'שבירך'], 'green');
    Wd.on(t => {
      S.idle(t); fin(W, 1, popE(P(.2, 1.0, t)), 0);
      const o = sm(P(.6, 2.0, t)); PG.scale.set(Math.max(.02, o), 1, 1);
      hl.forEach((m, i) => { const k = sm(P(2.6 + i * 1.3, 3.0 + i * 1.3, t)); m.visible = k > .02; m.scale.setScalar(Math.max(.001, k) * (1 + .04 * Math.sin(t * 3 + i))); });
      stamp(ck, sk, t, 3.6, W.position.x + 1.72, PLY + .2);
      tN.set([0, 1.05, .1], popE(P(9.4, 10.2, t)) * pulse(t));
      const good = sm(P(3.6, 4.4, t));
      S.faces(t, { talk: .9 * talkAmt(t, 31), smile: .3 + .7 * good, look: [-.4, .6] }, { talk: .2 * talkAmt(t, 71), smile: .2 + .8 * good, look: [.5, .6] });
    });
    Wd.mustSee = [{ g: PG, name: 'page mi sheberach', from: 2.2, to: 14, minW: .2 }];
    finish(Wd, S, tN.gs.concat([ck.g]), [W]);
    Wd.cam = shots([4.6, 4.7, 4.7], SP, 25, 1.27);
    return Wd;
  }

  // ---------------------------------------------------------------- ANSWER 100-120: both heroes smiling, the glowing heart small on the wall; no cross
  function answerBg(dur) {
    const LIFT = 1.3;
    const Wd = kWf(); const S = mkBase(Wd, LIFT, { hs: .8, bx: -1.6, nx: 1.7, sx: -2.0, sy: LIFT + 1.22 });
    const W = wallG(Wd, 2.0, 2.58, .6, 1.2, 1.2), H = heartIc(W, 0, 0, .8);
    Wd.on(t => {
      S.idle(t); H.fill(1, t); H.g.scale.setScalar(1 + .05 * Math.sin(t * 2.6));
      S.faces(t, { talk: .25 * talkAmt(t, 31), smile: 1, look: [-.3, 0] }, { talk: .1 * talkAmt(t, 71), smile: .9, look: [.3, 0] });
    });
    finish(Wd, S, [], [W]); Wd.mustSee = heroSee(S, 20, 1); Wd.ansD = 6.4;
    Wd.camAns = cuts([[20, HH(crane([0, 1.6, -1.0], { dur: 20, dist0: 5.2, dist1: 4.8, h0: .3, h1: .5, a0: 8, a1: -6, fov0: 42, fov1: 42, ease: 'out' }), 28)]]);
    return Wd;
  }

  return { hook, scenes: [s1, s2, s3, s4, s5, s6], answer: answerBg };
};

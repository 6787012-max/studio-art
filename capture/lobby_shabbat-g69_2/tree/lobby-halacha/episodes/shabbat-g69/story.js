// shabbat-g69 story (24/12/2026) - egg salad on Shabbat: thick mixture (no kneading, even with a change); food that spoils if made the day before may be made with a change:
// oil first in the plate then eggs, mix lengthwise and crosswise with a fork, peel close to the meal. Objects only, no human figures.
// Built from shabbat-g68 (frame-fit block, tags, faces, camera helpers). Heroes: an EGG lying on its side (left) and a low wide yellow OIL TIN (right).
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
  // ---------------------------------------------------------------- props: heroes = EGG lying on its side (left) + low wide yellow OIL TIN (right), side by side on the counter
  const DARK = 0x2b2b33, EGGC = 0xfff3dc, YOLK = 0xffc21a, OIL = 0xffd21f, TIN = 0xf4c21c, TIND = 0xc48f0a, CREAM = 0xfff4d2;
  const STEEL = 0xc9d3dc, BLOB = 0xf6cc22, DULL = 0x9c9c94, SHELL = 0xc98f5c, PLT = 0xfdfdfd, PRIM = 0x4f86c6;
  const BO = { bx: -1.3, nx: 1.0 }, HS2 = 1.05, PYY = 2.02;
  const noShadow = m => { m.g.traverse(o => { o.castShadow = false; }); return m; };   // the mark shadow on the wall read as a finger (23/12)
  const mk3 = (Wd, k) => noShadow(mark3d(Wd, k, .5));
  const word = (g, text, col, w, h, x, y, z) => { const m = texPlane(w, h, drawText(text, col), { cw: 256 }); m.position.set(x, y, z || .03); g.add(m); return m; };
  function mkBase(Wd, L, o) {
    o = o || {};
    const hs = o.hs || HS2, bx = o.bx === undefined ? BO.bx : o.bx, nx = o.nx === undefined ? BO.nx : o.nx;
    const sx = o.sx === undefined ? -2.0 : o.sx, sy = o.sy === undefined ? 2.3 : o.sy;
    const add = (m, p) => { m.position.set(p[0], p[1], p[2]); Wd.add(m); return m; };
    add(box(14, 6, .3, WALLC), [0, 3, -2.05]);
    for (let i = -8; i <= 8; i++) add(box(.014, 6, .004, 0xb3cfda, { ink: false }), [i * .8, 3, -1.898]);
    for (let j = 1; j <= 7; j++) add(box(14, .014, .004, 0xb3cfda, { ink: false }), [0, j * .8, -1.898]);
    add(box(14, .12, 6, 0xcfc6b8), [0, -.06, .5]);
    add(box(7.6, L, 2.25, 0xb98a5e), [0, L / 2, -.775]);
    const sign = texPlane(.62, .3, drawTag('שבת', ST.gold), { cw: 360 }); sign.position.set(sx, sy, WZ + .03); Wd.add(sign);
    // hero 1: the EGG lying on its side: a long oval shell, long axis horizontal, small speckles and a light patch, face on the front
    const BT = new THREE.Group(); BT.position.set(bx, L, HZ0); BT.scale.setScalar(hs); Wd.add(BT);
    const egg = ball(.35, EGGC); egg.scale.set(1.57, 1, .92); egg.position.set(0, .35, 0); BT.add(egg);
    const front = (x, y) => .322 * Math.sqrt(Math.max(0, 1 - (x / .55) ** 2 - ((y - .35) / .35) ** 2)) + .006;
    for (const [x, y] of [[-.38, .42], [-.32, .24], [.36, .46], [.41, .28], [.27, .17]]) part(BT, circ(.016), 0xd9b98c, x, y, front(x, y));
    const gl = part(BT, circ(.05), 0xffffff, -.27, .52, front(-.27, .52) + .008); gl.scale.set(1.6, .7, 1);
    const tg = new THREE.Group(); BT.add(tg); ghost(tg, 0, .33, .34, .9, .46);
    const btF = face(Wd, { w: .38, parent: BT, pos: [0, .31, .345], seed: 69 });
    // hero 2: the OIL TIN: a low wide yellow can with rounded edges, two seam rims and a cream label "שמן" above the face; no spout, no cap
    const BN = new THREE.Group(); BN.position.set(nx, L, HZ0); BN.scale.setScalar(hs); Wd.add(BN);
    BN.add(box(1.04, .76, .46, TIN, { pos: [0, .4, 0] }));
    for (const x of [-.52, .52]) { const c = cyl(.08, .08, .76, TIN); c.position.set(x, .4, .14); BN.add(c); }
    for (const y of [.035, .765]) BN.add(box(1.22, .07, .48, TIND, { pos: [0, y, 0] }));
    part(BN, rr(.6, .25, .06), DARK, 0, .605, .236); part(BN, rr(.56, .21, .05), CREAM, 0, .605, .239);
    const lbl = word(BN, 'שמן', INK, .46, .21, 0, .603, .243);
    const ng = new THREE.Group(); BN.add(ng); ghost(ng, 0, .4, .25, 1.1, .7);
    const bnF = face(Wd, { w: .38, parent: BN, pos: [0, .25, .25], seed: 70 });
    const arc = bnF.g.children[0].children.find(m => m.geometry && m.geometry.type === 'TorusGeometry');
    const S = { sign, BT, BN, tg, ng, btF, bnF, lbl };
    S.faces = (t, a, b) => { btF.set(t, a); bnF.set(t, b); if (!o.keepMouth && arc) arc.position.y -= .4 * .075; };
    S.idle = t => { BT.rotation.z = .02 * Math.sin(t * 1.7); BN.rotation.z = .01 * Math.sin(t * 1.3 + 1); };
    return S;
  }
  // ---------------------------------------------------------------- flat wall icons
  const fin = (g, s, k, L2) => { g.scale.setScalar(Math.max(.001, s * (.75 + .25 * k) * (1 + .03 * (L2 || 0)))); g.visible = k > .02; };
  const plq = (g, text, x, y, w) => { part(g, rr(w + .05, .49, .09), DARK, x, y, .008); part(g, rr(w, .44, .07), 0xfff0b0, x, y, .012); return word(g, text, INK, w - .06, .36, x, y, .022); };
  const sub = (par, x, y, z) => { const g = new THREE.Group(); g.position.set(x || 0, y || 0, z || 0); par.add(g); return g; };
  // flat round plate seen from above
  function plate(par, x, y, r) {
    const g = sub(par, x, y, .02);
    part(g, circ(r + .025), DARK, 0, 0, 0); part(g, circ(r), PRIM, 0, 0, .002); part(g, circ(r - .045), PLT, 0, 0, .004); part(g, circ(r - .11), 0xe9eef2, 0, 0, .006);
    ghost(g, 0, 0, .05, r * 2, r * 2);
    return g;
  }
  // flat egg icon: white oval with a yellow centre
  function eggIc(par, x, y, s, a) {
    const g = sub(par, x, y, .03); g.scale.setScalar(s); g.rotation.z = a || 0;
    const o = part(g, circ(.11), DARK, 0, 0, 0); o.scale.set(1.28, .98, 1); const w = part(g, circ(.096), 0xffffff, 0, 0, .002); w.scale.set(1.3, .97, 1); part(g, circ(.045), YOLK, .015, 0, .004);
    return g;
  }
  function drop(par, x, y, s) {
    const g = sub(par, x, y, .035); g.scale.setScalar(s);
    part(g, shp(q => { q.moveTo(0, .12); q.quadraticCurveTo(.11, -.02, .06, -.06); q.quadraticCurveTo(0, -.11, -.06, -.06); q.quadraticCurveTo(-.11, -.02, 0, .12); }), 0xc98a00, 0, 0, 0);
    return g;
  }
  const lumpy = (R, k) => shp(p => { for (let i = 0; i <= 48; i++) { const a = i / 48 * 2 * PI, r = R * (1 + k * Math.sin(a * 5) + .5 * k * Math.sin(a * 3 + 1)); if (i) p.lineTo(r * Math.cos(a), r * Math.sin(a)); else p.moveTo(r * Math.cos(a), r * Math.sin(a)); } });
  function blob(par, x, y, R) {
    const g = sub(par, x, y, .045);
    part(g, lumpy(R + .025, .1), DARK, 0, 0, 0); part(g, lumpy(R, .1), BLOB, 0, 0, .003);
    for (const [u, v, c] of [[-.45, .2, 0xffffff], [.35, .35, 0xfff0a0], [.2, -.3, 0xffffff], [-.2, -.45, 0xfff0a0], [.05, .1, 0xffffff]]) part(g, circ(R * .11), c, u * R, v * R, .006);
    return g;
  }
  // flat fork, tines toward +y
  function fork(par) {
    const g = sub(par, 0, 0, .09); ghost(g, 0, -.06, 0, .3, .72); const inner = sub(g, 0, 0, 0), ms = [];
    const p = (geo, col, x, y, z) => { const m = tr(part(inner, geo, col, x, y, z)); ms.push(m); return m; };
    p(rr(.11, .44, .05), DARK, 0, -.2, 0); p(rr(.075, .41, .035), STEEL, 0, -.2, .003);
    p(rr(.25, .13, .05), DARK, 0, .07, .001); p(rr(.21, .095, .035), STEEL, 0, .07, .004);
    for (let i = 0; i < 4; i++) { const x = -.082 + i * .055; p(rect(.045, .2), DARK, x, .2, .0015); p(rect(.025, .19), STEEL, x, .2, .0045); }
    return { g, alpha: a => { g.visible = a > .02; ms.forEach(m => { m.material.opacity = a; }); } };
  }
  // flat egg-salad bowl icon; dull(k) turns it grey
  function salad(par, x, y) {
    const g = sub(par, x, y, .03), cols = [];
    const p = (geo, col, u, v, z, gr) => { const m = part(g, geo, col, u, v, z); cols.push([m, new THREE.Color(col), new THREE.Color(gr)]); return m; };
    part(g, shp(q => { q.moveTo(-.33, .02); q.lineTo(.33, .02); q.quadraticCurveTo(.3, -.24, .13, -.25); q.lineTo(-.13, -.25); q.quadraticCurveTo(-.3, -.24, -.33, .02); }), DARK, 0, 0, 0);
    p(shp(q => { q.moveTo(-.3, 0); q.lineTo(.3, 0); q.quadraticCurveTo(.27, -.21, .12, -.22); q.lineTo(-.12, -.22); q.quadraticCurveTo(-.27, -.21, -.3, 0); }), PRIM, 0, 0, .002, 0x74787e);
    for (const [u, v, r] of [[-.17, .06, .1], [0, .11, .12], [.17, .06, .1]]) { part(g, circ(r + .018), DARK, u, v, .001); p(circ(r), BLOB, u, v, .004, DULL); }
    for (const [u, v] of [[-.1, .09], [.11, .1]]) { p(circ(.05), 0xffffff, u, v, .007, 0xc6c6c0); p(circ(.022), YOLK, u, v, .009, 0x84847c); }
    return { g, dull: k => cols.forEach(([m, a, b]) => m.material.color.copy(a).lerp(b, k)) };
  }
  function band(g, x0, x1, y) {   // flat time strip, time runs right to left (arrow head on the left)
    part(g, rect(x1 - x0 + .03, .13), DARK, (x0 + x1) / 2, y, .006); part(g, rect(x1 - x0, .09), 0x6fb4e8, (x0 + x1) / 2, y, .009);
    const hd = part(g, tri(.26, .2), DARK, x0, y, .012); hd.rotation.z = PI / 2;
    const d = part(g, circ(.06), 0xe07a20, x1, y, .016);
    return t => { d.position.x = x1 - (x1 - x0) * ((t * .22) % 1); };
  }
  // camera: three shots (wide truck, medium push, close insert) summing to the beat
  const shots = (d, sp, sd, ty) => { ty = ty || 1.27; return cuts([
    [d[0], HH(punch(truck([sp[0][0], ty, -.3], { dur: d[0], dist0: sp[0][1], dist1: sp[0][1] - .15, h0: .65, h1: .55, a0: -5, a1: 4, fov0: 42, fov1: 42 }), [2.5]), sd)],
    [d[1], HH(pushIn([sp[1][0] + .06, ty, -.3], { dur: d[1], dist0: sp[1][1], dist1: sp[1][1] - .2, h0: .85, h1: .7, a0: 5, a1: -3, fov0: 42, fov1: 42 }), sd + 1)],
    [d[2], HH(insert([sp[2][0] - .04, ty, -.3], { dur: d[2], dist0: sp[2][1], dist1: sp[2][1] - .1, h0: .4, h1: .3, a0: -4, a1: 3, fov0: 40, fov1: 40 }), sd + 2)]
  ]); };
  const finish = (Wd, S, occ, fixed) => { Wd.heroes = [S.BT, S.BN]; Wd.center = [0, 0]; Wd.occ = occ; Wd.fixed = [S.sign].concat(fixed); };
  const wob = t => .06 * Math.sin(t * 3), pulse = t => 1 + .04 * Math.sin(t * 3);
  const SP = [[-.1, 5.25], [0, 5.1], [-.1, 5.0]];
  const heroSee = (S, to, from) => [{ g: S.tg, name: 'egg', from: from || .3, to, minW: .05 }, { g: S.ng, name: 'oil tin', from: from || .3, to, minW: .05 }];
  // a check / cross placed beside the thing it judges, with its shock ring
  const stamp = (ck, sk, t, t0, x, y) => { const cp = [x, y, WZ + .2]; ck.set(cp, popE(P(t0, t0 + .7, t)) * (.62 + .04 * Math.sin(t * 4)), wob(t)); sk.set([cp[0], cp[1], cp[2] - .05], P(t0, t0 + .7, t), .7); };

  // ---------------------------------------------------------------- 0. HOOK 0-14: extreme close-up on the egg, pull out to both heroes and the sign "שבת"; "?"
  function hook(dur) {
    const Wd = kWf(); const S = mkBase(Wd, LC, { sy: 1.95, sx: -1.6 });
    const qT = tag(Wd, '?', 'grey', .6);
    Wd.on(t => {
      S.idle(t); S.sign.visible = t > 2.9; S.lbl.visible = t > 2.9;
      S.faces(t, { talk: t > 2 ? .7 * talkAmt(t, 69) : 0, smile: .1, look: [.6, .1] }, { talk: t > 8 ? .45 * talkAmt(t, 70) : 0, smile: .2, look: [-.6, .1] });
      qT.set([-.2, 1.9, .1], popE(P(3.5, 4.3, t)) * (1 + .09 * Math.sin(t * 4)), .08 * Math.sin(t * 3));
    });
    Wd.mustSee = [{ g: S.tg, name: 'egg', from: .3, to: 14, minW: .05 }, { g: S.ng, name: 'oil tin', from: 3.5, to: 14, minW: .05 }, { g: S.sign, name: 'sign shabbat', from: 3.5, to: 14, minW: .05 }];
    finish(Wd, S, [qT.g], []); Wd.noQ = true;
    Wd.cam = cuts([
      [3, HH(pullOut([-1.3, .76, -.3], { dur: 3, dist0: 2.6, dist1: 3.3, h0: .15, h1: .35, a0: -8, a1: 4, fov0: 36, fov1: 40 }), 1)],
      [5, HH(punch(truck([-.2, .95, -.3], { dur: 5, dist0: 5.0, dist1: 4.85, h0: .65, h1: .55, a0: -5, a1: 4, fov0: 42, fov1: 42 }), [1.3]), 2)],
      [6, HH(pullOut([-.2, .95, -.3], { dur: 6, dist0: 4.7, dist1: 5.4, h0: .5, h1: .9, a0: 5, a1: -4, fov0: 42, fov1: 42 }), 3)]
    ]);
    return Wd;
  }

  // ---------------------------------------------------------------- 1. BEAT 14-28: egg pieces and oil drops meet on the plate and become one thick blob; plaque "עבה" (no check, no cross)
  function s1(dur) {
    const Wd = kWf(); const S = mkBase(Wd, LC, {});
    const W = wallG(Wd, 0, 1.99, 1, 2.3, 1.2), PL = plate(W, .48, 0, .55), Q = sub(W, -.7, 0, 0); PL.scale.setScalar(1.17);
    plq(Q, 'עבה', 0, 0, .72);
    const START = [[-.34, .2], [.33, .22], [-.3, -.24], [.3, -.26], [0, .36]];
    const eggs = START.map((p, i) => eggIc(PL, p[0], p[1], .9, i));
    const drops = [[0, -.38], [-.4, -.02], [.4, -.02], [-.14, .28], [.15, -.14]].map(p => ({ d: drop(PL, p[0], p[1], .85), p }));
    const B = blob(PL, 0, 0, .34);
    const tN = tagN(Wd, ['תערובת', 'עבה'], 'gold');
    Wd.on(t => {
      S.idle(t); fin(W, 1, popE(P(.2, 1.0, t)), 0);
      const m = sm(P(3.0, 5.6, t)), made = sm(P(5.2, 6.4, t));
      eggs.forEach((g, i) => { g.visible = t > .9 + i * .25 && made < .6; g.position.set(lerp(START[i][0], .08 * Math.cos(i * 1.3), m), lerp(START[i][1], .08 * Math.sin(i * 1.3), m), .03); g.rotation.z = i + t * .6 * m; });
      drops.forEach((o, i) => { o.d.visible = t > 1.6 + i * .25 && made < .6; o.d.position.set(lerp(o.p[0], 0, m), lerp(o.p[1], 0, m) + .02 * Math.sin(t * 5 + i), .035); });
      B.visible = made > .02; B.scale.set(made * (1 + .05 * Math.sin(t * 2.6)), made * (1 - .05 * Math.sin(t * 2.6)), 1); B.rotation.z = .1 * Math.sin(t * .9);
      fin(Q, 1, popE(P(6.6, 7.4, t)), Math.sin(t * 3));
      tN.set([-.5, 1.55, .1], popE(P(8.2, 9.0, t)) * pulse(t));
      S.faces(t, { talk: .8 * talkAmt(t, 69), smile: .3, look: [t < 7 ? .6 : .2, .6] }, { talk: .2 * talkAmt(t, 70), smile: .2, look: [-.5, .5] });
    });
    Wd.mustSee = [{ g: PL, name: 'plate with thick mixture', from: 1.2, to: 14, minW: .14 }, { g: Q, name: 'plaque thick', from: 7.6, to: 14, minW: .06 }];
    finish(Wd, S, tN.gs, [W]);
    Wd.cam = shots([4.6, 4.7, 4.7], SP, 5, 1.38);
    return Wd;
  }

  // ---------------------------------------------------------------- 2. BEAT 28-42 (bad): the kneaded blob "לישה", beside it "שינוי" in a dashed frame; red cross on the blob
  function s2(dur) {
    const Wd = kWf(); const S = mkBase(Wd, LC, {});
    const W = wallG(Wd, -.1, 1.99, 1, 2.8, 1.2), BG = sub(W, .68, 0, 0), P1 = sub(W, -.68, 0, 0);
    ghost(BG, 0, 0, .08, 1.14, 1.1); const B = blob(BG, 0, .18, .34); B.userData.k = 1;
    plq(BG, 'לישה', 0, -.33, .9);
    ghost(P1, 0, 0, .03, 1.14, .8); plq(P1, 'שינוי', 0, 0, .9);
    const dashes = [];
    for (let i = 0; i < 6; i++) for (const y of [-.36, .36]) dashes.push(part(P1, rect(.1, .03), DARK, -.5 + i * .2, y, .02));
    for (let j = 0; j < 4; j++) for (const x of [-.56, .56]) dashes.push(part(P1, rect(.03, .1), DARK, x, -.24 + j * .16, .02));
    const ck = mk3(Wd, 'cross'), sk = shock(Wd, 0xff7a7a), tN = tagN(Wd, ['גם', 'בשינוי'], 'red');
    Wd.on(t => {
      S.idle(t); fin(W, 1, popE(P(.2, 1.0, t)), 0);
      const kn = Math.sin(t * 4.2);
      B.scale.set(1 + .12 * kn, 1 - .12 * kn, 1); B.rotation.z = .25 * Math.sin(t * 2.1);
      fin(P1, 1, popE(P(1.4, 2.2, t)), Math.sin(t * 3));
      dashes.forEach((m, i) => { m.visible = t > 1.8 && (Math.floor(t * 4) + i) % 7 !== 0; });
      stamp(ck, sk, t, 3.0, W.position.x + 1.68, PYY + .12);
      tN.set([-.5, 1.55, .1], popE(P(6.0, 6.8, t)) * pulse(t));
      const bad = sm(P(3.0, 3.8, t));
      S.faces(t, { talk: .8 * talkAmt(t, 69), smile: .2 - .8 * bad, surprise: bad * (1 - sm(P(6, 7, t))), look: [.6, .6] }, { talk: .2 * talkAmt(t, 70), smile: .1 - .7 * bad, look: [-.4, .6] });
    });
    Wd.mustSee = [{ g: BG, name: 'blob kneading', from: 1.2, to: 14, minW: .12 }, { g: P1, name: 'plaque change', from: 2.6, to: 14, minW: .12 }];
    finish(Wd, S, tN.gs.concat([ck.g]), [W]);
    Wd.cam = shots([4.6, 4.7, 4.7], SP, 9, 1.38);
    return Wd;
  }

  // ---------------------------------------------------------------- 3. BEAT 42-56 (good): time strip right to left; the salad made "ערב שבת" turns dull, the one made on "שבת" stays yellow; check on it
  function s3(dur) {
    const Wd = kWf(); const S = mkBase(Wd, LC, { sx: -2.45, sy: 1.45 });
    const W = wallG(Wd, .1, 2.02, .95, 3.2, 1.2);
    const run = band(W, -1.35, 1.45, -.12);
    const block = (x, w) => { part(W, rr(w + .05, .49, .09), DARK, x, -.39, .018); part(W, rr(w, .44, .07), 0xfff0b0, x, -.39, .022); };
    block(.95, 1.0); word(W, 'ערב', INK, .44, .36, 1.19, -.39, .032); word(W, 'שבת', INK, .44, .36, .71, -.39, .032);
    block(-.95, .62); word(W, 'שבת', INK, .54, .36, -.95, -.39, .032);
    const R = salad(W, .93, .33), L = salad(W, -.93, .33);
    for (const q of [R, L]) { q.g.scale.setScalar(1.8); ghost(q.g, 0, -.02, .02, .68, .46); }
    const waves = [-.13, .13].map(dx => Array.from({ length: 6 }, (_, k) => part(W, rr(.075, .035, .015), 0x55555a, .95 + dx, .77 + k * .024, .05)));
    const ck = mk3(Wd, 'check'), sk = shock(Wd, 0x66ff88), tN = tagN(Wd, ['טעמו', 'מתקלקל'], 'green');
    Wd.on(t => {
      S.idle(t); fin(W, .95, popE(P(.2, 1.0, t)), 0); run(t);
      const d = sm(P(2.0, 3.6, t)); R.dull(d);
      waves.forEach((w, j) => w.forEach((m, k) => { m.visible = d > k / 7; m.position.x = .93 + (j ? .17 : -.17) + .035 * Math.sin(k * 1.9 - t * 4); m.position.y = .77 + k * .024; }));
      R.g.rotation.z = .02 * Math.sin(t * 1.4); L.g.scale.setScalar(1.8 + .08 * Math.sin(t * 3.4) * sm(P(3.8, 4.4, t))); L.g.rotation.z = .04 * Math.sin(t * 2.2);
      stamp(ck, sk, t, 4.0, W.position.x - 1.9, PYY + .26);
      tN.set([.2, 1.55, .1], popE(P(6.0, 6.8, t)) * pulse(t));
      const good = sm(P(4.0, 4.8, t));
      S.faces(t, { talk: .8 * talkAmt(t, 69), smile: .2 + .8 * good - .8 * d * (1 - good), look: [t < 4 ? .7 : .1, .6] }, { talk: .2 * talkAmt(t, 70), smile: .1 + .7 * good, look: [-.4, .5] });
    });
    Wd.mustSee = [{ g: W, name: 'time strip', from: 1.2, to: 14, minW: .14 }, { g: R.g, name: 'salad on friday (dull)', from: 1.2, to: 14, minW: .12 }, { g: L.g, name: 'salad on shabbat', from: 1.2, to: 14, minW: .12 }];
    finish(Wd, S, tN.gs.concat([ck.g]), [W]);
    Wd.cam = shots([4.6, 4.7, 4.7], SP, 13, 1.36);
    return Wd;
  }

  // oil layer + egg pieces on a plate
  const SPOTS = [[-.24, .17], [.2, .23], [-.02, -.02], [-.27, -.17], [.26, -.1], [.04, -.29]];
  const oilLayer = (PL, r) => { const g = sub(PL, 0, 0, .012); part(g, circ(r), OIL, 0, 0, 0); part(g, shp(q => { q.moveTo(-r * .62, r * .2); q.quadraticCurveTo(-r * .45, r * .66, 0, r * .68); q.quadraticCurveTo(-r * .35, r * .5, -r * .62, r * .2); }), 0xfff29a, 0, 0, .003); return g; };

  // ---------------------------------------------------------------- 4. BEAT 56-72 (good, 16 s): FIRST the oil covers the plate ("1" "שמן"), THEN the egg pieces drop on it ("2" "ביצים")
  function s4(dur) {
    const Wd = kWf(); const S = mkBase(Wd, LC, {});
    const W = wallG(Wd, 0, 1.99, 1, 2.9, 1.2), PL = plate(W, 0, 0, .55); PL.scale.setScalar(1.17);
    const oil = oilLayer(PL, .46), stream = part(PL, rr(.09, .5, .04), OIL, 0, .34, .05);
    const eggs = SPOTS.map((p, i) => eggIc(PL, p[0], p[1], .95, i * 1.1));
    const A = sub(W, 1.08, 0, 0), B = sub(W, -1.08, 0, 0);
    ghost(A, 0, 0, .03, .66, .98); ghost(B, 0, 0, .03, .66, .98);
    plq(A, '1', 0, .27, .44); plq(A, 'שמן', 0, -.27, .62); plq(B, '2', 0, .27, .44); plq(B, 'ביצים', 0, -.27, .62);
    const ck = mk3(Wd, 'check'), sk = shock(Wd, 0x66ff88), tN = tagN(Wd, ['קודם', 'שמן'], 'green');
    Wd.on(t => {
      S.idle(t); fin(W, 1, popE(P(.2, 1.0, t)), 0);
      const o = sm(P(1.6, 4.4, t)); oil.visible = o > .02; oil.scale.setScalar(Math.max(.001, o) * (1 + .012 * Math.sin(t * 3)));
      stream.visible = t > 1.4 && t < 4.4; stream.scale.set(1 + .2 * Math.sin(t * 14), 1, 1);
      fin(A, 1, popE(P(1.2, 2.0, t)), Math.sin(t * 3)); fin(B, 1, popE(P(6.2, 7.0, t)), Math.sin(t * 3 + 2));
      eggs.forEach((g, i) => { const p = sm(P(6.4 + i * .4, 7.2 + i * .4, t)); g.visible = p > .02; g.position.y = SPOTS[i][1] + (1 - p) * .28 + .008 * Math.sin(t * 3 + i); g.scale.setScalar(.95 * (1 + .25 * (1 - p))); });
      stamp(ck, sk, t, 3.6, W.position.x + 1.74, PYY + .1);
      tN.set([-.5, 1.55, .1], popE(P(10.0, 10.8, t)) * pulse(t));
      const good = sm(P(3.6, 4.4, t));
      S.faces(t, { talk: .5 * talkAmt(t, 69), smile: .2 + .8 * good, look: [t < 6 ? .7 : .4, .6] }, { talk: .8 * talkAmt(t, 70), smile: .2 + .8 * good, look: [t < 6 ? -.6 : -.2, .6] });
    });
    Wd.mustSee = [{ g: PL, name: 'plate oil then eggs', from: 1.2, to: 16, minW: .14 }, { g: A, name: 'step 1 oil', from: 2.4, to: 16, minW: .05 }, { g: B, name: 'step 2 eggs', from: 7.4, to: 16, minW: .05 }];
    finish(Wd, S, tN.gs.concat([ck.g]), [W]);
    Wd.cam = shots([5.0, 5.5, 5.5], SP, 17, 1.38);
    return Wd;
  }

  // ---------------------------------------------------------------- 5. BEAT 72-86 (good): the fork moves lengthwise and leaves, comes back crosswise and leaves; two dashed tracks stay; "שתי" "ערב"
  function s5(dur) {
    const Wd = kWf(); const S = mkBase(Wd, LC, {});
    const W = wallG(Wd, 0, 1.99, 1, 2.7, 1.2), PL = plate(W, 0, 0, .55); PL.scale.setScalar(1.17);
    oilLayer(PL, .46);
    const eggs = SPOTS.map((p, i) => eggIc(PL, p[0], p[1], .9, i * 1.1));
    const lng = Array.from({ length: 7 }, (_, i) => part(PL, rect(.05, .085), DARK, 0, -.39 + i * .13, .065));
    const crs = Array.from({ length: 7 }, (_, i) => part(PL, rect(.085, .05), DARK, .39 - i * .13, 0, .066));
    const F = fork(PL);
    const A = sub(W, 1.04, 0, 0), B = sub(W, -1.04, 0, 0);
    plq(A, 'שתי', 0, 0, .6); plq(B, 'ערב', 0, 0, .6);
    const ck = mk3(Wd, 'check'), sk = shock(Wd, 0x66ff88), tN = tagN(Wd, ['שתי', 'וערב'], 'green');
    Wd.on(t => {
      S.idle(t); fin(W, 1, popE(P(.2, 1.0, t)), 0);
      const a = P(1.2, 4.4, t), b = P(6.2, 9.4, t), second = t >= 5.8;
      if (!second) { const y = lerp(-.45, .46, sm(a)); F.g.position.set(0, y, .09); F.g.rotation.z = 0; F.alpha(P(1.0, 1.4, t) * (1 - P(4.2, 4.9, t))); }
      else { const x = lerp(.45, -.62, sm(b)); F.g.position.set(x, 0, .09); F.g.rotation.z = PI / 2; F.alpha(P(5.8, 6.2, t) * (1 - P(9.2, 9.9, t))); }
      const ya = lerp(-.45, .46, sm(a)) + .24, xb = lerp(.45, -.62, sm(b)) - .24;
      lng.forEach(m => { m.visible = t > 1.2 && m.position.y <= ya; }); crs.forEach(m => { m.visible = t > 6.2 && m.position.x >= xb; });
      eggs.forEach((g, i) => { g.position.x = SPOTS[i][0] + .02 * Math.sin(t * 3 + i * 2); g.rotation.z = i * 1.1 + .25 * Math.sin(t * 2 + i); });
      fin(A, 1, popE(P(1.4, 2.2, t)), Math.sin(t * 3)); fin(B, 1, popE(P(6.4, 7.2, t)), Math.sin(t * 3 + 2));
      stamp(ck, sk, t, 3.6, W.position.x + 1.6, PYY + .1);
      tN.set([-.5, 1.55, .1], popE(P(10.2, 11.0, t)) * pulse(t));
      const good = sm(P(3.6, 4.4, t));
      S.faces(t, { talk: .8 * talkAmt(t, 69), smile: .2 + .8 * good, look: [.6, second ? .4 : .7] }, { talk: .2 * talkAmt(t, 70), smile: .1 + .8 * good, look: [-.5, second ? .4 : .7] });
    });
    Wd.mustSee = [{ g: PL, name: 'plate with tracks', from: 1.2, to: 14, minW: .14 }, { g: F.g, name: 'fork lengthwise', from: 1.6, to: 4.0, minW: .02 }, { g: F.g, name: 'fork crosswise', from: 6.6, to: 9.0, minW: .05 }];
    finish(Wd, S, tN.gs.concat([ck.g]), [W]);
    Wd.cam = shots([4.6, 4.7, 4.7], SP, 21, 1.38);
    return Wd;
  }

  // ---------------------------------------------------------------- 6. BEAT 86-100 (good): strip ending at "סעודה"; beside it the shell splits (peeled), then the fork mashes the egg into crumbs on the plate
  function s6(dur) {
    const Wd = kWf(); const S = mkBase(Wd, LC, { sx: -2.45, sy: 1.45 });
    const W = wallG(Wd, .62, PYY, 1, 2.1, 1.2), run = band(W, -.9, .98, -.3);
    part(W, rr(.83, .53, .1), DARK, -.55, -.3, .018); part(W, rr(.78, .48, .08), 0xfff0b0, -.55, -.3, .022); word(W, 'סעודה', INK, .7, .36, -.55, -.3, .032);
    const EG = sub(W, .3, .2, .04); ghost(EG, 0, 0, 0, .7, .5);
    const peeled = sub(EG, 0, 0, 0);
    const po = part(peeled, circ(.2), DARK, 0, 0, 0); po.scale.set(1.3, 1, 1); const pw = part(peeled, circ(.18), 0xffffff, 0, 0, .002); pw.scale.set(1.3, 1, 1); part(peeled, circ(.04), 0xe6eef4, -.09, .06, .004);
    // the shell: two halves of the same oval with a jagged edge
    const half = sg => { const h = sub(EG, 0, 0, .012); const oval = (rx, ry) => shp(q => { q.moveTo(0, ry); for (let i = 1; i <= 16; i++) { const a = PI / 2 - sg * i / 16 * PI; q.lineTo(rx * Math.cos(a), ry * Math.sin(a)); } for (let i = 1; i < 6; i++) q.lineTo(i % 2 ? sg * .05 : 0, -ry + i * ry / 3); q.lineTo(0, ry); });
      part(h, oval(.295, .235), DARK, 0, 0, 0); part(h, oval(.27, .21), SHELL, 0, 0, .003); for (const [u, v] of [[.12, .07], [.17, -.06], [.08, -.11]]) part(h, circ(.014), 0x9a6436, sg * u, v, .006); return h; };
    const hR = half(1), hL = half(-1);
    const Q = wallG(Wd, -1.3, 1.99, 1, 1.36, 1.2), PL = plate(Q, 0, 0, .5); PL.scale.setScalar(1.2);
    const moving = eggIc(PL, 0, 0, 1.5, 0); moving.position.z = .04;
    const crumbs = sub(PL, 0, 0, .045);
    const cr = Array.from({ length: 22 }, (_, i) => { const a = i * 2.4, r = .06 + .3 * Math.sqrt((i + .5) / 22), g = sub(crumbs, r * Math.cos(a), r * Math.sin(a), i * .0003); part(g, lumpy(.062, .18), DARK, 0, 0, 0); part(g, lumpy(.048, .18), i % 3 ? 0xffffff : YOLK, 0, 0, .002); return { g, x: r * Math.cos(a), y: r * Math.sin(a) }; });
    const F = fork(PL);
    const ck = mk3(Wd, 'check'), sk = shock(Wd, 0x66ff88), tN = tagN(Wd, ['סמוך', 'לסעודה'], 'green');
    Wd.on(t => {
      S.idle(t); run(t); fin(W, 1, popE(P(.2, 1.0, t)), 0); fin(Q, 1, popE(P(.5, 1.3, t)), 0);
      const sp = sm(P(2.0, 3.2, t));
      EG.rotation.z = t < 2 ? .12 * Math.sin(t * 9) : 0;
      hR.position.x = .26 * sp; hR.rotation.z = -.5 * sp; hL.position.x = -.26 * sp; hL.rotation.z = .5 * sp;
      hR.visible = hL.visible = t < 4.6;
      const go = sm(P(4.0, 5.2, t)); peeled.visible = go < .02; peeled.scale.setScalar(1 + .04 * Math.sin(t * 4));
      moving.visible = t > 4.0 && t < 7.2 && go > .02; moving.position.x = lerp(1.5, 0, go); moving.position.y = lerp(.2, 0, go) + .2 * Math.sin(go * PI);
      const mash = P(5.6, 9.0, t);
      moving.scale.set(1.5 * (1 + .3 * sm(P(6.0, 7.2, t))), 1.5 * (1 - .4 * sm(P(6.0, 7.2, t))), 1);
      const spread = sm(P(6.8, 8.6, t)); crumbs.visible = t >= 7.2;
      cr.forEach((c, i) => { c.g.position.x = c.x * (.55 + .45 * spread); c.g.position.y = c.y * (.55 + .45 * spread) + .006 * Math.sin(t * 4 + i); });
      F.g.position.set(.1 * Math.sin(t * 3.1), .02 + .13 * Math.abs(Math.sin(t * 5)), .09); F.g.rotation.z = PI + .3; F.alpha(P(5.4, 5.8, t) * (1 - P(9.0, 9.6, t)));
      stamp(ck, sk, t, 3.4, -2.25, PYY + .2);
      tN.set([.2, 1.55, .1], popE(P(9.2, 10.0, t)) * pulse(t));
      const good = sm(P(3.4, 4.2, t));
      S.faces(t, { talk: .8 * talkAmt(t, 69), smile: .2 + .8 * good, look: [t < 4 ? .6 : .1, .6] }, { talk: .2 * talkAmt(t, 70), smile: .1 + .8 * good, look: [-.5, .6] });
    });
    Wd.mustSee = [{ g: W, name: 'strip end at meal', from: 1.2, to: 14, minW: .14 }, { g: EG, name: 'egg peeled', from: 1.2, to: 4.0, minW: .05 }, { g: PL, name: 'plate with crumbs', from: 5.0, to: 14, minW: .12 }];
    finish(Wd, S, tN.gs.concat([ck.g]), [W, Q]);
    Wd.cam = shots([4.6, 4.7, 4.7], [[-.15, 5.45], [-.05, 5.3], [-.15, 5.2]], 25, 1.38);
    return Wd;
  }

  // ---------------------------------------------------------------- ANSWER 100-120: both heroes smiling, the plate with crumbs small on the wall; no cross
  function answerBg(dur) {
    const LIFT = 1.3;
    const Wd = kWf(); const S = mkBase(Wd, LIFT, { keepMouth: true, hs: .8, bx: -1.7, nx: 1.8, sx: -1.7, sy: LIFT + .9 });
    const W = wallG(Wd, 2.0, 2.58, .6, 1.2, 1.2), PL = plate(W, 0, 0, .55);
    const cr = Array.from({ length: 22 }, (_, i) => { const a = i * 2.4, r = .06 + .34 * Math.sqrt((i + .5) / 22), g = sub(PL, r * Math.cos(a), r * Math.sin(a), .045 + i * .0003); part(g, lumpy(.072, .18), DARK, 0, 0, 0); part(g, lumpy(.056, .18), i % 3 ? 0xffffff : YOLK, 0, 0, .002); return { g, y: r * Math.sin(a) }; });
    Wd.on(t => {
      S.idle(t);
      cr.forEach((c, i) => { c.g.position.y = c.y + .014 * Math.sin(t * 2.5 + i); }); PL.rotation.z = .08 * Math.sin(t * .8);
      S.faces(t, { talk: .25 * talkAmt(t, 69), smile: 1, look: [.3, 0] }, { talk: .1 * talkAmt(t, 70), smile: .8, look: [-.3, 0] });
    });
    finish(Wd, S, [], [W]); Wd.mustSee = heroSee(S, 20, 1); Wd.ansD = 6.4;
    Wd.camAns = cuts([[20, HH(crane([0, 1.6, -1.0], { dur: 20, dist0: 5.2, dist1: 4.8, h0: .3, h1: .5, a0: 8, a1: -6, fov0: 42, fov1: 42, ease: 'out' }), 28)]]);
    return Wd;
  }

  return { hook, scenes: [s1, s2, s3, s4, s5, s6], answer: answerBg };
};

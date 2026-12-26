// shabbat-g71 story (26/12/2026) - non-electric thermos: kli rishon or kli sheni on Shabbat. Its walls were never heated on the fire, so it is called a kli sheni.
// Objects only. Built from shabbat-g70 (room, frame-fit block, tags, camera helpers); potIcon / flameIcon from shabbat-g61; heroes: thermos jug + low steel pot.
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
  const POTG = 0xaab2bf, ORG = 0xf07818, DARK = 0x2b2b33;
  function potIcon(par, x, y, sc, col, inv) {
    const g = new THREE.Group(); g.position.set(x, y, .008); g.scale.setScalar(sc); par.add(g);
    for (const sx of [-1, 1]) part(g, rr(.2, .09, .03), 0x2b2b33, sx * .32, .03, 0);
    part(g, rr(.6, .36, .05), 0x2b2b33, 0, 0, .001); part(g, rr(.54, .3, .04), col, 0, 0, .003);
    if (!inv) part(g, rect(.5, .05), 0x3a3a44, 0, .13, .006);
    else { part(g, rect(.54, .035), 0x6e7078, 0, -.13, .006); part(g, rect(.3, .025), 0x6e7078, 0, .09, .006); }
    return g;
  }
  function flameIcon(par, x, y, sc) {
    const g = new THREE.Group(); g.position.set(x, y, .008); g.scale.setScalar(sc); par.add(g);
    part(g, circ(.1), 0x2b2b33, 0, 0, 0); part(g, tri(.2, .3), 0x2b2b33, 0, .02, 0);
    part(g, circ(.085), ORG, 0, 0, .003); part(g, tri(.17, .26), ORG, 0, .02, .003);
    part(g, circ(.045), 0xffe27a, 0, -.01, .006); part(g, tri(.09, .14), 0xffe27a, 0, .0, .006);
    return g;
  }
  // ---------------------------------------------------------------- heroes: low wide steel POT (right) + stocky blue THERMOS jug (left), both on the counter itself
  const BO = { bx: -1.2, nx: 1.15 };
  const noShadow = m => { m.g.traverse(o => { o.castShadow = false; }); return m; };
  const mk3 = (Wd, k) => noShadow(mark3d(Wd, k, .5));
  const word = (g, text, col, w, h, x, y, z) => { const m = texPlane(w, h, drawText(text, col), { cw: 256 }); m.position.set(x, y, z || .03); g.add(m); return m; };
  // a rounded square slab (the jug body / cap), toon material borrowed from box()
  function rbox(par, w, h, d, r, col, x, y, z) {
    const sh = new THREE.Shape(), a = -w / 2, b = -h / 2, bv = .03;
    sh.moveTo(a + r, b); sh.lineTo(a + w - r, b); sh.quadraticCurveTo(a + w, b, a + w, b + r); sh.lineTo(a + w, b + h - r); sh.quadraticCurveTo(a + w, b + h, a + w - r, b + h);
    sh.lineTo(a + r, b + h); sh.quadraticCurveTo(a, b + h, a, b + h - r); sh.lineTo(a, b + r); sh.quadraticCurveTo(a, b, a + r, b);
    const geo = new THREE.ExtrudeGeometry(sh, { depth: d - bv * 2, bevelEnabled: true, bevelThickness: bv, bevelSize: .012, bevelSegments: 2 });
    geo.translate(0, 0, -(d - bv * 2) / 2);
    const m = new THREE.Mesh(geo, box(.1, .1, .1, col).material); m.position.set(x || 0, y || 0, z || 0); m.castShadow = true; par.add(m); return m;
  }
  function mkBase(Wd, L, o) {
    o = o || {};
    const hs = o.hs || 1, bx = o.bx === undefined ? BO.bx : o.bx, nx = o.nx === undefined ? BO.nx : o.nx;
    const sx = o.sx === undefined ? -3.0 : o.sx, sy = o.sy === undefined ? 1.95 : o.sy;
    const add = (m, p) => { m.position.set(p[0], p[1], p[2]); Wd.add(m); return m; };
    add(box(14, 6, .3, WALLC), [0, 3, -2.05]);
    for (let i = -8; i <= 8; i++) add(box(.014, 6, .004, 0xb3cfda, { ink: false }), [i * .8, 3, -1.898]);
    for (let j = 1; j <= 7; j++) add(box(14, .014, .004, 0xb3cfda, { ink: false }), [0, j * .8, -1.898]);
    add(box(14, .12, 6, 0xcfc6b8), [0, -.06, .5]);
    add(box(7.6, L, 2.25, 0xb98a5e), [0, L / 2, -.775]);
    const sign = texPlane(.62, .3, drawTag('שבת', ST.gold), { cw: 360 }); sign.position.set(sx, sy, WZ + .03); Wd.add(sign);
    // hero 1: THERMOS, a square rounded jug, cap exactly as wide as the body and flush, flat handle plate, grey band
    const TH = new THREE.Group(); TH.position.set(bx, L, HZ0); TH.scale.setScalar(hs); Wd.add(TH);
    rbox(TH, .84, .9, .52, .1, 0x2f74c8, 0, .45, 0);
    rbox(TH, .84, .16, .52, .05, 0x9aa1ad, 0, .98, 0);
    TH.add(box(.855, .1, .535, 0xb9bec8, { pos: [0, .13, 0] }));
    TH.add(box(.13, .56, .12, 0x1f4f8a, { pos: [-.485, .5, 0] }));
    TH.add(box(.045, .36, .012, 0x12233f, { pos: [-.49, .5, .065], ink: false }));
    const tg = new THREE.Group(); TH.add(tg); ghost(tg, 0, .62, .28, .84, .62);
    const thF = face(Wd, { w: .56, parent: TH, pos: [0, .53, .275], seed: 71 });
    // hero 2: low wide steel POT, open rim, two flat side lugs, no lid knob
    const PT = new THREE.Group(); PT.position.set(nx, L, HZ0); PT.scale.setScalar(hs); Wd.add(PT);
    PT.add(cyl(.52, .5, .56, POTG, { pos: [0, .28, 0] }));
    PT.add(cyl(.55, .55, .055, 0xc9cdd4, { pos: [0, .57, 0] }));
    PT.add(cyl(.47, .47, .012, 0x2f3238, { pos: [0, .6, 0], ink: false }));
    for (const s of [-1, 1]) PT.add(box(.16, .09, .2, BLK, { pos: [s * .59, .42, 0] }));
    const pg = new THREE.Group(); PT.add(pg); ghost(pg, 0, .46, .54, 1.0, .26);
    const ptF = face(Wd, { w: .48, parent: PT, pos: [0, .29, .525], seed: 31 });
    const S = { sign, TH, PT, tg, pg, thF, ptF };
    // a = the thermos, b = the pot
    S.faces = (t, a, b) => { thF.set(t, a); ptF.set(t, b); };
    S.idle = t => { TH.rotation.z = .012 * Math.sin(t * 1.3 + 1); PT.rotation.z = .014 * Math.sin(t * 1.7); };
    return S;
  }
  // ---------------------------------------------------------------- flat wall icons: cut-away vessels seen from the side
  const sub = (par, x, y, z) => { const g = new THREE.Group(); g.position.set(x || 0, y || 0, z || 0); par.add(g); return g; };
  const fin = (g, k) => { g.scale.setScalar(Math.max(.001, .75 + .25 * k)); g.visible = k > .02; };
  const plq = (g, text, x, y, w, col) => { part(g, rr(w + .05, .49, .09), col || DARK, x, y, .008); part(g, rr(w, .44, .07), 0xfff0b0, x, y, .012); return word(g, text, col === GRN ? '#1f6a2a' : INK, w - .06, .36, x, y, .022); };
  const COLD = 0x8aa0b8, HOT = 0xff5a1a, WATER = 0x8fc8ee, WARM = 0xf29a5a;
  const poly = (par, pts, col, z) => part(par, shp(s => { s.moveTo(pts[0][0], pts[0][1]); for (const p of pts.slice(1)) s.lineTo(p[0], p[1]); s.lineTo(pts[0][0], pts[0][1]); }), col, 0, 0, z);
  // a U of walls: inner half-widths at bottom (wb) and top (wt), y from y0 to y1, thickness th
  function uWalls(g, wb, wt, y0, y1, th, col, z) {
    const xat = (s, y) => s * lerp(wb, wt, (y - y0) / (y1 - y0));
    const ms = [-1, 1].map(s => poly(g, [[xat(s, y0), y0], [xat(s, y0) + s * th, y0], [xat(s, y1) + s * th, y1], [xat(s, y1), y1]], col, z));
    ms.push(part(g, rect(wb * 2 + th * 2, th), col, 0, y0 - th / 2, z));
    return { ms, xat };
  }
  // kind: 'pot' | 'cup' | 'thermos'. returns { g, walls(k) hot share climbing from the bottom, pulse(t), water(k level, colour) }
  function vessel(par, x, y, kind, sc) {
    const g = sub(par, x, y, .02); g.scale.setScalar(sc || 1);
    let wb, wt, y0, y1, th, gw, gh;
    if (kind === 'pot') { wb = wt = .56; y0 = -.23; y1 = .25; th = .09; gw = 1.5; gh = .66; ghost(g, 0, 0, .09, gw, gh); potIcon(g, 0, 0, 1.72, COLD, false); part(g, rect(1.02, .56), 0xf4f8fb, 0, .03, .016); }
    else if (kind === 'cup') { wb = .3; wt = .46; y0 = -.34; y1 = .36; th = .08; gw = 1.1; gh = .8; }
    else { wb = wt = .49; y0 = -.31; y1 = .36; th = .06; gw = 1.34; gh = .84; }
    if (kind !== 'pot') ghost(g, 0, 0, .09, gw, gh);
    if (kind === 'thermos') { uWalls(g, wb + th + .05, wt + th + .05, y0 - th - .05, y1, .05, DARK, .018); uWalls(g, wb + th, wt + th, y0 - th, y1, .05, 0xe8eef4, .019); part(g, rect(wb * 2, y1 - y0), 0xf4f8fb, 0, (y0 + y1) / 2, .017); }
    else if (kind === 'cup') { uWalls(g, wb + .02, wt + .02, y0 - .02, y1, th, DARK, .017); poly(g, [[-wb, y0], [wb, y0], [wt, y1], [-wt, y1]], 0xf4f8fb, .0175); }
    const base = uWalls(g, wb, wt, y0, y1, th, COLD, .024);
    const hot = sub(g, 0, y0 - th, .004), inner = sub(hot, 0, -(y0 - th), 0); uWalls(inner, wb, wt, y0, y1, th, HOT, .026);
    hot.visible = false;
    const wg = sub(g, 0, y0, 0), wm = part(wg, rect(1, 1), WATER, 0, .5, .03), wave = part(g, rr(.22, .035, .017), 0xffffff, 0, 0, .034);
    let level = .001;
    return { g, base, y0, y1, wt,
      walls(k) { hot.visible = k > .02; hot.scale.y = Math.max(.001, k); },
      color(c) { base.ms.forEach(m => m.material.color.set(c)); },
      water(k, col, t) {
        level = Math.max(.001, k * (y1 - y0) * .76); const w = 2 * lerp(wb, wt, level / (y1 - y0) / 2);
        wg.visible = k > .02; wm.scale.set(w, level, 1); wm.position.y = level / 2; wm.material.color.set(col === undefined ? WATER : col);
        wave.visible = k > .25; wave.position.set(.18 * Math.sin((t || 0) * 1.8), y0 + level - .05, .034);
      } };
  }
  // flat horizontal heat bar, fills from the right
  function heatBar(par, x, y, w) {
    const g = sub(par, x, y, .03);
    part(g, rr(w + .07, .16, .06), DARK, 0, 0, 0); part(g, rect(w, .09), 0xffffff, 0, 0, .002);
    const m = part(g, rect(1, .09), HOT, 0, 0, .004), a = new THREE.Color(), b = new THREE.Color(0x2f6ad0);
    return { g, set(k, cold, t) { const ww = Math.max(.001, w * k * (1 + .012 * Math.sin((t || 0) * 5))); m.scale.x = ww; m.position.x = w / 2 - ww / 2; m.material.color.copy(a.set(HOT).lerp(b, cold)); } };
  }
  // wavy rising steam lines above (x, y)
  function steam(par, x, y) {
    const ls = [-.24, 0, .24].map(dx => { const g = sub(par, x + dx, y, .05); [0, 1, 2].forEach(i => { const m = part(g, rr(.04, .09, .02), 0x7f8c9c, (i % 2 ? .025 : -.025), i * .065, 0); m.rotation.z = (i % 2 ? .45 : -.45); }); return { g, dx }; });
    return (t, k) => ls.forEach((l, i) => { const u = (t * .5 + i * .33) % 1; l.g.visible = k > .05; l.g.position.y = y + u * .09; l.g.scale.setScalar(Math.max(.001, k * (.6 + .5 * Math.sin(u * PI)))); });
  }
  function flames(par, x, y, n, sc) {
    const g = sub(par, x, y, 0), fs = [];
    for (let i = 0; i < n; i++) fs.push(flameIcon(g, (i - (n - 1) / 2) * .27 * sc, 0, sc));
    ghost(g, 0, .07 * sc, .13, n * .27 * sc + .04, .36 * sc);
    return { g, flick: t => fs.forEach((f, i) => f.scale.set(sc * (1 + .07 * Math.sin(t * 11 + i)), sc * (1 + .14 * Math.sin(t * 13 + i * 1.9)), 1)) };
  }
  const PLY = 2.09;   // wall plate height: clear above the hero heads
  // camera: three shots (wide truck, medium push, close insert) summing to the beat
  const shots = (d, sp, sd, ty) => { ty = ty || 1.27; return cuts([
    [d[0], HH(punch(truck([sp[0][0], ty, -.3], { dur: d[0], dist0: sp[0][1], dist1: sp[0][1] - .15, h0: .65, h1: .55, a0: -5, a1: 4, fov0: 42, fov1: 42 }), [2.5]), sd)],
    [d[1], HH(pushIn([sp[1][0] + .06, ty, -.3], { dur: d[1], dist0: sp[1][1], dist1: sp[1][1] - .2, h0: .85, h1: .7, a0: 5, a1: -3, fov0: 42, fov1: 42 }), sd + 1)],
    [d[2], HH(insert([sp[2][0] - .04, ty, -.3], { dur: d[2], dist0: sp[2][1], dist1: sp[2][1] - .1, h0: .4, h1: .3, a0: -4, a1: 3, fov0: 40, fov1: 40 }), sd + 2)]
  ]); };
  const finish = (Wd, S, occ, fixed) => { Wd.heroes = [S.TH, S.PT]; Wd.center = [0, 0]; Wd.occ = occ; Wd.fixed = [S.sign].concat(fixed); };
  const wob = t => .06 * Math.sin(t * 3), pulse = t => 1 + .04 * Math.sin(t * 3);
  const SP = [[-.05, 5.3], [0, 5.15], [0, 5.05]];
  const heroSee = (S, to, from) => [{ g: S.tg, name: 'thermos hero', from: from || .3, to, minW: .05 }, { g: S.pg, name: 'pot hero', from: from || .3, to, minW: .05 }];
  // a check placed beside the thing it judges (position taken from that thing's group), with its shock ring
  const stamp = (ck, sk, t, t0, x, y) => { const cp = [x, y, WZ + .2]; ck.set(cp, popE(P(t0, t0 + .7, t)) * (.62 + .04 * Math.sin(t * 4)), wob(t)); sk.set([cp[0], cp[1], cp[2] - .05], P(t0, t0 + .7, t), .7); };

  // ---------------------------------------------------------------- 0. HOOK 0-14: close-up on the thermos, pull out to both heroes, the sign and the steaming thermos cut-away; "?"
  function hook(dur) {
    const Wd = kWf(); const S = mkBase(Wd, LC, {});
    const W = wallG(Wd, -.1, PLY, 1, 1.8, 1.3), V = vessel(W, 0, -.1, 'thermos', 1), st = steam(W, 0, .34);
    const qT = tag(Wd, '?', 'grey', .6);
    Wd.on(t => {
      S.idle(t); S.sign.visible = t > 2.9; W.visible = t > 3;
      V.water(.9, WARM, t); st(t, 1); V.g.rotation.z = .03 * Math.sin(t * 1.6);
      S.faces(t, { talk: t > 2 ? .7 * talkAmt(t, 71) : 0, smile: .15, look: [.5, .6] }, { talk: t > 8 ? .45 * talkAmt(t, 31) : 0, smile: .2, look: [-.6, .5] });
      qT.set([1.45, 2.15, .1], popE(P(3.8, 4.6, t)) * (1 + .09 * Math.sin(t * 4)), .08 * Math.sin(t * 3));
    });
    Wd.mustSee = [{ g: S.tg, name: 'thermos hero', from: .3, to: 14, minW: .05 }, { g: S.pg, name: 'pot hero', from: 3.5, to: 14, minW: .05 }, { g: S.sign, name: 'sign shabbat', from: 3.5, to: 14, minW: .05 }, { g: V.g, name: 'thermos icon', from: 3.5, to: 14, minW: .12 }];
    finish(Wd, S, [qT.g], [W]); Wd.noQ = true;
    Wd.cam = cuts([
      [3, HH(pullOut([-1.15, 1.05, -.3], { dur: 3, dist0: 3.2, dist1: 3.9, h0: .15, h1: .35, a0: -8, a1: 4, fov0: 36, fov1: 40 }), 1)],
      [5, HH(punch(truck([0, 1.22, -.3], { dur: 5, dist0: 5.3, dist1: 5.15, h0: .65, h1: .55, a0: -5, a1: 4, fov0: 42, fov1: 42 }), [1.3]), 2)],
      [6, HH(pullOut([0, 1.22, -.3], { dur: 6, dist0: 5.0, dist1: 5.5, h0: .5, h1: .8, a0: 5, a1: -4, fov0: 42, fov1: 42 }), 3)]
    ]);
    return Wd;
  }

  // flat electric plug: body, two prongs, cable
  function plugIc(par, x, y) {
    const g = sub(par, x, y, .02); ghost(g, 0, 0, .09, .66, .6);
    part(g, rr(.34, .34, .09), DARK, 0, 0, 0); part(g, rr(.28, .28, .07), 0xf2f2f2, 0, 0, .003);
    for (const dy of [-.08, .08]) part(g, rr(.18, .055, .02), DARK, .25, dy, .002);
    part(g, rect(.18, .07), DARK, -.24, 0, .001); part(g, rr(.07, .24, .03), DARK, -.31, -.1, .001);
    return g;
  }
  // ---------------------------------------------------------------- 1. BEAT 14-28: water pours from the tilted pot icon into the thermos cut-away; the plug is struck through
  function s1(dur) {
    const Wd = kWf(); const S = mkBase(Wd, LC, {});
    const W = wallG(Wd, 0, PLY, 1, 3.8, 1.34);
    const V = vessel(W, -.1, -.15, 'thermos', 1);
    const PI_ = sub(W, 1.22, .1, .05); ghost(PI_, 0, 0, .09, .9, .55); potIcon(PI_, 0, 0, 1.05, 0x9fa6b2, false);
    const PG = plugIc(W, -1.45, -.05), strike = part(sub(W, -1.45, -.05, .07), rr(.78, .075, .03), GREY, 0, 0, 0); strike.rotation.z = .65;
    const drops = []; for (let i = 0; i < 14; i++) drops.push(part(W, rr(.08, .15, .04), 0x3b86d8, 0, 0, .1));
    const tN = tagN(Wd, ['לא', 'חשמלי'], 'gold');
    Wd.on(t => {
      S.idle(t); fin(W, popE(P(.2, 1.0, t)));
      const tilt = sm(P(.9, 1.7, t)); PI_.rotation.z = .7 * tilt + .03 * Math.sin(t * 3);
      const fill = sm(P(1.9, 5.5, t)); V.water(.08 + .82 * fill, WATER, t);
      drops.forEach((m, i) => {
        const u = (t * .9 + i / 14) % 1, x0 = .9, y0 = .02, x1 = .12, y1 = -.12;
        m.visible = t > 1.7 && (fill < 1 || i % 2 === 0);
        m.position.set(lerp(x0, x1, u), lerp(y0, y1, u * u) + .2 * Math.sin(u * PI), .1); m.rotation.z = -1.2 + 1.2 * u;
      });
      const x = popE(P(3.4, 4.2, t)); strike.visible = x > .02; strike.scale.set(Math.max(.001, x), 1, 1);
      PG.rotation.z = .08 * Math.sin(t * 2.3);
      tN.set([0, 1.05, .1], popE(P(4.8, 5.6, t)) * pulse(t));
      S.faces(t, { talk: .8 * talkAmt(t, 71), smile: .4, look: [t < 6 ? .6 : -.4, .6] }, { talk: .2 * talkAmt(t, 31), smile: .3, look: [-.5, .6] });
    });
    Wd.mustSee = [{ g: V.g, name: 'thermos icon', from: 1.2, to: 14, minW: .14 }, { g: PI_, name: 'pouring pot icon', from: 1.2, to: 14, minW: .08 }, { g: PG, name: 'plug struck through', from: 1.2, to: 14, minW: .06 }];
    finish(Wd, S, tN.gs, [W]);
    Wd.cam = shots([4.6, 4.7, 4.7], SP, 5, 1.27);
    return Wd;
  }

  // ---------------------------------------------------------------- 2. BEAT 28-42: pot cut-away above the flame; heat climbs the walls; plaque "כלי ראשון"
  function s2(dur) {
    const Wd = kWf(); const S = mkBase(Wd, LC, {});
    const W = wallG(Wd, 0, PLY, 1, 3.8, 1.34);
    const PF = sub(W, .72, 0, 0); ghost(PF, 0, -.03, .1, 1.52, 1.12);
    const V = vessel(PF, 0, .24, 'pot', 1), F = flames(PF, 0, -.29, 4, .8), B = heatBar(PF, 0, -.52, 1.2);
    const P1 = sub(W, -.95, .05, .02); ghost(P1, 0, 0, .1, 1.4, .5); plq(P1, 'כלי', .42, 0, .5); plq(P1, 'ראשון', -.25, 0, .72);
    const tN = tagN(Wd, ['דפנות', 'חמות'], 'orange');
    Wd.on(t => {
      S.idle(t); fin(W, popE(P(.2, 1.0, t))); F.flick(t);
      const h = sm(P(1.4, 4.8, t)); V.walls(h * (.97 + .03 * Math.sin(t * 5))); V.water(.8, WARM, t); B.set(1, 0, t);
      fin(P1, popE(P(3.2, 4.0, t))); P1.rotation.z = .015 * Math.sin(t * 2);
      tN.set([0, 1.05, .1], popE(P(5.0, 5.8, t)) * pulse(t));
      S.faces(t, { talk: .25 * talkAmt(t, 71), smile: .2, look: [.6, .6] }, { talk: .85 * talkAmt(t, 31), smile: .4, look: [-.3, .6] });
    });
    Wd.mustSee = [{ g: PF, name: 'pot icon over flame', from: 1.2, to: 14, minW: .16 }, { g: F.g, name: 'flame', from: 1.2, to: 14, minW: .05 }, { g: P1, name: 'plaque first vessel', from: 4.2, to: 14, minW: .12 }];
    finish(Wd, S, tN.gs, [W]);
    Wd.cam = shots([4.6, 4.7, 4.7], SP, 9, 1.27);
    return Wd;
  }

  // ---------------------------------------------------------------- 3. BEAT 42-56: the cup cut-away, no flame; grey-blue walls, the heat bar shrinks red to blue; plaque "כלי שני"
  function s3(dur) {
    const Wd = kWf(); const S = mkBase(Wd, LC, {});
    const W = wallG(Wd, 0, PLY, 1, 3.8, 1.34);
    const CB = sub(W, .72, 0, 0); ghost(CB, 0, -.03, .1, 1.52, 1.1);
    const V = vessel(CB, 0, .02, 'cup', 1), B = heatBar(CB, 0, -.52, 1.4), st = steam(CB, 0, .41);
    const P1 = sub(W, -.95, .05, .02); ghost(P1, 0, 0, .1, 1.3, .5); plq(P1, 'כלי', .36, 0, .5); plq(P1, 'שני', -.3, 0, .66);
    const tN = tagN(Wd, ['המים', 'מתקררים'], 'blue');
    const c0 = new THREE.Color(), c1 = new THREE.Color(WATER);
    Wd.on(t => {
      S.idle(t); fin(W, popE(P(.2, 1.0, t)));
      const c = sm(P(1.8, 11.5, t));
      V.water(.85, c0.set(WARM).lerp(c1, c).getHex(), t); B.set(1 - .78 * c, c, t); st(t, 1 - .9 * c);
      V.g.rotation.z = .02 * Math.sin(t * 2.1);
      fin(P1, popE(P(2.8, 3.6, t))); P1.rotation.z = .015 * Math.sin(t * 2);
      tN.set([0, 1.05, .1], popE(P(5.0, 5.8, t)) * pulse(t));
      S.faces(t, { talk: .2 * talkAmt(t, 71), smile: .2, look: [.5, .6] }, { talk: .8 * talkAmt(t, 31), smile: .1 - .3 * c, look: [-.3, .6] });
    });
    Wd.mustSee = [{ g: CB, name: 'cup icon and heat bar', from: 1.2, to: 14, minW: .16 }, { g: V.g, name: 'cup icon', from: 1.2, to: 14, minW: .1 }, { g: P1, name: 'plaque second vessel', from: 3.8, to: 14, minW: .12 }];
    finish(Wd, S, tN.gs, [W]);
    Wd.cam = shots([4.6, 4.7, 4.7], SP, 13, 1.27);
    return Wd;
  }

  // ---------------------------------------------------------------- 4. BEAT 56-72 (16 s): thermos stays hot while the day bar runs, slides toward the pot and stops half way with "?"
  function s4(dur) {
    const Wd = kWf(); const S = mkBase(Wd, LC, { sx: -3.0 });
    const W = wallG(Wd, 0, PLY, 1, 4.6, 1.34);
    const PT = vessel(W, 1.86, -.04, 'pot', .92), CP = vessel(W, -1.62, -.04, 'cup', .85);
    const TM = sub(W, 0, 0, .02); ghost(TM, 0, -.09, .1, 1.34, .92);
    const V = vessel(TM, 0, -.04, 'thermos', 1), B = heatBar(TM, 0, -.52, 1.15);
    const Q = sub(TM, -.93, .05, .06); plq(Q, '?', 0, 0, .46);
    const D = sub(W, 0, .48, .03); ghost(D, 0, 0, .02, 2.95, .14); part(D, rr(3.0, .1, .04), DARK, 0, 0, 0); part(D, rect(2.94, .05), 0xffffff, 0, 0, .002);
    const df = part(D, rect(1, .05), 0xe0a83a, 0, 0, .004), mk = part(D, rr(.09, .17, .04), DARK, 0, 0, .008);
    for (let i = 0; i <= 6; i++) part(D, rect(.022, .1), DARK, -1.47 + i * .49, 0, .006);
    const tN = tagN(Wd, ['לא', 'מתקרר'], 'gold');
    Wd.on(t => {
      S.idle(t); fin(W, popE(P(.2, 1.0, t)));
      PT.walls(1); PT.water(.8, WARM, t); CP.water(.8, WATER, t + 2);
      V.water(.85, WARM, t); B.set(1, 0, t);
      const d = prog(t, .8, 15.2), ww = Math.max(.001, 2.94 * d); df.scale.x = ww; df.position.x = 1.47 - ww / 2; mk.position.x = 1.47 - ww;
      const go = sm(P(2.6, 5.4, t)); TM.position.x = .4 * go; TM.rotation.z = .02 * Math.sin(t * 4) * go;
      const q = popE(P(5.2, 6.0, t)); Q.visible = q > .02; Q.scale.setScalar(Math.max(.001, q) * (1 + .06 * Math.sin(t * 4)));
      tN.set([0, 1.05, .1], popE(P(8.0, 8.8, t)) * pulse(t));
      S.faces(t, { talk: .8 * talkAmt(t, 71), smile: .3, surprise: .6 * sm(P(5.4, 6.2, t)) * (1 - sm(P(9, 10, t))), look: [.6, .6] }, { talk: .2 * talkAmt(t, 31), smile: .2, look: [-.6, .6] });
    });
    Wd.mustSee = [{ g: TM, name: 'thermos icon and heat bar', from: 1.2, to: 16, minW: .14 }, { g: PT.g, name: 'pot icon', from: 1.2, to: 16, minW: .08 }, { g: CP.g, name: 'cup icon', from: 1.2, to: 16, minW: .07 }, { g: Q, name: 'plaque question', from: 6.0, to: 16, minW: .04 }, { g: D, name: 'day bar', from: 1.2, to: 16, minW: .2 }];
    finish(Wd, S, tN.gs, [W]);
    Wd.cam = shots([5.0, 5.5, 5.5], SP, 17, 1.27);
    return Wd;
  }

  // ---------------------------------------------------------------- 5. BEAT 72-86 (good): the thermos slides LEFT to the cup, a green frame closes around both; check on the frame, away from the pot
  function s5(dur) {
    const Wd = kWf(); const S = mkBase(Wd, LC, { sx: -3.0 });
    const W = wallG(Wd, 0, PLY, 1, 4.6, 1.34);
    const PT = vessel(W, 1.78, -.18, 'pot', .92);
    const FR = sub(W, -.58, .035, .02); ghost(FR, 0, 0, .0, 2.46, 1.06);
    const CP = vessel(FR, -.72, -.2, 'cup', .76), V = vessel(FR, 1.33, -.2, 'thermos', .76);
    const bars = [[2.5, .05, 0, .56], [2.5, .05, 0, -.56], [.05, 1.16, 1.25, 0], [.05, 1.16, -1.25, 0]].map(([w, h, x, y]) => ({ m: part(FR, rect(w, h), GRN, x, y, .05), x, y }));
    const P1 = sub(FR, .2, .335, .06); ghost(P1, 0, 0, .1, 1.3, .44); plq(P1, 'כלי', .36, 0, .5, GRN); plq(P1, 'שני', -.3, 0, .66, GRN);
    const ck = mk3(Wd, 'check'), sk = shock(Wd, 0x66ff88), tN = tagN(Wd, ['כלי', 'שני'], 'green');
    Wd.on(t => {
      S.idle(t); fin(W, popE(P(.2, 1.0, t)));
      PT.walls(1); PT.water(.8, WARM, t); CP.water(.8, WATER, t + 2); V.water(.85, WARM, t);
      const go = sm(P(1.2, 3.0, t)); V.g.position.x = lerp(1.33, .46, go); V.g.rotation.z = .2 * Math.sin(PI * go) + .02 * Math.sin(t * 3);
      const fr = sm(P(3.0, 4.0, t)); bars.forEach(b => { b.m.visible = fr > .02; }); bars.forEach(b => b.m.position.set(b.x * (1 + .25 * (1 - fr)), b.y * (1 + .25 * (1 - fr)), .05));
      const p = popE(P(3.8, 4.6, t)); P1.visible = p > .02; P1.scale.setScalar(Math.max(.001, p) * .89 * (1 + .02 * Math.sin(t * 3)));
      stamp(ck, sk, t, 4.0, W.position.x + FR.position.x - .9, PLY + .3);
      tN.set([0, 1.05, .1], popE(P(5.4, 6.2, t)) * pulse(t));
      const good = sm(P(4.0, 4.8, t));
      S.faces(t, { talk: .8 * talkAmt(t, 71), smile: .3 + .7 * good, look: [.2, .6] }, { talk: .2 * talkAmt(t, 31), smile: .2 + .5 * good, look: [-.6, .6] });
    });
    Wd.mustSee = [{ g: FR, name: 'frame thermos and cup', from: 4.2, to: 14, minW: .22 }, { g: V.g, name: 'thermos icon', from: 1.2, to: 14, minW: .09 }, { g: CP.g, name: 'cup icon', from: 1.2, to: 14, minW: .07 }, { g: PT.g, name: 'pot icon', from: 1.2, to: 14, minW: .08 }, { g: P1, name: 'green plaque second vessel', from: 4.8, to: 14, minW: .1 }];
    finish(Wd, S, tN.gs.concat([ck.g]), [W]);
    Wd.cam = shots([4.6, 4.7, 4.7], SP, 21, 1.27);
    return Wd;
  }

  // ---------------------------------------------------------------- 6. BEAT 86-100 (good): pot over the flame (right) vs thermos on an empty line (left); check on the thermos
  function s6(dur) {
    const Wd = kWf(); const S = mkBase(Wd, LC, { sx: -3.0 });
    const W = wallG(Wd, 0, PLY, 1, 4.4, 1.34);
    const PF = sub(W, 1.15, 0, 0); ghost(PF, 0, -.06, .1, 1.52, 1.04);
    const PT = vessel(PF, 0, .18, 'pot', 1), F = flames(PF, 0, -.36, 4, .8);
    part(PF, rect(1.5, .06), DARK, 0, -.55, .02);
    const TM = sub(W, -.42, .04, 0); ghost(TM, 0, -.06, .1, 1.34, 1.04);
    const V = vessel(TM, 0, .04, 'thermos', 1);
    part(TM, rect(1.34, .06), DARK, 0, -.55, .02);
    const ck = mk3(Wd, 'check'), sk = shock(Wd, 0x66ff88), tN = tagN(Wd, ['לא', 'על', 'האש'], 'green');
    const c0 = new THREE.Color(), c1 = new THREE.Color(0xd8e6f2);
    Wd.on(t => {
      S.idle(t); fin(W, popE(P(.2, 1.0, t))); F.flick(t);
      PT.walls(.97 + .03 * Math.sin(t * 5)); PT.water(.8, WARM, t); V.water(.85, WARM, t);
      V.color(c0.set(COLD).lerp(c1, .5 + .5 * Math.sin(t * 3.4)).getHex()); TM.scale.setScalar(1 + .025 * Math.sin(t * 3.4) * sm(P(2, 3, t)));
      stamp(ck, sk, t, 3.6, W.position.x + TM.position.x - 1.08, PLY + .1);
      tN.set([0, 1.05, .1], popE(P(5.0, 5.8, t)) * pulse(t));
      const good = sm(P(3.6, 4.4, t));
      S.faces(t, { talk: .85 * talkAmt(t, 71), smile: .3 + .7 * good, look: [.3, .6] }, { talk: .2 * talkAmt(t, 31), smile: .2 + .6 * good, look: [-.5, .6] });
    });
    Wd.mustSee = [{ g: TM, name: 'thermos icon no flame', from: 1.2, to: 14, minW: .14 }, { g: PF, name: 'pot icon over flame', from: 1.2, to: 14, minW: .14 }, { g: F.g, name: 'flame', from: 1.2, to: 14, minW: .05 }];
    finish(Wd, S, tN.gs.concat([ck.g]), [W]);
    Wd.cam = shots([4.6, 4.7, 4.7], SP, 25, 1.27);
    return Wd;
  }

  // ---------------------------------------------------------------- ANSWER 100-120: both heroes smiling, thermos and cup icons together small on the wall; no cross
  function answerBg(dur) {
    const LIFT = 1.3;
    const Wd = kWf(); const S = mkBase(Wd, LIFT, { hs: .8, bx: -1.6, nx: 1.7, sx: -2.0, sy: LIFT + 1.22 });
    const W = wallG(Wd, 2.0, 2.58, .6, 2.2, 1.1), I = sub(W, 0, 0, 0); ghost(I, 0, 0, .1, 2.1, .9);
    const T = vessel(I, -.48, 0, 'thermos', .85), C = vessel(I, .55, 0, 'cup', .85);
    Wd.on(t => {
      S.idle(t); T.water(.85, WARM, t); C.water(.8, WATER, t + 2); I.scale.setScalar(1 + .04 * Math.sin(t * 2.6));
      S.faces(t, { talk: .25 * talkAmt(t, 71), smile: 1, look: [.3, 0] }, { talk: .1 * talkAmt(t, 31), smile: .9, look: [-.3, 0] });
    });
    finish(Wd, S, [], [W]); Wd.mustSee = heroSee(S, 20, 1); Wd.ansD = 6.4;
    Wd.camAns = cuts([[20, HH(crane([0, 1.6, -1.0], { dur: 20, dist0: 5.2, dist1: 4.8, h0: .3, h1: .5, a0: 8, a1: -6, fov0: 42, fov1: 42, ease: 'out' }), 28)]]);
    return Wd;
  }

  return { hook, scenes: [s1, s2, s3, s4, s5, s6], answer: answerBg };
};

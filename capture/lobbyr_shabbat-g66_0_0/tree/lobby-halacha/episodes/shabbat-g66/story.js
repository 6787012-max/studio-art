// shabbat-g66 story (20/12/2026) - playing Clicks on Shabbat: certainly allowed for children up to bar mitzva age (siman 313); the sheet says nothing about older ones - ask a rav. Objects only, no human figures.
// Built from shabbat-g65 (frame-fit block, tags, faces, camera helpers). Heroes: a low wide wooden TOY BOX and an upright orange CLICKS PIECE (flat thick plate with a square notch at each edge), side by side on the counter.
// Wall: light blue tiles, sign "שבת", flat diagrams on wall-material plates (clicks pair, row of five, age bar, page, plaques).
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
  // a mark (cross / check) fitted into the frame; returns the fitted position
  function markSet(Wd, ck, pos, s, wob) {
    if (s <= .01 || !Wd.camObj) { ck.set(pos, s, wob); return { p: pos, s }; }
    const r = placeFit(Wd, pos, .62, .62, s, .3, .4, .26); ck.set(r.p, r.s, wob); return r;
  }
  // world point below a fitted object on screen (dy in world units at its depth), along the camera's up axis
  function belowOf(Wd, p, dy) { _v.set(0, 1, 0).applyQuaternion(Wd.camObj.quaternion); return [p[0] - _v.x * dy, p[1] - _v.y * dy, p[2] - _v.z * dy]; }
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
  const card = (g, w, h, x, y) => { part(g, rect(w, h), 0x2b2b33, x, y, 0); part(g, rect(w - .07, h - .07), 0xffffff, x, y, .004); };

  // ---------------------------------------------------------------- props: heroes = low wide wooden TOY BOX + orange CLICKS PIECE (upright flat thick plate, notches at left and right edge)
  const WOODC = 0xb5773a, LIDW = 0x9a5f26, BRASS = 0xd9ad3c;
  const ORG = 0xe8812a, ORGD = 0x9a4a0c, BLUP = 0x3a78e0, BLUD = 0x14408f, GRNP = 0x4aa85a, GRND = 0x1f6a2a, YELP = 0xf2c230, YELD = 0x8a6a00, REDP = 0xe04545, REDD = 0x8a1a1a;
  const DARK = 0x2b2b33;
  const SQ = .72;                                           // flat clicks piece size on the wall plate
  const cu = (t, t0, per) => t < t0 ? -1 : (t - t0) % per;
  const cyc = (u, a, b, c) => u < 0 ? 0 : u < a ? sm(u / a) : u < b ? 1 : u < c ? 1 - sm((u - b) / (c - b)) : 0;
  // layout shared by all beats: wall plate at PX, PYY (above and right of the heroes), side plaque slot at SX2
  const PX = .6, PYY = 1.95, PS = .76, SX2 = 2.1;
  const BO = { bx: -1.6, nx: .9 };
  function mkBase(Wd, L, o) {
    o = o || {};
    const hs = o.hs || HS, bx = o.bx === undefined ? BO.bx : o.bx, nx = o.nx === undefined ? BO.nx : o.nx;
    const sx = o.sx === undefined ? -1.6 : o.sx, sy = o.sy === undefined ? 2.25 : o.sy;
    const add = (m, p) => { m.position.set(p[0], p[1], p[2]); Wd.add(m); return m; };
    add(box(14, 6, .3, WALLC), [0, 3, -2.05]);
    for (let i = -8; i <= 8; i++) add(box(.014, 6, .004, 0xb3cfda, { ink: false }), [i * .8, 3, -1.898]);
    for (let j = 1; j <= 7; j++) add(box(14, .014, .004, 0xb3cfda, { ink: false }), [0, j * .8, -1.898]);
    add(box(14, .12, 6, 0xcfc6b8), [0, -.06, .5]);
    add(box(7.6, L, 2.25, 0xf2eee6), [0, L / 2, -.775]);
    const sign = texPlane(.62, .26, drawTag('שבת', ST.gold), { cw: 360 }); sign.position.set(sx, sy, WZ + .03); Wd.add(sign);
    const sgl = new THREE.Mesh(rect(.8, .44), flat(GOLD)); sgl.position.set(sx, sy, WZ + .012); sgl.visible = false; Wd.add(sgl);
    // hero 1: the orange CLICKS PIECE standing on the counter: top bar, bottom bar, a narrower middle band (so a square notch is cut at the left and at the right edge), face on the front
    const PD = .3;
    const BT = new THREE.Group(); BT.position.set(bx, L, HZ0); BT.scale.setScalar(hs); Wd.add(BT);
    BT.add(box(1.2, .26, PD, ORG, { pos: [0, .67, 0] }));
    BT.add(box(1.2, .26, PD, ORG, { pos: [0, .13, 0] }));
    BT.add(box(.8, .28, PD, ORG, { pos: [0, .4, 0] }));
    BT.add(box(.015, .28, PD - .04, ORGD, { pos: [-.4, .4, 0], ink: false }));
    BT.add(box(.015, .28, PD - .04, ORGD, { pos: [.4, .4, 0], ink: false }));
    const tg = new THREE.Group(); BT.add(tg); ghost(tg, 0, .4, PD / 2 + .04, .5, .5);       // measuring group: the face of the piece
    const btF = face(Wd, { w: .4, parent: BT, pos: [0, .4, PD / 2 + .012], seed: 66 });
    // hero 2: the wooden toy BOX (nothing inside or above it)
    const BN = new THREE.Group(); BN.position.set(nx, L, HZ0); BN.scale.setScalar(hs); Wd.add(BN);
    BN.add(box(1.3, .5, .8, WOODC, { pos: [0, .25, 0] }));
    for (const px of [-.34, .34]) BN.add(box(.014, .46, .004, 0x7f4f22, { pos: [px, .25, .402], ink: false }));
    for (const px of [-.52, .52]) BN.add(box(.12, .5, .82, BRASS, { pos: [px, .25, 0] }));
    const LD = new THREE.Group(); LD.position.set(0, .5, -.4); BN.add(LD);
    LD.add(box(1.34, .1, .84, LIDW, { pos: [0, .05, .42] }));
    for (const px of [-.52, .52]) LD.add(box(.14, .11, .86, BRASS, { pos: [px, .05, .42] }));
    const ng = new THREE.Group(); BN.add(ng); ghost(ng, 0, .36, .5, .9, .35);             // measuring group: the face of the box
    const bnF = face(Wd, { w: .4, parent: BN, pos: [0, .27, .41], seed: 67 });
    const S = { sign, BT, BN, tg, ng, LD, btF, bnF };
    S.lid = k => { LD.rotation.x = -.5 * k; };
    S.faces = (t, a, b) => { btF.set(t, a); bnF.set(t, b); };
    S.glow = (t, k) => { sgl.visible = k > .03; sgl.scale.set(1 + .08 * Math.sin(t * 5) * k, 1 + .1 * Math.sin(t * 5) * k, 1); };
    S.idle = t => { BT.rotation.z = .03 * Math.sin(t * 1.7); BN.rotation.z = .012 * Math.sin(t * 1.3 + 1); };
    return S;
  }
  // ---------------------------------------------------------------- flat wall diagrams
  const glowRect = (g, w, h) => { const m = part(g, rect(w, h), GOLD, 0, 0, -.004); m.visible = false; return m; };
  const fin = (g, s, k, L2) => { g.scale.setScalar(s * (.75 + .25 * k) * (1 + .05 * (L2 || 0))); g.visible = k > .02; };
  const glowUpd = (gl, t, L2) => { gl.visible = L2 > .05; gl.scale.set(1 + .03 * Math.sin(t * 5) * L2, 1 + .06 * Math.sin(t * 5) * L2, 1); };
  // flat clicks pieces: a list of rects [cx, cy, w, h] drawn as one dark outline layer under one fill layer
  const tabR = s => { const td = .3 * s, th = .36 * s; return [s / 2 + td / 2 - .02, 0, td + .04, th]; };
  const notchedR = s => { const nd = .3 * s, nh = .42 * s; return [[nd / 2, 0, s - nd, s], [-s / 2 + (nd + .02) / 2, (nh / 2 + s / 2) / 2, nd + .02, s / 2 - nh / 2], [-s / 2 + (nd + .02) / 2, -(nh / 2 + s / 2) / 2, nd + .02, s / 2 - nh / 2]]; };
  function pcs(g, col, dk, rects, x, y, z) {
    const pg = new THREE.Group(); pg.position.set(x, y, z); g.add(pg);
    rects.forEach(r => part(pg, rect(r[2] + .045, r[3] + .045), dk, r[0], r[1], 0));
    rects.forEach(r => part(pg, rect(r[2], r[3]), col, r[0], r[1], .003));
    return pg;
  }
  function mkStar(g) {   // small flat flash: gold disc + two gold bars + a turned square
    const st = new THREE.Group(); g.add(st); st.visible = false;
    part(st, circ(.17), GOLD, 0, 0, 0); part(st, rect(.56, .1), GOLD, 0, 0, .001); part(st, rect(.1, .56), GOLD, 0, 0, .001);
    const q = part(st, rect(.3, .3), 0xfff4c2, 0, 0, .002); q.rotation.z = PI / 4;
    return st;
  }
  // plate "clicks pair": blue piece with a square tab (left) and orange piece with a square notch (right); d = distance between their centres (SQ = joined); fl = flash; sh = pull-shake
  function mkClicks(Wd, x, y, s) {
    const g = wallG(Wd, x, y, s, 2.8, 1.1); const gl = glowRect(g, 2.8, 1.0); card(g, 2.65, .95, 0, 0);
    const B = pcs(g, BLUP, BLUD, [[0, 0, SQ, SQ], tabR(SQ)], -.95, 0, .008), O = pcs(g, ORG, ORGD, notchedR(SQ), .95, 0, .008), st = mkStar(g);
    const upd = (t, k, d, fl, lit, sh) => {
      const j = sh || 0, w = j > .001 ? 1 : 0;
      B.position.set(-d / 2, .012 * w * Math.sin(t * 38), .008); O.position.set(d / 2, -.012 * w * Math.sin(t * 38), .008);
      B.rotation.z = j * .9; O.rotation.z = -j * .9;
      st.visible = fl > .02; st.position.set(0, 0, .03); st.scale.setScalar(.4 + .9 * fl); st.rotation.z = t * 6;
      glowUpd(gl, t, lit || 0); fin(g, s, k, lit);
    };
    upd(0, 0, 1.9, 0, 0, 0);
    return { g, upd };
  }
  const pairAt = u => {   // beat 1 / answer cycle: slide together, snap + flash, pulled with a short shake (stay gripped), separate again
    let d = 1.9, fl = 0, sh = 0;
    if (u < 0) return [d, fl, sh];
    if (u < 2.4) d = lerp(1.9, SQ, sm(u / 2.4));
    else if (u < 8) { d = SQ; if (u < 3.1) fl = 1 - (u - 2.4) / .7; if (u > 3.6 && u < 6.2) sh = .09 * Math.abs(Math.sin((u - 3.6) * 3.3)) * (1 - (u - 3.6) / 2.6); }
    else if (u < 9.6) d = lerp(SQ, 1.9, sm((u - 8) / 1.6));
    return [d, fl, sh];
  };
  const pairWait = u => u < 0 ? 1.9 : u < 2.6 ? lerp(1.9, 1.08, sm(u / 2.6)) : u < 6.2 ? 1.08 + .05 * Math.sin((u - 2.6) * 3.5) : u < 8 ? lerp(1.08, 1.9, sm((u - 6.2) / 1.8)) : 1.9;
  // plate "five pieces": five flat pieces (each with a tab at the right and a notch at the left) join one by one into a long flat row
  function mkRow(Wd, x, y, s) {
    const g = wallG(Wd, x, y, s, 3.8, 1.1); const gl = glowRect(g, 3.8, 1.0); card(g, 3.65, .95, 0, 0);
    const S2 = .56, cols = [[BLUP, BLUD], [ORG, ORGD], [GRNP, GRND], [YELP, YELD], [REDP, REDD]], AT = [.4, 1.2, 2.6, 4.0, 5.4];
    const ps = cols.map(c => pcs(g, c[0], c[1], notchedR(S2).concat([tabR(S2)]), 0, 0, .008));
    const sts = [0, 1, 2, 3].map(() => mkStar(g));
    const upd = (t, k, lit) => {
      const wv = sm(P(6.4, 7.2, t));
      ps.forEach((pg, i) => {
        const p = sm(P(AT[i], AT[i] + .9, t)), xi = (i - 2) * S2 - .06;
        pg.visible = t >= AT[i]; pg.scale.setScalar(.7 + .3 * p);
        pg.position.set(xi + (1 - p) * 1.0, .05 * wv * Math.sin(t * 3.2 - i * .9), .008); pg.rotation.z = .05 * wv * Math.sin(t * 3.2 - i * .9 + 1);
      });
      sts.forEach((st, j) => { const f = P(AT[j + 1] + .8, AT[j + 1] + 1.5, t); st.visible = f > .01 && f < .99; st.position.set((j - 2) * S2 + S2 / 2 - .06, 0, .03); st.scale.setScalar(.4 + .9 * Math.sin(f * PI)); st.rotation.z = t * 6; });
      glowUpd(gl, t, lit || 0); fin(g, s, k, lit);
    };
    upd(0, 0, 0);
    return { g, upd };
  }
  // plate "age bar": a flat bar, age 0 on the RIGHT, fills towards the LEFT; green zone before the gold tick "13", grey zone after it
  function mkAge(Wd, x, y, s) {
    const g = wallG(Wd, x, y, s, 2.8, 1.1); const gl = glowRect(g, 2.8, 1.0); card(g, 2.65, .95, 0, 0);
    const TX = 1.2 - 2.4 * 13 / 20, BY = -.12;
    part(g, rect(2.5, .42), DARK, 0, BY, .004);
    part(g, rect(1.2 - TX, .34), 0xcfe8cf, (TX + 1.2) / 2, BY, .008); part(g, rect(TX + 1.2, .34), 0xdcdcdc, (TX - 1.2) / 2, BY, .008);
    const fG = part(g, rect(1, .26), GRN, .6, BY, .012), fY = part(g, rect(1, .26), 0x6e6e6e, -.6, BY, .012), ed = part(g, rect(.05, .38), DARK, 1.2, BY, .016);
    part(g, rect(.11, .62), DARK, TX, BY + .02, .018); part(g, rect(.07, .58), GOLD, TX, BY + .02, .02);
    part(g, rr(.62, .34, .06), DARK, TX, .3, .018); part(g, rr(.56, .28, .05), GOLD, TX, .3, .02);
    const tw = texPlane(.5, .26, drawText('13', INK), { cw: 256 }); tw.position.set(TX, .3, .024); g.add(tw);
    const upd = (t, k, age, lit) => {
      const xf = 1.2 - 2.4 * age / 20, gx = Math.max(xf, TX), wG = 1.2 - gx, wR = TX - xf;
      fG.visible = wG > .01; fG.scale.x = Math.max(.001, wG); fG.position.x = (1.2 + gx) / 2;
      fY.visible = wR > .01; fY.scale.x = Math.max(.001, wR); fY.position.x = (TX + xf) / 2;
      ed.visible = age > .05; ed.position.x = xf;
      glowUpd(gl, t, lit || 0); fin(g, s, k, lit);
    };
    upd(0, 0, 0, 0);
    return { g, upd };
  }
  // a flat plate with a big "?"; lit = glow
  function mkQ(Wd, x, y, s) {
    const g = wallG(Wd, x, y, s, 1.4, 1.1); const gl = glowRect(g, 1.4, 1.0); card(g, 1.25, .95, 0, 0);
    const q = texPlane(.8, .8, drawText('?', '#c8561a'), { cw: 256 }); q.position.set(0, 0, .012); g.add(q);
    const upd = (t, k, lit) => { q.rotation.z = .08 * Math.sin(t * 3); q.scale.setScalar(1 + .06 * Math.sin(t * 4)); glowUpd(gl, t, lit || 0); fin(g, s, k, lit); };
    upd(0, 0, 0);
    return { g, upd };
  }
  // the plaque (one word, gold)
  function mkPlaque1(Wd, x, y, s, word) {
    const g = wallG(Wd, x, y, s, 1.5, .62); const gl = glowRect(g, 1.5, .58);
    part(g, rr(1.4, .5, .08), DARK, 0, 0, 0); part(g, rr(1.34, .44, .06), 0xfff0b0, 0, 0, .004);
    const tw = texPlane(1.0, .34, drawText(word, INK), { cw: 256 }); tw.position.set(0, 0, .012); g.add(tw);
    const upd = (t, k, lit) => { glowUpd(gl, t, lit || 0); fin(g, s, k, lit); };
    upd(0, 0, 0);
    return { g, upd };
  }
  // a flat page icon: white page with a folded corner, lines of text that are written in, and a small blue plaque "160"
  function mkPage(Wd, x, y, s) {
    const g = wallG(Wd, x, y, s, 1.4, 1.1);
    part(g, rect(.74, .98), DARK, 0, 0, .004); part(g, rect(.68, .92), 0xffffff, 0, 0, .008);
    part(g, shp(p => { p.moveTo(.38, .5); p.lineTo(.12, .5); p.lineTo(.38, .24); p.lineTo(.38, .5); }), WALLC, 0, 0, .011);
    part(g, shp(p => { p.moveTo(.14, .46); p.lineTo(.14, .26); p.lineTo(.34, .26); p.lineTo(.14, .46); }), 0xd0d0d0, 0, 0, .013);
    const ws = [.5, .56, .5, .36], lines = ws.map((w, i) => part(g, rect(1, .055), 0x555555, .27 - w / 2, .3 - i * .13, .014));
    part(g, rr(.58, .25, .05), DARK, 0, -.31, .014); part(g, rr(.52, .19, .04), BLU, 0, -.31, .016);
    const tw = texPlane(.5, .2, drawText('160', '#ffffff'), { cw: 256 }); tw.position.set(0, -.31, .02); g.add(tw);
    const upd = (t, k) => {
      const tt = t % 8;
      lines.forEach((m, i) => { const r = sm(P(.6 + i * .6, 1.3 + i * .6, tt)) * (1 - sm(P(6.6, 7.4, tt))); m.scale.x = Math.max(.001, ws[i] * r); m.position.x = .27 - ws[i] * r / 2; m.visible = r > .02; });
      g.rotation.z = .02 * Math.sin(t * 1.6); fin(g, s, k, 0);
    };
    upd(0, 0);
    return { g, upd };
  }
  // camera: three shots (wide truck, medium push, close insert) summing to the beat; sp = [[tx, dist, ty?], ...]
  const shots = (d, sp, sd, ty) => { ty = ty || 1.3; const T = r => r[2] === undefined ? ty : r[2]; return cuts([
    [d[0], HH(punch(truck([sp[0][0], T(sp[0]), -.3], { dur: d[0], dist0: sp[0][1], dist1: sp[0][1] - .15, h0: .65, h1: .55, a0: -5, a1: 4, fov0: 42, fov1: 42 }), [2.5]), sd)],
    [d[1], HH(pushIn([sp[1][0] + .06, T(sp[1]), -.3], { dur: d[1], dist0: sp[1][1], dist1: sp[1][1] - .2, h0: .85, h1: .7, a0: 5, a1: -3, fov0: 42, fov1: 42 }), sd + 1)],
    [d[2], HH(insert([sp[2][0] - .04, T(sp[2]), -.3], { dur: d[2], dist0: sp[2][1], dist1: sp[2][1] - .1, h0: .4, h1: .3, a0: -4, a1: 3, fov0: 40, fov1: 40 }), sd + 2)]
  ]); };
  const finish = (Wd, S, occ, fixed) => { Wd.heroes = [S.BT, S.BN]; Wd.center = [0, 0]; Wd.occ = occ; Wd.fixed = [S.sign].concat(fixed); };
  const wob = t => .06 * Math.sin(t * 3), pulse = t => 1 + .04 * Math.sin(t * 3);
  const SP = [[.1, 5.0], [.05, 4.8], [0, 4.7]];

  // ---------------------------------------------------------------- 0. HOOK 0-14: extreme close-up on the orange piece, pull out to both heroes and the sign "שבת"; "?"
  function hook(dur) {
    const Wd = kWf(); const S = mkBase(Wd, LC, { sy: 1.95 });
    const CP = mkClicks(Wd, PX, PYY, .7), qT = tag(Wd, '?', 'grey', .6);
    Wd.on(t => {
      S.idle(t); S.sign.visible = t > 2.9;
      const [d, fl, sh] = pairAt(cu(t, 3.4, 10)); CP.upd(t, popE(P(3.0, 3.8, t)), d + sh, fl, 0, sh);
      S.lid(t > 9 ? .1 * Math.sin((t - 9) * 1.4) * Math.sin((t - 9) * 1.4) : 0);
      S.faces(t, { talk: t > 2 ? .7 * talkAmt(t, 66) : 0, smile: .1, look: [.6, .1] }, { talk: t > 8 ? .45 * talkAmt(t, 67) : 0, smile: .2, look: [-.6, .1] });
      qT.set([-.3, 1.75, .1], popE(P(3.5, 4.3, t)) * (1 + .09 * Math.sin(t * 4)), .08 * Math.sin(t * 3));
    });
    Wd.mustSee = [{ g: S.tg, name: 'orange clicks piece', from: .3, to: 14, minW: .04 }, { g: S.ng, name: 'toy box', from: 3.5, to: 14, minW: .05 }];
    finish(Wd, S, [qT.g], [CP.g]); Wd.noQ = true;   // 20/12: only the story's own '?' (the template's second one was half covered by it)
    Wd.cam = cuts([
      [3, HH(pullOut([-.7, .85, -.3], { dur: 3, dist0: 3.6, dist1: 4.2, h0: .15, h1: .35, a0: -8, a1: 4, fov0: 36, fov1: 40 }), 1)],
      [5, HH(punch(truck([-.3, 1.0, -.3], { dur: 5, dist0: 5.0, dist1: 4.85, h0: .65, h1: .55, a0: -5, a1: 4, fov0: 42, fov1: 42 }), [1.3]), 2)],
      [6, HH(pullOut([-.3, 1.0, -.3], { dur: 6, dist0: 4.7, dist1: 5.4, h0: .5, h1: .9, a0: 5, a1: -4, fov0: 42, fov1: 42 }), 3)]
    ]);
    return Wd;
  }

  // ---------------------------------------------------------------- 1. BEAT 14-28: the two flat pieces snap together (flash), are pulled and stay gripped (short shake); tags "נתפס" "חזק"
  function s1(dur) {
    const Wd = kWf(); const S = mkBase(Wd, LC, {}); const CP = mkClicks(Wd, PX, PYY, PS);
    const tN = tagN(Wd, ['נתפס', 'חזק'], 'blue');
    Wd.on(t => {
      S.idle(t);
      const [d, fl, sh] = pairAt(cu(t, .8, 10)); CP.upd(t, popE(P(.2, 1.0, t)), d + sh, fl, sm(P(2.8, 3.4, t)) * .6, sh);
      tN.set([.3, 1.7, .1], popE(P(4.6, 5.4, t)) * pulse(t));
      S.faces(t, { talk: .8 * talkAmt(t, 66), smile: .2, look: [.4, .5] }, { talk: .1 * talkAmt(t, 67), smile: .1, look: [-.5, .3] });
    });
    Wd.mustSee = [{ g: CP.g, name: 'clicks pieces plate', from: 1.2, to: 14, minW: .14 }];
    finish(Wd, S, tN.gs, [CP.g]);
    Wd.cam = shots([4.6, 4.7, 4.7], SP, 5);
    return Wd;
  }

  // ---------------------------------------------------------------- 2. BEAT 28-42: the pieces come near and stop just before the snap; flat "?" plate beside; the sign "שבת" glows; tags "לחבר" "?" (no check, no cross)
  function s2(dur) {
    const Wd = kWf(); const S = mkBase(Wd, LC, {}); const CP = mkClicks(Wd, PX, PYY, PS), QQ = mkQ(Wd, SX2, PYY, .5);
    const tN = tagN(Wd, ['לחבר', '?'], 'orange');
    Wd.on(t => {
      S.idle(t);
      CP.upd(t, popE(P(.2, 1.0, t)), pairWait(cu(t, .8, 9)), 0, 0, 0);
      QQ.upd(t, popE(P(1.2, 2.0, t)), sm(P(2.4, 3.2, t)));
      S.glow(t, sm(P(2.0, 3.0, t)));
      tN.set([.3, 1.7, .1], popE(P(4.6, 5.4, t)) * pulse(t));
      S.faces(t, { talk: .7 * talkAmt(t, 66), smile: .1, look: [.4, .5] }, { talk: .15 * talkAmt(t, 67), smile: .1, look: [-.5, .3] });
    });
    Wd.mustSee = [{ g: CP.g, name: 'clicks pieces plate', from: 1.2, to: 14, minW: .14 }];
    finish(Wd, S, tN.gs, [CP.g, QQ.g]);
    Wd.cam = shots([4.6, 4.7, 4.7], SP, 9);
    return Wd;
  }

  // ---------------------------------------------------------------- 3. BEAT 42-56 (good): the age bar fills green and stops before the "13" tick; plaque "ילדים" lights; check; tags "ודאי" "מותר"
  function s3(dur) {
    const Wd = kWf(); const S = mkBase(Wd, LC, {}); const AG = mkAge(Wd, PX, PYY, PS), PL = mkPlaque1(Wd, SX2, PYY, .5, 'ילדים');
    const ck = mark3d(Wd, 'check', .5), sk = shock(Wd, 0x66ff88), tN = tagN(Wd, ['ודאי', 'מותר'], 'green');
    Wd.on(t => {
      S.idle(t);
      const u = cu(t, .8, 11), age = 11 * cyc(u, 3.6, 8.2, 10);
      AG.upd(t, popE(P(.2, 1.0, t)), age, 0);
      PL.upd(t, popE(P(1.0, 1.8, t)), sm(P(2.6, 3.6, t)));
      const cr = markSet(Wd, ck, [-.2, 1.6, .1], popE(P(3.2, 3.9, t)) * (.75 + .05 * Math.sin(t * 4)), wob(t));
      sk.set([cr.p[0], cr.p[1], cr.p[2] - .2], P(3.2, 3.9, t), 1.0);
      tN.set([.3, 1.7, .1], popE(P(4.8, 5.6, t)) * pulse(t));
      const good = sm(P(3.1, 3.9, t));
      S.faces(t, { talk: .8 * talkAmt(t, 66), smile: .2 + .8 * good, look: [.4, .5] }, { talk: .1 * talkAmt(t, 67), smile: .1 + .6 * good, look: [-.3, .4] });
    });
    Wd.mustSee = [{ g: AG.g, name: 'age bar', from: 1.2, to: 14, minW: .14 }, { g: PL.g, name: 'plaque yeladim', from: 2.0, to: 14, minW: .08 }];
    finish(Wd, S, tN.gs.concat([ck.g]), [AG.g, PL.g]);
    Wd.cam = shots([4.6, 4.7, 4.7], SP, 13);
    return Wd;
  }

  // ---------------------------------------------------------------- 4. BEAT 56-72 (good, 16 s): five flat pieces join one by one into a long flat row; check; tags "לשחק" "ולהרכיב"
  function s4(dur) {
    const Wd = kWf(); const S = mkBase(Wd, LC, {}); const RW = mkRow(Wd, .75, PYY, .74);
    const ck = mark3d(Wd, 'check', .5), sk = shock(Wd, 0x66ff88), tN = tagN(Wd, ['לשחק', 'ולהרכיב'], 'green');
    Wd.on(t => {
      S.idle(t);
      RW.upd(t, popE(P(.2, 1.0, t)), sm(P(6.4, 7.2, t)) * .4);
      const cr = markSet(Wd, ck, [-.2, 1.6, .1], popE(P(3.4, 4.1, t)) * (.75 + .05 * Math.sin(t * 4)), wob(t));
      sk.set([cr.p[0], cr.p[1], cr.p[2] - .2], P(3.4, 4.1, t), 1.0);
      tN.set([.3, 1.7, .1], popE(P(5.2, 6.0, t)) * pulse(t));
      const good = sm(P(3.3, 4.1, t));
      S.faces(t, { talk: .8 * talkAmt(t, 66), smile: .2 + .8 * good, look: [.4, .5] }, { talk: .1 * talkAmt(t, 67), smile: .1 + .6 * good, look: [-.3, .4] });
    });
    Wd.mustSee = [{ g: RW.g, name: 'row of five pieces plate', from: 1.2, to: 16, minW: .14 }];
    finish(Wd, S, tN.gs.concat([ck.g]), [RW.g]);
    Wd.cam = shots([5.0, 5.5, 5.5], SP, 17);
    return Wd;
  }

  // ---------------------------------------------------------------- 5. BEAT 72-86: a flat page icon with the plaque "160" and a gold plaque "ילדים" beside it; tags "על" "ילדים" (no check, no cross)
  function s5(dur) {
    const Wd = kWf(); const S = mkBase(Wd, LC, {}); const PG = mkPage(Wd, .7, PYY, .9), PL = mkPlaque1(Wd, SX2, PYY, .6, 'ילדים');
    const tN = tagN(Wd, ['על', 'ילדים'], 'orange');
    Wd.on(t => {
      S.idle(t);
      PG.upd(t, popE(P(.2, 1.0, t)));
      PL.upd(t, popE(P(1.4, 2.2, t)), sm(P(2.4, 3.4, t)));
      tN.set([.3, 1.7, .1], popE(P(4.4, 5.2, t)) * pulse(t));
      S.faces(t, { talk: .7 * talkAmt(t, 66), smile: .15, look: [.4, .5] }, { talk: .15 * talkAmt(t, 67), smile: .1, look: [-.3, .4] });
    });
    Wd.mustSee = [{ g: PG.g, name: 'page 160', from: 1.2, to: 14, minW: .1 }, { g: PL.g, name: 'plaque yeladim', from: 2.2, to: 14, minW: .08 }];
    finish(Wd, S, tN.gs, [PG.g, PL.g]);
    Wd.cam = shots([4.6, 4.7, 4.7], SP, 21);
    return Wd;
  }

  // ---------------------------------------------------------------- 6. BEAT 86-100: the age bar passes the "13" tick into the grey zone; a flat "?" plate lights; tags "ישאל" "רב" (no check, no cross)
  function s6(dur) {
    const Wd = kWf(); const S = mkBase(Wd, LC, {}); const AG = mkAge(Wd, PX, PYY, PS), QQ = mkQ(Wd, SX2, PYY, .5);
    const tN = tagN(Wd, ['ישאל', 'רב'], 'orange');
    Wd.on(t => {
      S.idle(t);
      const u = cu(t, .8, 13), age = 17 * cyc(u, 5, 10, 12);
      AG.upd(t, popE(P(.2, 1.0, t)), age, 0);
      QQ.upd(t, popE(P(1.2, 2.0, t)), sm(P(3.6, 4.6, t)));
      tN.set([.3, 1.7, .1], popE(P(5.4, 6.2, t)) * pulse(t));
      S.faces(t, { talk: .7 * talkAmt(t, 66), smile: .05, look: [.4, .5] }, { talk: .15 * talkAmt(t, 67), smile: .05, look: [-.3, .4] });
    });
    Wd.mustSee = [{ g: AG.g, name: 'age bar', from: 1.2, to: 14, minW: .14 }, { g: QQ.g, name: 'question plate', from: 2.0, to: 14, minW: .06 }];
    finish(Wd, S, tN.gs, [AG.g, QQ.g]);
    Wd.cam = shots([4.6, 4.7, 4.7], SP, 25);
    return Wd;
  }

  // ---------------------------------------------------------------- ANSWER 100-120: both heroes smiling, the joined pieces small on the wall; no cross
  function answerBg(dur) {
    const LIFT = 1.3;
    const Wd = kWf(); const S = mkBase(Wd, LIFT, { hs: .8, bx: -1.7, nx: 1.8, sx: -1.7, sy: LIFT + 1.0 });
    const CP = mkClicks(Wd, 2.1, 2.6, .5);
    Wd.on(t => {
      S.idle(t);
      const [d, fl, sh] = pairAt(cu(t, 1, 10)); CP.upd(t, 1, d + sh, fl, 0, sh);
      S.faces(t, { talk: .25 * talkAmt(t, 66), smile: 1, look: [.3, 0] }, { talk: .1 * talkAmt(t, 67), smile: .8, look: [-.3, 0] });
    });
    finish(Wd, S, [], [CP.g]); Wd.mustSee = [{ g: S.tg, name: 'clicks piece', from: 1, to: 20, minW: .05 }, { g: S.ng, name: 'box', from: 1, to: 20, minW: .05 }]; Wd.ansD = 6.4;
    Wd.camAns = cuts([[20, HH(crane([0, 1.6, -1.0], { dur: 20, dist0: 5.2, dist1: 4.8, h0: .3, h1: .5, a0: 8, a1: -6, fov0: 42, fov1: 42, ease: 'out' }), 28)]]);
    return Wd;
  }

  return { hook, scenes: [s1, s2, s3, s4, s5, s6], answer: answerBg };
};

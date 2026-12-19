// shabbat-g65 story (19/12/2026) - closing or opening a cable tie (azikon) on Shabbat: allowed, it is not considered tying (kosher). Objects only, no human figures.
// Built from shabbat-g64 (frame-fit block, tags, faces, camera helpers). Heroes: a brown paper BAG of rolls lying FLAT on its side (closed end on the right, gathered by a black CABLE TIE) and a low wide wooden BOX, side by side.
// Wall: light blue tiles, sign "שבת", flat diagrams on wall-material plates (knot plate, cable-tie plate, "?" plate, link, plaque).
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
  const BAGC = 0xc9a066, BAGD = 0xa9803f, BAGI = 0x5a3b1e, ROPE = 0x8a5a2b, ROPED = 0x4a2f12, STRIP = 0x222226, TOOTH = 0xc4c4cc;
  const WOODC = 0xb5773a, LIDW = 0x9a5f26, BRASS = 0xd9ad3c, SLASH = 0x6b6b6b;
  // one cycle helper: 0 -> 1 over [0,a], hold until b, back to 0 at c (period per, starting at t0); u = time inside the cycle
  const cu = (t, t0, per) => t < t0 ? -1 : (t - t0) % per;
  const cyc = (u, a, b, c) => u < 0 ? 0 : u < a ? sm(u / a) : u < b ? 1 : u < c ? 1 - sm((u - b) / (c - b)) : 0;
  // the set: tiled wall, counter, Shabbat sign, hero BAG (kraft paper bag lying on its side, open mouth at the left, gathered closed end at the right with a black cable tie, face on the body)
  // and hero BOX (low wide wooden box with a flat lid hinged at the back, face on its front)
  // options: bx bag x, nx box x, hs hero scale, sx, sy sign position
  function mkBase(Wd, L, o) {
    o = o || {};
    const hs = o.hs || HS, bx = o.bx === undefined ? -1.5 : o.bx, nx = o.nx === undefined ? 1.0 : o.nx;
    const add = (m, p) => { m.position.set(p[0], p[1], p[2]); Wd.add(m); return m; };
    add(box(14, 6, .3, WALLC), [0, 3, -2.05]);
    for (let i = -8; i <= 8; i++) add(box(.014, 6, .004, 0xb3cfda, { ink: false }), [i * .8, 3, -1.898]);
    for (let j = 1; j <= 7; j++) add(box(14, .014, .004, 0xb3cfda, { ink: false }), [0, j * .8, -1.898]);
    add(box(14, .12, 6, 0xcfc6b8), [0, -.06, .5]);
    add(box(7.6, L, 2.25, 0xf2eee6), [0, L / 2, -.775]);
    const sign = texPlane(.62, .26, drawTag('שבת', ST.gold), { cw: 360 }); sign.position.set(o.sx === undefined ? .55 : o.sx, o.sy === undefined ? 2.1 : o.sy, WZ + .03); Wd.add(sign);
    // hero 1: BAG lying on its side (axis along x)
    const BT = new THREE.Group(); BT.position.set(bx, L, HZ0); BT.scale.setScalar(hs); Wd.add(BT);
    BT.add(box(1.2, .6, .66, BAGC, { pos: [-.1, .3, 0] }));                                 // body
    BT.add(box(.05, .64, .7, BAGD, { pos: [-.7, .3, 0] }));                                 // folded rim of the open mouth
    BT.add(box(.03, .5, .56, BAGI, { pos: [-.735, .3, 0], ink: false }));                   // dark inside of the mouth
    BT.add(box(.5, .05, .68, BAGD, { pos: [-.35, .6, 0], ink: false }));                    // fold line on top
    const sho = cyl(.14, .3, .26, BAGC, { pos: [.63, .3, 0] }); sho.rotation.z = -PI / 2; BT.add(sho);   // shoulder narrowing to the right
    const NKG = new THREE.Group(); NKG.position.set(.9, .3, 0); BT.add(NKG);                // gathered neck (radial scale = tightening)
    const nk = cyl(.13, .14, .3, BAGD, { pos: [0, 0, 0] }); nk.rotation.z = PI / 2; NKG.add(nk);
    const ruf = [-1, 0, 1].map(sg => { const r1 = box(.07, .42, .22, sg === 0 ? BAGC : BAGD, { pos: [1.08, .3 + sg * .03, 0] }); BT.add(r1); return r1; });   // crumpled closed edge
    const TG = new THREE.Group(); TG.position.set(.86, .3, 0); BT.add(TG);                 // the black cable tie around the neck
    const rg = cyl(.17, .17, .06, STRIP, { pos: [0, 0, 0] }); rg.rotation.z = PI / 2; TG.add(rg);
    TG.add(box(.11, .11, .09, STRIP, { pos: [0, 0, .18] }));
    TG.add(box(.06, .05, .01, TOOTH, { pos: [0, .01, .232], ink: false }));
    const TL = new THREE.Group(); TL.position.set(0, -.05, .18); TG.add(TL);                // free end of the strip hanging down
    TL.add(box(.035, .24, .014, STRIP, { pos: [0, -.12, 0], ink: false }));
    const TGM = new THREE.Group(); BT.add(TGM); ghost(TGM, .86, .34, .26, .38, .38);           // measuring group: the cable tie on the bag
    // roll decal on the bag front: flat oval roll with three slits
    const rl = part(BT, circ(.11), 0xb8731f, .3, .3, .336); rl.scale.x = 1.4;
    for (const dx of [-.08, 0, .08]) { const sl = part(BT, rect(.014, .07), 0x6b3f12, .3 + dx, .3, .339); sl.rotation.z = -.5; }
    const tg = new THREE.Group(); BT.add(tg); ghost(tg, -.2, .3, .35, .45, .45);            // measuring group: the face of the bag
    const btF = face(Wd, { w: .4, parent: BT, pos: [-.2, .3, .342], seed: 65 });
    // hero 2: BOX
    const BN = new THREE.Group(); BN.position.set(nx, L, HZ0); BN.scale.setScalar(hs); Wd.add(BN);
    BN.add(box(1.3, .5, .8, WOODC, { pos: [0, .25, 0] }));
    for (const px of [-.34, .34]) BN.add(box(.014, .46, .004, 0x7f4f22, { pos: [px, .25, .402], ink: false }));
    for (const px of [-.52, .52]) BN.add(box(.12, .5, .82, BRASS, { pos: [px, .25, 0] }));
    const LD = new THREE.Group(); LD.position.set(0, .5, -.4); BN.add(LD);              // lid hinged at the back
    LD.add(box(1.34, .1, .84, LIDW, { pos: [0, .05, .42] }));
    for (const px of [-.52, .52]) LD.add(box(.14, .11, .86, BRASS, { pos: [px, .05, .42] }));
    const ng = new THREE.Group(); BN.add(ng); ghost(ng, 0, .36, .5, .9, .35);             // measuring group: the face of the box
    const bnF = face(Wd, { w: .4, parent: BN, pos: [0, .27, .41], seed: 66 });
    const S = { sign, BT, BN, TGM, tg, ng, LD, btF, bnF, tieX: bx + .86 * hs, tieY: L + .3 * hs };
    // tightening k 0..1: the neck and the tie shrink radially, the free end of the strip gets longer
    S.tie = k => { const f = 1 - .3 * k; NKG.scale.set(1, f, f); TG.scale.set(1, f, f); TL.scale.y = .55 + .75 * k; };
    S.sway = t => { ruf.forEach((r1, i) => { r1.rotation.z = (i - 1) * (.3 + .05 * Math.sin(t * 3 + i * 1.3)); }); TL.rotation.z = .12 * Math.sin(t * 2.4); };
    S.lid = k => { LD.rotation.x = -.5 * k; };
    S.faces = (t, a, b) => { btF.set(t, a); bnF.set(t, b); };
    S.tie(0);
    return S;
  }
  // ---------------------------------------------------------------- flat wall diagrams (all on the same 2.8 x 1.1 wall-material plate size)
  const glowRect = (g, w, h) => { const m = part(g, rect(w, h), GOLD, 0, 0, -.004); m.visible = false; return m; };
  const fin = (g, s, k, L2) => { g.scale.setScalar(s * (.75 + .25 * k) * (1 + .05 * (L2 || 0))); g.visible = k > .02; };
  const glowUpd = (gl, t, L2) => { gl.visible = L2 > .05; gl.scale.set(1 + .03 * Math.sin(t * 5) * L2, 1 + .06 * Math.sin(t * 5) * L2, 1); };
  // plate "קושר": a thick brown rope tied into a knot (two interlocked loops, two tails), plaque word on the left; dim 0..1 greys it out
  function mkKnot(Wd, x, y, s) {
    const g = wallG(Wd, x, y, s, 2.8, 1.1); const gl = glowRect(g, 2.8, 1.0); card(g, 2.65, .95, 0, 0);
    const rgA = new THREE.RingGeometry(.13, .25, 28), rgB = new THREE.RingGeometry(.1, .28, 28);
    part(g, rgB, ROPED, .36, 0, .008); part(g, rgB, ROPED, .62, 0, .01);
    const rA = part(g, rgA, ROPE, .36, 0, .012), rB = part(g, rgA, ROPE, .62, 0, .014);
    const t1o = part(g, rect(.46, .15), ROPED, .08, -.2, .008), t1 = part(g, rect(.44, .1), ROPE, .08, -.2, .012);
    const t2o = part(g, rect(.46, .15), ROPED, .9, .2, .008), t2 = part(g, rect(.44, .1), ROPE, .9, .2, .012);
    [t1o, t1].forEach(m => { m.rotation.z = .5; }); [t2o, t2].forEach(m => { m.rotation.z = .5; });
    const tw = texPlane(.8, .34, drawText('קושר', INK), { cw: 256 }); tw.position.set(-.98, 0, .012); g.add(tw);
    const dm = tr(part(g, rect(2.65, .95), WALLC, 0, 0, .03)); dm.material.opacity = 0; dm.visible = false;
    const upd = (t, k, lit, dim) => {
      const w = Math.sin(t * 3);
      rA.scale.setScalar(1 + .05 * w); rB.scale.setScalar(1 - .05 * w);
      t1.position.set(.08 - .03 * w, -.2 + .02 * w, .012); t1o.position.set(.08 - .03 * w, -.2 + .02 * w, .008);
      t2.position.set(.9 + .03 * w, .2 - .02 * w, .012); t2o.position.set(.9 + .03 * w, .2 - .02 * w, .008);
      glowUpd(gl, t, lit || 0); dm.visible = (dim || 0) > .02; dm.material.opacity = .72 * (dim || 0); fin(g, s, k, lit);
    };
    upd(0, 0, 0, 0);
    return { g, upd };
  }
  // plate "אזיקון": big flat cable tie: a long black strip with light teeth slides into a square head with a slot; each tooth that passes the head flashes (click); a small orange release tab on the head
  function mkTie(Wd, x, y, s) {
    const g = wallG(Wd, x, y, s, 2.8, 1.1); const gl = glowRect(g, 2.8, 1.0); card(g, 2.65, .95, 0, 0);
    const tw = texPlane(.8, .34, drawText('אזיקון', INK), { cw: 256 }); tw.position.set(-.98, 0, .012); g.add(tw);
    const SL = new THREE.Group(); g.add(SL);
    part(SL, rect(.8, .15), STRIP, .4, 0, .008);
    const us = []; for (let i = 0; i < 11; i++) { const u = .08 + i * .068; us.push(u); part(SL, tri(.05, .05), TOOTH, u, -.03, .01); }
    part(g, rr(.34, .34, .04), STRIP, 0, 0, .02);
    part(g, rect(.22, .08), TOOTH, 0, 0, .024); part(g, tri(.07, .05), 0x777780, 0, -.0, .026);
    part(g, rect(.3, .02), 0x555560, 0, -.12, .026);
    const TB = new THREE.Group(); TB.position.set(.06, .17, .026); g.add(TB); part(TB, rect(.11, .05), 0xe07a20, .055, .0, 0);
    const fl = us.map(() => part(g, circ(.045), GOLD, 0, .13, .032));
    const upd = (t, k, sl, lit, tab, clk) => {
      const sx = lerp(.42, -.08, sl); SL.position.set(sx, (sl > .02 && sl < .98) ? 0 : .008 * Math.sin(t * 4), 0);
      fl.forEach((f, i) => { const wx = sx + us[i], d = Math.abs(wx - .17); f.visible = !!clk && sl > .02 && sl < .99 && d < .055; f.position.x = wx; f.scale.setScalar(1 + .9 * (1 - d / .055)); });
      TB.rotation.z = (tab || 0) * .9;
      glowUpd(gl, t, lit || 0); fin(g, s, k, lit);
    };
    upd(0, 0, 0, 0, 0, false);
    return { g, upd };
  }
  // a flat plate with a big "?"
  function mkQ(Wd, x, y, s) {
    const g = wallG(Wd, x, y, s, 1.4, 1.1); card(g, 1.25, .95, 0, 0);
    const q = texPlane(.8, .8, drawText('?', '#c8561a'), { cw: 256 }); q.position.set(0, 0, .012); g.add(q);
    const upd = (t, k) => { q.rotation.z = .08 * Math.sin(t * 3); q.scale.setScalar(1 + .06 * Math.sin(t * 4)); fin(g, s, k, 0); };
    upd(0, 0);
    return { g, upd };
  }
  // the link between the two plates: a flat "=" sign (two dark bars); a grey slash line grows across it (ks 0..1)
  function mkLink(Wd, x, y, s) {
    const g = wallG(Wd, x, y, s, 1.4, 1.1); card(g, 1.25, .95, 0, 0);
    part(g, rect(.7, .09), STRIP, 0, .11, .01); part(g, rect(.7, .09), STRIP, 0, -.11, .01);
    const sl = part(g, rect(1.0, .1), SLASH, 0, 0, .03); sl.rotation.z = PI / 4;
    const upd = (t, k, ks) => { sl.scale.x = Math.max(.01, ks || 0); sl.visible = (ks || 0) > .02; fin(g, s, k, 0); };
    upd(0, 0, 0);
    return { g, upd };
  }
  // the plaque "אין קשירה": a flat gold card, one text plane per word (first word on the right)
  function mkPlaque(Wd, x, y, s) {
    const g = wallG(Wd, x, y, s, 1.9, .62); const gl = glowRect(g, 1.9, .58);
    part(g, rr(1.75, .5, .08), 0x2b2b33, 0, 0, 0); part(g, rr(1.69, .44, .06), 0xfff0b0, 0, 0, .004);
    for (const [w1, wx, ww] of [['אין', .55, .6], ['קשירה', -.3, .95]]) { const tw = texPlane(ww, .32, drawText(w1, INK), { cw: 256 }); tw.position.set(wx, 0, .012); g.add(tw); }
    const upd = (t, k, lit) => { glowUpd(gl, t, lit || 0); fin(g, s, k, lit); };
    upd(0, 0, 0);
    return { g, upd };
  }
  // camera: three shots (wide truck, medium push, close insert) summing to the beat; sp = [[tx, dist, ty?], ...]
  const shots = (d, sp, sd, ty) => { ty = ty || 1.1; const T = r => r[2] === undefined ? ty : r[2]; return cuts([
    [d[0], HH(punch(truck([sp[0][0], T(sp[0]), -.3], { dur: d[0], dist0: sp[0][1], dist1: sp[0][1] - .15, h0: .65, h1: .55, a0: -5, a1: 4, fov0: 42, fov1: 42 }), [2.5]), sd)],
    [d[1], HH(pushIn([sp[1][0] + .06, T(sp[1]), -.3], { dur: d[1], dist0: sp[1][1], dist1: sp[1][1] - .2, h0: .85, h1: .7, a0: 5, a1: -3, fov0: 42, fov1: 42 }), sd + 1)],
    [d[2], HH(insert([sp[2][0] - .04, T(sp[2]), -.3], { dur: d[2], dist0: sp[2][1], dist1: sp[2][1] - .1, h0: .4, h1: .3, a0: -4, a1: 3, fov0: 40, fov1: 40 }), sd + 2)]
  ]); };
  const finish = (Wd, S, occ, fixed) => { Wd.heroes = [S.BT, S.BN]; Wd.center = [0, 0]; Wd.occ = occ; Wd.fixed = [S.sign].concat(fixed); };
  const wob = t => .06 * Math.sin(t * 3), pulse = t => 1 + .04 * Math.sin(t * 3);

  // ---------------------------------------------------------------- 0. HOOK 0-14: extreme close-up on the cable tie at the bag's end tightening, pull out to the bag and the box, the sign "שבת"; "?"
  function hook(dur) {
    const Wd = kWf(); const S = mkBase(Wd, LC, {});
    const qT = tag(Wd, '?', 'grey', .6);
    Wd.on(t => {
      S.tie(sm(P(.4, 4.5, t)) * .8 + .1 * Math.sin(t * 2)); S.sway(t);
      S.sign.visible = t > 2.9;
      S.lid(t > 9 ? .1 * Math.sin((t - 9) * 1.4) * Math.sin((t - 9) * 1.4) : 0);
      S.faces(t, { talk: t > 2 ? .7 * talkAmt(t, 65) : 0, smile: .1, look: [.6, .1] }, { talk: t > 8 ? .45 * talkAmt(t, 66) : 0, smile: .2, look: [-.6, .1] });
      qT.set([-.3, 1.75, .1], popE(P(3.5, 4.3, t)) * (1 + .09 * Math.sin(t * 4)), .08 * Math.sin(t * 3));
    });
    Wd.mustSee = [{ g: S.TGM, name: 'cable tie on the bag', from: .3, to: 14, minW: .04 }, { g: S.ng, name: 'box', from: 3.5, to: 14, minW: .05 }];
    finish(Wd, S, [qT.g], []); Wd.qPos = [0, -.3]; Wd.qSize = .8;
    Wd.cam = cuts([
      [3, HH(pullOut([S.tieX, S.tieY + .02, -.3], { dur: 3, dist0: 2.8, dist1: 3.5, h0: .15, h1: .35, a0: -8, a1: 4, fov0: 36, fov1: 40 }), 1)],
      [5, HH(punch(truck([-.3, 1.0, -.3], { dur: 5, dist0: 5.0, dist1: 4.85, h0: .65, h1: .55, a0: -5, a1: 4, fov0: 42, fov1: 42 }), [1.3]), 2)],
      [6, HH(pullOut([-.3, 1.0, -.3], { dur: 6, dist0: 4.7, dist1: 5.4, h0: .5, h1: .9, a0: 5, a1: -4, fov0: 42, fov1: 42 }), 3)]
    ]);
    return Wd;
  }

  // ---------------------------------------------------------------- 1. BEAT 14-28: the knot plate (rope tied in a knot) with the plaque "קושר"; tags "מלאכת" "קושר"
  function s1(dur) {
    const Wd = kWf(); const S = mkBase(Wd, LC, {}); const KN = mkKnot(Wd, -1.5, PY, .75);
    const tN = tagN(Wd, ['מלאכת', 'קושר'], 'orange');
    Wd.on(t => {
      S.tie(.5 + .05 * Math.sin(t * 2)); S.sway(t);
      KN.upd(t, popE(P(.2, 1.1, t)), sm(P(1.2, 2.2, t)), 0);
      tN.set([.3, 1.7, .1], popE(P(4.8, 5.6, t)) * pulse(t));
      S.faces(t, { talk: .8 * talkAmt(t, 65), smile: .2, look: [-.4, .5] }, { talk: .1 * talkAmt(t, 66), smile: .1, look: [-.5, .3] });
    });
    Wd.mustSee = [{ g: KN.g, name: 'knot plate', from: 1.4, to: 14, minW: .12 }];
    finish(Wd, S, tN.gs, [KN.g]);
    Wd.cam = shots([4.6, 4.7, 4.7], [[-.3, 5.0], [-.4, 4.7], [-.5, 4.55]], 5);
    return Wd;
  }

  // ---------------------------------------------------------------- 2. BEAT 28-42: the big cable-tie plate: the strip slides into the head, teeth click one by one; plaque "אזיקון"; tags "רצועה" "ננעלת"
  function s2(dur) {
    const Wd = kWf(); const S = mkBase(Wd, LC, { sx: 1.9 }); const TI = mkTie(Wd, -.9, 1.8, .85);
    const tN = tagN(Wd, ['רצועה', 'ננעלת'], 'blue');
    Wd.on(t => {
      S.tie(.5); S.sway(t);
      const u = cu(t, 1.0, 7), sl = cyc(u, 3.5, 6.2, 7), clk = u > 0 && u < 3.5;
      TI.upd(t, popE(P(.2, 1.1, t)), sl, sm(P(.8, 1.8, t)) * .6 + (sl > .98 ? .4 : 0), 0, clk);
      tN.set([.3, 1.7, .1], popE(P(4.8, 5.6, t)) * pulse(t));
      S.faces(t, { talk: .7 * talkAmt(t, 65), smile: .2, look: [-.5, .5] }, { talk: .15 * talkAmt(t, 66), smile: .1, look: [.6, .3] });
    });
    Wd.mustSee = [{ g: TI.g, name: 'cable tie plate', from: 1.4, to: 14, minW: .14 }];
    finish(Wd, S, tN.gs, [TI.g]);
    Wd.cam = shots([4.6, 4.7, 4.7], [[-.4, 5.0], [-.5, 4.7], [-.6, 4.55]], 9, 1.2);
    return Wd;
  }

  // ---------------------------------------------------------------- 3. BEAT 42-56: knot plate (right) and cable-tie plate (left) side by side, same size, a "?" plate between; tags "קשירה" "?"
  function s3(dur) {
    const Wd = kWf(); const S = mkBase(Wd, LC, { sx: 1.95, sy: 2.3 });
    const KN = mkKnot(Wd, 1.45, 1.72, .56), TI = mkTie(Wd, -1.95, 1.72, .56), QQ = mkQ(Wd, -.25, 1.55, .4);
    const tN = tagN(Wd, ['קשירה', '?'], 'orange');
    Wd.on(t => {
      S.tie(.5); S.sway(t);
      const u = cu(t, 2.0, 7), sl = cyc(u, 3.5, 6.2, 7), clk = u > 0 && u < 3.5;
      KN.upd(t, popE(P(.3, 1.1, t)), sm(P(1.0, 1.8, t)) * .5, 0);
      TI.upd(t, popE(P(1.0, 1.9, t)), sl, sm(P(1.8, 2.6, t)) * .5, 0, clk);
      QQ.upd(t, popE(P(2.4, 3.3, t)));
      tN.set([-.1, 1.95, .1], popE(P(4.8, 5.6, t)) * pulse(t));
      S.faces(t, { talk: .7 * talkAmt(t, 65), smile: .15, look: [-.1, .5] }, { talk: .2 * talkAmt(t, 66), smile: .1, look: [.1, .5] });
    });
    Wd.mustSee = [{ g: KN.g, name: 'knot plate', from: 1.6, to: 14, minW: .1 }, { g: TI.g, name: 'cable tie plate', from: 2.2, to: 14, minW: .1 }];
    finish(Wd, S, tN.gs, [KN.g, TI.g, QQ.g]);
    Wd.cam = shots([4.6, 4.7, 4.7], [[-.3, 5.1, 1.3], [-.3, 4.8, 1.3], [-.3, 4.6, 1.3]], 13, 1.3);
    return Wd;
  }

  // ---------------------------------------------------------------- 4. BEAT 56-72 (good, 16 s): a grey slash crosses the link between the plates; plaque "אין קשירה" lights over the cable-tie plate; the knot plate dims; check; tags "אין" "קשירה"
  function s4(dur) {
    const Wd = kWf(); const S = mkBase(Wd, LC, { sx: -.25, sy: 2.28 });
    const KN = mkKnot(Wd, 1.45, 1.72, .56), TI = mkTie(Wd, -1.95, 1.72, .56), QQ = mkQ(Wd, -.25, 1.65, .45), LK = mkLink(Wd, -.25, 1.65, .45), PL = mkPlaque(Wd, -1.95, 2.25, .65);
    const ck = mark3d(Wd, 'check', .5), sk = shock(Wd, 0x66ff88), tN = tagN(Wd, ['אין', 'קשירה'], 'green');
    Wd.on(t => {
      S.tie(.5); S.sway(t);
      const u = cu(t, 1.0, 7), sl = cyc(u, 3.5, 6.2, 7), clk = u > 0 && u < 3.5;
      KN.upd(t, popE(P(.2, 1.0, t)), 0, sm(P(3.0, 4.0, t)));
      TI.upd(t, popE(P(.2, 1.0, t)), sl, sm(P(2.6, 3.6, t)), 0, clk);
      QQ.upd(t, popE(P(.2, .9, t)) * (1 - sm(P(1.2, 1.9, t))));
      LK.upd(t, popE(P(1.4, 2.2, t)), sm(P(2.2, 3.2, t)));
      PL.upd(t, popE(P(2.4, 3.3, t)), sm(P(3.0, 4.0, t)));
      const cr = markSet(Wd, ck, [-.2, 1.6, .1], popE(P(3.8, 4.5, t)) * (.75 + .05 * Math.sin(t * 4)), wob(t));
      sk.set([cr.p[0], cr.p[1], cr.p[2] - .2], P(3.8, 4.5, t), 1.0);
      tN.set([.3, 1.7, .1], popE(P(5.4, 6.2, t)) * pulse(t));
      const good = sm(P(3.7, 4.5, t));
      S.faces(t, { talk: .8 * talkAmt(t, 65), smile: .2 + .8 * good, look: [-.4, .5] }, { talk: .1 * talkAmt(t, 66), smile: .1 + .6 * good, look: [-.2, .5] });
    });
    Wd.mustSee = [{ g: TI.g, name: 'cable tie plate', from: 1.2, to: 16, minW: .1 }, { g: PL.g, name: 'plaque', from: 3.4, to: 16, minW: .1 }];
    finish(Wd, S, tN.gs.concat([ck.g]), [KN.g, TI.g, PL.g, LK.g, QQ.g]);
    Wd.cam = shots([5.0, 5.5, 5.5], [[-.3, 5.1, 1.3], [-.3, 4.8, 1.3], [-.3, 4.6, 1.3]], 17, 1.3);
    return Wd;
  }

  // ---------------------------------------------------------------- 5. BEAT 72-86 (good): on the real bag the cable tie tightens (the strip slides into its head), the bag end gathers; the plate shows the same; check; tags "לסגור" "מותר"
  function s5(dur) {
    const Wd = kWf(); const S = mkBase(Wd, LC, {}); const TI = mkTie(Wd, -1.7, PY, .72);
    const ck = mark3d(Wd, 'check', .5), sk = shock(Wd, 0x66ff88), tN = tagN(Wd, ['לסגור', 'מותר'], 'green');
    Wd.on(t => {
      const sl = sm(P(.8, 3.4, t)), clk = t > .8 && t < 3.4;
      S.tie(sl * .9 + .05 * Math.sin(t * 2.5)); S.sway(t);
      TI.upd(t, popE(P(.2, 1.1, t)), sl, sm(P(.6, 1.6, t)) * .7 + .3 * sl, 0, clk);
      const cr = markSet(Wd, ck, [-.2, 1.6, .1], popE(P(3.6, 4.3, t)) * (.75 + .05 * Math.sin(t * 4)), wob(t));
      sk.set([cr.p[0], cr.p[1], cr.p[2] - .2], P(3.6, 4.3, t), 1.0);
      tN.set([.3, 1.7, .1], popE(P(4.8, 5.6, t)) * pulse(t));
      const good = sm(P(3.5, 4.3, t));
      S.faces(t, { talk: .7 * talkAmt(t, 65), smile: .2 + .8 * good, look: [.3, .2] }, { talk: .1 * talkAmt(t, 66), smile: .1 + .6 * good, look: [-.5, .3] });
    });
    Wd.mustSee = [{ g: S.TGM, name: 'bag end cable tie', from: 1.0, to: 14, minW: .04 }, { g: TI.g, name: 'cable tie plate', from: 1.2, to: 14, minW: .12 }];
    finish(Wd, S, tN.gs.concat([ck.g]), [TI.g]);
    Wd.cam = shots([4.6, 4.7, 4.7], [[-.3, 5.0], [-.4, 4.7], [-.5, 4.55, 1.05]], 21);
    return Wd;
  }

  // ---------------------------------------------------------------- 6. BEAT 86-100 (good): on the wall plate a small tab tilts and the strip slides back out of the head; on the bag the tie loosens; check; tags "לפתוח" "מותר"
  function s6(dur) {
    const Wd = kWf(); const S = mkBase(Wd, LC, {}); const TI = mkTie(Wd, -1.7, PY, .72);
    const ck = mark3d(Wd, 'check', .5), sk = shock(Wd, 0x66ff88), tN = tagN(Wd, ['לפתוח', 'מותר'], 'green');
    Wd.on(t => {
      const tab = sm(P(.8, 1.6, t)) * (1 - .5 * sm(P(5, 5.6, t))) + .06 * Math.sin(t * 3) * sm(P(1.6, 2, t)), sl = 1 - sm(P(1.6, 5.0, t));
      S.tie(sl * .9 + .05 * Math.sin(t * 2.5)); S.sway(t);
      TI.upd(t, popE(P(.2, 1.1, t)), sl, sm(P(.6, 1.6, t)) * .7 + .3 * (1 - sl), tab, false);
      const cr = markSet(Wd, ck, [-.2, 1.6, .1], popE(P(3.6, 4.3, t)) * (.75 + .05 * Math.sin(t * 4)), wob(t));
      sk.set([cr.p[0], cr.p[1], cr.p[2] - .2], P(3.6, 4.3, t), 1.0);
      tN.set([.3, 1.7, .1], popE(P(4.8, 5.6, t)) * pulse(t));
      const good = sm(P(3.5, 4.3, t));
      S.faces(t, { talk: .7 * talkAmt(t, 65), smile: .3 + .7 * good, look: [.3, .2] }, { talk: .1 * talkAmt(t, 66), smile: .1 + .6 * good, look: [-.5, .3] });
    });
    Wd.mustSee = [{ g: TI.g, name: 'cable tie plate', from: 1.2, to: 14, minW: .12 }];
    finish(Wd, S, tN.gs.concat([ck.g]), [TI.g]);
    Wd.cam = shots([4.6, 4.7, 4.7], [[-.4, 5.0], [-.5, 4.7], [-.5, 4.55, 1.05]], 25);
    return Wd;
  }

  // ---------------------------------------------------------------- ANSWER 100-120: bag and box smiling, the cable-tie plate small on the wall; no cross
  function answerBg(dur) {
    const LIFT = 1.3;
    const Wd = kWf(); const S = mkBase(Wd, LIFT, { hs: .8, bx: -1.7, nx: 1.8, sx: -1.7, sy: LIFT + 1.0 });
    const TI = mkTie(Wd, 2.1, 2.6, .5);
    Wd.on(t => {
      const u = cu(t, 1, 8), sl = cyc(u, 3, 5.5, 7);
      S.tie(sl * .9); S.sway(t); TI.upd(t, 1, sl, 0, 0, u > 0 && u < 3);
      S.faces(t, { talk: .25 * talkAmt(t, 65), smile: 1, look: [.3, 0] }, { talk: .1 * talkAmt(t, 66), smile: .8, look: [-.3, 0] });
    });
    finish(Wd, S, [], [TI.g]); Wd.mustSee = [{ g: S.tg, name: 'bag', from: 1, to: 20, minW: .05 }, { g: S.ng, name: 'box', from: 1, to: 20, minW: .05 }]; Wd.ansD = 6.4;
    Wd.camAns = cuts([[20, HH(crane([0, 1.6, -1.0], { dur: 20, dist0: 5.2, dist1: 4.8, h0: .3, h1: .5, a0: 8, a1: -6, fov0: 42, fov1: 42, ease: 'out' }), 28)]]);
    return Wd;
  }

  return { hook, scenes: [s1, s2, s3, s4, s5, s6], answer: answerBg };
};

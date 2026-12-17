// shabbat-g63 story (17/12/2026) - closing a bottle before throwing it away on Shabbat: allowed (the cap is made to open and close). Objects only, no human figures.
// Built from shabbat-g62 (frame-fit block, tags, faces, camera helpers). Heroes: a clear-blue WATER BOTTLE lying FLAT on its side (cap on the right) and a low wide grey TABLETOP BIN, side by side.
// Wall: light blue tiles, sign "שבת", flat diagrams on wall-material plates.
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
  const BOTC = 0x86cdf2, BINC = 0x7d838c, LIDC = 0xaab0b8, ORG = 0xe07a20, BRICK = 0xc0623a, SLASH = 0x6b6b6b;
  // the set: tiled wall, counter, Shabbat sign, hero BOTTLE (clear blue, lying on its side, cap with ridges on the right, face on the body)
  // and hero BIN (low wide grey tabletop bin, flat flush lid hinged at the back, face on its front)
  // options: bx bottle x, nx bin x, hs hero scale, sx, sy sign position
  function mkBase(Wd, L, o) {
    o = o || {};
    const hs = o.hs || HS, bx = o.bx === undefined ? -1.75 : o.bx, nx = o.nx === undefined ? 1.35 : o.nx;
    const add = (m, p) => { m.position.set(p[0], p[1], p[2]); Wd.add(m); return m; };
    add(box(14, 6, .3, WALLC), [0, 3, -2.05]);
    for (let i = -8; i <= 8; i++) add(box(.014, 6, .004, 0xb3cfda, { ink: false }), [i * .8, 3, -1.898]);
    for (let j = 1; j <= 7; j++) add(box(14, .014, .004, 0xb3cfda, { ink: false }), [0, j * .8, -1.898]);
    add(box(14, .12, 6, 0xcfc6b8), [0, -.06, .5]);
    add(box(7.6, L, 2.25, 0xf2eee6), [0, L / 2, -.775]);
    const sign = texPlane(.62, .26, drawTag('שבת', ST.gold), { cw: 360 }); sign.position.set(o.sx === undefined ? 0 : o.sx, o.sy === undefined ? 2.1 : o.sy, WZ + .03); Wd.add(sign);
    // hero 1: BOTTLE lying on its side (axis along x): base at the left, body, shoulder, neck ring, cap with ridges at the right end
    const BT = new THREE.Group(); BT.position.set(bx, L, HZ0); BT.scale.setScalar(hs); Wd.add(BT);
    const TI = new THREE.Group(); TI.scale.set(1, 1, .75); BT.add(TI);
    const bd = cyl(.3, .3, 1.0, BOTC, { pos: [-.15, .3, 0] }); bd.rotation.z = PI / 2; TI.add(bd);
    const bs = cyl(.27, .3, .06, 0x5faee0, { pos: [-.68, .3, 0] }); bs.rotation.z = PI / 2; TI.add(bs);
    for (const rx of [-.56, .22]) { const rg = cyl(.306, .306, .04, 0x4f9fd8, { pos: [rx, .3, 0], ink: false }); rg.rotation.z = PI / 2; TI.add(rg); }
    const sh = cyl(.15, .3, .22, BOTC, { pos: [.46, .3, 0] }); sh.rotation.z = -PI / 2; TI.add(sh);
    const nr = cyl(.16, .16, .04, 0xcfe9f7, { pos: [.62, .3, 0] }); nr.rotation.z = -PI / 2; TI.add(nr);
    const CAP = new THREE.Group(); CAP.position.set(.74, .3, 0); BT.add(CAP);            // slides along x
    ghost(CAP, 0, 0, .3, .34, .34);                                                      // measuring plane of the cap (does not spin)
    const CR = new THREE.Group(); CAP.add(CR);                                         // spins around x
    const cb = cyl(.19, .19, .2, 0xf8f8f8, { pos: [0, 0, 0] }); cb.rotation.z = PI / 2; CR.add(cb);
    const ct = cyl(.15, .17, .03, 0xdfe6ee, { pos: [.115, 0, 0] }); ct.rotation.z = -PI / 2; CR.add(ct);
    for (let i = 0; i < 12; i++) { const a = i / 12 * 2 * PI; CR.add(box(.2, .035, .035, 0xb9c2cc, { pos: [0, .2 * Math.cos(a), .2 * Math.sin(a)], ink: false })); }
    const tg = new THREE.Group(); BT.add(tg); ghost(tg, -.15, .3, .35, .45, .45);        // measuring group: the face of the bottle
    const btF = face(Wd, { w: .4, parent: BT, pos: [-.15, .3, .236], seed: 63 });
    // hero 2: BIN
    const BN = new THREE.Group(); BN.position.set(nx, L, HZ0); BN.scale.setScalar(hs); Wd.add(BN);
    BN.add(box(1.3, .5, .8, BINC, { pos: [0, .25, 0] }));
    BN.add(box(1.18, .02, .68, 0x25282d, { pos: [0, .505, 0], ink: false }));
    const LD = new THREE.Group(); LD.position.set(0, .5, -.4); BN.add(LD);              // lid hinged at the back
    LD.add(box(1.34, .1, .84, LIDC, { pos: [0, .05, .42] }));
    LD.add(box(.5, .02, .07, 0x6c7279, { pos: [0, .108, .78], ink: false }));
    const ng = new THREE.Group(); BN.add(ng); ghost(ng, 0, .3, .5, .9, .5);             // measuring group: the face of the bin
    const bnF = face(Wd, { w: .4, parent: BN, pos: [0, .27, .41], seed: 64 });
    const S = { sign, BT, BN, CAP, CR, tg, ng, LD, btF, bnF, capEnd: bx + .84 * hs, binL: nx - .65 * hs };
    S.setCap = (slide, spin) => { CAP.position.x = .74 + .5 * slide; CR.rotation.x = spin; };
    S.lid = k => { LD.rotation.x = -.5 * k; };
    S.faces = (t, a, b) => { btF.set(t, a); bnF.set(t, b); };
    S.setCap(0, 0);
    return S;
  }
  // ---------------------------------------------------------------- flat wall diagrams
  // arrow ring drawn on a canvas: mode 'two' = two arcs with heads (two-way circle), 'loop' = one arc with a head
  const drawArrows = mode => (c, W, H) => {
    const cx = W / 2, cy = H / 2, r = W * .36; c.lineCap = 'round';
    const arc = (a0, a1, col) => {
      c.strokeStyle = col; c.lineWidth = H * .085; c.beginPath(); c.arc(cx, cy, r, a0, a1); c.stroke();
      const px = cx + r * Math.cos(a1), py = cy + r * Math.sin(a1), tx = -Math.sin(a1), ty = Math.cos(a1), nx = Math.cos(a1), ny = Math.sin(a1), hh = H * .1;
      c.fillStyle = col; c.beginPath(); c.moveTo(px + tx * hh * 1.5, py + ty * hh * 1.5); c.lineTo(px + nx * hh * 1.1, py + ny * hh * 1.1); c.lineTo(px - nx * hh * 1.1, py - ny * hh * 1.1); c.closePath(); c.fill();
    };
    if (mode === 'two') { arc(3.4, 5.6, '#2f6ad0'); arc(.26, 2.46, '#e07a20'); } else arc(.7, 5.8, '#2f6ad0');
  };
  // front view of a bottle cap (dark ring, white disc, ridge ticks) at (x, y)
  function capFront(par, x, y, k) {
    part(par, circ(.22 * k), 0x2b2b33, x, y, .006); part(par, circ(.19 * k), 0xffffff, x, y, .008);
    for (let i = 0; i < 12; i++) { const a = i / 12 * 2 * PI, m = part(par, rect(.03 * k, .07 * k), 0x2b2b33, x + .15 * k * Math.cos(a), y + .15 * k * Math.sin(a), .01); m.rotation.z = a + PI / 2; }
  }
  // cap front inside an arrow ring: two-way circle or loop; optional word on the left
  function mkCapArrow(Wd, x, y, s, mode, word) {
    const pw = word ? 2.2 : 1.5, g = wallG(Wd, x, y, s, pw, 1.1); card(g, pw - .15, .95, 0, 0);
    const ax = word ? .5 : 0, RG = new THREE.Group(); RG.position.set(ax, 0, .012); g.add(RG);
    RG.add(texPlane(.95, .95, drawArrows(mode), { cw: 384 }));
    capFront(g, ax, 0, 1);
    if (word) { const tw = texPlane(.72, .32, drawText(word, INK), { cw: 256 }); tw.position.set(-.6, 0, .012); g.add(tw); }
    const upd = (t, k) => { RG.rotation.z = mode === 'two' ? .7 * Math.sin(t * 1.7) : -t * 1.1; g.scale.setScalar(s * (.75 + .25 * k)); g.visible = k > .02; };
    upd(0, 0);
    return { g, upd };
  }
  // plaque "בונה": a flat brick-wall icon with a grey slash line drawn over it (kSlash 0..1)
  function mkBoneh(Wd, x, y, s) {
    const g = wallG(Wd, x, y, s, 2.2, 1.1); card(g, 2.05, .95, 0, 0);
    part(g, rect(.9, .56), 0xe8dccb, .5, 0, .006);
    for (let r = 0; r < 3; r++) {
      const by = (1 - r) * .18;
      if (r % 2 === 0) for (const dx of [-.2, .2]) part(g, rect(.38, .15), BRICK, .5 + dx, by, .01);
      else { part(g, rect(.38, .15), BRICK, .5, by, .01); for (const dx of [-.4, .4]) part(g, rect(.18, .15), BRICK, .5 + dx, by, .01); }
    }
    const tw = texPlane(.72, .32, drawText('בונה', INK), { cw: 256 }); tw.position.set(-.6, 0, .012); g.add(tw);
    const sl = part(g, rect(1.0, .1), SLASH, .5, 0, .03); sl.rotation.z = PI / 4;
    const upd = (t, k, ks) => { g.scale.setScalar(s * (.75 + .25 * k)); g.visible = k > .02; sl.scale.x = Math.max(.01, ks); sl.visible = ks > .02; };
    upd(0, 0, 0);
    return { g, upd };
  }
  // flat arrow (shaft + head) at (x, y), dir 1 = pointing right, -1 = pointing left
  function arrow2(par, x, y, dir, col) {
    const a = new THREE.Group(); a.position.set(x, y, .012); a.scale.x = dir; par.add(a);
    part(a, rect(.42, .09), 0x2b2b33, 0, 0, 0); part(a, rect(.4, .065), col, 0, 0, .003);
    part(a, shp(p => { p.moveTo(.2, -.15); p.lineTo(.44, 0); p.lineTo(.2, .15); p.lineTo(.2, -.15); }), 0x2b2b33, 0, 0, .001);
    part(a, shp(p => { p.moveTo(.22, -.11); p.lineTo(.38, 0); p.lineTo(.22, .11); p.lineTo(.22, -.11); }), col, 0, 0, .004);
    return a;
  }
  // beat 4: a bottle neck (blue) with the cap side view sliding off (open) and back (close); a green arrow out and an orange arrow in
  function mkDia4(Wd, x, y, s) {
    const g = wallG(Wd, x, y, s, 2.4, 1.1); card(g, 2.25, .95, 0, 0);
    part(g, rr(.6, .36, .07), 0x2b2b33, -.7, 0, .004); part(g, rr(.55, .31, .06), BOTC, -.7, 0, .006);
    const cp = new THREE.Group(); g.add(cp);
    part(cp, rect(.4, .32), 0x2b2b33, 0, 0, .008); part(cp, rect(.35, .27), 0xffffff, 0, 0, .01);
    for (let i = 0; i < 5; i++) part(cp, rect(.022, .2), 0x9aa4b0, -.12 + i * .06, 0, .012);
    const ao = arrow2(g, .55, .3, 1, GRN), ac = arrow2(g, .55, -.3, -1, ORG);
    const upd = (t, k) => {
      const u = .5 + .5 * Math.sin(t * 1.9 - 1.2);
      cp.position.set(-.34 + .6 * u * k, 0, 0);
      const op = u > .5 ? 1 : .5, cl2 = u > .5 ? .5 : 1;
      ao.scale.set(op * 1, op, 1); ac.scale.set(-cl2, cl2, 1);
      g.scale.setScalar(s * (.75 + .25 * k)); g.visible = k > .02;
    };
    upd(0, 0);
    return { g, upd };
  }
  // beat 5: a flat shirt on a hanger rail (two front panels that close, one big button, no neck, no body)
  function mkShirt(Wd, x, y, s) {
    const g = wallG(Wd, x, y, s, 2.0, 1.1); card(g, 1.85, .95, 0, 0);
    part(g, rect(1.5, .05), 0x7a5a3a, 0, .43, .006); part(g, rect(.05, .1), 0x7a5a3a, 0, .37, .006);
    const panel = new THREE.Group(); panel.position.y = -.03; g.add(panel);
    const mk = sgn => {
      const pg = new THREE.Group(); panel.add(pg);
      const m = part(pg, shp(p => { p.moveTo(0, .34); p.lineTo(.42, .34); p.lineTo(.78, .08); p.lineTo(.62, -.1); p.lineTo(.44, .06); p.lineTo(.44, -.46); p.lineTo(0, -.46); p.lineTo(0, .34); }), 0x4a8fd8, 0, 0, .01);
      part(pg, rect(.025, .78), 0x2f6ad0, .02, -.06, .012);
      pg.scale.x = sgn; return pg;
    };
    const pr = mk(1), pl = mk(-1);
    const bt = new THREE.Group(); bt.position.set(0, -.02, .03); g.add(bt);
    part(bt, circ(.15), 0x2b2b33, 0, 0, 0); part(bt, circ(.125), 0xfff4c2, 0, 0, .004);
    for (const [dx, dy] of [[-.04, .04], [.04, .04], [-.04, -.04], [.04, -.04]]) part(bt, circ(.016), 0x2b2b33, dx, dy, .008);
    const upd = (t, k, kc) => {
      const gap = .2 * (1 - kc); pr.position.x = gap; pl.position.x = -gap;
      bt.scale.setScalar(Math.max(.01, k) * (1 + .06 * Math.sin(t * 4) * kc)); bt.visible = k > .02;
      g.scale.setScalar(s * (.75 + .25 * k)); g.visible = k > .02;
    };
    upd(0, 0, 0);
    return { g, upd };
  }
  // beat 5: a needle with a thread (flat), a grey slash over it and the word "תופר"
  function mkNeedle(Wd, x, y, s) {
    const g = wallG(Wd, x, y, s, 2.0, 1.1); card(g, 1.85, .95, 0, 0);
    const ng = new THREE.Group(); ng.position.set(.2, .1, 0); ng.rotation.z = .6; g.add(ng);
    part(ng, rect(.88, .05), 0x2b2b33, 0, 0, .006); part(ng, rect(.84, .03), 0xc4ccd8, 0, 0, .008);
    part(ng, rr(.08, .13, .03), 0x2b2b33, .44, 0, .006); part(ng, rr(.04, .09, .02), 0xffffff, .44, 0, .01);
    const th = [];
    for (let i = 0; i < 12; i++) { const m = part(ng, rect(.1, .026), ORG, .5 + i * .085, .02 + .07 * Math.sin(i * .8), .005); th.push(m); }
    const tw = texPlane(.72, .3, drawText('תופר', INK), { cw: 256 }); tw.position.set(-.5, -.3, .012); g.add(tw);
    const sl = part(g, rect(1.2, .1), SLASH, .1, .1, .03); sl.rotation.z = -PI / 4;
    const upd = (t, k, ks) => {
      th.forEach((m, i) => { m.visible = k * 12 > i; m.position.y = .02 + .07 * Math.sin(i * .8 + t * 3); });
      sl.scale.x = Math.max(.01, ks); sl.visible = ks > .02; g.scale.setScalar(s * (.75 + .25 * k)); g.visible = k > .02;
    };
    upd(0, 0, 0);
    return { g, upd };
  }
  // beat 6: a flat house front with a door panel that swings closed
  function mkHouse(Wd, x, y, s) {
    const g = wallG(Wd, x, y, s, 2.0, 1.1); card(g, 1.85, .95, 0, 0);
    part(g, rect(.9, .6), 0x2b2b33, 0, -.18, .006); part(g, rect(.86, .56), 0xf3dcae, 0, -.18, .008);
    part(g, tri(1.1, .32), 0x2b2b33, 0, .1, .006); part(g, tri(.98, .26), 0xb5452f, 0, .1, .008);
    part(g, rect(.3, .5), 0x2b2b33, 0, -.21, .01); part(g, rect(.26, .46), 0x3a2418, 0, -.21, .012);
    const dp = new THREE.Group(); dp.position.set(-.13, -.21, .014); g.add(dp);
    part(dp, rect(.26, .46), 0x8a5a2f, .13, 0, 0); part(dp, circ(.018), 0xffd060, .22, -.02, .004);
    for (const wx of [-.3, .3]) { part(g, rect(.17, .17), 0x2b2b33, wx, -.12, .01); part(g, rect(.14, .14), 0xbfe6ff, wx, -.12, .012); }
    const upd = (t, k, kd) => { dp.scale.x = Math.max(.08, 1 - .85 * (1 - kd) * (.5 + .5 * Math.cos(t * 3))); if (kd > .98) dp.scale.x = 1; g.scale.setScalar(s * (.75 + .25 * k)); g.visible = k > .02; };
    upd(0, 0, 0);
    return { g, upd };
  }
  // beat 3: a flat plate with a big "?"
  function mkQ(Wd, x, y, s) {
    const g = wallG(Wd, x, y, s, 1.4, 1.1); card(g, 1.25, .95, 0, 0);
    const q = texPlane(.8, .8, drawText('?', '#c8561a'), { cw: 256 }); q.position.set(0, 0, .012); g.add(q);
    const upd = (t, k) => { q.rotation.z = .08 * Math.sin(t * 3); q.scale.setScalar(1 + .06 * Math.sin(t * 4)); g.scale.setScalar(s * (.75 + .25 * k)); g.visible = k > .02; };
    upd(0, 0);
    return { g, upd };
  }
  // beat 3: a flat dotted path lying on the counter from the bottle cap to the bin, eight opaque dots and a flat head
  function mkPath(Wd, L, x0, x1) {
    const g = new THREE.Group(); g.position.set(0, L, HZ0 + .02); Wd.add(g);
    const dots = [];
    for (let i = 0; i < 8; i++) { const d = cyl(.048, .048, .024, ORG, { pos: [x0 + i * .1, .014, 0] }); g.add(d); dots.push(d); }
    const hd = new THREE.Mesh(shp(p => { p.moveTo(0, -.2); p.lineTo(.46, 0); p.lineTo(0, .2); p.lineTo(0, -.2); }), flat(ORG)); hd.rotation.x = -PI / 2; hd.position.set(x0 + .84, .03, 0); g.add(hd);
    const pg = new THREE.Group(); g.add(pg); ghost(pg, (x0 + x1) / 2, .2, .3, x1 - x0, .34);
    const upd = (t, k) => {
      dots.forEach((d, i) => { d.visible = k * 9 > i; const w = Math.max(0, Math.sin(t * 5 - i * .7)); d.scale.set(1 + .35 * w, 1, 1 + .35 * w); });
      hd.visible = k * 9 > 8.2; hd.position.x = x0 + .84 + .03 * Math.sin(t * 5);
    };
    upd(0, 0);
    return { g, pg, upd };
  }
  // camera: three shots (wide truck, medium push, close insert) summing to the beat; sp = [[tx, dist], [tx, dist], [tx, dist]]
  const shots = (d, sp, sd, ty) => { ty = ty || 1.1; return cuts([
    [d[0], HH(punch(truck([sp[0][0], ty, -.3], { dur: d[0], dist0: sp[0][1], dist1: sp[0][1] - .15, h0: .65, h1: .55, a0: -5, a1: 4, fov0: 42, fov1: 42 }), [2.5]), sd)],
    [d[1], HH(pushIn([sp[1][0] + .06, ty, -.3], { dur: d[1], dist0: sp[1][1], dist1: sp[1][1] - .25, h0: .85, h1: .7, a0: 5, a1: -3, fov0: 42, fov1: 42 }), sd + 1)],
    [d[2], HH(insert([sp[2][0] - .04, ty, -.3], { dur: d[2], dist0: sp[2][1], dist1: sp[2][1] - .12, h0: .4, h1: .3, a0: -4, a1: 3, fov0: 40, fov1: 40 }), sd + 2)]
  ]); };
  const finish = (Wd, S, occ, fixed) => { Wd.heroes = [S.BT, S.BN]; Wd.center = [0, 0]; Wd.occ = occ; Wd.fixed = [S.sign].concat(fixed); };
  const wob = t => .06 * Math.sin(t * 3), pulse = t => 1 + .04 * Math.sin(t * 3);
  // cap cycle: slides off and spins (k up), back on (k down); returns [slide, spin]
  const capCycle = (t, a, b, c) => { const out = sm(P(a, b, t)), back = sm(P(b, c, t)); return [out * (1 - back), 9 * out * (1 - .3 * back) + 4 * t * out * (1 - back)]; };

  // ---------------------------------------------------------------- 0. HOOK 0-14: extreme close-up on the spinning cap, pull out to the bottle and the bin, the sign "שבת"; "?"
  function hook(dur) {
    const Wd = kWf(); const S = mkBase(Wd, LC);
    const qT = tag(Wd, '?', 'grey', .6);
    Wd.on(t => {
      S.setCap(.35 * Math.sin(t * 1.1) * Math.sin(t * 1.1), t * 5);
      S.sign.visible = t > 2.9;
      S.lid(t > 9 ? .1 * Math.sin((t - 9) * 1.4) * Math.sin((t - 9) * 1.4) : 0);
      S.faces(t, { talk: t > 2 ? .7 * talkAmt(t, 63) : 0, smile: .1, look: [.6, .1] }, { talk: t > 8 ? .45 * talkAmt(t, 64) : 0, smile: .2, look: [-.6, .1] });
      qT.set([0, 1.7, .1], popE(P(3.5, 4.3, t)) * (1 + .09 * Math.sin(t * 4)), .08 * Math.sin(t * 3));
    });
    Wd.mustSee = [{ g: S.CAP, name: 'bottle cap', from: .3, to: 14, minW: .04 }, { g: S.ng, name: 'bin', from: 3.5, to: 14, minW: .05 }];
    finish(Wd, S, [qT.g], []); Wd.qPos = [0, -.3]; Wd.qSize = .8;
    Wd.cam = cuts([
      [3, HH(pullOut([-.9, .72, -.3], { dur: 3, dist0: 2.4, dist1: 3.3, h0: .15, h1: .35, a0: -8, a1: 4, fov0: 36, fov1: 40 }), 1)],
      [5, HH(punch(truck([-.2, 1.0, -.3], { dur: 5, dist0: 6.3, dist1: 6.1, h0: .65, h1: .55, a0: -5, a1: 4, fov0: 42, fov1: 42 }), [1.3]), 2)],
      [6, HH(pullOut([-.2, 1.0, -.3], { dur: 6, dist0: 5.8, dist1: 6.4, h0: .5, h1: .9, a0: 5, a1: -4, fov0: 42, fov1: 42 }), 3)]
    ]);
    return Wd;
  }

  // ---------------------------------------------------------------- 1. BEAT 14-28 (good): the cap spins and slides off a little, then back on; two-way circular arrow icon; check; tags "לפתוח" "לסגור"
  function s1(dur) {
    const Wd = kWf(); const S = mkBase(Wd, LC); const CA = mkCapArrow(Wd, -1.6, PY, PSC, 'two');
    const ck = mark3d(Wd, 'check', .5), sk = shock(Wd, 0x66ff88), tN = tagN(Wd, ['לפתוח', 'לסגור'], 'green');
    Wd.on(t => {
      const [sl, sp] = capCycle(t, .6, 2.2, 3.6); S.setCap(sl, sp);
      CA.upd(t, popE(P(.2, 1.1, t)));
      const cr = markSet(Wd, ck, [-.2, 1.6, .1], popE(P(3.8, 4.5, t)) * (.75 + .05 * Math.sin(t * 4)), wob(t));
      sk.set([cr.p[0], cr.p[1], cr.p[2] - .2], P(3.8, 4.5, t), 1.0);
      tN.set([.3, 1.7, .1], popE(P(4.8, 5.6, t)) * pulse(t));
      const good = sm(P(3.7, 4.5, t));
      S.faces(t, { talk: .8 * talkAmt(t, 63), smile: .2 + .8 * good, look: [.5, .2] }, { talk: .1 * talkAmt(t, 64), smile: .1 + .6 * good, look: [-.5, .1] });
    });
    Wd.mustSee = [{ g: S.CAP, name: 'bottle cap', from: .5, to: 14, minW: .04 }, { g: CA.g, name: 'two-way arrow icon', from: 1.2, to: 14, minW: .1 }];
    finish(Wd, S, tN.gs.concat([ck.g]), [CA.g]);
    Wd.cam = shots([4.6, 4.7, 4.7], [[-.3, 5.6], [-.4, 5.3], [-.5, 5.0]], 5);
    return Wd;
  }

  // ---------------------------------------------------------------- 2. BEAT 28-42: plaque "בונה" with a brick wall and a grey slash; a loop arrow with "תמיד" circles beside the cap icon; tags "בונה" "תמיד"
  function s2(dur) {
    const Wd = kWf(); const S = mkBase(Wd, LC); const BO = mkBoneh(Wd, -1.6, PY, PSC), LP = mkCapArrow(Wd, 1.6, PY, PSC, 'loop', 'תמיד');
    const tN = tagN(Wd, ['בונה', 'תמיד'], 'blue');
    Wd.on(t => {
      S.setCap(0, t * 2.2);
      BO.upd(t, popE(P(.3, 1.2, t)), sm(P(1.6, 2.6, t))); LP.upd(t, popE(P(2.6, 3.5, t)));
      tN.set([0, 1.7, .1], popE(P(4.8, 5.6, t)) * pulse(t));
      S.faces(t, { talk: .7 * talkAmt(t, 63), smile: .3, look: [-.6, .3] }, { talk: .15 * talkAmt(t, 64), smile: .2, look: [.6, .3] });
    });
    Wd.mustSee = [{ g: BO.g, name: 'boneh plaque', from: 1.4, to: 14, minW: .12 }, { g: LP.g, name: 'loop arrow', from: 3.0, to: 14, minW: .1 }];
    finish(Wd, S, tN.gs, [BO.g, LP.g]);
    Wd.cam = shots([4.6, 4.7, 4.7], [[0, 5.6], [-.2, 5.3], [0, 5.0]], 9);
    return Wd;
  }

  // ---------------------------------------------------------------- 3. BEAT 42-56: dotted path on the counter from the bottle to the bin; the bin lid tilts open a little; plate with a big "?"; tags "לפח" "?"
  function s3(dur) {
    const Wd = kWf(); const S = mkBase(Wd, LC); const PA = mkPath(Wd, LC, S.capEnd + .08, S.binL - .08); const QQ = mkQ(Wd, 1.7, PY + .15, PSC);
    const tN = tagN(Wd, ['לפח', '?'], 'orange');
    Wd.on(t => {
      S.setCap(0, t * 1.2);
      PA.upd(t, sm(P(.6, 3.2, t)));
      S.lid(.3 * sm(P(3.0, 5.0, t)) * (1 + .12 * Math.sin(t * 2.5)));
      QQ.upd(t, popE(P(1.2, 2.1, t)));
      tN.set([0, 1.7, .1], popE(P(4.8, 5.6, t)) * pulse(t));
      S.faces(t, { talk: .7 * talkAmt(t, 63), smile: .1, look: [.7, 0] }, { talk: .2 * talkAmt(t, 64), smile: 0, look: [-.6, .1], surprise: t > 4 ? .5 : 0 });
    });
    Wd.mustSee = [{ g: PA.pg, name: 'dotted path', from: 1.8, to: 14, minW: .1 }, { g: S.ng, name: 'bin', from: 0, to: 14, minW: .05 }, { g: QQ.g, name: 'question plate', from: 2.3, to: 14, minW: .1 }];
    finish(Wd, S, tN.gs, [PA.pg, QQ.g]);
    Wd.cam = shots([4.6, 4.7, 4.7], [[-.1, 5.6], [-.1, 5.3], [.1, 5.0]], 13, .95);
    return Wd;
  }

  // ---------------------------------------------------------------- 4. BEAT 56-72 (good, 16 s): the cap spins closed; flat wall diagram: cap with an out arrow and an in arrow; check; tags "גם" "מותר"
  function s4(dur) {
    const Wd = kWf(); const S = mkBase(Wd, LC); const D4 = mkDia4(Wd, -1.6, PY, PSC);
    const ck = mark3d(Wd, 'check', .5), sk = shock(Wd, 0x66ff88), tN = tagN(Wd, ['גם', 'מותר'], 'green');
    Wd.on(t => {
      const cl = sm(P(.4, 2.6, t)); S.setCap(.7 * (1 - cl) + .3 * 0, 16 * cl + (t > 2.6 ? t * .8 : 0));
      D4.upd(t, popE(P(.3, 1.2, t)));
      const cr = markSet(Wd, ck, [-.2, 1.6, .1], popE(P(4.0, 4.8, t)) * (.75 + .05 * Math.sin(t * 4)), wob(t));
      sk.set([cr.p[0], cr.p[1], cr.p[2] - .2], P(4.0, 4.8, t), 1.0);
      tN.set([.3, 1.7, .1], popE(P(5.4, 6.2, t)) * pulse(t));
      const good = sm(P(3.9, 4.7, t));
      S.faces(t, { talk: .8 * talkAmt(t, 63), smile: .3 + .7 * good, look: [.3, .2] }, { talk: .1 * talkAmt(t, 64), smile: .1 + .5 * good, look: [-.6, .1] });
    });
    Wd.mustSee = [{ g: D4.g, name: 'cap open-close diagram', from: 1.2, to: 16, minW: .12 }, { g: S.CAP, name: 'bottle cap', from: 2.8, to: 16, minW: .04 }];
    finish(Wd, S, tN.gs.concat([ck.g]), [D4.g]);
    Wd.cam = shots([5.0, 5.5, 5.5], [[-.3, 5.6], [-.4, 5.3], [-.5, 5.0]], 17, 1.0);
    return Wd;
  }

  // ---------------------------------------------------------------- 5. BEAT 72-86: a flat shirt on a hanger rail with one big button that closes; beside it a needle and thread with a grey slash and "תופר"; tags "כפתור" "חולצה"
  function s5(dur) {
    const Wd = kWf(); const S = mkBase(Wd, LC); const SHI = mkShirt(Wd, 1.6, PY, PSC), NE = mkNeedle(Wd, -1.6, PY, PSC);
    const tN = tagN(Wd, ['כפתור', 'חולצה'], 'blue');
    Wd.on(t => {
      S.setCap(0, t * 1.5);
      SHI.upd(t, popE(P(.2, 1.1, t)), sm(P(1.4, 3.4, t))); NE.upd(t, popE(P(2.6, 3.6, t)), sm(P(4.2, 5.2, t)));
      tN.set([0, 1.7, .1], popE(P(5.0, 5.8, t)) * pulse(t));
      S.faces(t, { talk: .7 * talkAmt(t, 63), smile: .2, look: [.6, .3] }, { talk: .15 * talkAmt(t, 64), smile: .1, look: [-.6, .3] });
    });
    Wd.mustSee = [{ g: SHI.g, name: 'shirt icon', from: 1.4, to: 14, minW: .12 }, { g: NE.g, name: 'needle icon', from: 3.4, to: 14, minW: .12 }];
    finish(Wd, S, tN.gs, [SHI.g, NE.g]);
    Wd.cam = shots([4.6, 4.7, 4.7], [[0, 5.6], [.1, 5.3], [-.1, 5.0]], 21);
    return Wd;
  }

  // ---------------------------------------------------------------- 6. BEAT 86-100 (good): a flat house front with a door panel that swings closed; the "בונה" plaque with a grey slash beside it; check; tags "דלת" "הבית"
  function s6(dur) {
    const Wd = kWf(); const S = mkBase(Wd, LC); const HO = mkHouse(Wd, 1.6, PY, PSC), BO = mkBoneh(Wd, -1.6, PY, PSC);
    const ck = mark3d(Wd, 'check', .5), sk = shock(Wd, 0x66ff88), tN = tagN(Wd, ['דלת', 'הבית'], 'green');
    Wd.on(t => {
      S.setCap(0, t * 1.5);
      HO.upd(t, popE(P(.2, 1.1, t)), sm(P(2.0, 3.4, t)));
      BO.upd(t, popE(P(1.0, 1.9, t)), sm(P(2.2, 3.2, t)));
      const cr = markSet(Wd, ck, [-.2, 1.6, .1], popE(P(3.6, 4.3, t)) * (.75 + .05 * Math.sin(t * 4)), wob(t));
      sk.set([cr.p[0], cr.p[1], cr.p[2] - .2], P(3.6, 4.3, t), 1.0);
      tN.set([.3, 1.7, .1], popE(P(4.8, 5.6, t)) * pulse(t));
      const good = sm(P(3.5, 4.3, t));
      S.faces(t, { talk: .7 * talkAmt(t, 63), smile: .3 + .7 * good, look: [.5, .3] }, { talk: .1 * talkAmt(t, 64), smile: .1 + .6 * good, look: [-.5, .3] });
    });
    Wd.mustSee = [{ g: HO.g, name: 'house icon', from: 1.4, to: 14, minW: .12 }, { g: BO.g, name: 'boneh plaque', from: 2.0, to: 14, minW: .12 }];
    finish(Wd, S, tN.gs.concat([ck.g]), [HO.g, BO.g]);
    Wd.cam = shots([4.6, 4.7, 4.7], [[0, 5.6], [.1, 5.3], [.1, 5.0]], 25);
    return Wd;
  }

  // ---------------------------------------------------------------- ANSWER 100-120: bottle smiling with its cap closed, the bin beside it, the two-way arrow icon small on the wall; no cross
  function answerBg(dur) {
    const LIFT = 1.3;
    const Wd = kWf(); const S = mkBase(Wd, LIFT, { hs: .8, bx: -2.0, nx: 1.8, sx: -2.0, sy: LIFT + 1.0 });
    const CA = mkCapArrow(Wd, 2.1, 2.6, .5, 'two');
    Wd.on(t => {
      S.setCap(0, .4 * Math.sin(t * 1.2)); CA.upd(t, 1);
      S.faces(t, { talk: .25 * talkAmt(t, 63), smile: 1, look: [.3, 0] }, { talk: .1 * talkAmt(t, 64), smile: .8, look: [-.3, 0] });
    });
    finish(Wd, S, [], [CA.g]); Wd.mustSee = [{ g: S.tg, name: 'bottle', from: 1, to: 20, minW: .05 }, { g: S.ng, name: 'bin', from: 1, to: 20, minW: .05 }]; Wd.ansD = 6.4;
    Wd.camAns = cuts([[20, HH(crane([0, 1.6, -1.0], { dur: 20, dist0: 5.2, dist1: 4.8, h0: .3, h1: .5, a0: 8, a1: -6, fov0: 42, fov1: 42, ease: 'out' }), 28)]]);
    return Wd;
  }

  return { hook, scenes: [s1, s2, s3, s4, s5, s6], answer: answerBg };
};

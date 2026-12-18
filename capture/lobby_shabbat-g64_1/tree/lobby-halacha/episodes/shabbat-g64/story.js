// shabbat-g64 story (18/12/2026) - spraying an air freshener in the air on Shabbat: allowed (no zoreh, no molid reiach in the air); not on clothes. Objects only, no human figures.
// Built from shabbat-g63 (frame-fit block, tags, faces, camera helpers). Heroes: a lilac SPRAY CAN lying FLAT on its side (nozzle on the right) and a low wide wooden CHEST, side by side.
// Wall: light blue tiles, sign "שבת", flat diagrams on wall-material plates. Mist = flat discs.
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
  const CANC = 0xb79be6, CANR = 0x8f6fd0, CANB = 0xf3eefc, LIL = 0xb08ae0, WOODC = 0xb5773a, LIDW = 0x9a5f26, BRASS = 0xd9ad3c, SLASH = 0x6b6b6b, SKY = 0xcfe9ff, WINDB = 0x6fb2e8;
  // the set: tiled wall, counter, Shabbat sign, hero SPRAY CAN (lilac, lying on its side, nozzle cap at the right end, face on the body)
  // and hero CHEST (low wide wooden box with a flat lid hinged at the back, face on its front)
  // options: bx can x, nx chest x, hs hero scale, sx, sy sign position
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
    // hero 1: SPRAY CAN lying on its side (axis along x): rim at the left, body with a white label band, shoulder, neck ring, nozzle cap with a button at the right end
    const BT = new THREE.Group(); BT.position.set(bx, L, HZ0); BT.scale.setScalar(hs); Wd.add(BT);
    const TI = new THREE.Group(); TI.scale.set(1, 1, .75); BT.add(TI);
    const bd = cyl(.3, .3, 1.0, CANC, { pos: [-.15, .3, 0] }); bd.rotation.z = PI / 2; TI.add(bd);
    const bs = cyl(.27, .3, .06, CANR, { pos: [-.68, .3, 0] }); bs.rotation.z = PI / 2; TI.add(bs);
    for (const rx of [-.56, .22]) { const rg = cyl(.306, .306, .04, CANR, { pos: [rx, .3, 0], ink: false }); rg.rotation.z = PI / 2; TI.add(rg); }
    const lb = cyl(.304, .304, .5, CANB, { pos: [-.15, .3, 0], ink: false }); lb.rotation.z = PI / 2; TI.add(lb);
    const sh = cyl(.15, .3, .22, CANC, { pos: [.46, .3, 0] }); sh.rotation.z = -PI / 2; TI.add(sh);
    const nr = cyl(.16, .16, .04, 0xcfc4ee, { pos: [.62, .3, 0] }); nr.rotation.z = -PI / 2; TI.add(nr);
    const CAP = new THREE.Group(); CAP.position.set(.74, .3, 0); BT.add(CAP);
    ghost(CAP, 0.05, .1, .3, .42, .42);                                                  // measuring plane of the nozzle cap
    const cb = cyl(.19, .19, .2, 0xeceaf6, { pos: [0, 0, 0] }); cb.rotation.z = PI / 2; CAP.add(cb);
    const ct = cyl(.15, .17, .03, 0x8f8aa8, { pos: [.115, 0, 0] }); ct.rotation.z = -PI / 2; CAP.add(ct);
    const BTN = new THREE.Group(); BTN.position.set(0, .2, 0); CAP.add(BTN);              // the spray button (presses down)
    BTN.add(box(.14, .1, .14, 0xd0d0d8, { pos: [0, 0, 0] }));
    BTN.add(box(.14, .05, .05, 0x333344, { pos: [.1, .01, 0] }));
    const tg = new THREE.Group(); BT.add(tg); ghost(tg, -.15, .3, .35, .45, .45);        // measuring group: the face of the can
    const btF = face(Wd, { w: .4, parent: BT, pos: [-.15, .3, .236], seed: 63 });
    // hero 2: CHEST
    const BN = new THREE.Group(); BN.position.set(nx, L, HZ0); BN.scale.setScalar(hs); Wd.add(BN);
    BN.add(box(1.3, .5, .8, WOODC, { pos: [0, .25, 0] }));
    for (const px of [-.34, .34]) BN.add(box(.014, .46, .004, 0x7f4f22, { pos: [px, .25, .402], ink: false }));
    for (const px of [-.52, .52]) BN.add(box(.12, .5, .82, BRASS, { pos: [px, .25, 0] }));
    const LD = new THREE.Group(); LD.position.set(0, .5, -.4); BN.add(LD);              // lid hinged at the back
    LD.add(box(1.34, .1, .84, LIDW, { pos: [0, .05, .42] }));
    for (const px of [-.52, .52]) LD.add(box(.14, .11, .86, BRASS, { pos: [px, .05, .42] }));
    const ng = new THREE.Group(); BN.add(ng); ghost(ng, 0, .3, .5, .9, .5);             // measuring group: the face of the chest
    const bnF = face(Wd, { w: .4, parent: BN, pos: [0, .27, .41], seed: 64 });
    const S = { sign, BT, BN, CAP, BTN, tg, ng, LD, btF, bnF, nozX: bx + .9 * hs, nozY: L + .5 * hs };
    S.press = k => { BTN.position.y = .2 - .05 * k; };
    S.lid = k => { LD.rotation.x = -.5 * k; };
    S.faces = (t, a, b) => { btF.set(t, a); bnF.set(t, b); };
    S.press(0);
    return S;
  }
  // ---------------------------------------------------------------- MIST: a fan of many small flat discs (lilac rim + white centre) drifting up and right and fading
  const MN = 26, fr = x => x - Math.floor(x), hsh = (i, k) => fr(Math.sin(i * 12.9898 + k * 78.233) * 43758.5453);
  function mkMist(Wd, ox, oy, sc, z0, noGhost) {
    const g = new THREE.Group(); Wd.add(g);
    const pg = new THREE.Group(); g.add(pg); if (sc >= 1 && !noGhost) ghost(pg, ox + .51 * sc, oy + .3 * sc, z0 + .02, .62 * sc, .5 * sc);
    const geo = new THREE.CircleGeometry(1, 20), ps = [];
    for (let i = 0; i < MN; i++) {
      const mk = col => { const m = new THREE.Mesh(geo, new THREE.MeshBasicMaterial({ color: col, transparent: true, opacity: 0, depthWrite: false, side: THREE.DoubleSide })); g.add(m); return m; };
      ps.push({ a: mk(0xb59ae6), b: mk(0xffffff), h1: hsh(i, 1), h2: hsh(i, 2), h3: hsh(i, 3) });
    }
    // mode 'air': drifts up and to the right into the open air; mode 'up': rises almost straight up
    const upd = (t, k, mode) => {
      const dx = mode === 'up' ? .2 : .62, dy = mode === 'up' ? .66 : .62;
      ps.forEach((p, i) => {
        const on = k > .02 && i / MN < k; p.a.visible = on; p.b.visible = on; if (!on) return;
        const u = fr(t * .5 + i / MN), x = ox + sc * (u * dx + (p.h1 - .5) * .2 * u), y = oy + sc * (u * dy + (p.h2 - .5) * .12 * u + .04 * Math.sin(t * 3 + i));
        const r = sc * (.05 + .14 * u * (.7 + .6 * p.h3)), a = Math.min(1, u * 7) * Math.pow(1 - u, .7), z = z0 + i * .0015;
        p.a.position.set(x, y, z); p.a.scale.setScalar(r); p.a.material.opacity = a * .95;
        p.b.position.set(x, y, z + .0008); p.b.scale.setScalar(r * .78); p.b.material.opacity = a;
      });
    };
    upd(0, 0, 'air');
    return { g, pg, upd };
  }
  // ---------------------------------------------------------------- flat wall diagrams
  const glowRect = (g, w, h) => { const m = part(g, rect(w, h), GOLD, 0, 0, -.004); m.visible = false; return m; };
  // plate "אוויר": a sky-blue panel with three rows of wavy dots (flat air lines)
  function mkAir(Wd, x, y, s) {
    const g = wallG(Wd, x, y, s, 2.2, 1.1); const gl = glowRect(g, 2.2, 1.0); card(g, 2.05, .95, 0, 0);
    part(g, rect(.95, .66), 0x2b2b33, .5, 0, .006); part(g, rect(.91, .62), SKY, .5, 0, .008);
    const rows = [];
    for (const ry of [.2, 0, -.2]) { const row = []; for (let i = 0; i < 12; i++) row.push(part(g, circ(.034), WINDB, 0, ry, .012)); rows.push(row); }
    const tw = texPlane(.72, .32, drawText('אוויר', INK), { cw: 256 }); tw.position.set(-.6, 0, .012); g.add(tw);
    const upd = (t, k, lit) => {
      rows.forEach((row, ri) => row.forEach((d, i) => { d.position.set(.1 + i * .08, [.2, 0, -.2][ri] + .05 * Math.sin(t * 3 + i * .7 + ri * 1.3), .012); }));
      const L2 = lit || 0; gl.visible = L2 > .05; gl.scale.set(1 + .03 * Math.sin(t * 5) * L2, 1 + .06 * Math.sin(t * 5) * L2, 1);
      g.scale.setScalar(s * (.75 + .25 * k) * (1 + .05 * L2)); g.visible = k > .02;
    };
    upd(0, 0, 0);
    return { g, upd };
  }
  // plate "זורה": flat grain stalks, flat wind lines and chaff blowing away; grey slash line (ks 0..1)
  function mkZoreh(Wd, x, y, s) {
    const g = wallG(Wd, x, y, s, 2.2, 1.1); card(g, 2.05, .95, 0, 0);
    part(g, rect(.95, .72), 0xf3e8c8, .5, -.02, .006);
    for (const sx of [.38, .56, .74]) {
      part(g, rect(.03, .5), 0x7a8a3a, sx, -.12, .01);
      for (let j = 0; j < 4; j++) { const gr = part(g, circ(.04), 0xd9a63a, sx + (j % 2 ? .04 : -.04), .02 + j * .07, .012); gr.scale.y = 1.8; }
    }
    const wl = [.2, .0].map(ly => part(g, rect(.4, .035), WINDB, 0, ly, .014));
    const ch = []; for (let i = 0; i < 7; i++) ch.push(part(g, rect(.05, .02), 0x9a7a2a, 0, 0, .016));
    const tw = texPlane(.72, .32, drawText('זורה', INK), { cw: 256 }); tw.position.set(-.6, 0, .012); g.add(tw);
    const sl = part(g, rect(1.0, .1), SLASH, .5, 0, .03); sl.rotation.z = PI / 4;
    const upd = (t, k, ks) => {
      wl.forEach((m, i) => { m.position.x = .3 + .1 * Math.sin(t * 3 + i * 1.7); m.scale.x = .8 + .25 * Math.sin(t * 4 + i); });
      ch.forEach((m, i) => { const u = fr(t * .7 + i / 7); m.position.set(.55 + u * .36, .12 + .1 * u + .06 * Math.sin(t * 5 + i), .016); m.rotation.z = u * 4 + i; m.visible = u > .05 && u < .95; });
      sl.scale.x = Math.max(.01, ks || 0); sl.visible = (ks || 0) > .02; g.scale.setScalar(s * (.75 + .25 * k)); g.visible = k > .02;
    };
    upd(0, 0, 0);
    return { g, upd };
  }
  // plate "ביאור הלכה": a flat open book (two pages, spine, text lines) that lights up (lit 0..1); one text plane per word
  function mkBook(Wd, x, y, s) {
    const g = wallG(Wd, x, y, s, 2.2, 1.1); const gl = glowRect(g, 2.2, 1.0); card(g, 2.05, .95, 0, 0);
    part(g, rr(.98, .62, .05), 0x2b2b33, .55, 0, .006);
    for (const px of [.31, .79]) {
      part(g, rr(.44, .54, .03), 0xffffff, px, 0, .01);
      for (let j = 0; j < 5; j++) part(g, rect(.3, .03), 0x9fb0c8, px, .17 - j * .085, .014);
    }
    part(g, rect(.03, .56), 0x2b2b33, .55, 0, .016);
    for (const [w1, wy] of [['ביאור', .15], ['הלכה', -.17]]) { const tw = texPlane(.8, .3, drawText(w1, INK), { cw: 256 }); tw.position.set(-.6, wy, .012); g.add(tw); }
    const upd = (t, k, lit) => {
      const L2 = lit || 0; gl.visible = L2 > .05; gl.scale.set(1 + .03 * Math.sin(t * 5) * L2, 1 + .06 * Math.sin(t * 5) * L2, 1);
      g.scale.setScalar(s * (.75 + .25 * k) * (1 + .05 * L2)); g.visible = k > .02;
    };
    upd(0, 0, 0);
    return { g, upd };
  }
  // plate "ריח": three flat wavy scent lines (dots) rising on a pale lilac panel
  function mkScent(Wd, x, y, s) {
    const g = wallG(Wd, x, y, s, 2.2, 1.1); card(g, 2.05, .95, 0, 0);
    part(g, rect(.95, .72), 0x2b2b33, .5, 0, .006); part(g, rect(.91, .68), 0xefe6fb, .5, 0, .008);
    const cols = [.28, .5, .72].map(cx => { const c = []; for (let j = 0; j < 7; j++) c.push(part(g, circ(.036), 0x8f6fd0, cx, 0, .012)); return { cx, c }; });
    const tw = texPlane(.72, .32, drawText('ריח', INK), { cw: 256 }); tw.position.set(-.6, 0, .012); g.add(tw);
    const upd = (t, k) => {
      cols.forEach((o, ci) => o.c.forEach((d, j) => { const u = fr(t * .35 + j / 7 + ci * .13); d.position.set(o.cx + .07 * Math.sin(j * 1.3 + t * 3 + ci * 2), -.3 + u * .6, .012); d.scale.setScalar(Math.min(1, u * 6) * Math.min(1, (1 - u) * 6)); }));
      g.scale.setScalar(s * (.75 + .25 * k)); g.visible = k > .02;
    };
    upd(0, 0);
    return { g, upd };
  }
  // a flat shirt on a hanger rail (two front panels that close, no neck, no body, no button)
  function mkShirt(Wd, x, y, s) {
    const g = wallG(Wd, x, y, s, 2.0, 1.1); card(g, 1.85, .95, 0, 0);
    part(g, rect(1.5, .05), 0x7a5a3a, 0, .43, .006); part(g, rect(.05, .1), 0x7a5a3a, 0, .37, .006);
    const panel = new THREE.Group(); panel.position.y = -.03; g.add(panel);
    const mk = sgn => {
      const pg = new THREE.Group(); panel.add(pg);
      part(pg, shp(p => { p.moveTo(0, .34); p.lineTo(.42, .34); p.lineTo(.78, .08); p.lineTo(.62, -.1); p.lineTo(.44, .06); p.lineTo(.44, -.46); p.lineTo(0, -.46); p.lineTo(0, .34); }), 0x4a8fd8, 0, 0, .01);
      part(pg, rect(.025, .78), 0x2f6ad0, .02, -.06, .012);
      pg.scale.x = sgn; return pg;
    };
    const pr = mk(1), pl = mk(-1);
    const upd = (t, k, kc) => { const gap = .2 * (1 - kc); pr.position.x = gap; pl.position.x = -gap; g.scale.setScalar(s * (.75 + .25 * k)); g.visible = k > .02; };
    upd(0, 0, 0);
    return { g, upd };
  }
  // a flat plate with a big "?"
  function mkQ(Wd, x, y, s) {
    const g = wallG(Wd, x, y, s, 1.4, 1.1); card(g, 1.25, .95, 0, 0);
    const q = texPlane(.8, .8, drawText('?', '#c8561a'), { cw: 256 }); q.position.set(0, 0, .012); g.add(q);
    const upd = (t, k) => { q.rotation.z = .08 * Math.sin(t * 3); q.scale.setScalar(1 + .06 * Math.sin(t * 4)); g.scale.setScalar(s * (.75 + .25 * k)); g.visible = k > .02; };
    upd(0, 0);
    return { g, upd };
  }
  // beat 5: a flat dotted line of mist (nine opaque lilac discs + flat head) from the nozzle aiming at the shirt icon; it stops short of it
  function mkLine(Wd, x0, y0, z, ang) {
    const g = new THREE.Group(); Wd.add(g); const c = Math.cos(ang), sn = Math.sin(ang), dots = [];
    for (let i = 0; i < 9; i++) { const d = cyl(.052, .052, .03, LIL, { pos: [x0 + c * i * .11, y0 + sn * i * .11, z] }); d.rotation.x = PI / 2; g.add(d); dots.push(d); }
    const hx = x0 + c * .99, hy = y0 + sn * .99;
    const hb = new THREE.Mesh(shp(p => { p.moveTo(-.03, -.25); p.lineTo(.56, 0); p.lineTo(-.03, .25); p.lineTo(-.03, -.25); }), flat(0x2b2b33)); hb.position.set(hx, hy, z - .001); hb.rotation.z = ang; g.add(hb);
    const hd = new THREE.Mesh(shp(p => { p.moveTo(0, -.2); p.lineTo(.5, 0); p.lineTo(0, .2); p.lineTo(0, -.2); }), flat(LIL)); hd.position.set(hx, hy, z + .004); hd.rotation.z = ang; g.add(hd);
    const pg = new THREE.Group(); g.add(pg); ghost(pg, x0 + c * .5, y0 + sn * .5, z + .05, 1.0, .36);
    const upd = (t, k) => {
      dots.forEach((d, i) => { d.visible = k * 10 > i; const w = Math.max(0, Math.sin(t * 5 - i * .7)); d.scale.set(1 + .3 * w, 1, 1 + .3 * w); });
      const sh = k * 10 > 9.2; hd.visible = sh; hb.visible = sh; hd.position.x = hx + .03 * Math.sin(t * 5) * c; hd.position.y = hy + .03 * Math.sin(t * 5) * sn;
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
  const MZ = HZ0 + .3;
  const mistAt = (Wd, S, sc) => mkMist(Wd, S.nozX, S.nozY, sc || 1, MZ);
  // a spray puff: the button presses in rhythm while the mist is on
  const puffBtn = (t, k) => k * (.5 + .5 * Math.sin(t * 3.1)) * (k > .02 ? 1 : 0);

  // ---------------------------------------------------------------- 0. HOOK 0-14: extreme close-up on the nozzle spraying, pull out to the can and the chest, the sign "שבת"; "?"
  function hook(dur) {
    const Wd = kWf(); const S = mkBase(Wd, LC, { sx: .55 }); const MI = mkMist(Wd, S.nozX, S.nozY, 1, MZ, true);
    const qT = tag(Wd, '?', 'grey', .6);
    Wd.on(t => {
      const k = sm(P(.5, 1.8, t)); MI.upd(t, k, 'air'); S.press(puffBtn(t, k));
      S.sign.visible = t > 2.9;
      S.lid(t > 9 ? .1 * Math.sin((t - 9) * 1.4) * Math.sin((t - 9) * 1.4) : 0);
      S.faces(t, { talk: t > 2 ? .7 * talkAmt(t, 63) : 0, smile: .1, look: [.6, .1] }, { talk: t > 8 ? .45 * talkAmt(t, 64) : 0, smile: .2, look: [-.6, .1] });
      qT.set([-.7, 1.75, .1], popE(P(3.5, 4.3, t)) * (1 + .09 * Math.sin(t * 4)), .08 * Math.sin(t * 3));
    });
    Wd.mustSee = [{ g: S.CAP, name: 'nozzle cap', from: .3, to: 14, minW: .04 }, { g: S.ng, name: 'chest', from: 3.5, to: 14, minW: .05 }];
    finish(Wd, S, [qT.g], []); Wd.qPos = [0, -.3]; Wd.qSize = .8;
    Wd.cam = cuts([
      [3, HH(pullOut([-.8, .82, -.3], { dur: 3, dist0: 2.4, dist1: 3.3, h0: .15, h1: .35, a0: -8, a1: 4, fov0: 36, fov1: 40 }), 1)],
      [5, HH(punch(truck([-.2, 1.0, -.3], { dur: 5, dist0: 6.3, dist1: 6.1, h0: .65, h1: .55, a0: -5, a1: 4, fov0: 42, fov1: 42 }), [1.3]), 2)],
      [6, HH(pullOut([-.2, 1.0, -.3], { dur: 6, dist0: 5.8, dist1: 6.4, h0: .5, h1: .9, a0: 5, a1: -4, fov0: 42, fov1: 42 }), 3)]
    ]);
    return Wd;
  }

  // ---------------------------------------------------------------- 1. BEAT 14-28 (good): the mist puffs from the nozzle into the open air; plate "אוויר"; check; tags "לרסס" "באוויר"
  function s1(dur) {
    const Wd = kWf(); const S = mkBase(Wd, LC, { sx: .55 }); const MI = mistAt(Wd, S), AI = mkAir(Wd, -1.8, PY, PSC);
    const ck = mark3d(Wd, 'check', .5), sk = shock(Wd, 0x66ff88), tN = tagN(Wd, ['לרסס', 'באוויר'], 'green');
    Wd.on(t => {
      const k = sm(P(.5, 1.8, t)); MI.upd(t, k, 'air'); S.press(puffBtn(t, k));
      AI.upd(t, popE(P(.2, 1.1, t)), 0);
      const cr = markSet(Wd, ck, [-.2, 1.6, .1], popE(P(3.8, 4.5, t)) * (.75 + .05 * Math.sin(t * 4)), wob(t));
      sk.set([cr.p[0], cr.p[1], cr.p[2] - .2], P(3.8, 4.5, t), 1.0);
      tN.set([.3, 1.7, .1], popE(P(4.8, 5.6, t)) * pulse(t));
      const good = sm(P(3.7, 4.5, t));
      S.faces(t, { talk: .8 * talkAmt(t, 63), smile: .2 + .8 * good, look: [.5, .3] }, { talk: .1 * talkAmt(t, 64), smile: .1 + .6 * good, look: [-.5, .1] });
    });
    Wd.mustSee = [{ g: MI.pg, name: 'mist', from: 1.2, to: 14, minW: .07 }, { g: AI.g, name: 'air plate', from: 1.2, to: 14, minW: .1 }];
    finish(Wd, S, tN.gs.concat([ck.g]), [AI.g, MI.pg]);
    Wd.cam = shots([4.6, 4.7, 4.7], [[-.4, 5.6], [-.5, 5.3], [-.6, 5.0]], 5);
    return Wd;
  }

  // ---------------------------------------------------------------- 2. BEAT 28-42: the zoreh icon (grain, wind, chaff) and a "?" plate; tags "זורה" "?"
  function s2(dur) {
    const Wd = kWf(); const S = mkBase(Wd, LC, { sx: .55 }); const ZO = mkZoreh(Wd, -1.6, PY, PSC), QQ = mkQ(Wd, 1.7, PY + .15, PSC);
    const tN = tagN(Wd, ['זורה', '?'], 'orange');
    Wd.on(t => {
      S.press(0);
      ZO.upd(t, popE(P(.3, 1.2, t)), 0); QQ.upd(t, popE(P(2.4, 3.3, t)));
      tN.set([0, 1.7, .1], popE(P(4.8, 5.6, t)) * pulse(t));
      S.faces(t, { talk: .7 * talkAmt(t, 63), smile: .2, look: [-.6, .3] }, { talk: .15 * talkAmt(t, 64), smile: .1, look: [.6, .3] });
    });
    Wd.mustSee = [{ g: ZO.g, name: 'zoreh icon', from: 1.4, to: 14, minW: .12 }];
    finish(Wd, S, tN.gs, [ZO.g, QQ.g]);
    Wd.cam = shots([4.6, 4.7, 4.7], [[0, 5.6], [-.2, 5.3], [0, 5.0]], 9);
    return Wd;
  }

  // ---------------------------------------------------------------- 3. BEAT 42-56 (good): the "ביאור הלכה" book plate lights; the zoreh icon gets a grey slash; check; tags "אין" "זורה"
  function s3(dur) {
    const Wd = kWf(); const S = mkBase(Wd, LC, { sx: .55 }); const ZO = mkZoreh(Wd, -1.6, PY, PSC), BK = mkBook(Wd, 1.6, PY, PSC);
    const ck = mark3d(Wd, 'check', .5), sk = shock(Wd, 0x66ff88), tN = tagN(Wd, ['אין', 'זורה'], 'green');
    Wd.on(t => {
      S.press(0);
      ZO.upd(t, 1, sm(P(2.6, 3.6, t))); BK.upd(t, popE(P(.3, 1.2, t)), sm(P(1.2, 2.2, t)));
      const cr = markSet(Wd, ck, [-.2, 1.6, .1], popE(P(3.8, 4.5, t)) * (.75 + .05 * Math.sin(t * 4)), wob(t));
      sk.set([cr.p[0], cr.p[1], cr.p[2] - .2], P(3.8, 4.5, t), 1.0);
      tN.set([.3, 1.7, .1], popE(P(4.8, 5.6, t)) * pulse(t));
      const good = sm(P(3.7, 4.5, t));
      S.faces(t, { talk: .8 * talkAmt(t, 63), smile: .2 + .8 * good, look: [.5, .3] }, { talk: .1 * talkAmt(t, 64), smile: .1 + .6 * good, look: [-.5, .3] });
    });
    Wd.mustSee = [{ g: BK.g, name: 'book plate', from: 1.0, to: 14, minW: .12 }, { g: ZO.g, name: 'zoreh icon', from: 0, to: 14, minW: .12 }];
    finish(Wd, S, tN.gs.concat([ck.g]), [ZO.g, BK.g]);
    Wd.cam = shots([4.6, 4.7, 4.7], [[0, 5.6], [.1, 5.3], [-.1, 5.0]], 13);
    return Wd;
  }

  // ---------------------------------------------------------------- 4. BEAT 56-72 (16 s): three wavy scent lines rising with the plaque "ריח" and a "?" plate; the mist puffs again; tags "מוליד" "ריח"
  function s4(dur) {
    const Wd = kWf(); const S = mkBase(Wd, LC, { sx: .55 }); const MI = mistAt(Wd, S), SC = mkScent(Wd, -1.6, PY, PSC), QQ = mkQ(Wd, 1.7, PY + .15, PSC);
    const tN = tagN(Wd, ['מוליד', 'ריח'], 'blue');
    Wd.on(t => {
      const k = sm(P(1.0, 2.4, t)); MI.upd(t, k, 'air'); S.press(puffBtn(t, k));
      SC.upd(t, popE(P(.3, 1.2, t))); QQ.upd(t, popE(P(2.8, 3.7, t)));
      tN.set([.3, 1.7, .1], popE(P(5.4, 6.2, t)) * pulse(t));
      S.faces(t, { talk: .7 * talkAmt(t, 63), smile: .2, look: [.4, .3] }, { talk: .15 * talkAmt(t, 64), smile: .1, look: [-.6, .3] });
    });
    Wd.mustSee = [{ g: SC.g, name: 'scent icon', from: 1.4, to: 16, minW: .12 }];
    finish(Wd, S, tN.gs, [SC.g, QQ.g, MI.pg]);
    Wd.cam = shots([5.0, 5.5, 5.5], [[-.4, 5.6], [-.3, 5.3], [-.4, 5.0]], 17, 1.0);
    return Wd;
  }

  // ---------------------------------------------------------------- 5. BEAT 72-86 (bad): a flat dotted line of mist aims from the can at the shirt icon and stops; red cross beside it; tags "על" "בגדים"
  function s5(dur) {
    const Wd = kWf(); const S = mkBase(Wd, LC, { sx: .55 }); const SH = mkShirt(Wd, 1.8, PY, PSC), DL = mkLine(Wd, S.nozX + .05, S.nozY + .03, MZ, .31);
    const ck = mark3d(Wd, 'cross', .5), sk = shock(Wd, 0xff5555), tN = tagN(Wd, ['על', 'בגדים'], 'red');
    Wd.on(t => {
      S.press(.5 + .5 * Math.sin(t * 3.1) * (t < 3 ? 1 : .3));
      SH.upd(t, popE(P(.2, 1.1, t)), sm(P(.4, 1.6, t))); DL.upd(t, sm(P(.8, 2.6, t)));
      const cr = markSet(Wd, ck, [2.45, 1.3, .1], popE(P(2.8, 3.5, t)) * (.75 + .05 * Math.sin(t * 4)), wob(t));
      sk.set([cr.p[0], cr.p[1], cr.p[2] - .2], P(2.8, 3.5, t), .5);
      tN.set([-.5, 1.75, .1], popE(P(4.2, 5.0, t)) * pulse(t));
      const bad = sm(P(2.7, 3.5, t));
      S.faces(t, { talk: .7 * talkAmt(t, 63), smile: .1 - .7 * bad, look: [.6, .3], surprise: bad }, { talk: .1 * talkAmt(t, 64), smile: -.5 * bad, look: [-.5, .3], surprise: .6 * bad });
    });
    Wd.mustSee = [{ g: SH.g, name: 'shirt icon', from: 1.2, to: 14, minW: .12 }];
    finish(Wd, S, tN.gs.concat([ck.g]), [SH.g, DL.pg]);
    Wd.cam = shots([4.6, 4.7, 4.7], [[.1, 5.6], [.2, 5.3], [.1, 5.0]], 21);
    return Wd;
  }

  // ---------------------------------------------------------------- 6. BEAT 86-100 (good): the mist rises only into the open air zone, away from the shirt icon and the chest; "אוויר" plate glows; check; tags "באוויר" "מותר"
  function s6(dur) {
    const Wd = kWf(); const S = mkBase(Wd, LC, { sx: .55 }); const MI = mistAt(Wd, S), AI = mkAir(Wd, -1.8, PY, PSC), SH = mkShirt(Wd, 2.0, PY - .1, .5);
    const ck = mark3d(Wd, 'check', .5), sk = shock(Wd, 0x66ff88), tN = tagN(Wd, ['באוויר', 'מותר'], 'green');
    Wd.on(t => {
      const k = sm(P(.4, 1.6, t)); MI.upd(t, k, 'up'); S.press(puffBtn(t, k));
      AI.upd(t, popE(P(.2, 1.1, t)), sm(P(2.2, 3.4, t))); SH.upd(t, popE(P(.4, 1.3, t)), 1);
      const cr = markSet(Wd, ck, [.5, 1.7, .1], popE(P(3.6, 4.3, t)) * (.75 + .05 * Math.sin(t * 4)), wob(t));
      sk.set([cr.p[0], cr.p[1], cr.p[2] - .2], P(3.6, 4.3, t), .5);
      tN.set([.3, 1.7, .1], popE(P(4.8, 5.6, t)) * pulse(t));
      const good = sm(P(3.5, 4.3, t));
      S.faces(t, { talk: .7 * talkAmt(t, 63), smile: .3 + .7 * good, look: [-.2, .4] }, { talk: .1 * talkAmt(t, 64), smile: .1 + .6 * good, look: [-.5, .3] });
    });
    Wd.mustSee = [{ g: MI.pg, name: 'mist', from: 1.2, to: 14, minW: .07 }, { g: AI.g, name: 'air plate', from: 1.2, to: 14, minW: .1 }];
    finish(Wd, S, tN.gs.concat([ck.g]), [AI.g, MI.pg, SH.g]);
    Wd.cam = shots([4.6, 4.7, 4.7], [[-.4, 5.6], [-.5, 5.3], [-.6, 5.0]], 25);
    return Wd;
  }

  // ---------------------------------------------------------------- ANSWER 100-120: can and chest smiling, the "אוויר" plate small on the wall, a small mist rising; no cross
  function answerBg(dur) {
    const LIFT = 1.3;
    const Wd = kWf(); const S = mkBase(Wd, LIFT, { hs: .8, bx: -2.0, nx: 1.8, sx: -2.0, sy: LIFT + 1.0 });
    const AI = mkAir(Wd, 2.1, 2.6, .5), MI = mkMist(Wd, S.nozX, S.nozY, .7, MZ);
    Wd.on(t => {
      const k = sm(P(.5, 2, t)); MI.upd(t, k, 'up'); S.press(puffBtn(t, k)); AI.upd(t, 1, 0);
      S.faces(t, { talk: .25 * talkAmt(t, 63), smile: 1, look: [.3, 0] }, { talk: .1 * talkAmt(t, 64), smile: .8, look: [-.3, 0] });
    });
    finish(Wd, S, [], [AI.g]); Wd.mustSee = [{ g: S.tg, name: 'can', from: 1, to: 20, minW: .05 }, { g: S.ng, name: 'chest', from: 1, to: 20, minW: .05 }]; Wd.ansD = 6.4;
    Wd.camAns = cuts([[20, HH(crane([0, 1.6, -1.0], { dur: 20, dist0: 5.2, dist1: 4.8, h0: .3, h1: .5, a0: 8, a1: -6, fov0: 42, fov1: 42, ease: 'out' }), 28)]]);
    return Wd;
  }

  return { hook, scenes: [s1, s2, s3, s4, s5, s6], answer: answerBg };
};

// shabbat-g55 story (09/12/2026) - a food bag inside a dish on the fire (section C of storyboards_v37.md). Objects only, no human figures.
// Built from shabbat-g54 (frame-fit block, tags, faces, camera helpers). Heroes: the EGG in its low egg cup and the silver KIDDUSH CUP, side by side.
// The open pot on the stove with the see-through food bag stands to the right of the heroes.
window.STORY = function (K) {
  const { THREE, box, cyl, ball, mkWorld, cuts, pullOut, truck, crane, insert, handheld, punch, pushIn, face, talkAmt,
          mark3d, shock, popE, ease, prog, lerp, texPlane, bill, fitText, FONT, glowAt, arcPt } = K;
  const PI = Math.PI, sm = ease.sm, P = (a, b, t) => prog(t, a, b);
  const HH = (c, sd) => handheld(c, .03, sd);
  const cl = (x, a, b) => Math.min(b, Math.max(a, x));
    const WZ = -1.87, WP = -1.885;                     // wall plates: texts just in front of the wall (face at -1.9); backing plates 0.015 in front, wall material, no outline
  const WALLC = 0xf1dcb8;
  const TAGL = [-1.5, 1.0, .5], TAGR = [1.5, 1.0, .5];
  const RED = 0xd42a2a, GRN = 0x3f9a4a, GOLD = 0xffd060, BLU = 0x2f6ad0, GREY = 0x9a9a9a, GREYD = 0x9a9a9a, WINE = 0x8a1020;
  const SILV = 0xe8ecf2, BLK = 0x222222, BRN = 0x7a4f32, WOOD = 0xb07d48, DWOOD = 0x8a5a34, WHITE = 0xfbfbfb, ORG = 0xe8802a, DORG = 0xb85a14;
  const BING = 0x3a8a44, DING = 0x2c6e36;
  const INK = '#1f2a44';
  const ST = { gold: ['#fff4c2', '#7a5a00', '#d9a63a'], green: ['#f6fff2', '#1f6a2a', '#3f9a4a'], blue: ['#d9eaff', '#14408f', '#2f6ad0'],
               orange: ['#ffe4c4', '#8a3a00', '#e07a20'], grey: ['#ececec', '#4a4a4a', '#9a9a9a'] };
  // ---------------------------------------------------------------- frame fit (fix 4, 05/12): labels and marks are slid along the camera ray into the safe frame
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
    const hw0 = w * se / 2 / (d * tn * asp), hh0 = (h + (up || 0)) * se / 2 / (d * tn);   // up = extra room above (the raised sheet): the rect grows upward, the anchor stays the visual centre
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
    Wd.slots.push({ x0: bx - hw, x1: bx + hw, y0: by - hh, y1: by + hh });   // registered in rect-centre terms (before the shift back)
    const dd = Math.min(d, 3.2);   // drawn nearer than the table edge and the props, so nothing can stand in front of it (same apparent size)
    by -= shf;   // back to the item's own centre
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
  // ---------------------------------------------------------------- world: a warm room
  const kW = () => mkWorld({ skyTop: 0xbfe6ff, skyBottom: 0xfff4e0, fogColor: 0xf3e6d0, fogNear: 26, fogFar: 100, hemi: 1.0, sun: .8, sunPos: [-9, 22, 12], shadowExt: 10 });
  const kW0 = kW;
  const kWf = () => { const Wd = kW0(); Wd.on((t, cam) => { Wd.camObj = cam; Wd.slots = []; }); return Wd; };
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
  const drawWhite = (text) => drawText(text, '#ffffff');
  // a plain coloured card (a board or a mat behind a prop, so the prop has a flat face)
  const paint = (col) => (c, W, H) => { c.fillStyle = col; c.beginPath(); c.roundRect(W * .02, H * .04, W * .96, H * .92, H * .2); c.fill(); };
  const tag = (Wd, text, style, w) => {
    const ww = Math.min(w, .72), hh = .42, o = bb(Wd, ww, hh, drawTag(text, ST[style]), w > 1.6 ? 900 : 520), raw = o.set;
    o.set = (pos, sc, rz, a) => {
      if (!Wd.camObj || sc <= .01 || (a !== undefined && a <= .01)) { raw(pos, sc, rz, a); return null; }
      const r = placeFit(Wd, pos, ww, hh, sc, .6, .3, 0); raw(r.p, r.s, rz, a); return r;
    };
    return o;
  };

  // ---------------------------------------------------------------- props
  const EX = -1.0, CX = .05, HZ0 = -.3;   // hero egg and kiddush cup, side by side
  // the set: wall, floor, Shabbat table far back right, sign, hero EGG in its low egg cup, hero KIDDUSH CUP. L = lift (answer only)
  function mkBase(Wd, L, o) {
    o = o || {}; L = L || 0;
    const add = (m, p) => { if (p) m.position.set(p[0], p[1], p[2]); Wd.add(m); return m; };
    add(box(14, 6, .3, WALLC), [0, 3, -2.05]);
    add(box(14, .12, 6, 0x9a6a3a), [0, -.06, .5]);
    if (L > 0) add(box(6.4, L, 1.5, WOOD), [.35, L / 2, HZ0 - .1]);
    const TB = new THREE.Group(); TB.position.set(-2.9, L, -1.35); Wd.add(TB); TB.visible = L === 0;
    TB.add(box(1.5, .46, .7, DWOOD, { pos: [0, .23, 0] }));
    TB.add(box(1.6, .05, .8, WHITE, { pos: [0, .49, 0] })); TB.add(box(1.6, .34, .04, WHITE, { pos: [0, .3, .41] }));
    TB.add(box(.6, .14, .3, 0x2f4aa0, { pos: [.2, .59, 0] })); TB.add(box(.62, .03, .05, GOLD, { pos: [.2, .65, .15] }));
    const sign = texPlane(.6, .22, drawText('שבת', INK), { cw: 320 }); sign.position.set(o.sx === undefined ? -.45 : o.sx, L + (o.sy === undefined ? 1.12 : o.sy), WZ + .03); Wd.add(sign);
    // hero 1: a plain egg standing in a low wide egg cup (no neck, no arms); face on the front
    const EG = new THREE.Group(); EG.position.set(o.ex === undefined ? EX : o.ex, L, HZ0); Wd.add(EG);
    EG.add(cyl(.27, .3, .05, 0x2f4aa0, { pos: [0, .025, 0] }));
    EG.add(cyl(.31, .24, .19, 0x4a6ac8, { pos: [0, .145, 0] }));
    EG.add(cyl(.32, .32, .03, GOLD, { pos: [0, .245, 0] }));
    const shell = ball(.34, 0xf3d9ae, { pos: [0, .6, 0] }); shell.scale.set(1, 1.28, 1); EG.add(shell);
    const egF = face(Wd, { w: .34, parent: EG, pos: [0, .6, .335], seed: 41 });
    // hero 2: the silver kiddush cup
    const CP = new THREE.Group(); CP.position.set(o.cx === undefined ? CX : o.cx, L, HZ0); CP.scale.setScalar(1.35); Wd.add(CP);
    CP.add(cyl(.17, .17, .04, SILV, { pos: [0, .02, 0] }));
    CP.add(cyl(.045, .055, .14, SILV, { pos: [0, .11, 0] }));
    CP.add(cyl(.22, .15, .22, SILV, { pos: [0, .29, 0] }));
    CP.add(cyl(.23, .23, .025, 0xc9ced8, { pos: [0, .405, 0] }));
    CP.add(cyl(.2, .2, .01, WINE, { pos: [0, .418, 0] }));
    const cpF = face(Wd, { w: .26, parent: CP, pos: [0, .29, .2], seed: 58 });
    const S = { TB, sign, EG, egF, CP, cpF, L };
    S.faces = (t, a, b) => { egF.set(t, a); cpF.set(t, b); };
    return S;
  }
  // a backing plate on the wall: wall colour, 0.015 in front of the wall, no outline
  function wallPlate(par, L, x0, x1, y0, y1) {
    const m = texPlane(x1 - x0, y1 - y0, (c, W, H) => { c.fillStyle = '#f1dcb8'; c.fillRect(0, 0, W, H); }, { cw: 64 });
    m.position.set((x0 + x1) / 2, L + (y0 + y1) / 2, WP); par.add(m); return m;
  }
  // a clear measuring plane (draws nothing) at the front of a 3D prop, so the checks see where the prop really is
  function ghost(par, x, y, z, w, h) { const m = texPlane(w, h, () => {}, { cw: 64 }); m.position.set(x, y, z); m.material.depthWrite = false; par.add(m); return m; }
  // two words = two text planes (one canvas per word), placed as one block, right-to-left (w1 on the right)
  const tag2 = (Wd, w1, w2, style) => {
    const ww = .46, hh = .36, a = bb(Wd, ww, hh, drawTag(w1, ST[style]), 360), b = bb(Wd, ww, hh, drawTag(w2, ST[style]), 360);
    const g = new THREE.Group();
    return { a, b, g, set(pos, sc) {
      if (!Wd.camObj || sc <= .01) { a.set(pos, 0); b.set(pos, 0); return; }
      const r = placeFit(Wd, pos, ww * 2 + .03, hh, sc, .6, .3, 0), rt = new THREE.Vector3(1, 0, 0).applyQuaternion(Wd.camObj.quaternion).multiplyScalar((ww + .03) / 2 * r.s);
      a.set([r.p[0] + rt.x, r.p[1] + rt.y, r.p[2] + rt.z], r.s); b.set([r.p[0] - rt.x, r.p[1] - rt.y, r.p[2] - rt.z], r.s);
    } };
  };
  // ---------------------------------------------------------------- the stove, the open pot and the food bag
  const PX = 1.3, PR = .48, PB = .34;                 // pot centre x, radius, bottom height
  const flat = (col, op) => new THREE.MeshBasicMaterial({ color: col, side: THREE.DoubleSide, transparent: op !== undefined, opacity: op === undefined ? 1 : op, depthWrite: op === undefined });
  const arcWall = (r, h, y, th0, mat) => { const m = new THREE.Mesh(new THREE.CylinderGeometry(r, r, h, 32, 1, true, th0, PI), mat); m.position.y = y; return m; };
  // see-through pouch with grains, tied at the top (flat drawing: pouch, grains, neck, string)
  const drawBag = (c, W, H) => {
    c.beginPath(); c.moveTo(W * .36, H * .2); c.lineTo(W * .64, H * .2); c.quadraticCurveTo(W * .98, H * .42, W * .92, H * .9);
    c.quadraticCurveTo(W * .9, H * .98, W * .8, H * .98); c.lineTo(W * .2, H * .98); c.quadraticCurveTo(W * .1, H * .98, W * .08, H * .9); c.quadraticCurveTo(W * .02, H * .42, W * .36, H * .2); c.closePath();
    c.fillStyle = 'rgba(225,242,255,0.8)'; c.fill(); c.lineWidth = W * .035; c.strokeStyle = '#2f5f8f'; c.stroke();
    for (let r = 0; r < 6; r++) for (let i = 0; i < 7; i++) {
      c.save(); c.translate(W * (.2 + i * .1 + (r % 2) * .03), H * (.54 + r * .075)); c.rotate((i * 7 + r * 3) % 5 * .5);
      c.fillStyle = (i + r) % 3 ? '#d99a2b' : '#a8641a'; c.fillRect(-W * .035, -H * .018, W * .07, H * .036); c.restore();
    }
    c.fillStyle = 'rgba(160,82,28,0.45)'; c.fillRect(W * .09, H * .84, W * .82, H * .13);
    c.beginPath(); c.moveTo(W * .38, H * .2); c.lineTo(W * .26, H * .02); c.lineTo(W * .5, H * .08); c.lineTo(W * .74, H * .02); c.lineTo(W * .62, H * .2); c.closePath();
    c.fillStyle = 'rgba(225,242,255,0.9)'; c.fill(); c.stroke();
    c.fillStyle = '#c01830'; c.fillRect(W * .33, H * .17, W * .34, H * .05);
  };
  function mkBag(par) { const m = texPlane(.46, .52, drawBag, { cw: 384 }); par.add(m); return m; }
  // stove with flames, grate and an open pot (high back wall, low front wall, stew)
  function mkStove(Wd, L, x, o) {
    o = o || {};
    const g = new THREE.Group(); g.position.set(x, L, HZ0); Wd.add(g);
    g.add(box(1.16, .14, .9, 0x4a4e58, { pos: [0, .07, 0] }));
    g.add(box(1.2, .03, .94, 0x2a2c32, { pos: [0, .155, 0] }));
    for (const dx of [-.5, .5]) g.add(box(.06, .17, .7, BLK, { pos: [dx, .255, 0] }));
    for (const dx of [-.3, 0, .3]) g.add(box(.09, .05, .03, GOLD, { pos: [dx, .07, .465] }));
    const FL = new THREE.Group(); g.add(FL); const fl = [];
    for (let i = 0; i < 6; i++) {
      const f = new THREE.Group(); f.position.set(-.37 + .148 * i, .17, .4);
      f.add(cyl(0, .065, .17, 0xff7a10, { pos: [0, .085, 0] })); f.add(cyl(0, .032, .1, 0xffe040, { pos: [0, .05, .05] })); FL.add(f); fl.push(f);
    }
    const P0 = new THREE.Group(); g.add(P0);
    const back = arcWall(PR, .6, PB + .3, PI / 2, flat(0x77849c)); P0.add(back);
    P0.add(arcWall(PR, .12, PB + .06, -PI / 2, flat(0x93a2bc)));
    P0.add(cyl(PR, PR, .04, 0x5a6a88, { pos: [0, PB, 0] }));
    P0.add(box(2 * PR, .03, .03, 0x3a4660, { pos: [0, PB + .125, PR - .01] }));
    for (const dx of [-1, 1]) { P0.add(box(.14, .06, .1, BLK, { pos: [dx * (PR + .06), PB + .46, 0] })); P0.add(box(.04, .62, .05, 0x3a4660, { pos: [dx * PR, PB + .3, 0] })); }
    P0.add(cyl(PR - .03, PR - .03, .13, 0xa0521c, { pos: [0, PB + .08, 0] }));
    ghost(P0, 0, PB + .06, PR + .006, .96, .1); ghost(FL, 0, .2, .6, .9, .06);
    const chunks = []; for (let i = 0; i < 8; i++) { const m = box(.08, .045, .05, i % 2 ? 0xe07020 : 0x5a8a30, { pos: [(i < 4 ? -.42 + .07 * i : .21 + .07 * (i - 4)), PB + .23, .12 + .05 * (i % 3)] }); P0.add(m); chunks.push(m); }
    const st = []; for (let i = 0; i < 9; i++) { const m = box(.035, .1, .02, 0xffffff, { ink: false }); g.add(m); st.push(m); }
    const BAG = new THREE.Group(); g.add(BAG); const bag = mkBag(BAG); bag.position.set(0, PB + .45, .3);
    BAG.visible = o.bag !== false;
    const upd = t => {
      fl.forEach((f, i) => f.scale.set(1, 1 + .28 * Math.sin(t * 9 + i * 1.7), 1));
      chunks.forEach((m, i) => { m.position.y = PB + .23 + .025 * Math.sin(t * 3 + i); });
      st.forEach((m, i) => { const r = i % 3, u = (t * .3 + Math.floor(i / 3) / 3 + r * .13) % 1; m.position.set((r - 1) * .34 + .04 * Math.sin(u * 9 + r), PB + .6 + .42 * u, -.2); m.rotation.z = .4 * Math.cos(u * 9 + r); m.scale.setScalar(1 - .6 * u); });
      bag.rotation.z = .035 * Math.sin(t * 2.2);
    };
    return { g, FL, P0, BAG, bag, upd };
  }
  // flat arrow pointing along +y (shaft + two head strokes)
  function mkArrow(col, op) {
    const g = new THREE.Group(), m = flat(col, op);
    const sh = new THREE.Shape(); [[-.035, 0], [.035, 0], [.035, .17], [.09, .17], [0, .29], [-.09, .17], [-.035, .17]].forEach((p, i) => i ? sh.lineTo(p[0], p[1]) : sh.moveTo(p[0], p[1]));
    g.add(new THREE.Mesh(new THREE.ShapeGeometry(sh), m)); g.userData.mat = m; return g;
  }
  // camera: three shots (wide truck, medium push, close insert) summing to the beat
  const shots = (d, a, b, c, tx, sd) => cuts([
    [d[0], HH(punch(truck([tx, .5, -.2], { dur: d[0], dist0: a, dist1: a - .15, h0: .7, h1: .6, a0: -4, a1: 4, fov0: 42, fov1: 42 }), [2.5]), sd)],
    [d[1], HH(pushIn([tx + .12, .46, -.1], { dur: d[1], dist0: b, dist1: b - .3, h0: .9, h1: .75, a0: 4, a1: -3, fov0: 42, fov1: 42 }), sd + 1)],
    [d[2], HH(insert([tx + .2, .48, 0], { dur: d[2], dist0: c, dist1: c - .15, h0: .55, h1: .45, a0: -3, a1: 3, fov0: 40, fov1: 40 }), sd + 2)]
  ]);
  const finish = (Wd, S, occ, fixed) => { Wd.heroes = [S.EG, S.CP]; Wd.center = [0, 0]; Wd.occ = occ; Wd.fixed = [S.sign].concat(fixed); };

  // ---------------------------------------------------------------- 0. HOOK 0-14: close on the flames, pull out to the pot; the bag waits beside; "?"
  function hook(dur) {
    const Wd = kWf(); const S = mkBase(Wd, 0); const V = mkStove(Wd, 0, PX, { bag: false });
    const W = new THREE.Group(); Wd.add(W); const bag = mkBag(W);
    const qT = tag(Wd, '?', 'grey', .6);
    Wd.on(t => {
      V.upd(t);
      bag.position.set(2.35, .3 + .05 * Math.abs(Math.sin(t * 2.5)), .25); bag.rotation.z = .07 * Math.sin(t * 2.5);
      S.sign.visible = t > 1.3; S.EG.rotation.z = .03 * Math.sin(t * 2);
      S.faces(t, { talk: t > 3 ? .6 * talkAmt(t, 41) : 0, smile: .1, look: [.8, -.2] }, { talk: t > 7 ? .35 * talkAmt(t, 17) : 0, smile: .2, look: [.8, -.1] });
      qT.set([2.3, 1.25, .2], popE(P(8, 9, t)), .05 * Math.sin(t * 4));
    });
    Wd.mustSee = [{ g: V.FL, name: 'flames', from: .2, to: 14, minW: .1 }, { g: V.P0, name: 'pot', from: 1.4, to: 14, minW: .1 }];
    finish(Wd, S, [qT.g], [V.g, W]); Wd.qPos = [.7, -.3]; Wd.qSize = .8;
    Wd.cam = cuts([
      [.9, HH(pullOut([PX, .3, .1], { dur: .9, dist0: 1.7, dist1: 2.5, h0: .1, h1: .3, a0: -8, a1: 6, fov0: 32, fov1: 38 }), 1)],
      [5.6, HH(punch(truck([.6, .36, -.2], { dur: 5.6, dist0: 4.4, dist1: 4.2, h0: .8, h1: .7, a0: -4, a1: 4, fov0: 42, fov1: 42 }), [2.4]), 2)],
      [7.5, HH(pullOut([.6, .38, -.2], { dur: 7.5, dist0: 4.0, dist1: 4.6, h0: .7, h1: 1.0, a0: 4, a1: -4, fov0: 42, fov1: 42 }), 3)]
    ]);
    return Wd;
  }

  // ---------------------------------------------------------------- 1. BEAT 14-28: the bag slides down into the stew; tag "שקית"
  function s1(dur) {
    const Wd = kWf(); const S = mkBase(Wd, 0); const V = mkStove(Wd, 0, PX);
    const tN = tag(Wd, 'שקית', 'blue', .62);
    Wd.on(t => {
      V.upd(t);
      const k = sm(P(1.2, 5.5, t)); V.bag.position.y = PB + .45 + .55 * (1 - k) + (k >= 1 ? .025 * Math.sin(t * 2.6) : 0);
      tN.set([2.4, 1.1, .2], popE(P(2.4, 3.2, t)), 0);
      S.faces(t, { talk: .7 * talkAmt(t, 41), smile: .3, look: [.8, -.1] }, { talk: .2 * talkAmt(t, 17), smile: .3, look: [.8, -.1] });
    });
    Wd.mustSee = [{ g: V.P0, name: 'pot', from: .5, to: 14, minW: .14 }, { g: V.BAG, name: 'food bag', from: .5, to: 14, minW: .06 }];
    finish(Wd, S, [tN.g], [V.g]);
    Wd.cam = shots([4.6, 4.7, 4.7], 4.5, 4.3, 3.9, .6, 5);
    return Wd;
  }

  // ---------------------------------------------------------------- 2. BEAT 28-42: a flat blanket cloth hovers beside the pot, "?"; tag "הטמנה"
  function s2(dur) {
    const Wd = kWf(); const S = mkBase(Wd, 0); const V = mkStove(Wd, 0, PX);
    const CL = new THREE.Group(); Wd.add(CL);
    const cloth = texPlane(.66, .56, (c, W, H) => {
      c.fillStyle = '#7a4a9a'; c.fillRect(0, 0, W, H * .88);
      c.fillStyle = '#f2d070'; for (const y of [.14, .62]) c.fillRect(0, H * y, W, H * .1);
      c.fillStyle = '#7a4a9a'; for (let i = 0; i < 12; i++) c.fillRect(W * (i / 12 + .02), H * .88, W * .035, H * .12);
    }, { cw: 384 }); CL.add(cloth);
    const q = tag(Wd, '?', 'grey', .5), tN = tag(Wd, 'הטמנה', 'orange', .66);
    Wd.on(t => {
      V.upd(t);
      const k = sm(P(.3, 2.2, t));
      cloth.position.set(lerp(2.9, 2.28, k) - .08 * Math.max(0, Math.sin(t * 1.6)), .68 + .07 * Math.sin(t * 2.2), .1); cloth.rotation.z = .08 * Math.sin(t * 1.7);
      q.set([2.45, 1.2, .2], popE(P(2, 2.8, t)) * (1 + .08 * Math.sin(t * 4)), .08 * Math.sin(t * 3));
      tN.set([.8, 1.55, .2], popE(P(3, 3.8, t)), 0);
      S.faces(t, { talk: .6 * talkAmt(t, 41), smile: 0, look: [.8, -.1], surprise: t < 3 ? .4 : 0 }, { talk: .4 * talkAmt(t, 17), smile: 0, look: [.8, -.1] });
    });
    Wd.mustSee = [{ g: CL, name: 'blanket cloth', from: 1.5, to: 14, minW: .08 }, { g: V.P0, name: 'pot', from: .5, to: 14, minW: .14 }];
    finish(Wd, S, [tN.g, q.g], [V.g, CL]);
    Wd.cam = shots([4.6, 4.7, 4.7], 4.5, 4.35, 4.1, .7, 9);
    return Wd;
  }

  // ---------------------------------------------------------------- 3. BEAT 42-56 (good): green check beside the pot; tag "מותר"
  function s3(dur) {
    const Wd = kWf(); const S = mkBase(Wd, 0); const V = mkStove(Wd, 0, PX);
    const chk = mark3d(Wd, 'check', .5), sk = shock(Wd, 0x6dff9a), tN = tag(Wd, 'מותר', 'green', .62);
    Wd.on(t => {
      V.upd(t);
      const cr = markSet(Wd, chk, [2.3, .9, .2], popE(P(1.4, 2.1, t)) * .6, .05 * Math.sin(t * 3));
      sk.set([cr.p[0], cr.p[1], cr.p[2] - .2], P(1.4, 2.0, t), 1.0);
      tN.set([2.3, 1.35, .2], popE(P(2.4, 3.2, t)), 0);
      const good = sm(P(1.4, 2.4, t));
      S.faces(t, { talk: .6 * talkAmt(t, 41), smile: .2 + .8 * good, look: [.8, -.1] }, { talk: .2 * talkAmt(t, 17), smile: .2 + .8 * good, look: [.8, -.1] });
    });
    Wd.mustSee = [{ g: V.P0, name: 'pot', from: .5, to: 14, minW: .14 }, { g: V.BAG, name: 'food bag', from: .5, to: 14, minW: .06 }];
    finish(Wd, S, [tN.g, chk.g], [V.g]);
    Wd.cam = shots([4.6, 4.7, 4.7], 4.3, 4.1, 3.9, .6, 13);
    return Wd;
  }

  // ---------------------------------------------------------------- 4. BEAT 56-72 (16 s): faded arrows from the stew toward the bag, fading out; tag "לא המטרה"
  function s4(dur) {
    const Wd = kWf(); const S = mkBase(Wd, 0); const V = mkStove(Wd, 0, PX);
    const AR = new THREE.Group(); V.g.add(AR); ghost(AR, -.37, PB + .34, PR + .03, .22, .4);
    const arr = [];
    for (const sx of [-1, 1]) for (const dy of [.2, .42]) { const a = mkArrow(0x8a3a10, .8); a.rotation.z = sx * PI / 2; a.scale.setScalar(.85); AR.add(a); arr.push({ a, sx, dy }); }
    const tN = tag2(Wd, 'לא', 'המטרה', 'grey');
    Wd.on(t => {
      V.upd(t);
      arr.forEach((o, i) => {
        const u = (t * .3 + i * .13) % 1;
        o.a.position.set(o.sx * (.52 - .1 * u), PB + o.dy, PR + .04);
        o.a.userData.mat.opacity = (.75 - .6 * u) * (1 - .45 * sm(P(9, 13, t)));
      });
      tN.set([2.4, 1.2, .2], popE(P(3, 3.8, t)));
      S.faces(t, { talk: .7 * talkAmt(t, 41), smile: .1, look: [.8, -.2] }, { talk: .3 * talkAmt(t, 17), smile: .1, look: [.8, -.2] });
    });
    Wd.mustSee = [{ g: AR, name: 'faded arrows', from: .5, to: 16, minW: .03 }, { g: V.BAG, name: 'food bag', from: .5, to: 16, minW: .06 }];
    finish(Wd, S, [tN.a.g, tN.b.g], [V.g]);
    Wd.cam = shots([5.0, 5.5, 5.5], 4.3, 4.0, 3.6, .65, 17);
    return Wd;
  }

  // ---------------------------------------------------------------- 5. BEAT 72-86: big orange arrows rise from the flames up to the bag; tag "מהאש"
  function s5(dur) {
    const Wd = kWf(); const S = mkBase(Wd, 0); const V = mkStove(Wd, 0, PX);
    const AR = new THREE.Group(); V.g.add(AR); ghost(AR, 0, .41, PR + .05, .7, .18);
    const arr = [-.26, 0, .26].map(x => { const a = mkArrow(0xff7a10); a.scale.set(1.25, .95, 1); AR.add(a); return { a, x }; });
    const tN = tag(Wd, 'מהאש', 'orange', .66);
    Wd.on(t => {
      V.upd(t);
      V.FL.scale.y = 1 + .25 * sm(P(.5, 2, t));
      arr.forEach((o, i) => { const u = (t * .55 + i * .22) % 1, k = sm(P(.6, 1.6, t)); o.a.position.set(o.x, .26 + .05 * u, PR + .04); o.a.visible = k > .05; o.a.scale.set(1.25 * k, .95 * k, 1); });
      tN.set([2.4, 1.05, .2], popE(P(2.4, 3.2, t)), .03 * Math.sin(t * 3));
      const good = sm(P(1, 2.5, t));
      S.faces(t, { talk: .6 * talkAmt(t, 41), smile: .6 * good, look: [.8, -.3] }, { talk: .3 * talkAmt(t, 17), smile: .6 * good, look: [.8, -.3] });
    });
    Wd.mustSee = [{ g: V.FL, name: 'flames', from: .5, to: 14, minW: .1 }, { g: AR, name: 'fire arrows', from: 1.6, to: 14, minW: .08 }];
    finish(Wd, S, [tN.g], [V.g]);
    Wd.cam = shots([4.6, 4.7, 4.7], 4.3, 4.0, 3.6, .65, 21);
    return Wd;
  }

  // ---------------------------------------------------------------- 6. BEAT 86-100 (good): right - loose grains scatter from a small pot; left - in the main pot they stay in the bag; check; "לא מתפזר"
  function s6(dur) {
    const Wd = kWf(); const S = mkBase(Wd, 0); const V = mkStove(Wd, 0, 1.05);
    const SP = new THREE.Group(); SP.position.set(2.12, 0, -.2); Wd.add(SP);
    SP.add(cyl(.3, .26, .3, 0x7a8aa8, { pos: [0, .15, 0] })); SP.add(cyl(.32, .32, .04, 0x5a6a88, { pos: [0, .31, 0] })); SP.add(cyl(.27, .27, .01, 0xa0521c, { pos: [0, .335, 0] }));
    for (const dx of [-1, 1]) SP.add(box(.1, .05, .08, BLK, { pos: [dx * .35, .24, 0] }));
    ghost(SP, 0, .42, .34, .7, .4);
    const gr = []; for (let i = 0; i < 26; i++) { const m = box(.055, .028, .035, i % 3 ? 0xd99a2b : 0xa8641a); SP.add(m); gr.push(m); }
    const chk = mark3d(Wd, 'check', .5), sk = shock(Wd, 0x6dff9a), tN = tag2(Wd, 'לא', 'מתפזר', 'green');
    Wd.on(t => {
      V.upd(t);
      gr.forEach((m, i) => {
        const k = sm(P(.6 + (i % 7) * .2, 3.2 + (i % 5) * .4, t)), a = i * 2.4, r0 = .03 + .008 * i, r1 = .34 + .018 * (i % 9);
        const x = lerp(Math.cos(a) * r0, Math.cos(a) * r1, k), z = lerp(Math.sin(a) * r0, Math.abs(Math.sin(a)) * .3 + .22, k);
        m.position.set(x, .35 + .02 * Math.sin(t * 3 + i) * (1 - k) + .2 * Math.sin(PI * k), z);
        if (k > .5) m.position.y = lerp(.55, i % 2 ? .03 : .36 + .02 * Math.sin(t * 2 + i), (k - .5) * 2);
        m.rotation.y = a + k * 3 + .2 * Math.sin(t * 2 + i);
      });
      const cr = markSet(Wd, chk, [.6, 1.3, .2], popE(P(2.2, 2.9, t)) * .6, .05 * Math.sin(t * 3));
      sk.set([cr.p[0], cr.p[1], cr.p[2] - .2], P(2.2, 2.8, t), 1.0);
      tN.set([1.4, 1.35, .2], popE(P(3.2, 4, t)));
      const good = sm(P(2.2, 3.2, t));
      S.faces(t, { talk: .6 * talkAmt(t, 41), smile: .2 + .8 * good, look: [.8, -.2] }, { talk: .3 * talkAmt(t, 17), smile: .2 + .8 * good, look: [.8, -.2] });
    });
    Wd.mustSee = [{ g: V.BAG, name: 'food bag', from: .5, to: 14, minW: .06 }, { g: SP, name: 'loose grains', from: .5, to: 14, minW: .08 }];
    finish(Wd, S, [tN.a.g, tN.b.g, chk.g], [V.g, SP]);
    Wd.cam = shots([4.6, 4.7, 4.7], 4.5, 4.4, 4.2, .6, 25);
    return Wd;
  }

  // ---------------------------------------------------------------- ANSWER 100-120: egg and cup smiling, the pot with the bag over the flames; no cross, no check
  function answerBg(dur) {
    const LIFT = 1.2;
    const Wd = kWf(); const S = mkBase(Wd, LIFT, { ex: -1.7, cx: .55, sx: -.1, sy: .9 }); const V = mkStove(Wd, LIFT, 1.65);
    Wd.on(t => {
      V.upd(t);
      S.EG.rotation.z = .035 * Math.sin(t * 1.8);
      S.faces(t, { talk: .25 * talkAmt(t, 41), smile: 1, look: [.3, 0] }, { talk: .25 * talkAmt(t, 62), smile: 1, look: [-.3, 0] });
    });
    finish(Wd, S, [], [V.g]); Wd.mustSee = [{ g: V.BAG, name: 'food bag', from: 1, to: 20, minW: .05 }, { g: V.P0, name: 'pot', from: 1, to: 20, minW: .1 }]; Wd.ansD = 6.4;
    Wd.camAns = cuts([[20, HH(crane([0, 1.6, -1.0], { dur: 20, dist0: 5.2, dist1: 4.8, h0: .3, h1: .5, a0: 8, a1: -6, fov0: 42, fov1: 42, ease: 'out' }), 28)]]);
    return Wd;
  }

  return { hook, scenes: [s1, s2, s3, s4, s5, s6], answer: answerBg };
};

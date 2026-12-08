// shabbat-g54 story (08/12/2026) - eggs with writing on them (section C of storyboards_v36.md). Objects only, no human figures.
// Built from shabbat-g53 (frame-fit block, tags, faces, camera helpers). Heroes: the EGG in its low egg cup and the silver KIDDUSH CUP, side by side.
// The printed word is on a second, faceless demonstration egg lying on a low plate to the right.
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
  const EX = -1.0, CX = .05, DX = 1.38, HZ0 = -.3;   // hero egg, kiddush cup, demonstration egg: side by side
  const DY = .36, DA = .46, DB = .29, DC = .29;      // demo egg centre height and half axes (lying on its side)
  const SHELL = 0xfdf3df;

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
  // a point on the front of the demo egg (u, v in -1..1), relative to its centre
  const surf = (u, v) => new THREE.Vector3(DA * u, DB * v, DC * Math.sqrt(Math.max(0, 1 - u * u - v * v)) + .008);
  // crack line: thin dark segments through the given points; set(k) grows it 0..1
  function mkCrack(par, pts, th) {
    const segs = [], X = new THREE.Vector3(1, 0, 0);
    for (let i = 0; i < pts.length - 1; i++) {
      const a = pts[i], b = pts[i + 1], d = b.clone().sub(a), m = box(d.length() + .008, th || .016, .012, 0x3a2410, { ink: false });
      m.position.copy(a).add(b).multiplyScalar(.5); m.quaternion.setFromUnitVectors(X, d.normalize()); m.visible = false; par.add(m); segs.push(m);
    }
    return k => segs.forEach((m, i) => { m.visible = k * segs.length > i + .05; });
  }
  const line = uv => uv.map(p => surf(p[0], p[1]));
  // the stamp word, printed on the demo egg; part 0 = whole, 1 = right half, 2 = left half
  const drawStamp = part => (c, W, H) => {
    c.direction = 'rtl'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.font = `700 ${H * .86}px ${FONT}`; c.fillStyle = '#b01826';
    c.fillText('טרי', part === 0 ? W / 2 : part === 1 ? 0 : W, H * .54);
  };
  // the demonstration egg (no face): low plate, egg lying on its side, glow card, the printed letters (whole + two halves)
  function mkDemo(Wd, L, par, x) {
    const g = new THREE.Group(); g.position.set(x, L, 0); g.scale.setScalar(1.3); par.add(g);
    g.add(cyl(.42, .36, .05, 0xdce6f5, { pos: [0, .025, 0] }));
    g.add(cyl(.34, .34, .02, WHITE, { pos: [0, .058, 0] }));
    const E = new THREE.Group(); E.position.set(0, DY, 0); g.add(E);
    const sh = ball(DB, SHELL); sh.scale.set(DA / DB, 1, 1); E.add(sh);
    const glow = texPlane(.56, .29, paint('#ffe27a'), { cw: 128 }); glow.position.set(0, 0, DC + .006); glow.material.opacity = 0; glow.material.transparent = true; E.add(glow);
    const word = texPlane(.52, .26, drawStamp(0), { cw: 512 }); word.position.set(0, 0, DC + .014); E.add(word);
    const hr = texPlane(.26, .26, drawStamp(1), { cw: 256 }); hr.position.set(.13, 0, DC + .014); hr.visible = false; E.add(hr);
    const hl = texPlane(.26, .26, drawStamp(2), { cw: 256 }); hl.position.set(-.13, 0, DC + .014); hl.visible = false; E.add(hl);
    const split = k => { const on = k > .01; word.visible = !on; hr.visible = on; hl.visible = on; hr.position.set(.13 + .06 * k, .025 * k, DC + .014); hl.position.set(-.13 - .06 * k, -.025 * k, DC + .014); hr.rotation.z = -.12 * k; hl.rotation.z = .12 * k; };
    return { g, E, glow, word, split };
  }
  // small pot with steam (pot, rim, two handles, lid knob, three steam strips)
  function mkPot(par, x, z) {
    const g = new THREE.Group(); g.position.set(x, 0, z); par.add(g);
    g.add(cyl(.22, .19, .27, 0x7a8aa8, { pos: [0, .14, 0] })); g.add(cyl(.24, .24, .04, 0x5a6a88, { pos: [0, .29, 0] }));
    g.add(box(.1, .045, .08, BLK, { pos: [.27, .22, 0] })); g.add(box(.1, .045, .08, BLK, { pos: [-.27, .22, 0] }));
    const st = []; for (let i = 0; i < 9; i++) { const m = box(.035, .09, .02, 0xffffff, { ink: false }); g.add(m); st.push(m); }
    return { g, upd: t => st.forEach((m, i) => { const r = i % 3, u = (t * .35 + Math.floor(i / 3) / 3 + r * .13) % 1; m.position.set(-.11 + .11 * r + .04 * Math.sin(u * 9 + r), .36 + .45 * u, 0); m.rotation.z = .4 * Math.cos(u * 9 + r); m.scale.setScalar(1 - .6 * u); }) };
  }
  // small orange "!" plate on the floor
  function mkBang(par, x, z) {
    const g = new THREE.Group(); g.position.set(x, 0, z); g.visible = false; par.add(g);
    g.add(box(.3, .38, .03, 0xc89a10, { pos: [0, .23, -.012] })); g.add(box(.26, .34, .03, 0xffd22a, { pos: [0, .23, .012] }));
    g.add(box(.05, .06, .12, 0xc89a10, { pos: [-.09, .03, 0] })); g.add(box(.05, .06, .12, 0xc89a10, { pos: [.09, .03, 0] }));
    const bp = texPlane(.22, .28, drawText('!', '#3a2000'), { cw: 128 }); bp.position.set(0, .23, .03); g.add(bp);
    return g;
  }
  // red barrier: two feet, two posts, bar with white stripes; set(k) drops it from above to the floor
  function mkBar(par, x, z, L) {
    const g = new THREE.Group(); g.position.set(x, 1.4, z); g.visible = false; par.add(g);
    for (const dz of [-.24, .24]) { g.add(box(.16, .05, .1, BLK, { pos: [0, .025, dz] })); g.add(box(.06, .5, .06, RED, { pos: [0, .29, dz] })); }
    g.add(box(.08, .13, .66, RED, { pos: [0, .5, 0] })); g.add(box(.09, .14, .09, WHITE, { pos: [0, .5, -.15] })); g.add(box(.09, .14, .09, WHITE, { pos: [0, .5, .15] }));
    return t => { const d = ease.in(t); g.visible = t > 0; g.position.y = (L || 0) + 1.2 * (1 - d); };
  }
  // eraser: flat block in two colours with a white band
  function mkEraser(par) {
    const g = new THREE.Group(); par.add(g);
    g.add(box(.28, .24, .24, BLU, { pos: [.13, 0, 0] })); g.add(box(.22, .24, .24, 0xe8708a, { pos: [-.12, 0, 0] })); g.add(box(.05, .26, .26, WHITE, { pos: [0, 0, 0] }));
    return g;
  }
  // beat 6: a small table with a white cloth and a round flat cake with icing letters
  function mkCake(par, x) {
    const g = new THREE.Group(); g.position.set(x, 0, 0); par.add(g);
    g.add(box(.09, .24, .09, DWOOD, { pos: [-.45, .12, .2] })); g.add(box(.09, .24, .09, DWOOD, { pos: [.45, .12, .2] }));
    g.add(box(1.12, .06, .8, DWOOD, { pos: [0, .27, 0] })); g.add(box(1.16, .025, .84, WHITE, { pos: [0, .312, 0] })); g.add(box(1.16, .1, .02, WHITE, { pos: [0, .27, .43] }));
    g.add(cyl(.4, .4, .3, 0xc88a4a, { pos: [0, .48, 0] })); g.add(cyl(.42, .42, .05, 0xfff0f4, { pos: [0, .65, 0] }));
    for (let i = 0; i < 7; i++) { const a = i / 7 * 2 * PI; g.add(box(.07, .012, .035, 0xd42a5a, { pos: [.33 * Math.cos(a), .68, .33 * Math.sin(a)], rot: [0, -a, 0] })); }
    const card = texPlane(.5, .22, paint('#fff0f4'), { cw: 128 }); card.position.set(0, .48, .405); g.add(card);
    const mk = (part, w, px) => { const m = texPlane(w, .24, drawStamp(part), { cw: part ? 256 : 512 }); m.position.set(px, .48, .415); g.add(m); return m; };
    const word = mk(0, .48, 0), hr = mk(1, .24, .12), hl = mk(2, .24, -.12); hr.visible = hl.visible = false;
    const split = k => { const on = k > .01; word.visible = !on; hr.visible = on; hl.visible = on; hr.position.x = .12 + .05 * k; hl.position.x = -.12 - .05 * k; hr.rotation.z = -.1 * k; hl.rotation.z = .1 * k; };
    return { g, split };
  }
  // camera: three shots (wide truck, medium push, close insert) summing to the beat
  const shots = (d, a, b, c, tx, sd) => cuts([
    [d[0], HH(punch(truck([tx, .36, -.2], { dur: d[0], dist0: a, dist1: a - .15, h0: .7, h1: .6, a0: -4, a1: 4, fov0: 42, fov1: 42 }), [2.5]), sd)],
    [d[1], HH(pushIn([tx + .12, .32, -.1], { dur: d[1], dist0: b, dist1: b - .3, h0: .9, h1: .75, a0: 4, a1: -3, fov0: 42, fov1: 42 }), sd + 1)],
    [d[2], HH(insert([tx + .2, .3, 0], { dur: d[2], dist0: c, dist1: c - .15, h0: .55, h1: .45, a0: -3, a1: 3, fov0: 40, fov1: 40 }), sd + 2)]
  ]);
  const zig = [[-.97, .05], [-.84, .2], [-.8, -.02], [-.68, .1], [-.64, -.18]];
  const around = [[[-.8, -.02], [-.7, .45], [-.45, .56], [-.25, .74], [.05, .62], [.3, .76], [.55, .6]],
                  [[-.64, -.18], [-.5, -.55], [-.2, -.6], [.05, -.76], [.35, -.62], [.62, -.64]],
                  [[.97, .08], [.82, .24], [.78, -.04], [.68, .12], [.66, -.2]]];

  // ---------------------------------------------------------------- 0. HOOK 0-14
  function hook(dur) {
    const Wd = kWf(); const S = mkBase(Wd, 0);
    const LS = new THREE.Group(); Wd.add(LS); const D = mkDemo(Wd, 0, LS, DX);
    const qT = tag(Wd, '?', 'grey', .8);
    Wd.on(t => {
      D.glow.material.opacity = .35 + .3 * Math.sin(t * 3);
      D.E.rotation.z = .05 * Math.sin(t * 1.7);
      S.EG.rotation.z = .03 * Math.sin(t * 2);
      S.sign.visible = t > 1.3; S.sign.material.color.setScalar(.55 + .45 * sm(P(6, 8, t)));
      S.faces(t, { talk: t > 3 ? .6 * talkAmt(t, 41) : 0, smile: .1, look: [.8, -.2] }, { talk: t > 7 ? .35 * talkAmt(t, 17) : 0, smile: .2, look: [.8, -.1] });
      qT.set([1.2, 1.3, .2], popE(P(9.5, 10.5, t)) * .9, .05 * Math.sin(t * 4));
    });
    Wd.heroes = [S.EG, S.CP]; Wd.mustSee = [{ g: D.g, name: 'printed letters on the egg', from: .2, to: 14, minW: .1 }];
    Wd.fixed = [S.sign, D.g]; Wd.center = [0, 0]; Wd.occ = [qT.g]; Wd.qPos = [.7, -.3]; Wd.qSize = .8;
    Wd.cam = cuts([
      [1.3, HH(pullOut([DX, DY * 1.3, .35], { dur: 1.3, dist0: 1.9, dist1: 2.5, h0: .1, h1: .3, a0: -8, a1: 6, fov0: 32, fov1: 38 }), 1)],
      [5.2, HH(punch(truck([.3, .36, -.2], { dur: 5.2, dist0: 4.3, dist1: 4.1, h0: .8, h1: .7, a0: -4, a1: 4, fov0: 42, fov1: 42 }), [2.4]), 2)],
      [7.5, HH(pullOut([.3, .38, -.2], { dur: 7.5, dist0: 3.9, dist1: 4.5, h0: .7, h1: 1.0, a0: 4, a1: -4, fov0: 42, fov1: 42 }), 3)]
    ]);
    return Wd;
  }

  // ---------------------------------------------------------------- 1. BEAT 14-28: a pot with steam at the side; the stamp glows on the demo egg; tag "כיתוב"
  function s1(dur) {
    const Wd = kWf(); const S = mkBase(Wd, 0);
    const LS = new THREE.Group(); Wd.add(LS); const D = mkDemo(Wd, 0, LS, DX);
    const PS = new THREE.Group(); Wd.add(PS); ghost(PS, 2.45, .4, -.3, .5, .6); const PT = mkPot(PS, 2.45, -.55);
    const ar = new THREE.Group(); Wd.add(ar); ar.add(box(.06, .2, .04, GOLD, { pos: [0, .1, 0] })); ar.add(box(.15, .05, .04, GOLD, { pos: [-.045, .02, 0], rot: [0, 0, -.7] })); ar.add(box(.15, .05, .04, GOLD, { pos: [.045, .02, 0], rot: [0, 0, .7] }));
    const tN = tag(Wd, 'כיתוב', 'blue', .62);
    Wd.on(t => {
      PT.upd(t);
      D.glow.material.opacity = sm(P(1.5, 2.5, t)) * (.5 + .3 * Math.sin(t * 4));
      D.E.scale.setScalar(1 + .04 * Math.max(0, Math.sin(t * 2.5)));
      ar.position.set(DX, .94 + .07 * Math.sin(t * 4), .05); ar.visible = t > 2;
      tN.set([1.5, 1.25, .2], popE(P(2.4, 3.2, t)), 0);
      S.faces(t, { talk: .7 * talkAmt(t, 41), smile: .3, look: [.8, -.2] }, { talk: .2 * talkAmt(t, 17), smile: .3, look: [.8, -.2] });
    });
    Wd.mustSee = [{ g: D.g, name: 'demo egg letters', from: .5, to: 14, minW: .12 }, { g: PS, name: 'pot with steam', from: .5, to: 14, minW: .06 }];
    Wd.heroes = [S.EG, S.CP]; Wd.center = [0, 0]; Wd.occ = [tN.g]; Wd.fixed = [S.sign, D.g, PS];
    Wd.cam = shots([4.6, 4.7, 4.7], 4.5, 4.3, 3.9, .55, 5);
    return Wd;
  }

  // ---------------------------------------------------------------- 2. BEAT 28-42: crack lines start on the side away from the letters; yellow "!" plate; tag "להיזהר"
  function s2(dur) {
    const Wd = kWf(); const S = mkBase(Wd, 0);
    const LS = new THREE.Group(); Wd.add(LS); const D = mkDemo(Wd, 0, LS, DX);
    const cr = mkCrack(D.E, line(zig), .022);
    const BS = new THREE.Group(); Wd.add(BS); const BG = mkBang(BS, 2.32, .05);
    const tN = tag(Wd, 'להיזהר', 'orange', .62);
    Wd.on(t => {
      cr(P(1.6, 8, t));
      const tap = t > 1.4 && t < 8.5 ? Math.max(0, Math.sin(t * 5)) : 0; D.E.rotation.z = -.035 * tap;
      const bp = popE(P(2.0, 2.8, t)); BG.visible = bp > .02; BG.scale.setScalar(Math.max(.02, bp * (1 + .08 * Math.sin(t * 6))));
      tN.set([1.5, 1.25, .2], popE(P(3.0, 3.8, t)), .03 * Math.sin(t * 3));
      S.faces(t, { talk: .6 * talkAmt(t, 41), smile: 0, look: [.8, -.2], surprise: t < 3 ? .5 : 0 }, { talk: .3 * talkAmt(t, 17), smile: .1, look: [.8, -.2] });
    });
    Wd.mustSee = [{ g: D.g, name: 'demo egg with cracks', from: 1.8, to: 14, minW: .12 }, { g: BS, name: 'warning plate', from: 2.8, to: 14, minW: .04 }];
    Wd.heroes = [S.EG, S.CP]; Wd.center = [0, 0]; Wd.occ = [tN.g]; Wd.fixed = [S.sign, D.g, BS];
    Wd.cam = shots([4.6, 4.7, 4.7], 4.3, 4.1, 3.8, .4, 9);
    return Wd;
  }

  // ---------------------------------------------------------------- 3. BEAT 42-56 (good): the cracks grow around, the letters stay whole inside a gold ring; check; tag "האותיות שלמות"
  function s3(dur) {
    const Wd = kWf(); const S = mkBase(Wd, 0);
    const LS = new THREE.Group(); Wd.add(LS); const D = mkDemo(Wd, 0, LS, DX);
    mkCrack(D.E, line(zig), .022)(1);
    const crs = around.map(a => mkCrack(D.E, line(a), .02));
    const ring = new THREE.Mesh(new THREE.TorusGeometry(.2, .018, 8, 40), new THREE.MeshBasicMaterial({ color: 0xe8a800 }));
    const RG = new THREE.Group(); D.E.add(RG); const gh = texPlane(.62, .34, () => {}, { cw: 64 }); gh.position.set(0, 0, DC + .004); RG.add(gh); ring.position.set(0, 0, DC + .025); RG.add(ring);
    const chk = mark3d(Wd, 'check', .5), sk = shock(Wd, 0x6dff9a);
    const tN = tag(Wd, 'האותיות שלמות', 'green', .72);
    const AT = [2.2, .9, .2];
    Wd.on(t => {
      crs.forEach((c, i) => c(P(.8 + i * 1.2, 4.5 + i * 1.8, t)));
      const rk = popE(P(1.8, 2.6, t)), pu = 1 + .06 * Math.sin(t * 4); ring.visible = rk > .02; ring.scale.set(1.5 * rk * pu, .8 * rk * pu, 1);
      const cr = markSet(Wd, chk, AT, popE(P(2.6, 3.3, t)) * .6, .04 * Math.sin(t * 3));
      sk.set([cr.p[0], cr.p[1], cr.p[2] - .2], P(2.6, 3.2, t), 1.0);
      tN.set([1.2, 1.3, .2], popE(P(3.4, 4.2, t)), 0);
      const good = sm(P(2.6, 3.6, t));
      S.faces(t, { talk: .6 * talkAmt(t, 41), smile: .2 + .8 * good, look: [.8, -.2] }, { talk: .2 * talkAmt(t, 17), smile: .2 + .8 * good, look: [.8, -.2] });
    });
    Wd.mustSee = [{ g: D.g, name: 'whole letters', from: .5, to: 14, minW: .12 }, { g: RG, name: 'gold ring', from: 2.8, to: 14, minW: .08 }];
    Wd.heroes = [S.EG, S.CP]; Wd.center = [0, 0]; Wd.occ = [tN.g, chk.g]; Wd.fixed = [S.sign, D.g];
    Wd.cam = shots([4.6, 4.7, 4.7], 4.3, 4.1, 3.8, .4, 13);
    return Wd;
  }

  // ---------------------------------------------------------------- 4. BEAT 56-72 (16 s, bad): a crack goes THROUGH the letters, they split; barrier drops; red cross; tag "מחיקה"
  function s4(dur) {
    const Wd = kWf(); const S = mkBase(Wd, 0);
    const LS = new THREE.Group(); Wd.add(LS); const D = mkDemo(Wd, 0, LS, DX);
    const pts = [[.05, .93], [-.08, .55], [.07, .25], [-.07, -.05], [.06, -.35], [-.05, -.65], [.02, -.93]].map(p => { const v = surf(p[0], p[1]); v.z = Math.max(v.z, DC + .03); return v; });
    const crk = mkCrack(D.E, pts, .028);
    const BS = new THREE.Group(); Wd.add(BS); ghost(BS, 2.3, .4, .42, .28, .4); const bar = mkBar(BS, 2.3, .05);
    const cx = mark3d(Wd, 'cross', .45), sk = shock(Wd, 0xff4040);
    const tN = tag(Wd, 'מחיקה', 'orange', .62);
    const XC = [2.2, 1.0, .2];
    Wd.on(t => {
      crk(P(1.0, 3.0, t));
      D.split(sm(P(2.6, 4.2, t)) * (1 + (t > 5 ? .12 * Math.sin(t * 2.5) : 0)));
      bar(P(3.2, 4.0, t));
      const cr = markSet(Wd, cx, XC, popE(P(3.4, 4.2, t)) * .6, .04 * Math.sin(t * 3));
      sk.set([cr.p[0], cr.p[1], cr.p[2] - .2], P(3.4, 4.0, t), 1.0);
      tN.set([1.2, 1.3, .2], popE(P(4.2, 5.0, t)), 0);
      const bad = t > 2.8 ? 1 : 0;
      S.faces(t, { talk: .6 * talkAmt(t, 41), smile: bad ? -.6 : .1, look: [.8, -.2], surprise: bad }, { talk: .3 * talkAmt(t, 17), smile: bad ? -.6 : .1, look: [.8, -.2], surprise: bad });
    });
    Wd.mustSee = [{ g: D.g, name: 'split letters', from: 3.0, to: 16, minW: .12 }, { g: BS, name: 'barrier', from: 4.2, to: 16, minW: .03 }];
    Wd.heroes = [S.EG, S.CP]; Wd.center = [0, 0]; Wd.occ = [tN.g, cx.g]; Wd.fixed = [S.sign, D.g, BS];
    Wd.cam = shots([5.0, 5.5, 5.5], 4.5, 4.3, 4.0, .7, 17);
    return Wd;
  }

  // ---------------------------------------------------------------- 5. BEAT 72-86 (bad): the eraser approaches the letters and is stopped by the barrier; wall word "מוחק"; red cross
  function s5(dur) {
    const Wd = kWf(); const S = mkBase(Wd, 0);
    const LS = new THREE.Group(); Wd.add(LS); const D = mkDemo(Wd, 0, LS, DX);
    const ES = new THREE.Group(); Wd.add(ES); ghost(ES, 2.55, .35, .4, .8, .5); const er = mkEraser(ES);
    const bar = mkBar(ES, 2.25, .05);
    const WS = new THREE.Group(); Wd.add(WS); wallPlate(WS, 0, .8, 2.0, .98, 1.42);
    const wc = texPlane(.86, .34, paint('#fbfbfb'), { cw: 256 }); wc.position.set(1.4, 1.2, WZ); WS.add(wc);
    const wt = texPlane(.74, .28, drawText('מוחק', '#a01020'), { cw: 384 }); wt.position.set(1.4, 1.2, WZ + .02); WS.add(wt);
    const cx = mark3d(Wd, 'cross', .45), sk = shock(Wd, 0xff4040);
    const XC = [2.3, 1.0, .2];
    Wd.on(t => {
      bar(P(1.4, 2.2, t));
      const k = ((t - 2.4) % 3.2 + 3.2) % 3.2, push = t > 2.4 ? Math.sin(PI * Math.min(1, k / 1.6)) : 0;
      const x = t < 2.4 ? lerp(3.0, 2.72, sm(P(.3, 2.4, t))) : 2.72 - .18 * push;
      er.position.set(x, .4 + .02 * Math.sin(t * 5), .15); er.rotation.z = .18 + .12 * push;
      const cr = markSet(Wd, cx, XC, popE(P(2.8, 3.6, t)) * .6, .04 * Math.sin(t * 3));
      sk.set([cr.p[0], cr.p[1], cr.p[2] - .2], P(2.8, 3.4, t), 1.0);
      const bad = t > 2.8 ? 1 : 0;
      S.faces(t, { talk: .6 * talkAmt(t, 41), smile: bad ? -.6 : 0, look: [.8, .1], surprise: bad }, { talk: .3 * talkAmt(t, 17), smile: bad ? -.6 : 0, look: [.8, .1], surprise: bad });
    });
    Wd.mustSee = [{ g: ES, name: 'eraser and barrier', from: 2.3, to: 14, minW: .1 }, { g: WS, name: 'wall word', from: .5, to: 14, minW: .1 }, { g: D.g, name: 'demo egg letters', from: .5, to: 14, minW: .12 }];
    Wd.heroes = [S.EG, S.CP]; Wd.center = [0, 0]; Wd.occ = [cx.g]; Wd.fixed = [S.sign, D.g, ES, WS];
    Wd.cam = shots([4.6, 4.7, 4.7], 4.6, 4.4, 4.2, .85, 21);
    return Wd;
  }

  // ---------------------------------------------------------------- 6. BEAT 86-100 (bad): a round flat cake with icing letters on the Shabbat table; a crack through them; barrier; red cross; tag "עוגה"
  function s6(dur) {
    const Wd = kWf(); const S = mkBase(Wd, 0);
    const LS = new THREE.Group(); Wd.add(LS); ghost(LS, 1.45, .5, .44, .84, .36); const K6 = mkCake(LS, 1.45);
    const V = (x, y) => new THREE.Vector3(x, y, .432);
    const crk = mkCrack(K6.g, [V(.03, .63), V(-.04, .56), V(.04, .5), V(-.03, .44), V(.04, .39), V(0, .34)], .024);
    const BS = new THREE.Group(); Wd.add(BS); ghost(BS, 2.28, .4, .52, .28, .4); const bar = mkBar(BS, 2.28, .15);
    const cx = mark3d(Wd, 'cross', .45), sk = shock(Wd, 0xff4040);
    const tN = tag(Wd, 'עוגה', 'orange', .62);
    const XC = [2.3, 1.0, .2];
    Wd.on(t => {
      crk(P(1.0, 2.8, t));
      K6.split(sm(P(2.4, 3.8, t)) * (1 + (t > 5 ? .15 * Math.sin(t * 2.5) : 0)));
      bar(P(2.8, 3.6, t));
      const cr = markSet(Wd, cx, XC, popE(P(3.0, 3.8, t)) * .6, .04 * Math.sin(t * 3));
      sk.set([cr.p[0], cr.p[1], cr.p[2] - .2], P(3.0, 3.6, t), 1.0);
      tN.set([1.4, 1.25, .2], popE(P(3.8, 4.6, t)), 0);
      const bad = t > 2.6 ? 1 : 0;
      S.faces(t, { talk: .6 * talkAmt(t, 41), smile: bad ? -.6 : .2, look: [.8, -.1], surprise: bad }, { talk: .3 * talkAmt(t, 17), smile: bad ? -.6 : .2, look: [.8, -.1], surprise: bad });
    });
    Wd.mustSee = [{ g: LS, name: 'cake with letters', from: .5, to: 14, minW: .14 }, { g: BS, name: 'barrier', from: 3.8, to: 14, minW: .03 }];
    Wd.heroes = [S.EG, S.CP]; Wd.center = [0, 0]; Wd.occ = [tN.g, cx.g]; Wd.fixed = [S.sign, LS, BS];
    Wd.cam = shots([4.6, 4.7, 4.7], 4.5, 4.3, 4.0, .7, 25);
    return Wd;
  }

  // ---------------------------------------------------------------- ANSWER 100-120: egg and cup smiling, the demo egg with whole letters; slow crane; no cross, no check
  function answerBg(dur) {
    const LIFT = 1.2;
    const Wd = kWf(); const S = mkBase(Wd, LIFT, { ex: -1.7, cx: .55, sx: -.1, sy: .9 });
    const LS = new THREE.Group(); Wd.add(LS); const D = mkDemo(Wd, LIFT, LS, 1.6);
    Wd.on(t => {
      D.glow.material.opacity = .3 + .2 * Math.sin(t * 2);
      D.E.rotation.z = .05 * Math.sin(t * 1.4);
      S.EG.rotation.z = .035 * Math.sin(t * 1.8);
      S.faces(t, { talk: .25 * talkAmt(t, 41), smile: 1, look: [.3, 0] }, { talk: .25 * talkAmt(t, 62), smile: 1, look: [-.3, 0] });
    });
    Wd.heroes = [S.EG, S.CP]; Wd.center = [0, 0]; Wd.occ = []; Wd.mustSee = [{ g: D.g, name: 'demo egg whole letters', from: 1, to: 20, minW: .08 }]; Wd.ansD = 6.4;
    Wd.camAns = cuts([[20, HH(crane([0, 1.6, -1.0], { dur: 20, dist0: 5.2, dist1: 4.8, h0: .3, h1: .5, a0: 8, a1: -6, fov0: 42, fov1: 42, ease: 'out' }), 28)]]);
    return Wd;
  }

  return { hook, scenes: [s1, s2, s3, s4, s5, s6], answer: answerBg };
};

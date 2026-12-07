// shabbat-g53 story (07/12/2026) - the rubbish bin on Shabbat (section C of storyboards_v35.md). Objects only, no human figures.
// Built from shabbat-g52 (frame-fit block, tags, faces, camera helpers). Heroes: the green pedal BIN (moves) and the silver KIDDUSH CUP, side by side on the floor, 1.5 apart.
// Set: back wall with the sign "שבת", a dark doorway far LEFT (the way out), a Shabbat table far RIGHT (cloth, two plates, covered challah). Padlocks and drops land on the FLOOR beside the bin.
window.STORY = function (K) {
  const { THREE, box, cyl, ball, mkWorld, cuts, pullOut, truck, crane, insert, handheld, punch, pushIn, face, talkAmt,
          mark3d, shock, popE, ease, prog, lerp, texPlane, bill, fitText, FONT, glowAt, arcPt } = K;
  const PI = Math.PI, sm = ease.sm, P = (a, b, t) => prog(t, a, b);
  const HH = (c, sd) => handheld(c, .03, sd);
  const cl = (x, a, b) => Math.min(b, Math.max(a, x));
  const BX0 = 0, CX0 = 1.5, HZ = -.5;                // bin home x, cup x (1.5 apart), hero depth
  const WZ = -1.87, WP = -1.885;                     // wall plates: texts just in front of the wall (face at -1.9); backing plates 0.015 in front, wall material, no outline
  const BS = 1.25, CS = 1.35;                        // hero scales (bin, cup)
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
  // the set: wall, floor, doorway (far left), Shabbat table (far right), sign, the BIN and the CUP. L = lift of every prop (0 normally, 1.0 in the answer)
  function mkBase(Wd, L, o) {
    o = o || {}; L = L || 0;
    const add = (m, p) => { if (p) m.position.set(p[0], p[1], p[2]); Wd.add(m); return m; };
    add(box(14, 6, .3, WALLC), [0, 3, -2.05]);
    add(box(14, .12, 6, 0x9a6a3a), [0, -.06, .5]);
    if (L > 0) add(box(8.4, L, 1.7, WOOD), [.2, L / 2, HZ - .1]);
    // doorway: dark opening, two posts, lintel, threshold
    const DR = new THREE.Group(); DR.position.set(-2.75, L, 0); Wd.add(DR);
    DR.add(box(1.0, 1.9, .02, 0x2a2018, { ink: false, pos: [0, .95, -1.88] }));
    DR.add(box(.12, 2.0, .16, DWOOD, { pos: [-.56, 1.0, -1.82] })); DR.add(box(.12, 2.0, .16, DWOOD, { pos: [.56, 1.0, -1.82] }));
    DR.add(box(1.24, .12, .16, DWOOD, { pos: [0, 1.96, -1.82] })); DR.add(box(1.4, .04, .3, 0xb89a6a, { pos: [0, .02, -1.72] }));
    // Shabbat table: wooden body, white cloth with front drape, two plates, covered challah (board, cover, step, gold trim)
    const TB = new THREE.Group(); TB.position.set(3.2, L, -1.2); Wd.add(TB);
    TB.add(box(2.0, .46, .86, DWOOD, { pos: [0, .23, 0] }));
    TB.add(box(2.1, .05, .96, WHITE, { pos: [0, .49, 0] })); TB.add(box(2.1, .34, .04, WHITE, { pos: [0, .3, .49] }));
    TB.add(cyl(.2, .2, .03, 0xdce6f5, { pos: [-.5, .54, .08] })); TB.add(cyl(.13, .13, .035, WHITE, { pos: [-.5, .545, .08] }));
    TB.add(cyl(.2, .2, .03, 0xdce6f5, { pos: [-.05, .54, .08] })); TB.add(cyl(.13, .13, .035, WHITE, { pos: [-.05, .545, .08] }));
    TB.add(box(.8, .03, .4, WOOD, { pos: [.55, .535, -.05] }));
    TB.add(box(.74, .15, .34, 0x2f4aa0, { pos: [.55, .62, -.05] })); TB.add(box(.5, .06, .26, 0x3d5cc0, { pos: [.55, .72, -.05] }));
    TB.add(box(.76, .03, .05, GOLD, { pos: [.55, .7, .1] })); TB.add(box(.03, .15, .36, GOLD, { pos: [.19, .62, -.05] })); TB.add(box(.03, .15, .36, GOLD, { pos: [.91, .62, -.05] }));
    // the sign
    const sign = texPlane(.5, .16, drawText('שבת', INK), { cw: 320 }); sign.position.set(o.sx === undefined ? 1.5 : o.sx, L + (o.sy === undefined ? .85 : o.sy), WZ + .03); Wd.add(sign);
    // hero 1: the green pedal bin (body, black bag rim, lid on a back hinge, pedal + base block); face on the front
    const bx = o.bx === undefined ? BX0 : o.bx, bz = o.bz === undefined ? HZ : o.bz;
    const BN = new THREE.Group(); BN.position.set(bx, L, bz); BN.scale.setScalar(BS); Wd.add(BN);
    BN.add(cyl(.31, .26, .7, BING, { pos: [0, .38, 0] }));
    BN.add(cyl(.32, .32, .05, BLK, { pos: [0, .74, 0] }));
    const LID = new THREE.Group(); LID.position.set(0, .79, -.3); BN.add(LID);
    LID.add(cyl(.345, .345, .06, DING, { pos: [0, 0, .3] })); LID.add(box(.14, .07, .07, 0x555555, { pos: [0, 0, 0] }));
    const PED = new THREE.Group(); PED.position.set(0, .03, .3); BN.add(PED);
    PED.add(box(.22, .04, .16, 0x555555, { pos: [0, 0, .08] }));
    BN.add(box(.1, .08, .05, 0x777777, { pos: [0, .09, .3] }));
    const bnF = face(Wd, { w: .3, parent: BN, pos: [0, .42, .3], seed: 41 });
    // hero 2: the silver kiddush cup
    const cx0 = o.cx === undefined ? CX0 : o.cx;
    const CP = new THREE.Group(); CP.position.set(cx0, L, HZ); CP.scale.setScalar(CS); Wd.add(CP);
    CP.add(cyl(.17, .17, .04, SILV, { pos: [0, .02, 0] }));
    CP.add(cyl(.045, .055, .14, SILV, { pos: [0, .11, 0] }));
    CP.add(cyl(.22, .15, .22, SILV, { pos: [0, .29, 0] }));
    CP.add(cyl(.23, .23, .025, 0xc9ced8, { pos: [0, .405, 0] }));
    CP.add(cyl(.2, .2, .01, WINE, { pos: [0, .418, 0] }));
    const cpF = face(Wd, { w: .26, parent: CP, pos: [0, .29, .2], seed: 58 });
    const S = { DR, TB, sign, BN, LID, PED, bnF, CP, cpF, L, bz };
    S.fixedFaces = (t, a, b) => { bnF.set(t, a); cpF.set(t, b); };
    return S;
  }
  // a backing plate on the wall: wall colour, 0.015 in front of the wall, no outline (the measurable plane of a mustSee group; must be the FIRST plane of the group)
  function wallPlate(par, L, x0, x1, y0, y1) {
    const m = texPlane(x1 - x0, y1 - y0, (c, W, H) => { c.fillStyle = '#f1dcb8'; c.fillRect(0, 0, W, H); }, { cw: 64 });
    m.position.set((x0 + x1) / 2, L + (y0 + y1) / 2, WP); par.add(m); return m;
  }
  // the dashed move arrow on the floor, from the bin to the doorway (x0 = shift of the whole arrow)
  function mkArrow(Wd, L, z, x0, par) {
    const g = new THREE.Group(); g.position.set(x0 || 0, L, 0); par.add(g);
    const d = [], h = [];
    for (let i = 0; i < 9; i++) { const m = box(.11, .025, .07, GREYD, { pos: [-.75 - .17 * i, .014, z] }); g.add(m); d.push(m); }
    h.push(box(.17, .025, .06, GREYD, { pos: [-2.3, .014, z + .05], rot: [0, -.6, 0] })); h.push(box(.17, .025, .06, GREYD, { pos: [-2.3, .014, z - .05], rot: [0, .6, 0] }));
    h.forEach(m => g.add(m));
    return { g, d, h, z };
  }
  // colFn(i) -> colour of dash i, brk 0..1 = the break in the middle, pop 0..1 = dashes pop in one after another
  function setArrow(A, colFn, brk, pop) {
    A.d.forEach((m, i) => {
      const s = cl(pop * 9 - i, 0, 1), jag = brk > .01 && (i === 3 || i === 5);
      m.visible = s > .02 && !(brk > .01 && i === 4); m.scale.setScalar(Math.max(.02, s));
      m.material.color.set(colFn(i));
      m.position.z = A.z + (jag ? (i === 3 ? .06 : -.06) * brk : 0); m.rotation.y = jag ? (i === 3 ? .5 : -.5) * brk : 0;
    });
    A.h.forEach(m => { m.material.color.set(colFn(8)); m.visible = pop > .98; });
  }
  // the padlock (lands on the FLOOR beside the bin) with a tether-clamp to the bin foot
  function mkPad(Wd, L, x, z, par) {
    const g = new THREE.Group(); g.position.set(x, L + 1.4, z); g.scale.setScalar(.85); g.visible = false; par.add(g);
    g.add(box(.3, .24, .14, GOLD, { pos: [0, .12, 0] }));
    g.add(box(.05, .09, .02, BLK, { pos: [0, .13, .09] }));
    const shk = new THREE.Group(); shk.position.set(.08, .24, 0); g.add(shk);
    shk.add(box(.04, .16, .04, SILV, { pos: [0, .08, 0] })); shk.add(box(.04, .16, .04, SILV, { pos: [-.16, .08, 0] })); shk.add(box(.2, .04, .04, SILV, { pos: [-.08, .17, 0] }));
    const CL = box(.2, .07, .07, SILV, { pos: [.5, L + .06, z] }); CL.visible = false; par.add(CL);
    const cap = box(.05, .13, .1, 0x777777, { pos: [.35, L + .07, z] }); cap.visible = false; par.add(cap);
    // o: y (height above floor), open 0..1, fall 0..1, clamp 0..1, bx (bin x), vis
    const set = o => {
      const vis = o.vis !== false; g.visible = vis; if (!vis) { CL.visible = false; cap.visible = false; return; }
      const fall = o.fall || 0, open = o.open || 0, bx = o.bx || 0;
      g.position.y = L + (o.y || 0) + .15 * .85 * fall; g.rotation.z = -PI / 2 * fall;
      shk.position.y = .24 + .07 * open; shk.rotation.z = .9 * open;
      const l = bx + .33, r = x - .11, k = o.clamp || 0; CL.visible = k > .02; cap.visible = k > .02;
      CL.position.x = (l + r) / 2; CL.scale.x = Math.max(.01, (r - l) / .2) * k; cap.position.x = l;
    };
    return { g, set, CL, cap };
  }
  // wall meter "ריח": backing plate (wall material), dial, five coloured ticks, needle, cap, label
  function mkMeter(Wd, L, x, y, par, pw) {
    const g = new THREE.Group(); par.add(g);
    wallPlate(g, L, x - pw / 2, x + pw / 2, y - .37, y + .37);
    const disc = cyl(.34, .34, .03, 0xfbfbfb, { pos: [x, L + y, -1.85] }); disc.rotation.x = PI / 2; g.add(disc);
    [160, 125, 90, 55, 20].forEach((a, i) => { const r = a * PI / 180; g.add(box(.09, .035, .02, [GRN, 0x9acd4a, GOLD, 0xf08a30, RED][i], { pos: [x + .26 * Math.cos(r), L + y + .26 * Math.sin(r), -1.83], rot: [0, 0, r] })); });
    const ndl = new THREE.Group(); ndl.position.set(x, L + y, -1.81); g.add(ndl);
    ndl.add(box(.26, .035, .025, RED, { pos: [.13, 0, 0] }));
    g.add(ball(.045, 0x333333, { pos: [x, L + y, -1.8] }));
    const lb = texPlane(.4, .15, drawText('ריח', INK), { cw: 256 }); lb.position.set(x, L + y - .16, -1.83); g.add(lb);
    return { g, ndl, set: a => { ndl.rotation.z = a * PI / 180; } };
  }
  // smell ribbons: three wavy green ribbons of small segments rising from the lid edge (to the LEFT of the bin, never above its face)
  function mkRibbons(Wd, L, par) {
    const g = new THREE.Group(); par.add(g); const segs = [];
    for (let r = 0; r < 3; r++) { const row = []; for (let i = 0; i < 9; i++) { const m = box(.055, .16, .02, [0x58c24a, 0x7bd85a, 0x3fae52][r], { ink: false }); g.add(m); row.push(m); } segs.push(row); }
    const upd = (t, bx, k) => segs.forEach((row, r) => row.forEach((m, i) => {
      const s = i / 8, ph = 7 * s - t * 3.2 + r * 2.1;
      m.position.set(bx - .55 - r * .1 - .4 * s + .09 * Math.sin(ph), L + 1.0 + 1.0 * s + .06 * r, HZ + .05);
      m.visible = k > s + .02; m.scale.setScalar(Math.max(.3, 1 - .5 * s));
      m.rotation.z = -Math.atan(.09 * 7 * Math.cos(ph) - .4);
    }));
    return { g, upd };
  }
  // pale sight cone on the floor from the table to the bin + dots that travel along it
  function mkCone(Wd, L, par, bx, bz) {
    const g = new THREE.Group(); g.position.y = L + .012; par.add(g);
    const plate = wallPlate(g, -.012, 1.2, 2.7, .7, 1.25);
    const sh = new THREE.Shape(); sh.moveTo(2.15, .7); sh.lineTo(bx + .45, -(bz + .4)); sh.lineTo(bx + .45, -(bz - .4)); sh.lineTo(2.15, .7);
    const mat = new THREE.MeshBasicMaterial({ color: 0xfff0a0, transparent: true, opacity: .3, side: THREE.DoubleSide, depthWrite: false });
    const mesh = new THREE.Mesh(new THREE.ShapeGeometry(sh), mat); mesh.rotation.x = -PI / 2; g.add(mesh);
    const dots = []; for (let i = 0; i < 8; i++) { const m = box(.08, .02, .08, 0xffd24a, { ink: false }); g.add(m); dots.push(m); }
    const upd = (t, op, flash) => {
      mat.opacity = op * (1 - .35 * flash + .35 * flash * Math.sin(t * 7)); g.visible = op > .01;
      dots.forEach((m, i) => { const u = (t * .5 + i / 8) % 1; m.position.set(2.15 + (bx + .45 - 2.15) * u, .005, -.7 + (bz + .7) * u); m.visible = flash > .01; m.scale.setScalar(.6 + .8 * Math.sin(u * PI)); });
    };
    return { g, upd, plate };
  }
  // small orange "!" plate on the floor (border, plate, two feet, "!" on its own plane)
  function mkBang(Wd, L, par, x, z) {
    const g = new THREE.Group(); g.position.set(x, L, z); g.visible = false; par.add(g);
    g.add(box(.26, .32, .03, DORG, { pos: [0, .19, -.012] })); g.add(box(.22, .28, .03, ORG, { pos: [0, .19, .012] }));
    g.add(box(.05, .06, .12, DORG, { pos: [-.08, .03, 0] })); g.add(box(.05, .06, .12, DORG, { pos: [.08, .03, 0] }));
    const bp = texPlane(.2, .24, drawWhite('!'), { cw: 128 }); bp.position.set(0, .19, .03); g.add(bp);
    return g;
  }
  // beat 1: the round grey stamp "מוקצה" that presses onto its wall plate
  function mkStamp(Wd, L, par, x, y) {
    const g = new THREE.Group(); par.add(g);
    wallPlate(g, L, x - .65, x + .65, y - .4, y + .4);
    const stp = new THREE.Group(); stp.position.set(x, L + y, -1.0); stp.visible = false; g.add(stp);
    const d1 = cyl(.36, .36, .06, 0x8a8a8a); d1.rotation.x = PI / 2; stp.add(d1);
    const d2 = cyl(.4, .4, .03, 0x6a6a6a, { pos: [0, 0, -.02] }); d2.rotation.x = PI / 2; stp.add(d2);
    const d3 = cyl(.3, .3, .065, 0x7a7a7a); d3.rotation.x = PI / 2; stp.add(d3);
    const tx = texPlane(.6, .22, drawWhite('מוקצה'), { cw: 384 }); tx.position.set(0, 0, .045); stp.add(tx);
    const ring = cyl(.4, .4, .01, 0xffffff, { ink: false, pos: [x, L + y, WP + .02] }); ring.rotation.x = PI / 2; ring.material.transparent = true; ring.visible = false; g.add(ring);
    return { g, stp, ring };
  }
  // beat 5: wall diagram  bin icon  =  pot icon + word "גרף" (RTL: the bin icon is on the RIGHT)
  function mkGraf(Wd, L, par, ox, oy) {
    const g = new THREE.Group(); g.position.set(ox || 0, L + (oy || 0), 0); par.add(g);
    const cx = 1.1, cy = 1.3;
    wallPlate(g, L, cx - 1.05, cx + 1.05, cy - .4, cy + .4);
    const bi = new THREE.Group(); bi.position.set(cx + .55, cy + .05, -1.84); bi.scale.setScalar(.01); g.add(bi);
    bi.add(box(.26, .32, .03, BING)); bi.add(box(.34, .06, .04, DING, { pos: [0, .2, .005] }));
    bi.add(box(.04, .22, .035, 0x58c24a, { pos: [-.06, -.02, .01] })); bi.add(box(.04, .22, .035, 0x58c24a, { pos: [.06, -.02, .01] })); bi.add(box(.12, .03, .05, 0x555555, { pos: [0, -.18, .03] }));
    const eq = new THREE.Group(); eq.position.set(cx, cy + .05, -1.84); eq.scale.set(.01, 1, 1); g.add(eq);
    eq.add(box(.3, .05, .03, 0x333333, { pos: [0, .06, 0] })); eq.add(box(.3, .05, .03, 0x333333, { pos: [0, -.06, 0] }));
    const pot = new THREE.Group(); pot.position.set(cx - .55, cy + .05, -1.84); pot.scale.setScalar(.01); g.add(pot);
    pot.add(cyl(.15, .12, .22, 0x7a8aa8, { pos: [0, 0, 0] })); pot.add(cyl(.17, .17, .04, 0x5a6a88, { pos: [0, .12, 0] }));
    pot.add(box(.2, .045, .04, 0x5a6a88, { pos: [.25, .04, 0] })); pot.add(box(.06, .05, .05, 0x5a6a88, { pos: [-.09, -.13, 0] })); pot.add(box(.06, .05, .05, 0x5a6a88, { pos: [.09, -.13, 0] }));
    pot.rotation.x = -.25;
    const word = new THREE.Group(); word.position.set(cx - .55, cy - .26, -1.84); word.scale.setScalar(.01); g.add(word);
    word.add(box(.6, .26, .012, WHITE)); const wt = texPlane(.5, .2, drawText('גרף', INK), { cw: 256 }); wt.position.set(0, 0, .01); word.add(wt);
    const ul = new THREE.Group(); ul.position.set(cx + .9, cy - .37, -1.84); ul.scale.set(.01, 1, 1); g.add(ul);
    ul.add(box(1.8, .04, .02, GOLD, { pos: [-.9, 0, 0] }));
    return { g, bi, eq, pot, word, ul };
  }

  // ---------------------------------------------------------------- shared helpers for the beats
  const markPlace = (Wd, ck, sk, anchor, t0, t1) => {};   // (kept for clarity; marks are placed inline with markSet)
  const bz0 = HZ;

  // ---------------------------------------------------------------- 0. HOOK 0-14
  function hook(dur) {
    const Wd = kWf(); const S = mkBase(Wd, 0);
    const LS = new THREE.Group(); Wd.add(LS);
    const A = mkArrow(Wd, 0, HZ, 0, LS);
    const qT = tag(Wd, '?', 'grey', .8);
    Wd.on(t => {
      S.PED.rotation.x = .3 * Math.max(0, Math.sin(t * 3));
      S.LID.rotation.x = -.14 * Math.max(0, Math.sin(t * 3 - .4));
      setArrow(A, i => ((t * 3 - i * .6) % 3 < 1 ? 0xe4e4e4 : GREYD), 0, P(2.5, 4.5, t));
      S.sign.visible = t > 1.0; S.sign.material.color.setScalar(.45 + .55 * sm(P(6, 8, t)));
      S.BN.rotation.z = .025 * Math.sin(t * 2);
      S.fixedFaces(t, { talk: t > 4 ? .3 * talkAmt(t, 41) : 0, smile: .1, look: [-.5, .1] }, { talk: t > 2 ? .35 * talkAmt(t, 17) : 0, smile: .2, look: [-.8, 0] });
      qT.set(TAGL, popE(P(9.5, 10.5, t)) * .9, .05 * Math.sin(t * 4));
    });
    Wd.heroes = [S.BN, S.CP]; Wd.mustSee = []; Wd.fixed = [S.sign]; Wd.center = [0, 0]; Wd.occ = [qT.g]; Wd.qPos = [.75, -.3]; Wd.qSize = .9;
    const TH = [.05, .75, -.5];
    Wd.cam = cuts([
      [1.3, HH(pullOut([0, .1, -.04], { dur: 1.3, dist0: .9, dist1: 2.0, h0: .15, h1: .4, a0: -10, a1: 8, fov0: 30, fov1: 38 }), 1)],
      [5.2, HH(punch(truck(TH, { dur: 5.2, dist0: 4.6, dist1: 4.4, h0: .8, h1: .7, a0: -3, a1: 3, fov0: 42, fov1: 42 }), [2.4]), 2)],
      [7.5, HH(pullOut(TH, { dur: 7.5, dist0: 4.3, dist1: 4.8, h0: .8, h1: 1.0, a0: 3, a1: -3, fov0: 42, fov1: 42 }), 3)]
    ]);
    return Wd;
  }

  // ---------------------------------------------------------------- 1. BEAT 14-28 (bad): the stamp presses onto the wall plate; thud; lid shivers; red cross; label "מוקצה"
  function s1(dur) {
    const Wd = kWf(); const S = mkBase(Wd, 0);
    const SG = new THREE.Group(); Wd.add(SG); const st = mkStamp(Wd, 0, SG, -1.3, 1.0);
    const cx = mark3d(Wd, 'cross', .45), sk = shock(Wd, 0xff4040);
    const lbl = tag(Wd, 'מוקצה', 'grey', .6);
    const XC = [-.95, .5, .2];
    Wd.on(t => {
      const p = P(.7, 2.0, t); st.stp.visible = t > .6;
      st.stp.position.z = lerp(-1.0, -1.82, ease.in(p)); st.stp.scale.setScalar(lerp(1.35, 1, p)); st.stp.rotation.z = (1 - p) * .5 + (t > 2 ? .03 * Math.sin(t * 2.2) : 0);
      const th = t > 2 ? Math.exp(-(t - 2) * 5) : 0; st.stp.position.x = -1.3 + .03 * th * Math.sin(t * 40);
      const rk = P(2.0, 3.2, t); st.ring.visible = rk > 0 && rk < 1; st.ring.scale.set(1 + 1.4 * rk, 1, 1 + 1.4 * rk); st.ring.material.opacity = .7 * (1 - rk);
      const sv = t > 2 ? Math.exp(-((t - 2) % 4.5) * 1.6) : 0; S.LID.rotation.x = -.16 * sv * Math.abs(Math.sin(t * 14));
      S.BN.rotation.z = .02 * Math.sin(t * 2);
      const cr = markSet(Wd, cx, XC, popE(P(2.3, 3.1, t)) * .6, .04 * Math.sin(t * 3));
      sk.set([cr.p[0], cr.p[1], cr.p[2] - .2], P(2.3, 2.9, t), 1.0);
      lbl.set(Wd.camObj ? belowOf(Wd, cr.p, .5 * cr.s + .38) : XC, popE(P(2.8, 3.6, t)), 0);
      const bad = t > 2.3 ? 1 : 0;
      S.fixedFaces(t, { talk: t > .5 ? .8 * talkAmt(t, 41) : 0, smile: bad ? -.6 : .1, look: [-.5, .2], surprise: bad }, { talk: .3 * talkAmt(t, 17), smile: bad ? -.6 : .1, look: [-.5, 0], surprise: bad });
    });
    Wd.mustSee = [{ g: SG, name: 'stamp plate', from: 2.4, to: 14, minW: .1 }];
    Wd.heroes = [S.BN, S.CP]; Wd.center = [0, 0]; Wd.occ = [lbl.g, cx.g]; Wd.fixed = [S.sign, SG];
    Wd.cam = cuts([
      [4.6, HH(punch(truck([-.05, .75, -.6], { dur: 4.6, dist0: 4.7, dist1: 4.5, h0: .9, h1: .8, a0: -3, a1: 3, fov0: 42, fov1: 42 }), [2.1]), 1)],
      [4.9, HH(pushIn([-.05, .6, -.8], { dur: 4.9, dist0: 4.2, dist1: 3.8, h0: 1.0, h1: .9, a0: 3, a1: -2, fov0: 42, fov1: 42 }), 2)],
      [4.5, HH(punch(insert([-.05, .6, -.7], { dur: 4.5, dist0: 3.7, dist1: 3.5, h0: .7, h1: .6, a0: -3, a1: 2, fov0: 40, fov1: 40 }), [1.5]), 3)]
    ]);
    return Wd;
  }

  // ---------------------------------------------------------------- 2. BEAT 28-42 (bad): the move arrow lights red and breaks; the padlock drops on the FLOOR beside the bin and clamps its foot; the bin tries to slide; red cross; label "אסור לטלטל"
  function s2(dur) {
    const Wd = kWf(); const S = mkBase(Wd, 0);
    const LS = new THREE.Group(); Wd.add(LS); const lp = wallPlate(LS, 0, -2.0, -.8, .55, 1.1);
    const A = mkArrow(Wd, 0, HZ, 0, LS), PD = mkPad(Wd, 0, .72, HZ, LS);
    const fl = ball(.08, RED, { ink: false, pos: [-1.43, .1, HZ] }); fl.visible = false; LS.add(fl);
    const cx = mark3d(Wd, 'cross', .45), sk = shock(Wd, 0xff4040);
    const lbl = tag(Wd, 'אסור לטלטל', 'orange', .6);
    const XC = [-.95, .6, .2];
    Wd.on(t => {
      setArrow(A, i => (t > 1.8 + i * .17 && i <= 5 ? RED : GREYD), sm(P(3.0, 3.5, t)), P(.2, 1.6, t));
      fl.visible = t > 3.0 && t < 3.7; fl.scale.setScalar(1 + 2 * P(3.0, 3.7, t));
      const dp = ease.in(P(3.0, 3.9, t)), bn = t > 3.9 ? .06 * Math.exp(-(t - 3.9) * 6) * Math.abs(Math.sin((t - 3.9) * 14)) : 0;
      const k = ((t - 5.2) % 3.0 + 3.0) % 3.0, tr = t > 5.2 && k < 1.2 ? Math.sin(PI * k / 1.2) : 0;
      const bx = BX0 - .22 * tr + (t > 3.9 && t < 4.6 ? .015 * Math.sin(t * 40) : 0);
      S.BN.position.x = bx; S.BN.rotation.z = .08 * tr * Math.sin(t * 25) * .3 - .05 * tr;
      S.LID.rotation.x = -.12 * tr;
      PD.set({ vis: t > 2.9, y: lerp(1.4, 0, dp) + bn, clamp: sm(P(3.9, 4.5, t)), bx });
      const cr = markSet(Wd, cx, XC, popE(P(3.6, 4.4, t)) * .6, .04 * Math.sin(t * 3));
      sk.set([cr.p[0], cr.p[1], cr.p[2] - .2], P(3.6, 4.2, t), 1.0);
      lbl.set(Wd.camObj ? belowOf(Wd, cr.p, .5 * cr.s + .38) : XC, popE(P(4.0, 4.8, t)), 0);
      const bad = t > 3.6 ? 1 : 0;
      S.fixedFaces(t, { talk: .5 * talkAmt(t, 41), smile: bad ? -.6 : 0, look: [.5, -.2], surprise: bad }, { talk: .3 * talkAmt(t, 17), smile: bad ? -.6 : 0, look: [-.5, 0], surprise: bad });
    });
    Wd.mustSee = [{ g: LS, name: 'broken move arrow and padlock', from: 4.4, to: 14, minW: .14 }];
    Wd.heroes = [S.BN, S.CP]; Wd.center = [0, 0]; Wd.occ = [lbl.g, cx.g]; Wd.fixed = [S.sign, lp];
    Wd.cam = cuts([
      [4.2, HH(truck([-.6, .6, -.5], { dur: 4.2, dist0: 4.7, dist1: 4.5, h0: .8, h1: .7, a0: -3, a1: 3, fov0: 42, fov1: 42 }), 7)],
      [5.0, HH(punch(pushIn([.15, .55, -.5], { dur: 5.0, dist0: 4.0, dist1: 3.6, h0: 1.0, h1: .9, a0: 3, a1: -2, fov0: 42, fov1: 42 }), [1.5]), 8)],
      [4.8, HH(insert([.2, .5, -.5], { dur: 4.8, dist0: 3.4, dist1: 3.2, h0: 1.1, h1: 1.0, a0: -3, a1: 2, fov0: 40, fov1: 40 }), 9)]
    ]);
    return Wd;
  }

  // ---------------------------------------------------------------- 3. BEAT 28-42 (good): smell ribbons rise from the lid edge, the meter swings up, the cup turns away, the padlock opens and falls flat, the arrow turns green, the bin slides to the doorway and back; check; tag "ריח רע"
  function s3(dur) {
    const Wd = kWf(); const S = mkBase(Wd, 0);
    const LS = new THREE.Group(); Wd.add(LS);
    const A = mkArrow(Wd, 0, HZ, 0, LS), PD = mkPad(Wd, 0, .72, HZ, LS);
    const SS = new THREE.Group(); Wd.add(SS);
    const M = mkMeter(Wd, 0, 1.0, 1.3, SS, 1.2), R = mkRibbons(Wd, 0, SS);
    const chk = mark3d(Wd, 'check', .5), sk = shock(Wd, 0x6dff9a);
    const tN = tag(Wd, 'ריח רע', 'green', .6);
    const AT = [-.95, .6, .2];
    Wd.on(t => {
      const m1 = sm(P(4.6, 7.6, t)), m2 = sm(P(8.6, 11.6, t)), bx = -1.5 * (m1 - m2), moving = (m1 > 0 && m1 < 1) || (m2 > 0 && m2 < 1) ? 1 : 0;
      S.BN.position.x = bx; S.BN.rotation.z = .04 * Math.sin(t * 8) * moving;
      R.upd(t, bx, sm(P(.3, 2.5, t)));
      M.set(lerp(160, 28, sm(P(.5, 3.2, t))) + (t > 3.2 ? 3 * Math.sin(t * 7) : 0));
      const turn = sm(P(1.2, 2.4, t)); S.CP.rotation.y = .6 * turn;
      PD.set({ y: 0, open: sm(P(2.2, 2.8, t)), fall: sm(P(2.8, 3.4, t)), clamp: 1 - sm(P(2.4, 3.0, t)), bx: 0 });
      const gr = i => (t > 3.4 + i * .1 ? GRN : (i <= 5 ? RED : GREYD));
      setArrow(A, gr, 1 - sm(P(3.6, 4.2, t)), 1);
      const cr = markSet(Wd, chk, AT, popE(P(3.8, 4.5, t)) * .6, .04 * Math.sin(t * 3));
      sk.set([cr.p[0], cr.p[1], cr.p[2] - .2], P(3.8, 4.4, t), 1.0);
      tN.set(Wd.camObj ? belowOf(Wd, cr.p, .31 * cr.s + .2) : AT, popE(P(4.2, 5.0, t)), 0);
      const good = sm(P(3.8, 4.8, t));
      S.fixedFaces(t, { talk: .6 * talkAmt(t, 41), smile: .2 + .8 * good, look: m2 > .01 || m1 >= 1 ? [.5, 0] : [-.5, 0] }, { talk: .2 * talkAmt(t, 17), smile: -.6 * turn + .2 * (1 - turn), look: [.8 * turn - .3 * (1 - turn), 0] });
    });
    Wd.mustSee = [{ g: SS, name: 'smell ribbons and meter', from: 1.2, to: 14, minW: .14 }];
    Wd.heroes = [S.BN, S.CP]; Wd.center = [0, 0]; Wd.occ = [tN.g, chk.g]; Wd.fixed = [S.sign, M.g];
    Wd.cam = cuts([
      [4.5, HH(punch(truck([-.05, .7, -.5], { dur: 4.5, dist0: 4.7, dist1: 4.5, h0: .85, h1: .75, a0: -3, a1: 3, fov0: 42, fov1: 42 }), [3.9]), 11)],
      [4.5, HH(pushIn([-.05, .85, -.5], { dur: 4.5, dist0: 4.5, dist1: 4.2, h0: 1.0, h1: .9, a0: 3, a1: -2, fov0: 42, fov1: 42 }), 12)],
      [5.0, HH(insert([-.05, .9, -.5], { dur: 5.0, dist0: 3.9, dist1: 3.7, h0: 1.1, h1: 1.0, a0: -3, a1: 2, fov0: 40, fov1: 40 }), 13)]
    ]);
    return Wd;
  }

  // ---------------------------------------------------------------- 4. BEAT 56-72 (16 s, good): no smell; the bin stands in the way beside the table; the sight cone flashes; "!" plate; the arrow turns green and the bin slides away to the doorway corner; the table looks clean; check; tag "מפריע"
  function s4(dur) {
    const Wd = kWf(); const S = mkBase(Wd, 0, { bx: .4, sx: 1.9 });
    const LS = new THREE.Group(); Wd.add(LS);
    const A = mkArrow(Wd, 0, HZ, .4, LS); const CN = mkCone(Wd, 0, LS, .4, HZ); const BG = mkBang(Wd, 0, LS, 1.0, HZ);
    const sp = []; for (let i = 0; i < 5; i++) { const b = ball(.035, GOLD, { ink: false, pos: [2.25 + .22 * i, .82 + .1 * (i % 2), -.95] }); b.visible = false; LS.add(b); sp.push(b); }
    const chk = mark3d(Wd, 'check', .5), sk = shock(Wd, 0x6dff9a);
    const tN = tag(Wd, 'מפריע', 'green', .6);
    const AT = [-.95, .6, .2];
    Wd.on(t => {
      const sl = sm(P(4.6, 8.6, t)); S.BN.position.x = lerp(.4, -1.3, sl); S.BN.rotation.z = .04 * Math.sin(t * 8) * (sl > 0 && sl < 1 ? 1 : 0);
      CN.upd(t, .32 * sm(P(.3, 1.0, t)) * (1 - sm(P(6.5, 9.0, t))), 1);
      const bp = popE(P(1.0, 1.8, t)) * (1 - sm(P(8.6, 9.4, t))); BG.visible = bp > .02; BG.scale.setScalar(Math.max(.02, bp)); BG.position.y = .02 * Math.sin(t * 5);
      setArrow(A, i => (t > 3.0 + i * .1 ? GRN : GREYD), 0, P(2.0, 3.0, t));
      sp.forEach((b, i) => { b.visible = t > 9.0 + i * .2; b.scale.setScalar(.6 + .6 * Math.abs(Math.sin(t * 4 + i))); });
      const cr = markSet(Wd, chk, AT, popE(P(4.2, 5.0, t)) * .6, .04 * Math.sin(t * 3));
      sk.set([cr.p[0], cr.p[1], cr.p[2] - .2], P(4.2, 4.8, t), 1.0);
      tN.set(Wd.camObj ? belowOf(Wd, cr.p, .31 * cr.s + .2) : AT, popE(P(4.6, 5.4, t)), 0);
      const good = sm(P(4.2, 5.2, t));
      S.fixedFaces(t, { talk: .6 * talkAmt(t, 41), smile: -.3 + 1.3 * good, look: [.6, 0] }, { talk: .2 * talkAmt(t, 17), smile: .2 + .6 * good, look: [-.5, 0] });
    });
    Wd.mustSee = [{ g: CN.g, name: 'sight cone from the table to the bin', from: .8, to: 8.5, minW: .14 }];
    Wd.heroes = [S.BN, S.CP]; Wd.center = [0, 0]; Wd.occ = [tN.g, chk.g]; Wd.fixed = [S.sign, CN.plate];
    Wd.cam = cuts([
      [5.0, HH(punch(truck([.8, .3, -.6], { dur: 5.0, dist0: 4.0, dist1: 3.9, h0: .8, h1: .7, a0: -3, a1: 3, fov0: 42, fov1: 42 }), [4.3]), 15)],
      [5.5, HH(pushIn([.5, .3, -.7], { dur: 5.5, dist0: 4.4, dist1: 4.2, h0: .9, h1: .8, a0: 3, a1: -2, fov0: 42, fov1: 42 }), 16)],
      [5.5, HH(insert([.3, .35, -.6], { dur: 5.5, dist0: 3.8, dist1: 3.6, h0: .9, h1: .8, a0: -3, a1: 2, fov0: 40, fov1: 40 }), 17)]
    ]);
    return Wd;
  }

  // ---------------------------------------------------------------- 5. BEAT 72-86 (no mood): the wall diagram builds itself: bin icon = pot icon + word "גרף"; a gold underline sweeps; tag "כגרף"
  function s5(dur) {
    const Wd = kWf(); const S = mkBase(Wd, 0, { sx: 2.5, sy: .85 });
    const DG = new THREE.Group(); Wd.add(DG); const G = mkGraf(Wd, 0, DG, 0, 0);
    const tN = tag(Wd, 'כגרף', 'blue', .6);
    const AT = [2.0, 1.2, .3];
    Wd.on(t => {
      G.bi.scale.setScalar(Math.max(.01, popE(P(1.0, 1.8, t))));
      G.eq.scale.set(Math.max(.01, sm(P(2.8, 3.4, t))), 1, 1);
      G.pot.scale.setScalar(Math.max(.01, popE(P(4.5, 5.3, t))));
      G.word.scale.setScalar(Math.max(.01, popE(P(6.0, 6.8, t))));
      G.ul.scale.set(Math.max(.01, sm(P(8.0, 10.0, t))), 1, 1);
      G.pot.rotation.z = t > 5.3 ? .05 * Math.sin(t * 3) : 0; G.bi.rotation.z = t > 1.8 ? .04 * Math.sin(t * 3 + 1) : 0;
      tN.set(AT, popE(P(6.8, 7.6, t)), 0);
      S.BN.rotation.z = .02 * Math.sin(t * 2);
      S.fixedFaces(t, { talk: t < 7 ? .6 * talkAmt(t, 41) : .2 * talkAmt(t, 41), smile: .3, look: [.3, .5] }, { talk: t > 7 ? .5 * talkAmt(t, 17) : .15 * talkAmt(t, 17), smile: .3, look: [-.3, .5] });
    });
    Wd.mustSee = [{ g: DG, name: 'wall diagram bin = pot (graf)', from: 1.2, to: 14, minW: .14 }];
    Wd.heroes = [S.BN, S.CP]; Wd.center = [0, 0]; Wd.occ = [tN.g]; Wd.fixed = [S.sign, DG];
    Wd.cam = cuts([
      [4.6, HH(truck([.9, .75, -.6], { dur: 4.6, dist0: 4.8, dist1: 4.6, h0: .6, h1: .5, a0: -3, a1: 3, fov0: 42, fov1: 42 }), 21)],
      [4.7, HH(pushIn([.9, .8, -.8], { dur: 4.7, dist0: 4.1, dist1: 3.7, h0: .7, h1: .6, a0: 3, a1: -2, fov0: 42, fov1: 42 }), 22)],
      [4.7, HH(insert([.9, .75, -.7], { dur: 4.7, dist0: 3.9, dist1: 3.7, h0: .7, h1: .6, a0: -3, a1: 2, fov0: 40, fov1: 40 }), 23)]
    ]);
    return Wd;
  }

  // ---------------------------------------------------------------- 6. BEAT 86-100 (bad): a clean bin far back: meter at zero, cone empty; the padlock drops on the floor beside it, the arrow breaks red; red cross; label "נשאר מוקצה"
  function s6(dur) {
    const Wd = kWf(); const S = mkBase(Wd, 0, { bz: -1.0, sx: .95 });
    const LS = new THREE.Group(); Wd.add(LS); const lp = wallPlate(LS, 0, 1.2, 2.4, .75, 1.3);
    const A = mkArrow(Wd, 0, -1.0, 0, LS), PD = mkPad(Wd, 0, .72, -1.0, LS);
    const CN = mkCone(Wd, 0, LS, 0, -1.0);
    const SS = new THREE.Group(); Wd.add(SS); const M = mkMeter(Wd, 0, -1.3, 1.2, SS, 1.0);
    const fl = ball(.08, RED, { ink: false, pos: [-1.43, .1, -1.0] }); fl.visible = false; LS.add(fl);
    const cx = mark3d(Wd, 'cross', .45), sk = shock(Wd, 0xff4040);
    const lbl = tag(Wd, 'נשאר מוקצה', 'orange', .6);
    const XC = [-.95, .6, .2];
    Wd.on(t => {
      M.set(160 + 3 * Math.sin(t * 12));
      CN.upd(t, .16, 0);
      setArrow(A, i => (t > 1.6 + i * .15 && i <= 5 ? RED : GREYD), sm(P(2.3, 2.8, t)), P(.2, 1.4, t));
      fl.visible = t > 2.3 && t < 3.0; fl.scale.setScalar(1 + 2 * P(2.3, 3.0, t));
      const dp = ease.in(P(2.2, 3.0, t)), bn = t > 3.0 ? .06 * Math.exp(-(t - 3.0) * 6) * Math.abs(Math.sin((t - 3.0) * 14)) : 0;
      const k = ((t - 4.0) % 3.0 + 3.0) % 3.0, tr = t > 4.0 && k < 1.2 ? Math.sin(PI * k / 1.2) : 0;
      const bx = -.3 * tr; S.BN.position.x = bx; S.BN.rotation.z = -.05 * tr; S.LID.rotation.x = -.1 * tr;
      PD.set({ vis: t > 2.1, y: lerp(1.4, 0, dp) + bn, clamp: sm(P(3.0, 3.6, t)), bx });
      const cr = markSet(Wd, cx, XC, popE(P(2.6, 3.4, t)) * .6, .04 * Math.sin(t * 3));
      sk.set([cr.p[0], cr.p[1], cr.p[2] - .2], P(2.6, 3.2, t), 1.0);
      lbl.set(Wd.camObj ? belowOf(Wd, cr.p, .5 * cr.s + .38) : XC, popE(P(3.1, 3.9, t)), 0);
      const bad = t > 2.6 ? 1 : 0;
      S.fixedFaces(t, { talk: .5 * talkAmt(t, 41), smile: bad ? -.6 : .2, look: [.4, 0], surprise: bad }, { talk: .3 * talkAmt(t, 17), smile: bad ? -.6 : .1, look: [-.5, 0], surprise: bad });
    });
    Wd.mustSee = [{ g: SS, name: 'smell meter at zero', from: .5, to: 14, minW: .12 }, { g: LS, name: 'broken arrow and padlock', from: 3.2, to: 14, minW: .14 }];
    Wd.heroes = [S.BN, S.CP]; Wd.center = [0, 0]; Wd.occ = [lbl.g, cx.g]; Wd.fixed = [S.sign, M.g, lp];
    Wd.cam = cuts([
      [4.6, HH(truck([.1, .7, -.7], { dur: 4.6, dist0: 4.6, dist1: 4.4, h0: .9, h1: .8, a0: -3, a1: 3, fov0: 42, fov1: 42 }), 27)],
      [4.7, HH(punch(pushIn([.1, .6, -.7], { dur: 4.7, dist0: 4.4, dist1: 4.1, h0: 1.0, h1: .9, a0: 3, a1: -2, fov0: 42, fov1: 42 }), [1.2]), 28)],
      [4.7, HH(insert([.1, .7, -.8], { dur: 4.7, dist0: 4.0, dist1: 3.8, h0: 1.1, h1: 1.0, a0: -3, a1: 2, fov0: 40, fov1: 40 }), 29)]
    ]);
    return Wd;
  }

  // ---------------------------------------------------------------- ANSWER 100-120: bin and cup on a low counter, both smiling, the table at the right, the wall diagram and the sign behind; slow crane; no cross, no check
  function answerBg(dur) {
    const LIFT = 1.0;
    const Wd = kWf(); const S = mkBase(Wd, LIFT, { bx: -1.4, cx: 1.3, sx: -.1, sy: .78 });
    S.sign.material.color.setScalar(1);
    Wd.on(t => {
      S.LID.rotation.x = -.12 * Math.max(0, Math.sin(t * 1.3));
      S.fixedFaces(t, { talk: .25 * talkAmt(t, 41), smile: 1, look: [.3, 0] }, { talk: .25 * talkAmt(t, 62), smile: 1, look: [-.3, 0] });
    });
    Wd.heroes = [S.BN, S.CP]; Wd.center = [0, 0]; Wd.occ = []; Wd.mustSee = []; Wd.ansD = 6.4;
    Wd.camAns = cuts([[20, HH(crane([0, 1.6, -1.0], { dur: 20, dist0: 5.2, dist1: 4.8, h0: .3, h1: .5, a0: 8, a1: -6, fov0: 42, fov1: 42, ease: 'out' }), 28)]]);
    return Wd;
  }

  return { hook, scenes: [s1, s2, s3, s4, s5, s6], answer: answerBg };
};

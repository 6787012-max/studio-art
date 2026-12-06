// shabbat-g52 story (06/12/2026) - a bowl under the dripping air conditioner on Shabbat (section C of storyboards_v34.md). Objects only, no human figures.
// Built from shabbat-g51 (room, frame-fit block, tags, faces, camera helpers). Heroes: the orange BOWL (left, moves) and the silver KIDDUSH CUP (right), side by side, 1.5 apart.
// The air conditioner is high on the left wall, its drain pipe ends in a short spout BEHIND the bowl's centre: the drops fall into the back part of the bowl, never between a face and the camera.
window.STORY = function (K) {
  const { THREE, box, cyl, ball, mkWorld, cuts, pullOut, truck, crane, insert, handheld, punch, pushIn, face, talkAmt,
          mark3d, shock, popE, ease, prog, lerp, texPlane, bill, fitText, FONT, glowAt, arcPt } = K;
  const PI = Math.PI, sm = ease.sm, P = (a, b, t) => prog(t, a, b);
  const HH = (c, sd) => handheld(c, .03, sd);
  const BX0 = 0, CX0 = 1.5, HZ = -.5;                // bowl home x, cup x (1.5 apart), hero depth
  const SPX = -1.2, SPY = .95, SPZ = -.68;           // spout: x, height, end depth (behind the bowl centre z -.6)
  const WZ = -1.87;                                  // wall plates sit just in front of the back wall (front face at -1.5)
  const BR = .45, BH = .17, TILT = .2;               // bowl radius, wall height, slight lean toward the camera (opens the top)
  const TAGL = [-1.5, 1.0, .5], TAGR = [1.5, 1.0, .5];
  const RED = 0xd42a2a, GRN = 0x3f9a4a, GOLD = 0xffd060, BLU = 0x2f6ad0, GREY = 0x9a9a9a, WINE = 0x8a1020, WATER = 0x4aa8ff;
  const SILV = 0xe8ecf2, BLK = 0x222222, BRN = 0x7a4f32, WOOD = 0xb07d48, DWOOD = 0x8a5a34, WHITE = 0xfbfbfb, ORG = 0xe8802a, DORG = 0xb85a14;
  const INK = '#1f2a44';
  const ST = { gold: ['#fff4c2', '#7a5a00', '#d9a63a'], green: ['#f6fff2', '#1f6a2a', '#3f9a4a'], blue: ['#d9eaff', '#14408f', '#2f6ad0'],
               orange: ['#ffe4c4', '#8a3a00', '#e07a20'], grey: ['#ececec', '#4a4a4a', '#9a9a9a'] };
  const cWhite = new THREE.Color(0xffffff), cGold = new THREE.Color(0xffe9a8);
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

  const cWater = new THREE.Color(WATER), cWine = new THREE.Color(WINE), _c = new THREE.Color();

  // ---------------------------------------------------------------- props
  // a bowl built from a ring of wall boards around an open cavity (low, wide, open top)
  function mkBowl(col, rim, inner) {
    const g = new THREE.Group(), N = 20;
    g.add(cyl(BR, BR, .04, inner, { pos: [0, .02, 0] }));
    for (let i = 0; i < N; i++) {
      const a = i / N * 2 * PI;
      g.add(box(.15, BH, .05, col, { pos: [BR * Math.sin(a), BH / 2, BR * Math.cos(a)], rot: [0, a, 0] }));
      g.add(box(.17, .03, .09, rim, { pos: [(BR + .01) * Math.sin(a), BH + .015, (BR + .01) * Math.cos(a)], rot: [0, a, 0] }));
    }
    const water = cyl(BR * .9, BR * .9, .02, WATER, { pos: [0, .06, 0] }); water.visible = false; g.add(water);
    return { g, water };
  }
  // a wall diagram: two circles and a plus; kind 'ww' = water + water, 'wy' = water + wine
  function mkDiag(kind, L) {
    const g = new THREE.Group(); g.position.y = L - .2;
    const title = kind === 'ww' ? 'מים + מים' : 'מים + יין';
    const pl = texPlane(1.3, .62, (c, W, H) => {
      c.fillStyle = '#fbfbfb'; c.beginPath(); c.roundRect(W * .02, H * .04, W * .96, H * .92, H * .12); c.fill(); c.lineWidth = H * .03; c.strokeStyle = '#2f6ad0'; c.stroke();
      c.direction = 'rtl'; c.textAlign = 'center'; c.textBaseline = 'middle'; const f = fitText(c, title, { maxW: W * .8, maxLines: 1, max: H * .26, min: H * .1, lh: 1.1 });
      c.font = `700 ${f.size}px ${FONT}`; c.fillStyle = INK; c.fillText(f.lines[0] || '', W / 2, H * .2);
    }, { cw: 640 });
    pl.position.set(1.0, .92, WZ); g.add(pl);
    const mk = col => { const m = cyl(.14, .14, .03, col); m.rotation.x = PI / 2; return m; };
    const A = mk(WATER), B = mk(kind === 'ww' ? WATER : 0xc02030);
    A.position.set(1.38, .82, WZ + .05); B.position.set(.62, .82, WZ + .05); g.add(A); g.add(B);
    g.add(box(.1, .025, .02, 0x333333, { pos: [1.0, .82, WZ + .04] })); g.add(box(.025, .1, .02, 0x333333, { pos: [1.0, .82, WZ + .04] }));
    let cross = null;
    if (kind === 'ww') {
      g.add(box(.2, .022, .02, 0x333333, { pos: [1.0, .68, WZ + .04] })); g.add(box(.2, .022, .02, 0x333333, { pos: [1.0, .63, WZ + .04] }));
      cross = box(.3, .03, .02, RED, { pos: [1.0, .655, WZ + .06] }); cross.rotation.z = .6; cross.scale.x = .01; g.add(cross);
    }
    return { g, A, B, cross, pl };
  }

  // ---------------------------------------------------------------- the set; L = lift of every prop above the floor (0 normally, 1.0 in the answer)
  function mkScene(Wd, L) {
    L = L || 0;
    const add = (m, p) => { if (p) m.position.set(p[0], p[1], p[2]); Wd.add(m); return m; };
    add(box(14, 6, .3, 0xf1dcb8), [0, 3, -2.05]);
    add(box(14, .12, 6, 0x9a6a3a), [0, -.06, .5]);
    if (L > 0) add(box(6.4, L, 1.4, WOOD), [-.3, L / 2, HZ]);

    // the air conditioner (long white box, louvre flap, three slits, green light) high on the wall at the left
    const AC = new THREE.Group(); AC.position.y = L; Wd.add(AC);
    AC.add(box(1.8, .5, .5, 0xf4f6fa, { pos: [-2.1, 1.65, -1.65] }));
    const flap = new THREE.Group(); flap.position.set(-2.1, 1.42, -1.39); AC.add(flap);
    flap.add(box(1.6, .04, .16, 0xdfe5ee, { pos: [0, 0, .06] }));
    [-1, 0, 1].forEach(i => AC.add(box(1.2, .025, .02, 0x8a94a6, { pos: [-2.1, 1.7 + i * .09, -1.395] })));
    const light = ball(.04, 0x3fd060, { pos: [-1.4, 1.8, -1.39] }); AC.add(light);

    // spout group G: backing plate FIRST (the measurable plane), drain pipe, spout, drops, puddle, burst
    const G = new THREE.Group(); G.position.y = L; Wd.add(G);
    const plate = texPlane(.9, .7, paint('#eaf4ff'), { cw: 512 }); plate.position.set(SPX, .78, WZ); plate.scale.set(1.15, .79, 1); G.add(plate);
    G.add(cyl(.035, .035, .46, 0xcfd6e0, { pos: [SPX, SPY + .23, -1.82] }));
    G.add(ball(.05, 0xcfd6e0, { pos: [SPX, SPY, -1.82] }));
    const sp = cyl(.03, .03, .64, 0xcfd6e0, { pos: [SPX, SPY, (-1.82 + SPZ) / 2] }); sp.rotation.x = PI / 2; G.add(sp);
    G.add(ball(.045, 0xaab4c2, { pos: [SPX, SPY, SPZ] }));
    const DR = [];
    for (let i = 0; i < 5; i++) { const d = ball(.035, WATER); d.visible = false; G.add(d); const r = glowAt(d, .3, 0xff3030, .8); r.visible = false; DR.push({ d, r }); }
    const puddle = cyl(.5, .5, .012, 0x6cb8ff, { pos: [SPX, .006, -.6] }); puddle.scale.set(.001, 1, .001); G.add(puddle);
    const burst = glowAt(G, .4, 0xfff0a0, .9); burst.position.set(SPX, SPY - .02, SPZ); burst.visible = false;
    const sparks = []; for (let i = 0; i < 4; i++) { const b = ball(.016, 0xffe27a, { ink: false }); b.visible = false; G.add(b); sparks.push(b); }

    // hero 1: the orange bowl (low, wide, open top, leaning a little toward the camera); face on the front wall
    const bw = mkBowl(ORG, 0xf5a050, DORG); const BW = bw.g; BW.position.set(BX0, L + BR * Math.sin(TILT), HZ); BW.rotation.x = TILT; Wd.add(BW);
    const bwF = face(Wd, { w: .3, parent: BW, pos: [0, .1, BR + .035], seed: 41 });
    const wine = cyl(BR * .86, BR * .86, .012, WINE, { pos: [0, .052, 0] }); wine.scale.set(.01, 1, .01); BW.add(wine);
    const rip = [];
    for (let i = 0; i < 5; i++) { const r = cyl(.07, .07, .006, WATER, { ink: false, pos: [0, .072, -.16] }); r.material.transparent = true; r.visible = false; BW.add(r); rip.push(r); }

    // hero 2: the silver kiddush cup (wide cup, short stem, wide foot); face on the cup
    const CP = new THREE.Group(); CP.position.set(CX0, L, HZ); Wd.add(CP);
    CP.add(cyl(.17, .17, .04, SILV, { pos: [0, .02, 0] }));
    CP.add(cyl(.045, .055, .14, SILV, { pos: [0, .11, 0] }));
    CP.add(cyl(.22, .15, .22, SILV, { pos: [0, .29, 0] }));
    CP.add(cyl(.23, .23, .025, 0xc9ced8, { pos: [0, .405, 0] }));
    CP.add(cyl(.2, .2, .01, WINE, { pos: [0, .418, 0] }));
    const cpF = face(Wd, { w: .26, parent: CP, pos: [0, .29, .2], seed: 58 });

    // the red barrier (three parts), stands on the floor in the bowl's way
    const BAR = new THREE.Group(); BAR.position.set(-1.0, L + 1.3, HZ); BAR.visible = false; Wd.add(BAR);
    BAR.add(box(.12, .1, .62, RED, { pos: [0, .45, 0] })); BAR.add(box(.1, .45, .1, 0xf4f4f4, { pos: [0, .22, -.24] })); BAR.add(box(.1, .45, .1, 0xf4f4f4, { pos: [0, .22, .24] }));
    BAR.add(box(.125, .04, .2, 0xffffff, { pos: [0, .45, -.1] })); BAR.add(box(.125, .04, .2, 0xffffff, { pos: [0, .45, .12] }));

    // the Shabbat sign on the wall
    const sign = texPlane(.5, .16, drawText('שבת', INK), { cw: 320 }); sign.position.set(-.25, L + .8, WZ + .03); Wd.add(sign);

    // the teaspoon (bowl part + neck + long flat handle + end tab), in bowl-local coordinates: lies low on the bowl floor, handle rests on the BACK rim
    const SPN = new THREE.Group(); SPN.visible = false; Wd.add(SPN);
    const spA = new THREE.Group(); spA.position.set(-.17, .075, .08); spA.rotation.y = 35 * PI / 180; SPN.add(spA);
    const spB = new THREE.Group(); spB.rotation.z = .2; spA.add(spB);
    const head = ball(.07, SILV, { pos: [0, 0, 0] }); head.scale.set(1.1, .35, .8); spB.add(head);
    const neck = cyl(.016, .016, .14, SILV, { pos: [.13, 0, 0] }); neck.rotation.z = PI / 2; spB.add(neck);
    spB.add(box(.42, .02, .05, SILV, { pos: [.4, 0, 0] })); spB.add(box(.06, .025, .07, SILV, { pos: [.62, 0, 0] }));

    const S = { AC, flap, light, G, plate, DR, puddle, burst, sparks, BW, bw, bwF, wine, rip, CP, cpF, BAR, sign, SPN, L };
    S.drops = (t, o) => {
      const PD = o.pd || 1.0, y0 = SPY - .05, yl = o.landY === undefined ? .035 : o.landY; let born = 0;
      DR.forEach((e, i) => {
        const ph = (t - o.t0) / PD - i / 5;
        if (!o.on || ph < 0) { e.d.visible = false; return; }
        const u = ph - Math.floor(ph);
        e.d.visible = u < .96; e.d.position.set(o.x === undefined ? SPX : o.x, y0 - (y0 - yl) * u * u, SPZ + .02);
        e.r.visible = !!o.rings && e.d.visible;
        if (u < .12) born = Math.max(born, 1 - u / .12);
      });
      burst.visible = !!o.burst && born > 0; burst.scale.setScalar(.4 + .6 * born);
      sparks.forEach((b, k) => { b.visible = !!o.burst && born > 0; const a = k / 4 * 2 * PI + .8, r = .14 * (1 - born); b.position.set(SPX + r * Math.cos(a), SPY - .02 + r * Math.sin(a), SPZ); });
    };
    // the ripple of every drop that lands in the real bowl: a blue disc spreads and turns red (wine layer) or stays blue
    S.ripples = (t, o) => rip.forEach((r, i) => {
      const ph = (t - o.t0) / (o.pd || 1.0) - i / 5; const s = ph < 0 ? 9 : ph - Math.floor(ph);
      const k = s / .4; r.visible = ph >= 1 && k < 1; if (!r.visible) return;
      r.scale.set(1 + 3 * k, 1, 1 + 3 * k); r.material.opacity = 1 - k; r.material.color.copy(cWater).lerp(cWine, o.red ? Math.min(1, k * 1.6) : 0);
    });
    S.fixedFaces = (t, a, b) => { bwF.set(t, a); cpF.set(t, b); };
    return S;
  }
  const hideStuff = S => { S.plate.visible = false; };

  // camera rig: four shots (wide, medium, insert, pull-out); all keep both heroes and the wall plates inside the frame
  const cam4 = (n, tw, tm, ti, o) => {
    o = o || {}; const [d1, d2, d3, d4] = o.durs || [3.5, 4, 3.5, 3];
    return cuts([
      [d1, HH(truck(tw, { dur: d1, dist0: 4.3, dist1: 4.1, h0: .8, h1: .7, a0: -3, a1: 3, fov0: 42, fov1: 42, shift: [.4, 0, 0] }), n)],
      [d2, HH(punch(pushIn(tm, { dur: d2, dist0: 3.6, dist1: 3.4, h0: 1.0, h1: .9, a0: 3, a1: -2, fov0: 42, fov1: 42 }), [o.p1 || 2.4]), n + 1)],
      [d3, HH(punch(insert(ti, { dur: d3, dist0: 3.3, dist1: 3.1, h0: 1.1, h1: 1.0, a0: -3, a1: 2, fov0: 40, fov1: 40 }), [o.p2 || 1.8]), n + 2)],
      [d4, HH(pullOut(tw, { dur: d4, dist0: 3.7, dist1: 4.2, h0: .9, h1: .8, a0: -2, a1: 2, fov0: 42, fov1: 42 }), n + 3)]
    ]);
  };
  const TW = [-.15, .6, -.4], TM = [-.15, .5, -.4], TI = [-.3, .55, -.4];

  // ---------------------------------------------------------------- 0. HOOK 0-14: extreme close-up on the spout, pull out: drops fall to the bare floor, a puddle grows, the bowl leans toward it; the sign glows; "?"
  function hook(dur) {
    const Wd = kWf(); const S = mkScene(Wd, 0); hideStuff(S);
    const qT = tag(Wd, '?', 'grey', .8);
    Wd.on(t => {
      S.flap.rotation.x = .35 + .35 * Math.sin(t * 2.2);
      S.light.scale.setScalar(1 + .5 * Math.max(0, Math.sin(t * 5)));
      S.drops(t, { on: true, t0: .2, pd: .9 });
      const g = lerp(.05, 1, P(.6, 12, t)); S.puddle.scale.set(g, 1, g);
      S.BW.rotation.z = .1 * sm(P(3, 5, t)); S.BW.position.x = BX0 - .08 * sm(P(3, 5, t));
      S.sign.visible = t > 1.0; S.sign.material.color.setScalar(.45 + .55 * sm(P(6, 8, t)));
      S.fixedFaces(t, { talk: 0, smile: .2, look: [-.6, 0] }, { talk: t > 2 ? .35 * talkAmt(t, 17) : 0, smile: .2, look: [-.4, 0] });
      qT.set(TAGL, popE(P(9.5, 10.5, t)) * .9, .05 * Math.sin(t * 4));
    });
    Wd.heroes = [S.BW, S.CP]; Wd.mustSee = []; Wd.fixed = [S.sign]; Wd.center = [0, 0]; Wd.occ = [qT.g]; Wd.qPos = [.75, -.3]; Wd.qSize = .9;
    const TH = [-.6, .62, -.4];
    Wd.cam = cuts([
      [1.0, HH(pullOut([SPX, SPY, SPZ], { dur: 1.0, dist0: .9, dist1: 1.7, h0: .2, h1: .3, a0: -10, a1: 8, fov0: 30, fov1: 38 }), 1)],
      [5.5, HH(punch(truck(TH, { dur: 5.5, dist0: 4.4, dist1: 4.3, h0: .7, h1: .6, a0: -3, a1: 3, fov0: 42, fov1: 42, shift: [.4, 0, 0] }), [2.4]), 2)],
      [7.5, HH(pullOut(TH, { dur: 7.5, dist0: 4.3, dist1: 4.7, h0: .7, h1: .9, a0: 3, a1: -3, fov0: 42, fov1: 42 }), 3)]
    ]);
    return Wd;
  }

  // ---------------------------------------------------------------- 1. BEAT 14-28 (bad): the bowl slides toward the spot under the spout; a red barrier drops in its way, the bowl stops and rocks back; red cross + shock; label "קערה תחת המזגן"
  function s1(dur) {
    const Wd = kWf(); const S = mkScene(Wd, 0); S.BAR.visible = true;
    const cx = mark3d(Wd, 'cross', .45), sk = shock(Wd, 0xff4040);
    const lbl = tag(Wd, 'קערה תחת המזגן', 'orange', .6);
    const XC = [.9, .5, .2];
    Wd.on(t => {
      S.flap.rotation.x = .35 + .35 * Math.sin(t * 2.2);
      const slide = sm(P(.8, 3.2, t)), back = sm(P(3.6, 5.6, t));
      S.BW.position.x = lerp(BX0, -.45, slide) + .15 * back;
      S.BW.rotation.z = t > 3.3 ? .1 * Math.sin((t - 3.3) * 9) * Math.exp(-(t - 3.3) * 1.2) : .06 * slide;
      S.BAR.position.y = lerp(1.3, 0, sm(P(2.4, 3.3, t)));
      S.drops(t, { on: true, t0: .2, pd: .9 });
      const g = lerp(.05, 1, P(.4, 12, t)); S.puddle.scale.set(g, 1, g);
      const cr = markSet(Wd, cx, XC, popE(P(3.4, 4.2, t)) * .6, .04 * Math.sin(t * 3));
      sk.set([cr.p[0], cr.p[1], cr.p[2] - .2], P(3.4, 4.0, t), 1.0);
      lbl.set(Wd.camObj ? belowOf(Wd, cr.p, .5 * cr.s + .38) : XC, popE(P(3.9, 4.7, t)), 0);
      S.fixedFaces(t, { talk: 0, smile: -.6, look: [-.6, 0], surprise: t > 3.4 ? 1 : 0 }, { talk: .3 * talkAmt(t, 17), smile: -.6, look: [-.5, 0], surprise: t > 3.4 ? 1 : 0 });
    });
    Wd.mustSee = [{ g: S.G, name: 'spout with drops', from: 0, to: 14, minW: .12 }];
    Wd.heroes = [S.BW, S.CP]; Wd.center = [0, 0]; Wd.occ = [lbl.g, cx.g]; Wd.fixed = [S.sign, S.plate];
    Wd.cam = cam4(7, TW, TM, TI);
    return Wd;
  }

  // ---------------------------------------------------------------- 2. BEAT 28-42 (no mood): close on the spout: each drop is born with a star burst; a red ring marks each falling drop; counter 1,2,3; tag "נולד"
  function s2(dur) {
    const Wd = kWf(); const S = mkScene(Wd, 0);
    const tN = tag(Wd, 'נולד', 'blue', .6);
    const c1 = tag(Wd, '1', 'grey', .3), c2 = tag(Wd, '2', 'grey', .3), c3 = tag(Wd, '3', 'grey', .3);
    const TD = [-.2, .85, -.2];
    Wd.on(t => {
      S.flap.rotation.x = .35 + .35 * Math.sin(t * 2.2);
      S.drops(t, { on: true, t0: .3, pd: 1.4, rings: true, burst: true });
      const g = lerp(.05, .8, P(.4, 12, t)); S.puddle.scale.set(g, 1, g);
      tN.set(TD, popE(P(1.0, 1.8, t)), 0);
      c1.set(TD, popE(P(1.9, 2.5, t)) * .8, 0); c2.set(TD, popE(P(3.3, 3.9, t)) * .8 * (t < 4.7 ? 1 : 0), 0); c3.set(TD, popE(P(4.7, 5.3, t)) * .8, 0);
      S.fixedFaces(t, { talk: 0, smile: 0, look: [-.6, .1] }, { talk: .4 * talkAmt(t, 17), smile: .1, look: [-.5, .1] });
    });
    Wd.mustSee = [{ g: S.G, name: 'drops at the spout', from: 0, to: 14, minW: .12 }];
    Wd.heroes = [S.BW, S.CP]; Wd.center = [0, 0]; Wd.occ = [tN.g, c1.g, c2.g, c3.g]; Wd.fixed = [S.sign, S.plate];
    Wd.cam = cam4(11, TW, [-.4, .55, -.4], [-.4, .6, -.4]);
    return Wd;
  }

  // ---------------------------------------------------------------- 3. BEAT 42-56 (bad): a pale copy of the bowl under the spout fills; the move arrow turns red and breaks; the padlock lands on the FLOOR beside the pale bowl and clamps its foot; red cross; label "ביטול כלי מהיכנו"
  function s3(dur) {
    const Wd = kWf(); const S = mkScene(Wd, 0);
    S.plate.scale.set(1.6, 1.2, 1); S.plate.position.set(-1.35, .7, WZ);
    const pb = mkBowl(0xf0d6bd, 0xf8e6d4, 0xd9b99a); const PB = pb.g; PB.position.set(SPX, BR * Math.sin(TILT), HZ); PB.rotation.x = TILT; S.G.add(PB); pb.water.visible = true;
    const dashes = [];
    for (let i = 0; i < 7; i++) { const d = box(.1, .02, .05, GRN, { pos: [-1.5 + i * .12, .012, .02] }); S.G.add(d); dashes.push(d); }
    const heads = [box(.14, .02, .05, GRN, { pos: [-.62, .012, -.01], rot: [0, .6, 0] }), box(.14, .02, .05, GRN, { pos: [-.62, .012, .05], rot: [0, -.6, 0] })]; heads.forEach(h => S.G.add(h));
    const PAD = new THREE.Group(); PAD.position.set(-1.95, 1.0, HZ); S.G.add(PAD);
    PAD.add(box(.3, .24, .14, GOLD, { pos: [0, .12, 0] })); PAD.add(box(.04, .16, .04, SILV, { pos: [-.08, .32, 0] })); PAD.add(box(.04, .16, .04, SILV, { pos: [.08, .32, 0] })); PAD.add(box(.2, .04, .04, SILV, { pos: [0, .41, 0] }));
    const padFace = texPlane(.3, .24, paint('#ffd060'), { cw: 128 }); padFace.position.set(0, .12, .075); PAD.add(padFace);
    const CL = box(.2, .05, .06, SILV, { pos: [-1.72, .06, HZ] }); CL.scale.x = .01; S.G.add(CL);
    const cx = mark3d(Wd, 'cross', .45), sk = shock(Wd, 0xff4040);
    const lbl = tag(Wd, 'ביטול כלי מהיכנו', 'orange', .6);
    const XC = [.9, .5, .2];
    Wd.on(t => {
      S.flap.rotation.x = .35 + .35 * Math.sin(t * 2.2);
      const lv = P(0, 8, t); pb.water.position.y = .05 + .08 * lv; pb.water.scale.set(.3 + .7 * Math.min(1, lv * 2), 1, .3 + .7 * Math.min(1, lv * 2));
      S.drops(t, { on: true, t0: .3, pd: 1.0, landY: .17 + .05 * lv });
      const bad = t > 2.4;
      dashes.forEach((d, i) => { d.material.color.set(bad ? RED : GRN); d.visible = !(bad && i === 3); if (bad && i > 3) d.position.z = .02 + .05; else d.position.z = .02; });
      heads.forEach(h => h.material.color.set(bad ? RED : GRN));
      PAD.position.y = lerp(1.0, 0, ease.in(P(2.6, 3.4, t)));
      CL.scale.x = Math.max(.01, sm(P(3.4, 4.0, t)));
      const cr = markSet(Wd, cx, XC, popE(P(3.6, 4.4, t)) * .6, .04 * Math.sin(t * 3));
      sk.set([cr.p[0], cr.p[1], cr.p[2] - .2], P(3.6, 4.2, t), 1.0);
      lbl.set(Wd.camObj ? belowOf(Wd, cr.p, .5 * cr.s + .38) : XC, popE(P(4.0, 4.8, t)), 0);
      S.fixedFaces(t, { talk: 0, smile: -.6, look: [-.6, 0], surprise: t > 3.6 ? 1 : 0 }, { talk: .3 * talkAmt(t, 17), smile: -.6, look: [-.5, 0], surprise: t > 3.6 ? 1 : 0 });
    });
    Wd.mustSee = [{ g: S.G, name: 'pale bowl with padlock and broken arrow', from: 0, to: 14, minW: .14 }];
    Wd.heroes = [S.BW, S.CP]; Wd.center = [0, 0]; Wd.occ = [lbl.g, cx.g]; Wd.fixed = [S.sign, S.plate];
    const t3 = [-.2, .5, -.4];
    Wd.cam = cam4(15, [-.2, .6, -.4], t3, t3);
    return Wd;
  }

  // ---------------------------------------------------------------- 4. BEAT 56-72 (16 s, good): the cup tips and a thin wine stream pours into the bowl: a THIN red disc at the bottom (ruler panel shows how thin); the bowl slides under the spout; every blue drop melts into the red; wall diagram water + wine; green check; tag "שכבת יין"
  function s4(dur) {
    const Wd = kWf(); const S = mkScene(Wd, 0); hideStuff(S);
    const D = mkDiag('wy', 0); Wd.add(D.g);
    // the ruler panel: a side view of the bowl with a thin red band and a ruler with a sliding gold mark
    const R = new THREE.Group(); Wd.add(R);
    const rp = texPlane(.62, .46, (c, W, H) => {
      c.fillStyle = '#fbfbfb'; c.beginPath(); c.roundRect(W * .02, H * .04, W * .96, H * .92, H * .12); c.fill();
      c.strokeStyle = '#b85a14'; c.lineWidth = H * .05; c.beginPath(); c.moveTo(W * .12, H * .28); c.lineTo(W * .22, H * .72); c.lineTo(W * .56, H * .72); c.lineTo(W * .66, H * .28); c.stroke();
      c.fillStyle = '#8a1020'; c.fillRect(W * .23, H * .66, W * .32, H * .05);
      c.fillStyle = '#fff3c4'; c.fillRect(W * .76, H * .2, W * .1, H * .55); c.strokeStyle = '#333'; c.lineWidth = 3;
      for (let i = 0; i < 6; i++) { const y = H * .2 + i * H * .11; c.beginPath(); c.moveTo(W * .76, y); c.lineTo(W * .83, y); c.stroke(); }
    }, { cw: 512 });
    rp.position.set(-1.1, .5, WZ + .02); R.add(rp);
    const mark = box(.1, .02, .02, GOLD, { pos: [-.97, .62, WZ + .04] }); R.add(mark);
    const stream = [];
    for (let i = 0; i < 12; i++) { const b = ball(.03, WINE, { ink: false }); b.visible = false; Wd.add(b); stream.push(b); }
    const chk = mark3d(Wd, 'check', .5), sk = shock(Wd, 0x6dff9a);
    const tN = tag(Wd, 'שכבת יין', 'green', .6);
    const AT = [.9, .55, .2];
    Wd.on(t => {
      S.flap.rotation.x = .35 + .35 * Math.sin(t * 2.2);
      const tip = sm(P(1.0, 2.2, t)) * (1 - sm(P(5.2, 6.4, t)));
      S.CP.rotation.z = .45 * tip; S.CP.position.x = CX0 - .5 * tip;
      const lx = S.CP.position.x - .372 * tip - .22 * (1 - tip), ly = .264 * tip + .4 * (1 - tip);
      stream.forEach((b, i) => {
        const on = tip > .9 && t < 5.6; b.visible = on; if (!on) return;
        const u = ((t * 1.3 + i / 12) % 1); b.position.set(lerp(lx, .25, u), ly - (ly - .09) * u * u, HZ);
      });
      const w = sm(P(2.8, 4.0, t)); S.wine.scale.set(.01 + w, 1, .01 + w);
      mark.position.y = .6 + .02 * Math.sin(t * 3) * (t > 2.8 ? 1 : 0);
      S.BW.position.x = lerp(BX0, SPX, sm(P(6.2, 8.2, t)));
      S.drops(t, { on: t > 8.0, t0: 8.4, pd: 1.0, landY: .2 });
      S.ripples(t, { t0: 8.4, pd: 1.0, red: true });
      const mt = P(8.5, 13, t);
      D.A.position.x = lerp(1.38, .66, sm(mt)); D.A.scale.setScalar(1 - .9 * sm(P(.55, 1, mt))); D.A.material.color.copy(cWater).lerp(cWine, sm(P(.5, 1, mt)));
      D.B.scale.setScalar(1 + .25 * sm(P(.6, 1, mt)));
      const cr = markSet(Wd, chk, AT, popE(P(3.8, 4.8, t)) * .6, .04 * Math.sin(t * 3));
      sk.set([cr.p[0], cr.p[1], cr.p[2] - .2], P(3.8, 4.6, t), 1.0);
      tN.set(Wd.camObj ? belowOf(Wd, cr.p, .31 * cr.s + .2) : AT, popE(P(4.3, 5.1, t)), 0);
      S.fixedFaces(t, { talk: 0, smile: .3 + .7 * sm(P(4, 5, t)), look: [.4, 0] }, { talk: .3 * talkAmt(t, 17), smile: .5, look: [-.4, 0] });
    });
    Wd.mustSee = [{ g: R, name: 'thin wine layer panel', from: 1, to: 5.8, minW: .08 }, { g: D.g, name: 'water + wine diagram', from: 0, to: 16, minW: .12 }];
    Wd.heroes = [S.BW, S.CP]; Wd.center = [0, 0]; Wd.occ = [tN.g, chk.g]; Wd.fixed = [S.sign, rp, D.pl];
    Wd.cam = cam4(19, [-.3, .6, -.4], [-.3, .5, -.4], [-.3, .5, -.4], { durs: [4, 4, 4, 4], p1: 3.8, p2: 3.8 });
    return Wd;
  }

  // ---------------------------------------------------------------- 5. BEAT 72-86 (bad): the tap fills a second pale bowl with clear water; the drops stay as separate beads on it; wall diagram water + water: two circles bump and do not merge, the "=" is crossed out; red cross; label "מי ברז"
  function s5(dur) {
    const Wd = kWf(); const S = mkScene(Wd, 0);
    S.plate.scale.set(1.67, 1.1, 1); S.plate.position.set(-1.4, .62, WZ);
    const pb = mkBowl(0xf0d6bd, 0xf8e6d4, 0xd9b99a); const PB = pb.g; PB.position.set(SPX, BR * Math.sin(TILT), HZ); PB.rotation.x = TILT; S.G.add(PB); pb.water.visible = true; pb.water.scale.set(.01, 1, .01);
    S.G.add(box(.26, .3, .22, 0xb8c0cc, { pos: [-1.95, .15, HZ] })); S.G.add(cyl(.035, .035, .35, SILV, { pos: [-1.95, .47, HZ] }));
    const arch = cyl(.03, .03, .4, SILV, { pos: [-1.75, .64, HZ] }); arch.rotation.z = PI / 2; S.G.add(arch);
    S.G.add(cyl(.03, .03, .1, SILV, { pos: [-1.55, .59, HZ] })); S.G.add(cyl(.06, .06, .03, RED, { pos: [-1.95, .67, HZ] }));
    const tapS = cyl(.014, .014, 1, WATER, { ink: false }); tapS.position.set(-1.55, .3, HZ); tapS.visible = false; S.G.add(tapS);
    const beads = [[-.12, -.2], [.1, -.17], [-.02, -.1], [.15, -.05], [-.18, -.02], [.02, -.24]].map(([x, z], i) => { const b = ball(.035, 0x00e5ff); b.position.set(x, .12, z); b.visible = false; PB.add(b); return b; });
    const D = mkDiag('ww', 0); Wd.add(D.g);
    const cx = mark3d(Wd, 'cross', .45), sk = shock(Wd, 0xff4040);
    const lbl = tag(Wd, 'מי ברז', 'orange', .6);
    const XC = [-.3, .6, .2];
    Wd.on(t => {
      S.flap.rotation.x = .35 + .35 * Math.sin(t * 2.2);
      const f = sm(P(.6, 2.2, t));
      pb.water.scale.set(.01 + .99 * f, 1, .01 + .99 * f); pb.water.position.y = .06 + .06 * f;
      tapS.visible = t > .4 && t < 2.6; const top = .54, bot = .15 + .06 * f; tapS.scale.y = top - bot; tapS.position.y = (top + bot) / 2;
      S.drops(t, { on: true, t0: 2.0, pd: 1.0, landY: .2 });
      beads.forEach((b, k) => { b.visible = t > 2.9 + k * 1.0; b.position.y = .13 + .008 * Math.sin(t * 2 + k); });
      const bump = P(2.5, 7, t), sep = .38 - .2 * Math.abs(Math.sin(bump * PI * 2));
      D.A.position.x = 1.0 + sep; D.B.position.x = 1.0 - sep;
      D.cross.scale.x = Math.max(.01, sm(P(3.6, 4.4, t)));
      const cr = markSet(Wd, cx, XC, popE(P(3.6, 4.4, t)) * .6, .04 * Math.sin(t * 3));
      sk.set([cr.p[0], cr.p[1], cr.p[2] - .2], P(3.6, 4.2, t), 1.0);
      lbl.set(Wd.camObj ? belowOf(Wd, cr.p, .31 * cr.s + .2) : XC, popE(P(4.0, 4.8, t)), 0);
      S.fixedFaces(t, { talk: 0, smile: -.6, look: [-.6, 0], surprise: t > 3.6 ? 1 : 0 }, { talk: .3 * talkAmt(t, 17), smile: -.6, look: [-.5, 0], surprise: t > 3.6 ? 1 : 0 });
    });
    Wd.mustSee = [{ g: S.G, name: 'tap and pale bowl', from: 0, to: 14, minW: .14 }, { g: D.g, name: 'water + water diagram', from: 0, to: 14, minW: .12 }];
    Wd.heroes = [S.BW, S.CP]; Wd.center = [0, 0]; Wd.occ = [lbl.g, cx.g]; Wd.fixed = [S.sign, S.plate, D.pl];
    const t5 = [-.4, .5, -.4];
    Wd.cam = cam4(23, [-.3, .6, -.4], t5, t5);
    return Wd;
  }

  // ---------------------------------------------------------------- 6. BEAT 86-100 (good): the teaspoon glides in an arc and lies low INSIDE the bowl, handle on the back rim; the bowl slides under the spout; the move arrow turns green and the bowl slides along it and back; green check; tag "כפית בקערה"
  function s6(dur) {
    const Wd = kWf(); const S = mkScene(Wd, 0); hideStuff(S);
    const MV = new THREE.Group(); Wd.add(MV);
    const mp = texPlane(1.0, .56, (c, W, H) => {
      c.fillStyle = '#fbfbfb'; c.beginPath(); c.roundRect(W * .02, H * .04, W * .96, H * .92, H * .12); c.fill(); c.lineWidth = H * .03; c.strokeStyle = '#3f9a4a'; c.stroke();
      c.strokeStyle = '#e8802a'; c.lineWidth = H * .05; c.beginPath(); c.moveTo(W * .18, H * .2); c.lineTo(W * .27, H * .45); c.lineTo(W * .72, H * .45); c.lineTo(W * .81, H * .2); c.stroke();
      c.strokeStyle = '#9aa4b2'; c.lineWidth = H * .035; c.beginPath(); c.moveTo(W * .32, H * .41); c.lineTo(W * .83, H * .18); c.stroke();
      c.fillStyle = '#9aa4b2'; c.beginPath(); c.ellipse(W * .33, H * .405, W * .045, H * .03, 0, 0, 2 * PI); c.fill();
    }, { cw: 640 });
    mp.position.set(.6, .72, WZ + .01); MV.add(mp);
    const wd = []; for (let i = 0; i < 6; i++) { const d = box(.09, .025, .02, GREY, { pos: [.33 + i * .11, .52, WZ + .04] }); MV.add(d); wd.push(d); }
    const wh = [box(.1, .025, .02, GREY, { pos: [.95, .54, WZ + .04], rot: [0, 0, -.6] }), box(.1, .025, .02, GREY, { pos: [.95, .5, WZ + .04], rot: [0, 0, .6] })]; wh.forEach(h => MV.add(h));
    const fd = []; for (let i = 0; i < 7; i++) { const d = box(.1, .02, .05, GREY, { pos: [-1.1 + i * .12, .012, .05] }); Wd.add(d); fd.push(d); }
    const fh = [box(.14, .02, .05, GREY, { pos: [-.35, .012, .02], rot: [0, .6, 0] }), box(.14, .02, .05, GREY, { pos: [-.35, .012, .08], rot: [0, -.6, 0] })]; fh.forEach(h => Wd.add(h));
    const chk = mark3d(Wd, 'check', .5), sk = shock(Wd, 0x6dff9a);
    const tN = tag(Wd, 'כפית בקערה', 'green', .6);
    const AT = [1.0, .5, .2];
    const a0 = [.95, .75, -.3];
    Wd.on(t => {
      S.flap.rotation.x = .35 + .35 * Math.sin(t * 2.2);
      const slide = sm(P(2.4, 3.6, t)), move = sm(P(5, 7, t)) - sm(P(8, 10, t));
      const bx = t < 2.4 ? BX0 : (lerp(BX0, SPX, slide) + .75 * move * (t > 3.6 ? 1 : 0));
      S.BW.position.x = bx;
      S.SPN.visible = t > .8;
      if (S.SPN.visible) {
        const g = P(1.0, 1.9, t), tgt = [bx, S.BW.position.y, HZ];
        const p = g < 1 ? arcPt(a0, tgt, g, .2) : tgt;
        S.SPN.position.set(p[0], p[1], p[2]); S.SPN.rotation.x = TILT * sm(g); S.SPN.scale.setScalar(popE(P(.8, 1.2, t)));
      }
      S.drops(t, { on: t > 3.6, t0: 3.8, pd: 1.0, landY: .2 });
      const gc = t > 3.4 ? GRN : GREY;
      wd.forEach(d => d.material.color.set(gc)); wh.forEach(d => d.material.color.set(gc)); fd.forEach(d => d.material.color.set(gc)); fh.forEach(d => d.material.color.set(gc));
      const cr = markSet(Wd, chk, AT, popE(P(3.8, 4.6, t)) * .6, .04 * Math.sin(t * 3));
      sk.set([cr.p[0], cr.p[1], cr.p[2] - .2], P(3.8, 4.4, t), 1.0);
      tN.set(Wd.camObj ? belowOf(Wd, cr.p, .31 * cr.s + .2) : AT, popE(P(4.2, 5.0, t)), 0);
      S.fixedFaces(t, { talk: 0, smile: .3 + .7 * sm(P(3.6, 4.6, t)), look: [.4, 0] }, { talk: .3 * talkAmt(t, 17), smile: .5 + .5 * sm(P(3.6, 4.6, t)), look: [-.4, 0] });
    });
    Wd.mustSee = [{ g: MV, name: 'spoon in bowl and move arrow', from: 0, to: 14, minW: .12 }];
    Wd.heroes = [S.BW, S.CP]; Wd.center = [0, 0]; Wd.occ = [tN.g, chk.g]; Wd.fixed = [S.sign, mp];
    Wd.cam = cam4(27, [-.3, .6, -.4], [-.3, .5, -.4], [-.3, .5, -.4]);
    return Wd;
  }

  // ---------------------------------------------------------------- ANSWER 100-120: both heroes on a low counter: the bowl (spoon lying low inside) under the spout, the cup beside it, both smiling; the air conditioner, the pipe and the sign behind; slow crane; no cross, no check
  function answerBg(dur) {
    const LIFT = 1.0;
    const Wd = kWf(); const S = mkScene(Wd, LIFT); hideStuff(S);
    S.BW.position.x = SPX; S.SPN.visible = true; S.SPN.position.copy(S.BW.position); S.SPN.rotation.x = TILT;
    S.sign.material.color.setScalar(1);
    Wd.on(t => {
      S.flap.rotation.x = .35 + .35 * Math.sin(t * 2.2);
      S.SPN.position.copy(S.BW.position);
      S.drops(t, { on: true, t0: .3, pd: 1.0, landY: .2 });
      S.fixedFaces(t, { talk: .25 * talkAmt(t, 17), smile: 1, look: [.3, 0] }, { talk: .25 * talkAmt(t, 62), smile: 1, look: [-.3, 0] });
    });
    Wd.heroes = [S.BW, S.CP]; Wd.center = [0, 0]; Wd.occ = []; Wd.mustSee = []; Wd.ansD = 6.4;
    Wd.camAns = cuts([[20, HH(crane([0, 1.6, -1.0], { dur: 20, dist0: 5.2, dist1: 4.8, h0: .3, h1: .5, a0: 8, a1: -6, fov0: 42, fov1: 42, ease: 'out' }), 28)]]);
    return Wd;
  }

  return { hook, scenes: [s1, s2, s3, s4, s5, s6], answer: answerBg };
};

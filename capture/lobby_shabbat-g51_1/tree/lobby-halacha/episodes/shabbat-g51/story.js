// shabbat-g51 story (05/12/2026) - an adjustable walking stick vs a shtender (section C of storyboards_v33.md). Objects only, no human figures.
// Built from shabbat-g50 (room, camera rig, tags, faces). Heroes: the wooden shtender (left) and the yellow tape-measure box (right), side by side, 1.6 apart.
// The walking stick lies almost flat on the table in front of them (turned about 10 degrees), never upright.
window.STORY = function (K) {
  const { THREE, box, cyl, ball, mkWorld, cuts, pullOut, truck, crane, insert, handheld, punch, pushIn, face, talkAmt,
          mark3d, shock, popE, ease, prog, lerp, texPlane, bill, fitText, FONT } = K;
  const PI = Math.PI, sm = ease.sm, P = (a, b, t) => prog(t, a, b);
  const HH = (c, sd) => handheld(c, .03, sd);
  const T = .5, HZ = -.3;                            // table top, hero depth
  const SHX = -.8, TMX = .8;                         // heroes side by side, about 1.6 apart
  const STY = T + .32, STZ = .45, STROT = .17;       // the stick: lies on a low rack in the free middle between the heroes, turned about 10 degrees
  const SKX = .32, SKY = .65;                        // stick scale: short enough to fit between the two heroes
  const WALLZ = -1.75;                               // wall panels, in front of the back wall
  const CHY = 1.42, CHS = .75;                         // height chart centre and scale (low and small, so it fits with the stick)
  const ROW1 = 1.25, ROW2 = 1.7;                     // day-dot rows on the wall (above the heroes)
  const TAGL = [-1.5, 1.0, .5], TAGR = [1.5, 1.0, .5];
  const S4Y = .4;                                    // the stamp, the mallet and the plaque stand higher in beat 4, clear of the stick
  const WIDE = { t: [0, .6, .3], d: 3.6 };
  const RED = 0xd42a2a, GRN = 0x3f9a4a, GOLD = 0xffd060, BLU = 0x2f6ad0, GREY = 0x9a9a9a, YEL = 0xf2c230;
  const SILV = 0xe8ecf2, BLK = 0x222222, BRN = 0x7a4f32, WOOD = 0xb07d48, DWOOD = 0x8a5a34, WHITE = 0xfbfbfb;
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

  // a small up-down arrow over a day dot: three parts (shaft and two heads)
  function upDown(x, y) {
    const parts = [box(.05, .12, .03, GREY, { pos: [x, y, WALLZ + .04] }), ball(.03, GREY), ball(.03, GREY)];
    parts[1].position.set(x, y + .085, WALLZ + .04); parts[2].position.set(x, y - .085, WALLZ + .04);
    return parts;
  }
  const dot = (x, y, z) => { const b = ball(.05, GREY); b.position.set(x, y, z); return b; };

  // ---------------------------------------------------------------- the set and all props
  function mkScene(Wd) {
    const add = (m, p) => { if (p) m.position.set(p[0], p[1], p[2]); Wd.add(m); return m; };
    // room: back wall, floor, rug, low wide wooden bench (top at T)
    add(box(12, 5, .3, 0xf1dcb8), [0, 2.5, -2.0]);
    add(box(12, .12, 4.6, 0x9a6a3a), [0, -.06, -.3]);
    add(box(3.4, .03, 2.4, 0xd9485a), [0, .015, .3]);
    add(box(5.0, .1, 2.2, WOOD), [0, T - .05, .3]);
    [[-2.3, -.7], [2.3, -.7], [-2.3, 1.2], [2.3, 1.2]].forEach(([x, z]) => add(box(.12, T - .1, .12, BRN), [x, (T - .1) / 2, z]));

    // hero 1: the shtender, a wide low reading stand (base box, short column, slanted top board); face on the base front
    const SH = new THREE.Group(); SH.position.set(SHX, 0, HZ); Wd.add(SH);
    SH.add(box(.7, .2, .45, WOOD, { pos: [0, T + .1, 0] }));
    SH.add(box(.16, .22, .2, DWOOD, { pos: [0, T + .31, 0] }));
    const topB = box(.74, .04, .5, WOOD, { pos: [0, T + .52, -.03] }); topB.rotation.x = -.5; SH.add(topB);
    const shF = face(Wd, { w: .22, parent: SH, pos: [0, T + .1, .235], seed: 41 });

    // hero 2: the yellow tape-measure box, face on the front; its tongue and hook lie on the table at its side
    const TM = new THREE.Group(); TM.position.set(TMX, 0, HZ); Wd.add(TM);
    TM.add(box(.7, .45, .5, YEL, { pos: [0, T + .225, 0] }));
    const tmF = face(Wd, { w: .3, parent: TM, pos: [0, T + .25, .26], seed: 58 });
    const tongue = new THREE.Group(); tongue.position.set(TMX + .35, 0, HZ); Wd.add(tongue);
    tongue.add(box(.55, .025, .07, 0xdddddd, { pos: [.275, T + .013, 0] }));
    tongue.add(box(.05, .04, .1, SILV, { pos: [.57, T + .02, 0] }));

    // the walking stick, lying almost flat on the table (never upright): outer silver tube, black inner tube with 5 holes,
    // brass push-button, brown grip with knob at the handle end, rubber tip at the sliding end
    const STK = new THREE.Group(); STK.position.set(-.02, STY, STZ); STK.rotation.y = STROT; STK.scale.set(SKX, SKY, SKY); Wd.add(STK);
    const outer = cyl(.05, .05, 1.2, SILV); outer.rotation.z = PI / 2; outer.position.set(-.25, 0, 0); STK.add(outer);
    const btn = cyl(.03, .03, .05, GOLD, { pos: [-.12, .07, 0] }); STK.add(btn);
    const grip = cyl(.06, .06, .22, BRN); grip.rotation.z = PI / 2; grip.position.set(-.97, 0, 0); STK.add(grip);
    const knob = ball(.075, BRN); knob.position.set(-1.1, 0, 0); STK.add(knob);
    const IN = new THREE.Group(); IN.position.set(.3, 0, 0); STK.add(IN);
    const inner = cyl(.035, .035, .8, BLK); inner.rotation.z = PI / 2; IN.add(inner);
    [-.25, -.12, 0, .12, .25].forEach(x => { const h = ball(.018, 0x555555); h.position.set(x, .036, 0); IN.add(h); });
    const tip = cyl(.04, .035, .07, 0x111111); tip.rotation.z = PI / 2; tip.position.set(.43, 0, 0); IN.add(tip);
    // dashed outline (beat 4, not finished) and solid golden outline (finished): both around the stick
    const dashed = new THREE.Group(); STK.add(dashed);
    for (let i = 0; i < 9; i++) dashed.add(box(.1, .02, .03, GREY, { pos: [-1.0 + i * .25, .15, 0] }));
    const mat = texPlane(2.4, .34, paint('#f3e6cf'), { cw: 512 }); mat.rotation.x = -PI / 2; mat.position.set(.05, -.065, 0); STK.add(mat);
    const solid = new THREE.Group(); STK.add(solid);
    solid.add(box(2.3, .02, .03, GOLD, { pos: [.1, .15, 0] })); solid.add(box(2.3, .02, .03, GOLD, { pos: [.1, -.15, 0] }));
    solid.add(box(.02, .3, .03, GOLD, { pos: [-1.1, 0, 0] })); solid.add(box(.02, .3, .03, GOLD, { pos: [1.3, 0, 0] }));
    dashed.visible = false; solid.visible = false;
    // the low wooden rack under the stick (a real plank on two legs, it stands on the table)
    const hL = (STY - T) / SKY;
    STK.add(box(2.7, .06, .55, DWOOD, { pos: [.1, -.12, 0] }));
    STK.add(box(.1, hL - .15, .1, BRN, { pos: [-.95, -.15 - (hL - .15) / 2, 0] }));
    STK.add(box(.1, hL - .15, .1, BRN, { pos: [1.15, -.15 - (hL - .15) / 2, 0] }));
    STK.updateMatrixWorld(true);
    const BTNW = STK.localToWorld(new THREE.Vector3(-.12, .07, 0));

    // the padlock that locks the stick button (3 or more parts)
    const PADY = BTNW.y + .16;
    const PAD = new THREE.Group(); PAD.position.set(BTNW.x, PADY, BTNW.z + .12); PAD.scale.setScalar(1.5); Wd.add(PAD);
    PAD.add(box(.2, .16, .1, GOLD, { pos: [0, 0, 0] }));
    PAD.add(box(.12, .05, .04, SILV, { pos: [0, .1, 0] }));
    PAD.add(box(.03, .1, .03, SILV, { pos: [-.05, .05, 0] }));
    PAD.add(box(.03, .1, .03, SILV, { pos: [.05, .05, 0] }));
    const padFace = texPlane(.2, .16, paint('#ffd060'), { cw: 128 }); padFace.position.set(0, 0, .056); PAD.add(padFace);

    // height chart on the wall: three lines with small arrows, and a marker that jumps between them
    const CH = new THREE.Group(); CH.position.set(0, CHY, WALLZ); CH.scale.setScalar(CHS); Wd.add(CH);
    CH.add(box(2.2, .9, .04, WHITE, { pos: [0, 0, 0] }));
    const chBoard = texPlane(2.2, .9, paint('#fbfbfb'), { cw: 512 }); chBoard.position.set(0, 0, .03); CH.add(chBoard);
    [-.3, 0, .3].forEach(y => {
      CH.add(box(1.7, .03, .03, 0x3a3a46, { pos: [0, y, .03] }));
      CH.add(box(.14, .04, .03, RED, { pos: [-.85, y, .03] })); CH.add(ball(.035, RED)); CH.children[CH.children.length - 1].position.set(-.92, y, .03);
      CH.add(box(.14, .04, .03, RED, { pos: [.85, y, .03] })); CH.add(ball(.035, RED)); CH.children[CH.children.length - 1].position.set(.92, y, .03);
    });
    const marker = ball(.07, GOLD); marker.position.set(0, -.3, .06); CH.add(marker);

    // the Shabbat table piece on the left: white cloth, two challot under a cover, a silver goblet (no candles)
    const SB = new THREE.Group(); SB.position.set(-2.0, T, -.1); Wd.add(SB);
    const cloth = box(.9, .02, .6, 0xffffff, { pos: [0, .01, 0] }); SB.add(cloth);
    SB.add(box(.22, .12, .2, 0xc98a3a, { pos: [-.15, .08, 0] }));
    SB.add(box(.22, .12, .2, 0xc98a3a, { pos: [.15, .08, 0] }));
    SB.add(box(.5, .05, .38, 0xfbfbfb, { pos: [0, .2, 0] }));
    SB.add(cyl(.08, .06, .2, SILV, { pos: [.35, .1, .15] }));

    // the Shabbat sign on the wall (lights up in beat 2)
    const sign = texPlane(.5, .16, drawText('שבת', INK), { cw: 320 }); sign.position.set(1.7, 1.5, WALLZ + .04); Wd.add(sign);

    // stamp plate "כלי גמור" (standing disc on a white back plate), with the mallet above it and the blue plaque behind it
    const stamp = new THREE.Group(); Wd.add(stamp);
    // the stamp stands in the free middle of the table, between the two heroes (no prop behind a hero)
    const stampBack = cyl(.22, .22, .02, WHITE); stampBack.rotation.x = PI / 2; stampBack.position.set(0, T + .2 + S4Y, -.5); stamp.add(stampBack);
    const disc = cyl(.18, .18, .04, GOLD); disc.rotation.x = PI / 2; disc.position.set(0, T + .2 + S4Y, -.48); stamp.add(disc);
    const stampTxt = texPlane(.34, .1, drawText('כלי גמור', INK), { cw: 512 }); stampTxt.position.set(0, T + .2 + S4Y, -.47); stamp.add(stampTxt);
    stampTxt.material.opacity = 0;
    // the mallet: its pivot is the centre of the head, so it can be scaled up from there
    const mallet = new THREE.Group(); mallet.position.set(0, T + .49 + S4Y, -.5); Wd.add(mallet);
    mallet.add(box(.2, .12, .12, BRN));
    mallet.add(cyl(.03, .03, .36, BRN, { pos: [0, .24, 0] }));
    mallet.add(cyl(.05, .05, .04, SILV, { pos: [0, .42, 0] }));
    const mHead = texPlane(.2, .12, paint('#7a4f32'), { cw: 128 }); mHead.position.set(0, 0, .065); mallet.add(mHead);
    mallet.scale.setScalar(1.8);
    // the plaque hangs on the wall above the stamp and the mallet (clear of the tape tongue and the heroes)
    const plaque = new THREE.Group(); Wd.add(plaque);
    plaque.add(box(.95, .3, .06, BLU, { pos: [0, 1.58, WALLZ + .1] }));
    plaque.add(box(.9, .04, .08, 0x14408f, { pos: [0, 1.43, WALLZ + .1] }));
    const plaqueTxt = texPlane(.88, .24, drawWhite('רש״י: מכה בפטיש'), { cw: 640 }); plaqueTxt.position.set(0, 1.58, WALLZ + .14); plaque.add(plaqueTxt); plaque.position.set(.75, -.2, 0);

    // day-dot rows: a 12-day timeline with a pinned bar (beat 3), a 7-day row with arrows (beats 5 and 6), the red row with one arrow and a bar
    const dots12 = new THREE.Group(); dots12.position.set(0, ROW1, 0); Wd.add(dots12);
    for (let i = 0; i < 12; i++) dots12.add(dot(1.5 - i * .236, 0, WALLZ + .04));
    const b12 = texPlane(2.9, .5, paint('#f3e6cf'), { cw: 512 }); b12.position.set(.15, .08, WALLZ + .02); dots12.add(b12);
    const bar12 = new THREE.Group(); bar12.position.set(0, ROW2, 0); Wd.add(bar12);
    bar12.add(box(2.7, .05, .04, 0x3a3a46, { pos: [.2, 0, WALLZ + .04] }));
    bar12.add(cyl(.02, .02, .16, GOLD, { pos: [.2, .1, WALLZ + .04] }));
    bar12.add(cyl(.04, .04, .05, GOLD, { pos: [1.55, 0, WALLZ + .04] }));
    const bp12 = texPlane(2.7, .1, paint('#3a3a46'), { cw: 256 }); bp12.position.set(.2, 0, WALLZ + .045); bar12.add(bp12);
    // the small copy of the stick at the first day (its inner tube slides once and clicks)
    const mini = new THREE.Group(); mini.position.set(0, ROW1, 0); Wd.add(mini);
    const miniTube = cyl(.035, .035, .42, SILV, { pos: [1.85, 0, WALLZ + .06] }); miniTube.rotation.z = PI / 2; mini.add(miniTube);
    const miniIn = cyl(.025, .025, .3, BLK, { pos: [1.85, 0, WALLZ + .06] }); miniIn.rotation.z = PI / 2; mini.add(miniIn);
    const rowG = new THREE.Group(); rowG.position.set(0, ROW1, 0); Wd.add(rowG);
    const bgG = texPlane(2.2, .6, paint('#f3e6cf'), { cw: 512 }); bgG.position.set(1.1, .14, WALLZ + .02); rowG.add(bgG);
    const rowGArrows = [];
    for (let i = 0; i < 7; i++) { const x = 1.9 - i * .27; rowG.add(dot(x, 0, WALLZ + .04)); rowGArrows.push(upDown(x, .26)); rowGArrows[i].forEach(p => rowG.add(p)); }
    rowG.add(texPlane(.5, .13, drawText('סטנדר', '#1f6a2a'), { cw: 512 })); rowG.children[rowG.children.length - 1].position.set(-.4, 0, WALLZ + .04);
    const rowR = new THREE.Group(); rowR.position.set(0, ROW1, 0); Wd.add(rowR);
    const bgR = texPlane(2.2, .6, paint('#f3e6cf'), { cw: 512 }); bgR.position.set(1.1, .14, WALLZ + .02); rowR.add(bgR);
    for (let i = 0; i < 7; i++) rowR.add(dot(1.9 - i * .27, 0, WALLZ + .04));
    const rowRArrow = upDown(1.9, .26); rowRArrow.forEach(p => rowR.add(p));
    rowR.add(box(1.4, .06, .04, RED, { pos: [.955, .26, WALLZ + .04] }));
    rowR.add(cyl(.02, .02, .14, GOLD, { pos: [.955, .36, WALLZ + .04] }));
    rowR.add(texPlane(.5, .12, drawWhite('לתמיד'), { cw: 512 })); rowR.children[rowR.children.length - 1].position.set(.955, .26, WALLZ + .07);
    rowR.add(texPlane(.5, .13, drawText('מקל', '#c01f1f'), { cw: 512 })); rowR.children[rowR.children.length - 1].position.set(-.4, 0, WALLZ + .04);
    rowR.children.forEach(c => { if (c.material && c.material.color && c.geometry) { /* keep original colours */ } });
    rowGArrows.forEach(parts => parts.forEach(p => p.material.color.set(GREY)));
    rowRArrow.forEach(p => p.material.color.set(GREY));

    return { BTNW, PADY, SH, TM, shF, tmF, topB, tongue, STK, IN, btn, marker, PAD, SB, cloth, sign, stamp, stampTxt, mallet, plaque, CH,
             dashed, solid, dots12, bar12, mini, miniIn, rowG, rowR, rowGArrows, rowRArrow, plaqueTxt };
  }

  // show only the props a beat uses; the heroes and the stick are always on screen
  const UNITS = ['CH', 'PAD', 'sign', 'stamp', 'mallet', 'plaque', 'rowG', 'rowR', 'dots12', 'bar12', 'mini', 'dashed', 'solid'];
  function hideAll(S) { UNITS.forEach(k => { S[k].visible = false; }); }
  function show(S, keys) { keys.forEach(k => { S[k].visible = true; }); }
  // the stick slides its inner tube: ext is the extra length (0 closed, 0.35 fully out)
  const setExt = (S, ext) => { S.IN.position.x = .3 + ext; };

  // camera rig: four shots (wide, medium on the action, insert, pull-out); sizes alternate; punch times are beat-local times
  const cam4 = (n, W, M, I, LW, durs) => {
    const [d1, d2, d3, d4] = durs || [3.5, 4, 3.5, 3];
    return cuts([
      [d1, HH((W.push ? pushIn : truck)(W.t, { dur: d1, dist0: W.d, dist1: W.d - .2, h0: .6, h1: .5, a0: W.a ? W.a[0] : -3, a1: W.a ? W.a[1] : 3, fov0: 42, fov1: 42 }), n)],
      [d2, HH(punch(pushIn(M.t, { dur: d2, dist0: M.d, dist1: M.d - .1, h0: .3, h1: .3, a0: 3, a1: -2, fov0: 42, fov1: 42 }), [M.p]), n + 1)],
      [d3, HH(punch(insert(I.t, { dur: d3, dist0: I.d, dist1: I.d - .1, h0: .2, h1: .25, a0: -3, a1: 2, fov0: 42, fov1: 42 }), [I.p]), n + 2)],
      [d4, HH(pullOut(LW.t, { dur: d4, dist0: LW.d, dist1: LW.d + .2, h0: .4, h1: .45, a0: -2, a1: 2, fov0: 42, fov1: 42 }), n + 3)]
    ]);
  };

  // ---------------------------------------------------------------- 0. HOOK 0-14: extreme close-up on the blinking brass button, pull out; the stick slides out a little and back; the shtender and the tape side by side below; "?" above
  function hook(dur) {
    const Wd = kWf(); const S = mkScene(Wd); hideAll(S);
    const qT = tag(Wd, '?', 'grey', .8);
    Wd.on(t => {
      setExt(S, .175 * Math.max(0, Math.sin(PI * P(1, 4.5, t))));
      S.btn.scale.setScalar(1 + .8 * Math.max(0, Math.sin(2 * PI * t * 1.2)));
      S.shF.set(t, { talk: 0, smile: .2, look: [-.2, 0] });
      S.tmF.set(t, { talk: t > 2 ? .35 * talkAmt(t, 17) : 0, smile: .2, look: [.2, 0] });
      qT.set(TAGL, popE(P(9.5, 10.5, t)) * .9, .05 * Math.sin(t * 4));
    });
    Wd.heroes = [S.SH, S.TM]; Wd.mustSee = []; Wd.center = [0, 0]; Wd.occ = [qT.g]; Wd.qPos = [-.2, STZ]; Wd.qSize = .9;
    Wd.cam = cuts([
      [1.5, HH(pullOut([S.BTNW.x, S.BTNW.y, S.BTNW.z], { dur: 1.5, dist0: 1.0, dist1: 2.6, h0: .25, h1: .5, a0: -10, a1: 8, fov0: 30, fov1: 40 }), 1)],
      [5.5, HH(punch(truck(WIDE.t, { dur: 5.5, dist0: WIDE.d, dist1: WIDE.d, h0: .4, h1: .4, a0: -3, a1: 3, fov0: 42, fov1: 42 }), [2.4]), 2)],
      [7.0, HH(pullOut(WIDE.t, { dur: 7.0, dist0: WIDE.d, dist1: WIDE.d + .4, h0: .4, h1: .6, a0: 3, a1: -3, fov0: 42, fov1: 42 }), 3)]
    ]);
    return Wd;
  }

  // ---------------------------------------------------------------- 1. BEAT 14-28 (no mood): the stick's inner tube slides out and in between three lengths, the button clicks into each hole; the height chart marker jumps between the three lines; the tape stretches its tongue; tag "מתכוונן"
  function s1(dur) {
    const Wd = kWf(); const S = mkScene(Wd); hideAll(S); show(S, ['CH']);
    const tN = tag(Wd, 'מתכוונן', 'blue', .72);
    Wd.on(t => {
      const ext = .175 * (1 - Math.cos(2 * PI * t / 4.8));
      setExt(S, ext);
      S.marker.position.y = -.3 + .3 * Math.round(ext / .175);    // the hole the button clicked into
      S.btn.scale.setScalar(1 + .3 * Math.abs(Math.sin(2 * PI * t / 2.4)));
      S.tongue.scale.x = 1 + .5 * (ext / .35);
      S.shF.set(t, { talk: 0, smile: 0, look: [-.3, 0] });
      S.tmF.set(t, { talk: .4 * talkAmt(t, 17), smile: 0, look: [.3, 0] });
      tN.set(TAGL, popE(P(.5, 1.5, t)), 0);
    });
    Wd.mustSee = [{ g: S.STK, name: 'stick', from: 0, to: 14, minW: .14 }, { g: S.CH, name: 'height chart', from: 0, to: 14, minW: .14 }];
    Wd.heroes = [S.SH, S.TM]; Wd.center = [0, 0]; Wd.occ = [tN.g]; Wd.fixed = [S.CH, S.STK];
    Wd.cam = cam4(7, { t: [0, .7, .3], d: 3.6 }, { t: [0, .75, .5], d: 3.0, p: 5.4 }, { t: [-.1, .8, .5], d: 2.9, p: 9.0 }, { t: [0, .7, .3], d: 3.6 });
    return Wd;
  }

  // ---------------------------------------------------------------- 2. BEAT 28-42 (bad): the Shabbat piece glows and the sign lights up; the inner tube starts to slide; the padlock snaps shut on the button and the tube stops; red cross + shock; label "לשנות גובה"
  function s2(dur) {
    const Wd = kWf(); const S = mkScene(Wd); hideAll(S); show(S, ['PAD', 'sign']);
    const cx = mark3d(Wd, 'cross', .45), sk = shock(Wd, 0xff4040);
    const lbl = tag(Wd, 'לשנות גובה', 'orange', .6);
    const XC = [1.35, 1.15, .5];
    Wd.on(t => {
      setExt(S, .1 + .12 * sm(P(1, 3.2, t)));                              // the tube slides, then the padlock stops it
      S.PAD.position.y = lerp(S.PADY + .18, S.PADY, sm(P(2.6, 3.6, t)));
      const lit = sm(P(.5, 2, t));
      S.cloth.material.color.copy(cWhite).lerp(cGold, lit);
      S.sign.material.color.setScalar(lerp(.35, 1, lit));
      const cr = markSet(Wd, cx, XC, popE(P(3.6, 4.4, t)) * .6, .04 * Math.sin(t * 3));   // lands at 3.6 s (first third), stays to the end
      sk.set([cr.p[0], cr.p[1], cr.p[2] - .2], P(3.6, 4.2, t), 1.0);
      lbl.set(Wd.camObj ? belowOf(Wd, cr.p, .31 * cr.s + .2) : XC, popE(P(4.0, 4.8, t)), 0);
      S.shF.set(t, { talk: 0, smile: -.6, look: [-.2, 0], surprise: t > 3.6 ? 1 : 0 });
      S.tmF.set(t, { talk: .3 * talkAmt(t, 17), smile: -.6, look: [.2, 0], surprise: t > 3.6 ? 1 : 0 });
    });
    Wd.mustSee = [{ g: S.STK, name: 'stick', from: 0, to: 14, minW: .14 }, { g: S.PAD, name: 'padlock', from: 0, to: 14, minW: .05 }];
    Wd.heroes = [S.SH, S.TM]; Wd.center = [0, 0]; Wd.occ = [lbl.g, cx.g]; Wd.fixed = [S.sign, S.PAD];
    Wd.cam = cam4(11, WIDE, { t: [0, .7, .3], d: 2.8, p: 5.2 }, { t: [-.1, .85, .5], d: 2.6, p: 9.0 }, WIDE);
    return Wd;
  }

  // ---------------------------------------------------------------- 3. BEAT 42-56 (no mood, no check): a timeline on the wall, right-to-left: the small stick at the first day slides once and clicks; twelve day dots; above them one straight bar with a pin (the same unchanged length); tag "מצב קבוע"
  function s3(dur) {
    const Wd = kWf(); const S = mkScene(Wd); hideAll(S); show(S, ['dots12', 'bar12', 'mini']);
    S.dots12.position.y = ROW1 - .03; S.mini.position.y = ROW1 - .03; S.bar12.position.y = ROW2 + .1;
    const tN = tag(Wd, 'מצב קבוע', 'blue', .72);
    Wd.on(t => {
      setExt(S, 0);
      S.miniIn.position.x = 1.85 + .12 * Math.sin(PI * P(1, 2.2, t));
      S.bar12.children[0].material.color.set(t > 6 ? BLU : 0x3a3a46);
      S.dots12.children.forEach((d, i) => d.material.color.set(t > 2 + i * .2 ? BLU : GREY));
      S.shF.set(t, { talk: 0, smile: 0, look: [-.3, 0] });
      S.tmF.set(t, { talk: .3 * talkAmt(t, 17), smile: 0, look: [.3, 0] });
      tN.set(TAGL, popE(P(.5, 1.5, t)), 0);
    });
    Wd.mustSee = [{ g: S.dots12, name: 'timeline', from: 0, to: 14, minW: .14 }, { g: S.bar12, name: 'pinned bar', from: 0, to: 14, minW: .14 }];
    Wd.heroes = [S.SH, S.TM]; Wd.center = [0, 0]; Wd.occ = [tN.g]; Wd.fixed = [S.dots12, S.bar12, S.STK];
    Wd.cam = cam4(15, { t: [0, .85, .3], d: 3.6 }, { t: [.2, .9, .3], d: 3.1, p: 4.5 }, { t: [.2, .95, -.2], d: 3.0, p: 9.0 }, { t: [0, .85, .3], d: 3.6 });
    return Wd;
  }

  // ---------------------------------------------------------------- 4. BEAT 56-72 (16 s, no mood): close on the stick: loose wobble and a dashed outline (not finished); the button clicks into its hole, the wobble stops, the outline becomes solid gold; the mallet taps ONCE on the stamp plate, "כלי גמור" appears; the blue plaque "רש״י: מכה בפטיש" pops in beside it
  function s4(dur) {
    const Wd = kWf(); const S = mkScene(Wd); hideAll(S); show(S, ['stamp', 'mallet', 'plaque', 'dashed', 'solid']);
    Wd.on(t => {
      setExt(S, 0);
      const click = sm(P(2.6, 3.4, t));
      S.STK.rotation.z = .05 * (1 - click) * Math.sin(t * 7);
      S.btn.scale.setScalar(1 + .3 * Math.sin(PI * P(2.6, 3.2, t)));
      S.dashed.visible = t < 3.0; S.solid.visible = t >= 3.0;
      S.mallet.position.y = T + .49 + S4Y + .28 * Math.abs(2 * P(7, 8, t) - 1);          // one tap: up, down onto the plate, up
      S.stampTxt.material.opacity = sm(P(7.5, 8.3, t));
      S.plaqueTxt.material.opacity = .25 + .75 * sm(P(9, 10.5, t));
      S.shF.set(t, { talk: 0, smile: 0, look: [-.3, 0] });
      S.tmF.set(t, { talk: .3 * talkAmt(t, 17), smile: 0, look: [.3, 0] });
    });
    Wd.mustSee = [{ g: S.STK, name: 'stick', from: 0, to: 16, minW: .14 }, { g: S.mallet, name: 'mallet', from: 0, to: 16, minW: .04 },
                  { g: S.stamp, name: 'stamp plate', from: 0, to: 16, minW: .05 }, { g: S.plaque, name: 'plaque', from: 0, to: 16, minW: .1 }];
    Wd.heroes = [S.SH, S.TM]; Wd.center = [0, 0]; Wd.occ = [];
    Wd.cam = cam4(19, { t: [0, .95, .3], d: 3.6, a: [-.3, .3], push: 1 }, { t: [.3, .95, .3], d: 3.3, p: 6 }, { t: [.3, 1.0, .45], d: 3.1, p: 12 }, { t: [0, .95, .3], d: 3.6 }, [4.5, 4, 3.5, 4]);
    return Wd;
  }

  // ---------------------------------------------------------------- 5. BEAT 72-86 (good): the shtender's top board slides up and down; a row of 7 day dots right-to-left, each with an up-down arrow that lights in turn; green check + sparkles; tag "סטנדר - תדיר"
  function s5(dur) {
    const Wd = kWf(); const S = mkScene(Wd); hideAll(S); show(S, ['rowG']); S.rowG.position.y = ROW1 - .15;
    const chk = mark3d(Wd, 'check', .5), sk = shock(Wd, 0x6dff9a);
    const tN = tag(Wd, 'סטנדר - תדיר', 'green', .72);
    const AT = [-1.55, 1.5, .55];
    Wd.on(t => {
      S.topB.position.y = T + .52 + .06 * Math.sin(t * 2.4) * (t > 1 ? 1 : 0);
      S.rowGArrows.forEach((parts, i) => { const lit = t >= 1.8 + i * .8; parts.forEach(p => p.material.color.set(lit ? GRN : GREY)); });
      const cr = markSet(Wd, chk, AT, popE(P(1.0, 2.0, t)) * .6, .04 * Math.sin(t * 3));
      sk.set([cr.p[0], cr.p[1], cr.p[2] - .2], P(1.0, 1.8, t), 1.0);
      S.shF.set(t, { talk: 0, smile: .3 + .7 * sm(P(1, 2, t)), look: [.3, 0] });
      S.tmF.set(t, { talk: .3 * talkAmt(t, 17), smile: .5, look: [.3, 0] });
      tN.set(Wd.camObj ? belowOf(Wd, cr.p, .31 * cr.s + .2) : AT, popE(P(1.5, 2.2, t)), 0);
    });
    Wd.mustSee = [{ g: S.rowG, name: 'day row with arrows', from: 1, to: 14, minW: .14 }];
    Wd.heroes = [S.SH, S.TM]; Wd.center = [0, 0]; Wd.occ = [tN.g, chk.g]; Wd.fixed = [S.rowG];
    Wd.cam = cam4(23, WIDE, { t: [-.2, .7, .3], d: 2.8, p: 5.4 }, { t: [.2, 1.0, -.5], d: 2.8, p: 9.0 }, WIDE);
    return Wd;
  }

  // ---------------------------------------------------------------- 6. BEAT 86-100 (bad): two rows on the wall: upper green row "סטנדר" with an arrow over every dot; lower red row "מקל" with an arrow only on the first dot at the right, then one long bar with a pin over the other dots and "לתמיד"; the stick on the rack with the padlock; red cross beside the stick; label "מקל - לתמיד"
  function s6(dur) {
    const Wd = kWf(); const S = mkScene(Wd); hideAll(S); show(S, ['rowG', 'rowR', 'PAD']);
    S.rowG.scale.set(.6, .6, 1); S.rowR.scale.set(.6, .6, 1); S.rowG.position.y = 1.52; S.rowR.position.y = 1.1;
    S.rowGArrows.forEach(parts => parts.forEach(p => p.material.color.set(GRN)));
    S.rowRArrow.forEach(p => p.material.color.set(RED));
    const cx = mark3d(Wd, 'cross', .45), sk = shock(Wd, 0xff4040);
    const lbl = tag(Wd, 'מקל - לתמיד', 'orange', .6);
    const XC = [1.35, .95, .5];
    Wd.on(t => {
      const cr = markSet(Wd, cx, XC, popE(P(3.5, 4.5, t)) * .6, .04 * Math.sin(t * 3));
      sk.set([cr.p[0], cr.p[1], cr.p[2] - .2], P(3.5, 4.3, t), 1.0);
      lbl.set(Wd.camObj ? belowOf(Wd, cr.p, .31 * cr.s + .2) : XC, popE(P(4.2, 5.0, t)), 0);
      S.shF.set(t, { talk: 0, smile: -.6, look: [-.2, 0], surprise: t > 3.5 ? 1 : 0 });
      S.tmF.set(t, { talk: .3 * talkAmt(t, 17), smile: -.4, look: [.2, 0], surprise: t > 3.5 ? 1 : 0 });
    });
    Wd.mustSee = [{ g: S.rowG, name: 'green row', from: 0, to: 14, minW: .14 }, { g: S.rowR, name: 'red row with bar', from: 0, to: 14, minW: .14 },
                  { g: S.PAD, name: 'padlock', from: 0, to: 14, minW: .05 }];
    Wd.heroes = [S.SH, S.TM]; Wd.center = [0, 0]; Wd.occ = [lbl.g, cx.g]; Wd.fixed = [S.PAD];
    Wd.cam = cam4(27, { t: [.3, 1.0, .3], d: 3.4 }, { t: [.3, 1.05, .2], d: 3.2, p: 5.0 }, { t: [.3, 1.1, .1], d: 3.2, p: 9.0 }, { t: [.2, 1.0, .3], d: 3.8 });
    return Wd;
  }

  // ---------------------------------------------------------------- ANSWER 100-120: the shtender and the tape side by side, the stick resting on the table with the padlock, the Shabbat piece glowing; slow crane; no cross, no check
  function answerBg(dur) {
    const Wd = kWf(); const S = mkScene(Wd); hideAll(S); show(S, ['PAD']);
    setExt(S, 0);
    // one low shelf across the table: both heroes stand on it, so they sit in the safe area of the crane shot
    const LIFT = .5;
    Wd.add(box(4.6, LIFT, 1.0, WOOD, { pos: [0, T + LIFT / 2, HZ] }));
    S.SH.position.y = LIFT; S.TM.position.y = LIFT; S.tongue.position.y = LIFT;
    S.cloth.material.color.copy(cGold);
    Wd.on(t => {
      S.shF.set(t, { talk: .25 * talkAmt(t, 17), smile: 1, look: [-.3, 0] });
      S.tmF.set(t, { talk: .25 * talkAmt(t, 62), smile: 1, look: [.3, 0] });
    });
    Wd.heroes = [S.SH, S.TM]; Wd.center = [0, 0]; Wd.occ = []; Wd.mustSee = []; Wd.ansD = 6.4;
    Wd.camAns = cuts([[20, HH(crane([0, 1.6, -1.0], { dur: 20, dist0: 5.2, dist1: 4.8, h0: .3, h1: .5, a0: 8, a1: -6, fov0: 42, fov1: 42, ease: 'out' }), 28)]]);
    return Wd;
  }

  return { hook, scenes: [s1, s2, s3, s4, s5, s6], answer: answerBg };
};

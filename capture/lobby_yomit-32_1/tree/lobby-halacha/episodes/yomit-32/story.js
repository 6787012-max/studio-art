// yomit-32 story: "קניות בתשעת הימים" (halacha yomit 32). Storyboard A in storyboards_v33.md (05/12/2026).
// Built from episodes/yomit-31/story.js (same helpers, camera, faces, tags, checks, strip).
// NO people, NO figures. Heroes: a woven SHOPPING BASKET and a fat green WALLET, side by side on the floor.
// Everything is a function of local time t. No Math.random, no Date.
window.STORY = function (K) {
  const { THREE, box, cyl, ball, mkWorld, cuts, pullOut, pushIn, orbitShot, crane, handheld, punch, face, talkAmt,
          mark3d, shock, popE, ease, prog, clamp, lerp, texPlane, bill, fitText, FONT } = K;
  const HH = (c, sd) => handheld(c, .03, sd);
  const sm = ease.sm, P = (a, b, t) => prog(t, a, b), PI = Math.PI;
  const FB = { talk: 0, smile: .3, look: [0, 0], surprise: 0, open: 1 };
  const F = (f, t, o) => f.set(t, Object.assign({}, FB, o));
  // one camera shot: fn(target, ...) with dur, [dist0,dist1], [h0,h1], [a0,a1], [fov0,fov1], handheld seed, optional punch times
  const V = (fn, tg, dur, d, h, a, f, sd, pn) => {
    let c = fn(tg, { dur, dist0: d[0], dist1: d[1], h0: h[0], h1: h[1], a0: a[0], a1: a[1], fov0: f[0], fov1: f[1] });
    if (pn) c = punch(c, pn);
    return HH(c, sd);
  };

  // ---------------------------------------------------------------- positions (metres; floor y=0; back wall z=-2.4; counter top TOP at z=COUNTER_Z; heroes on the floor at z=-0.9)
  const TOP = .52, COUNTER_Z = -1.6;
  const BASKET = [-.8, 0, -.9], WALLET = [.8, 0, -.9];
  const CROSS = [0, 1.45, -.9], CROSS_LBL = [0, 1.05, -.5], CHK = [.6, 1.2, -.9];         // mark in the gap between the heroes, its label under it
  const TAGL = [0, 1.05, -2.1];                                   // beat tag above the gap (centred, never over a face)
  const STRIP_Y = .6, STRIP_Z = -2.22, SEG0 = 1.2, SEG_DX = -.3;   // nine days strip (10th pale segment = after the sale)
  const LOCK_STRIP = [0, .66, -2.1];
  const STAR = [0, 1.1, -2.1], RIBBON = [-.03, 1.1, -2.18];       // red sale ribbon over the nine segments, star hangs above it
  const CUT_X = -1.37;                                            // exactly between the ninth segment and the pale one
  const JEWEL = [0, TOP, -1.3], HOVER = [BASKET[0], .8, BASKET[2]];
  const GOB = [-1.35, TOP, COUNTER_Z], TRAY = [0, TOP, COUNTER_Z], PRICE = [1.42, TOP, COUNTER_Z];
  const RACK = [1.2, TOP, COUNTER_Z], DIAL = [-1.35, 1.2, -2.2];
  const STOVE = [.45, TOP, COUNTER_Z], SHELFPOT = [1.55, 1.22, -2.2], BT = [0, TOP, -1.45], BT4 = [-.55, TOP, -1.45];
  const HOUR = [-.75, TOP, COUNTER_Z];
  const LOCK_FRONT = [-.55, .85, -1.2];                          // fix 05/12: closes in the free air between the jewellery box and the basket, never over the basket
  const CLR_FLOOR = 0xb98a5a;
  const REDP = ['#ffe3e3', '#8a1a1a', '#d33b3b'];
  const GREENP = ['#e4f8e6', '#1f6a2a', '#3f9a4a'];
  const BLUEP = ['#dbe9ff', '#14408f', '#2f6ad0'];

  // ---------------------------------------------------------------- frame fit (fix 4, 05/12): copied from halashon-31. Labels and marks are slid along the camera ray into the safe frame
  // NDC x -0.80..0.80, y -0.33..0.60 (the check limit is x +-0.86, y -0.40..0.66). Each placed item registers its screen rect (Wd.slots); the next one avoids the heroes, Wd.fixed objects and earlier slots.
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
    const dd = Math.min(d, 3.2);   // drawn nearer than the props (same apparent size)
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

  // ---------------------------------------------------------------- tags (every tag is fitted into the frame by placeFit)
  function bb(Wd, w, h, draw, cw) {
    const m = texPlane(w, h, draw, { cw: cw || 512, ro: 9 }), g = new THREE.Group(), inner = new THREE.Group();
    inner.add(m); g.add(inner); g.visible = false; Wd.add(g); bill(Wd, g);
    return { g, m, set(pos, s, rz, a) { g.visible = s > .01 && (a === undefined || a > .01); if (!g.visible) return;
      let p = pos, se = s * .8; if (Wd.camObj) { const r = placeFit(Wd, pos, w, h, s * .8, .6, .3, 0, 0); p = r.p; se = r.s; }
      g.position.set(p[0], p[1], p[2]); inner.scale.setScalar(se); inner.rotation.z = rz || 0; m.material.opacity = a === undefined ? 1 : a; } };
  }
  const drawTag = (text, bg, fg, border) => (c, W2, H) => {
    c.fillStyle = bg; c.beginPath(); c.roundRect(W2 * .03, H * .06, W2 * .94, H * .88, H * .3); c.fill();
    c.lineWidth = H * .07; c.strokeStyle = border; c.stroke();
    c.direction = 'rtl'; c.textAlign = 'center'; c.textBaseline = 'middle';
    const f = fitText(c, text, { maxW: W2 * .86, maxLines: 1, max: H * .62, min: H * .2, lh: 1.1 });
    c.font = `700 ${f.size}px ${FONT}`; c.fillStyle = fg; c.fillText(f.lines[0] || '', W2 / 2, H * .54);
  };
  const T2 = (Wd, w, text, pal, h) => bb(Wd, w, h || .3, drawTag(text, pal[0], pal[1], pal[2]));

  function sparks(Wd, c, r) {
    return Array.from({ length: 6 }, (_, i) => { const b = ball(.045, 0xffe36a); b.visible = false; Wd.add(b);
      return { b, c, r, a: i / 6 * 2 * PI, i }; });
  }
  const sparkUp = (S, t, a0, a1) => S.forEach(s => {
    const k = popE(P(a0, a0 + .6, t)) * (a1 === undefined ? 1 : 1 - P(a1, a1 + .8, t));
    s.b.visible = k > .01;
    s.b.position.set(s.c[0] + Math.cos(s.a + t * 2) * s.r, s.c[1] + Math.sin(s.a + t * 2) * s.r, s.c[2]);
    s.b.scale.setScalar(Math.max(.001, k * (.8 + .4 * Math.abs(Math.sin(t * 4 + s.i)))));
  });

  // padlock: gold body, a shackle that can lift (no cylinders for the body)
  function makeLock(parent, p) {
    const g = new THREE.Group(); g.position.set(p[0], p[1], p[2]); parent.add(g);
    g.add(box(.14, .1, .05, 0xd4a017));
    const sh = new THREE.Group(); sh.position.y = .05; g.add(sh);
    [-.04, .04].forEach(x => { const b = box(.02, .07, .02, 0xb0b0b0); b.position.set(x, .035, 0); sh.add(b); });
    const top = box(.1, .02, .02, 0xb0b0b0); top.position.y = .07; sh.add(top);
    return { g, sh };
  }
  // a soft flat plane (no text): a glow or a sheen laid on a surface
  const glow = (w, h, col, op, p) => {
    const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshBasicMaterial({ color: col, transparent: true, opacity: op, depthWrite: false, fog: false }));
    m.position.set(p[0], p[1], p[2]); return m;
  };
  const sheen = (w, d, col, op, p) => { const m = glow(w, d, col, op, p); m.rotation.x = -PI / 2; return m; };
  // a real, visible backing board of the set, directly behind a prop (a must-see prop is measured by this board)
  const plate = (parent, w, h, p, col) => {
    const m = texPlane(w, h, (c, W2, H) => { c.fillStyle = col; c.beginPath(); c.roundRect(W2 * .02, H * .02, W2 * .96, H * .96, H * .08); c.fill(); }, { cw: 256 });
    m.position.set(p[0], p[1], p[2]); parent.add(m); return m;
  };
  const grp = (Wd, p) => { const g = new THREE.Group(); g.position.set(p[0], p[1], p[2]); Wd.add(g); return g; };
  // a star outline (flat shape): R outer radius, r inner radius, n points
  function starShape(R, r, n) {
    const s = new THREE.Shape();
    for (let i = 0; i < n * 2; i++) {
      const a = i * PI / n - PI / 2, rr = i % 2 ? r : R;
      if (i === 0) s.moveTo(Math.cos(a) * rr, Math.sin(a) * rr); else s.lineTo(Math.cos(a) * rr, Math.sin(a) * rr);
    }
    s.closePath(); return s;
  }

  // ---------------------------------------------------------------- the room: wall, nine-days strip, counter, the two heroes; props are built per beat
  function room(Wd) {
    Wd.on((t, cam) => { Wd.camObj = cam; Wd.slots = []; });   // runs before the scene callbacks: they fit labels to the live camera
    const back = box(12, 6, .2, 0xf3e3c8); back.position.set(0, 2.5, -2.4); Wd.add(back);
    const floor = box(14, .1, 10, CLR_FLOOR); floor.position.set(0, -.05, -1.2); Wd.add(floor);

    // strip "תשעת הימים": nine segments, then a tenth pale one (after the nine days); right-to-left
    const sBack = box(3.6, .36, .04, 0xf6e6c0); sBack.position.set(0, STRIP_Y, STRIP_Z - .02); Wd.add(sBack);
    // the wall label of the strip: a fitted tag (never cut by the frame edge); sLab.visible switches it off
    const sLab = { visible: true }, sLabB = bb(Wd, 1.1, .22, drawTag('תשעת הימים', '#f6e6c0', '#5a3010', '#b8862a'));
    Wd.on(t => { sLabB.set([.75, .92, STRIP_Z + .02], sLab.visible ? 1 : 0, 0, 1); });
    const seg = Array.from({ length: 10 }, (_, i) => {
      const x = SEG0 + i * SEG_DX;
      const mk = (col, vis) => { const b = box(.26, .17, .05, col); b.position.set(x, STRIP_Y + .05, STRIP_Z); b.visible = vis; Wd.add(b); return b; };
      return { dim: mk(i < 9 ? 0xcfc8b8 : 0xc9dcee, true), amb: mk(0xffc53a, false), grn: mk(0x3fbf5b, false) };
    });
    const lockS = makeLock(Wd, LOCK_STRIP);

    // low wide wooden counter in front of the wall (top surface at TOP)
    const counter = box(3.2, .5, .7, 0xb07a4a); counter.position.set(0, .25, COUNTER_Z); Wd.add(counter);
    const ctop = box(3.3, .04, .78, 0x8a5a30); ctop.position.set(0, TOP - .02, COUNTER_Z); Wd.add(ctop);

    // SHOPPING BASKET (hero): a wide low woven cylinder, a flat handle lying behind it, face on the front (+z)
    const basket = grp(Wd, BASKET);
    const bBody = cyl(.42, .36, .34, 0x9a6a3a); bBody.position.y = .17; basket.add(bBody);
    const bRim = cyl(.44, .44, .05, 0x6e4422); bRim.position.y = .355; basket.add(bRim);
    [.1, .24].forEach(y => { const w = cyl(.425, .365, .025, 0xc08a4f); w.position.y = y; basket.add(w); });
    const bHandle = box(.9, .03, .06, 0x6e4422); bHandle.position.set(0, .02, -.5); basket.add(bHandle);
    const basketF = face(Wd, { w: .34, parent: basket, pos: [0, .18, .44], seed: 10 });

    // WALLET (hero): a low wide green rounded block, a flap on top, a golden clasp at the side, face on the front
    const wallet = grp(Wd, WALLET);
    const wBody = ball(.3, 0x1e7a3a); wBody.scale.set(1.3, .55, .8); wBody.position.y = .17; wallet.add(wBody);
    const wFlap = box(.5, .02, .3, 0x145a2a); wFlap.position.set(0, .31, .02); wallet.add(wFlap);
    const walletClasp = new THREE.Group(); walletClasp.position.set(.4, .17, 0); wallet.add(walletClasp);
    const cB = box(.08, .1, .05, 0xd4a017); cB.position.set(0, 0, .12); walletClasp.add(cB);
    const cR = box(.04, .04, .02, 0xffe36a); cR.position.set(0, 0, .15); walletClasp.add(cR);
    const walletF = face(Wd, { w: .3, parent: wallet, pos: [0, .17, .27], seed: 11 });

    // red sale star (hangs above the ribbon) and the red sale ribbon over the nine segments
    const star = grp(Wd, STAR); star.visible = false;
    const starBody = new THREE.Mesh(new THREE.ShapeGeometry(starShape(.34, .14, 5)), new THREE.MeshBasicMaterial({ color: 0xd62828, side: THREE.DoubleSide }));
    starBody.position.z = .03; star.add(starBody);
    const starRim = new THREE.Mesh(new THREE.ShapeGeometry(starShape(.38, .18, 5)), new THREE.MeshBasicMaterial({ color: 0x7a0f0f, side: THREE.DoubleSide }));
    star.add(starRim);
    plate(star, .4, .4, [0, 0, -.03], '#f7ead2');   // a pale sale board behind the star: the star is measurable as a must-see prop
    const starTag = bb(Wd, .44, .2, drawTag('מבצע', '#ffffff', '#d62828', '#d62828'));   // fitted into the frame every frame (not a child of the star)
    Wd.on(t => { starTag.set([STAR[0], STAR[1] - .16, STAR[2] + .06], star.visible ? 1 : 0, 0, 1); });
    const ribbon = box(2.6, .14, .03, 0xd62828); ribbon.position.set(RIBBON[0], RIBBON[1], RIBBON[2]); ribbon.visible = false; Wd.add(ribbon);

    // dashed cut line between the ninth segment and the pale one, and the small scissors
    const cutG = grp(Wd, [CUT_X, 0, STRIP_Z + .03]); cutG.visible = false;
    for (let i = 0; i < 9; i++) { const d = box(.03, .08, .02, 0x333333); d.position.set(0, .66 + i * .1, 0); cutG.add(d); }
    const scis = grp(Wd, [CUT_X + .24, 1.5, STRIP_Z + .07]);   // beside the dashed line, so the line stays clear scis.visible = false;
    const bl1 = box(.22, .02, .02, 0xc0c4cc); bl1.rotation.z = .5; scis.add(bl1);
    const bl2 = box(.22, .02, .02, 0xc0c4cc); bl2.rotation.z = -.5; scis.add(bl2);
    [-.04, .04].forEach(x => { const r = cyl(.03, .03, .012, 0xd4a017); r.rotation.x = PI / 2; r.position.set(x, -.04, 0); scis.add(r); });

    const Yr = { basket, basketF, wallet, walletF, walletClasp, star, starBody, ribbon, cutG, scis, lockS, seg, counter, sLab };
    setHeroes(Wd, Yr); Wd.fixed = [];
    Wd.dbg = Yr;
    return Yr;
  }
  function setHeroes(Wd, Y) { Wd.heroes = [Y.basket, Y.wallet]; Wd.pair = [Y.basket, Y.wallet]; }

  // ---------------------------------------------------------------- props (each built hidden or visible by its beat)
  function makeJewel(Wd, p) {                                   // jewellery box: base, cushion, a hinged lid with a gold edge
    const g = grp(Wd, p);
    const base = box(.36, .12, .24, 0x7a1f3d); base.position.y = .06; g.add(base);
    const cush = box(.3, .03, .2, 0xf4d6dd); cush.position.y = .125; g.add(cush);
    const lid = new THREE.Group(); lid.position.set(0, .12, -.12); g.add(lid);   // hinge at the back edge
    const lidB = box(.36, .03, .24, 0x9a2b52); lidB.position.set(0, .015, .12); lid.add(lidB);
    const lidR = box(.36, .05, .03, 0xd4a017); lidR.position.set(0, 0, .24); lid.add(lidR);
    return { g, lid };
  }
  function makeRingPearls(Wd) {                                 // a gold ring with a stone, and a string of five pearls
    const rg = new THREE.Group(); Wd.add(rg); rg.visible = false;
    const ring = cyl(.07, .07, .025, 0xd4a017); rg.add(ring);
    const hole = cyl(.045, .045, .03, 0xfff3c4); hole.position.y = .005; rg.add(hole);
    const stone = ball(.025, 0x7fd3ff); stone.position.set(0, .03, 0); rg.add(stone);
    const pe = new THREE.Group(); pe.position.set(0, 0, .14); rg.add(pe);
    for (let i = 0; i < 5; i++) { const b = ball(.03, 0xffffff); b.position.set(-.12 + i * .06, .02 + .02 * Math.sin(i * 1.2), 0); pe.add(b); }
    return rg;
  }
  function makeSilverSet(Wd) {                                  // silver goblet, golden tray, price tag with coins and a meter
    const gob = grp(Wd, GOB); gob.visible = false;
    const gBase = cyl(.09, .1, .02, 0xc9ced6); gBase.position.y = .01; gob.add(gBase);
    const gStem = cyl(.02, .02, .08, 0xc9ced6); gStem.position.y = .06; gob.add(gStem);
    const gCup = cyl(.08, .05, .12, 0xdde2ea); gCup.position.y = .16; gob.add(gCup);
    const tray = grp(Wd, TRAY); tray.visible = false;
    const tBase = cyl(.3, .3, .03, 0xd4a017); tBase.position.y = .015; tray.add(tBase);
    const tRim = cyl(.31, .3, .02, 0xffe36a); tRim.position.y = .035; tray.add(tRim);
    const tIn = cyl(.22, .22, .005, 0xe9b824); tIn.position.y = .04; tray.add(tIn);
    const price = grp(Wd, PRICE); price.visible = false;
    const stick = box(.02, .12, .02, 0x6b5a48); stick.position.y = .06; price.add(stick);
    const board = box(.26, .18, .02, 0xffffff); board.position.set(0, .2, 0); price.add(board);
    const coins = [0, 1, 2].map(i => { const c = cyl(.05, .05, .02, 0xd4a017); c.rotation.x = PI / 2; c.position.set(-.08 + i * .08, .2, .02); price.add(c); return c; });
    const meterBack = box(.26, .04, .02, 0x333333); meterBack.position.set(0, .32, 0); price.add(meterBack);
    const meterFill = box(.26, .04, .03, 0xd33b3b); meterFill.position.set(0, .32, .01); price.add(meterFill);
    return { gob, tray, price, coins, meterFill };
  }
  function makePot(Wd, p) {                                     // a cooking pot: body, rim, two side handles
    const g = grp(Wd, p); g.visible = false;
    const body = cyl(.22, .19, .2, 0x4a4f58); body.position.y = .1; g.add(body);
    const rim = cyl(.24, .22, .03, 0x8e949e); rim.position.y = .21; g.add(rim);
    [-1, 1].forEach(s => { const h = box(.1, .03, .03, 0x2b2b2b); h.position.set(s * .27, .18, 0); g.add(h); });
    return g;
  }
  function makeRack(Wd, p) {                                    // a plate rack: base, two uprights, back bar
    const g = grp(Wd, p);
    const base = box(.62, .03, .24, 0x8a5a30); base.position.y = .015; g.add(base);
    [-.3, .3].forEach(x => { const u = box(.03, .22, .24, 0x8a5a30); u.position.set(x, .14, 0); g.add(u); });
    const bk = box(.62, .22, .02, 0x6e4422); bk.position.set(0, .14, -.11); g.add(bk);
    return g;
  }
  function makePlate(Wd, p) {                                   // a plate standing upright: white disc with a rim ring
    const g = grp(Wd, p); g.visible = false;
    const disc = cyl(.11, .11, .015, 0xffffff); disc.rotation.x = PI / 2; g.add(disc);
    const inner = cyl(.08, .08, .017, 0xdde6f0); inner.rotation.x = PI / 2; g.add(inner);
    return g;
  }
  function makeCutlery(Wd, p) {                                 // fork, spoon and knife lying flat
    const g = grp(Wd, p); g.visible = false;
    const fh = box(.16, .01, .02, 0xc0c4cc); fh.position.set(0, .006, 0); g.add(fh);
    const fhead = box(.04, .01, .07, 0xc0c4cc); fhead.position.set(.1, .006, 0); g.add(fhead);
    [-.02, .02].forEach(z => { const t = box(.025, .01, .015, 0xc0c4cc); t.position.set(.13, .006, z); g.add(t); });
    const sBowl = cyl(.03, .03, .01, 0xd8dce4); sBowl.position.set(-.2, .006, .3); g.add(sBowl);
    const sHandle = box(.12, .01, .02, 0xd8dce4); sHandle.position.set(-.27, .006, .3); g.add(sHandle);
    const kBlade = box(.1, .01, .02, 0xe6e9ef); kBlade.position.set(.2, .006, .3); g.add(kBlade);
    const kHandle = box(.06, .012, .025, 0x9aa0a8); kHandle.position.set(.25, .006, .3); g.add(kHandle);
    return g;
  }
  function makeShirt(Wd, p) {                                   // a white folded shirt, flat on the counter (not worn)
    const g = grp(Wd, p); g.visible = false;
    const body = box(.46, .02, .4, 0xffffff); body.position.y = .01; g.add(body);
    [-.29, .29].forEach(x => { const s = box(.12, .02, .26, 0xf2f2f2); s.position.set(x, .012, 0); g.add(s); });
    const collar = box(.1, .025, .05, 0x9fb3d9); collar.position.set(0, .018, -.2); g.add(collar);
    const placket = box(.02, .026, .3, 0xd0d6e2); placket.position.set(0, .02, .03); g.add(placket);
    return g;
  }
  function makeSocks(Wd, p) {                                   // a pair of flat grey socks side by side
    const g = grp(Wd, p); g.visible = false;
    [-.1, .1].forEach(x => {
      const leg = box(.08, .02, .2, 0x8c8c8c); leg.position.set(x, .01, 0); g.add(leg);
      const foot = box(.13, .02, .07, 0x8c8c8c); foot.position.set(x + .03, .01, .13); g.add(foot);
    });
    return g;
  }
  function makeGift(Wd, p) {                                    // a wrapped box: body and two ribbons
    const g = grp(Wd, p); g.visible = false;
    const body = box(.22, .18, .22, 0xd94f70); body.position.y = .09; g.add(body);
    const ribV = box(.05, .185, .23, 0xffe36a); ribV.position.y = .09; g.add(ribV);
    const ribH = box(.23, .185, .05, 0xffe36a); ribH.position.y = .09; g.add(ribH);
    return g;
  }
  function makeDial(Wd, p) {                                    // a round meter with a needle that pivots at its centre
    const g = grp(Wd, p); g.visible = false;
    const ring = cyl(.2, .2, .03, 0x3a3a46); ring.rotation.x = PI / 2; g.add(ring);
    const face0 = cyl(.17, .17, .035, 0xffffff); face0.rotation.x = PI / 2; face0.position.z = .005; g.add(face0);
    const pivot = new THREE.Group(); pivot.position.z = .03; g.add(pivot);
    const needle = box(.14, .02, .02, 0xd33b3b); needle.position.x = .07; pivot.add(needle);
    const hub = ball(.03, 0x333333); hub.position.z = .01; pivot.add(hub);
    return { g, pivot };
  }
  function makeDown(Wd, p) {                                    // an arrow pointing down: shaft and a head with its tip at the bottom
    const g = grp(Wd, p); g.visible = false;
    const shaft = box(.04, .12, .04, 0x2f6ad0); shaft.position.y = .1; g.add(shaft);
    const head = cyl(.07, 0, .08, 0x2f6ad0); head.position.y = 0; g.add(head);
    return g;
  }
  function makeHour(Wd, p) {                                    // an hourglass: two caps, two glass cones, the sand in the top half
    const g = grp(Wd, p); g.visible = false;
    const capB = box(.18, .03, .18, 0x8a5a30); capB.position.y = .015; g.add(capB);
    const capT = box(.18, .03, .18, 0x8a5a30); capT.position.y = .285; g.add(capT);
    const up = cyl(.07, .012, .12, 0xdfe9f2); up.position.y = .21; g.add(up);
    const low = cyl(.012, .07, .12, 0xdfe9f2); low.position.y = .09; g.add(low);
    const sandU = cyl(.06, .012, .1, 0xf1c40f); sandU.position.y = .21; g.add(sandU);
    const sandL = cyl(.06, .06, .03, 0xf1c40f); sandL.position.y = .03; g.add(sandL);
    return { g, sandU, sandL };
  }
  function makeArrow(Wd, A, B, col) {                           // an arrow from A to B: shaft along local z, head at the end
    const L = Math.hypot(B[0] - A[0], B[1] - A[1], B[2] - A[2]);
    const g = new THREE.Group(); g.position.set(A[0], A[1], A[2]); Wd.add(g); g.lookAt(B[0], B[1], B[2]);
    const sh = box(.04, .04, L, col); sh.position.z = L / 2; g.add(sh);
    const hd = cyl(0, .08, .14, col); hd.rotation.x = PI / 2; hd.position.z = L; g.add(hd);
    g.scale.z = .001;
    return g;
  }
  function makeShelf(Wd) {                                      // a small wall shelf with two brackets
    const g = grp(Wd, [SHELFPOT[0], 1.2, SHELFPOT[2]]);
    const plank = box(.9, .04, .3, 0x8a5a30); g.add(plank);
    [-.35, .35].forEach(x => { const b = box(.04, .12, .26, 0x6e4422); b.position.set(x, -.08, 0); g.add(b); });
    return g;
  }
  function makeStove(Wd, p) {                                   // an empty stove ring: a dark burner with a lighter inner ring
    const g = grp(Wd, p);
    const burner = cyl(.3, .3, .01, 0x2b2b2b); burner.position.y = .005; g.add(burner);
    const inner = cyl(.22, .22, .012, 0x555555); inner.position.y = .008; g.add(inner);
    return g;
  }
  function makeDashes(Wd, p) {                                  // fix 05/12: a thick dashed silhouette of the missing pot (body, rim, two handles), standing upright on the stove, same size as makePot (dark dashes on the light plate behind)
    const g = grp(Wd, p);
    const poly = [[-.19, .0], [.19, .0], [.22, .2], [.26, .2], [.26, .235], [-.26, .235], [-.26, .2], [-.22, .2], [-.19, .0]];
    const segs = [poly.map((q, i) => [q, poly[(i + 1) % poly.length]]).slice(0, 8), [[[.26, .17], [.34, .17]]], [[[-.26, .17], [-.34, .17]]]].flat();
    const DL = .065, GP = .035;
    for (const [A, B] of segs) {
      const len = Math.hypot(B[0] - A[0], B[1] - A[1]), ang = Math.atan2(B[1] - A[1], B[0] - A[0]), n = Math.max(1, Math.round(len / (DL + GP)));
      for (let i = 0; i < n; i++) {
        const c = (i + .5) / n, d = box(Math.min(DL, len / n * .65), .042, .04, 0x2a1608);
        d.position.set(A[0] + (B[0] - A[0]) * c, .05 + A[1] + (B[1] - A[1]) * c, 0); d.rotation.z = ang; g.add(d);
      }
    }
    return g;
  }

  // ================================================================ HOOK 0-14: the red sale star turns slowly, pull out to the two heroes; the wallet's clasp twitches; "?" above
  function hook(dur) {
    const Wd = mkWorld({}); const Y = room(Wd);
    Y.star.visible = true; Y.ribbon.visible = true;
    Wd.on(t => {
      Y.star.rotation.y = .6 * Math.sin(t * .6);                                  // the sale sign turns slowly
      Y.walletClasp.rotation.z = .5 * Math.sin(t * 9) * (t > 6 ? 1 : 0);           // the wallet's clasp twitches
      F(Y.basketF, t, { smile: -.2, look: [.3, .2], talk: t > 1 ? .4 * talkAmt(t, 61) : 0 });
      F(Y.walletF, t, { smile: -.3, look: [-.3, .2], talk: t > 9 ? .4 * talkAmt(t, 62) : 0 });
    });
    Wd.occ = []; Wd.center = [0, .4]; Wd.qPos = [0, -1.0];
    Wd.cam = cuts([
      [3.5, V(pullOut, [0, .3, -1.6], 3.5, [4.6, 4.8], [.46, .5], [4, -3], [42, 42], 41)],
      [4, V(pullOut, [0, .3, -1.3], 4, [3.5, 3.8], [.46, .46], [-4, 4], [42, 42], 42)],
      [3.5, V(orbitShot, [0, .35, -1.2], 3.5, [4.2, 4.0], [.55, .55], [-10, 8], [42, 42], 43)],
      [3, V(pushIn, [-.1, .3, -1.0], 3, [4.6, 4.3], [.5, .45], [6, -4], [42, 38], 44, [1.8])]]);
    return Wd;
  }

  // ================================================================ BEAT 1 (14, bad): the jewellery box opens; a gold ring and pearls rise and glide to the basket; a padlock snaps shut in front of it; they slide back into the box and the lid closes; red cross; label "תכשיטים"
  function s1(dur) {
    const Wd = mkWorld({}); const Y = room(Wd); setHeroes(Wd, Y);
    const J = makeJewel(Wd, JEWEL); plate(J.g, .9, .28, [0, .22, -.16], '#e9d8b8');
    const RG = makeRingPearls(Wd);
    const LK = makeLock(Wd, LOCK_FRONT); LK.g.visible = false;
    const CX = mark3d(Wd, 'cross', .45), SK = shock(Wd, 0xff5a5a);
    const LBL = T2(Wd, .9, 'תכשיטים', REDP, .26);
    const SPJ = sparks(Wd, HOVER, .2);
    Wd.on(t => {
      const open = sm(P(0, 1.2, t)) * (1 - sm(P(11.2, 12.4, t)));
      J.lid.rotation.x = -1.9 * open;
      const f1 = sm(P(1.5, 4, t)), f2 = sm(P(8.3, 10.3, t));
      const f = f1 * (1 - f2);
      const inside = [JEWEL[0], TOP + .14, JEWEL[2]];
      RG.position.set(lerp(inside[0], HOVER[0], f), lerp(inside[1], HOVER[1], f) + .35 * Math.sin(f * PI), lerp(inside[2], HOVER[2], f));
      RG.visible = !(f2 >= 1 && open < .05);
      LK.g.visible = t > 3.0; LK.g.scale.setScalar(Math.max(.001, popE(P(3.0, 3.6, t)) * 1.4));
      LK.sh.position.y = .05 + .07 * (1 - sm(P(3.3, 3.8, t)));              // the shackle snaps shut
      sparkUp(SPJ, t, 2.6, 7.6);
      const cr = markSet(Wd, CX, CROSS, popE(P(3.9, 4.5, t)) * .9, 0);
      SK.set(cr.p, P(3.9, 4.6, t), 1.2);
      LBL.set(Wd.camObj ? belowOf(Wd, cr.p, .31 * cr.s + .2) : CROSS_LBL, popE(P(4.5, 5.2, t)), 0, 1);
      F(Y.basketF, t, { smile: t > 3.8 ? -.5 : .3, look: [0, .2], surprise: t > 3.9 && t < 8.5 ? 1 : 0, talk: t > 1 && t < 3.6 ? .3 * talkAmt(t, 181) : 0 });
      F(Y.walletF, t, { smile: t > 3.8 ? -.4 : .2, look: [-.2, .2], talk: t > 3.6 ? .3 * talkAmt(t, 182) : 0 });
    });
    Wd.fixed = [J.g];
    Wd.mustSee = [{ g: J.g, name: 's1-jewel', from: 0, to: 14, minW: .05 }];
    Wd.occ = []; Wd.center = [0, .4];
    Wd.cam = cuts([
      [3.5, V(orbitShot, [-.4, .5, -1.2], 3.5, [4.2, 4.0], [.5, .5], [-8, 6], [42, 42], 111)],
      [4.5, V(pushIn, [-.3, .5, -1.2], 4.5, [4.0, 3.7], [.5, .5], [6, -4], [42, 42], 112, [.2])],
      [3, V(orbitShot, [-.4, .5, -1.2], 3, [3.6, 3.8], [.5, .5], [-6, 8], [42, 42], 113)],
      [3, V(pullOut, [-.2, .5, -1.2], 3, [3.8, 4.6], [.5, .5], [-4, 4], [42, 42], 114)]]);
    return Wd;
  }

  // ================================================================ BEAT 2 (14, bad): the silver goblet and the golden tray stand on the counter; the price tag grows, its coins go from 1 to 3 and the meter fills; the wallet shrinks back, frightened; red cross; label "יקרי ערך"
  function s2(dur) {
    const Wd = mkWorld({}); const Y = room(Wd); setHeroes(Wd, Y);
    const S = makeSilverSet(Wd);
    plate(S.gob, .3, .34, [0, .24, -.12], '#e4e9f0'); plate(S.tray, .72, .3, [0, .24, -.2], '#c9a46a'); plate(S.price, .6, .36, [0, .2, -.12], '#d9c6a0');
    S.gob.visible = true; S.tray.visible = true; S.price.visible = true;
        const CX = mark3d(Wd, 'cross', .45), SK = shock(Wd, 0xff5a5a);
    const LBL = T2(Wd, 1.0, 'יקרי ערך', REDP, .26);
    Wd.on(t => {
      const g = sm(P(.5, 3.5, t));
      S.price.scale.setScalar(.5 + .6 * g);
      S.coins[1].scale.setScalar(Math.max(.001, sm(P(1.2, 2.0, t))));
      S.coins[2].scale.setScalar(Math.max(.001, sm(P(2.4, 3.2, t))));
      S.meterFill.scale.x = Math.max(.001, g); S.meterFill.position.x = -.13 + .13 * g;
      S.price.rotation.y = .08 * Math.sin(t * 1.3);                                // nothing stays still
      S.tray.rotation.y = .05 * Math.sin(t * .9);
      const sh = sm(P(3, 4.5, t));
      Y.wallet.scale.setScalar(1 - .15 * sh); Y.wallet.position.z = WALLET[2] - .15 * sh;   // the wallet shrinks back
      const cr = markSet(Wd, CX, CROSS, popE(P(3.8, 4.5, t)) * .9, 0);
      SK.set(cr.p, P(3.8, 4.6, t), 1.2);
      LBL.set(Wd.camObj ? belowOf(Wd, cr.p, .31 * cr.s + .2) : CROSS_LBL, popE(P(4.4, 5.1, t)), 0, 1);
      F(Y.basketF, t, { smile: t > 3.8 ? -.5 : .2, look: [.3, .4], surprise: t > 3.8 ? 1 : 0, talk: t < 3.6 ? .3 * talkAmt(t, 191) : 0 });
      F(Y.walletF, t, { smile: t > 3 ? -.8 : .2, look: [-.5, .2], surprise: t > 3 ? 1 : 0, talk: t > 4 ? .3 * talkAmt(t, 192) : 0 });
    });
    Wd.fixed = [S.gob, S.tray, S.price];
    Wd.mustSee = [{ g: S.gob, name: 's2-goblet', from: 0, to: 14, minW: .04 }, { g: S.tray, name: 's2-tray', from: 0, to: 14, minW: .05 }, { g: S.price, name: 's2-price', from: 0, to: 14, minW: .04 }];
    Wd.occ = []; Wd.center = [0, .4];
    Wd.cam = cuts([
      [4, V(orbitShot, [0, .5, -1.2], 4, [4.2, 4.0], [.5, .5], [-10, 6], [42, 42], 121)],
      [4, V(pushIn, [.1, .5, -1.2], 4, [4.0, 3.8], [.5, .5], [6, -4], [42, 42], 122, [.1])],
      [3, V(orbitShot, [0, .5, -1.2], 3, [3.6, 3.7], [.5, .5], [-6, 8], [42, 42], 123)],
      [3, V(pullOut, [0, .5, -1.2], 3, [3.5, 4.2], [.5, .5], [-4, 4], [42, 42], 124)]]);
    return Wd;
  }

  // ================================================================ BEAT 3 (14, no mood): the plates, the pot and the cutlery glide in a row toward the basket; the dial's needle falls from full to low and the items turn back one after another; the pot stays; an arrow pointing down; tag "למעט"
  function s3(dur) {
    const Wd = mkWorld({}); const Y = room(Wd); setHeroes(Wd, Y);
    makeRack(Wd, RACK);
    const pl = [makePlate(Wd, [.9, TOP + .14, COUNTER_Z]), makePlate(Wd, [1.2, TOP + .14, COUNTER_Z]), makePlate(Wd, [1.5, TOP + .14, COUNTER_Z])];
    pl.forEach(p => { p.visible = true; });
    const pot = makePot(Wd, [.15, TOP, -1.3]); pot.visible = true; plate(pot, .6, .3, [0, .25, -.2], '#d8cbb0');
    const cut = makeCutlery(Wd, [.95, TOP, -1.3]); cut.visible = true; plate(cut, .5, .3, [0, .26, -.14], '#c9a46a');
    const dial = makeDial(Wd, DIAL); dial.g.visible = true; plate(dial.g, .52, .52, [0, 0, -.05], '#e6dccb');
        const down = makeDown(Wd, [DIAL[0], .65, DIAL[2]]); down.visible = true;
    const TG = T2(Wd, 1.3, 'למעט', BLUEP, .28);
    // [object, start, row end, return index (null = stays in the row)]
    const movers = [
      [pl[0], [.9, TOP + .14, COUNTER_Z], [-1.4, TOP + .14, COUNTER_Z], 2],
      [pl[1], [1.2, TOP + .14, COUNTER_Z], [-1.15, TOP + .14, COUNTER_Z], 1],
      [pl[2], [1.5, TOP + .14, COUNTER_Z], [-.9, TOP + .14, COUNTER_Z], 0],
      [cut, [.95, TOP, -1.3], [.35, TOP, -1.3], 3],
      [pot, [.15, TOP, -1.3], [-.55, TOP, -1.3], null]];
    Wd.on(t => {
      const fg = sm(P(1, 4.5, t));
      movers.forEach(([o, s, e, k]) => {
        const fr = k === null ? 0 : sm(P(8 + k, 9.2 + k, t));
        const pos = s.map((v, i) => lerp(lerp(v, e[i], fg), v, fr));
        o.position.set(pos[0], pos[1], pos[2]);
      });
      dial.pivot.rotation.z = lerp(.75, -.75, sm(P(2, 8, t)));                   // full down to low
      TG.set(TAGL, popE(P(.8, 1.5, t)), 0, 1);
      down.scale.setScalar(Math.max(.001, popE(P(.5, 1.2, t))));
      F(Y.basketF, t, { smile: t > 8 ? .6 : .2, look: [0, .3], talk: t > 1 && t < 12 ? .3 * talkAmt(t, 211) : 0 });
      F(Y.walletF, t, { smile: .1, look: [.2, .2], talk: t > 1 && t < 12 ? .3 * talkAmt(t, 212) : 0 });
    });
    Wd.fixed = [dial.g, cut, pot];
    Wd.mustSee = [{ g: dial.g, name: 's3-dial', from: 0, to: 14, minW: .04 }, { g: cut, name: 's3-cutlery', from: 0, to: 14, minW: .05 }, { g: pot, name: 's3-pot', from: 0, to: 14, minW: .05 }];
    Wd.occ = []; Wd.center = [-.3, .5];
    Wd.cam = cuts([
      [4, V(orbitShot, [-.3, .6, -1.3], 4, [5.0, 4.8], [.6, .6], [-8, 6], [44, 44], 131)],
      [4, V(pushIn, [-.5, .5, -1.4], 4, [4.6, 4.0], [.6, .5], [6, -4], [44, 42], 132)],
      [3, V(orbitShot, [-.2, .6, -1.3], 3, [4.2, 4.4], [.5, .6], [-6, 8], [44, 44], 133)],
      [3, V(pullOut, [-.2, .6, -1.3], 3, [4.4, 5.2], [.6, .7], [-4, 4], [44, 44], 134)]]);
    return Wd;
  }

  // ================================================================ BEAT 4 (16, good): on the strip the "today" segment lights up; the empty stove ring with a dashed outline; the pot glides down from the shelf into the outline, then into the basket; green check; the basket smiles; tag "נצרך עכשיו"
  function s4(dur) {
    const Wd = mkWorld({}); const Y = room(Wd); setHeroes(Wd, Y);
    makeShelf(Wd);
    const pot = makePot(Wd, SHELFPOT); pot.visible = true; plate(pot, .6, .26, [0, .2, -.07], '#d8cbb0');
    makeStove(Wd, STOVE);
    const outline = makeDashes(Wd, STOVE); plate(outline, .84, .4, [0, .22, -.06], '#e6d5b0');
    const CK = mark3d(Wd, 'check', .45), SPK = sparks(Wd, CHK, .15);
    const TG = T2(Wd, 1.3, 'נצרך עכשיו', GREENP);
    const TD = T2(Wd, .6, 'היום', GREENP, .22);
    Wd.on(t => {
      // today = the first segment (right end, clear of the wall padlock): amber, then green
      Y.seg[0].dim.visible = false; Y.seg[0].amb.visible = t < .9; Y.seg[0].grn.visible = t >= .9;
      TD.set([SEG0, .84, STRIP_Z + .03], popE(P(.6, 1.2, t)), 0, 1);
      const fa = sm(P(1, 2.8, t)), fb = sm(P(2.9, 4.6, t));
      const pa = [lerp(SHELFPOT[0], STOVE[0], fa), lerp(SHELFPOT[1], TOP + .5, fa) + .25 * Math.sin(fa * PI), lerp(SHELFPOT[2], STOVE[2], fa)];
      const pb = [lerp(STOVE[0], BT4[0], fb), lerp(TOP + .5, BT4[1], fb), lerp(STOVE[2], BT4[2], fb)];
      const pp = fb > 0 ? pb : pa;
      pot.position.set(pp[0], pp[1], pp[2]);
      Y.basket.position.y = .02 * Math.sin(t * 2) * (t > 5 ? 1 : 0);             // the basket bobs with pleasure
      const ck = markSet(Wd, CK, CHK, popE(P(4.5, 5.2, t)) * .9, 0);
      sparkUp(SPK, t, 4.8, 9);
      TG.set(Wd.camObj ? belowOf(Wd, ck.p, .31 * ck.s + .2) : TAGL, popE(P(5.2, 6.0, t)), 0, 1);
      F(Y.basketF, t, { smile: t > 4.6 ? 1 : .3, look: [0, .3], talk: t > 5 ? .3 * talkAmt(t, 221) : 0 });
      F(Y.walletF, t, { smile: .3, look: [.3, .2], talk: t > 2 && t < 4.5 ? .3 * talkAmt(t, 222) : 0 });
    });
    Wd.fixed = [outline, pot];
    Wd.mustSee = [{ g: outline, name: 's4-outline', from: 0, to: 16, minW: .05 }, { g: pot, name: 's4-pot', from: 0, to: 16, minW: .05 }];
    Wd.occ = []; Wd.center = [0, .4];
    Wd.cam = cuts([
      [4, V(orbitShot, [.1, .5, -1.2], 4, [4.6, 4.5], [.5, .5], [-8, 6], [44, 44], 141)],
      [4.4, V(pushIn, [.1, .5, -1.2], 4.4, [4.4, 4.0], [.5, .45], [5, -5], [44, 42], 142, [.8])],
      [4, V(orbitShot, [0, .5, -1.2], 4, [4.2, 4.2], [.5, .5], [7, -7], [44, 44], 143)],
      [3.6, V(pullOut, [0, .5, -1.2], 3.6, [4.2, 4.6], [.5, .6], [-4, 4], [44, 44], 144)]]);
    return Wd;
  }

  // ================================================================ BEAT 5 (14, bad): the white folded shirt and the grey socks glide toward the basket; a small card "שהחיינו" floats above the socks and fades; a padlock snaps shut in their way and they slide back; red cross; label "בגדים"
  function s5(dur) {
    const Wd = mkWorld({}); const Y = room(Wd); setHeroes(Wd, Y);
    const shirt = makeShirt(Wd, [.6, TOP, COUNTER_Z]); shirt.visible = true;
    const socks = makeSocks(Wd, [1.3, TOP, COUNTER_Z]); socks.visible = true;
    plate(shirt, .46, .26, [0, .25, -.25], '#d8cbb0'); plate(socks, .5, .26, [0, .24, -.2], '#c9a46a');
        const CARD = T2(Wd, .6, 'שהחיינו', BLUEP, .22);
    const LK = makeLock(Wd, [-.8, .62, COUNTER_Z]); LK.g.visible = false;
    const CX = mark3d(Wd, 'cross', .45), SK = shock(Wd, 0xff5a5a);
    const LBL = T2(Wd, .8, 'בגדים', REDP, .26);
    Wd.on(t => {
      const f = sm(P(1.2, 4.2, t)) * (1 - sm(P(8.3, 10.3, t)));
      shirt.position.x = lerp(.6, -.3, f);
      socks.position.x = lerp(1.3, .45, f);
      CARD.set([socks.position.x, 1.2 + .15 * sm(P(1.5, 5, t)), COUNTER_Z], popE(P(1.2, 1.9, t)), 0, 1 - sm(P(3.6, 5.2, t)));
      LK.g.visible = t > 3.2; LK.g.scale.setScalar(Math.max(.001, popE(P(3.2, 3.7, t)) * 1.4));
      LK.sh.position.y = .05 + .07 * (1 - sm(P(3.4, 3.9, t)));              // the padlock snaps shut
      const cr = markSet(Wd, CX, CROSS, popE(P(3.9, 4.5, t)) * .9, 0);
      SK.set(cr.p, P(3.9, 4.6, t), 1.2);
      LBL.set(Wd.camObj ? belowOf(Wd, cr.p, .31 * cr.s + .2) : CROSS_LBL, popE(P(4.5, 5.1, t)), 0, 1);
      F(Y.basketF, t, { smile: t > 3.9 ? -.5 : .2, look: [0, .3], surprise: t > 3.9 && t < 8.5 ? 1 : 0, talk: t < 3.6 ? .3 * talkAmt(t, 201) : 0 });
      F(Y.walletF, t, { smile: t > 3.9 ? -.6 : .2, look: [.3, .3], talk: t > 4.5 ? .3 * talkAmt(t, 202) : 0 });
    });
    Wd.fixed = [shirt, socks];
    Wd.mustSee = [{ g: shirt, name: 's5-shirt', from: 0, to: 14, minW: .05 }, { g: socks, name: 's5-socks', from: 0, to: 14, minW: .05 }];
    Wd.occ = []; Wd.center = [0, .4];
    Wd.cam = cuts([
      [4, V(orbitShot, [0, .5, -1.2], 4, [4.2, 4.0], [.5, .5], [-10, 6], [42, 42], 151)],
      [4, V(pushIn, [-.1, .5, -1.2], 4, [4.0, 3.8], [.5, .5], [6, -4], [42, 42], 152, [.5])],
      [3, V(orbitShot, [0, .5, -1.2], 3, [3.6, 3.8], [.5, .5], [-6, 8], [42, 42], 153)],
      [3, V(pullOut, [0, .5, -1.2], 3, [3.8, 4.4], [.5, .6], [-4, 4], [42, 42], 154)]]);
    return Wd;
  }

  // ================================================================ BEAT 6 (14, good): the strip in view: nine segments, a pale tenth one "אחרי"; the red ribbon and star over the nine; scissors cut the ribbon at the end of the ninth; the hourglass runs; an arrow from the star to the basket; a wrapped box glides into the basket; green check; both smile; tag "מבצע מיוחד"
  function s6(dur) {
    const Wd = mkWorld({}); const Y = room(Wd); setHeroes(Wd, Y);
    Y.star.visible = true; Y.ribbon.visible = true; Y.cutG.visible = true; Y.scis.visible = true;
    plate(Y.cutG, .32, .72, [0, 1.0, -.02], '#e0cba0');
    const hour = makeHour(Wd, HOUR); hour.g.visible = true;
    const gift = makeGift(Wd, [.6, TOP, COUNTER_Z]); gift.visible = true;
    const arrow = makeArrow(Wd, [0, .62, -2.0], [BASKET[0], .66, BASKET[2]], 0x2f6ad0);
    const CK = mark3d(Wd, 'check', .45), SPK = sparks(Wd, CHK, .15);
    const TG = T2(Wd, .95, 'מבצע מיוחד', GREENP);
    const TA = T2(Wd, .5, 'אחרי', BLUEP, .2);
    Wd.on(t => {
      Y.scis.position.y = lerp(1.55, .75, sm(P(1.2, 2.6, t)));                      // scissors cut down the line
      const cutDone = t > 2.6;
      Y.ribbon.material.color.set(cutDone ? 0x9a9a9a : 0xd62828);
      Y.starBody.material.color.set(cutDone ? 0x8c8c8c : 0xd62828);
      Y.star.rotation.y = .25 * Math.sin(t * .8);
      hour.sandU.scale.y = Math.max(.05, 1 - sm(P(0, 6, t)));                    // the sand runs out
      arrow.scale.z = Math.max(.001, sm(P(1.6, 2.6, t)));
      const f = sm(P(2.6, 4.2, t));
      gift.position.set(lerp(.6, BT[0], f), lerp(TOP, BT[1], f) + .45 * Math.sin(f * PI), lerp(COUNTER_Z, BT[2], f));
      const ck = markSet(Wd, CK, CHK, popE(P(3.8, 4.4, t)) * .9, 0);
      sparkUp(SPK, t, 4.2, 9);
      TG.set(Wd.camObj ? belowOf(Wd, ck.p, .31 * ck.s + .2) : [1.75, .8, -2.1], popE(P(4.6, 5.4, t)), 0, 1);
      TA.set([-1.75, .9, STRIP_Z + .03], popE(P(.6, 1.3, t)), 0, 1);
      F(Y.basketF, t, { smile: t > 4.2 ? 1 : .3, look: [0, .3], talk: t < 4.5 ? .3 * talkAmt(t, 231) : 0 });
      F(Y.walletF, t, { smile: t > 4.2 ? 1 : .3, look: [-.2, .2], talk: t > 1 && t < 4 ? .3 * talkAmt(t, 232) : 0 });
    });
    Wd.fixed.push(Y.star, Y.cutG);
    Wd.mustSee = [{ g: Y.star, name: 's6-star', from: 0, to: 14, minW: .05 }, { g: Y.cutG, name: 's6-cut', from: 0, to: 14, minW: .03 }];
    Wd.occ = []; Wd.center = [-.2, .6];
    Wd.cam = cuts([
      [4, V(pullOut, [-.2, .5, -1.5], 4, [4.2, 4.0], [.5, .5], [-6, 4], [44, 44], 161)],
      [4, V(pushIn, [-.1, .45, -1.4], 4, [4.2, 3.8], [.5, .5], [4, -4], [44, 42], 162, [1.2])],
      [3, V(orbitShot, [-.2, .5, -1.5], 3, [4.0, 4.0], [.5, .5], [-8, 8], [44, 44], 163)],
      [3, V(pushIn, [.1, .45, -1.3], 3, [4.2, 4.0], [.5, .5], [6, -6], [44, 42], 164, [2.0])]]);
    return Wd;
  }

  // ================================================================ ANSWER (20): the glossy smiling basket and wallet on a low riser, the wrapped box beside the basket, the star and the ribbon behind; no cross, no check
  function answer(dur) {
    const Wd = mkWorld({}); const Y = room(Wd); setHeroes(Wd, Y);
    Y.star.visible = true; Y.ribbon.visible = true;
    Y.sLab.visible = false;                                              // the strip label would sit behind the riser
    const riser = box(4.0, 1.0, 1.2, 0xb98a5a); riser.position.set(0, .5, -1.3); Wd.add(riser);
    Y.basket.position.set(-.8, 1.0, -1.0); Y.wallet.position.set(.8, 1.0, -1.0);
    const gift = makeGift(Wd, [-1.55, 1.0, -1.0]); gift.visible = true;
    Wd.on(t => {
      Y.star.rotation.y = .2 * Math.sin(t * .5);
      F(Y.basketF, t, { smile: 1, look: [0, .2], talk: .4 * talkAmt(t, 3) });
      F(Y.walletF, t, { smile: 1, look: [-.2, .2], talk: .3 * talkAmt(t, 4) });
    });
    Wd.occ = []; Wd.center = [0, 1.3]; Wd.ansD = 6.4;
    Wd.camAns = cuts([[dur, HH(crane([0, 1.6, -1.0], { dur: dur, dist0: 5.2, dist1: 4.8, h0: .9, h1: 1.6, a0: 8, a1: -6, fov0: 42, fov1: 42, ease: 'out' }), 25)]]);
    return Wd;
  }

  return { hook, scenes: [s1, s2, s3, s4, s5, s6], answer };
};

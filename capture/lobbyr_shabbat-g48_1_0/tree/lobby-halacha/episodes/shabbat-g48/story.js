// shabbat-g48 story (30/11/2026) - gathering wooden blocks from the floor on Shabbat: permitted; the field is the place of growth. Section C of storyboards_v30.md.
// Objects only: no people, no hands, no feet. Heroes: a wooden cube and an open toy box, each with a cartoon face.
// Copied from shabbat-g46 (tags, check/cross, camera helpers, stations, faces) and adapted to a playroom with a field.
window.STORY = function (K) {
  const { THREE, box, cyl, ball, mkWorld, cuts, pullOut, truck, crane, lowHero, insert, handheld, punch, pushIn, face, talkAmt,
          mark3d, shock, popE, ease, prog, lerp, texPlane, bill, fitText, FONT } = K;
  const PI = Math.PI, sm = ease.sm, P = (a, b, t) => prog(t, a, b);
  const HH = (c, sd) => handheld(c, .03, sd);
  const cl01 = x => Math.min(1, Math.max(0, x));
  const NUM = .38;
  const ST = { gold: ['#fff4c2', '#7a5a00', '#d9a63a'], green: ['#f6fff2', '#1f6a2a', '#3f9a4a'], blue: ['#d9eaff', '#14408f', '#2f6ad0'],
               orange: ['#ffe4c4', '#8a3a00', '#e07a20'], grey: ['#ececec', '#4a4a4a', '#9a9a9a'] };
  const RED = 0xd42a2a, YEL = 0xf2c14e, BLU = 0x2f6ad0, GRN = 0x3f9a4a, WOOD = 0xd9b382, RUGC = 0xd9485a;
  const INK = '#1f2a44';
  // layout on the floor (screen right = +x; the reading order of the stations goes right to left)
  const RUG = [-.35, .3], CUB = [.1, .3], BOX = [-1.6, .4], FLD = [1.8, .3];
  const SR = [1.5, 1.2], SM = [0, 1.2], SL = [-1.6, 1.2];       // three stations in front: right, middle, left
  const LABY = 2.2, TAGZ = -.5;
  const SEED_CUBE = 71, SEED_BOX = 62;
  const SCAT = [[-.9, -.35, YEL, 'b'], [-.35, -.45, BLU, 'b'], [.7, -.4, RED, 'b'], [-1.3, -.1, WOOD, 'p'], [.95, .2, WOOD, 'p']];
  const SPREAD = [-.3, -.18, -.06, .06, .18, .3], ZOFF = [.05, -.05, 0, .08, -.08, .02];
  const colA = new THREE.Color(RED), colB = new THREE.Color(GRN);
  const lerp3 = (a, b, u) => [lerp(a[0], b[0], u), lerp(a[1], b[1], u), lerp(a[2], b[2], u)];
  const arc3 = (a, b, u, lift) => [lerp(a[0], b[0], u), lerp(a[1], b[1], u) + lift * Math.sin(PI * u), lerp(a[2], b[2], u)];
  // keys = [[time, [x, y, z]], ...]: between two different points the object hops along an arc, otherwise it stays put
  function pathAt(t, keys) {
    if (t <= keys[0][0]) return keys[0][1].slice();
    for (let i = 0; i < keys.length - 1; i++) {
      const [t0, a] = keys[i], [t1, b] = keys[i + 1];
      if (t < t1) { const d = Math.hypot(b[0] - a[0], b[1] - a[1], b[2] - a[2]); return arc3(a, b, sm(P(t0, t1, t)), d > .2 ? .8 : 0); }
    }
    return keys[keys.length - 1][1].slice();
  }

  // ---------------------------------------------------------------- world: a bright playroom
  const kW = () => mkWorld({ skyTop: 0xbfe6ff, skyBottom: 0xfff4e0, fogColor: 0xf3e6d0, fogNear: 26, fogFar: 100, hemi: 1.0, sun: .8, sunPos: [-9, 22, 12], shadowExt: 10 });
  function sceneSet(Wd) {
    Wd.add(box(12, 5, .3, 0xf1dcb8, { pos: [0, 2.5, -2.0] }));                   // warm playroom wall
    Wd.add(box(12, .12, 4.6, 0x9a6a3a, { pos: [0, -.06, -.3] }));                // wood floor (top at 0)
    Wd.add(box(1.9, 1.4, .04, 0x7a4f32, { pos: [.6, 2.2, -1.86] }));             // window frame
    Wd.add(box(1.7, 1.2, .05, 0xbfe6ff, { pos: [.6, 2.2, -1.82] }));             // window glass
    Wd.add(box(3.1, .03, 1.6, RUGC, { pos: [RUG[0], .015, RUG[1]] }));           // coloured rug
    Wd.add(box(3.1, .035, .14, YEL, { pos: [RUG[0], .02, RUG[1] + .7] }));       // rug stripe
  }

  // ---------------------------------------------------------------- billboards / tags (same pattern as shabbat-g46)
  function bb(Wd, w, h, draw, cw) {
    const m = texPlane(w, h, draw, { cw: cw || 512, ro: 9 }), g = new THREE.Group(), inner = new THREE.Group(); inner.add(m); g.add(inner); g.visible = false; Wd.add(g); bill(Wd, g);
    return { g, m, set(pos, s, rz, a) { g.visible = s > .01 && (a === undefined || a > .01); if (!g.visible) return; g.position.set(pos[0], pos[1], pos[2]); inner.scale.setScalar(s); inner.rotation.z = rz || 0; m.material.opacity = a === undefined ? 1 : a; } };
  }
  const drawTag = (text, st) => (c, W, H) => {
    c.fillStyle = st[0]; c.beginPath(); c.roundRect(W * .03, H * .06, W * .94, H * .88, H * .3); c.fill(); c.lineWidth = H * .07; c.strokeStyle = st[2]; c.stroke();
    c.direction = 'rtl'; c.textAlign = 'center'; c.textBaseline = 'middle'; const f = fitText(c, text, { maxW: W * .86, maxLines: 1, max: H * .62, min: H * .2, lh: 1.1 });
    c.font = `700 ${f.size}px ${FONT}`; c.fillStyle = st[1]; c.fillText(f.lines[0] || '', W / 2, H * .54);
  };
  const drawPlain = (text) => (c, W, H) => {             // dark text on the wood, no border
    c.direction = 'rtl'; c.textAlign = 'center'; c.textBaseline = 'middle'; const f = fitText(c, text, { maxW: W * .9, maxLines: 1, max: H * .66, min: H * .18, lh: 1.1 });
    c.font = `700 ${f.size}px ${FONT}`; c.fillStyle = INK; c.fillText(f.lines[0] || '', W / 2, H * .54);
  };
  const tag = (Wd, text, style, w) => bb(Wd, w, .5, drawTag(text, ST[style]), w > 1.6 ? 900 : 520);

  // ---------------------------------------------------------------- heroes and props (origin = floor; face on the +z side)
  // a wooden cube: the hero. Three painted patches (red, yellow, blue) start hidden and pop on at the end
  function mkCube(Wd, p, seed) {
    const g = new THREE.Group(); g.position.set(p[0], 0, p[1]); Wd.add(g);
    g.add(box(.9, .9, .9, 0xe8c48a, { pos: [0, .45, 0] }));
    const pat = [box(.02, .3, .3, RED, { pos: [.46, .45, 0] }), box(.3, .02, .3, YEL, { pos: [0, .91, 0] }), box(.02, .3, .3, BLU, { pos: [-.46, .45, 0] })];
    pat.forEach(m => { m.scale.setScalar(.001); g.add(m); });
    const f = face(Wd, { w: .42, parent: g, pos: [0, .5, .48], seed });
    return { g, f, pat };
  }
  // an open toy box (a crate with no lid) with a label and a face on its front
  function mkToyBox(Wd, p, seed) {
    const g = new THREE.Group(); g.position.set(p[0], 0, p[1]); Wd.add(g);
    const W = 0xb07d48;
    g.add(box(1.2, .06, .8, 0x8a5a2a, { pos: [0, .03, 0] }));                   // floor of the crate
    g.add(box(1.2, .6, .06, W, { pos: [0, .3, -.37] }));                         // back
    g.add(box(.06, .6, .8, W, { pos: [-.57, .3, 0] }));                          // left side
    g.add(box(.06, .6, .8, W, { pos: [.57, .3, 0] }));                           // right side
    g.add(box(1.2, .6, .06, 0xc08a52, { pos: [0, .3, .37] }));                   // front
    const lab = texPlane(.5, .15, drawPlain('קוביות'), { cw: 512 }); lab.position.set(.12, .12, .405); g.add(lab);
    const f = face(Wd, { w: .4, parent: g, pos: [0, .42, .42], seed });
    return { g, f };
  }
  // a map pin: the red head shows where the field is; it turns green on the rug
  function mkPin(Wd) {
    const g = new THREE.Group(); Wd.add(g);
    const head = ball(.09, RED, { ink: false }); head.position.set(0, .42, 0); g.add(head);
    g.add(cyl(.018, .018, .36, 0x8a1010, { pos: [0, .2, 0] }));
    return { g, tint(u) { head.material.color.copy(colA).lerp(colB, cl01(u)); } };
  }
  // the field: one soil box and six golden wheat stalks; the stalks lean in one by one and are tied with a band
  function mkField(Wd) {
    Wd.add(box(1.0, .1, 1.0, 0x6b4a2a, { pos: [FLD[0], .05, FLD[1]] }));         // soil box
    const stalks = SPREAD.map((sx, i) => {
      const g = new THREE.Group(); Wd.add(g);
      g.add(cyl(.013, .013, .5, 0xd9a63a, { pos: [0, .25, 0] }));
      const ear = ball(.035, 0xffd060, { ink: false }); ear.scale.y = 2.2; ear.position.set(0, .56, 0); g.add(ear);
      return { g, sx, sz: ZOFF[i] };
    });
    const band = box(.38, .08, .38, 0x8a5a20, { pos: [FLD[0], .32, FLD[1]] }); band.scale.setScalar(.001); Wd.add(band);
    return { stalks, band };
  }
  // u = 0: stalks spread out and upright; u = 1: sheaf. t = 99 gives the finished sheaf
  function fieldPose(f, t) {
    f.stalks.forEach((s, i) => {
      const u = sm(P(2 + i * 1.1, 4.5 + i * 1.1, t));
      s.g.position.set(FLD[0] + s.sx * (1 - .7 * u), .1, FLD[1] + s.sz * (1 - .7 * u));
      s.g.rotation.z = s.sx * 2.2 * u;                                           // each stalk leans toward the centre
    });
    f.band.scale.setScalar(Math.max(.001, popE(P(9, 10, t))));
  }
  // a few blocks lying on the floor around the rug (cubes and flat Kapla planks)
  function mkBlock(Wd, c) { const m = box(.2, .2, .2, c); Wd.add(m); return m; }
  function mkPlank(Wd) { const m = box(.34, .05, .12, WOOD); Wd.add(m); return m; }
  function mkScatter(Wd) {
    return SCAT.map(([x, z, c, k], i) => {
      const m = k === 'p' ? mkPlank(Wd) : mkBlock(Wd, c);
      m.position.set(x, k === 'p' ? .025 : .1, z); m.rotation.y = i * .7;
      return m;
    });
  }
  function wobbleScatter(sc, t) { sc.forEach((m, i) => { m.rotation.y = i * .7 + .12 * Math.sin(t * 1.3 + i); }); }
  // a small tree on a station (trunk and green balls)
  function mkTree(Wd, p) {
    const g = new THREE.Group(); g.position.set(p[0], 0, p[1]); Wd.add(g);
    g.add(cyl(.05, .07, .5, 0x7a4f32, { pos: [0, .25, 0] }));
    const add = (r, x, y, z) => { const m = ball(r, GRN, { ink: false }); m.position.set(x, y, z); g.add(m); };
    add(.22, 0, .62, 0); add(.16, .12, .5, .05); add(.16, -.1, .5, -.05);
    return g;
  }
  // a stack of flat planks on a station
  function mkPlankStack(Wd, p, n) {
    const g = new THREE.Group(); g.position.set(p[0], 0, p[1]); Wd.add(g);
    for (let i = 0; i < n; i++) g.add(box(.34, .05, .12, WOOD, { pos: [0, .025 + i * .055, 0] }));
    return g;
  }
  // a mixed station: three cubes and two Kapla planks
  function mkMix(Wd, p) {
    const g = new THREE.Group(); g.position.set(p[0], 0, p[1]); Wd.add(g);
    [[-.3, RED], [0, YEL], [.3, BLU]].forEach(([x, c]) => g.add(box(.2, .2, .2, c, { pos: [x, .1, 0] })));
    g.add(box(.34, .05, .12, WOOD, { pos: [-.12, .025, .25] })); g.add(box(.34, .05, .12, WOOD, { pos: [.15, .025, .25] }));
    return g;
  }
  // a flat green arrow pointing left (rotated) or right; it pops in and out with its scale
  function mkArrow(Wd, p, c, leftward) {
    const g = new THREE.Group(); g.position.set(p[0], p[1], p[2]); Wd.add(g);
    g.add(box(.5, .05, .05, c, { pos: [0, 0, 0] }));
    const h = cyl(0, .09, .16, c, { pos: [.3, 0, 0] }); h.rotation.z = -PI / 2; g.add(h);
    if (leftward) g.rotation.y = PI;
    g.scale.setScalar(.001);
    return g;
  }

  // standard four-shot camera: wide -> medium on the action -> insert on the object that carries the halacha -> low hero
  // Z = pull-back factor: every distance is multiplied, so tags and panels stay inside the frame
  const Z = 1.35;
  const std = (n, c) => cuts([
    [3.5, HH(truck([c.wide[0], c.wide[1], -1.0], { dur: 3.5, dist0: (c.wd || 6.4) * Z, dist1: ((c.wd || 6.4) - .2) * Z, h0: .6, h1: .5, a0: -8, a1: 8, fov0: 42, fov1: 42 }), n)],
    [4.0, HH(punch(pushIn(c.med, { dur: 4.0, dist0: 3.4 * Z, dist1: 3.0 * Z, h0: .3, h1: .3, a0: 8, a1: -6, fov0: 42, fov1: 40 }), [c.pm]), n + 1)],
    [3.5, HH(punch(insert(c.ins, { dur: 3.5, dist0: 2.6 * Z, dist1: 2.5 * Z, h0: .2, h1: .25, a0: -10, a1: 8, fov0: 36, fov1: 34 }), [c.pi]), n + 2)],
    [3.0, HH(lowHero([0, .45, 0], { dur: 3.0, dist0: 3.4 * Z, dist1: 3.6 * Z, h0: -.1, h1: -.05, a0: -10, a1: -2, fov0: 42, fov1: 40 }), n + 3)]
  ]);

  // ---------------------------------------------------------------- 0. HOOK 0-14: extreme close-up on the cube's face, pull out; a tower of planks tumbles; the blocks lie on the floor; "?" above
  function hook(dur) {
    const Wd = kW(); sceneSet(Wd);
    const sc = mkScatter(Wd);
    const bx = mkToyBox(Wd, BOX, SEED_BOX);
    const cube = mkCube(Wd, CUB, SEED_CUBE);
    const tow = new THREE.Group(); tow.position.set(.9, 0, .9); Wd.add(tow);
    for (let i = 0; i < 4; i++) tow.add(box(.34, .05, .12, WOOD, { pos: [0, .025 + i * .055, 0] }));
    const qT = tag(Wd, '?', 'grey', .8);
    Wd.on(t => {
      wobbleScatter(sc, t);
      tow.rotation.z = -PI / 2 * sm(P(.8, 2.0, t));                             // the tower tips over to the right
      cube.f.set(t, { talk: t > 2 ? .35 * talkAmt(t, SEED_CUBE) : 0, smile: -.6, look: [.2, 0] });
      bx.f.set(t, { talk: 0, smile: -.1, look: [-.2, 0] });
      qT.set([CUB[0], 2.1, CUB[1]], popE(P(1.4, 2.2, t)) * NUM, .05 * Math.sin(t * 4));
    });
    Wd.heroes = [cube.g, bx.g]; Wd.center = [0, 0]; Wd.occ = [qT.g]; Wd.qPos = [CUB[0], CUB[1]]; Wd.qSize = .9;
    Wd.cam = cuts([
      [3.6, HH(pullOut([CUB[0], .55, CUB[1] + .4], { dur: 3.6, dist0: .7, dist1: 2.2, h0: .35, h1: .5, a0: -10, a1: 8, fov0: 30, fov1: 38 }), 1)],
      [4.4, HH(punch(truck([-.7, .45, .3], { dur: 4.4, dist0: 3.4, dist1: 3.4, h0: .4, h1: .4, a0: -12, a1: 12, fov0: 40, fov1: 40 }), [2.4]), 2)],
      [6.0, HH(pullOut([-.5, .5, 0], { dur: 6.0, dist0: 3.2, dist1: 4.6, h0: .4, h1: .7, a0: 6, a1: -6, fov0: 40, fov1: 42 }), 3)]
    ]);
    return Wd;
  }

  // ---------------------------------------------------------------- 1. BEAT 14-28 (neutral): the golden stalks in the field lean together one by one and are tied into a sheaf; the cube watches; tag "מעמר"
  function s1(dur) {
    const Wd = kW(); sceneSet(Wd);
    const f = mkField(Wd);
    const sc = mkScatter(Wd);
    const cube = mkCube(Wd, CUB, SEED_CUBE);
    const bx = mkToyBox(Wd, BOX, SEED_BOX);
    const tN = tag(Wd, 'מעמר', 'gold', 1.6);
    Wd.on(t => {
      fieldPose(f, t);
      wobbleScatter(sc, t);
      cube.f.set(t, { talk: t > 3 ? .4 * talkAmt(t, SEED_CUBE) : 0, smile: .1, look: [.8, 0] });
      bx.f.set(t, { talk: 0, smile: .1, look: [-.3, 0] });
      tN.set([0, LABY, TAGZ], popE(P(10.0, 11.0, t)) * NUM, 0);
    });
    Wd.heroes = [cube.g, bx.g]; Wd.center = [0, 0]; Wd.occ = [tN.g];
    Wd.cam = std(4, { wide: [-.55, .45, 0], wd: 2.6, med: [.4, .45, -.4], pm: 5.4, ins: [.9, .45, -.6], pi: 9.0 });
    return Wd;
  }

  // ---------------------------------------------------------------- 2. BEAT 28-42 (neutral): the sheaf stands on the soil; a red map pin drops onto the soil and a glowing circle marks ONLY the field; the circle stops short of the rug; tag "מקום הגידול"
  function s2(dur) {
    const Wd = kW(); sceneSet(Wd);
    const f = mkField(Wd);
    const sc = mkScatter(Wd);
    const cube = mkCube(Wd, CUB, SEED_CUBE);
    const bx = mkToyBox(Wd, BOX, SEED_BOX);
    const pin = mkPin(Wd);
    const disc = cyl(.5, .5, .02, 0xfff27a, { pos: [FLD[0], .11, FLD[1]] }); disc.scale.setScalar(.001); Wd.add(disc);
    const tN = tag(Wd, 'מקום הגידול', 'blue', 2.8);
    Wd.on(t => {
      fieldPose(f, 99);
      wobbleScatter(sc, t);
      const drop = 1 - sm(P(1.0, 2.4, t));
      pin.g.position.set(FLD[0], .1 + 1.7 * drop, FLD[1]);
      disc.scale.setScalar(Math.max(.001, popE(P(5.0, 6.6, t))) * (1 + .04 * Math.sin(t * 6)));
      cube.f.set(t, { talk: .3 * talkAmt(t, SEED_CUBE), smile: .2, look: [.8, 0] });
      bx.f.set(t, { talk: 0, smile: .1, look: [.2, 0] });
      tN.set([0, LABY, TAGZ], popE(P(3.8, 4.6, t)) * NUM, 0);
    });
    Wd.heroes = [cube.g, bx.g]; Wd.center = [0, 0]; Wd.occ = [tN.g];
    Wd.cam = std(8, { wide: [.6, .45, 0], wd: 2.6, med: [FLD[0] * .5, .45, -.4], pm: 5.4, ins: [.9, .45, -.6], pi: 9.4 });
    return Wd;
  }

  // ---------------------------------------------------------------- 3. BEAT 42-56 (good): the camera moves to the rug; the pin hops from the soil onto the rug and turns green (nothing grows there); two blocks slide into the toy box by themselves; green check and sparkles; the toy box smiles; tag "לכתחילה"
  function s3(dur) {
    const Wd = kW(); sceneSet(Wd);
    const f = mkField(Wd);
    const sc = mkScatter(Wd);
    const cube = mkCube(Wd, CUB, SEED_CUBE);
    const bx = mkToyBox(Wd, BOX, SEED_BOX);
    const pin = mkPin(Wd);
    const chk = mark3d(Wd, 'check', .6), sk = shock(Wd, 0x6dff9a);
    const tN = tag(Wd, 'לכתחילה', 'green', 2.2);
    const pinK = [[0, [FLD[0], .1, FLD[1]]], [1.2, [FLD[0], .1, FLD[1]]], [3.6, [-.9, 0, .8]], [dur, [-.9, 0, .8]]];
    const toBox = [[-1.75, .16, .4], [-1.45, .16, .4]];            // the two places inside the toy box
    Wd.on(t => {
      fieldPose(f, 99);
      const p = pathAt(t, pinK); pin.g.position.set(p[0], p[1], p[2]);
      pin.tint(sm(P(3.6, 4.6, t)));
      wobbleScatter(sc, t);
      for (let i = 0; i < 2; i++) {                                 // the two blocks slide into the box
        const s0 = [SCAT[i][0], .1, SCAT[i][1]];
        const u = sm(P(4.5 + i * .6, 7.5 + i * .6, t));
        const q = lerp3(s0, toBox[i], u); q[1] += .25 * Math.sin(PI * u);
        sc[i].position.set(q[0], q[1], q[2]);
      }
      cube.f.set(t, { talk: .3 * talkAmt(t, SEED_CUBE), smile: .6 + .3 * sm(P(8.0, 9.0, t)), look: [-.6, 0] });
      bx.f.set(t, { talk: .3 * talkAmt(t, SEED_BOX), smile: .2 + .8 * sm(P(8.0, 9.0, t)), look: [.3, 0] });
      chk.set([-1.6, 1.2, .4], popE(P(8.0, 8.8, t)) * .6, .04 * Math.sin(t * 3));
      sk.set([-1.6, 1.2, .4], P(8.0, 8.6, t), 1.0);
      tN.set([0, LABY, TAGZ], popE(P(10.0, 10.8, t)) * NUM, 0);
    });
    Wd.heroes = [cube.g, bx.g]; Wd.center = [0, 0]; Wd.occ = [tN.g, chk.g];
    Wd.cam = std(12, { wide: [-.5, .45, 0], wd: 2.6, med: [-.9, .45, -.4], pm: 6.0, ins: [-1.4, .45, -.6], pi: 8.0 });
    return Wd;
  }

  // ---------------------------------------------------------------- 4. BEAT 56-72 (good, 16 s): a three-step loop from right to left: a neat pile (label "נאסף"), the pile scatters (label "התפזר"), the blocks gather back into the box; a green arrow runs along; green check; tag "כבר נאסף"
  function s4(dur) {
    const Wd = kW(); sceneSet(Wd);
    const cube = mkCube(Wd, CUB, SEED_CUBE);
    const bx = mkToyBox(Wd, BOX, SEED_BOX);
    const COLS = [RED, YEL, BLU, RED, YEL];
    const OFF = [[-.35, .2], [.25, -.1], [-.1, .35], [.3, .3], [-.25, -.3]];
    const pile = COLS.map(c => mkBlock(Wd, c));
    const keysOf = (i) => {
      const pl = [SR[0], .1 + .2 * i, SR[1]];                                    // the neat pile on the right
      const sc = [SM[0] + OFF[i][0], .1, SM[1] + OFF[i][1]];                     // scattered in the middle
      const bi = [BOX[0] + (i % 3 - 1) * .3, i < 3 ? .16 : .36, BOX[1]];         // back into the box
      return [[0, pl], [4.0, pl], [6.0, sc], [8.0, sc], [10.4, bi], [dur, bi]];
    };
    const arrow = mkArrow(Wd, [SR[0], .7, 1.9], GRN, true);
    const t1 = tag(Wd, 'נאסף', 'blue', 1.6), t2 = tag(Wd, 'התפזר', 'orange', 1.6), t3 = tag(Wd, 'כבר נאסף', 'green', 2.2);
    const chk = mark3d(Wd, 'check', .6), sk = shock(Wd, 0x6dff9a);
    Wd.on(t => {
      pile.forEach((m, i) => { const p = pathAt(t, keysOf(i)); m.position.set(p[0], p[1], p[2]); });
      const ax = lerp(SR[0], -1.2, sm(P(10.2, 12.8, t)));
      arrow.position.set(ax, .7, 1.9);
      arrow.scale.setScalar(Math.max(.001, popE(P(10.0, 10.6, t)) * (1 - sm(P(12.8, 13.2, t)))));
      cube.f.set(t, { talk: .3 * talkAmt(t, SEED_CUBE), smile: .6, look: [-.6, 0] });
      bx.f.set(t, { talk: .3 * talkAmt(t, SEED_BOX), smile: .2 + .8 * sm(P(10.4, 11.4, t)), look: [.3, 0] });
      t1.set([1.1, LABY, TAGZ], popE(P(1.0, 1.8, t)) * NUM * (1 - sm(P(3.8, 4.2, t))), 0);
      t2.set([0, LABY, TAGZ], popE(P(5.6, 6.4, t)) * NUM * (1 - sm(P(7.8, 8.2, t))), 0);
      chk.set([BOX[0], 1.25, BOX[1]], popE(P(13.0, 13.8, t)) * .6, .04 * Math.sin(t * 3));
      sk.set([BOX[0], 1.25, BOX[1]], P(13.0, 13.4, t), 1.0);
      t3.set([0, LABY, TAGZ], popE(P(13.2, 14.0, t)) * NUM, 0);
    });
    Wd.heroes = [cube.g, bx.g]; Wd.center = [0, 0]; Wd.occ = [t1.g, t2.g, t3.g, chk.g];
    const C4 = [0, .45, -1.0];
    Wd.cam = cuts([
      [3.5, HH(truck([0, .45, -1.0], { dur: 3.5, dist0: 3.6, dist1: 3.4, h0: .6, h1: .5, a0: -8, a1: 8, fov0: 42, fov1: 42 }), 16)],
      [4.0, HH(punch(pushIn(C4, { dur: 4.0, dist0: 4.9, dist1: 4.6, h0: .5, h1: .5, a0: 8, a1: -6, fov0: 40, fov1: 40 }), [6.6]), 17)],
      [3.5, HH(punch(insert([BOX[0], .45, -.6], { dur: 3.5, dist0: 4.2, dist1: 3.9, h0: .3, h1: .3, a0: -10, a1: 8, fov0: 36, fov1: 34 }), [5.8]), 18)],
      [5.0, HH(pullOut([0, .45, -.8], { dur: 5.0, dist0: 5.0, dist1: 4.8, h0: .5, h1: .6, a0: 6, a1: -6, fov0: 40, fov1: 42 }), 19)]
    ]);
    return Wd;
  }

  // ---------------------------------------------------------------- 5. BEAT 72-86 (good): change diagram from right to left: a small tree (right) -> arrow -> a stack of planks (middle) -> arrow -> cubes and Kapla planks (left); each stage pops as the arrow arrives; green check; tag "השתנה"
  function s5(dur) {
    const Wd = kW(); sceneSet(Wd);
    const cube = mkCube(Wd, CUB, SEED_CUBE);
    const bx = mkToyBox(Wd, BOX, SEED_BOX);
    const tree = mkTree(Wd, SR);
    const planks = mkPlankStack(Wd, SM, 4);
    const mix = mkMix(Wd, SL);
    const a1 = mkArrow(Wd, [1.1, .6, SR[1]], GRN, true);
    const a2 = mkArrow(Wd, [-.4, .6, SL[1]], GRN, true);
    const chk = mark3d(Wd, 'check', .6), sk = shock(Wd, 0x6dff9a);
    const tN = tag(Wd, 'השתנה', 'green', 1.8);
    const checkAt = [SL[0], 1.1, SL[1]];
    Wd.on(t => {
      tree.scale.setScalar(Math.max(.001, 1 - sm(P(3.2, 3.9, t))));
      a1.position.x = lerp(1.1, -.2, sm(P(2.2, 3.2, t)));
      a1.scale.setScalar(Math.max(.001, popE(P(1.8, 2.2, t)) * (1 - sm(P(3.6, 4.0, t)))));
      planks.scale.setScalar(Math.max(.001, popE(P(3.2, 3.8, t)) * (1 - sm(P(6.0, 6.6, t)))));
      a2.position.x = lerp(-.4, -1.2, sm(P(5.2, 6.2, t)));
      a2.scale.setScalar(Math.max(.001, popE(P(4.8, 5.2, t)) * (1 - sm(P(6.6, 7.0, t)))));
      mix.scale.setScalar(Math.max(.001, popE(P(6.2, 6.8, t))));
      chk.set(checkAt, popE(P(8.0, 8.8, t)) * .6, .04 * Math.sin(t * 3));
      sk.set(checkAt, P(8.0, 8.8, t), 1.0);
      cube.f.set(t, { talk: .3 * talkAmt(t, SEED_CUBE), smile: .4 + .5 * sm(P(8.0, 8.8, t)), look: [.6, 0] });
      bx.f.set(t, { talk: 0, smile: .5, look: [-.2, 0] });
      tN.set([0, LABY, TAGZ], popE(P(9.0, 9.8, t)) * NUM, 0);
    });
    Wd.heroes = [cube.g, bx.g]; Wd.center = [0, 0]; Wd.occ = [tN.g, chk.g];
    Wd.cam = std(16, { wide: [0, .45, 0], wd: 2.6, med: [-.2, .45, -.4], pm: 4.4, ins: [0, .45, -.6], pi: 8.0 });
    return Wd;
  }

  // ---------------------------------------------------------------- 6. BEAT 86-100 (good): the cube shows itself proudly: it spins once and bounces, its sides are painted red, yellow and blue; a thin Kapla plank beside it bounces too; a small ghost-tree label fades out behind it; green check; tag "צורה חדשה"
  function s6(dur) {
    const Wd = kW(); sceneSet(Wd);
    const cube = mkCube(Wd, CUB, SEED_CUBE);
    const bx = mkToyBox(Wd, BOX, SEED_BOX);
    const plank = mkPlank(Wd); plank.position.set(.95, .025, .5);
    const ghost = tag(Wd, 'עץ', 'grey', 1.0);
    const chk = mark3d(Wd, 'check', .6), sk = shock(Wd, 0x6dff9a);
    const tN = tag(Wd, 'צורה חדשה', 'green', 2.6);
    const checkAt = [CUB[0], 1.35, CUB[1]];
    Wd.on(t => {
      const spin = sm(P(1.0, 3.0, t));
      const hop = (t > 1 && t < 5) ? .25 * Math.abs(Math.sin(t * 6)) : 0;
      cube.g.rotation.y = 2 * PI * spin;
      cube.g.position.set(CUB[0], hop, CUB[1]);
      cube.pat.forEach((m, i) => m.scale.setScalar(Math.max(.001, popE(P(2.5 + .8 * i, 3.3 + .8 * i, t)))));
      plank.position.set(.95, .025 + ((t > 3 && t < 7) ? .16 * Math.abs(Math.sin(t * 5)) : 0), .5);
      ghost.set([-.8, 1.9, -.9], NUM, 0, 1 - sm(P(4.0, 7.0, t)));
      chk.set(checkAt, popE(P(8.2, 9.0, t)) * .6, .04 * Math.sin(t * 3));
      sk.set(checkAt, P(8.2, 9.2, t), 1.0);
      cube.f.set(t, { talk: .4 * talkAmt(t, SEED_CUBE), smile: .6 + .4 * sm(P(8.2, 9.0, t)), look: [.3, 0] });
      bx.f.set(t, { talk: 0, smile: .6, look: [-.3, 0] });
      tN.set([0, LABY, TAGZ], popE(P(9.0, 9.8, t)) * NUM, 0);
    });
    Wd.heroes = [cube.g, bx.g]; Wd.center = [0, 0]; Wd.occ = [tN.g, chk.g];
    Wd.cam = std(20, { wide: [0, .45, 0], wd: 2.6, med: [0, .45, -.4], pm: 6.0, ins: [CUB[0], .45, -.6], pi: 8.6 });
    return Wd;
  }

  // ---------------------------------------------------------------- ANSWER 100-120: the smiling toy box full of blocks on the left, the cube hero on the right, the clean rug; the last block hops in; slow crane; no red cross
  function answerBg(dur) {
    const Wd = kW(); sceneSet(Wd);
    const bx = mkToyBox(Wd, BOX, SEED_BOX);
    const cube = mkCube(Wd, [1.5, .3], SEED_CUBE); cube.g.position.y = 1.1; Wd.add(box(1.4, 1.1, 1.2, 0xc9a27a, { pos: [1.5, .55, .3] }));
    const home = [[-1.85, .16, .2], [-1.6, .16, .2], [-1.35, .16, .2], [-1.85, .16, .6], [-1.6, .16, .6], [-1.35, .16, .6], [-1.6, .36, .4], [-1.35, .36, .4]];
    const COLS = [RED, YEL, BLU, RED, YEL, BLU, RED, YEL];
    const stat = COLS.slice(0, 7).map(c => mkBlock(Wd, c));
    const hopper = mkBlock(Wd, BLU); bx.g.position.y = 1.2; Wd.add(box(1.4, 1.2, 1.2, 0xc9a27a, { pos: [-1.6, .6, .4] }));
    Wd.on(t => {
      stat.forEach((m, i) => m.position.set(home[i][0], home[i][1] + 1.2 + .006 * Math.sin(t * 2 + i), home[i][2]));
      const p = pathAt(t, [[0, [0, .1, 1.2]], [12, [0, .1, 1.2]], [14.5, [home[7][0], home[7][1] + 1.2, home[7][2]]], [dur, [home[7][0], home[7][1] + 1.2, home[7][2]]]]);
      hopper.position.set(p[0], p[1], p[2]);
      cube.g.rotation.y = .2 * Math.sin(t * .8);
      cube.f.set(t, { talk: .3 * talkAmt(t, SEED_CUBE), smile: 1, look: [-.5, 0] });
      bx.f.set(t, { talk: .3 * talkAmt(t, SEED_BOX), smile: 1, look: [.3, 0] });
    });
    Wd.heroes = [cube.g, bx.g]; Wd.center = [0, 0]; Wd.occ = []; Wd.ansD = 6.4;
    Wd.camAns = cuts([[20, HH(crane([0, 1.6, -1.0], { dur: 20, dist0: 5.2, dist1: 4.8, h0: .1, h1: 1.1, a0: 8, a1: -6, fov0: 42, fov1: 42, ease: 'out' }), 28)]]);
    return Wd;
  }

  return { hook, scenes: [s1, s2, s3, s4, s5, s6], answer: answerBg };
};

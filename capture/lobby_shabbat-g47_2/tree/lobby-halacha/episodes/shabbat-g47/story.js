// shabbat-g47 story (29/11/2026) - haircut on Thursday. Section C of storyboards_v29.md.
// Objects only: no people, no heads, no hair on a person. Heroes: scissors (face), comb (face), calendar (face), a felt "hair tuft" with strands.
// Copied from shabbat-g46 (calendar, tags, check/cross, candles, camera helpers) and adapted: three pages, right-to-left (Thursday on the RIGHT).
window.STORY = function (K) {
  const { THREE, box, cyl, ball, mkWorld, cuts, pullOut, truck, crane, lowHero, insert, handheld, punch, pushIn, face, talkAmt,
          mark3d, shock, popE, ease, prog, lerp, texPlane, bill, fitText, FONT } = K;
  const PI = Math.PI, sm = ease.sm, P = (a, b, t) => prog(t, a, b);
  const HH = (c, sd) => handheld(c, .03, sd);
  const cl01 = x => Math.min(1, Math.max(0, x));
  const TOPY = .8, NUM = .38, SC = 1.35, LIFT = .14;
  const ST = { gold: ['#fff4c2', '#7a5a00', '#d9a63a'], green: ['#f6fff2', '#1f6a2a', '#3f9a4a'], blue: ['#d9eaff', '#14408f', '#2f6ad0'],
               orange: ['#ffe4c4', '#8a3a00', '#e07a20'], grey: ['#ececec', '#4a4a4a', '#9a9a9a'], red: ['#ffe6e6', '#8a1010', '#e04040'],
               night: ['#14233f', '#ffffff', '#3a5fa0'] };
  const SCI_HOME = [-1.4, TOPY, .35], SCI_AT = [-.62, TOPY, .25];   // scissors at the far left, and at the tuft's edge
  const COMB_HOME = [1.4, TOPY, .35], COMB_AT = [.62, TOPY, .25];   // comb at the far right, and at the tuft's edge
  const BY = 1.8, BZ = -1.76;                                       // calendar: centre height and depth on the back wall
  const DAY = { thu: 1.0, fri: 0, sat: -1.0 };                      // local x of the pages; Thursday on the RIGHT, Shabbat on the LEFT
  const PY = .1;                                                    // page centre height
  const CANX = -2.4, CANZ = -.2;                                    // two Shabbat candles at the far left
  const SEED_SCI = 71, SEED_COMB = 72, SEED_CAL = 62, SEED_TUFT = 5, SEED_TUFT2 = 6, SEED_TUFT3 = 7;
  const WHITE = new THREE.Color(0xfffdf6), GOLD = new THREE.Color(0xffd24a);
  const col = (m, a, b, u) => m.material.color.copy(a).lerp(b, cl01(u));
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

  // ---------------------------------------------------------------- world: warm wooden wall, table with white cloth
  const kW = () => mkWorld({ skyTop: 0x1b2a55, skyBottom: 0x3a4f85, fogColor: 0x25345f, fogNear: 26, fogFar: 100, hemi: 1.0, sun: .7, sunPos: [-9, 22, 12], shadowExt: 10 });
  function sceneSet(Wd) {
    Wd.add(box(12, 5, .3, 0x7a4f32, { pos: [0, 2.5, -2.0] }));                       // warm wooden back wall
    Wd.add(box(12, .12, 3.6, 0x8a6a4a, { pos: [0, -.06, -.4] }));                    // floor (top at 0)
    Wd.add(box(6.4, .1, 2.6, 0xfbf8f0, { pos: [0, TOPY - .05, 0] }));                // white Shabbat tablecloth
    Wd.add(box(6.4, .14, .03, 0xe6d6b4, { pos: [0, TOPY - .14, 1.31] }));            // cloth drape
    for (const x of [-3.0, 3.0]) for (const z of [-1.1, 1.1]) Wd.add(box(.1, TOPY - .1, .1, 0x5a3c24, { pos: [x, (TOPY - .1) / 2, z] }));
  }

  // ---------------------------------------------------------------- billboards / tags (same pattern as shabbat-g46)
  function bb(Wd, w, h, draw, cw) {
    const m = texPlane(w, h, draw, { cw: cw || 512, ro: 9 }), g = new THREE.Group(), inner = new THREE.Group(); inner.add(m); g.add(inner); g.visible = false; Wd.add(g); bill(Wd, g);
    return { g, m, set(pos, s, rz, a) { g.visible = s > .01 && (a === undefined || a > .01); if (!g.visible) return; g.position.set(pos[0], pos[1], pos[2]); inner.scale.setScalar(s); inner.rotation.z = rz || 0; m.material.opacity = a === undefined ? 1 : a; } };
  }
  const INK = '#1f2a44';
  const drawTag = (text, st) => (c, W, H) => {
    c.fillStyle = st[0]; c.beginPath(); c.roundRect(W * .03, H * .06, W * .94, H * .88, H * .3); c.fill(); c.lineWidth = H * .07; c.strokeStyle = st[2]; c.stroke();
    c.direction = 'rtl'; c.textAlign = 'center'; c.textBaseline = 'middle'; const f = fitText(c, text, { maxW: W * .86, maxLines: 1, max: H * .62, min: H * .2, lh: 1.1 });
    c.font = `700 ${f.size}px ${FONT}`; c.fillStyle = st[1]; c.fillText(f.lines[0] || '', W / 2, H * .54);
  };
  const drawPlain = (text) => (c, W, H) => {             // dark text on the paper, no border
    c.direction = 'rtl'; c.textAlign = 'center'; c.textBaseline = 'middle'; const f = fitText(c, text, { maxW: W * .9, maxLines: 1, max: H * .66, min: H * .18, lh: 1.1 });
    c.font = `700 ${f.size}px ${FONT}`; c.fillStyle = INK; c.fillText(f.lines[0] || '', W / 2, H * .54);
  };
  const tag = (Wd, text, style, w) => bb(Wd, w, .5, drawTag(text, ST[style]), w > 1.6 ? 900 : 520);

  // ---------------------------------------------------------------- the wall calendar: a board with a face, a blue header, three pages in a row (right to left)
  function mkCal(Wd, bx, seed) {
    const g = new THREE.Group(); g.position.set(bx, BY, BZ); Wd.add(g);
    const wp = (lx, ly, lz) => [bx + lx, BY + ly, BZ + (lz || 0)];
    g.add(box(3.2, 2.4, .08, 0xf1e7cf));                          // the board (local y -1.2..1.2)
    const hd = new THREE.Group(); hd.position.set(0, 1.0, .08); g.add(hd);
    hd.add(box(3.2, .36, .06, 0x2f6ad0));
    const hl = texPlane(2.2, .3, drawTag('השבוע', ST.blue), { cw: 512 }); hl.position.z = .04; hd.add(hl);
    const pages = {};
    const pg = (key, lx, text, hex) => { const p = new THREE.Group(); p.position.set(lx, PY, .06); g.add(p);
      const b = box(.9, 1.0, .04, hex); p.add(b);
      const lab = texPlane(.84, .6, drawPlain(text), { cw: 512 }); lab.position.z = .025; p.add(lab);
      pages[key] = { p, box: b }; };
    pg('thu', DAY.thu, 'חמישי', 0xfffdf6);
    pg('fri', DAY.fri, 'שישי', 0xfffdf6);
    pg('sat', DAY.sat, 'שבת', 0xffe27a);                           // Shabbat page: gold
    const fc = face(Wd, { w: .42, parent: g, pos: [0, -.8, .1], seed });
    return { g, wp, pages, fc };
  }

  // ---------------------------------------------------------------- heroes (origin = table top; face on the +z side)
  // silver scissors standing on the table: two blades that open and close around a hinge, a handle with a face
  function mkScissors(Wd, x, z, seed) {
    const g = new THREE.Group(); Wd.add(g); g.position.set(x, TOPY, z); g.scale.setScalar(SC * .8);
    const S = 0xc8ced6;
    const bA = new THREE.Group(); bA.position.set(0, .32, 0); g.add(bA); bA.add(box(.05, .5, .03, S, { pos: [.025, .25, 0] }));
    const bB = new THREE.Group(); bB.position.set(0, .32, 0); g.add(bB); bB.add(box(.05, .5, .03, 0xdfe6ee, { pos: [-.025, .25, 0] }));
    const hinge = ball(.05, 0x3a3a44, { ink: false }); hinge.position.set(0, .32, 0); g.add(hinge);
    g.add(box(.2, .2, .06, 0x6a6e78, { pos: [0, .32, 0] }));                         // handle
    const f = face(Wd, { w: .22, parent: g, pos: [0, .32, .06], seed });
    return { g, f, setOpen(o) { bA.rotation.z = o; bB.rotation.z = -o; } };
  }
  // an orange comb standing on the table: a wide back with teeth, a face on the front
  function mkComb(Wd, x, z, seed) {
    const g = new THREE.Group(); Wd.add(g); g.position.set(x, TOPY, z); g.scale.setScalar(SC * .8);
    g.add(box(.5, .22, .07, 0xe07a20, { pos: [0, .3, 0] }));
    for (let i = 0; i < 7; i++) g.add(box(.035, .16, .05, 0xe07a20, { pos: [-.21 + i * .07, .1, 0] }));
    const f = face(Wd, { w: .26, parent: g, pos: [0, .3, .06], seed });
    return { g, f };
  }
  // the "hair tuft": a round brown felt cushion with thin strands standing up on it; set(fac) shortens or lengthens them
  function mkTuft(Wd, x, z, seed) {
    const g = new THREE.Group(); Wd.add(g); g.position.set(x, TOPY, z);
    g.add(cyl(.42, .46, .16, 0x8a5a32, { pos: [0, .08, 0] }));
    const strands = [];
    for (let i = 0; i < 14; i++) {
      const a = i * 2.4, r = .08 + .26 * ((((i * 37) + seed) % 10) / 10);
      const s = new THREE.Group(); s.position.set(Math.cos(a) * r, .16, Math.sin(a) * r);
      s.add(cyl(.02, .02, .42, 0x6b3d1c, { pos: [0, .21, 0] })); g.add(s); strands.push(s);
    }
    return { g, set(fac) { for (const s of strands) s.scale.y = Math.max(.02, fac); } };
  }
  // two Shabbat candles in silver holders, unlit by default: the flames pop when they glow
  function mkCandles(Wd) {
    const flames = [];
    for (const dx of [0, .32]) {
      const x = CANX + dx;
      Wd.add(cyl(.05, .05, .42, 0xfff8e8, { pos: [x, TOPY + .21, CANZ] }));
      const fl = ball(.07, 0xffa030, { ink: false }); fl.position.set(x, TOPY + .5, CANZ); fl.scale.setScalar(.001); Wd.add(fl);
      flames.push(fl);
    }
    return flames;
  }

  // standard four-shot camera: wide -> medium on the action -> insert on the object that carries the halacha -> low hero
  // Z = pull-back factor: every distance is multiplied, so tags and panels stay inside the frame
  const Z = 1.35;
  const std = (n, c) => cuts([
    [3.5, HH(truck([c.wide[0], c.wide[1], -1.0], { dur: 3.5, dist0: (c.wd || 6.4) * Z, dist1: ((c.wd || 6.4) - .2) * Z, h0: .6, h1: .5, a0: -8, a1: 8, fov0: 42, fov1: 42 }), n)],
    [4.0, HH(punch(pushIn(c.med, { dur: 4.0, dist0: 3.4 * Z, dist1: 3.0 * Z, h0: .3, h1: .3, a0: 8, a1: -6, fov0: 42, fov1: 40 }), [c.pm]), n + 1)],
    [3.5, HH(punch(insert(c.ins, { dur: 3.5, dist0: 2.6 * Z, dist1: 2.5 * Z, h0: .2, h1: .25, a0: -10, a1: 8, fov0: 36, fov1: 34 }), [c.pi]), n + 2)],
    [3.0, HH(lowHero([0, 1.0, 0], { dur: 3.0, dist0: 3.4 * Z, dist1: 3.6 * Z, h0: -.1, h1: -.05, a0: -10, a1: -2, fov0: 42, fov1: 40 }), n + 3)]
  ]);

  // ---------------------------------------------------------------- 0. HOOK 0-14: extreme close-up on the scissors' face, pull out; scissors and comb beside the tuft; the three pages behind; "?" above
  function hook(dur) {
    const Wd = kW(); sceneSet(Wd);
    const cal = mkCal(Wd, 0, SEED_CAL);
    const sci = mkScissors(Wd, SCI_HOME[0], SCI_HOME[2], SEED_SCI);
    const comb = mkComb(Wd, COMB_HOME[0], COMB_HOME[2], SEED_COMB);
    const tuft = mkTuft(Wd, 0, .1, SEED_TUFT);
    mkCandles(Wd);
    const qT = tag(Wd, '?', 'grey', .8);
    Wd.on(t => {
      tuft.set(1);
      sci.setOpen(.2 + .25 * Math.max(0, Math.sin(t * 5)));                         // the blades click open and shut
      sci.f.set(t, { talk: t > 2 ? .35 * talkAmt(t, SEED_SCI) : 0, smile: .2, look: [.3, 0] });
      comb.g.rotation.z = .05 * Math.sin(t * 2);
      comb.f.set(t, { talk: 0, smile: .1, look: [-.3, 0] });
      cal.fc.set(t, { talk: 0, smile: .2, look: [.5, 0] });
      qT.set([SCI_HOME[0], 2.1, SCI_HOME[2]], popE(P(1.4, 2.2, t)) * NUM, .05 * Math.sin(t * 4));
    });
    Wd.center = [0, 0]; Wd.occ = [qT.g]; Wd.qPos = [SCI_HOME[0], 0]; Wd.qSize = .9;
    Wd.cam = cuts([
      [3.6, HH(pullOut([SCI_HOME[0], 1.24, SCI_HOME[2]], { dur: 3.6, dist0: .6, dist1: 2.0, h0: .35, h1: .5, a0: -10, a1: 8, fov0: 30, fov1: 38 }), 1)],
      [4.4, HH(punch(truck([-.6, 1.1, 0], { dur: 4.4, dist0: 3.4, dist1: 3.4, h0: .4, h1: .4, a0: -12, a1: 12, fov0: 40, fov1: 40 }), [2.4]), 2)],
      [6.0, HH(pullOut([0, 1.3, 0], { dur: 6.0, dist0: 3.2, dist1: 4.6, h0: .4, h1: .7, a0: 6, a1: -6, fov0: 40, fov1: 42 }), 3)]
    ]);
    return Wd;
  }

  // ---------------------------------------------------------------- 1. BEAT 14-28 (orange: a custom, no cross): the Thursday page glows; the scissors come to the tuft and hesitate; the comb shakes its head; tag "יש נוהגים"
  function s1(dur) {
    const Wd = kW(); sceneSet(Wd);
    const cal = mkCal(Wd, 0, SEED_CAL);
    const sci = mkScissors(Wd, SCI_HOME[0], SCI_HOME[2], SEED_SCI);
    const comb = mkComb(Wd, COMB_HOME[0], COMB_HOME[2], SEED_COMB);
    const tuft = mkTuft(Wd, 0, .1, SEED_TUFT);
    mkCandles(Wd);
    const tN = tag(Wd, 'יש נוהגים', 'orange', 2.6);
    const sciK = [[0, SCI_HOME], [3.0, SCI_HOME], [7.0, SCI_AT], [dur, SCI_AT]];
    Wd.on(t => {
      const p = pathAt(t, sciK); sci.g.position.set(p[0], p[1], p[2]);
      sci.setOpen(t > 7 ? .3 : .15);                                              // hesitates at the tuft: the blades stay half open
      comb.g.rotation.z = t > 2 ? .25 * Math.sin(t * 6) : 0;                      // the comb shakes its head side to side
      tuft.set(1);
      col(cal.pages.thu.box, WHITE, GOLD, sm(P(1, 2.2, t)));
      sci.f.set(t, { talk: t > 3 ? .4 * talkAmt(t, SEED_SCI) : 0, smile: -.1, look: [.5, 0] });
      comb.f.set(t, { talk: t > 2 ? .5 * talkAmt(t, SEED_COMB) : 0, smile: -.2, look: [-.5, 0] });
      cal.fc.set(t, { talk: .2 * talkAmt(t, SEED_CAL), smile: .2, look: [0, 0] });
      tN.set([0, 2.2, -.5], popE(P(5.0, 6.0, t)) * NUM, 0);
    });
    Wd.center = [0, 0]; Wd.occ = [tN.g];
    Wd.cam = std(4, { wide: [0, 1.6, 0], wd: 2.6, med: [-.6, 1.3, 0], pm: 6.0, ins: [-.62, 1.1, .25], pi: 9.0 });
    return Wd;
  }

  // ---------------------------------------------------------------- 2. BEAT 28-42 (bad-ish, neutral): a green sprout arrow rises from the tuft and points to the gold Shabbat page; tag "צמיחה בשבת"
  function s2(dur) {
    const Wd = kW(); sceneSet(Wd);
    const cal = mkCal(Wd, 0, SEED_CAL);
    const sci = mkScissors(Wd, SCI_HOME[0], SCI_HOME[2], SEED_SCI);
    const comb = mkComb(Wd, COMB_HOME[0], COMB_HOME[2], SEED_COMB);
    const tuft = mkTuft(Wd, 0, .1, SEED_TUFT);
    mkCandles(Wd);
    const sp = new THREE.Group(); Wd.add(sp);                                    // the growth arrow: a green stem with a leaf
    sp.add(box(.05, .28, .05, 0x3f9a4a, { pos: [0, .14, 0] }));
    const leaf = ball(.09, 0x3f9a4a, { ink: false }); leaf.position.set(0, .32, 0); sp.add(leaf);
    const tN = tag(Wd, 'צמיחה בשבת', 'gold', 2.8);
    const spK = [[0, [0, 1.5, .1]], [2.5, [0, 1.5, .1]], [7.0, [-1.0, 1.9, -1.2]], [dur, [-1.0, 1.9, -1.2]]];
    Wd.on(t => {
      const p = pathAt(t, spK); sp.position.set(p[0], p[1], p[2]);
      sp.scale.setScalar(Math.max(.001, popE(P(0, 1.5, t))));
      tuft.set(1);
      sci.setOpen(.15);
      sci.f.set(t, { talk: .3 * talkAmt(t, SEED_SCI), smile: -.1, look: [.5, 0] });
      comb.g.rotation.z = 0;
      comb.f.set(t, { talk: .2 * talkAmt(t, SEED_COMB), smile: -.1, look: [-.5, 0] });
      cal.fc.set(t, { talk: .3 * talkAmt(t, SEED_CAL), smile: .1, look: [-.4, 0] });
      tN.set([0, 2.2, -.5], popE(P(1.0, 1.8, t)) * NUM, 0);
    });
    Wd.center = [0, 0]; Wd.occ = [tN.g];
    Wd.cam = std(8, { wide: [0, 1.6, 0], wd: 2.6, med: [-.4, 1.5, -.3], pm: 5.4, ins: [-1.0, 1.7, -1.2], pi: 9.4 });
    return Wd;
  }

  // ---------------------------------------------------------------- 3. BEAT 42-56 (neutral): the counter runs right to left: Thursday = 1 (snip), Friday = 2 (snip), Shabbat = 3; on day 3 the strands grow back a bit; tag "ביום השלישי"
  function s3(dur) {
    const Wd = kW(); sceneSet(Wd);
    const cal = mkCal(Wd, 0, SEED_CAL);
    const sci = mkScissors(Wd, SCI_HOME[0], SCI_HOME[2], SEED_SCI);
    const comb = mkComb(Wd, COMB_HOME[0], COMB_HOME[2], SEED_COMB);
    const tuft = mkTuft(Wd, 0, .1, SEED_TUFT);
    mkCandles(Wd);
    const sciK = [[0, SCI_HOME], [.6, SCI_AT], [dur, SCI_AT]];
    const cnt = [tag(Wd, 'חמישי: 1', 'grey', 1.5), tag(Wd, 'שישי: 2', 'grey', 1.5), tag(Wd, 'שבת: 3', 'gold', 1.5)];
    const spans = [[.6, 5.2], [5.2, 9.0], [9.0, dur]];
    const tN = tag(Wd, 'ביום השלישי', 'gold', 2.6);
    Wd.on(t => {
      const p = pathAt(t, sciK); sci.g.position.set(p[0], p[1], p[2]);
      sci.setOpen(t > 3 && t < 9 ? .12 + .14 * Math.max(0, Math.cos(t * 9)) : .2);        // snip, snip on days 1 and 2
      const fac = t < 3 ? 1 : (t < 8 ? 1 - .2 * sm(P(3, 8, t)) : .8 + .15 * sm(P(9, 13, t)));
      tuft.set(fac);                                                               // on day 3 the strands grow back
      col(cal.pages.thu.box, WHITE, GOLD, t < 5.2 ? sm(P(.5, 1.2, t)) : 0);
      col(cal.pages.fri.box, WHITE, GOLD, t >= 5.2 && t < 9 ? sm(P(5.2, 6.0, t)) : 0);
      cnt.forEach((c, i) => {
        const [a, b] = spans[i];
        c.set([0, 1.6, .3], t >= a && t < b ? popE(P(a, a + .5, t)) * NUM : 0, 0);
      });
      sci.f.set(t, { talk: .3 * talkAmt(t, SEED_SCI), smile: 0, look: [.5, 0] });
      comb.f.set(t, { talk: .3 * talkAmt(t, SEED_COMB), smile: .1, look: [-.5, 0] });
      cal.fc.set(t, { talk: .3 * talkAmt(t, SEED_CAL), smile: .1, look: [.3, 0] });
      tN.set([0, 2.2, -.5], popE(P(1.0, 2.0, t)) * NUM, 0);
    });
    Wd.center = [0, 0]; Wd.occ = [tN.g, cnt[0].g, cnt[1].g, cnt[2].g];
    Wd.cam = std(8, { wide: [0, 1.6, 0], wd: 2.6, med: [-.2, 1.5, -.4], pm: 5.4, ins: [0, 1.2, 0], pi: 9.4 });
    return Wd;
  }

  // ---------------------------------------------------------------- 4. BEAT 56-72 (good, 16 s): the scissors snip happily on Thursday; the strands shorten; flakes fall; green check + sparkles; both smile; tag "מותר"
  function s4(dur) {
    const Wd = kW(); sceneSet(Wd);
    const cal = mkCal(Wd, 0, SEED_CAL);
    const sci = mkScissors(Wd, SCI_HOME[0], SCI_HOME[2], SEED_SCI);
    const comb = mkComb(Wd, COMB_HOME[0], COMB_HOME[2], SEED_COMB);
    const tuft = mkTuft(Wd, 0, .1, SEED_TUFT);
    mkCandles(Wd);
    const sciK = [[0, SCI_HOME], [2.0, SCI_HOME], [3.5, SCI_AT], [dur, SCI_AT]];
    const flakes = [];
    for (let i = 0; i < 6; i++) { const fl = ball(.028, 0x6b3d1c, { ink: false }); Wd.add(fl); flakes.push(fl); }
    const chk = mark3d(Wd, 'check', .6), sk = shock(Wd, 0x6dff9a);
    const checkAt = [0, 1.75, .2];
    const tN = tag(Wd, 'מותר', 'green', 2.0);
    Wd.on(t => {
      const p = pathAt(t, sciK); sci.g.position.set(p[0], p[1], p[2]);
      sci.setOpen(t > 3.5 && t < 10 ? .12 + .14 * Math.max(0, Math.cos(t * 11)) : .2);
      tuft.set(.95 - .4 * sm(P(3.5, 9.5, t)));
      flakes.forEach((fl, i) => {
        const t0 = 4 + i * .7, u = prog(t, t0, t0 + 2.2);
        fl.visible = t > t0;
        fl.position.set(-.1 + i * .06, lerp(1.35, TOPY + .05, u), .1 + .1 * Math.sin(i * 2));
      });
      col(cal.pages.thu.box, WHITE, GOLD, sm(P(1, 2.5, t)));
      chk.set(checkAt, popE(P(9.8, 10.6, t)) * .6, .04 * Math.sin(t * 3));
      sk.set(checkAt, P(9.8, 10.6, t), 1.0);
      const happy = .3 + .6 * sm(P(9.6, 10.6, t));
      sci.f.set(t, { talk: .4 * talkAmt(t, SEED_SCI), smile: happy, look: [.4, 0] });
      comb.f.set(t, { talk: .3 * talkAmt(t, SEED_COMB), smile: happy, look: [-.4, 0] });
      cal.fc.set(t, { talk: .2 * talkAmt(t, SEED_CAL), smile: .4, look: [.3, 0] });
      tN.set([0, 2.2, -.5], popE(P(11.0, 11.8, t)) * NUM, 0);
    });
    Wd.center = [0, 0]; Wd.occ = [tN.g, chk.g];
    Wd.cam = cuts([
      [3.5, HH(truck([0, 1.4, -.4], { dur: 3.5, dist0: 3.4, dist1: 3.2, h0: .6, h1: .5, a0: -8, a1: 8, fov0: 42, fov1: 42 }), 16)],
      [4.0, HH(punch(pushIn([-.3, 1.2, -.1], { dur: 4.0, dist0: 3.2, dist1: 2.9, h0: .4, h1: .4, a0: 8, a1: -6, fov0: 42, fov1: 40 }), [6.6]), 17)],
      [3.5, HH(punch(insert([0, 1.1, 0], { dur: 3.5, dist0: 2.6 * Z, dist1: 2.5 * Z, h0: .3, h1: .3, a0: -10, a1: 8, fov0: 36, fov1: 34 }), [9.8]), 18)],
      [5.0, HH(pullOut([0, 1.2, 0], { dur: 5.0, dist0: 3.0, dist1: 4.2, h0: .5, h1: .6, a0: 6, a1: -6, fov0: 40, fov1: 42 }), 19)]
    ]);
    return Wd;
  }

  // ---------------------------------------------------------------- 5. BEAT 72-86 (good): a blue sign "יש צורך" pops beside the tuft; the comb (the particular one) nods yes; green check; tag "כשיש צורך"
  function s5(dur) {
    const Wd = kW(); sceneSet(Wd);
    const cal = mkCal(Wd, 0, SEED_CAL);
    const sci = mkScissors(Wd, SCI_AT[0], SCI_AT[2], SEED_SCI);
    const comb = mkComb(Wd, COMB_AT[0], COMB_AT[2], SEED_COMB);
    const tuft = mkTuft(Wd, 0, .1, SEED_TUFT);
    mkCandles(Wd);
    const sign = tag(Wd, 'יש צורך', 'blue', 1.8);
    const chk = mark3d(Wd, 'check', .6), sk = shock(Wd, 0x6dff9a);
    const checkAt = [0, 1.75, .2];
    const tN = tag(Wd, 'כשיש צורך', 'green', 2.6);
    Wd.on(t => {
      tuft.set(.55);
      sci.setOpen(.2);
      comb.g.rotation.x = t > 2 ? .2 * Math.max(0, Math.sin(t * 4)) : 0;          // the comb nods yes
      sign.set([-.95, 1.6, .2], popE(P(1.0, 1.8, t)) * NUM, 0);
      chk.set(checkAt, popE(P(6.0, 6.8, t)) * .6, .04 * Math.sin(t * 3));
      sk.set(checkAt, P(6.0, 6.8, t), 1.0);
      sci.f.set(t, { talk: .3 * talkAmt(t, SEED_SCI), smile: .4, look: [.4, 0] });
      comb.f.set(t, { talk: .4 * talkAmt(t, SEED_COMB), smile: .6 + .3 * sm(P(6.0, 6.8, t)), look: [-.3, 0] });
      cal.fc.set(t, { talk: .2 * talkAmt(t, SEED_CAL), smile: .4, look: [.3, 0] });
      tN.set([0, 2.2, -.5], popE(P(3.5, 4.4, t)) * NUM, 0);
    });
    Wd.center = [0, 0]; Wd.occ = [sign.g, tN.g, chk.g];
    Wd.cam = std(14 - 14 + 4, { wide: [0, 1.5, 0], wd: 2.6, med: [-.3, 1.5, -.3], pm: 4.4, ins: [0, 1.2, 0], pi: 8.0 });
    return Wd;
  }

  // ---------------------------------------------------------------- 6. BEAT 86-100: split: the right tuft only shortened (some strands stay) with "מקצר" and the sign "אין להקפיד" glowing over it; the left tuft shaved with "מגלח לגמרי"; tag "רק מקצר"
  function s6(dur) {
    const Wd = kW(); sceneSet(Wd);
    const cal = mkCal(Wd, 0, SEED_CAL);
    const sci = mkScissors(Wd, SCI_HOME[0], SCI_HOME[2], SEED_SCI);
    const comb = mkComb(Wd, COMB_HOME[0], COMB_HOME[2], SEED_COMB);
    const tufR = mkTuft(Wd, .7, .1, SEED_TUFT2), tufL = mkTuft(Wd, -.7, .1, SEED_TUFT3);
    mkCandles(Wd);
    const lblR = tag(Wd, 'מקצר', 'blue', 1.4);
    const lblL = tag(Wd, 'מגלח לגמרי', 'grey', 1.9);
    const sign = tag(Wd, 'אין להקפיד', 'blue', 2.0);
    const tN = tag(Wd, 'רק מקצר', 'gold', 2.4);
    Wd.on(t => {
      tufR.set(.8);
      tufL.set(.02);
      sci.setOpen(.2 + .1 * Math.max(0, Math.sin(t * 4)));
      comb.g.rotation.z = .05 * Math.sin(t * 3);
      lblR.set([.7, 1.5, .2], popE(P(1.0, 1.8, t)) * NUM, 0);
      lblL.set([-.7, 1.5, .2], popE(P(1.6, 2.4, t)) * NUM, 0);
      sign.set([.7, 1.95, .2], popE(P(4.0, 5.0, t)) * NUM, 0);
      sci.f.set(t, { talk: .3 * talkAmt(t, SEED_SCI), smile: .1, look: [.4, 0] });
      comb.f.set(t, { talk: .3 * talkAmt(t, SEED_COMB), smile: .1, look: [-.4, 0] });
      cal.fc.set(t, { talk: .3 * talkAmt(t, SEED_CAL), smile: .1, look: [.3, 0] });
      tN.set([0, 2.2, -.5], popE(P(7.0, 7.8, t)) * NUM, 0);
    });
    Wd.center = [0, 0]; Wd.occ = [tN.g, sign.g];
    Wd.cam = std(14 - 14 + 4, { wide: [0, 1.5, 0], wd: 2.6, med: [.4, 1.5, -.3], pm: 6.0, ins: [.7, 1.1, .1], pi: 8.6 });
    return Wd;
  }

  // ---------------------------------------------------------------- ANSWER 100-120: the calendar with the Thursday page glowing; scissors and comb smiling beside the neat tuft; candles lit at the back; slow crane; no red cross
  function answerBg(dur) {
    const Wd = kW(); sceneSet(Wd);
    const cal = mkCal(Wd, 0, SEED_CAL);
    const flames = mkCandles(Wd);
    const sci = mkScissors(Wd, -1.0, .3, SEED_SCI);
    const comb = mkComb(Wd, 1.0, .3, SEED_COMB);
    const tuft = mkTuft(Wd, 0, .1, SEED_TUFT);
    Wd.on(t => {
      tuft.set(.55);
      sci.setOpen(.2 + .1 * Math.max(0, Math.sin(t * 3)));
      comb.g.rotation.z = 0;
      sci.f.set(t, { talk: .3 * talkAmt(t, SEED_SCI), smile: 1, look: [-.5, 0] });
      comb.f.set(t, { talk: .3 * talkAmt(t, SEED_COMB), smile: 1, look: [-.5, 0] });
      cal.fc.set(t, { talk: .3 * talkAmt(t, SEED_CAL), smile: .7, look: [-.5, 0] });
      col(cal.pages.thu.box, WHITE, GOLD, 1);
      flames.forEach(f => f.scale.setScalar(1));
    });
    Wd.center = [0, 0]; Wd.occ = []; Wd.ansD = 6.4;
    Wd.camAns = cuts([[20, HH(crane([0, 1.6, -1.0], { dur: 20, dist0: 5.2, dist1: 4.8, h0: .1, h1: 1.1, a0: 8, a1: -6, fov0: 42, fov1: 42, ease: 'out' }), 28)]]);
    return Wd;
  }

  return { hook, scenes: [s1, s2, s3, s4, s5, s6], answer: answerBg };
};

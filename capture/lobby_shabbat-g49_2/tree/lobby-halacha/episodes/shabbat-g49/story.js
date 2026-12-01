// shabbat-g49 story (01/12/2026) - a puzzle on Shabbat (section C of storyboards_v31.md). Objects only, no human figures.
// Copied from shabbat-g48 (tags, check/cross, camera helpers, faces, path helper) and adapted to a low table with a puzzle piece,
// a puzzle box, letter tiles (whole and halves), a door on the wall and a number line with a gate at 13.
window.STORY = function (K) {
  const { THREE, box, cyl, ball, mkWorld, cuts, pullOut, truck, crane, lowHero, insert, handheld, punch, pushIn, face, talkAmt,
          mark3d, shock, popE, ease, prog, lerp, texPlane, bill, fitText, FONT } = K;
  const PI = Math.PI, sm = ease.sm, P = (a, b, t) => prog(t, a, b);
  const HH = (c, sd) => handheld(c, .03, sd);
  const cl01 = x => Math.min(1, Math.max(0, x));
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
  const NUM = .38, T = .5, LABY = 1.2, TAGZ = -.5;                 // T = table top; tags sit above the heroes, behind them
  const RED = 0xd42a2a, YEL = 0xf2c14e, BLU = 0x2f6ad0, GRN = 0x3f9a4a, ORG = 0xe07a20, PUR = 0x8a4fc0, GOLD = 0xffd060;
  const WOOD = 0xb07d48, RUGC = 0xd9485a, GREYC = 0x9a9a9a, CREAM = 0xfff4e0;
  const INK = '#1f2a44';
  const ST = { gold: ['#fff4c2', '#7a5a00', '#d9a63a'], green: ['#f6fff2', '#1f6a2a', '#3f9a4a'], blue: ['#d9eaff', '#14408f', '#2f6ad0'],
               orange: ['#ffe4c4', '#8a3a00', '#e07a20'], grey: ['#ececec', '#4a4a4a', '#9a9a9a'] };
  const PH = [-1.4, .2], BH = [1.1, .2];                           // hero puzzle piece (left) and hero puzzle box (right)
  const GX = -.45, GZ = .95;                                         // gate on the front row, between the numbers 12 and 13
  const NX = n => 1.8 - (n - 5) * .3;                                // number line on the wall: 5 on the right, 15 on the left
  const PC = [.5, .95];                                              // the finished picture (front centre)
  const BOXIN = [BH[0], T + .25, .3];                                // a piece inside the box (hidden by its walls)
  const PA = [[.45, T + .03, GZ], [.72, T + .03, GZ], [1.4, T + .03, GZ], [1.65, T + .03, GZ], [1.9, T + .03, GZ], [2.15, T + .03, GZ]];
  const PCOL = [YEL, RED, BLU, ORG, PUR, GRN];
  const GRID = PCOL.map((c, i) => [PC[0] + (i % 3 - 1) * .22, T + .03, PC[1] + (i < 3 ? -.11 : .11)]);
  const PLB = [-1.05, -.45], PLO = [1.05, -.45];                     // plaques: blue "permitted", orange "forbidden"
  const cGrey = new THREE.Color(GREYC), cGreen = new THREE.Color(GRN), cRed = new THREE.Color(RED);

  // ---------------------------------------------------------------- world: a warm room with a low table
  const kW = () => mkWorld({ skyTop: 0xbfe6ff, skyBottom: 0xfff4e0, fogColor: 0xf3e6d0, fogNear: 26, fogFar: 100, hemi: 1.0, sun: .8, sunPos: [-9, 22, 12], shadowExt: 10 });

  // ---------------------------------------------------------------- tags and text planes (same pattern as shabbat-g48)
  function bb(Wd, w, h, draw, cw) {
    const m = texPlane(w, h, draw, { cw: cw || 512, ro: 9 }), g = new THREE.Group(), inner = new THREE.Group(); inner.add(m); g.add(inner); g.visible = false; Wd.add(g); bill(Wd, g);
    return { g, m, set(pos, s, rz, a) { g.visible = s > .01 && (a === undefined || a > .01); if (!g.visible) return; g.position.set(pos[0], pos[1], pos[2]); inner.scale.setScalar(s); inner.rotation.z = rz || 0; m.material.opacity = a === undefined ? 1 : a; } };
  }
  const drawTag = (text, st) => (c, W, H) => {
    c.fillStyle = st[0]; c.beginPath(); c.roundRect(W * .03, H * .06, W * .94, H * .88, H * .3); c.fill(); c.lineWidth = H * .07; c.strokeStyle = st[2]; c.stroke();
    c.direction = 'rtl'; c.textAlign = 'center'; c.textBaseline = 'middle'; const f = fitText(c, text, { maxW: W * .86, maxLines: 1, max: H * .62, min: H * .2, lh: 1.1 });
    c.font = `700 ${f.size}px ${FONT}`; c.fillStyle = st[1]; c.fillText(f.lines[0] || '', W / 2, H * .54);
  };
  const drawPlain = (text) => (c, W, H) => {                          // dark text, no border
    c.direction = 'rtl'; c.textAlign = 'center'; c.textBaseline = 'middle'; const f = fitText(c, text, { maxW: W * .9, maxLines: 1, max: H * .66, min: H * .18, lh: 1.1 });
    c.font = `700 ${f.size}px ${FONT}`; c.fillStyle = INK; c.fillText(f.lines[0] || '', W / 2, H * .54);
  };
  const drawWhite = (text) => (c, W, H) => {                          // white text for a coloured plaque
    c.direction = 'rtl'; c.textAlign = 'center'; c.textBaseline = 'middle'; const f = fitText(c, text, { maxW: W * .9, maxLines: 1, max: H * .66, min: H * .2, lh: 1.1 });
    c.font = `700 ${f.size}px ${FONT}`; c.fillStyle = '#ffffff'; c.fillText(f.lines[0] || '', W / 2, H * .54);
  };
  // a letter on a tile: mode null = whole letter, 'R' = only its right half, 'L' = only its left half
  const drawLetter = (ch, mode, col) => (c, W, H) => {
    c.save();
    if (mode === 'R') { c.beginPath(); c.rect(W / 2, 0, W / 2, H); c.clip(); }
    if (mode === 'L') { c.beginPath(); c.rect(0, 0, W / 2, H); c.clip(); }
    c.direction = 'rtl'; c.textAlign = 'center'; c.textBaseline = 'middle';
    c.font = `700 ${H * .7}px ${FONT}`; c.fillStyle = col; c.fillText(ch, W / 2, H * .53);
    c.restore();
  };
  // the numbers 5 to 15 on the number line (5 at the right)
  const drawNums = (c, W, H) => {
    c.fillStyle = INK; c.textAlign = 'center'; c.textBaseline = 'middle'; c.font = `700 ${H * .62}px ${FONT}`;
    for (let n = 5; n <= 15; n++) c.fillText(String(n), (NX(n) + 2.1) / 4.2 * W, H * .54);
  };
  // the finished picture: a sun over a green hill
  const drawPic = (c, W, H) => {
    c.fillStyle = '#eaf6ff'; c.fillRect(0, 0, W, H);
    c.fillStyle = '#ffd060'; c.beginPath(); c.arc(W * .72, H * .3, H * .16, 0, 2 * PI); c.fill();
    c.fillStyle = '#3f9a4a'; c.beginPath(); c.ellipse(W * .4, H * 1.15, W * .62, H * .6, 0, 0, 2 * PI); c.fill();
  };
  const tag = (Wd, text, style, w) => bb(Wd, w, .42, drawTag(text, ST[style]), w > 1.6 ? 900 : 520);

  // ---------------------------------------------------------------- the set and all props (built once per beat)
  function mkScene(Wd) {
    const put = (m, p) => { if (p) m.position.set(p[0], p[1], p[2]); Wd.add(m); return m; };
    // room
    put(box(12, 5, .3, 0xf1dcb8), [0, 2.5, -2.0]);                              // back wall (front face at z -1.85)
    put(box(12, .12, 4.6, 0x9a6a3a), [0, -.06, -.3]);                           // wood floor (top at 0)
    put(box(3.4, .03, 2.4, RUGC), [0, .015, .3]);                               // rug under the table
    put(box(5.0, .1, 2.2, 0x9a6a3a), [0, T - .05, .3]);                         // low wide table (top at T)
    [[-2.3, -.7], [2.3, -.7], [-2.3, 1.2], [2.3, 1.2]].forEach(([x, z]) => put(box(.12, T - .1, .12, 0x7a4f32), [x, (T - .1) / 2, z]));
    // number line on the wall: a board, 11 coloured pads and the numbers
    put(box(4.2, .5, .06, 0x3a3a46), [0, 1.9, -1.8]);
    const pads = [];
    for (let n = 5; n <= 15; n++) pads.push(put(box(.3, .36, .02, GREYC), [NX(n), 1.9, -1.757]));
    put(texPlane(4.2, .42, drawNums, { cw: 1024 }), [0, 1.9, -1.74]);
    // door in a frame on the wall; the panel swings on its left edge
    put(box(.8, 2.0, .04, 0x7a4f32), [2.5, 1.0, -1.83]);
    const door = new THREE.Group(); door.position.set(2.1, 0, -1.8); Wd.add(door);
    door.add(box(.7, 1.9, .03, WOOD, { pos: [.35, .95, 0] }));
    // gate: a post with a crossbar on the front row
    const gate = new THREE.Group(); gate.position.set(GX, 0, GZ); Wd.add(gate);
    gate.add(box(.07, .5, .07, GOLD, { pos: [0, T + .25, 0] }));
    const bar = box(.07, .07, .5, GOLD, { pos: [0, T + .5, 0] }); gate.add(bar);
    // hero: the puzzle piece, standing upright, a round tab on the right, a dark notch on the left, no tab on top
    const pG = new THREE.Group(); pG.position.set(PH[0], 0, PH[1]); Wd.add(pG);
    pG.add(box(.8, .8, .12, YEL, { pos: [0, T + .4, 0] }));
    const tab = ball(.1, YEL, { ink: false }); tab.position.set(.42, T + .4, 0); pG.add(tab);
    const notch = cyl(.09, .09, .03, 0x8a6a10, { pos: [-.42, T + .4, 0] }); notch.rotation.z = PI / 2; pG.add(notch);
    const pF = face(Wd, { w: .46, parent: pG, pos: [0, T + .45, .09], seed: 17 });
    // hero: the flat puzzle box, a lid hinged at the back edge, the label "פאזל" on the front
    const bG = new THREE.Group(); bG.position.set(BH[0], 0, BH[1]); Wd.add(bG);
    bG.add(box(1.2, .5, .9, WOOD, { pos: [0, T + .25, 0] }));
    const lab = texPlane(.46, .11, drawPlain('פאזל'), { cw: 512 }); lab.position.set(0, T + .1, .458); bG.add(lab);
    const bF = face(Wd, { w: .34, parent: bG, pos: [0, T + .33, .47], seed: 62 });
    const lidP = new THREE.Group(); lidP.position.set(BH[0], T + .5, BH[1] - .45); Wd.add(lidP);
    lidP.add(box(1.2, .04, .9, 0xc08a52, { pos: [0, .02, .45] }));
    // six puzzle pieces (start hidden inside the box, lying on the table in their places)
    const pieces = PCOL.map((c, i) => put(box(.2, .06, .2, c), PA[i]));
    // two whole letters and two halves of the letter ב
    const tile = (p, ch, mode) => {
      const g = new THREE.Group(); g.position.set(p[0], 0, p[1]); Wd.add(g);
      g.add(box(.3, .3, .04, CREAM, { pos: [0, T + .15, 0] }));
      const pl = texPlane(.28, .28, drawLetter(ch, mode, INK), { cw: 256 }); pl.position.set(0, T + .15, .025); g.add(pl);
      return g;
    };
    const wA = tile([-.3, -.05], 'א', null), wB = tile([.3, -.05], 'ב', null);
    const hL = tile([-.14, .55], 'ב', 'L'), hR = tile([.14, .55], 'ב', 'R');
    const glow = texPlane(.4, .4, drawLetter('ב', null, '#c8961e'), { cw: 256 }); glow.position.set(0, T + .15, .5); Wd.add(glow);
    // two plaques (standing on the table, same size)
    const plaque = (p, text, col) => {
      const g = new THREE.Group(); g.position.set(p[0], 0, p[1]); Wd.add(g);
      g.add(box(.9, .32, .05, col, { pos: [0, T + .16, 0] }));
      const tp = texPlane(.86, .28, drawWhite(text), { cw: 512 }); tp.position.set(0, T + .16, .03); g.add(tp);
      return g;
    };
    const plB = plaque(PLB, 'מתירים', BLU), plO = plaque(PLO, 'אוסרים', ORG);
    // dotted arrows (4 dots each) from the halves to the two plaques: they start hidden
    const dot = () => { const m = ball(.03, GOLD, { ink: false }); m.scale.setScalar(.001); Wd.add(m); return m; };
    const dotsB = [0, 1, 2, 3].map(dot), dotsO = [0, 1, 2, 3].map(dot);
    // kotev symbol: an ink pot with a quill that hovers above it
    const quill = new THREE.Group(); quill.position.set(-.45, 0, -.45); Wd.add(quill);
    quill.add(cyl(.12, .1, .14, 0x2a2a60, { pos: [0, T + .07, 0] }));
    const qs = cyl(.01, .01, .5, 0xf5f0e0, { pos: [0, T + .45, 0] }); qs.rotation.z = .35; quill.add(qs);
    // ring of light from the quill (flat on the table), and the picture plate (flat, under the pieces)
    const ring = cyl(.3, .3, .02, GOLD, { pos: [-.45, T + .03, -.45] }); ring.scale.setScalar(.001); Wd.add(ring);
    const plate = texPlane(.7, .5, drawPic, { cw: 512 }); plate.rotation.x = -PI / 2; plate.position.set(PC[0], T + .005, PC[1]); plate.scale.setScalar(.001); Wd.add(plate);
    return { pads, bar, door, pG, pF, bG, bF, lidP, pieces, wA, wB, hL, hR, glow, plB, plO, dotsB, dotsO, quill, ring, plate };
  }
  function setPad(S, n, u, col) { S.pads[n - 5].material.color.copy(cGrey).lerp(col, cl01(u)); }

  // standard four-shot camera (sizes alternate: wide, medium on the action, insert on the object, low hero); punch times are absolute beat times
  const cam4 = (n, W, M, I, LW, durs) => {
    const [d1, d2, d3, d4] = durs || [3.5, 4, 3.5, 3];
    return cuts([
      [d1, HH(truck(W.t, { dur: d1, dist0: W.d, dist1: W.d - .2, h0: .6, h1: .5, a0: -8, a1: 8, fov0: 42, fov1: 42 }), n)],
      [d2, HH(punch(pushIn(M.t, { dur: d2, dist0: M.d, dist1: M.d - .3, h0: .3, h1: .3, a0: 8, a1: -6, fov0: 42, fov1: 40 }), [M.p]), n + 1)],
      [d3, HH(punch(insert(I.t, { dur: d3, dist0: I.d, dist1: I.d - .1, h0: .2, h1: .25, a0: -10, a1: 8, fov0: 36, fov1: 34 }), [I.p]), n + 2)],
      [d4, HH(lowHero(LW.t, { dur: d4, dist0: LW.d, dist1: LW.d + .2, h0: -.1, h1: -.05, a0: -10, a1: -2, fov0: 42, fov1: 40 }), n + 3)]
    ]);
  };
  const WIDE = { t: [0, .75, .3], d: 4.2 }, LOW = { t: [0, .6, .2], d: 4.0 };

  // ---------------------------------------------------------------- 0. HOOK 0-14: extreme close-up on the curious puzzle piece, pull out; the box lid lifts; six pieces slide out; two of them glide to just before touching; "?" above
  function hook(dur) {
    const Wd = kW(); const S = mkScene(Wd);
    const qT = tag(Wd, '?', 'grey', .8);
    Wd.on(t => {
      S.lidP.rotation.x = -.3 * sm(P(.5, 2.5, t));
      S.pieces.forEach((m, i) => { const p = pathAt(t, [[0, BOXIN], [1 + .25 * i, BOXIN], [3 + .25 * i, PA[i]]]); m.position.set(p[0], p[1], p[2]); });
      S.pG.rotation.z = .06 * Math.sin(t * 2.2);
      S.pF.set(t, { talk: t > 2 ? .35 * talkAmt(t, 17) : 0, smile: .2, look: [.3, 0] });
      S.bF.set(t, { talk: 0, smile: -.1, look: [-.2, 0] });
      qT.set([-.9, 1.2, .2], popE(P(4.0, 4.8, t)) * .9, .05 * Math.sin(t * 4));
    });
    Wd.heroes = [S.pG, S.bG]; Wd.center = [0, 0]; Wd.occ = [qT.g]; Wd.qPos = [PH[0], PH[1]]; Wd.qSize = .9;
    Wd.cam = cuts([
      [3.6, HH(pullOut([PH[0], .95, PH[1]], { dur: 3.6, dist0: .9, dist1: 2.4, h0: .35, h1: .5, a0: -10, a1: 8, fov0: 30, fov1: 38 }), 1)],
      [4.4, HH(punch(truck(WIDE.t, { dur: 4.4, dist0: 4.0, dist1: 4.0, h0: .4, h1: .4, a0: -12, a1: 12, fov0: 40, fov1: 40 }), [2.4]), 2)],
      [6.0, HH(pullOut(WIDE.t, { dur: 6.0, dist0: 3.6, dist1: 4.6, h0: .4, h1: .7, a0: 6, a1: -6, fov0: 40, fov1: 42 }), 3)]
    ]);
    return Wd;
  }

  // ---------------------------------------------------------------- 1. BEAT 14-28 (neutral): the two whole letters glide toward each other, then the two halves; the quill hovers; the two plaques pop up on the two sides, the same size; tag "כותב?"
  function s1(dur) {
    const Wd = kW(); const S = mkScene(Wd);
    const tN = tag(Wd, 'כותב?', 'blue', 1.6);
    Wd.on(t => {
      const u = sm(P(.5, 3.0, t)), v = sm(P(3.5, 6.0, t));
      S.wA.position.x = lerp(-.85, -.3, u); S.wB.position.x = lerp(.85, .3, u);
      S.hL.position.x = lerp(-.8, -.14, v); S.hR.position.x = lerp(.8, .14, v);
      S.quill.position.y = .04 * Math.sin(t * 2);
      S.plB.scale.setScalar(Math.max(.001, popE(P(6, 7, t))));
      S.plO.scale.setScalar(Math.max(.001, popE(P(6, 7, t))));
      S.pF.set(t, { talk: t > 1 ? .4 * talkAmt(t, 17) : 0, smile: 0, look: [.3, 0] });
      S.bF.set(t, { talk: 0, smile: 0, look: [-.3, 0] });
      tN.set([0, LABY, TAGZ], popE(P(9, 10, t)) * NUM, 0);
    });
    Wd.heroes = [S.pG, S.bG]; Wd.center = [0, 0]; Wd.occ = [tN.g];
    Wd.cam = cam4(7, WIDE, { t: [-.2, .8, .2], d: 3.2, p: 5.4 }, { t: [0, .8, .4], d: 3.0, p: 9.0 }, LOW);
    return Wd;
  }

  // ---------------------------------------------------------------- 2. BEAT 28-42 (neutral): the two halves glide together and pull apart over and over; when they meet the whole letter glows; dotted arrows from them to the two equal plaques; tag "חלקי אותיות"
  function s2(dur) {
    const Wd = kW(); const S = mkScene(Wd);
    const tN = tag(Wd, 'חלקי אותיות', 'blue', 2.4);
    const A = [0, T + .45, .5], tB = [PLB[0], T + .4, PLB[1]], tO = [PLO[0], T + .4, PLO[1]];
    Wd.on(t => {
      const o = (1 - Math.cos(2 * PI * t / 3)) / 2;                             // 0 = apart, 1 = together, every 3 s
      S.hL.position.x = lerp(-.8, -.14, sm(o)); S.hR.position.x = lerp(.8, .14, sm(o));
      S.glow.scale.setScalar(.15 + .85 * Math.pow(o, 4));
      const ds = popE(P(3, 4, t));
      S.dotsB.forEach((m, k) => { const q = lerp3(A, tB, ((k / 4) + .4 * t) % 1); m.position.set(q[0], q[1], q[2]); m.scale.setScalar(Math.max(.001, ds)); });
      S.dotsO.forEach((m, k) => { const q = lerp3(A, tO, ((k / 4) + .4 * t) % 1); m.position.set(q[0], q[1], q[2]); m.scale.setScalar(Math.max(.001, ds)); });
      S.pF.set(t, { talk: .3 * talkAmt(t, 17), smile: .1, look: [.3, 0] });
      S.bF.set(t, { talk: 0, smile: .1, look: [-.2, 0] });
      tN.set([0, LABY, TAGZ], popE(P(3.8, 4.6, t)) * NUM, 0);
    });
    Wd.heroes = [S.pG, S.bG]; Wd.center = [0, 0]; Wd.occ = [tN.g];
    Wd.cam = cam4(11, WIDE, { t: [-.2, .8, .2], d: 3.2, p: 5.4 }, { t: [0, .8, .4], d: 3.0, p: 9.0 }, LOW);
    return Wd;
  }

  // ---------------------------------------------------------------- 3. BEAT 42-56 (neutral, no check): the blue plaque comes forward; the small door opens and closes in the rhythm of the halves; tag "כמו דלת"
  function s3(dur) {
    const Wd = kW(); const S = mkScene(Wd);
    const tN = tag(Wd, 'כמו דלת', 'blue', 1.8);
    Wd.on(t => {
      const o = (1 - Math.cos(2 * PI * t / 3)) / 2;
      S.hL.position.x = lerp(-.8, -.14, sm(o)); S.hR.position.x = lerp(.8, .14, sm(o));
      S.door.rotation.y = -1.1 * sm(o);
      S.plB.scale.setScalar(1 + .1 * sm(P(.5, 2.0, t)));
      S.pF.set(t, { talk: .3 * talkAmt(t, 17), smile: .1, look: [.8, 0] });
      S.bF.set(t, { talk: 0, smile: .1, look: [.2, 0] });
      tN.set([0, LABY, TAGZ], popE(P(1.0, 1.8, t)) * NUM, 0);
    });
    Wd.heroes = [S.pG, S.bG]; Wd.center = [0, 0]; Wd.occ = [tN.g];
    Wd.cam = cam4(15, WIDE, { t: [-.2, .8, .2], d: 3.0, p: 5.4 }, { t: [0, .8, .4], d: 3.0, p: 9.0 }, LOW);
    return Wd;
  }

  // ---------------------------------------------------------------- 4. BEAT 56-72 (16 s, neutral, no cross): the orange plaque comes forward; the halves come together, the letter becomes bold and a ring of light goes out from the quill; the puzzle piece is surprised; tag "חצאי אותיות"
  function s4(dur) {
    const Wd = kW(); const S = mkScene(Wd);
    const tN = tag(Wd, 'חצאי אותיות', 'blue', 2.2);
    Wd.on(t => {
      const u = sm(P(.5, 2.0, t));
      S.hL.position.x = lerp(-.8, -.14, u); S.hR.position.x = lerp(.8, .14, u);
      S.glow.scale.setScalar(1 + .3 * sm(P(2, 2.6, t)));
      S.plO.scale.setScalar(1 + .1 * sm(P(.5, 2.0, t)));
      S.ring.scale.setScalar(Math.max(.001, 3 * Math.sin(PI * P(2.5, 5.5, t))));
      S.pF.set(t, { talk: .3 * talkAmt(t, 17), smile: .2, look: [.3, 0], surprise: t > 2.4 ? 1 : 0 });
      S.bF.set(t, { talk: 0, smile: .1, look: [.2, 0] });
      tN.set([0, LABY, TAGZ], popE(P(1.0, 1.8, t)) * NUM, 0);
    });
    Wd.heroes = [S.pG, S.bG]; Wd.center = [0, 0]; Wd.occ = [tN.g];
    Wd.cam = cam4(19, WIDE, { t: [-.2, .8, .2], d: 3.0, p: 6.6 }, { t: [0, .8, .4], d: 3.0, p: 10.4 }, LOW, [4.5, 4, 3.5, 4]);
    return Wd;
  }

  // ---------------------------------------------------------------- 5. BEAT 72-86 (bad): the numbers 13 to 15 light up red from 13 leftward; the gate at 13 closes; the pieces that try to pass to the left bounce back into the box; red cross and shock; the box shakes; tag "מגיל 13"
  function s5(dur) {
    const Wd = kW(); const S = mkScene(Wd);
    const cx = mark3d(Wd, 'cross', .6), sk = shock(Wd, 0xff4040);
    const tN = tag(Wd, 'מגיל 13', 'orange', 1.8);
    const xc = [GX, T + 1.25, GZ];
    Wd.on(t => {
      for (let n = 13; n <= 15; n++) setPad(S, n, P(1 + (n - 13) * .8, 2.2 + (n - 13) * .8, t), cRed);
      S.bar.position.y = T + .5 - .2 * sm(P(1, 2, t));
      S.bar.material.color.set(t > 2 ? RED : GOLD);
      S.pieces.forEach((m, i) => {
        const back = [-.2 - .16 * Math.floor(i / 3), T + .03, GZ + .18 * ((i % 3) - 1)];
        const p = pathAt(t, [[0, PA[i]], [1.5 + .2 * i, PA[i]], [3.2 + .2 * i, back], [5.0 + .2 * i, back], [7.0 + .2 * i, BOXIN]]);
        m.position.set(p[0], p[1], p[2]);
      });
      S.bG.rotation.z = .035 * Math.sin(t * 25) * (t > 3.5 && t < 6.5 ? 1 : 0);
      cx.set(xc, popE(P(3.5, 4.3, t)) * .6, .04 * Math.sin(t * 3));
      sk.set(xc, P(3.5, 4.1, t), 1.0);
      S.pF.set(t, { talk: .3 * talkAmt(t, 17), smile: -.6, look: [.2, 0], surprise: t > 3.5 ? 1 : 0 });
      S.bF.set(t, { talk: 0, smile: -.4, look: [-.3, 0], surprise: t > 3.5 ? 1 : 0 });
      tN.set([0, LABY, TAGZ], popE(P(8.0, 9.0, t)) * NUM, 0);
    });
    Wd.heroes = [S.pG, S.bG]; Wd.center = [0, 0]; Wd.occ = [tN.g, cx.g];
    Wd.cam = cam4(23, WIDE, { t: [1.2, .8, .2], d: 3.0, p: 5.4 }, { t: [-.2, .8, .6], d: 3.2, p: 9.0 }, LOW);
    return Wd;
  }

  // ---------------------------------------------------------------- 6. BEAT 86-100 (good): the numbers 5 to 12 turn green from the right, the gate stays at 13; the pieces slide out of the box and join into a picture (a sun over a green hill); green check and sparkles; the piece bounces and smiles; tag "עד גיל 13"
  function s6(dur) {
    const Wd = kW(); const S = mkScene(Wd);
    const chk = mark3d(Wd, 'check', .6), sk = shock(Wd, 0x6dff9a);
    const tN = tag(Wd, 'עד גיל 13', 'green', 2.2);
    const at = [PC[0], 1.3, PC[1]];
    Wd.on(t => {
      for (let n = 5; n <= 12; n++) setPad(S, n, P(.5 + (n - 5) * .3, 1.6 + (n - 5) * .3, t), cGreen);
      S.pieces.forEach((m, i) => { const p = pathAt(t, [[0, BOXIN], [1 + .2 * i, BOXIN], [3.5 + .2 * i, GRID[i]]]); m.position.set(p[0], p[1], p[2]); });
      S.plate.scale.setScalar(Math.max(.001, popE(P(5, 6, t))));
      S.pG.position.y = t > 7 && t < 10 ? .15 * Math.abs(Math.sin(t * 5)) : 0;
      chk.set(at, popE(P(6.5, 7.3, t)) * .6, .04 * Math.sin(t * 3));
      sk.set(at, P(6.5, 7.1, t), 1.0);
      S.pF.set(t, { talk: .3 * talkAmt(t, 17), smile: .3 + .7 * sm(P(6.5, 7.3, t)), look: [.3, 0] });
      S.bF.set(t, { talk: 0, smile: .6, look: [-.3, 0] });
      tN.set([0, LABY, TAGZ], popE(P(8.0, 9.0, t)) * NUM, 0);
    });
    Wd.heroes = [S.pG, S.bG]; Wd.center = [0, 0]; Wd.occ = [tN.g, chk.g];
    Wd.cam = cam4(27, WIDE, { t: [-.2, .8, .2], d: 3.0, p: 5.4 }, { t: [0, .8, .4], d: 3.0, p: 9.0 }, LOW);
    return Wd;
  }

  // ---------------------------------------------------------------- ANSWER 100-120: the calm puzzle piece and the box side by side, the number line behind (5-12 green, 13-15 grey, gate grey), the finished picture lying flat in front; slow crane; no cross, no check
  function answerBg(dur) {
    const Wd = kW(); const S = mkScene(Wd);
    for (let n = 5; n <= 12; n++) setPad(S, n, 1, cGreen);
    for (let n = 13; n <= 15; n++) setPad(S, n, 0, cGreen);
    S.bar.material.color.set(GREYC);
    S.plate.scale.setScalar(1);
    S.pieces.forEach((m, i) => m.position.set(GRID[i][0], GRID[i][1], GRID[i][2]));
    S.plB.visible = false; S.plO.visible = false;                              // no plaques in the answer
    // one wide low shelf across the table; both heroes stand on it, well apart (keeps their centres inside the safe area)
    const LIFT = .5, AX = [-1.2, 1.2];
    S.pG.position.set(AX[0], LIFT, PH[1]); S.bG.position.set(AX[1], LIFT, BH[1]); S.lidP.position.set(AX[1], T + .5 + LIFT, BH[1] - .45);
    Wd.add(box(3.4, LIFT, 1.0, 0x9a6a3a, { pos: [0, T + LIFT / 2, .2] }));
    Wd.on(t => {
      S.pG.rotation.y = .08 * Math.sin(t * .9);
      S.quill.position.y = .04 * Math.sin(t * 2);
      S.pF.set(t, { talk: .25 * talkAmt(t, 17), smile: 1, look: [-.3, 0] });
      S.bF.set(t, { talk: .25 * talkAmt(t, 62), smile: 1, look: [.3, 0] });
    });
    Wd.heroes = [S.pG, S.bG]; Wd.center = [0, 0]; Wd.occ = []; Wd.ansD = 6.4;
    Wd.camAns = cuts([[20, HH(crane([0, 1.6, -1.0], { dur: 20, dist0: 5.2, dist1: 4.8, h0: .3, h1: .5, a0: 8, a1: -6, fov0: 42, fov1: 42, ease: 'out' }), 28)]]);
    return Wd;
  }

  return { hook, scenes: [s1, s2, s3, s4, s5, s6], answer: answerBg };
};

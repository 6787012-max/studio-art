// shabbat-g50 story (04/12/2026) - plastic magnet letters on a board (section C of storyboards_v32.md). Objects only, no human figures.
// Built from shabbat-g49 (room, camera rig, tags). Heroes: the bar magnet (left edge) and the letter box (right edge); the board between and behind them.
window.STORY = function (K) {
  const { THREE, box, cyl, ball, mkWorld, cuts, pullOut, truck, crane, insert, handheld, punch, pushIn, face, talkAmt,
          mark3d, shock, popE, ease, prog, lerp, texPlane, bill, fitText, FONT } = K;
  const PI = Math.PI, sm = ease.sm, P = (a, b, t) => prog(t, a, b);
  const HH = (c, sd) => handheld(c, .03, sd);
  const cl01 = x => Math.min(1, Math.max(0, x));
  const arc3 = (a, b, u, lift) => [lerp(a[0], b[0], u), lerp(a[1], b[1], u) + lift * Math.sin(PI * u), lerp(a[2], b[2], u)];
  const lerp3 = (a, b, s) => [lerp(a[0], b[0], s), lerp(a[1], b[1], s), lerp(a[2], b[2], s)];
  // keys = [[time, [x, y, z]], ...]: between two different points the object hops along an arc, otherwise it stays put
  function pathAt(t, keys, lift) {
    if (t <= keys[0][0]) return keys[0][1].slice();
    for (let i = 0; i < keys.length - 1; i++) {
      const [t0, a] = keys[i], [t1, b] = keys[i + 1];
      if (t < t1) { const d = Math.hypot(b[0] - a[0], b[1] - a[1], b[2] - a[2]); return arc3(a, b, sm(P(t0, t1, t)), d > .2 ? (lift === undefined ? .8 : lift) : 0); }
    }
    return keys[keys.length - 1][1].slice();
  }
  const inBox = p => p[0] === BOXIN[0] && p[1] === BOXIN[1] && p[2] === BOXIN[2];
  // a letter that sits inside the closed box is not shown (the box walls hide it anyway)
  const put3 = (m, p) => { m.position.set(p[0], p[1], p[2]); if (m.userData.tile) m.visible = m.userData.keep !== false && !inBox(p); return m; };
  const NUM = 1;                                                        // tag scale
  const T = .5, HZ = -.3, MGX = -2.25, BXX = 2.25;                       // table top, hero depth, hero x (magnet left, box right)
  const BOARD_Y = T + .65, BOARD_Z = -.9, FRONT = -.85, LY = 1.2;        // board centre, board depth, letters on the board
  const BOXIN = [BXX, T + .25, HZ];                                     // a piece inside the box (hidden by its walls)
  const PLB = [-1.0, .75], PLO = [1.0, .75];                            // opinion plaques, same size, in front of the board
  const TAGL = [-1.2, 1.2, .5], TAGR = [1.2, 1.2, .5];                  // tags beside the board, in front of everything (nothing hides them)
  const NLY = 2.15, GXW = -.45, PARX = -1.5, PARZ = -.6;                // number line height, gate x (between 12 and 13), parochet (left, beside the board)
  const NX = n => 1.8 - (n - 5) * .3;                                   // number line on the wall: 5 on the right, 15 on the left
  const WIDE = { t: [0, .6, .3], d: 4.4 };
  const RED = 0xd42a2a, BLU = 0x2f6ad0, ORG = 0xe07a20, GRN = 0x3f9a4a, GOLD = 0xffd060;
  const WOOD = 0xb07d48, RUGC = 0xd9485a, GREYC = 0x9a9a9a, DBLUE = 0x2f5aa0, DRED = 0x7a1a1a;
  const CREAM = '#fff4e0', INK = '#1f2a44', SILVER = '#e8ecf2';
  const cGreen = new THREE.Color(GRN), cGrey = new THREE.Color(GREYC), cRed = new THREE.Color(RED);
  const ST = { gold: ['#fff4c2', '#7a5a00', '#d9a63a'], green: ['#f6fff2', '#1f6a2a', '#3f9a4a'], blue: ['#d9eaff', '#14408f', '#2f6ad0'],
               orange: ['#ffe4c4', '#8a3a00', '#e07a20'], grey: ['#ececec', '#4a4a4a', '#9a9a9a'] };
  const TILE = { alef: ['א', '#d42a2a'], bet: ['ב', '#2f6ad0'], gimel: ['ג', '#3f9a4a'], shin: ['ש', '#e07a20'], tav: ['ת', '#8a4fc0'] };
  const TKEYS = ['alef', 'bet', 'gimel', 'shin', 'tav'];

  // ---------------------------------------------------------------- world: a warm playroom
  const kW = () => mkWorld({ skyTop: 0xbfe6ff, skyBottom: 0xfff4e0, fogColor: 0xf3e6d0, fogNear: 26, fogFar: 100, hemi: 1.0, sun: .8, sunPos: [-9, 22, 12], shadowExt: 10 });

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
  const drawWhite = (text) => (c, W, H) => {
    c.direction = 'rtl'; c.textAlign = 'center'; c.textBaseline = 'middle'; const f = fitText(c, text, { maxW: W * .9, maxLines: 1, max: H * .66, min: H * .2, lh: 1.1 });
    c.font = `700 ${f.size}px ${FONT}`; c.fillStyle = '#ffffff'; c.fillText(f.lines[0] || '', W / 2, H * .54);
  };
  const drawInk = (text) => (c, W, H) => {
    c.direction = 'rtl'; c.textAlign = 'center'; c.textBaseline = 'middle'; const f = fitText(c, text, { maxW: W * .9, maxLines: 1, max: H * .66, min: H * .2, lh: 1.1 });
    c.font = `700 ${f.size}px ${FONT}`; c.fillStyle = INK; c.fillText(f.lines[0] || '', W / 2, H * .54);
  };
  // a plastic letter: a bright rounded tile with the letter in white
  const drawTile = (ch, col) => (c, W, H) => {
    c.fillStyle = col; c.beginPath(); c.roundRect(W * .03, H * .03, W * .94, H * .94, W * .16); c.fill();
    c.direction = 'rtl'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.font = `900 ${H * .7}px ${FONT}`; c.fillStyle = '#ffffff'; c.fillText(ch, W / 2, H * .54);
  };
  // a silver letter stitched on the parochet
  const drawSilver = (ch) => (c, W, H) => {
    c.direction = 'rtl'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.font = `900 ${H * .7}px ${FONT}`;
    c.lineWidth = H * .06; c.strokeStyle = '#3a3a46'; c.strokeText(ch, W / 2, H * .54); c.fillStyle = SILVER; c.fillText(ch, W / 2, H * .54);
  };
  // the numbers 5 to 15 on the number line (5 at the right)
  const drawNums = (c, W, H) => {
    c.fillStyle = INK; c.textAlign = 'center'; c.textBaseline = 'middle'; c.font = `700 ${H * .62}px ${FONT}`;
    for (let n = 5; n <= 15; n++) c.fillText(String(n), (NX(n) + 2.1) / 4.2 * W, H * .54);
  };
  // the card that rises from the book: a glowing ball on the right = "יש אחר", two dim letters apart on the left
  const drawCard = (c, W, H) => {
    c.fillStyle = CREAM; c.beginPath(); c.roundRect(W * .02, H * .04, W * .96, H * .92, H * .12); c.fill();
    const g = c.createRadialGradient(W * .72, H * .42, 0, W * .72, H * .42, H * .28);
    g.addColorStop(0, 'rgba(255,230,120,1)'); g.addColorStop(.6, 'rgba(255,200,60,.8)'); g.addColorStop(1, 'rgba(255,200,60,0)');
    c.fillStyle = g; c.beginPath(); c.arc(W * .72, H * .42, H * .28, 0, 2 * PI); c.fill();
    c.fillStyle = '#ffd060'; c.beginPath(); c.arc(W * .72, H * .42, H * .13, 0, 2 * PI); c.fill();
    c.direction = 'rtl'; c.textAlign = 'center'; c.textBaseline = 'middle';
    c.font = `700 ${H * .16}px ${FONT}`; c.fillStyle = INK; c.fillText('יש אחר', W * .72, H * .84);
    c.font = `900 ${H * .32}px ${FONT}`; c.fillStyle = '#9a9a9a'; c.fillText('א', W * .14, H * .42); c.fillText('ב', W * .34, H * .42);
  };
  const tag = (Wd, text, style, w) => bb(Wd, Math.min(w, .72), .42, drawTag(text, ST[style]), w > 1.6 ? 900 : 520);

  // ---------------------------------------------------------------- the set and all props
  function mkScene(Wd) {
    const at = (m, p) => { m.position.set(p[0], p[1], p[2]); Wd.add(m); return m; };
    // room: back wall, floor, rug, low wide table (top at T)
    at(box(12, 5, .3, 0xf1dcb8), [0, 2.5, -2.0]);
    at(box(12, .12, 4.6, 0x9a6a3a), [0, -.06, -.3]);
    at(box(3.4, .03, 2.4, RUGC), [0, .015, .3]);
    at(box(5.0, .1, 2.2, 0x9a6a3a), [0, T - .05, .3]);
    [[-2.3, -.7], [2.3, -.7], [-2.3, 1.2], [2.3, 1.2]].forEach(([x, z]) => at(box(.12, T - .1, .12, 0x7a4f32), [x, (T - .1) / 2, z]));
    // number line on the wall (above the board top), the gate at the boundary of 12 and 13
    const nlBoard = at(box(4.2, .5, .06, 0x3a3a46), [0, NLY, -1.8]);
    const pads = [];
    for (let n = 5; n <= 15; n++) pads.push(at(box(.3, .36, .02, GREYC), [NX(n), NLY, -1.757]));
    const nlNums = at(texPlane(4.2, .42, drawNums, { cw: 1024 }), [0, NLY, -1.74]);
    const bar = at(box(.03, .5, .05, GOLD), [GXW, NLY, -1.72]);
    // the magnet board: white with a thin grey frame, standing on the table between and behind the two heroes
    at(box(2.3, 1.3, .04, GREYC), [0, BOARD_Y, BOARD_Z - .02]);
    at(box(2.2, 1.3, .04, 0xfbfbfb), [0, BOARD_Y, BOARD_Z]);
    // hero 1: the bar magnet, a low wide block, blue left half and red right half, face on the front
    const MG = new THREE.Group(); MG.position.set(MGX, 0, HZ); Wd.add(MG);
    MG.add(box(.4, .5, .6, BLU, { pos: [-.2, T + .25, 0] }));
    MG.add(box(.4, .5, .6, RED, { pos: [.2, T + .25, 0] }));
    const mgF = face(Wd, { w: .34, parent: MG, pos: [0, T + .3, .33], seed: 23 });
    // hero 2: the flat letter box, label "אותיות" on the front, face on the front
    const BX = new THREE.Group(); BX.position.set(BXX, 0, HZ); Wd.add(BX);
    BX.add(box(.7, .5, .9, WOOD, { pos: [0, T + .25, 0] }));
    const bxF = face(Wd, { w: .34, parent: BX, pos: [0, T + .33, .47], seed: 62 });
    const bxLabel = texPlane(.5, .13, drawWhite('אותיות'), { cw: 512 }); bxLabel.position.set(0, T + .1, .46); BX.add(bxLabel);
    const lid = new THREE.Group(); lid.position.set(BXX, T + .5, HZ - .45); Wd.add(lid);          // lid hinged at the back edge
    lid.add(box(.7, .04, .9, 0xc08a52, { pos: [0, .02, .45] }));
    // the five letters (all start hidden inside the box)
    const tl = {};
    TKEYS.forEach(k => { const m = texPlane(.3, .3, drawTile(TILE[k][0], TILE[k][1]), { cw: 256 }); m.userData.tile = true; m.userData.keep = false; tl[k] = put3(m, BOXIN); Wd.add(m); });
    // the two opinion plaques (same size): blue "הרמ״א: אין כותב", orange "הלבוש: לחשוש לכותב"
    const plaque = (p, text, col) => {
      const g = new THREE.Group(); g.position.set(p[0], 0, p[1]); Wd.add(g);
      g.add(box(1.2, .36, .06, col, { pos: [0, T + .18, 0] }));
      const tp = texPlane(1.12, .3, drawWhite(text), { cw: 640 }); tp.position.set(0, T + .18, .04); g.add(tp);
      return g;
    };
    const plB = plaque(PLB, 'הרמ״א: אין כותב', BLU), plO = plaque(PLO, 'הלבוש: לחשוש לכותב', ORG);
    // ink pot with a quill hovering above it (the symbol of kotev), with a small label "דיו"
    const pot = new THREE.Group(); pot.position.set(0, T, -.1); Wd.add(pot);
    pot.add(cyl(.12, .1, .14, 0x2a2a60, { pos: [0, .07, 0] }));
    const quill = new THREE.Group(); quill.position.set(0, T + .55, -.1); Wd.add(quill);
    const qs = cyl(.01, .01, .5, 0xf5f0e0); qs.rotation.z = .35; quill.add(qs);
    const qLabel = texPlane(.3, .12, drawInk('דיו'), { cw: 320 }); qLabel.position.set(0, -.3, .13); quill.add(qLabel);
    const dots = [0, 1, 2, 3, 4, 5].map(() => { const b = ball(.03, GOLD); Wd.add(b); return b; });    // dotted arrow letters -> quill
    // calm blue ring on the table under the blue plaque; orange flash between the letters
    const ringB = cyl(.3, .3, .02, BLU, { pos: [PLB[0], T + .02, PLB[1] + .05] }); ringB.scale.setScalar(.001); Wd.add(ringB);
    const flash = new THREE.Mesh(new THREE.CircleGeometry(.2, 32), new THREE.MeshBasicMaterial({ color: ORG, transparent: true, opacity: .9 }));
    flash.position.set(0, LY, FRONT + .02); flash.scale.setScalar(.001); Wd.add(flash);
    // a ring behind a letter that sticks to the board (magnet pull)
    const magRing = cyl(.22, .22, .02, GOLD, { pos: [-.5, LY, FRONT - .01] }); magRing.rotation.x = PI / 2; magRing.scale.setScalar(.001); Wd.add(magRing);
    // click rings for the two letters that stick in the hook
    const clk = [-.8, .8].map(x => { const r = cyl(.18, .18, .02, GOLD, { pos: [x, LY, FRONT - .015] }); r.rotation.x = PI / 2; r.scale.setScalar(.001); Wd.add(r); return r; });
    // the parochet on the left, beside the board, with two silver letters (ק and ד); it glides in during beat 4
    const par = new THREE.Group(); par.position.set(PARX, -.14, PARZ); Wd.add(par);
    par.add(box(.5, .65, .04, DRED, { pos: [0, 1.375, 0] }));
    par.add(box(.6, .05, .06, GOLD, { pos: [0, 1.73, .02] }));
    const parK = texPlane(.46, .46, drawSilver('ק'), { cw: 256 }); parK.position.set(0, 1.48, .03); par.add(parK);
    const parD = texPlane(.26, .26, drawSilver('ד'), { cw: 256 }); parD.position.set(0, 1.16, .03); par.add(parD);
    const linkDots = [0, 1, 2, 3, 4].map(() => { const b = ball(.025, GOLD); Wd.add(b); return b; });
    // the closed book "משנה ברורה" (its cover swings open on the left hinge)
    // a low book that lies OPEN on the table (two page halves; the right half opens on the spine), title on a small tab at the front
    const bookG = new THREE.Group(); bookG.position.set(0, 0, .6); Wd.add(bookG);
    bookG.add(box(.84, .04, .6, DBLUE, { pos: [0, T + .02, 0] }));
    bookG.add(box(.38, .05, .54, 0xfff4e0, { pos: [-.2, T + .065, 0] }));
    const cover = new THREE.Group(); cover.position.set(0, T + .045, 0); bookG.add(cover);
    cover.add(box(.38, .05, .54, 0xfff4e0, { pos: [.2, .02, 0] }));
    const bookTab = new THREE.Group(); bookTab.position.set(0, T + .1, .36); bookTab.rotation.x = -.5; bookG.add(bookTab);
    bookTab.add(box(.54, .15, .02, DBLUE));
    const bookT = texPlane(.5, .13, drawWhite('משנה ברורה'), { cw: 512 }); bookT.position.set(0, 0, .013); bookTab.add(bookT);
    // the card from the book with the two paths
    const card = texPlane(.8, .5, drawCard, { cw: 640 }); card.position.set(0, 1.1, .75); card.scale.setScalar(.001); Wd.add(card);
    return { nlBoard, nlNums, pads, bar, MG, mgF, BX, bxF, lid, tl, plB, plO, pot, quill, dots, ringB, flash, magRing, clk, par, linkDots, bookG, cover, card };
  }
  function setPad(S, n, u, col) { S.pads[n - 5].material.color.copy(cGrey).lerp(col, cl01(u)); }
  // show only the letters a beat uses; the rest stay hidden inside the box
  function useTiles(S, keys) {
    TKEYS.forEach(k => { S.tl[k].userData.keep = keys.includes(k); S.tl[k].visible = keys.includes(k) && !inBox(S.tl[k].position.toArray()); if (!keys.includes(k)) put3(S.tl[k], BOXIN); });
  }
  function hidePlaques(S) { S.plB.visible = false; S.plO.visible = false; }
  // hide every prop that a beat does not show (book, card, quill, parochet, rings, link)
  function hideAux(S) {
    S.quill.visible = false; S.pot.visible = false; S.dots.forEach(d => { d.visible = false; }); S.linkDots.forEach(d => { d.visible = false; });
    S.ringB.visible = false; S.flash.visible = false; S.magRing.visible = false; S.clk.forEach(r => { r.visible = false; });
    S.bookG.visible = false; S.card.visible = false; S.par.visible = false;
  }

  // camera rig: four shots (wide, medium on the action, insert, pull-out); sizes alternate; punch times are absolute beat times
  const cam4 = (n, W, M, I, LW, durs) => {
    const [d1, d2, d3, d4] = durs || [3.5, 4, 3.5, 3];
    return cuts([
      [d1, HH((W.push ? pushIn : truck)(W.t, { dur: d1, dist0: W.d, dist1: W.d - .2, h0: .6, h1: .5, a0: W.a ? W.a[0] : -3, a1: W.a ? W.a[1] : 3, fov0: 42, fov1: 42 }), n)],
      [d2, HH(punch(pushIn(M.t, { dur: d2, dist0: M.d, dist1: M.d - .1, h0: .3, h1: .3, a0: 3, a1: -2, fov0: 42, fov1: 42 }), [M.p]), n + 1)],
      [d3, HH(punch(insert(I.t, { dur: d3, dist0: I.d, dist1: I.d - .1, h0: .2, h1: .25, a0: -3, a1: 2, fov0: 42, fov1: 42 }), [I.p]), n + 2)],
      [d4, HH(pullOut(LW.t, { dur: d4, dist0: LW.d, dist1: LW.d + .2, h0: .4, h1: .45, a0: -2, a1: 2, fov0: 42, fov1: 42 }), n + 3)]
    ]);
  };

  // ---------------------------------------------------------------- 0. HOOK 0-14: extreme close-up on the curious magnet, pull out; the box lid lifts; "ש" and "ת" fly out and stick far apart, then slide to just before touching; "?" above
  function hook(dur) {
    const Wd = kW(); const S = mkScene(Wd);
    const qT = tag(Wd, '?', 'grey', .8);
    hidePlaques(S); hideAux(S); useTiles(S, ['shin', 'tav']);
    Wd.on(t => {
      S.lid.rotation.x = -.3 * sm(P(3.2, 4.2, t));
      put3(S.tl.shin, pathAt(t, [[0, BOXIN], [3.8, BOXIN], [4.15, [2.25, 1.4, -.3]], [5.6, [-.8, LY, FRONT]], [7, [-.8, LY, FRONT]], [9, [-.17, LY, FRONT]]], .15));
      put3(S.tl.tav, pathAt(t, [[0, BOXIN], [4.0, BOXIN], [4.35, [2.25, 1.4, -.3]], [5.9, [.8, LY, FRONT]], [7.3, [.8, LY, FRONT]], [9, [.17, LY, FRONT]]], .15));
      S.clk.forEach((r, i) => { r.visible = true; r.scale.setScalar(.001 + Math.sin(PI * P(5.4 + .3 * i, 6.4 + .3 * i, t))); });
      S.MG.rotation.z = .06 * Math.sin(t * 2.2);
      S.mgF.set(t, { talk: t > 2 ? .35 * talkAmt(t, 17) : 0, smile: .2, look: [.3, 0] });
      S.bxF.set(t, { talk: 0, smile: -.1, look: [-.2, 0] });
      qT.set(TAGL, popE(P(9.5, 10.5, t)) * .9, .05 * Math.sin(t * 4));
    });
    Wd.heroes = [S.MG, S.BX]; Wd.mustSee = []; Wd.center = [0, 0]; Wd.occ = [qT.g]; Wd.qPos = [MGX, HZ]; Wd.qSize = .9;
    Wd.cam = cuts([
      [3.6, HH(pullOut([MGX, .75, HZ], { dur: 3.6, dist0: 1.3, dist1: 2.6, h0: .35, h1: .5, a0: -10, a1: 8, fov0: 30, fov1: 38 }), 1)],
      [4.4, HH(punch(truck(WIDE.t, { dur: 4.4, dist0: WIDE.d, dist1: WIDE.d, h0: .4, h1: .4, a0: -12, a1: 12, fov0: 40, fov1: 40 }), [2.4]), 2)],
      [6.0, HH(pullOut(WIDE.t, { dur: 6.0, dist0: WIDE.d, dist1: WIDE.d + .6, h0: .4, h1: .7, a0: 6, a1: -6, fov0: 40, fov1: 42 }), 3)]
    ]);
    return Wd;
  }

  // ---------------------------------------------------------------- 1. BEAT 14-28 (neutral): "א" and "ב" slide toward each other and apart; the quill hovers over the ink pot and writes nothing; dotted arrow from the letters to the quill; tag "כותב?"
  function s1(dur) {
    const Wd = kW(); const S = mkScene(Wd);
    const tN = tag(Wd, 'כותב?', 'blue', .8);
    hidePlaques(S); hideAux(S); useTiles(S, ['alef', 'bet']);
    S.quill.visible = true; S.pot.visible = true; S.dots.forEach(d => { d.visible = true; });
    Wd.on(t => {
      const d = .72 + .12 * Math.cos(2 * PI * t / 6);
      put3(S.tl.alef, [d / 2, LY, FRONT]); put3(S.tl.bet, [-d / 2, LY, FRONT]);
      S.quill.position.y = T + .55 + .04 * Math.sin(t * 2);
      S.quill.rotation.z = .08 * Math.sin(t * 1.5);
      const A = [0, LY - .3, FRONT + .02], B = [0, T + .5, -.1];
      S.dots.forEach((b, i) => { const s = (i + 1) / (S.dots.length + 1); put3(b, lerp3(A, B, s)); b.scale.setScalar(.6 + .4 * Math.sin(t * 4 - i * .8)); });
      S.mgF.set(t, { talk: t > 1 ? .4 * talkAmt(t, 17) : 0, smile: 0, look: [.3, 0] });
      S.bxF.set(t, { talk: 0, smile: 0, look: [-.3, 0] });
      tN.set(TAGL, popE(P(.5, 1.5, t)) * (1 + .04 * Math.sin(t * 5)) * NUM, 0);
    });
    Wd.mustSee = [{ g: S.tl.alef, name: 'alef', from: 0, to: 14, minW: .035 }, { g: S.tl.bet, name: 'bet', from: 0, to: 14, minW: .035 },
                  { g: S.quill, name: 'quill', from: 0, to: 14, minW: .03 }];
    Wd.heroes = [S.MG, S.BX]; Wd.center = [0, 0]; Wd.occ = [tN.g];
    Wd.cam = cam4(7, WIDE, { t: [0, .6, .1], d: 3.6, p: 5.4 }, { t: [-.4, .85, -.4], d: 3.4, p: 9.0 }, WIDE);
    return Wd;
  }

  // ---------------------------------------------------------------- 2. BEAT 28-42 (neutral): BOTH plaques stay whole on screen; "א" and "ב" meet: a calm blue ring under the blue plaque; they meet again: an orange quill mark flashes between them; tag "מחלוקת". No check, no cross.
  function s2(dur) {
    const Wd = kW(); const S = mkScene(Wd);
    const tN = tag(Wd, 'מחלוקת', 'blue', .8);
    hideAux(S); useTiles(S, ['alef', 'bet']);
    S.plB.scale.setScalar(1); S.plO.scale.setScalar(1);
    Wd.on(t => {
      const cl = sm(P(1, 3, t)) - sm(P(4, 6, t)) + sm(P(8, 10, t)) - sm(P(11, 13, t));
      const xa = lerp(.5, .26, cl01(cl));                               // the letters stop with a clear gap: the orange mark sits in the gap
      put3(S.tl.alef, [xa, LY, FRONT]); put3(S.tl.bet, [-xa, LY, FRONT]);
      S.ringB.visible = true; S.ringB.scale.setScalar(.001 + Math.sin(PI * P(3, 5, t)));
      S.flash.visible = true; S.flash.scale.setScalar(.001 + .3 * Math.sin(PI * P(10, 11.8, t)));
      S.mgF.set(t, { talk: .3 * talkAmt(t, 17), smile: 0, look: [.3, 0] });
      S.bxF.set(t, { talk: 0, smile: 0, look: [-.2, 0] });
      tN.set(TAGL, popE(P(.5, 1.5, t)) * NUM, 0);
    });
    Wd.g50 = { plB: S.plB, plO: S.plO, flash: S.flash, alef: S.tl.alef, bet: S.tl.bet };
    Wd.mustSee = [{ g: S.plB, name: 'plaque blue', from: 0, to: 14, minW: .14 }, { g: S.plO, name: 'plaque orange', from: 0, to: 14, minW: .14 }];
    Wd.heroes = [S.MG, S.BX]; Wd.center = [0, 0]; Wd.occ = [tN.g];
    Wd.cam = cam4(11, WIDE, { t: [0, .7, .1], d: 3.6, p: 5.0 }, { t: [0, .7, .2], d: 3.9, p: 9.5 }, WIDE);
    return Wd;
  }

  // ---------------------------------------------------------------- 3. BEAT 42-56 (neutral, no check): the book "משנה ברורה" slides in and opens; a card rises: a glowing ball = "יש אחר"; the letters dim and slide apart; the heroes look at the ball; tag "יש לו אחר - יימנע"
  function s3(dur) {
    const Wd = kW(); const S = mkScene(Wd);
    const tN = tag(Wd, 'יש לו אחר - יימנע', 'orange', .8);
    hideAux(S); useTiles(S, ['alef', 'bet']);
    S.bookG.visible = true; S.card.visible = true;
    S.plB.visible = true; S.plO.visible = true; S.plB.scale.setScalar(.7); S.plO.scale.setScalar(.7); S.plB.position.x = -1.2; S.plO.position.x = 1.2;   // wider apart: the open book sits between them
    Wd.on(t => {
      S.bookG.scale.setScalar(Math.max(.001, popE(P(.5, 2.0, t))));          // pops up low in the middle: never overlaps a plaque
      S.cover.rotation.z = 2.6 * (1 - sm(P(2.5, 4.0, t)));
      S.card.position.y = lerp(T + .5, 1.1, sm(P(4, 6, t)));
      S.card.scale.setScalar(Math.max(.001, popE(P(4, 5.5, t))));
      const u = sm(P(6, 9, t));
      put3(S.tl.alef, [1.05, LY, FRONT]); put3(S.tl.bet, [-1.05, LY, FRONT]);
      S.tl.alef.material.color.setScalar(lerp(1, .45, u)); S.tl.bet.material.color.setScalar(lerp(1, .45, u));
      S.mgF.set(t, { talk: .3 * talkAmt(t, 17), smile: .2, look: [.6, 0] });
      S.bxF.set(t, { talk: 0, smile: .2, look: [-.6, 0] });
      tN.set([-1.65, 1.2, .5], popE(P(1.0, 1.8, t)) * NUM, 0);
    });
    Wd.g50 = { plB: S.plB, plO: S.plO, book: S.bookG, card: S.card };
    Wd.mustSee = [{ g: S.bookG, name: 'book', from: 1, to: 4, minW: .05 }, { g: S.card, name: 'card', from: 6, to: 14, minW: .14 }];
    Wd.heroes = [S.MG, S.BX]; Wd.center = [0, 0]; Wd.occ = [tN.g];
    Wd.cam = cam4(15, WIDE, { t: [0, .7, .5], d: 3.9, p: 4.5 }, { t: [0, .8, .5], d: 4.0, p: 9.0 }, WIDE);
    return Wd;
  }

  // ---------------------------------------------------------------- 4. BEAT 56-72 (16 s, neutral): a letter "ג" flies to the board and stays with a ring of magnet pull; the magnet pulses; the parochet glides in beside the board with its silver letter ק; a dotted link pulses between them with "?" over it; tag "החיבור מתקיים"
  function s4(dur) {
    const Wd = kW(); const S = mkScene(Wd);
    const tN = tag(Wd, 'החיבור מתקיים', 'blue', .8);
    const qT = tag(Wd, '?', 'grey', .4);
    hidePlaques(S); hideAux(S); useTiles(S, ['gimel']);
    S.magRing.visible = true; S.par.visible = true;
    Wd.on(t => {
      put3(S.tl.gimel, pathAt(t, [[0, BOXIN], [1, BOXIN], [3.5, [-.5, LY, FRONT]]]));
      const pulse = Math.sin(PI * P(3, 4.5, t));
      S.magRing.scale.setScalar(.001 + 1.2 * pulse);
      S.MG.scale.setScalar(1 + .04 * pulse);
      S.par.position.x = PARX; S.par.position.y = -.14; S.par.scale.setScalar(Math.max(.001, popE(P(5, 6.5, t)) * 1.15));   // pops up in place: always whole inside the frame
      const lk = popE(P(8, 9, t));
      S.linkDots.forEach((b, i) => {
        b.visible = lk > .01;
        if (lk > .01) { put3(b, lerp3([-.6, 1.25, FRONT + .03], [-1.5, 1.3, FRONT + .03], (i + 1) / 6)); b.scale.setScalar(lk * (.6 + .4 * Math.sin(t * 4 - i))); }
      });
      qT.set([-1.0, 1.45, -.2], popE(P(9, 10, t)) * .8, 0);
      S.mgF.set(t, { talk: .3 * talkAmt(t, 17), smile: .2, look: [.3, 0] });
      S.bxF.set(t, { talk: 0, smile: .1, look: [.2, 0] });
      tN.set(TAGR, popE(P(1, 2, t)) * NUM, 0);
    });
    Wd.g50 = { par: S.par, qT: qT.g };
    Wd.mustSee = [{ g: S.par, name: 'parochet', from: 7.5, to: 16, minW: .06 }, { g: S.tl.gimel, name: 'board letter', from: 3.5, to: 16, minW: .035 }];
    Wd.heroes = [S.MG, S.BX]; Wd.center = [0, 0]; Wd.occ = [tN.g, qT.g];
    Wd.cam = cam4(19, { t: [0, .7, .3], d: 5.3, a: [-.3, .3], push: 1 }, { t: [-.1, .9, -.3], d: 5.3, p: 6 }, { t: [-.05, 1.0, -.4], d: 5.5, p: 12 }, { t: [0, .8, .3], d: 4.8 }, [4.5, 4, 3.5, 4]);
    return Wd;
  }

  // ---------------------------------------------------------------- 5. BEAT 72-86 (bad): the numbers 13 to 15 light up red from 13 leftward; the gate closes; the letters that try to slide together on the left bounce apart and fly back into the box; red cross and shock on the gate; the box shakes; label "להימנע"; tag "מגיל 13"
  function s5(dur) {
    const Wd = kW(); const S = mkScene(Wd);
    hidePlaques(S); hideAux(S); useTiles(S, ['shin', 'tav']);
    S.nlBoard.visible = true;
    const cx = mark3d(Wd, 'cross', .45), sk = shock(Wd, 0xff4040);
    const tN = tag(Wd, 'מגיל 13', 'orange', .8);
    const lbl = tag(Wd, 'להימנע', 'orange', .7);
    const xc = [1.25, 1.55, -.1];                                           // beside the box hero, inside the safe band
    Wd.on(t => {
      for (let n = 13; n <= 15; n++) setPad(S, n, P(1 + (n - 13) * .8, 2.2 + (n - 13) * .8, t), cRed);
      S.bar.position.y = NLY - .15 * sm(P(1, 2, t));
      S.bar.material.color.set(t > 2 ? RED : GOLD);
      put3(S.tl.shin, pathAt(t, [[0, [-.8, LY, FRONT]], [1.5, [-.8, LY, FRONT]], [3, [-.6, LY, FRONT]], [3.8, [-.85, LY, FRONT]], [6, [-.85, LY, FRONT]], [7.6, [.6, LY, FRONT]], [8, BOXIN]], .25));
      put3(S.tl.tav, pathAt(t, [[0, [-.3, LY, FRONT]], [3.8, [-.3, LY, FRONT]], [5, [-.3, LY, FRONT]], [6.6, [.6, LY, FRONT]], [7, BOXIN]], .25));
      S.BX.rotation.z = .035 * Math.sin(t * 25) * (t > 3.5 && t < 6.5 ? 1 : 0);
      const kx = 1 - sm(P(13, 13.5, t));                                    // cross, shock and label: from 5.5 to 13.5
      cx.set(xc, popE(P(5.5, 6.3, t)) * .6 * kx, .04 * Math.sin(t * 3));
      sk.set(xc, P(5.5, 6.1, t), 1.0);
      lbl.set([1.25, 1.0, -.05], popE(P(5.8, 6.6, t)) * NUM * kx, 0);
      S.mgF.set(t, { talk: .3 * talkAmt(t, 17), smile: -.6, look: [.2, 0], surprise: t > 5.5 ? 1 : 0 });
      S.bxF.set(t, { talk: 0, smile: -.4, look: [-.3, 0], surprise: t > 5.5 ? 1 : 0 });
      tN.set([-1.4, 1.3, .5], popE(P(8.0, 9.0, t)) * NUM, 0);
    });
    Wd.g50 = { cross: cx.g, label: lbl.g, tag13: tN.g };
    Wd.mustSee = [{ g: S.nlNums, name: 'number line', from: 0, to: 14, minW: .2 }];
    Wd.heroes = [S.MG, S.BX]; Wd.center = [0, 0]; Wd.occ = [tN.g, cx.g, lbl.g];
    // the number line is high in the frame in every shot of this beat (heroes stay in the safe area)
    Wd.cam = cam4(23, { t: [0, 1.15, .3], d: 5.6 }, { t: [0, 1.15, .3], d: 5.0, p: 5.0 }, { t: [0, 1.15, -.1], d: 5.2, p: 9.0 }, { t: [0, 1.2, .3], d: 5.0 });
    return Wd;
  }

  // ---------------------------------------------------------------- 6. BEAT 86-100 (good): the numbers 5 to 12 turn green from the right, the gate stays at 13; "א", "ב", "ג" fly out of the box and line up right-to-left on the board; green check and sparkles; the heroes smile and bounce; tag "עד גיל 13"
  function s6(dur) {
    const Wd = kW(); const S = mkScene(Wd);
    hidePlaques(S); hideAux(S); useTiles(S, ['alef', 'bet', 'gimel']);
    const chk = mark3d(Wd, 'check', .5), sk = shock(Wd, 0x6dff9a);
    const tN = tag(Wd, 'עד גיל 13', 'green', .8);
    const at = [-1.3, 1.15, -.1];                                        // beside the magnet hero, inside the safe band
    Wd.on(t => {
      for (let n = 5; n <= 12; n++) setPad(S, n, P(.5 + (n - 5) * .3, 1.6 + (n - 5) * .3, t), cGreen);
      put3(S.tl.alef, pathAt(t, [[0, BOXIN], [.8, BOXIN], [2.8, [.5, LY, FRONT]]]));
      put3(S.tl.bet, pathAt(t, [[0, BOXIN], [1.5, BOXIN], [3.5, [0, LY, FRONT]]]));
      put3(S.tl.gimel, pathAt(t, [[0, BOXIN], [2.2, BOXIN], [4.5, [-.5, LY, FRONT]]]));
      const bounce = t > 7 && t < 10 ? .12 * Math.abs(Math.sin(t * 5)) : 0;
      S.MG.position.y = bounce; S.BX.position.y = bounce;
      chk.set(at, popE(P(6, 6.8, t)) * .6, .04 * Math.sin(t * 3));
      sk.set(at, P(6, 6.8, t), 1.0);
      S.mgF.set(t, { talk: .3 * talkAmt(t, 17), smile: .3 + .7 * sm(P(6, 6.8, t)), look: [.3, 0] });
      S.bxF.set(t, { talk: 0, smile: .6, look: [-.3, 0] });
      tN.set(TAGR, popE(P(8.0, 9.0, t)) * NUM, 0);
    });
    Wd.mustSee = [{ g: S.tl.alef, name: 'alef', from: 4.5, to: 14, minW: .035 }, { g: S.tl.bet, name: 'bet', from: 4.5, to: 14, minW: .035 },
                  { g: S.tl.gimel, name: 'gimel', from: 4.5, to: 14, minW: .035 }];
    Wd.g50 = { check: chk.g, tag13: tN.g };
    Wd.heroes = [S.MG, S.BX]; Wd.center = [0, 0]; Wd.occ = [tN.g, chk.g];
    Wd.cam = cam4(27, { t: [0, .8, .3], d: 5.6 }, { t: [0, 1.0, -.1], d: 5.2, p: 5.0 }, { t: [0, 1.0, -.2], d: 5.5, p: 9.0 }, { t: [0, .9, .3], d: 4.8 });
    return Wd;
  }

  // ---------------------------------------------------------------- ANSWER 100-120: the smiling magnet and the box side by side on a low shelf at the table edges, the board behind with "א ב ג", the number line with 5-12 green and the gate at 13 grey; slow crane; no cross, no check
  function answerBg(dur) {
    const Wd = kW(); const S = mkScene(Wd);
    hidePlaques(S); hideAux(S); useTiles(S, ['alef', 'bet', 'gimel']);
    S.nlBoard.visible = true;
    put3(S.tl.alef, [.5, LY, FRONT]); put3(S.tl.bet, [0, LY, FRONT]); put3(S.tl.gimel, [-.5, LY, FRONT]);
    for (let n = 5; n <= 12; n++) setPad(S, n, 1, cGreen);
    for (let n = 13; n <= 15; n++) setPad(S, n, 0, cGreen);
    S.bar.material.color.set(GREYC);
    // one low shelf across the table: both heroes stand on it, so they sit in the safe area of the crane shot
    const LIFT = .5;
    at3(Wd, box(4.6, LIFT, 1.0, 0x9a6a3a), [0, T + LIFT / 2, HZ]);
    S.MG.position.y = LIFT; S.BX.position.y = LIFT; S.lid.position.y = T + .5 + LIFT;
    Wd.on(t => {
      S.MG.rotation.y = .08 * Math.sin(t * .9);
      S.mgF.set(t, { talk: .25 * talkAmt(t, 17), smile: 1, look: [-.3, 0] });
      S.bxF.set(t, { talk: .25 * talkAmt(t, 62), smile: 1, look: [.3, 0] });
    });
    Wd.heroes = [S.MG, S.BX]; Wd.center = [0, 0]; Wd.occ = []; Wd.mustSee = []; Wd.ansD = 6.4;
    Wd.camAns = cuts([[20, HH(crane([0, 1.6, -1.0], { dur: 20, dist0: 5.2, dist1: 4.8, h0: .3, h1: .5, a0: 8, a1: -6, fov0: 42, fov1: 42, ease: 'out' }), 28)]]);
    return Wd;
  }
  function at3(Wd, m, p) { m.position.set(p[0], p[1], p[2]); Wd.add(m); return m; }

  return { hook, scenes: [s1, s2, s3, s4, s5, s6], answer: answerBg };
};

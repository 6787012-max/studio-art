// shabbat-g49 story (01/12/2026) - a puzzle on Shabbat (section C of storyboards_v31.md). Objects only, no human figures.
// Layout v2 (after the 01/12 visual review): the two plaques stand far left and far right on the table, the two big
// half-letter tiles stand in the middle, the heroes stand at the outer edges, so that every must-see plane is in frame and unobstructed.
window.STORY = function (K) {
  const { THREE, box, cyl, ball, mkWorld, cuts, pullOut, truck, crane, lowHero, insert, handheld, punch, pushIn, face, talkAmt,
          mark3d, shock, popE, ease, prog, lerp, texPlane, bill, fitText, FONT } = K;
  const PI = Math.PI, sm = ease.sm, P = (a, b, t) => prog(t, a, b);
  const HH = (c, sd) => handheld(c, .03, sd);
  const cl01 = x => Math.min(1, Math.max(0, x));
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
  const NUM = .38, T = .5, LABY = 1.02, TAGZ = -1.0, TX = 1.3;          // T = table top; tags sit above the tiles and the plaques, on the right
  const RED = 0xd42a2a, YEL = 0xf2c14e, BLU = 0x2f6ad0, GRN = 0x3f9a4a, ORG = 0xe07a20, PUR = 0x8a4fc0, GOLD = 0xffd060;
  const WOOD = 0xb07d48, RUGC = 0xd9485a, GREYC = 0x9a9a9a, CREAM = '#fff4e0';
  const INK = '#1f2a44';
  const ST = { gold: ['#fff4c2', '#7a5a00', '#d9a63a'], green: ['#f6fff2', '#1f6a2a', '#3f9a4a'], blue: ['#d9eaff', '#14408f', '#2f6ad0'],
               orange: ['#ffe4c4', '#8a3a00', '#e07a20'], grey: ['#ececec', '#4a4a4a', '#9a9a9a'] };
  const PH = [-2.28, -.3], BH = [2.24, -.3];                              // hero puzzle piece (left edge) and hero puzzle box (right edge)
  const PLB = [-1.36, -.2], PLO = [1.36, -.2];                        // plaques "מתירים" (blue, left) and "אוסרים" (orange, right): same size
  const TY = T + .36, HL = [-.46, -.35], HR = [.46, .35];               // half tiles: apart / joined x positions
  const GXW = -.45;                                                     // the gate on the number line (boundary of 12 and 13)
  const NX = n => 1.8 - (n - 5) * .3;                                   // number line on the wall: 5 on the right, 15 on the left
  const PC = [0, .95, .5];                                               // the finished picture (upright, centre)
  const BOXIN = [BH[0], T + .25, -.3];                                   // a piece inside the box (hidden by its walls)
  const PA = [[-.7, T + .13, 1.2], [-.45, T + .13, 1.2], [-.2, T + .13, 1.2], [.05, T + .13, 1.2], [.3, T + .13, 1.2], [.55, T + .13, 1.2]];
  const PCOL = [YEL, RED, BLU, ORG, PUR, GRN];
  const cGrey = new THREE.Color(GREYC), cGreen = new THREE.Color(GRN), cRed = new THREE.Color(RED);
  // half-letter cycle (9 s): 0-1 join, 1-4.5 joined, 4.5-5.5 apart, 5.5-9 apart (joined >= 3 s, apart >= 3 s)
  const JOIN = t => { const ph = t % 9; return ph < 1 ? ph : ph < 4.5 ? 1 : ph < 5.5 ? 1 - (ph - 4.5) : 0; };

  // ---------------------------------------------------------------- world: a warm room with a low table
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
  const drawPlain = (text) => (c, W, H) => {                            // dark text, no border
    c.direction = 'rtl'; c.textAlign = 'center'; c.textBaseline = 'middle'; const f = fitText(c, text, { maxW: W * .9, maxLines: 1, max: H * .66, min: H * .18, lh: 1.1 });
    c.font = `700 ${f.size}px ${FONT}`; c.fillStyle = INK; c.fillText(f.lines[0] || '', W / 2, H * .54);
  };
  const drawWhite = (text) => (c, W, H) => {                            // white text for a coloured plaque
    c.direction = 'rtl'; c.textAlign = 'center'; c.textBaseline = 'middle'; const f = fitText(c, text, { maxW: W * .9, maxLines: 1, max: H * .66, min: H * .2, lh: 1.1 });
    c.font = `700 ${f.size}px ${FONT}`; c.fillStyle = '#ffffff'; c.fillText(f.lines[0] || '', W / 2, H * .54);
  };
  // a half tile: a full cream square with the letter centred on the tile's edge.
  // mode 'R' = the tile on the right: the letter is centred on its left edge, so only the right half of the letter shows;
  // mode 'L' = the tile on the left: the letter is centred on its right edge, so only the left half shows. Joined, they form one whole letter.
  const drawHalf = (mode) => (c, W, H) => {
    c.save(); c.fillStyle = CREAM; c.fillRect(0, 0, W, H);
    c.direction = 'rtl'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.font = `700 ${H * .74}px ${FONT}`; c.fillStyle = INK;
    c.fillText('ב', mode === 'L' ? W : 0, H * .53); c.restore();
  };
  const drawWhole = (ch) => (c, W, H) => {
    c.save(); c.fillStyle = CREAM; c.fillRect(0, 0, W, H);
    c.direction = 'rtl'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.font = `700 ${H * .7}px ${FONT}`; c.fillStyle = INK; c.fillText(ch, W / 2, H * .53); c.restore();
  };
  const drawGlow = (c, W, H) => {
    c.save(); const g = c.createRadialGradient(W / 2, H / 2, 0, W / 2, H / 2, W / 2);
    g.addColorStop(0, 'rgba(255,220,90,0.95)'); g.addColorStop(.6, 'rgba(255,200,60,0.55)'); g.addColorStop(1, 'rgba(255,200,60,0)');
    c.fillStyle = g; c.fillRect(0, 0, W, H); c.restore();
  };
  // the numbers 5 to 15 on the number line (5 at the right)
  const drawNums = (c, W, H) => {
    c.fillStyle = INK; c.textAlign = 'center'; c.textBaseline = 'middle'; c.font = `700 ${H * .62}px ${FONT}`;
    for (let n = 5; n <= 15; n++) c.fillText(String(n), (NX(n) + 2.1) / 4.2 * W, H * .54);
  };
  // the finished picture: a sun over a green hill, upright
  const drawPic = (c, W, H) => {
    c.fillStyle = '#eaf6ff'; c.fillRect(0, 0, W, H);
    c.fillStyle = '#ffd060'; c.beginPath(); c.arc(W * .72, H * .3, H * .16, 0, 2 * PI); c.fill();
    c.fillStyle = '#3f9a4a'; c.beginPath(); c.ellipse(W * .45, H * 1.18, W * .72, H * .62, 0, 0, 2 * PI); c.fill();
  };
  const tag = (Wd, text, style, w) => bb(Wd, Math.min(w, .72), .42, drawTag(text, ST[style]), w > 1.6 ? 900 : 520);

  // ---------------------------------------------------------------- the set and all props
  function mkScene(Wd) {
    const put = (m, p) => { if (p) m.position.set(p[0], p[1], p[2]); Wd.add(m); return m; };
    // room
    put(box(12, 5, .3, 0xf1dcb8), [0, 2.5, -2.0]);                              // back wall (front face at z -1.85)
    put(box(12, .12, 4.6, 0x9a6a3a), [0, -.06, -.3]);                           // wood floor (top at 0)
    put(box(3.4, .03, 2.4, RUGC), [0, .015, .3]);                               // rug under the table
    put(box(5.0, .1, 2.2, 0x9a6a3a), [0, T - .05, .3]);                         // low wide table (top at T)
    [[-2.3, -.7], [2.3, -.7], [-2.3, 1.2], [2.3, 1.2]].forEach(([x, z]) => put(box(.12, T - .1, .12, 0x7a4f32), [x, (T - .1) / 2, z]));
    // number line on the wall (board, pads, numbers) and the gate on it at the boundary of 12 and 13
    put(box(4.2, .5, .06, 0x3a3a46), [0, 1.9, -1.8]);
    const pads = [];
    for (let n = 5; n <= 15; n++) pads.push(put(box(.3, .36, .02, GREYC), [NX(n), 1.9, -1.757]));
    put(texPlane(4.2, .42, drawNums, { cw: 1024 }), [0, 1.9, -1.74]);
    const bar = put(box(.07, .5, .05, GOLD), [GXW, 1.9, -1.72]);
    // door in a frame on the wall; the panel swings on its left edge
    put(box(.8, 2.0, .04, 0x7a4f32), [2.5, 1.0, -1.83]);
    const door = new THREE.Group(); door.position.set(2.1, 0, -1.8); Wd.add(door);
    door.add(box(.7, 1.9, .03, WOOD, { pos: [.35, .95, 0] }));
    // hero: the puzzle piece, standing upright, a round tab on the right, a dark notch on the left, no tab on top
    const pG = new THREE.Group(); pG.position.set(PH[0], 0, PH[1]); Wd.add(pG);
    pG.add(box(.66, .8, .12, YEL, { pos: [0, T + .4, 0] }));
    const tab = ball(.07, YEL, { ink: false }); tab.position.set(.33, T + .4, 0); pG.add(tab);
    const notch = cyl(.08, .08, .03, 0x8a6a10, { pos: [-.33, T + .4, 0] }); notch.rotation.z = PI / 2; pG.add(notch);
    const pF = face(Wd, { w: .4, parent: pG, pos: [0, T + .45, .09], seed: 17 });
    // hero: the flat puzzle box, a lid hinged at the back edge, the label "פאזל" on the front
    const bG = new THREE.Group(); bG.position.set(BH[0], 0, BH[1]); Wd.add(bG);
    bG.add(box(.7, .5, .9, WOOD, { pos: [0, T + .25, 0] }));
    const bF = face(Wd, { w: .34, parent: bG, pos: [0, T + .33, .47], seed: 62 });
    const lidP = new THREE.Group(); lidP.position.set(BH[0], T + .5, BH[1] - .45); Wd.add(lidP);
    lidP.add(box(.7, .04, .9, 0xc08a52, { pos: [0, .02, .45] }));
    // six puzzle pieces: a flat square with a round tab on the right and a notch on the left (they start hidden in the box)
    const mkPiece = (c) => {
      const g = new THREE.Group(); Wd.add(g);
      g.add(box(.26, .26, .05, c));
      const tb = ball(.06, c, { ink: false }); tb.position.set(.14, 0, 0); g.add(tb);
      const nt = cyl(.05, .05, .06, 0x8a6a10); nt.rotation.x = PI / 2; nt.position.set(-.14, 0, 0); g.add(nt);
      g.position.set(BOXIN[0], BOXIN[1], BOXIN[2]);
      return g;
    };
    const pieces = PCOL.map(mkPiece);
    // the two half tiles (big, upright, facing the camera) and their glow; the two whole letters of section 1
    const tilePlane = (x, draw, size) => { const m = texPlane(size, size, draw, { cw: 320 }); m.position.set(x, TY, .15); Wd.add(m); return m; };
    const hL = tilePlane(HL[1], drawHalf('L'), .7), hR = tilePlane(HR[1], drawHalf('R'), .7);
    const wA = tilePlane(-.4, drawWhole('א'), .34), wB = tilePlane(.4, drawWhole('ב'), .34);
    const glow = new THREE.Mesh(new THREE.CircleGeometry(.76, 40), new THREE.MeshBasicMaterial({ color: 0xffd060, transparent: true, opacity: .75 })); glow.position.set(0, TY, -.3); glow.scale.setScalar(.001); Wd.add(glow);
    // the tabs on top of the half tiles (round, like a puzzle tab)
    const tabL = ball(.06, WOOD, { ink: false }); tabL.position.set(HL[0] + .0, TY + .34, .15); Wd.add(tabL);
    const tabR = ball(.06, WOOD, { ink: false }); tabR.position.set(HR[0] + .0, TY + .34, .15); Wd.add(tabR);
    // two plaques (standing on the table, same size, far left and far right)
    const plaque = (p, text, col) => {
      const g = new THREE.Group(); g.position.set(p[0], 0, p[1]); Wd.add(g);
      g.add(box(.94, .28, .05, col, { pos: [0, T + .18, 0] }));
      const tp = texPlane(.9, .24, drawWhite(text), { cw: 512 }); tp.position.set(0, T + .18, .03); g.add(tp);
      return g;
    };
    const plB = plaque(PLB, 'מתירים', BLU), plO = plaque(PLO, 'אוסרים', ORG);
    // kotev symbol: an ink pot with a quill that hovers above it (behind the tiles)
    const quill = new THREE.Group(); quill.position.set(GXW, 0, -.7); Wd.add(quill);
    quill.add(cyl(.12, .1, .14, 0x2a2a60, { pos: [0, T + .07, 0] }));
    const qs = cyl(.01, .01, .5, 0xf5f0e0, { pos: [0, T + .45, 0] }); qs.rotation.z = .35; quill.add(qs);
    const ring = cyl(.3, .3, .02, GOLD, { pos: [GXW, T + .03, -.7] }); ring.scale.setScalar(.001); Wd.add(ring);
    // the finished picture (upright, facing the camera), hidden until the pieces join
    const pic = texPlane(1.44, .75, drawPic, { cw: 768 }); pic.position.set(PC[0], PC[1], PC[2]); pic.scale.setScalar(.001); Wd.add(pic);
    return { pads, bar, door, pG, pF, bG, bF, lidP, pieces, hL, hR, wA, wB, glow, tabL, tabR, plB, plO, quill, ring, pic };
  }
  function setPad(S, n, u, col) { S.pads[n - 5].material.color.copy(cGrey).lerp(col, cl01(u)); }
  function hideTiles(S) { [S.hL, S.hR, S.wA, S.wB, S.glow, S.tabL, S.tabR].forEach(o => { o.visible = false; }); }
  function halves(S, t) {
    const j = JOIN(t);
    S.hL.position.x = lerp(HL[0], HL[1], j); S.hR.position.x = lerp(HR[0], HR[1], j);
    S.tabL.position.x = S.hL.position.x; S.tabR.position.x = S.hR.position.x;
    S.glow.scale.setScalar(Math.max(.001, j));
    return j;
  }

  // standard four-shot camera (sizes alternate: wide, medium on the action, insert, low); punch times are absolute beat times
  const cam4 = (n, W, M, I, LW, durs) => {
    const [d1, d2, d3, d4] = durs || [3.5, 4, 3.5, 3];
    return cuts([
      [d1, HH(truck(W.t, { dur: d1, dist0: W.d, dist1: W.d - .2, h0: .6, h1: .5, a0: -3, a1: 3, fov0: 42, fov1: 42 }), n)],
      [d2, HH(punch(pushIn(M.t, { dur: d2, dist0: M.d, dist1: M.d - .1, h0: .3, h1: .3, a0: 3, a1: -2, fov0: 42, fov1: 42 }), [M.p]), n + 1)],
      [d3, HH(punch(insert(I.t, { dur: d3, dist0: I.d, dist1: I.d - .1, h0: .2, h1: .25, a0: -3, a1: 2, fov0: 42, fov1: 42 }), [I.p]), n + 2)],
      [d4, HH(pullOut(LW.t, { dur: d4, dist0: LW.d, dist1: LW.d + .2, h0: .4, h1: .45, a0: -2, a1: 2, fov0: 42, fov1: 42 }), n + 3)]
    ]);
  };
  const WIDE = { t: [0, .8, .3], d: 3.9 }, MED = { t: [0, .85, .3], d: 3.9 }, INS = { t: [0, .85, .3], d: 3.9 }, LOW = { t: [0, .7, .3], d: 3.9 };

  // ---------------------------------------------------------------- 0. HOOK 0-14: extreme close-up on the curious puzzle piece, pull out; the box lid lifts; six pieces slide out; "?" above
  function hook(dur) {
    const Wd = kW(); const S = mkScene(Wd);
    const qT = tag(Wd, '?', 'grey', .8);
    Wd.on(t => {
      S.lidP.rotation.x = -.3 * sm(P(.5, 2.5, t));
      S.plB.visible = t > 4.0; S.plO.visible = t > 4.0;
      S.pieces.forEach((m, i) => { const p = pathAt(t, [[0, BOXIN], [1 + .25 * i, BOXIN], [3 + .25 * i, PA[i]]]); m.position.set(p[0], p[1], p[2]); });
      S.pG.rotation.z = .06 * Math.sin(t * 2.2);
      S.pF.set(t, { talk: t > 2 ? .35 * talkAmt(t, 17) : 0, smile: .2, look: [.3, 0] });
      S.bF.set(t, { talk: 0, smile: -.1, look: [-.2, 0] });
      qT.set([-1.18, 1.2, .2], popE(P(4.0, 4.8, t)) * .9, .05 * Math.sin(t * 4));
    });
    hideTiles(S);
    Wd.heroes = [S.pG, S.bG]; Wd.center = [0, 0]; Wd.occ = [qT.g]; Wd.qPos = [PH[0], PH[1]]; Wd.qSize = .9;
    Wd.cam = cuts([
      [3.6, HH(pullOut([PH[0], .95, PH[1]], { dur: 3.6, dist0: .9, dist1: 2.4, h0: .35, h1: .5, a0: -10, a1: 8, fov0: 30, fov1: 38 }), 1)],
      [4.4, HH(punch(truck(WIDE.t, { dur: 4.4, dist0: 3.6, dist1: 3.6, h0: .4, h1: .4, a0: -12, a1: 12, fov0: 40, fov1: 40 }), [2.4]), 2)],
      [6.0, HH(pullOut(WIDE.t, { dur: 6.0, dist0: 3.6, dist1: 4.4, h0: .4, h1: .7, a0: 6, a1: -6, fov0: 40, fov1: 42 }), 3)]
    ]);
    return Wd;
  }

  // ---------------------------------------------------------------- 1. BEAT 14-28 (neutral): the two whole letters glide toward each other; the two plaques stand on both sides, the same size, both in view; tag "כותב?"
  function s1(dur) {
    const Wd = kW(); const S = mkScene(Wd);
    const tN = tag(Wd, 'כותב?', 'blue', .8);
    Wd.on(t => {
      const u = sm(P(.5, 3.0, t));
      S.wA.position.x = lerp(-.4, -.14, u); S.wB.position.x = lerp(.4, .14, u);
      S.quill.position.y = .04 * Math.sin(t * 2);
      S.pF.set(t, { talk: t > 1 ? .4 * talkAmt(t, 17) : 0, smile: 0, look: [.3, 0] });
      S.bF.set(t, { talk: 0, smile: 0, look: [-.3, 0] });
      tN.set([TX, LABY, TAGZ], popE(P(9, 10, t)) * NUM, 0);
    });
    S.hL.visible = false; S.hR.visible = false; S.glow.visible = false; S.tabL.visible = false; S.tabR.visible = false;
    Wd.mustSee = [{ g: S.plB, name: 'plaque blue', from: 0, to: 14, minW: .14 }, { g: S.plO, name: 'plaque orange', from: 0, to: 14, minW: .14 }];
    Wd.heroes = [S.pG, S.bG]; Wd.center = [0, 0]; Wd.occ = [tN.g];
    Wd.cam = cam4(7, WIDE, { t: [0, .85, .3], d: 3.9, p: 5.4 }, { t: [0, .85, .3], d: 3.9, p: 9.0 }, LOW);
    return Wd;
  }

  // ---------------------------------------------------------------- 2. BEAT 28-42 (neutral): the two half tiles glide together, line up into one whole letter (glow), and pull apart again; both plaques in view; tag "חלקי אותיות"
  function s2(dur) {
    const Wd = kW(); const S = mkScene(Wd);
    const tN = tag(Wd, 'חלקי אותיות', 'blue', .8);
    Wd.on(t => {
      halves(S, t);
      S.pF.set(t, { talk: .3 * talkAmt(t, 17), smile: .1, look: [.3, 0] });
      S.bF.set(t, { talk: 0, smile: .1, look: [-.2, 0] });
      tN.set([TX, LABY, TAGZ], popE(P(3.8, 4.6, t)) * NUM, 0);
    });
    S.wA.visible = false; S.wB.visible = false;
    Wd.mustSee = [{ g: S.plB, name: 'plaque blue', from: 0, to: 14, minW: .14 }, { g: S.plO, name: 'plaque orange', from: 0, to: 14, minW: .14 },
                  { g: S.hL, name: 'half tile L', from: 0, to: 14, minW: .12 }, { g: S.hR, name: 'half tile R', from: 0, to: 14, minW: .12 }];
    Wd.heroes = [S.pG, S.bG]; Wd.center = [0, 0]; Wd.occ = [tN.g];
    Wd.cam = cam4(11, WIDE, MED, INS, LOW);
    return Wd;
  }

  // ---------------------------------------------------------------- 3. BEAT 42-56 (neutral, no check): the blue plaque comes forward a little; the orange one stays; the small door opens and closes in the rhythm of the halves; tag "כמו דלת"
  function s3(dur) {
    const Wd = kW(); const S = mkScene(Wd);
    const tN = tag(Wd, 'כמו דלת', 'blue', .8);
    Wd.on(t => {
      const j = halves(S, t);
      S.door.rotation.y = -1.1 * j;
      S.plB.scale.setScalar(1 + .03 * sm(P(.5, 2.0, t)));
      S.pF.set(t, { talk: .3 * talkAmt(t, 17), smile: .1, look: [.8, 0] });
      S.bF.set(t, { talk: 0, smile: .1, look: [.2, 0] });
      tN.set([TX, LABY, TAGZ], popE(P(1.0, 1.8, t)) * NUM, 0);
    });
    S.wA.visible = false; S.wB.visible = false;
    Wd.mustSee = [{ g: S.plB, name: 'plaque blue', from: 0, to: 14, minW: .14 }, { g: S.plO, name: 'plaque orange', from: 0, to: 14, minW: .14 }];
    Wd.heroes = [S.pG, S.bG]; Wd.center = [0, 0]; Wd.occ = [tN.g];
    Wd.cam = cam4(15, WIDE, MED, INS, LOW);
    return Wd;
  }

  // ---------------------------------------------------------------- 4. BEAT 56-72 (16 s, neutral, no cross): the orange plaque comes forward a little; the halves join into the whole letter (bold, with a ring of light from the quill) and part again; both plaques in view; tag "חצאי אותיות"
  function s4(dur) {
    const Wd = kW(); const S = mkScene(Wd);
    const tN = tag(Wd, 'חצאי אותיות', 'blue', .8);
    Wd.on(t => {
      const j = halves(S, t);
      S.glow.scale.setScalar(Math.max(.001, j) * (1 + .15 * sm(P(2, 2.6, t))));
      S.plO.position.z = PLO[1] + .25 * sm(P(.5, 2.0, t));
      S.ring.scale.setScalar(Math.max(.001, 1.2 * Math.sin(PI * P(2.5, 5.5, t))));
      S.pF.set(t, { talk: .3 * talkAmt(t, 17), smile: .2, look: [.3, 0], surprise: t > 2.4 ? 1 : 0 });
      S.bF.set(t, { talk: 0, smile: .1, look: [.2, 0] });
      tN.set([TX, LABY, TAGZ], popE(P(1.0, 1.8, t)) * NUM, 0);
    });
    S.wA.visible = false; S.wB.visible = false;
    Wd.mustSee = [{ g: S.plB, name: 'plaque blue', from: 0, to: 16, minW: .14 }, { g: S.plO, name: 'plaque orange', from: 0, to: 16, minW: .14 },
                  { g: S.hL, name: 'half tile L', from: 0, to: 16, minW: .12 }, { g: S.hR, name: 'half tile R', from: 0, to: 16, minW: .12 }];
    Wd.heroes = [S.pG, S.bG]; Wd.center = [0, 0]; Wd.occ = [tN.g];
    Wd.cam = cam4(19, WIDE, MED, INS, LOW, [4.5, 4, 3.5, 4]);
    return Wd;
  }

  // ---------------------------------------------------------------- 5. BEAT 72-86 (bad): the numbers 13 to 15 light up red from 13 leftward; the gate on the number line closes; the pieces that try to pass bounce back into the box; red cross and shock on the gate; the box shakes; tag "מגיל 13"
  function s5(dur) {
    const Wd = kW(); const S = mkScene(Wd);
    hideTiles(S);
    const cx = mark3d(Wd, 'cross', .6), sk = shock(Wd, 0xff4040);
    const tN = tag(Wd, 'מגיל 13', 'orange', .8);
    const xc = [GXW, 2.35, -1.6];
    Wd.on(t => {
      for (let n = 13; n <= 15; n++) setPad(S, n, P(1 + (n - 13) * .8, 2.2 + (n - 13) * .8, t), cRed);
      S.bar.position.y = 1.9 - .15 * sm(P(1, 2, t));
      S.bar.material.color.set(t > 2 ? RED : GOLD);
      S.pieces.forEach((m, i) => {
        const back = [-.2 - .16 * Math.floor(i / 3), T + .13, 1.0 + .18 * ((i % 3) - 1)];
        const p = pathAt(t, [[0, PA[i]], [1.5 + .2 * i, PA[i]], [3.2 + .2 * i, back], [5.0 + .2 * i, back], [7.0 + .2 * i, BOXIN]]);
        m.position.set(p[0], p[1], p[2]);
      });
      S.bG.rotation.z = .035 * Math.sin(t * 25) * (t > 3.5 && t < 6.5 ? 1 : 0);
      cx.set(xc, popE(P(3.5, 4.3, t)) * .6, .04 * Math.sin(t * 3));
      sk.set(xc, P(3.5, 4.1, t), 1.0);
      S.pF.set(t, { talk: .3 * talkAmt(t, 17), smile: -.6, look: [.2, 0], surprise: t > 3.5 ? 1 : 0 });
      S.bF.set(t, { talk: 0, smile: -.4, look: [-.3, 0], surprise: t > 3.5 ? 1 : 0 });
      tN.set([TX, LABY, TAGZ], popE(P(8.0, 9.0, t)) * NUM, 0);
    });
    Wd.heroes = [S.pG, S.bG]; Wd.center = [0, 0]; Wd.occ = [tN.g, cx.g];
    Wd.cam = cam4(23, WIDE, { t: [0, .85, .3], d: 3.8, p: 5.4 }, { t: [-.2, .8, .6], d: 3.9, p: 9.0 }, LOW);
    return Wd;
  }

  // ---------------------------------------------------------------- 6. BEAT 86-100 (good): the numbers 5 to 12 turn green from the right, the gate stays at 13; the six pieces slide to the front and shrink away as one large upright picture (a sun over a green hill) pops up; green check and sparkles; the piece bounces and smiles; tag "עד גיל 13"
  function s6(dur) {
    const Wd = kW(); const S = mkScene(Wd);
    hideTiles(S);
    const chk = mark3d(Wd, 'check', .6), sk = shock(Wd, 0x6dff9a);
    const tN = tag(Wd, 'עד גיל 13', 'green', .8);
    const at = [PC[0], 1.5, PC[2]];
    Wd.on(t => {
      for (let n = 5; n <= 12; n++) setPad(S, n, P(.5 + (n - 5) * .3, 1.6 + (n - 5) * .3, t), cGreen);
      S.pieces.forEach((m, i) => {
        const p = pathAt(t, [[0, BOXIN], [1 + .2 * i, BOXIN], [3.0 + .2 * i, [-.6 + .24 * i, T + .13, 1.0]]]);
        m.position.set(p[0], p[1], p[2]);
        m.scale.setScalar(Math.max(.001, 1 - sm(P(4.0, 5.5, t))));
      });
      S.pic.scale.setScalar(Math.max(.001, popE(P(5, 6, t))));
      S.pG.position.y = t > 7 && t < 10 ? .15 * Math.abs(Math.sin(t * 5)) : 0;
      chk.set(at, popE(P(6.5, 7.3, t)) * .6, .04 * Math.sin(t * 3));
      sk.set(at, P(6.5, 7.1, t), 1.0);
      S.pF.set(t, { talk: .3 * talkAmt(t, 17), smile: .3 + .7 * sm(P(6.5, 7.3, t)), look: [.3, 0] });
      S.bF.set(t, { talk: 0, smile: .6, look: [-.3, 0] });
      tN.set([TX, LABY, TAGZ], popE(P(8.0, 9.0, t)) * NUM, 0);
    });
    Wd.mustSee = [{ g: S.pic, name: 'picture', from: 6.5, to: 14, minW: .25 }];
    Wd.heroes = [S.pG, S.bG]; Wd.center = [0, 0]; Wd.occ = [tN.g, chk.g];
    Wd.cam = cam4(27, WIDE, { t: [0, .9, .5], d: 3.9, p: 5.4 }, { t: [0, .9, .5], d: 3.9, p: 9.0 }, { t: [0, .8, .5], d: 3.9 });
    return Wd;
  }

  // ---------------------------------------------------------------- ANSWER 100-120: the calm puzzle piece and the box side by side on one wide shelf, the number line behind (5-12 green, 13-15 grey, gate grey), the finished picture upright in front; slow crane; no cross, no check, no plaques
  function answerBg(dur) {
    const Wd = kW(); const S = mkScene(Wd);
    hideTiles(S);
    for (let n = 5; n <= 12; n++) setPad(S, n, 1, cGreen);
    for (let n = 13; n <= 15; n++) setPad(S, n, 0, cGreen);
    S.bar.material.color.set(GREYC);
    S.plB.visible = false; S.plO.visible = false;
    S.pieces.forEach((m, i) => { m.position.set(PA[i][0], PA[i][1], PA[i][2]); m.scale.setScalar(.001); });
    S.pic.scale.setScalar(1); S.pic.position.set(0, .9, 1.25);
    // one wide low shelf across the table; both heroes stand on it, well apart
    const LIFT = .5;
    S.pG.position.set(PH[0], LIFT, PH[1]); S.bG.position.set(BH[0], LIFT, BH[1]); S.lidP.position.set(BH[0], T + .5 + LIFT, BH[1] - .45);
    Wd.add(box(4.6, LIFT, 1.0, 0x9a6a3a, { pos: [0, T + LIFT / 2, -.1] }));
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

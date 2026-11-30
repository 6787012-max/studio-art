// halashon-29 story: "דבר מבזה" - mentioning the deeds of a friend's fathers and relatives is forbidden, even if true, even not in his presence, even without intent to disgrace, and even when he himself behaves properly. A blot (the shameful story) slides along the golden thread from the old book (the relatives) toward the small blue siddur (the friend); the red cross stops it again and again; the mirror shows the friend how he would feel if he heard it to his face; the padlock closes on the speech bubble; the answer is the clean friend and the old book side by side.
// Talking objects only, NO people. Storyboard: storyboards_v30.md (section B). COPY FROM halashon-28: same camera helpers, tags, faces, table set, speech bubble, padlock.
window.STORY = function (K) {
  const { THREE, box, cyl, ball, mkWorld, cuts, handheld, punch, face, talkAmt, mark3d, shock, popE, ease, prog, lerp, texPlane, bill, FONT, fitText } = K;
  // whole-frame lift: every camera aims lower so the subject sits above the caption band
  const LIFT = .5;
  const lift = p => [p[0], p[1] - LIFT, p[2]];
  // every camera at most 6.5 from its target; anything further is pulled in and narrowed to 36 degrees so the heroes fill the frame
  const fit = o => { if (!o || o.dist0 === undefined) return o; if (o.dist0 <= 6.5 && o.dist1 <= 6.5) return o;
    return Object.assign({}, o, { dist0: Math.min(o.dist0, 6.5), dist1: Math.min(o.dist1, 6.5), fov0: 36, fov1: 36 }); };
  const pullOut = (p, o) => K.pullOut(lift(p), fit(o)), truck = (p, o) => K.truck(lift(p), fit(o));
  const crane = (p, o) => K.crane(lift(p), fit(o)), insert = (p, o) => K.insert(lift(p), fit(o));
  const PI = Math.PI, sm = ease.sm, P = (a, b, t) => prog(t, a, b);
  const HH = (c, sd) => handheld(c, .03, sd);
  const L3 = (a, b, s) => [lerp(a[0], b[0], s), lerp(a[1], b[1], s), lerp(a[2], b[2], s)];
  const RED = 0xe03131, DARK = 0x2b2b33, CREAM = 0xf4f1ea, BLUE = 0x2f6fd6, DKG = 0x4a4a55;
  const GREEN = 0x2fbf5b, GOLD = 0xd9a441, SHUL = 0xf4ead0, ROOF = 0x6a3a20;
  const OLDC = 0x6b4a2b, INK = 0x14141c, PINK = 0xf3a6c0, BOOKC = 0x2f6b3a, ORANGE = 0xff8a3d;
  const RAIL = 0x3f9a4a, MIRROR = 0xdfe8ee, FRAME = 0x5a5a66, LENS = 0xbfe3ff;
  const TOP = .99, PZ = .2, WALL_Z = -4.35, RAIL_Z = PZ + .9;
  const OLD = [-2.3, TOP + .55, PZ - .3];        // the big old siddur = "his relatives"
  const FR = [1.0, TOP + .4, PZ + .3];           // the small blue siddur = "the friend", resting place
  const FR_RAIL = [1.9, TOP + .4, RAIL_Z];       // the friend after sliding on the green rail
  const BUB = [-3.4, 1.75, PZ + .1];             // the speech bubble, resting beside the old book
  const SH = [2.9, TOP, -1.2];                   // the little shul with a dome, back right
  const BK = [-.6, TOP + .09, PZ - .7];          // the book "חפץ חיים"
  const TH = Array.from({ length: 12 }, (_, k) => [lerp(-1.85, .65, k / 11), TOP + .85, PZ]); // golden dotted thread, old book -> friend
  const STOPX = [-.55, TOP + .85, PZ];           // where the ink blot is stopped by the cross on the thread
  const TAG_BAD = ['#ffe3e3', '#8a1010', '#c43030'];
  const TAG_NEU = ['#ffffff', '#222222', '#8a8a8a'];
  const TAG_GOLD = ['#fff6d6', '#5a3a10', '#c9a050'];
  const TAG_GREEN = ['#e8fff0', '#1f6a2a', '#3f9a4a'];

  // ---------------------------------------------------------------- tags (billboards with a visible opacity)
  const mkDraw = (text, bg, fg, border) => (c, W, H) => {
    c.fillStyle = bg; c.beginPath(); c.roundRect(W * .03, H * .06, W * .94, H * .88, H * .3); c.fill();
    if (border) { c.lineWidth = H * .07; c.strokeStyle = border; c.stroke(); }
    c.direction = 'rtl'; c.textAlign = 'center'; c.textBaseline = 'middle';
    const f = fitText(c, text, { maxW: W * .86, maxLines: 1, max: H * .62, min: H * .2, lh: 1.1 });
    c.font = `700 ${f.size}px ${FONT}`; c.fillStyle = fg; c.fillText(f.lines[0] || '', W / 2, H * .54);
  };
  function tag(Wd, w, h, text, bg, fg, border) {
    const m = texPlane(w, h, mkDraw(text, bg, fg, border), { cw: 512, ro: 9 }), g = new THREE.Group(), inner = new THREE.Group();
    inner.add(m); g.add(inner); g.visible = false; Wd.add(g); bill(Wd, g);
    return { g, m, set(pos, s, a) {
      const al = a === undefined ? 1 : a; g.visible = s > .01 && al > .01; if (!g.visible) return;
      g.position.set(pos[0], pos[1], pos[2]); inner.scale.setScalar(s); m.material.opacity = al; } };
  }

  // ---------------------------------------------------------------- set: floor, back wall, long warm table with four legs
  function base(Wd) {
    const fl = box(26, .2, 9, 0xe9d3a0); fl.position.set(0, -.1, -.5); Wd.add(fl);
    const wall = box(26, 5, .3, 0xf6e7c6); wall.position.set(0, 2.5, -4.6); Wd.add(wall);
    const tb = box(17, .18, 3.0, 0xb07a4a); tb.position.set(-.1, TOP - .09, 0); Wd.add(tb);
    for (const lx of [-7.9, 7.9]) for (const lz of [-1.3, 1.3]) {
      const l = box(.2, TOP - .18, .2, 0x8a5a33); l.position.set(lx, (TOP - .18) / 2, lz); Wd.add(l);
    }
  }

  // ---------------------------------------------------------------- the little shul (box with a dome roof and a door on its front)
  function shul(Wd) {
    const g = new THREE.Group(); g.position.set(SH[0], SH[1], SH[2]); Wd.add(g);
    const b = box(1.1, 1.0, .8, SHUL); b.position.y = .5; g.add(b);
    const r = cyl(0, .8, .5, ROOF); r.position.y = 1.25; g.add(r);
    const d = box(.3, .5, .06, DARK); d.position.set(0, .25, .43); g.add(d);
    return g;
  }

  // ---------------------------------------------------------------- the big old siddur with a worn cover and a face ("his relatives" - an object, never a person)
  function oldBook(Wd) {
    const g = new THREE.Group(); g.position.set(OLD[0], OLD[1], OLD[2]); Wd.add(g);
    g.add(box(.9, 1.1, .3, OLDC));
    const f = face(Wd, { w: .56, parent: g, pos: [0, .12, .17], seed: 73 });
    return { g, f };
  }

  // ---------------------------------------------------------------- the small blue siddur with a face ("the friend" - an object, never a person); pinks = two soft cheek discs
  function friend(Wd, pos) {
    const g = new THREE.Group(); g.position.set(pos[0], pos[1], pos[2]); Wd.add(g);
    g.add(box(.7, .8, .22, BLUE));
    const pinks = [-.2, .2].map(x => { const p = ball(.07, PINK); p.position.set(x, -.05, .13); p.scale.setScalar(.001); g.add(p); return p; });
    const f = face(Wd, { w: .5, parent: g, pos: [0, .08, .13], seed: 71 });
    return { g, f, pinks };
  }

  // ---------------------------------------------------------------- the dark speech bubble with a face and a small flower (flower shown only in beat 4); set(pos, scale) moves it
  function bubble(Wd) {
    const g = new THREE.Group(); g.position.set(BUB[0], BUB[1], BUB[2]); Wd.add(g);
    g.add(ball(.5, DKG));
    const f = face(Wd, { w: .48, parent: g, pos: [0, .05, .48], seed: 81 });
    const flower = new THREE.Group(); flower.position.set(.45, -.1, .42); flower.visible = false; g.add(flower);
    const stem = cyl(.025, .025, .4, GREEN); stem.position.y = -.2; flower.add(stem);
    const petal = ball(.12, PINK); petal.position.y = .22; flower.add(petal);
    return { g, f, flower, set(pos, s) { g.position.set(pos[0], pos[1], pos[2]); g.scale.setScalar(Math.max(.001, s)); } };
  }

  // ---------------------------------------------------------------- a golden padlock (body + shackle); set(pos, scale)
  function padlock(Wd) {
    const g = new THREE.Group(); g.scale.setScalar(.001); Wd.add(g);
    g.add(box(.26, .2, .12, GOLD));
    const sh = cyl(.07, .07, .16, DKG); sh.position.y = .16; g.add(sh);
    return { g, set(pos, s) { g.position.set(pos[0], pos[1], pos[2]); g.scale.setScalar(Math.max(.001, s)); } };
  }

  // ---------------------------------------------------------------- a round disc facing the camera (mirror or magnifier lens); set(pos, scale, turn)
  function disc(Wd, r, rim, inner) {
    const g = new THREE.Group(); g.scale.setScalar(.001); Wd.add(g);
    const rm = cyl(r, r, .06, rim); rm.rotation.x = PI / 2; g.add(rm);
    const dk = cyl(r * .82, r * .82, .07, inner); dk.rotation.x = PI / 2; g.add(dk);
    return { g, set(pos, s, turn) { g.position.set(pos[0], pos[1], pos[2]); g.scale.setScalar(Math.max(.001, s)); g.rotation.y = turn || 0; } };
  }

  // ---------------------------------------------------------------- a circle of small balls (sparkles, golden rays, glow around the shul)
  function ring(Wd, c, r, n, col, sz) {
    const bs = Array.from({ length: n }, () => { const b = ball(sz, col); b.scale.setScalar(.001); Wd.add(b); return b; });
    return { set(s, spin) {
      bs.forEach((b, k) => {
        const a = k / n * 2 * PI + (spin || 0);
        b.position.set(c[0] + Math.cos(a) * r, c[1] + Math.sin(a) * r, c[2]);
        b.scale.setScalar(Math.max(.001, s));
      });
    } };
  }

  // a thin golden line between two points (the family line of the book tree)
  function link(Wd, a, b) {
    const dx = b[0] - a[0], dy = b[1] - a[1];
    const m = box(Math.hypot(dx, dy), .05, .05, GOLD);
    m.position.set((a[0] + b[0]) / 2, (a[1] + b[1]) / 2, a[2]); m.rotation.z = Math.atan2(dy, dx);
    Wd.add(m); return m;
  }

  // ---------------------------------------------------------------- the family tree made only of books on the back wall: two old books on top, the blue siddur below, golden lines between; set(k) lights the joints
  function tree(Wd) { return { set() {} }; }   // the wall tree was removed: the wall stays plain

  // beat 2 only: a wooden shelf on the back wall with three books in ONE row (right to left: old, old, small blue); golden dots run along the shelf; set(k) lights the dots
  function shelfBooks(Wd) {
    const SY = 2.3, SZ = -4.1, WOODC = 0x9a6a3a;
    Wd.add(box(3.6, .08, .5, WOODC, { pos: [.8, SY, SZ] }));
    [-.9, 2.5].forEach(x => Wd.add(box(.08, .32, .5, WOODC, { pos: [x, SY - .2, SZ] })));
    const bookAt = (x, h, col) => {
      const g = new THREE.Group(); g.position.set(x, SY + .04, SZ); Wd.add(g);
      g.add(box(.36, h, .4, col, { pos: [0, h / 2, 0] }));
      g.add(box(.07, h - .06, .02, INK, { pos: [-.12, h / 2, .21] }));
      g.add(box(.2, h - .14, .02, CREAM, { pos: [.07, h / 2, .21] }));
      [.22, .78].forEach(u => g.add(box(.36, .03, .42, GOLD, { pos: [0, h * u, 0] })));
    };
    bookAt(1.6, .8, OLDC); bookAt(.8, .8, OLDC); bookAt(0, .55, BLUE);
    const dots = [-.4, .4, 1.2, 2.0].map(x => { const d = ball(.04, GOLD); d.position.set(x, SY + .12, SZ + .27); Wd.add(d); return d; });
    return { set(k) { dots.forEach(d => d.scale.setScalar(Math.max(.001, k))); } };
  }

  // ---------------------------------------------------------------- the golden dotted thread between the old book and the friend
  function thread(Wd) {
    const bs = TH.map(p => { const b = ball(.06, GOLD); b.position.set(p[0], p[1], p[2]); Wd.add(b); return b; });
    return { set(t, amt) { bs.forEach((b, k) => b.scale.setScalar(Math.max(.001, amt * (1 + .35 * Math.sin(t * 4 - k * .6))))); } };
  }

  // ---------------------------------------------------------------- the book "חפץ חיים" with two pages that open; pages(k) with k 0..1
  function book(Wd) {
    const g = new THREE.Group(); g.position.set(BK[0], BK[1], BK[2]); Wd.add(g);
    g.add(box(1.0, .1, .7, BOOKC));
    const pgL = new THREE.Group(); pgL.position.set(0, .06, 0); g.add(pgL);
    const pl = box(.44, .05, .62, CREAM); pl.position.x = -.22; pgL.add(pl);
    const pgR = new THREE.Group(); pgR.position.set(0, .06, 0); g.add(pgR);
    const pr = box(.44, .05, .62, CREAM); pr.position.x = .22; pgR.add(pr);
    return { g, pages(k) { pgL.rotation.z = -.5 * k; pgR.rotation.z = .5 * k; } };
  }

  // ---------------------------------------------------------------- the ink blot: a flat dark round splat; setBlot(blot, pos, scale) (scale 0 = hidden)
  function blotMesh(Wd) { const b = ball(.2, INK); b.visible = false; Wd.add(b); return b; }
  function setBlot(b, p, s) {
    b.visible = s > .01; if (!b.visible) return;
    b.position.set(p[0], p[1], p[2]); b.scale.set(s, s, .3 * s);
  }

  // ---------------------------------------------------------------- the whole set (same objects in every beat); frPos = where the friend sits
  function stage(Wd, frPos) {
    base(Wd);
    const sh = shul(Wd);
    const old = oldBook(Wd), fr = friend(Wd, frPos || FR), bu = bubble(Wd), th = thread(Wd), tr = tree(Wd);
    const rl = box(3.0, .05, .3, RAIL); rl.position.set(1.1, TOP + .03, RAIL_Z); Wd.add(rl);
    const bk = book(Wd), bl = blotMesh(Wd);
    return { sh, old, fr, bu, th, tr, bk, bl, rl };
  }

  // ================================================================ HOOK (14 s): extreme close-up on the trembling bubble, which whispers next to the old book; the golden thread goes to the friend who does not know; pulls out; "?" above
  function hook(dur) {
    const Wd = mkWorld({}); const S = stage(Wd); Wd.heroes = [S.old.g, S.fr.g, S.bu.g];
    const qq = tag(Wd, .8, .8, '?', ...TAG_GOLD);
    Wd.qPos = [BUB[0] + .3, BUB[2] + .6];
    Wd.occ = [S.old.g, S.fr.g]; Wd.center = [-1.8, 1.2];
    Wd.on(t => {
      const jit = Math.sin(t * 31) * .025;                       // the bubble trembles
      S.bu.set([BUB[0] + jit, BUB[1], BUB[2]], 1);
      S.bu.f.set(t, { smile: -.5, talk: talkAmt(t, 15), look: [1, 0] });
      S.old.f.set(t, { smile: -.2, talk: talkAmt(t, 5) * .3, look: [-1, 0] });
      S.fr.f.set(t, { smile: .3, talk: talkAmt(t, 4) * .2, look: [1, 0] });
      S.th.set(t, .6);
      qq.set([BUB[0] + .3, 2.3 + .05 * Math.sin(t * 1.7), BUB[2] + .6], popE(P(1.4, 2.2, t)));
    });
    Wd.cam = cuts([
      [4, HH(pullOut([BUB[0], BUB[1] + LIFT, BUB[2]], { dur: 4, dist0: 1.3, dist1: 4.2, h0: .4, h1: 1.7, a0: 6, a1: -6, fov0: 36, fov1: 44 }), 51)],
      [3.5, HH(truck([-1.8, 1.2, 0], { dur: 3.5, dist0: 6.5, dist1: 6.2, h0: 1.8, h1: 2.0, a0: -6, a1: 6, fov0: 44, fov1: 44, shift: [.6, 0, 0] }), 52)],
      [3.5, HH(insert([OLD[0], 1.4, PZ], { dur: 3.5, dist0: 5.6, dist1: 5.2, h0: 1.3, h1: 1.4, a0: -6, a1: 6, fov0: 40, fov1: 40 }), 53)],
      [3, HH(crane([-1.8, 1.4, PZ], { dur: 3, dist0: 6.5, dist1: 6.2, h0: .8, h1: 2.0, a0: -6, a1: 6, fov0: 42, fov1: 40 }), 54)]]);
    return Wd;
  }

  // ================================================================ BEAT 1 (14 s): the book opens, a ring of light surrounds the friend; the ink blot "אמת" floats in from the bubble; the friend dims and sinks = disgrace; tag "דבר מבזה"
  function beat1(dur) {
    const Wd = mkWorld({}); const S = stage(Wd); Wd.heroes = [S.old.g, S.fr.g, S.bu.g];
    const rg = ring(Wd, [FR[0], FR[1] + .3, FR[2]], .6, 12, GOLD, .05);
    const tTitle = tag(Wd, 1.7, .4, 'חפץ חיים', ...TAG_GOLD);
    const tAm = tag(Wd, .9, .3, 'אמת', ...TAG_NEU);
    const tM = tag(Wd, 2.4, .5, 'דבר מבזה', ...TAG_BAD);
    Wd.occ = [S.fr.g, S.old.g]; Wd.center = [-.2, 1.4];
    Wd.on(t => {
      S.bk.pages(sm(P(.4, 1.6, t)));
      tTitle.set([BK[0], 1.6, PZ + .6], popE(P(.2, 1.0, t)));
      rg.set(Math.max(.001, sm(P(1.0, 2.2, t)) * .9), t * .5);
      const k = sm(P(.6, 2.8, t));
      const bp = L3(BUB, [.2, 2.0, PZ + .4], k);
      setBlot(S.bl, [bp[0], bp[1] + .06 * Math.sin(t * 3), bp[2]], popE(P(.5, 1.2, t)));
      tAm.set([bp[0], bp[1] + .45, PZ + .4], popE(P(1.2, 2.0, t)));
      const dim = sm(P(2.0, 3.5, t));
      S.fr.g.position.set(FR[0], FR[1] - .12 * dim, FR[2]);
      S.fr.g.scale.setScalar(1 - .06 * dim);
      S.fr.f.set(t, { smile: -.5 * dim, talk: 0, look: [0, -1] });
      S.bu.set(BUB, 1);
      S.bu.f.set(t, { smile: 0, talk: talkAmt(t, 15), look: [1, 0] });
      S.old.f.set(t, { smile: .3, talk: 0, look: [1, 0] });
      S.th.set(t, .6);
      tM.set([0, 2.3, PZ + .9], popE(P(.6, 1.4, t)) * .8);
    });
    Wd.cam = cuts([
      [3.5, HH(truck([-.2, 1.9, 0], { dur: 3.5, dist0: 6.5, dist1: 6.2, h0: 1.8, h1: 2.0, a0: -6, a1: 6, fov0: 44, fov1: 44, shift: [.6, 0, 0] }), 21)],
      [3.5, HH(punch(insert([FR[0], 1.5, PZ], { dur: 3.5, dist0: 5.6, dist1: 5.2, h0: 1.3, h1: 1.5, a0: 6, a1: -6, fov0: 40, fov1: 40 }), [2.2]), 22)],
      [3.5, HH(insert([BK[0], 1.4, PZ - .7], { dur: 3.5, dist0: 5.6, dist1: 5.2, h0: 1.3, h1: 1.4, a0: -6, a1: 6, fov0: 40, fov1: 40 }), 23)],
      [3.5, HH(crane([-.2, 1.8, 0], { dur: 3.5, dist0: 6.5, dist1: 6.2, h0: .8, h1: 2.0, a0: 6, a1: -6, fov0: 42, fov1: 40 }), 24)]]);
    return Wd;
  }

  // ================================================================ BEAT 2 (14 s, bad): the tree of books lights up; the bubble throws the ink blot onto the old book; the blot slides down the golden thread toward the friend; the red cross and a shock stop it; tag "אבותיו וקרוביו"
  function beat2(dur) {
    const Wd = mkWorld({}); const S = stage(Wd); Wd.heroes = [S.old.g, S.fr.g, S.bu.g];
    const ck = mark3d(Wd, 'cross', 1.0), sk = shock(Wd, 0xff7a7a);
    const tM = tag(Wd, 2.4, .5, 'אבותיו וקרוביו', ...TAG_BAD);
    const shelf = shelfBooks(Wd);
    const BL0 = [BUB[0] + .6, BUB[1] + .2, PZ + .2];
    const TOPO = [1.6, 2.95, -3.7];                 // on the shelf, above the right old book
    const CR = [0, 3.35, -3.5];                     // the cross stops the blot above the small blue book
    Wd.occ = [S.old.g, S.fr.g]; Wd.center = [-.9, 1.4];
    Wd.on(t => {
      shelf.set(sm(P(.2, 1.2, t)));
      S.th.set(t, .6 + .4 * sm(P(2.0, 3.0, t)));
      S.bu.set(BUB, 1);
      S.bu.f.set(t, { smile: -.6, talk: talkAmt(t, 15), look: [1, 0] });
      const a = sm(P(.6, 1.8, t));
      const arc = [lerp(BL0[0], TOPO[0], a), lerp(BL0[1], TOPO[1], a) + .7 * Math.sin(PI * a), lerp(BL0[2], TOPO[2], a)];
      const s2 = sm(P(1.8, 2.9, t));
      const slide = [lerp(TOPO[0], 0, s2), TOPO[1], TOPO[2]];          // along the shelf to the small blue book
      const jit = t > 3.2 ? Math.sin(t * 40) * .02 : 0;
      const bp = t < 1.8 ? arc : slide;
      setBlot(S.bl, [bp[0], bp[1] + jit, bp[2]], popE(P(.4, .9, t)));
      S.old.f.set(t, { smile: -.2, talk: 0, surprise: sm(P(2.6, 3.0, t)), look: [1, 0] });
      S.fr.f.set(t, { smile: -.2, talk: 0, surprise: sm(P(2.8, 3.2, t)), look: [-1, 0] });
      ck.set(CR, popE(P(2.9, 3.4, t)) * .9, .05 * Math.sin(t * 4) * (t > 3.6 ? 1 : 0));
      sk.set([CR[0], CR[1] - .4, CR[2]], P(2.9, 3.4, t), 1.4);
      tM.set([0, 2.45, PZ + .9], popE(P(.6, 1.4, t)) * .7);
    });
    Wd.cam = cuts([
      [3.5, HH(truck([-.9, 1.8, 0], { dur: 3.5, dist0: 6.5, dist1: 6.2, h0: 1.8, h1: 2.0, a0: -6, a1: 6, fov0: 44, fov1: 44, shift: [.6, 0, 0] }), 31)],
      [3.5, HH(punch(insert([OLD[0] + .6, 1.6, PZ], { dur: 3.5, dist0: 5.6, dist1: 5.2, h0: 1.3, h1: 1.5, a0: 6, a1: -6, fov0: 40, fov1: 40 }), [2.9]), 32)],
      [3.5, HH(insert([STOPX[0], 1.5, PZ], { dur: 3.5, dist0: 5.8, dist1: 5.4, h0: 1.4, h1: 1.6, a0: -6, a1: 6, fov0: 40, fov1: 40 }), 33)],
      [3.5, HH(crane([-.6, 1.5, 0], { dur: 3.5, dist0: 6.5, dist1: 6.2, h0: .8, h1: 2.0, a0: 6, a1: -6, fov0: 42, fov1: 40 }), 34)]]);
    return Wd;
  }

  // ================================================================ BEAT 3 (14 s, bad): the friend slides straight and happy onto the green rail "כשורה"; the blot tries to land on it from behind; the red cross blocks it; tag "לשון הרע"
  function beat3(dur) {
    const Wd = mkWorld({}); const S = stage(Wd); Wd.heroes = [S.old.g, S.fr.g, S.bu.g];
    const sign = tag(Wd, .9, .3, 'כשורה', ...TAG_GREEN);
    const ck = mark3d(Wd, 'cross', 1.0), sk = shock(Wd, 0xff7a7a);
    const tM = tag(Wd, 2.4, .5, 'לשון הרע', ...TAG_BAD);
    const BFROM = [-.9, 1.6, PZ - .3], BSTOP = [1.05, 1.85, RAIL_Z - .2], CR = [1.05, 1.2, RAIL_Z + .6];
    Wd.occ = [S.fr.g]; Wd.center = [.6, 1.4];
    Wd.on(t => {
      const sl = sm(P(.4, 2.0, t));
      S.fr.g.position.set(lerp(FR[0], FR_RAIL[0], sl), FR[1], lerp(FR[2], RAIL_Z, sm(P(.2, 1.0, t))));
      S.fr.f.set(t, { smile: .8 * sl, talk: talkAmt(t, 6) * .3 * sl, look: [1, 0] });
      const a = sm(P(1.0, 2.6, t));
      const jit = t > 2.8 ? Math.sin(t * 40) * .02 : 0;
      const bp = L3(BFROM, BSTOP, a);
      setBlot(S.bl, [bp[0], bp[1] + jit, bp[2]], popE(P(.6, 1.0, t)));
      S.bu.set(BFROM, 1);
      S.bu.f.set(t, { smile: -.6, talk: talkAmt(t, 15), look: [1, 0] });
      ck.set(CR, popE(P(2.8, 3.4, t)) * .9, .05 * Math.sin(t * 4) * (t > 3.6 ? 1 : 0));
      sk.set([BSTOP[0], BSTOP[1], BSTOP[2] - .2], P(2.8, 3.4, t), 1.4);
      sign.set([.1, 1.45, RAIL_Z + .3], popE(P(.4, 1.0, t)));
      tM.set([0, 2.45, PZ + .9], popE(P(.6, 1.4, t)));
    });
    Wd.cam = cuts([
      [3.5, HH(truck([.6, 1.8, 0], { dur: 3.5, dist0: 6.5, dist1: 6.2, h0: 1.8, h1: 2.0, a0: -6, a1: 6, fov0: 44, fov1: 44, shift: [.6, 0, 0] }), 41)],
      [3.5, HH(punch(insert([BSTOP[0], 1.6, PZ], { dur: 3.5, dist0: 5.6, dist1: 5.2, h0: 1.4, h1: 1.6, a0: 6, a1: -6, fov0: 40, fov1: 40 }), [2.9]), 42)],
      [3.5, HH(insert([FR_RAIL[0], 1.5, RAIL_Z], { dur: 3.5, dist0: 5.8, dist1: 5.4, h0: 1.3, h1: 1.4, a0: -6, a1: 6, fov0: 40, fov1: 40 }), 43)],
      [3.5, HH(crane([.6, 1.5, 0], { dur: 3.5, dist0: 6.5, dist1: 6.2, h0: .8, h1: 2.0, a0: 6, a1: -6, fov0: 42, fov1: 40 }), 44)]]);
    return Wd;
  }

  // ================================================================ BEAT 4 (16 s, bad): the bubble smiles innocently with a small flower and says nothing bad, but the same blot still drips out of its bottom toward the friend; the red cross stops it; the bubble looks surprised; tag "גם בלי כוונה"
  function beat4(dur) {
    const Wd = mkWorld({}); const S = stage(Wd, FR_RAIL); Wd.heroes = [S.old.g, S.fr.g, S.bu.g];
    const ck = mark3d(Wd, 'cross', 1.0), sk = shock(Wd, 0xff7a7a);
    const tM = tag(Wd, 2.6, .5, 'גם בלי כוונה', ...TAG_BAD);
    const BU4 = [-.9, 1.6, PZ + .3], DRIP0 = [-.9, 1.0, PZ + .4], CR = [.2, 1.8, PZ + .8];
    S.bu.flower.visible = true;
    Wd.occ = [S.fr.g]; Wd.center = [.2, 1.4];
    Wd.on(t => {
      S.bu.set(BU4, 1);
      S.bu.flower.rotation.z = .35 * Math.sin(t * 2);
      const surp = sm(P(3.6, 4.2, t));
      S.bu.f.set(t, { smile: .8 * (1 - surp), talk: talkAmt(t, 9) * .4, surprise: surp, look: [1, 0] });
      const a = sm(P(2.0, 3.6, t));
      const p = L3(DRIP0, CR, a);
      const jit = t > 3.6 ? Math.sin(t * 40) * .02 : 0;
      setBlot(S.bl, [p[0] + jit, p[1] - .1 * Math.sin(PI * a), p[2]], popE(P(1.8, 2.4, t)));
      ck.set(CR, popE(P(3.6, 4.2, t)) * .9, .05 * Math.sin(t * 4) * (t > 4.2 ? 1 : 0));
      sk.set([CR[0], CR[1], CR[2] - .2], P(3.6, 4.2, t), 1.4);
      S.fr.f.set(t, { smile: -.2 * surp, talk: 0, look: [-1, 0] });
      tM.set([0, 2.45, PZ + .9], popE(P(1.0, 1.8, t)));
    });
    Wd.cam = cuts([
      [4, HH(truck([.2, 1.7, 0], { dur: 4, dist0: 6.5, dist1: 6.2, h0: 1.8, h1: 2.0, a0: -6, a1: 6, fov0: 44, fov1: 44, shift: [.6, 0, 0] }), 45)],
      [4, HH(punch(insert([BU4[0], 1.5, PZ], { dur: 4, dist0: 5.6, dist1: 5.2, h0: 1.4, h1: 1.5, a0: -6, a1: 6, fov0: 40, fov1: 40 }), [3.6]), 46)],
      [4, HH(insert([FR_RAIL[0], 1.5, RAIL_Z], { dur: 4, dist0: 6.0, dist1: 5.6, h0: 1.5, h1: 1.6, a0: 6, a1: -6, fov0: 40, fov1: 40 }), 47)],
      [4, HH(crane([0, 1.5, 0], { dur: 4, dist0: 6.5, dist1: 6.2, h0: .8, h1: 2.0, a0: -6, a1: 6, fov0: 42, fov1: 40 }), 48)]]);
    return Wd;
  }

  // ================================================================ BEAT 5 (14 s): the round mirror glides in beside the friend; the blot card appears facing it; the friend turns pinkish (two pink cheek discs), lowers its eyes and shrinks a little; orange pulse; tag "היה מתבייש"
  function beat5(dur) {
    const Wd = mkWorld({}); const S = stage(Wd, FR_RAIL); Wd.heroes = [S.old.g, S.fr.g, S.bu.g];
    const mir = disc(Wd, .34, FRAME, MIRROR);
    const card = box(.7, .9, .04, DARK); card.scale.setScalar(.001); card.position.set(.7, 1.45, RAIL_Z + .6); Wd.add(card);
    const cblot = ball(.16, INK); cblot.visible = false; cblot.position.set(.7, 1.45, RAIL_Z + .63); Wd.add(cblot);
    const rg = ring(Wd, [FR_RAIL[0], FR_RAIL[1], FR_RAIL[2]], .7, 12, ORANGE, .05);
    const tM = tag(Wd, 2.4, .5, 'היה מתבייש', ...TAG_GOLD);
    Wd.occ = [S.fr.g]; Wd.center = [1.2, 1.4];
    Wd.on(t => {
      S.bu.g.visible = false;
      const inM = sm(P(.4, 2.0, t));
      mir.set([lerp(3.8, 2.55, inM), 1.5, RAIL_Z + .7], popE(P(.2, .8, t)), -.5 * inM);
      const sh = sm(P(1.0, 2.6, t));
      S.fr.g.scale.setScalar(1 - .12 * sh);
      S.fr.g.position.set(FR_RAIL[0], FR_RAIL[1] - .1 * sh, FR_RAIL[2]);
      S.fr.pinks.forEach(p => p.scale.setScalar(Math.max(.001, 1.6 * sh)));
      S.fr.f.set(t, { smile: -.4 * sh, talk: 0, look: [0, -1] });
      rg.set(Math.max(.001, .25 + .2 * Math.abs(Math.sin(t * 4))) * sm(P(1.0, 1.6, t)), 0);
      const cs = popE(P(2.0, 2.8, t));
      card.scale.setScalar(Math.max(.001, cs)); card.visible = cs > .01;
      cblot.visible = cs > .01; cblot.scale.setScalar(Math.max(.001, cs));
      S.old.f.set(t, { smile: .2, talk: 0, look: [1, 0] });
      tM.set([.6, 2.45, PZ + .9], popE(P(.6, 1.4, t)));
    });
    Wd.cam = cuts([
      [3.5, HH(truck([1.2, 1.8, 0], { dur: 3.5, dist0: 6.5, dist1: 6.2, h0: 1.8, h1: 2.0, a0: -6, a1: 6, fov0: 44, fov1: 44, shift: [.6, 0, 0] }), 61)],
      [3.5, HH(punch(insert([FR_RAIL[0], 1.5, RAIL_Z], { dur: 3.5, dist0: 5.6, dist1: 5.2, h0: 1.3, h1: 1.5, a0: 6, a1: -6, fov0: 40, fov1: 40 }), [2.8]), 62)],
      [3.5, HH(insert([.7, 1.5, RAIL_Z], { dur: 3.5, dist0: 5.6, dist1: 5.2, h0: 1.4, h1: 1.5, a0: -6, a1: 6, fov0: 40, fov1: 40 }), 63)],
      [3.5, HH(crane([1.2, 1.5, 0], { dur: 3.5, dist0: 6.5, dist1: 6.2, h0: 1.2, h1: 1.8, a0: 6, a1: -6, fov0: 42, fov1: 40 }), 64)]]);
    return Wd;
  }

  // ================================================================ BEAT 6 (14 s, bad): the little shul glows behind; the bubble wants to take the small blot the lens shows near the friend; a padlock clicks on the bubble; the red cross; the book shows the tab "סעיף ז׳"; tag "בין אדם למקום"
  function beat6(dur) {
    const Wd = mkWorld({}); const S = stage(Wd, FR_RAIL); Wd.heroes = [S.old.g, S.fr.g, S.bu.g];
    const glow = ring(Wd, [SH[0], 1.3, SH[2] + .4], .75, 12, GOLD, .06);
    const lensD = disc(Wd, .42, FRAME, LENS);
    const smallBlot = ball(.12, INK); smallBlot.scale.set(1, 1, .3); smallBlot.position.set(1.45, 1.2, RAIL_Z + .2); Wd.add(smallBlot);
    const lk = padlock(Wd);
    const ck = mark3d(Wd, 'cross', 1.0), sk = shock(Wd, 0xff7a7a);
    const tM = tag(Wd, 2.4, .5, 'בין אדם למקום', ...TAG_BAD);
    const tTab = tag(Wd, 1.3, .35, 'סעיף ז׳', ...TAG_GOLD);
    const BUB6 = [.2, 1.4, RAIL_Z + .3], CR = [.2, .95, RAIL_Z + .9];
    Wd.occ = [S.fr.g, S.bu.g]; Wd.center = [.6, 1.4];
    Wd.on(t => {
      S.bu.set(L3(BUB, BUB6, sm(P(.4, 2.0, t))), 1);
      S.bu.f.set(t, { smile: -.3, talk: talkAmt(t, 15) * .5, look: [1, 0] });
      const lockY = lerp(2.9, BUB6[1] + .42, sm(P(2.0, 2.8, t)));
      lk.set([BUB6[0], lockY, BUB6[2]], popE(P(1.8, 2.2, t)));
      const shake = t > 2.8 ? Math.sin(t * 30) * .02 : 0;
      S.bu.set([BUB6[0] + shake, BUB6[1], BUB6[2]], 1);
      ck.set(CR, popE(P(2.8, 3.4, t)) * .9, .05 * Math.sin(t * 4) * (t > 3.6 ? 1 : 0));
      sk.set([CR[0], CR[1], CR[2] - .2], P(2.8, 3.4, t), 1.4);
      lensD.set([1.25, 1.55, RAIL_Z + .75], popE(P(.2, 1.2, t)), .3 * Math.sin(t));
      glow.set(popE(P(.2, 1.2, t)), t * .5);
      S.tr.set(sm(P(.2, 1.2, t)));
      S.fr.f.set(t, { smile: .3, talk: 0, look: [-1, 0] });
      S.old.f.set(t, { smile: -.2, talk: 0, look: [-1, 0] });
      tTab.set([BK[0], 1.55, PZ + .6], popE(P(3.4, 4.2, t)));
      tM.set([.2, 2.45, PZ + .9], popE(P(.6, 1.4, t)));
    });
    Wd.cam = cuts([
      [3.5, HH(truck([.6, 1.8, 0], { dur: 3.5, dist0: 6.5, dist1: 6.2, h0: 1.8, h1: 2.0, a0: -6, a1: 6, fov0: 44, fov1: 44, shift: [.6, 0, 0] }), 71)],
      [3.5, HH(punch(insert([BUB6[0], 1.6, RAIL_Z], { dur: 3.5, dist0: 5.6, dist1: 5.2, h0: 1.4, h1: 1.6, a0: 6, a1: -6, fov0: 40, fov1: 40 }), [3.4]), 72)],
      [3.5, HH(insert([1.0, 1.5, RAIL_Z], { dur: 3.5, dist0: 5.6, dist1: 5.2, h0: 1.4, h1: 1.5, a0: -6, a1: 6, fov0: 40, fov1: 40 }), 73)],
      [3.5, HH(crane([.6, 1.6, 0], { dur: 3.5, dist0: 6.5, dist1: 6.2, h0: 1.4, h1: 1.8, a0: 6, a1: -6, fov0: 42, fov1: 42 }), 74)]]);
    return Wd;
  }

  // ================================================================ ANSWER (20 s): slow crane; the clean friend and the old book side by side, smiling, joined by the glowing golden thread; the small locked bubble on the far side; NO red cross, NO blot
  function answer(dur) {
    const Wd = mkWorld({}); const S = stage(Wd, FR); Wd.heroes = [S.old.g, S.fr.g, S.bu.g];
    const lk = padlock(Wd);
    S.rl.visible = false;
    S.bl.visible = false;
    Wd.occ = [S.fr.g, S.old.g]; Wd.center = [0, 1.4]; Wd.ansD = 6.4;
    Wd.on(t => {
      S.fr.f.set(t, { smile: .9, talk: 0, look: [1, 0] });
      S.old.f.set(t, { smile: .8, talk: 0, look: [-1, 0] });
      S.bu.set([-2.6, 1.15, PZ + .2], .45);
      S.bu.f.set(t, { smile: .2, talk: 0, look: [1, 0] });
      lk.set([-2.6, 1.37, PZ + .2], .45);
      S.th.set(t, .8 + .2 * Math.sin(t * 2));
      S.tr.set(.6 + .4 * Math.sin(t * 1.5));
    });
    Wd.camAns = cuts([[dur, HH(crane([0, 1.6, -1.0], { dur, dist0: 5.2, dist1: 4.8, h0: 1.0, h1: 2.2, a0: 6, a1: -6, fov0: 44, fov1: 42, ease: 'out' }), 25)]]);
    return Wd;
  }

  return { hook, scenes: [beat1, beat2, beat3, beat4, beat5, beat6], answer };
};

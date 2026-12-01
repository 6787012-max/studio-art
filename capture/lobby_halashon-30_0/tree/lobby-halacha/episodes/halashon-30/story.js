// halashon-30 story: "גם בלי גנאי גדול" - even a small or well-known-to-be-careless matter, even a false claim, even a true thing not fitting lechatchila, is forbidden to tell about a friend, because by his words he is one who does not keep the Torah.
// Talking objects only, NO people. Storyboard: storyboards_v31.md (section B). COPIED FROM halashon-29 and adapted: heroes = small blue siddur ("the friend") and grey speech bubble; no old book, no thread, no shelf, no rail, no mirror, no shul.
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
  const clamp01 = x => Math.max(0, Math.min(1, x));
  const DARK = 0x2b2b33, CREAM = 0xf4f1ea, BLUE = 0x2f6fd6, DKG = 0x4a4a55, GOLD = 0xd9a441;
  const ORANGE = 0xff8a3d, INK = 0x14141c, PALE = 0xb9c0cc, WHITE = 0xffffff, GREYB = 0x8d8d96;
  const BOOKC = 0x2f6b3a, GEMC = 0x7a3b2e, WOOD = 0x9a6a3a, STONE = 0x7d7d86, PINK = 0xf3a6c0;
  const TOP = .99;
  const FR = [.75, TOP + .4, .4];            // the small blue siddur = "the friend"
  const BUB = [-1.05, TOP + .5, .4];         // the grey speech bubble, resting on the table beside the siddur
  const BK = [-2.6, TOP + .07, -.5];         // the book "חפץ חיים"
  const GEM = [1.55, TOP + .07, -.5];        // the closed Gemara (no face)
  const SC = [0, TOP, -.9];                  // the two-pan scale
  const STONES_X = [.9, 1.12, 1.34, 1.56, 1.78, 2.0], STONE_Z = -1.4;   // six grey stones = "many are not careful"
  const BADGE = [.2, -.26, .13];             // the white Torah badge, local to the siddur front
  const BADGE_W = [FR[0] + BADGE[0], FR[1] + BADGE[1], FR[2] + BADGE[2]];
  const DOT_SP = [1.4, 1.2, .3];             // the tiny pale dot near the friend (beat 6)
  const TAG_BAD = ['#ffe3e3', '#8a1010', '#c43030'];
  const TAG_NEU = ['#ffffff', '#222222', '#8a8a8a'];
  const TAG_GOLD = ['#fff6d6', '#5a3a10', '#c9a050'];
  const TAG_BLUE = ['#e3efff', '#174a8a', '#2f6fd6'];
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
    const wall = box(26, 5, .3, 0xf6e7c6); wall.position.set(0, 2.5, -3.0); Wd.add(wall);
    const tb = box(17, .18, 3.0, 0xb07a4a); tb.position.set(-.1, TOP - .09, 0); Wd.add(tb);
    for (const lx of [-7.9, 7.9]) for (const lz of [-1.3, 1.3]) {
      const l = box(.2, TOP - .18, .2, 0x8a5a33); l.position.set(lx, (TOP - .18) / 2, lz); Wd.add(l);
    }
  }

  // ---------------------------------------------------------------- the small blue siddur with a face and a white Torah badge made of two halves ("the friend")
  function friend(Wd) {
    const g = new THREE.Group(); g.position.set(FR[0], FR[1], FR[2]); Wd.add(g);
    g.add(box(.7, .8, .22, BLUE));
    const f = face(Wd, { w: .5, parent: g, pos: [0, .08, .13], seed: 71 });
    const halves = [-1, 1].map(s => { const h = box(.11, .16, .03, WHITE); h.position.set(BADGE[0] + s * .06, BADGE[1], BADGE[2]); g.add(h); return h; });
    return { g, f, halves };
  }

  // ---------------------------------------------------------------- the grey speech bubble with a face; set(pos, scale) moves it
  function bubble(Wd) {
    const g = new THREE.Group(); g.position.set(BUB[0], BUB[1], BUB[2]); Wd.add(g);
    g.add(ball(.5, DKG));
    const f = face(Wd, { w: .48, parent: g, pos: [0, .05, .48], seed: 81 });
    return { g, f, set(p, s) { g.position.set(p[0], p[1], p[2]); g.scale.setScalar(Math.max(.001, s)); } };
  }

  // ---------------------------------------------------------------- a golden padlock (body + shackle); set(pos, scale)
  function padlock(Wd) {
    const g = new THREE.Group(); g.scale.setScalar(.001); Wd.add(g);
    g.add(box(.26, .2, .12, GOLD));
    const sh = cyl(.07, .07, .16, DKG); sh.position.y = .16; g.add(sh);
    return { g, set(pos, s) { g.position.set(pos[0], pos[1], pos[2]); g.scale.setScalar(Math.max(.001, s)); } };
  }

  // ---------------------------------------------------------------- a round magnifier lens on a short handle; set(pos, scale)
  function lens(Wd) {
    const g = new THREE.Group(); g.scale.setScalar(.001); Wd.add(g);
    const rm = cyl(.34, .34, .06, DARK); rm.rotation.x = PI / 2; g.add(rm);
    const dk = cyl(.28, .28, .07, 0xbfe3ff); dk.rotation.x = PI / 2; g.add(dk);
    const hd = cyl(.04, .04, .6, DARK); hd.position.y = -.5; g.add(hd);
    return { g, set(pos, s) { g.position.set(pos[0], pos[1], pos[2]); g.scale.setScalar(Math.max(.001, s)); } };
  }

  // ---------------------------------------------------------------- a flat splat (ink blot or pale spot); set(pos, scale) (scale 0 = hidden)
  function splat(Wd, col) {
    const m = ball(.2, col); m.visible = false; Wd.add(m);
    return { m, set(p, s) { m.visible = s > .01; if (!m.visible) return; m.position.set(p[0], p[1], p[2]); m.scale.set(s, s, .3 * s); } };
  }

  // ---------------------------------------------------------------- a circle of small balls (glow, sparkles); set(s, spin)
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

  // ---------------------------------------------------------------- the two-pan scale: base, post, a beam that tilts; set(th) tilts it (positive = left pan down)
  function scales(Wd) {
    const root = new THREE.Group(); Wd.add(root);
    const b0 = box(.7, .06, .4, WOOD); b0.position.set(SC[0], SC[1] + .03, SC[2]); root.add(b0);
    const post = cyl(.05, .05, .6, WOOD); post.position.set(SC[0], SC[1] + .3, SC[2]); root.add(post);
    const beam = new THREE.Group(); beam.position.set(SC[0], SC[1] + .6, SC[2]); root.add(beam);
    beam.add(box(1.6, .05, .06, DARK));
    [-1, 1].forEach(s => {
      const st = cyl(.01, .01, .35, DARK); st.position.set(s * .75, -.18, 0); beam.add(st);
      const pn = box(.42, .04, .3, WOOD); pn.position.set(s * .75, -.36, 0); beam.add(pn);
    });
    return { root, set(th) { beam.rotation.z = th; } };
  }
  // world position of a pan (s = -1 left, +1 right) when the beam is tilted by th
  const panW = (s, th) => [SC[0] + s * .75 * Math.cos(th) + .34 * Math.sin(th), SC[1] + .6 + s * .75 * Math.sin(th) - .34 * Math.cos(th), SC[2]];

  // ---------------------------------------------------------------- a book with two pages that open; pages(k) with k 0..1; set(pos, scale)
  function book(Wd, pos, col) {
    const g = new THREE.Group(); g.position.set(pos[0], pos[1], pos[2]); Wd.add(g);
    g.add(box(1.0, .1, .7, col));
    const pgL = new THREE.Group(); pgL.position.set(0, .06, 0); g.add(pgL);
    const pl = box(.44, .05, .62, CREAM); pl.position.x = -.22; pgL.add(pl);
    const pgR = new THREE.Group(); pgR.position.set(0, .06, 0); g.add(pgR);
    const pr = box(.44, .05, .62, CREAM); pr.position.x = .22; pgR.add(pr);
    return { g, pages(k) { pgL.rotation.z = -.5 * k; pgR.rotation.z = .5 * k; }, set(p, s) { g.position.set(p[0], p[1], p[2]); g.scale.setScalar(Math.max(.001, s)); } };
  }

  // ---------------------------------------------------------------- the whole set (same objects in every beat)
  function stage(Wd) {
    base(Wd);
    const fr = friend(Wd), bu = bubble(Wd);
    const bk = book(Wd, BK, BOOKC), gem = book(Wd, GEM, GEMC);
    const sc = scales(Wd);
    const stones = STONES_X.map(x => { const b = ball(.09, STONE); b.position.set(x, TOP + .09, STONE_Z); Wd.add(b); return b; });
    const bl = splat(Wd, INK), pale = splat(Wd, PALE);
    return { fr, bu, bk, gem, sc, stones, bl, pale };
  }

  // ================================================================ HOOK (14 s): extreme close-up on the shrugging bubble with a pale drip; pulls out to the worried siddur beside a closed Gemara; "?" above
  function hook(dur) {
    const Wd = mkWorld({}); const S = stage(Wd); Wd.heroes = [S.fr.g, S.bu.g];
    const qq = tag(Wd, .6, .6, '?', ...TAG_GOLD);
    const drip = splat(Wd, PALE);
    Wd.qPos = [BUB[0] + .3, -.4];
    Wd.occ = [S.fr.g, S.bu.g]; Wd.center = [-.2, 1.2];
    Wd.on(t => {
      S.bu.set(BUB, 1); S.bu.g.rotation.z = Math.sin(t * 5) * .06;      // the bubble shrugs, wobbling side to side
      S.bu.f.set(t, { smile: -.5, talk: talkAmt(t, 15), look: [1, 0] });
      S.fr.f.set(t, { smile: -.3, talk: talkAmt(t, 4) * .2, look: [1, 0] });
      drip.set([BUB[0] + .15, BUB[1] - .45 - .5 * ((t * .6) % 1), BUB[2] + .45], .5);
      qq.set([-.1, 1.8 + .05 * Math.sin(t * 1.7), -.4], popE(P(4.2, 5.0, t)));
    });
    Wd.cam = cuts([
      [4, HH(pullOut([BUB[0], BUB[1] + LIFT, BUB[2]], { dur: 4, dist0: 1.3, dist1: 4.2, h0: .4, h1: 1.7, a0: 6, a1: -6, fov0: 36, fov1: 44 }), 51)],
      [3.5, HH(truck([-.2, 1.2, 0], { dur: 3.5, dist0: 6.5, dist1: 6.2, h0: 1.8, h1: 2.0, a0: -6, a1: 6, fov0: 44, fov1: 44, shift: [.6, 0, 0] }), 52)],
      [3.5, HH(insert([FR[0], 1.4, FR[2]], { dur: 3.5, dist0: 5.6, dist1: 5.2, h0: 1.3, h1: 1.4, a0: -6, a1: 6, fov0: 40, fov1: 40 }), 53)],
      [3, HH(crane([-.2, 1.4, 0], { dur: 3, dist0: 6.5, dist1: 6.2, h0: .8, h1: 2.0, a0: -6, a1: 6, fov0: 42, fov1: 40 }), 54)]]);
    return Wd;
  }

  // ================================================================ BEAT 1 (14 s, bad): the book opens; a LARGE dark blot leaves the bubble for the siddur; the siddur dims and shrinks; red cross + shock stop the blot; tag "איסור מפורסם"
  function beat1(dur) {
    const Wd = mkWorld({}); const S = stage(Wd); Wd.heroes = [S.fr.g, S.bu.g];
    const ck = mark3d(Wd, 'cross', .6), sk = shock(Wd, 0xff7a7a);
    const tM = tag(Wd, 1.6, .4, 'איסור מפורסם', ...TAG_BAD);
    const FROM = [BUB[0] + .5, BUB[1] - .1, BUB[2]], STOP = [-.1, 1.5, .4], CR = [-.1, 1.5, .9];
    Wd.occ = [S.fr.g, S.bu.g]; Wd.center = [-.2, 1.4];
    Wd.on(t => {
      S.bk.set(BK, 1); S.bk.pages(sm(P(.4, 1.6, t)));
      const bp = L3(FROM, STOP, sm(P(1.0, 2.6, t)));
      const jit = t > 2.8 ? Math.sin(t * 40) * .02 : 0;
      S.bl.set([bp[0], bp[1] + jit, bp[2]], popE(P(.6, 1.2, t)) * 1.5);
      const dim = sm(P(2.0, 3.4, t));
      S.fr.g.position.set(FR[0], FR[1] - .1 * dim, FR[2]);
      S.fr.g.scale.setScalar(1 - .08 * dim);
      S.fr.f.set(t, { smile: -.6 * dim, talk: 0, surprise: sm(P(2.8, 3.2, t)), look: [-1, 0] });
      S.bu.set(BUB, 1);
      S.bu.f.set(t, { smile: -.5, talk: talkAmt(t, 15), look: [1, 0] });
      ck.set(CR, popE(P(2.8, 3.4, t)) * .9, .05 * Math.sin(t * 4) * (t > 3.6 ? 1 : 0));
      sk.set([CR[0], CR[1], CR[2] - .2], P(2.8, 3.4, t), 1.4);
      tM.set([1.9, 1.9, -.4], popE(P(.6, 1.4, t)));
    });
    Wd.cam = cuts([
      [3.5, HH(truck([-.2, 1.5, 0], { dur: 3.5, dist0: 6.5, dist1: 6.2, h0: 1.8, h1: 2.0, a0: -6, a1: 6, fov0: 44, fov1: 44, shift: [.6, 0, 0] }), 21)],
      [3.5, HH(punch(insert([BUB[0] + .4, 1.5, BUB[2]], { dur: 3.5, dist0: 5.6, dist1: 5.2, h0: 1.3, h1: 1.5, a0: 6, a1: -6, fov0: 40, fov1: 40 }), [2.8]), 22)],
      [3.5, HH(insert([STOP[0], 1.5, STOP[2]], { dur: 3.5, dist0: 5.8, dist1: 5.4, h0: 1.4, h1: 1.6, a0: -6, a1: 6, fov0: 40, fov1: 40 }), 23)],
      [3.5, HH(crane([0, 1.5, 0], { dur: 3.5, dist0: 6.5, dist1: 6.2, h0: .8, h1: 2.0, a0: 6, a1: -6, fov0: 42, fov1: 40 }), 24)]]);
    return Wd;
  }

  // ================================================================ BEAT 2 (14 s, bad): the scale: a LARGE blot on one pan, a SMALL pale blot on the other; the scale tips to the large one; six stones pop up; the small blot lifts to the siddur; red cross; tag "גם דבר קטן"
  function beat2(dur) {
    const Wd = mkWorld({}); const S = stage(Wd); Wd.heroes = [S.fr.g, S.bu.g];
    const big = splat(Wd, INK);
    const ck = mark3d(Wd, 'cross', .6), sk = shock(Wd, 0xff7a7a);
    const tM0 = tag(Wd, 1.0, .4, 'גם דבר קטן', ...TAG_BAD);
    const tM = { set: (p, s, a) => tM0.set([-2.2, 1.9, -.4], s, a) };
    const CR = [1.25, 2.3, .6];
    Wd.occ = [S.fr.g, S.bu.g]; Wd.center = [0, 1.4];
    Wd.on(t => {
      const th = .22 * sm(P(.6, 1.6, t));
      S.sc.set(th);
      const pl = panW(-1, th), pr = panW(1, th);
      big.set([pl[0], pl[1] + .14, pl[2]], popE(P(.2, .9, t)) * 1.6);
      const lf = sm(P(2.6, 3.6, t));
      S.pale.set(L3([pr[0], pr[1] + .12, pr[2]], [FR[0] + .2, FR[1] + .6, FR[2] + .2], lf), popE(P(.4, 1.0, t)) * .8);
      S.stones.forEach((b, k) => b.scale.setScalar(Math.max(.001, popE(P(1.2 + .18 * k, 1.7 + .18 * k, t)))));
      S.bu.set(BUB, 1);
      S.bu.f.set(t, { smile: -.6, talk: talkAmt(t, 15), look: [1, 0] });
      S.fr.f.set(t, { smile: -.4, talk: 0, surprise: sm(P(3.4, 3.8, t)), look: [-1, 0] });
      ck.set(CR, popE(P(3.4, 4.0, t)) * .9, .05 * Math.sin(t * 4) * (t > 4.0 ? 1 : 0));
      sk.set([CR[0], CR[1], CR[2] - .2], P(3.4, 4.0, t), 1.4);
      tM.set([1.9, 1.9, -.4], popE(P(.6, 1.4, t)));
    });
    Wd.cam = cuts([
      [3.5, HH(truck([0, 1.5, 0], { dur: 3.5, dist0: 6.5, dist1: 6.2, h0: 1.8, h1: 2.0, a0: -6, a1: 6, fov0: 44, fov1: 44, shift: [.6, 0, 0] }), 31)],
      [3.5, HH(punch(insert([SC[0], 1.3, SC[2]], { dur: 3.5, dist0: 5.6, dist1: 5.2, h0: 1.3, h1: 1.5, a0: 6, a1: -6, fov0: 40, fov1: 40 }), [2.2]), 32)],
      [3.5, HH(insert([1.0, 1.4, .6], { dur: 3.5, dist0: 5.8, dist1: 5.4, h0: 1.4, h1: 1.6, a0: -6, a1: 6, fov0: 40, fov1: 40 }), 33)],
      [3.5, HH(crane([.2, 1.5, 0], { dur: 3.5, dist0: 6.5, dist1: 6.2, h0: .8, h1: 2.0, a0: 6, a1: -6, fov0: 42, fov1: 40 }), 34)]]);
    return Wd;
  }

  // ================================================================ BEAT 3 (14 s, bad): the bubble shows a small icon of the closed Gemara with a blot and pushes it toward the siddur; red cross + shock block it; the siddur looks down; tag "לא רוצה ללמוד"
  function beat3(dur) {
    const Wd = mkWorld({}); const S = stage(Wd); Wd.heroes = [S.fr.g, S.bu.g];
    const mini = new THREE.Group(); mini.scale.setScalar(.001); Wd.add(mini);
    mini.add(box(.36, .08, .28, GEMC));
    const mb = ball(.07, INK); mb.position.set(0, .09, 0); mini.add(mb);
    const ck = mark3d(Wd, 'cross', .6), sk = shock(Wd, 0xff7a7a);
    const tM = tag(Wd, 1.6, .4, 'לא רוצה ללמוד', ...TAG_BAD);
    const ST = [-.05, 1.55, .5], CR = [-.1, 1.5, 1.0], FROM = [BUB[0] + .55, BUB[1] + .2, BUB[2]];
    Wd.occ = [S.fr.g, S.bu.g]; Wd.center = [-.1, 1.4];
    Wd.on(t => {
      const a = sm(P(.8, 2.6, t));
      const mp = L3(FROM, ST, a);
      const jit = t > 2.8 ? Math.sin(t * 40) * .02 : 0;
      mini.position.set(mp[0] + jit, mp[1], mp[2]);
      mini.scale.setScalar(Math.max(.001, popE(P(.4, 1.0, t))));
      S.bu.set([BUB[0] + .25 * a, BUB[1], BUB[2]], 1);
      S.bu.f.set(t, { smile: -.5, talk: talkAmt(t, 15), look: [1, 0] });
      S.fr.f.set(t, { smile: -.3, talk: 0, surprise: sm(P(2.8, 3.2, t)), look: [0, -1] });
      ck.set(CR, popE(P(2.8, 3.4, t)) * .9, .05 * Math.sin(t * 4) * (t > 3.6 ? 1 : 0));
      sk.set([ST[0], ST[1], ST[2]], P(2.8, 3.4, t), 1.4);
      tM.set([1.9, 1.9, -.4], popE(P(.6, 1.4, t)));
    });
    Wd.cam = cuts([
      [3.5, HH(truck([-.1, 1.5, 0], { dur: 3.5, dist0: 6.5, dist1: 6.2, h0: 1.8, h1: 2.0, a0: -6, a1: 6, fov0: 44, fov1: 44, shift: [.6, 0, 0] }), 41)],
      [3.5, HH(punch(insert([ST[0], 1.5, ST[2]], { dur: 3.5, dist0: 5.6, dist1: 5.2, h0: 1.4, h1: 1.6, a0: 6, a1: -6, fov0: 40, fov1: 40 }), [2.9]), 42)],
      [3.5, HH(insert([FR[0], 1.5, FR[2]], { dur: 3.5, dist0: 5.8, dist1: 5.4, h0: 1.3, h1: 1.4, a0: -6, a1: 6, fov0: 40, fov1: 40 }), 43)],
      [3.5, HH(crane([0, 1.5, 0], { dur: 3.5, dist0: 6.5, dist1: 6.2, h0: .8, h1: 2.0, a0: 6, a1: -6, fov0: 42, fov1: 40 }), 44)]]);
    return Wd;
  }

  // ================================================================ BEAT 4 (16 s, bad): a story card flies out of the siddur; the bubble stamps "שקר" on it; red cross at about second 4; from second 10 the cross fades, the book "חפץ חיים" slides in with the tab "כלל י׳" and a soft blue glow, the bubble waits quietly with the padlock on; tag "לתועלת" beside the book
  function beat4(dur) {
    const Wd = mkWorld({}); const S = stage(Wd); Wd.heroes = [S.fr.g, S.bu.g];
    const card = box(.55, .7, .04, CREAM); card.scale.setScalar(.001); Wd.add(card);
    const stamp = tag(Wd, .5, .3, 'שקר', ...TAG_BAD);
    const ck = mark3d(Wd, 'cross', .6), sk = shock(Wd, 0xff7a7a);
    const tM = tag(Wd, 1.6, .4, 'סיפר שקר', ...TAG_BAD);
    const tTab = tag(Wd, 1.0, .32, 'כלל י׳', ...TAG_BLUE);
    const tLt = tag(Wd, 1.0, .32, 'לתועלת', ...TAG_GOLD);
    const glow = ring(Wd, [BK[0], BK[1] + .3, BK[2]], .6, 12, 0x6fa8ff, .05);
    const lk = padlock(Wd);
    const CARD = [-.15, 1.75, 1.0], CR = [-.1, 1.2, 1.1];
    Wd.occ = [S.fr.g, S.bu.g]; Wd.center = [0, 1.4];
    Wd.on(t => {
      const cp = L3([.2, 1.45, .3], CARD, sm(P(.6, 2.0, t)));
      card.position.set(cp[0], cp[1], cp[2]);
      card.scale.setScalar(Math.max(.001, popE(P(.4, 1.0, t))));
      stamp.set([CARD[0], CARD[1] + .05, CARD[2] + .1], popE(P(2.2, 2.9, t)) * .9);
      const fade = 1 - sm(P(9.0, 10.3, t));
      S.bu.set([BUB[0] + .3 * sm(P(1.8, 2.6, t)), BUB[1], BUB[2]], 1);
      S.bu.f.set(t, { smile: -.5 * fade, talk: talkAmt(t, 9) * fade, look: [1, 0] });
      S.fr.f.set(t, { smile: -.4, talk: 0, surprise: sm(P(3.8, 4.2, t)) * fade, look: [-1, 0] });
      ck.set(CR, popE(P(3.8, 4.4, t)) * .9 * fade, .05 * Math.sin(t * 4));
      sk.set([CR[0], CR[1], CR[2] - .2], P(3.8, 4.4, t) * fade, 1.4);
      const bookX = lerp(-4.2, BK[0], sm(P(10, 11.2, t)));
      S.bk.set([bookX, BK[1], BK[2]], popE(P(9.6, 10.4, t)));
      glow.set(sm(P(11, 12, t)) * .8, t * .5);
      tTab.set([bookX, 1.4, -.4], popE(P(10.8, 11.6, t)));
      tLt.set([-2.4, 2.0, -.4], popE(P(10.4, 11.2, t)));
      lk.set([BUB[0] + .45, BUB[1] - .3, BUB[2] + .35], popE(P(10.6, 11.4, t)));
      tM.set([1.9, 1.9, -.4], popE(P(.6, 1.4, t)));
    });
    Wd.cam = cuts([
      [4, HH(truck([-.2, 1.5, 0], { dur: 4, dist0: 6.5, dist1: 6.2, h0: 1.8, h1: 2.0, a0: -6, a1: 6, fov0: 44, fov1: 44, shift: [.6, 0, 0] }), 45)],
      [4, HH(punch(insert([BUB[0] + .6, 1.5, BUB[2]], { dur: 4, dist0: 5.6, dist1: 5.2, h0: 1.4, h1: 1.5, a0: -6, a1: 6, fov0: 40, fov1: 40 }), [3.6]), 46)],
      [4, HH(insert([FR[0], 1.5, FR[2]], { dur: 4, dist0: 6.0, dist1: 5.6, h0: 1.5, h1: 1.6, a0: 6, a1: -6, fov0: 40, fov1: 40 }), 47)],
      [4, HH(crane([-1.0, 1.5, 0], { dur: 4, dist0: 6.5, dist1: 6.2, h0: .8, h1: 2.0, a0: -6, a1: 6, fov0: 42, fov1: 40 }), 48)]]);
    return Wd;
  }

  // ================================================================ BEAT 5 (14 s): the reason diagram: three grey dots travel from the bubble to the siddur's white Torah badge; the badge cracks into two grey halves; the siddur looks shocked; orange pulse; tag "לפי דבריו"
  function beat5(dur) {
    const Wd = mkWorld({}); const S = stage(Wd); Wd.heroes = [S.fr.g, S.bu.g];
    const dots = [0, 1, 2].map(() => { const d = ball(.08, GREYB); d.scale.setScalar(.001); Wd.add(d); return d; });
    const rg = ring(Wd, BADGE_W, .5, 12, ORANGE, .05);
    const tM = tag(Wd, 1.6, .4, 'לפי דבריו', ...TAG_NEU);
    const FROM = [BUB[0] + .5, BUB[1] - .05, BUB[2] + .05];
    Wd.occ = [S.fr.g, S.bu.g]; Wd.center = [.2, 1.4];
    Wd.on(t => {
      const a = sm(P(.6, 2.6, t));
      dots.forEach((d, k) => {
        const q = clamp01(a * 1.3 - k * .18);
        const p = L3(FROM, BADGE_W, q);
        p[1] += .35 * Math.sin(PI * q);
        d.position.set(p[0], p[1], p[2]);
        d.scale.setScalar(Math.max(.001, Math.min(1, q * 4)));
      });
      const crack = sm(P(3.2, 3.8, t));
      S.fr.halves[0].position.x = BADGE[0] - .06 - .1 * crack;
      S.fr.halves[1].position.x = BADGE[0] + .06 + .1 * crack;
      S.fr.halves.forEach(h => { if (h.material && h.material.color) h.material.color.set(crack > .5 ? GREYB : WHITE); });
      rg.set(Math.max(.001, popE(P(3.4, 4.0, t)) * (.6 + .15 * Math.sin(t * 6))), 0);
      S.fr.f.set(t, { smile: -.4 * crack, talk: 0, surprise: crack, look: [0, -1] });
      S.bu.set(BUB, 1);
      S.bu.f.set(t, { smile: -.2, talk: talkAmt(t, 15), look: [1, 0] });
      tM.set([1.9, 1.9, -.4], popE(P(.6, 1.4, t)));
    });
    Wd.cam = cuts([
      [3.5, HH(truck([.2, 1.5, 0], { dur: 3.5, dist0: 6.5, dist1: 6.2, h0: 1.8, h1: 2.0, a0: -6, a1: 6, fov0: 44, fov1: 44, shift: [.6, 0, 0] }), 61)],
      [3.5, HH(punch(insert([BADGE_W[0], 1.4, BADGE_W[2]], { dur: 3.5, dist0: 5.6, dist1: 5.2, h0: 1.3, h1: 1.5, a0: 6, a1: -6, fov0: 40, fov1: 40 }), [3.2]), 62)],
      [3.5, HH(insert([(BUB[0] + FR[0]) / 2, 1.5, .4], { dur: 3.5, dist0: 5.6, dist1: 5.2, h0: 1.4, h1: 1.5, a0: -6, a1: 6, fov0: 40, fov1: 40 }), 63)],
      [3.5, HH(crane([.2, 1.5, 0], { dur: 3.5, dist0: 6.5, dist1: 6.2, h0: 1.2, h1: 1.8, a0: 6, a1: -6, fov0: 42, fov1: 40 }), 64)]]);
    return Wd;
  }

  // ================================================================ BEAT 6 (14 s, bad): a tiny pale spot near the siddur; the lens glides over it and it becomes a blot labelled "אמת"; a padlock clicks on the bubble; red cross; tag "לא ראוי לכתחילה"
  function beat6(dur) {
    const Wd = mkWorld({}); const S = stage(Wd); Wd.heroes = [S.fr.g, S.bu.g];
    const lz = lens(Wd);
    const lk = padlock(Wd);
    const ck = mark3d(Wd, 'cross', .6), sk = shock(Wd, 0xff7a7a);
    const tM0 = tag(Wd, 1.0, .4, 'לא ראוי לכתחילה', ...TAG_BAD);
    let nowT = 0;   // the tag hides during the insert shot on the dot (7 to 10.5 s), where it would be cut by the frame edge
    const tM = { set: (p, s, a) => tM0.set([-2.2, 1.9, -.4], nowT >= 7 && nowT < 10.5 ? 0 : s, a) };
    const tAm = tag(Wd, .9, .3, 'אמת', ...TAG_NEU);
    const CR = [-.2, 1.2, 1.0];
    Wd.occ = [S.fr.g, S.bu.g]; Wd.center = [.2, 1.4];
    Wd.on(t => {
      nowT = t;
      lz.set(L3([2.4, 2.0, 1.0], [DOT_SP[0], DOT_SP[1] + .3, DOT_SP[2] + .5], sm(P(.2, 1.6, t))), popE(P(.1, .8, t)));
      lz.g.rotation.z = .25 * Math.sin(t * 2);
      S.pale.set(DOT_SP, .5 * (1 - sm(P(1.8, 2.4, t))));
      S.bl.set(DOT_SP, popE(P(1.8, 2.6, t)) * 1.1);
      tAm.set([1.7, 2.1, -.4], popE(P(2.4, 3.0, t)));
      lk.set([BUB[0] + .45, BUB[1] - .3, BUB[2] + .35], popE(P(2.8, 3.4, t)));
      S.bu.set([BUB[0] + (t > 3 ? Math.sin(t * 30) * .02 : 0), BUB[1], BUB[2]], 1);
      S.bu.f.set(t, { smile: -.5, talk: talkAmt(t, 15), look: [1, 0] });
      S.fr.f.set(t, { smile: -.2, talk: 0, surprise: sm(P(2.8, 3.2, t)), look: [-1, 0] });
      ck.set(CR, popE(P(2.8, 3.4, t)) * .9, .05 * Math.sin(t * 4) * (t > 3.6 ? 1 : 0));
      sk.set([CR[0], CR[1], CR[2] - .2], P(2.8, 3.4, t), 1.4);
      tM.set([1.9, 1.9, -.4], popE(P(.6, 1.4, t)));
    });
    Wd.cam = cuts([
      [3.5, HH(truck([.2, 1.5, 0], { dur: 3.5, dist0: 6.5, dist1: 6.2, h0: 1.8, h1: 2.0, a0: -6, a1: 6, fov0: 44, fov1: 44, shift: [.6, 0, 0] }), 71)],
      [3.5, HH(punch(insert([BUB[0] + .2, 1.5, BUB[2]], { dur: 3.5, dist0: 5.6, dist1: 5.2, h0: 1.4, h1: 1.6, a0: 6, a1: -6, fov0: 40, fov1: 40 }), [3.4]), 72)],
      [3.5, HH(insert([DOT_SP[0], 1.5, DOT_SP[2]], { dur: 3.5, dist0: 5.6, dist1: 5.2, h0: 1.4, h1: 1.5, a0: -6, a1: 6, fov0: 40, fov1: 40 }), 73)],
      [3.5, HH(crane([.2, 1.5, 0], { dur: 3.5, dist0: 6.5, dist1: 6.2, h0: 1.4, h1: 1.8, a0: 6, a1: -6, fov0: 42, fov1: 42 }), 74)]]);
    return Wd;
  }

  // ================================================================ ANSWER (20 s): slow crane; the clean smiling siddur with the Gemara OPEN and glowing beside it, the Torah badge white and whole, the small locked bubble on the far side; NO red cross, NO blot
  function answer(dur) {
    const Wd = mkWorld({}); const S = stage(Wd); Wd.heroes = [S.fr.g, S.bu.g];
    const lk = padlock(Wd);
    const glow = ring(Wd, [GEM[0], 1.45, GEM[2]], .8, 12, GOLD, .06);
    S.sc.root.visible = false;
    S.stones.forEach(b => b.scale.setScalar(.001));
    S.bk.set(BK, .001);
    S.gem.set(GEM, 1); S.gem.pages(1);
    Wd.occ = [S.fr.g, S.bu.g]; Wd.center = [-.3, 1.4]; Wd.ansD = 6.4;
    Wd.on(t => {
      S.fr.f.set(t, { smile: .9, talk: 0, look: [1, 0] });
      S.bu.set([-2.6, 1.2, BUB[2]], .45);
      S.bu.f.set(t, { smile: .2, talk: 0, look: [1, 0] });
      lk.set([-2.35, 1.0, .3], .45);
      glow.set(.6 + .3 * Math.sin(t * 2), t * .4);
    });
    Wd.camAns = cuts([[dur, HH(crane([0, 1.6, -1.0], { dur, dist0: 5.2, dist1: 4.8, h0: 1.0, h1: 2.2, a0: 6, a1: -6, fov0: 44, fov1: 42, ease: 'out' }), 25)]]);
    return Wd;
  }

  return { hook, scenes: [beat1, beat2, beat3, beat4, beat5, beat6], answer };
};

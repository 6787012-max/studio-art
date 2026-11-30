// halashon-28 story: "לא למהר לבזות" - even when the gold scale tips to guilt, one may conclude in his heart that the other did wrong, but must not hurry to disgrace him before others: a card "עשה שלא כדין" goes into the red heart box which closes its lid; the dark bubble "גנות" tries to dash out and a red cross stops it; the stones ד׳ ה׳ י׳ light up (right to left) before a closed gate while the book "חפץ חיים" opens its tabs; a padlock lands on the bubble anyway; the bubble shrinks back into the heart which locks.
// Talking objects only, NO people. Storyboard: storyboards_v29.md (B). COPY FROM halashon-27: same camera helpers, tags, faces, table set, scale.
window.STORY = function (K) {
  const { THREE, box, cyl, ball, mkWorld, cuts, handheld, punch, face, talkAmt, mark3d, shock, popE, ease, prog, lerp, texPlane, bill, FONT, fitText } = K;
  // whole-frame lift: every camera aims lower so the subject sits above the caption band
  const LIFT = .5;
  const lift = p => [p[0], p[1] - LIFT, p[2]];
  // every camera at most 6.5 from its target; anything further is pulled in and narrowed to 36 degrees so the heroes fill the frame
  const fit = o => { if (!o || o.dist0 === undefined) return o; if (o.dist0 <= 6.5 && o.dist1 <= 6.5) return o;
    return Object.assign({}, o, { dist0: Math.min(o.dist0, 6.5), dist1: Math.min(o.dist1, 6.5), fov0: 36, fov1: 36 }); };
  const pushIn = (p, o) => K.pushIn(lift(p), fit(o)), pullOut = (p, o) => K.pullOut(lift(p), fit(o)), truck = (p, o) => K.truck(lift(p), fit(o));
  const crane = (p, o) => K.crane(lift(p), fit(o)), insert = (p, o) => K.insert(lift(p), fit(o));
  const PI = Math.PI, sm = ease.sm, P = (a, b, t) => prog(t, a, b);
  const HH = (c, sd) => handheld(c, .03, sd);
  const L3 = (a, b, s) => [lerp(a[0], b[0], s), lerp(a[1], b[1], s), lerp(a[2], b[2], s)];
  const RED = 0xe03131, DARK = 0x2b2b33, WOOD = 0x8a5a33, CREAM = 0xf4f1ea, BLUE = 0x2f6fd6, DKG = 0x4a4a55;
  const GREEN = 0x2fbf5b, GOLD = 0xd9a441, SHUL = 0xf4ead0, ROOF = 0x6a3a20, PANEL_C = 0x9a9aa5;
  const STONE = 0xb8b0a0, BOOKC = 0x2f6b3a, ORANGE = 0xff8a3d;
  const TOP = .99, PZ = .2;                                     // table top; the front row (z)
  const SCX = .6, SCZ = -1.0;                                   // the gold scale, back of the table
  const SIDX = -1.6, SIDPOS = [SIDX, TOP + .4, PZ + .3];        // the siddur ("the friend"), beside the shul
  const SHX = -2.9, SHZ = PZ - .7, DOOR = [SHX, TOP + .4, PZ - .15]; // the little shul and its door
  const HEART = [2.3, TOP + .5, PZ - .2];                       // the red heart box ("in his heart")
  const BUB_REST = [-.4, 1.5, PZ + .1];                         // the dark bubble "גנות", resting
  const STOP = [-2.05, 1.65, PZ + .2];                          // where the bubble is stopped by the cross
  const GATE = [-2.9, TOP, PZ + .9];                            // the closed gate in front of the shul
  const STONES = [1.6, .4, -.8];                                // right to left: ד׳ ה׳ י׳ leading to the gate
  const BOOK = [0, TOP + .09, PZ - .6];                         // the book "חפץ חיים"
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
      const l = box(.2, TOP - .18, .2, WOOD); l.position.set(lx, (TOP - .18) / 2, lz); Wd.add(l);
    }
  }

  // ---------------------------------------------------------------- the little shul (box with a dome roof and a door on its front)
  function shul(Wd) {
    const g = new THREE.Group(); g.position.set(SHX, TOP, SHZ); Wd.add(g);
    const b = box(1.1, 1.0, .8, SHUL); b.position.y = .5; g.add(b);
    const r = cyl(0, .8, .5, ROOF); r.position.y = 1.25; g.add(r);
    const d = box(.3, .5, .06, DARK); d.position.set(0, .25, .43); g.add(d);
    return g;
  }

  // ---------------------------------------------------------------- the blue siddur with a face on its front ("the friend" - an object, never a person)
  function siddur(Wd, pos) {
    const g = new THREE.Group(); g.position.set(pos[0], pos[1], pos[2]); Wd.add(g);
    g.add(box(.7, .8, .22, BLUE));
    const f = face(Wd, { w: .5, parent: g, pos: [0, .08, .13], seed: 71 });
    return { g, f };
  }

  // ---------------------------------------------------------------- the red heart box with a face and a hinged lid ("in his heart"); lidK(1) = closed, lidK(0) = open
  function heart(Wd, pos) {
    const g = new THREE.Group(); g.position.set(pos[0], pos[1], pos[2]); Wd.add(g);
    const body = new THREE.Group(); g.add(body);
    const dia = box(.42, .42, .3, RED); dia.rotation.z = PI / 4; body.add(dia);
    [-1, 1].forEach(s => { const b = ball(.2, RED); b.position.set(s * .15, .14, 0); body.add(b); });
    const f = face(Wd, { w: .4, parent: body, pos: [0, -.04, .2], seed: 61 });
    const lid = new THREE.Group(); lid.position.set(0, .34, -.15); body.add(lid);
    const lm = box(.5, .05, .3, DKG); lm.position.z = .15; lid.add(lm);
    return { g, body, f, lidK(c) { lid.rotation.x = -1.2 * (1 - c); } };
  }

  // ---------------------------------------------------------------- the dark speech bubble with a face (label "גנות"); set(pos, scale) moves it
  function bubble(Wd) {
    const g = new THREE.Group(); g.position.set(BUB_REST[0], BUB_REST[1], BUB_REST[2]); Wd.add(g);
    g.add(ball(.5, DKG));
    const f = face(Wd, { w: .48, parent: g, pos: [0, .05, .48], seed: 81 });
    return { g, f, set(pos, s) { g.position.set(pos[0], pos[1], pos[2]); g.scale.setScalar(Math.max(.001, s)); } };
  }

  // ---------------------------------------------------------------- a golden padlock (body + shackle); set(pos, scale)
  function padlock(Wd) {
    const g = new THREE.Group(); g.scale.setScalar(.001); Wd.add(g);
    g.add(box(.26, .2, .12, GOLD));
    const sh = cyl(.07, .07, .16, DKG); sh.position.y = .16; g.add(sh);
    return { g, set(pos, s) { g.position.set(pos[0], pos[1], pos[2]); g.scale.setScalar(Math.max(.001, s)); } };
  }

  // ---------------------------------------------------------------- the gold scale: centre post with a face, beam, two pans; the weights are children of the pans so they tilt with them
  // R > 0 = left pan (חובה) goes down; R < 0 = right pan (זכות) goes down.
  function scale(Wd) {
    const S = new THREE.Group(); S.position.set(SCX, TOP, SCZ); Wd.add(S);
    const bs = box(1.0, .08, .55, WOOD); bs.position.y = .04; S.add(bs);
    const post = box(.1, 1.2, .1, WOOD); post.position.y = .64; S.add(post);
    const hg = new THREE.Group(); hg.position.y = .7; S.add(hg);
    hg.add(ball(.3, GOLD));
    const fh = face(Wd, { w: .42, parent: hg, pos: [0, .02, .28], seed: 91 });
    const beam = new THREE.Group(); beam.position.y = 1.25; S.add(beam);
    beam.add(box(1.5, .07, .07, DARK));
    const mkPan = x => { const p = new THREE.Group(); p.position.set(x, -.25, 0); beam.add(p);
      const s = cyl(.22, .16, .05, PANEL_C); p.add(s); const st = box(.02, .24, .02, DARK); st.position.set(0, .12, 0); p.add(st); return p; };
    const pL = mkPan(-.62), pR = mkPan(.62);
    const lblL = tag(Wd, 1.0, .35, 'חובה', ...TAG_BAD);
    const lblR = tag(Wd, 1.0, .35, 'זכות', ...TAG_GREEN);
    return { S, fh, pL, pR, set(t, R, bow) {
      beam.rotation.z = R; S.rotation.x = bow || 0;
      lblL.set([SCX - .62, 1.4, SCZ + .6], 1); lblR.set([SCX + .62, 1.4, SCZ + .6], 1);
    } };
  }

  // a weight that drops onto a pan (local to the pan, so it tilts with it)
  function weight(pan, w, h, d, col) { const m = box(w, h, d, col); m.userData.rest = .12 + h / 2; m.visible = false; pan.add(m); return m; }
  function drop(m, t, a, b) { const k = sm(P(a, b, t)); m.visible = k > .02; m.position.y = lerp(1.1, m.userData.rest, k); }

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

  // ---------------------------------------------------------------- the whole set (same objects in every beat)
  function stage(Wd, sidPos) {
    base(Wd);
    const shulG = shul(Wd);
    const sid = siddur(Wd, sidPos || SIDPOS);
    const sc = scale(Wd);
    const hr = heart(Wd, HEART);
    hr.lidK(1);
    const bu = bubble(Wd);
    return { shulG, sid, sc, hr, bu };
  }

  // ================================================================ HOOK (14 s): extreme close-up on the trembling bubble "גנות"; pulls out: the scale tipped to "חובה", the siddur beside the shul, the heart box behind; "?" above
  function hook(dur) {
    const Wd = mkWorld({}); const B = stage(Wd);
    const wR = weight(B.sc.pL, .22, .16, .22, RED);
    const qq = tag(Wd, .8, .8, '?', ...TAG_GOLD);
    Wd.qPos = [SIDX + .3, PZ + .6];
    Wd.occ = [B.sid.g, B.sc.S]; Wd.center = [-.6, 0];
    Wd.on(t => {
      B.sc.set(t, .3, 0);
      drop(wR, t, -1, -.5);
      const jit = Math.sin(t * 31) * .025;                       // the bubble trembles
      B.bu.set([BUB_REST[0] + jit, BUB_REST[1], BUB_REST[2]], 1);
      B.bu.f.set(t, { smile: -.5, talk: talkAmt(t, 15), look: [0, 1] });
      B.sid.f.set(t, { smile: 0, talk: talkAmt(t, 4), look: [1, 0] });
      B.sc.fh.set(t, { smile: -.3, talk: 0, look: [0, 1] });
      B.hr.lidK(0);
      B.hr.f.set(t, { smile: .2, talk: 0, look: [-1, 0] });
      qq.set([SIDX + .3, 2.1 + .05 * Math.sin(t * 1.7), PZ + .6], popE(P(1.4, 2.2, t)));
    });
    const w = [4, 3.5, 3.5, 3];
    Wd.cam = cuts([
      [w[0], HH(pullOut(BUB_REST, { dur: w[0], dist0: 1.3, dist1: 4.2, h0: .4, h1: 1.7, a0: 6, a1: -6, fov0: 36, fov1: 44 }), 51)],
      [w[1], HH(truck([-.6, 1.2, 0], { dur: w[1], dist0: 6.5, dist1: 6.2, h0: 1.8, h1: 2.0, a0: -6, a1: 6, fov0: 44, fov1: 44, shift: [.6, 0, 0] }), 52)],
      [w[2], HH(insert([SIDX, 1.4, PZ], { dur: w[2], dist0: 5.6, dist1: 5.2, h0: 1.3, h1: 1.4, a0: -6, a1: 6, fov0: 40, fov1: 40 }), 53)],
      [w[3], HH(crane([0, 1.4, PZ], { dur: w[3], dist0: 6.5, dist1: 6.2, h0: .8, h1: 2.0, a0: -6, a1: 6, fov0: 42, fov1: 40 }), 54)]]);
    return Wd;
  }

  // ================================================================ BEAT 1 (14 s): the red weight drops into "חובה" and the scale tips to guilt; the siddur looks down; tag "נוטה לחובה"
  function beat1(dur) {
    const Wd = mkWorld({}); const B = stage(Wd);
    const wR = weight(B.sc.pL, .22, .16, .22, RED);
    const tMain = tag(Wd, 2.4, .55, 'נוטה לחובה', ...TAG_BAD);
    Wd.occ = [B.sid.g, B.sc.S]; Wd.center = [-.4, 1.4];
    Wd.on(t => {
      drop(wR, t, 1.0, 1.8);
      const tip = sm(P(1.8, 2.8, t));
      B.sc.set(t, .3 * tip + .05 * Math.sin(t * 3.4) * (1 - tip), 0);
      B.sc.fh.set(t, { smile: -.2, talk: talkAmt(t, 7) * .5, look: [0, 1] });
      B.sid.f.set(t, { smile: -.3, talk: 0, look: [0, -1] });
      B.hr.lidK(0);
      B.hr.f.set(t, { smile: 0, talk: 0, look: [-1, 0] });
      B.bu.f.set(t, { smile: 0, talk: 0, look: [0, 1] });
      tMain.set([0, 2.35, PZ + .8], popE(P(.6, 1.4, t)));
    });
    Wd.cam = cuts([
      [3.5, HH(truck([-.4, 1.9, 0], { dur: 3.5, dist0: 6.5, dist1: 6.2, h0: 1.8, h1: 2.0, a0: -6, a1: 6, fov0: 44, fov1: 44, shift: [.6, 0, 0] }), 21)],
      [3.5, HH(punch(insert([SIDX, 1.5, PZ], { dur: 3.5, dist0: 5.6, dist1: 5.2, h0: 1.3, h1: 1.5, a0: 6, a1: -6, fov0: 40, fov1: 40 }), [2.2]), 22)],
      [3.5, HH(insert([SCX, 1.6, SCZ], { dur: 3.5, dist0: 5.6, dist1: 5.2, h0: 1.4, h1: 1.6, a0: -4, a1: 4, fov0: 40, fov1: 40 }), 23)],
      [3.5, HH(crane([0, 1.8, 0], { dur: 3.5, dist0: 6.5, dist1: 6.2, h0: .8, h1: 2.0, a0: 6, a1: -6, fov0: 42, fov1: 40 }), 24)]]);
    return Wd;
  }

  // ================================================================ BEAT 2 (14 s): the card "עשה שלא כדין" floats from the scale INTO the heart box; the heart closes its lid gently and nods; tag "בלבו"
  function beat2(dur) {
    const Wd = mkWorld({}); const B = stage(Wd);
    const wR = weight(B.sc.pL, .22, .16, .22, RED);
    const card = tag(Wd, 1.7, .45, 'עשה שלא כדין', ...TAG_NEU);
    const tM = tag(Wd, 1.3, .5, 'בלבו', ...TAG_GOLD);
    const CARD0 = [SCX - .62, 2.25, SCZ + .2], CARD1 = [HEART[0], HEART[1] + .55, PZ + .2];
    Wd.occ = [B.sid.g, B.sc.S, B.hr.g]; Wd.center = [.2, 1.4];
    B.hr.lidK(0);
    Wd.on(t => {
      drop(wR, t, -1, -.5);
      B.sc.set(t, .3, 0);
      const k = sm(P(.6, 2.8, t)), p = L3(CARD0, CARD1, k);
      const s = popE(P(.4, 1.0, t)) * (1 - sm(P(2.9, 3.5, t)));
      card.set([p[0], p[1] + .4 * Math.sin(Math.PI * k), p[2]], s);
      B.hr.lidK(sm(P(3.5, 4.5, t)));
      B.hr.g.rotation.x = .14 * Math.sin((t - 4.5) * 5) * (t > 4.5 ? 1 : 0);
      B.hr.f.set(t, { smile: .5 * sm(P(4.5, 5.0, t)), talk: .5 * talkAmt(t, 9), look: [0, 1] });
      B.sid.f.set(t, { smile: -.2, talk: 0, look: [0, -1] });
      B.sc.fh.set(t, { smile: -.2, talk: talkAmt(t, 6) * .4, look: [0, 1] });
      B.bu.f.set(t, { smile: 0, talk: 0, look: [1, 0] });
      tM.set([HEART[0], 2.35, PZ + .6], popE(P(4.6, 5.2, t)));
    });
    Wd.cam = cuts([
      [3.5, HH(truck([.2, 1.7, 0], { dur: 3.5, dist0: 6.5, dist1: 6.2, h0: 1.8, h1: 2.0, a0: -6, a1: 6, fov0: 44, fov1: 44, shift: [.6, 0, 0] }), 31)],
      [3.5, HH(punch(insert([HEART[0], 1.6, PZ], { dur: 3.5, dist0: 5.6, dist1: 5.2, h0: 1.3, h1: 1.5, a0: 6, a1: -6, fov0: 40, fov1: 40 }), [4.6]), 32)],
      [3.5, HH(insert([SCX, 1.8, SCZ], { dur: 3.5, dist0: 5.8, dist1: 5.4, h0: 1.5, h1: 1.6, a0: -6, a1: 6, fov0: 40, fov1: 40 }), 33)],
      [3.5, HH(crane([.8, 1.5, 0], { dur: 3.5, dist0: 6.5, dist1: 6.2, h0: .8, h1: 2.0, a0: 6, a1: -6, fov0: 42, fov1: 40 }), 34)]]);
    return Wd;
  }

  // ================================================================ BEAT 3 (14 s, bad): the bubble "גנות" dashes toward the shul with speed streaks; a red cross + shock stop it mid-air; the heart is alarmed; label under the cross "למהר"; tag "אין למהר"
  function beat3(dur) {
    const Wd = mkWorld({}); const B = stage(Wd);
    const streaks = [0, 1, 2].map(() => { const s = box(.6, .04, .04, DKG); s.scale.setScalar(.001); Wd.add(s); return s; });
    const tGn = tag(Wd, 1.3, .45, 'גנות', ...TAG_BAD);
    const ck = mark3d(Wd, 'cross', 1.0), sk = shock(Wd, 0xff7a7a);
    const lbl = tag(Wd, 1.3, .45, 'למהר', ...TAG_BAD);
    const tM = tag(Wd, 2.2, .5, 'אין למהר', ...TAG_BAD);
    const CR = [STOP[0], 2.5, PZ + .6];
    Wd.occ = [B.sid.g, B.sc.S]; Wd.center = [-.8, 1.5];
    Wd.on(t => {
      B.sc.set(t, .3, 0);
      const fl = sm(P(.6, 1.8, t));
      const jit = t > 2.2 ? Math.sin(t * 40) * .03 : 0;                  // stopped mid-air, still shaking
      const bp = L3(BUB_REST, STOP, fl);
      B.bu.set([bp[0], bp[1] + jit, bp[2]], 1);
      B.bu.f.set(t, { smile: -.6, talk: talkAmt(t, 15), surprise: sm(P(2.2, 2.8, t)), look: [-1, 0] });
      const sf = (1 - sm(P(2.6, 3.2, t))) * sm(P(.5, 1.0, t));
      streaks.forEach((s, k) => { s.position.set(bp[0] + .55 + .15 * k, bp[1] - .15 + .15 * k, bp[2] - .1); s.scale.setScalar(Math.max(.001, sf)); });
      tGn.set([bp[0], bp[1] + .8, bp[2] + .3], 1 - sm(P(2.6, 3.2, t)));
      ck.set(CR, popE(P(2.2, 2.9, t)) * .9, .05 * Math.sin(t * 4) * (t > 3 ? 1 : 0));
      sk.set([CR[0], CR[1], CR[2] - .2], P(2.2, 2.9, t), 1.4);
      lbl.set([STOP[0], 1.95, PZ + .9], popE(P(2.6, 3.2, t)));
      B.hr.lidK(0);
      B.hr.f.set(t, { smile: -.6, talk: 0, surprise: sm(P(2.2, 2.8, t)), look: [-1, 0] });
      B.sid.f.set(t, { smile: -.2, talk: 0, look: [-1, 0] });
      tM.set([t < 7 ? -.5 : .5, 2.35, PZ + .9], popE(P(.6, 1.4, t)) * .78);
    });
    Wd.cam = cuts([
      [3.5, HH(truck([-.8, 1.8, 0], { dur: 3.5, dist0: 6.5, dist1: 6.2, h0: 1.8, h1: 2.0, a0: -6, a1: 6, fov0: 44, fov1: 44, shift: [.6, 0, 0] }), 41)],
      [3.5, HH(punch(insert([STOP[0], 1.8, PZ], { dur: 3.5, dist0: 5.6, dist1: 5.2, h0: 1.4, h1: 1.6, a0: 6, a1: -6, fov0: 40, fov1: 40 }), [2.6]), 42)],
      [3.5, HH(insert([HEART[0], 1.6, PZ], { dur: 3.5, dist0: 5.8, dist1: 5.4, h0: 1.3, h1: 1.4, a0: -6, a1: 6, fov0: 40, fov1: 40 }), 43)],
      [3.5, HH(crane([-.4, 1.6, 0], { dur: 3.5, dist0: 6.5, dist1: 6.2, h0: .8, h1: 2.0, a0: 6, a1: -6, fov0: 42, fov1: 40 }), 44)]]);
    return Wd;
  }

  // ---------------------------------------------------------------- the closed gate in front of the shul (two posts and a bar)
  function gate(Wd) {
    const g = new THREE.Group(); g.position.set(GATE[0], GATE[1], GATE[2]); Wd.add(g);
    [-.3, .3].forEach(x => { const p = box(.08, .75, .08, DKG); p.position.set(x, .375, 0); g.add(p); });
    const bar = box(.7, .08, .08, DKG); bar.position.set(0, .6, 0); g.add(bar);
    return g;
  }

  // ================================================================ BEAT 4 (16 s, good): three stepping stones ד׳ ה׳ י׳ appear right to left before the closed gate; the book "חפץ חיים" opens its tabs "כלל ד", "כלל ה", "כלל י"; each stone lights only when checked; the gate stays closed; orange pulse; caption "כל הפרטים"
  function beat4(dur) {
    const Wd = mkWorld({}); const B = stage(Wd);
    gate(Wd);
    const labels = ['ד׳', 'ה׳', 'י׳'];
    const stones = STONES.map(x => { const s = cyl(.2, .2, .08, STONE); s.position.set(x, TOP + .04, PZ + 1.0); s.scale.setScalar(.001); Wd.add(s); return s; });
    const glows = STONES.map(x => { const gl = cyl(.3, .3, .02, GOLD); gl.position.set(x, TOP + .12, PZ + 1.0); gl.scale.setScalar(.001); Wd.add(gl); return gl; });
    const stoneTags = labels.map((l, k) => tag(Wd, .4, .28, l, ...TAG_NEU));
    // the book with its three tabs
    const book = new THREE.Group(); book.position.set(BOOK[0], BOOK[1], BOOK[2]); Wd.add(book);
    book.add(box(1.0, .1, .7, BOOKC));
    const pgL = new THREE.Group(); pgL.position.set(0, .06, 0); book.add(pgL);
    const pl = box(.44, .05, .62, CREAM); pl.position.x = -.22; pgL.add(pl);
    const pgR = new THREE.Group(); pgR.position.set(0, .06, 0); book.add(pgR);
    const pr = box(.44, .05, .62, CREAM); pr.position.x = .22; pgR.add(pr);
    const tabC = [0xd64545, 0x3f7fd6, 0xe0a030];
    const tabs = tabC.map((c, k) => { const tb = box(.14, .05, .16, c); tb.position.set(.52, .08, -.2 + k * .2); tb.scale.setScalar(.001); book.add(tb); return tb; });
    const tabTags = ['כלל ד', 'כלל ה', 'כלל י'].map(l => tag(Wd, .6, .24, l, ...TAG_GOLD));
    const bookTag = tag(Wd, 1.2, .34, 'חפץ חיים', ...TAG_GOLD);
    const pulse = ring(Wd, [GATE[0], 1.25, GATE[2]], .6, 10, ORANGE, .05);
    const tM = tag(Wd, 2.0, .5, 'כל הפרטים', ...TAG_GREEN);
    Wd.occ = [B.sid.g, B.sc.S]; Wd.center = [.2, 1.4];
    Wd.on(t => {
      B.sc.set(t, .15, 0);
      stones.forEach((s, k) => { const a = sm(P(.4 + k * .8, 1.2 + k * .8, t)); s.scale.setScalar(Math.max(.001, a));
        s.position.y = TOP + .04 + (1 - a) * .3 * 0;
        glows[k].scale.setScalar(Math.max(.001, sm(P(2.0 + k * .9, 2.6 + k * .9, t)))); });
      stones.forEach((s, k) => { stoneTags[k].set([STONES[k], 1.42, PZ + 1.0], popE(P(.6 + k * .8, 1.4 + k * .8, t))); });
      pgL.rotation.z = -.5 * sm(P(.2, 1.6, t)); pgR.rotation.z = .5 * sm(P(.2, 1.6, t));
      tabs.forEach((tb, k) => tb.scale.setScalar(Math.max(.001, popE(P(.8 + k * .5, 1.4 + k * .5, t)))));
      tabTags.forEach((tg, k) => tg.set([1.05, 1.45 + k * .38, PZ - .6], popE(P(1.4 + k * .5, 2.0 + k * .5, t))));
      bookTag.set([-.7, 2.05, PZ - .6], popE(P(.4, 1.2, t)));
      pulse.set(Math.max(.001, .25 + .2 * Math.abs(Math.sin(t * 4))) * sm(P(3.4, 3.8, t)), 0);
      B.hr.lidK(1);
      B.hr.f.set(t, { smile: .3, talk: 0, look: [1, 0] });
      B.sid.f.set(t, { smile: .3, talk: talkAmt(t, 6) * .3, look: [1, 0] });
      B.sc.fh.set(t, { smile: .2, talk: 0, look: [1, 0] });
      tM.set([.2, 2.4, PZ + 1.1], popE(P(.6, 1.4, t)));
    });
    Wd.cam = cuts([
      [4, HH(truck([.2, 1.7, 0], { dur: 4, dist0: 6.5, dist1: 6.2, h0: 1.8, h1: 2.0, a0: -6, a1: 6, fov0: 44, fov1: 44, shift: [.6, 0, 0] }), 45)],
      [4, HH(punch(insert([BOOK[0], 1.6, PZ - .6], { dur: 4, dist0: 5.6, dist1: 5.2, h0: 1.4, h1: 1.5, a0: -6, a1: 6, fov0: 40, fov1: 40 }), [1.6]), 46)],
      [4, HH(insert([STONES[2], 1.6, PZ + 1.0], { dur: 4, dist0: 6.0, dist1: 5.6, h0: 1.5, h1: 1.6, a0: 6, a1: -6, fov0: 40, fov1: 40 }), 47)],
      [4, HH(crane([-.6, 1.5, 0], { dur: 4, dist0: 6.5, dist1: 6.2, h0: .8, h1: 2.0, a0: -6, a1: 6, fov0: 42, fov1: 40 }), 48)]]);
    return Wd;
  }

  // ================================================================ BEAT 5 (14 s, bad): the scale stays tipped to "חובה"; a padlock drops onto the bubble anyway and clicks; red cross; label "לבזות"; tag "אסור לבזות"
  function beat5(dur) {
    const Wd = mkWorld({}); const B = stage(Wd);
    const wR = weight(B.sc.pL, .22, .16, .22, RED);
    const lk = padlock(Wd);
    const ck = mark3d(Wd, 'cross', 1.0), sk = shock(Wd, 0xff7a7a);
    const lbl = tag(Wd, 1.3, .45, 'לבזות', ...TAG_BAD);
    const tM = tag(Wd, 2.6, .5, 'אסור לבזות', ...TAG_BAD);
    const CR = [-.4, 2.55, PZ + .6];
    Wd.occ = [B.sid.g, B.sc.S]; Wd.center = [-.4, 1.6];
    Wd.on(t => {
      drop(wR, t, -1, -.5);
      B.sc.set(t, .3, 0);
      const land = sm(P(1.0, 2.0, t));
      const lockY = lerp(3.0, BUB_REST[1] + .42, land);
      lk.set([BUB_REST[0], lockY, BUB_REST[2]], popE(P(.2, 1.0, t)));
      const shake = t > 2.0 ? Math.sin(t * 30) * .02 : 0;
      B.bu.set([BUB_REST[0] + shake, BUB_REST[1], BUB_REST[2]], 1);
      B.bu.f.set(t, { smile: -.4, talk: talkAmt(t, 15) * .5, surprise: sm(P(2.2, 2.8, t)), look: [1, 0] });
      ck.set(CR, popE(P(2.6, 3.2, t)) * .9, .05 * Math.sin(t * 4) * (t > 3.4 ? 1 : 0));
      sk.set([CR[0], CR[1], CR[2] - .2], P(2.6, 3.2, t), 1.4);
      lbl.set([-.4, 1.95, PZ + .9], popE(P(2.8, 3.4, t)));
      B.hr.lidK(1);
      B.hr.f.set(t, { smile: -.2, talk: 0, look: [-1, 0] });
      B.sc.fh.set(t, { smile: -.4, talk: talkAmt(t, 12) * .4, look: [0, 1] });
      B.sid.f.set(t, { smile: -.2, talk: 0, look: [-1, 0] });
      tM.set([0, 2.4, PZ + .9], popE(P(.6, 1.4, t)));
    });
    Wd.cam = cuts([
      [3.5, HH(truck([-.4, 1.8, 0], { dur: 3.5, dist0: 6.5, dist1: 6.2, h0: 1.8, h1: 2.0, a0: -6, a1: 6, fov0: 44, fov1: 44, shift: [.6, 0, 0] }), 61)],
      [3.5, HH(punch(insert([BUB_REST[0], 1.9, PZ], { dur: 3.5, dist0: 5.6, dist1: 5.2, h0: 1.4, h1: 1.6, a0: 6, a1: -6, fov0: 40, fov1: 40 }), [2.8]), 62)],
      [3.5, HH(insert([SCX, 1.7, SCZ], { dur: 3.5, dist0: 5.6, dist1: 5.2, h0: 1.4, h1: 1.5, a0: -6, a1: 6, fov0: 40, fov1: 40 }), 63)],
      [3.5, HH(crane([-.8, 1.7, 0], { dur: 3.5, dist0: 6.5, dist1: 6.2, h0: 1.4, h1: 1.8, a0: 6, a1: -6, fov0: 42, fov1: 42 }), 64)]]);
    return Wd;
  }

  // ================================================================ BEAT 6 (14 s): the shul glows (between man and G-d); the bubble flies back and shrinks into the heart box, whose lid closes and which locks; tag "בוודאי לא"
  function beat6(dur) {
    const Wd = mkWorld({}); const B = stage(Wd);
    const lk = padlock(Wd), lkH = padlock(Wd);
    const glow = ring(Wd, [SHX, 1.2, SHZ + .5], .75, 12, GOLD, .06);
    const tGn = tag(Wd, 1.3, .45, 'גנות', ...TAG_BAD);
    const tM = tag(Wd, 2.4, .5, 'בוודאי לא', ...TAG_GREEN);
    const HEART_IN = [HEART[0], HEART[1], PZ - .1];
    Wd.occ = [B.sid.g, B.sc.S, B.hr.g]; Wd.center = [0, 1.5];
    Wd.on(t => {
      B.sc.set(t, .3 * (1 - sm(P(0, 1.0, t))), 0);
      const fl = sm(P(.6, 2.6, t));
      const bp = L3(BUB_REST, HEART_IN, fl);
      const bs = Math.max(.001, 1 - sm(P(1.8, 2.8, t)));
      B.bu.set([bp[0], bp[1], bp[2]], bs);
      B.bu.f.set(t, { smile: -.3, talk: talkAmt(t, 15) * .5, look: [1, 0] });
      lk.set([bp[0], bp[1] + .42 * bs, bp[2]], bs * (1 - sm(P(1.6, 2.2, t))));
      tGn.set([bp[0], bp[1] + .7, bp[2] + .3], 1 - sm(P(2.2, 2.8, t)));
      glow.set(popE(P(.2, 1.2, t)), t * .5);
      B.hr.lidK(sm(P(3.0, 3.6, t)));
      lkH.set([HEART[0], HEART[1] + .5, PZ - .1], popE(P(3.4, 4.0, t)));
      B.hr.f.set(t, { smile: .6 * sm(P(3.6, 4.4, t)), talk: talkAmt(t, 9) * .4, look: [0, 1] });
      B.sid.f.set(t, { smile: .4, talk: 0, look: [0, 1] });
      B.sc.fh.set(t, { smile: .3, talk: 0, look: [0, 1] });
      tM.set([.8, 2.4, PZ + .9], popE(P(.6, 1.4, t)) * .8);
    });
    Wd.cam = cuts([
      [3.5, HH(truck([0, 1.8, 0], { dur: 3.5, dist0: 6.5, dist1: 6.2, h0: 1.8, h1: 2.0, a0: -6, a1: 6, fov0: 44, fov1: 44, shift: [.6, 0, 0] }), 71)],
      [3.5, HH(punch(insert([HEART[0], 1.7, PZ], { dur: 3.5, dist0: 5.6, dist1: 5.2, h0: 1.4, h1: 1.6, a0: 6, a1: -6, fov0: 40, fov1: 40 }), [3.4]), 72)],
      [3.5, HH(insert([SHX + .3, 1.5, SHZ], { dur: 3.5, dist0: 5.6, dist1: 5.2, h0: 1.4, h1: 1.5, a0: -6, a1: 6, fov0: 40, fov1: 40 }), 73)],
      [3.5, HH(crane([-.4, 1.6, 0], { dur: 3.5, dist0: 6.5, dist1: 6.2, h0: 1.4, h1: 1.8, a0: 6, a1: -6, fov0: 42, fov1: 42 }), 74)]]);
    return Wd;
  }

  // ================================================================ ANSWER (20 s): slow crane; the heart box closed and calm with a small smile on one side; the scale at the other side; the bubble small and locked on the left; NO red cross
  function answer(dur) {
    const Wd = mkWorld({}); const B = stage(Wd, [-1.2, TOP + .4, PZ + .3]);
    const lk = padlock(Wd);
    Wd.occ = [B.sid.g, B.sc.S, B.hr.g]; Wd.center = [0, 1.4]; Wd.ansD = 6.4;
    Wd.on(t => {
      B.sc.set(t, 0, 0);
      B.sc.fh.set(t, { smile: 1, talk: 0, look: [0, 0] });
      B.hr.lidK(1);
      B.hr.f.set(t, { smile: .6, talk: 0, look: [0, 0] });
      B.sid.f.set(t, { smile: .8, talk: 0, look: [1, 0] });
      B.bu.set([-2.6, 1.15, PZ + .2], .45);
      B.bu.f.set(t, { smile: .2, talk: 0, look: [1, 0] });
      lk.set([-2.6, 1.37, PZ + .2], .45);
    });
    Wd.camAns = cuts([[dur, HH(crane([0, 1.6, -1.0], { dur, dist0: 5.2, dist1: 4.8, h0: 1.0, h1: 2.2, a0: 6, a1: -6, fov0: 44, fov1: 42, ease: 'out' }), 25)]]);
    return Wd;
  }

  return { hook, scenes: [beat1, beat2, beat3, beat4, beat5, beat6], answer };
};

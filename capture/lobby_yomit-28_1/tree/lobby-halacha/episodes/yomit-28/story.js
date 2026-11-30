// yomit-28 story: "להכין בגדים לתשעת הימים" (halacha yomit 28). Storyboard A in storyboards_v29.md.
// Adapted from episodes/yomit-27/story.js (room, tags, faces, camera helpers kept; props and beats new).
// NO people, NO figures. Heroes: a WHITE SHIRT on a hanger (flat garment shape on a rail, face on the chest)
// and a round WASHING MACHINE with a face. Props: two shirts on the rail, a wall calendar that flips to
// "ראש חודש אב", a 9-segment strip "תשעת הימים" (right to left), sparkles, two clocks, a padlock, "הוכן" badges.
// Everything is a function of local time t.
window.STORY = function (K) {
  const { THREE, box, cyl, ball, mkWorld, cuts, pullOut, truck, pushIn, orbitShot, crane, insert, handheld, punch, face, talkAmt,
          mark3d, shock, popE, ease, prog, clamp, lerp, texPlane, bill, fitText, FONT } = K;
  const HH = (c, sd) => handheld(c, .03, sd);
  const sm = ease.sm, P = (a, b, t) => prog(t, a, b), PI = Math.PI;
  const FB = { talk: 0, smile: .3, look: [0, 0], surprise: 0, open: 1 };
  const F = (f, t, o) => f.set(t, Object.assign({}, FB, o));
  const C4 = (dur, a, b, c, d) => cuts([[dur * .25, a], [dur * .25, b], [dur * .25, c], [dur * .25, d]]);

  // ---------------------------------------------------------------- positions (metres; back wall at z=-2.4, camera on +z)
  const WMX = -.55, WMZ = -.5;                          // washing machine on the floor
  const RAIL_Y = 1.9, RAIL_Z = -1.3;                    // clothes rail
  const HERO = [.25, RAIL_Y, RAIL_Z];                   // hero shirt hook point
  const HF = [HERO[0], 1.42, -1.2];                     // hero shirt face (close-up target)
  const WMT = [WMX, .6, WMZ];                           // washing machine target
  const WIDE = [0, 1.3, -.8];
  const CLK1 = [1.4, 1.0, -2.2], CLK2 = [-1.55, 1.0, -2.2];   // clocks on the back wall
  const CAL = [1.2, 2.1, -2.27];                        // wall calendar, right back
  const SEG0 = 1.5, SEG_DX = -.375, STRIP_Y = 1.5, STRIP_Z = -2.22;   // strip: segment 0 is on the RIGHT
  const TAG_Y = 2.25;                                   // beat tags stay between y 1.0 and 2.5
  const CLR_FLOOR = 0xb98a5a;
  const BLUEP = ['#dbe9ff', '#14408f', '#2f6ad0'];
  const GREENP = ['#e4f8e6', '#1f6a2a', '#3f9a4a'];
  const GREYP = ['#ececec', '#4a4a4a', '#9a9a9a'];
  const REDP = ['#ffe3e3', '#8a1a1a', '#d33b3b'];
  const GOLDP = ['#fff3c4', '#7a5200', '#d4a017'];

  // ---------------------------------------------------------------- tags (same helpers as yomit-27)
  function bb(Wd, w, h, draw, cw) {
    const m = texPlane(w, h, draw, { cw: cw || 512, ro: 9 }), g = new THREE.Group(), inner = new THREE.Group();
    inner.add(m); g.add(inner); g.visible = false; Wd.add(g); bill(Wd, g);
    return { g, m, set(pos, s, rz, a) { g.visible = s > .01 && (a === undefined || a > .01); if (!g.visible) return;
      g.position.set(pos[0], pos[1], pos[2]); inner.scale.setScalar(s * .8); inner.rotation.z = rz || 0; m.material.opacity = a === undefined ? 1 : a; } };
  }
  const drawTag = (text, bg, fg, border) => (c, W2, H) => {
    c.fillStyle = bg; c.beginPath(); c.roundRect(W2 * .03, H * .06, W2 * .94, H * .88, H * .3); c.fill();
    c.lineWidth = H * .07; c.strokeStyle = border; c.stroke();
    c.direction = 'rtl'; c.textAlign = 'center'; c.textBaseline = 'middle';
    const f = fitText(c, text, { maxW: W2 * .86, maxLines: 1, max: H * .62, min: H * .2, lh: 1.1 });
    c.font = `700 ${f.size}px ${FONT}`; c.fillStyle = fg; c.fillText(f.lines[0] || '', W2 / 2, H * .54);
  };
  const T2 = (Wd, w, text, pal, h) => bb(Wd, w, h || .42, drawTag(text, pal[0], pal[1], pal[2]));

  // the calendar pages: a plain page with one word (the flip swaps "תמוז" for "ראש חודש אב")
  const drawPage = (txt, bg, fg) => (c, W, H) => {
    c.fillStyle = bg; c.fillRect(0, 0, W, H);
    c.lineWidth = H * .05; c.strokeStyle = '#8a5a2a'; c.strokeRect(H * .03, H * .03, W - H * .06, H * .94);
    c.direction = 'rtl'; c.textAlign = 'center'; c.textBaseline = 'middle';
    const f = fitText(c, txt, { maxW: W * .9, maxLines: 1, max: H * .42, min: H * .2, lh: 1.1 });
    c.font = `700 ${f.size}px ${FONT}`; c.fillStyle = fg; c.fillText(f.lines[0] || txt, W / 2, H * .55);
  };

  // sparkles around a centre c (radius r); they pop in at a0 and fade from a1 on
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

  // the strip: amber segments light (times A) and green segments light (times G), each right to left
  function stripSet(Y, t, A, G) {
    Y.seg.forEach((S, i) => {
      S.amb.visible = A ? t > A[i] : false; S.grn.visible = G ? t > G[i] : false;
      S.dim.visible = !(S.amb.visible || S.grn.visible);
    });
  }

  // a clock: a disc, a hand and an arc of 10 small balls; setArc shows k (0..1) of n arc balls and turns the hand
  function makeClock(Wd, pos) {
    const g = new THREE.Group(); g.position.set(pos[0], pos[1], pos[2]); Wd.add(g);
    const rim = cyl(.3, .3, .03, 0x6a4a2a); rim.rotation.x = PI / 2; g.add(rim);
    const disc = cyl(.28, .28, .04, 0xfffbf0); disc.rotation.x = PI / 2; disc.position.z = .02; g.add(disc);
    const hp = new THREE.Group(); hp.position.z = .05; g.add(hp);
    const hand = box(.035, .22, .03, 0x2a2a30); hand.position.y = .11; hp.add(hand);
    const arc = Array.from({ length: 10 }, (_, i) => { const b = ball(.035, 0xff8a1a); b.visible = false; g.add(b);
      const th = PI / 2 - i * .26; b.position.set(Math.cos(th) * .4, Math.sin(th) * .4, .06); return b; });
    return { g, hp, arc };
  }
  function setArc(C, k, n) {
    const kk = clamp(k, 0, 1), cnt = Math.round(kk * n);
    C.arc.forEach((b, i) => { b.visible = i < cnt; });
    C.hp.rotation.z = -kk * 2.4;
  }

  // a shirt on a hanger: a flat garment shape (no body inside), a hook at the top; optional face on the chest and a "הוכן" badge
  function makeShirt(Wd, col, pos, seed) {
    const g = new THREE.Group(); g.position.set(pos[0], pos[1], pos[2]); Wd.add(g);
    const hook = box(.3, .03, .03, 0x9a8a6a); hook.position.y = .03; g.add(hook);
    const sh = box(.56, .1, .07, col); sh.position.y = -.05; g.add(sh);
    const tor = box(.46, .66, .07, col); tor.position.y = -.38; g.add(tor);
    [-1, 1].forEach(s => { const sl = box(.15, .42, .07, col); sl.position.set(s * .33, -.2, 0); sl.rotation.z = -s * .25; g.add(sl); });
    const cl = box(.14, .05, .075, 0xdddddd); cl.position.y = -.02; g.add(cl);
    const badge = texPlane(.36, .17, drawTag('הוכן', '#e4f8e6', '#1f6a2a', '#3f9a4a'), { cw: 256 });
    badge.position.set(-.1, -.62, .05); badge.visible = false; g.add(badge);
    const f = seed ? face(Wd, { w: .3, parent: g, pos: [0, -.36, .05], seed }) : null;
    return { g, f, badge, base: [pos[0], pos[1], pos[2]] };
  }

  // the washing machine: a box with a round glass door, a top panel, a face above the door and a padlock beside it
  function makeWM(Wd) {
    const g = new THREE.Group(); g.position.set(WMX, 0, WMZ); Wd.add(g);
    const body = box(.95, .95, .6, 0xf2f4f7); body.position.y = .475; g.add(body);
    const top = box(.97, .07, .62, 0x9aa6b8); top.position.y = .985; g.add(top);
    const frame = cyl(.25, .25, .03, 0xc8ccd4); frame.rotation.x = PI / 2; frame.position.set(0, .36, .31); g.add(frame);
    const door = new THREE.Group(); door.position.set(0, .36, .34); g.add(door);
    const glass = cyl(.21, .21, .03, 0x7fb6e6); glass.rotation.x = PI / 2; door.add(glass);
    const lock = new THREE.Group(); lock.position.set(.3, .2, .34); g.add(lock);
    const lb = box(.13, .11, .05, 0xd4a017); lock.add(lb);
    const shk = cyl(.035, .035, .08, 0xb0b0b0); shk.position.y = .09; lock.add(shk);
    const f = face(Wd, { w: .34, parent: g, pos: [0, .8, .31], seed: 9 });
    return { g, door, lock, f };
  }

  // the room: back wall, floor, rug, the calendar, the strip, the clocks, the rail with three shirts, the machine
  function room(Wd) {
    const back = box(12, 6, .2, 0xf3e3c8); back.position.set(0, 2.5, -2.4); Wd.add(back);
    const floor = box(12, .1, 10, CLR_FLOOR); floor.position.set(0, -.05, -1.2); Wd.add(floor);
    const rug = box(3.2, .02, 2.2, 0xd9b38c); rug.position.set(0, .01, -.6); Wd.add(rug);

    const rail = cyl(.025, .025, 3.6, 0x8a8a90); rail.rotation.z = PI / 2; rail.position.set(.4, RAIL_Y, RAIL_Z - .05); Wd.add(rail);
    const sh1 = makeShirt(Wd, 0xf7f7f2, HERO, 5);
    const sh2 = makeShirt(Wd, 0x9cc7ef, [1.2, RAIL_Y, RAIL_Z - .1]);
    const sh3 = makeShirt(Wd, 0xf1e3c2, [1.85, RAIL_Y, RAIL_Z - .1]);

    const calA = texPlane(1.0, .6, drawPage('תמוז', '#fffdf4', '#5a3a20'), { cw: 512 }); calA.position.set(CAL[0], CAL[1], CAL[2]); Wd.add(calA);
    const calB = texPlane(1.0, .6, drawPage('ראש חודש אב', '#fff3dc', '#8a1a1a'), { cw: 512 }); calB.position.set(CAL[0], CAL[1], CAL[2] + .01); Wd.add(calB);
    calB.scale.y = .001;

    const sBack = box(3.5, .34, .04, 0xf6e6c0); sBack.position.set(0, STRIP_Y, STRIP_Z - .02); Wd.add(sBack);
    const sLab = texPlane(1.6, .3, drawTag('תשעת הימים', '#f6e6c0', '#5a3010', '#b8862a'), { cw: 512 });
    sLab.position.set(0, 1.85, STRIP_Z + .02); Wd.add(sLab);
    const seg = Array.from({ length: 9 }, (_, i) => {
      const x = SEG0 + i * SEG_DX;
      const mk = (col, vis) => { const b = box(.3, .22, .05, col); b.position.set(x, STRIP_Y, STRIP_Z); b.visible = vis; Wd.add(b); return b; };
      return { dim: mk(0xcfc8b8, true), amb: mk(0xffc53a, false), grn: mk(0x3fbf5b, false) };
    });
    const mark = box(.24, .2, .05, 0x3f7ad0); mark.position.set(SEG0 - SEG_DX, STRIP_Y, STRIP_Z); mark.visible = false; Wd.add(mark);

    const clk1 = makeClock(Wd, CLK1), clk2 = makeClock(Wd, CLK2);
    clk1.g.visible = false; clk2.g.visible = false;
    const wm = makeWM(Wd);
    return { sh: [sh1, sh2, sh3], calA, calB, seg, mark, clk1, clk2, wm, rail };
  }

  // the stack of shirts 2 and 3 behind the hero shirt (beat 5 onwards)
  const STACK = [[.35, RAIL_Y - .1, RAIL_Z - .18], [.15, RAIL_Y - .2, RAIL_Z - .36]];
  function stackShirts(Y, t, k) {
    [1, 2].forEach((j, n) => {
      const b = Y.sh[j].base, s = STACK[n];
      Y.sh[j].g.position.set(lerp(b[0], s[0], k), lerp(b[1], s[1], k), lerp(b[2], s[2], k));
      Y.sh[j].g.rotation.z = .05 * Math.sin(t * 4) * k;
    });
  }
  // a set-up for the stack (for beats after beat 5 and the answer): the shirts already on the stack
  function stackDone(Y) { [1, 2].forEach((j, n) => { const s = STACK[n]; Y.sh[j].g.position.set(s[0], s[1], s[2]); }); }

  // ================================================================ HOOK 0-14: extreme close-up on the hero shirt face, pull out; the machine, the calendar and the strip behind; "?" above
  function hook(dur) {
    const Wd = mkWorld({}); const Y = room(Wd);
    const sp = sparks(Wd, [HERO[0], 1.45, -1.0], .4);
    Wd.on(t => {
      F(Y.sh[0].f, t, { smile: t > 6 ? .5 : .2, look: [0, .2], talk: t > 1 ? .5 * talkAmt(t, 61) : 0 });
      F(Y.wm.f, t, { smile: .2, look: [.3, .2], talk: t > 9 ? .4 * talkAmt(t, 62) : 0 });
      sparkUp(sp, t, 2);
      Y.sh[0].g.rotation.z = .03 * Math.sin(t * 1.5);
    });
    Wd.occ = []; Wd.center = [HERO[0], 1.3]; Wd.qPos = [HERO[0] - .2, -1.0];
    Wd.cam = C4(dur,
      HH(pullOut(HF, { dur: dur * .25, dist0: 1.3, dist1: 2.2, h0: 1.25, h1: 1.3, a0: 4, a1: -4, fov0: 34, fov1: 36 }), 41),
      HH(pullOut(WIDE, { dur: dur * .25, dist0: 3.0, dist1: 3.2, h0: 1.1, h1: 1.4, a0: -4, a1: 6, fov0: 38, fov1: 42 }), 42),
      HH(truck([-.4, 1.1, -.4], { dur: dur * .25, dist0: 3.2, dist1: 3.0, h0: 1.2, h1: 1.3, a0: -8, a1: 8, fov0: 44, fov1: 44 }), 43),
      HH(punch(pushIn(WMT, { dur: dur * .25, dist0: 2.6, dist1: 2.3, h0: 1.0, h1: 1.1, a0: -6, a1: 6, fov0: 40, fov1: 38 }), [dur * .25 * .6]), 44));
    return Wd;
  }

  // ---------------------------------------------------------------- BEAT 1 (14, bad): the calendar flips to "ראש חודש אב"; the machine door shuts and a padlock clicks on; the machine looks sad; tag "אין מכבסים"
  function s1(dur) {
    const Wd = mkWorld({}); const Y = room(Wd);
    const TG = T2(Wd, 2.0, 'אין מכבסים', REDP, .42);
    Wd.on(t => {
      const th = PI / 2 * sm(P(1, 3.5, t));
      Y.calA.scale.y = Math.max(.01, Math.cos(th));
      Y.calB.scale.y = Math.max(.01, Math.sin(th));
      Y.wm.door.position.z = lerp(.44, .34, sm(P(1, 3, t)));
      Y.wm.lock.position.y = lerp(.9, .2, popE(P(3, 4.5, t)));
      TG.set([0, TAG_Y, .6], popE(P(9.5, 10.3, t)), 0, 1);
      F(Y.wm.f, t, { smile: -.6, look: [-.2, .2], talk: .5 * talkAmt(t, 74) });
      F(Y.sh[0].f, t, { smile: -.1, look: [0, .2], talk: t < 4 ? .3 * talkAmt(t, 75) : 0 });
      Y.sh[0].g.rotation.z = .02 * Math.sin(t * 2);
    });
    Wd.occ = []; Wd.center = [-.1, 1.3];
    Wd.cam = C4(dur,
      HH(truck(WIDE, { dur: dur * .25, dist0: 3.4, dist1: 3.2, h0: 1.4, h1: 1.5, a0: -8, a1: 8, fov0: 44, fov1: 42 }), 11),
      HH(punch(pushIn(WMT, { dur: dur * .25, dist0: 2.8, dist1: 2.5, h0: .8, h1: .9, a0: -6, a1: 6, fov0: 40, fov1: 38 }), [4.5]), 12),
      HH(insert([-.1, 1.2, -1.0], { dur: dur * .25, dist0: 2.2, dist1: 2.1, h0: 1.5, h1: 1.5, a0: 8, a1: -8, fov0: 36, fov1: 34 }), 13),
      HH(orbitShot(WIDE, { dur: dur * .25, dist0: 3.4, dist1: 3.2, h0: 1.4, h1: 1.5, a0: -12, a1: 10, fov0: 44, fov1: 44 }), 14));
    return Wd;
  }

  // ---------------------------------------------------------------- BEAT 2 (14, bad): the strip lights right to left; the shirt glides forward with sparkles; a red cross and a shock over the sparkles; the shirt is surprised; tag "אסור ללבוש"
  function s2(dur) {
    const Wd = mkWorld({}); const Y = room(Wd);
    const A = Array.from({ length: 9 }, (_, i) => 1 + i * .45);
    const sp = sparks(Wd, [HERO[0], 1.45, -.85], .38);
    const CX = mark3d(Wd, 'cross', .6), SK = shock(Wd, 0xff5a5a);
    const TG = T2(Wd, 2.0, 'אסור ללבוש', REDP, .42);
    Wd.on(t => {
      stripSet(Y, t, A, null);
      Y.sh[0].g.position.z = lerp(RAIL_Z, -.95, sm(P(3, 6, t)));
      sparkUp(sp, t, 6.5);
      CX.set([.7, 1.7, -.7], popE(P(7, 7.6, t)) * .9, 0);
      SK.set([.7, 1.7, -.7], P(7, 7.8, t), 1.2);
      TG.set([0, TAG_Y, .6], popE(P(9.5, 10.3, t)), 0, 1);
      F(Y.sh[0].f, t, { smile: -.3, look: [.3, .2], surprise: t > 6.5 ? 1 : 0, talk: t < 6 ? .4 * talkAmt(t, 81) : 0 });
      F(Y.wm.f, t, { smile: .2, look: [.3, .2] });
    });
    Wd.occ = []; Wd.center = [HERO[0], 1.3];
    Wd.cam = C4(dur,
      HH(truck(WIDE, { dur: dur * .25, dist0: 3.2, dist1: 3.0, h0: 1.2, h1: 1.4, a0: -8, a1: 8, fov0: 44, fov1: 42 }), 21),
      HH(pushIn(HF, { dur: dur * .25, dist0: 2.4, dist1: 2.2, h0: 1.3, h1: 1.4, a0: -6, a1: 6, fov0: 40, fov1: 38 }), 22),
      HH(insert([.7, 1.5, -.8], { dur: dur * .25, dist0: 1.9, dist1: 1.8, h0: 1.4, h1: 1.5, a0: 8, a1: -8, fov0: 36, fov1: 34 }), 23),
      HH(orbitShot(WIDE, { dur: dur * .25, dist0: 3.2, dist1: 3.0, h0: 1.2, h1: 1.4, a0: -12, a1: 10, fov0: 44, fov1: 44 }), 24));
    return Wd;
  }

  // ---------------------------------------------------------------- BEAT 3 (14, good): a day before the strip (the blue mark on the right) lights; the clock hand sweeps a short arc "כמה דקות"; the shirt slides off the rail and back; green check; tag "לפני תשעת הימים"
  function s3(dur) {
    const Wd = mkWorld({}); const Y = room(Wd);
    const sp = sparks(Wd, [HERO[0], 1.45, -.85], .38);
    const LB = T2(Wd, 1.3, 'כמה דקות', BLUEP, .3);
    const CK = mark3d(Wd, 'check', .6);
    const TG = T2(Wd, 2.6, 'לפני תשעת הימים', GREENP, .42);
    Wd.on(t => {
      Y.clk1.g.visible = true;
      setArc(Y.clk1, sm(P(2, 6, t)), 10);
      LB.set([CLK1[0], .62, CLK1[2] + .2], popE(P(1.5, 2.2, t)), 0, 1);
      Y.mark.visible = t > 1;
      const k = P(3, 8, t);
      Y.sh[0].g.position.x = HERO[0] + .35 * Math.sin(PI * k);
      Y.sh[0].g.rotation.z = .08 * Math.sin(t * 6) * k;
      sparkUp(sp, t, .5, 1.5);
      CK.set([.7, 1.7, -.7], popE(P(8.5, 9.2, t)) * .9, 0);
      TG.set([0, TAG_Y, .6], popE(P(9.5, 10.3, t)), 0, 1);
      F(Y.sh[0].f, t, { smile: t > 8 ? .8 : .3, look: [0, .2], talk: .5 * talkAmt(t, 91) });
      F(Y.wm.f, t, { smile: .3, look: [.3, .2] });
    });
    Wd.occ = []; Wd.center = [.3, 1.3];
    Wd.cam = C4(dur,
      HH(truck(WIDE, { dur: dur * .25, dist0: 3.4, dist1: 3.2, h0: 1.4, h1: 1.5, a0: -8, a1: 8, fov0: 44, fov1: 42 }), 31),
      HH(punch(pushIn(HF, { dur: dur * .25, dist0: 2.6, dist1: 2.4, h0: 1.3, h1: 1.4, a0: -6, a1: 6, fov0: 40, fov1: 38 }), [dur * .25 * .5]), 32),
      HH(insert([CLK1[0], 1.1, -1.9], { dur: dur * .25, dist0: 2.3, dist1: 2.2, h0: 1.2, h1: 1.2, a0: 8, a1: -8, fov0: 36, fov1: 34 }), 33),
      HH(orbitShot(WIDE, { dur: dur * .25, dist0: 3.4, dist1: 3.2, h0: 1.4, h1: 1.5, a0: -12, a1: 10, fov0: 44, fov1: 44 }), 34));
    return Wd;
  }

  // ---------------------------------------------------------------- BEAT 4 (16, good): the strip lights green right to left; the shirt has the "הוכן" badge and sits happily; green check + sparkles; tag "לכתחילה"
  function s4(dur) {
    const Wd = mkWorld({}); const Y = room(Wd);
    const G = Array.from({ length: 9 }, (_, i) => 1 + i * .5);
    const sp = sparks(Wd, [HERO[0], 1.4, -1.0], .4);
    const CK = mark3d(Wd, 'check', .6);
    const TG = T2(Wd, 1.9, 'לכתחילה', GREENP, .42);
    Wd.on(t => {
      stripSet(Y, t, null, G);
      Y.mark.visible = true;
      Y.sh[0].badge.visible = t > 2;
      Y.sh[0].badge.scale.setScalar(Math.max(.001, popE(P(2, 2.6, t))));
      Y.sh[0].g.position.y = RAIL_Y + .04 * Math.sin(t * 2);
      sparkUp(sp, t, 9.4);
      CK.set([.7, 1.7, -.7], popE(P(9.4, 10.0, t)) * .9, 0);
      TG.set([0, TAG_Y, .6], popE(P(8.4, 9.2, t)), 0, 1);
      F(Y.sh[0].f, t, { smile: t > 9 ? 1 : .4, look: [0, .2], talk: t > 1 ? .5 * talkAmt(t, 101) : 0 });
      F(Y.wm.f, t, { smile: t > 9 ? .6 : 0, look: [.3, .2] });
    });
    Wd.occ = []; Wd.center = [HERO[0], 1.3];
    Wd.cam = C4(dur,
      HH(truck(WIDE, { dur: dur * .25, dist0: 3.4, dist1: 3.2, h0: 1.4, h1: 1.5, a0: -8, a1: 8, fov0: 44, fov1: 42 }), 61),
      HH(punch(pushIn(HF, { dur: dur * .25, dist0: 2.8, dist1: 2.5, h0: 1.3, h1: 1.4, a0: -6, a1: 6, fov0: 40, fov1: 38 }), [dur * .25 * .5]), 62),
      HH(insert([.7, 1.5, -.8], { dur: dur * .25, dist0: 1.9, dist1: 1.8, h0: 1.4, h1: 1.5, a0: 8, a1: -8, fov0: 36, fov1: 34 }), 63),
      HH(orbitShot(WIDE, { dur: dur * .25, dist0: 3.4, dist1: 3.2, h0: 1.4, h1: 1.5, a0: -12, a1: 10, fov0: 44, fov1: 44 }), 64));
    return Wd;
  }

  // ---------------------------------------------------------------- BEAT 5 (14, good): the two other shirts stack behind the hero and wiggle together; the "הוכן" badge clips onto all three; tag "זו על זו"
  function s5(dur) {
    const Wd = mkWorld({}); const Y = room(Wd);
    const G = Array.from({ length: 9 }, (_, i) => .2 + i * .1);
    const TG = T2(Wd, 1.9, 'זו על זו', GREENP, .42);
    Wd.on(t => {
      stripSet(Y, t, null, G);
      stackShirts(Y, t, sm(P(1, 4, t)));
      [Y.sh[1], Y.sh[2]].forEach(s => { s.badge.visible = t > 5; s.badge.scale.setScalar(Math.max(.001, popE(P(5, 5.6, t)))); });
      Y.sh[0].badge.visible = true; Y.sh[0].badge.scale.setScalar(1);
      Y.sh[0].g.rotation.z = .04 * Math.sin(t * 4);
      TG.set([0, TAG_Y, .6], popE(P(9.5, 10.3, t)), 0, 1);
      F(Y.sh[0].f, t, { smile: .8, look: [0, .2], talk: .4 * talkAmt(t, 111) });
      F(Y.wm.f, t, { smile: .6, look: [.3, .2] });
    });
    Wd.occ = []; Wd.center = [.3, 1.3];
    Wd.cam = C4(dur,
      HH(truck(WIDE, { dur: dur * .25, dist0: 3.4, dist1: 3.2, h0: 1.4, h1: 1.5, a0: -8, a1: 8, fov0: 44, fov1: 42 }), 71),
      HH(pushIn([.3, 1.4, -1.2], { dur: dur * .25, dist0: 2.6, dist1: 2.4, h0: 1.3, h1: 1.4, a0: -6, a1: 6, fov0: 40, fov1: 38 }), 72),
      HH(insert([.3, 1.5, -1.2], { dur: dur * .25, dist0: 1.9, dist1: 1.8, h0: 1.5, h1: 1.6, a0: 8, a1: -8, fov0: 36, fov1: 34 }), 73),
      HH(orbitShot(WIDE, { dur: dur * .25, dist0: 3.4, dist1: 3.2, h0: 1.4, h1: 1.5, a0: -12, a1: 10, fov0: 44, fov1: 44 }), 74));
    return Wd;
  }

  // ---------------------------------------------------------------- BEAT 6 (14, bad-then-good): one shirt gets a short arc on the left clock "חולצה אחת"; the stack gets a longer arc on the other clock "כמה יחד" that keeps growing; an orange pulse runs to it; tag "זמן ארוך יותר"
  function s6(dur) {
    const Wd = mkWorld({}); const Y = room(Wd);
    stackDone(Y);
    Y.sh[1].badge.visible = true; Y.sh[2].badge.visible = true;
    Y.clk1.g.visible = true; Y.clk2.g.visible = true;
    const LA = T2(Wd, 1.1, 'חולצה אחת', BLUEP, .24), LB = T2(Wd, 1.1, 'כמה יחד', GOLDP, .24);
    const TG = T2(Wd, 2.4, 'זמן ארוך יותר', GOLDP, .42);
    const pul = ball(.09, 0xff8a1a); Wd.add(pul);
    const A0 = [HERO[0], 1.4, -1.0], B0 = [CLK2[0], CLK2[1], CLK2[2] + .3];
    Wd.on(t => {
      setArc(Y.clk1, sm(P(1, 3, t)), 3);
      setArc(Y.clk2, sm(P(2, 9, t)), 10);
      LA.set([CLK1[0], .62, CLK1[2] + .2], popE(P(1, 1.7, t)), 0, 1);
      LB.set([CLK2[0], .62, CLK2[2] + .2], popE(P(2, 2.7, t)), 0, 1);
      stackShirts(Y, t, 1);
      const u = (t * .5) % 1;
      pul.position.set(lerp(A0[0], B0[0], u), lerp(A0[1], B0[1], u), lerp(A0[2], B0[2], u));
      pul.scale.setScalar(Math.max(.001, popE(clamp(u * 4, 0, 1)) * (1 - .5 * u)));
      TG.set([0, TAG_Y, .6], popE(P(9.5, 10.3, t)), 0, 1);
      F(Y.sh[0].f, t, { smile: .8, look: [.2, .2], talk: .4 * talkAmt(t, 121) });
      F(Y.wm.f, t, { smile: .8, look: [-.3, .2], talk: .3 * talkAmt(t, 122) });
    });
    Wd.occ = []; Wd.center = [.2, 1.3];
    Wd.cam = C4(dur,
      HH(truck(WIDE, { dur: dur * .25, dist0: 3.2, dist1: 3.0, h0: 1.3, h1: 1.4, a0: -8, a1: 8, fov0: 44, fov1: 42 }), 91),
      HH(punch(pushIn([CLK1[0], 1.0, -1.9], { dur: dur * .25, dist0: 2.6, dist1: 2.4, h0: 1.0, h1: 1.1, a0: -6, a1: 6, fov0: 40, fov1: 38 }), [dur * .25 * .5]), 92),
      HH(insert([CLK2[0], 1.0, -1.9], { dur: dur * .25, dist0: 2.0, dist1: 1.9, h0: 1.0, h1: 1.1, a0: 8, a1: -8, fov0: 36, fov1: 34 }), 93),
      HH(orbitShot(WIDE, { dur: dur * .25, dist0: 3.2, dist1: 3.0, h0: 1.3, h1: 1.4, a0: -12, a1: 10, fov0: 44, fov1: 44 }), 94));
    return Wd;
  }

  // ---------------------------------------------------------------- ANSWER (20): the prepared shirts on the rail with green badges, the clock on one side, the smiling padlocked machine on the other; slow crane. NO red cross.
  function answer(dur) {
    const Wd = mkWorld({}); const Y = room(Wd);
    stackDone(Y);
    Y.sh.forEach(s => { s.badge.visible = true; s.badge.scale.setScalar(1); });
    Y.clk1.g.visible = true; setArc(Y.clk1, 1, 10);
    Y.seg.forEach(S => { S.amb.visible = false; S.dim.visible = false; S.grn.visible = true; });
    Y.mark.visible = true;
    Y.wm.lock.position.y = .2;
    const pul = ball(.09, 0xff8a1a); Wd.add(pul);
    Wd.on(t => {
      Y.sh[0].g.position.y = RAIL_Y + .03 * Math.sin(t * .8);
      F(Y.sh[0].f, t, { smile: 1, look: [0, .2], talk: .4 * talkAmt(t, 3) });
      F(Y.wm.f, t, { smile: 1, look: [-.3, .2], talk: .3 * talkAmt(t, 4) });
      const u = (t * .5) % 1;
      pul.position.set(lerp(HERO[0], CLK1[0], u), lerp(1.4, CLK1[1], u), lerp(-1.0, CLK1[2] + .3, u));
      pul.scale.setScalar(Math.max(.001, popE(clamp(u * 4, 0, 1)) * (1 - .5 * u)));
    });
    Wd.occ = []; Wd.center = [0, 1.3]; Wd.ansD = 6.4;
    Wd.camAns = cuts([[dur, HH(crane([0, 1.6, -1.0], { dur: dur, dist0: 5.2, dist1: 4.8, h0: .9, h1: 1.6, a0: 8, a1: -6, fov0: 42, fov1: 42, ease: 'out' }), 25)]]);
    return Wd;
  }

  return { hook, scenes: [s1, s2, s3, s4, s5, s6], answer };
};

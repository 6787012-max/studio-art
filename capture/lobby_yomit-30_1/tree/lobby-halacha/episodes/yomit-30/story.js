// yomit-30 story: "תבשיל מסיר הבשר" (halacha yomit 30). Storyboard A in storyboards_v31.md.
// Adapted from episodes/yomit-29/story.js (camera, tags, faces, check/cross, strip helpers kept; room and beats new).
// NO people, NO figures. Heroes: a low wide COOKING POT with a face and a POTATO with a face, side by side on a warm counter.
// Props: the strip "תשעת הימים" (first day on the right), meat block, wine bottle, juice carton, child's bowl,
// Shabbat cloth set, padlocks, plate, three plain potatoes. Everything is a function of local time t.
window.STORY = function (K) {
  const { THREE, box, cyl, ball, mkWorld, cuts, pullOut, truck, pushIn, orbitShot, crane, insert, handheld, punch, face, talkAmt,
          mark3d, shock, popE, ease, prog, clamp, lerp, texPlane, bill, fitText, FONT } = K;
  const HH = (c, sd) => handheld(c, .03, sd);
  const sm = ease.sm, P = (a, b, t) => prog(t, a, b), PI = Math.PI;
  const FB = { talk: 0, smile: .3, look: [0, 0], surprise: 0, open: 1 };
  const F = (f, t, o) => f.set(t, Object.assign({}, FB, o));
  const C4 = (dur, a, b, c, d) => cuts([[dur * .25, a], [dur * .25, b], [dur * .25, c], [dur * .25, d]]);

  // ---------------------------------------------------------------- positions (metres; back wall at z=-2.4, camera on +z)
  const TOP_Y = .8;                                        // counter top
  const WIDE = [.4, 1.2, -1.5], MEDP = [-.4, 1.1, -1.5], MEDS = [1.2, 1.1, -1.5];
  const POT = [-.4, TOP_Y, -1.5], SPUD = [1.2, TOP_Y, -1.5], PLATE = [2.0, TOP_Y, -1.5];
  const LID = [-1.3, TOP_Y + .025, -1.5];
  const WINE0 = [-1.5, TOP_Y, -1.95], WINE_P = [-.95, TOP_Y, -1.95];
  const MEAT0 = [.48, TOP_Y + .03, -1.0], MEAT_P = [-.05, TOP_Y + .03, -.95], MEAT_OUT = [-1.85, TOP_Y + .03, -1.0];
  const BOWL = [-.62, TOP_Y, -1.0];
  const CART0 = [2.6, TOP_Y, -2.0], CART_P = [1.8, TOP_Y, -2.0];
  const CUP = [1.8, TOP_Y, -.9];
  const SH_P = [-1.1, TOP_Y + .02, -.9];                   // Shabbat set origin (final place)
  const STRIP_Y = 1.5, STRIP_Z = -2.22, SEG0 = 1.5, SEG_DX = -.375;
  const CROSS = [.5, 1.25, -.75];                          // mark between the two heroes, in front of the gap
  const TAG = [.45, 1.45, -1.6];                           // beat tag above the gap, set back so it projects below NDC y 0.70 and does not cover a hero
  const CLR_FLOOR = 0xb98a5a;
  const REDP = ['#ffe3e3', '#8a1a1a', '#d33b3b'];
  const GREENP = ['#e4f8e6', '#1f6a2a', '#3f9a4a'];
  const BLUEP = ['#dbe9ff', '#14408f', '#2f6ad0'];
  const GOLDP = ['#fff3c4', '#7a5200', '#d4a017'];
  const GREYP = ['#ececec', '#4a4a4a', '#9a9a9a'];

  // ---------------------------------------------------------------- tags (same helpers as yomit-29)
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

  // a padlock: a small gold body with a shackle on top; parent is the Wd or a group
  function makeLock(parent, p) {
    const g = new THREE.Group(); g.position.set(p[0], p[1], p[2]); parent.add(g);
    g.add(box(.13, .1, .05, 0xd4a017));
    const sh = cyl(.03, .03, .1, 0xb0b0b0); sh.position.y = .09; g.add(sh);
    return { g, sh };
  }

  // the whole kitchen: wall, strip, counter, the POT and the POTATO (heroes), and every prop (hidden until a beat needs it)
  function room(Wd) {
    const back = box(12, 6, .2, 0xf3e3c8); back.position.set(0, 2.5, -2.4); Wd.add(back);
    const floor = box(12, .1, 10, CLR_FLOOR); floor.position.set(0, -.05, -1.2); Wd.add(floor);
    const win = box(1.0, 1.0, .05, 0xbfe6ff); win.position.set(-3.2, 1.8, -2.37); Wd.add(win);
    const counter = box(4.0, .8, 1.4, 0xc9a27a); counter.position.set(0, .4, -1.5); Wd.add(counter);

    // the strip "תשעת הימים": nine segments, the first day on the right
    const sBack = box(3.5, .34, .04, 0xf6e6c0); sBack.position.set(0, STRIP_Y, STRIP_Z - .02); Wd.add(sBack);
    const sLab = texPlane(1.3, .26, drawTag('תשעת הימים', '#f6e6c0', '#5a3010', '#b8862a'), { cw: 512 });
    sLab.position.set(-1.0, 1.82, STRIP_Z + .02); Wd.add(sLab); sLab.visible = false;   // shown only in the answer
    const firstLab = texPlane(.6, .22, drawTag('ראש חודש', GOLDP[0], GOLDP[1], GOLDP[2]), { cw: 512 });
    firstLab.position.set(1.5, 1.36, STRIP_Z + .03); Wd.add(firstLab);
    const seg = Array.from({ length: 9 }, (_, i) => {
      const x = SEG0 + i * SEG_DX;
      const mk = (col, vis) => { const b = box(.3, .22, .05, col); b.position.set(x, STRIP_Y, STRIP_Z); b.visible = vis; Wd.add(b); return b; };
      return { dim: mk(0xcfc8b8, true), amb: mk(0xffc53a, false), grn: mk(0x3fbf5b, false) };
    });

    // POT (hero): low and wide, orange-red, two small side handles, face on the front
    const pot = new THREE.Group(); pot.position.set(POT[0], POT[1], POT[2]); Wd.add(pot);
    const potBody = cyl(.5, .46, .4, 0xe0562b); potBody.position.y = .2; pot.add(potBody);
    const potRim = cyl(.52, .5, .05, 0x8a3a1a); potRim.position.y = .41; pot.add(potRim);
    [-1, 1].forEach(s => { const h = box(.14, .08, .1, 0x9a4a2a); h.position.set(s * .56, .26, 0); pot.add(h); });
    const potF = face(Wd, { w: .34, parent: pot, pos: [0, .2, .53], seed: 7 });

    // POTATO (hero): one brown ellipsoid, wider than tall, face on the front
    const spud = new THREE.Group(); spud.position.set(SPUD[0], SPUD[1], SPUD[2]); Wd.add(spud);
    const spudBall = ball(.3, 0xb8864b); spudBall.scale.set(1.35, .85, 1); spudBall.position.y = .26; spud.add(spudBall);
    if (spudBall.material) spudBall.material = spudBall.material.clone();   // own material: browning changes only this potato
    const spudF = face(Wd, { w: .3, parent: spud, pos: [0, .27, .32], seed: 8 });

    // the lid lies flat beside the pot (never on it)
    const lid = new THREE.Group(); lid.position.set(LID[0], LID[1], LID[2]); Wd.add(lid);
    lid.add(cyl(.36, .36, .05, 0x8a8a92));
    const knob = ball(.04, 0x5a5a62); knob.position.y = .05; lid.add(knob);

    // plate (flat, under the potato's future place) and the wine bottle without a face
    const plate = cyl(.42, .42, .03, 0xfafafa); plate.position.set(PLATE[0], TOP_Y + .015, PLATE[2]); Wd.add(plate);
    const wine = new THREE.Group(); wine.position.set(WINE0[0], WINE0[1], WINE0[2]); Wd.add(wine);
    const wb = cyl(.07, .07, .34, 0x2f5a2f); wb.position.y = .17; wine.add(wb);
    const wn = cyl(.03, .03, .12, 0x2f5a2f); wn.position.y = .4; wine.add(wn);
    const wl = texPlane(.14, .1, drawTag('יין', '#ffffff', '#5a3010', '#b8862a'), { cw: 256 });
    wl.position.set(0, .17, .075); wine.add(wl);

    // the chunk of meat with a bone-white stripe and a padlock (padlock shown only in the beat that needs it)
    const meat = new THREE.Group(); meat.position.set(MEAT0[0], MEAT0[1], MEAT0[2]); Wd.add(meat);
    const mb = box(.36, .2, .26, 0x8a2a2a); mb.position.y = .1; meat.add(mb);
    const ms = box(.37, .035, .27, 0xf4efe0); ms.position.y = .12; meat.add(ms);
    const meatLock = makeLock(meat, [0, .3, .1]); meatLock.g.visible = false;

    // plain small potatoes without faces (left end of the counter)
    const spuds3 = [[-1.95, .9, -1.2], [-1.8, .9, -1.05], [-1.92, .9, -.98]].map(p => {
      const b = ball(.1, 0xb98a5a); b.scale.set(1.3, .8, 1); b.position.set(p[0], p[1], p[2]); b.visible = false; Wd.add(b); return b;
    });

    // child's bowl with coloured stars (hidden until beat 5)
    const bowl = new THREE.Group(); bowl.position.set(BOWL[0], BOWL[1], BOWL[2]); Wd.add(bowl); bowl.visible = false;
    const bowlB = cyl(.16, .1, .1, 0xffd0e0); bowlB.position.y = .05; bowl.add(bowlB);
    [[.1, .11, 0, 0xffe36a], [-.08, .11, .1, 0x9ecbff], [0, .11, -.12, 0xc8f7c5]].forEach(([x, y, z, c]) => {
      const st = ball(.03, c); st.position.set(x, y, z); bowl.add(st);
    });

    // juice carton with a label, and the cup it pours into (hidden until beat 4)
    const juice = new THREE.Group(); juice.position.set(CART0[0], CART0[1], CART0[2]); Wd.add(juice); juice.visible = false;
    const jb = box(.26, .4, .2, 0x7a3ea0); jb.position.y = .2; juice.add(jb);
    const jl = texPlane(.24, .14, drawTag('מיץ ענבים', '#ffffff', '#5a1a7a', '#7a3ea0'), { cw: 512 });
    jl.position.set(0, .22, .105); juice.add(jl);
    const cup = cyl(.06, .05, .12, 0xffffff); cup.position.set(CUP[0], TOP_Y + .06, CUP[2]); Wd.add(cup); cup.visible = false;

    // Shabbat table set (cloth, two challot under a small cover, a silver goblet); hidden until beat 6
    const sh = new THREE.Group(); sh.position.set(SH_P[0], SH_P[1], SH_P[2]); Wd.add(sh); sh.visible = false;
    const cloth = box(.7, .02, .5, 0xffffff); cloth.position.set(0, .01, 0); sh.add(cloth);
    [-.16, .16].forEach(x => { const c = box(.2, .1, .13, 0xd9a45a); c.position.set(x, .07, 0); sh.add(c); });
    const cover = box(.42, .03, .26, 0xf5f0e6); cover.position.set(0, .16, 0); sh.add(cover);
    const goblet = cyl(.06, .04, .14, 0xc0c4cc); goblet.position.set(.42, .07, .15); sh.add(goblet);

    return { pot, potF, spud, spudF, spudBall, sLab, firstLab, lid, plate, wine, meat, meatLock, spuds3, bowl, juice, cup, sh, seg };
  }

  // heroes = the pot and the potato (the only two groups counted as heroes)
  function setHeroes(Wd, Y) { Wd.heroes = [Y.pot, Y.spud]; Wd.pair = [Y.pot, Y.spud]; }

  // ================================================================ HOOK 0-14: extreme close-up on the worried potato in the steam, pull out; gravy dots flow from the pot to the potato; the meat glides away; "?" above
  function hook(dur) {
    const Wd = mkWorld({}); const Y = room(Wd); setHeroes(Wd, Y);
    const SPC = [SPUD[0], 1.05, SPUD[2]];
    const drops = Array.from({ length: 6 }, () => { const b = ball(.035, 0x7a4a18); b.visible = false; Wd.add(b); return b; });
    const steam = Array.from({ length: 3 }, () => { const b = ball(.07, 0xffffff); b.visible = false; Wd.add(b); return b; });
    Wd.on(t => {
      const g = sm(P(1.5, 6.5, t));
      Y.meat.position.set(lerp(MEAT0[0], MEAT_OUT[0], g), MEAT0[1], lerp(MEAT0[2], MEAT_OUT[2], g));
      drops.forEach((b, j) => {
        const u = clamp(((t - 1) * .35 + j / 6) % 1, 0, 1);
        b.visible = t > 1 && t < 5.5;
        b.position.set(lerp(POT[0] + .2, SPUD[0], u), lerp(1.1, 1.05, u) + .15 * Math.sin(u * PI), lerp(POT[2] + .2, SPUD[2] + .2, u));
      });
      steam.forEach((b, i) => {
        const u = (t * .5 + i / 3) % 1;
        b.visible = t > .5;
        b.position.set(SPUD[0] - .1 + .1 * i, 1.2 + u * .9, SPUD[2] + .1);
        b.scale.setScalar(Math.max(.001, .6 + .6 * u));
      });
      Y.spud.rotation.z = .03 * Math.sin(t * 1.5);
      F(Y.spudF, t, { smile: -.4, look: [-.3, .2], surprise: 0, talk: t > 1 ? .4 * talkAmt(t, 61) : 0 });
      F(Y.potF, t, { smile: .2, look: [.3, .2], talk: t > 9 ? .4 * talkAmt(t, 62) : 0 });
    });
    Y.sLab.visible = false; Y.firstLab.visible = false;   // close-up: the wall labels cannot fit
    Wd.occ = []; Wd.center = [.4, 1.2]; Wd.qPos = [.45, -1.0];
    Wd.cam = C4(dur,
      HH(pullOut(SPC, { dur: dur * .25, dist0: 1.1, dist1: 2.0, h0: 1.1, h1: 1.2, a0: 4, a1: -4, fov0: 34, fov1: 36 }), 41),
      HH(pullOut(WIDE, { dur: dur * .25, dist0: 3.0, dist1: 3.2, h0: 1.2, h1: 1.4, a0: -4, a1: 6, fov0: 38, fov1: 42 }), 42),
      HH(truck(WIDE, { dur: dur * .25, dist0: 3.2, dist1: 3.0, h0: 1.3, h1: 1.4, a0: -8, a1: 8, fov0: 44, fov1: 44 }), 43),
      HH(punch(pushIn(MEDP, { dur: dur * .25, dist0: 2.6, dist1: 2.3, h0: 1.1, h1: 1.2, a0: -6, a1: 6, fov0: 40, fov1: 38 }), [dur * .25 * .6]), 44));
    return Wd;
  }

  // ---------------------------------------------------------------- BEAT 1 (14, bad): a glowing marker lands on the FIRST day (right); the meat and the wine slide toward the pot, a padlock snaps, they slide back; red cross + shock; the pot is surprised; tag "בשר ויין"
  function s1(dur) {
    const Wd = mkWorld({}); const Y = room(Wd); setHeroes(Wd, Y);
    const CX = mark3d(Wd, 'cross', .5), SK = shock(Wd, 0xff5a5a);
    const TG = T2(Wd, 1.5, 'בשר ויין', REDP, .42);
    const mark = ball(.06, 0xffd400); mark.visible = false; Wd.add(mark);
    const LK = makeLock(Wd, [-.5, 1.0, -.75]); LK.g.visible = false;
    const A1 = [2.4, 99, 99, 99, 99, 99, 99, 99, 99];
    Wd.on(t => {
      stripSet(Y, t, A1, null);
      const ml = sm(P(1, 2.4, t));
      mark.visible = t > 1; mark.position.set(SEG0, lerp(2.4, STRIP_Y + .2, ml), STRIP_Z + .08);
      const k = sm(P(3, 5, t)) * (1 - sm(P(7, 8.5, t)));
      Y.meat.position.set(lerp(MEAT0[0], MEAT_P[0], k), MEAT0[1], lerp(MEAT0[2], MEAT_P[2], k));
      Y.wine.position.set(lerp(WINE0[0], WINE_P[0], k), WINE0[1], WINE0[2]);
      const lk = popE(P(4.8, 5.3, t)) * (1 - P(7.2, 7.8, t));
      LK.g.visible = lk > .01; LK.g.scale.setScalar(Math.max(.001, lk));
      Y.pot.rotation.z = .03 * Math.sin(t * 3) * (t > 5 ? 1 : 0);
      CX.set(CROSS, popE(P(5.6, 6.2, t)) * .9, 0);
      SK.set(CROSS, P(5.6, 6.4, t), 1.2);
      TG.set([-.2, 1.4, -1.9], popE(P(9.5, 10.3, t)), 0, 1);
      F(Y.potF, t, { smile: -.6, look: [-.2, .2], surprise: t > 5.6 && t < 8 ? 1 : 0, talk: t < 4 ? 0 : .4 * talkAmt(t, 71) });
      F(Y.spudF, t, { smile: -.2, look: [0, .2], talk: t < 4 ? .3 * talkAmt(t, 72) : 0 });
    });
    Wd.occ = []; Wd.center = [.4, 1.2];
    Wd.cam = C4(dur,
      HH(truck(WIDE, { dur: dur * .25, dist0: 3.4, dist1: 3.2, h0: 1.4, h1: 1.5, a0: -8, a1: 8, fov0: 44, fov1: 42 }), 11),
      HH(punch(pushIn([.3, 1.15, -1.5], { dur: dur * .25, dist0: 2.6, dist1: 2.4, h0: 1.1, h1: 1.2, a0: -6, a1: 6, fov0: 40, fov1: 38 }), [5.6]), 12),
      HH(insert([.4, 1.2, -1.0], { dur: dur * .25, dist0: 3.0, dist1: 2.8, h0: 1.3, h1: 1.4, a0: 8, a1: -8, fov0: 36, fov1: 34 }), 13),
      HH(orbitShot(WIDE, { dur: dur * .25, dist0: 3.4, dist1: 3.2, h0: .6, h1: .7, a0: -12, a1: 10, fov0: 44, fov1: 44 }), 14));
    return Wd;
  }

  // ---------------------------------------------------------------- BEAT 2 (14, neutral): two arrows above the strip, blue "אשכנז" from the START of the first day, green "עדות המזרח" from its END; both grow leftward; no check, no cross; tag "שני מנהגים"
  function s2(dur) {
    const Wd = mkWorld({}); const Y = room(Wd); setHeroes(Wd, Y);
    const TG = T2(Wd, 1.5, 'שני מנהגים', BLUEP, .42);
    const lblB = T2(Wd, .8, 'אשכנז', BLUEP, .36), lblG = T2(Wd, .8, 'עדות המזרח', GREENP, .36);
    const shB = box(1, .05, .05, 0x2f6ad0), hdB = box(.1, .1, .05, 0x2f6ad0);
    const shG = box(1, .05, .05, 0x1f8a3a), hdG = box(.1, .1, .05, 0x1f8a3a);
    [shB, hdB, shG, hdG].forEach(m => Wd.add(m));
    const arrowSet = (sh, hd, x0, y, L) => {
      sh.visible = hd.visible = L > .01;
      sh.scale.x = Math.max(.001, L); sh.position.set(x0 - L / 2, y, STRIP_Z + .06);
      hd.position.set(x0 - L - .04, y, STRIP_Z + .06);
    };
    Wd.on(t => {
      const bl = .85 * sm(P(2.5, 6, t)), gl = .75 * sm(P(4, 7.5, t));
      arrowSet(shB, hdB, SEG0 + .15, 1.8, bl);         // blue: START of the first day (its right edge)
      arrowSet(shG, hdG, SEG0 - .15, 1.66, gl);        // green: END of the first day (its left edge)
      lblB.set([1.95, 1.8, -.2], popE(P(5, 5.8, t)), 0, 1);
      lblG.set([.15, 1.66, -.2], popE(P(7, 7.8, t)), 0, 1);
      TG.set([-.5, 1.45, -1.6], popE(P(9.5, 10.3, t)), 0, 1);
      Y.pot.rotation.z = .02 * Math.sin(t * .8);
      F(Y.potF, t, { smile: .2, look: [.4 * Math.sin(t * .6), .2], talk: t > 1 ? .4 * talkAmt(t, 81) : 0 });
      F(Y.spudF, t, { smile: .2, look: [.3 * Math.sin(t * .6 + 1), .2], talk: t > 1 ? .3 * talkAmt(t, 82) : 0 });
    });
    Wd.occ = []; Wd.center = [.4, 1.2];
    Wd.cam = C4(dur,
      HH(truck(WIDE, { dur: dur * .25, dist0: 3.4, dist1: 3.2, h0: 1.4, h1: 1.5, a0: -8, a1: 8, fov0: 44, fov1: 42 }), 21),
      HH(pushIn([.45, 1.2, -1.5], { dur: dur * .25, dist0: 2.8, dist1: 2.6, h0: 1.2, h1: 1.3, a0: 6, a1: -6, fov0: 40, fov1: 38 }), 22),
      HH(orbitShot(WIDE, { dur: dur * .25, dist0: 3.2, dist1: 3.0, h0: .6, h1: .7, a0: -12, a1: 10, fov0: 44, fov1: 44 }), 23),
      HH(pullOut([.45, 1.3, -1.5], { dur: dur * .25, dist0: 2.6, dist1: 3.2, h0: 1.2, h1: 1.4, a0: -4, a1: 6, fov0: 40, fov1: 42 }), 24));
    return Wd;
  }

  // ---------------------------------------------------------------- BEAT 3 (14, bad): drops flow from the meat into the potato and stay glowing inside it; the meat glides away; the potato sinks onto the plate; padlock clicks beside it; red cross; then a plain blue card "יש מקילים"; tag "התבשל עם בשר"
  function s3(dur) {
    const Wd = mkWorld({}); const Y = room(Wd); setHeroes(Wd, Y);
    const CX = mark3d(Wd, 'cross', .5), SK = shock(Wd, 0xff5a5a);
    const TG = T2(Wd, 2.2, 'התבשל עם בשר', REDP, .42);
    const CARD = T2(Wd, .75, 'יש מקילים', BLUEP, .36); Y.firstLab.visible = false;
    const LK = makeLock(Wd, [PLATE[0], 1.15, -1.1]); LK.g.visible = false;
    const drops = Array.from({ length: 6 }, () => { const b = ball(.04, 0x8a4a18); b.visible = false; Wd.add(b); return b; });
    Wd.on(t => {
      const g = sm(P(5, 7, t));
      Y.meat.position.set(lerp(MEAT0[0], MEAT_OUT[0], g), MEAT0[1], lerp(MEAT0[2], MEAT_OUT[2], g));
      const sk = sm(P(7.5, 9, t));
      const sx = lerp(SPUD[0], PLATE[0], sk), sy = lerp(TOP_Y, TOP_Y + .02, sk);
      Y.spud.position.set(sx, sy, SPUD[2]);
      drops.forEach((b, j) => {
        const s0 = [MEAT0[0], 1.0, MEAT0[2]];
        const e = [sx + (j % 3 - 1) * .12, 1.1 + (j < 3 ? .05 : -.05), SPUD[2] + .25];
        const u = clamp((t - 1.2 - j * .25) / 2.4, 0, 1);
        b.visible = t > 1.2 + j * .25;
        b.position.set(lerp(s0[0], e[0], u), lerp(s0[1], e[1], u) + .15 * Math.sin(u * PI), lerp(s0[2], e[2], u));
      });
      const lk = popE(P(8.5, 9.2, t));
      LK.g.visible = lk > .01; LK.g.scale.setScalar(Math.max(.001, lk));
      CX.set(CROSS, popE(P(9.2, 9.8, t)) * .9 * (1 - P(11.2, 11.8, t)), 0);
      SK.set(CROSS, P(9.2, 9.6, t), 1.2);
      CARD.set([1.85, 1.35, -.8], popE(P(11.6, 12.4, t)), 0, 1);
      TG.set(TAG, popE(P(9.5, 10.3, t)), 0, 1);
      F(Y.spudF, t, { smile: t > 9.2 ? -.4 : -.1, look: [0, .2], surprise: t > 9.2 && t < 11.5 ? 1 : 0, talk: t < 5 ? .4 * talkAmt(t, 91) : 0 });
      F(Y.potF, t, { smile: -.3, look: [-.2, .2], talk: t > 5 ? .4 * talkAmt(t, 92) : 0 });
      Y.pot.rotation.z = .02 * Math.sin(t * 2);
      const br = sm(P(1.2, 5, t)), mat = Y.spudBall.material;   // the potato browns while the drops enter
      if (mat && mat.color) mat.color.copy(new THREE.Color(0xb8864b).lerp(new THREE.Color(0x5a2e0c), br));
    });
    Wd.occ = []; Wd.center = [.4, 1.2];
    Wd.cam = C4(dur,
      HH(truck(WIDE, { dur: dur * .25, dist0: 3.4, dist1: 3.2, h0: 1.4, h1: 1.5, a0: -8, a1: 8, fov0: 44, fov1: 42 }), 31),
      HH(punch(pushIn([.8, 1.2, -1.3], { dur: dur * .25, dist0: 2.6, dist1: 2.4, h0: 1.2, h1: 1.3, a0: -6, a1: 6, fov0: 40, fov1: 38 }), [9.5]), 32),
      HH(insert([1.6, 1.1, -1.5], { dur: dur * .25, dist0: 2.2, dist1: 2.1, h0: 1.2, h1: 1.2, a0: 8, a1: -8, fov0: 36, fov1: 34 }), 33),
      HH(orbitShot(WIDE, { dur: dur * .25, dist0: 3.4, dist1: 3.2, h0: .6, h1: .7, a0: -12, a1: 10, fov0: 44, fov1: 44 }), 34));
    return Wd;
  }

  // ---------------------------------------------------------------- BEAT 4 (16, bad): the juice carton slides in next to the potato; a purple stream starts to pour into the cup and stops in the air; red cross + shock; the stream goes back into the carton; the potato shakes; tag "מיץ ענבים"
  function s4(dur) {
    const Wd = mkWorld({}); const Y = room(Wd); setHeroes(Wd, Y);
    Y.juice.visible = true; Y.cup.visible = true; Y.firstLab.visible = false;   // the beat tag would hide the wall label
    const CX = mark3d(Wd, 'cross', .5), SK = shock(Wd, 0xff5a5a);
    const TG = T2(Wd, 1.6, 'מיץ ענבים', REDP, .42);
    const SPOUT = [CART_P[0], TOP_Y + .42, CART_P[2]], CUPT = [CUP[0], TOP_Y + .12, CUP[2]];
    const str = Array.from({ length: 6 }, () => { const b = ball(.035, 0x9a3ed0); b.visible = false; Wd.add(b); return b; });
    Wd.on(t => {
      const a = sm(P(.6, 2.6, t));
      Y.juice.position.set(lerp(CART0[0], CART_P[0], a), TOP_Y, CART_P[2]);
      const pr = .55 * sm(P(3.6, 4.6, t)) * (1 - sm(P(6.8, 8.2, t)));
      str.forEach((b, j) => {
        const u = .1 + j * .1;
        b.visible = t > 2.6 && u <= pr + .001;
        b.position.set(lerp(SPOUT[0], CUPT[0], u), lerp(SPOUT[1], CUPT[1], u), lerp(SPOUT[2], CUPT[2], u));
      });
      const fadeX = 1 - P(7.6, 8.2, t);   // the red cross and its shock leave before the tag pops in (9.5)
      CX.set(CROSS, popE(P(4.8, 5.4, t)) * .9 * fadeX, 0);
      SK.set(CROSS, P(4.8, 5.2, t), 1.2 * fadeX);
      Y.spud.rotation.z = .035 * Math.sin(t * 18) * (t > 5.2 && t < 9 ? 1 : 0);
      TG.set([1.0, 1.45, -1.6], popE(P(9.5, 10.3, t)), 0, 1);
      F(Y.potF, t, { smile: -.4, look: [.4, .2], surprise: t > 4.8 && t < 7 ? 1 : 0, talk: t > 1 ? .3 * talkAmt(t, 111) : 0 });
      F(Y.spudF, t, { smile: t > 5.2 ? -.6 : -.1, look: [.2, .2], surprise: t > 5.2 && t < 8 ? 1 : 0, talk: t < 4 ? .3 * talkAmt(t, 112) : 0 });
    });
    Wd.occ = []; Wd.center = [.4, 1.2];
    Wd.cam = C4(dur,
      HH(truck(WIDE, { dur: dur * .25, dist0: 3.4, dist1: 3.2, h0: 1.4, h1: 1.5, a0: -8, a1: 8, fov0: 44, fov1: 42 }), 61),
      HH(punch(pushIn([1.5, 1.1, -1.4], { dur: dur * .25, dist0: 2.6, dist1: 2.4, h0: 1.2, h1: 1.3, a0: -6, a1: 6, fov0: 40, fov1: 38 }), [4.8]), 62),
      HH(insert([1.75, 1.1, -1.4], { dur: dur * .25, dist0: 3.0, dist1: 2.8, h0: 1.1, h1: 1.2, a0: 8, a1: -8, fov0: 36, fov1: 34 }), 63),
      HH(orbitShot(WIDE, { dur: dur * .25, dist0: 3.4, dist1: 3.2, h0: .6, h1: .7, a0: -12, a1: 10, fov0: 44, fov1: 44 }), 64));
    return Wd;
  }

  // ---------------------------------------------------------------- BEAT 5 (14, good): the tiny bowl with stars hops in; two small plain potatoes and gravy dots fly from the pot into it; green check + sparkles; the pot smiles; tag "לקטנים". The meat is NOT in the bowl.
  function s5(dur) {
    const Wd = mkWorld({}); const Y = room(Wd); setHeroes(Wd, Y);
    Y.bowl.visible = true; Y.spuds3.forEach(b => { b.visible = true; }); Y.firstLab.visible = false;
    const CK = mark3d(Wd, 'check', .3); const SPK = sparks(Wd, [-1.05, 1.3, -.75], .2);   // beside the star bowl, away from the faces
    const TG = T2(Wd, 1.9, 'לקטנים', GREENP, .42);
    const flyers = [0, 1].map(() => { const b = ball(.1, 0xb98a5a); b.scale.set(1.3, .8, 1); b.visible = false; Wd.add(b); return b; });
    const gravy = Array.from({ length: 6 }, () => { const b = ball(.03, 0x7a4a18); b.visible = false; Wd.add(b); return b; });
    Wd.on(t => {
      const hop = P(.8, 3, t), hk = sm(hop);
      Y.bowl.position.set(lerp(BOWL[0] - 1.4, BOWL[0], hk), BOWL[1] + .25 * Math.sin(clamp(hop, 0, 1) * PI), BOWL[2]);
      flyers.forEach((b, i) => {
        const f = sm(P(2.4 + i * .5, 4.6 + i * .5, t));
        b.visible = t > 2.4 + i * .5;
        const s = [POT[0] + .1, 1.0, POT[2] + .5], e = [BOWL[0] + (i ? .08 : -.08), BOWL[1] + .2, BOWL[2]];
        b.position.set(lerp(s[0], e[0], f), lerp(s[1], e[1], f) + .3 * Math.sin(f * PI), lerp(s[2], e[2], f));
      });
      gravy.forEach((b, j) => {
        const u = ((t - 2.6) * .45 + j / 6) % 1;
        b.visible = t > 2.6 && t < 6.6;
        b.position.set(lerp(POT[0] + .1, BOWL[0], u), lerp(1.15, BOWL[1] + .2, u) + .25 * Math.sin(u * PI), lerp(POT[2] + .5, BOWL[2], u));
      });
      CK.set([-1.05, 1.3, -.75], popE(P(6.6, 7.2, t)) * .9, 0);
      sparkUp(SPK, t, 6.8);
      TG.set(TAG, popE(P(9.5, 10.3, t)), 0, 1);
      F(Y.potF, t, { smile: t > 6.8 ? 1 : .3, look: [-.2, .2], talk: t > 1 ? .4 * talkAmt(t, 121) : 0 });
      F(Y.spudF, t, { smile: .3, look: [-.5, .2], talk: t < 6 ? .3 * talkAmt(t, 122) : 0 });
    });
    Wd.occ = []; Wd.center = [.4, 1.2];
    Wd.cam = C4(dur,
      HH(truck(WIDE, { dur: dur * .25, dist0: 3.4, dist1: 3.2, h0: 1.4, h1: 1.5, a0: -8, a1: 8, fov0: 44, fov1: 42 }), 71),
      HH(punch(pushIn([-.4, 1.05, -1.2], { dur: dur * .25, dist0: 2.6, dist1: 2.4, h0: 1.1, h1: 1.2, a0: -6, a1: 6, fov0: 40, fov1: 38 }), [6.8]), 72),
      HH(insert([-.62, 1.0, -1.0], { dur: dur * .25, dist0: 2.0, dist1: 1.9, h0: 1.0, h1: 1.1, a0: 8, a1: -8, fov0: 36, fov1: 34 }), 73),
      HH(orbitShot(WIDE, { dur: dur * .25, dist0: 3.4, dist1: 3.2, h0: .6, h1: .7, a0: -12, a1: 10, fov0: 44, fov1: 44 }), 74));
    return Wd;
  }

  // ---------------------------------------------------------------- BEAT 6 (14, good): a golden light sweeps over the counter; the white cloth, the challot and the silver goblet glide in beside the pot; the padlock on the meat opens; the meat slides to the plate; a red stream fills the goblet; green check + sparkles; tag "שבת"
  function s6(dur) {
    const Wd = mkWorld({}); const Y = room(Wd); setHeroes(Wd, Y);
    Y.sh.visible = true; Y.meatLock.g.visible = true; Y.wine.position.set(WINE_P[0], WINE_P[1], WINE_P[2]); Y.firstLab.visible = false;
    const CK = mark3d(Wd, 'check', .5), SPK = sparks(Wd, CROSS, .3);
    const TG = T2(Wd, 1.6, 'שבת', GOLDP, .42);
    const glow = Array.from({ length: 7 }, () => { const b = ball(.05, 0xffd400); b.visible = false; Wd.add(b); return b; });
    const stream = Array.from({ length: 6 }, () => { const b = ball(.035, 0xc0202a); b.visible = false; Wd.add(b); return b; });
    const WTOP = [WINE_P[0], TOP_Y + .42, WINE_P[2]], GTOP = [SH_P[0] + .42, TOP_Y + .2, SH_P[2] + .15];
    Wd.on(t => {
      const sweep = sm(P(.3, 3.4, t));
      glow.forEach((b, i) => {
        const u = clamp(sweep + (i - 3) * .04, 0, 1);
        b.visible = sweep > 0 && sweep < 1;
        b.position.set(lerp(-2.2, 2.2, u), .95 + .06 * Math.sin(i + t * 4), -.9);
      });
      const g = sm(P(1, 4, t));
      Y.sh.position.set(lerp(SH_P[0] - 1.6, SH_P[0], g), SH_P[1], SH_P[2]);
      const op = sm(P(3, 3.8, t));
      Y.meatLock.sh.position.y = .09 + .08 * op;
      const mv = sm(P(5, 7.5, t));
      Y.meat.position.set(lerp(MEAT0[0], PLATE[0], mv), MEAT0[1] + .25 * Math.sin(mv * PI), lerp(MEAT0[2], PLATE[2], mv));
      const pk = sm(P(6, 8.2, t));
      stream.forEach((b, j) => {
        const u = (j + 1) / 7;
        b.visible = pk > u;
        b.position.set(lerp(WTOP[0], GTOP[0], u), lerp(WTOP[1], GTOP[1], u), lerp(WTOP[2], GTOP[2], u));
      });
      CK.set(CROSS, popE(P(7.6, 8.2, t)) * .9, 0);
      sparkUp(SPK, t, 7.8, 9.6);   // sparkles fade out before the tag is at its place
      TG.set(TAG, popE(P(9.5, 10.3, t)), 0, 1);
      F(Y.potF, t, { smile: t > 8 ? 1 : .4, look: [0, .2], talk: t > 1 ? .4 * talkAmt(t, 151) : 0 });
      F(Y.spudF, t, { smile: t > 8 ? 1 : .4, look: [-.2, .2] });
      Y.spud.rotation.z = .03 * Math.sin(t * 2);
    });
    Wd.occ = []; Wd.center = [.4, 1.2];
    Wd.cam = C4(dur,
      HH(truck(WIDE, { dur: dur * .25, dist0: 3.4, dist1: 3.2, h0: 1.4, h1: 1.5, a0: -8, a1: 8, fov0: 44, fov1: 42 }), 91),
      HH(punch(pushIn([.5, 1.1, -1.2], { dur: dur * .25, dist0: 2.6, dist1: 2.4, h0: 1.1, h1: 1.2, a0: -6, a1: 6, fov0: 40, fov1: 38 }), [7.6]), 92),
      HH(insert([1.6, 1.1, -1.4], { dur: dur * .25, dist0: 2.2, dist1: 2.1, h0: 1.1, h1: 1.2, a0: 8, a1: -8, fov0: 36, fov1: 34 }), 93),
      HH(orbitShot(WIDE, { dur: dur * .25, dist0: 3.4, dist1: 3.2, h0: .6, h1: .7, a0: -12, a1: 10, fov0: 44, fov1: 44 }), 94));
    return Wd;
  }

  // ---------------------------------------------------------------- ANSWER (20): the calm pot and the calm potato side by side on the weekday counter, the star bowl beside them, the strip behind with a soft light moving along it; slow crane. NO red cross, no check.
  function answer(dur) {
    const Wd = mkWorld({}); const Y = room(Wd); setHeroes(Wd, Y);
    Y.bowl.visible = true; Y.sLab.visible = true;
    Y.seg.forEach(S => { S.amb.visible = false; S.dim.visible = false; S.grn.visible = true; });
    const glowS = ball(.05, 0xffe36a); Wd.add(glowS);
    Wd.on(t => {
      glowS.visible = true;
      glowS.position.set(lerp(-1.5, 1.5, (t * .08) % 1), STRIP_Y, STRIP_Z + .08);
      Y.pot.position.y = POT[1] + .02 * Math.sin(t * .8);
      Y.spud.position.y = SPUD[1] + .02 * Math.sin(t * .8 + 1);
      F(Y.potF, t, { smile: 1, look: [0, .2], talk: .4 * talkAmt(t, 3) });
      F(Y.spudF, t, { smile: 1, look: [-.2, .2], talk: .3 * talkAmt(t, 4) });
    });
    Wd.occ = []; Wd.center = [0, 1.3]; Wd.ansD = 6.4;
    Wd.camAns = cuts([[dur, HH(crane([0, 1.6, -1.0], { dur: dur, dist0: 5.2, dist1: 4.8, h0: .9, h1: 1.6, a0: 8, a1: -6, fov0: 42, fov1: 42, ease: 'out' }), 25)]]);
    return Wd;
  }

  return { hook, scenes: [s1, s2, s3, s4, s5, s6], answer };
};

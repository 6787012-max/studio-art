// yomit-29 story: "כתם בתשעת הימים" (halacha yomit 29). Storyboard A in storyboards_v30.md.
// Adapted from episodes/yomit-28/story.js (room, tags, face, camera helpers kept; props and beats new).
// NO people, NO figures. Heroes: a WHITE SHIRT on a hanger with one brown STAIN under its face, and a round
// WASHING MACHINE with a face. Props: the strip "תשעת הימים", a translucent "ניקוי יבש" cover with its sign,
// an iron, a shelf with a towel, a sheet and a tablecloth, a basket with tiny clothes, a big dark shirt "גדולים",
// a yellow sponge and a magnifier ring. Everything is a function of local time t.
window.STORY = function (K) {
  const { THREE, box, cyl, ball, mkWorld, cuts, pullOut, truck, pushIn, orbitShot, crane, insert, handheld, punch, face, talkAmt,
          mark3d, shock, popE, ease, prog, clamp, lerp, texPlane, bill, fitText, FONT } = K;
  const HH = (c, sd) => handheld(c, .03, sd);
  const sm = ease.sm, P = (a, b, t) => prog(t, a, b), PI = Math.PI;
  const FB = { talk: 0, smile: .3, look: [0, 0], surprise: 0, open: 1 };
  const F = (f, t, o) => f.set(t, Object.assign({}, FB, o));
  const C4 = (dur, a, b, c, d) => cuts([[dur * .25, a], [dur * .25, b], [dur * .25, c], [dur * .25, d]]);

  // ---------------------------------------------------------------- positions (metres; back wall at z=-2.4, camera on +z)
  const RAIL_Y = 1.9, RAIL_Z = -1.3;
  const HERO = [.25, RAIL_Y, RAIL_Z];                     // hero shirt hook point
  const STAIN = [.37, 1.24, -1.25];                       // world position of the brown stain on the hero shirt
  const HF = [STAIN[0], 1.3, -1.2];                       // close-up target on the stain
  const WMX = -.55, WMZ = -.5;                            // washing machine on the floor
  const WMT = [WMX, .6, WMZ];
  const DOOR_C = [WMX, .36, -.12];                        // in front of the machine glass
  const WIDE = [0, 1.3, -.8];
  const STRIP_Y = 1.5, STRIP_Z = -2.22, SEG0 = 1.5, SEG_DX = -.375;
  const SHELF_X = -1.5, SHELF_Y = .95, SHELF_Z = -2.12;
  const SHELF_ITEMS = [[-1.85, 1.035, SHELF_Z], [-1.5, 1.035, SHELF_Z], [-1.15, 1.035, SHELF_Z]];
  const IRON_REST = [1.6, .84, -1.6], IRON_GO = [.55, 1.3, -1.0];
  const COV_REST = -1.35, COV_OVER = .1;                  // x of the translucent cover (it slides along the rail)
  const BASKET_REST = [-1.45, .1, -.9], BASKET_IN = [-.55, .1, .15];
  const TINY_OFF = [[-.08, .24, 0], [.02, .26, .02], [.1, .23, 0], [-.02, .22, .06]];
  const BIG_REST = [-1.05, RAIL_Y, RAIL_Z - .1];
  const SPONGE_REST = [.8, 1.15, -1.0];
  const TAG_Y = 2.45;                                     // beat tags stay between y 1.0 and 2.5
  const CLR_FLOOR = 0xb98a5a;
  const REDP = ['#ffe3e3', '#8a1a1a', '#d33b3b'];
  const GREENP = ['#e4f8e6', '#1f6a2a', '#3f9a4a'];
  const BLUEP = ['#dbe9ff', '#14408f', '#2f6ad0'];
  const GOLDP = ['#fff3c4', '#7a5200', '#d4a017'];
  const GREYP = ['#ececec', '#4a4a4a', '#9a9a9a'];
  const BUBC = [0xbfe6ff, 0xffc4e1, 0xc8f7c5, 0xfff3a6, 0xbfe6ff, 0xffc4e1];

  // ---------------------------------------------------------------- tags (same helpers as yomit-28)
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

  // a flat garment on a hanger: a plain shape on the rail (no body inside); optional face on the front and a brown stain
  function makeGarment(Wd, col, pos, seed, stainOn) {
    const g = new THREE.Group(); g.position.set(pos[0], pos[1], pos[2]); Wd.add(g);
    const hook = box(.3, .03, .03, 0x9a8a6a); hook.position.y = .03; g.add(hook);
    const yoke = box(.56, .1, .07, col); yoke.position.y = -.05; g.add(yoke);
    const panel = box(.46, .66, .07, col); panel.position.y = -.38; g.add(panel);
    [-1, 1].forEach(s => { const sl = box(.15, .42, .07, col); sl.position.set(s * .33, -.2, 0); sl.rotation.z = -s * .25; g.add(sl); });
    const cl = box(.14, .05, .075, 0xdddddd); cl.position.y = -.02; g.add(cl);
    let stain = null;
    if (stainOn) { stain = cyl(.07, .07, .02, 0x6a3a10); stain.rotation.x = PI / 2; stain.position.set(.12, -.66, .05); g.add(stain); }
    const f = seed ? face(Wd, { w: .3, parent: g, pos: [0, -.3, .05], seed }) : null;
    return { g, f, stain, base: [pos[0], pos[1], pos[2]] };
  }

  // the washing machine: a box with a round glass door (the drum blades turn inside it), a top panel, a face above the door, a padlock
  function makeWM(Wd) {
    const g = new THREE.Group(); g.position.set(WMX, 0, WMZ); Wd.add(g);
    const body = box(.95, .95, .6, 0xf2f4f7); body.position.y = .475; g.add(body);
    const top = box(.97, .07, .62, 0x9aa6b8); top.position.y = .985; g.add(top);
    const door = new THREE.Group(); door.position.set(0, .36, .34); g.add(door);
    const glass = cyl(.21, .21, .03, 0x7fb6e6); glass.rotation.x = PI / 2; door.add(glass);
    const drum = new THREE.Group(); drum.position.set(0, 0, .03); door.add(drum);
    drum.add(box(.34, .04, .02, 0xdfe9f5)); drum.add(box(.04, .34, .02, 0xdfe9f5));
    const lock = new THREE.Group(); lock.position.set(.3, .9, .34); g.add(lock);
    const lb = box(.13, .11, .05, 0xd4a017); lock.add(lb);
    const shk = cyl(.035, .035, .08, 0xb0b0b0); shk.position.y = .09; lock.add(shk);
    const f = face(Wd, { w: .34, parent: g, pos: [0, .8, .31], seed: 9 });
    return { g, door, drum, lock, f };
  }

  // the small clothes basket: its tiny clothes sit on top; placeTiny moves them along their flight (fly 0 = in the basket, 1 = inside the machine)
  function placeTiny(Y, bp, fly) {
    Y.tiny.forEach((m, i) => {
      const o = TINY_OFF[i], k = fly[i], arc = .3 * Math.sin(k * PI);
      m.position.set(lerp(bp[0] + o[0], DOOR_C[0], k), lerp(bp[1] + o[1], DOOR_C[1], k) + arc, lerp(bp[2] + o[2], DOOR_C[2], k));
      m.scale.setScalar(Math.max(.001, 1 - .9 * k));
      m.visible = k < .98;
    });
  }

  // the room: back wall, floor, rug, the strip, the rail with the hero shirt and the big dark shirt, the shelf, the iron, the basket, the cover, the machine
  function room(Wd) {
    const back = box(12, 6, .2, 0xf3e3c8); back.position.set(0, 2.5, -2.4); Wd.add(back);
    const floor = box(12, .1, 10, CLR_FLOOR); floor.position.set(0, -.05, -1.2); Wd.add(floor);
    const rug = box(3.2, .02, 2.2, 0xd9b38c); rug.position.set(0, .01, -.6); Wd.add(rug);

    const rail = cyl(.025, .025, 3.6, 0x8a8a90); rail.rotation.z = PI / 2; rail.position.set(.4, RAIL_Y, RAIL_Z - .05); Wd.add(rail);
    const hero = makeGarment(Wd, 0xf7f7f2, HERO, 5, true);
    const big = makeGarment(Wd, 0x2a2a30, BIG_REST, 0, false);
    const bigLab = texPlane(.7, .22, drawTag('גדולים', GREYP[0], GREYP[1], GREYP[2]), { cw: 256 });
    bigLab.position.set(BIG_REST[0] + .3, 2.12, RAIL_Z + .05); Wd.add(bigLab);

    const cov = box(.62, 1.2, .03, 0xdff4ff); cov.position.set(COV_REST, 1.35, -1.18); Wd.add(cov);
    if (cov.material) { cov.material.transparent = true; cov.material.opacity = .5; cov.material.depthWrite = false; }
    const sign = texPlane(1.0, .3, drawTag('ניקוי יבש', BLUEP[0], BLUEP[1], BLUEP[2]), { cw: 512 });
    sign.position.set(-1.1, 2.35, -2.22); Wd.add(sign);

    const sBack = box(3.5, .34, .04, 0xf6e6c0); sBack.position.set(0, STRIP_Y, STRIP_Z - .02); Wd.add(sBack);
    const sLab = texPlane(1.3, .26, drawTag('תשעת הימים', '#f6e6c0', '#5a3010', '#b8862a'), { cw: 512 });
    sLab.position.set(0, 1.82, STRIP_Z + .02); Wd.add(sLab); Wd.add(sLab);
    const seg = Array.from({ length: 9 }, (_, i) => {
      const x = SEG0 + i * SEG_DX;
      const mk = (col, vis) => { const b = box(.3, .22, .05, col); b.position.set(x, STRIP_Y, STRIP_Z); b.visible = vis; Wd.add(b); return b; };
      return { dim: mk(0xcfc8b8, true), amb: mk(0xffc53a, false), grn: mk(0x3fbf5b, false) };
    });

    const shelf = box(1.5, .05, .5, 0xb98a5a); shelf.position.set(SHELF_X, SHELF_Y, SHELF_Z); Wd.add(shelf);
    const towel = box(.36, .12, .3, 0x7fc6e6), sheet = box(.36, .12, .3, 0xf6f6ee), cloth = box(.36, .12, .3, 0xe06a6a);
    [towel, sheet, cloth].forEach((m, i) => { m.position.set(SHELF_ITEMS[i][0], SHELF_ITEMS[i][1], SHELF_ITEMS[i][2]); Wd.add(m); });

    const counter = box(1.5, .8, .6, 0xc9a27a); counter.position.set(1.6, .4, -1.6); Wd.add(counter);
    const iron = new THREE.Group(); iron.position.set(IRON_REST[0], IRON_REST[1], IRON_REST[2]); Wd.add(iron);
    const ib = box(.42, .07, .22, 0x8a909a); ib.position.y = .035; iron.add(ib);
    const iw = box(.18, .08, .2, 0x6f7682); iw.position.set(.28, .04, 0); iron.add(iw);
    const ih = box(.22, .04, .05, 0x333333); ih.position.set(-.08, .12, 0); iron.add(ih);

    const basket = cyl(.22, .16, .2, 0xc89a5a); basket.position.set(BASKET_REST[0], BASKET_REST[1], BASKET_REST[2]); Wd.add(basket);
    const tiny = [box(.14, .16, .02, 0xffb3c6), box(.14, .16, .02, 0xa6e3a1), box(.12, .14, .02, 0xffe08a), box(.08, .09, .02, 0x9ecbff)];
    tiny.forEach(m => Wd.add(m));

    const wm = makeWM(Wd);
    const Y = { hero, big, cov, towel, sheet, cloth, iron, basket, tiny, wm, seg };
    placeTiny(Y, BASKET_REST, [0, 0, 0, 0]);
    return Y;
  }

  // the state after the first load: basket and tiny clothes already inside the machine (beats 5 and 6, the answer)
  function washedState(Y, lockY) {
    Y.basket.position.set(BASKET_IN[0], BASKET_IN[1], BASKET_IN[2]);
    placeTiny(Y, BASKET_IN, [1, 1, 1, 1]);
    Y.wm.lock.position.y = lockY;
  }

  // ================================================================ HOOK 0-14: extreme close-up on the stain (a drop plops in and spreads), pull out; the machine and the strip behind; "?" above
  function hook(dur) {
    const Wd = mkWorld({}); const Y = room(Wd); Wd.heroes = [Y.hero.g, Y.wm.g];
    const drop = ball(.05, 0x6a3a10); Wd.add(drop);
    const sp = sparks(Wd, [STAIN[0], 1.5, -1.0], .4);
    Wd.on(t => {
      const fall = sm(P(.3, 1.9, t));
      drop.visible = t > .3 && t < 2.2;
      drop.position.set(STAIN[0], lerp(2.3, STAIN[1], fall), STAIN[2]);
      Y.hero.stain.scale.setScalar(Math.max(.01, popE(P(2, 3.6, t))));
      sparkUp(sp, t, 3.6);
      Y.hero.g.rotation.z = .03 * Math.sin(t * 1.5);
      F(Y.hero.f, t, { smile: t > 6 ? .5 : .2, look: [0, .2], surprise: t > 2.2 && t < 7 ? 1 : 0, talk: t > 1 ? .5 * talkAmt(t, 61) : 0 });
      F(Y.wm.f, t, { smile: .2, look: [.3, .2], talk: t > 9 ? .4 * talkAmt(t, 62) : 0 });
    });
    Wd.occ = []; Wd.center = [STAIN[0], 1.3]; Wd.qPos = [HERO[0] - .2, -1.0];
    Wd.cam = C4(dur,
      HH(pullOut(HF, { dur: dur * .25, dist0: 1.3, dist1: 2.2, h0: 1.25, h1: 1.3, a0: 4, a1: -4, fov0: 34, fov1: 36 }), 41),
      HH(pullOut(WIDE, { dur: dur * .25, dist0: 3.0, dist1: 3.2, h0: 1.1, h1: 1.4, a0: -4, a1: 6, fov0: 38, fov1: 42 }), 42),
      HH(truck([-.4, 1.1, -.4], { dur: dur * .25, dist0: 3.2, dist1: 3.0, h0: 1.2, h1: 1.3, a0: -8, a1: 8, fov0: 44, fov1: 44 }), 43),
      HH(punch(pushIn(WMT, { dur: dur * .25, dist0: 2.6, dist1: 2.3, h0: 1.0, h1: 1.1, a0: -6, a1: 6, fov0: 40, fov1: 38 }), [dur * .25 * .6]), 44));
    return Wd;
  }

  // ---------------------------------------------------------------- BEAT 1 (14, bad): the translucent cover slides along the rail toward the shirt under the sign; red cross + shock; it slides back; tag "כמו כיבוס"
  function s1(dur) {
    const Wd = mkWorld({}); const Y = room(Wd); Wd.heroes = [Y.hero.g, Y.wm.g];
    const CX = mark3d(Wd, 'cross', .6), SK = shock(Wd, 0xff5a5a);
    const TG = T2(Wd, 2.0, 'כמו כיבוס', REDP, .42);
    Wd.on(t => {
      const k = sm(P(2, 5, t)) * (1 - sm(P(6, 8.5, t)));
      Y.cov.position.x = lerp(COV_REST, COV_OVER, k);
      CX.set([.7, 1.7, -.7], popE(P(4.6, 5.2, t)) * .9, 0);
      SK.set([.7, 1.7, -.7], P(4.6, 5.4, t), 1.2);
      TG.set([0, TAG_Y, .6], popE(P(9.5, 10.3, t)), 0, 1);
      F(Y.hero.f, t, { smile: -.1, look: [0, .2], surprise: t > 4.6 && t < 7 ? 1 : 0, talk: t < 4 ? .3 * talkAmt(t, 75) : 0 });
      F(Y.wm.f, t, { smile: -.6, look: [-.2, .2], talk: .5 * talkAmt(t, 74) });
      Y.hero.g.rotation.z = .02 * Math.sin(t * 2);
    });
    Wd.occ = []; Wd.center = [-.1, 1.3];
    Wd.cam = C4(dur,
      HH(truck(WIDE, { dur: dur * .25, dist0: 3.4, dist1: 3.2, h0: 1.4, h1: 1.5, a0: -8, a1: 8, fov0: 44, fov1: 42 }), 11),
      HH(punch(pushIn(HF, { dur: dur * .25, dist0: 2.6, dist1: 2.4, h0: 1.3, h1: 1.4, a0: -6, a1: 6, fov0: 40, fov1: 38 }), [4.6]), 12),
      HH(insert([-.2, 1.4, -1.0], { dur: dur * .25, dist0: 2.2, dist1: 2.1, h0: 1.4, h1: 1.5, a0: 8, a1: -8, fov0: 36, fov1: 34 }), 13),
      HH(orbitShot(WIDE, { dur: dur * .25, dist0: 3.4, dist1: 3.2, h0: .6, h1: .7, a0: -12, a1: 10, fov0: 44, fov1: 44 }), 14));
    return Wd;
  }

  // ---------------------------------------------------------------- BEAT 2 (14, bad): the iron glides toward the shirt with steam puffs; a red cross stops it, the steam dies; the shirt is surprised; tag "גיהוץ"
  function s2(dur) {
    const Wd = mkWorld({}); const Y = room(Wd); Wd.heroes = [Y.hero.g, Y.wm.g];
    const sp = sparks(Wd, [HERO[0], 1.45, -.85], .38);
    const CX = mark3d(Wd, 'cross', .6), SK = shock(Wd, 0xff5a5a);
    const TG = T2(Wd, 2.0, 'גיהוץ', REDP, .42);
    const puffs = Array.from({ length: 3 }, () => { const b = ball(.06, 0xffffff); b.visible = false; Wd.add(b); return b; });
    Wd.on(t => {
      const go = sm(P(1, 5.5, t)), stop = P(6.2, 6.8, t);
      const ix = lerp(IRON_REST[0], IRON_GO[0], go), iy = lerp(IRON_REST[1], IRON_GO[1], go), iz = lerp(IRON_REST[2], IRON_GO[2], go);
      Y.iron.position.set(ix + .012 * Math.sin(t * 30) * stop, iy, iz);
      const dies = 1 - sm(P(6.5, 7.6, t));
      puffs.forEach((b, i) => {
        const u = (t * .7 + i / 3) % 1;
        b.visible = dies > .01 && t > 1.5;
        b.position.set(ix + .3 + .04 * i, iy + .1 + u * .5, iz + .05);
        b.scale.setScalar(Math.max(.001, dies * (.5 + u * .5)));
      });
      sparkUp(sp, t, 6.5);
      CX.set([.7, 1.7, -.7], popE(P(6.6, 7.2, t)) * .9, 0);
      SK.set([.7, 1.7, -.7], P(6.6, 7.4, t), 1.2);
      TG.set([0, TAG_Y, .6], popE(P(9.5, 10.3, t)), 0, 1);
      F(Y.hero.f, t, { smile: -.3, look: [.3, .2], surprise: t > 6.4 ? 1 : 0, talk: t < 6 ? .4 * talkAmt(t, 81) : 0 });
      F(Y.wm.f, t, { smile: .2, look: [.3, .2] });
    });
    Wd.occ = []; Wd.center = [.3, 1.3];
    Wd.cam = C4(dur,
      HH(truck(WIDE, { dur: dur * .25, dist0: 3.2, dist1: 3.0, h0: 1.2, h1: 1.4, a0: -8, a1: 8, fov0: 44, fov1: 42 }), 21),
      HH(punch(pushIn(HF, { dur: dur * .25, dist0: 2.4, dist1: 2.2, h0: 1.3, h1: 1.4, a0: -6, a1: 6, fov0: 40, fov1: 38 }), [6.6]), 22),
      HH(insert([IRON_GO[0], 1.4, -.9], { dur: dur * .25, dist0: 1.9, dist1: 1.8, h0: 1.4, h1: 1.5, a0: 8, a1: -8, fov0: 36, fov1: 34 }), 23),
      HH(orbitShot(WIDE, { dur: dur * .25, dist0: 3.2, dist1: 3.0, h0: .6, h1: .7, a0: -12, a1: 10, fov0: 44, fov1: 44 }), 24));
    return Wd;
  }

  // ---------------------------------------------------------------- BEAT 3 (14, bad): the towel, the sheet and the tablecloth float one after another from the shelf to the machine door; the padlock clicks on; they bounce back to the shelf; red cross; tag "גם מגבות וסדינים"
  function s3(dur) {
    const Wd = mkWorld({}); const Y = room(Wd); Wd.heroes = [Y.hero.g, Y.wm.g];
    const CX = mark3d(Wd, 'cross', .6), SK = shock(Wd, 0xff5a5a);
    const TG = T2(Wd, 2.6, 'גם מגבות וסדינים', REDP, .42);
    Wd.on(t => {
      Y.wm.lock.position.y = lerp(.9, .2, sm(P(4.4, 5.2, t)));
      [Y.towel, Y.sheet, Y.cloth].forEach((m, i) => {
        const out = sm(P(1 + i * 1.2, 3.2 + i * 1.2, t));
        const back = sm(P(5.9 + i * .4, 7.3 + i * .4, t));
        const k = out * (1 - back), s = SHELF_ITEMS[i];
        m.position.set(lerp(s[0], DOOR_C[0], k), lerp(s[1], DOOR_C[1], k), lerp(s[2], DOOR_C[2], k));
        m.scale.setScalar(1 - .3 * k);
      });
      CX.set([.7, 1.7, -.7], popE(P(6.6, 7.2, t)) * .9, 0);
      SK.set([.7, 1.7, -.7], P(6.6, 7.4, t), 1.2);
      TG.set([0, TAG_Y, .6], popE(P(9.5, 10.3, t)), 0, 1);
      F(Y.hero.f, t, { smile: -.3, look: [0, .2], surprise: t > 6.6 && t < 8.5 ? 1 : 0, talk: t < 5 ? .4 * talkAmt(t, 91) : 0 });
      F(Y.wm.f, t, { smile: -.2, look: [-.2, .2], talk: t > 4.4 ? .4 * talkAmt(t, 92) : 0 });
      Y.hero.g.rotation.z = .02 * Math.sin(t * 2);
    });
    Wd.occ = []; Wd.center = [-.3, 1.3];
    Wd.cam = C4(dur,
      HH(truck(WIDE, { dur: dur * .25, dist0: 3.4, dist1: 3.2, h0: 1.4, h1: 1.5, a0: -8, a1: 8, fov0: 44, fov1: 42 }), 31),
      HH(punch(pushIn([WMX, .85, -.2], { dur: dur * .25, dist0: 3.0, dist1: 2.7, h0: .9, h1: 1.0, a0: -6, a1: 6, fov0: 40, fov1: 38 }), [6.6]), 32),
      HH(insert([-.6, 1.5, -1.4], { dur: dur * .25, dist0: 2.2, dist1: 2.1, h0: 1.2, h1: 1.2, a0: 8, a1: -8, fov0: 36, fov1: 34 }), 33),
      HH(orbitShot(WIDE, { dur: dur * .25, dist0: 3.4, dist1: 3.2, h0: .6, h1: .7, a0: -12, a1: 10, fov0: 44, fov1: 44 }), 34));
    return Wd;
  }

  // ---------------------------------------------------------------- BEAT 4 (16, good): the basket with the tiny clothes hops to the machine; the padlock opens; the tiny clothes fly into the drum; the drum spins; colourful bubbles rise; the machine smiles; green check + sparkles; tag "בגדי קטנים"
  function s4(dur) {
    const Wd = mkWorld({}); const Y = room(Wd); Wd.heroes = [Y.hero.g, Y.wm.g];
    const G = Array.from({ length: 9 }, (_, i) => 1 + i * .5);
    const sp = sparks(Wd, [WMX, 1.2, -.1], .35);
    const CK = mark3d(Wd, 'check', .6);
    const TG = T2(Wd, 1.9, 'בגדי קטנים', GREENP, .42);
    const bub = BUBC.map(c => { const b = ball(.05, c); b.visible = false; Wd.add(b); return b; });
    Wd.on(t => {
      stripSet(Y, t, null, G);
      Y.wm.lock.position.y = lerp(.2, .9, sm(P(.8, 2.0, t)));
      const hop = P(1.0, 3.2, t), hk = sm(hop);
      const bp = [lerp(BASKET_REST[0], BASKET_IN[0], hk), BASKET_REST[1] + .28 * Math.sin(clamp(hop, 0, 1) * PI), lerp(BASKET_REST[2], BASKET_IN[2], hk)];
      Y.basket.position.set(bp[0], bp[1], bp[2]);
      placeTiny(Y, bp, [0, 1, 2, 3].map(i => sm(P(3.4 + i * .7, 5.0 + i * .7, t))));
      Y.wm.drum.rotation.z = Math.max(0, t - 6) * 5;
      bub.forEach((b, j) => {
        const u = ((t - 6) * .4 + j / 6) % 1;
        b.visible = t > 6.5;
        b.position.set(WMX + (j % 3 - 1) * .22 + .04 * Math.sin(u * 6 + j), .95 + u * 1.0, WMZ + .4);
        b.scale.setScalar(Math.max(.001, Math.sin(u * PI) * .9 + .05));
      });
      sparkUp(sp, t, 9.4);
      CK.set([.7, 1.7, -.7], popE(P(9.4, 10, t)) * .9, 0);
      TG.set([0, TAG_Y, .6], popE(P(9.5, 10.3, t)), 0, 1);
      F(Y.hero.f, t, { smile: t > 9 ? 1 : .4, look: [0, .2], talk: t > 1 ? .4 * talkAmt(t, 101) : 0 });
      F(Y.wm.f, t, { smile: t > 9 ? 1 : .2, look: [.3, .2] });
    });
    Wd.occ = []; Wd.center = [-.1, 1.2];
    Wd.cam = C4(dur,
      HH(truck(WIDE, { dur: dur * .25, dist0: 3.4, dist1: 3.2, h0: 1.4, h1: 1.5, a0: -8, a1: 8, fov0: 44, fov1: 42 }), 61),
      HH(punch(pushIn([WMX, .5, -.1], { dur: dur * .25, dist0: 2.8, dist1: 2.5, h0: .9, h1: 1.0, a0: -6, a1: 6, fov0: 40, fov1: 38 }), [dur * .25 * .5]), 62),
      HH(insert([WMX, .36, -.1], { dur: dur * .25, dist0: 1.9, dist1: 1.8, h0: 1.0, h1: 1.1, a0: 8, a1: -8, fov0: 36, fov1: 34 }), 63),
      HH(orbitShot(WIDE, { dur: dur * .25, dist0: 3.4, dist1: 3.2, h0: .6, h1: .7, a0: -12, a1: 10, fov0: 44, fov1: 44 }), 64));
    return Wd;
  }

  // ---------------------------------------------------------------- BEAT 5 (14, bad): the big dark shirt "גדולים" tries to slip into the spinning machine; the door snaps shut; red cross; the shirt bounces back to the rail; the machine shakes side to side; tag "לא להוסיף" Wd.pair = [Y.hero.g, Y.big.g];
  function s5(dur) {
    const Wd = mkWorld({}); const Y = room(Wd); Wd.heroes = [Y.hero.g, Y.wm.g];
    washedState(Y, .9);
    const CX = mark3d(Wd, 'cross', .6), SK = shock(Wd, 0xff5a5a);
    const TG = T2(Wd, 2.0, 'לא להוסיף', REDP, .42); Wd.pair = [Y.hero.g, Y.big.g];
    Wd.on(t => {
      Y.wm.drum.rotation.z = t * 6;
      const enter = sm(P(.6, 4.0, t)), back = sm(P(5.2, 6.8, t)), k = enter * (1 - back);
      Y.big.g.position.set(lerp(BIG_REST[0], DOOR_C[0] + .1, k), lerp(BIG_REST[1], DOOR_C[1] + .05, k), lerp(BIG_REST[2], DOOR_C[2] + .1, k));
      Y.wm.door.position.z = lerp(.6, .34, sm(P(3.8, 4.4, t)));
      const shake = t > 4.4 && t < 8 ? 1 : 0;
      Y.wm.g.rotation.z = .035 * Math.sin(t * 22) * shake;
      CX.set([.7, 1.7, -.7], popE(P(5.4, 6)) * .9, 0);
      SK.set([.7, 1.7, -.7], P(5.4, 5.8), 1.2);
      TG.set([0, TAG_Y, .6], popE(P(9.5, 10.3, t)), 0, 1);
      F(Y.hero.f, t, { smile: .3, look: [0, .2], talk: .4 * talkAmt(t, 131) });
      F(Y.wm.f, t, { smile: t > 4.4 ? -.4 : .2, look: [.3, .2], surprise: t > 4.4 && t < 7.5 ? 1 : 0, talk: t > 4.4 ? .4 * talkAmt(t, 141) : 0 });
    });
    Wd.occ = []; Wd.center = [.1, 1.3];
    Wd.cam = C4(dur,
      HH(truck(WIDE, { dur: dur * .25, dist0: 3.4, dist1: 3.2, h0: 1.4, h1: 1.5, a0: -8, a1: 8, fov0: 44, fov1: 42 }), 71),
      HH(punch(pushIn(WMT, { dur: dur * .25, dist0: 2.8, dist1: 2.5, h0: .9, h1: 1.0, a0: -6, a1: 6, fov0: 40, fov1: 38 }), [4.4]), 72),
      HH(insert([WMX, .45, -.1], { dur: dur * .25, dist0: 2.0, dist1: 1.9, h0: 1.0, h1: 1.1, a0: 8, a1: -8, fov0: 36, fov1: 34 }), 73),
      HH(orbitShot(WIDE, { dur: dur * .25, dist0: 3.4, dist1: 3.2, h0: .6, h1: .7, a0: -12, a1: 10, fov0: 44, fov1: 44 }), 74));
    return Wd;
  }

  // ---------------------------------------------------------------- BEAT 6 (14, good): the magnifier ring closes around ONLY the stain; the sponge dabs inside the ring; the stain shrinks to nothing; the shirt smiles; green check + sparkles; tag "רק הכתם"
  function s6(dur) {
    const Wd = mkWorld({}); const Y = room(Wd); Wd.heroes = [Y.hero.g, Y.wm.g];
    washedState(Y, .9);
    const ring = Array.from({ length: 10 }, () => { const b = ball(.022, 0xffd400); Wd.add(b); return b; });
    const sponge = box(.2, .12, .08, 0xffd33a); Wd.add(sponge);
    const sp = sparks(Wd, [STAIN[0], STAIN[1] + .3, -1.0], .3);
    const CK = mark3d(Wd, 'check', .6);
    const TG = T2(Wd, 2.4, 'רק הכתם', GOLDP, .42);
    const SPX = [STAIN[0] + .35, STAIN[1] + .3, STAIN[2] + .12], SPI = [STAIN[0], STAIN[1], STAIN[2] + .12];
    Wd.on(t => {
      const ringR = lerp(.34, .1, sm(P(.8, 3.0, t)));
      ring.forEach((b, i) => {
        const a = i / 10 * 2 * PI;
        b.visible = t > .5;
        b.position.set(STAIN[0] + Math.cos(a) * ringR, STAIN[1] + Math.sin(a) * ringR, STAIN[2] + .1);
      });
      Y.hero.stain.scale.setScalar(Math.max(.001, 1 - sm(P(3.6, 6.4, t))));
      const inK = sm(P(2.4, 3.6, t)), outK = sm(P(6.6, 8.0, t)), sk = inK * (1 - outK);
      const dab = t > 3.6 && t < 6.6 ? .03 * Math.abs(Math.sin(t * 9)) : 0;
      sponge.position.set(lerp(SPX[0], SPI[0], sk), lerp(SPX[1], SPI[1], sk) + dab, lerp(SPX[2], SPI[2], sk));
      sparkUp(sp, t, 6.8);
      CK.set([.7, 1.7, -.7], popE(P(7.4, 8.0, t)) * .9, 0);
      TG.set([0, TAG_Y, .6], popE(P(9.5, 10.3, t)), 0, 1);
      F(Y.hero.f, t, { smile: t > 7 ? 1 : .3, look: [0, .2], talk: t > 1 ? .4 * talkAmt(t, 151) : 0 });
      F(Y.wm.f, t, { smile: .4, look: [-.2, .2] });
      Y.hero.g.rotation.z = .03 * Math.sin(t * 2);
    });
    Wd.occ = []; Wd.center = [STAIN[0], 1.3];
    Wd.cam = C4(dur,
      HH(truck(WIDE, { dur: dur * .25, dist0: 3.2, dist1: 3.0, h0: 1.3, h1: 1.4, a0: -8, a1: 8, fov0: 44, fov1: 42 }), 91),
      HH(punch(pushIn(HF, { dur: dur * .25, dist0: 2.2, dist1: 2.0, h0: 1.3, h1: 1.4, a0: -6, a1: 6, fov0: 40, fov1: 38 }), [6.4]), 92),
      HH(insert([STAIN[0], STAIN[1], -1.1], { dur: dur * .25, dist0: 1.6, dist1: 1.5, h0: 1.25, h1: 1.25, a0: 8, a1: -8, fov0: 36, fov1: 34 }), 93),
      HH(orbitShot(WIDE, { dur: dur * .25, dist0: 3.2, dist1: 3.0, h0: .6, h1: .7, a0: -12, a1: 10, fov0: 44, fov1: 44 }), 94));
    return Wd;
  }

  // ---------------------------------------------------------------- ANSWER (20): the clean smiling shirt on the rail, the sponge on one side, the calm padlocked machine on the other, the strip behind; slow crane. NO red cross.
  function answer(dur) {
    const Wd = mkWorld({}); const Y = room(Wd); Wd.heroes = [Y.hero.g, Y.wm.g];
    washedState(Y, .2);
    Y.seg.forEach(S => { S.amb.visible = false; S.dim.visible = false; S.grn.visible = true; });
    Y.hero.stain.scale.setScalar(.001);
    const sponge = box(.2, .12, .08, 0xffd33a); Wd.add(sponge);
    const sp = sparks(Wd, [HERO[0], 1.45, -.9], .4);
    Wd.on(t => {
      Y.hero.g.position.y = RAIL_Y + .03 * Math.sin(t * .8);
      sparkUp(sp, t, 0);
      sponge.position.set(SPONGE_REST[0], SPONGE_REST[1] + .05 * Math.sin(t * 2.4), SPONGE_REST[2]);
      F(Y.hero.f, t, { smile: 1, look: [0, .2], talk: .4 * talkAmt(t, 3) });
      F(Y.wm.f, t, { smile: 1, look: [-.3, .2], talk: .3 * talkAmt(t, 4) });
    });
    Wd.occ = []; Wd.center = [0, 1.3]; Wd.ansD = 6.4;
    Wd.camAns = cuts([[dur, HH(crane([0, 1.6, -1.0], { dur: dur, dist0: 5.2, dist1: 4.8, h0: .9, h1: 1.6, a0: 8, a1: -6, fov0: 42, fov1: 42, ease: 'out' }), 25)]]);
    return Wd;
  }

  return { hook, scenes: [s1, s2, s3, s4, s5, s6], answer };
};

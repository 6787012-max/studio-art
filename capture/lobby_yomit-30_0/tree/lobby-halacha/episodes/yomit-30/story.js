// yomit-30 story: "תבשיל מסיר הבשר" (halacha yomit 30). Storyboard A in storyboards_v31.md. Rewritten 01/12/2026 (fix round 4).
// NO people, NO figures. Heroes: a low wide COOKING POT with a face and a POTATO with a face, side by side on a warm counter.
// Rules of this version: meat never in the child's bowl; no candles (the goblet is a wide low silver cup); nothing in front of a hero face;
// no ball above the potato; faces stay inside NDC y -0.2..0.68. Everything is a function of local time t.
window.STORY = function (K) {
  const { THREE, box, cyl, ball, mkWorld, cuts, pullOut, pushIn, orbitShot, crane, handheld, punch, face, talkAmt,
          mark3d, shock, popE, ease, prog, clamp, lerp, texPlane, bill, fitText, FONT } = K;
  const HH = (c, sd) => handheld(c, .03, sd);
  const sm = ease.sm, P = (a, b, t) => prog(t, a, b), PI = Math.PI;
  const FB = { talk: 0, smile: .3, look: [0, 0], surprise: 0, open: 1 };
  const F = (f, t, o) => f.set(t, Object.assign({}, FB, o));
  // one camera shot: fn(target, ...) with dur, [dist0,dist1], [h0,h1], [a0,a1], [fov0,fov1], handheld seed, optional punch times
  const V = (fn, tg, dur, d, h, a, f, sd, pn) => {
    let c = fn(tg, { dur, dist0: d[0], dist1: d[1], h0: h[0], h1: h[1], a0: a[0], a1: a[1], fov0: f[0], fov1: f[1] });
    if (pn) c = punch(c, pn);
    return HH(c, sd);
  };

  // ---------------------------------------------------------------- positions (metres; back wall at z=-2.4, camera on +z)
  const TOP_Y = .8;
  const POT = [-.4, TOP_Y, -1.5], SPUD = [1.2, TOP_Y, -1.5];
  const LID = [3.2, TOP_Y + .025, -1.9];
  const MEAT_R = [2.75, TOP_Y, -1.45];                     // the meat rests here in s3 (right of the potato, clear gap)
  const BOWL = [-1.5, TOP_Y, -1.5];                        // the child's bowl: left of the pot, never in front of it
  const STRIP_Y = 1.5, STRIP_Z = -2.22, SEG0 = 1.5, SEG_DX = -.375;
  const CROSS = [.55, 1.1, -1.3];                          // mark low in the gap between the heroes, behind the face planes
  const TAGL = [.5, 1.58, -1.8];                           // beat tag above the gap between the heroes (centred, never over a face)
  const CLR_FLOOR = 0xb98a5a;
  const REDP = ['#ffe3e3', '#8a1a1a', '#d33b3b'];
  const GREENP = ['#e4f8e6', '#1f6a2a', '#3f9a4a'];
  const BLUEP = ['#dbe9ff', '#14408f', '#2f6ad0'];
  const GOLDP = ['#fff3c4', '#7a5200', '#d4a017'];

  // ---------------------------------------------------------------- tags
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
  const T2 = (Wd, w, text, pal, h) => bb(Wd, w, h || .38, drawTag(text, pal[0], pal[1], pal[2]));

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
  function stripSet(Y, t, A) {
    Y.seg.forEach((S, i) => { S.amb.visible = A ? t > A[i] : false; S.dim.visible = !S.amb.visible; });
  }

  // padlock: gold body, a three-bar shackle that can lift (no cylinders)
  function makeLock(parent, p) {
    const g = new THREE.Group(); g.position.set(p[0], p[1], p[2]); parent.add(g);
    g.add(box(.14, .1, .05, 0xd4a017));
    const sh = new THREE.Group(); sh.position.y = .05; g.add(sh);
    [-.04, .04].forEach(x => { const b = box(.02, .07, .02, 0xb0b0b0); b.position.set(x, .035, 0); sh.add(b); });
    const top = box(.1, .02, .02, 0xb0b0b0); top.position.y = .07; sh.add(top);
    return { g, sh };
  }
  const star = (c, cx, cy, R, col) => { c.beginPath(); for (let k = 0; k < 10; k++) { const r = k % 2 ? R * .45 : R, a = -PI / 2 + k * PI / 5; c.lineTo(cx + Math.cos(a) * r, cy + Math.sin(a) * r); }
    c.closePath(); c.fillStyle = col; c.fill(); c.lineWidth = R * .12; c.strokeStyle = '#7a3a56'; c.stroke(); };
  const drawStars = (c, W, H) => { c.fillStyle = '#ff9fc0'; c.beginPath(); c.roundRect(0, 0, W, H, H * .25); c.fill();
    ['#ffe34a', '#4aa8ff', '#3fbf5b', '#ff8a2a', '#ffffff'].forEach((col, i) => star(c, W * (.11 + i * .195), H * (i % 2 ? .62 : .42), H * .3, col)); };
  const ellip = (r, col, sx, sy, sz) => { const b = ball(r, col); b.scale.set(sx, sy, sz); return b; };

  // ---------------------------------------------------------------- the kitchen: wall, strip, counter, the POT and the POTATO (heroes), every prop hidden until a beat needs it
  function room(Wd) {
    const back = box(12, 6, .2, 0xf3e3c8); back.position.set(0, 2.5, -2.4); Wd.add(back);
    const floor = box(14, .1, 10, CLR_FLOOR); floor.position.set(0, -.05, -1.2); Wd.add(floor);
    const win = box(1.0, 1.0, .05, 0xbfe6ff); win.position.set(-3.2, 1.8, -2.37); Wd.add(win);
    const counter = box(6.4, .8, 1.4, 0xc9a27a); counter.position.set(.4, .4, -1.5); Wd.add(counter);

    const sBack = box(3.5, .34, .04, 0xf6e6c0); sBack.position.set(0, STRIP_Y, STRIP_Z - .02); Wd.add(sBack);
    const sLab = texPlane(1.3, .26, drawTag('תשעת הימים', '#f6e6c0', '#5a3010', '#b8862a'), { cw: 512 });
    sLab.position.set(-1.0, 1.82, STRIP_Z + .02); Wd.add(sLab); sLab.visible = false;
    const firstLab = texPlane(.6, .22, drawTag('ראש חודש', GOLDP[0], GOLDP[1], GOLDP[2]), { cw: 512 });
    firstLab.position.set(1.5, 1.42, STRIP_Z + .03); Wd.add(firstLab); firstLab.visible = false;
    const seg = Array.from({ length: 9 }, (_, i) => {
      const x = SEG0 + i * SEG_DX;
      const mk = (col, vis) => { const b = box(.3, .22, .05, col); b.position.set(x, STRIP_Y, STRIP_Z); b.visible = vis; Wd.add(b); return b; };
      return { dim: mk(0xcfc8b8, true), amb: mk(0xffc53a, false), grn: mk(0x3fbf5b, false) };
    });

    // POT (hero): low and wide, orange-red, two small side handles, face on the front, a cream band low on the front (a plane, for mustSee)
    const pot = new THREE.Group(); pot.position.set(POT[0], POT[1], POT[2]); Wd.add(pot);
    const potBody = cyl(.5, .46, .4, 0xe0562b); potBody.position.y = .2; pot.add(potBody);
    const potRim = cyl(.52, .5, .05, 0x8a3a1a); potRim.position.y = .41; pot.add(potRim);
    [-1, 1].forEach(s => { const h = box(.14, .08, .1, 0x9a4a2a); h.position.set(s * .56, .26, 0); pot.add(h); });
    const potF = face(Wd, { w: .34, parent: pot, pos: [0, .25, .53], seed: 7 });
    const potDecal = texPlane(.44, .06, (c, W, H) => { c.fillStyle = '#ffe2b8'; for (let i = 0; i < 9; i++) c.fillRect(W * (.03 + i * .11), H * .12, W * .06, H * .76); }, { cw: 512 });
    potDecal.position.set(0, .412, .514); pot.add(potDecal);

    // POTATO (hero): one brown ellipsoid, wider than tall, face on the front, a row of dark spots low on the front
    const spud = new THREE.Group(); spud.position.set(SPUD[0], SPUD[1], SPUD[2]); Wd.add(spud);
    const spudBall = ball(.3, 0xb8864b); spudBall.scale.set(1.35, .85, 1); spudBall.position.y = .26; spud.add(spudBall);
    if (spudBall.material) spudBall.material = spudBall.material.clone();
    const spudF = face(Wd, { w: .3, parent: spud, pos: [0, .27, .32], seed: 8 });
    const spudDecal = texPlane(.3, .07, (c, W, H) => { c.fillStyle = '#6b4420'; for (let i = 0; i < 5; i++) { c.beginPath(); c.arc(W * (.12 + i * .19), H * .5, H * .3, 0, 2 * PI); c.fill(); } }, { cw: 512 });
    spudDecal.position.set(0, .07, .215); spud.add(spudDecal);

    // the lid lies flat at the far right of the counter (never on the pot)
    const lid = new THREE.Group(); lid.position.set(LID[0], LID[1], LID[2]); Wd.add(lid); lid.visible = false;
    lid.add(cyl(.36, .36, .05, 0x8a8a92));
    const knob = ball(.04, 0x5a5a62); knob.position.y = .05; lid.add(knob);

    // wine bottle without a face (only s1)
    const wine = new THREE.Group(); Wd.add(wine); wine.visible = false;
    const wb = cyl(.085, .085, .3, 0x2f5a2f); wb.position.y = .15; wine.add(wb);
    const wn = cyl(.035, .035, .12, 0x2f5a2f); wn.position.y = .36; wine.add(wn);
    const wl = texPlane(.16, .11, drawTag('יין', '#ffffff', '#5a3010', '#b8862a'), { cw: 256 });
    wl.position.set(0, .15, .09); wine.add(wl);

    // the meat: a rounded red-brown chunk with a bone-white bone lying along its top (no book shape); a small label plane on the front
    const meat = new THREE.Group(); Wd.add(meat); meat.visible = false;
    const mb = ellip(.15, 0x8a2a2a, 1.3, .72, .95); mb.position.y = .11; meat.add(mb);
    const bn = cyl(.022, .022, .3, 0xf4efe0); bn.rotation.z = PI / 2; bn.position.set(0, .215, 0); meat.add(bn);
    [-.15, .15].forEach(x => { const e = ball(.04, 0xf4efe0); e.position.set(x, .215, 0); meat.add(e); });
    const meatLab = texPlane(.3, .11, drawTag('בשר', REDP[0], REDP[1], REDP[2]), { cw: 256 });
    meatLab.position.set(0, .1, .155); meat.add(meatLab); meatLab.visible = false;

    // child's bowl: pink, with a flat panel of coloured stars on its front (a plane), light golden gravy and yellow-beige potatoes inside (no meat)
    const bowl = new THREE.Group(); bowl.position.set(BOWL[0], BOWL[1], BOWL[2]); Wd.add(bowl); bowl.visible = false;
    const bowlB = cyl(.34, .22, .22, 0xff9fc0); bowlB.position.y = .11; bowl.add(bowlB);
    const gravy = cyl(.3, .3, .012, 0xf3cf6a); gravy.position.y = .226; bowl.add(gravy);
    const bPots = [[-.12, .02], [.1, .06], [0, -.11]].map(([x, z]) => { const p = ellip(.085, 0xe9d07a, 1.15, .9, 1); p.position.set(x, .27, z); bowl.add(p); return p; });
    const stars = texPlane(.56, .17, drawStars, { cw: 512 }); stars.position.set(0, .135, .29); bowl.add(stars);

    // juice carton and the cup it pours into (only s4)
    const juice = new THREE.Group(); Wd.add(juice); juice.visible = false;
    const jb = box(.26, .4, .2, 0x7a3ea0); jb.position.y = .2; juice.add(jb);
    const jl = texPlane(.24, .14, drawTag('מיץ ענבים', '#ffffff', '#5a1a7a', '#7a3ea0'), { cw: 512 });
    jl.position.set(0, .22, .105); juice.add(jl);
    const cup = cyl(.06, .05, .12, 0xffffff); cup.visible = false; Wd.add(cup);

    return { pot, potF, potDecal, spud, spudF, spudBall, spudDecal, sBack, sLab, firstLab, lid, wine, meat, meatLab, bowl, gravy, bPots, juice, cup, seg };
  }
  function setHeroes(Wd, Y) { Wd.heroes = [Y.pot, Y.spud]; Wd.pair = [Y.pot, Y.spud]; }
  const heroSee = (Y, from, to) => [{ g: Y.potDecal, name: 'pot', from, to, minW: .03 }, { g: Y.spudDecal, name: 'spud', from, to, minW: .03 }];

  // ================================================================ HOOK 0-14
  function hook(dur) {
    const Wd = mkWorld({}); const Y = room(Wd); setHeroes(Wd, Y);
    Y.meat.visible = true;
    const drops = Array.from({ length: 6 }, () => { const b = ball(.04, 0x7a4a18); b.visible = false; Wd.add(b); return b; });
    // thin transparent steam from the POT only (never above the potato)
    const steam = Array.from({ length: 5 }, () => { const m = new THREE.Mesh(new THREE.SphereGeometry(.07, 10, 8), new THREE.MeshBasicMaterial({ color: 0xffffff, transparent: true, opacity: .3, depthWrite: false, fog: false })); m.visible = false; Wd.add(m); return m; });
    Wd.on(t => {
      const g = sm(P(1.5, 6.5, t));
      Y.meat.position.set(lerp(-1.3, -2.7, g), TOP_Y, -1.5);
      drops.forEach((b, j) => {
        const u = clamp(((t - 1) * .35 + j / 6) % 1, 0, 1);
        b.visible = t > 1 && t < 8;
        b.position.set(lerp(-.1, .95, u), lerp(1.12, 1.06, u) + .15 * Math.sin(u * PI), lerp(-1.4, -1.5, u));
      });
      steam.forEach((m, i) => {
        const u = (t * .35 + i / 5) % 1;
        m.visible = t > .4;
        m.position.set(POT[0] + .22 * Math.sin(u * 5 + i * 1.7), 1.32 + u * .4, POT[2] - .05);
        m.scale.set(.55, 1.6 * (.6 + u), .55); m.material.opacity = .3 * (1 - u);
      });
      Y.spud.rotation.z = .03 * Math.sin(t * 1.5);
      F(Y.spudF, t, { smile: -.4, look: [-.3, .2], talk: t > 1 ? .4 * talkAmt(t, 61) : 0 });
      F(Y.potF, t, { smile: .2, look: [.3, .2], talk: t > 9 ? .4 * talkAmt(t, 62) : 0 });
    });
    Wd.occ = []; Wd.center = [.4, 1.2]; Wd.qPos = [.45, -1.0];
    Wd.cam = cuts([
      [3.5, V(pullOut, [.4, 1.1, -1.5], 3.5, [2.4, 2.9], [.35, .45], [4, -3], [36, 38], 41)],
      [4, V(pushIn, [.5, 1.12, -1.5], 4, [3.5, 3.0], [.5, .4], [-6, 4], [44, 40], 42)],
      [3.5, V(orbitShot, [.4, 1.1, -1.5], 3.5, [3.4, 3.2], [.5, .55], [-10, 8], [42, 42], 43)],
      [3, V(pushIn, [.4, 1.1, -1.5], 3, [3.3, 2.8], [.45, .4], [6, -4], [42, 38], 44, [1.8])]]);
    return Wd;
  }

  // ================================================================ BEAT 1 (14, bad): marker on the first day; meat and wine slide toward the pot from the left, a padlock snaps, red cross, they go back; tag "בשר ויין"
  function s1(dur) {
    const Wd = mkWorld({}); const Y = room(Wd); setHeroes(Wd, Y);
    Y.meat.visible = true; Y.wine.visible = true; Y.firstLab.visible = true; Y.lid.visible = true;
    const CX = mark3d(Wd, 'cross', .45), SK = shock(Wd, 0xff5a5a);
    const TG = T2(Wd, 1.5, 'בשר ויין', REDP);
    const mark = ball(.06, 0xffd400); mark.visible = false; Wd.add(mark);
    const LK = makeLock(Wd, [-1.4, 1.25, -1.75]); LK.g.visible = false;
    const A1 = [2.4, 99, 99, 99, 99, 99, 99, 99, 99];
    Wd.on(t => {
      stripSet(Y, t, A1);
      const ml = sm(P(1, 2.4, t));
      mark.visible = t > 1; mark.position.set(SEG0, lerp(2.4, STRIP_Y + .2, ml), STRIP_Z + .08);
      const k = sm(P(3, 5, t)) * (1 - sm(P(7, 8.5, t)));
      Y.meat.position.set(lerp(-2.3, -1.4, k), TOP_Y, -1.5);
      Y.wine.position.set(lerp(-2.4, -1.5, k), TOP_Y, -2.0);
      const lk = popE(P(4.8, 5.3, t)) * (1 - P(7.2, 7.8, t));
      LK.g.visible = lk > .01; LK.g.scale.setScalar(Math.max(.001, lk));
      Y.pot.rotation.z = .03 * Math.sin(t * 3) * (t > 5 ? 1 : 0);
      CX.set(CROSS, popE(P(5.6, 6.2, t)) * .9, 0);
      SK.set(CROSS, P(5.6, 6.4, t), 1.2);
      TG.set(TAGL, popE(P(7, 7.8, t)), 0, 1);
      F(Y.potF, t, { smile: -.6, look: [-.2, .2], surprise: t > 5.6 && t < 8 ? 1 : 0, talk: t < 4 ? 0 : .4 * talkAmt(t, 71) });
      F(Y.spudF, t, { smile: -.2, look: [-.2, .2], talk: t < 4 ? .3 * talkAmt(t, 72) : 0 });
    });
    Wd.occ = []; Wd.center = [.4, 1.2];
    Wd.mustSee = heroSee(Y, 1, 13.5).concat([{ g: TG.g, name: 's1-tag', from: 8.5, to: 13.5, minW: .06 }]);
    Wd.cam = cuts([
      [3.5, V(orbitShot, [.4, 1.1, -1.5], 3.5, [3.5, 3.4], [.5, .5], [-10, 6], [44, 44], 11)],
      [4.5, V(pushIn, [0, 1.1, -1.5], 4.5, [3.5, 3.1], [.5, .4], [8, -4], [44, 40], 12, [2.3])],
      [3, V(orbitShot, [.4, 1.1, -1.5], 3, [3.4, 3.5], [.45, .5], [8, -8], [44, 44], 13)],
      [3, V(pullOut, [.4, 1.1, -1.5], 3, [3.3, 3.7], [.45, .5], [-4, 4], [44, 44], 14)]]);
    return Wd;
  }

  // ================================================================ BEAT 2 (14, neutral): two arrows above the strip, blue "אשכנז" from the START of the first day, green "עדות המזרח" from its END
  function s2(dur) {
    const Wd = mkWorld({}); const Y = room(Wd); setHeroes(Wd, Y); Y.firstLab.visible = true; Y.lid.visible = true;
    const lblB = T2(Wd, 1.0, 'אשכנז', BLUEP, .36), lblG = T2(Wd, 1.3, 'עדות המזרח', GREENP, .36);
    const shB = box(1, .05, .05, 0x2f6ad0), hdB = box(.1, .1, .05, 0x2f6ad0);
    const shG = box(1, .05, .05, 0x1f8a3a), hdG = box(.1, .1, .05, 0x1f8a3a);
    [shB, hdB, shG, hdG].forEach(m => Wd.add(m));
    const arrowSet = (sh, hd, x0, y, L) => {
      sh.visible = hd.visible = L > .01;
      sh.scale.x = Math.max(.001, L); sh.position.set(x0 - L / 2, y, STRIP_Z + .06);
      hd.position.set(x0 - L - .04, y, STRIP_Z + .06);
    };
    Wd.on(t => {
      const bl = .85 * sm(P(1.5, 5, t)), gl = .75 * sm(P(2.5, 6, t));
      arrowSet(shB, hdB, SEG0 + .15, 1.8, bl);         // blue: START of the first day (its right edge)
      arrowSet(shG, hdG, SEG0 - .15, 1.66, gl);        // green: END of the first day (its left edge)
      lblB.set([1.9, 1.8, -1.2], popE(P(3.5, 4.3, t)), 0, 1);
      lblG.set([.1, 1.66, -1.2], popE(P(4.7, 5.5, t)), 0, 1);
      Y.pot.rotation.z = .02 * Math.sin(t * .8);
      F(Y.potF, t, { smile: .2, look: [.4 * Math.sin(t * .6), .2], talk: t > 1 ? .4 * talkAmt(t, 81) : 0 });
      F(Y.spudF, t, { smile: .2, look: [.3 * Math.sin(t * .6 + 1), .2], talk: t > 1 ? .3 * talkAmt(t, 82) : 0 });
    });
    Wd.occ = []; Wd.center = [.4, 1.2];
    Wd.mustSee = [{ g: lblB.g, name: 's2-ashkenaz', from: 5.5, to: 13.5, minW: .08 }, { g: lblG.g, name: 's2-edot', from: 5.5, to: 13.5, minW: .08 }];
    Wd.cam = cuts([
      [4, V(pullOut, [.9, 1.2, -1.5], 4, [3.3, 3.7], [.45, .5], [-4, 4], [44, 44], 21)],
      [4, V(orbitShot, [.8, 1.2, -1.5], 4, [3.7, 3.6], [.5, .5], [-14, 8], [44, 44], 22)],
      [3, V(pushIn, [.7, 1.2, -1.5], 3, [3.8, 3.4], [.5, .45], [6, -4], [44, 44], 23)],
      [3, V(orbitShot, [.8, 1.2, -1.5], 3, [3.4, 3.6], [.45, .5], [8, -10], [44, 44], 24)]]);
    return Wd;
  }

  // ================================================================ BEAT 3 (14, bad): the meat stays beside the potato (clear gap); 10 big red-brown drops arc across the gap into the potato, which turns browner; red cross; plain blue card "יש מקילים"
  function s3(dur) {
    const Wd = mkWorld({}); const Y = room(Wd); setHeroes(Wd, Y);
    Y.meat.visible = true; Y.meatLab.visible = true;
    const CX = mark3d(Wd, 'cross', .45), SK = shock(Wd, 0xff5a5a);
    const TG = T2(Wd, 2.2, 'התבשל עם בשר', REDP);
    const CARD = T2(Wd, 1.3, 'יש מקילים', BLUEP, .36);
    // the drop group: a faint dashed flow arrow (plane) and ten drops of diameter 0.10
    const dropG = new THREE.Group(); Wd.add(dropG);
    const flow = texPlane(.9, .5, (c, W, H) => { c.strokeStyle = 'rgba(190,70,30,.6)'; c.lineWidth = H * .07; c.setLineDash([H * .12, H * .1]);
      c.beginPath(); c.moveTo(W * .92, H * .78); c.quadraticCurveTo(W * .5, -H * .25, W * .12, H * .72); c.stroke();
      c.setLineDash([]); c.fillStyle = 'rgba(190,70,30,.75)'; c.beginPath(); c.moveTo(W * .04, H * .8); c.lineTo(W * .2, H * .56); c.lineTo(W * .24, H * .86); c.closePath(); c.fill(); }, { cw: 512 });
    flow.position.set(2.05, 1.25, -1.6); dropG.add(flow);
    const drops = Array.from({ length: 10 }, () => { const b = ball(.05, 0xa0381a); b.visible = false; dropG.add(b); return b; });
    Wd.on(t => {
      const gl = sm(P(7.4, 9.2, t));
      Y.meat.position.set(lerp(MEAT_R[0], MEAT_R[0] + 1.8, gl), TOP_Y, MEAT_R[2]);
      dropG.visible = t > 1.2 && t < 7.6;
      drops.forEach((b, j) => {
        const u = ((t - 1.2) / 1.7 + j / 10) % 1;
        b.visible = t > 1.2 + j * .17 && t < 7.4;
        b.position.set(lerp(2.5, 1.5, u), lerp(.98, 1.0, u) + .4 * Math.sin(u * PI), -1.47);
      });
      CX.set(CROSS, popE(P(6.2, 6.8, t)) * .9 * (1 - P(7.9, 8.4, t)), 0);
      SK.set(CROSS, P(6.2, 6.6, t), 1.2);
      TG.set(TAGL, popE(P(6.6, 7.4, t)), 0, 1);
      CARD.set([2.2, 1.4, -1.2], popE(P(7.8, 8.4, t)), 0, 1);
      F(Y.spudF, t, { smile: t > 6.2 ? -.4 : -.1, look: [.4, .2], surprise: t > 6.2 && t < 8.5 ? 1 : 0, talk: t < 5 ? .4 * talkAmt(t, 91) : 0 });
      F(Y.potF, t, { smile: -.3, look: [.3, .2], talk: t > 5 ? .4 * talkAmt(t, 92) : 0 });
      Y.pot.rotation.z = .02 * Math.sin(t * 2);
      const br = sm(P(1.2, 7, t)), mat = Y.spudBall.material;   // the potato browns while the drops enter its side
      if (mat && mat.color) mat.color.copy(new THREE.Color(0xb8864b).lerp(new THREE.Color(0x5a2e0c), br));
    });
    Wd.occ = []; Wd.center = [.4, 1.2];
    Wd.mustSee = [{ g: Y.meat, name: 's3-meat', from: 1.5, to: 7, minW: .04 }, { g: dropG, name: 's3-drops', from: 2, to: 7, minW: .1 },
      { g: CARD.g, name: 's3-card', from: 8.5, to: 13.5, minW: .12 }];
    Wd.cam = cuts([
      [4, V(orbitShot, [1.4, 1.1, -1.5], 4, [3.6, 3.5], [.5, .5], [-10, 6], [44, 44], 31)],
      [3.6, V(pushIn, [1.2, 1.1, -1.4], 3.6, [3.5, 3.2], [.5, .4], [6, -6], [44, 42], 32, [2.2])],
      [6.4, V(orbitShot, [1.4, 1.1, -1.5], 6.4, [3.6, 3.8], [.5, .5], [-8, 10], [44, 44], 33)]]);
    return Wd;
  }

  // ================================================================ BEAT 4 (16, bad): the juice carton slides in beside the potato; a purple stream pours toward a cup and stops in the air; red cross; the stream goes back; the cross is gone by 8.2; tag "מיץ ענבים"
  function s4(dur) {
    const Wd = mkWorld({}); const Y = room(Wd); setHeroes(Wd, Y);
    Y.juice.visible = true; Y.cup.visible = true;
    const CART0 = [3.2, TOP_Y, -2.0], CART_P = [1.8, TOP_Y, -2.0], CUP = [1.8, TOP_Y, -.9];
    Y.cup.position.set(CUP[0], TOP_Y + .06, CUP[2]);
    const CX = mark3d(Wd, 'cross', .45), SK = shock(Wd, 0xff5a5a);
    const TG = T2(Wd, 1.6, 'מיץ ענבים', REDP);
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
      const fadeX = 1 - P(7.6, 8.2, t);   // the red cross and its shock leave before the tag is read
      CX.set(CROSS, popE(P(4.8, 5.4, t)) * .9 * fadeX, 0);
      SK.set(CROSS, P(4.8, 5.2, t), 1.2 * fadeX);
      Y.spud.rotation.z = .035 * Math.sin(t * 18) * (t > 5.2 && t < 9 ? 1 : 0);
      TG.set(TAGL, popE(P(9, 9.8, t)), 0, 1);
      F(Y.potF, t, { smile: -.4, look: [.4, .2], surprise: t > 4.8 && t < 7 ? 1 : 0, talk: t > 1 ? .3 * talkAmt(t, 111) : 0 });
      F(Y.spudF, t, { smile: t > 5.2 ? -.6 : -.1, look: [.2, .2], surprise: t > 5.2 && t < 8 ? 1 : 0, talk: t < 4 ? .3 * talkAmt(t, 112) : 0 });
    });
    Wd.occ = []; Wd.center = [.4, 1.2];
    Wd.mustSee = [{ g: TG.g, name: 's4-tag', from: 10.5, to: 15.5, minW: .08 }];
    Wd.cam = cuts([
      [4, V(orbitShot, [1.3, 1.1, -1.5], 4, [3.6, 3.4], [.5, .5], [-10, 6], [44, 44], 61)],
      [4.4, V(pushIn, [1.0, 1.1, -1.4], 4.4, [3.5, 3.3], [.5, .4], [6, -6], [44, 42], 62, [.8])],
      [4, V(orbitShot, [.8, 1.1, -1.5], 4, [3.5, 3.5], [.5, .5], [8, -8], [44, 44], 63)],
      [3.6, V(pullOut, [.9, 1.1, -1.5], 3.6, [3.1, 3.6], [.45, .5], [-4, 4], [44, 44], 64)]]);
    return Wd;
  }

  // ================================================================ BEAT 5 (14, good): the child's bowl hops in on the left; three yellow-beige potatoes and light golden gravy fly from the pot into it; green check; tag "לקטנים". NO meat anywhere.
  function s5(dur) {
    const Wd = mkWorld({}); const Y = room(Wd); setHeroes(Wd, Y);
    Y.bowl.visible = true; Y.lid.visible = true;
    Y.gravy.visible = false; Y.bPots.forEach(p => { p.visible = false; });
    const CK = mark3d(Wd, 'check', .3), SPK = sparks(Wd, [-1.5, 1.5, -1.3], .3);
    const TG = T2(Wd, 1.9, 'לקטנים', GREENP, .3);
    const flyers = [0, 1, 2].map(() => { const b = ellip(.085, 0xe9d07a, 1.15, .9, 1); b.visible = false; Wd.add(b); return b; });
    const gravy = Array.from({ length: 6 }, () => { const b = ball(.03, 0xe0b040); b.visible = false; Wd.add(b); return b; });
    Wd.on(t => {
      const hop = P(.8, 3, t), hk = sm(hop);
      Y.bowl.position.set(lerp(BOWL[0] - 1.4, BOWL[0], hk), BOWL[1] + .25 * Math.sin(clamp(hop, 0, 1) * PI), BOWL[2]);
      flyers.forEach((b, i) => {
        const f = sm(P(2.6 + i * .6, 4.4 + i * .6, t));
        b.visible = t > 2.6 + i * .6 && f < 1;
        const s = [-.85, 1.5, -1.5], e = [BOWL[0] + [-.12, .1, 0][i], BOWL[1] + .27, BOWL[2] + [.02, .06, -.11][i]];
        b.position.set(lerp(s[0], e[0], f), lerp(s[1], e[1], f) + .3 * Math.sin(f * PI), lerp(s[2], e[2], f));
        Y.bPots[i].visible = f >= 1;
      });
      Y.gravy.visible = t > 3.6;
      gravy.forEach((b, j) => {
        const u = ((t - 2.6) * .45 + j / 6) % 1;
        b.visible = t > 2.6 && t < 6.4;
        b.position.set(lerp(-.85, BOWL[0], u), lerp(1.5, BOWL[1] + .24, u) + .15 * Math.sin(u * PI), -1.5);
      });
      CK.set([-1.5, 1.5, -1.3], popE(P(6.4, 7, t)) * .9, 0);
      sparkUp(SPK, t, 6.6, 9.4);
      TG.set([-.4, 1.41, -1.8], popE(P(7.4, 8.2, t)), 0, 1);
      F(Y.potF, t, { smile: t > 6.6 ? 1 : .3, look: [-.4, .2], talk: t > 1 ? .4 * talkAmt(t, 121) : 0 });
      F(Y.spudF, t, { smile: .3, look: [-.5, .2], talk: t < 6 ? .3 * talkAmt(t, 122) : 0 });
    });
    Wd.occ = []; Wd.center = [.4, 1.2];
    Wd.mustSee = [{ g: Y.bowl, name: 's5-bowl', from: 4, to: 13.5, minW: .15 }, { g: TG.g, name: 's5-tag', from: 8.5, to: 13.5, minW: .07 }];
    Wd.cam = cuts([
      [3.6, V(orbitShot, [-.4, 1.1, -1.45], 3.6, [3.5, 3.3], [.4, .4], [-4, 6], [44, 44], 71)],
      [5, V(pushIn, [-.85, 1.03, -1.45], 5, [2.8, 2.7], [.3, .3], [8, 4], [36, 36], 72, [3.0])],
      [5.4, V(orbitShot, [-.8, 1.03, -1.45], 5.4, [2.6, 2.7], [.3, .3], [4, 10], [36, 36], 73)]]);
    return Wd;
  }

  // ================================================================ BEAT 6 (14, good): golden light sweeps the wall; the Shabbat set (white cloth, round white plate, two challot under a cover, a wide low silver cup) glides in on the right; the padlock opens; the meat lies flat on the plate; red wine drops fill the cup; green check; tag "שבת"
  function s6(dur) {
    const Wd = mkWorld({}); const Y = room(Wd); setHeroes(Wd, Y);
    Y.meat.visible = true; Y.firstLab.visible = false;
    const CK = mark3d(Wd, 'check', .45), SPK = sparks(Wd, CROSS, .28);
    const TG = T2(Wd, 1.6, 'שבת', GOLDP);
    // the set (positions are absolute; the group slides in on x)
    const sh = new THREE.Group(); sh.position.set(2.2, 0, 0); Wd.add(sh);
    const cloth = box(1.4, .02, .7, 0xffffff); cloth.position.set(2.5, TOP_Y + .01, -1.4); sh.add(cloth);
    const plate = cyl(.3, .27, .03, 0xfafafa); plate.position.set(2.2, TOP_Y + .035, -1.35); sh.add(plate);
    [2.65, 2.9].forEach(x => { const c = box(.24, .1, .15, 0xd9a45a); c.position.set(x, TOP_Y + .07, -1.75); sh.add(c); });
    const cover = box(.56, .03, .22, 0xf5f0e6); cover.position.set(2.78, TOP_Y + .145, -1.75); sh.add(cover);
    const GOB = [2.85, TOP_Y + .02, -1.2];
    const gob = new THREE.Group(); gob.position.set(GOB[0], GOB[1], GOB[2]); sh.add(gob);   // a wide, low silver cup: width .4, height .2
    const gBase = cyl(.1, .11, .02, 0xd0d4dc); gBase.position.y = .01; gob.add(gBase);
    const gStem = cyl(.024, .024, .07, 0xd0d4dc); gStem.position.y = .055; gob.add(gStem);
    const gCup = cyl(.2, .08, .13, 0xd0d4dc); gCup.position.y = .155; gob.add(gCup);
    const wineS = texPlane(.34, .34, (c, W, H) => { c.fillStyle = '#9a1020'; c.beginPath(); c.arc(W / 2, H / 2, W * .48, 0, 2 * PI); c.fill();
      c.fillStyle = 'rgba(255,255,255,.35)'; c.beginPath(); c.arc(W * .38, H * .36, W * .08, 0, 2 * PI); c.fill(); }, { cw: 256 });
    wineS.rotation.x = -PI / 2; wineS.position.y = .226; gob.add(wineS);
    const LK = makeLock(Wd, [2.2, 1.35, -1.4]);
    const glowBand = new THREE.Mesh(new THREE.PlaneGeometry(1.0, 2.0), new THREE.MeshBasicMaterial({ color: 0xffd65a, transparent: true, opacity: .26, depthWrite: false, fog: false }));
    glowBand.position.set(-2.5, 1.4, -2.25); Wd.add(glowBand);
    const wd = Array.from({ length: 6 }, () => { const b = ball(.035, 0xc0202a); b.visible = false; Wd.add(b); return b; });
    Wd.on(t => {
      const sw = sm(P(.3, 3.4, t));
      glowBand.visible = sw > 0 && sw < 1; glowBand.position.x = lerp(-2.6, 3.6, sw);
      const g = sm(P(1, 4, t));
      sh.position.x = 2.2 * (1 - g);
      LK.g.position.x = 2.2 + 2.2 * (1 - g);
      LK.sh.position.y = .05 + .07 * sm(P(3.2, 4.2, t));
      const mv = sm(P(4.6, 6.8, t));
      Y.meat.position.set(lerp(3.9, 2.2, mv), TOP_Y + .05 + .12 * Math.sin(mv * PI), -1.35);
      wd.forEach((b, j) => {
        const u = ((t - 5.5) * .8 + j / 6) % 1;
        b.visible = t > 5.5 && t < 8.6;
        b.position.set(GOB[0], lerp(1.55, TOP_Y + .27, u), GOB[2]);
      });
      wineS.scale.setScalar(.6 + .4 * sm(P(5.5, 8.6, t)));
      CK.set(CROSS, popE(P(7.6, 8.2, t)) * .9, 0);
      sparkUp(SPK, t, 7.8, 9.6);
      TG.set(TAGL, popE(P(7, 7.8, t)), 0, 1);
      F(Y.potF, t, { smile: t > 8 ? 1 : .4, look: [.3, .2], talk: t > 1 ? .4 * talkAmt(t, 151) : 0 });
      F(Y.spudF, t, { smile: t > 8 ? 1 : .4, look: [.4, .2] });
      Y.spud.rotation.z = .03 * Math.sin(t * 2);
    });
    Wd.occ = []; Wd.center = [.4, 1.2];
    Wd.mustSee = [{ g: gob, name: 's6-goblet', from: 4.5, to: 13.5, minW: .04 }, { g: TG.g, name: 's6-tag', from: 8.5, to: 13.5, minW: .06 }];
    Wd.cam = cuts([
      [4, V(orbitShot, [1.3, 1.1, -1.5], 4, [3.6, 3.5], [.5, .5], [-10, 6], [44, 44], 91)],
      [5, V(pushIn, [1.3, 1.1, -1.4], 5, [3.6, 3.4], [.5, .4], [8, -4], [44, 42], 92, [3.6])],
      [5, V(orbitShot, [1.4, 1.1, -1.5], 5, [3.5, 3.7], [.5, .5], [-8, 8], [44, 44], 93)]]);
    return Wd;
  }

  // ================================================================ ANSWER (20): the calm pot and potato on a raised counter board, the star bowl (with potatoes and gravy) at the left, the strip behind with a soft light moving along it
  function answer(dur) {
    const Wd = mkWorld({}); const Y = room(Wd); setHeroes(Wd, Y);
    const LIFT = .4;
    const riser = box(4.8, LIFT, 1.3, 0xb98a5a); riser.position.set(-.1, TOP_Y + LIFT / 2, -1.5); Wd.add(riser);
    Y.bowl.visible = true; Y.sLab.visible = true; Y.lid.visible = false;
    Y.seg.forEach(S => { S.amb.visible = false; S.dim.visible = false; S.grn.visible = true; });
    // the strip goes up so the raised heroes do not hide it
    [Y.sBack, Y.sLab, ...Y.seg.flatMap(S => [S.dim, S.amb, S.grn])].forEach(m => { m.position.y += .55; });
    const glowS = ball(.05, 0xffe36a); Wd.add(glowS);
    Wd.on(t => {
      glowS.visible = true;
      glowS.position.set(lerp(-1.5, 1.5, (t * .08) % 1), STRIP_Y + .55, STRIP_Z + .08);
      Y.pot.position.y = POT[1] + LIFT + .02 * Math.sin(t * .8);
      Y.spud.position.y = SPUD[1] + LIFT + .02 * Math.sin(t * .8 + 1);
      Y.bowl.position.set(BOWL[0], BOWL[1] + LIFT, BOWL[2]);
      F(Y.potF, t, { smile: 1, look: [0, .2], talk: .4 * talkAmt(t, 3) });
      F(Y.spudF, t, { smile: 1, look: [-.2, .2], talk: .3 * talkAmt(t, 4) });
    });
    Wd.occ = []; Wd.center = [0, 1.3]; Wd.ansD = 6.4;
    Wd.camAns = cuts([[dur, HH(crane([0, 1.6, -1.0], { dur: dur, dist0: 5.2, dist1: 4.8, h0: .9, h1: 1.6, a0: 8, a1: -6, fov0: 42, fov1: 42, ease: 'out' }), 25)]]);
    return Wd;
  }

  return { hook, scenes: [s1, s2, s3, s4, s5, s6], answer };
};

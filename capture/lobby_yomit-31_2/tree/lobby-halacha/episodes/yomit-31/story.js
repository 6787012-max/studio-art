// yomit-31 story: "ערב שבת בתשעת הימים" (halacha yomit 31). Storyboard A in storyboards_v32.md (04/12/2026).
// Built from episodes/yomit-30/story.js (same helpers, camera, faces, tags, checks, strip).
// NO people, NO figures. Heroes: a black lace-up SHOE and a wide blue BUCKET, side by side on the floor.
// Everything is a function of local time t. No Math.random, no Date.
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

  // ---------------------------------------------------------------- positions (metres; floor y=0; back wall at z=-2.4; camera on +z)
  const SHOE = [-.8, 0, -1.3], BUCKET = [.8, 0, -1.3];
  const BENCH = [2.6, 0, -1.6];                                  // bench top at y .5, x 1.3..3.9
  const SHIRT = [1.75, .5, -1.6], GARM = [2.75, .5, -1.6], HAT = [2.5, .5, -1.6];
  const TIN = [-.25, 0, -.6], CLIP = [0, .03, -.8], DISH = [.75, .01, -.55];
  const BED = [2.9, 0, -.4], SHEET0 = [1.6, 0, -.5], SHEET1 = [2.9, .33, -.4];   // bed in front of the bench, the sheet ends lying on the blanket
  const SHB = -2.4;                                              // Shabbat table piece rests around x -2.4 (glides in from the left)
  const CROSS = [.3, .5, -1.0], CROSS_LBL = [.3, .12, -.65];       // mark in the gap between the heroes, its label under it       // mark in the gap between the heroes, its label under it
  const TAGL = [0, 1.0, -2.1];                                   // further back, so the rays to it pass above the mark                                   // beat tag above the gap (centred, never over a face)
  const STRIP_Y = .6, STRIP_Z = -2.22, SEG0 = 1.2, SEG_DX = -.3;   // strip and its labels kept low enough for the top of the frame
  const LOCK_STRIP = [0, .66, -2.1];
  const SIGN = [1.5, .91, -2.19];                             // on the wall above the strip, left of the beat tag, inside the frame
  const CLR_FLOOR = 0xb98a5a;
  const REDP = ['#ffe3e3', '#8a1a1a', '#d33b3b'];
  const GREENP = ['#e4f8e6', '#1f6a2a', '#3f9a4a'];
  const BLUEP = ['#dbe9ff', '#14408f', '#2f6ad0'];
  const GOLDP = ['#fff3c4', '#7a5200', '#d4a017'];

  // ---------------------------------------------------------------- tags (same as yomit-30, a little lower)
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
  const T2 = (Wd, w, text, pal, h) => bb(Wd, w, h || .3, drawTag(text, pal[0], pal[1], pal[2]));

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

  // padlock: gold body, a shackle that can lift (no cylinders)
  function makeLock(parent, p) {
    const g = new THREE.Group(); g.position.set(p[0], p[1], p[2]); parent.add(g);
    g.add(box(.14, .1, .05, 0xd4a017));
    const sh = new THREE.Group(); sh.position.y = .05; g.add(sh);
    [-.04, .04].forEach(x => { const b = box(.02, .07, .02, 0xb0b0b0); b.position.set(x, .035, 0); sh.add(b); });
    const top = box(.1, .02, .02, 0xb0b0b0); top.position.y = .07; sh.add(top);
    return { g, sh };
  }
  // a soft flat plane (no text): a glow behind a thing, or a sheen laid on a surface (also gives mustSee a plane to find)
  const glow = (w, h, col, op, p) => {
    const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshBasicMaterial({ color: col, transparent: true, opacity: op, depthWrite: false, fog: false }));
    m.position.set(p[0], p[1], p[2]); return m;
  };
  const sheen = (w, d, col, op, p) => { const m = glow(w, d, col, op, p); m.rotation.x = -PI / 2; return m; };
  const grp = (Wd, p) => { const g = new THREE.Group(); g.position.set(p[0], p[1], p[2]); Wd.add(g); return g; };
  const own = m => { m.material = m.material.clone(); return m; };
  const cloth = (w, d, col) => { const b = box(w, .03, d, col); b.position.y = .015; return b; };

  // ---------------------------------------------------------------- the room: wall, strip, sign, bench, floor; the SHOE and the BUCKET (heroes); every prop hidden until a beat needs it
  function room(Wd) {
    const back = box(12, 6, .2, 0xf3e3c8); back.position.set(0, 2.5, -2.4); Wd.add(back);
    const floor = box(14, .1, 10, CLR_FLOOR); floor.position.set(0, -.05, -1.2); Wd.add(floor);

    // strip "תשעת הימים" with 9 segments (as in yomit-30) and the sign "ערב שבת" with a golden glow
    const sBack = box(3.0, .36, .04, 0xf6e6c0); sBack.position.set(0, STRIP_Y, STRIP_Z - .02); Wd.add(sBack);
    const sLab = texPlane(1.1, .22, drawTag('תשעת הימים', '#f6e6c0', '#5a3010', '#b8862a'), { cw: 512 });
    sLab.position.set(-.9, .48, STRIP_Z + .02); Wd.add(sLab);
    const seg = Array.from({ length: 9 }, (_, i) => {
      const x = SEG0 + i * SEG_DX;
      const mk = (col, vis) => { const b = box(.26, .17, .05, col); b.position.set(x, STRIP_Y + .05, STRIP_Z); b.visible = vis; Wd.add(b); return b; };
      return { dim: mk(0xcfc8b8, true), amb: mk(0xffc53a, false), grn: mk(0x3fbf5b, false) };
    });
    const signGlow = glow(1.4, .7, 0xffd65a, .3, [SIGN[0], SIGN[1], -2.3]); Wd.add(signGlow);
    const sign = texPlane(.8, .27, drawTag('ערב שבת', GOLDP[0], GOLDP[1], GOLDP[2]), { cw: 512 });
    sign.position.set(SIGN[0], SIGN[1], SIGN[2]); Wd.add(sign);
    const lockS = makeLock(Wd, LOCK_STRIP);

    // low wide wooden bench in front of the wall (top at y .5)
    const bench = box(2.6, .5, .7, 0xb07a4a); bench.position.set(BENCH[0], .25, BENCH[2]); Wd.add(bench);

    // SHOE (hero): a long low rounded block on its sole, thicker toe, low heel, laces; face on the front (+z)
    const shoe = grp(Wd, SHOE);
    const shoeBall = own(ball(.3, 0x7d7468)); shoeBall.scale.set(1.4, .6, .9); shoeBall.position.y = .2; shoe.add(shoeBall);
    const heel = box(.16, .14, .42, 0x4a3a2a); heel.position.set(-.55, .08, 0); shoe.add(heel);
    [-.1, .05, .2].forEach(x => { const l = box(.06, .02, .2, 0xeeeeee); l.position.set(x, .39, 0); shoe.add(l); });
    const shoeHL = box(.8, .03, .02, 0xffffff); shoeHL.position.set(-.4, .22, .285); shoe.add(shoeHL);
    shoe.add(sheen(.6, .3, 0xffffff, .25, [0, .42, 0]));                 // sheen on top (the shine)
    const shoeF = face(Wd, { w: .3, parent: shoe, pos: [0, .2, .3], seed: 9 });

    // BUCKET (hero): low and wide blue bucket, thin wire handle lying at its side, face on the front
    const bucket = grp(Wd, BUCKET);
    const bBody = cyl(.42, .36, .36, 0x2f6ad0); bBody.position.y = .18; bucket.add(bBody);
    const bRim = cyl(.44, .42, .04, 0x1b4aa0); bRim.position.y = .38; bucket.add(bRim);
    const bHandle = box(.04, .04, .4, 0x9aa0a8); bHandle.position.set(.46, .12, 0); bucket.add(bHandle);
    const bucketF = face(Wd, { w: .34, parent: bucket, pos: [0, .2, .45], seed: 10 });

    // flat garments on the bench: white Shabbat shirt, dark garment, both folded flat (never worn)
    const flat = (g, w, d, edge, fill) => {                              // an unlit flat cloth: outline plane + bright fill plane
      const o = sheen(w + .06, d + .06, edge, 1, [0, .02, 0]); o.material.depthWrite = true; g.add(o);
      const f = sheen(w, d, fill, 1, [0, .026, 0]); f.material.depthWrite = true; g.add(f);
    };
    const shirtG = grp(Wd, SHIRT); shirtG.scale.setScalar(1.25); flat(shirtG, .62, .5, 0x4a5a78, 0xffffff);
    const collar = sheen(.14, .1, 0xcfd6e4, 1, [0, .03, -.2]); shirtG.add(collar);
    const slv = sheen(.14, .3, 0xffffff, 1, [.38, .028, -.06]); slv.rotation.z = .5; shirtG.add(slv);
    const slv2 = sheen(.14, .3, 0xffffff, 1, [-.38, .028, -.06]); slv2.rotation.z = -.5; shirtG.add(slv2);
    shirtG.visible = false;
    const garmG = grp(Wd, GARM); garmG.scale.setScalar(1.25); flat(garmG, .66, .5, 0x9fb3d9, 0x14224a);
    garmG.visible = false;

    // the hat: a low wide brim disc with a low crown, lying on the bench (not above a hero)
    const hatG = grp(Wd, HAT); hatG.scale.setScalar(2.8);
    const hatBrim = own(cyl(.28, .28, .03, 0x0c0c10)); hatBrim.position.y = .015; hatG.add(hatBrim);
    const hatCrown = own(cyl(.16, .19, .13, 0x16161c)); hatCrown.position.y = .095; hatG.add(hatCrown);
    const hatBand = own(cyl(.192, .196, .035, 0x3a3a46)); hatBand.position.y = .06; hatG.add(hatBand);
    const hatShine = box(.14, .012, .02, 0xffffff); hatShine.position.set(-.06, .13, .15); hatShine.visible = false; hatG.add(hatShine);
    const hatDust = sheen(.5, .5, 0xb4b4b4, .55, [0, .034, 0]); hatG.add(hatDust);       // grey dust coat on the brim, brushed away
    const hatMS = sheen(.34, .1, 0xffffff, .22, [0, .033, .2]); hatG.add(hatMS);          // brim highlight in front (the must-see plane)
    hatG.visible = false;
    const clothB = new THREE.Group(); Wd.add(clothB); clothB.visible = false;            // the clothes brush: wooden back, handle, bristles
    const cbBack = box(.8, .1, .3, 0x8a4f22); cbBack.position.y = .09; clothB.add(cbBack);
    const cbHandle = box(.34, .08, .1, 0x5a3314); cbHandle.position.set(.1, .19, 0); clothB.add(cbHandle);
    const cbBristle = box(.74, .08, .26, 0xe6cf8c); cbBristle.position.y = .0; clothB.add(cbBristle);
    const dust = Array.from({ length: 12 }, () => { const b = own(ball(.06, 0xa8a8a8)); b.material.transparent = true; b.visible = false; Wd.add(b); return b; });

    // wall glow behind the garments (hook, s5, s6, answer)
    const glowG = glow(1.6, .6, 0xffe9a0, .25, [2.25, .85, -1.95]); glowG.visible = false; Wd.add(glowG);

    // Shabbat table piece (white cloth, plate, two challot under a cover, a wide low silver cup); the group glides in
    const shbG = grp(Wd, [0, 0, 0]); shbG.visible = false;
    const sx = SHB;
    const shbCloth = box(1.1, .02, .6, 0xffffff); shbCloth.position.set(sx, .01, -1.2); shbG.add(shbCloth);
    const plate = cyl(.28, .26, .03, 0xfafafa); plate.position.set(sx + .15, .035, -1.2); shbG.add(plate);
    [-.14, .14].forEach(dx => { const c = box(.2, .08, .12, 0xd9a45a); c.position.set(sx + dx, .075, -1.45); shbG.add(c); });
    const cover = box(.56, .03, .22, 0xf5f0e6); cover.position.set(sx, .145, -1.45); shbG.add(cover);
    const gob = new THREE.Group(); gob.position.set(sx + .35, 0, -1.05); shbG.add(gob);
    const gBase = cyl(.1, .11, .02, 0xd0d4dc); gBase.position.y = .01; gob.add(gBase);
    const gStem = cyl(.024, .024, .07, 0xd0d4dc); gStem.position.y = .055; gob.add(gStem);
    const gCup = cyl(.2, .08, .13, 0xd0d4dc); gCup.position.y = .155; gob.add(gCup);

    // Nail clipper: two flat bars opening like a V (pivot at the clipper centre); five tiny white crescents; a small dish
    const clip = grp(Wd, CLIP); clip.visible = false;
    const barA = new THREE.Group(); clip.add(barA); const barB = new THREE.Group(); clip.add(barB);
    const barM = (g) => { const b = box(.42, .03, .07, 0xc0c4cc); b.position.set(.21, .02, 0); g.add(b); };
    barM(barA); barM(barB);
    clip.add(sheen(.5, .3, 0xffffff, .18, [.2, -.02, 0]));
    const crescents = Array.from({ length: 5 }, () => { const c = ball(.03, 0xffffff); c.scale.set(1.5, .5, .9); c.visible = false; Wd.add(c); return c; });
    const dish = cyl(.14, .12, .03, 0xd8ecff); dish.position.set(DISH[0], .015, DISH[2]); dish.visible = false; Wd.add(dish);
    dish.add(sheen(.24, .24, 0xffffff, .3, [0, .02, 0]));

    // yellow sponge (hops out of the bucket and sweeps the floor), the polish tin with its lid, and a wooden shoe brush
    const sponge = box(.3, .1, .18, 0xffd23a); sponge.visible = false; Wd.add(sponge);
    const tin = cyl(.1, .1, .08, 0x8a6a2a); tin.position.set(TIN[0], .04, TIN[2]); tin.visible = false; Wd.add(tin);
    const tinLid = cyl(.105, .105, .02, 0xc9a05a); tinLid.position.set(TIN[0], .09, TIN[2]); tinLid.visible = false; Wd.add(tinLid);
    const wbrush = box(.22, .05, .1, 0x9a6a3a); wbrush.visible = false; Wd.add(wbrush);

    // shine meter above the shoe (a dark bar, a green fill that grows, a faint sheen over the whole bar)
    const meter = grp(Wd, [-.8, .8, -1.6]); meter.visible = false;
    meter.add(box(.9, .1, .03, 0x333333));
    const meterFill = box(.9, .1, .04, 0x3fbf5b); meter.add(meterFill);
    meter.add(glow(.9, .12, 0xffffff, .2, [0, 0, .035]));

    // floor shine band (grows right-to-left in s2)
    const band = new THREE.Mesh(new THREE.PlaneGeometry(1, 1), new THREE.MeshBasicMaterial({ color: 0xfff6b0, transparent: true, opacity: .85, depthWrite: false, fog: false }));
    band.rotation.x = -PI / 2; band.position.set(0, .014, -.55); band.visible = false; Wd.add(band);

    // folded white sheet (a flat square) and the low bed with one flat pillow and a flat blanket
    const sheetG = grp(Wd, SHEET0); sheetG.add(cloth(.5, .5, 0xfafafa));
    const sfold = box(.5, .005, .03, 0xdddddd); sfold.position.set(0, .032, 0); sheetG.add(sfold);
    sheetG.add(sheen(.45, .45, 0xfff2b0, .35, [0, .036, 0]));
    sheetG.visible = false;
    const bedG = grp(Wd, BED); bedG.visible = false;
    const frame = box(1.4, .26, .9, 0x9a6a3a); frame.position.y = .13; bedG.add(frame);
    const blanket = box(.95, .05, .92, 0x9fc3f0); blanket.position.set(.15, .285, 0); bedG.add(blanket);
    const pillow = box(.35, .08, .55, 0xffffff); pillow.position.set(-.5, .3, 0); bedG.add(pillow);
    bedG.add(glow(1.2, .22, 0xffffff, .25, [0, .14, .46]));           // a flat band on the bed front (for mustSee; the sheet lies on top)

    const Yr = { shoe, shoeBall, shoeF, shoeHL, bucket, bucketF, bench, shirtG, garmG, hatG, hatBrim, hatCrown, hatShine, clothB, dust,
             glowG, shbG, clip, barA, barB, crescents, dish, sponge, tin, tinLid, wbrush, meter, meterFill, band, hatDust, hatMS, cbBack, bucketBody: bBody,
             sheetG, bedG, sign, signGlow, lockS, sBack, sLab, seg };
    Wd.dbg = Yr;
    return Yr;
  }
  function setHeroes(Wd, Y) { Wd.heroes = [Y.shoe, Y.bucket]; Wd.pair = [Y.shoe, Y.bucket]; }

  // ================================================================ HOOK 0-14: dusty shoe, close-up pulls out; a polish brush rises above the shoe and stops in the air; "?" above
  function hook(dur) {
    const Wd = mkWorld({}); const Y = room(Wd); setHeroes(Wd, Y);
    Y.shirtG.visible = true; Y.glowG.visible = true; Y.wbrush.visible = true;
    Wd.on(t => {
      const rise = sm(P(2, 6, t));
      Y.wbrush.position.set(SHOE[0], lerp(.05, .9, rise), SHOE[2]);      // floats above the shoe and stops in the air
      Y.sign.visible = t > 3.5; Y.signGlow.visible = t > 3.5;
      Y.glowG.material.opacity = .2 + .12 * Math.sin(t * 1.5);
      Y.shoe.rotation.z = .03 * Math.sin(t * 1.3);
      F(Y.shoeF, t, { smile: -.4, look: [.3, .2], talk: t > 1 ? .4 * talkAmt(t, 61) : 0 });
      F(Y.bucketF, t, { smile: .2, look: [-.3, .2], talk: t > 9 ? .4 * talkAmt(t, 62) : 0 });
    });
    Wd.occ = []; Wd.center = [0, .4]; Wd.qPos = [0, -1.0];
    Wd.cam = cuts([
      [3.5, V(pullOut, [-.8, .25, -1.3], 3.5, [2.2, 3.0], [.3, .45], [4, -3], [36, 38], 41)],
      [4, V(pushIn, [.3, .2, -1.3], 4, [4.2, 3.7], [.5, .4], [-6, 4], [44, 40], 42)],
      [3.5, V(orbitShot, [.3, .2, -1.3], 3.5, [4.0, 3.9], [.5, .55], [-10, 8], [42, 42], 43)],
      [3, V(pushIn, [.3, .2, -1.3], 3, [4.0, 3.5], [.45, .4], [6, -4], [42, 38], 44, [1.8])]]);
    return Wd;
  }

  // ================================================================ BEAT 1 (14, good): the nail clipper glides in at the front, closes 5 times; each click throws a white crescent into the dish; green check; tag "ציפורניים"
  function s1(dur) {
    const Wd = mkWorld({}); const Y = room(Wd); setHeroes(Wd, Y);
    Y.clip.visible = true; Y.dish.visible = true;
    const CK = mark3d(Wd, 'check', .45), SPK = sparks(Wd, CROSS, .15);
    const TG = T2(Wd, 1.5, 'ציפורניים', GREENP);
    Wd.on(t => {
      Y.clip.position.x = lerp(-2.2, CLIP[0], sm(P(.5, 2.2, t)));
      // five open/close cycles between t 2.5 and 9.5 (closed at 3.9, 5.3, 6.7, 8.1, 9.5)
      const ang = .42 * Math.abs(Math.sin((t - 2.5) * PI / 1.4)) * (t > 2.5 && t < 9.5 ? 1 : 0);
      Y.barA.rotation.y = ang; Y.barB.rotation.y = -ang;
      Y.crescents.forEach((c, i) => {
        const t0 = 3.9 + i * 1.4, f = sm(P(t0, t0 + 1.0, t));
        c.visible = t > t0 && f < 1;
        c.position.set(lerp(CLIP[0], DISH[0], f), lerp(CLIP[1] + .05, DISH[1] + .03, f) + .25 * Math.sin(f * PI), lerp(CLIP[2], DISH[2], f));
      });
      CK.set(CROSS, popE(P(10, 10.8, t)) * .9, 0);
      sparkUp(SPK, t, 10.2, 12.8);
      TG.set(TAGL, popE(P(10.6, 11.4, t)), 0, 1);
      F(Y.bucketF, t, { smile: t > 10 ? 1 : .3, look: [-.2, .2], talk: t > 10.5 ? .4 * talkAmt(t, 131) : 0 });
      F(Y.shoeF, t, { smile: -.2, look: [0, .2], talk: t < 9 ? .3 * talkAmt(t, 132) : 0 });
    });
    Wd.mustSee = [{ g: Y.clip, name: 's1-clipper', from: 2.5, to: 13, minW: .04 }, { g: Y.dish, name: 's1-dish', from: 3.5, to: 13, minW: .03 }];
    Wd.occ = []; Wd.center = [0, .4];
    Wd.cam = cuts([
      [3.5, V(orbitShot, [0, .15, -1.2], 3.5, [3.6, 3.4], [.45, .45], [-10, 6], [44, 44], 11)],
      [4.5, V(pushIn, [0, .15, -1.0], 4.5, [3.4, 3.0], [.45, .4], [8, -4], [44, 40], 12)],
      [3, V(orbitShot, [0, .15, -1.2], 3, [3.4, 3.5], [.45, .45], [8, -8], [44, 44], 13, [1.2])],
      [3, V(pullOut, [0, .15, -1.2], 3, [3.3, 3.7], [.45, .45], [-4, 4], [44, 44], 14)]]);
    return Wd;
  }

  // ================================================================ BEAT 2 (14, good): the sponge hops out of the bucket and sweeps the floor right-to-left; the shine band grows behind it; the sign glows; green check; tag "לנקות את הבית"
  function s2(dur) {
    const Wd = mkWorld({}); const Y = room(Wd); setHeroes(Wd, Y);
    Y.band.visible = true; Y.sponge.visible = true; Y.signGlow.visible = true;
    const CK = mark3d(Wd, 'check', .45), SPK = sparks(Wd, CROSS, .15);
    const TG = T2(Wd, 2.0, 'לנקות את הבית', GREENP);
    const SP0 = [1.6, .05, -.8], SP1 = [1.3, .05, -.55], SPF = [-.9, .05, -.55];      // the sponge starts and ends on the floor BESIDE the bucket
    Wd.on(t => {
      const hk = sm(P(.8, 2.0, t)), u = clamp((t - 2.0) / 6.4, 0, 1), bk = sm(P(9.5, 11.5, t));
      const hopP = [lerp(SP0[0], SP1[0], hk), lerp(SP0[1], SP1[1], hk) + .14 * Math.sin(hk * PI), lerp(SP0[2], SP1[2], hk)];
      const base = t < 2.0 ? hopP : [lerp(SP1[0], SPF[0], u), .05, SP1[2]];
      Y.sponge.position.set(lerp(base[0], SP0[0], bk), lerp(base[1], SP0[1], bk), lerp(base[2], SP0[2], bk));
      Y.sponge.rotation.y = .15 * Math.sin(t * 6);
      // the bright shine band grows from the right to the left over the floor in front of the heroes
      const w = 3.2 * sm(P(2.5, 9, t));
      Y.band.visible = w > .01;
      Y.band.scale.set(Math.max(.001, w), .9, 1); Y.band.position.set(1.8 - w / 2, .014, -.55);
      Y.signGlow.material.opacity = .25 + .3 * sm(P(1.5, 4, t)) * (.85 + .15 * Math.sin(t * 3));
      sparkUp(SPK, t, 4, 12);
      CK.set(CROSS, popE(P(8, 8.8, t)) * .9, 0);
      TG.set(TAGL, popE(P(8.4, 9.2, t)), 0, 1);
      F(Y.bucketF, t, { smile: t > 8 ? 1 : .3, look: [-.2, .2], talk: t > 1 ? .3 * talkAmt(t, 81) : 0 });
      F(Y.shoeF, t, { smile: .2, look: [.4 * Math.sin(t * .6), .2], talk: t > 1 ? .3 * talkAmt(t, 82) : 0 });
    });
    Wd.mustSee = [{ g: Y.band, name: 's2-shine', from: 5, to: 13.5, minW: .1 }];
    Wd.occ = []; Wd.center = [0, .4];
    Wd.cam = cuts([
      [4, V(pullOut, [0, .1, -.8], 4, [3.6, 4.0], [1.0, 1.1], [-4, 4], [44, 44], 21)],
      [4, V(orbitShot, [.1, .1, -.8], 4, [4.0, 3.9], [1.1, 1.1], [-12, 8], [44, 44], 22)],
      [3, V(pushIn, [.2, .1, -.8], 3, [4.1, 3.7], [1.1, 1.0], [6, -4], [44, 44], 23)],
      [3, V(orbitShot, [0, .1, -.8], 3, [3.8, 4.0], [1.0, 1.1], [8, -10], [44, 44], 24)]]);
    return Wd;
  }

  // ================================================================ BEAT 3 (14, good): the polish tin opens, the wooden brush moves along the shoe; the shine meter grows; the shoe turns glossy black; green check; tag "לצחצח נעליים"
  function s3(dur) {
    const Wd = mkWorld({}); const Y = room(Wd); setHeroes(Wd, Y);
    Y.tin.visible = true; Y.tinLid.visible = true; Y.meter.visible = true;
    const CK = mark3d(Wd, 'check', .45), SPK = sparks(Wd, CROSS, .15);
    const TG = T2(Wd, 2.0, 'לצחצח נעליים', GREENP);
    Wd.on(t => {
      const open = sm(P(1, 2.4, t));
      Y.tinLid.position.set(TIN[0] + .25 * open, .09 + .12 * open, TIN[2]);
      Y.wbrush.visible = t > 2.6;
      // back and forth along the shoe, period 2 s
      Y.wbrush.position.set(lerp(-1.2, -.4, .5 - .5 * Math.cos((t - 3) * PI)), .03, -1.02);
      const k = sm(P(3.5, 11, t));
      Y.shoeBall.material.color.copy(new THREE.Color(0x7d7468).lerp(new THREE.Color(0x101010), k));
      Y.shoeHL.visible = k > .05; Y.shoeHL.scale.x = Math.max(.01, k); Y.shoeHL.position.x = -.4 + .4 * k;
      Y.meterFill.scale.x = Math.max(.001, k); Y.meterFill.position.x = -.45 + .45 * k;
      CK.set(CROSS, popE(P(11.2, 12, t)) * .9, 0);
      sparkUp(SPK, t, 12, 13.6);
      TG.set(TAGL, popE(P(11.4, 12.2, t)), 0, 1);
      F(Y.shoeF, t, { smile: t > 11 ? 1 : .2, look: [.2, .2], talk: t < 10 ? .3 * talkAmt(t, 141) : 0 });
      F(Y.bucketF, t, { smile: .3, look: [-.2, .2], talk: t > 10 ? .3 * talkAmt(t, 142) : 0 });
    });
    Wd.mustSee = [{ g: Y.shoe, name: 's3-shoe', from: 4, to: 13, minW: .1 }, { g: Y.meter, name: 's3-meter', from: 3.5, to: 12, minW: .06 }];
    Wd.occ = []; Wd.center = [0, .4];
    Wd.cam = cuts([
      [4, V(orbitShot, [0, .2, -1.2], 4, [3.6, 3.5], [.45, .5], [-10, 6], [44, 44], 31)],
      [3.6, V(pushIn, [-.3, .15, -1.2], 3.6, [3.5, 3.2], [.45, .4], [6, -6], [44, 42], 32, [2.2])],
      [6.4, V(orbitShot, [0, .2, -1.2], 6.4, [3.4, 3.6], [.45, .5], [-8, 10], [44, 44], 33)]]);
    return Wd;
  }

  // ================================================================ BEAT 4 (16, good): camera on the bench; the clothes brush sweeps the hat right-to-left three times; dust flies off; the hat turns black; both heroes look up at it; green check; tag "להבריש כובע"
  function s4(dur) {
    const Wd = mkWorld({}); const Y = room(Wd); setHeroes(Wd, Y);
    // both heroes stand in front of the bench so they and the big hat share one frame
    Y.shoe.position.set(-.2, 0, -.5); Y.bucket.position.set(1.3, 0, -.5); Y.bench.position.x = 1.95;
    Y.sign.position.set(-1.0, .91, -2.19); Y.signGlow.position.x = -1.0;
    Y.hatG.visible = true; Y.clothB.visible = true;
    const C4 = [.55, .62, -.7];
    const CK = mark3d(Wd, 'check', .45), SPK = sparks(Wd, C4, .15);
    const TG = T2(Wd, 2.0, 'להבריש כובע', GREENP);
    Wd.on(t => {
      // three passes, each right-to-left, between t 2 and 11 (the return stroke is lifted)
      const ph = clamp((t - 2) / 9, 0, .999) * 3 % 1, ret = ph > .75;
      const bx = ret ? lerp(-.9, .9, sm((ph - .75) / .25)) : lerp(.9, -.9, ph / .75);
      Y.clothB.position.set(HAT[0] + bx, ret ? 1.35 : 1.03, HAT[2] - .12);
      Y.clothB.visible = t > 1.8 && t < 11.2;
      const dk = sm(P(6, 13, t));
      Y.hatDust.material.opacity = .55 * (1 - dk);
      Y.hatShine.visible = dk > .6;
      Y.dust.forEach((d, j) => {
        const u = ((t - 2) * .7 + j / 12) % 1;
        d.visible = t > 2 && t < 11.5;
        d.position.set(HAT[0] + .5 - 1.5 * u + .15 * Math.sin(j * 2.3), .95 + .7 * u * (1 - .4 * u), HAT[2] + .1 * Math.cos(j));
        d.material.opacity = 1 - u;
      });
      CK.set(C4, popE(P(13, 13.8, t)) * .9, 0);
      sparkUp(SPK, t, 13.2, 15.2);
      TG.set([.5, 1.0, -2.1], popE(P(13.4, 14.2, t)), 0, 1);
      F(Y.shoeF, t, { smile: .2, look: [.6, .6], talk: t < 12 ? .3 * talkAmt(t, 151) : 0 });
      F(Y.bucketF, t, { smile: .2, look: [.3, .6], talk: t < 12 ? .3 * talkAmt(t, 152) : 0 });
    });
    Wd.mustSee = [{ g: Y.hatMS, name: 's4-hat', from: 2, to: 15, minW: .05 }];
    Wd.occ = []; Wd.center = [0, .4];
    Wd.cam = cuts([
      [4, V(orbitShot, [1.0, -.05, -1.0], 4, [4.9, 4.8], [1.0, 1.0], [-8, 5], [44, 44], 61)],
      [4.4, V(pushIn, [1.0, -.05, -1.0], 4.4, [4.9, 4.6], [1.0, .9], [5, -5], [44, 43], 62, [.8])],
      [4, V(orbitShot, [1.0, -.05, -1.0], 4, [4.6, 4.6], [.9, .9], [7, -7], [44, 44], 63)],
      [3.6, V(pullOut, [1.0, -.05, -1.0], 3.6, [4.6, 4.9], [.9, 1.0], [-4, 4], [44, 44], 64)]]);
    return Wd;
  }

  // ================================================================ BEAT 5 (14, good): golden light sweeps the wall; the padlock on the strip opens; the white shirt and the dark garment rise, tilt and glow; the Shabbat table piece glides in; green check; tag "בגדי שבת"
  function s5(dur) {
    const Wd = mkWorld({}); const Y = room(Wd); setHeroes(Wd, Y);
    Y.shirtG.visible = true; Y.garmG.visible = true; Y.glowG.visible = true; Y.shbG.visible = true;
    Y.shirtG.position.x = 2.05; Y.garmG.position.x = 3.05; Y.glowG.position.x = 2.5;
    const goldBand = glow(1.0, 2.0, 0xffd65a, .26, [-2.5, 1.4, -2.27]); Wd.add(goldBand);
    const CK = mark3d(Wd, 'check', .45), SPK = sparks(Wd, CROSS, .15);
    const TG = T2(Wd, 2.0, 'בגדי שבת', GREENP);
    Wd.on(t => {
      const sw = sm(P(.3, 3.4, t));
      goldBand.visible = sw > 0 && sw < 1; goldBand.position.x = lerp(-2.6, 3.8, sw);
      const k = sm(P(3.5, 6, t));
      Y.shirtG.position.y = .5 + .22 * k; Y.shirtG.rotation.x = .6 * k;
      Y.garmG.position.y = .5 + .22 * k; Y.garmG.rotation.x = .6 * k;
      Y.sign.position.x = -1.0; Y.signGlow.position.x = -1.0;
      Y.glowG.material.opacity = .15 + .25 * k;
      Y.lockS.sh.position.y = .05 + .07 * sm(P(3, 4, t));                // the padlock opens
      Y.shbG.position.x = lerp(-4.6, 0, sm(P(5, 8, t)));                 // the Shabbat table piece glides in
      CK.set(CROSS, popE(P(8, 8.8, t)) * .9, 0);
      sparkUp(SPK, t, 8.2, 10.2);
      TG.set([.5, 1.0, -2.1], popE(P(8.6, 9.4, t)), 0, 1);
      F(Y.shoeF, t, { smile: t > 8 ? 1 : .3, look: [-.2, .2], talk: t < 8 ? .3 * talkAmt(t, 161) : 0 });
      F(Y.bucketF, t, { smile: t > 8 ? 1 : .3, look: [.2, .2], talk: t < 8 ? .3 * talkAmt(t, 162) : 0 });
    });
    Wd.mustSee = [{ g: Y.shirtG, name: 's5-shirt', from: 4, to: 13.5, minW: .05 }, { g: Y.garmG, name: 's5-dark', from: 4, to: 13.5, minW: .05 }];
    Wd.occ = []; Wd.center = [0, .4];
    Wd.cam = cuts([
      [3.6, V(orbitShot, [1.1, -.05, -1.3], 3.6, [5.6, 5.4], [.9, .9], [-4, 6], [44, 44], 71)],
      [5, V(pushIn, [1.1, -.05, -1.3], 5, [5.5, 5.2], [.9, .8], [8, 4], [44, 44], 72, [3.0])],
      [5.4, V(orbitShot, [1.1, -.05, -1.3], 5.4, [5.2, 5.2], [.8, .8], [4, 10], [44, 44], 73)]]);
    return Wd;
  }

  // ================================================================ BEAT 6 (14, bad): the low bed at the side; the folded sheet glides toward it; a padlock snaps shut between the sheet and the bed; the sheet slides back; red cross + shock; label under the cross "מצעים"
  function s6(dur) {
    const Wd = mkWorld({}); const Y = room(Wd); setHeroes(Wd, Y);
    Y.sheetG.visible = true; Y.bedG.visible = true; Y.shirtG.visible = true; Y.garmG.visible = true; Y.glowG.visible = true;
    Y.lockS.g.visible = false;
    const CX = mark3d(Wd, 'cross', .45), SK = shock(Wd, 0xff5a5a);
    const LBL = T2(Wd, .7, 'מצעים', REDP, .26);
    const lockBed = makeLock(Wd, [2.1, .55, -.6]); lockBed.g.visible = false; Wd.dbg2 = lockBed;
    Wd.on(t => {
      // the sheet goes to the bed (t 2-5) and slides back to its place (t 8.5-10.5)
      const out = sm(P(2, 5, t)) * (1 - sm(P(8.5, 10.5, t)));
      Y.sheetG.position.set(lerp(SHEET0[0], SHEET1[0], out), lerp(SHEET0[1], SHEET1[1], out) + .4 * Math.sin(out * PI), lerp(SHEET0[2], SHEET1[2], out));
      const lk = popE(P(5.2, 5.7, t));
      lockBed.g.visible = lk > .01; lockBed.g.scale.setScalar(Math.max(.001, lk * 2.0));
      Y.sign.position.set(-1.0, .98, -2.19); Y.signGlow.position.set(-1.0, .98, -2.3);
      lockBed.sh.position.y = .05 + .07 * (1 - sm(P(5.4, 5.8, t)));        // the shackle snaps shut
      CX.set(CROSS, popE(P(5.6, 6.2, t)) * .9, 0);
      SK.set(CROSS, P(5.6, 6.4, t), 1.2);
      LBL.set(CROSS_LBL, popE(P(7.6, 8.2, t)), 0, 1);
      const surp = t > 5.6 && t < 8.5 ? 1 : 0;
      F(Y.shoeF, t, { smile: t > 5.6 ? -.6 : .2, look: [0, .3], surprise: surp, talk: t < 5 ? .3 * talkAmt(t, 171) : 0 });
      F(Y.bucketF, t, { smile: t > 5.6 ? -.6 : .2, look: [0, .3], surprise: surp, talk: t < 5 ? .3 * talkAmt(t, 172) : 0 });
    });
    Wd.mustSee = [{ g: Y.bedG, name: 's6-bed', from: 1, to: 13.5, minW: .08 }, { g: Y.sheetG, name: 's6-sheet', from: 1, to: 13.5, minW: .03 }];
    Wd.occ = []; Wd.center = [1, .4];
    Wd.cam = cuts([
      [4, V(orbitShot, [.85, .15, -1.2], 4, [6.3, 6.2], [.5, .5], [-10, 6], [44, 44], 91)],
      [5, V(pushIn, [.95, .15, -1.2], 5, [6.2, 5.8], [.5, .45], [8, -4], [44, 42], 92, [3.6])],
      [5, V(orbitShot, [.85, .15, -1.2], 5, [5.9, 6.2], [.45, .45], [-8, 8], [44, 44], 93)]]);
    return Wd;
  }

  // ================================================================ ANSWER (20): the glossy smiling shoe and the smiling bucket side by side, the glowing garments behind, the sign; the folded sheet beside the bed with a closed padlock; no cross, no check
  function answer(dur) {
    const Wd = mkWorld({}); const Y = room(Wd); setHeroes(Wd, Y);
    Y.shirtG.visible = true; Y.garmG.visible = true; Y.glowG.visible = true; Y.bedG.visible = true; Y.sheetG.visible = true;
    Y.sheetG.position.set(4.2, 0, -.2);
    makeLock(Wd, [4.2, .2, -.2]);
    Y.sign.position.set(2.0, 1.7, -2.19); Y.signGlow.position.set(2.0, 1.7, -2.3);
    Y.sLab.visible = false;                                              // the strip label would sit behind the riser
    // the heroes stand on a low riser so the answer camera (target y 1.6) keeps them in the safe area
    const riser = box(2.8, 1.0, 1.2, 0xb98a5a); riser.position.set(-.2, .5, -1.3); Wd.add(riser);
    Y.shoe.position.y = 1.0; Y.bucket.position.y = 1.0;
    Y.shoeBall.material.color.set(0x101010);
    Wd.on(t => {
      Y.signGlow.material.opacity = .3 + .1 * Math.sin(t * 1.2);
      Y.glowG.material.opacity = .25 + .08 * Math.sin(t * 1.1);
      F(Y.shoeF, t, { smile: 1, look: [0, .2], talk: .4 * talkAmt(t, 3) });
      F(Y.bucketF, t, { smile: 1, look: [-.2, .2], talk: .3 * talkAmt(t, 4) });
    });
    Wd.occ = []; Wd.center = [0, 1.3]; Wd.ansD = 6.4;
    Wd.camAns = cuts([[dur, HH(crane([0, 1.6, -1.0], { dur: dur, dist0: 5.2, dist1: 4.8, h0: .9, h1: 1.6, a0: 8, a1: -6, fov0: 42, fov1: 42, ease: 'out' }), 25)]]);
    return Wd;
  }

  return { hook, scenes: [s1, s2, s3, s4, s5, s6], answer };
};

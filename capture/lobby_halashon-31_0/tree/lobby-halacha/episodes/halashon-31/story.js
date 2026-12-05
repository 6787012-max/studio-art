// halashon-31 story: "ראיתי שנכשל" - an ordinary man who usually guards himself and stumbles only sometimes: assume he did it unintentionally or did not know it is forbidden; even if seen several times it is forbidden to reveal it, nor to hate him; judge him favourably ("betzedek tishpot amitecha").
// Talking objects only, NO people. Storyboard: storyboards_v32.md (section B). COPIED FROM halashon-30 and adapted: heroes = small blue siddur ("the friend") and grey speech bubble; props: wall tile row, bump, path lines, sign under a cloth, star card, counter card, megaphone, red heart with halo, two-pan scale, banner.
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
  const clamp01 = x => Math.max(0, Math.min(1, x));
  const DARK = 0x2b2b33, CREAM = 0xf4f1ea, BLUE = 0x2f6fd6, DKG = 0x4a4a55, GOLD = 0xd9a441;
  const ORANGE = 0xff8a3d, INK = 0x14141c, PALE = 0xb9c0cc, WHITE = 0xffffff, GREYB = 0x8d8d96;
  const WOOD = 0x9a6a3a, STONE = 0x7d7d86, RED = 0xd23a4a, HEARTD = 0x3a1a20, LITW = 0xfff2b8;
  const TOP = .99;
  const FR = [1.1, TOP + .4, .4];            // the small blue siddur = "the friend"
  const BUB = [-1.35, TOP + .5, .4];         // the grey speech bubble, resting on the table beside the siddur
  const SC = [3.2, TOP, -.9];                // the two-pan scale (right side, out of the heroes' way)
  const HRT = [0, 1.55, .2];                 // the red felt heart between the two heroes
  const MEG = [-3.2, TOP + .3, .7];          // the megaphone lying on the table (left)
  const SIGN = [2.2, 1.85, -.6];             // the road sign "אסור" on its post
  const STAR = [2.1, 1.75, .9];            // the golden star card above the siddur
  const CNT = [-.1, 1.9, -.7];                 // the counter card between the heroes
  // ---------------------------------------------------------------- frame fit (fix 4, 05/12): labels and marks are slid along the camera ray into the safe frame
  // NDC x -0.80..0.80, y -0.33..0.60 (the check limit is x +-0.86, y -0.40..0.66), so no shot can cut them. An anchor that is already inside and free stays where it is.
  // Each placed item registers its screen rect for the frame (Wd.slots); the next one avoids the heroes (their whole rect), Wd.fixed objects and the earlier slots.
  const FX = .80, FYL = -.33, FYH = .60;
  const _v = new THREE.Vector3(), _q = new THREE.Quaternion(), _b = new THREE.Box3();
  function objRect(cam, o) {   // NDC rect of an object's box, projected by hand (the camera matrices are not refreshed yet when the updaters run)
    _b.setFromObject(o); if (_b.isEmpty()) return null;
    const tn = Math.tan(cam.fov * PI / 360), asp = cam.aspect || 16 / 9; _q.copy(cam.quaternion).invert();
    let x0 = 9, x1 = -9, y0 = 9, y1 = -9;
    for (const x of [_b.min.x, _b.max.x]) for (const y of [_b.min.y, _b.max.y]) for (const z of [_b.min.z, _b.max.z]) {
      _v.set(x, y, z).sub(cam.position).applyQuaternion(_q); const d = -_v.z; if (d < .3) return null;
      const nx = _v.x / (d * tn * asp), ny = _v.y / (d * tn); x0 = Math.min(x0, nx); x1 = Math.max(x1, nx); y0 = Math.min(y0, ny); y1 = Math.max(y1, ny);
    }
    return { x0, x1, y0, y1 };
  }
  const isVis = o => { for (let p = o; p; p = p.parent) if (!p.visible) return false; return true; };
  function placeFit(Wd, pos, w, h, s, maxW, maxH, tgtH, up) {
    const cam = Wd.camObj, tn = Math.tan(cam.fov * PI / 360), asp = cam.aspect || 16 / 9;
    _q.copy(cam.quaternion).invert(); _v.set(pos[0], pos[1], pos[2]).sub(cam.position).applyQuaternion(_q);
    let d = -_v.z, nx, ny;
    if (d < .8) { d = 6; nx = .5; ny = .35; } else { nx = _v.x / (d * tn * asp); ny = _v.y / (d * tn); }
    let se = s;
    if (tgtH) se = s / .9 * tgtH * d * tn / h;             // marks: constant apparent size
    se *= Math.min(1, maxW / (w * se / (d * tn * asp)), maxH / (h * se / (d * tn)));
    const hw0 = w * se / 2 / (d * tn * asp), hh0 = (h + (up || 0)) * se / 2 / (d * tn);   // up = extra room above (the raised sheet): the rect grows upward, the anchor stays the visual centre
    const sh0 = (up || 0) * se / 2 / (d * tn);
    const rects = (Wd.slots ||= []).slice();
    for (const o of Wd.heroes || []) { if (isVis(o)) { const r = objRect(cam, o); if (r) rects.push(r); } }
    for (const o of Wd.fixed || []) { if (isVis(o)) { const r = objRect(cam, o); if (r) rects.push(r); } }
    let bx = 0, by = 0, hw = hw0, hh = hh0, found = false, shf = 0;
    for (const f of [1, .85, .72]) {   // when the crowded frame has no free spot, the item shrinks a little
      hw = hw0 * f; hh = hh0 * f; shf = sh0 * f;
      const ok = (x, y) => x - hw >= -FX && x + hw <= FX && y - hh >= FYL && y + hh <= FYH &&
        !rects.some(r => x + hw > r.x0 - .015 && x - hw < r.x1 + .015 && y + hh > r.y0 - .015 && y - hh < r.y1 + .015);
      const cx = Math.max(-FX + hw, Math.min(FX - hw, nx)), cy = Math.max(FYL + hh, Math.min(FYH - hh, ny + shf));
      if (ok(cx, cy)) { bx = cx; by = cy; found = true; }
      else for (let r = .05; r <= 2 && !found; r += .05) for (let k = 0; k < 32 && !found; k++) {
        const a = k / 32 * 2 * PI, x = cx + r * Math.cos(a), y = cy + r * Math.sin(a) * .7;
        if (ok(x, y)) { bx = x; by = y; found = true; }
      }
      if (found) { se *= f; break; }
    }
    if (!found) { hw = hw0; hh = hh0; shf = sh0; bx = Math.max(-FX + hw, Math.min(FX - hw, nx)); by = Math.max(FYL + hh, Math.min(FYH - hh, ny + shf)); }
    Wd.slots.push({ x0: bx - hw, x1: bx + hw, y0: by - hh, y1: by + hh });   // registered in rect-centre terms (before the shift back)
    const dd = Math.min(d, 3.2);   // drawn nearer than the table edge and the props, so nothing can stand in front of it (same apparent size)
    by -= shf;   // back to the item's own centre
    _v.set(bx * dd * tn * asp, by * dd * tn, -dd).applyQuaternion(cam.quaternion).add(cam.position);
    return { p: [_v.x, _v.y, _v.z], s: se * dd / d, d: dd, tn };
  }
  // a mark (cross / check) fitted into the frame; returns the fitted position
  function markSet(Wd, ck, pos, s, wob) {
    if (s <= .01 || !Wd.camObj) { ck.set(pos, s, wob); return { p: pos, s }; }
    const r = placeFit(Wd, pos, .62, .62, s, .3, .4, .26); ck.set(r.p, r.s, wob); return r;
  }
  // world point below a fitted object on screen (dy in world units at its depth), along the camera's up axis
  function belowOf(Wd, p, dy) { _v.set(0, 1, 0).applyQuaternion(Wd.camObj.quaternion); return [p[0] - _v.x * dy, p[1] - _v.y * dy, p[2] - _v.z * dy]; }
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
  function tag(Wd, w, h, text, bg, fg, border, up) {
    const m = texPlane(w, h, mkDraw(text, bg, fg, border), { cw: 512, ro: 9 }), g = new THREE.Group(), inner = new THREE.Group();
    inner.add(m); g.add(inner); g.visible = false; Wd.add(g); bill(Wd, g);
    return { g, m, w, h, set(pos, s, a) {
      const al = a === undefined ? 1 : a; g.visible = s > .01 && al > .01; if (!g.visible) return null;
      let p = pos, se = s; if (Wd.camObj) { const r = placeFit(Wd, pos, w, h, s, .6, .3, 0, up); p = r.p; se = r.s; }
      g.position.set(p[0], p[1], p[2]); inner.scale.setScalar(se); m.material.opacity = al; return { p, s: se }; } };
  }

  // ---------------------------------------------------------------- the golden star card: a bright gold five-point star with its words; set(pos, s) (s 0 = hidden)
  function starCard(Wd) {
    const m = texPlane(1.1, 1.1, (c, W, H) => {
      c.beginPath();
      for (let k = 0; k < 10; k++) { const r = k % 2 ? W * .2 : W * .46, a = -PI / 2 + k * PI / 5; c.lineTo(W / 2 + r * Math.cos(a), H / 2 + r * Math.sin(a)); }
      c.closePath(); c.fillStyle = '#ffc81e'; c.fill(); c.lineWidth = H * .03; c.strokeStyle = '#b8860b'; c.stroke();
      c.direction = 'rtl'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillStyle = '#3d2600';
      c.font = `700 ${H * .06}px ${FONT}`; c.fillText('מידה טובה', W / 2, H * .5);
    }, { cw: 512 });
    const g = new THREE.Group(), inner = new THREE.Group();
    inner.add(m); g.add(inner); g.visible = false; Wd.add(g); bill(Wd, g);
    return { g, m, set(pos, s) { g.visible = s > .01; if (!g.visible) return; g.position.set(pos[0], pos[1], pos[2]); inner.scale.setScalar(s); } };
  }

  // ---------------------------------------------------------------- set: floor, back wall, long warm table with four legs
  function base(Wd) {
    Wd.on((t, cam) => { Wd.camObj = cam; Wd.slots = []; });   // runs before the scene callbacks: they fit labels to the live camera
    const fl = box(26, .2, 9, 0xe9d3a0); fl.position.set(0, -.1, -.5); Wd.add(fl);
    const wall = box(26, 5, .3, 0xf6e7c6); wall.position.set(0, 2.5, -3.0); Wd.add(wall);
    const tb = box(17, .18, 3.0, 0xb07a4a); tb.position.set(-.1, TOP - .09, 0); Wd.add(tb);
    for (const lx of [-7.9, 7.9]) for (const lz of [-1.3, 1.3]) {
      const l = box(.2, TOP - .18, .2, 0x8a5a33); l.position.set(lx, (TOP - .18) / 2, lz); Wd.add(l);
    }
  }

  // ---------------------------------------------------------------- the small blue siddur with a face ("the friend")
  function friend(Wd) {
    const g = new THREE.Group(); g.position.set(FR[0], FR[1], FR[2]); Wd.add(g);
    g.add(box(.7, .8, .22, BLUE));
    const f = face(Wd, { w: .5, parent: g, pos: [0, .08, .13], seed: 71 });
    return { g, f };
  }

  // ---------------------------------------------------------------- the grey speech bubble with a face; set(pos, scale) moves it
  function bubble(Wd) {
    const g = new THREE.Group(); g.position.set(BUB[0], BUB[1], BUB[2]); Wd.add(g);
    g.add(ball(.5, DKG));
    const f = face(Wd, { w: .48, parent: g, pos: [0, .05, .48], seed: 81 });
    return { g, f, set(p, s) { g.position.set(p[0], p[1], p[2]); g.scale.setScalar(Math.max(.001, s)); } };
  }

  // ---------------------------------------------------------------- the two heroes plus the shared set
  function stage(Wd) {
    base(Wd);
    const fr = friend(Wd), bu = bubble(Wd);
    return { fr, bu };
  }

  // ---------------------------------------------------------------- a golden padlock (body + shackle); set(pos, scale)
  function padlock(Wd) {
    const g = new THREE.Group(); g.scale.setScalar(.001); Wd.add(g);
    g.add(box(.26, .2, .12, GOLD));
    const sh = cyl(.07, .07, .16, DKG); sh.position.y = .16; g.add(sh);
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

  // ---------------------------------------------------------------- the row of 10 tiles on the wall (right to left), on a shelf plank that is the mustSee plate
  function tiles(Wd) {
    // 04/12: the tiles are mounted on one wooden board; board + tiles are one group, so the must-see check measures the whole tile row
    const rowG = new THREE.Group(); rowG.position.y = 0.12; Wd.add(rowG);
    const shelf = texPlane(4.9, .56, (c, W, H) => { c.fillStyle = '#9a6a3a'; c.fillRect(0, 0, W, H); }, { cw: 256 });
    shelf.position.set(.84, 1.72, -2.76); rowG.add(shelf);
    const ts = Array.from({ length: 10 }, (_, k) => { const b = box(.36, .36, .12, STONE); b.position.set(3.0 - .48 * k, 1.72, -2.66); rowG.add(b); return b; });
    return { shelf: rowG, set(t) { ts.forEach((b, k) => {
      const on = k < 9 ? clamp01((t - (1 + .35 * k)) / .3) : 0;   // nine tiles light up from the right; the leftmost stays grey
      b.material.color.set(on > .5 ? LITW : STONE);
    }); } };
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

  // ---------------------------------------------------------------- the megaphone lying on the table (a cone, no face)
  function megaphone(Wd) {
    const g = new THREE.Group(); g.position.set(MEG[0], MEG[1], MEG[2]); Wd.add(g);
    const cone = cyl(.14, .36, .6, DKG); cone.rotation.z = PI / 2; g.add(cone);
    const hd = box(.2, .18, .2, DARK); hd.position.x = -.34; g.add(hd);
    return { g };
  }

  // ---------------------------------------------------------------- the red felt heart (no face); crack shows a dark line; set(dk) darkens it from 0 to 1
  function heart(Wd) {
    const g = new THREE.Group(); g.position.set(HRT[0], HRT[1], HRT[2]); Wd.add(g);
    const l1 = ball(.17, RED), l2 = ball(.17, RED); l1.position.set(-.15, .1, 0); l2.position.set(.15, .1, 0);
    const body = box(.3, .3, .14, RED); body.rotation.z = PI / 4; body.position.y = -.05;
    const crack = box(.025, .32, .16, HEARTD); crack.visible = false; crack.position.set(-.02, 0, .02);
    g.add(l1, l2, body, crack);
    const parts = [l1, l2, body];
    const red = new THREE.Color(RED), dark = new THREE.Color(HEARTD);
    return { g, crack, set(dk) { parts.forEach(m => m.material.color.lerpColors(red, dark, dk)); } };
  }

  // ---------------------------------------------------------------- the pale halo behind the heart: a soft ellipse on a plate (mustSee for beat 5)
  function halo(Wd) {
    const m = texPlane(1.4, .7, (c, W, H) => {
      c.fillStyle = 'rgba(255,243,224,0.35)'; c.beginPath(); c.ellipse(W / 2, H / 2, W * .46, H * .46, 0, 0, Math.PI * 2); c.fill();
    }, { cw: 256 });
    m.position.set(HRT[0], 1.35, HRT[2] + .3); Wd.add(m);   // a soft pale halo in front of the heart (the heart cannot hide it), below the cross label
    return m;
  }

  // ---------------------------------------------------------------- a counter card "1 2 3" on a plate (mustSee for beat 4)
  function counter(Wd) {
    const m = texPlane(1.6, .6, (c, W, H) => {
      c.fillStyle = '#ffffff'; c.beginPath(); c.roundRect(W * .03, H * .06, W * .94, H * .88, H * .2); c.fill();
      c.direction = 'ltr'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillStyle = '#222222';
      c.font = `700 ${H * .5}px ${FONT}`; c.fillText('1   2   3', W / 2, H * .54);
    }, { cw: 512 });
    m.position.set(CNT[0], CNT[1], CNT[2]); Wd.add(m);
    const dots = [0, 1, 2].map(k => { const d = ball(.07, GREYB); d.position.set(CNT[0] - .25 + .25 * k, CNT[1] - .5, CNT[2] + .1); d.scale.setScalar(.001); Wd.add(d); return d; });
    return { m, dots };
  }

  // ---------------------------------------------------------------- the scale plate behind the scale (mustSee for beat 6)
  function scalePlate(Wd) {
    const m = texPlane(1.8, 1.1, (c, W, H) => {
      c.fillStyle = '#fff6e0'; c.beginPath(); c.roundRect(W * .03, H * .03, W * .94, H * .94, H * .1); c.fill();
    }, { cw: 256 });
    m.material.transparent = true; m.material.opacity = .3;   // a faint panel in front of the scale; the labels stay visible behind it
    m.position.set(SC[0] + .1, 1.6, -.5); Wd.add(m);
    return m;
  }

  // ---------------------------------------------------------------- the verse banner on the wall; unroll(s) scales it in x (mustSee for beats 6 and answer)
  function banner(Wd) {
    const m = texPlane(2.4, .4, mkDraw('בצדק תשפוט עמיתך', ...TAG_GOLD), { cw: 512, ro: 9 });
    m.position.set(1.9, 1.72, -2.8); Wd.add(m);   // flat on the wall (not a billboard, so it never cuts into the wall)
    return m;
  }

  // ================================================================ HOOK (14 s): extreme close-up on the bubble leaning toward the megaphone; pulls out; the siddur glides, three grey blots drop behind it; "?" above
  function hook(dur) {
    const Wd = mkWorld({}); const S = stage(Wd); Wd.heroes = [S.fr.g, S.bu.g]; Wd.mustSee = [];
    const meg = megaphone(Wd);
    const blots = [0, 1, 2].map(() => splat(Wd, INK));
    const qq = tag(Wd, .6, .6, '?', ...TAG_GOLD);
    Wd.qPos = [BUB[0] + .3, -.4];
    Wd.occ = [S.fr.g, S.bu.g]; Wd.center = [-.2, 1.2];
    Wd.on(t => {
      S.bu.set([BUB[0] - .25 * sm(P(4, 8, t)), BUB[1], BUB[2]], 1); S.bu.g.rotation.z = Math.sin(t * 5) * .05;
      S.bu.f.set(t, { smile: -.5, talk: talkAmt(t, 15), look: [-1, 0] });
      S.fr.g.position.x = FR[0] + .3 * sm(P(2, 6, t));
      S.fr.f.set(t, { smile: -.3, talk: talkAmt(t, 4) * .2, look: [-1, 0] });
      blots.forEach((b, k) => b.set([FR[0] - .9 - .15 * k, TOP + .09, .9 - .25 * k], popE(P(3 + 3 * k, 4 + 3 * k, t))));
      qq.set([-.05, 1.95 + .05 * Math.sin(t * 1.7), -.4], popE(P(4.2, 5.0, t)));
    });
    Wd.cam = cuts([
      [4, HH(pullOut([BUB[0], BUB[1] + LIFT, BUB[2]], { dur: 4, dist0: 1.3, dist1: 4.2, h0: .4, h1: 1.7, a0: 6, a1: -6, fov0: 36, fov1: 44 }), 51)],
      [3.5, HH(truck([-.2, 1.2, 0], { dur: 3.5, dist0: 6.5, dist1: 6.2, h0: 1.8, h1: 2.0, a0: -6, a1: 6, fov0: 44, fov1: 44, shift: [.6, 0, 0] }), 52)],
      [3.5, HH(insert([FR[0], 1.4, FR[2]], { dur: 3.5, dist0: 5.6, dist1: 5.2, h0: 1.3, h1: 1.4, a0: -6, a1: 6, fov0: 40, fov1: 40 }), 53)],
      [3, HH(crane([-.2, 1.4, 0], { dur: 3, dist0: 6.5, dist1: 6.2, h0: .8, h1: 2.0, a0: -6, a1: 6, fov0: 42, fov1: 40 }), 54)]]);
    return Wd;
  }

  // ================================================================ BEAT 1 (14 s, good): the row of 10 tiles lights up from the RIGHT, nine white-gold, the leftmost stays grey; the siddur looks up at the row; tag "איש בינוני"
  function beat1(dur) {
    const Wd = mkWorld({}); const S = stage(Wd); Wd.heroes = [S.fr.g, S.bu.g];
    const row = tiles(Wd);
    const tM = tag(Wd, 1.6, .4, 'איש בינוני', ...TAG_NEU);
    Wd.mustSee = [{ g: row.shelf, name: 'tile row', from: 0, to: 14, minW: .14 }];
    Wd.occ = [S.fr.g, S.bu.g]; Wd.center = [-.2, 1.4]; Wd.fixed = [row.shelf];
    Wd.on(t => {
      row.set(t);
      S.fr.f.set(t, { smile: .3, talk: 0, look: [0, 1] });
      S.bu.set(BUB, 1);
      S.bu.f.set(t, { smile: .2, talk: talkAmt(t, 15), look: [1, 0] });
      tM.set([-2.3, 1.35, 1.8], popE(P(.6, 1.4, t)));
    });
    Wd.cam = cuts([
      [3.5, HH(truck([-.2, 1.5, 0], { dur: 3.5, dist0: 6.5, dist1: 6.2, h0: 1.8, h1: 2.0, a0: -6, a1: 6, fov0: 44, fov1: 44, shift: [.6, 0, 0] }), 21)],
      [3.5, HH(insert([BUB[0] + .4, 1.5, BUB[2]], { dur: 3.5, dist0: 5.6, dist1: 5.2, h0: 1.3, h1: 1.5, a0: 6, a1: -6, fov0: 40, fov1: 40 }), 22)],
      [3.5, HH(insert([FR[0], 1.5, FR[2]], { dur: 3.5, dist0: 5.8, dist1: 5.4, h0: 1.4, h1: 1.6, a0: -6, a1: 6, fov0: 40, fov1: 40 }), 23)],
      [3.5, HH(crane([0, 1.5, 0], { dur: 3.5, dist0: 6.5, dist1: 6.2, h0: 1.4, h1: 2.1, a0: 6, a1: -6, fov0: 42, fov1: 40 }), 24)]]);
    return Wd;
  }

  // ================================================================ BEAT 2 (14 s, good): the "unintentional" diagram: the siddur hits a bump and tips; a dotted golden straight path (meant) and a grey crooked path (taken); the bubble's "!" turns into "?"; tag "שלא במתכוון"
  function beat2(dur) {
    const Wd = mkWorld({}); const S = stage(Wd); Wd.heroes = [S.fr.g, S.bu.g];
    const bump = ball(.16, STONE); bump.position.set(1.75, TOP + .1, .4); Wd.add(bump);
    const N = 9, xs = Array.from({ length: N }, (_, k) => 1.4 + .24 * k);
    const straight = xs.map(() => { const d = ball(.06, GOLD); d.scale.setScalar(.001); Wd.add(d); return d; });
    const crooked = xs.map(() => { const d = ball(.06, GREYB); d.scale.setScalar(.001); Wd.add(d); return d; });
    const splash = splat(Wd, INK);
    const exM = tag(Wd, .5, .5, '!', ...TAG_BAD), qM = tag(Wd, .5, .5, '?', ...TAG_GOLD);
    const tM = tag(Wd, 1.6, .4, 'שלא במתכוון', ...TAG_NEU);
    const tStr = tag(Wd, 1.5, .36, 'הלך ישר', ...TAG_GOLD);
    Wd.mustSee = [{ g: tStr.g, name: 'the two paths', from: 3, to: 6.5, minW: .14 }];
    Wd.occ = [S.fr.g, S.bu.g]; Wd.center = [0, 1.4];
    Wd.on(t => {
      S.fr.g.rotation.z = -.35 * sm(P(1.6, 2.4, t));
      const pop = popE(P(.5, 1.2, t));
      xs.forEach((x, k) => {
        const a = clamp01((t - .6 - .12 * k) / .4);
        straight[k].position.set(x, TOP + .07, .95); straight[k].scale.setScalar(Math.max(.001, a));
        const bumpLift = .5 * Math.max(0, 1 - Math.abs(x - 1.75) / .45) * (x > 1.3 ? 1 : 0);
        crooked[k].position.set(x, TOP + .07 + bumpLift, .1); crooked[k].scale.setScalar(Math.max(.001, a));
      });
      splash.set([2.1, TOP + .2, .4], popE(P(2.4, 3.0, t)) * 1.2);
      S.bu.set(BUB, 1);
      S.bu.f.set(t, { smile: -.2, talk: talkAmt(t, 15), look: [1, 0] });
      S.fr.f.set(t, { smile: -.2, talk: 0, surprise: sm(P(2.4, 2.9, t)), look: [1, 0] });
      exM.set([-.05, 1.8, .4], pop * (1 - sm(P(5, 5.6, t))));
      qM.set([-.05, 1.8, .4], popE(P(5.2, 5.9, t)));
      tM.set([-2.3, 1.35, 1.8], popE(P(.6, 1.4, t)));
      tStr.set([1.7, 1.35, 1.8], popE(P(3, 3.6, t)));
    });
    Wd.cam = cuts([
      [3.5, HH(truck([0, 1.5, 0], { dur: 3.5, dist0: 6.5, dist1: 6.2, h0: 1.8, h1: 2.0, a0: -6, a1: 6, fov0: 44, fov1: 44, shift: [.6, 0, 0] }), 31)],
      [3.5, HH(punch(insert([1.75, 1.3, .4], { dur: 3.5, dist0: 5.6, dist1: 5.2, h0: 1.3, h1: 1.5, a0: 6, a1: -6, fov0: 40, fov1: 40 }), [2.2]), 32)],
      [3.5, HH(insert([BUB[0] + .6, 1.4, BUB[2]], { dur: 3.5, dist0: 5.8, dist1: 5.4, h0: 1.4, h1: 1.6, a0: -6, a1: 6, fov0: 40, fov1: 40 }), 33)],
      [3.5, HH(crane([.2, 1.5, 0], { dur: 3.5, dist0: 6.5, dist1: 6.2, h0: .8, h1: 2.0, a0: 6, a1: -6, fov0: 42, fov1: 40 }), 34)]]);
    return Wd;
  }

  // ================================================================ BEAT 3 (14 s, good): the road sign "אסור" stands under a cloth; the cloth lifts for a moment and the word shows; then the golden star card "מידה טובה" floats above the siddur; tag "לא ידע"
  function beat3(dur) {
    const Wd = mkWorld({}); const S = stage(Wd); Wd.heroes = [S.fr.g, S.bu.g];
    const post = cyl(.05, .05, .6, WOOD); post.position.set(SIGN[0], TOP + .3, SIGN[2]); Wd.add(post);
    const sign = tag(Wd, 1.8, .6, 'אסור', TAG_BAD[0], TAG_BAD[1], TAG_BAD[2], .45);   // .45 = extra room above for the raised sheet
    // a loud violet sheet over the upper half of the sign; its hem is a wavy row of small balls (geometry, not a text plane).
    // It rides on a camera-facing carrier fitted to the same frame position as the sign, and is pulled up like a blind (scale y) to show the word.
    const cg = new THREE.Group(), pivot = new THREE.Group(), hem = new THREE.Group(); cg.name = 'cloth'; cg.visible = false; cg.add(pivot, hem); Wd.add(cg); bill(Wd, cg);
    // a plain board under the sheet: while the sheet hangs, the viewer sees a board covered in violet; the word fades in when the sheet is pulled up
    const board = box(1.7, .56, .04, 0xb0303a); board.position.set(0, 0, -.03); cg.add(board);
    const SHEET = 0x8e3bd6, HEMC = 0xb77cf5;
    pivot.position.y = .33; const sheet = box(1.96, .36, .04, SHEET); sheet.position.set(0, -.18, .1); pivot.add(sheet);
    for (let k = 0; k < 11; k++) { const b = ball(.105, k % 2 ? SHEET : HEMC); b.position.set(-.98 + .196 * k, k % 2 ? 0 : -.05, .1); hem.add(b); }
    const SH_BOT = -.36;   // hem height under the pivot at full length
    const star = starCard(Wd);
    const tM = tag(Wd, 1.6, .4, 'לא ידע', ...TAG_NEU);
    Wd.mustSee = [
      { g: sign.g, name: 'road sign', from: 4.8, to: 6.2, minW: .14 },
      { g: star.g, name: 'star card', from: 7.8, to: 13, minW: .14 }
    ];
    Wd.occ = [S.fr.g, S.bu.g]; Wd.center = [-.1, 1.4]; Wd.fixed = [star.g];
    Wd.on(t => {
      const lift01 = sm(P(4.4, 5.0, t)) - sm(P(6.5, 7.0, t));
      const sr = sign.set(SIGN, popE(P(3.5, 4.1, t)) * (1 - sm(P(7.0, 7.4, t))), Math.max(.02, clamp01((lift01 - .775) / .225)));
      cg.visible = !!sr;
      if (sr) { cg.position.set(sr.p[0], sr.p[1], sr.p[2]); cg.scale.setScalar(sr.s); }
      const sy = 1 - .7 * lift01, py = .33 + .32 * lift01; pivot.scale.y = sy; pivot.position.y = py; hem.position.y = py + SH_BOT * sy;   // pulled up and shrunk: it clears the sign completely
      star.set(STAR, popE(P(7.0, 7.8, t)));
      S.fr.f.set(t, { smile: -.3, talk: 0, surprise: 0, look: [1, 0] });
      S.bu.set(BUB, 1);
      S.bu.f.set(t, { smile: -.5, talk: talkAmt(t, 15), look: [1, 0] });
      tM.set([-2.9, 1.35, 1.8], popE(P(.6, 1.4, t)));
    });
    Wd.cam = cuts([
      [3.5, HH(truck([-.1, 1.5, 0], { dur: 3.5, dist0: 6.5, dist1: 6.2, h0: 1.8, h1: 2.0, a0: -6, a1: 6, fov0: 44, fov1: 44, shift: [.6, 0, 0] }), 41)],
      [3.5, HH(punch(insert([SIGN[0], 1.5, SIGN[2]], { dur: 3.5, dist0: 5.6, dist1: 5.2, h0: 1.4, h1: 1.6, a0: 6, a1: -6, fov0: 40, fov1: 40 }), [5.4]), 42)],
      [3.5, HH(insert([FR[0], 1.5, FR[2]], { dur: 3.5, dist0: 5.8, dist1: 5.4, h0: 1.3, h1: 1.4, a0: -6, a1: 6, fov0: 40, fov1: 40 }), 43)],
      [3.5, HH(crane([0, 1.5, 0], { dur: 3.5, dist0: 6.5, dist1: 6.2, h0: .8, h1: 2.0, a0: 6, a1: -6, fov0: 42, fov1: 40 }), 44)]]);
    return Wd;
  }

  // ================================================================ BEAT 4 (16 s, bad): the counter card with three dots lights up one by one; three blots line up and the bubble gathers them and slides toward the megaphone; a padlock clicks on the megaphone; red cross + shock; label under the cross "לגלות"; tag "אפילו כמה פעמים"
  function beat4(dur) {
    const Wd = mkWorld({}); const S = stage(Wd); Wd.heroes = [S.fr.g, S.bu.g];
    const meg = megaphone(Wd);
    const lk = padlock(Wd);
    const cn = counter(Wd);
    const blots = [0, 1, 2].map(() => splat(Wd, INK));
    const ck = mark3d(Wd, 'cross', .6), sk = shock(Wd, 0xff7a7a);
    const tCross = tag(Wd, 1.0, .34, 'לגלות', ...TAG_BAD);
    const tM = tag(Wd, 1.9, .4, 'אפילו כמה פעמים', ...TAG_BAD);
    const tMeg = tag(Wd, 1.4, .36, 'מגפון', ...TAG_NEU);
    const CR = [BUB[0], 2.3, .9];
    Wd.mustSee = [
      { g: cn.m, name: 'counter card', from: 0, to: 16, minW: .14 },
      { g: tMeg.g, name: 'megaphone', from: 0, to: 3.5, minW: .14 },
      { g: tMeg.g, name: 'megaphone', from: 12.5, to: 15.5, minW: .14 }
    ];
    Wd.occ = [S.fr.g, S.bu.g]; Wd.center = [-.6, 1.4]; Wd.fixed = [cn.m];
    Wd.on(t => {
      cn.dots.forEach((d, k) => d.scale.setScalar(Math.max(.001, popE(P(.5 + 1.2 * k, 1.2 + 1.2 * k, t)))));
      blots.forEach((b, k) => {
        const line = [-.6 + .3 * k, TOP + .1, 1.05];
        const gather = sm(P(6.0, 7.4, t));
        const at = L3c(line, [-.9 + .3 * k, TOP + .1, 1.2], gather);
        b.set(at, popE(P(1.4 + .2 * k, 2.0 + .2 * k, t)) * (1 - sm(P(12.5, 14, t))));
      });
      const slide = sm(P(7.6, 9.4, t));
      S.bu.set([BUB[0] - .6 * slide, BUB[1], BUB[2]], 1);
      S.bu.f.set(t, { smile: -.5, talk: talkAmt(t, 9), look: [-1, 0] });
      S.fr.f.set(t, { smile: -.4, talk: 0, surprise: sm(P(4.2, 4.8, t)), look: [-1, 0] });
      lk.set([MEG[0] + .05, MEG[1] - .05, MEG[2] + .36], .9 * (.85 + .15 * sm(P(9.6, 10.6, t))));
      // the cross lands in the first third of the scene (4.2 s) and stays to the end; fitted into the frame, its label sits right under it
      const cr = markSet(Wd, ck, CR, popE(P(4.2, 5.0, t)) * .9, .05 * Math.sin(t * 4) * (t > 4.8 ? 1 : 0));
      sk.set([cr.p[0], cr.p[1], cr.p[2] - .2], P(4.2, 5.0, t), 1.4);
      tCross.set(Wd.camObj ? belowOf(Wd, cr.p, .31 * cr.s + .2) : CR, popE(P(4.6, 5.4, t)));
      tM.set([1.7, 1.35, 1.8], popE(P(.6, 1.4, t)));
      tMeg.set([-3.35, 1.95, -.4], popE(P(.2, .8, t)));
      cn.m.position.y = CNT[1] + .02 * Math.sin(t * 3);
    });
    Wd.cam = cuts([
      [4, HH(truck([-.2, 1.5, 0], { dur: 4, dist0: 6.5, dist1: 6.2, h0: 1.8, h1: 2.0, a0: -6, a1: 6, fov0: 44, fov1: 44, shift: [.6, 0, 0] }), 45)],
      [4, HH(punch(insert([BUB[0] + .6, 1.5, BUB[2]], { dur: 4, dist0: 5.6, dist1: 5.2, h0: 1.4, h1: 1.5, a0: -6, a1: 6, fov0: 40, fov1: 40 }), [10.2]), 46)],
      [4, HH(insert([FR[0], 1.5, FR[2]], { dur: 4, dist0: 6.0, dist1: 5.6, h0: 1.5, h1: 1.6, a0: 6, a1: -6, fov0: 40, fov1: 40 }), 47)],
      [4, HH(crane([-1.0, 1.5, 0], { dur: 4, dist0: 6.5, dist1: 6.2, h0: .8, h1: 2.0, a0: -6, a1: 6, fov0: 42, fov1: 40 }), 48)]]);
    return Wd;
  }
  // linear blend of two points (helper for the blots)
  function L3c(a, b, s) { return [lerp3(a[0], b[0], s), lerp3(a[1], b[1], s), lerp3(a[2], b[2], s)]; }
  function lerp3(a, b, s) { return a + (b - a) * s; }

  // ================================================================ BEAT 5 (14 s, bad): the red heart between the two heroes starts to turn dark from one side and a crack appears; red cross + shock stop it; it flows back and the heart is whole and red again; label under the cross "לשנוא"
  function beat5(dur) {
    const Wd = mkWorld({}); const S = stage(Wd); Wd.heroes = [S.fr.g, S.bu.g];
    const ht = heart(Wd);
    const hl = halo(Wd);
    const ck = mark3d(Wd, 'cross', .6), sk = shock(Wd, 0xff7a7a);
    const tCross = tag(Wd, 1.0, .34, 'לשנוא', ...TAG_BAD);
    const CR = [HRT[0], 2.3, 1.0];
    Wd.mustSee = [{ g: hl, name: 'heart halo', from: 0, to: 14, minW: .14 }];
    Wd.occ = [S.fr.g, S.bu.g]; Wd.center = [0, 1.4]; Wd.fixed = [hl];
    Wd.on(t => {
      const dk = sm(P(1.6, 3.0, t)) * (1 - sm(P(5.4, 6.4, t)));
      ht.set(dk);
      ht.crack.visible = t > 1.6 && t < 6.4;
      ht.g.rotation.z = .08 * Math.sin(t * 6) * dk;
      const cr = markSet(Wd, ck, CR, popE(P(3.2, 3.8, t)) * .9, .05 * Math.sin(t * 4) * (t > 3.6 ? 1 : 0));
      sk.set([cr.p[0], cr.p[1], cr.p[2] - .2], P(3.2, 3.8, t), 1.4);
      tCross.set(Wd.camObj ? belowOf(Wd, cr.p, .31 * cr.s + .2) : CR, popE(P(3.6, 4.2, t)));
      S.fr.f.set(t, { smile: -.4 * dk, talk: 0, surprise: sm(P(3.2, 3.8, t)), look: [0, -1] });
      S.bu.set(BUB, 1);
      S.bu.f.set(t, { smile: -.2, talk: talkAmt(t, 15), look: [1, 0] });
    });
    Wd.cam = cuts([
      [3.5, HH(truck([0, 1.5, 0], { dur: 3.5, dist0: 6.5, dist1: 6.2, h0: 1.8, h1: 2.0, a0: -6, a1: 6, fov0: 44, fov1: 44, shift: [.6, 0, 0] }), 61)],
      [3.5, HH(punch(insert([HRT[0], 1.4, HRT[2]], { dur: 3.5, dist0: 5.6, dist1: 5.2, h0: 1.3, h1: 1.4, a0: 6, a1: -6, fov0: 40, fov1: 40 }), [3.2]), 62)],
      [3.5, HH(insert([(BUB[0] + FR[0]) / 2, 1.5, .4], { dur: 3.5, dist0: 5.6, dist1: 5.2, h0: 1.4, h1: 1.5, a0: -6, a1: 6, fov0: 40, fov1: 40 }), 63)],
      [3.5, HH(crane([0, 1.5, 0], { dur: 3.5, dist0: 6.5, dist1: 6.2, h0: 1.2, h1: 1.8, a0: 6, a1: -6, fov0: 42, fov1: 40 }), 64)]]);
    return Wd;
  }

  // ================================================================ BEAT 6 (14 s, good): the scale: the pan "חובה" holds three small blots and is down; a golden weight drops into the pan "זכות" and the scale tips to "זכות"; the verse banner unrolls; green check + sparkles; both heroes smile; tag "לכף זכות"
  function beat6(dur) {
    const Wd = mkWorld({}); const S = stage(Wd); Wd.heroes = [S.fr.g, S.bu.g];
    const sc = scales(Wd);
    const sp = scalePlate(Wd);
    const labR = tag(Wd, .7, .26, 'חובה', ...TAG_NEU), labL = tag(Wd, .7, .26, 'זכות', ...TAG_GOLD);
    const bl = [0, 1, 2].map(() => splat(Wd, INK));
    const wt = ball(.16, GOLD); wt.scale.setScalar(.001); Wd.add(wt);
    const ban = banner(Wd);
    const ck = mark3d(Wd, 'check', .6), sp2 = ring(Wd, [-.1, 2.45, 1.0], .45, 12, GOLD, .05);
    const tM = tag(Wd, 1.6, .4, 'לכף זכות', ...TAG_GREEN);
    Wd.mustSee = [
      { g: sp, name: 'scale', from: 0, to: 10, minW: .14 },
      { g: ban, name: 'banner', from: 5, to: 14, minW: .14 }
    ];
    Wd.occ = [S.fr.g, S.bu.g]; Wd.center = [.2, 1.4]; Wd.fixed = [sp, ban];
    Wd.on(t => {
      const th = -.2 + .4 * sm(P(6.5, 9.5, t));
      sc.set(th);
      const pR = panW(1, th), pL = panW(-1, th);
      labR.set([pR[0], pR[1] + .02, pR[2] + .3], 1);
      labL.set([pL[0], pL[1] + .02, pL[2] + .3], 1);
      bl.forEach((b, k) => b.set([pR[0] - .12 + .12 * k, pR[1] + .14, pR[2]], popE(P(.4 + .2 * k, 1.0 + .2 * k, t)) * .8));
      const drop = sm(P(6.0, 8.6, t));
      const wp = L3c3([SC[0] + 1.0, 3.0, -.4], [pL[0], pL[1] + .14, pL[2]], drop);
      wt.position.set(wp[0], wp[1], wp[2]); wt.scale.setScalar(Math.max(.001, popE(P(5.6, 6.2, t))));
      ban.scale.set(Math.max(.05, sm(P(.8, 5.0, t))), 1, 1);
      markSet(Wd, ck, [-.1, 2.45, 1.0], popE(P(10.2, 11, t)) * .9, .05 * Math.sin(t * 4));
      sp2.set(Math.max(.001, popE(P(10.4, 11.2, t)) * (.6 + .15 * Math.sin(t * 6))), t * .5);
      S.fr.f.set(t, { smile: .9 * sm(P(10, 11, t)), talk: 0, look: [0, 1] });
      S.bu.set(BUB, 1);
      S.bu.f.set(t, { smile: .6 * sm(P(10, 11, t)), talk: talkAmt(t, 9), look: [1, 0] });
      tM.set([-2.3, 1.35, 1.8], popE(P(.6, 1.4, t)));
    });
    Wd.cam = cuts([
      [3.5, HH(truck([.2, 1.5, 0], { dur: 3.5, dist0: 6.5, dist1: 6.2, h0: 1.8, h1: 2.0, a0: -6, a1: 6, fov0: 44, fov1: 44, shift: [.6, 0, 0] }), 71)],
      [3.5, HH(punch(insert([SC[0], 1.4, SC[2]], { dur: 3.5, dist0: 5.6, dist1: 5.2, h0: 1.3, h1: 1.5, a0: 6, a1: -6, fov0: 40, fov1: 40 }), [8.6]), 72)],
      [3.5, HH(insert([.9, 1.5, .2], { dur: 3.5, dist0: 6.5, dist1: 6.2, h0: 1.4, h1: 1.5, a0: -6, a1: 6, fov0: 40, fov1: 40 }), 73)],
      [3.5, HH(crane([.2, 1.5, 0], { dur: 3.5, dist0: 6.5, dist1: 6.2, h0: 1.4, h1: 1.8, a0: 6, a1: -6, fov0: 42, fov1: 42 }), 74)]]);
    return Wd;
  }
  function L3c3(a, b, s) { return [lerp3(a[0], b[0], s), lerp3(a[1], b[1], s), lerp3(a[2], b[2], s)]; }

  // ================================================================ ANSWER (20 s): slow crane; the smiling bright siddur and the calm bubble with a small closed padlock; the scale behind them tipped to "זכות"; the verse banner on the wall; NO red cross, NO blot
  function answer(dur) {
    const Wd = mkWorld({}); const S = stage(Wd); Wd.heroes = [S.fr.g, S.bu.g]; Wd.mustSee = [];
    const sc = scales(Wd);
    const lk = padlock(Wd);
    const ban = banner(Wd);
    const glow = ring(Wd, [SC[0], 2.2, SC[2]], .5, 12, GOLD, .05);
    Wd.occ = [S.fr.g, S.bu.g]; Wd.center = [-.3, 1.4]; Wd.ansD = 6.4; Wd.fixed = [ban];
    Wd.on(t => {
      sc.set(.2);
      S.fr.f.set(t, { smile: .9, talk: 0, look: [1, 0] });
      S.bu.set([-1.35, 1.2, BUB[2]], .45);
      S.bu.f.set(t, { smile: .2, talk: 0, look: [1, 0] });
      lk.set([-1.1, .95, .9], .45);
      glow.set(.6 + .3 * Math.sin(t * 2), t * .4);
    });
    Wd.camAns = cuts([[dur, HH(crane([0, 1.6, -1.0], { dur, dist0: 5.2, dist1: 4.8, h0: 1.0, h1: 2.2, a0: 6, a1: -6, fov0: 44, fov1: 42, ease: 'out' }), 25)]]);
    return Wd;
  }

  return { hook, scenes: [beat1, beat2, beat3, beat4, beat5, beat6], answer };
};

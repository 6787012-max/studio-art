// halashon-32 story: "ראיתי שנכשל" pushed further: he knew it is forbidden and did it on purpose, but he is an ordinary man who was seen stumbling only once, in private. Forbidden to reveal it, maybe he repented; not even to the city judges (no benefit); rebuke him privately and softly.
// Talking objects only, NO people. Storyboard: storyboards_v33.md (section B). COPIED FROM halashon-31 and adapted: heroes = blue siddur ("the friend") and grey speech bubble; props: tile row with curtain, round sign "אסור" with rays, five houses, plate, straight red arrow, three pale bubbles, padlock, cloud with drops, U-turn arrow, megaphone with crowd of 12, judges table with gavels, gauge "תועלת", folding screen, verse banner.
window.STORY = function (K) {
  const { THREE, box, cyl, ball, mkWorld, cuts, handheld, punch, face, talkAmt, mark3d, shock, popE, ease, prog, texPlane, bill, FONT, fitText } = K;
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
  const mix = (a, b, s) => a + (b - a) * s;
  const DARK = 0x2b2b33, CREAM = 0xf4f1ea, BLUE = 0x2f6fd6, DKG = 0x4a4a55, GOLD = 0xd9a441;
  const ORANGE = 0xff8a3d, INK = 0x14141c, PALE = 0xb9c0cc, WHITE = 0xffffff, GREYB = 0x8d8d96;
  const WOOD = 0x9a6a3a, STONE = 0x7d7d86, RED = 0xd23a4a, LITW = 0xfff2b8, CURT = 0x8b2e3a, CLEAN = 0xcfe6ff;
  const PALEC = new THREE.Color(PALE), INKC = new THREE.Color(INK), STONEC = new THREE.Color(STONE), CLEANC = new THREE.Color(CLEAN);
  const TOP = .99;
  const FR = [1.1, TOP + .4, .4];            // the small blue siddur = "the friend"
  const BUB = [-1.35, TOP + .5, .4];         // the grey speech bubble, resting on the table beside the siddur
  const TAGR = [2.6, 1.25, .7];             // speech-tag spot: beside the friend (right), in front of the wall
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
  // a real visible backing plate (plain coloured plane); flat = lying on the table
  function board(Wd, w, h, pos, col, flat, parent) {
    const m = texPlane(w, h, (c, W, H) => { c.fillStyle = col; c.fillRect(0, 0, W, H); }, { cw: 256 });
    m.position.set(pos[0], pos[1], pos[2]); if (flat) m.rotation.x = -PI / 2; (parent || Wd).add(m); return m;
  }
  // a plain group at the origin that holds a prop and its backing plate together
  function group(Wd, ...objs) { const G = new THREE.Group(); Wd.add(G); objs.forEach(o => G.add(o)); return G; }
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

  // ---------------------------------------------------------------- a circle of small balls (sparkles); set(s, spin)
  function ring(Wd, c, r, n, col, sz) {
    const bs = Array.from({ length: n }, () => { const b = ball(sz, col); b.scale.setScalar(.001); Wd.add(b); return b; });
    return { set(s, spin, c2, r2) {
      const cc = c2 || c, rr = r2 || r;
      bs.forEach((b, k) => {
        const a = k / n * 2 * PI + (spin || 0);
        b.position.set(cc[0] + Math.cos(a) * rr, cc[1] + Math.sin(a) * rr, cc[2]);
        b.scale.setScalar(Math.max(.001, s));
      });
    } };
  }

  // ---------------------------------------------------------------- the row of 10 tiles on a wooden plank (right to left); the leftmost (k=9) stays grey and is set by the caller
  function tileRow(Wd) {
    const grp = new THREE.Group(); Wd.add(grp);
    const plank = texPlane(4.24, .56, (c, W, H) => { c.fillStyle = '#9a6a3a'; c.fillRect(0, 0, W, H); }, { cw: 256 }); plank.position.set(1.22, 1.8, -2.76); grp.add(plank);
    const plank2 = box(.8, .5, .12, WOOD); plank2.position.set(-1.3, 1.8, -2.78); grp.add(plank2);   // the left end of the plank (under the grey tile) is a plain board
    const ts = Array.from({ length: 10 }, (_, k) => { const b = box(.36, .36, .12, STONE); b.position.set(3.0 - .48 * k, 1.8, -2.66); grp.add(b); return b; });
    return { grp, ts, set(t) { ts.forEach((b, k) => {
      if (k === 9) return;
      const on = clamp01((t - (1 + .35 * k)) / .3);
      b.material.color.set(on > .5 ? LITW : STONE);
    }); } };
  }

  // ---------------------------------------------------------------- a heavy curtain on a rail; set(x) moves the panel (open = -2.2, closed over the grey tile = -1.32)
  function curtain(Wd, withPlane) {
    const g = new THREE.Group(); Wd.add(g);
    if (withPlane) board(Wd, 2.6, .1, [-1.6, 2.22, -2.46], '#5a3a1a', false, g);
    const rail = cyl(.03, .03, 2.6, DKG); rail.rotation.z = PI / 2; rail.position.set(-1.6, 2.3, -2.45); g.add(rail);
    const pan = box(.62, .5, .06, CURT); pan.position.set(-2.2, 1.8, -2.5); g.add(pan);
    const hem = box(.62, .08, .08, GOLD); hem.position.set(-2.2, 1.56, -2.5); g.add(hem);
    return { g, set(x) { pan.position.x = x; hem.position.x = x; } };
  }

  // ---------------------------------------------------------------- the round red wall sign "אסור" with 8 rays; s = size; set(s) scales the rays
  function roundSign(Wd, p, s) {
    const g = new THREE.Group(); g.position.set(p[0], p[1], p[2]); g.scale.setScalar(s); Wd.add(g);
    const disc = texPlane(.96, .96, (c, W, H) => {
      c.fillStyle = '#d23a4a'; c.beginPath(); c.arc(W / 2, H / 2, W * .47, 0, Math.PI * 2); c.fill();
      c.fillStyle = '#ffffff'; c.direction = 'rtl'; c.textAlign = 'center'; c.textBaseline = 'middle';
      c.font = `700 ${H * .26}px ${FONT}`; c.fillText('אסור', W / 2, H * .53);
    }, { cw: 512 });
    const bd = texPlane(2.2, .7, (c, W, H) => { c.fillStyle = '#7a4f2a'; c.fillRect(0, 0, W, H); }, { cw: 256 }); bd.position.z = -.03; g.add(bd);
    g.add(disc);
    const rays = Array.from({ length: 8 }, (_, k) => {
      const a = k / 8 * 2 * PI; const r = box(.12, .26, .05, GOLD);
      r.position.set(Math.cos(a) * .62, Math.sin(a) * .62, .02); r.rotation.z = a - PI / 2; r.scale.setScalar(.001); g.add(r); return r;
    });
    return { g, set(v) { rays.forEach(r => r.scale.setScalar(Math.max(.001, v))); } };
  }

  // ---------------------------------------------------------------- five tiny houses on the table at the left (box + roof); returns the roof-top points
  function houses(Wd) {
    const z = -.2;
    return [-2.1, -2.45, -2.8, -3.15, -3.5].map(x => {
      const g = new THREE.Group(); g.position.set(x, TOP, z); Wd.add(g);
      const body = box(.26, .22, .22, CREAM); body.position.y = .11; g.add(body);
      const roof = cyl(.0001, .2, .16, RED); roof.position.y = .3; g.add(roof);
      return [x, TOP + .45, z];
    });
  }

  // ---------------------------------------------------------------- a plate with a simple food shape and a tiny red tag (3 parts)
  function plate(Wd) {
    const g = new THREE.Group(); g.position.set(.45, TOP, 1.2); Wd.add(g);
    const dish = cyl(.3, .3, .05, WHITE); dish.position.y = .025; g.add(dish);
    const food = ball(.12, WOOD); food.position.y = .17; g.add(food);
    const tg = box(.11, .07, .03, RED); tg.position.set(.07, .33, 0); tg.rotation.z = -.4; g.add(tg);
    return g;
  }

  // ---------------------------------------------------------------- a straight red arrow (shaft + head + tail); set(s) grows it
  function redArrow(Wd) {
    const g = new THREE.Group(); g.position.set(-.85, TOP + .1, .9); Wd.add(g);
    const shaft = box(.6, .06, .06, RED); shaft.position.x = .3; g.add(shaft);
    const head = cyl(0, .12, .22, RED); head.rotation.z = -PI / 2; head.position.x = .66; g.add(head);
    const tail = ball(.07, RED); g.add(tail);
    return { g, set(s) { const v = Math.max(.001, s); g.scale.set(v, v, v); } };
  }

  // ---------------------------------------------------------------- a U-turn arrow (two bars, top bar, arrowhead pointing down); set(s) scales it
  function uArrow(Wd, c) {
    const g = new THREE.Group(); g.position.set(c[0], c[1], c[2]); Wd.add(g);
    const l = box(.09, .5, .08, BLUE); l.position.set(-.2, 0, 0);
    const r = box(.09, .5, .08, BLUE); r.position.set(.2, 0, 0);
    const top = box(.49, .09, .08, BLUE); top.position.set(0, .25, 0);
    const hd = cyl(0, .14, .22, BLUE); hd.rotation.z = PI; hd.position.set(.2, -.4, 0);
    g.add(l, r, top, hd);
    return { g, set(s) { g.scale.setScalar(Math.max(.001, s)); } };
  }

  // ---------------------------------------------------------------- a megaphone on a stand: base, pole, cone (mouth pointing left); p = base position
  function megaphone(Wd, p) {
    const g = new THREE.Group(); Wd.add(g);
    const base = box(.4, .06, .4, DARK); base.position.set(p[0], p[1] + .03, p[2]); g.add(base);
    const pole = box(.1, .5, .1, DKG); pole.position.set(p[0], p[1] + .3, p[2]); g.add(pole);
    const cone = cyl(.14, .36, .5, DKG); cone.rotation.z = -PI / 2; cone.position.set(p[0] - .2, p[1] + .85, p[2]); g.add(cone);
    return { g };
  }

  // ---------------------------------------------------------------- the judges' table with three gavel blocks
  function judgesTable(Wd) {
    const g = new THREE.Group(); Wd.add(g);
    const top = box(1.9, .12, .7, WOOD); top.position.set(0, TOP + .06, -1.0); g.add(top);
    [-.8, .8].forEach(x => { const lg = box(.1, TOP, .5, WOOD); lg.position.set(x, TOP / 2, -1.0); g.add(lg); });
    [-.55, 0, .55].forEach(x => {
      const hs = box(.34, .06, .06, WOOD); hs.position.set(x - .05, TOP + .15, -1.0); g.add(hs);
      const hd = box(.13, .1, .13, DARK); hd.position.set(x + .12, TOP + .17, -1.0); g.add(hd);
    });
    const pl = texPlane(1.65, .36, mkDraw('דייני העיר', ...TAG_NEU), { cw: 512, ro: 9 }); pl.position.set(-.05, TOP + .62, -1.32); g.add(pl);
    [-.8, .7].forEach(x => { const ps = box(.06, .5, .06, WOOD); ps.position.set(x, TOP + .36, -1.32); g.add(ps); });
    return g;
  }

  // ---------------------------------------------------------------- the gauge "תועלת": disc, stand, needle; the needle is set by the caller
  function gauge(Wd) {
    const g = new THREE.Group(); Wd.add(g);
    const bd = texPlane(1.5, 1.0, (c, W, H) => { c.fillStyle = '#c8b48a'; c.fillRect(0, 0, W, H); c.fillStyle = '#5a3a10'; c.direction = 'rtl'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.font = `700 ${H * .16}px ${FONT}`; c.fillText('תועלת', W / 2, H * .9); }, { cw: 512 });
    bd.position.set(2.6, 1.57, .15); g.add(bd);
    const disc = cyl(.34, .34, .06, PALE); disc.rotation.x = PI / 2; disc.position.set(2.6, 1.7, .3); g.add(disc);
    const needle = new THREE.Group(); needle.position.set(2.6, 1.7, .36); g.add(needle);
    const nd = box(.04, .28, .04, RED); nd.position.set(0, .12, 0); needle.add(nd);
    return { g, needle };
  }

  // ---------------------------------------------------------------- the folding screen: three panels with a gold stripe each; set(s) closes the side panels (0 open, 1 closed)
  function screen(Wd) {
    const g = new THREE.Group(); Wd.add(g);
    const panels = [0, -1, 1].map(k => {
      const p = box(k === 0 ? 1.6 : 1.3, .8, .08, CREAM); p.position.set(k * 2.4, 1.4, -1.3);
      if (k === 0) board(Wd, 1.6, .8, [0, 1.4, -1.255], '#f4f1ea', false, g);
      const st = box(1.1, .08, .1, GOLD); st.position.set(0, .2, 0); p.add(st);
      g.add(p); return { p, k };
    });
    return { g, set(s) { panels.forEach(({ p, k }) => { p.position.x = k === 0 ? 0 : k * (2.4 - 1.0 * s); }); } };
  }

  // ---------------------------------------------------------------- the verse banner on the wall above the screen; ban.scale.x unrolls it
  function banner(Wd, dy) {
    dy = dy || 0; const BG = group(Wd);
    const bd = board(Wd, 2.8, .46, [0, 1.98 + dy, -2.81], '#7a4f2a', false, BG);
    const m = texPlane(2.4, .4, mkDraw('הוכח תוכיח את עמיתך', ...TAG_GOLD), { cw: 512, ro: 9 });
    m.position.set(0, 1.98 + dy, -2.78); BG.add(m);   // flat on the wall (not a billboard), on a wooden board
    m.plate = bd;
    return m;
  }

  // ================================================================ HOOK (14 s): extreme close-up on the grey tile at the end of the row, pulls out; the curtain half closed; the bubble trembles and puffs up; "?" above
  function hook(dur) {
    const Wd = mkWorld({}); const S = stage(Wd); Wd.heroes = [S.fr.g, S.bu.g]; Wd.mustSee = [];
    const row = tileRow(Wd); const cur = curtain(Wd);
    const qq = tag(Wd, .6, .6, '?', ...TAG_GOLD);
    Wd.qPos = [BUB[0] + .3, -.4];
    Wd.occ = [S.fr.g, S.bu.g]; Wd.center = [-.2, 1.2];
    Wd.on(t => {
      row.set(30);
      cur.set(-1.9);
      S.bu.set([BUB[0] - .25 * sm(P(4, 8, t)), BUB[1], BUB[2]], 1 + .12 * sm(P(3, 6, t)) + .02 * Math.sin(t * 14));
      S.bu.g.rotation.z = Math.sin(t * 5) * .05;
      S.bu.f.set(t, { smile: -.5, talk: talkAmt(t, 15), look: [-1, 0] });
      S.fr.f.set(t, { smile: -.3, talk: talkAmt(t, 4) * .2, look: [-1, 0] });
      qq.set([-.05, 1.95 + .05 * Math.sin(t * 1.7), -.4], popE(P(4.2, 5.0, t)));
    });
    Wd.cam = cuts([
      [4, HH(pullOut([BUB[0], BUB[1] + LIFT, BUB[2]], { dur: 4, dist0: 1.3, dist1: 4.2, h0: .4, h1: 1.7, a0: 6, a1: -6, fov0: 36, fov1: 44 }), 51)],
      [3.5, HH(truck([-.2, 1.2, 0], { dur: 3.5, dist0: 6.5, dist1: 6.2, h0: 1.8, h1: 2.0, a0: -6, a1: 6, fov0: 44, fov1: 44, shift: [.6, 0, 0] }), 52)],
      [3.5, HH(insert([FR[0], 1.4, FR[2]], { dur: 3.5, dist0: 5.6, dist1: 5.2, h0: 1.3, h1: 1.4, a0: -6, a1: 6, fov0: 40, fov1: 40 }), 53)],
      [3, HH(crane([-.2, 1.4, 0], { dur: 3, dist0: 6.5, dist1: 6.2, h0: .8, h1: 2.0, a0: -6, a1: 6, fov0: 42, fov1: 40 }), 54)]]);
    return Wd;
  }

  // ================================================================ BEAT 1 (14 s, no mood): the round sign "אסור" at the left lights its rays and sends a dot to each of the five houses (everyone knows); on the table a plate with a tiny red tag; a straight red arrow grows directly to the plate (on purpose); tag "במתכוון"
  function beat1(dur) {
    const Wd = mkWorld({}); const S = stage(Wd); Wd.heroes = [S.fr.g, S.bu.g];
    const row = tileRow(Wd);
    const SGN = [-2.9, 1.65, -2.7];
    const sg = roundSign(Wd, SGN, 1.0);
    const hs = houses(Wd);
    plate(Wd);
    const ar = redArrow(Wd);
    const arG = group(Wd, ar.g); const card = board(Wd, 1.45, .55, [-.03, TOP + .3, .78], '#fff2d6', false, arG);
    const trav = hs.map(() => { const b = ball(.06, GOLD); b.scale.setScalar(.001); Wd.add(b); return b; });
    const tM = tag(Wd, 1.6, .4, 'במתכוון', ...TAG_NEU);
    Wd.mustSee = [
      { g: sg.g, name: 'round sign', from: 0, to: 2.9, minW: .14 },
      { g: card, name: 'straight arrow', from: 1, to: 14, minW: .14 }
    ];
    Wd.occ = [S.fr.g, S.bu.g]; Wd.center = [-.2, 1.4]; Wd.fixed = [sg.g, card];
    Wd.on(t => {
      row.set(t);
      sg.set(sm(P(1, 3, t)));
      hs.forEach((h, k) => {
        const p = P(3 + 1.2 * k, 4.5 + 1.2 * k, t);
        trav[k].position.set(mix(SGN[0], h[0], p), mix(SGN[1], h[1], p), mix(SGN[2], h[2], p));
        trav[k].scale.setScalar(Math.max(.001, Math.sin(clamp01(p) * PI)));
      });
      ar.set(.35 + .65 * sm(P(6, 11, t)));
      S.fr.f.set(t, { smile: 0, talk: 0, look: [-1, 0] });
      S.bu.set(BUB, 1);
      S.bu.f.set(t, { smile: 0, talk: talkAmt(t, 15), look: [1, 0] });
      tM.set(TAGR, popE(P(.6, 1.4, t)));
    });
    Wd.cam = cuts([
      [3.5, HH(truck([-.2, 1.5, 0], { dur: 3.5, dist0: 6.5, dist1: 6.2, h0: 1.8, h1: 2.0, a0: -6, a1: 6, fov0: 44, fov1: 44, shift: [.6, 0, 0] }), 21)],
      [3.5, HH(insert([-.6, 1.62, .6], { dur: 3.5, dist0: 5.6, dist1: 5.2, h0: 1.3, h1: 1.5, a0: 6, a1: -6, fov0: 40, fov1: 40 }), 22)],
      [3.5, HH(insert([FR[0] - .4, 1.7, FR[2]], { dur: 3.5, dist0: 5.8, dist1: 5.4, h0: 1.4, h1: 1.6, a0: -6, a1: 6, fov0: 40, fov1: 40 }), 23)],
      [3.5, HH(crane([0, 1.5, 0], { dur: 3.5, dist0: 6.5, dist1: 6.2, h0: 1.4, h1: 2.1, a0: 6, a1: -6, fov0: 42, fov1: 40 }), 24)]]);
    return Wd;
  }

  // ================================================================ BEAT 2 (14 s, bad): the nine tiles glow and the grey one gets a "1"; the curtain slides over the grey tile (in private); the grey bubble glides toward three pale bubbles and a padlock snaps shut in its way; red cross + shock; label "לגלות"
  function beat2(dur) {
    const Wd = mkWorld({}); const S = stage(Wd); Wd.heroes = [S.fr.g, S.bu.g];
    const row = tileRow(Wd); const cur = curtain(Wd, true);
    [-2.7, -3.05, -3.4].forEach(x => { const b = ball(.18, PALE); b.position.set(x, TOP + .35, .4); Wd.add(b); });
    const dgp = texPlane(.34, .34, mkDraw('1', ...TAG_BAD), { cw: 256, ro: 9 }); dgp.position.set(-1.32, 1.36, -2.5); row.grp.add(dgp);   // the digit hangs under the grey tile, part of the row
    const lk = padlock(Wd);
    const ck = mark3d(Wd, 'cross', .6), sk = shock(Wd, 0xff7a7a);
    const CR = [.3, 1.9, .9];
    const tCross = tag(Wd, 1.0, .34, 'לגלות', ...TAG_BAD);
    Wd.mustSee = [
      { g: row.grp, name: 'tile row', from: 0, to: 3.4, minW: .14 },
      { g: cur.g, name: 'curtain', from: 0, to: 3.4, minW: .14 },
      { g: cur.g, name: 'curtain', from: 5.5, to: 9.4, minW: .14 }
    ];
    Wd.occ = [S.fr.g, S.bu.g]; Wd.center = [-.6, 1.4];
    Wd.on(t => {
      row.set(30);
      cur.set(-2.2 + .88 * sm(P(.5, 3.5, t)));
      S.bu.set([BUB[0] - .45 * sm(P(1, 3, t)), BUB[1], BUB[2]], 1);
      S.bu.f.set(t, { smile: -.5, talk: talkAmt(t, 15), look: [-1, 0] });
      S.fr.f.set(t, { smile: -.4, talk: 0, surprise: sm(P(3.6, 4.2, t)), look: [-1, 0] });
      lk.set([BUB[0] - .65, TOP + .55, .9], popE(P(3.2, 3.8, t)) * .9);
      const cr = markSet(Wd, ck, CR, popE(P(3.8, 4.5, t)) * .9, .05 * Math.sin(t * 4) * (t > 4.2 ? 1 : 0));
      sk.set([cr.p[0], cr.p[1], cr.p[2] - .2], P(3.8, 4.5, t), 1.4);
      tCross.set(Wd.camObj ? belowOf(Wd, cr.p, .31 * cr.s + .2) : CR, popE(P(4.2, 4.9, t)));
    });
    Wd.cam = cuts([
      [3.5, HH(truck([-.6, 1.5, 0], { dur: 3.5, dist0: 6.5, dist1: 6.2, h0: 1.8, h1: 2.0, a0: -6, a1: 6, fov0: 44, fov1: 44, shift: [.6, 0, 0] }), 31)],
      [3.5, HH(punch(insert([-1.6, 1.65, .4], { dur: 3.5, dist0: 5.6, dist1: 5.2, h0: 1.3, h1: 1.5, a0: 6, a1: -6, fov0: 40, fov1: 40 }), [3.8]), 32)],
      [3.5, HH(insert([-.6, 1.5, -1.6], { dur: 3.5, dist0: 6.2, dist1: 5.8, h0: 1.4, h1: 1.6, a0: -6, a1: 6, fov0: 40, fov1: 40 }), 33)],
      [3.5, HH(crane([-.2, 1.5, 0], { dur: 3.5, dist0: 6.5, dist1: 6.2, h0: .8, h1: 2.0, a0: 6, a1: -6, fov0: 42, fov1: 40 }), 34)]]);
    return Wd;
  }

  // ================================================================ BEAT 3 (14 s, no mood): close on the grey tile behind the open curtain; a small cloud above it lets blue drops fall, and the tile becomes lighter with every drop; a blue U-turn arrow draws beside it (he turned back); tag "תשובה"
  function beat3(dur) {
    const Wd = mkWorld({}); const S = stage(Wd); Wd.heroes = [S.fr.g, S.bu.g];
    const row = tileRow(Wd); const cur = curtain(Wd);
    const cloud = new THREE.Group(); cloud.position.set(-1.32, 2.4, -2.45); Wd.add(cloud);
    [[0, 0, 0, .2], [.2, -.02, 0, .15], [-.2, -.02, 0, .15], [0, .12, 0, .16]].forEach(([x, y, z, r]) => {
      const b = ball(r, GREYB); b.position.set(x, y, z); cloud.add(b);
    });
    const drops = [0, 1, 2, 3, 4].map(() => { const b = ball(.045, BLUE); b.scale.setScalar(.001); Wd.add(b); return b; });
    const ua = uArrow(Wd, [-3.6, 1.8, -2.45]);
    const G3 = group(Wd, ua.g); const slate = board(Wd, 2.0, .9, [-3.6, 1.75, -2.55], '#c8b48a', false, G3);
    const tM = tag(Wd, 1.6, .4, 'תשובה', ...TAG_BLUE);
    Wd.mustSee = [
      { g: row.grp, name: 'tile row', from: 0, to: 3.4, minW: .14 },
      { g: row.grp, name: 'tile row', from: 6.0, to: 10.4, minW: .14 },
      { g: slate, name: 'U-turn arrow', from: 0, to: 3.4, minW: .14 }
    ];
    Wd.occ = [S.fr.g, S.bu.g]; Wd.center = [-.6, 1.4]; Wd.fixed = [row.grp, slate];
    Wd.on(t => {
      row.set(30);
      cur.set(-2.2);
      row.ts[9].material.color.lerpColors(STONEC, CLEANC, sm(P(2, 9, t)));
      drops.forEach((b, k) => {
        const p = P(2.6 + 1.4 * k, 4.2 + 1.4 * k, t);
        b.position.set(-1.32 + (k - 2) * .1, mix(2.2, 1.97, sm(p)), -2.4);
        b.scale.setScalar(Math.max(.001, popE(P(2.4 + 1.4 * k, 2.9 + 1.4 * k, t)) * (1 - sm(P(3.6 + 1.4 * k, 4.4 + 1.4 * k, t)))));
      });
      ua.set(.35 + .65 * sm(P(7, 11, t)));
      S.fr.f.set(t, { smile: .2, talk: 0, look: [-1, 0] });
      S.bu.set(BUB, 1);
      S.bu.f.set(t, { smile: .3, talk: talkAmt(t, 15), look: [-1, 0] });
      tM.set(TAGR, popE(P(.6, 1.4, t)));
    });
    Wd.cam = cuts([
      [3.5, HH(truck([-.6, 1.5, 0], { dur: 3.5, dist0: 6.5, dist1: 6.2, h0: 1.8, h1: 2.0, a0: -6, a1: 6, fov0: 44, fov1: 44, shift: [.6, 0, 0] }), 41)],
      [3.5, HH(punch(insert([-.6, 1.6, -2.0], { dur: 3.5, dist0: 6.0, dist1: 5.6, h0: 1.4, h1: 1.6, a0: 6, a1: -6, fov0: 40, fov1: 40 }), [3.2]), 42)],
      [3.5, HH(insert([FR[0], 1.5, FR[2]], { dur: 3.5, dist0: 5.8, dist1: 5.4, h0: 1.3, h1: 1.4, a0: -6, a1: 6, fov0: 40, fov1: 40 }), 43)],
      [3.5, HH(crane([-.2, 1.5, 0], { dur: 3.5, dist0: 6.5, dist1: 6.2, h0: .8, h1: 2.0, a0: 6, a1: -6, fov0: 42, fov1: 40 }), 44)]]);
    return Wd;
  }

  // ================================================================ BEAT 4 (16 s, bad): the tile is clean and glowing; the megaphone turns toward a crowd of 12 pale bubbles; dark blots fly out of it, the crowd turns dark one by one, and one dark blot lands back on the clean tile; red cross + shock; label "לבוז ולקלון"
  function beat4(dur) {
    const Wd = mkWorld({}); const S = stage(Wd); Wd.heroes = [S.fr.g, S.bu.g];
    const row = tileRow(Wd);
    row.ts[9].material.color.set(LITW);
    const sp = ring(Wd, [-1.32, 1.8, -2.4], .32, 8, GOLD, .045);
    const mg = megaphone(Wd, [2.4, TOP, .6]);
    const crowdG = new THREE.Group(); Wd.add(crowdG);
    const crowd = [];
    for (let r = 0; r < 3; r++) for (let c = 0; c < 4; c++) {
      const b = ball(.09, PALE); b.position.set(-3.9 + .3 * c, 1.2 + .3 * r, .3); crowdG.add(b); crowd.push(b);
    }
    const blots = Array.from({ length: 8 }, () => { const b = ball(.07, INK); b.scale.setScalar(.001); Wd.add(b); return b; });
    const ret = ball(.07, INK); ret.scale.setScalar(.001); Wd.add(ret);
    const ck = mark3d(Wd, 'cross', .6), sk = shock(Wd, 0xff7a7a);
    const CR = [-.1, 1.9, .9];
    const tCross = tag(Wd, 1.4, .34, 'לבוז ולקלון', ...TAG_BAD);
    const bdC = board(Wd, 1.9, 1.0, [-3.45, 1.5, .18], '#c8b48a', false, crowdG), bdM = board(Wd, 1.6, 1.1, [2.3, 1.55, .3], '#c8b48a', false, mg.g);
    Wd.mustSee = [
      { g: bdC, name: 'crowd', from: 0, to: 7.9, minW: .14 },
      { g: bdC, name: 'crowd', from: 12, to: 15.9, minW: .14 },
      { g: bdM, name: 'megaphone', from: 8, to: 13.4, minW: .14 }
    ];
    Wd.occ = [S.fr.g, S.bu.g]; Wd.center = [-.8, 1.4]; Wd.fixed = [bdC, bdM];
    Wd.on(t => {
      row.set(30);
      sp.set(.04 + .02 * Math.sin(t * 9), t * 2);
      blots.forEach((b, k) => {
        const p = clamp01((t - (2 + .5 * k)) / 1.6);
        b.position.set(mix(2.0, -3.0, p), mix(TOP + .85, 1.5, p) + Math.sin(p * PI) * .9, .6);
        b.scale.setScalar(Math.max(.001, Math.sin(p * PI)));
      });
      crowd.forEach((b, k) => b.material.color.lerpColors(PALEC, INKC, sm(P(4 + .4 * k, 6 + .4 * k, t))));
      const pr = clamp01((t - 12.5) / 1.5);
      ret.position.set(mix(-3.0, -1.32, pr), mix(1.5, 1.8, pr), mix(.6, -2.4, pr));
      ret.scale.setScalar(Math.max(.001, Math.sin(pr * PI)));
      const cr = markSet(Wd, ck, CR, popE(P(2, 2.8, t)) * .9, .05 * Math.sin(t * 4) * (t > 2.6 ? 1 : 0));
      sk.set([cr.p[0], cr.p[1], cr.p[2] - .2], P(2, 2.8, t), 1.4);
      tCross.set(Wd.camObj ? belowOf(Wd, cr.p, .31 * cr.s + .2) : CR, popE(P(2.4, 3.1, t)));
      S.fr.f.set(t, { smile: -.6, talk: 0, look: [-1, 0] });
      S.bu.set(BUB, 1);
      S.bu.f.set(t, { smile: -.4, talk: talkAmt(t, 9), look: [1, 0] });
    });
    Wd.cam = cuts([
      [4, HH(truck([-.8, 1.5, 0], { dur: 4, dist0: 6.5, dist1: 6.2, h0: 1.8, h1: 2.0, a0: -6, a1: 6, fov0: 44, fov1: 44, shift: [.6, 0, 0] }), 45)],
      [4, HH(punch(insert([BUB[0], 1.5, BUB[2]], { dur: 4, dist0: 5.6, dist1: 5.2, h0: 1.4, h1: 1.5, a0: -6, a1: 6, fov0: 40, fov1: 40 }), [2.6]), 46)],
      [4, HH(insert([FR[0], 1.5, FR[2]], { dur: 4, dist0: 6.0, dist1: 5.6, h0: 1.5, h1: 1.6, a0: 6, a1: -6, fov0: 40, fov1: 40 }), 47)],
      [4, HH(crane([-.8, 1.5, 0], { dur: 4, dist0: 6.5, dist1: 6.2, h0: .8, h1: 2.0, a0: -6, a1: 6, fov0: 42, fov1: 40 }), 48)]]);
    return Wd;
  }

  // ================================================================ BEAT 5 (14 s, bad): the bubble glides toward the judges' table with its three gavels and the sign "דייני העיר"; the gauge "תועלת" beside it keeps its needle at zero, only trembling; a padlock snaps shut before the table; red cross + shock; label "אין תועלת"
  function beat5(dur) {
    const Wd = mkWorld({}); const S = stage(Wd); Wd.heroes = [S.fr.g, S.bu.g];
    const jt = judgesTable(Wd);
    const gg = gauge(Wd);
    const lk = padlock(Wd);
    const ck = mark3d(Wd, 'cross', .6), sk = shock(Wd, 0xff7a7a);
    const CR = [-1.0, 2.4, .9];
    const tCross = tag(Wd, 1.0, .34, 'אין תועלת', ...TAG_BAD);
    Wd.mustSee = [
      { g: jt, name: 'judges table', from: 0, to: 3.4, minW: .14 },
      { g: gg.g, name: 'gauge', from: 0, to: 3.4, minW: .14 },
      { g: gg.g, name: 'gauge', from: 7, to: 13.9, minW: .14 }
    ];
    Wd.occ = [S.fr.g, S.bu.g]; Wd.center = [-.2, 1.4]; Wd.fixed = [jt, gg.g];
    Wd.on(t => {
      S.bu.set([BUB[0] + .45 * sm(P(1.0, 2.8, t)), BUB[1], BUB[2]], 1);
      S.bu.f.set(t, { smile: -.4, talk: talkAmt(t, 15), look: [1, 0] });
      S.fr.f.set(t, { smile: -.2, talk: 0, look: [-1, 0] });
      lk.set([-.55, TOP + .45, .9], popE(P(2.4, 3.0, t)) * .9);
      const cr = markSet(Wd, ck, CR, popE(P(3.2, 3.9, t)) * .9, .05 * Math.sin(t * 4) * (t > 3.6 ? 1 : 0));
      sk.set([cr.p[0], cr.p[1], cr.p[2] - .2], P(3.2, 3.9, t), 1.4);
      tCross.set(Wd.camObj ? belowOf(Wd, cr.p, .31 * cr.s + .2) : CR, popE(P(3.6, 4.3, t)));
      gg.needle.rotation.z = -1.2 + .05 * Math.sin(t * 8);
    });
    Wd.cam = cuts([
      [3.5, HH(truck([-.2, 1.5, 0], { dur: 3.5, dist0: 6.5, dist1: 6.2, h0: 1.8, h1: 2.0, a0: -6, a1: 6, fov0: 44, fov1: 44, shift: [.6, 0, 0] }), 61)],
      [3.5, HH(punch(insert([.9, 1.4, 0], { dur: 3.5, dist0: 6.5, dist1: 6.3, h0: 1.5, h1: 1.5, a0: 6, a1: -6, fov0: 46, fov1: 46 }), [3.2]), 62)],
      [3.5, HH(insert([1.8, 1.4, .3], { dur: 3.5, dist0: 5.6, dist1: 5.2, h0: 1.4, h1: 1.5, a0: -6, a1: 6, fov0: 40, fov1: 40 }), 63)],
      [3.5, HH(crane([.1, 1.5, 0], { dur: 3.5, dist0: 6.5, dist1: 6.2, h0: 1.2, h1: 1.8, a0: 6, a1: -6, fov0: 42, fov1: 40 }), 64)]]);
    return Wd;
  }

  // ================================================================ BEAT 6 (14 s, good): the folding screen closes around the two heroes; spiky orange shapes come out of the bubble and fade, soft blue circles float from the bubble to the siddur; the U-turn arrow glows; the verse banner unrolls; green check + sparkles; both smile; tag "בלשון רכה"
  function beat6(dur) {
    const Wd = mkWorld({}); const S = stage(Wd); Wd.heroes = [S.fr.g, S.bu.g];
    const sc = screen(Wd);
    const ban = banner(Wd);
    const ua = uArrow(Wd, [2.6, 2.0, .2]);
    const spikes = Array.from({ length: 6 }, () => { const s = cyl(0, .09, .22, ORANGE); s.scale.setScalar(.001); Wd.add(s); return s; });
    const circles = Array.from({ length: 4 }, () => { const c = ball(.06, BLUE); c.scale.setScalar(.001); Wd.add(c); return c; });
    const ck = mark3d(Wd, 'check', .6), spR = ring(Wd, [-2.7, 1.8, 1.0], .42, 12, GOLD, .05);
    const tM = tag(Wd, 1.6, .4, 'בלשון רכה', ...TAG_GREEN);
    Wd.mustSee = [
      { g: sc.g, name: 'screen', from: 0, to: 8.4, minW: .14 },
      { g: ban.plate, name: 'banner', from: 0, to: 14, minW: .14 }
    ];
    Wd.occ = [S.fr.g, S.bu.g]; Wd.center = [.2, 1.4]; Wd.fixed = [sc.g, ban.plate];
    Wd.on(t => {
      sc.set(sm(P(0, 4, t)));
      ban.scale.set(.35 + .65 * sm(P(.8, 5.0, t)), 1, 1);
      ua.set(.85 + .15 * Math.sin(t * 5));
      const bx = BUB[0], by = BUB[1], bz = BUB[2];
      spikes.forEach((s, k) => {
        const a = k / 6 * 2 * PI; const r = .3 + .35 * sm(P(2, 4, t));
        s.position.set(bx + Math.cos(a) * r, by + Math.sin(a) * r, bz);
        s.rotation.z = a - PI / 2;
        s.scale.setScalar(Math.max(.001, popE(P(2, 2.8, t)) * (1 - sm(P(4.4, 5.8, t)))));
      });
      circles.forEach((c, k) => {
        const p = clamp01((t - (6 + .6 * k)) / 2.4);
        c.position.set(mix(bx, FR[0], p), mix(by, FR[1] + .3, p) + Math.sin(p * PI) * .4, bz);
        c.scale.setScalar(Math.max(.001, Math.sin(p * PI)));
      });
      const cr = markSet(Wd, ck, [-2.7, 1.8, 1.0], popE(P(1.2, 2.0, t)) * .9, .05 * Math.sin(t * 4) * (t > 1.8 ? 1 : 0));
      spR.set(Math.max(.001, popE(P(1.4, 2.2, t)) * (.6 + .15 * Math.sin(t * 6))) * (cr.d ? cr.d / 6 : 1), t * .5, cr.p, cr.d ? .467 * cr.s : undefined);
      S.fr.f.set(t, { smile: .9 * sm(P(9, 11, t)), talk: 0, look: [0, 1] });
      S.bu.set(BUB, 1);
      S.bu.f.set(t, { smile: .6 * sm(P(9, 11, t)), talk: talkAmt(t, 9), look: [1, 0] });
      tM.set(TAGR, popE(P(.6, 1.4, t)));
    });
    Wd.cam = cuts([
      [3.5, HH(truck([.2, 1.5, 0], { dur: 3.5, dist0: 6.5, dist1: 6.2, h0: 1.8, h1: 2.0, a0: -6, a1: 6, fov0: 44, fov1: 44, shift: [.6, 0, 0] }), 71)],
      [3.5, HH(punch(insert([-.4, 1.65, .4], { dur: 3.5, dist0: 5.6, dist1: 5.2, h0: 1.3, h1: 1.5, a0: 6, a1: -6, fov0: 40, fov1: 40 }), [2.4]), 72)],
      [3.5, HH(insert([FR[0], 1.7, FR[2]], { dur: 3.5, dist0: 5.6, dist1: 5.2, h0: 1.4, h1: 1.5, a0: -6, a1: 6, fov0: 40, fov1: 40 }), 73)],
      [3.5, HH(crane([.2, 1.5, 0], { dur: 3.5, dist0: 6.5, dist1: 6.2, h0: 1.4, h1: 1.8, a0: 6, a1: -6, fov0: 42, fov1: 42 }), 74)]]);
    return Wd;
  }

  // ================================================================ ANSWER (20 s): slow crane; the smiling siddur and the calm bubble at the sides; the screen behind them; the megaphone locked with a padlock far at the back; NO red cross, NO blot
  function answer(dur) {
    const Wd = mkWorld({}); const S = stage(Wd); Wd.heroes = [S.fr.g, S.bu.g]; Wd.mustSee = [];
    const sc = screen(Wd);
    banner(Wd, -.14);
    megaphone(Wd, [-2.6, 0, -2.2]);
    const lk = padlock(Wd);
    Wd.occ = [S.fr.g, S.bu.g]; Wd.center = [-.3, 1.4]; Wd.ansD = 6.4;
    Wd.on(t => {
      sc.set(1);
      lk.set([-2.6, .95, -2.1], .6);
      S.fr.f.set(t, { smile: .9, talk: 0, look: [1, 0] });
      S.bu.set(BUB, 1);
      S.bu.f.set(t, { smile: .4, talk: 0, look: [1, 0] });
    });
    Wd.camAns = cuts([[dur, HH(crane([0, 1.71, -1.0], { dur, dist0: 5.2, dist1: 4.8, h0: 1.0, h1: 2.2, a0: 6, a1: -6, fov0: 44, fov1: 42, ease: 'out' }), 25)]]);
    return Wd;
  }

  return { hook, scenes: [beat1, beat2, beat3, beat4, beat5, beat6], answer };
};

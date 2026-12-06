// halashon-33 story: "אל תהרהר אחריו": the forbidden-to-reveal law holds for an ordinary man (plain tile row), all the more for a talmid chacham (golden tile row, tall golden-edged book); forbidden even to THINK badly of him (thought cloud, locked); he surely repented (rain drops, U-turn arrow), his heart trembles (red heart); "if you saw him sin at night, do not think badly of him by day" (round window: moon then sun).
// Talking objects only, NO people. Storyboard: storyboards_v34.md (section B). COPIED FROM halashon-32 and adapted: heroes = blue siddur and grey speech bubble; props: two tile rows, curtain, megaphone with big padlock, thought cloud with swirl, rain cloud, U-turn arrow, tall book on a stand, trembling heart, round window.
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
  const PALEC = new THREE.Color(PALE), INKC = new THREE.Color(INK), STONEC = new THREE.Color(STONE), WHITEC = new THREE.Color(WHITE), GREYC = new THREE.Color(GREYB);
  const GAC = new THREE.Color(0xe0a92a), GBC = new THREE.Color(0xffe58a), DIMC = new THREE.Color(0x9a8a5a), NIGHT = new THREE.Color(0x14204a), DAY = new THREE.Color(0x9fd4ff);
  const TOP = .99;
    const DGREY = new THREE.Color(0x4a4a52);
  const FR = [1.1, TOP + .4, .4];            // the small blue siddur
  const BUB = [-1.35, TOP + .5, .4];         // the grey speech bubble, resting on the table beside the siddur
  const TAGR = [2.6, 1.25, .7];             // speech-tag spot (placeFit moves it into a free spot)
  const MG = [2.75, TOP, 1.0];              // the megaphone (right of the siddur, in front of the book)
  const LKP = [MG[0] - .6 * .72 - .5, MG[1] + .8 * .72 - .08, MG[2]];   // the padlock hangs BESIDE the big open end at the cone axis height
  const BKX = 3.75, BKZ = -.9;              // the tall book on its stand
  const CL = [-3.6, 1.65, .2];              // the thought cloud, beside the bubble at its left
  const RX0 = 1.7, RS = .48, PY = 2.85, GY = 2.35;   // wall tile rows: x of tile k = RX0 - RS*k (right to left), plain row y, golden row y
  const TX = k => RX0 - RS * k;
  // ---------------------------------------------------------------- frame fit (labels and marks are slid along the camera ray into the safe frame)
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
    if (Wd.wallMat) m.material = Wd.wallMat; m.position.set(pos[0], pos[1], pos[2]); if (flat) m.rotation.x = -PI / 2; (parent || Wd).add(m); return m;
  }
  // a plain group at the origin that holds a prop and its backing plate together
  function group(Wd, ...objs) { const G = new THREE.Group(); Wd.add(G); objs.forEach(o => G.add(o)); return G; }
  // ---------------------------------------------------------------- set: floor, back wall, long warm table with four legs
  function base(Wd) {
    Wd.on((t, cam) => { Wd.camObj = cam; Wd.slots = []; });   // runs before the scene callbacks: they fit labels to the live camera
    const fl = box(26, .2, 9, 0xe9d3a0); fl.position.set(0, -.1, -.5); Wd.add(fl);
    const wall = box(26, 5, .3, 0xf6e7c6); wall.position.set(0, 2.5, -3.0); Wd.add(wall); Wd.wallMat = wall.material;
    const tb = box(17, .18, 3.0, 0xb07a4a); tb.position.set(-.1, TOP - .09, 0); Wd.add(tb);
    for (const lx of [-7.9, 7.9]) for (const lz of [-1.3, 1.3]) {
      const l = box(.2, TOP - .18, .2, 0x8a5a33); l.position.set(lx, (TOP - .18) / 2, lz); Wd.add(l);
    }
  }

  // ---------------------------------------------------------------- the small blue siddur with a face
  function friend(Wd) {
    const g = new THREE.Group(); g.position.set(FR[0], FR[1], FR[2]); Wd.add(g);
    g.add(box(.7, .8, .22, BLUE));
    const f = face(Wd, { w: .5, parent: g, pos: [0, .08, .13], seed: 71 });
    return { g, f };
  }

  // ---------------------------------------------------------------- the grey speech bubble with a face; set(pos, scale) moves it
  function bubble(Wd) {
    const g = new THREE.Group(); g.position.set(BUB[0], BUB[1], BUB[2]); Wd.add(g);
    g.add(ball(.5, 0xa4aab8));
    const f = face(Wd, { w: .64, parent: g, pos: [0, .03, .485], seed: 81 });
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
    // gold body, a thin dark U-shaped shackle (two posts + top bar) clearly narrower than the body, keyhole on the front face (+z)
    g.add(box(.34, .26, .12, 0xf2c14e));
    [-.07, .07].forEach(x => { const p = cyl(.018, .018, .17, INK); p.position.set(x, .21, 0); g.add(p); });
    const tb = cyl(.018, .018, .16, INK); tb.rotation.z = PI / 2; tb.position.set(0, .295, 0); g.add(tb);
    const kh = ball(.035, INK); kh.position.set(0, .03, .07); g.add(kh);
    const ks = box(.025, .09, .02, INK); ks.position.set(0, -.04, .07); g.add(ks);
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

  // ---------------------------------------------------------------- one row of 10 wall tiles on a plank (right to left); k = 9 (leftmost) is the grey one and is set by the caller
  // gold = the talmid chacham row: golden tiles, each with a tiny open-book emblem (two cream pages + dark spine)
  function rowOf(Wd, y, gold) {
    const grp = new THREE.Group(); Wd.add(grp);
    const pl = texPlane(4.9, .46, (c, W, H) => { c.fillStyle = gold ? '#7a5a1a' : '#9a6a3a'; c.fillRect(0, 0, W, H); }, { cw: 256 });
    pl.position.set(RX0 - RS * 4.5, y, -2.76); grp.add(pl);
    const ts = Array.from({ length: 10 }, (_, k) => {
      const b = box(.34, .34, .12, STONE); b.position.set(TX(k), y, -2.66); grp.add(b);
      if (!gold) {
        const fr = box(.44, .44, .08, 0x2a4f8a); fr.position.set(TX(k), y, -2.71); grp.add(fr);   // darker blue frame behind each plain tile
        const dt = ball(.05, 0xfff2b8); dt.position.set(0, 0, .09); dt.scale.setScalar(.001); b.add(dt); b.userData.dot = dt;
      }
      if (gold) {
        const l = box(.13, .17, .02, CREAM); l.position.set(-.07, 0, .075); l.rotation.z = .12;
        const r = box(.13, .17, .02, CREAM); r.position.set(.07, 0, .075); r.rotation.z = -.12;
        const sp = box(.025, .19, .03, DARK); sp.position.set(0, 0, .08); b.add(l, r, sp);
      }
      return b;
    });
    return { grp, ts };
  }
  // the plain row: nine tiles light one after another (from t = .5), the tenth stays grey
  function plainRow(Wd) {
    const R = rowOf(Wd, PY, false);
    R.ts.forEach((b, k) => b.material.color.set(k === 9 ? 0x3a3a42 : 0x8fc4f4));   // light blue tiles, the tenth dark grey
    R.set = t => R.ts.forEach((b, k) => { if (k === 9) return; const on = clamp01((t - (.5 + .3 * k)) / .3); b.material.color.set(on > .5 ? 0xbfe2ff : 0x8fc4f4); b.userData.dot.scale.setScalar(Math.max(.001, on * (1 + .15 * Math.sin(t * 4 + k)))); });
    return R;
  }
  // the golden row: nine tiles shine (pulsing), amt 0..1 = how strongly; the tenth is set by the caller
  function goldRow(Wd) {
    const R = rowOf(Wd, GY, true);
    R.set = (t, amt) => R.ts.forEach((b, k) => { if (k === 9) return; b.material.color.copy(GAC).lerp(GBC, amt * (.5 + .5 * Math.sin(t * 3 - k * .7))); });
    return R;
  }

  // ---------------------------------------------------------------- a heavy curtain on a rail; set(x) moves the panel (open = -3.7, closed over the grey plain tile = -2.62)
  function curtain(Wd) {
    const g = new THREE.Group(); Wd.add(g);
    const rail = cyl(.03, .03, 2.0, DKG); rail.rotation.z = PI / 2; rail.position.set(-3.1, PY + .36, -2.45); g.add(rail);
    const pan = new THREE.Group(); pan.position.set(-3.95, PY, -2.5); g.add(pan);
    for (let k = 0; k < 6; k++) {   // six vertical folds, alternating dark red and darker red, alternate ones pushed forward
      const st = box(.115, .56, .05, k % 2 ? 0x5e0f1c : 0x9a1c2e); st.position.set((k - 2.5) * .115, 0, (k % 2) * .04); pan.add(st);
      const rg = ball(.04, GOLD); rg.position.set((k - 2.5) * .115, .36, .05); pan.add(rg);
    }
    const hem = box(.72, .06, .08, GOLD); hem.position.set(0, -.3, .03); pan.add(hem);
    return { g, set(x) { pan.position.x = x; } };
  }

  // ---------------------------------------------------------------- the megaphone on its low box: base box, pole, cone on a pivot (mouth to the left, turns up toward the wall); no face
  function megaphone(Wd, withPlate) {
    const g = new THREE.Group(); Wd.add(g);
    const S = .72, mgG = new THREE.Group(); mgG.position.set(MG[0], MG[1], MG[2]); mgG.scale.setScalar(S); g.add(mgG);
    const bs = box(1.3, .25, .55, DARK); bs.position.set(0, .125, 0); mgG.add(bs);          // low wide box
    const hd = box(.14, .22, .14, DKG); hd.position.set(0, .36, 0); mgG.add(hd);            // small handle under the middle
    const piv = new THREE.Group(); piv.position.set(0, .8, 0); mgG.add(piv);
    const cone = cyl(.2, .5, 1.2, 0xe0603a); cone.rotation.z = -PI / 2; piv.add(cone);      // one long cone seen from the side: big open end left, small end right
    const mp = cyl(.12, .12, .22, DARK); mp.rotation.z = -PI / 2; mp.position.x = .7; piv.add(mp);   // short mouthpiece
    const bx = MG[0] - .6 * S, ay = MG[1] + .8 * S;
    const vb = box(.05, .8, .05, DKG); vb.position.set(bx, ay, MG[2]); g.add(vb);            // bar across the opening
    const hb = box(.3, .05, .05, DKG); hb.position.set(bx - .15, ay, MG[2]); g.add(hb);      // short bar to the padlock
    const plate = withPlate ? board(Wd, 2.1, .9, [3.2, 1.55, -2.835], '#f6e7c6', false, g) : null;
    return { g, piv, plate };
  }

  // ---------------------------------------------------------------- the tall thick golden-edged book (Gemara) on a low stand: stand, back cover, page block, front cover, spine with 3 gold bands, gold emblem
  function tallBook(Wd, bx, bz) {
    const g = new THREE.Group(); g.position.set(bx === undefined ? BKX : bx, TOP, bz === undefined ? BKZ : bz); Wd.add(g);
    const stand = box(1.0, .25, .6, WOOD); stand.position.set(0, .125, 0); g.add(stand);
    const bk = new THREE.Group(); bk.position.set(0, .25, 0); g.add(bk);
    const back = box(.74, 1.2, .05, 0x5a2a1a); back.position.set(0, .6, -.14); bk.add(back);
    const pages = box(.66, 1.12, .22, CREAM); pages.position.set(0, .6, 0); bk.add(pages);
    const front = box(.74, 1.2, .05, 0x5a2a1a); front.position.set(0, .6, .14); bk.add(front);
    const spine = box(.08, 1.2, .34, 0x4a2214); spine.position.set(.38, .6, 0); bk.add(spine);
    [.2, .6, 1.0].forEach(y => { const bd = box(.1, .06, .36, GOLD); bd.position.set(.38, y, 0); bk.add(bd); });
    const trim = box(.7, 1.12, .02, GOLD); trim.position.set(0, .6, .17); bk.add(trim);
    const emb = box(.4, .3, .02, 0x5a2a1a); emb.position.set(0, .7, .185); bk.add(emb);
    return { g, bk, trim, emb };
  }

  // ---------------------------------------------------------------- the thought cloud (grey puffs, three small circles leading to it, dark swirl inside); set(s) scales the cloud
  function thoughtCloud(Wd, withPlate) {
    const root = new THREE.Group(); Wd.add(root);
    const g = new THREE.Group(); g.position.set(CL[0], CL[1], CL[2]); root.add(g);
    const puffs = [[0, 0, .27], [.3, -.06, .2], [-.3, -.06, .2], [.05, .22, .21], [.22, .16, .16], [-.2, .16, .16]].map(([x, y, r]) => { const b = ball(r, GREYB); b.position.set(x, y, 0); g.add(b); return b; });
    const sw = new THREE.Group(); sw.position.set(0, 0, .27); g.add(sw);
    const dots = Array.from({ length: 7 }, (_, k) => { const a = k * .9, r = .03 + .025 * k; const b = ball(.033, INK); b.position.set(Math.cos(a) * r, Math.sin(a) * r, 0); sw.add(b); return b; });
    const circles = [[-2.3, 1.58, .06], [-2.65, 1.64, .08], [-3.0, 1.72, .1]].map(([x, y, r]) => { const b = ball(r, PALE); b.position.set(x, y, CL[2]); b.scale.setScalar(.001); root.add(b); return { b, r }; });
    const plate = withPlate ? board(Wd, 2.0, .9, [-3.65, CL[1] + .05, -2.835], '#f6e7c6', false, root) : null;
    return { g, root, puffs, sw, dots, circles, plate, set(s) { g.scale.setScalar(Math.max(.001, s)); } };
  }

  // ---------------------------------------------------------------- the small rain cloud (4 grey puffs)
  function rainCloud(Wd, pos, s) {
    const g = new THREE.Group(); g.position.set(pos[0], pos[1], pos[2]); g.scale.setScalar(s); Wd.add(g);
    [[0, 0, 0, .2], [.2, -.02, 0, .15], [-.2, -.02, 0, .15], [0, .12, 0, .16]].forEach(([x, y, z, r]) => { const b = ball(r, GREYB); b.position.set(x, y, z); g.add(b); });
    return g;
  }
  const dropsOf = (Wd, n, r) => Array.from({ length: n }, () => { const b = ball(r || .05, 0x2aa0ff); b.scale.setScalar(.001); Wd.add(b); return b; });

  // ---------------------------------------------------------------- a U-turn arrow (two bars, top bar, arrowhead pointing down); set(s) scales it
  function uArrow(Wd, c) {
    const g = new THREE.Group(); g.position.set(c[0], c[1], c[2]); Wd.add(g);
    const l = box(.09, .5, .08, BLUE); l.position.set(-.2, 0, 0);
    const r = box(.09, .5, .08, BLUE); r.position.set(.2, 0, 0);
    const top = box(.49, .09, .08, BLUE); top.position.set(0, .25, 0);
    const hd = cyl(0, .14, .22, BLUE); hd.rotation.z = PI; hd.position.set(.2, -.4, 0);
    g.add(l, r, top, hd);
    return { g, parts: [l, top, r, hd], set(s) { g.scale.setScalar(Math.max(.001, s)); } };
  }

  // ---------------------------------------------------------------- a flat red heart symbol (two lobes + a turned square) with 4 tremble lines
  function heart(Wd, c) {
    const g = new THREE.Group(); g.position.set(c[0], c[1], c[2]); Wd.add(g);
    const a = ball(.17, RED); a.position.set(-.15, .1, 0); a.scale.z = .4; g.add(a);
    const b = ball(.17, RED); b.position.set(.15, .1, 0); b.scale.z = .4; g.add(b);
    const d = box(.31, .31, .1, RED); d.position.set(0, -.02, 0); d.rotation.z = PI / 4; g.add(d);
    const ls = [0, 1, 2, 3].map(k => { const l = box(.05, .2, .03, GOLD); const an = (k + .5) / 4 * 2 * PI; l.position.set(Math.cos(an) * .42, Math.sin(an) * .38 + .05, 0); l.rotation.z = an - PI / 2; g.add(l); return l; });
    return { g, ls };
  }

  // ---------------------------------------------------------------- the round window in the wall: frame ring, sky disc, two cross bars, a turning arm with a moon (+3 stars) and a sun
  function roundWindow(Wd, c, withPlate) {
    const g = new THREE.Group(); g.position.set(c[0], c[1], c[2]); Wd.add(g);
    const plate = withPlate ? board(Wd, 1.95, .26, [0, -.2, -.135], '#7a4f2a', false, g) : null;
    const frm = cyl(.58, .58, .05, WOOD); frm.rotation.x = PI / 2; g.add(frm);
    const sky = cyl(.5, .5, .06, 0x14204a); sky.rotation.x = PI / 2; sky.position.z = .03; g.add(sky);
    const arm = new THREE.Group(); arm.position.z = .08; g.add(arm);
    // clear crescent moon: 13 bright balls along a left-bulging arc, thick in the middle and thin at the tips
    const moon = new THREE.Group(); moon.position.set(0, .22, 0); arm.add(moon);
    for (let k = 0; k < 13; k++) { const a = PI / 2 + k / 12 * PI, r = .05 + .06 * Math.sin(k / 12 * PI);
      const b = ball(r, 0xfff6c0); b.position.set(Math.cos(a) * .2, Math.sin(a) * .2, 0); moon.add(b); }
    const stars = [[-.3, .0], [.28, .12], [.05, .38], [-.18, -.12], [.3, -.05]].map(([x, y]) => { const s = ball(.04, 0xffffff); s.position.set(x, y, 0); arm.add(s); return s; });
    const sun = new THREE.Group(); sun.position.set(0, -.22, 0); arm.add(sun);
    sun.add(ball(.16, 0xffc23a));
    for (let k = 0; k < 8; k++) { const a = k / 8 * 2 * PI, r = box(.05, .14, .04, 0xff9a1a); r.position.set(Math.cos(a) * .27, Math.sin(a) * .27, 0); r.rotation.z = a - PI / 2; sun.add(r); }
    const bh = box(1.0, .025, .03, WOOD); bh.position.z = .1; g.add(bh);
    const bv = box(.025, 1.0, .03, WOOD); bv.position.z = .1; g.add(bv);
    // set(v): 0 = night (moon on top), 1 = day (sun on top)
    return { g, plate, set(v) {
      sky.material.color.copy(NIGHT).lerp(DAY, v); arm.rotation.z = PI * v;
      moon.scale.setScalar(Math.max(.001, 1 - sm(clamp01((v - .5) / .5)))); stars.forEach(s => s.scale.setScalar(Math.max(.001, 1 - sm(clamp01(v / .5)))));
      sun.scale.setScalar(Math.max(.001, sm(clamp01((v - .35) / .65))));
    } };
  }

  // ================================================================ HOOK (14 s): extreme close-up on the single grey tile of the golden row, pulls out: the golden row, the tall book, the siddur and the bubble side by side; the thought cloud puffs up beside the bubble; "?"
  function hook(dur) {
    const Wd = mkWorld({}); const S = stage(Wd); Wd.heroes = [S.fr.g, S.bu.g]; Wd.mustSee = [];
    const lo = goldRow(Wd); const bk = tallBook(Wd); const tc = thoughtCloud(Wd, false);
    const qq = tag(Wd, .6, .6, '?', ...TAG_GOLD);
    Wd.qPos = [BUB[0] + .3, -.4];
    Wd.occ = [S.fr.g, S.bu.g]; Wd.center = [-.3, 1.4];
    Wd.on(t => {
      lo.set(t, 1);
      lo.ts[9].material.color.copy(STONEC);
      bk.trim.material.color.copy(GAC).lerp(GBC, .5 + .5 * Math.sin(t * 3));
      const cs = sm(P(3, 8, t)); tc.set(cs * (1 + .03 * Math.sin(t * 6)));
      tc.circles.forEach((c, k) => c.b.scale.setScalar(Math.max(.001, popE(P(3.5 + .8 * k, 4.2 + .8 * k, t)))));
      tc.sw.rotation.z = t * 1.2;
      S.bu.set([BUB[0], BUB[1], BUB[2]], 1 + .04 * Math.sin(t * 5));
      S.bu.g.rotation.z = Math.sin(t * 5) * .05;
      S.bu.f.set(t, { smile: -.5, talk: talkAmt(t, 15), look: [-1, 0] });
      S.fr.f.set(t, { smile: -.3, talk: talkAmt(t, 4) * .2, look: [-1, 0] });
      qq.set([-.05, 2.0 + .05 * Math.sin(t * 1.7), -.4], popE(P(4.2, 5.0, t)));
    });
    Wd.cam = cuts([
      [4, HH(pullOut([-1.8, 1.55 + LIFT, -.6], { dur: 4, dist0: 4.6, dist1: 6.4, h0: 1.5, h1: 1.9, a0: 6, a1: -6, fov0: 38, fov1: 44 }), 51)],
      [3.5, HH(truck([-.3, 2.0, 0], { dur: 3.5, dist0: 6.5, dist1: 6.2, h0: 1.8, h1: 2.0, a0: -6, a1: 6, fov0: 44, fov1: 44, shift: [.6, 0, 0] }), 52)],
      [3.5, HH(insert([.1, 1.8, 0], { dur: 3.5, dist0: 5.8, dist1: 5.4, h0: 1.3, h1: 1.4, a0: -6, a1: 6, fov0: 40, fov1: 40 }), 53)],
      [3, HH(crane([-.3, 2.0, 0], { dur: 3, dist0: 6.5, dist1: 6.2, h0: .8, h1: 2.0, a0: -6, a1: 6, fov0: 42, fov1: 40 }), 54)]]);
    return Wd;
  }

  // ================================================================ BEAT 1 (14 s, no mood): the plain row lights, nine lit and one grey with a "1"; the curtain slides over the grey tile once, in private; the megaphone is already locked (recap); tag "בינוני"
  function beat1(dur) {
    const Wd = mkWorld({}); const S = stage(Wd); Wd.heroes = [S.fr.g, S.bu.g];
    const up = plainRow(Wd); const lo = goldRow(Wd); const cur = curtain(Wd); const mg = megaphone(Wd, true);
    const dg = texPlane(.3, .3, mkDraw('1', ...TAG_BAD), { cw: 256, ro: 9 }); dg.position.set(TX(9) - .62, 2.6, -2.4); up.grp.add(dg);
    const lk = padlock(Wd); mg.g.add(lk.g);
    const tM = tag(Wd, 1.3, .36, 'בינוני', ...TAG_NEU);
    Wd.mustSee = [
      { g: up.grp, name: 'plain tile row', from: 0, to: 3.4, minW: .14 },
      { g: mg.plate, name: 'locked megaphone', from: 0, to: 3.4, minW: .14 }
    ];
    Wd.occ = [S.fr.g, S.bu.g]; Wd.center = [.1, 1.8]; Wd.fixed = [up.grp, mg.plate, lk.g];
    Wd.on(t => {
      up.set(t);
      lo.set(t, .6); lo.ts[9].material.color.copy(STONEC);
      cur.set(mix(-3.95, TX(9), sm(P(5, 8, t))));
      lk.set(LKP, 1.15);
      S.fr.f.set(t, { smile: 0, talk: 0, look: [-1, 0] });
      S.bu.set(BUB, 1);
      S.bu.f.set(t, { smile: 0, talk: talkAmt(t, 15), look: [1, 0] });
      tM.set([3.7, 2.1, -2.3], popE(P(.6, 1.4, t)));
    });
    Wd.cam = cuts([
      [3.5, HH(truck([.1, 2.0, 0], { dur: 3.5, dist0: 6.5, dist1: 6.2, h0: 1.8, h1: 2.0, a0: -6, a1: 6, fov0: 44, fov1: 44, shift: [.6, 0, 0] }), 21)],
      [3.5, HH(insert([-.7, 2.3, 0], { dur: 3.5, dist0: 6.2, dist1: 5.8, h0: 1.3, h1: 1.5, a0: 6, a1: -6, fov0: 40, fov1: 40 }), 22)],
      [3.5, HH(insert([.6, 2.1, 0], { dur: 3.5, dist0: 6.0, dist1: 5.6, h0: 1.4, h1: 1.6, a0: -6, a1: 6, fov0: 40, fov1: 40 }), 23)],
      [3.5, HH(crane([.1, 2.0, 0], { dur: 3.5, dist0: 6.5, dist1: 6.2, h0: 1.4, h1: 2.1, a0: 6, a1: -6, fov0: 42, fov1: 40 }), 24)]]);
    return Wd;
  }

  // ================================================================ BEAT 2 (14 s, bad): golden row shines, the book glows, the grey golden tile flickers; the megaphone turns toward the golden row, a dark blot starts out of it, a BIG padlock snaps shut, the blot dissolves; red cross + label "לפרסם"; a down-arrow "כל שכן" grows from the plain row to the golden row
  function beat2(dur) {
    const Wd = mkWorld({}); const S = stage(Wd); Wd.heroes = [S.fr.g, S.bu.g];
    const up = plainRow(Wd); const lo = goldRow(Wd); const cur = curtain(Wd); const mg = megaphone(Wd, true); const bk = tallBook(Wd, -3.3, -.35);
    const dg = texPlane(.3, .3, mkDraw('1', ...TAG_BAD), { cw: 256, ro: 9 }); dg.position.set(TX(9) - .62, 2.6, -2.4); up.grp.add(dg);
    // the "כל שכן" arrow: thick bright arrow in the gap BETWEEN the rows (the golden row is lowered), pointing from the plain row down to the golden row
    const ag0 = new THREE.Group(); ag0.position.set(-.46, 2.35, -2.5); ag0.scale.setScalar(.86); Wd.add(ag0);
    const aplate = board(Wd, .6, .55, [0, 0, -.39], '#f6e7c6', false, ag0);   // wall-coloured measuring plate behind the arrow
    const ag = new THREE.Group(); ag0.add(ag);   // the growing part (shaft + head)
    const ash = box(.2, .34, .08, ORANGE); ash.position.set(0, .13, 0); ag.add(ash);
    const ahd = cyl(0, .26, .3, ORANGE); ahd.rotation.z = PI; ahd.position.set(0, -.19, 0); ag.add(ahd);
    const blots = Array.from({ length: 4 }, () => { const b = ball(.06, INK); b.scale.setScalar(.001); Wd.add(b); return b; });
    const lk = padlock(Wd); mg.g.add(lk.g);
    const ck = mark3d(Wd, 'cross', .6), sk = shock(Wd, 0xff7a7a);
    const CR = [3.8, 1.7, MG[2]];
    const tCross = tag(Wd, 1.0, .34, 'לפרסם', ...TAG_BAD);
    const tK = tag(Wd, 1.2, .34, 'כל שכן', ...TAG_GOLD);
    Wd.mustSee = [
      { g: lo.grp, name: 'golden tile row', from: 0, to: 3.4, minW: .14 },
      { g: mg.plate, name: 'megaphone with big padlock', from: 0, to: 3.4, minW: .14 },
      { g: mg.plate, name: 'megaphone with big padlock', from: 10.4, to: 13.9, minW: .14 },
      { g: aplate, name: 'kal sheken arrow', from: 4.5, to: 10.4, minW: .04 }
    ];
    Wd.occ = [S.fr.g, S.bu.g]; Wd.center = [0, 1.8]; Wd.fixed = [mg.g, mg.plate, aplate, lo.grp, lk.g];
    Wd.on(t => {
      up.set(30); lo.set(t, 1);
      cur.set(TX(9));
      const fl = .5 + .5 * Math.sin(t * 11);
      lo.ts[9].material.color.copy(STONEC).lerp(DIMC, fl * sm(P(.5, 1.2, t)));
      bk.trim.material.color.copy(GAC).lerp(GBC, .5 + .5 * Math.sin(t * 3));
      bk.emb.material.color.copy(GBC).lerp(GAC, .5 + .5 * Math.sin(t * 3));
      mg.piv.rotation.z = 0;
      blots.forEach((b, k) => {
        const p = clamp01((t - (1.2 + .3 * k)) / 1.6), dis = 1 - sm(P(3.6, 4.6, t));
        b.position.set(mix(MG[0] - .4, 1.3, p), mix(MG[1] + .6, 2.1, p) + Math.sin(p * PI) * .4, mix(MG[2], -2.3, p));
        b.scale.setScalar(Math.max(.001, Math.sin(p * PI) * dis));
      });
      lk.set(LKP, 1.15 * (1 + .25 * Math.sin(PI * P(2.6, 3.2, t))));
      const cr = markSet(Wd, ck, CR, popE(P(3.2, 3.9, t)) * .9, .05 * Math.sin(t * 4) * (t > 3.6 ? 1 : 0));
      sk.set([cr.p[0], cr.p[1], cr.p[2] - .2], P(3.2, 3.9, t), 1.4);
      tCross.set(Wd.camObj ? belowOf(Wd, cr.p, .31 * cr.s + .2) : CR, popE(P(3.6, 4.3, t)));
      const as = .2 + .8 * sm(P(0, 3.8, t)); ag.scale.set(1, as, 1); ag.position.y = .3 * (1 - as);
      tK.set([.4, 2.35, -2.3], popE(P(0, .4, t)));
      lo.grp.position.y = -.5;
      S.bu.set([BUB[0] - .1 * sm(P(1, 3, t)), BUB[1], BUB[2]], 1);
      S.bu.f.set(t, { smile: -.5, talk: talkAmt(t, 15), look: [1, 0] });
      S.fr.f.set(t, { smile: -.4, talk: 0, surprise: sm(P(3.8, 4.4, t)), look: [1, 0] });
    });
    Wd.cam = cuts([
      [3.5, HH(truck([0, 2.0, 0], { dur: 3.5, dist0: 6.5, dist1: 6.2, h0: 1.8, h1: 2.0, a0: -6, a1: 6, fov0: 44, fov1: 44, shift: [.6, 0, 0] }), 31)],
      [3.5, HH(punch(insert([0, 2.3, 0], { dur: 3.5, dist0: 6.0, dist1: 5.6, h0: 1.3, h1: 1.5, a0: 6, a1: -6, fov0: 40, fov1: 40 }), [3.8]), 32)],
      [3.5, HH(insert([.5, 2.2, 0], { dur: 3.5, dist0: 6.2, dist1: 5.8, h0: 1.4, h1: 1.6, a0: -6, a1: 6, fov0: 40, fov1: 40 }), 33)],
      [3.5, HH(crane([0, 2.0, 0], { dur: 3.5, dist0: 6.5, dist1: 6.2, h0: .8, h1: 2.0, a0: 6, a1: -6, fov0: 42, fov1: 40 }), 34)]]);
    return Wd;
  }

  // ================================================================ BEAT 3 (14 s, bad): the megaphone stays silent and locked; the thought cloud puffs up beside the bubble, its three circles light one after another, the swirl turns toward the grey golden tile; a padlock snaps on the cloud, the swirl stops and pales; red cross + label "להרהר"; the bubble closes its mouth
  function beat3(dur) {
    const Wd = mkWorld({}); const S = stage(Wd); Wd.heroes = [S.fr.g, S.bu.g];
    const up = plainRow(Wd); const lo = goldRow(Wd); const cur = curtain(Wd); const mg = megaphone(Wd);
    const tc = thoughtCloud(Wd, true);
    const lkM = padlock(Wd), lkC = padlock(Wd); mg.g.add(lkM.g); tc.g.add(lkC.g);
    const stream = Array.from({ length: 5 }, () => { const b = ball(.045, INK); b.scale.setScalar(.001); Wd.add(b); return b; });
    const ck = mark3d(Wd, 'cross', .6), sk = shock(Wd, 0xff7a7a);
    const CR = [1.2, 2.9, -2.3];
    const tCross = tag(Wd, 1.0, .34, 'להרהר', ...TAG_BAD);
    Wd.mustSee = [
      { g: tc.plate, name: 'thought cloud with padlock', from: 2.4, to: 3.4, minW: .14 },
      { g: tc.plate, name: 'thought cloud with padlock', from: 10.4, to: 13.9, minW: .14 }
    ];
    Wd.occ = [S.fr.g, S.bu.g]; Wd.center = [-.6, 1.8]; Wd.fixed = [tc.plate, tc.root];
    Wd.on(t => {
      up.grp.visible = false; lo.set(t, 1); lo.ts[9].material.color.copy(STONEC); cur.set(TX(9));
      mg.piv.rotation.z = 0;
      lkM.set(LKP, 1.15);
      tc.set(sm(P(0, 2, t)) * (1 + .03 * Math.sin(t * 6) * (1 - sm(P(3.4, 4, t)))));
      tc.circles.forEach((c, k) => { c.b.scale.setScalar(Math.max(.001, popE(P(.4 + .5 * k, 1.0 + .5 * k, t)))); c.b.material.color.copy(PALEC).lerp(WHITEC, sm(P(1.2 + .5 * k, 1.8 + .5 * k, t))); });
      const frz = 1 - sm(P(3.3, 3.8, t));
      tc.sw.rotation.z = t * 2.2 * frz + (1 - frz) * 8.5;
      tc.dots.forEach(d => d.material.color.copy(INKC).lerp(PALEC, 1 - frz));
      stream.forEach((b, k) => {
        const p = clamp01((t - (1.8 + .3 * k)) / 1.2) , on = Math.min(1, frz * 1.2);
        b.position.set(mix(CL[0] + .1, TX(9), p), mix(CL[1] + .3, GY - .1, p) + Math.sin(p * PI) * .15, mix(CL[2], -2.4, p));
        b.scale.setScalar(Math.max(.001, Math.sin(p * PI) * on));
      });
      lkC.set([.3, -.2, .4], popE(P(3.0, 3.6, t)) * .8);
      const cr = markSet(Wd, ck, CR, popE(P(3.8, 4.4, t)) * .9, .05 * Math.sin(t * 4) * (t > 4.2 ? 1 : 0));
      sk.set([cr.p[0], cr.p[1], cr.p[2] - .2], P(3.8, 4.4, t), 1.4);
      tCross.set(Wd.camObj ? belowOf(Wd, cr.p, .31 * cr.s + .2) : CR, popE(P(4.2, 4.9, t)));
      S.bu.set(BUB, 1);
      S.bu.f.set(t, { smile: -.5, talk: talkAmt(t, 15) * (1 - sm(P(3.6, 4.2, t))), look: [-1, 0] });
      S.fr.f.set(t, { smile: -.4, talk: 0, surprise: sm(P(4.2, 4.8, t)), look: [-1, 0] });
    });
    Wd.cam = cuts([
      [3.5, HH(truck([-.6, 1.9, 0], { dur: 3.5, dist0: 6.5, dist1: 6.2, h0: 1.8, h1: 2.0, a0: -6, a1: 6, fov0: 44, fov1: 44, shift: [.6, 0, 0] }), 41)],
      [3.5, HH(punch(insert([-1.0, 1.8, 0], { dur: 3.5, dist0: 6.2, dist1: 5.8, h0: 1.3, h1: 1.5, a0: 6, a1: -6, fov0: 40, fov1: 40 }), [3.8]), 42)],
      [3.5, HH(insert([-.4, 1.8, 0], { dur: 3.5, dist0: 6.2, dist1: 5.8, h0: 1.4, h1: 1.5, a0: -6, a1: 6, fov0: 40, fov1: 40 }), 43)],
      [3.5, HH(crane([-1.1, 1.9, 0], { dur: 3.5, dist0: 6.5, dist1: 6.2, h0: .8, h1: 2.0, a0: 6, a1: -6, fov0: 42, fov1: 40 }), 44)]]);
    return Wd;
  }

  // ================================================================ BEAT 4 (16 s, no mood): close on the grey golden tile; the small rain cloud lets blue drops fall on it, with every drop it brightens toward gold; the blue U-turn arrow draws beside it; at the end it shines like the others; tag "עשה תשובה"
  function beat4(dur) {
    const Wd = mkWorld({}); const S = stage(Wd); Wd.heroes = [S.fr.g, S.bu.g];
    const up = plainRow(Wd); const lo = goldRow(Wd); const cur = curtain(Wd);
    up.grp.visible = false; cur.g.visible = false;   // only the golden row is the subject here; nothing in front of or behind the cloud
    const GYB = GY - .6; lo.grp.position.y = -.6; lo.ts[9].scale.setScalar(2.6);   // the grey tile is enlarged (it is the subject)
    const RCY = 2.55;
    const rc = rainCloud(Wd, [TX(9), RCY, -2.2], .8);
    const tpl = board(Wd, 1.1, .36, [0, -.1, -.79], '#f6e7c6', false, rc);   // wall-coloured measuring plate behind the cloud (moves with it)
    const tpt = texPlane(.34, .34, (c, W, H) => { c.fillStyle = '#ffffff'; c.fillRect(0, 0, W, H); }, { cw: 64 }); tpt.position.set(0, 0, .07); lo.ts[9].add(tpt);   // the flat face of the tile itself (a child of the tile, colour synced each frame), used as the measuring plate
    const drops = dropsOf(Wd, 6, .125); drops.forEach(d => rc.add(d));   // drops are children of the cloud (local units)
    const ua = uArrow(Wd, [-4.2, 1.6, -2.45]); ua.g.scale.setScalar(.8);
    const slate = board(Wd, 2.5, 1.0, [0, 0, -.48], '#f6e7c6', false, ua.g);   // wall-coloured plate behind the arrow, moves with it
    const sp = ring(Wd, [TX(9), GYB, -2.4], .5, 10, 0xfff2b8, .07);
    const tM = tag(Wd, 1.6, .38, 'עשה תשובה', ...TAG_BLUE);
    Wd.mustSee = [
      { g: lo.grp, name: 'golden tile row', from: 0, to: 3.9, minW: .14 },
      { g: tpl, name: 'rain cloud', from: 6.5, to: 11.5, minW: .1 },
      { g: tpt, name: 'grey golden tile', from: 6.5, to: 11.5, minW: .09 },
      { g: slate, name: 'U-turn arrow', from: 0, to: 3.9, minW: .14 },
      { g: slate, name: 'U-turn arrow', from: 12.2, to: 15.9, minW: .14 }
    ];
    Wd.occ = [S.fr.g, S.bu.g]; Wd.center = [-1.2, 1.8]; Wd.fixed = [lo.grp, rc, ua.g];
    Wd.on(t => {
      up.set(30); lo.set(t, 1); cur.set(TX(9));
      const br = sm(P(2.5, 10.5, t));
      lo.ts[9].material.color.copy(DGREY).lerp(GAC, br).lerp(GBC, br * (.5 + .5 * Math.sin(t * 3)));
      tpt.material.color.copy(lo.ts[9].material.color);
      rc.position.y = RCY + .03 * Math.sin(t * 2);
      drops.forEach((b, k) => {
        const u = t > 2 ? ((t - 2) * .8 + k / 6) % 1 : 0, on = t > 2 && t < 11 ? 1 : 0;
        b.position.set((k % 3 - 1) * .11, -.2 - .5 * u * u, -.4);   // falls from the cloud onto the enlarged tile (local units, x .8)
        b.scale.setScalar(Math.max(.001, sm(clamp01(u / .12)) * (1 - sm(clamp01((u - .86) / .14))) * on));
      });
      ua.set(.8); ua.parts.forEach((p, k) => { p.visible = t > 7 + 1.0 * k; });   // the U-turn arrow draws itself bar by bar
      sp.set(Math.max(.001, popE(P(9, 9.8, t)) * (.05 + .02 * Math.sin(t * 9))), t * 2);
      S.fr.f.set(t, { smile: .2, talk: 0, look: [-1, 0] });
      S.bu.set([BUB[0], BUB[1] + .12 + .33 * sm(P(5, 6.5, t)) * (1 - sm(P(11.5, 12.5, t))), BUB[2]], 1);
      S.bu.f.set(t, { smile: .3, talk: talkAmt(t, 15), look: [-1, 0] });
      tM.set(TAGR, popE(P(.6, 1.4, t)) * Math.min(1, 1 - sm(P(5, 5.4, t)) + sm(P(11, 11.5, t))));
    });
    Wd.cam = cuts([
      [3, HH(truck([-1.7, 2.0, 0], { dur: 3, dist0: 6.5, dist1: 6.2, h0: 1.8, h1: 2.0, a0: -6, a1: 6, fov0: 44, fov1: 44, shift: [.6, 0, 0] }), 45)],
      [3, HH(punch(insert([-1.6, 2.0, 0], { dur: 3, dist0: 5.6, dist1: 5.2, h0: 1.4, h1: 1.5, a0: -6, a1: 6, fov0: 40, fov1: 40 }), [2.6]), 46)],
      [6, HH(insert([-2.0, 2.65, 0], { dur: 6, dist0: 5.6, dist1: 5.4, h0: 1.7, h1: 1.8, a0: 3, a1: -3, fov0: 30, fov1: 30 }), 47)],
      [4, HH(crane([-1.7, 2.0, 0], { dur: 4, dist0: 6.5, dist1: 6.2, h0: .8, h1: 2.0, a0: -6, a1: 6, fov0: 42, fov1: 40 }), 48)]]);
    return Wd;
  }

  // ================================================================ BEAT 5 (14 s, no mood): beside the tall book the red heart trembles in small fast shakes, tremble lines around it, drops still falling beside it; the book bows forward and back; the siddur looks at it with care; tag "ירא וחרד"
  function beat5(dur) {
    const Wd = mkWorld({}); const S = stage(Wd); Wd.heroes = [S.fr.g, S.bu.g];
    const up = plainRow(Wd); const lo = goldRow(Wd); const cur = curtain(Wd); const bk = tallBook(Wd);
    const HC = [2.6, 1.85, -.2];
    const ht = heart(Wd, HC);
    const hg = group(Wd, ht.g); const hplate = board(Wd, 2.0, 1.0, [2.55, 1.85, -2.835], '#f6e7c6', false, hg);   // wall-coloured plate behind the heart, clear of the book
    const rc = rainCloud(Wd, [1.95, 2.78, -.2], .55);
    const drops = dropsOf(Wd, 3);
    const tM = tag(Wd, 1.5, .38, 'ירא וחרד', ...TAG_NEU);
    Wd.mustSee = [
      { g: hplate, name: 'trembling heart', from: 0, to: 3.4, minW: .14 },
      { g: hplate, name: 'trembling heart', from: 10.4, to: 13.9, minW: .14 }
    ];
    Wd.occ = [S.fr.g, S.bu.g]; Wd.center = [.9, 1.8]; Wd.fixed = [hplate];
    Wd.on(t => {
      up.grp.visible = false; lo.set(t, 1); cur.set(TX(9)); lo.ts[9].material.color.copy(GAC).lerp(GBC, .5 + .5 * Math.sin(t * 3 - 6.3));
      const tr = sm(P(.3, 1.2, t));
      ht.g.position.set(HC[0] + .025 * Math.sin(t * 41) * tr, HC[1] + .02 * Math.sin(t * 53) * tr, HC[2]);   // heart at x 2.6: beside the book (x 3.2-3.9)
      ht.g.scale.setScalar(.7 * (1 + .05 * Math.sin(t * 9)));
      ht.ls.forEach((l, k) => l.scale.setScalar(Math.max(.001, tr * (.7 + .5 * Math.sin(t * 17 + k * 1.7)))));
      drops.forEach((b, k) => {
        const p = ((t * .6 + k * .2) % 1);
        b.position.set(1.95 + (k - 1) * .08, mix(2.65, 2.4, p), -.2);
        b.scale.setScalar(Math.max(.001, Math.sin(p * PI) * tr));
      });
      bk.g.rotation.x = .1 * Math.max(0, Math.sin(t * 1.7));
      bk.trim.material.color.copy(GAC).lerp(GBC, .5 + .5 * Math.sin(t * 3));
      S.fr.f.set(t, { smile: .3, talk: 0, look: [1, .3] });
      S.bu.set(BUB, 1);
      S.bu.f.set(t, { smile: .3, talk: talkAmt(t, 15), look: [1, 0] });
      tM.set(TAGR, popE(P(.6, 1.4, t)));
    });
    Wd.cam = cuts([
      [3.5, HH(truck([.9, 2.0, 0], { dur: 3.5, dist0: 6.5, dist1: 6.2, h0: 1.8, h1: 2.0, a0: -6, a1: 6, fov0: 44, fov1: 44, shift: [.6, 0, 0] }), 61)],
      [3.5, HH(punch(insert([1.3, 2.1, 0], { dur: 3.5, dist0: 6.2, dist1: 5.8, h0: 1.5, h1: 1.5, a0: 6, a1: -6, fov0: 42, fov1: 42 }), [3.2]), 62)],
      [3.5, HH(insert([1.0, 2.1, 0], { dur: 3.5, dist0: 6.3, dist1: 5.9, h0: 1.4, h1: 1.5, a0: -6, a1: 6, fov0: 40, fov1: 40 }), 63)],
      [3.5, HH(crane([.9, 2.0, 0], { dur: 3.5, dist0: 6.5, dist1: 6.2, h0: 1.2, h1: 1.8, a0: 6, a1: -6, fov0: 42, fov1: 40 }), 64)]]);
    return Wd;
  }

  // ================================================================ BEAT 6 (14 s, good): the round window in the wall, moon and stars on dark blue, turns slowly to a sun on light blue; the grey golden tile becomes fully golden and a sparkle crosses the whole golden row; the thought cloud turns white and empty and shrinks away; green check + sparkles; both heroes smile; tags "בלילה" (right) and "ביום" (left)
  function beat6(dur) {
    const Wd = mkWorld({}); const S = stage(Wd); Wd.heroes = [S.fr.g, S.bu.g];
    const lo = goldRow(Wd);
    const WN = [-1.6, 3.05, -2.7];
    const wn = roundWindow(Wd, WN, true);
    const tc = thoughtCloud(Wd, false);
    const sparks = Array.from({ length: 7 }, () => { const b = ball(.07, 0xfff2b8); b.scale.setScalar(.001); Wd.add(b); return b; });
    const ck = mark3d(Wd, 'check', .6), spR = ring(Wd, [-3.0, 2.0, 1.0], .42, 12, GOLD, .05);
    const tN = tag(Wd, 1.1, .34, 'בלילה', ...TAG_NEU), tD = tag(Wd, 1.1, .34, 'ביום', ...TAG_GOLD);
    Wd.mustSee = [
      { g: wn.plate, name: 'round window', from: 0, to: 3.4, minW: .14 },
      { g: wn.plate, name: 'round window', from: 10.4, to: 13.9, minW: .14 },
      { g: lo.grp, name: 'golden tile row', from: 0, to: 3.4, minW: .14 }
    ];
    Wd.occ = [S.fr.g, S.bu.g]; Wd.center = [-.5, 1.8]; Wd.fixed = [wn.plate, lo.grp];
    Wd.on(t => {
      lo.set(t, 1 + 0 * t);
      const gt = sm(P(.8, 4.2, t));
      lo.ts[9].material.color.copy(STONEC).lerp(GAC, gt).lerp(GBC, gt * (.5 + .5 * Math.sin(t * 3 - 6.3)));
      wn.set(sm(P(.5, 5.5, t)));
      const w1 = sm(P(2, 4, t)), sh = 1 - sm(P(5, 8, t));
      tc.set(sh * (1 + .03 * Math.sin(t * 6)));
      tc.puffs.forEach(b => b.material.color.copy(GREYC).lerp(WHITEC, w1));
      tc.dots.forEach(d => d.scale.setScalar(Math.max(.001, 1 - w1)));
      tc.circles.forEach((c, k) => { c.b.scale.setScalar(Math.max(.001, sh)); c.b.material.color.copy(WHITEC); });
      tc.sw.rotation.z = t * 1.2;
      sparks.forEach((b, k) => {
        const p = clamp01((t - (4 + .2 * k)) / 2.6);
        b.position.set(mix(RX0 + .2, TX(9) - .2, p), GY + .3 * Math.sin(p * 9 + k), -2.45);
        b.scale.setScalar(Math.max(.001, Math.sin(p * PI)));
      });
      const cr = markSet(Wd, ck, [-3.0, 2.0, 1.0], popE(P(3.2, 4.0, t)) * .9, .05 * Math.sin(t * 4) * (t > 3.8 ? 1 : 0));
      spR.set(Math.max(.001, popE(P(3.4, 4.2, t)) * (.6 + .15 * Math.sin(t * 6))) * (cr.d ? cr.d / 6 : 1), t * .5, cr.p, cr.d ? .467 * cr.s : undefined);
      tN.set([WN[0] + 1.1, 2.9, -2.3], popE(P(.8, 1.6, t)));
      tD.set([WN[0] - 1.1, 2.9, -2.3], popE(P(1.4, 2.2, t)));
      S.fr.f.set(t, { smile: .9 * sm(P(3, 5, t)), talk: 0, look: [-1, .4] });
      S.bu.set(BUB, 1);
      S.bu.f.set(t, { smile: .6 * sm(P(3, 5, t)), talk: talkAmt(t, 9), look: [-1, .4] });
    });
    Wd.cam = cuts([
      [3, HH(truck([-.5, 2.3, 0], { dur: 3, dist0: 6.5, dist1: 6.2, h0: 1.8, h1: 2.0, a0: -6, a1: 6, fov0: 44, fov1: 44, shift: [.6, 0, 0] }), 71)],
      [4.5, HH(punch(insert([-1.1, 2.35, 0], { dur: 4.5, dist0: 5.8, dist1: 5.6, h0: 1.6, h1: 1.8, a0: 4, a1: -4, fov0: 40, fov1: 40 }), [3.4]), 72)],
      [3.5, HH(insert([-.1, 2.4, 0], { dur: 3.5, dist0: 6.2, dist1: 5.8, h0: 1.4, h1: 1.5, a0: -6, a1: 6, fov0: 40, fov1: 40 }), 73)],
      [3, HH(crane([-.5, 2.3, 0], { dur: 3, dist0: 6.5, dist1: 6.2, h0: 1.4, h1: 1.8, a0: 6, a1: -6, fov0: 42, fov1: 42 }), 74)]]);
    return Wd;
  }

  // ================================================================ ANSWER (20 s): slow crane; the smiling siddur and the calm bubble at the sides; the golden row all shining, the window with the sun, the megaphone locked at the far side; NO red cross
  function answer(dur) {
    const Wd = mkWorld({}); const S = stage(Wd); Wd.heroes = [S.fr.g, S.bu.g]; Wd.mustSee = [];
    const lo = goldRow(Wd); const wn = roundWindow(Wd, [-1.6, 3.0, -2.7], false); const mg = megaphone(Wd); const bk = tallBook(Wd);
    const lk = padlock(Wd); mg.g.add(lk.g);
    Wd.occ = [S.fr.g, S.bu.g]; Wd.center = [-.3, 1.8]; Wd.ansD = 6.4;
    Wd.on(t => {
      lo.set(t, 1); lo.ts[9].material.color.copy(GAC).lerp(GBC, .5 + .5 * Math.sin(t * 3 - 6.3));
      wn.set(1);
      mg.piv.rotation.z = 0;
      bk.trim.material.color.copy(GAC).lerp(GBC, .5 + .5 * Math.sin(t * 3));
      lk.set(LKP, 1.15);
      S.fr.f.set(t, { smile: .9, talk: 0, look: [1, 0] });
      S.bu.set(BUB, 1);
      S.bu.f.set(t, { smile: .4, talk: 0, look: [1, 0] });
    });
    Wd.camAns = cuts([[dur, HH(crane([0, 1.6, -1.0], { dur, dist0: 5.2, dist1: 4.8, h0: 1.0, h1: 2.2, a0: 6, a1: -6, fov0: 44, fov1: 42, ease: 'out' }), 25)]]);
    return Wd;
  }

  return { hook, scenes: [beat1, beat2, beat3, beat4, beat5, beat6], answer };
};

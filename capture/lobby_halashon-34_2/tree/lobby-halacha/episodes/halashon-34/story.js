// halashon-34 story: Chafetz Chaim 4:5 - the scoffer who hates rebuke; telling the city judges, for the sake of Heaven; discreetly; one witness does not testify. Talking objects only, NO people. Storyboard: storyboards_v35.md (B). Copied from halashon-33 and adapted.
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
  const FR = [-.65, TOP + .4, .4];            // the small blue siddur
  const BUB = [-1.75, TOP + .5, .4];          // the grey speech bubble, side by side with the siddur on the table
  const TAGR = [1.6, 2.1, .7];                // tag spot (placeFit moves it into a free spot)
  const BX = 3.0, BZ = -.5;                   // the model building "בית דין" on the right (centre of its step)
  const GREEN = 0x3fa04a, TBLUE = 0x8fc4f4, STRIPY = 3.3;
  const GTC = new THREE.Color(0x4a4a52), DOORC = new THREE.Color(0x6a3f22), GLOWC = new THREE.Color(0xffe58a), DARKC = new THREE.Color(0x2b2b33);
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
  // ---------------------------------------------------------------- tags (billboards with a visible opacity); multi-word text: each word drawn on its own with a clear gap, right to left
  const mkDraw = (text, bg, fg, border) => (c, W, H) => {
    c.fillStyle = bg; c.beginPath(); c.roundRect(W * .03, H * .06, W * .94, H * .88, H * .3); c.fill();
    if (border) { c.lineWidth = H * .07; c.strokeStyle = border; c.stroke(); }
    c.direction = 'rtl'; c.textAlign = 'center'; c.textBaseline = 'middle';
    const ws = text.split(' ');
    const f = fitText(c, text, { maxW: W * (ws.length > 1 ? .74 : .86), maxLines: 1, max: H * .62, min: H * .2, lh: 1.1 });
    c.font = `700 ${f.size}px ${FONT}`; c.fillStyle = fg;
    if (ws.length === 1) { c.fillText(f.lines[0] || '', W / 2, H * .54); return; }
    const wd = ws.map(w => c.measureText(w).width), gap = f.size * .6, tot = wd.reduce((a, b) => a + b, 0) + gap * (ws.length - 1);
    let x = W / 2 + tot / 2; c.textAlign = 'right';
    ws.forEach((w, i) => { c.fillText(w, x, H * .54); x -= wd[i] + gap; });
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

  // ---------------------------------------------------------------- set: floor, warm back wall, long table, a decorative strip of wall tiles
  function base(Wd) {
    Wd.on((t, cam) => { Wd.camObj = cam; Wd.slots = []; });   // runs before the scene callbacks: they fit labels to the live camera
    const fl = box(26, .2, 9, 0xe9d3a0); fl.position.set(0, -.1, -.5); Wd.add(fl);
    const wall = box(26, 5, .3, 0xf6e7c6); wall.position.set(0, 2.5, -3.0); Wd.add(wall); Wd.wallMat = wall.material;
    const tb = box(17, .18, 3.0, 0xb07a4a); tb.position.set(-.1, TOP - .09, 0); Wd.add(tb);
    for (const lx of [-7.9, 7.9]) for (const lz of [-1.3, 1.3]) {
      const l = box(.2, TOP - .18, .2, 0x8a5a33); l.position.set(lx, (TOP - .18) / 2, lz); Wd.add(l);
    }
    const pk = box(5.2, .5, .08, 0x9a6a3a); pk.position.set(.8, STRIPY, -2.78); Wd.add(pk);
    for (let k = 0; k < 9; k++) { const b = box(.34, .34, .1, TBLUE); b.position.set(2.8 - .5 * k, STRIPY, -2.68); Wd.add(b); }
  }

  // ---------------------------------------------------------------- multi-word tags: every word is drawn separately, with a clear gap (right to left)
  // (mkDraw is defined below, before tag())

  // wall-coloured measuring plate behind props, grouped with them
  function plated(Wd, x, y, w, h, ...objs) {
    const pg = new THREE.Group(); Wd.add(pg);
    const plate = board(Wd, w, h, [x, y, -2.835], '#f6e7c6', false, pg);
    objs.forEach(o => pg.add(o));
    return { pg, plate };
  }
  function arrowR(col, L, th) {   // arrow pointing to +x: shaft + cone head
    const g = new THREE.Group();
    const sh = box(L * .62, th, th, col); sh.position.x = -L * .19; g.add(sh);
    const hd = cyl(0, th * 1.5, L * .38, col); hd.rotation.z = -PI / 2; hd.position.x = L * .31; g.add(hd);
    return g;
  }
  function arrowUp(col, L, th) { const o = new THREE.Group(); const a = arrowR(col, L, th); a.rotation.z = PI / 2; o.add(a); return o; }

  // ---------------------------------------------------------------- the model building "בית דין": step, body, door in a frame, two columns, frieze, gable roof, two word plaques, curtain on a rod
  function building(Wd) {
    const g = new THREE.Group(); g.position.set(BX, TOP, BZ); Wd.add(g);
    const step = box(2.2, .1, 1.3, STONE); step.position.set(0, .05, 0); g.add(step);
    const body = box(1.9, 1.3, 1.0, 0xe9dcc2); body.position.set(0, .75, -.05); g.add(body);
    const frm = box(.82, .97, .04, 0xb59a6a); frm.position.set(0, .585, .475); g.add(frm);
    const door = box(.66, .85, .05, 0x6a3f22); door.position.set(0, .525, .5); g.add(door);
    const kn = ball(.045, GOLD); kn.position.set(.2, .5, .56); g.add(kn);
    for (const s of [-1, 1]) {
      const c = cyl(.09, .09, 1.2, 0xf3ead6); c.position.set(s * .85, .7, .52); g.add(c);
      const cap = box(.28, .08, .28, 0xcdb78a); cap.position.set(s * .85, 1.34, .52); g.add(cap);
      const bs = box(.28, .08, .28, 0xcdb78a); bs.position.set(s * .85, .14, .52); g.add(bs);
    }
    const fz = box(1.9, .14, .06, 0xcdb78a); fz.position.set(0, 1.33, .48); g.add(fz);
    const ped = new THREE.Group(); ped.position.set(0, 1.4, .24); ped.scale.set(1.5, .8, 1); g.add(ped);
    const pd = box(.9, .9, .4, 0xe9dcc2); pd.rotation.z = PI / 4; ped.add(pd);
    const a = .42, L = 1.3;
    for (const s of [-1, 1]) {
      const r = box(L, .1, 1.4, 0xa04a3a); r.position.set(s * (L / 2) * Math.cos(a), 1.4 + (L / 2) * Math.sin(a) + .05, -.05); r.rotation.z = -s * a; g.add(r);
    }
    const rg = cyl(.07, .07, 1.45, 0x7a2f25); rg.rotation.x = PI / 2; rg.position.set(0, 1.99, -.05); g.add(rg);
    const pb = texPlane(.5, .26, mkDraw('בית', '#5a3a1a', '#ffe9a0', '#c9a050'), { cw: 256, ro: 9 }); pb.position.set(.3, 1.12, .52); g.add(pb);
    const pdn = texPlane(.5, .26, mkDraw('דין', '#5a3a1a', '#ffe9a0', '#c9a050'), { cw: 256, ro: 9 }); pdn.position.set(-.3, 1.12, .52); g.add(pdn);
    // curtain: two halves of three folds each on a rod in front of the door
    const cur = new THREE.Group(); cur.position.set(0, .1, .58); g.add(cur);
    const rod = cyl(.025, .025, 1.2, DKG); rod.rotation.z = PI / 2; rod.position.set(0, .88, 0); cur.add(rod);
    const halves = [-1, 1].map(() => {
      const h = new THREE.Group(); cur.add(h);
      for (let k = 0; k < 3; k++) {
        const f = box(.12, .85, .05, k % 2 ? 0x5e0f1c : 0x9a1c2e); f.position.set((k - 1) * .12, .425, (k % 2) * .03); h.add(f);
        const rn = ball(.035, GOLD); rn.position.set((k - 1) * .12, .85, .03); h.add(rn);
      }
      const hem = box(.36, .05, .07, GOLD); hem.position.set(0, .03, .02); h.add(hem);
      return h;
    });
    return { g, door, halves,
      cset(open) { halves[0].position.x = -(.18 + .37 * open); halves[1].position.x = .18 + .37 * open; },
      glow(v) { door.material.color.copy(DOORC).lerp(GLOWC, v); } };
  }

  // ---------------------------------------------------------------- the white sealed letter (envelope with a V flap and a red seal), leaning back so its face looks up at the camera
  function letter(Wd) {
    const g = new THREE.Group(); g.scale.setScalar(.001); Wd.add(g);
    const inn = new THREE.Group(); inn.rotation.x = -.85; g.add(inn);
    const body = box(.7, .46, .06, 0xfafafa); inn.add(body);
    const f1 = box(.42, .03, .07, 0xd8d8e0); f1.position.set(-.17, .12, .002); f1.rotation.z = -.55; inn.add(f1);
    const f2 = box(.42, .03, .07, 0xd8d8e0); f2.position.set(.17, .12, .002); f2.rotation.z = .55; inn.add(f2);
    const sl = ball(.075, RED); sl.position.set(0, .0, .05); sl.scale.z = .5; inn.add(sl);
    return { g, body, set(p, s, ry) { g.position.set(p[0], p[1], p[2]); g.scale.setScalar(Math.max(.001, s)); g.rotation.y = ry || 0; },
      grey(a) { body.material.color.copy(WHITEC).lerp(GREYC, a); } };
  }

  // ---------------------------------------------------------------- the scoffer's shield: grey disc, dark rim, boss, two bars; leans back a little on its rim
  function shield(Wd, pos) {
    const g = new THREE.Group(); g.position.set(pos[0], pos[1], pos[2]); Wd.add(g);
    const inn = new THREE.Group(); inn.rotation.x = -.12; g.add(inn);
    const rim = cyl(.7, .7, .08, DKG); rim.rotation.x = PI / 2; rim.position.z = -.03; inn.add(rim);
    const ds = cyl(.62, .62, .12, 0x9a9aa4); ds.rotation.x = PI / 2; inn.add(ds);
    const hb = box(1.0, .08, .04, DARK); hb.position.z = .08; inn.add(hb);
    const vb = box(.08, 1.0, .04, DARK); vb.position.z = .08; inn.add(vb);
    const bs = ball(.15, 0xd0d4de); bs.position.z = .1; bs.scale.z = .6; inn.add(bs);
    return { g, inn };
  }

  // ---------------------------------------------------------------- a standing loop arrow (ring of segments + cone head + two feet), spins in its own plane
  function loopArrow(Wd, pos) {
    const R = .5, g = new THREE.Group(); g.position.set(pos[0], pos[1], pos[2]); Wd.add(g);
    const sp = new THREE.Group(); g.add(sp);
    const a0 = .5, a1 = 2 * PI - .35, n = 14;
    for (let k = 0; k < n; k++) {
      const a = mix(a0, a1, k / (n - 1)); const s = box(.22, .09, .09, GREYB);
      s.position.set(Math.cos(a) * R, Math.sin(a) * R, 0); s.rotation.z = a + PI / 2; sp.add(s);
    }
    const hd = cyl(0, .17, .32, GREYB); hd.position.set(Math.cos(a1) * R, Math.sin(a1) * R, 0); hd.rotation.z = a1; sp.add(hd);
    for (const s of [-1, 1]) { const f = box(.1, .12, .24, DKG); f.position.set(s * .25, -R - .08, 0); g.add(f); }
    return { g, sp };
  }

  // ---------------------------------------------------------------- the big status tile on the wall (frame, tile, two gold studs)
  function statusTile(Wd, pos) {
    const g = new THREE.Group(); g.position.set(pos[0], pos[1], pos[2]); Wd.add(g);
    const fr = box(.9, .9, .08, 0x2a4f8a); g.add(fr);
    const tile = box(.7, .7, .12, 0x4a4a52); tile.position.z = .06; g.add(tile);
    for (const s of [-1, 1]) { const d = ball(.04, GOLD); d.position.set(s * .38, .38, .06); g.add(d); }
    return { g, tile };
  }

  // ---------------------------------------------------------------- a magnifying glass lying flat: lens, 16 rim blocks, handle, highlight
  function glass(Wd) {
    const g = new THREE.Group(); Wd.add(g);
    const lens = cyl(.4, .4, .05, 0xcfe6ff); lens.position.y = .03; g.add(lens);
    for (let k = 0; k < 16; k++) {
      const a = k / 16 * 2 * PI, b = box(.17, .07, .09, 0x3a3a46); b.position.set(Math.cos(a) * .43, .045, Math.sin(a) * .43); b.rotation.y = -(a + PI / 2); g.add(b);
    }
    const hd = cyl(.06, .07, .62, WOOD); hd.rotation.z = PI / 2; hd.position.set(.74, .045, 0); g.add(hd);
    const sh = box(.22, .01, .06, WHITE); sh.position.set(-.1, .06, -.1); sh.rotation.y = .6; g.add(sh);
    const o = new THREE.Group(); o.add(g); g.rotation.y = -.9;
    return { g: o };
  }

  // ---------------------------------------------------------------- a flat EYE icon (not a face): wall-material backing plate 0.015 behind a drawn almond eye (white, dark-blue iris, black pupil, thin dark outline) with a digit plane under it; fitted into the frame like a tag
  const drawEye = (c, W, H) => {
    const almond = () => { c.beginPath(); c.moveTo(W * .04, H * .5); c.quadraticCurveTo(W * .5, -H * .3, W * .96, H * .5); c.quadraticCurveTo(W * .5, H * 1.3, W * .04, H * .5); c.closePath(); };
    almond(); c.fillStyle = '#ffffff'; c.fill();
    c.save(); almond(); c.clip();
    c.beginPath(); c.arc(W / 2, H / 2, H * .37, 0, 2 * PI); c.fillStyle = '#1f3f8a'; c.fill();
    c.beginPath(); c.arc(W / 2, H / 2, H * .17, 0, 2 * PI); c.fillStyle = '#000000'; c.fill();
    c.restore();
    almond(); c.lineWidth = H * .045; c.strokeStyle = '#14204a'; c.stroke();
  };
  function eyeIcon(Wd, digit) {
    const g = new THREE.Group(), inner = new THREE.Group(); g.add(inner); g.visible = false; Wd.add(g); bill(Wd, g);
    const plate = board(Wd, 1.3, 1.05, [0, 0, 0], '#f6e7c6', false, inner);
    const eye = texPlane(1.2, .56, drawEye, { cw: 512, ro: 9 }); eye.position.set(0, .24, .015); inner.add(eye);
    const dg = texPlane(.36, .36, mkDraw(digit, ...TAG_NEU), { cw: 256, ro: 9 }); dg.position.set(0, -.3, .03); inner.add(dg);
    return { g, plate, set(pos, s, a) {
      const al = a === undefined ? 1 : a; g.visible = s > .01 && al > .01; if (!g.visible) return null;
      let p = pos, se = s; if (Wd.camObj) { const r = placeFit(Wd, pos, 1.3, 1.05, s, .4, .55, 0); p = r.p; se = r.s; }
      g.position.set(p[0], p[1], p[2]); inner.scale.setScalar(se); eye.material.opacity = al; dg.material.opacity = al; return { p, s: se }; } };
  }

  // ---------------------------------------------------------------- red-white barrier board with two feet
  function barrier(Wd) {
    const g = new THREE.Group(); Wd.add(g);
    const inn = new THREE.Group(); inn.rotation.y = -.9; g.add(inn);
    const bd = box(1.1, .5, .1, RED); bd.position.y = .4; inn.add(bd);
    for (const x of [-.3, 0, .3]) { const s = box(.14, .62, .11, WHITE); s.position.set(x, .4, 0); s.rotation.z = .6; s.scale.y = .8; inn.add(s); }
    for (const x of [-.4, .4]) { const f = box(.1, .3, .5, DKG); f.position.set(x, .15, 0); inn.add(f); }
    return { g };
  }

  // ---------------------------------------------------------------- the dark-grey word plaque "שנאה" in two halves (each with a rear brace); fall(v) = they crack apart and lie flat
  function hatePlaque(Wd) {
    const g = new THREE.Group(); Wd.add(g);
    const halves = [-1, 1].map(side => {
      const pv = new THREE.Group(); pv.position.set(side * .25, 0, 0); g.add(pv);
      const sl = box(.5, .5, .08, 0x4a4a55); sl.position.set(0, .37, 0); pv.add(sl);
      const tx = texPlane(.5, .5, (c, W, H) => {
        c.fillStyle = '#4a4a55'; c.fillRect(0, 0, W, H);
        c.direction = 'rtl'; c.textAlign = 'center'; c.textBaseline = 'middle';
        c.font = `700 100px ${FONT}`; const w100 = c.measureText('שנאה').width;
        const sz = Math.min(H * .8, 100 * (W * 1.7) / w100);
        c.font = `700 ${sz}px ${FONT}`; c.fillStyle = '#f0f0f5'; c.fillText('שנאה', side < 0 ? W : 0, H * .52);
        c.strokeStyle = '#14141c'; c.lineWidth = H * .035; c.beginPath();
        const ex = side < 0 ? W - 2 : 2; c.moveTo(ex, 0);
        for (let k = 1; k <= 8; k++) c.lineTo(ex + (k % 2 ? -1 : 1) * side * W * .05, k / 8 * H);
        c.stroke();
      }, { cw: 256 });
      tx.position.set(0, .37, .045); pv.add(tx);
      const br = box(.07, .4, .07, DKG); br.position.set(0, .2, -.2); br.rotation.x = .5; pv.add(br);
      return { pv, side };
    });
    return { g, halves, fall(v, shake) {
      halves.forEach(h => {
        h.pv.rotation.x = -1.2 * v; h.pv.rotation.z = -h.side * .2 * v + shake * h.side * .05;
        h.pv.position.set(h.side * (.25 + .2 * v), 0, .15 * v);
      });
    } };
  }

  // ---------------------------------------------------------------- the public: a row of 4 wall windows (frame, pane, sill, bar each)
  function windows(Wd, cx, y) {
    const g = new THREE.Group(); Wd.add(g); const gl = [];
    for (let k = 0; k < 4; k++) {
      const x = cx + (1.5 - k) * .75;
      const fr = box(.56, .56, .06, DKG); fr.position.set(x, y, -2.73); g.add(fr);
      const pn = box(.42, .42, .08, 0x2b2b33); pn.position.set(x, y, -2.7); g.add(pn); gl.push(pn);
      const sl = box(.66, .07, .14, 0x9a6a3a); sl.position.set(x, y - .33, -2.72); g.add(sl);
      const br = box(.04, .42, .09, DKG); br.position.set(x, y, -2.66); g.add(br);
    }
    return { g, set(a) { gl.forEach((p, k) => p.material.color.copy(DARKC).lerp(GLOWC, clamp01(a * 1.4 - k * .1))); } };
  }

  // ---------------------------------------------------------------- camera shots (centre x, target y)
  const WIDE = (cx, cy, d, sd) => HH(truck([cx, cy, 0], { dur: d, dist0: 6.5, dist1: 6.2, h0: 1.8, h1: 2.0, a0: -6, a1: 6, fov0: 44, fov1: 44, shift: [.6, 0, 0] }), sd);
  const MED = (cx, cy, d, sd, pt) => { const s = insert([cx, cy, 0], { dur: d, dist0: 5.9, dist1: 5.5, h0: 1.4, h1: 1.5, a0: 6, a1: -6, fov0: 44, fov1: 44 }); return HH(pt === undefined ? s : punch(s, [pt]), sd); };
  const CLO = (cx, cy, d, sd, pt) => { const s = insert([cx, cy, 0], { dur: d, dist0: 5.7, dist1: 5.4, h0: 1.5, h1: 1.6, a0: -6, a1: 6, fov0: 43, fov1: 43 }); return HH(pt === undefined ? s : punch(s, [pt]), sd); };
  const CRN = (cx, cy, d, sd) => HH(crane([cx, cy, 0], { dur: d, dist0: 6.4, dist1: 6.0, h0: 1.0, h1: 2.0, a0: 6, a1: -6, fov0: 44, fov1: 42 }), sd);
  const cover = (cx, cy, sd, durs, pt1, pt2) => cuts([
    [durs[0], WIDE(cx, cy, durs[0], sd)],
    [durs[1], MED(cx - .2, cy + .1, durs[1], sd + 1, pt1)],
    [durs[2], CLO(cx + .25, cy + .1, durs[2], sd + 2, pt2)],
    [durs[3], CRN(cx, cy, durs[3], sd + 3)]]);

  // ================================================================ HOOK (14 s): extreme close-up on the sealed letter on the table, pull out: siddur and bubble look at it, worried; the building "בית דין" on the right; "?"
  function hook(dur) {
    const Wd = mkWorld({}); const S = stage(Wd); Wd.heroes = [S.fr.g, S.bu.g]; Wd.mustSee = [];
    const bd = building(Wd); const lt = letter(Wd);
    const qq = tag(Wd, .6, .6, '?', ...TAG_GOLD);
    Wd.qPos = [-1.2, -.4];
    Wd.occ = [S.fr.g, S.bu.g]; Wd.center = [.7, 1.6]; Wd.fixed = [bd.g, lt.g];
    Wd.on(t => {
      bd.cset(1); bd.glow(.15 * (.5 + .5 * Math.sin(t * 2))); bd.g.visible = t > 4.0;
      lt.set([-1.2, TOP + .3 + .02 * Math.sin(t * 3), 1.0], 1.3, .1 * Math.sin(t * 1.5));
      S.bu.set([BUB[0], BUB[1], BUB[2]], 1 + .04 * Math.sin(t * 5));
      S.bu.g.rotation.z = Math.sin(t * 5) * .05;
      S.bu.f.set(t, { smile: -.5, talk: talkAmt(t, 15), look: [.5, -.5] });
      S.fr.f.set(t, { smile: -.4, talk: talkAmt(t, 4) * .2, look: [-.5, -.5] });
      qq.set([-1.2, 2.6 + .05 * Math.sin(t * 1.7), .2], popE(P(4.2, 5.0, t)));
    });
    Wd.cam = cuts([
      [4, HH(pullOut([-1.2, 1.3 + LIFT, 1.0], { dur: 4, dist0: 3.0, dist1: 6.2, h0: .8, h1: 1.9, a0: 8, a1: -4, fov0: 36, fov1: 44 }), 51)],
      [3.5, WIDE(.8, 2.0, 3.5, 52)],
      [3.5, MED(.7, 2.0, 3.5, 53)],
      [3, CRN(.8, 2.0, 3, 54)]]);
    return Wd;
  }

  // ================================================================ BEAT 1 (14 s, no mood): a green "rebuke" arrow flies from the bubble to the grey shield and bounces back, three times; tag "לץ"
  function beat1(dur) {
    const Wd = mkWorld({}); const S = stage(Wd); Wd.heroes = [S.fr.g, S.bu.g];
    const sh = shield(Wd, [-4.6, TOP + .72, .3]);
    const ar = arrowR(GREEN, .7, .11); ar.visible = false; Wd.add(ar);
    const rp = ring(Wd, [-3.95, TOP + .75, .55], .3, 12, 0xfff2b8, .06);
    const pl = plated(Wd, -4.9, 1.6, 2.1, 1.2, sh.g, ar);
    const tL = tag(Wd, .9, .34, 'לץ', ...TAG_NEU);
    Wd.mustSee = [{ g: pl.plate, name: 'shield with bouncing arrow', from: 0, to: 13.9, minW: .12 }];
    Wd.occ = [S.fr.g, S.bu.g]; Wd.center = [-2.3, 1.6]; Wd.fixed = [sh.g, pl.plate];
    Wd.on(t => {
      let vis = false, rs = 0, rr = .2, hit = 0;
      for (let c = 0; c < 3; c++) {
        const T0 = .6 + 3.4 * c;
        if (t >= T0 && t < T0 + 2.4) {
          vis = true; const fw = t < T0 + 1.05;
          const x = fw ? mix(-2.8, -3.55, sm(P(T0, T0 + 1, t))) : mix(-3.55, -2.8, sm(P(T0 + 1.05, T0 + 2.4, t)));
          ar.position.set(x, TOP + .78 + (fw ? 0 : .3 * Math.sin(P(T0 + 1.05, T0 + 2.4, t) * PI)), .35);
          ar.rotation.y = fw ? PI : 0;
        }
        const ip = P(T0 + 1.0, T0 + 1.7, t);
        if (ip > 0 && ip < 1) { rs = Math.sin(ip * PI); rr = .15 + .8 * ip; hit = rs; }
      }
      ar.visible = vis;
      rp.set(Math.max(.001, rs), t * 3, undefined, rr);
      sh.inn.scale.set(1 - .1 * hit, 1, 1); sh.inn.rotation.z = .06 * hit * Math.sin(t * 30);
      tL.set([-4.6, 2.5, .3], popE(P(.6, 1.4, t)));
      S.fr.f.set(t, { smile: 0, talk: 0, look: [-1, 0] });
      S.bu.set(BUB, 1);
      S.bu.f.set(t, { smile: 0, talk: talkAmt(t, 15), look: [-1, 0] });
    });
    Wd.cam = cover(-2.3, 1.9, 21, [3.5, 3.5, 3.5, 3.5], undefined, 4.4);
    return Wd;
  }

  // ================================================================ BEAT 2 (14 s, no mood): the grey loop arrow spins; the wall tile turns gold for a moment and then grey again; counter "1 -> 2" (right to left); tag "עוד הפעם"
  function beat2(dur) {
    const Wd = mkWorld({}); const S = stage(Wd); Wd.heroes = [S.fr.g, S.bu.g];
    const lp = loopArrow(Wd, [.75, TOP + .72, .1]);
    const tl = statusTile(Wd, [1.4, 2.45, -2.76]);
    const cg = new THREE.Group(); cg.position.set(2.45, 1.85, .15); Wd.add(cg);
    const d1 = texPlane(.36, .36, mkDraw('1', ...TAG_NEU), { cw: 256, ro: 9 }); d1.position.x = .5; cg.add(d1);
    const d2 = texPlane(.36, .36, mkDraw('2', ...TAG_NEU), { cw: 256, ro: 9 }); d2.position.x = -.5; cg.add(d2);
    const ca = arrowR(GREYB, .5, .07); ca.rotation.y = PI; cg.add(ca);
    const p1 = plated(Wd, .75, 1.45, 2.2, 1.0, lp.g);
    const p2 = plated(Wd, 1.4, 2.45, 1.9, .9, tl.g);
    const tA = tag(Wd, 1.3, .36, 'עוד הפעם', ...TAG_BAD);
    Wd.mustSee = [
      { g: p1.plate, name: 'loop arrow', from: 0, to: 13.9, minW: .12 },
      { g: p2.plate, name: 'wall tile', from: 0, to: 13.9, minW: .1 }];
    Wd.occ = [S.fr.g, S.bu.g]; Wd.center = [.7, 1.8]; Wd.fixed = [lp.g, cg, tl.g, p1.plate, p2.plate];
    Wd.on(t => {
      lp.sp.rotation.z = -t * 2.2;
      const gt = sm(P(1, 2, t)) * (1 - sm(P(4.4, 5.2, t)));
      tl.tile.material.color.copy(GTC).lerp(GAC, gt).lerp(GBC, gt * (.5 + .5 * Math.sin(t * 6)));
      d1.scale.setScalar(Math.max(.001, popE(P(.4, 1, t))));
      ca.scale.setScalar(Math.max(.001, popE(P(4, 4.5, t))));
      d2.scale.setScalar(Math.max(.001, popE(P(4.6, 5.3, t))));
      tA.set([2.3, 2.6, .2], popE(P(5, 5.8, t)));
      S.fr.f.set(t, { smile: 0, talk: 0, look: [1, 0] });
      S.bu.set(BUB, 1);
      S.bu.f.set(t, { smile: 0, talk: talkAmt(t, 15), look: [1, 0] });
    });
    Wd.cam = cover(.8, 2.0, 31, [3.5, 3.5, 3.5, 3.5], undefined, undefined);
    return Wd;
  }

  // ================================================================ BEAT 3 (14 s, good): the sealed letter slides along a dotted path to the building door and goes in; the door glows; the wall tile turns gold; green check + sparkles; tag "דייני העיר"
  function beat3(dur) {
    const Wd = mkWorld({}); const S = stage(Wd); Wd.heroes = [S.fr.g, S.bu.g];
    const bd = building(Wd); const lt = letter(Wd); const tl = statusTile(Wd, [1.0, 2.7, -2.76]);
    const dots = Array.from({ length: 14 }, (_, k) => { const b = ball(.05, 0x6a6a76); const u = k / 13; b.position.set(mix(.15, BX, u), TOP + .06, mix(.85, .32, u)); b.scale.setScalar(.001); Wd.add(b); return b; });
    const ck = mark3d(Wd, 'check', .6), spR = ring(Wd, [1.7, 2.0, .8], .42, 12, GOLD, .05);
    const p1 = plated(Wd, BX + .3, 1.9, 2.0, 1.7, bd.g);
    const p2 = plated(Wd, .9, 1.4, 2.2, .9, lt.g);
    dots.forEach(d => p2.pg.add(d));
    const tD = tag(Wd, 1.5, .36, 'דייני העיר', ...TAG_GREEN);
    Wd.mustSee = [
      { g: p1.plate, name: 'building', from: 0, to: 13.9, minW: .12 },
      { g: p2.plate, name: 'letter on dotted path', from: .6, to: 3.6, minW: .12 }];
    Wd.occ = [S.fr.g, S.bu.g]; Wd.center = [.9, 1.8]; Wd.fixed = [bd.g, tl.g, p1.plate, p2.plate];
    Wd.on(t => {
      bd.cset(1);
      dots.forEach((d, k) => d.scale.setScalar(Math.max(.001, popE(P(.2 + .06 * k, .5 + .06 * k, t)))));
      const u = sm(P(.8, 3.2, t)), inn = sm(P(3.2, 4.2, t));
      lt.set([mix(.15, BX, u), TOP + .3 + .05 * Math.abs(Math.sin(u * 12)), mix(.85, .32, u) - .55 * inn], (1 - inn * .88) * (t < .5 ? popE(P(.1, .5, t)) : 1) + .001, 0);
      lt.g.visible = inn < .98;
      bd.glow(sm(P(3.4, 4.2, t)) * (.75 + .25 * Math.sin(t * 5)));
      const gt = sm(P(4, 5.2, t));
      tl.tile.material.color.copy(GTC).lerp(GAC, gt).lerp(GBC, gt * (.5 + .5 * Math.sin(t * 3)));
      const cr = markSet(Wd, ck, [1.7, 2.0, .6], popE(P(4.0, 4.7, t)) * .9, .05 * Math.sin(t * 4) * (t > 4.5 ? 1 : 0));
      spR.set(Math.max(.001, popE(P(4.2, 5, t)) * (.6 + .15 * Math.sin(t * 6))) * (cr.d ? cr.d / 6 : 1), t * .5, cr.p, cr.d ? .467 * cr.s : undefined);
      tD.set([1.9, 2.5, .5], popE(P(.8, 1.6, t)));
      S.fr.f.set(t, { smile: .8 * sm(P(3.5, 5, t)), talk: 0, look: [1, 0] });
      S.bu.set(BUB, 1);
      S.bu.f.set(t, { smile: .7 * sm(P(3.5, 5, t)), talk: talkAmt(t, 15), look: [1, 0] });
    });
    Wd.cam = cover(.9, 1.9, 41, [3.5, 3.5, 3.5, 3.5], 4.2, undefined);
    return Wd;
  }

  // ================================================================ BEAT 4 (16 s, good): the dark-grey "שנאה" plaque cracks and falls flat; the golden arrow rises beside the letter; the siddur smiles; check; tag "לשם שמיים"
  function beat4(dur) {
    const Wd = mkWorld({}); const S = stage(Wd); Wd.heroes = [S.fr.g, S.bu.g];
    const pq = hatePlaque(Wd); pq.g.position.set(.7, TOP, .15);
    const lt = letter(Wd);
    const au = arrowUp(0xe0a92a, 1.2, .2); Wd.add(au);
    const ck = mark3d(Wd, 'check', .6);
    const p1 = plated(Wd, .6, 1.5, 1.5, 1.2, pq.g);
    const p2 = plated(Wd, 2.2, 1.7, 1.5, 1.6, au, lt.g);
    const tS = tag(Wd, 1.7, .38, 'לשם שמיים', ...TAG_GOLD);
    Wd.mustSee = [
      { g: p1.plate, name: 'cracked hate plaque', from: 0, to: 15.9, minW: .09 },
      { g: p2.plate, name: 'golden arrow and letter', from: 0, to: 15.9, minW: .09 }];
    Wd.occ = [S.fr.g, S.bu.g]; Wd.center = [.7, 1.8]; Wd.fixed = [pq.g, au, lt.g, p1.plate, p2.plate];
    Wd.on(t => {
      const fall = sm(P(1.6, 2.8, t));
      pq.fall(fall, t < 1.6 ? Math.sin(t * 40) * sm(P(.6, 1.2, t)) : 0);
      lt.set([1.85, TOP + .3, .55], 1, 0);
      const gr = .25 + .75 * sm(P(2.8, 6.5, t)), bob = .05 * Math.sin(t * 3) * sm(P(5, 6, t));
      au.scale.setScalar(gr); au.position.set(2.65, TOP + .15 + .6 * gr + bob, .3);
      const cr = markSet(Wd, ck, [3.1, 2.0, .6], popE(P(4.2, 5.0, t)) * .9, .05 * Math.sin(t * 4) * (t > 4.8 ? 1 : 0));
      tS.set([1.2, 2.4, .5], popE(P(.8, 1.6, t)));
      S.fr.f.set(t, { smile: sm(P(3, 4.5, t)), talk: 0, look: [1, .2] });
      S.bu.set(BUB, 1);
      S.bu.f.set(t, { smile: .6 * sm(P(3, 4.5, t)), talk: talkAmt(t, 15), look: [1, 0] });
    });
    Wd.cam = cover(1.0, 1.9, 51, [4, 4, 4, 4], 4.4, undefined);
    return Wd;
  }

  // ================================================================ BEAT 5 (14 s, no mood): the public windows (left) light up, then the wine-red curtain closes over the building door; the windows go dark; tag "בהצנע"
  function beat5(dur) {
    const Wd = mkWorld({}); const S = stage(Wd); Wd.heroes = [S.fr.g, S.bu.g];
    const bd = building(Wd); const wn = windows(Wd, -1.7, 2.3);
    const p1 = plated(Wd, -1.7, 2.3, 3.4, .8, wn.g);
    const p2 = plated(Wd, BX + .3, 1.9, 2.0, 1.7, bd.g);
    const tH = tag(Wd, 1.2, .36, 'בהצנע', ...TAG_NEU);
    Wd.mustSee = [
      { g: p1.plate, name: 'window row', from: 0, to: 13.9, minW: .12 },
      { g: p2.plate, name: 'curtain on building', from: 0, to: 13.9, minW: .12 }];
    Wd.occ = [S.fr.g, S.bu.g]; Wd.center = [.7, 1.8]; Wd.fixed = [bd.g, wn.g, p1.plate, p2.plate];
    Wd.on(t => {
      wn.set(sm(P(.6, 1.4, t)) * (1 - sm(P(5.4, 6.4, t))));
      bd.cset(1 - sm(P(3, 5, t)));
      bd.halves.forEach((h, k) => { h.rotation.z = .02 * Math.sin(t * 2 + k) * sm(P(5, 6, t)); });
      bd.glow(.2 * (1 - sm(P(3, 5, t))));
      tH.set([1.4, 2.7, .3], popE(P(.6, 1.4, t)));
      S.fr.f.set(t, { smile: 0, talk: 0, look: [1, 0] });
      S.bu.set(BUB, 1);
      S.bu.f.set(t, { smile: 0, talk: talkAmt(t, 15), look: [-.5, .4] });
    });
    Wd.cam = cover(.7, 1.9, 61, [3.5, 3.5, 3.5, 3.5], undefined, undefined);
    return Wd;
  }

  // ================================================================ BEAT 6 (14 s, bad): two eye icons on the wall (1 right, 2 left): the letter may go; the left eye fades away, a red barrier drops in front of the letter, it turns grey; red cross + shock; label "עד אחד"
  function beat6(dur) {
    const Wd = mkWorld({}); const S = stage(Wd); Wd.heroes = [S.fr.g, S.bu.g];
    const bd = building(Wd); const eR = eyeIcon(Wd, '1'), eL = eyeIcon(Wd, '2'); const lt = letter(Wd); const br = barrier(Wd);
    const dots = Array.from({ length: 9 }, (_, k) => { const b = ball(.05, GREEN); b.position.set(mix(.4, 1.5, k / 8), TOP + .06, .3); b.scale.setScalar(.001); Wd.add(b); return b; });
    const ck = mark3d(Wd, 'cross', .6), sk = shock(Wd, 0xff7a7a);
    const p1 = plated(Wd, 1.0, 1.5, 1.7, 1.2, br.g, lt.g);
    dots.forEach(d => p1.pg.add(d));
    const tC = tag(Wd, 1.1, .34, 'עד אחד', ...TAG_BAD);
    Wd.mustSee = [{ g: eR.g, name: 'right eye 1', from: 0, to: 13.9, minW: .075 }, { g: eL.g, name: 'left eye 2', from: 0, to: 2.1, minW: .075 }, { g: p1.plate, name: 'letter and barrier', from: 0, to: 13.9, minW: .12 }];
    Wd.occ = [S.fr.g, S.bu.g]; Wd.center = [.8, 1.8]; Wd.fixed = [bd.g, br.g, lt.g, p1.plate];
    Wd.on(t => {
      bd.cset(1);
      dots.forEach((d, k) => { d.scale.setScalar(Math.max(.001, popE(P(.3 + .08 * k, .6 + .08 * k, t)))); d.material.color.copy(new THREE.Color(GREEN)).lerp(GREYC, sm(P(4, 4.6, t))); });
      const lx = mix(.25, .7, sm(P(1, 2, t))) + .35 * sm(P(3.3, 4.2, t)) - .05 * sm(P(4.3, 4.6, t));
      lt.set([lx, TOP + .3, .3], 1.0, 0); lt.grey(sm(P(4, 4.6, t)));
      const bdp = P(3.5, 4.1, t), bnc = bdp < 1 ? 1 - bdp : Math.max(0, .12 * Math.sin((t - 4.1) * 9) * Math.exp(-(t - 4.1) * 3));
      br.g.position.set(1.95, TOP + 2.2 * bnc * (bdp < 1 ? 1 : 0) + (bdp >= 1 ? bnc : 0), .45);
      br.g.visible = bdp > 0;
      const cr = markSet(Wd, ck, [.1, 2.0, 1.0], popE(P(4.1, 4.7, t)) * .9, .05 * Math.sin(t * 4) * (t > 4.5 ? 1 : 0));
      sk.set([cr.p[0], cr.p[1], cr.p[2] - .2], P(4.1, 4.7, t), 1.4);
      tC.set(Wd.camObj ? belowOf(Wd, cr.p, .31 * cr.s + .2) : [.1, 1.6, 1.0], popE(P(4.4, 5.0, t)));
      eR.set([2.3, 2.7, -2.8], 1.0, 1);
      eL.set([1.0, 2.7, -2.8], 1.0, 1 - sm(P(2.2, 2.8, t)));
      S.fr.f.set(t, { smile: -.4 * sm(P(3.5, 4.5, t)), talk: 0, surprise: sm(P(4.3, 4.9, t)), look: [1, 0] });
      S.bu.set(BUB, 1);
      S.bu.f.set(t, { smile: -.5 * sm(P(3.5, 4.5, t)), talk: talkAmt(t, 15), look: [1, 0] });
    });
    Wd.cam = cover(.8, 1.9, 71, [3.5, 3.5, 3.5, 3.5], 4.3, undefined);
    return Wd;
  }

  // ================================================================ ANSWER (20 s): slow crane; siddur and bubble smiling; the building with the curtain closed; the two eye icons on the wall; NO red cross
  function answer(dur) {
    const Wd = mkWorld({}); const S = stage(Wd); Wd.heroes = [S.fr.g, S.bu.g]; Wd.mustSee = [];
    const bd = building(Wd); bd.g.position.x = 1.7;
    const eR = eyeIcon(Wd, '1'), eL = eyeIcon(Wd, '2');
    Wd.occ = [S.fr.g, S.bu.g]; Wd.center = [0, 1.6]; Wd.ansD = 6.4; Wd.fixed = [bd.g];
    Wd.on(t => {
      eR.set([.2, 2.7, -2.8], 1, 1); eL.set([-1.1, 2.7, -2.8], 1, 1);
      bd.cset(0); bd.glow(.1 * (.5 + .5 * Math.sin(t * 2)));
      S.fr.f.set(t, { smile: .9, talk: 0, look: [1, 0] });
      S.bu.set(BUB, 1);
      S.bu.f.set(t, { smile: .6, talk: 0, look: [1, 0] });
    });
    Wd.camAns = cuts([[20, HH(crane([0, 1.6, -1.0], { dur: 20, dist0: 5.2, dist1: 4.8, h0: 1.0, h1: 2.2, a0: 6, a1: -6, fov0: 44, fov1: 42, ease: 'out' }), 25)]]);
    return Wd;
  }

  return { hook, scenes: [beat1, beat2, beat3, beat4, beat5, beat6], answer };
};

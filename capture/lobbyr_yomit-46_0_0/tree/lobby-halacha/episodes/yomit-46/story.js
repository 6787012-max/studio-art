// yomit-46 story (19/12/2026): a minyan in a far place - within 18 minutes he must go. Storyboard A in storyboards_v47.md. Built from yomit-45 (frame fit, tags, plaques, wall-material plates).
// NO people. Heroes: a brown SIDDUR standing upright (face on its cover) and a low wide DIGITAL CLOCK lying on the counter (face on its front, lit minutes strip above the face). Side by side, nothing on top of them. Function of local time only.
// (frame fit: labels and marks fitted to the live camera)


window.STORY = function (K) {
  const { THREE, box, cyl, ball, mkWorld, cuts, pullOut, pushIn, orbitShot, crane, handheld, punch, face, talkAmt,
          mark3d, shock, popE, ease, prog, clamp, lerp, texPlane, bill, fitText, FONT } = K;
  const HH = (c, sd) => handheld(c, .03, sd);
  const sm = ease.sm, P = (a, b, t) => prog(t, a, b), PI = Math.PI;
  const FB = { talk: 0, smile: .6, look: [0, 0], surprise: 0, open: 1 };
  const F = (f, t, o) => f.set(t, Object.assign({}, FB, o));
  const V = (fn, tg, dur, d, h, a, f, sd, pn) => {
    let c = fn(tg, { dur, dist0: d[0], dist1: d[1], h0: h[0], h1: h[1], a0: a[0], a1: a[1], fov0: f[0], fov1: f[1] });
    if (pn) c = punch(c, pn);
    return HH(c, sd);
  };


  // ---------------------------------------------------------------- frame fit (copied from yomit-44): labels and marks are slid along the camera ray into the safe frame
  const FX = .80, FYL = -.33, FYH = .60;
  const _v = new THREE.Vector3(), _q = new THREE.Quaternion(), _b = new THREE.Box3();
  function objRect(cam, o) {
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
    if (tgtH) se = s / .9 * tgtH * d * tn / h;
    se *= Math.min(1, maxW / (w * se / (d * tn * asp)), maxH / (h * se / (d * tn)));
    const hw0 = w * se / 2 / (d * tn * asp), hh0 = (h + (up || 0)) * se / 2 / (d * tn);
    const sh0 = (up || 0) * se / 2 / (d * tn);
    const rects = (Wd.slots ||= []).slice();
    for (const o of Wd.heroes || []) { if (isVis(o)) { const r = objRect(cam, o); if (r) rects.push(r); } }
    for (const o of Wd.fixed || []) { if (isVis(o)) { const r = objRect(cam, o); if (r) rects.push(r); } }
    let bx = 0, by = 0, hw = hw0, hh = hh0, found = false, shf = 0;
    for (const f of [1, .85, .72]) {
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
    Wd.slots.push({ x0: bx - hw, x1: bx + hw, y0: by - hh, y1: by + hh });
    const dd = Math.min(d, 3.2);
    by -= shf;
    _v.set(bx * dd * tn * asp, by * dd * tn, -dd).applyQuaternion(cam.quaternion).add(cam.position);
    return { p: [_v.x, _v.y, _v.z], s: se * dd / d, d: dd, tn };
  }
  function pinMark(Wd, mk, nx, ny, k) {                            // fixed screen place, so the mark never jumps between spots
    const cam = Wd.camObj; if (k <= .01 || !cam) { mk.set([0, 1.5, -1.2], 0, 0); return; }
    const tn = Math.tan(cam.fov * PI / 360), asp = cam.aspect || 16 / 9, d = 3.2;
    (Wd.slots ||= []).push({ x0: nx - .09, x1: nx + .09, y0: ny - .15, y1: ny + .15 });
    _v.set(nx * d * tn * asp, ny * d * tn, -d).applyQuaternion(cam.quaternion).add(cam.position);
    const p = [_v.x, _v.y, _v.z]; mk.set(p, k * .26 * d * tn / .62, 0); return p;
  }

  // ---------------------------------------------------------------- tags (every tag is fitted into the frame by placeFit)
  function bb(Wd, w, h, draw, cw) {
    const m = texPlane(w, h, draw, { cw: cw || 512, ro: 9 }), g = new THREE.Group(), inner = new THREE.Group();
    inner.add(m); g.add(inner); g.visible = false; Wd.add(g); bill(Wd, g);
    return { g, m, set(pos, s, rz, a) { g.visible = s > .01 && (a === undefined || a > .01); if (!g.visible) return;
      let p = pos, se = s * .8; if (Wd.camObj) { const r = placeFit(Wd, pos, w, h, s * .8, .6, .3, 0, 0); p = r.p; se = r.s; }
      g.position.set(p[0], p[1], p[2]); inner.scale.setScalar(se); inner.rotation.z = rz || 0; m.material.opacity = a === undefined ? 1 : a; } };
  }
  const drawTag = (text, bg, fg, border) => (c, W2, H) => {
    c.fillStyle = bg; c.beginPath(); c.roundRect(W2 * .03, H * .06, W2 * .94, H * .88, H * .3); c.fill();
    c.lineWidth = H * .07; c.strokeStyle = border; c.stroke();
    c.direction = 'rtl'; c.textAlign = 'center'; c.textBaseline = 'middle';
    const f = fitText(c, text, { maxW: W2 * .86, maxLines: 1, max: H * .62, min: H * .2, lh: 1.1 });
    c.font = `700 ${f.size}px ${FONT}`; c.fillStyle = fg; c.fillText(f.lines[0] || '', W2 / 2, H * .54);
  };
  const T2 = (Wd, w, text, pal, h) => bb(Wd, w, h || .3, drawTag(text, pal[0], pal[1], pal[2]));

  // ---------------------------------------------------------------- small helpers
  let WALLMAT = null;   // the back wall's own material: every backing plate shares it, so it is lit exactly like the wall
  const plate = (parent, w, h, p) => {
    const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), WALLMAT);
    m.position.set(p[0], p[1], p[2]); parent.add(m); return m;
  };
  const WZ = -2.285;                       // wall plates sit 0.015 in front of the wall face (-2.3)
  const BKS = 1.05, Y0 = .65, TY = 1.45;
  const CLR_FLOOR = 0xa9784a, WALLC = 0xeed9b5;
  const GREENP = ['#e4f8e6', '#1f6a2a', '#3f9a4a'];
  const AMBP = ['#fff1d6', '#6a3b12', '#c98a2b'];
  const C_AMB = 0xd9a21c, C_GOLD = 0xe0a81c, C_DIM = 0x8d929c, C_SEF = 0x2f9e57;
  const L = (a, b, k) => a + (b - a) * k;
  const cl = (x, a, b) => Math.max(a, Math.min(b, x));
  const mkG = (par, p) => { const g = new THREE.Group(); g.position.set(p[0], p[1], p[2]); par.add(g); return g; };
  const bx = (par, w, h, d, col, p) => { const m = box(w, h, d, col); m.position.set(p[0], p[1], p[2]); par.add(m); return m; };
  const cy = (par, r0, r1, h, col, p) => { const m = cyl(r0, r1, h, col); m.position.set(p[0], p[1], p[2]); par.add(m); return m; };
  const flat = (pts, col) => {
    const sh = new THREE.Shape(); pts.forEach(([x, y], i) => i ? sh.lineTo(x, y) : sh.moveTo(x, y));
    return new THREE.Mesh(new THREE.ShapeGeometry(sh), new THREE.MeshBasicMaterial({ color: col, side: THREE.DoubleSide }));
  };
  const flatAt = (par, pts, col, z) => { const m = flat(pts, col); m.position.z = z; par.add(m); return m; };
  const face2 = (par, w, h, col, p) => { const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshBasicMaterial({ color: col, side: THREE.DoubleSide })); m.position.set(p[0], p[1], p[2]); par.add(m); return m; };
  const disc = (par, r, col, p) => {
    const m = new THREE.Mesh(new THREE.CircleGeometry(r, 28), new THREE.MeshBasicMaterial({ color: col, side: THREE.DoubleSide }));
    m.position.set(p[0], p[1], p[2]); par.add(m); return m;
  };
  const noShadow = m => { m.g.traverse(o => { o.castShadow = false; }); return m; };
  const lerpC = (a, b, k) => new THREE.Color(a).lerp(new THREE.Color(b), Math.max(0, Math.min(1, k)));
  const word = (par, w, h, txt, col, p) => {                      // one word per plane
    const m = texPlane(w, h, (c, W2, H) => {
      c.direction = 'rtl'; c.textAlign = 'center'; c.textBaseline = 'middle';
      const f = fitText(c, txt, { maxW: W2 * .9, maxLines: 1, max: H * .8, min: H * .2, lh: 1.1 });
      c.font = `700 ${f.size}px ${FONT}`; c.fillStyle = col; c.fillText(f.lines[0] || '', W2 / 2, H * .54);
    }, { cw: 512 });
    m.position.set(p[0], p[1], p[2]); par.add(m); return m;
  };
  // a flat speech bubble (no face): outline, fill and tail drawn on one plane; every word is its own plane
  function makeBubble(par, p, w, h, words, bg, line, tail) {
    const g = mkG(par, p);
    const m = texPlane(w, h, (c, W2, H) => {
      c.fillStyle = bg; c.strokeStyle = line; c.lineWidth = H * .05; c.lineJoin = 'round';
      c.beginPath(); c.roundRect(W2 * .04, H * .05, W2 * .92, H * .68, H * .25); c.fill(); c.stroke();
      const tx = tail > 0 ? .72 : .28;
      c.beginPath(); c.moveTo(W2 * (tx - .08), H * .71); c.lineTo(W2 * (tx + .07 * tail), H * .96); c.lineTo(W2 * (tx + .08), H * .71); c.fill();
      c.beginPath(); c.moveTo(W2 * (tx - .08), H * .73); c.lineTo(W2 * (tx + .07 * tail), H * .96); c.lineTo(W2 * (tx + .08), H * .73); c.stroke();
    }, { cw: 512, ro: 5 });
    g.add(m);
    const n = words.length, ww = w * (n > 1 ? .4 : .66);
    words.forEach((s, i) => word(g, ww, h * .44, s, '#2b2b2b', [n > 1 ? (i ? -.21 : .21) * w : 0, h * .11, .012 + i * .001]));
    return g;
  }
  const camA = (s0, D, tx, ty, ds) => {
    ds = ds || [[6.2, 5.8], [5.8, 5.6], [5.6, 5.6], [5.6, 6.2]];
    return cuts([
      [D[0], V(orbitShot, [tx, ty, -1.4], D[0], ds[0], [.5, .4], [-8, 5], [42, 42], s0)],
      [D[1], V(pushIn, [tx + .1, ty + .05, -1.5], D[1], ds[1], [.4, .35], [5, -4], [42, 40], s0 + 1, [1.2])],
      [D[2], V(orbitShot, [tx - .1, ty, -1.4], D[2], ds[2], [.35, .55], [-5, 7], [40, 41], s0 + 2)],
      [D[3], V(pullOut, [tx, ty, -1.4], D[3], ds[3], [.55, .45], [6, -4], [41, 42], s0 + 3)]]);
  };
  const pulse = (t, a, b, s) => popE(P(a, b, t)) * (1 + .05 * Math.sin(t * 3 + (s || 0)));

  // ================================================================ heroes
  // the SIDDUR: stands upright on its bottom edge; the face is on the front cover (cover hinged at the spine side so it can swing); the word "סידור" is on the cover above the face
  function siddur(Wd, pos, seed, bs) {
    const cov = 0x7b4b27, edge = 0x4d2c14;
    const g = mkG(Wd, pos); g.scale.setScalar(bs || BKS);
    bx(g, .74, .94, .12, 0xf3ead2, [0, .5, 0]);
    bx(g, .8, 1.0, .04, edge, [0, .5, -.08]);
    bx(g, .07, 1.0, .2, edge, [.385, .5, 0]);
    const hinge = mkG(g, [.4, 0, .09]);
    bx(hinge, .8, 1.0, .035, cov, [-.4, .5, 0]);
    bx(hinge, .66, .045, .012, 0xe0b34a, [-.4, .9, .022]);
    bx(hinge, .66, .045, .012, 0xe0b34a, [-.4, .1, .022]);
    bx(hinge, .045, .62, .012, 0xe0b34a, [-.7, .5, .022]);
    bx(hinge, .045, .62, .012, 0xe0b34a, [-.1, .5, .022]);
    word(hinge, .46, .15, 'סידור', '#ffe9a8', [-.4, .8, .03]);
    const f = face(Wd, { w: .5, parent: hinge, pos: [-.4, .5, .032], seed });
    const lv = [];
    for (let i = 0; i < 3; i++) {                                  // pages fanning out on the spine side (never in front of the face)
      const l = mkG(g, [.43, .5, .02 + i * .012]); bx(l, .5, .84, .008, 0xfff8e4, [.25, 0, 0]); l.visible = false; lv.push(l);
    }
    return { g, hinge, f, flip(t, k) { lv.forEach((l, i) => { const u = (((t * .6 + i / 3) % 1) + 1) % 1; l.visible = k > .01 && u > .04 && u < .96; l.rotation.y = -PI * .5 * sm(u); }); } };
  }
  // the DIGITAL CLOCK lying low on the counter: a wide box, a lit minutes strip ABOVE the face, the face on its front (+z)
  function clockHero(Wd, pos, sc, seed, tall) {
    const g = mkG(Wd, pos); g.scale.setScalar(sc);
    const BODY = 0x9db8d6, TOP = 0x6f8aab;
    const H = tall ? .86 : .62, E = H - .62;
    bx(g, 1.3, H, .5, BODY, [0, H / 2, 0]);
    bx(g, 1.34, .06, .54, TOP, [0, H + .03, 0]);
    bx(g, .06, .16, .14, TOP, [.68, .34 + E / 2, 0]); bx(g, .06, .16, .14, TOP, [-.68, .34 + E / 2, 0]);
    bx(g, 1.08, .24, .012, 0x2c3340, [0, .5 + E, .254]);
    const strip = bx(g, 1.0, .18, .012, 0x13241a, [0, .5 + E, .262]);
    const nums = [];
    for (let m = 0; m <= 24; m++) { const w = word(g, .62, .17, String(m), '#7dffb0', [0, .5 + E, .274]); w.visible = false; nums.push(w); }
    const f = face(Wd, { w: .42, parent: g, pos: [0, .2 + E * 1.0, .262], seed });
    let cur = -1;
    return { g, f, setMin(m, warn, off) {
      const i = cl(Math.floor(m), 0, 24);
      if (i !== cur) { if (cur >= 0) nums[cur].visible = false; cur = i; }
      nums[cur].visible = !off;
      strip.material.color.copy(lerpC(0x13241a, 0x4a4f58, warn || 0)); } };
  }

  // ---------------------------------------------------------------- the room: wall, counter, cloth, the two heroes (siddur right, clock left)
  function room(Wd, o) {
    o = o || {}; const y0 = o.y === undefined ? Y0 : o.y, hy = y0 + .03;
    const sx = o.sx === undefined ? 1.35 : o.sx, gx = o.gx === undefined ? -1.6 : o.gx, ls = o.ls || 1.1, bs = o.bs || .9;
    Wd.on((t, cam) => { Wd.camObj = cam; Wd.slots = []; });
    const back = box(18, 6.4, .2, WALLC); back.position.set(0, 2.5, -2.4); Wd.add(back); WALLMAT = back.material;
    const floor = box(18, .1, 10, CLR_FLOOR); floor.position.set(0, -.05, -1.2); Wd.add(floor);
    const rs = box(9.6, y0, 2.1, 0xb98a5a); rs.position.set(0, y0 / 2, -1.3); Wd.add(rs);
    const cloth = box(8.8, .03, 1.8, 0x3b2f45); cloth.position.set(0, y0 + .015, -1.25); Wd.add(cloth);
    const sid = siddur(Wd, [sx, hy, -1.25], 31, bs);
    const clk = clockHero(Wd, [gx, hy, -1.25], ls, 33, o.tall !== false);
    Wd.heroes = [sid.g, clk.g]; Wd.fixed = [];
    return { sid, clk, hy, y0 };
  }
  const eyes = (Y, t, a, b) => { F(Y.sid.f, t, a); F(Y.clk.f, t, b); };
  const sway = (Y, t, k) => { k = k === undefined ? 1 : k; Y.sid.g.rotation.y = .05 * k * Math.sin(t * 1.4); Y.clk.g.rotation.y = .05 * k * Math.sin(t * 1.5 + 1); };

  // ---------------------------------------------------------------- a plaque: wall-material plate first, dark border, coloured panel; every word on its own plane (words = [[text, width, x]])
  function makePlaq(Wd, p, words, col, o) {
    o = o || {}; const W = o.w || 1.5, g = o.par ? mkG(o.par, p) : mkG(Wd, [p[0], p[1], WZ]);
    plate(g, W, .62, [0, 0, 0]);
    const bd = face2(g, W - .1, .52, 0x4a3320, [0, 0, .006]), pn = face2(g, W - .18, .44, C_DIM, [0, 0, .01]);
    const tx = words.map((w, i) => word(g, w[1], .32, w[0], '#ffffff', [w[2], 0, .02 + i * .001]));
    return { g, set(k, t, fk) { if (fk === undefined) fk = k;
      bd.material.color.copy(lerpC(0x4a3320, col, fk * (.6 + .4 * Math.abs(Math.sin(t * 4))))); pn.material.color.copy(lerpC(C_DIM, col, k));
      tx.forEach(m => m.scale.setScalar(1 + .05 * k * Math.sin(t * 4))); } };
  }

  // ---------------------------------------------------------------- the MAP: a flat house on the RIGHT, a flat synagogue (with the plaque "מניין") on the LEFT, a flat dotted road, a small gold dot = the traveller
  function makeMap(Wd, p, sc) {
    const g = mkG(Wd, [p[0], p[1], WZ]); g.scale.setScalar(sc);
    plate(g, 3.8, 1.3, [0, 0, 0]);
    face2(g, 3.7, 1.2, 0x4a3320, [0, 0, .004]); face2(g, 3.6, 1.1, 0xf2e6c8, [0, 0, .008]);
    face2(g, 3.3, .04, 0xb9a37a, [0, -.42, .012]);
    const hs = mkG(g, [1.45, -.14, .014]);                         // the house
    face2(hs, .8, .56, 0x4a3320, [0, 0, 0]); face2(hs, .72, .48, 0xe9c98c, [0, 0, .004]);
    flatAt(hs, [[-.5, .27], [0, .64], [.5, .27]], 0x4a3320, .002); flatAt(hs, [[-.42, .29], [0, .56], [.42, .29]], 0xb5502e, .006);
    face2(hs, .16, .3, 0x6b4a2a, [0, -.09, .008]); face2(hs, .17, .17, 0xbfe3f2, [.25, .04, .008]); face2(hs, .17, .17, 0xbfe3f2, [-.25, .04, .008]);
    const sy = mkG(g, [-.8, -.12, .014]);                          // the synagogue
    face2(sy, 1.14, .62, 0x4a3320, [0, 0, 0]); face2(sy, 1.06, .54, 0xdbe6f2, [0, 0, .004]);
    flatAt(sy, [[-.62, .31], [0, .7], [.62, .31]], 0x4a3320, .002); flatAt(sy, [[-.54, .33], [0, .62], [.54, .33]], 0x5a7fb0, .006);
    face2(sy, .2, .22, 0x4a3320, [0, -.15, .008]); disc(sy, .1, 0x4a3320, [0, -.04, .008]);
    [-1, 1].forEach(sd => face2(sy, .13, .15, 0xbfe3f2, [sd * .38, -.1, .008]));
    face2(sy, .92, .17, 0x4a3320, [0, .18, .008]); face2(sy, .86, .13, C_GOLD, [0, .18, .012]);
    word(sy, .7, .15, 'מניין', '#3a2a18', [0, .18, .02]);
    const N = 12, dots = [];
    for (let i = 0; i < N; i++) dots.push(disc(g, .04, 0x6b4a2a, [0, -.34, .016]));
    const trav = mkG(g, [0, -.34, .03]); disc(trav, .13, 0x4a3320, [0, 0, 0]); disc(trav, .1, C_GOLD, [0, 0, .004]);
    return { g, set(far, u, k) {
      g.visible = k > .01; g.scale.setScalar(Math.max(.001, k * sc));
      const sx = L(-.55, -1.15, cl(far, 0, 1)); sy.position.x = sx;
      const x0 = .99, x1 = sx + .64;
      dots.forEach((d, i) => { d.position.x = L(x0, x1, i / (N - 1)); });
      trav.position.x = L(x0 + .05, sx, cl(u, 0, 1)); trav.position.y = -.34 + .018 * Math.sin(u * 60); } };
  }

  // ---------------------------------------------------------------- the TIMELINE: a flat bar that fills from the RIGHT (0) to the left; a gold tick "18"; the zone after 18 is grey
  function makeTimeline(Wd, p, sc, lab) {
    const g = mkG(Wd, [p[0], p[1], WZ]); g.scale.setScalar(sc);
    plate(g, 3.8, 1.0, [0, 0, 0]);
    face2(g, 3.7, .9, 0x4a3320, [0, 0, .004]); face2(g, 3.6, .8, 0xf2e6c8, [0, 0, .008]);
    face2(g, 3.44, .34, 0x4a3320, [0, -.08, .012]); face2(g, 3.4, .3, 0xf6edd2, [0, -.08, .014]);
    face2(g, .85, .3, 0xaab0ba, [-1.275, -.08, .016]);
    const fill = mkG(g, [1.7, -.08, .02]); face2(fill, 3.4, .24, C_GOLD, [-1.7, 0, 0]);
    const tg = mkG(g, [-.85, -.08, .028]); face2(tg, .09, .5, 0x4a3320, [0, 0, 0]); face2(tg, .045, .44, 0xffd54a, [0, 0, .004]);
    word(g, .36, .22, '18', '#3a2a18', [-.85, .31, .03]);
    const lb = lab ? word(g, .34, .2, lab, '#3a2a18', [0, .31, .03]) : null;
    return { g, set(m, k, t) {
      g.visible = k > .01; g.scale.setScalar(Math.max(.001, k * sc));
      fill.scale.x = Math.max(.001, m / 24); tg.scale.x = 1 + .25 * Math.sin(t * 5);
      if (lb) { lb.visible = m > 1.5; lb.position.x = 1.7 - m * (3.4 / 24); } } };
  }

  // ---------------------------------------------------------------- the STOPWATCH: a flat dial with ticks and a sweeping hand
  function makeStopwatch(Wd, p, sc) {
    const g = mkG(Wd, [p[0], p[1], WZ]); g.scale.setScalar(sc);
    plate(g, 1.5, 1.5, [0, 0, 0]);
    face2(g, 1.4, 1.4, 0x4a3320, [0, 0, .004]); face2(g, 1.32, 1.32, 0xf2e6c8, [0, 0, .008]);
    face2(g, .22, .1, 0x4a3320, [0, .64, .012]);
    disc(g, .6, 0x4a3320, [0, -.06, .012]); disc(g, .54, 0xfffaf0, [0, -.06, .016]);
    for (let i = 0; i < 12; i++) { const tk = mkG(g, [0, -.06, .02]); tk.rotation.z = i * PI / 6; face2(tk, .04, i % 3 ? .08 : .15, 0x4a3320, [0, .46, 0]); }
    const hand = mkG(g, [0, -.06, .024]); face2(hand, .05, .44, 0xc2410c, [0, .18, 0]); disc(hand, .06, 0x4a3320, [0, 0, .004]);
    return { g, set(k, a) { g.visible = k > .01; g.scale.setScalar(Math.max(.001, k * sc)); hand.rotation.z = a; } };
  }

  // ---------------------------------------------------------------- a mode plate (same size for both): a dotted walking line + plaque "הליכה", or a flat side-profile CAR (empty windows) + plaque "נסיעה"
  function makeModePlate(Wd, p, sc, kind, wd) {
    const g = mkG(Wd, [p[0], p[1], WZ]); g.scale.setScalar(sc);
    plate(g, 2.4, 1.5, [0, 0, 0]);
    face2(g, 2.3, 1.4, 0x4a3320, [0, 0, .004]); face2(g, 2.2, 1.3, 0xf2e6c8, [0, 0, .008]);
    const pq = makePlaq(Wd, [0, -.5, .02], [[wd, .9, 0]], C_AMB, { w: 1.3, par: g }); pq.g.scale.setScalar(.75);
    let upd;
    if (kind === 'walk') {
      const M = 11, pathY = x => .27 + .14 * Math.sin(x * 3.4);
      for (let i = 0; i < M; i++) { const x = .85 - 1.7 * i / (M - 1); disc(g, .05, 0x6b4a2a, [x, pathY(x), .014]); }
      face2(g, .06, .32, 0x4a3320, [.98, .27, .014]); face2(g, .06, .32, 0x4a3320, [-.98, .27, .014]);
      const tr = mkG(g, [0, 0, .03]); disc(tr, .13, 0x4a3320, [0, 0, 0]); disc(tr, .1, C_GOLD, [0, 0, .004]);
      upd = t => { const u = (t * .16) % 1, x = L(.85, -.85, u); tr.position.set(x, pathY(x), 0); };
    } else {
      const cg = mkG(g, [0, .3, .014]); cg.scale.set(-.9, .9, 1);
      const pts = [[-.75, -.1], [.75, -.1], [.75, .1], [.45, .14], [.28, .38], [-.3, .38], [-.45, .14], [-.75, .1]];
      const ol = flatAt(cg, pts, 0x4a3320, 0); ol.scale.set(1.06, 1.12, 1); ol.position.y = -.02;
      flatAt(cg, pts, 0x3f78c8, .004);
      flatAt(cg, [[-.3, .16], [-.02, .16], [-.02, .34], [-.2, .34]], 0xbfe3f2, .008);
      flatAt(cg, [[.04, .16], [.32, .16], [.2, .34], [.04, .34]], 0xbfe3f2, .008);
      disc(cg, .05, 0xffd54a, [.7, .0, .008]);
      const sp = [];
      [-.45, .45].forEach(x => {
        disc(cg, .19, 0x4a3320, [x, -.1, .012]); disc(cg, .05, 0xdfe3ea, [x, -.1, .016]);
      });
      const st = [.14, .02, -.08].map(y => face2(cg, .2, .035, 0x6b4a2a, [-.9, y, .008]));
      upd = t => { cg.position.y = .3 + .012 * Math.sin(t * 9); st.forEach((m, i) => { m.position.x = -.82 - ((t * .8 + i / 3) % 1) * .28; }); };
    }
    return { g, pq, set(k, t) { g.visible = k > .01; g.scale.setScalar(Math.max(.001, k * sc)); upd(t); } };
  }

  // ================================================================ HOOK 0-14: close-up on the siddur, pull out to both heroes and the map; "?"
  function hook(dur) {
    const Wd = mkWorld({}); const Y = room(Wd, { y: .8, bs: 1.05, tall: false });
    const mp = makeMap(Wd, [0, 1.6], .38);
    const Q = makeBubble(Wd, [2.55, 1.75, -1.5], .66, .54, ['?'], '#ffffff', '#2f6ad0', -1);
    Wd.on(t => {
      mp.set(.25 + .6 * sm(P(5, 12, t)), (t * .1) % 1, popE(P(3.0, 3.8, t)));
      const k = popE(P(4.5, 5.3, t)); Q.visible = k > .01; Q.scale.setScalar(Math.max(.001, k * (1 + .06 * Math.sin(t * 4))));
      sway(Y, t);
      Y.clk.setMin((t * 1.3) % 19, 0, t < 1.0);
      eyes(Y, t, { smile: -.2, look: [t < 5 ? -.3 : -.8, .3], talk: t > 1 && t < 9 ? .65 * talkAmt(t, 61) : 0 }, { smile: -.3, look: [.8, .3], talk: t > 9 ? .65 * talkAmt(t, 62) : 0 });
    });
    Wd.fixed.push(mp.g, Q);
    Wd.occ = []; Wd.center = [0, .8]; Wd.noQ = true;
    Wd.mustSee = [{ g: Q, name: 'hook-q', from: 5.5, to: 14, minW: .05 }, { g: mp.g, name: 'hook-map', from: 4.0, to: 14, minW: .1 }];
    Wd.cam = cuts([
      [1.0, V(pullOut, [1.35, 1.3, -1.25], 1.0, [2.2, 2.9], [.15, .25], [6, -2], [36, 38], 41)],
      [2.5, V(orbitShot, [-.2, .8, -1.5], 2.5, [5.4, 5.8], [.25, .35], [-5, 4], [40, 42], 42)],
      [3.5, V(pushIn, [-.2, .8, -1.5], 3.5, [6.1, 5.8], [.4, .35], [4, -4], [42, 40], 43, [1.8])],
      [3.5, V(orbitShot, [-.1, .8, -1.4], 3.5, [5.8, 5.7], [.35, .5], [-5, 6], [40, 41], 44)],
      [3.5, V(pullOut, [-.1, .8, -1.4], 3.5, [5.7, 6.4], [.5, .45], [-4, 4], [41, 42], 45)]]);
    Wd.heroes = [Y.sid.g, Y.clk.g];
    return Wd;
  }

  // ================================================================ BEAT 1 (14): the road on the map stretches longer - the synagogue slides left; the clock counts up
  function s1(dur) {
    const Wd = mkWorld({}); const Y = room(Wd);
    const mp = makeMap(Wd, [-.1, 2.3], .8);
    const T1 = T2(Wd, .7, 'מניין', AMBP, .3), T2b = T2(Wd, .7, 'רחוק', AMBP, .3);
    Wd.on(t => {
      mp.set(.05 + .95 * sm(P(1.5, 8, t)), ((Math.max(0, t - 1.5) * .12) % 1), popE(P(.4, 1.2, t)));
      Y.clk.setMin(17 * sm(P(1.5, 8, t)));
      sway(Y, t);
      T1.set([2.9, 1.3, -1.4], pulse(t, 1.0, 1.7), 0, 1);
      T2b.set([-2.9, 1.3, -1.4], pulse(t, 1.8, 2.5, 2), 0, 1);
      eyes(Y, t, { smile: .1, look: [-.3, .7], talk: t > 1.5 && t < 8 ? .6 * talkAmt(t, 101) : 0 }, { smile: .1, look: [.3, .7], talk: t > 8.5 && t < 13 ? .55 * talkAmt(t, 102) : 0 });
    });
    Wd.fixed.push(mp.g);
    Wd.mustSee = [{ g: mp.g, name: 's1-map', from: 1.0, to: 14, minW: .14 }];
    Wd.occ = []; Wd.center = [0, .8];
    Wd.cam = camA(110, [4, 4, 3.5, 2.5], 0, TY);
    Wd.heroes = [Y.sid.g, Y.clk.g];
    return Wd;
  }

  // ================================================================ BEAT 2 (14): a flat stopwatch dial beside the map; the sweeping hand turns; the clock display counts up
  function s2(dur) {
    const Wd = mkWorld({}); const Y = room(Wd);
    const sw = makeStopwatch(Wd, [-1.8, 2.42], .65), mp = makeMap(Wd, [1.75, 2.3], .65);
    const T1 = T2(Wd, .6, 'כמה', AMBP, .3), T2b = T2(Wd, .7, 'זמן', AMBP, .3);
    Wd.on(t => {
      const k = popE(P(.4, 1.2, t));
      sw.set(k, -t * 1.05); mp.set(.7, ((Math.max(0, t - 1.5) * .1) % 1), k);
      Y.clk.setMin(17 * P(1.5, 12, t));
      sway(Y, t);
      T1.set([2.9, 1.3, -1.4], pulse(t, 1.0, 1.7), 0, 1);
      T2b.set([-2.9, 1.3, -1.4], pulse(t, 1.8, 2.5, 2), 0, 1);
      eyes(Y, t, { smile: .3, look: [-.4, .7], talk: t > 5 && t < 12 ? .6 * talkAmt(t, 111) : 0 }, { smile: .3, look: [.3, .7], talk: t > 1.5 && t < 5 ? .55 * talkAmt(t, 112) : 0 });
    });
    Wd.fixed.push(sw.g, mp.g);
    Wd.mustSee = [{ g: sw.g, name: 's2-stopwatch', from: 1.0, to: 14, minW: .1 }];
    Wd.occ = []; Wd.center = [0, .8];
    Wd.cam = camA(120, [4, 4, 3.5, 2.5], 0, TY);
    Wd.heroes = [Y.sid.g, Y.clk.g];
    return Wd;
  }

  // ================================================================ BEAT 3 (14, good): the timeline fills (right to left) up to 17, short of the gold "18" tick; the dot reaches the synagogue; green check
  function s3(dur) {
    const Wd = mkWorld({}); const Y = room(Wd);
    const mp = makeMap(Wd, [1.75, 2.3], .62), tl = makeTimeline(Wd, [-1.75, 2.3], .62);
    const CK = noShadow(mark3d(Wd, 'check', .45));
    const T1 = T2(Wd, .5, '18', GREENP, .3), T2b = T2(Wd, .7, 'דקות', GREENP, .3);
    Wd.on(t => {
      const k = popE(P(.4, 1.1, t));
      tl.set(17 * sm(P(1.2, 3.4, t)), k, t); mp.set(.65, P(1.2, 3.0, t), k);
      Y.clk.setMin(17 * sm(P(1.2, 3.4, t)));
      Y.sid.hinge.rotation.y = .5 * sm(P(3.8, 5.0, t)); Y.sid.flip(t, sm(P(4.0, 5.0, t)));
      pinMark(Wd, CK, 0, -.04, popE(P(3.5, 4.2, t)));
      sway(Y, t, .7);
      T1.set([2.9, 1.3, -1.4], pulse(t, 1.0, 1.7), 0, 1);
      T2b.set([-2.9, 1.3, -1.4], pulse(t, 1.8, 2.5, 2), 0, 1);
      eyes(Y, t, { smile: .9, look: [-.4, .7], talk: t > 5 && t < 12 ? .6 * talkAmt(t, 121) : 0 }, { smile: .8, look: [.3, .7], talk: t > 1.5 && t < 5 ? .55 * talkAmt(t, 122) : 0 });
    });
    Wd.fixed.push(mp.g, tl.g);
    Wd.mustSee = [{ g: tl.g, name: 's3-timeline', from: 1.0, to: 14, minW: .12 }, { g: mp.g, name: 's3-map', from: 1.0, to: 14, minW: .12 }];
    Wd.occ = []; Wd.center = [0, .8];
    Wd.cam = camA(130, [4, 4, 3.5, 2.5], 0, TY);
    Wd.heroes = [Y.sid.g, Y.clk.g];
    return Wd;
  }

  // ================================================================ BEAT 4 (16): two plates the same size - right: dotted walking line "הליכה"; left: flat car "נסיעה". No check, no cross
  function s4(dur) {
    const Wd = mkWorld({}); const Y = room(Wd);
    const wk = makeModePlate(Wd, [1.75, 2.38], .68, 'walk', 'הליכה'), cr = makeModePlate(Wd, [-1.75, 2.38], .68, 'car', 'נסיעה');
    const T1 = T2(Wd, .7, 'הליכה', AMBP, .3), T2b = T2(Wd, .7, 'נסיעה', AMBP, .3);
    Wd.on(t => {
      const k = popE(P(.4, 1.2, t));
      wk.set(k, t); cr.set(k, t);
      wk.pq.set(sm(P(1.5, 2.5, t)), t); cr.pq.set(sm(P(6.0, 7.0, t)), t);
      Y.clk.setMin((t * 1.2) % 17);
      sway(Y, t);
      T1.set([2.9, 1.3, -1.4], pulse(t, 1.0, 1.7), 0, 1);
      T2b.set([-2.9, 1.3, -1.4], pulse(t, 1.8, 2.5, 2), 0, 1);
      eyes(Y, t, { smile: .3, look: [-.5, .7], talk: t > 1.5 && t < 8 ? .6 * talkAmt(t, 131) : 0 }, { smile: .4, look: [.3, .7], talk: t > 8.5 && t < 15 ? .55 * talkAmt(t, 132) : 0 });
    });
    Wd.fixed.push(wk.g, cr.g);
    Wd.mustSee = [{ g: wk.g, name: 's4-walk-plate', from: 1.2, to: 16, minW: .12 }, { g: cr.g, name: 's4-car-plate', from: 1.2, to: 16, minW: .12 }];
    Wd.occ = []; Wd.center = [0, .8];
    Wd.cam = camA(140, [5, 4.5, 3.5, 3], 0, TY);
    Wd.heroes = [Y.sid.g, Y.clk.g];
    return Wd;
  }

  // ================================================================ BEAT 5 (14, good): the timeline fills only to 15, short of the "18" tick; the dot reaches the synagogue; green check
  function s5(dur) {
    const Wd = mkWorld({}); const Y = room(Wd);
    const mp = makeMap(Wd, [1.75, 2.3], .62), tl = makeTimeline(Wd, [-1.75, 2.3], .62, '15');
    const CK = noShadow(mark3d(Wd, 'check', .45));
    const T1 = T2(Wd, .7, 'הולכים', GREENP, .3), T2b = T2(Wd, .8, 'למניין', GREENP, .3);
    Wd.on(t => {
      const k = popE(P(.4, 1.1, t));
      tl.set(15 * sm(P(1.2, 3.2, t)), k, t); mp.set(.65, P(1.2, 3.0, t), k);
      Y.clk.setMin(15 * sm(P(1.2, 3.2, t)));
      Y.sid.hinge.rotation.y = .5 * sm(P(3.8, 5.0, t)); Y.sid.flip(t, sm(P(4.0, 5.0, t)));
      pinMark(Wd, CK, 0, -.04, popE(P(3.5, 4.2, t)));
      sway(Y, t, .7);
      T1.set([2.9, 1.3, -1.4], pulse(t, 1.0, 1.7), 0, 1);
      T2b.set([-2.9, 1.3, -1.4], pulse(t, 1.8, 2.5, 2), 0, 1);
      eyes(Y, t, { smile: .9, look: [-.4, .7], talk: t > 5 && t < 12 ? .6 * talkAmt(t, 141) : 0 }, { smile: .8, look: [.3, .7], talk: t > 1.5 && t < 5 ? .55 * talkAmt(t, 142) : 0 });
    });
    Wd.fixed.push(mp.g, tl.g);
    Wd.mustSee = [{ g: tl.g, name: 's5-timeline', from: 1.0, to: 14, minW: .12 }, { g: mp.g, name: 's5-map', from: 1.0, to: 14, minW: .12 }];
    Wd.occ = []; Wd.center = [0, .8];
    Wd.cam = camA(150, [4, 4, 3.5, 2.5], 0, TY);
    Wd.heroes = [Y.sid.g, Y.clk.g];
    return Wd;
  }

  // ================================================================ BEAT 6 (14): the timeline runs past the "18" tick into the grey zone; the plaque "פטור" lights; the dot stays at home
  function s6(dur) {
    const Wd = mkWorld({}); const Y = room(Wd);
    const mp = makeMap(Wd, [1.95, 2.3], .55), tl = makeTimeline(Wd, [-.55, 2.3], .62), pq = makePlaq(Wd, [-2.85, 2.3], [['פטור', .9, 0]], C_AMB, { w: 1.3 });
    const T1 = T2(Wd, .7, 'יותר', AMBP, .3), T2b = T2(Wd, .7, 'פטור', AMBP, .3);
    Wd.on(t => {
      const k = Math.max(.001, popE(P(.4, 1.1, t)));
      tl.set(22 * sm(P(1.2, 5.0, t)), k, t); mp.set(1, .02 + .015 * Math.sin(t * 3), k);
      pq.g.scale.setScalar(.75 * k); pq.set(sm(P(5.2, 6.2, t)), t);
      Y.clk.setMin(22 * sm(P(1.2, 5.0, t)), sm(P(3.2, 4.2, t)));
      sway(Y, t);
      T1.set([2.9, 1.3, -1.4], pulse(t, 1.0, 1.7), 0, 1);
      T2b.set([-2.9, 1.3, -1.4], pulse(t, 1.8, 2.5, 2), 0, 1);
      eyes(Y, t, { smile: .4, look: [-.4, .7], talk: t > 6.5 && t < 12 ? .6 * talkAmt(t, 151) : 0 }, { smile: .3, look: [.3, .7], talk: t > 1.5 && t < 6 ? .55 * talkAmt(t, 152) : 0 });
    });
    Wd.fixed.push(mp.g, tl.g, pq.g);
    Wd.mustSee = [{ g: tl.g, name: 's6-timeline', from: 1.0, to: 14, minW: .12 }, { g: pq.g, name: 's6-plaque-patur', from: 1.0, to: 14, minW: .08 }];
    Wd.occ = []; Wd.center = [0, .8];
    Wd.cam = camA(160, [4, 4, 3.5, 2.5], 0, TY);
    Wd.heroes = [Y.sid.g, Y.clk.g];
    return Wd;
  }

  // ================================================================ ANSWER (20): both heroes smiling, the map small on the wall; no check, no cross
  function answer(dur) {
    const Wd = mkWorld({}); const Y = room(Wd, { sx: 2.1, gx: -2.1, y: .98, ls: 1.0, bs: 1.0 });
    const mp = makeMap(Wd, [2.25, 2.65], .5);
    Wd.on(t => {
      mp.set(.65, (t * .12) % 1, 1);
      Y.clk.setMin((t * 1.5) % 18);
      sway(Y, t, 1.6);
      eyes(Y, t, { smile: 1, look: [-.2, .2], talk: .65 * talkAmt(t, 3) }, { smile: 1, look: [.2, .2], talk: .55 * talkAmt(t, 4) });
    });
    Wd.fixed.push(mp.g);
    Wd.occ = []; Wd.center = [0, 1.3]; Wd.ansD = 6.4;
    Wd.camAns = cuts([[dur, HH(crane([0, 1.6, -1.0], { dur: dur, dist0: 5.2, dist1: 4.8, h0: .9, h1: 1.6, a0: 8, a1: -6, fov0: 42, fov1: 42, ease: 'out' }), 25)]]);
    Wd.heroes = [Y.sid.g, Y.clk.g];
    return Wd;
  }

  return { hook, scenes: [s1, s2, s3, s4, s5, s6], answer };
};

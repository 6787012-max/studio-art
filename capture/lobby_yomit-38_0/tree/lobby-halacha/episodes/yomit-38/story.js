// yomit-38 story: work (melacha) on Tisha BeAv. Storyboard A in storyboards_v39.md (11/12/2026). Built from yomit-37.
// NO people. Heroes: a red cooking POT and a flat yellow SPONGE, side by side on a low cloth. Function of local time only.
// (frame fit: labels and marks fitted to the live camera)

window.STORY = function (K) {
  const { THREE, box, cyl, ball, mkWorld, cuts, pullOut, pushIn, orbitShot, crane, handheld, punch, face, talkAmt,
          mark3d, shock, popE, ease, prog, clamp, lerp, texPlane, bill, fitText, FONT } = K;
  const HH = (c, sd) => handheld(c, .03, sd);
  const sm = ease.sm, P = (a, b, t) => prog(t, a, b), PI = Math.PI;
  const FB = { talk: 0, smile: .3, look: [0, 0], surprise: 0, open: 1 };
  const F = (f, t, o) => f.set(t, Object.assign({}, FB, o));
  const V = (fn, tg, dur, d, h, a, f, sd, pn) => {
    let c = fn(tg, { dur, dist0: d[0], dist1: d[1], h0: h[0], h1: h[1], a0: a[0], a1: a[1], fov0: f[0], fov1: f[1] });
    if (pn) c = punch(c, pn);
    return HH(c, sd);
  };


  // ---------------------------------------------------------------- frame fit (copied from yomit-32): labels and marks are slid along the camera ray into the safe frame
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
  function markSet(Wd, ck, pos, s, wob) {
    if (s <= .01 || !Wd.camObj) { ck.set(pos, s, wob); return { p: pos, s }; }
    const r = placeFit(Wd, pos, .62, .62, s, .3, .4, .26); ck.set(r.p, r.s, wob); return r;
  }
  function pinMark(Wd, mk, nx, ny, k) {                            // fixed screen place, so the mark never jumps between spots
    const cam = Wd.camObj; if (k <= .01 || !cam) { mk.set([0, 1.5, -1.2], 0, 0); return; }
    const tn = Math.tan(cam.fov * PI / 360), asp = cam.aspect || 16 / 9, d = 3.2;
    (Wd.slots ||= []).push({ x0: nx - .09, x1: nx + .09, y0: ny - .15, y1: ny + .15 });
    _v.set(nx * d * tn * asp, ny * d * tn, -d).applyQuaternion(cam.quaternion).add(cam.position);
    const p = [_v.x, _v.y, _v.z]; mk.set(p, k * .26 * d * tn / .62, 0); return p;
  }
  function belowOf(Wd, p, dy) { _v.set(0, 1, 0).applyQuaternion(Wd.camObj.quaternion); return [p[0] - _v.x * dy, p[1] - _v.y * dy, p[2] - _v.z * dy]; }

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
  const glow = (w, h, col, op, p) => {
    const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshBasicMaterial({ color: col, transparent: true, opacity: op, depthWrite: false, fog: false }));
    m.position.set(p[0], p[1], p[2]); return m;
  };
  // a real, visible backing board directly behind a prop (a must-see prop is measured by this board; it is always the FIRST plane of its group)
  let WALLMAT = null;   // the back wall's own material: every backing plate shares it, so it is lit exactly like the wall
  const plate = (parent, w, h, p, col) => {
    const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), WALLMAT);
    m.position.set(p[0], p[1], p[2]); parent.add(m); return m;
  };
  const grp = (Wd, p) => { const g = new THREE.Group(); g.position.set(p[0], p[1], p[2]); Wd.add(g); return g; };
  // ================================================================ yomit-37 : constants
  const WZ = -2.285;                       // wall plates sit 0.015 in front of the wall face (-2.3)
  const HS = 1.25, HXN = 1.2;             // hero scale, hero half distance
  const CLR_FLOOR = 0xa9784a, WALLC = 0xeed9b5;
  const REDP = ['#ffe3e3', '#8a1a1a', '#d33b3b'];
  const GREENP = ['#e4f8e6', '#1f6a2a', '#3f9a4a'];
  const BLUEP = ['#dbe9ff', '#14408f', '#2f6ad0'];
  const LT = -.6, RT = .6;                 // camera target x for left-zone / right-zone beats
  const mkG = (par, p) => { const g = new THREE.Group(); g.position.set(p[0], p[1], p[2]); par.add(g); return g; };
  const board = (Wd, cx, cy, w, h) => { const g = new THREE.Group(); Wd.add(g); plate(g, w, h, [cx, cy, WZ], 0); return g; };
  const textPl = (par, w, h, txt, col, p, ltr) => {
    const m = texPlane(w, h, (c, W2, H) => { c.direction = ltr ? 'ltr' : 'rtl'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillStyle = col;
      c.font = `700 ${H * .78}px ${FONT}`; c.fillText(txt, W2 / 2, H * .54); }, { cw: 256 });
    m.position.set(p[0], p[1], p[2]); par.add(m); return m;
  };
  // ---------------------------------------------------------------- props (all rest directly on the floor cloth, origin = cloth top)
  function makeCloth(Wd, Y0, w) {                                // a low dark cloth spread flat; pivot at its right end so it unrolls right-to-left
    const g = new THREE.Group(); g.position.set(w / 2, Y0, -1.25); Wd.add(g);
    const m = box(w, .03, 1.8, 0x3b2f45); m.position.set(-w / 2, .015, 0); g.add(m);
    [-.85, .85].forEach(z => { const s = box(w, .034, .07, 0xc9a24a); s.position.set(-w / 2, .017, z); g.add(s); });
    return { g, set(k) { g.scale.x = Math.max(.001, k); g.visible = k > .01; } };
  }
  function makeWin(Wd, p) {                                         // wall window with a sunset: orange sky, sinking sun, dark hills, wooden frame
    const g = new THREE.Group(); g.position.set(p[0], p[1], WZ); g.scale.setScalar(.65); Wd.add(g);
    const sky = texPlane(1.5, 1.1, (c, W2, H) => { const gr = c.createLinearGradient(0, 0, 0, H);
      gr.addColorStop(0, '#6a3a78'); gr.addColorStop(.5, '#ee6a3a'); gr.addColorStop(1, '#ffb24a'); c.fillStyle = gr; c.fillRect(0, 0, W2, H); }, { cw: 256 });
    sky.position.z = .01; g.add(sky);
    const sun = ball(.24, 0xffd050); sun.scale.z = .3; sun.position.set(.1, .15, .03); g.add(sun);
    const hill = box(1.5, .28, .04, 0x5a3a4a); hill.position.set(0, -.41, .04); g.add(hill);
    [[0, .58, 1.62, .08], [0, -.58, 1.62, .08], [-.78, 0, .08, 1.2], [.78, 0, .08, 1.2], [0, 0, .05, 1.1], [0, .05, 1.5, .05]].forEach(([x, y, w, h]) => {
      const f = box(w, h, .07, 0x8a5a30); f.position.set(x, y, .06); g.add(f); });
    return { g, sun };
  }
  function makeCal(Wd, p) {                                      // wall calendar page: red header, white page, binding rings, one text plane per word
    const g = new THREE.Group(); g.position.set(p[0], p[1], -2.2); Wd.add(g);
    const pg = texPlane(1.0, .8, (c, W2, H) => {
      c.fillStyle = '#fffaf0'; c.beginPath(); c.roundRect(W2 * .02, H * .02, W2 * .96, H * .96, H * .05); c.fill();
      c.fillStyle = '#c0392b'; c.beginPath(); c.roundRect(W2 * .02, H * .02, W2 * .96, H * .26, H * .05); c.fill(); }, { cw: 256 });
    pg.renderOrder = 5; g.add(pg);
    textPl(g, .3, .17, 'אב', '#ffffff', [0, .27, .01]);
    textPl(g, .3, .3, 'ט׳', '#2b2b2b', [.2, -.1, .01]);
    textPl(g, .4, .3, 'באב', '#2b2b2b', [-.17, -.1, .01]);
    const back = box(1.06, .86, .04, 0x8a5a30); back.position.z = -.04; g.add(back);
    [-.3, .3].forEach(x => { const r = ball(.035, 0x9aa0a8); r.position.set(x, .4, .02); g.add(r); });
    return g;
  }

  const toonOf = col => box(.01, .01, .01, col).material;

  // ---------------------------------------------------------------- the room: wall, floor, cloth, the two heroes (cooking pot + sponge), window, calendar
  function room(Wd, o) {
    o = o || {}; const Y0 = o.y || 0, HX = o.hx || HXN, hy = Y0 + .03, hs = o.hs || HS;
    Wd.on((t, cam) => { Wd.camObj = cam; Wd.slots = []; });
    const back = box(18, 6.4, .2, WALLC); back.position.set(0, 2.5, -2.4); Wd.add(back); WALLMAT = back.material;
    const floor = box(18, .1, 10, CLR_FLOOR); floor.position.set(0, -.05, -1.2); Wd.add(floor);
    if (o.riser) { const rs = box(9.6, Y0, 2.1, 0xb98a5a); rs.position.set(0, Y0 / 2, -1.3); Wd.add(rs); }
    const cloth = makeCloth(Wd, Y0, o.riser ? 8.8 : 8.4);
    // POT (hero): a low wide red enamel cooking pot - foot ring, body wider at the top, cream rim, dark inside, two side handles; face on the front
    const pot = new THREE.Group(); pot.position.set(-HX, hy, -1.25); pot.scale.setScalar(hs); Wd.add(pot);
    cy(pot, .40, .42, .07, 0x5a2a1a, [0, .035, 0]);
    cy(pot, .47, .41, .38, 0xd0533a, [0, .26, 0]);
    cy(pot, .50, .50, .06, 0xf1e6d2, [0, .47, 0]);
    cy(pot, .43, .43, .015, 0x2e2a33, [0, .505, 0]);
    [-1, 1].forEach(sd => { bx(pot, .2, .07, .1, 0x3a2a22, [sd * .56, .4, 0]); bx(pot, .07, .17, .11, 0x3a2a22, [sd * .64, .4, 0]); });
    const potF = face(Wd, { w: .34, parent: pot, pos: [0, .27, .45], seed: 31 });
    // SPONGE (hero): a flat yellow kitchen sponge - green scouring layer under a yellow body, light top, dark pores; face on the long front side
    const sp = new THREE.Group(); sp.position.set(HX, hy, -1.25); sp.scale.setScalar(hs); Wd.add(sp);
    bx(sp, 1.0, .09, .52, 0x3f9a4a, [0, .045, 0]);
    bx(sp, .98, .38, .5, 0xf2d33a, [0, .28, 0]);
    bx(sp, .98, .03, .5, 0xfbe56a, [0, .475, 0]);
    [[-.4, .36, 1.3], [.4, .38, 1.2], [-.33, .16, 1], [.34, .18, 1.3], [-.44, .24, 1], [.44, .28, 1], [-.28, .42, .9], [.26, .12, .9]]
      .forEach(([x, y, sx], i) => disc(sp, .035, 0xc9a21e, [x, y, .2515 + (i % 3) * .0004], sx, 1));
    [[-.34, .1], [.2, -.08], [-.1, .12], [.38, .02], [-.4, -.1]].forEach(([x, z]) => { const d = disc(sp, .03, 0xc9a21e, [x, .4916, z]); d.rotation.x = -PI / 2; });
    const spF = face(Wd, { w: .34, parent: sp, pos: [0, .28, .256], seed: 32 });
    const win = makeWin(Wd, o.win || [-3.1, 1.6]);
    const cal = o.cal ? makeCal(Wd, o.cal) : null;
    const Y = { pot, potF, sp, spF, cloth, win, cal, hy, HX };
    Wd.heroes = [pot, sp]; Wd.pair = [pot, sp]; Wd.fixed = cal ? [win.g, cal] : [win.g];
    return Y;
  }
  const eyes = (Y, t, a, b) => { F(Y.potF, t, a); F(Y.spF, t, b); };
  const sunSet = (Y, t) => { Y.win.sun.position.y = Math.max(-.1, .2 - .02 * t); };

  // a four-shot cut seen from a little higher up; sums to the sum of D
  function camHi(tx, ty, s0, D, h, d) {
    d = d || 5.4;
    return cuts([
      [D[0], V(orbitShot, [tx, ty, -1.3], D[0], [d, d - .2], [h, h - .1], [-5, 4], [42, 42], s0 + 1)],
      [D[1], V(pushIn, [tx + .1, ty, -1.3], D[1], [d - .2, d - .5], [h - .1, h - .2], [4, -4], [42, 40], s0 + 2, [1.5])],
      [D[2], V(orbitShot, [tx, ty - .05, -1.3], D[2], [d - .4, d - .2], [h - .2, h], [-4, 5], [40, 42], s0 + 3)],
      [D[3], V(pullOut, [tx, ty, -1.3], D[3], [d - .3, d + .3], [h, h + .15], [4, -3], [42, 42], s0 + 4)]]);
  }

  // ---------------------------------------------------------------- yomit-37 props (no faces)
  const bx = (par, w, h, d, col, p) => { const m = box(w, h, d, col); m.position.set(p[0], p[1], p[2]); par.add(m); return m; };
  const cy = (par, r0, r1, h, col, p) => { const m = cyl(r0, r1, h, col); m.position.set(p[0], p[1], p[2]); par.add(m); return m; };
  const flat = (pts, col) => {
    const sh = new THREE.Shape(); pts.forEach(([x, y], i) => i ? sh.lineTo(x, y) : sh.moveTo(x, y));
    return new THREE.Mesh(new THREE.ShapeGeometry(sh), new THREE.MeshBasicMaterial({ color: col, side: THREE.DoubleSide }));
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
    const n = words.length, ww = w * (n > 1 ? .4 : .66);          // right-to-left
    words.forEach((s, i) => textPl(g, ww, h * .44, s, '#2b2b2b', [n > 1 ? (i ? -.21 : .21) * w : 0, h * .11, .012 + i * .001]));
    return g;
  }
  function crossTag(Wd, CX, SK, LBL, t, a, at) {                  // cross pops at "a", the tag under it
    const cp = pinMark(Wd, CX, at[0], at[1], popE(P(a, a + .7, t)));
    if (SK && cp) SK.set(cp, P(a, a + .8, t), 1.2);
  }
  // ---------------------------------------------------------------- yomit-37 water, plate, taps, barrier, eye
  const dropMesh = (par, k, col, p) => {                           // a flat tear-shaped drop
    const pts = [[0, .12]]; for (let i = 0; i <= 10; i++) { const a = .35 - i / 10 * (PI + .7); pts.push([.07 * Math.cos(a), .07 * Math.sin(a)]); }
    const m = flat(pts, col || 0x2f8fe0); m.scale.setScalar(k || 1); if (p) m.position.set(p[0], p[1], p[2]); par.add(m); return m;
  };
  const disc = (par, r, col, p, sx, sy) => {
    const m = new THREE.Mesh(new THREE.CircleGeometry(r, 28), new THREE.MeshBasicMaterial({ color: col, side: THREE.DoubleSide }));
    m.position.set(p[0], p[1], p[2]); m.scale.set(sx || 1, sy || 1, 1); par.add(m); return m;
  };
  function makePlate(par, p) {                                      // a white plate leaning on a small stand, brown mud blots on it
    const g = mkG(par, p);
    bx(g, .84, .05, .34, 0x8a5a30, [0, .025, 0]); face2(g, .84, .05, 0x8a5a30, [0, .025, .172]); bx(g, .08, .34, .08, 0x6e4422, [0, .2, -.12]);
    const dg = mkG(g, [0, .4, 0]); dg.rotation.x = -.08;
    const mk = (r, th, col, z) => { const m = cyl(r, r, th, col); m.rotation.x = PI / 2; m.position.z = z; dg.add(m); };
    mk(.4, .05, 0x9fb6d0, 0); mk(.37, .054, 0xffffff, .002); mk(.26, .058, 0xf1f5fa, .004);
    const spots = [[.17, .14, .085], [-.15, .08, .1], [.05, -.13, .09]].map(([x, y, r], i) => {
      const q = mkG(dg, [x, y, .04 + i * .001]);
      disc(q, r, 0x6b4020, [0, 0, 0], 1.2, .85); disc(q, r * .55, 0x6b4020, [r * .9, r * .35, 0]); disc(q, r * .4, 0x6b4020, [-r * .8, -r * .6, 0]);
      return q;
    });
    return { g, dg, spots };
  }
  function makeTap(par, p, col) {                                   // a wall-mounted spout: flange on the wall, short horizontal pipe coming out, a short down nozzle, flat lever beside the pipe (nothing round on top)
    const g = mkG(par, p);
    bx(g, .26, .2, .03, 0x9aa3ad, [0, 0, .015]);
    bx(g, .1, .1, .32, 0xb8c2cc, [0, 0, .17]);
    bx(g, .12, .12, .1, 0xb8c2cc, [0, 0, .31]);
    bx(g, .08, .12, .08, 0xb8c2cc, [0, -.09, .31]);
    bx(g, .1, .03, .1, 0x7c8691, [0, -.165, .31]);
    bx(g, .05, .1, .05, 0x7c8691, [.0, .09, .1]);
    bx(g, .3, .035, .07, col, [.1, .15, .1]);
    return g;
  }
  function makeStream(par, p, len) {                                // a flat blue stream with light dashes running down; pivot at its top
    const g = mkG(par, p);
    const m = new THREE.Mesh(new THREE.PlaneGeometry(.09, len), new THREE.MeshBasicMaterial({ color: 0x3f9be8, side: THREE.DoubleSide })); m.position.y = -len / 2; g.add(m);
    const d = [0, 1, 2, 3].map(i => { const q = new THREE.Mesh(new THREE.PlaneGeometry(.03, .1), new THREE.MeshBasicMaterial({ color: 0xcdeaff, side: THREE.DoubleSide })); q.position.z = .005; g.add(q); return q; });
    return { g, set(t, k) { g.visible = k > .01; g.scale.y = Math.max(.001, k); d.forEach((q, i) => { q.position.y = -len * (((t * 1.3 + i * .25) % 1) * .9 + .05); }); } };
  }
  const face2 = (par, w, h, col, p) => { const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshBasicMaterial({ color: col, side: THREE.DoubleSide })); m.position.set(p[0], p[1], p[2]); par.add(m); return m; };
  function makeBarT(par, p, w, h) {                                 // a red barrier bar with white stripes on two legs of height h
    const g = mkG(par, p);
    bx(g, w, .13, .09, 0xd33b3b, [0, h, 0]);
    face2(g, w, .13, 0xd33b3b, [0, h, .046]);
    for (let x = -w / 2 + .15; x < w / 2 - .1; x += .3) bx(g, .12, .135, .095, 0xffffff, [x, h, 0]);
    [-1, 1].forEach(s => { bx(g, .07, h, .07, 0xffffff, [s * (w / 2 - .06), h / 2, 0]); bx(g, .2, .05, .2, 0x8a1a1a, [s * (w / 2 - .06), .025, 0]); });
    return g;
  }
  function makeStand(par, p, w) {                                  // a standing barrier: two posts on wide feet and two striped rails
    const g = mkG(par, p);
    face2(g, w, .15, 0xd33b3b, [0, .72, .05]);
    [.72, .42].forEach(y => { bx(g, w, .15, .08, 0xd33b3b, [0, y, 0]); for (let x = -w / 2 + .17; x < w / 2 - .1; x += .28) face2(g, .11, .15, 0xffffff, [x, y, .056]); });
    [-1, 1].forEach(s => { bx(g, .08, .86, .08, 0xe8e4da, [s * (w / 2 - .03), .43, -.03]); bx(g, .14, .06, .42, 0x8a1a1a, [s * (w / 2 - .03), .03, 0]); });
    return g;
  }
  function makeEye(par, p, k) {                                     // an eye ICON: almond outline, white, blue iris, dark centre, glint
    const g = mkG(par, p); g.scale.setScalar(k || 1);
    const alm = (a, b, col, z) => { const sh = new THREE.Shape(); sh.moveTo(-a, 0); sh.quadraticCurveTo(0, b * 2, a, 0); sh.quadraticCurveTo(0, -b * 2, -a, 0);
      const m = new THREE.Mesh(new THREE.ShapeGeometry(sh, 24), new THREE.MeshBasicMaterial({ color: col, side: THREE.DoubleSide })); m.position.z = z; g.add(m); return m; };
    alm(.56, .34, 0x2b2b2b, .004); alm(.49, .28, 0xffffff, .008);
    const ir = mkG(g, [0, 0, .012]); disc(ir, .19, 0x2f6ad0, [0, 0, 0]); disc(ir, .09, 0x15151c, [0, 0, .003]); disc(ir, .035, 0xffffff, [.05, .05, .006]);
    return { g, ir };
  }
  const rim = (B, cx, cy, w, h) => [[0, h / 2, w + .05, .05], [0, -h / 2, w + .05, .05], [-w / 2, 0, .05, h], [w / 2, 0, .05, h]].forEach(([x, y, a, b]) => face2(B, a, b, 0x8a5a30, [cx + x, cy + y, WZ + .008]));
  const noShadow = m => { m.g.traverse(o => { o.castShadow = false; }); return m; };
  const crossAt = (Wd) => ({ CX: noShadow(mark3d(Wd, 'cross', .45)), SK: shock(Wd, 0xff5a5a) });
  const checkAt = (Wd, CK, TG, t, a, at) => {                       // check pops at "a", the tag under it
    pinMark(Wd, CK, at[0], at[1], popE(P(a, a + .7, t)));
    TG.set([at[2], at[3], -1.5], popE(P(a + .7, a + 1.4, t)), 0, 1);
  };
  const badEyes = (Y, t, at, lx) => eyes(Y, t,
    { smile: t > at ? -.6 : .3, look: [lx, -.1], surprise: t > at && t < at + 5 ? 1 : 0, talk: t > at + 2 && t < 12 ? .35 * talkAmt(t, 71) : 0 },
    { smile: t > at ? -.5 : .3, look: [lx, -.1], surprise: t > at && t < at + 5 ? 1 : 0, talk: t > .8 && t < at ? .35 * talkAmt(t, 72) : 0 });

  // ---------------------------------------------------------------- yomit-38 props: wall clock, time bar, sink with leaning plates, candle, suitcase, book, drying rack
  function makeClock(Wd, cX, cY, R) {                               // a round wall clock on a wall-material plate; red mark above the top, red tick on the face, one hand
    const B = board(Wd, cX, cY + .1, 2 * R + .2, 2 * R + .4);
    const z = WZ;
    const rm = cyl(R + .05, R + .05, .06, 0x6e4422); rm.rotation.x = PI / 2; rm.position.set(cX, cY, z + .04); B.add(rm);
    const fc = texPlane(2 * R, 2 * R, (c, W2, H) => {
      c.fillStyle = '#fffaf0'; c.beginPath(); c.arc(W2 / 2, H / 2, W2 * .5, 0, 2 * PI); c.fill();
      c.strokeStyle = '#3a2a22'; c.lineCap = 'round';
      for (let i = 0; i < 12; i++) {
        const a = i * PI / 6, r0 = W2 * (i % 3 ? .4 : .34), r1 = W2 * .46; c.lineWidth = W2 * (i % 3 ? .018 : .03);
        c.beginPath(); c.moveTo(W2 / 2 + Math.sin(a) * r0, H / 2 - Math.cos(a) * r0); c.lineTo(W2 / 2 + Math.sin(a) * r1, H / 2 - Math.cos(a) * r1); c.stroke();
      }
    }, { cw: 256 });
    fc.position.set(cX, cY, z + .075); B.add(fc);
    face2(B, .05, .13, 0xd33b3b, [cX, cY + R * .72, z + .082]);
    const MK = mkG(B, [cX, cY + R + .03, z + .09]);
    MK.add(flat([[-.1, .17], [.1, .17], [0, 0]], 0xd33b3b));
    const H = mkG(B, [cX, cY, z + .1]);
    bx(H, .06, R * .8, .025, 0x2b2b2b, [0, R * .4, 0]); bx(H, .045, .16, .025, 0x2b2b2b, [0, -.08, 0]);
    const tip = flat([[-.07, 0], [.07, 0], [0, .13]], 0xd33b3b); tip.position.set(0, R * .8, .015); H.add(tip);
    const hub = ball(.06, 0xd33b3b); hub.scale.z = .5; hub.position.z = .02; H.add(hub);
    return { B, H, MK, set(deg) { H.rotation.z = -deg * PI / 180; } };
  }
  function makeTimeBar(Wd, cX, cY, w, h) {                          // a horizontal time bar; the orange fill grows from the right end to the left (Hebrew direction)
    const B = board(Wd, cX, cY, w + .16, h + .16);
    face2(B, w + .08, h + .08, 0x4a3320, [cX, cY, WZ + .006]);
    face2(B, w, h, 0xf3ead2, [cX, cY, WZ + .012]);
    const F = mkG(B, [cX + w / 2, cY, WZ + .018]);
    face2(F, w, h * .86, 0xf08a24, [-w / 2, 0, 0]);
    for (let i = 1; i < 6; i++) face2(B, .012, h * .5, 0x4a3320, [cX + w / 2 - w * i / 6, cY - h * .22, WZ + .024]);
    return { B, F, w, set(k) { F.visible = k > .01; F.scale.x = Math.max(.001, k); } };
  }
  function makeDish(par, p, sc, tilt) {                             // a white plate (centre = p), tilted up toward the viewer: blue rim, white face, big brown mud blots
    const pg = mkG(par, p); pg.scale.setScalar(sc || 1); pg.rotation.x = tilt === undefined ? -1.1 : tilt;
    const mk = (r, th, col, z) => { const m = cyl(r, r, th, col); m.rotation.x = PI / 2; m.position.set(0, 0, z); pg.add(m); };
    mk(.2, .04, 0x9fb6d0, 0); mk(.185, .044, 0xffffff, .002); mk(.13, .048, 0xf8fbff, .004);
    const spots = [[.085, .075, .075], [-.09, -.03, .08], [.03, -.1, .07]].map(([x, y, r], i) => {
      const q = mkG(pg, [x, y, .03 + i * .001]);
      disc(q, r, 0x5e3416, [0, 0, 0], 1.2, .9); disc(q, r * .55, 0x5e3416, [r * .9, r * .35, 0]); disc(q, r * .4, 0x5e3416, [-r * .8, -r * .6, 0]);
      return q;
    });
    return { pg, spots };
  }
  function makeSink(Wd, cX, zC, w, ph) {                            // a kitchen sink: light countertop with a steel basin cut in (rim, darker inside, drain) and three white plates lying in it
    ph = ph || 1.3; const B = board(Wd, cX, .2 + ph / 2, w + .3, ph);
    const TY = .62, bw = w - .24, bd = .4, bz = zC - .04;           // counter slab centre height, basin inner width and depth, basin centre z
    bx(B, w, .46, .66, 0xd9c7a6, [cX, .23, zC]);                      // cabinet under the counter
    bx(B, .03, .36, .02, 0x8a5a30, [cX, .27, zC + .34]);
    [-1, 1].forEach(s => { const k = ball(.03, 0xe8c860); k.position.set(cX + s * .1, .27, zC + .35); B.add(k); });
    const front = (zC + .33) - (bz + bd / 2), back = (bz - bd / 2) - (zC - .33);
    bx(B, w + .04, .08, front, 0xf4efe4, [cX, TY, (zC + .33) - front / 2]);                  // front strip of the light countertop
    bx(B, w + .04, .08, back, 0xf4efe4, [cX, TY, (zC - .33) + back / 2]);                    // back strip
    [-1, 1].forEach(s => bx(B, (w - bw) / 2, .08, bd, 0xf4efe4, [cX + s * (bw / 2 + (w - bw) / 4), TY, bz]));   // side strips
    bx(B, bw, .02, bd, 0x7d8a97, [cX, .53, bz]);                                              // dark steel basin floor
    [-1, 1].forEach(s => bx(B, bw, .1, .02, 0x9aa7b4, [cX, .58, bz + s * (bd / 2 - .01)]));    // basin walls (front, back)
    [-1, 1].forEach(s => bx(B, .02, .1, bd, 0x9aa7b4, [cX + s * (bw / 2 - .01), .58, bz]));
    [[0, -1, bw + .1, .035], [0, 1, bw + .1, .035]].forEach(([x, sg, ww, dd]) => bx(B, ww, .02, dd, 0xc9d2da, [cX, .665, bz + sg * (bd / 2 + .0175)]));   // steel rim front/back
    [-1, 1].forEach(s => bx(B, .035, .02, bd + .07, 0xc9d2da, [cX + s * (bw / 2 + .0175), .665, bz]));                                                      // steel rim sides
    const dr = disc(B, .035, 0x2b2f36, [cX + bw * .3, .5415, bz + .1]); dr.rotation.x = -PI / 2;                                                           // drain
    const dx = bw / 3, sc = Math.min(.95, dx * .54 / .2);
    const cs = [dx, 0, -dx].map((x, i) => [cX + x, .535 + .2 * sc * .5 + .035, bz - .02 + i * .02]);
    const pls = cs.map(c => makeDish(B, c, sc));
    return { B, pls, cs };
  }
  const glowDisc = (r, col, p) => {
    const m = new THREE.Mesh(new THREE.CircleGeometry(r, 32), new THREE.MeshBasicMaterial({ color: col, transparent: true, opacity: 0, depthWrite: false, side: THREE.DoubleSide, fog: false }));
    m.position.set(p[0], p[1], p[2]); return m;
  };
  const LAY = (Y, px, sx) => { Y.pot.position.x = px; Y.sp.position.x = sx; };
  const goodEyes = (Y, t, at, lx) => eyes(Y, t,
    { smile: t > at ? 1 : .3, look: [lx, .1], talk: t > at + 3 && t < at + 8 ? .3 * talkAmt(t, 91) : 0 },
    { smile: t > at ? .9 : .3, look: [lx, .1], talk: t > .8 && t < at + 1 ? .3 * talkAmt(t, 92) : 0 });

  // ================================================================ HOOK 0-14: close-up on the calendar page, pull out to the heroes and a sink full of dirty plates; "?"
  function hook(dur) {
    const Wd = mkWorld({}); const Y = room(Wd, { cal: [-1.6, 1.4], win: [2.6, 1.4], hx: 1.95 });
    const S = makeSink(Wd, 0, -1.97, 1.5, .9);
    const Q = makeBubble(Wd, [1.95, 1.55, -1.5], .66, .54, ['?'], '#ffffff', '#2f6ad0', -1);
    Wd.on(t => {
      sunSet(Y, t); Y.cal.rotation.z = .05 * Math.sin(t * 5) * (1 - .6 * P(0, 8, t)); Y.cal.rotation.x = .08 * Math.sin(t * 3.3);
      S.pls.forEach((d, i) => { d.pg.rotation.z = .03 * Math.sin(t * 2 + i);
        d.spots.forEach((q, j) => q.scale.setScalar(Math.max(.001, popE(P(2.5 + (i * 3 + j) * .3, 3.1 + (i * 3 + j) * .3, t)) * (1 + .08 * Math.sin(t * 4 + j))))); });
      const k = popE(P(4.5, 5.3, t)); Q.visible = k > .01; Q.scale.setScalar(Math.max(.001, k * (1 + .06 * Math.sin(t * 4))));
      eyes(Y, t, { smile: -.2, look: [t < 5 ? .3 : .8, .1], talk: t > 5 && t < 9 ? .4 * talkAmt(t, 61) : 0 }, { smile: -.3, look: [-.8, .1], talk: t > 9 ? .4 * talkAmt(t, 62) : 0 });
    });
    Wd.fixed.push(S.B, Q); Wd.occ = []; Wd.center = [0, .8]; Wd.noQ = true;
    Wd.mustSee = [{ g: S.B, name: 'hook-sink', from: 5, to: 14, minW: .1 }];
    Wd.cam = cuts([
      [3.5, V(pullOut, [0, .7, -1.9], 3.5, [6.3, 6.5], [1.0, 1.4], [3, -3], [42, 42], 41)],
      [4, V(orbitShot, [0, .75, -1.6], 4, [5.6, 5.4], [1.8, 1.9], [-6, 5], [42, 42], 42)],
      [3.5, V(pushIn, [0, .7, -1.5], 3.5, [5.2, 4.7], [1.9, 1.7], [4, -4], [42, 41], 43, [1.8])],
      [3, V(pullOut, [0, .7, -1.6], 3, [5.2, 5.8], [1.6, 1.8], [-4, 4], [42, 43], 44)]]);
    return Wd;
  }

  // ================================================================ BEAT 1 (14, bad): the wall clock hand creeps toward the top mark but stops short; a long time bar fills slowly; barrier; cross; tags
  function s1(dur) {
    const Wd = mkWorld({}); const Y = room(Wd, { win: [2.3, 1.85] });
    LAY(Y, .3, 2.35);
    const CL = makeClock(Wd, -2.95, 1.5, .45), TB = makeTimeBar(Wd, -1.4, 1.05, 1.5, .3);
    const BR = mkG(Wd, [0, 0, 0]); const bar = makeStand(BR, [-1.4, 0, -1.5], 1.5);
    const { CX, SK } = crossAt(Wd), TS = T2(Wd, .75, 'שיהוי', REDP, .3), TC = T2(Wd, .65, 'חצות', BLUEP, .3);
    Wd.on(t => {
      sunSet(Y, t);
      CL.set(250 + 85 * P(0, 13.5, t)); CL.MK.scale.setScalar(1 + .12 * Math.sin(t * 4));
      TB.set(.74 * sm(P(1.0, 13.5, t)));
      const d = sm(P(2.8, 3.5, t)); bar.scale.y = Math.max(.001, d); bar.visible = t > 2.8; bar.rotation.z = .02 * Math.sin(t * 9) * (t > 3.5 && t < 5.5 ? 1 : 0);
      crossTag(Wd, CX, SK, null, t, 3.5, [-.02, .44]);
      TS.set([-1.4, 1.7, -1.7], popE(P(1.2, 1.9, t)) * (1 + .05 * Math.sin(t * 4)), 0, 1);
      TC.set([-2.2, 2.05, -1.7], popE(P(1.8, 2.5, t)) * (1 + .05 * Math.sin(t * 4 + 2)), 0, 1);
      badEyes(Y, t, 3.5, -.8);
    });
    Wd.fixed.push(CL.B, TB.B, BR);
    Wd.mustSee = [{ g: CL.B, name: 's1-clock', from: 0, to: 14, minW: .1 }, { g: TB.B, name: 's1-time-bar', from: 0, to: 14, minW: .1 }, { g: BR, name: 's1-barrier', from: 3.9, to: 14, minW: .1 }];
    Wd.occ = []; Wd.center = [-.5, .8];
    Wd.cam = camHi(-.3, .85, 110, [4.5, 4, 3, 2.5], .7, 6.0);
    return Wd;
  }

  // ================================================================ BEAT 2 (14, bad): the sponge slides toward the sink; a barrier drops on the floor between them; cross; tag
  function s2(dur) {
    const Wd = mkWorld({}); const Y = room(Wd, { win: [-.4, 1.5], hs: 1.1 });
    LAY(Y, -2.2, -.6);
    const S = makeSink(Wd, 3.4, -1.97, 1.5, 1.3);
    const BR = mkG(Wd, [0, 0, 0]); const bar = makeStand(BR, [1.95, 0, -1.25], 1.1);
    const arr = [0, 1, 2, 3].map(() => { const a = flat([[-.1, .1], [.12, 0], [-.1, -.1]], 0xf2c230); a.rotation.x = -PI / 2; Wd.add(a); return a; });
    const { CX, SK } = crossAt(Wd), TK = T2(Wd, .7, 'כלים', REDP, .3);
    Wd.on(t => {
      sunSet(Y, t);
      const sl = sm(P(.2, 1.4, t)); Y.sp.position.x = lerp(-.6, .7, sl) - (t > 1.5 ? .05 * Math.max(0, 1 - (t - 1.5) * 2) : 0);
      Y.sp.rotation.z = -.05 * Math.sin(sl * PI);
      arr.forEach((a, i) => { const u = (((t * .5 + i / 4) % 1) + 1) % 1; a.visible = t > .2 && t < 1.8; a.position.set(lerp(-.2, 1.3, u), .05, -.55); a.scale.setScalar(Math.max(.001, Math.sin(u * PI))); });
      const d = sm(P(1.0, 1.5, t)); bar.scale.y = Math.max(.001, d); bar.visible = t > 1.0; bar.rotation.z = .025 * Math.sin(t * 9) * (t > 1.5 && t < 3.5 ? 1 : 0);
      S.pls.forEach((dsh, i) => { dsh.pg.rotation.z = .03 * Math.sin(t * 2 + i); });
      crossTag(Wd, CX, SK, null, t, 1.6, [.12, .42]);
      TK.set([2.0, 1.3, -1.5], popE(P(.5, 1.2, t)) * (1 + .05 * Math.sin(t * 4)), 0, 1);
      eyes(Y, t, { smile: t > 1.6 ? -.6 : .3, look: [.8, -.1], surprise: t > 1.6 && t < 7 ? 1 : 0, talk: t > 4 && t < 12 ? .35 * talkAmt(t, 81) : 0 },
        { smile: t > 1.6 ? -.5 : .3, look: [.9, -.1], surprise: t > 1.6 && t < 7 ? 1 : 0, talk: t > .3 && t < 1.6 ? .35 * talkAmt(t, 82) : 0 });
    });
    Wd.fixed.push(S.B, BR); Wd.mustSee = [{ g: S.B, name: 's2-sink', from: 0, to: 14, minW: .12 }, { g: BR, name: 's2-barrier', from: 1.7, to: 14, minW: .1 }];
    Wd.occ = []; Wd.center = [.5, .8];
    Wd.cam = camHi(.9, .75, 120, [4.5, 4, 3, 2.5], 2.0, 6.4);
    return Wd;
  }

  // ================================================================ BEAT 3 (14, good): a candle in a holder beside the heroes; one quick pop of the flame; a very short bar fills in one second; check; tag
  function s3(dur) {
    const Wd = mkWorld({}); const Y = room(Wd, { win: [2.3, 1.85] });
    LAY(Y, .5, 2.5);
    const CB = board(Wd, -2.4, .62, 1.0, .85);                     // measured backing board behind the candle
    const CG = mkG(CB, [-2.4, .03, -1.5]);
    cy(CG, .34, .3, .06, 0x8fb4cc, [0, .03, 0]); cy(CG, .4, .34, .2, 0xb9dcef, [0, .16, 0]); cy(CG, .33, .33, .02, 0x6f98b0, [0, .27, 0]);   // wide low glass cup: base, wall, dark inner rim
    cy(CG, .15, .15, .44, 0xf7efd8, [0, .31, 0]); cy(CG, .15, .15, .02, 0xe8dcb8, [0, .54, 0]);                                              // short thick candle standing inside
    bx(CG, .015, .06, .015, 0x2b2b2b, [0, .58, 0]);
    const fl = mkG(CG, [0, .62, .02]); const f1 = dropMesh(fl, 1.1, 0xff9a2a, [0, 0, 0]); const f2 = dropMesh(fl, .6, 0xffe36a, [0, .015, .004]);
    const gl = glowDisc(.5, 0xffd86a, [-2.4, .75, -1.45]); Wd.add(gl);
    const SP = sparks(Wd, [-2.4, .75, -1.4], .3);
    const TB = makeTimeBar(Wd, -1.2, 1.0, .55, .24);
    const CK = noShadow(mark3d(Wd, 'check', .45)), TG = T2(Wd, .5, 'קל', GREENP, .3);
    Wd.on(t => {
      sunSet(Y, t);
      const k = popE(P(3.0, 3.35, t)); fl.visible = k > .01; fl.scale.set(Math.max(.001, k) * (1 + .06 * Math.sin(t * 13)), Math.max(.001, k) * (1 + .12 * Math.sin(t * 17 + 1)), 1);
      gl.material.opacity = .32 * k * (.85 + .15 * Math.sin(t * 6)); sparkUp(SP, t, 3.0, 8);
      TB.set(sm(P(3.0, 4.0, t)));
      checkAt(Wd, CK, TG, t, 3.6, [-.02, .44, -1.2, 1.7]);
      goodEyes(Y, t, 3.6, -.9);
    });
    Wd.fixed.push(CB, TB.B);
    Wd.mustSee = [{ g: CB, name: 's3-candle', from: 0, to: 14, minW: .08 }, { g: TB.B, name: 's3-short-bar', from: 0, to: 14, minW: .06 }];
    Wd.occ = []; Wd.center = [-.15, .8];
    Wd.cam = camHi(.1, .8, 130, [4.5, 4, 3, 2.5], .8, 5.8);
    return Wd;
  }

  // ================================================================ BEAT 4 (16, good): the clock hand passes the top mark; water runs in the sink; the plates turn clean one by one; check; tags
  function s4(dur) {
    const Wd = mkWorld({}); const Y = room(Wd, { win: [2.3, 1.85] });
    LAY(Y, .5, 2.8);
    const CL = makeClock(Wd, -2.95, 1.45, .45);
    const S = makeSink(Wd, -1.3, -1.97, 1.7, 1.6);
    makeTap(S.B, [-1.3, 1.3, WZ + .02], 0x2f6ad0);
    const st = makeStream(S.B, [-1.3, 1.11, -1.965], .52), sl = makeStream(S.B, [-1.3, 1.11, -1.965], .3), sr = makeStream(S.B, [-1.3, 1.11, -1.965], .3);
    sl.g.rotation.z = -.55; sr.g.rotation.z = .55;
    const SPK = S.cs.map(c => sparks(Wd, [c[0], c[1] + .22, -1.75], .2));
    const CK = noShadow(mark3d(Wd, 'check', .45)), TA = T2(Wd, .6, 'אחר', GREENP, .3), TH = T2(Wd, .65, 'חצות', BLUEP, .3);
    Wd.on(t => {
      sunSet(Y, t);
      CL.set(345 + 6 * t); CL.MK.scale.setScalar(1 + (t > 2 && t < 5 ? .3 : .1) * Math.abs(Math.sin(t * 4)));
      st.set(t, sm(P(3.0, 3.6, t))); sr.set(t, sm(P(3.8, 4.4, t)) * (1 - sm(P(7.0, 7.4, t)))); sl.set(t, sm(P(6.8, 7.4, t)));
      const order = [1, 0, 2];                                       // pls = [right(+dx), middle, left(-dx)]; clean order: middle, right, left
      S.pls.forEach((d, i) => { d.pg.rotation.z = .02 * Math.sin(t * 2 + i); const k = 1 - P(4.5 + order.indexOf(i) * 3, 6 + order.indexOf(i) * 3, t);
        d.spots.forEach(q => { q.visible = k > .02; q.scale.setScalar(Math.max(.001, k)); }); });
      SPK.forEach((s, i) => sparkUp(s, t, 6 + order.indexOf(i) * 3, 8.5 + order.indexOf(i) * 3));
      checkAt(Wd, CK, TA, t, 3.6, [-.02, .44, -2.1, 1.95]);
      TH.set([-3.0, 2.15, -1.7], popE(P(1.0, 1.7, t)) * (1 + .05 * Math.sin(t * 3)), 0, 1);
      goodEyes(Y, t, 3.6, -.9);
    });
    Wd.fixed.push(CL.B, S.B);
    Wd.mustSee = [{ g: CL.B, name: 's4-clock', from: 0, to: 16, minW: .1 }, { g: S.B, name: 's4-sink', from: 0, to: 16, minW: .12 }];
    Wd.occ = []; Wd.center = [-.45, .8];
    Wd.cam = camHi(-.5, .85, 140, [5, 4, 4, 3], 2.0, 6.2);
    return Wd;
  }

  // ================================================================ BEAT 5 (14, good): the calendar page lights; ONE plate with a small tag is washed while the clock hand is still before the top mark; check; tags
  function s5(dur) {
    const Wd = mkWorld({}); const Y = room(Wd, { win: [2.5, 1.9], cal: [.35, 1.75] });
    LAY(Y, .6, 2.6); Y.cal.scale.setScalar(.8);
    const CL = makeClock(Wd, -2.95, 1.45, .45);
    const PB = board(Wd, -1.45, 1.2, 1.3, 1.9);
    makeTap(PB, [-1.45, 1.6, WZ + .02], 0x2f6ad0);
    const pl = makePlate(PB, [-1.45, .03, -1.9]); pl.g.scale.setScalar(1.25);
    const st = makeStream(PB, [-1.45, 1.415, -1.965], .42);
    const runs = [0, 1, 2].map(i => dropMesh(PB, .8, 0x2f8fe0, [-1.45 + (i - 1) * .2, .7, -1.8]));
    const cg = glowDisc(.8, 0xffe36a, [.35, 1.75, -2.12]); Wd.add(cg);
    const CK = noShadow(mark3d(Wd, 'check', .45)), TQ = T2(Wd, .7, 'לצורך', GREENP, .3), TZ = T2(Wd, .6, 'צורך', GREENP, .3);
    Wd.on(t => {
      sunSet(Y, t);
      CL.set(285 + 37 * P(0, 13, t)); CL.MK.scale.setScalar(1 + .1 * Math.sin(t * 4));
      const lit = sm(P(1.2, 2.2, t)); cg.material.opacity = .45 * lit * (.8 + .2 * Math.sin(t * 5)); Y.cal.rotation.z = .05 * Math.sin(t * 6) * lit;
      st.set(t, sm(P(2.4, 3.0, t)));
      pl.dg.rotation.z = .04 * Math.sin(t * 2);
      pl.spots.forEach((q, i) => { const k = 1 - P(3.2 + i * 2.2, 4.8 + i * 2.2, t); q.visible = k > .02; q.scale.setScalar(Math.max(.001, k)); });
      runs.forEach((m, i) => { const u = (((t * .8 + i * .33) % 1) + 1) % 1; m.visible = t > 3 && t < 11.5; m.position.y = .96 - .5 * u; });
      checkAt(Wd, CK, TZ, t, 3.6, [-.02, .44, -.5, 1.0]);
      TQ.set([-.55, 1.45, -1.7], popE(P(1.0, 1.7, t)) * (1 + .05 * Math.sin(t * 3)), 0, 1);
      goodEyes(Y, t, 3.6, -.9);
    });
    Wd.fixed.push(CL.B, PB);
    Wd.mustSee = [{ g: PB, name: 's5-plate', from: 0, to: 14, minW: .1 }, { g: CL.B, name: 's5-clock', from: 0, to: 14, minW: .1 }];
    Wd.occ = []; Wd.center = [-.45, .8];
    Wd.cam = camHi(-.3, .85, 150, [4.5, 4, 3, 2.5], .7, 6.2);
    return Wd;
  }

  // ================================================================ BEAT 6 (14, good): a small suitcase and a paper-covered book; the clock is past the top mark; a SHORT bar fills a little and stops; check; tags
  function s6(dur) {
    const Wd = mkWorld({}); const Y = room(Wd, { win: [2.5, 1.9] });
    LAY(Y, .7, 2.7);
    const CL = makeClock(Wd, -3.0, 1.45, .45), TB = makeTimeBar(Wd, -1.75, 1.3, 1.1, .26);
    const stx = -1.75 + .55 - 1.1 * .2 - .05;
    const stop = mkG(TB.B, [stx, 1.3, WZ + .03]);
    bx(stop, .1, .5, .05, 0xd33b3b, [0, 0, 0]); bx(stop, .12, .06, .06, 0xffffff, [0, .12, 0]); bx(stop, .12, .06, .06, 0xffffff, [0, -.12, 0]);
    const SB = board(Wd, -1.98, .62, 1.6, .8);                      // measured backing board behind the suitcase and the book
    const SC = mkG(SB, [-2.3, .03, -1.5]);
    bx(SC, .8, .52, .22, 0x8a5a30, [0, .29, 0]); bx(SC, .74, .46, .03, 0xa8743c, [0, .29, .12]);
    [[-.4, .03], [.4, .03], [-.4, .55], [.4, .55]].forEach(([x, y]) => bx(SC, .08, .08, .26, 0x5a3a1c, [x, y + .03, 0]));
    [-1, 1].forEach(s => { bx(SC, .04, .1, .05, 0x3a2a22, [s * .14, .62, 0]); bx(SC, .1, .08, .04, 0xe8c860, [s * .22, .46, .15]); });
    bx(SC, .32, .05, .05, 0x3a2a22, [0, .69, 0]);
    bx(SC, .04, .44, .035, 0x3a2a22, [0, .29, .14]);
    const BK = mkG(SB, [-1.45, .03, -1.5]); BK.rotation.z = -.08;
    bx(BK, .34, .5, .1, 0xf4ead2, [0, .28, 0]); bx(BK, .38, .54, .015, 0xc9a46a, [0, .28, .058]); bx(BK, .38, .54, .015, 0xc9a46a, [0, .28, -.058]);
    bx(BK, .03, .54, .13, 0xb08850, [.2, .28, 0]); bx(BK, .09, .5, .017, 0xdcc088, [-.14, .28, .068]);
    bx(BK, .39, .03, .02, 0xd33b3b, [0, .12, .07]);
    textPl(BK, .22, .12, 'ספר', '#3a2a22', [.03, .38, .068]);
    const CK = noShadow(mark3d(Wd, 'check', .45)), TZ = T2(Wd, .55, 'זמן', GREENP, .3), TQ = T2(Wd, .55, 'קצר', GREENP, .3);
    Wd.on(t => {
      sunSet(Y, t);
      CL.set(18 + 18 * P(0, 13, t)); CL.MK.scale.setScalar(1 + .1 * Math.sin(t * 4));
      TB.set(.2 * sm(P(2.0, 4.0, t))); stop.scale.y = 1 + (t > 5 ? .12 * Math.sin(t * 5) : 0);
      SC.rotation.z = .02 * Math.sin(t * 3); BK.rotation.z = -.08 + .02 * Math.sin(t * 3 + 1);
      checkAt(Wd, CK, TZ, t, 3.6, [-.02, .44, -1.75, 1.75]);
      TQ.set([-.65, 1.35, -1.7], popE(P(1.4, 2.1, t)) * (1 + .05 * Math.sin(t * 3)), 0, 1);
      goodEyes(Y, t, 3.6, -.9);
    });
    Wd.fixed.push(CL.B, TB.B, SB);
    Wd.mustSee = [{ g: SB, name: 's6-suitcase', from: 0, to: 14, minW: .1 }, { g: TB.B, name: 's6-short-bar', from: 0, to: 14, minW: .08 }, { g: CL.B, name: 's6-clock', from: 0, to: 14, minW: .1 }];
    Wd.occ = []; Wd.center = [-.4, .8];
    Wd.cam = camHi(-.1, .85, 160, [4.5, 4, 3, 2.5], .7, 6.3);
    return Wd;
  }

  // ================================================================ ANSWER (20): heroes smiling, clean plates in a drying rack, the clock past the top mark; no cross
  function answer(dur) {
    const Wd = mkWorld({}); const Y = room(Wd, { y: .85, hx: 1.75, riser: true, win: [3.0, 2.35] });
    const CL = makeClock(Wd, -2.9, 2.25, .45);
    const RK = mkG(Wd, [-3.0, .88, -1.3]);
    bx(RK, .95, .05, .4, 0x8a8f98, [0, .025, 0]);
    [-.34, -.17, 0, .17, .34].forEach(x => bx(RK, .015, .26, .015, 0x777d86, [x, .17, .06]));
    [-.26, 0, .26].forEach((x, i) => { const d = makeDish(RK, [x, .24, -.02 + i * .03], 1.0, -.12); d.spots.forEach(q => { q.visible = false; }); });
    const sp = sparks(Wd, [-3.0, 1.45, -1.1], .45);
    Wd.on(t => {
      Y.win.sun.position.y = Math.max(-.1, .18 - .018 * t);
      CL.set(20 + 3 * t); CL.MK.scale.setScalar(1 + .1 * Math.sin(t * 3)); sparkUp(sp, t, 1);
      Y.pot.rotation.z = .06 * Math.sin(t * 1.5); Y.sp.rotation.y = .12 * Math.sin(t * 1.3);
      eyes(Y, t, { smile: 1, look: [.2, .2], talk: .4 * talkAmt(t, 3) }, { smile: 1, look: [-.2, .2], talk: .3 * talkAmt(t, 4) });
    });
    Wd.occ = []; Wd.center = [0, 1.3]; Wd.ansD = 6.4;
    Wd.camAns = cuts([[dur, HH(crane([0, 1.6, -1.0], { dur: dur, dist0: 5.2, dist1: 4.8, h0: .9, h1: 1.6, a0: 8, a1: -6, fov0: 42, fov1: 42, ease: 'out' }), 25)]]);
    return Wd;
  }

  return { hook, scenes: [s1, s2, s3, s4, s5, s6], answer };
};

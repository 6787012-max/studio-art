// yomit-39 story: ointment and deodorant on Tisha BeAv. Storyboard A in storyboards_v40.md (12/12/2026). Built from yomit-38.
// NO people. Heroes: a flat white ointment TUBE (green band) and a flat blue DEODORANT stick, lying side by side. Function of local time only.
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

  // ---------------------------------------------------------------- yomit-39 constants, heroes, small helpers
  const WZ = -2.285;                          // wall plates sit 0.015 in front of the wall face (-2.3)
  const HXN = 1.1;                           // hero half distance (left hero at -HXN, right hero at +HXN)
  const CLR_FLOOR = 0xa9784a, WALLC = 0xeed9b5;
  const REDP = ['#ffe3e3', '#8a1a1a', '#d33b3b'];
  const GREENP = ['#e4f8e6', '#1f6a2a', '#3f9a4a'];
  const BLUEP = ['#dbe9ff', '#14408f', '#2f6ad0'];
  const skinC = new THREE.Color(0xe8968e), healC = new THREE.Color(0xf6c9c3);
  const eyes = (Y, t, a, b) => { F(Y.tubeF, t, a); F(Y.deoF, t, b); };
  function starPts(R, r) {                    // a flat five-point star centred on (0,0)
    const pts = []; for (let i = 0; i < 10; i++) { const a = PI / 2 + i * PI / 5, rr = i % 2 ? r : R; pts.push([rr * Math.cos(a), rr * Math.sin(a)]); }
    return pts;
  }
  function heartPts(k) {                      // a flat heart centred on (0,0), scale k
    const pts = []; for (let i = 0; i < 48; i++) { const a = i / 48 * 2 * PI;
      const x = 16 * Math.pow(Math.sin(a), 3), y = 13 * Math.cos(a) - 5 * Math.cos(2 * a) - 2 * Math.cos(3 * a) - Math.cos(4 * a);
      pts.push([x * k, y * k]); }
    return pts;
  }
  function segBox(par, a, b, th, col) {       // one straight piece of a flat line from point a to point b
    const dx = b[0] - a[0], dy = b[1] - a[1], len = Math.hypot(dx, dy);
    const m = bx(par, len, th, .02, col, [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2, 0]); m.rotation.z = Math.atan2(dy, dx); return m;
  }
  function waveMesh(par, x0, y0, len, amp, th, col, cycles, z) {   // a flat wavy stroke (smell lines); own material so it can fade
    const top = [], bot = [];
    for (let i = 0; i <= 30; i++) { const u = i / 30, x = x0 + len * u, y = y0 + amp * Math.sin(u * 2 * PI * cycles);
      top.push([x, y + th / 2]); bot.push([x, y - th / 2]); }
    const m = flat(top.concat(bot.reverse()), col); m.material.transparent = true; m.position.z = z || 0; par.add(m); return m;
  }
  function flower(par, x, y, r, col, z) {     // a small flat flower dot: five petals and a yellow centre
    for (let i = 0; i < 5; i++) { const a = i / 5 * 2 * PI; disc(par, r, col, [x + Math.cos(a) * r * .9, y + Math.sin(a) * r * .9, z]); }
    disc(par, r * .55, 0xffe36a, [x, y, z + .001]);
  }
  function makeJar(par, p) {                  // low wide oil jar: amber body, dark flat lid, white label (lid is a flat slab, nothing round)
    const g = mkG(par, p);
    bx(g, .8, .36, .5, 0xe8a33a, [0, .18, 0]);
    bx(g, .86, .07, .56, 0x5a3a1c, [0, .395, 0]);
    bx(g, .56, .16, .02, 0xffffff, [0, .2, .26]);
    return g;
  }
  function makeSoap(par, p) {                 // flat soap bar: green block, darker groove on top, label strip on the front
    const g = mkG(par, p);
    bx(g, .5, .12, .3, 0xbfe8c8, [0, .06, 0]);
    bx(g, .46, .02, .26, 0x9ad0a8, [0, .13, 0]);
    bx(g, .5, .12, .02, 0x6bb88a, [0, .06, .16]);
    return g;
  }

  // ---------------------------------------------------------------- the room: wall, floor, cloth, two heroes lying flat (ointment tube + deodorant stick), window, calendar
  function room(Wd, o) {
    o = o || {}; const Y0 = o.y || 0, HX = o.hx || HXN, hy = Y0 + .03;
    Wd.on((t, cam) => { Wd.camObj = cam; Wd.slots = []; });
    const back = box(18, 6.4, .2, WALLC); back.position.set(0, 2.5, -2.4); Wd.add(back); WALLMAT = back.material;
    const floor = box(18, .1, 10, CLR_FLOOR); floor.position.set(0, -.05, -1.2); Wd.add(floor);
    if (o.riser) { const rs = box(9.6, Y0, 2.1, 0xb98a5a); rs.position.set(0, Y0 / 2, -1.3); Wd.add(rs); }
    const cloth = makeCloth(Wd, Y0, o.riser ? 8.8 : 8.4);
    // TUBE (hero): a white ointment tube lying flat on its side; green band, dark crimped end; face on the front
    const tube = new THREE.Group(); tube.position.set(-HX, hy, -1.25); Wd.add(tube);
    const tb = new THREE.Group(); tb.rotation.z = PI / 2; tb.position.y = .17; tube.add(tb);
    cy(tb, .17, .17, .95, 0xf4f4f0, [0, 0, 0]);
    cy(tb, .178, .178, .2, 0x2e9a4a, [0, .12, 0]);
    cy(tb, .12, .17, .12, 0x9aa3ad, [0, -.53, 0]);
    const tubeF = face(Wd, { w: .3, parent: tube, pos: [0, .17, .19], seed: 31 });
    // DEODORANT (hero): a blue stick lying flat on its side, white cap on the right end, silver strip on top; face on the long front side
    const deo = new THREE.Group(); deo.position.set(HX, hy, -1.25); Wd.add(deo);
    bx(deo, .95, .3, .3, 0x2f6ad0, [0, .15, 0]);
    bx(deo, .26, .31, .32, 0xdbe9ff, [.6, .155, 0]);
    bx(deo, .5, .03, .34, 0xc9d2da, [-.1, .3, 0]);
    const deoF = face(Wd, { w: .26, parent: deo, pos: [-.12, .15, .165], seed: 32 });
    const win = makeWin(Wd, o.win || [-3.1, 1.6]);
    const cal = o.cal ? makeCal(Wd, o.cal) : null;
    const Y = { tube, tubeF, deo, deoF, cloth, win, cal, hy, HX };
    Wd.heroes = [tube, deo]; Wd.pair = [tube, deo]; Wd.fixed = cal ? [win.g, cal] : [win.g];
    return Y;
  }
  const mkG = (par, p) => { const g = new THREE.Group(); g.position.set(p[0], p[1], p[2]); par.add(g); return g; };
  const board = (Wd, cx, cy, w, h) => { const g = new THREE.Group(); Wd.add(g); plate(g, w, h, [cx, cy, WZ], 0); return g; };
  const textPl = (par, w, h, txt, col, p, ltr) => {
    const m = texPlane(w, h, (c, W2, H) => { c.direction = ltr ? 'ltr' : 'rtl'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillStyle = col;
      c.font = `700 ${H * .78}px ${FONT}`; c.fillText(txt, W2 / 2, H * .54); }, { cw: 256 });
    m.position.set(p[0], p[1], p[2]); par.add(m); return m;
  };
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
  const sunSet = (Y, t) => { Y.win.sun.position.y = Math.max(-.1, .2 - .02 * t); };
  function camHi(tx, ty, s0, D, h, d) {
    d = d || 5.4;
    return cuts([
      [D[0], V(orbitShot, [tx, ty, -1.3], D[0], [d, d - .2], [h, h - .1], [-5, 4], [42, 42], s0 + 1)],
      [D[1], V(pushIn, [tx + .1, ty, -1.3], D[1], [d - .2, d - .5], [h - .1, h - .2], [4, -4], [42, 40], s0 + 2, [1.5])],
      [D[2], V(orbitShot, [tx, ty - .05, -1.3], D[2], [d - .4, d - .2], [h - .2, h], [-4, 5], [40, 42], s0 + 3)],
      [D[3], V(pullOut, [tx, ty, -1.3], D[3], [d - .3, d + .3], [h, h + .15], [4, -3], [42, 42], s0 + 4)]]);
  }
  const bx = (par, w, h, d, col, p) => { const m = box(w, h, d, col); m.position.set(p[0], p[1], p[2]); par.add(m); return m; };
  const cy = (par, r0, r1, h, col, p) => { const m = cyl(r0, r1, h, col); m.position.set(p[0], p[1], p[2]); par.add(m); return m; };
  const flat = (pts, col) => {
    const sh = new THREE.Shape(); pts.forEach(([x, y], i) => i ? sh.lineTo(x, y) : sh.moveTo(x, y));
    return new THREE.Mesh(new THREE.ShapeGeometry(sh), new THREE.MeshBasicMaterial({ color: col, side: THREE.DoubleSide }));
  };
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
  const disc = (par, r, col, p, sx, sy) => {
    const m = new THREE.Mesh(new THREE.CircleGeometry(r, 28), new THREE.MeshBasicMaterial({ color: col, side: THREE.DoubleSide }));
    m.position.set(p[0], p[1], p[2]); m.scale.set(sx || 1, sy || 1, 1); par.add(m); return m;
  };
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
  const noShadow = m => { m.g.traverse(o => { o.castShadow = false; }); return m; };
  const crossAt = (Wd) => ({ CX: noShadow(mark3d(Wd, 'cross', .45)), SK: shock(Wd, 0xff5a5a) });
  const checkAt = (Wd, CK, TG, t, a, at) => {                       // check pops at "a", the tag under it
    pinMark(Wd, CK, at[0], at[1], popE(P(a, a + .7, t)));
    TG.set([at[2], at[3], -1.5], popE(P(a + .7, a + 1.4, t)), 0, 1);
  };
  const badEyes = (Y, t, at, lx) => eyes(Y, t,
    { smile: t > at ? -.6 : .3, look: [lx, -.1], surprise: t > at && t < at + 5 ? 1 : 0, talk: t > at + 2 && t < 12 ? .35 * talkAmt(t, 71) : 0 },
    { smile: t > at ? -.5 : .3, look: [lx, -.1], surprise: t > at && t < at + 5 ? 1 : 0, talk: t > .8 && t < at ? .35 * talkAmt(t, 72) : 0 });
  const goodEyes = (Y, t, at, lx) => eyes(Y, t,
    { smile: t > at ? 1 : .3, look: [lx, .1], talk: t > at + 3 && t < at + 8 ? .3 * talkAmt(t, 91) : 0 },
    { smile: t > at ? .9 : .3, look: [lx, .1], talk: t > .8 && t < at + 1 ? .3 * talkAmt(t, 92) : 0 });

  // ================================================================ HOOK 0-14: extreme close-up on the calendar page, pull out to the two heroes lying on the counter; "?"
  function hook(dur) {
    const Wd = mkWorld({}); const Y = room(Wd, { cal: [-1.6, .7], win: [2.6, .7], hx: HXN });
    Wd.heroes = [Y.tube, Y.deo];
    const Q = makeBubble(Wd, [0, 1.0, -1.5], .66, .54, ['?'], '#ffffff', '#2f6ad0', -1);
    Wd.on(t => {
      sunSet(Y, t); Y.cal.rotation.z = .05 * Math.sin(t * 5) * (1 - .6 * P(0, 8, t)); Y.cal.rotation.x = .08 * Math.sin(t * 3.3);
      const k = popE(P(4.5, 5.3, t)); Q.visible = k > .01; Q.scale.setScalar(Math.max(.001, k * (1 + .06 * Math.sin(t * 4))));
      eyes(Y, t, { smile: -.2, look: [t < 5 ? .3 : .8, .1], talk: t > 5 && t < 9 ? .4 * talkAmt(t, 61) : 0 }, { smile: -.3, look: [-.8, .1], talk: t > 9 ? .4 * talkAmt(t, 62) : 0 });
    });
    Wd.fixed.push(Q); Wd.occ = []; Wd.center = [0, .8]; Wd.noQ = true;
    Wd.mustSee = [{ g: Y.cal, name: 'hook-calendar', from: 4, to: 14, minW: .1 }];
    Wd.cam = cuts([
      [3.5, V(pullOut, [-.3, .3, -1.6], 3.5, [3.6, 5.8], [.8, .9], [3, -3], [42, 42], 41)],
      [4, V(orbitShot, [0, .35, -1.6], 4, [5.6, 5.4], [1.4, 1.5], [-6, 5], [42, 42], 42)],
      [3.5, V(pushIn, [0, .3, -1.5], 3.5, [5.2, 4.7], [1.5, 1.3], [4, -4], [42, 41], 43, [1.8])],
      [3, V(pullOut, [0, .45, -1.6], 3, [5.2, 5.8], [1.6, 1.8], [-4, 4], [42, 43], 44)]]);
    return Wd;
  }

  // ================================================================ BEAT 1 (14, none): the oil jar and the soap bar slide in beside the heroes; an oily shine; tags
  function s1(dur) {
    const Wd = mkWorld({}); const Y = room(Wd, { win: [0,  1.3] });
    Wd.heroes = [Y.tube, Y.deo];
    const JB = board(Wd, -2.7, .9, 1.2, 1.25), SB = board(Wd, 2.7, .9, 1.1, 1.25);
    makeJar(JB, [-2.7, .03, -1.5]); makeSoap(SB, [2.7, .03, -1.5]);
    const gl = flat([[-.3, 0], [.3, 0], [.2, .05], [-.2, .05]], 0xffffff); gl.material.transparent = true;
    gl.rotation.x = -PI / 2; gl.position.set(0, .05, -.5); Wd.add(gl);
    const TJ = T2(Wd, .75, 'שמן', BLUEP, .3), TS = T2(Wd, .75, 'סבון', BLUEP, .3), TP = T2(Wd, .75, 'סיכה', BLUEP, .3);
    Wd.on(t => {
      sunSet(Y, t);
      JB.position.x = lerp(-1.8, 0, sm(P(0, 2.6, t))); SB.position.x = lerp(1.8, 0, sm(P(0, 2.6, t)));
      gl.visible = t > 4 && t < 9; gl.position.x = lerp(-3.4, 3.4, P(4, 9, t)); gl.material.opacity = .6 * Math.sin(P(4, 9, t) * PI);
      TJ.set([-2.7, 1.45, -1.7], popE(P(1.0, 1.7, t)) * (1 + .05 * Math.sin(t * 4)), 0, 1);
      TS.set([2.7, 1.9, -1.7], popE(P(1.4, 2.1, t)) * (1 + .05 * Math.sin(t * 4 + 1)), 0, 1);
      TP.set([0, 1.9, -1.7], popE(P(2.2, 2.9, t)) * (1 + .05 * Math.sin(t * 4 + 2)), 0, 1);
      eyes(Y, t, { smile: .3, look: [0, 0], talk: t > 2 && t < 6 ? .3 * talkAmt(t, 11) : 0 }, { smile: .3, look: [0, 0], talk: t > 6 && t < 12 ? .3 * talkAmt(t, 12) : 0 });
    });
    Wd.fixed.push(JB, SB);
    Wd.mustSee = [{ g: JB, name: 's1-jar', from: 3, to: 14, minW: .1 }, { g: SB, name: 's1-soap', from: 3, to: 14, minW: .1 }];
    Wd.occ = []; Wd.center = [0, .8];
    Wd.cam = camHi(-.2, .5, 210, [4.5, 4, 3, 2.5], .7, 6.2);
    return Wd;
  }

  // ================================================================ BEAT 2 (14, bad): a golden star on the wall above the jar (= pleasure); a barrier drops in front of the jar; red cross; tag
  function s2(dur) {
    const Wd = mkWorld({}); const Y = room(Wd, { win: [2.3,  1.3] });
    Wd.heroes = [Y.tube, Y.deo];
    const JB = board(Wd, -2.7, .78, 1.2, .5); makeJar(JB, [-2.7, .03, -1.5]);
    const SPB = board(Wd, -2.7, 1.35, .95, .6);
    const star = flat(starPts(.3, .12), 0xffc83a); star.position.set(-2.7, 1.35, WZ + .015); Wd.add(star);
    const BR = makeBarT(Wd, [-2.7, 0, -.9], .8, .18);
    const { CX, SK } = crossAt(Wd), TT = T2(Wd, .8, 'תענוג', REDP, .3);
    Wd.on(t => {
      sunSet(Y, t);
      const k = popE(P(.8, 1.6, t)); star.visible = k > .01; star.scale.setScalar(Math.max(.001, k * (1 + .06 * Math.sin(t * 4))));
      BR.position.y = lerp(2.2, 0, sm(P(1.5, 3.0, t)));
      crossTag(Wd, CX, SK, null, t, 3.2, [-.22, .4]);
      TT.set([-1.85, 1.95, -1.7], popE(P(1.0, 1.7, t)) * (1 + .05 * Math.sin(t * 4)), 0, 1);
      badEyes(Y, t, 3.2, -.6);
    });
    Wd.fixed.push(JB, SPB, BR);
    Wd.mustSee = [{ g: JB, name: 's2-jar', from: 0, to: 14, minW: .1 }, { g: BR, name: 's2-barrier', from: 3.5, to: 14, minW: .1 }, { g: SPB, name: 's2-star-plate', from: 0, to: 14, minW: .1 }];
    Wd.occ = []; Wd.center = [-.6, .8];
    Wd.cam = camHi(-.6, .5, 220, [4.5, 4, 3, 2.5], .9, 6.0);
    return Wd;
  }

  // ================================================================ BEAT 3 (14, good): a large plate with a red heart and a green pulse line drawn left to right above the heroes; green check; tag
  function s3(dur) {
    const Wd = mkWorld({}); const Y = room(Wd, { win: [2.3,  1.3] });
    Wd.heroes = [Y.tube, Y.deo];
    const HB = board(Wd, 0, 1.47, 1.5, 1.0);
    const heart = flat(heartPts(.022), 0xd33b3b); heart.position.set(0, 1.6, WZ + .015); Wd.add(heart);
    const PL = new THREE.Group(); PL.position.set(0, 1.05, WZ + .02); Wd.add(PL);
    const pp = [[-.6, 0], [-.38, 0], [-.28, .08], [-.18, -.08], [-.08, 0], [.6, 0]];
    const segs = pp.slice(0, -1).map((a, i) => segBox(PL, a, pp[i + 1], .035, 0x2e9a4a));
    const CK = noShadow(mark3d(Wd, 'check', .45)), TH = T2(Wd, .7, 'רפואה', GREENP, .3);
    Wd.on(t => {
      sunSet(Y, t);
      const k = popE(P(.4, 1.2, t)); heart.visible = k > .01; heart.scale.setScalar(Math.max(.001, k * (1 + .06 * Math.sin(t * 4))));
      segs.forEach((s, i) => { s.visible = t > 1.2 + i * .3; });
      checkAt(Wd, CK, TH, t, 2.6, [.42, .3, 1.0, 1.85]);
      goodEyes(Y, t, 2.6, -.6);
    });
    Wd.fixed.push(HB);
    Wd.mustSee = [{ g: HB, name: 's3-heart-plate', from: 0, to: 14, minW: .12 }];
    Wd.occ = []; Wd.center = [0, .8];
    Wd.cam = camHi(0, .5, 230, [4.5, 4, 3, 2.5], .7, 6.2);
    return Wd;
  }

  // ================================================================ BEAT 4 (16, good): a large floor diagram: a pink skin patch with a red scratch; the tube slides over and lays a cream line; the patch heals; check; tags
  function s4(dur) {
    const Wd = mkWorld({}); const Y = room(Wd, { win: [2.6,  .5] });
    Wd.heroes = [Y.tube, Y.deo];
    const PT = mkG(Wd, [0, .03, -.55]);
    const skin = new THREE.Mesh(new THREE.PlaneGeometry(1.5, 1.0), new THREE.MeshBasicMaterial({ color: 0xe8968e, side: THREE.DoubleSide })); skin.rotation.x = -PI / 2; skin.position.set(0, .01, 0); PT.add(skin);
    const scratch = box(.9, .025, .07, 0xc0392b); scratch.position.set(-.05, .02, 0); scratch.rotation.y = .3; scratch.material.transparent = true; PT.add(scratch);
    const cream = box(1, .025, .16, 0xfffaf0); cream.position.set(0, .03, 0); PT.add(cream);
    const TM = T2(Wd, .6, 'משחה', GREENP, .3), TF = T2(Wd, .6, 'פצע', GREENP, .3), CK = noShadow(mark3d(Wd, 'check', .45));
    Wd.on(t => {
      sunSet(Y, t);
      Y.tube.position.x = lerp(-HXN, -.75, sm(P(1.0, 4.0, t)));
      const cr = sm(P(4.5, 8.0, t)); cream.scale.x = Math.max(.001, .8 * cr); cream.position.x = -.4 + .4 * cr;
      scratch.material.opacity = 1 - P(7.5, 10.5, t); scratch.visible = scratch.material.opacity > .02;
      skin.material.color.lerpColors(skinC, healC, sm(P(8.5, 12.0, t)));
      checkAt(Wd, CK, TM, t, 4.6, [.42, .3, -.6, .5]);
      TF.set([.15, .2, -1.7], popE(P(5.2, 5.9, t)) * (1 + .05 * Math.sin(t * 3)), 0, 1);
      eyes(Y, t, { smile: t > 4.6 ? 1 : .3, look: [.6, 0], talk: t > .5 && t < 4 ? .3 * talkAmt(t, 41) : 0 }, { smile: t > 4.6 ? .9 : .3, look: [-.6, 0], talk: t > 9 && t < 14 ? .3 * talkAmt(t, 42) : 0 });
    });
    Wd.fixed.push(PT);
    Wd.mustSee = [{ g: PT, name: 's4-wound-diagram', from: 0, to: 16, minW: .12 }];
    Wd.occ = []; Wd.center = [.2, .8];
    Wd.cam = camHi(0, -.1, 240, [5, 4, 4, 3], 1.8, 5.0);
    return Wd;
  }

  // ================================================================ BEAT 5 (14, good): a plate with grey-green smell lines; the deodorant gives one soft puff; the lines fade one by one; check; tags
  function s5(dur) {
    const Wd = mkWorld({}); const Y = room(Wd, { win: [-2.6,  1.3] });
    Wd.heroes = [Y.tube, Y.deo];
    const SB5 = board(Wd, 1.35, 1.3, 1.4, 1.2);
    const lines = [0, 1, 2].map(i => waveMesh(SB5, .8, 1.65 - i * .25, .9, .06, .05, 0x8fa39a, 2, WZ + .015));
    const puff = ball(.14, 0xffffff); puff.material.transparent = true; puff.position.set(2.2, .55, -1.0); Wd.add(puff);
    const TR = T2(Wd, .6, 'ריח', GREENP, .3), TB = T2(Wd, .6, 'רע', GREENP, .3), CK = noShadow(mark3d(Wd, 'check', .45));
    Wd.on(t => {
      sunSet(Y, t);
      lines.forEach((m, i) => { m.material.opacity = 1 - P(2.5 + i * 2, 4.5 + i * 2, t); m.visible = m.material.opacity > .02; });
      const pk = P(2.8, 5.0, t); puff.visible = pk > 0 && pk < 1; puff.scale.setScalar(.6 + 1.2 * pk); puff.material.opacity = .85 * (1 - pk);
      TR.set([1.35, 2.2, -1.7], popE(P(1.0, 1.7, t)) * (1 + .05 * Math.sin(t * 3)), 0, 1);
      checkAt(Wd, CK, TB, t, 3.6, [.42, .3, -.4, 1.6]);
      goodEyes(Y, t, 3.6, -.6);
    });
    Wd.fixed.push(SB5);
    Wd.mustSee = [{ g: SB5, name: 's5-smell-plate', from: 0, to: 14, minW: .12 }];
    Wd.occ = []; Wd.center = [.6, .8];
    Wd.cam = camHi(.5, .5, 250, [4.5, 4, 3, 2.5], .7, 6.0);
    return Wd;
  }

  // ================================================================ BEAT 6 (14, bad): pink wavy good-smell lines with flower dots on a plate; a barrier drops beside the deodorant; red cross; tags
  function s6(dur) {
    const Wd = mkWorld({}); const Y = room(Wd, { win: [-2.6,  1.3] });
    Wd.heroes = [Y.tube, Y.deo];
    const PB = board(Wd, 1.35, 1.3, 1.5, 1.2);
    const pinks = [0, 1, 2].map(i => waveMesh(PB, .8, 1.65 - i * .25, .9, .06, .05, 0xf0789c, 2, WZ + .015));
    const FG = mkG(PB, [0, 0, WZ + .016]); flower(FG, .72, 1.3, .09, 0xf7a8c4, 0); flower(FG, 1.98, 1.3, .09, 0xf7a8c4, 0);
    const BR = makeBarT(Wd, [2.5, 0, -1.3], .9, .3);
    const { CX, SK } = crossAt(Wd), TP = T2(Wd, .6, 'ריח', REDP, .3), TG = T2(Wd, .6, 'טוב', REDP, .3);
    Wd.on(t => {
      sunSet(Y, t);
      pinks.forEach((m, i) => { m.visible = t > 1.2 + i * .9; });
      FG.visible = t > 3.0; FG.scale.setScalar(Math.max(.001, popE(P(3.0, 3.8, t))));
      BR.position.y = lerp(2.2, 0, sm(P(2.0, 3.4, t)));
      crossTag(Wd, CX, SK, null, t, 3.2, [.46, .3]);
      TP.set([1.35, 2.2, -1.7], popE(P(.8, 1.5, t)) * (1 + .05 * Math.sin(t * 4)), 0, 1);
      TG.set([-.4, 1.5, -1.7], popE(P(1.6, 2.3, t)) * (1 + .05 * Math.sin(t * 4 + 1)), 0, 1);
      badEyes(Y, t, 3.2, -.6);
    });
    Wd.fixed.push(PB, BR);
    Wd.mustSee = [{ g: PB, name: 's6-pink-plate', from: 2, to: 14, minW: .12 }, { g: BR, name: 's6-barrier', from: 3.6, to: 14, minW: .1 }];
    Wd.occ = []; Wd.center = [.5, .8];
    Wd.cam = camHi(.5, .5, 260, [4.5, 4, 3, 2.5], .7, 6.2);
    return Wd;
  }

  // ================================================================ ANSWER (20): heroes smiling side by side, the healed diagram and the heart plate; no cross
  function answer(dur) {
    const Wd = mkWorld({}); const Y = room(Wd, { y: .85, hx: HXN, riser: true, win: [3.0, 2.35] });
    Wd.heroes = [Y.tube, Y.deo];
    const HBA = board(Wd, -2.7, 1.9, 1.2, 1.2);
    const heart = flat(heartPts(.022), 0xd33b3b); heart.position.set(-2.7, 2.0, WZ + .015); Wd.add(heart);
    const PA = mkG(Wd, [2.7, .86, -1.3]); const healed = box(.9, .02, 1.0, 0xf6c9c3); healed.position.set(0, .01, 0); PA.add(healed);
    Wd.on(t => {
      Y.win.sun.position.y = Math.max(-.1, .18 - .018 * t);
      heart.scale.setScalar(1 + .06 * Math.sin(t * 4));
      eyes(Y, t, { smile: 1, look: [.2, .2], talk: .4 * talkAmt(t, 3) }, { smile: 1, look: [-.2, .2], talk: .3 * talkAmt(t, 4) });
    });
    Wd.fixed.push(HBA, PA);
    Wd.occ = []; Wd.center = [0, 1.3]; Wd.ansD = 6.4;
    Wd.camAns = cuts([[dur, HH(crane([0, 1.6, -1.0], { dur: dur, dist0: 5.2, dist1: 4.8, h0: .9, h1: 1.6, a0: 8, a1: -6, fov0: 42, fov1: 42, ease: 'out' }), 25)]]);
    return Wd;
  }

  return { hook, scenes: [s1, s2, s3, s4, s5, s6], answer };
};

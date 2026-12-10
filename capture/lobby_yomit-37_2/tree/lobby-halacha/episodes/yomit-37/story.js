// yomit-37 story: washing on Tisha BeAv. Storyboard A in storyboards_v38.md (10/12/2026). Built from yomit-36.
// NO people. Heroes: a two-handled washing CUP and a folded TOWEL, side by side on a low cloth on the floor. Function of local time only.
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
  const HS = 1.35, HXN = 1.2;             // hero scale, hero half distance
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

  const TOWEL = 0xa6d79a, TOWEL_FOLD = 0xc9e9bd, TOWEL_INK = 0x2f5a2a;
  const TOWEL_B = 0x8cc283, TOWEL_LOOP = 0xe2f5da;
  const layer = (par, w, h, depth, col, p, wave) => {                // one soft folded layer: half-round fold ends, wavy lower hem, bevelled (no sharp edge, no outline)
    const sh = new THREE.Shape(), a = w / 2 - h / 2, b = h / 2;
    sh.moveTo(-a, -b);
    for (let i = 1; i <= 24; i++) { const x = -a + 2 * a * i / 24; sh.lineTo(x, -b + wave * Math.sin(i / 24 * PI * 6)); }
    sh.absarc(a, 0, b, -PI / 2, PI / 2, false); sh.lineTo(-a, b); sh.absarc(-a, 0, b, PI / 2, PI * 1.5, false);
    const geo = new THREE.ExtrudeGeometry(sh, { depth: depth - .08, bevelEnabled: true, bevelThickness: .04, bevelSize: .03, bevelOffset: -.03, bevelSegments: 4, curveSegments: 12 });
    const m = new THREE.Mesh(geo, toonOf(col)); m.position.set(p[0], p[1], p[2] - (depth - .08) / 2); par.add(m); return m;
  };
  const CLOTH = 0xb8e0f0;
  const roundRect = (w, h, rad) => { const sh = new THREE.Shape(), a = w / 2, b = h / 2;
    sh.moveTo(-a + rad, -b); sh.lineTo(a - rad, -b); sh.quadraticCurveTo(a, -b, a, -b + rad); sh.lineTo(a, b - rad); sh.quadraticCurveTo(a, b, a - rad, b);
    sh.lineTo(-a + rad, b); sh.quadraticCurveTo(-a, b, -a, b - rad); sh.lineTo(-a, -b + rad); sh.quadraticCurveTo(-a, -b, -a + rad, -b); return sh; };
  const soft = (par, w, h, rad, depth, col, p) => {                  // a soft rounded slab with an ink line round its front
    const sh = roundRect(w, h, rad);
    const m = new THREE.Mesh(new THREE.ExtrudeGeometry(sh, { depth, bevelEnabled: false, curveSegments: 10 }), toonOf(col)); m.position.set(p[0], p[1], p[2] - depth / 2); par.add(m);
    const pts = sh.getPoints(10).map(q => new THREE.Vector3(p[0] + q.x, p[1] + q.y, p[2] + depth / 2 + .003)), path = new THREE.CurvePath();
    for (let i = 0; i < pts.length; i++) { const a = pts[i], b = pts[(i + 1) % pts.length]; if (a.distanceTo(b) > 1e-4) path.add(new THREE.LineCurve3(a, b)); }
    par.add(new THREE.Mesh(new THREE.TubeGeometry(path, 120, .01, 6, true), new THREE.MeshBasicMaterial({ color: TOWEL_INK })));
    return m;
  };

  // ---------------------------------------------------------------- the room: wall, floor, cloth, the two heroes (washing cup + towel), window, calendar
  function room(Wd, o) {
    o = o || {}; const Y0 = o.y || 0, HX = o.hx || HXN, hy = Y0 + .03;
    Wd.on((t, cam) => { Wd.camObj = cam; Wd.slots = []; });
    const back = box(18, 6.4, .2, WALLC); back.position.set(0, 2.5, -2.4); Wd.add(back); WALLMAT = back.material;
    const floor = box(18, .1, 10, CLR_FLOOR); floor.position.set(0, -.05, -1.2); Wd.add(floor);
    if (o.riser) { const rs = box(9.6, Y0, 2.1, 0xb98a5a); rs.position.set(0, Y0 / 2, -1.3); Wd.add(rs); }
    const cloth = makeCloth(Wd, Y0, o.riser ? 8.8 : 8.4);
    // CUP (hero): a copper washing cup, wider at the top, rim, foot ring and TWO loop handles; face on the front
    const cup = new THREE.Group(); cup.position.set(-HX, hy, -1.25); cup.scale.setScalar(HS); Wd.add(cup);
    cy(cup, .27, .29, .06, 0x8a4a22, [0, .03, 0]);
    cy(cup, .34, .27, .46, 0xd08a4a, [0, .29, 0]);
    cy(cup, .37, .37, .05, 0xa8602c, [0, .545, 0]);
    cy(cup, .31, .31, .02, 0x8fc4ee, [0, .575, 0]);
    cy(cup, .325, .325, .03, 0xe8b070, [0, .46, 0]);
    [-1, 1].forEach(sd => {
      const h = new THREE.Mesh(new THREE.TorusGeometry(.15, .035, 8, 24, PI), toonOf(0xa8602c));
      h.rotation.z = -sd * PI / 2; h.position.set(sd * .32, .32, 0); cup.add(h);
    });
    const cupF = face(Wd, { w: .34, parent: cup, pos: [0, .25, .34], seed: 31 });
    // TOWEL (hero): a folded terry towel - three soft layers with round fold ends, a little offset, two close shades, wavy front hem, terry loops
    const towel = new THREE.Group(); towel.position.set(HX, hy, -1.25); towel.scale.setScalar(HS); Wd.add(towel);
    layer(towel, .84, .13, .22, TOWEL_B, [.025, .095, -.01], .012);
    layer(towel, .8, .12, .22, TOWEL, [-.03, .215, .005], .01);
    layer(towel, .78, .29, .2, TOWEL_B, [.012, .415, -.012], .008);
    layer(towel, .72, .25, .22, TOWEL, [.012, .425, .004], 0);
    [[-.3, .46], [-.25, .35], [-.31, .31], [.29, .48], [.33, .37], [.25, .33], [-.22, .22], [.04, .2], [.24, .23], [-.14, .09], [.18, .1], [.31, .08], [-.31, .1]]
      .forEach(([x, y], i) => disc(towel, .014, TOWEL_LOOP, [x, y, .117 + (i % 3) * .0006]));
    const towelF = face(Wd, { w: .34, parent: towel, pos: [0, .41, .122], seed: 32 });
    const win = makeWin(Wd, o.win || [-3.1, 1.6]);
    const cal = o.cal ? makeCal(Wd, o.cal) : null;
    const Y = { cup, cupF, towel, towelF, cloth, win, cal, hy, HX };
    Wd.heroes = [cup, towel]; Wd.pair = [cup, towel]; Wd.fixed = cal ? [win.g, cal] : [win.g];
    return Y;
  }
  const eyes = (Y, t, a, b) => { F(Y.cupF, t, a); F(Y.towelF, t, b); };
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
  function makeTap(par, p, col) {                                   // a wall tap: flange, pipe, down spout, cross handle and a colour dot
    const g = mkG(par, p);
    disc(g, .17, 0x9aa3ad, [0, 0, .005]); disc(g, .11, col, [0, 0, .012]);
    bx(g, .1, .1, .3, 0xb8c2cc, [0, -.17, .15]);
    bx(g, .12, .2, .12, 0xb8c2cc, [0, -.27, .3]);
    bx(g, .15, .05, .15, 0x7c8691, [0, -.39, .3]);
    bx(g, .05, .14, .05, 0x7c8691, [0, -.06, .26]); bx(g, .26, .05, .05, col, [0, .02, .26]);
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

  // ================================================================ HOOK 0-14: close-up on the calendar page, pull out to the heroes; mud-stained plate; "?"
  function hook(dur) {
    const Wd = mkWorld({}); const Y = room(Wd, { cal: [0, 1.22], win: [-2.75, 1.3], hx: 1.3 });
    const PB = mkG(Wd, [0, .12, -1.45]); const pl = makePlate(PB, [0, 0, 0]);
    const Q = makeBubble(Wd, [1.6, 1.45, -1.5], .66, .54, ['?'], '#ffffff', '#2f6ad0', -1);
    Wd.on(t => {
      sunSet(Y, t); Y.cal.rotation.z = .05 * Math.sin(t * 5) * (1 - .6 * P(0, 8, t)); Y.cal.rotation.x = .08 * Math.sin(t * 3.3);
      pl.dg.rotation.z = .06 * Math.sin(t * 2);
      pl.spots.forEach((q, i) => q.scale.setScalar(Math.max(.001, popE(P(2.5 + i * .5, 3.1 + i * .5, t)) * (1 + .08 * Math.sin(t * 4 + i)))));
      const k = popE(P(4.5, 5.3, t)); Q.visible = k > .01; Q.scale.setScalar(Math.max(.001, k * (1 + .06 * Math.sin(t * 4))));
      eyes(Y, t, { smile: -.2, look: [t < 5 ? .3 : .8, .1], talk: t > 5 && t < 9 ? .4 * talkAmt(t, 61) : 0 }, { smile: -.3, look: [-.8, .1], talk: t > 9 ? .4 * talkAmt(t, 62) : 0 });
    });
    Wd.fixed.push(PB, Q); Wd.occ = []; Wd.center = [0, .8]; Wd.noQ = true;
    Wd.mustSee = [{ g: PB, name: 'hook-mud-plate', from: 4, to: 14, minW: .08 }];
    Wd.cam = cuts([
      [3.5, V(pullOut, [0, .8, -1.5], 3.5, [4.8, 5.6], [.45, .6], [3, -3], [42, 42], 41)],
      [4, V(orbitShot, [0, .6, -1.3], 4, [5.6, 5.4], [.7, .75], [-6, 5], [42, 42], 42)],
      [3.5, V(pushIn, [0, .55, -1.2], 3.5, [5.2, 4.7], [.8, .65], [4, -4], [42, 41], 43, [1.8])],
      [3, V(pullOut, [0, .6, -1.3], 3, [5.2, 5.8], [.6, .75], [-4, 4], [42, 43], 44)]]);
    return Wd;
  }

  // ================================================================ BEAT 1 (14, bad): two wall taps (hot = red, cold = blue) run; barrier drops in front; cross; tags
  function s1(dur) {
    const Wd = mkWorld({}); const Y = room(Wd, { win: [.85, 1.6] });
    Y.cup.position.x = .6; Y.towel.position.x = 2.4;
    const B = board(Wd, -1.65, .62, 2.2, 1.2);
    const hot = makeTap(B, [-1.1, 1.0, WZ + .02], 0xd33b3b), cold = makeTap(B, [-2.2, 1.0, WZ + .02], 0x2f6ad0);
    const w1 = makeStream(B, [-1.1, .6, WZ + .32], .55), w2 = makeStream(B, [-2.2, .6, WZ + .32], .55);
    [-1.1, -2.2].forEach(x => { cy(B, .27, .2, .13, 0xdfe6ee, [x, .065, WZ + .32]); });
    const BR = mkG(B, [0, 0, 0]); const bar = makeBarT(BR, [-1.65, 0, -1.45], 1.9, .42);
    const { CX, SK } = crossAt(Wd), TH = T2(Wd, .5, 'חם', REDP, .3), TC = T2(Wd, .5, 'קר', BLUEP, .3);
    Wd.on(t => {
      sunSet(Y, t);
      const k = P(1.0, 1.8, t); w1.set(t, k); w2.set(t, P(1.5, 2.3, t));
      hot.rotation.z = .03 * Math.sin(t * 7) * k; cold.rotation.z = -.03 * Math.sin(t * 7) * k;
      const d = sm(P(2.8, 3.5, t)); bar.scale.y = Math.max(.001, d); bar.visible = t > 2.8; bar.rotation.z = .02 * Math.sin(t * 9) * (t > 3.5 && t < 5.5 ? 1 : 0);
      crossTag(Wd, CX, SK, null, t, 3.5, [.02, .44]);
      TH.set([-1.1, 1.52, -1.7], popE(P(1.2, 1.9, t)) * (1 + .05 * Math.sin(t * 4)), 0, 1);
      TC.set([-2.2, 1.52, -1.7], popE(P(1.7, 2.4, t)) * (1 + .05 * Math.sin(t * 4 + 2)), 0, 1);
      badEyes(Y, t, 3.5, -.8);
    });
    Wd.fixed.push(B); Wd.mustSee = [{ g: B, name: 's1-taps', from: 0, to: 14, minW: .14 }, { g: BR, name: 's1-barrier', from: 3.5, to: 14, minW: .12 }];
    Wd.occ = []; Wd.center = [LT, .8];
    Wd.cam = camHi(-.1, .72, 110, [4.5, 4, 3, 2.5], .7, 5.7);
    return Wd;
  }

  // ================================================================ BEAT 2 (14, bad): a small bowl of water on the floor, one drop, one small ripple ring; barrier; cross; tags
  function s2(dur) {
    const Wd = mkWorld({}); const Y = room(Wd, { win: [-1.45, 0.85], hx: 2.3 });
    const B = mkG(Wd, [-.5, .03, -1.2]); B.scale.setScalar(1.4);
    cy(B, .62, .45, .3, 0xe8eef4, [0, .15, 0]); cy(B, .65, .65, .04, 0xf4f7fa, [0, .31, 0]); cy(B, .6, .6, .02, 0x7cc4f2, [0, .34, 0]);
    face2(B, .82, .7, 0x7cc4f2, [0, .352, 0]).rotation.x = -PI / 2;                    // the water surface itself (the measured part)
    const lip = new THREE.Mesh(new THREE.TorusGeometry(.625, .035, 8, 48), toonOf(0xf4f7fa)); lip.rotation.x = PI / 2; lip.position.y = .36; B.add(lip);
    const ring = new THREE.Mesh(new THREE.TorusGeometry(.2, .018, 6, 40), new THREE.MeshBasicMaterial({ color: 0xffffff })); ring.rotation.x = PI / 2; ring.position.y = .37; B.add(ring);
    const dr = dropMesh(B, 1.2, 0x2f8fe0, [0, 1.1, 0]);
    const BR = mkG(Wd, [0, 0, 0]); const bar = makeStand(BR, [1.05, 0, -.95], .95);
    const { CX, SK } = crossAt(Wd), TA = T2(Wd, .8, 'אפילו', REDP, .3), TM = T2(Wd, .7, 'מעט', REDP, .3);
    Wd.on(t => {
      sunSet(Y, t);
      const u = P(.8, 2.2, t); dr.visible = u > 0 && u < 1; dr.position.y = lerp(1.2, .42, u * u);
      const r = t > 2.2 ? ((t - 2.2) * .45) % 1 : 0; ring.visible = t > 2.2; ring.scale.setScalar(.5 + 1.9 * r);
      const d = sm(P(3.2, 3.9, t)); bar.scale.y = Math.max(.001, d); bar.visible = t > 3.2; bar.rotation.z = .025 * Math.sin(t * 9) * (t > 3.9 && t < 5.9 ? 1 : 0);
      crossTag(Wd, CX, SK, null, t, 3.9, [0, .46]);
      TA.set([.45, 1.35, -1.4], popE(P(1.4, 2.1, t)) * (1 + .05 * Math.sin(t * 4)), 0, 1);
      TM.set([-1.1, 1.2, -1.4], popE(P(2.2, 2.9, t)) * (1 + .05 * Math.sin(t * 4 + 2)), 0, 1);
      eyes(Y, t, { smile: t > 3.9 ? -.6 : .3, look: [.8, -.3], surprise: t > 3.9 && t < 9 ? 1 : 0, talk: t > 6 && t < 12 ? .35 * talkAmt(t, 81) : 0 }, { smile: t > 3.9 ? -.5 : .3, look: [-.8, -.3], surprise: t > 3.9 && t < 9 ? 1 : 0, talk: t > 1 && t < 3.9 ? .35 * talkAmt(t, 82) : 0 });
    });
    Wd.fixed.push(B, BR); Wd.mustSee = [{ g: B, name: 's2-bowl', from: 0, to: 14, minW: .14 }, { g: BR, name: 's2-barrier', from: 3.9, to: 14, minW: .12 }];
    Wd.occ = []; Wd.center = [0, .8];
    Wd.cam = camHi(0, .05, 120, [4.5, 4, 3, 2.5], 1.5, 5.6);
    return Wd;
  }

  // ================================================================ BEAT 3 (14, good): the cup tips by itself, its stream washes the mud off the white plate, blot by blot; check; tag
  function s3(dur) {
    const Wd = mkWorld({}); const Y = room(Wd, { win: [-3.1, 1.6] });
    Y.cup.position.x = .15; Y.towel.position.x = 2.4;
    const B = board(Wd, -1.65, .62, 1.12, 1.05);
    const pl = makePlate(B, [-1.6, .03, -1.25]); pl.g.scale.setScalar(1.35);
    const WT = mkG(B, [0, 0, 0]);
    const A = [-.45, 1.12, -1.05], Z = [-1.55, .78, -1.08];
    const rib = face2(WT, Math.hypot(A[0] - Z[0], A[1] - Z[1]), .035, 0x9fd0f6, [(A[0] + Z[0]) / 2, (A[1] + Z[1]) / 2 + .13, -1.09]); rib.rotation.z = Math.atan2(A[1] - Z[1], A[0] - Z[0]);
    const drops = Array.from({ length: 14 }, () => dropMesh(WT, .95, 0x2f8fe0));
    const arc = u => [lerp(A[0], Z[0], u), lerp(A[1], Z[1], u) + .22 * Math.sin(u * PI), lerp(A[2], Z[2], u)];
    const run = [-1.55, -1.66, -1.5].map((x, i) => dropMesh(WT, .8, 0x2f8fe0, [x, .4, -1.0]));
    const CK = noShadow(mark3d(Wd, 'check', .45)), TG = T2(Wd, .85, 'לכלוך', GREENP, .3);
    Wd.on(t => {
      sunSet(Y, t);
      const tip = sm(P(1.2, 2.2, t)) * (1 - sm(P(10.5, 11.8, t)));
      Y.cup.rotation.z = .38 * tip + .025 * Math.sin(t * 5) * tip; Y.cup.position.y = Y.hy + .16 * tip;
      const on = t > 2.0 && t < 11; rib.visible = on;
      drops.forEach((m, i) => { const u = (((t * .9 + i / 14) % 1) + 1) % 1, p = arc(u), q = arc(Math.min(1, u + .05));
        m.visible = on && u < clamp((t - 2) * 1.2, 0, 1); m.position.set(p[0], p[1], p[2]); m.rotation.z = Math.atan2(q[1] - p[1], q[0] - p[0]) + PI / 2; });
      run.forEach((m, i) => { const u = (((t * .8 + i * .33) % 1) + 1) % 1; m.visible = t > 3 && t < 11.5; m.position.y = .6 - .5 * u; });
      pl.spots.forEach((q, i) => { const k = 1 - P(3.4 + i * 2.2, 5.0 + i * 2.2, t); q.visible = k > .02; q.scale.setScalar(Math.max(.001, k)); q.position.y = [.14, .08, -.13][i] - .12 * (1 - k); });
      checkAt(Wd, CK, TG, t, 2.6, [.2, .46, .5, 1.55]);
      eyes(Y, t, { smile: t > 2.6 ? 1 : .3, look: [-.9, -.2], talk: t > 4 && t < 9 ? .3 * talkAmt(t, 91) : 0 }, { smile: t > 2.6 ? .9 : .3, look: [-.8, -.2], talk: t > 9 && t < 12.5 ? .35 * talkAmt(t, 92) : 0 });
    });
    Wd.fixed.push(B); Wd.mustSee = [{ g: B, name: 's3-plate', from: 0, to: 14, minW: .12 }, { g: WT, name: 's3-stream', from: 3, to: 10.5, minW: .08 }];
    Wd.occ = []; Wd.center = [LT, .8];
    Wd.cam = camHi(-.05, .7, 130, [4.5, 4, 3, 2.5], .8, 5.6);
    return Wd;
  }

  // ================================================================ BEAT 4 (16): a wall bar of three equal joints and a fourth plain part; water fills the three and stops at the marker; tag
  function s4(dur) {
    const Wd = mkWorld({}); const Y = room(Wd, { win: [-3.2, 1.7], hx: 2.4 });
    const B = board(Wd, 0, 1.05, 2.9, .62);
    const z = WZ + .03, Y1 = 1.05, JW = .55, R = 1.3;               // right end = the start (right to left)
    const mid = R - (3 * JW + .86) / 2, len = 3 * JW + .86;
    face2(B, len + .06, .52, 0x4a3320, [mid, Y1, z]); face2(B, len, .46, 0xf6d56a, [mid, Y1, z + .004]);
    const water = new THREE.Group(); water.position.set(R, Y1, z + .008); B.add(water);
    face2(water, 3 * JW, .46, 0x7cc4f2, [-1.5 * JW, 0, 0]);
    for (let x = R - .11; x > R - len + .05; x -= .11) face2(B, .014, .09, 0x4a3320, [x, Y1 - .18, z + .012]);
    for (let i = 0; i <= 3; i++) { face2(B, .045, .54, 0x2b1c10, [R - JW * i, Y1, z + .016]);
      const tri = flat([[-.07, .09], [.07, .09], [0, 0]], 0x2b1c10); tri.position.set(R - JW * i, Y1 + .27, z + .016); B.add(tri); }
    const MK = mkG(B, [R - 3 * JW, Y1, z + .02]);
    face2(MK, .13, .9, 0xd33b3b, [0, 0, .004]);
    const fl = flat([[0, 0], [-.3, -.1], [0, -.2]], 0xd33b3b); fl.position.set(-.05, .45, .008); MK.add(fl);
    const nums = [0, 1, 2].map(i => { const g = mkG(B, [R - JW * (i + .5), Y1 + .06, z + .03]); textPl(g, .2, .24, String(i + 1), '#14408f', [0, 0, 0]); return g; });
    const TG = T2(Wd, .9, 'קשרים', BLUEP, .3);
    Wd.on(t => {
      sunSet(Y, t);
      const k = sm(P(2.0, 3.4, t)) / 3 + sm(P(4.4, 5.8, t)) / 3 + sm(P(6.8, 8.2, t)) / 3;
      water.visible = k > .01; water.scale.x = Math.max(.001, k);
      nums.forEach((m, i) => { const a = 3.4 + i * 2.4; m.visible = t > a; m.scale.setScalar(Math.max(.001, popE(P(a, a + .6, t)) * (.9 + .12 * Math.sin(t * 4 + i)))); });
      MK.scale.setScalar(1 + (t > 8.2 ? .1 * Math.abs(Math.sin(t * 3.5)) : .02 * Math.sin(t * 2)));
      TG.set([.4, 1.72, -1.7], popE(P(1.0, 1.7, t)) * (1 + .05 * Math.sin(t * 3)), 0, 1);
      eyes(Y, t, { smile: t > 8.2 ? .9 : .3, look: [.8, .5], talk: t > 2 && t < 8 ? .35 * talkAmt(t, 101) : 0 }, { smile: t > 8.2 ? .9 : .3, look: [-.8, .5], talk: t > 9 && t < 14 ? .35 * talkAmt(t, 102) : 0 });
    });
    Wd.fixed.push(B); Wd.mustSee = [{ g: B, name: 's4-joint-bar', from: 0, to: 16, minW: .25 }, { g: MK, name: 's4-marker', from: 0, to: 16, minW: .01 }];
    Wd.occ = []; Wd.center = [0, .8];
    Wd.cam = cuts([
      [5, V(orbitShot, [0, .75, -1.5], 5, [6.2, 5.9], [.5, .45], [-4, 3], [42, 42], 141)],
      [4.5, V(pushIn, [0, .8, -1.6], 4.5, [5.8, 5.3], [.45, .4], [3, -3], [42, 41], 142, [1.5])],
      [3.5, V(orbitShot, [0, .75, -1.5], 3.5, [5.6, 5.9], [.4, .55], [-3, 4], [41, 42], 143)],
      [3, V(pullOut, [0, .75, -1.4], 3, [5.9, 6.4], [.55, .7], [3, -2], [42, 42], 144)]]);
    return Wd;
  }

  // ================================================================ BEAT 5 (14, bad): an eye icon; drops fly toward it and a barrier stops them; cross; tag
  function s5(dur) {
    const Wd = mkWorld({}); const Y = room(Wd, { win: [.9, 1.65] });
    Y.cup.position.x = .85; Y.towel.position.x = 2.55;
    const B = board(Wd, -1.85, 1.0, 1.35, .9);
    rim(B, -1.85, 1.0, 1.35, .9); const eye = makeEye(B, [-1.85, 1.0, WZ + .03], 1.05);
    const WT = mkG(Wd, [0, 0, 0]);
    const drops = Array.from({ length: 6 }, () => dropMesh(WT, 1.1, 0x2f8fe0));
    const BR = mkG(Wd, [-.75, 0, -1.4]);
    const post = mkG(BR, [0, 0, 0]);
    face2(post, .13, 1.05, 0xd33b3b, [0, .96, .051]); bx(post, .13, 1.45, .1, 0xd33b3b, [0, .76, 0]); [.3, .62, .94, 1.26].forEach(y => bx(post, .135, .13, .105, 0xffffff, [0, y, .003]));
    bx(post, .42, .07, .3, 0x8a1a1a, [0, .035, 0]);
    const { CX, SK } = crossAt(Wd), TG = T2(Wd, .9, 'עיניים', REDP, .3);
    Wd.on(t => {
      sunSet(Y, t);
      const d = sm(P(2.4, 3.1, t)); post.position.y = lerp(1.6, 0, d); post.visible = t > 2.2; post.rotation.z = .03 * Math.sin(t * 9) * (t > 3.1 && t < 5 ? 1 : 0);
      drops.forEach((m, i) => {
        const u = (((t * .55 + i / 6) % 1) + 1) % 1, y0 = .75 + .12 * (i % 3);
        const stop = t > 3.0, hit = .72;
        let x = lerp(.05, -1.35, u), y = y0 + .28 * Math.sin(u * PI);
        if (stop && u > hit * .6) { const w = (u - hit * .6) / (1 - hit * .6); x = lerp(lerp(.05, -1.35, hit * .6), -.62, Math.sin(w * PI * .5)); if (w > .6) { x = -.62 + .45 * (w - .6); y = y0 + .28 - 1.0 * (w - .6); } }
        m.position.set(x, y, -1.35); m.rotation.z = -PI / 2; m.visible = t > .6;
      });
      eye.ir.position.x = .06 * Math.sin(t * 1.8); eye.g.scale.setScalar(1.05 + .03 * Math.sin(t * 3));
      crossTag(Wd, CX, SK, null, t, 3.2, [-.08, .45]);
      TG.set([-1.85, 1.7, -1.7], popE(P(1.0, 1.7, t)) * (1 + .05 * Math.sin(t * 3)), 0, 1);
      badEyes(Y, t, 3.2, -.9);
    });
    Wd.fixed.push(B, BR); Wd.mustSee = [{ g: B, name: 's5-eye', from: 0, to: 14, minW: .1 }, { g: BR, name: 's5-barrier', from: 3.2, to: 14, minW: .01 }];
    Wd.occ = []; Wd.center = [LT, .8];
    Wd.cam = camHi(-.05, .75, 150, [4.5, 4, 3, 2.5], .6, 5.8);
    return Wd;
  }

  // ================================================================ BEAT 6 (14, good): the towel dries (many drops become two tiny ones), a damp cloth patch glides on a dotted path to the eye; check; tag
  function s6(dur) {
    const Wd = mkWorld({}); const Y = room(Wd, { win: [.9, 1.65] });
    Y.towel.position.x = .75; Y.cup.position.x = 2.55;
    const B = board(Wd, -1.95, 1.0, 1.35, .9);
    rim(B, -1.95, 1.0, 1.35, .9); const eye = makeEye(B, [-1.95, 1.0, WZ + .03], 1.05);
    // drops sit on the two side margins of the towel, never over its face
    const wet = [[-.28, .44], [.28, .42], [-.27, .22], [.27, .2], [-.22, .5], [.23, .52], [-.31, .35], [.31, .33]].map(([x, y], i) => dropMesh(Y.towel, .65, 0x2f8fe0, [x, y, .121 + i * .0005]));
    const PA = mkG(Wd, [0, 0, 0]);     const at = u => [lerp(-.12, -.8, u), lerp(.34, .66, u) + .3 * Math.sin(u * PI), -1.6];
    { const a = at(0), b = at(1), ln = face2(PA, Math.hypot(b[0] - a[0], b[1] - a[1]), .03, 0xa8d8a8, [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2, a[2] - .01]); ln.rotation.z = Math.atan((b[1] - a[1]) / (b[0] - a[0])); }
    const dots = Array.from({ length: 11 }, (_, i) => { const p = at(i / 10); return disc(PA, .04, 0x1f7a2f, p); });
    const pat = mkG(Wd, [0, 0, 0]);
    const clothDrops = [];
    { const wavy = (a, b, col, z) => { const sh = new THREE.Shape(), C = [[-a, -b], [a, -b], [a, b * .1], [a * .45, b], [-a, b]];
        let n = 0; C.forEach((u, k) => { const v = C[(k + 1) % C.length], dx = v[0] - u[0], dy = v[1] - u[1], L = Math.hypot(dx, dy);
          for (let i = 0; i < 16; i++) { const f = i / 16, w = k === 2 ? 0 : .022 * Math.sin(f * PI * 4); const x = u[0] + dx * f + dy / L * w, y = u[1] + dy * f - dx / L * w; n++ ? sh.lineTo(x, y) : sh.moveTo(x, y); } });
        const m = new THREE.Mesh(new THREE.ShapeGeometry(sh), new THREE.MeshBasicMaterial({ color: col, side: THREE.DoubleSide })); m.position.z = z; pat.add(m); };
      face2(pat, .56, .3, CLOTH, [-.04, -.05, .004]);                // the cloth's own middle (the measured part)
      wavy(.37, .26, 0x3d6f86, 0); wavy(.352, .243, CLOTH, .002);
      const fold = (pts, col, z) => { const m = flat(pts, col); m.position.z = z; pat.add(m); };
      fold([[.37, .02], [.15, .27], [.07, -.01]], 0x3d6f86, .006); fold([[.35, .025], [.152, .247], [.085, .005]], 0xe4f4fb, .008);   // the corner turned over onto the cloth
      [[-.2, .05, .26, .5], [-.05, -.1, .3, .35]].forEach(([x, y, l, a]) => { const f = face2(pat, l, .012, 0x86b9d0, [x, y, .006]); f.rotation.z = a; });  // soft creases
      [[-.43, .08], [.44, .12], [.4, -.18]].forEach(([x, y]) => clothDrops.push(dropMesh(pat, .75, 0x2f8fe0, [x, y, .01]))); }
    const CK = noShadow(mark3d(Wd, 'check', .45)), TG = T2(Wd, .8, 'לחות', GREENP, .3);
    Wd.on(t => {
      sunSet(Y, t);
      const dry = sm(P(1.0, 4.4, t));
      wet.forEach((m, i) => { const keep = i < 2, k = keep ? lerp(.65, .3, dry) : .65 * (1 - dry); m.visible = k > .03; m.scale.setScalar(Math.max(.001, k * (1 + .1 * Math.sin(t * 4 + i)))); });
      dots.forEach((d, i) => { d.visible = t > 4.4 + i * .1; d.scale.setScalar(1 + .3 * Math.max(0, Math.sin(t * 5 - i * .7))); });
      const g = sm(P(5.8, 9.4, t)), p = at(g); pat.position.set(p[0], p[1] + .36 + (g > .98 ? .04 * Math.sin(t * 4) : 0), p[2] + .05);
      pat.visible = t > 4.6; pat.rotation.z = .12 * Math.sin(t * 3); clothDrops.forEach((m, i) => m.scale.setScalar(.75 * (1 + .18 * Math.sin(t * 5 + i * 2)))); pat.scale.setScalar(Math.max(.001, popE(P(4.6, 5.3, t))));
      eye.ir.position.x = .05 * Math.sin(t * 1.5);
      checkAt(Wd, CK, TG, t, 3.2, [0, .46, -.2, 1.6]);
      eyes(Y, t, { smile: t > 3.2 ? .9 : .3, look: [-.9, .1], talk: t > 9 && t < 12.5 ? .3 * talkAmt(t, 121) : 0 }, { smile: t > 3.2 ? 1 : .3, look: [-.8, .1], talk: t > 1 && t < 7 ? .3 * talkAmt(t, 122) : 0 });
    });
    Wd.fixed.push(B, PA, pat); Wd.mustSee = [{ g: PA, name: 's6-dotted-path', from: 6, to: 14, minW: .07 }, { g: pat, name: 's6-damp-cloth', from: 6, to: 14, minW: .06 }, { g: B, name: 's6-eye', from: 0, to: 14, minW: .1 }];
    Wd.occ = []; Wd.center = [LT, .8];
    Wd.cam = camHi(-.1, .75, 160, [4.5, 4, 3, 2.5], .65, 5.8);
    return Wd;
  }

  // ================================================================ ANSWER (20): heroes smiling, the plate clean, calendar page; no cross
  function answer(dur) {
    const Wd = mkWorld({}); const Y = room(Wd, { y: .85, hx: 2.0, riser: true, cal: [2.7, 2.1], win: [-3.1, 2.45] });
    const pl = makePlate(Wd, [-3.05, .88, -1.3]); pl.g.scale.setScalar(.85); pl.spots.forEach(q => { q.visible = false; });
    const sp = sparks(Wd, [-3.05, 1.25, -1.1], .45);
    Wd.on(t => {
      Y.win.sun.position.y = Math.max(-.1, .18 - .018 * t);
      pl.dg.rotation.z = .08 * Math.sin(t * 1.7); sparkUp(sp, t, 1);
      Y.cup.rotation.z = .08 * Math.sin(t * 1.5); Y.towel.rotation.y = .12 * Math.sin(t * 1.3);
      eyes(Y, t, { smile: 1, look: [.2, .2], talk: .4 * talkAmt(t, 3) }, { smile: 1, look: [-.2, .2], talk: .3 * talkAmt(t, 4) });
    });
    Wd.occ = []; Wd.center = [0, 1.3]; Wd.ansD = 6.4;
    Wd.camAns = cuts([[dur, HH(crane([0, 1.6, -1.0], { dur: dur, dist0: 5.2, dist1: 4.8, h0: .9, h1: 1.6, a0: 8, a1: -6, fov0: 42, fov1: 42, ease: 'out' }), 25)]]);
    return Wd;
  }

  return { hook, scenes: [s1, s2, s3, s4, s5, s6], answer };
};

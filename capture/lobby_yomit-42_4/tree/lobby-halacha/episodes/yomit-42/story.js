// yomit-42 story (15/12/2026): meat and wine on 10 Av - Ashkenazim from midday, Sefaradim after sunset. Storyboard A in storyboards_v43.md. Built from yomit-41.
// NO people. Heroes: a low meat POT (lid, two side handles) and a small wine BARREL lying on its side, side by side on the counter. Function of local time only.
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
  const toonOf = col => box(.01, .01, .01, col).material;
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
  const dropMesh = (par, k, col, p) => {                           // a flat tear-shaped drop
    const pts = [[0, .12]]; for (let i = 0; i <= 10; i++) { const a = .35 - i / 10 * (PI + .7); pts.push([.07 * Math.cos(a), .07 * Math.sin(a)]); }
    const m = flat(pts, col || 0x2f8fe0); m.scale.setScalar(k || 1); if (p) m.position.set(p[0], p[1], p[2]); par.add(m); return m;
  };
  const disc = (par, r, col, p, sx, sy) => {
    const m = new THREE.Mesh(new THREE.CircleGeometry(r, 28), new THREE.MeshBasicMaterial({ color: col, side: THREE.DoubleSide }));
    m.position.set(p[0], p[1], p[2]); m.scale.set(sx || 1, sy || 1, 1); par.add(m); return m;
  };
  function makeStream(par, p, len) {                                // a flat blue stream with light dashes running down; pivot at its top
    const g = mkG(par, p);
    const m = new THREE.Mesh(new THREE.PlaneGeometry(.09, len), new THREE.MeshBasicMaterial({ color: 0x3f9be8, side: THREE.DoubleSide })); m.position.y = -len / 2; g.add(m);
    const d = [0, 1, 2, 3].map(i => { const q = new THREE.Mesh(new THREE.PlaneGeometry(.03, .1), new THREE.MeshBasicMaterial({ color: 0xcdeaff, side: THREE.DoubleSide })); q.position.z = .005; g.add(q); return q; });
    return { g, set(t, k) { g.visible = k > .01; g.scale.y = Math.max(.001, k); d.forEach((q, i) => { q.position.y = -len * (((t * 1.3 + i * .25) % 1) * .9 + .05); }); } };
  }
  const face2 = (par, w, h, col, p) => { const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshBasicMaterial({ color: col, side: THREE.DoubleSide })); m.position.set(p[0], p[1], p[2]); par.add(m); return m; };
  const noShadow = m => { m.g.traverse(o => { o.castShadow = false; }); return m; };

  // ================================================================ yomit-42 constants
  const Y0 = .45, PS = 1.05, BS = .9, HXX = 2.1, TY = 1.1, AY = 2.33, PLY = 1.75, BARZ = -.5, ASC = .85;
  const RX = 1.45, RY = .42, HZ = -.2;                 // the day arc: a low half-ellipse whose centre sits on the horizon line (local to the arc group)
  const AMBP = ['#fff1d6', '#6a3b12', '#c98a2b'];
  const C_ASH = 0x2f6ad0, C_SEF = 0x2f8a4a, C_DIM = 0x8d929c;
  const lerpC = (a, b, k) => new THREE.Color(a).lerp(new THREE.Color(b), Math.max(0, Math.min(1, k)));
  const word = (par, w, h, txt, col, p) => {                      // one word per plane
    const m = texPlane(w, h, (c, W2, H) => {
      c.direction = 'rtl'; c.textAlign = 'center'; c.textBaseline = 'middle';
      const f = fitText(c, txt, { maxW: W2 * .9, maxLines: 1, max: H * .8, min: H * .2, lh: 1.1 });
      c.font = `700 ${f.size}px ${FONT}`; c.fillStyle = col; c.fillText(f.lines[0] || '', W2 / 2, H * .54);
    }, { cw: 512 });
    m.position.set(p[0], p[1], p[2]); par.add(m); return m;
  };

  // ---------------------------------------------------------------- the room: wall, counter, cloth, the two heroes (meat pot + wine barrel lying on its side)
  function room(Wd, o) {
    o = o || {}; const HX = o.hx || HXX, y0 = o.y === undefined ? Y0 : o.y, hy = y0 + .03;
    Wd.on((t, cam) => { Wd.camObj = cam; Wd.slots = []; });
    const back = box(18, 6.4, .2, WALLC); back.position.set(0, 2.5, -2.4); Wd.add(back); WALLMAT = back.material;
    const floor = box(18, .1, 10, CLR_FLOOR); floor.position.set(0, -.05, -1.2); Wd.add(floor);
    const rs = box(9.6, y0, 2.1, 0xb98a5a); rs.position.set(0, y0 / 2, -1.3); Wd.add(rs);
    const cloth = box(8.8, .03, 1.8, 0x3b2f45); cloth.position.set(0, y0 + .015, -1.25); Wd.add(cloth);
    // POT (hero, right): low wide meat pot, rim band, flat lid with a bar handle, two side handles; face on its side
    const pot = mkG(Wd, [HX, hy, -1.25]); pot.scale.setScalar(PS);
    cy(pot, .46, .5, .05, 0x6b2a22, [0, .025, 0]);
    cy(pot, .64, .54, .44, 0xb8503f, [0, .27, 0]);
    cy(pot, .67, .67, .06, 0x8f3a2d, [0, .5, 0]);
    const lid = mkG(pot, [0, .55, 0]);
    cy(lid, .66, .66, .05, 0xd8d2c4, [0, 0, 0]);
    cy(lid, .6, .6, .03, 0xe9e4d8, [0, .04, 0]);
    bx(lid, .26, .05, .07, 0x6b2a22, [0, .085, 0]);
    [-1, 1].forEach(sd => {
      const h = new THREE.Mesh(new THREE.TorusGeometry(.13, .035, 8, 20, PI), toonOf(0x6b2a22));
      h.rotation.z = -sd * PI / 2; h.position.set(sd * .66, .33, 0); pot.add(h);
    });
    const potF = face(Wd, { w: .5, parent: pot, pos: [0, .29, .6], seed: 31 });
    const steam = [0, 1, 2].map(i => { const d = disc(pot, .13, 0xffffff, [0, .7, .05]); d.material.transparent = true; d.material.opacity = 0; d.material.depthWrite = false; d.visible = false; return d; });
    const shP = new THREE.Mesh(new THREE.PlaneGeometry(1.6, .85), WALLMAT); shP.position.set(0, .45, -.97); pot.add(shP);
    // BARREL (hero, left): small wooden barrel lying on its side, axis along z; hoops, round front end with the face, a small tap on the flank
    const barrel = mkG(Wd, [-HX, hy + .5 * BS, -1.25]); barrel.scale.setScalar(BS);
    const Bi = mkG(barrel, [0, 0, 0]); Bi.rotation.x = PI / 2;
    cy(Bi, .5, .5, .56, 0xa8703a, [0, 0, 0]);
    cy(Bi, .42, .5, .22, 0x9a6232, [0, .39, 0]);
    cy(Bi, .5, .42, .22, 0x9a6232, [0, -.39, 0]);
    cy(Bi, .4, .4, .02, 0xe2b97a, [0, .5, 0]);
    [[.2, .505], [-.2, .505], [.42, .44], [-.42, .44]].forEach(([z, r]) => {
      const h = new THREE.Mesh(new THREE.TorusGeometry(r, .03, 8, 36), toonOf(0x3a3a44)); h.position.z = z; barrel.add(h);
    });
    const barF = face(Wd, { w: .44, parent: barrel, pos: [0, 0, .525], seed: 33 });
    const tapC = cy(barrel, .06, .06, .3, 0xc9a227, [.62, -.12, .12]); tapC.rotation.z = PI / 2; const tapF = cy(barrel, .11, .11, .05, 0x8f7a1a, [.5, -.12, .12]); tapF.rotation.z = PI / 2;
    const tapL = mkG(barrel, [.72, -.12, .12]); bx(tapL, .07, .24, .06, 0xe0b92e, [0, .1, 0]);
    const wine = face2(barrel, .07, .34, 0x8b1a3a, [.72, -.3, .12]); wine.visible = false;
    const shB = new THREE.Mesh(new THREE.PlaneGeometry(1.5, .8), WALLMAT); shB.position.set(0, .15, -1.13); barrel.add(shB);
    Wd.heroes = [pot, barrel]; Wd.fixed = [];
    return { pot, potF, lid, steam, barrel, barF, tapL, wine, shP, shB, hy, HX };
  }
  const eyes = (Y, t, a, b) => { F(Y.potF, t, a); F(Y.barF, t, b); };
  const steamSet = (Y, t, k) => Y.steam.forEach((d, i) => {          // soft steam puffs rise from beside the lid (only when allowed)
    const u = (((t * .45 + i / 3) % 1) + 1) % 1; d.visible = k > .01;
    d.position.set(-.22 + i * .22 + .06 * Math.sin(t * 2 + i), .72 + .6 * u, .32);
    d.scale.setScalar(.7 + .9 * u); d.material.opacity = .55 * k * (1 - u);
  });
  const openUp = (Y, t, k) => {                                      // allowed: lid lifts a little, the tap opens and a thin red stream runs
    Y.lid.position.y = .55 + .07 * k + .01 * k * Math.sin(t * 6); Y.lid.rotation.z = .12 * k;
    Y.tapL.rotation.z = -PI / 2 * k; Y.wine.visible = k > .6; Y.wine.scale.y = .85 + .15 * Math.sin(t * 9);
  };

  // ---------------------------------------------------------------- the key diagram: day arc on a wall-material plate; sunrise on the RIGHT, midday at the top, sunset on the LEFT
  // a FLAT marker on the arc plate (no pole): a short tick across the arc, a flat pennant lying on the plate, and its word on its own plane
  function makeFlag(par, kind, txt) {
    const g = mkG(par, [0, 0, .02]);
    const m = kind === 'M', tx = m ? 0 : -RX, ty = m ? HZ + RY : HZ + .12;
    const wd = word(g, .4, .13, txt, '#3a2a18', m ? [.14, -.09, .004] : [-RX + .56, -.1, .004]);
    const tick = m ? face2(g, .035, .17, 0x4a3320, [tx, ty, 0]) : face2(g, .2, .035, 0x4a3320, [tx, ty, 0]);
    const halo = disc(g, .17, 0xffe27a, [m ? .13 : -RX + .17, m ? .1 : HZ + .0, -.006]); halo.material.transparent = true; halo.material.opacity = 0; halo.material.depthWrite = false; halo.visible = false;
    const ban = flat([[0, .08], [.3, 0], [0, -.08]], 0xb9ad9d); ban.position.set(m ? .02 : -RX + .04, m ? .09 : HZ + .0, .004); g.add(ban);
    return { g, ban, halo, wd, set(k, t) { ban.material.color.copy(lerpC(0xb9ad9d, 0xffc61a, k)); tick.material.color.copy(lerpC(0x4a3320, 0xd33b3b, k)); ban.scale.setScalar(1 + .18 * k * Math.abs(Math.sin(t * 4)));
      halo.visible = k > .01; halo.material.opacity = .55 * k; halo.scale.setScalar(1 + .2 * Math.sin(t * 5)); } };
  }
  function makeArc(Wd, cy0, sc) {
    const A = mkG(Wd, [0, cy0, WZ]); A.scale.setScalar(sc);
    plate(A, 3.3, .72, [0, 0, 0], 0);
    face2(A, 3.14, .62, 0x4a3320, [0, 0, .004]);
    face2(A, 3.06, .54, 0xcfe6f7, [0, 0, .008]);
    face2(A, 3.06, .07, 0x8a6a3a, [0, -.235, .01]);
    const glowM = glow(3.06, .46, 0xff7a1a, 0, [0, .04, .014]); A.add(glowM);
    face2(A, 3.06, .022, 0x4a3320, [0, HZ, .016]);
    for (let i = 0; i <= 30; i++) { const th = i / 30 * PI; disc(A, .022, 0x7a5a38, [RX * Math.cos(th), HZ + RY * Math.sin(th), .02]); }
    const SUN = mkG(A, [RX, HZ, .03]); disc(SUN, .16, 0xd9861c, [0, 0, 0]); disc(SUN, .13, 0xffd23a, [0, 0, .004]);
    const fM = makeFlag(A, 'M', 'חצות'), fS = makeFlag(A, 'S', 'שקיעה');
    return { A, glowM, fM, fS, SUN,
      sunAt(th, k) { SUN.visible = k > .01; SUN.scale.setScalar(Math.max(.001, k)); SUN.position.set(RX * Math.cos(th), HZ + RY * Math.sin(th), .03); },
      glow(k) { glowM.material.opacity = .6 * k; } };
  }
  const makeVeil = Wd => { const v = new THREE.Mesh(new THREE.PlaneGeometry(3.3 * ASC, .56 * ASC), new THREE.MeshBasicMaterial({ color: WALLC, transparent: true, opacity: .62, depthWrite: false, fog: false })); v.position.set(0, AY + .04, WZ + .09); Wd.add(v); return v; };
  // a same-size plaque: wall-material plate first, a dark border, a coloured panel, one word
  function makePlaq(Wd, p, txt, col) {
    const g = mkG(Wd, [p[0], p[1], WZ]);
    plate(g, 1.3, .56, [0, 0, 0], 0);
    const bd = face2(g, 1.2, .46, 0x4a3320, [0, 0, .006]), pn = face2(g, 1.12, .38, C_DIM, [0, 0, .01]);
    const tx = word(g, .94, .32, txt, '#ffffff', [0, 0, .02]);
    return { g, set(k, t) { bd.material.color.copy(lerpC(0x4a3320, 0xffc61a, k)); pn.material.color.copy(lerpC(C_DIM, col, k)); tx.scale.setScalar(1 + .06 * k * Math.sin(t * 4)); g.rotation.z = .015 * k * Math.sin(t * 2.5); } };
  }
  // a dotted arrow from a plaque to a flag: 5 opaque dots (scaled x1.9) and a flat head
  function makeLink(Wd, p0, p1) {
    const g = mkG(Wd, [0, 0, WZ + .06]), dx = p1[0] - p0[0], dy = p1[1] - p0[1], L = Math.hypot(dx, dy), ux = dx / L, uy = dy / L, HL = .34, N = Math.max(3, Math.round((L - .34) / .11));
    const dots = []; for (let i = 0; i < N; i++) { const u = (i + .5) / N * (L - HL); dots.push(disc(g, .03, 0xaab0b8, [p0[0] + ux * u, p0[1] + uy * u, 0], 1.9, 1.9)); }
    const hd = flat([[0, .12], [HL, 0], [0, -.12]], 0xaab0b8); hd.position.set(p1[0] - ux * HL, p1[1] - uy * HL, 0); hd.rotation.z = Math.atan2(dy, dx); g.add(hd);
    return { g, set(k, t) { const c = lerpC(0xaab0b8, 0xff9a1a, k); dots.forEach((d, i) => { d.material.color.copy(c); d.scale.setScalar(1.9 * (1 + .25 * k * Math.sin(t * 6 - i))); }); hd.material.color.copy(c); } };
  }
  // the dashed barrier on the counter in front of both heroes (a flat strip first, then red dashes)
  function makeBarrier(Wd) {
    const g = mkG(Wd, [0, Y0 + .033, BARZ]);
    const strip = new THREE.Mesh(new THREE.PlaneGeometry(4.6, .2), new THREE.MeshBasicMaterial({ color: 0x4a3d58 })); strip.rotation.x = -PI / 2; g.add(strip);
    const ds = []; for (let i = 0; i < 11; i++) { const d = bx(g, .3, .1, .06, 0xd33b3b, [2.1 - i * .42, .06, 0]); ds.push(d); }
    return { g, ds, set(t, k) { ds.forEach((d, i) => d.scale.set(1, Math.max(.001, k * (1 + .5 * Math.max(0, Math.sin(t * 4 - i * .6)))), 1)); } };
  }
  // the time bar under the arc: fills right to left; a middle marker and an end marker, each with its own word
  function makeTimeBar(Wd, p) {
    const g = mkG(Wd, [p[0], p[1], WZ]);
    plate(g, 3.1, .6, [0, 0, 0], 0);
    face2(g, 2.94, .2, 0x4a3320, [0, .1, .006]); face2(g, 2.86, .14, 0xf3e6c4, [0, .1, .01]);
    const fill = mkG(g, [1.43, .1, .014]); face2(fill, 2.86, .14, 0xffc61a, [-1.43, 0, 0]);
    const knob = disc(g, .085, 0xffd23a, [1.43, .1, .02]);
    const tM = face2(g, .05, .3, 0xd33b3b, [0, .1, .024]), tE = face2(g, .05, .3, C_ASH, [-1.43, .1, .024]);
    word(g, .6, .2, 'אמצע', '#3a2a18', [0, -.17, .012]); word(g, .42, .2, 'סוף', '#3a2a18', [-1.43, -.17, .012]);
    return { g, set(k, t) { fill.scale.x = Math.max(.001, k); knob.position.x = 1.43 - 2.86 * k; knob.scale.setScalar(1 + .12 * Math.sin(t * 5));
      const pm = k > .5 ? 1 + .35 * Math.abs(Math.sin(t * 5)) : 1, pe = k > .985 ? 1 + .35 * Math.abs(Math.sin(t * 5)) : 1;
      tM.scale.set(pm, pm, 1); tE.scale.set(pe, pe, 1); } };
  }

  const camA = (s0, D, tx, ty, ds) => {
    ds = ds || [[6.5, 6.1], [6.1, 6.0], [6.0, 6.0], [6.0, 6.6]];
    return cuts([
      [D[0], V(orbitShot, [tx, ty, -1.4], D[0], ds[0], [.5, .4], [-8, 5], [42, 42], s0)],
      [D[1], V(pushIn, [tx + .1, ty + .05, -1.5], D[1], ds[1], [.4, .35], [5, -4], [42, 40], s0 + 1, [1.2])],
      [D[2], V(orbitShot, [tx - .1, ty, -1.4], D[2], ds[2], [.35, .55], [-5, 7], [40, 41], s0 + 2)],
      [D[3], V(pullOut, [tx, ty, -1.4], D[3], ds[3], [.55, .45], [6, -4], [41, 42], s0 + 3)]]);
  };
  const pulse = (t, a, b, s) => popE(P(a, b, t)) * (1 + .05 * Math.sin(t * 3 + (s || 0)));

  // a wall calendar: plate first, wooden frame, rings, two pages (A on top, peeled away by flip(k) to show B); one text plane per word
  function makeCal2(Wd, p, dayA, dayB) {
    const g = mkG(Wd, [p[0], p[1], 0]);
    plate(g, 1.4, 1.1, [0, 0, WZ], 0);
    const fr = box(1.1, .9, .04, 0x8a5a30); fr.position.set(0, 0, -2.26); g.add(fr);
    const page = (day, z) => {
      const q = mkG(g, [0, .4, z]);
      const pg = texPlane(1.0, .8, (c, W2, H) => {
        c.fillStyle = '#fffaf0'; c.beginPath(); c.roundRect(W2 * .02, H * .02, W2 * .96, H * .96, H * .05); c.fill();
        c.fillStyle = '#c0392b'; c.beginPath(); c.roundRect(W2 * .02, H * .02, W2 * .96, H * .26, H * .05); c.fill(); }, { cw: 256 });
      pg.renderOrder = 5; pg.position.y = -.4; q.add(pg);
      textPl(q, .3, .17, 'אב', '#ffffff', [0, -.13, .01]);
      textPl(q, .3, .3, day, '#2b2b2b', [.2, -.5, .01]);
      textPl(q, .4, .3, 'באב', '#2b2b2b', [-.17, -.5, .01]);
      return q;
    };
    const Bp = page(dayB, -2.2), A = page(dayA, -2.16);
    [-.3, .3].forEach(x => { const r = ball(.035, 0x9aa0a8); r.position.set(x, .4, -2.12); g.add(r); });
    return { g, A, flip(k) { A.rotation.x = -PI * .5 * sm(k); A.visible = k < .985; } };
  }

  // ================================================================ HOOK 0-14: close-up on the calendar page "י׳ באב", pull out to the pot and the barrel; the arc dim on the wall; "?"
  function hook(dur) {
    const Wd = mkWorld({}); const Y = room(Wd);
    const arc = makeArc(Wd, AY, ASC); arc.sunAt(.06, 1); const veil = makeVeil(Wd); arc.fM.g.visible = false; arc.fS.g.visible = false;
    const cal = makeCal2(Wd, [-3.0, 1.97], 'ט׳', 'י׳'); cal.flip(1);
    const Q = makeBubble(Wd, [2.3, 2.1, -1.5], .66, .54, ['?'], '#ffffff', '#2f6ad0', -1);
    Wd.on(t => {
      cal.g.rotation.z = .03 * Math.sin(t * 3) * (1 - .6 * P(0, 6, t));
      const k = popE(P(4.5, 5.3, t)); Q.visible = k > .01; Q.scale.setScalar(Math.max(.001, k * (1 + .06 * Math.sin(t * 4))));
      veil.material.opacity = .62 - .06 * Math.sin(t * 2);
      Y.pot.rotation.y = .06 * Math.sin(t * 1.3); Y.barrel.rotation.y = .05 * Math.sin(t * 1.5); Y.lid.rotation.z = .02 * Math.sin(t * 2.2);
      eyes(Y, t, { smile: -.2, look: [t < 5 ? -.3 : -.8, .3], talk: t > 5 && t < 9 ? .65 * talkAmt(t, 61) : 0 }, { smile: -.3, look: [.8, .3], talk: t > 9 ? .65 * talkAmt(t, 62) : 0 });
    });
    Wd.fixed.push(arc.A, cal.g, Q, veil); Wd.occ = []; Wd.center = [0, .8]; Wd.noQ = true;
    Wd.mustSee = [{ g: cal.g, name: 'hook-calendar', from: 3.6, to: 14, minW: .12 }];
    Wd.cam = cuts([
      [1.0, V(pullOut, [-3.0, 1.97, -2.1], 1.0, [2.2, 2.9], [.15, .25], [6, -2], [36, 38], 41)],
      [2.5, V(orbitShot, [-.8, 1.1, -1.5], 2.5, [5.4, 5.8], [.25, .35], [-5, 4], [40, 42], 42)],
      [3.5, V(pushIn, [-.3, TY, -1.5], 3.5, [6.1, 5.8], [.4, .35], [4, -4], [42, 40], 43, [1.8])],
      [3.5, V(orbitShot, [-.2, TY, -1.4], 3.5, [5.8, 5.7], [.35, .5], [-5, 6], [40, 41], 44)],
      [3.5, V(pullOut, [-.2, TY, -1.4], 3.5, [5.7, 6.4], [.5, .45], [-4, 4], [41, 42], 45)]]);
    return Wd;
  }

  // ================================================================ BEAT 1 (14): lid shut, tap closed, a dashed barrier in front of both; tags "בשר" "יין"
  function s1(dur) {
    const Wd = mkWorld({}); const Y = room(Wd);
    const arc = makeArc(Wd, AY, ASC); arc.sunAt(.06, 1); const veil = makeVeil(Wd); arc.fM.g.visible = false; arc.fS.g.visible = false;
    const br = makeBarrier(Wd);
    const T1 = T2(Wd, .5, 'בשר', AMBP, .3), T2b = T2(Wd, .5, 'יין', AMBP, .3);
    Wd.on(t => {
      br.set(t, popE(P(.6, 1.3, t)));
      Y.lid.position.y = .55 + .008 * Math.abs(Math.sin(t * 9)) * (t > 3 && t < 9 ? 1 : .3); Y.lid.rotation.z = .025 * Math.sin(t * 9) * (t > 3 && t < 9 ? 1 : .2);
      Y.tapL.rotation.z = .08 * Math.sin(t * 7) * (t > 6 && t < 11 ? 1 : 0);
      Y.pot.rotation.y = .04 * Math.sin(t * 1.4); Y.barrel.rotation.y = .04 * Math.sin(t * 1.7);
      T1.set([2.85, 1.3, -1.4], pulse(t, 1.0, 1.7), 0, 1);
      T2b.set([-2.85, 1.3, -1.4], pulse(t, 1.8, 2.5, 2), 0, 1);
      eyes(Y, t, { smile: -.3, look: [-.2, -.6], talk: t > 2 && t < 8 ? .6 * talkAmt(t, 101) : 0 }, { smile: -.3, look: [.2, -.6], talk: t > 8.5 && t < 13 ? .55 * talkAmt(t, 102) : 0 });
    });
    Wd.fixed.push(arc.A, br.g, veil);
    Wd.mustSee = [{ g: br.g, name: 's1-barrier', from: 1.4, to: 14, minW: .3 }, { g: Y.shP, name: 's1-pot', from: 0, to: 14, minW: .1 }, { g: Y.shB, name: 's1-barrel', from: 0, to: 14, minW: .1 }];
    Wd.occ = []; Wd.center = [0, .8];
    Wd.cam = camA(110, [4.5, 4, 3, 2.5], 0, .7, [[5.9, 5.6], [5.6, 5.4], [5.4, 5.5], [5.5, 6.1]]);
    return Wd;
  }

  // ================================================================ BEAT 2 (14): the two plaques "אשכנז" and "ספרד" light up together, same size, side by side
  function s2(dur) {
    const Wd = mkWorld({}); const Y = room(Wd);
    const arc = makeArc(Wd, AY, ASC); arc.sunAt(.06, 1); const veil = makeVeil(Wd); arc.fM.g.visible = false; arc.fS.g.visible = false;
    const pa = makePlaq(Wd, [.68, PLY], 'אשכנז', C_ASH), ps = makePlaq(Wd, [-.68, PLY], 'ספרד', C_SEF);
    Wd.on(t => {
      const k = Math.max(.001, popE(P(.8, 1.5, t))); pa.g.scale.setScalar(k); ps.g.scale.setScalar(k);
      const lit = sm(P(2.0, 2.8, t)); pa.set(lit, t); ps.set(lit, t);
      Y.pot.rotation.y = .06 * Math.sin(t * 1.4); Y.barrel.rotation.y = .06 * Math.sin(t * 1.5);
      eyes(Y, t, { smile: .6, look: [-.7, .5], talk: t > 3 && t < 8 ? .6 * talkAmt(t, 111) : 0 }, { smile: .6, look: [.7, .5], talk: t > 8.5 && t < 13 ? .55 * talkAmt(t, 112) : 0 });
    });
    Wd.fixed.push(arc.A, pa.g, ps.g, veil);
    Wd.mustSee = [{ g: pa.g, name: 's2-plaque-ashkenaz', from: 2.0, to: 14, minW: .11 }, { g: ps.g, name: 's2-plaque-sefarad', from: 2.0, to: 14, minW: .11 }];
    Wd.occ = []; Wd.center = [0, .8];
    Wd.cam = camA(120, [4, 4, 3.5, 2.5], 0, 1.2);
    return Wd;
  }

  // ================================================================ BEAT 3 (14): the sun rises from the right end to the top; the midday flag glows; the dotted arrow from "אשכנז" lights; tags
  function s3(dur) {
    const Wd = mkWorld({}); const Y = room(Wd);
    const arc = makeArc(Wd, AY, ASC);
    const pa = makePlaq(Wd, [.68, PLY], 'אשכנז', C_ASH), ps = makePlaq(Wd, [-.68, PLY], 'ספרד', C_SEF);
    const la = makeLink(Wd, [.68, PLY + .36], [.12, AY - .36 * ASC + .05]);
    const T1 = T2(Wd, .7, 'חצות', BLUEP, .3), T2b = T2(Wd, .7, 'היום', BLUEP, .3);
    Wd.on(t => {
      const th = PI / 2 * sm(P(1.0, 8.0, t)); arc.sunAt(th, 1);
      const m = sm(P(6.4, 7.4, t)); arc.fM.set(m, t); arc.fS.set(0, t);
      const al = sm(P(.6, 1.4, t)); pa.set(al, t); ps.set(0, t); la.set(al, t);
      const ok = sm(P(8.0, 9.0, t)); steamSet(Y, t, ok); openUp(Y, t, 0);
      Y.pot.rotation.y = .05 * Math.sin(t * 1.4); Y.barrel.rotation.y = .05 * Math.sin(t * 1.5);
      T1.set([2.9, 2.2, -1.7], pulse(t, 2.0, 2.7), 0, 1);
      T2b.set([-2.9, 2.2, -1.7], pulse(t, 2.8, 3.5, 2), 0, 1);
      eyes(Y, t, { smile: t > 7 ? .8 : .3, look: [-.4, .8], talk: t > 1 && t < 7 ? .6 * talkAmt(t, 121) : 0 }, { smile: t > 8 ? .5 : .2, look: [.6, .8], talk: t > 9 && t < 13 ? .55 * talkAmt(t, 122) : 0, surprise: t > 6.4 && t < 7.4 ? .5 : 0 });
    });
    Wd.fixed.push(arc.A, pa.g, ps.g, la.g);
    Wd.mustSee = [{ g: arc.A, name: 's3-arc', from: 0, to: 14, minW: .25 }, { g: arc.fM.g, name: 's3-midday-flag', from: 0, to: 14, minW: .02 }, { g: pa.g, name: 's3-plaque-ashkenaz', from: 0, to: 14, minW: .11 }];
    Wd.occ = []; Wd.center = [0, .8];
    Wd.cam = camA(130, [4, 4, 3.5, 2.5], .1, 1.2);
    return Wd;
  }

  // ================================================================ BEAT 4 (16): the sun goes down to the left end, the horizon turns orange; the sunset flag glows; the arrow from "ספרד" lights; tags
  function s4(dur) {
    const Wd = mkWorld({}); const Y = room(Wd);
    const arc = makeArc(Wd, AY, ASC);
    const pa = makePlaq(Wd, [.68, PLY], 'אשכנז', C_ASH), ps = makePlaq(Wd, [-.68, PLY], 'ספרד', C_SEF);
    const la = makeLink(Wd, [.68, PLY + .36], [.12, AY - .36 * ASC + .05]), ls = makeLink(Wd, [-.68, PLY + .36], [-RX + .02, AY - .36 * ASC + .05]);
    const T1 = T2(Wd, .7, 'אחרי', BLUEP, .3), T2b = T2(Wd, 1.0, 'השקיעה', BLUEP, .3);
    Wd.on(t => {
      const th = PI / 2 + PI / 2 * sm(P(1.2, 11.0, t)); arc.sunAt(th, 1);
      arc.glow(sm(P(2.0, 11.0, t)));
      arc.fM.set(.5, t); const sf = sm(P(10.4, 11.4, t)); arc.fS.set(sf, t);
      pa.set(.45, t); const sl = sm(P(.6, 1.4, t)); ps.set(sl, t); la.set(.4, t); ls.set(sl, t);
      steamSet(Y, t, sm(P(11.4, 12.4, t)));
      Y.pot.rotation.y = .05 * Math.sin(t * 1.4); Y.barrel.rotation.y = .05 * Math.sin(t * 1.5);
      T1.set([2.9, 2.2, -1.7], pulse(t, 1.0, 1.7), 0, 1);
      T2b.set([-2.9, 2.2, -1.7], pulse(t, 1.8, 2.5, 2), 0, 1);
      eyes(Y, t, { smile: t > 11 ? .8 : .3, look: [-.8, .7], talk: t > 2 && t < 10 ? .55 * talkAmt(t, 131) : 0 }, { smile: t > 11 ? .8 : .3, look: [.6, .7], talk: t > 12 && t < 15 ? .55 * talkAmt(t, 132) : 0 });
    });
    Wd.fixed.push(arc.A, pa.g, ps.g, la.g, ls.g);
    Wd.mustSee = [{ g: arc.A, name: 's4-arc', from: 0, to: 16, minW: .25 }, { g: arc.fS.g, name: 's4-sunset-flag', from: 0, to: 16, minW: .02 }, { g: ps.g, name: 's4-plaque-sefarad', from: 0, to: 16, minW: .11 }];
    Wd.occ = []; Wd.center = [0, .8];
    Wd.cam = camA(140, [5, 4.5, 3.5, 3], -.1, 1.2);
    return Wd;
  }

  // ================================================================ BEAT 5 (14): the whole arc with a time bar under it; the bar fills right to left; "אמצע" and "סוף" markers
  function s5(dur) {
    const Wd = mkWorld({}); const Y = room(Wd);
    const arc = makeArc(Wd, AY, ASC), tb = makeTimeBar(Wd, [0, PLY]);
    Wd.on(t => {
      const k = sm(P(1.5, 11.5, t)); tb.set(k, t); arc.sunAt(PI * k, 1);
      arc.fM.set(k > .5 ? 1 : 0, t); arc.fS.set(k > .985 ? 1 : 0, t);
      Y.pot.rotation.y = .05 * Math.sin(t * 1.4); Y.barrel.rotation.y = .05 * Math.sin(t * 1.5);
      eyes(Y, t, { smile: .6, look: [-.6, .8], talk: t > 1 && t < 8 ? .6 * talkAmt(t, 141) : 0 }, { smile: .6, look: [.6, .8], talk: t > 8.5 && t < 13 ? .55 * talkAmt(t, 142) : 0 });
    });
    Wd.fixed.push(arc.A, tb.g);
    Wd.mustSee = [{ g: arc.A, name: 's5-arc', from: 0, to: 14, minW: .25 }, { g: tb.g, name: 's5-time-bar', from: 0, to: 14, minW: .28 }];
    Wd.occ = []; Wd.center = [0, .8];
    Wd.cam = camA(150, [4, 4, 3.5, 2.5], 0, 1.2);
    return Wd;
  }

  // ================================================================ BEAT 6 (14): both plaques lit together (same size), each with its own flag lit on the arc; tag "מנהג"; no check, no cross
  function s6(dur) {
    const Wd = mkWorld({}); const Y = room(Wd);
    const arc = makeArc(Wd, AY, ASC);
    const pa = makePlaq(Wd, [.68, PLY], 'אשכנז', C_ASH), ps = makePlaq(Wd, [-.68, PLY], 'ספרד', C_SEF);
    const la = makeLink(Wd, [.68, PLY + .36], [.12, AY - .36 * ASC + .05]), ls = makeLink(Wd, [-.68, PLY + .36], [-RX + .02, AY - .36 * ASC + .05]);
    const TG = T2(Wd, .9, 'מנהג', BLUEP, .3);
    Wd.on(t => {
      const k = sm(P(.05, .3, t)); pa.set(k, t); ps.set(k, t); la.set(k, t); ls.set(k, t);
      arc.fM.set(k, t); arc.fS.set(k, t); arc.sunAt(PI / 2 + .5 * PI / 2 * Math.sin(t * .6), 1);
      Y.pot.rotation.y = .05 * Math.sin(t * 1.4); Y.barrel.rotation.y = .05 * Math.sin(t * 1.5);
      TG.set([0, 1.5, -1.7], pulse(t, .05, .3), 0, 1);
      eyes(Y, t, { smile: .6, look: [-.5, .7], talk: t > 2 && t < 7 ? .6 * talkAmt(t, 151) : 0 }, { smile: .6, look: [.5, .7], talk: t > 7 && t < 13 ? .6 * talkAmt(t, 152) : 0 });
    });
    Wd.fixed.push(arc.A, pa.g, ps.g, la.g, ls.g);
    Wd.mustSee = [{ g: pa.g, name: 's6-plaque-ashkenaz', from: .5, to: 14, minW: .11 }, { g: ps.g, name: 's6-plaque-sefarad', from: .5, to: 14, minW: .11 }, { g: arc.A, name: 's6-arc', from: 0, to: 14, minW: .25 }];
    Wd.occ = []; Wd.center = [0, .8];
    Wd.cam = camA(160, [4, 4, 3.5, 2.5], 0, 1.2);
    return Wd;
  }

  // ================================================================ ANSWER (20): heroes smiling side by side (steam, tap open), the full arc with both flags lit; no check, no cross
  function answer(dur) {
    const Wd = mkWorld({}); const Y = room(Wd, { hx: 2.1, y: .85 });
    const arc = makeArc(Wd, 3.0, .8); arc.fM.set(1, 0); arc.fS.set(1, 0); arc.fM.wd.visible = false; arc.fS.wd.visible = false;
    const cal = makeCal2(Wd, [2.7, 2.3], 'ט׳', 'י׳'); cal.flip(1);
    const sp = sparks(Wd, [2.7, 2.3, -1.9], .55);
    Wd.on(t => {
      arc.sunAt(PI / 2 + .6 * PI / 2 * Math.sin(t * .5), 1); arc.fM.set(1, t); arc.fS.set(1, t);
      steamSet(Y, t, 1); openUp(Y, t, sm(P(.5, 1.5, t)));
      Y.pot.rotation.y = .1 * Math.sin(t * 1.3); Y.barrel.rotation.y = .1 * Math.sin(t * 1.4);
      sparkUp(sp, t, 1);
      eyes(Y, t, { smile: 1, look: [-.2, .2], talk: .65 * talkAmt(t, 3) }, { smile: 1, look: [.2, .2], talk: .55 * talkAmt(t, 4) });
    });
    Wd.occ = []; Wd.center = [0, 1.3]; Wd.ansD = 6.4;
    Wd.camAns = cuts([[dur, HH(crane([0, 1.6, -1.0], { dur: dur, dist0: 5.2, dist1: 4.8, h0: .9, h1: 1.6, a0: 8, a1: -6, fov0: 42, fov1: 42, ease: 'out' }), 25)]]);
    return Wd;
  }

  return { hook, scenes: [s1, s2, s3, s4, s5, s6], answer };
};

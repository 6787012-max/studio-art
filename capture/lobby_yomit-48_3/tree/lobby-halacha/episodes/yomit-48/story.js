// yomit-48 story (21/12/2026): leaving on a trip before mincha. Storyboard A in storyboards_v49.md. Built from yomit-47 (frame fit, tags, plaques, wall-material plates) + the synagogue icon of yomit-46.
// NO people. Heroes: a brown SIDDUR standing upright (face on its cover) and a low wide blue SUITCASE on the counter (face on its front). Side by side, nothing on top of them. Function of local time only.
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
    const wd = word(hinge, .46, .15, 'סידור', '#ffe9a8', [-.4, .8, .03]);
    const f = face(Wd, { w: .5, parent: hinge, pos: [-.4, .5, .032], seed });
    const lv = [];
    for (let i = 0; i < 3; i++) {                                  // pages fanning out on the spine side (never in front of the face)
      const l = mkG(g, [.43, .5, .02 + i * .012]); bx(l, .5, .84, .008, 0xfff8e4, [.25, 0, 0]); l.visible = false; lv.push(l);
    }
    return { g, hinge, f, wd, flip(t, k) { lv.forEach((l, i) => { const u = (((t * .6 + i / 3) % 1) + 1) % 1; l.visible = k > .01 && u > .04 && u < .96; l.rotation.y = -PI * .5 * sm(u); }); } };
  }
  // the SUITCASE: a low wide blue box standing on the counter (about 1.5 wide, .7 high); the face on its front; a thin flat handle strip and two flat straps on the front; no wheels, no legs
  function suitcase(Wd, pos, sc, seed) {
    const g = mkG(Wd, pos); g.scale.setScalar(sc);
    const BODY = 0x3f78c8, TRIM = 0x2c5aa0, STRAP = 0x244a80, GOLD = 0xe0b34a;
    bx(g, 1.5, .7, .5, BODY, [0, .35, 0]);
    bx(g, 1.54, .05, .54, TRIM, [0, .725, 0]);
    bx(g, 1.54, .05, .54, TRIM, [0, .025, 0]);
    [-1, 1].forEach(sd => {
      bx(g, .1, .7, .012, STRAP, [sd * .55, .35, .256]);
      bx(g, .13, .07, .016, GOLD, [sd * .55, .22, .264]);
      [0, 1].forEach(j => bx(g, .09, .09, .56, GOLD, [sd * .73, j ? .68 : .04, 0]));
    });
    bx(g, .56, .07, .02, STRAP, [0, .63, .26]);
    const f = face(Wd, { w: .42, parent: g, pos: [0, .34, .262], seed });
    return { g, f };
  }

  // ---------------------------------------------------------------- the room: wall, counter, cloth, the two heroes (siddur right, suitcase left)
  function room(Wd, o) {
    o = o || {}; const y0 = o.y === undefined ? Y0 : o.y, hy = y0 + .03;
    const sx = o.sx === undefined ? 1.35 : o.sx, gx = o.gx === undefined ? -1.6 : o.gx, ls = o.ls || 1.0, bs = o.bs || .9;
    Wd.on((t, cam) => { Wd.camObj = cam; Wd.slots = []; });
    const back = box(18, 6.4, .2, WALLC); back.position.set(0, 2.5, -2.4); Wd.add(back); WALLMAT = back.material;
    const floor = box(18, .1, 10, CLR_FLOOR); floor.position.set(0, -.05, -1.2); Wd.add(floor);
    const rs = box(9.6, y0, 2.1, 0xb98a5a); rs.position.set(0, y0 / 2, -1.3); Wd.add(rs);
    const cloth = box(8.8, .03, 1.8, 0x3b2f45); cloth.position.set(0, y0 + .015, -1.25); Wd.add(cloth);
    const sid = siddur(Wd, [sx, hy, -1.25], 31, bs);
    const sc = suitcase(Wd, [gx, hy, -1.25], ls, 33);
    Wd.heroes = [sid.g, sc.g]; Wd.fixed = [];
    return { sid, sc, hy, y0 };
  }
  const eyes = (Y, t, a, b) => { F(Y.sid.f, t, a); F(Y.sc.f, t, b); };
  const sway = (Y, t, k) => { k = k === undefined ? 1 : k; Y.sid.g.rotation.y = .05 * k * Math.sin(t * 1.4); Y.sc.g.rotation.y = .05 * k * Math.sin(t * 1.5 + 1); };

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

  // ---------------------------------------------------------------- a flat side-profile CAR (empty windows, plain flat dark wheels), facing LEFT; group origin = the wheel-bottom line
  function makeCar(par, s, col) {
    const cg = mkG(par, [0, 0, .02]); cg.scale.set(-s, s, 1);
    const pts = [[-.75, -.1], [.75, -.1], [.75, .1], [.45, .14], [.28, .38], [-.3, .38], [-.45, .14], [-.75, .1]];
    const ol = flatAt(cg, pts, 0x4a3320, 0); ol.scale.set(1.06, 1.12, 1); ol.position.y = -.02;
    flatAt(cg, pts, col, .004);
    flatAt(cg, [[-.3, .16], [-.02, .16], [-.02, .34], [-.2, .34]], 0xbfe3f2, .008);
    flatAt(cg, [[.04, .16], [.32, .16], [.2, .34], [.04, .34]], 0xbfe3f2, .008);
    disc(cg, .05, 0xffd54a, [.7, .0, .008]);
    const tail = disc(cg, .06, 0xff7a1a, [-.71, .0, .008]); tail.visible = false;
    [-.45, .45].forEach(x => disc(cg, .19, 0x26262c, [x, -.1, .012]));
    cg.userData.tail = tail;
    return cg;
  }

  // ---------------------------------------------------------------- the ROAD plate (wide, 5.2 x 1.7): a flat house on the RIGHT, a flat road going LEFT, a flat SYNAGOGUE icon at the LEFT end
  // (gable roof, two tablets, door, TEN small window lights in two rows of five), one big flat car (about 1.5 x the old one)
  function makeRoad(Wd, p, sc, o) {
    o = o || {}; const W = 5.2, H = 1.6;
    const g = mkG(Wd, [p[0], p[1], WZ]); g.scale.setScalar(sc);
    plate(g, W, H, [0, 0, 0]);
    face2(g, W - .1, H - .1, 0x4a3320, [0, 0, .004]); face2(g, W - .2, H - .2, 0xf2e6c8, [0, 0, .008]);
    const ry = -.56, rh = .16, roadTop = ry + rh / 2, xL = -W / 2 + .3, xR = W / 2 - .25;
    face2(g, xR - xL, rh, 0x7b8088, [(xL + xR) / 2, ry, .012]);
    const dashes = []; const SP = .46, NDsh = Math.floor((xR - xL) / SP);
    for (let i = 0; i < NDsh; i++) dashes.push(face2(g, .2, .035, 0xf2e6c8, [0, ry, .016]));
    const hx = W / 2 - .5;
    const house = mkG(g, [hx, roadTop + .3, .014]);
    face2(house, .8, .56, 0x4a3320, [0, 0, 0]); face2(house, .72, .48, 0xe9c98c, [0, 0, .004]);
    flatAt(house, [[-.5, .27], [0, .64], [.5, .27]], 0x4a3320, .002); flatAt(house, [[-.42, .29], [0, .56], [.42, .29]], 0xb5502e, .006);
    face2(house, .16, .3, 0x6b4a2a, [0, -.09, .008]); face2(house, .17, .17, 0xbfe3f2, [.25, .04, .008]); face2(house, .17, .17, 0xbfe3f2, [-.25, .04, .008]);
    // the synagogue (flat)
    const SS = 1.05, sxp = -W / 2 + .8;
    const sy = mkG(g, [sxp, roadTop + .31 * SS + .02, .014]); sy.scale.setScalar(SS);
    face2(sy, 1.14, .62, 0x4a3320, [0, 0, 0]); face2(sy, 1.06, .54, 0xdbe6f2, [0, 0, .004]);
    flatAt(sy, [[-.62, .31], [0, .7], [.62, .31]], 0x4a3320, .002); flatAt(sy, [[-.54, .33], [0, .62], [.54, .33]], 0x5a7fb0, .006);
    // name board on the gable: "בית הכנסת", one text plane per word (QA 21/12: without a sign it read as a plain house)
    face2(sy, 1.34, .32, C_GOLD, [0, .38, .014]); face2(sy, 1.26, .25, 0x24406e, [0, .38, .017]);
    word(sy, .42, .24, 'בית', '#ffffff', [.38, .38, .022]); word(sy, .68, .24, 'הכנסת', '#ffffff', [-.21, .38, .023]);
    face2(sy, .2, .22, 0x4a3320, [0, -.15, .008]); face2(sy, .14, .17, 0x8a5a2a, [0, -.15, .011]);
    const wins = [];
    [.17, .05].forEach(wy => [-.4, -.2, 0, .2, .4].forEach(wx => {
      face2(sy, .12, .105, 0x4a3320, [wx, wy, .008]);
      wins.push(face2(sy, .095, .08, C_DIM, [wx, wy, .012]));
    }));
    const glow = face2(sy, 1.1, .58, C_GOLD, [0, 0, .002]); glow.visible = false;
    const CS = .63, cols = [0xd9483b, 0xe8b23c, 0x3f9a5a];
    const gy = roadTop + .29 * CS;
    const car = makeCar(g, CS, cols[0]); car.position.set(hx - .3, gy, .02);
    const xs = hx - .3, xe = sxp + .66 * SS + .47 + .1;
    return { g, car, xs, xe, house, sy, wins, glow,
      set(k, t) { g.visible = k > .01; g.scale.setScalar(Math.max(.001, k * sc));
        dashes.forEach((d, i) => { d.position.x = xL + ((i * SP + (t * .22 % 1) * SP + SP * 20) % ((xR - xL) - .2)) + .1; }); },
      lights(n, t) {                                   // n = how many of the ten window lights are on (fractional ok)
        wins.forEach((w, i) => { const on = cl(n - i, 0, 1); w.material.color.copy(lerpC(C_DIM, 0xffd54a, on * (.85 + .15 * Math.sin(t * 6 + i)))); });
        glow.visible = n > .3; glow.material.color.copy(lerpC(0xdbe6f2, C_GOLD, cl(n / 10, 0, 1) * .5)); },
      place(x, t, moving, brake, rock) {
        car.position.x = x; car.position.y = gy + (moving ? .008 * Math.sin(t * 14) : .004 * Math.sin(t * 3));
        car.rotation.z = rock ? .06 * Math.sin(t * 5) : 0; car.userData.tail.visible = !!brake && Math.sin(t * 6) > -.3; },
      drive(t, t0, t1, brake) { const u = sm(P(t0, t1, t)); this.place(L(xs, xe, u), t, t > t0 && t < t1, brake); } };
  }

  // ---------------------------------------------------------------- the LIST plate (beat 2): two flat empty check-list rows, numbered "1" (right) and "2", each with an empty square on the left
  function makeList(Wd, p, sc) {
    const g = mkG(Wd, [p[0], p[1], WZ]); g.scale.setScalar(sc);
    const W = 4.2, H = 1.6;
    plate(g, W, H, [0, 0, 0]);
    face2(g, W - .1, H - .1, 0x4a3320, [0, 0, .004]); face2(g, W - .2, H - .2, 0xf2e6c8, [0, 0, .008]);
    const rows = [];
    [.37, -.37].forEach((ry, i) => {
      const bd = face2(g, 3.8, .66, 0x4a3320, [0, ry, .012]), pn = face2(g, 3.68, .56, 0xfff8e4, [0, ry, .016]);
      word(g, .5, .5, i ? '2' : '1', '#3a2a18', [1.5, ry, .024]);
      face2(g, .5, .5, 0x4a3320, [-1.5, ry, .02]); const sq = face2(g, .4, .4, 0xffffff, [-1.5, ry, .024]);
      [0, 1, 2].forEach(j => face2(g, 2.2 - j * .45, .06, 0xb9a37a, [.1 - j * .22, ry + .13 - j * .13, .02]));
      rows.push({ bd, pn, sq });
    });
    return { g, set(k, a, b, t) { g.visible = k > .01; g.scale.setScalar(Math.max(.001, k * sc));
      [a, b].forEach((u, i) => { const r = rows[i];
        r.bd.material.color.copy(lerpC(0x4a3320, C_GOLD, u * (.6 + .4 * Math.abs(Math.sin(t * 4)))));
        r.pn.material.color.copy(lerpC(0xfff8e4, 0xfbe6a0, u)); }); } };
  }

  // a plaque that can show "ודאי" or a grey "?" (beat 6): the word planes swap while the plaque is edge-on
  function makeQPlaq(Wd, par, p, W) {
    const g = mkG(par, p);
    plate(g, W, .62, [0, 0, 0]);
    const bd = face2(g, W - .1, .52, 0x4a3320, [0, 0, .006]), pn = face2(g, W - .18, .44, C_DIM, [0, 0, .01]);
    const w1 = word(g, W * .8, .32, 'ודאי', '#ffffff', [0, 0, .02]), w2 = word(g, W * .4, .4, '?', '#ffffff', [0, 0, .021]);
    return { g, set(gold, q, t) {                       // gold 0..1 (rim pulse), q 0..1 (1 = shows the grey "?")
      const flipK = Math.abs(q * 2 - 1);                // the turn: scale.x goes 1 -> 0 -> 1 while q goes 0 -> 1
      g.scale.x = Math.max(.02, flipK < 1 ? flipK : 1); w1.visible = q < .5; w2.visible = q >= .5;
      const gl = gold * (1 - q);
      bd.material.color.copy(lerpC(0x4a3320, C_GOLD, gl * (.6 + .4 * Math.abs(Math.sin(t * 4)))));
      pn.material.color.copy(lerpC(C_DIM, C_GOLD, gl)); } };
  }

  const FXSAFE = 0;
  // camera for the wall-diagram beats: wide -> medium -> medium -> pull-out; both heroes and the plate stay in frame
  const camB = (s0, D, tx, ty, ds) => {
    ds = ds || [[6.2, 5.8], [5.8, 5.6], [5.6, 5.6], [5.6, 6.2]];
    return cuts([
      [D[0], V(orbitShot, [tx, ty, -1.4], D[0], ds[0], [.5, .45], [-8, 5], [42, 42], s0)],
      [D[1], V(pushIn, [tx + .1, ty + .05, -1.5], D[1], ds[1], [.45, .4], [5, -4], [42, 40], s0 + 1, [1.2])],
      [D[2], V(orbitShot, [tx - .1, ty, -1.4], D[2], ds[2], [.4, .55], [-5, 7], [40, 41], s0 + 2)],
      [D[3], V(pullOut, [tx, ty, -1.4], D[3], ds[3], [.55, .45], [6, -4], [41, 42], s0 + 3)]]);
  };
  const TY2 = 1.55, PY = 2.3;                            // camera target height, wall plate centre height

  // ================================================================ HOOK 0-14: close-up on the suitcase, pull out to both heroes and the road plate; the car rocks by the house; "?"
  function hook(dur) {
    const Wd = mkWorld({}); const Y = room(Wd, { y: .8, bs: 1.05 });
    const rd = makeRoad(Wd, [0, 2.3], .55, {});
    const Q = makeBubble(Wd, [2.8, 1.95, -1.5], .8, .66, ['?'], '#ffffff', '#2f6ad0', -1);
    Wd.on(t => {
      rd.set(popE(P(3.0, 3.8, t)), t); rd.place(rd.xs, t, false, true, true); rd.lights(0, t);
      const k = popE(P(4.5, 5.3, t)); Q.visible = k > .01; Q.scale.setScalar(Math.max(.001, k * (1 + .06 * Math.sin(t * 4))));
      sway(Y, t); Y.sid.wd.visible = t > .9;     // the siddur is out of frame during the opening close-up on the suitcase
      eyes(Y, t, { smile: -.2, look: [t < 5 ? -.3 : -.8, .3], talk: t > 1 && t < 9 ? .65 * talkAmt(t, 61) : 0 }, { smile: -.3, look: [.8, .3], talk: t > 9 ? .65 * talkAmt(t, 62) : 0 });
    });
    Wd.fixed.push(rd.g, Q);
    Wd.occ = []; Wd.center = [0, .8]; Wd.noQ = true;
    Wd.mustSee = [{ g: Q, name: 'hook-q', from: 5.5, to: 14, minW: .05 }, { g: rd.g, name: 'hook-road', from: 4.0, to: 14, minW: .1 }];
    Wd.cam = cuts([
      [1.0, V(pullOut, [-1.6, 1.2, -1.25], 1.0, [2.2, 2.9], [.15, .25], [6, -2], [36, 38], 41)],
      [2.5, V(orbitShot, [.2, 1.35, -1.5], 2.5, [5.4, 5.8], [.25, .35], [-5, 4], [40, 42], 42)],
      [3.5, V(pushIn, [.2, 1.35, -1.5], 3.5, [6.1, 5.8], [.4, .35], [4, -4], [42, 40], 43, [1.8])],
      [3.5, V(orbitShot, [.2, 1.35, -1.4], 3.5, [5.8, 5.7], [.35, .5], [-5, 6], [40, 41], 44)],
      [3.5, V(pullOut, [.2, 1.35, -1.4], 3.5, [5.7, 6.4], [.5, .45], [-4, 4], [41, 42], 45)]]);
    Wd.heroes = [Y.sid.g, Y.sc.g];
    return Wd;
  }

  // ================================================================ BEAT 1 (14): the car stands by the house and rocks; plaques "מנחה" (right) and "מעריב" (left) above the road stay grey; no check, no cross
  function s1(dur) {
    const Wd = mkWorld({}); const Y = room(Wd);
    const rd = makeRoad(Wd, [0, PY], .82, {});
    const pA = makePlaq(Wd, [.55, .32, .02], [['מנחה', .72, 0]], C_DIM, { par: rd.g, w: 1.0 }), pB = makePlaq(Wd, [-.55, .32, .02], [['מעריב', .72, 0]], C_DIM, { par: rd.g, w: 1.0 });
    const T1 = T2(Wd, .7, 'עדיין', AMBP, .3), T2b = T2(Wd, .5, 'לא', AMBP, .3);
    Wd.on(t => {
      rd.set(popE(P(.4, 1.2, t)), t); rd.lights(0, t);
      rd.place(rd.xs - .03 * Math.sin(t * 1.3), t, false, true, true);
      pA.set(0, t); pB.set(0, t); pA.g.position.y = .32 + .015 * Math.sin(t * 2); pB.g.position.y = .32 + .015 * Math.sin(t * 2 + 1.5);
      sway(Y, t);
      T1.set([2.9, 1.3, -1.4], pulse(t, 1.0, 1.7), 0, 1);
      T2b.set([-2.9, 1.3, -1.4], pulse(t, 1.8, 2.5, 2), 0, 1);
      eyes(Y, t, { smile: .1, look: [-.3, .7], talk: t > 1.5 && t < 8 ? .6 * talkAmt(t, 101) : 0 }, { smile: .1, look: [.3, .7], talk: t > 8.5 && t < 13 ? .55 * talkAmt(t, 102) : 0 });
    });
    Wd.fixed.push(rd.g);
    Wd.mustSee = [{ g: rd.g, name: 's1-road-plate', from: 1.0, to: 14, minW: .14 }, { g: pA.g, name: 's1-plaque-mincha', from: 1.0, to: 14, minW: .06 }, { g: pB.g, name: 's1-plaque-maariv', from: 1.0, to: 14, minW: .06 }];
    Wd.occ = []; Wd.center = [0, .8];
    Wd.cam = camB(110, [4, 4, 3.5, 2.5], 0, TY2);
    Wd.heroes = [Y.sid.g, Y.sc.g];
    return Wd;
  }

  // ================================================================ BEAT 2 (14): two flat empty check-list rows "1" and "2" on a big wall plate light up one after the other; no check, no cross
  function s2(dur) {
    const Wd = mkWorld({}); const Y = room(Wd);
    const ls = makeList(Wd, [0, PY], .82);
    const T1 = T2(Wd, .5, 'שני', AMBP, .3), T2b = T2(Wd, .8, 'דברים', AMBP, .3);
    Wd.on(t => {
      ls.set(popE(P(.4, 1.2, t)), sm(P(1.2, 2.0, t)), sm(P(5.0, 5.8, t)), t);
      ls.g.rotation.z = .012 * Math.sin(t * 1.7);
      sway(Y, t);
      T1.set([2.9, 1.3, -1.4], pulse(t, 1.0, 1.7), 0, 1);
      T2b.set([-2.9, 1.3, -1.4], pulse(t, 1.8, 2.5, 2), 0, 1);
      eyes(Y, t, { smile: .5, look: [-.3, .7], talk: t > 1 && t < 6 ? .6 * talkAmt(t, 121) : 0 }, { smile: .5, look: [.3, .7], talk: t > 6.5 && t < 12 ? .55 * talkAmt(t, 122) : 0 });
    });
    Wd.fixed.push(ls.g);
    Wd.mustSee = [{ g: ls.g, name: 's2-list-plate', from: 1.0, to: 14, minW: .14 }];
    Wd.occ = []; Wd.center = [0, .8];
    Wd.cam = camB(120, [4, 4, 3.5, 2.5], 0, TY2);
    Wd.heroes = [Y.sid.g, Y.sc.g];
    return Wd;
  }

  // ================================================================ BEAT 3 (14, good): the car drives the whole road from the house to the synagogue end; the plaque "ודאי" lights gold; green check
  function s3(dur) {
    const Wd = mkWorld({}); const Y = room(Wd);
    const rd = makeRoad(Wd, [0, PY], .82, {});
    const pq = makePlaq(Wd, [0, .32, .02], [['ודאי', .9, 0]], C_GOLD, { par: rd.g, w: 1.3 });
    const CK = noShadow(mark3d(Wd, 'check', .45));
    const T1 = T2(Wd, .8, 'מגיעים', GREENP, .3), T2b = T2(Wd, .7, 'למקום', GREENP, .3);
    Wd.on(t => {
      rd.set(popE(P(.4, 1.2, t)), t); rd.lights(0, t);
      rd.drive(t, 1.4, 4.4, t > 4.4);
      pq.set(sm(P(3.6, 4.4, t)), t);
      pinMark(Wd, CK, 0, -.04, popE(P(4.0, 4.7, t)));
      sway(Y, t, .7);
      T1.set([2.9, 1.3, -1.4], pulse(t, 1.0, 1.7), 0, 1);
      T2b.set([-2.9, 1.3, -1.4], pulse(t, 1.8, 2.5, 2), 0, 1);
      eyes(Y, t, { smile: .9, look: [-.4, .7], talk: t > 5 && t < 12 ? .6 * talkAmt(t, 131) : 0 }, { smile: .8, look: [.3, .7], talk: t > 1.5 && t < 5 ? .55 * talkAmt(t, 132) : 0 });
    });
    Wd.fixed.push(rd.g);
    Wd.mustSee = [{ g: rd.g, name: 's3-road-plate', from: 1.0, to: 14, minW: .14 }, { g: pq.g, name: 's3-plaque-vadai', from: 1.0, to: 14, minW: .06 }];
    Wd.occ = []; Wd.center = [0, .8];
    Wd.cam = camB(130, [4, 4, 3.5, 2.5], 0, TY2);
    Wd.heroes = [Y.sid.g, Y.sc.g];
    return Wd;
  }

  // ================================================================ BEAT 4 (16, good): the synagogue icon at the end of the road lights up, ten window lights go on one by one, the plaque "מניין" lights gold; green check
  function s4(dur) {
    const Wd = mkWorld({}); const Y = room(Wd);
    const rd = makeRoad(Wd, [0, PY], .82, {});
    const pq = makePlaq(Wd, [0, .32, .02], [['מניין', .9, 0]], C_GOLD, { par: rd.g, w: 1.3 });
    const CK = noShadow(mark3d(Wd, 'check', .45));
    const T1 = T2(Wd, .5, 'יש', GREENP, .3), T2b = T2(Wd, .8, 'מניין', GREENP, .3);
    Wd.on(t => {
      rd.set(popE(P(.4, 1.2, t)), t); rd.place(rd.xs, t, false, false, false);
      rd.lights(cl((t - 1.4) / .5, 0, 10), t);
      pq.set(sm(P(1.0, 1.8, t)), t);
      pinMark(Wd, CK, 0, -.04, popE(P(4.2, 4.9, t)));
      sway(Y, t, .7);
      T1.set([2.9, 1.3, -1.4], pulse(t, 1.0, 1.7), 0, 1);
      T2b.set([-2.9, 1.3, -1.4], pulse(t, 1.8, 2.5, 2), 0, 1);
      eyes(Y, t, { smile: .9, look: [-.4, .7], talk: t > 5 && t < 13 ? .6 * talkAmt(t, 141) : 0 }, { smile: .8, look: [.3, .7], talk: t > 1.5 && t < 5 ? .55 * talkAmt(t, 142) : 0 });
    });
    Wd.fixed.push(rd.g);
    Wd.mustSee = [{ g: rd.sy, name: 's4-synagogue', from: 1.2, to: 16, minW: .1 }, { g: pq.g, name: 's4-plaque-minyan', from: 1.2, to: 16, minW: .06 }];
    Wd.occ = []; Wd.center = [0, .8];
    Wd.cam = camB(140, [5, 4.5, 3.5, 3], 0, TY2);
    Wd.heroes = [Y.sid.g, Y.sc.g];
    return Wd;
  }

  // ================================================================ BEAT 5 (14, good): both plaques "ודאי" (right) and "מניין" (left) light gold side by side; after both are lit the car leaves the house; green check
  function s5(dur) {
    const Wd = mkWorld({}); const Y = room(Wd);
    const rd = makeRoad(Wd, [0, PY], .82, {});
    const pA = makePlaq(Wd, [.55, .32, .02], [['ודאי', .72, 0]], C_GOLD, { par: rd.g, w: 1.0 }), pB = makePlaq(Wd, [-.55, .32, .02], [['מניין', .72, 0]], C_GOLD, { par: rd.g, w: 1.0 });
    const CK = noShadow(mark3d(Wd, 'check', .45));
    const T1 = T2(Wd, .5, 'אין', GREENP, .3), T2b = T2(Wd, .8, 'איסור', GREENP, .3);
    Wd.on(t => {
      rd.set(popE(P(.4, 1.2, t)), t); rd.lights(sm(P(2.2, 3.0, t)) * 10, t);
      pA.set(sm(P(1.0, 1.8, t)), t); pB.set(sm(P(2.2, 3.0, t)), t);
      rd.drive(t, 4.4, 12, false);
      pinMark(Wd, CK, 0, -.04, popE(P(3.4, 4.1, t)));
      sway(Y, t, .7);
      T1.set([2.9, 1.3, -1.4], pulse(t, 1.0, 1.7), 0, 1);
      T2b.set([-2.9, 1.3, -1.4], pulse(t, 1.8, 2.5, 2), 0, 1);
      eyes(Y, t, { smile: .9, look: [-.4, .7], talk: t > 5 && t < 12 ? .6 * talkAmt(t, 151) : 0 }, { smile: .8, look: [.3, .7], talk: t > 1.5 && t < 5 ? .55 * talkAmt(t, 152) : 0 });
    });
    Wd.fixed.push(rd.g);
    Wd.mustSee = [{ g: pA.g, name: 's5-plaque-vadai', from: 1.0, to: 14, minW: .06 }, { g: pB.g, name: 's5-plaque-minyan', from: 1.0, to: 14, minW: .06 }, { g: rd.g, name: 's5-road-plate', from: 1.0, to: 14, minW: .14 }];
    Wd.occ = []; Wd.center = [0, .8];
    Wd.cam = camB(150, [4, 4, 3.5, 2.5], 0, TY2);
    Wd.heroes = [Y.sid.g, Y.sc.g];
    return Wd;
  }

  // ================================================================ BEAT 6 (14): the plaque "ודאי" pulses with a gold rim while the car waits; it turns once to a grey "?" and the car stops; back to "ודאי", the car moves. No check, no cross
  function s6(dur) {
    const Wd = mkWorld({}); const Y = room(Wd);
    const rd = makeRoad(Wd, [0, PY], .82, {});
    const qp = makeQPlaq(Wd, rd.g, [0, .32, .02], 1.3);
    const T1 = T2(Wd, .5, 'רק', AMBP, .3), T2b = T2(Wd, .9, 'בוודאות', AMBP, .3);
    Wd.on(t => {
      rd.set(popE(P(.4, 1.2, t)), t); rd.lights(0, t);
      const q = sm(P(4.6, 5.4, t)) * (1 - sm(P(8.2, 9.0, t)));
      qp.set(sm(P(.8, 1.6, t)), q, t);
      const u = .3 * sm(P(2.4, 4.6, t)) + .7 * sm(P(9.2, 13.6, t));
      const moving = (t > 2.4 && t < 4.6) || (t > 9.2 && t < 13.6), stopped = t > 4.6 && t < 9.2;
      rd.place(L(rd.xs, rd.xe, u), t, moving, stopped, t < 2.4);
      sway(Y, t);
      T1.set([2.9, 1.3, -1.4], pulse(t, 1.0, 1.7), 0, 1);
      T2b.set([-2.9, 1.3, -1.4], pulse(t, 1.8, 2.5, 2), 0, 1);
      eyes(Y, t, { smile: stopped ? -.3 : .4, look: [-.4, .7], talk: t > 1 && t < 6 ? .6 * talkAmt(t, 161) : 0 }, { smile: stopped ? -.2 : .4, look: [.3, .7], talk: t > 6.5 && t < 12 ? .55 * talkAmt(t, 162) : 0 });
    });
    Wd.fixed.push(rd.g);
    Wd.mustSee = [{ g: qp.g, name: 's6-plaque', from: 1.0, to: 14, minW: .04 }, { g: rd.g, name: 's6-road-plate', from: 1.0, to: 14, minW: .14 }];
    Wd.occ = []; Wd.center = [0, .8];
    Wd.cam = camB(160, [4, 4, 3.5, 2.5], 0, TY2);
    Wd.heroes = [Y.sid.g, Y.sc.g];
    return Wd;
  }

  // ================================================================ ANSWER (20): both heroes smiling, the road plate small on the wall; no check, no cross
  function answer(dur) {
    const Wd = mkWorld({}); const Y = room(Wd, { sx: 2.1, gx: -2.05, y: .98, ls: .95, bs: 1.0 });
    const rd = makeRoad(Wd, [2.1, 2.54], .4, {});
    Wd.on(t => {
      rd.set(1, t); rd.lights(0, t); rd.drive(t % 10, 1, 9, false);
      sway(Y, t, 1.6);
      eyes(Y, t, { smile: 1, look: [-.2, .2], talk: .65 * talkAmt(t, 3) }, { smile: 1, look: [.2, .2], talk: .55 * talkAmt(t, 4) });
    });
    Wd.fixed.push(rd.g);
    Wd.occ = []; Wd.center = [0, 1.3]; Wd.ansD = 6.4;
    Wd.camAns = cuts([[dur, HH(crane([0, 1.6, -1.0], { dur: dur, dist0: 5.2, dist1: 4.8, h0: .9, h1: 1.6, a0: 8, a1: -6, fov0: 42, fov1: 42, ease: 'out' }), 25)]]);
    Wd.heroes = [Y.sid.g, Y.sc.g];
    return Wd;
  }

  return { hook, scenes: [s1, s2, s3, s4, s5, s6], answer };
};

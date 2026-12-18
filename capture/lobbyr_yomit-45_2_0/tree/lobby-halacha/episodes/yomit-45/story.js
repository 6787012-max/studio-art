// yomit-45 story (18/12/2026): in doubt whether he bentched, more likely yes - does not repeat. Storyboard A in storyboards_v46.md. Built from yomit-44 (frame fit, tags, plaques, wall-material plates).
// NO people. Heroes: a small green BENCHER booklet standing upright (face on its cover) and a BREAD loaf lying low on the counter (face on its side). Side by side, nothing on top of them. Function of local time only.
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
  const BKS = 1.1, Y0 = .65, TY = 1.45;
  const CLR_FLOOR = 0xa9784a, WALLC = 0xeed9b5;
  const GREENP = ['#e4f8e6', '#1f6a2a', '#3f9a4a'];
  const AMBP = ['#fff1d6', '#6a3b12', '#c98a2b'];
  const C_AMB = 0xd9a21c, C_GOLD = 0xe0a81c, C_DIM = 0x8d929c, C_SEF = 0x2f9e57;
  const mkG = (par, p) => { const g = new THREE.Group(); g.position.set(p[0], p[1], p[2]); par.add(g); return g; };
  const bx = (par, w, h, d, col, p) => { const m = box(w, h, d, col); m.position.set(p[0], p[1], p[2]); par.add(m); return m; };
  const cy = (par, r0, r1, h, col, p) => { const m = cyl(r0, r1, h, col); m.position.set(p[0], p[1], p[2]); par.add(m); return m; };
  const flat = (pts, col) => {
    const sh = new THREE.Shape(); pts.forEach(([x, y], i) => i ? sh.lineTo(x, y) : sh.moveTo(x, y));
    return new THREE.Mesh(new THREE.ShapeGeometry(sh), new THREE.MeshBasicMaterial({ color: col, side: THREE.DoubleSide }));
  };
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
  // the BENCHER booklet: stands upright on its bottom edge; the face is on the front cover (cover hinged at the spine side so it can swing); the title "ברכת המזון" is on the cover above the face
  function bencher(Wd, pos, seed) {
    const cov = 0x2f8f4f, edge = 0x1d5d33;
    const g = mkG(Wd, pos); g.scale.setScalar(BKS);
    bx(g, .74, .94, .12, 0xf3ead2, [0, .5, 0]);
    bx(g, .8, 1.0, .04, edge, [0, .5, -.08]);
    bx(g, .07, 1.0, .2, edge, [.385, .5, 0]);
    const hinge = mkG(g, [.4, 0, .09]);
    bx(hinge, .8, 1.0, .035, cov, [-.4, .5, 0]);
    bx(hinge, .66, .045, .012, 0xe0b34a, [-.4, .9, .022]);
    bx(hinge, .66, .045, .012, 0xe0b34a, [-.4, .1, .022]);
    bx(hinge, .045, .62, .012, 0xe0b34a, [-.7, .5, .022]);
    bx(hinge, .045, .62, .012, 0xe0b34a, [-.1, .5, .022]);
    word(hinge, .3, .13, 'ברכת', '#ffe9a8', [-.26, .8, .03]);
    word(hinge, .34, .13, 'המזון', '#ffe9a8', [-.58, .8, .03]);
    const f = face(Wd, { w: .5, parent: hinge, pos: [-.4, .5, .032], seed });
    const lv = [];
    for (let i = 0; i < 3; i++) {                                  // pages fanning out on the spine side (never in front of the face)
      const l = mkG(g, [.43, .5, .02 + i * .012]); bx(l, .5, .84, .008, 0xfff8e4, [.25, 0, 0]); l.visible = false; lv.push(l);
    }
    return { g, hinge, f, flip(t, k) { lv.forEach((l, i) => { const u = (((t * .6 + i / 3) % 1) + 1) % 1; l.visible = k > .01 && u > .04 && u < .96; l.rotation.y = -PI * .5 * sm(u); }); } };
  }
  // the BREAD loaf lying low on the counter: a stadium-shaped body, a darker crust slab, flat scoring cuts; the face is on its long side (+z)
  function loafHero(Wd, pos, sc, seed) {
    const g = mkG(Wd, pos); g.scale.setScalar(sc);
    const BODY = 0xd8993f, CRUST = 0xa8651f, SCORE = 0xf0c27a;
    bx(g, .8, .5, .6, BODY, [0, .25, 0]);
    [-1, 1].forEach(sd => cy(g, .3, .3, .5, BODY, [sd * .4, .25, 0]));
    bx(g, .8, .12, .54, CRUST, [0, .56, 0]);
    [-1, 1].forEach(sd => cy(g, .27, .27, .12, CRUST, [sd * .4, .56, 0]));
    [-.45, -.15, .15, .45].forEach(x => { const m = bx(g, .07, .025, .38, SCORE, [x, .625, 0]); m.rotation.y = .7; });
    const f = face(Wd, { w: .42, parent: g, pos: [0, .27, .316], seed });
    return { g, f };
  }

  // ---------------------------------------------------------------- the room: wall, counter, cloth, the two heroes (bencher right, bread left)
  function room(Wd, o) {
    o = o || {}; const y0 = o.y === undefined ? Y0 : o.y, hy = y0 + .03;
    const sx = o.sx === undefined ? 1.35 : o.sx, gx = o.gx === undefined ? -1.8 : o.gx, ls = o.ls || 1.3;
    Wd.on((t, cam) => { Wd.camObj = cam; Wd.slots = []; });
    const back = box(18, 6.4, .2, WALLC); back.position.set(0, 2.5, -2.4); Wd.add(back); WALLMAT = back.material;
    const floor = box(18, .1, 10, CLR_FLOOR); floor.position.set(0, -.05, -1.2); Wd.add(floor);
    const rs = box(9.6, y0, 2.1, 0xb98a5a); rs.position.set(0, y0 / 2, -1.3); Wd.add(rs);
    const cloth = box(8.8, .03, 1.8, 0x3b2f45); cloth.position.set(0, y0 + .015, -1.25); Wd.add(cloth);
    const ben = bencher(Wd, [sx, hy, -1.25], 31);
    const loaf = loafHero(Wd, [gx, hy, -1.25], ls, 33);
    Wd.heroes = [ben.g, loaf.g]; Wd.fixed = [];
    return { ben, loaf, hy, y0 };
  }
  const eyes = (Y, t, a, b) => { F(Y.ben.f, t, a); F(Y.loaf.f, t, b); };
  const sway = (Y, t, k) => { k = k === undefined ? 1 : k; Y.ben.g.rotation.y = .05 * k * Math.sin(t * 1.4); Y.loaf.g.rotation.y = .05 * k * Math.sin(t * 1.5 + 1); };

  // ---------------------------------------------------------------- a plaque: wall-material plate first, dark border, coloured panel; every word on its own plane (words = [[text, width, x]])
  function makePlaq(Wd, p, words, col, o) {
    o = o || {}; const W = o.w || 1.5, g = o.par ? mkG(o.par, p) : mkG(Wd, [p[0], p[1], WZ]);
    plate(g, W, .62, [0, 0, 0]);
    const bd = face2(g, W - .1, .52, 0x4a3320, [0, 0, .006]), pn = face2(g, W - .18, .44, C_DIM, [0, 0, .01]);
    const tx = words.map((w, i) => word(g, w[1], .32, w[0], '#ffffff', [w[2], 0, .02 + i * .001]));
    const sl = face2(g, W * .96, .08, 0x6b6f78, [0, 0, .04]); sl.rotation.z = .42; sl.visible = false;
    return { g, sl, set(k, t, fk) { if (fk === undefined) fk = k;
      bd.material.color.copy(lerpC(0x4a3320, col, fk * (.6 + .4 * Math.abs(Math.sin(t * 4))))); pn.material.color.copy(lerpC(C_DIM, col, k));
      tx.forEach(m => m.scale.setScalar(1 + .05 * k * Math.sin(t * 4))); },
      slash(k) { sl.visible = k > .01; sl.scale.x = Math.max(.001, k); } };
  }

  // ---------------------------------------------------------------- a FLAT wall balance-scale icon: hanger, beam that tilts, two flat pans with plaques (right "בירך", left "לא בירך")
  function makeScale(Wd, p, sc) {
    const g = mkG(Wd, [p[0], p[1], WZ]); g.scale.setScalar(sc);
    plate(g, 3.8, 1.5, [0, 0, 0]);
    face2(g, 3.7, 1.4, 0x4a3320, [0, 0, .004]); face2(g, 3.6, 1.3, 0xf2e6c8, [0, 0, .008]);
    const hg = flat([[0, .66], [-.2, .38], [.2, .38]], 0x4a3320); hg.position.z = .012; g.add(hg);
    const beam = mkG(g, [0, .42, .016]);
    face2(beam, 2.5, .09, 0x4a3320, [0, 0, 0]);
    [-1, 1].forEach(sd => disc(beam, .07, 0x8a5a30, [sd * 1.25, 0, .004]));
    disc(g, .09, C_GOLD, [0, .42, .024]);
    const mkPan = (sd, words) => {
      const pg = mkG(g, [sd * 1.25, .42, .014]);
      [-1, 1].forEach(s => { const ln = face2(pg, .78, .035, 0x4a3320, [s * .275, -.275, 0]); ln.rotation.z = s > 0 ? -PI / 4 : PI / 4; });
      const tr = flat([[-.62, -.6], [.62, -.6], [.5, -.7], [-.5, -.7]], 0x4a3320); tr.position.z = .004; pg.add(tr);
      const pq = makePlaq(Wd, [0, -.3, .02], words, C_AMB, { w: 1.3, par: pg });
      pq.g.scale.setScalar(.8);
      return { pg, pq };
    };
    const R = mkPan(1, [['בירך', .7, 0]]), L = mkPan(-1, [['לא', .4, .3], ['בירך', .6, -.2]]);
    return { g, R, L, set(a, k, t, lit) {
      g.visible = k > .01; g.scale.setScalar(Math.max(.001, k * sc)); beam.rotation.z = a;
      R.pg.position.set(1.25 * Math.cos(a), .42 + 1.25 * Math.sin(a), .014); L.pg.position.set(-1.25 * Math.cos(a), .42 - 1.25 * Math.sin(a), .014);
      R.pq.set(lit || 0, t); L.pq.set(lit || 0, t); } };
  }

  // ---------------------------------------------------------------- a flat meter: ticks at half and full; the fill grows from the right end to the left (right to left)
  function makeMeter(Wd, p, sc) {
    const W = 2.2, g = mkG(Wd, [p[0], p[1], WZ]); g.scale.setScalar(sc);
    plate(g, W + .2, .72, [0, 0, 0]);
    face2(g, W + .1, .62, 0x4a3320, [0, 0, .006]); face2(g, W - .02, .5, 0xf3e6c4, [0, 0, .01]);
    const iw = W - .12, fill = mkG(g, [iw / 2, 0, .014]); face2(fill, iw, .38, C_GOLD, [-iw / 2, 0, 0]);
    face2(g, .03, .5, 0x4a3320, [0, 0, .018]); face2(g, .035, .5, 0x4a3320, [-iw / 2 + .02, 0, .018]);
    const fp = flat([[0, .08], [-.1, .2], [.1, .2]], 0x4a3320); fp.position.set(0, .26, .02); g.add(fp);
    word(g, .7, .3, 'שבע', '#3a2a18', [.62, 0, .026]);
    return { g, set(k, kk) { g.visible = (kk === undefined ? k : kk) > .01; fill.scale.x = Math.max(.001, k); } };
  }

  // ---------------------------------------------------------------- a flat plate with one big word (the "?")
  function makeQPlate(Wd, p, sc) {
    const g = mkG(Wd, [p[0], p[1], WZ]); g.scale.setScalar(sc);
    plate(g, 1.1, 1.1, [0, 0, 0]);
    face2(g, 1.0, 1.0, 0x4a3320, [0, 0, .004]); face2(g, .92, .92, 0xf2e6c8, [0, 0, .008]);
    const q = word(g, .8, .8, '?', '#2f6ad0', [0, 0, .016]);
    return { g, q, set(k) { g.visible = k > .01; g.scale.setScalar(Math.max(.001, k * sc)); } };
  }

  // ---------------------------------------------------------------- a flat bar chart: tall gold bar "בירך" (right), short grey bar "לא בירך" (left), pennant "רוב" over the tall bar
  function makeChart(Wd, p, sc) {
    const g = mkG(Wd, [p[0], p[1], WZ]); g.scale.setScalar(sc);
    plate(g, 3.6, 1.5, [0, 0, 0]);
    face2(g, 3.5, 1.4, 0x4a3320, [0, 0, .004]); face2(g, 3.4, 1.3, 0xf2e6c8, [0, 0, .008]);
    const BY = -.38;
    face2(g, 3.0, .04, 0x4a3320, [0, BY, .012]);
    const mkBar = (x, col) => { const b = mkG(g, [x, BY, .014]); face2(b, .86, 1, 0x4a3320, [0, .5, 0]); face2(b, .76, .95, col, [0, .5, .004]); return b; };
    const tall = mkBar(.82, C_GOLD), shortB = mkBar(-.82, 0x9aa0a8);
    word(g, .7, .24, 'בירך', '#3a2a18', [.82, -.57, .02]);
    word(g, .34, .24, 'לא', '#3a2a18', [-.6, -.57, .02]); word(g, .55, .24, 'בירך', '#3a2a18', [-1.08, -.57, .02]);
    const pen = mkG(g, [.82, .6, .03]);
    const po = flat([[-.4, 0], [.4, .15], [.4, -.15]], 0x4a3320); po.scale.set(1.05, 1.1, 1); pen.add(po);
    const pi2 = flat([[-.34, 0], [.36, .12], [.36, -.12]], C_GOLD); pi2.position.z = .004; pen.add(pi2);
    word(pen, .4, .24, 'רוב', '#3a2a18', [.1, 0, .01]); pen.visible = false;
    return { g, pen, set(kt, ks, kp, t) {
      tall.scale.y = Math.max(.001, .8 * kt); shortB.scale.y = Math.max(.001, .3 * ks);
      pen.visible = kp > .01; pen.scale.setScalar(Math.max(.001, kp * (1 + .05 * Math.sin(t * 6)))); pen.rotation.z = .04 * Math.sin(t * 3); } };
  }

  // ================================================================ HOOK 0-14: close-up on the bencher cover, pull out to both heroes; a wall plate with a big "?"; "?"
  function hook(dur) {
    const Wd = mkWorld({}); const Y = room(Wd);
    const qp = makeQPlate(Wd, [-1.0, 2.2], .95);
    const Q = makeBubble(Wd, [2.3, 2.4, -1.5], .66, .54, ['?'], '#ffffff', '#2f6ad0', -1);
    Wd.on(t => {
      qp.set(popE(P(3.0, 3.8, t))); qp.q.rotation.z = .08 * Math.sin(t * 3);
      const k = popE(P(4.5, 5.3, t)); Q.visible = k > .01; Q.scale.setScalar(Math.max(.001, k * (1 + .06 * Math.sin(t * 4))));
      sway(Y, t); Y.ben.flip(t, sm(P(5, 6, t)));
      eyes(Y, t, { smile: -.2, look: [t < 5 ? -.3 : -.8, .3], talk: t > 1 && t < 9 ? .65 * talkAmt(t, 61) : 0 }, { smile: -.3, look: [.8, .3], talk: t > 9 ? .65 * talkAmt(t, 62) : 0 });
    });
    Wd.fixed.push(qp.g, Q);
    Wd.occ = []; Wd.center = [0, .8]; Wd.noQ = true;
    Wd.mustSee = [{ g: qp.g, name: 'hook-q-plate', from: 4.0, to: 14, minW: .1 }];
    Wd.cam = cuts([
      [1.0, V(pullOut, [1.0, 1.25, -1.2], 1.0, [2.2, 2.9], [.15, .25], [6, -2], [36, 38], 41)],
      [2.5, V(orbitShot, [-.2, 1.4, -1.5], 2.5, [5.4, 5.8], [.25, .35], [-5, 4], [40, 42], 42)],
      [3.5, V(pushIn, [-.2, TY, -1.5], 3.5, [6.1, 5.8], [.4, .35], [4, -4], [42, 40], 43, [1.8])],
      [3.5, V(orbitShot, [-.1, TY, -1.4], 3.5, [5.8, 5.7], [.35, .5], [-5, 6], [40, 41], 44)],
      [3.5, V(pullOut, [-.1, TY, -1.4], 3.5, [5.7, 6.4], [.5, .45], [-4, 4], [41, 42], 45)]]);
    Wd.heroes = [Y.ben.g, Y.loaf.g];
    return Wd;
  }

  // ================================================================ BEAT 1 (14): the balance-scale icon, both pans level and wobbling (equal doubt)
  function s1(dur) {
    const Wd = mkWorld({}); const Y = room(Wd);
    const sc = makeScale(Wd, [0, 2.35], .74);
    const T1 = T2(Wd, .6, 'ספק', AMBP, .3), T2b = T2(Wd, .7, 'שקול', AMBP, .3);
    Wd.on(t => {
      const k = popE(P(.4, 1.2, t)), a = (.05 * Math.sin(t * 2.3) + .025 * Math.sin(t * 5.1 + 1)) * sm(P(1.2, 2.2, t));
      sc.set(a, k, t, sm(P(1.6, 2.6, t)));
      sway(Y, t);
      T1.set([2.9, 1.3, -1.4], pulse(t, 1.0, 1.7), 0, 1);
      T2b.set([-2.9, 1.3, -1.4], pulse(t, 1.8, 2.5, 2), 0, 1);
      eyes(Y, t, { smile: .1, look: [-.3, .7], talk: t > 1.5 && t < 8 ? .6 * talkAmt(t, 101) : 0 }, { smile: .1, look: [.3, .7], talk: t > 8.5 && t < 13 ? .55 * talkAmt(t, 102) : 0 });
    });
    Wd.fixed.push(sc.g);
    Wd.mustSee = [{ g: sc.g, name: 's1-scale-plate', from: 1.0, to: 14, minW: .14 }];
    Wd.occ = []; Wd.center = [0, .8];
    Wd.cam = camA(110, [4, 4, 3.5, 2.5], 0, 1.45);
    Wd.heroes = [Y.ben.g, Y.loaf.g];
    return Wd;
  }

  // ================================================================ BEAT 2 (14, good): the meter "שבע" fills to full, the plaque "מן התורה" lights, the bencher opens a little; green check
  function s2(dur) {
    const Wd = mkWorld({}); const Y = room(Wd);
    const mt = makeMeter(Wd, [-1.5, 2.35], 1.0), pq = makePlaq(Wd, [1.3, 2.35], [['מן', .45, .46], ['התורה', .7, -.2]], C_SEF, { w: 1.5 });
    const CK = noShadow(mark3d(Wd, 'check', .45));
    const T1 = T2(Wd, .6, 'שבע', GREENP, .3), T2b = T2(Wd, .7, 'יברך', GREENP, .3);
    Wd.on(t => {
      const k = Math.max(.001, popE(P(.4, 1.1, t))); mt.g.scale.setScalar(k); pq.g.scale.setScalar(k);
      mt.set(sm(P(1.2, 3.4, t)), k); const lit = sm(P(3.4, 4.2, t)); pq.set(lit, t);
      Y.ben.hinge.rotation.y = .75 * sm(P(3.6, 5.0, t)) + .03 * Math.sin(t * 2) * sm(P(5, 6, t));
      Y.ben.flip(t, sm(P(4.0, 5.0, t)));
      pinMark(Wd, CK, 0, -.04, popE(P(4.4, 5.1, t)));
      sway(Y, t, .7);
      T1.set([2.9, 1.3, -1.4], pulse(t, 1.0, 1.7), 0, 1);
      T2b.set([-2.9, 1.3, -1.4], pulse(t, 1.8, 2.5, 2), 0, 1);
      eyes(Y, t, { smile: .9, look: [-.4, .7], talk: t > 5 && t < 12 ? .6 * talkAmt(t, 111) : 0 }, { smile: .8, look: [.3, .7], talk: t > 1.5 && t < 5 ? .55 * talkAmt(t, 112) : 0 });
    });
    Wd.fixed.push(mt.g, pq.g);
    Wd.mustSee = [{ g: mt.g, name: 's2-meter', from: 1.0, to: 14, minW: .14 }, { g: pq.g, name: 's2-plaque-min-hatora', from: 1.0, to: 14, minW: .1 }];
    Wd.occ = []; Wd.center = [0, .8];
    Wd.cam = camA(120, [4, 4, 3.5, 2.5], 0, 1.45);
    Wd.heroes = [Y.ben.g, Y.loaf.g];
    return Wd;
  }

  // ================================================================ BEAT 3 (14): the same meter only half full; the plaque "מדרבנן" lights; the bencher stays closed; the plaque "לברך" gets a grey slash
  function s3(dur) {
    const Wd = mkWorld({}); const Y = room(Wd);
    const mt = makeMeter(Wd, [-1.65, 2.35], .9);
    const pd = makePlaq(Wd, [.6, 2.35], [['מדרבנן', 1.0, 0]], C_AMB, { w: 1.3 });
    const pb = makePlaq(Wd, [1.95, 2.35], [['לברך', .8, 0]], C_AMB, { w: 1.3 });
    const T1 = T2(Wd, .5, 'לא', AMBP, .3), T2b = T2(Wd, .6, 'שבע', AMBP, .3);
    Wd.on(t => {
      const k = Math.max(.001, popE(P(.4, 1.1, t)));
      mt.g.scale.setScalar(.9 * k); pd.g.scale.setScalar(.9 * k); pb.g.scale.setScalar(.9 * k);
      mt.set(.5 * sm(P(1.2, 3.4, t)), k); pd.set(sm(P(3.4, 4.2, t)), t); pb.set(0, t); pb.slash(sm(P(5.0, 6.2, t)));
      sway(Y, t, .8);
      T1.set([2.9, 1.3, -1.4], pulse(t, 1.0, 1.7), 0, 1);
      T2b.set([-2.9, 1.3, -1.4], pulse(t, 1.8, 2.5, 2), 0, 1);
      eyes(Y, t, { smile: .2, look: [-.4, .7], talk: t > 6.5 && t < 12 ? .6 * talkAmt(t, 121) : 0 }, { smile: .3, look: [.3, .7], talk: t > 1.5 && t < 6 ? .55 * talkAmt(t, 122) : 0 });
    });
    Wd.fixed.push(mt.g, pd.g, pb.g);
    Wd.mustSee = [{ g: mt.g, name: 's3-meter', from: 1.0, to: 14, minW: .12 }, { g: pd.g, name: 's3-plaque-miderabanan', from: 1.0, to: 14, minW: .09 }, { g: pb.g, name: 's3-plaque-levarech', from: 1.0, to: 14, minW: .09 }];
    Wd.occ = []; Wd.center = [0, .8];
    Wd.cam = camA(130, [4, 4, 3.5, 2.5], 0, 1.45);
    Wd.heroes = [Y.ben.g, Y.loaf.g];
    return Wd;
  }

  // ================================================================ BEAT 4 (16): the scale again; the right pan "בירך" slowly sinks lower; a flat "?" plate
  function s4(dur) {
    const Wd = mkWorld({}); const Y = room(Wd);
    const sc = makeScale(Wd, [-.7, 2.35], .74), qp = makeQPlate(Wd, [1.95, 2.35], .85);
    const T1 = T2(Wd, .7, 'יותר', AMBP, .3), T2b = T2(Wd, .7, 'נראה', AMBP, .3);
    Wd.on(t => {
      const k = popE(P(.4, 1.2, t)), a = -.2 * sm(P(1.6, 11.0, t)) + .012 * Math.sin(t * 2.6);
      sc.set(a, k, t, sm(P(1.0, 2.0, t)));
      qp.set(popE(P(6.0, 6.8, t))); qp.q.rotation.z = .08 * Math.sin(t * 3);
      sway(Y, t);
      T1.set([2.9, 1.3, -1.4], pulse(t, 1.0, 1.7), 0, 1);
      T2b.set([-2.9, 1.3, -1.4], pulse(t, 1.8, 2.5, 2), 0, 1);
      eyes(Y, t, { smile: .3, look: [-.5, .7], talk: t > 1.5 && t < 8 ? .6 * talkAmt(t, 131) : 0 }, { smile: .4, look: [.3, .7], talk: t > 8.5 && t < 15 ? .55 * talkAmt(t, 132) : 0 });
    });
    Wd.fixed.push(sc.g, qp.g);
    Wd.mustSee = [{ g: sc.g, name: 's4-scale-plate', from: 1.2, to: 16, minW: .14 }, { g: qp.g, name: 's4-q-plate', from: 7.0, to: 16, minW: .08 }];
    Wd.occ = []; Wd.center = [0, .8];
    Wd.cam = camA(140, [5, 4.5, 3.5, 3], -.1, 1.45);
    Wd.heroes = [Y.ben.g, Y.loaf.g];
    return Wd;
  }

  // ================================================================ BEAT 5 (14): a bar chart; the tall gold bar "בירך" (right) and the short grey bar "לא בירך" (left) grow; the pennant "רוב" pops over the tall bar
  function s5(dur) {
    const Wd = mkWorld({}); const Y = room(Wd);
    const ch = makeChart(Wd, [0, 2.2], .78);
    const T1 = T2(Wd, .7, 'אחרי', AMBP, .3), T2b = T2(Wd, .8, 'הרוב', AMBP, .3);
    Wd.on(t => {
      const k = popE(P(.4, 1.1, t)); ch.g.visible = k > .01; ch.g.scale.setScalar(Math.max(.001, .78 * k));
      ch.set(sm(P(1.4, 6.0, t)), sm(P(1.4, 3.6, t)), popE(P(6.6, 7.4, t)), t);
      sway(Y, t);
      T1.set([2.9, 1.3, -1.4], pulse(t, 1.0, 1.7), 0, 1);
      T2b.set([-2.9, 1.3, -1.4], pulse(t, 1.8, 2.5, 2), 0, 1);
      eyes(Y, t, { smile: .5, look: [-.4, .8], talk: t > 1 && t < 8 ? .6 * talkAmt(t, 141) : 0 }, { smile: .5, look: [.3, .8], talk: t > 8.5 && t < 13 ? .55 * talkAmt(t, 142) : 0 });
    });
    Wd.fixed.push(ch.g);
    Wd.mustSee = [{ g: ch.g, name: 's5-bar-chart', from: 1.0, to: 14, minW: .16 }];
    Wd.occ = []; Wd.center = [0, .8];
    Wd.cam = camA(150, [4, 4, 3.5, 2.5], 0, 1.45);
    Wd.heroes = [Y.ben.g, Y.loaf.g];
    return Wd;
  }

  // ================================================================ BEAT 6 (14, good): the bencher closes and smiles; the plaque "אינו חוזר" lights; green check
  function s6(dur) {
    const Wd = mkWorld({}); const Y = room(Wd);
    const pq = makePlaq(Wd, [0, 2.4], [['אינו', .7, .55], ['חוזר', .7, -.45]], C_SEF, { w: 1.9 });
    const CK = noShadow(mark3d(Wd, 'check', .45));
    const T1 = T2(Wd, .6, 'אינו', GREENP, .3), T2b = T2(Wd, .7, 'חוזר', GREENP, .3);
    Wd.on(t => {
      const k = Math.max(.001, popE(P(.3, 1.0, t))); pq.g.scale.setScalar(k);
      pq.set(sm(P(2.2, 3.2, t)), t);
      Y.ben.hinge.rotation.y = .7 * (1 - sm(P(.8, 2.6, t))) + .02 * Math.sin(t * 2) * sm(P(2.6, 3.6, t));
      Y.ben.flip(t, (1 - sm(P(.8, 2.4, t))) * .9);
      pinMark(Wd, CK, 0, -.04, popE(P(3.6, 4.3, t)));
      sway(Y, t, .7);
      T1.set([2.9, 1.3, -1.4], pulse(t, 1.0, 1.7), 0, 1);
      T2b.set([-2.9, 1.3, -1.4], pulse(t, 1.8, 2.5, 2), 0, 1);
      eyes(Y, t, { smile: 1, look: [-.3, .6], talk: t > 5 && t < 10 ? .6 * talkAmt(t, 151) : 0 }, { smile: 1, look: [.3, .6], talk: t > 10 && t < 13 ? .55 * talkAmt(t, 152) : 0 });
    });
    Wd.fixed.push(pq.g);
    Wd.mustSee = [{ g: pq.g, name: 's6-plaque-eino-chozer', from: 1.0, to: 14, minW: .12 }];
    Wd.occ = []; Wd.center = [0, .8];
    Wd.cam = camA(160, [4, 4, 3.5, 2.5], 0, 1.45);
    Wd.heroes = [Y.ben.g, Y.loaf.g];
    return Wd;
  }

  // ================================================================ ANSWER (20): both heroes smiling, the bar chart small on the wall; no check, no cross
  function answer(dur) {
    const Wd = mkWorld({}); const Y = room(Wd, { sx: 2.1, gx: -2.1, y: .75, ls: 1.15 });
    const ch = makeChart(Wd, [2.25, 2.3], .5);
    Wd.on(t => {
      ch.set(1, 1, 1, t);
      sway(Y, t, 1.6);
      eyes(Y, t, { smile: 1, look: [-.2, .2], talk: .65 * talkAmt(t, 3) }, { smile: 1, look: [.2, .2], talk: .55 * talkAmt(t, 4) });
    });
    Wd.fixed.push(ch.g);
    Wd.occ = []; Wd.center = [0, 1.3]; Wd.ansD = 6.4;
    Wd.camAns = cuts([[dur, HH(crane([0, 1.6, -1.0], { dur: dur, dist0: 5.2, dist1: 4.8, h0: .9, h1: 1.6, a0: 8, a1: -6, fov0: 42, fov1: 42, ease: 'out' }), 25)]]);
    Wd.heroes = [Y.ben.g, Y.loaf.g];
    return Wd;
  }

  return { hook, scenes: [s1, s2, s3, s4, s5, s6], answer };
};

// yomit-44 story (17/12/2026): 15 Av, no tachanun. Storyboard A in storyboards_v45.md. Built from yomit-42 (frame fit, tags, calendar, plaques).
// NO people. Heroes: a blue siddur and a brown gemara, standing upright on the counter side by side, faces on the covers. Function of local time only.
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

  const AMBP = ['#fff1d6', '#6a3b12', '#c98a2b'];
  const C_ASH = 0x2f6fd6, C_SEF = 0x2f9e57, C_DIM = 0x8d929c;
  const lerpC = (a, b, k) => new THREE.Color(a).lerp(new THREE.Color(b), Math.max(0, Math.min(1, k)));
  const word = (par, w, h, txt, col, p) => {                      // one word per plane
    const m = texPlane(w, h, (c, W2, H) => {
      c.direction = 'rtl'; c.textAlign = 'center'; c.textBaseline = 'middle';
      const f = fitText(c, txt, { maxW: W2 * .9, maxLines: 1, max: H * .8, min: H * .2, lh: 1.1 });
      c.font = `700 ${f.size}px ${FONT}`; c.fillStyle = col; c.fillText(f.lines[0] || '', W2 / 2, H * .54);
    }, { cw: 512 });
    m.position.set(p[0], p[1], p[2]); par.add(m); return m;
  };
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
  function makeCal2(Wd, p, dayA, dayB, sc) {
    const g = mkG(Wd, [p[0], p[1], 0]), inr = mkG(g, [0, 0, WZ]); inr.scale.setScalar(sc || 1);
    plate(inr, 1.4, 1.1, [0, 0, 0], 0);
    const fr = box(1.1, .9, .04, 0x8a5a30); fr.position.set(0, 0, .025); inr.add(fr);
    const page = (day, z) => {
      const q = mkG(inr, [0, .4, z]);
      const pg = texPlane(1.0, .8, (c, W2, H) => {
        c.fillStyle = '#fffaf0'; c.beginPath(); c.roundRect(W2 * .02, H * .02, W2 * .96, H * .96, H * .05); c.fill();
        c.fillStyle = '#c0392b'; c.beginPath(); c.roundRect(W2 * .02, H * .02, W2 * .96, H * .26, H * .05); c.fill(); }, { cw: 256 });
      pg.renderOrder = 5; pg.position.y = -.4; q.add(pg);
      textPl(q, .3, .17, 'אב', '#ffffff', [0, -.13, .01]);
      textPl(q, .56, .26, day, '#2b2b2b', [0, -.35, .01]);              // two separate lines: the day above, the word below (never joined)
      textPl(q, .56, .26, 'באב', '#2b2b2b', [0, -.58, .01]);
      return q;
    };
    const Bp = page(dayB, .085), A = page(dayA, .125);
    [-.3, .3].forEach(x => { const r = ball(.035, 0x9aa0a8); r.position.set(x, .4, .165); inr.add(r); });
    return { g, A, flip(k) { A.rotation.x = -PI * .5 * sm(k); A.visible = k < .985; } };
  }

  // ================================================================ yomit-44 constants
  const Y0 = .45, PY = 2.5, BKS = 1.1, TY = 1.4;
  const C_AMB = 0xd9a21c, C_GOLD = 0xe0a81c;
  const BOOKB = 0x2f5fc0, BOOKB2 = 0x1e3f8f, BOOKG = 0x7a4a26, BOOKG2 = 0x4e2d14;

  // ---------------------------------------------------------------- a book hero: stands upright on its bottom edge; the face is on the front cover (cover hinged at the spine side so it can swing)
  function book(Wd, pos, cov, edge, seed, leaves) {
    const g = mkG(Wd, pos); g.scale.setScalar(BKS);
    bx(g, .74, .94, .12, 0xf3ead2, [0, .5, 0]);
    bx(g, .8, 1.0, .04, edge, [0, .5, -.08]);
    bx(g, .07, 1.0, .2, edge, [.385, .5, 0]);
    const hinge = mkG(g, [.4, 0, .09]);
    bx(hinge, .8, 1.0, .035, cov, [-.4, .5, 0]);
    bx(hinge, .66, .045, .012, 0xe0b34a, [-.4, .88, .022]);
    bx(hinge, .66, .045, .012, 0xe0b34a, [-.4, .12, .022]);
    bx(hinge, .045, .62, .012, 0xe0b34a, [-.7, .5, .022]);
    bx(hinge, .045, .62, .012, 0xe0b34a, [-.1, .5, .022]);
    const f = face(Wd, { w: .5, parent: hinge, pos: [-.4, .5, .032], seed });
    const lv = [];
    if (leaves) for (let i = 0; i < 3; i++) {                      // pages fanning out on the spine side (never in front of the face)
      const l = mkG(g, [.43, .5, .02 + i * .012]); const pg = bx(l, .5, .84, .008, 0xfff8e4, [.25, 0, 0]); l.visible = false; lv.push(l);
    }
    return { g, hinge, f, flip(t, k) { lv.forEach((l, i) => { const u = (((t * .6 + i / 3) % 1) + 1) % 1; l.visible = k > .01 && u > .04 && u < .96; l.rotation.y = -PI * .5 * sm(u); }); } };
  }

  // ---------------------------------------------------------------- the room: wall, counter, cloth, the two heroes (blue siddur right, brown gemara left)
  function room(Wd, o) {
    o = o || {}; const y0 = o.y === undefined ? Y0 : o.y, hy = y0 + .03;
    const sx = o.sx === undefined ? 1.4 : o.sx, gx = o.gx === undefined ? -1.4 : o.gx;
    Wd.on((t, cam) => { Wd.camObj = cam; Wd.slots = []; });
    const back = box(18, 6.4, .2, WALLC); back.position.set(0, 2.5, -2.4); Wd.add(back); WALLMAT = back.material;
    const floor = box(18, .1, 10, CLR_FLOOR); floor.position.set(0, -.05, -1.2); Wd.add(floor);
    const rs = box(9.6, y0, 2.1, 0xb98a5a); rs.position.set(0, y0 / 2, -1.3); Wd.add(rs);
    const cloth = box(8.8, .03, 1.8, 0x3b2f45); cloth.position.set(0, y0 + .015, -1.25); Wd.add(cloth);
    const sid = book(Wd, [sx, hy, -1.25], BOOKB, BOOKB2, 31, true);
    const gem = book(Wd, [gx, hy, -1.25], BOOKG, BOOKG2, 33, false);
    Wd.heroes = [sid.g, gem.g]; Wd.fixed = [];
    return { sid, gem, hy, y0 };
  }
  const eyes = (Y, t, a, b) => { F(Y.sid.f, t, a); F(Y.gem.f, t, b); };
  const sway = (Y, t, k) => { k = k === undefined ? 1 : k; Y.sid.g.rotation.y = .05 * k * Math.sin(t * 1.4); Y.gem.g.rotation.y = .05 * k * Math.sin(t * 1.5 + 1); };

  // ---------------------------------------------------------------- a plaque: wall-material plate first, dark border, coloured panel; every word on its own plane (words = [[text, width, x]])
  function makePlaq(Wd, p, words, col, o) {
    o = o || {}; const W = o.w || 1.5, g = mkG(Wd, [p[0], p[1], WZ]);
    plate(g, W, .62, [0, 0, 0], 0);
    const bd = face2(g, W - .1, .52, 0x4a3320, [0, 0, .006]), pn = face2(g, W - .18, .44, C_DIM, [0, 0, .01]);
    const tx = words.map((w, i) => word(g, w[1], .32, w[0], '#ffffff', [w[2], 0, .02 + i * .001]));
    const sl = face2(g, W * .96, .08, 0x6b6f78, [0, 0, .04]); sl.rotation.z = .42; sl.visible = false;
    return { g, sl, set(k, t, fk) { if (fk === undefined) fk = k;
      bd.material.color.copy(lerpC(0x4a3320, col, fk * (.6 + .4 * Math.abs(Math.sin(t * 4))))); pn.material.color.copy(lerpC(C_DIM, col, k));
      tx.forEach(m => m.scale.setScalar(1 + .05 * k * Math.sin(t * 4))); },
      slash(k) { sl.visible = k > .01; sl.scale.x = Math.max(.001, k); } };
  }

  const calHalo = (Wd, cx, cy, sc) => { const h = glow(1.9, 1.5, 0xffe27a, 0, [cx, cy, -2.272]); h.scale.setScalar(sc || 1); Wd.add(h); return h; };

  // ---------------------------------------------------------------- three gold flat stars on a night-blue plate (they light right to left)
  function starPts(r) { const a = []; for (let i = 0; i < 10; i++) { const an = PI / 2 + i * PI / 5, rr = i % 2 ? r * .45 : r; a.push([rr * Math.cos(an), rr * Math.sin(an)]); } return a; }
  function makeStars(Wd, p, sc) {
    const g = mkG(Wd, [p[0], p[1], WZ]); g.scale.setScalar(sc || 1);
    plate(g, 3.1, 1.05, [0, 0, 0], 0);
    face2(g, 3.0, .95, 0x4a3320, [0, 0, .004]); face2(g, 2.9, .85, 0x34416e, [0, 0, .008]);
    const st = [1.0, 0, -1.0].map(x => {
      const ol = flat(starPts(.46), 0x4a3320); ol.position.set(x, 0, .012); g.add(ol);
      const s = flat(starPts(.38), 0x8d929c); s.position.set(x, 0, .016); g.add(s);
      const gl = disc(g, .5, 0xffe27a, [x, 0, .01]); gl.material.transparent = true; gl.material.opacity = 0; gl.material.depthWrite = false;
      return { s, gl, ol };
    });
    return { g, set(ks, t) { st.forEach((o, i) => { const k = ks[i]; o.s.material.color.copy(lerpC(0x8d929c, 0xffc61a, k));
      const sc2 = 1 + .22 * k * Math.abs(Math.sin(t * 4 + i)) ; o.s.scale.setScalar(sc2); o.ol.scale.setScalar(sc2);
      o.gl.material.opacity = .45 * k * (.7 + .3 * Math.sin(t * 5 + i)); }); } };
  }

  // ---------------------------------------------------------------- the road map: a winding road from the right edge to a walled city with a gate; three barriers slide off the road; a yellow dot travels in
  const rdAt = u => [1.45 - 2.6 * u, -.12 + .2 * Math.sin(u * PI * 2.2) * (1 - u)];
  function makeMap(Wd, p, sc) {
    const g = mkG(Wd, [p[0], p[1], WZ]);
    plate(g, 3.4, 1.3, [0, 0, 0], 0);
    face2(g, 3.3, 1.2, 0x4a3320, [0, 0, .004]); face2(g, 3.2, 1.1, 0xf2e2b8, [0, 0, .008]);
    for (let i = 0; i <= 44; i++) { const q = rdAt(i / 44); disc(g, .085, 0x6b4a28, [q[0], q[1], .012]); }
    for (let i = 0; i <= 44; i++) { const q = rdAt(i / 44); disc(g, .062, 0xe2c08a, [q[0], q[1], .014]); }
    const cx = -1.15;
    face2(g, .9, .5, 0x4a3320, [cx, -.04, .016]); face2(g, .8, .42, 0xb7a58a, [cx, -.04, .018]);
    [-1, 1].forEach(sd => { face2(g, .18, .62, 0x4a3320, [cx + sd * .38, .03, .017]); face2(g, .13, .56, 0xa89478, [cx + sd * .38, .03, .019]);
      face2(g, .06, .06, 0xa89478, [cx + sd * .38 - .035, .35, .02]); face2(g, .06, .06, 0xa89478, [cx + sd * .38 + .035, .35, .02]); });
    for (let i = 0; i < 3; i++) face2(g, .07, .08, 0xb7a58a, [cx - .15 + i * .15, .2, .02]);
    face2(g, .22, .16, 0x3a2a18, [cx, -.13, .022]); disc(g, .11, 0x3a2a18, [cx, -.05, .022]);
    const gate = disc(g, .085, 0xffd23a, [cx, -.07, .026]); gate.visible = false;
    word(g, .9, .22, 'ירושלים', '#3a2a18', [cx, -.4, .02]);
    const bars = [.2, .45, .7].map(u => { const q = rdAt(u), b = mkG(g, [q[0], q[1], .03]);
      face2(b, .56, .22, 0x4a3320, [0, 0, 0]); for (let i = 0; i < 5; i++) face2(b, .1, .17, i % 2 ? 0xffffff : 0xd33b3b, [(i - 2) * .1, 0, .004]);
      return { b, u, y0: q[1] }; });
    const dot = mkG(g, [1.45, rdAt(0)[1], .04]); disc(dot, .08, 0x3a2a18, [0, 0, 0]); disc(dot, .058, 0xffd23a, [0, 0, .004]);
    return { g, set(k, t, bk, du) { g.visible = k > .01; g.scale.setScalar(Math.max(.001, k * (sc || 1)));
      bars.forEach((o, i) => { o.b.position.y = o.y0 + .4 * sm(bk[i]); o.b.rotation.z = .1 * sm(bk[i]) * (i % 2 ? -1 : 1); });
      const q = rdAt(Math.min(1, du)); dot.position.set(q[0], q[1] + .03 * Math.abs(Math.sin(t * 7)), .04);
      dot.visible = du > .001 && du < 1; dot.scale.setScalar(du > .94 ? Math.max(.05, 1 - (du - .94) / .06) : 1);
      gate.visible = du >= 1; gate.scale.setScalar(1 + .15 * Math.sin(t * 6)); } };
  }

  // ---------------------------------------------------------------- beat 5: a row of real logs lying flat on the counter, a flat altar icon, a flat fill bar and the pennant "די"
  function makeLogs(Wd, x0, y0, n) {
    const g = new THREE.Group(); Wd.add(g);
    const pl = new THREE.Mesh(new THREE.PlaneGeometry(2.3, .4), WALLMAT); pl.position.set(2.05, y0 + .82, WZ + .002); g.add(pl);
    const logs = [];
    for (let i = 0; i < n; i++) {
      const L = mkG(g, [x0 + i * .34, y0 + .03 + .16, -1.0]); const r = .16, len = .72;
      const b = cyl(r, r, len, i % 2 ? 0x7a4a26 : 0x8a5a30); b.rotation.x = PI / 2; L.add(b);
      const c1 = cyl(r * .88, r * .88, .02, 0xd9b27c); c1.rotation.x = PI / 2; c1.position.z = len / 2 + .004; L.add(c1);
      const c2 = cyl(r * .5, r * .5, .024, 0xb8884e); c2.rotation.x = PI / 2; c2.position.z = len / 2 + .006; L.add(c2);
      const c3 = cyl(r * .2, r * .2, .026, 0x8a5a30); c3.rotation.x = PI / 2; c3.position.z = len / 2 + .008; L.add(c3);
      L.visible = false; logs.push(L);
    }
    return { g, logs, set(t, cnt) { logs.forEach((L, i) => { const k = popE(P(i, i + .6, cnt)); L.visible = k > .01; L.scale.setScalar(Math.max(.001, k)); }); } };
  }
  function makeAltar(Wd, p) {
    const g = mkG(Wd, [p[0], p[1], WZ]);
    plate(g, 1.3, 1.1, [0, 0, 0], 0);
    face2(g, 1.22, 1.02, 0x4a3320, [0, 0, .004]); face2(g, 1.14, .94, 0xd9ccb0, [0, 0, .008]);
    face2(g, .86, .44, 0x4a3320, [0, -.18, .012]); face2(g, .8, .38, 0x9aa0a8, [0, -.18, .016]);
    [-.12, -.25].forEach(y => face2(g, .8, .022, 0x6a6f78, [0, y, .018]));
    [-.2, .06, .24].forEach((x, i) => face2(g, .022, .12, 0x6a6f78, [x, i % 2 ? -.12 : -.31, .018]));
    [-1, 1].forEach(sd => { face2(g, .16, .16, 0x4a3320, [sd * .33, .08, .012]); face2(g, .11, .11, 0x9aa0a8, [sd * .33, .08, .016]); });
    const fl = mkG(g, [0, .0, .02]);
    const f1 = flat([[0, .34], [.14, .1], [.08, -.02], [-.08, -.02], [-.14, .1]], 0xff8a1a); f1.position.z = 0; fl.add(f1);
    const f2 = flat([[0, .2], [.07, .06], [.04, -.01], [-.04, -.01], [-.07, .06]], 0xffe27a); f2.position.z = .004; fl.add(f2);
    fl.position.y = .13; fl.visible = false;
    return { g, set(k, t) { fl.visible = k > .01; fl.scale.set(Math.max(.001, k), Math.max(.001, k) * (1 + .12 * Math.sin(t * 9)), 1); } };
  }
  function makeWoodBar(Wd, p) {
    const g = mkG(Wd, [p[0], p[1], WZ]);
    plate(g, 2.6, .62, [0, 0, 0], 0);
    face2(g, 2.5, .52, 0x4a3320, [0, 0, .006]); face2(g, 2.4, .4, 0xf3e6c4, [0, 0, .01]);
    const fill = mkG(g, [1.2, 0, .014]); face2(fill, 2.4, .4, C_GOLD, [-1.2, 0, 0]);
    word(g, .9, .3, 'עצים', '#3a2a18', [0, 0, .024]);
    const pen = mkG(Wd, [p[0] - .5, p[1] + .55, WZ + .02]);
    const po = flat([[-.5, 0], [.5, .22], [.5, -.22]], 0x4a3320); po.scale.set(1.0, 1.0, 1); pen.add(po);
    const pi2 = flat([[-.42, 0], [.44, .17], [.44, -.17]], C_GOLD); pi2.position.z = .004; pen.add(pi2);
    word(pen, .5, .3, 'די', '#3a2a18', [.12, 0, .01]); pen.visible = false;
    return { g, pen, set(k, t, pk) { fill.scale.x = Math.max(.001, k); pen.visible = pk > .01; pen.scale.setScalar(Math.max(.001, .85 * pk * (1 + .05 * Math.sin(t * 6)))); pen.rotation.z = .04 * Math.sin(t * 3); } };
  }

  // ---------------------------------------------------------------- beat 6: a logs icon, an open-book icon, a flat arrow sliding from right to left
  function makeIconPlate(Wd, p) {
    const g = mkG(Wd, [p[0], p[1], WZ]);
    plate(g, 1.3, 1.0, [0, 0, 0], 0);
    face2(g, 1.22, .92, 0x4a3320, [0, 0, .004]);
    const pn = face2(g, 1.14, .84, 0xd9ccb0, [0, 0, .008]);
    return { g, pn };
  }
  function makeLogIcon(Wd, p) {
    const I = makeIconPlate(Wd, p), g = I.g;
    [-1, 0, 1].forEach(i => { disc(g, .18, 0x4a3320, [i * .38, -.02, .012]); disc(g, .15, i % 2 ? 0x7a4a26 : 0x8a5a30, [i * .38, -.02, .014]); disc(g, .1, 0xd9b27c, [i * .38, -.02, .016]); disc(g, .05, 0xb8884e, [i * .38, -.02, .018]); });
    return { g };
  }
  function makeBookIcon(Wd, p) {
    const I = makeIconPlate(Wd, p), g = I.g;
    [-1, 1].forEach(sd => {
      const ol = flat([[sd * .03, -.3], [sd * .5, -.22], [sd * .5, .32], [sd * .03, .24]], 0x4a3320); ol.position.z = .012; g.add(ol);
      const pg = flat([[sd * .04, -.27], [sd * .46, -.2], [sd * .46, .28], [sd * .04, .21]], 0xfff8e4); pg.position.z = .016; g.add(pg);
      for (let i = 0; i < 4; i++) { const ln = face2(g, .3, .025, 0xb9ad9d, [sd * .25, .18 - i * .1 + (sd > 0 ? -.01 : .01), .02]); ln.rotation.z = sd * .13; }
    });
    face2(g, .035, .56, 0x4a3320, [0, -.02, .022]);
    return { g, set(k, t) { I.pn.material.color.copy(lerpC(0xd9ccb0, 0xffd96a, k * (.7 + .3 * Math.abs(Math.sin(t * 4))))); } };
  }
  function makeArrow(Wd, p, L) {                                    // one flat arrow on ONE plane: thick shaft, dark outline, big triangular head at the LEFT end (points toward the open book)
    const g = mkG(Wd, [p[0], p[1], WZ + .03]), AH = .7;
    const m = texPlane(L, AH, (c, W2, H) => {
      const hb = W2 * .36, sh = H * .17, cyy = H * .5;
      c.beginPath(); c.moveTo(W2 * .01, cyy); c.lineTo(hb, H * .04); c.lineTo(hb, cyy - sh); c.lineTo(W2 * .99, cyy - sh);
      c.lineTo(W2 * .99, cyy + sh); c.lineTo(hb, cyy + sh); c.lineTo(hb, H * .96); c.closePath();
      c.fillStyle = '#e0a81c'; c.fill(); c.lineJoin = 'round'; c.lineWidth = H * .07; c.strokeStyle = '#4a3320'; c.stroke();
    }, { cw: 512, ro: 7 });
    const tx = m.material.map; const root = mkG(g, [L / 2, 0, 0]); root.add(m);   // pivot at the right end (the logs icon)
    return { g, m, set(k) { g.visible = k > .01; const q = Math.max(.001, k);
      m.scale.x = q; m.position.x = -L / 2 * q; if (tx) { tx.repeat.x = q; tx.offset.x = 1 - q; } } };
  }

  // ================================================================ HOOK 0-14: close-up on the calendar page "ט״ו באב", pull out to the siddur and the gemara; "?"
  function hook(dur) {
    const Wd = mkWorld({}); const Y = room(Wd);
    const cal = makeCal2(Wd, [-3.0, 2.25], 'ט״ו', 'ט״ו', .9); const halo = calHalo(Wd, -3.0, 2.25, .9);
    const Q = makeBubble(Wd, [2.3, 2.4, -1.5], .66, .54, ['?'], '#ffffff', '#2f6ad0', -1);
    const sp = sparks(Wd, [-3.0, 2.25, -2.1], .7);
    Wd.on(t => {
      cal.g.rotation.z = .03 * Math.sin(t * 3) * (1 - .6 * P(0, 6, t));
      halo.material.opacity = .4 * (.7 + .3 * Math.sin(t * 3)) * sm(P(.3, 1.5, t));
      sparkUp(sp, t, 1.0);
      const k = popE(P(4.5, 5.3, t)); Q.visible = k > .01; Q.scale.setScalar(Math.max(.001, k * (1 + .06 * Math.sin(t * 4))));
      sway(Y, t); Y.sid.flip(t, sm(P(5, 6, t)));
      eyes(Y, t, { smile: -.2, look: [t < 5 ? -.3 : -.8, .3], talk: t > 5 && t < 9 ? .65 * talkAmt(t, 61) : 0 }, { smile: -.3, look: [.8, .3], talk: t > 9 ? .65 * talkAmt(t, 62) : 0 });
    });
    Wd.fixed.push(cal.g, Q);
    Wd.occ = []; Wd.center = [0, .8]; Wd.noQ = true;
    Wd.mustSee = [{ g: cal.g, name: 'hook-calendar', from: 3.6, to: 14, minW: .12 }];
    Wd.cam = cuts([
      [1.0, V(pullOut, [-3.0, 2.25, -2.1], 1.0, [2.2, 2.9], [.15, .25], [6, -2], [36, 38], 41)],
      [2.5, V(orbitShot, [-.8, 1.4, -1.5], 2.5, [5.4, 5.8], [.25, .35], [-5, 4], [40, 42], 42)],
      [3.5, V(pushIn, [-.3, TY, -1.5], 3.5, [6.1, 5.8], [.4, .35], [4, -4], [42, 40], 43, [1.8])],
      [3.5, V(orbitShot, [-.2, TY, -1.4], 3.5, [5.8, 5.7], [.35, .5], [-5, 6], [40, 41], 44)],
      [3.5, V(pullOut, [-.2, TY, -1.4], 3.5, [5.7, 6.4], [.5, .45], [-4, 4], [41, 42], 45)]]);
    return Wd;
  }

  // ================================================================ BEAT 1 (14): the siddur's pages flip; the plaque "תחנון" gets a grey slash and slides aside; the calendar page glows
  function s1(dur) {
    const Wd = mkWorld({}); const Y = room(Wd);
    const cal = makeCal2(Wd, [-2.75, 2.37], 'ט״ו', 'ט״ו', .8); const halo = calHalo(Wd, -2.75, 2.37, .8);
    const pq = makePlaq(Wd, [.25, PY], [['תחנון', .9, 0]], C_AMB, { w: 1.3 });
    const sp = sparks(Wd, [-2.75, 2.37, -2.1], .7);
    const T1 = T2(Wd, .5, 'אין', AMBP, .3), T2b = T2(Wd, .9, 'תחנון', AMBP, .3);
    Wd.on(t => {
      const k = popE(P(.5, 1.2, t)), sl = sm(P(3.4, 5.4, t));
      pq.g.scale.setScalar(Math.max(.001, k * (1 - .1 * sl))); pq.g.position.x = lerp(.25, 2.2, sl);
      pq.set(k * (1 - sl), t, k * (1 - sl)); pq.slash(sm(P(2.2, 3.0, t)));
      const gl = sm(P(5.0, 6.0, t)); halo.material.opacity = .55 * gl * (.75 + .25 * Math.sin(t * 4));
      cal.g.rotation.z = .02 * gl * Math.sin(t * 3); sparkUp(sp, t, 5.2);
      sway(Y, t); Y.sid.flip(t, sm(P(.8, 1.6, t)) * (1 - sm(P(9.5, 10.5, t))));
      T1.set([2.85, 1.3, -1.4], pulse(t, 1.0, 1.7), 0, 1);
      T2b.set([-2.85, 1.3, -1.4], pulse(t, 1.8, 2.5, 2), 0, 1);
      eyes(Y, t, { smile: .3, look: [-.3, .6], talk: t > 1.5 && t < 8 ? .6 * talkAmt(t, 101) : 0 }, { smile: .5, look: [-.8, .7], talk: t > 8.5 && t < 13 ? .55 * talkAmt(t, 102) : 0 });
    });
    Wd.fixed.push(cal.g, pq.g);
    Wd.mustSee = [{ g: pq.g, name: 's1-plaque-tachanun', from: 1.0, to: 14, minW: .1 }, { g: cal.g, name: 's1-calendar', from: 0, to: 14, minW: .12 }];
    Wd.occ = []; Wd.center = [0, .8];
    Wd.cam = camA(110, [4.5, 4, 3, 2.5], -.2, 1.45, [[5.9, 5.6], [5.6, 5.4], [5.4, 5.5], [5.5, 6.1]]);
    return Wd;
  }

  // ================================================================ BEAT 2 (14, good): two same-size plaques "ט״ו באב" (right) and "יום הכיפורים" (left), a gold ribbon joins them; green check
  function s2(dur) {
    const Wd = mkWorld({}); const Y = room(Wd);
    const pr = makePlaq(Wd, [1.0, PY], [['ט״ו', .5, .46], ['באב', .6, -.3]], C_AMB, { w: 1.5 });
    const pl = makePlaq(Wd, [-1.0, PY], [['יום', .45, .42], ['הכיפורים', .8, -.18]], C_AMB, { w: 1.5 });
    const rib = mkG(Wd, [1.6, PY - .46, WZ]);
    face2(rib, 3.26, .14, 0x8a5a10, [-1.6, 0, .018]); face2(rib, 3.2, .1, C_GOLD, [-1.6, 0, .02]);
    face2(rib, .1, .22, C_GOLD, [-.6, .15, .02]); face2(rib, .1, .22, C_GOLD, [-2.6, .15, .02]);
    const CK = noShadow(mark3d(Wd, 'check', .45));
    const T1 = T2(Wd, .7, 'ימים', GREENP, .3), T2b = T2(Wd, .8, 'טובים', GREENP, .3);
    Wd.on(t => {
      const k = Math.max(.001, popE(P(.6, 1.3, t))); pr.g.scale.setScalar(k); pl.g.scale.setScalar(k);
      const lit = sm(P(1.4, 2.2, t)); pr.set(lit, t); pl.set(lit, t);
      rib.scale.x = Math.max(.001, sm(P(2.0, 3.2, t))); rib.visible = t > 2.0;
      pinMark(Wd, CK, 0, -.04, popE(P(3.4, 4.1, t)));
      sway(Y, t);
      T1.set([2.9, 1.3, -1.4], pulse(t, 1.0, 1.7), 0, 1);
      T2b.set([-2.9, 1.3, -1.4], pulse(t, 1.8, 2.5, 2), 0, 1);
      eyes(Y, t, { smile: .9, look: [-.3, .6], talk: t > 4 && t < 9 ? .6 * talkAmt(t, 111) : 0 }, { smile: .9, look: [.3, .6], talk: t > 9 && t < 13 ? .55 * talkAmt(t, 112) : 0 });
    });
    Wd.fixed.push(pr.g, pl.g, rib);
    Wd.mustSee = [{ g: pr.g, name: 's2-plaque-15av', from: 1.4, to: 14, minW: .11 }, { g: pl.g, name: 's2-plaque-kippur', from: 1.4, to: 14, minW: .11 }];
    Wd.occ = []; Wd.center = [0, .8];
    Wd.cam = camA(120, [4, 4, 3.5, 2.5], 0, 1.35);
    return Wd;
  }

  // ================================================================ BEAT 3 (14): a plate with three gold stars lighting one by one, right to left
  function s3(dur) {
    const Wd = mkWorld({}); const Y = room(Wd);
    const st = makeStars(Wd, [0, 2.38]);
    const T1 = T2(Wd, .7, 'כמה', AMBP, .3), T2b = T2(Wd, .9, 'דברים', AMBP, .3);
    Wd.on(t => {
      st.g.scale.setScalar(Math.max(.001, .8 * popE(P(.4, 1.1, t))));
      st.set([sm(P(2.0, 2.8, t)), sm(P(5.0, 5.8, t)), sm(P(8.0, 8.8, t))], t);
      sway(Y, t);
      T1.set([2.9, 1.3, -1.4], pulse(t, 1.0, 1.7), 0, 1);
      T2b.set([-2.9, 1.3, -1.4], pulse(t, 1.8, 2.5, 2), 0, 1);
      eyes(Y, t, { smile: .7, look: [-.3, .9], talk: t > 1.5 && t < 8 ? .6 * talkAmt(t, 121) : 0 }, { smile: .6, look: [.3, .9], talk: t > 8.5 && t < 13 ? .55 * talkAmt(t, 122) : 0, surprise: t > 8 && t < 9 ? .4 : 0 });
    });
    Wd.fixed.push(st.g);
    Wd.mustSee = [{ g: st.g, name: 's3-star-plate', from: 1.0, to: 14, minW: .2 }];
    Wd.occ = []; Wd.center = [0, .8];
    Wd.cam = camA(130, [4, 4, 3.5, 2.5], 0, 1.4);
    return Wd;
  }

  // ================================================================ BEAT 4 (16, good): the road map; three barriers slide off the road; a yellow dot travels into the gate of Jerusalem; green check
  function s4(dur) {
    const Wd = mkWorld({}); const Y = room(Wd);
    const mp = makeMap(Wd, [0, 2.43], .77);
    const CK = noShadow(mark3d(Wd, 'check', .45));
    const T1 = T2(Wd, .8, 'דרכים', GREENP, .3), T2b = T2(Wd, 1.1, 'לירושלים', GREENP, .3);
    Wd.on(t => {
      mp.set(popE(P(.4, 1.2, t)), t, [P(2.4, 3.6, t), P(4.4, 5.6, t), P(6.4, 7.6, t)], P(8.4, 13.2, t));
      pinMark(Wd, CK, 0, -.04, popE(P(2.8, 3.5, t)));
      sway(Y, t);
      T1.set([2.9, 1.3, -1.4], pulse(t, 1.0, 1.7), 0, 1);
      T2b.set([-2.9, 1.3, -1.4], pulse(t, 1.8, 2.5, 2), 0, 1);
      eyes(Y, t, { smile: .8, look: [-.3, .9], talk: t > 1.5 && t < 8 ? .6 * talkAmt(t, 131) : 0 }, { smile: .8, look: [.4, .9], talk: t > 8.5 && t < 15 ? .55 * talkAmt(t, 132) : 0 });
    });
    Wd.fixed.push(mp.g);
    Wd.mustSee = [{ g: mp.g, name: 's4-road-map', from: 1.2, to: 16, minW: .28 }];
    Wd.occ = []; Wd.center = [0, .8];
    Wd.cam = camA(140, [5, 4.5, 3.5, 3], 0, 1.5, [[5.9, 5.6], [5.6, 5.4], [5.4, 5.5], [5.5, 6.1]]);
    return Wd;
  }

  // ================================================================ BEAT 5 (14): a row of logs on the counter, an altar icon, a bar "עצים" fills to full, the pennant "די" pops
  function s5(dur) {
    const Wd = mkWorld({}); const Y = room(Wd, { sx: -.55, gx: -2.0 });
    const lg = makeLogs(Wd, 1.15, Y.y0, 6), al = makeAltar(Wd, [1.9, 2.3]), br = makeWoodBar(Wd, [-1.3, 2.3]);
    const sp = sparks(Wd, [-1.8, 2.9, -2.1], .5);
    const T1 = T2(Wd, .8, 'עצים', AMBP, .3), T2b = T2(Wd, .9, 'למזבח', AMBP, .3);
    Wd.on(t => {
      const cnt = P(1.5, 8.5, t) * 6.6, k = sm(P(1.5, 8.5, t));
      lg.set(t, cnt); br.set(k, t, popE(P(9.0, 9.7, t))); al.set(sm(P(9.0, 9.8, t)), t);
      sparkUp(sp, t, 9.2);
      sway(Y, t);
      T1.set([2.9, 1.0, -1.4], pulse(t, 1.0, 1.7), 0, 1);
      T2b.set([-2.9, 1.0, -1.4], pulse(t, 1.8, 2.5, 2), 0, 1);
      eyes(Y, t, { smile: .4, look: [.9, .4], talk: t > 1 && t < 8 ? .6 * talkAmt(t, 141) : 0 }, { smile: .4, look: [.9, .4], talk: t > 8.5 && t < 13 ? .55 * talkAmt(t, 142) : 0 });
    });
    Wd.fixed.push(al.g, br.g, br.pen);
    Wd.mustSee = [{ g: lg.g, name: 's5-logs-row', from: 1.5, to: 14, minW: .2 }, { g: al.g, name: 's5-altar-icon', from: 0.8, to: 14, minW: .1 }, { g: br.g, name: 's5-wood-bar', from: 0.8, to: 14, minW: .2 }];
    Wd.occ = []; Wd.center = [0, .8];
    Wd.cam = camA(150, [4, 4, 3.5, 2.5], 0, 1.45);
    return Wd;
  }

  // ================================================================ BEAT 6 (14, good): the gemara opens slightly; the open-book plate lights; an arrow slides from the logs icon to the open-book icon; green check
  function s6(dur) {
    const Wd = mkWorld({}); const Y = room(Wd);
    const li = makeLogIcon(Wd, [1.55, 2.5]), bi = makeBookIcon(Wd, [-1.55, 2.5]), ar = makeArrow(Wd, [0, 2.5], 1.8);
    const CK = noShadow(mark3d(Wd, 'check', .45));
    const sp = sparks(Wd, [-1.55, 2.5, -2.1], .7);
    const T1 = T2(Wd, .8, 'ללמוד', GREENP, .3), T2b = T2(Wd, .7, 'תורה', GREENP, .3);
    Wd.on(t => {
      li.g.scale.setScalar(Math.max(.001, .85 * popE(P(.3, 1.0, t)))); bi.g.scale.setScalar(Math.max(.001, .85 * popE(P(.3, 1.0, t))));
      ar.set(sm(P(.6, 2.5, t))); bi.set(sm(P(2.5, 3.3, t)), t);
      sparkUp(sp, t, 3.6);
      Y.gem.hinge.rotation.y = 1.0 * sm(P(1.0, 3.0, t)) + .03 * Math.sin(t * 2) * sm(P(3.0, 4.0, t));   // cover swings about 57 degrees toward the camera side, around the spine; the face rides on the cover
      pinMark(Wd, CK, 0, -.04, popE(P(3.8, 4.5, t)));
      sway(Y, t, .6);
      T1.set([2.9, 1.3, -1.4], pulse(t, 1.0, 1.7), 0, 1);
      T2b.set([-2.9, 1.3, -1.4], pulse(t, 1.8, 2.5, 2), 0, 1);
      eyes(Y, t, { smile: .9, look: [-.4, .7], talk: t > 5 && t < 9 ? .6 * talkAmt(t, 151) : 0 }, { smile: .9, look: [.3, .6], talk: t > 1.5 && t < 5 ? .6 * talkAmt(t, 152) : 0 });
    });
    Wd.fixed.push(li.g, bi.g, ar.g);
    Wd.mustSee = [{ g: bi.g, name: 's6-open-book-plate', from: 1.0, to: 14, minW: .1 }, { g: ar.g, name: 's6-arrow', from: 2.0, to: 14, minW: .1 }];
    Wd.occ = []; Wd.center = [0, .8];
    Wd.cam = camA(160, [4, 4, 3.5, 2.5], 0, 1.4);
    return Wd;
  }

  // ================================================================ ANSWER (20): both books smiling, the calendar "ט״ו באב" with a gold ribbon, the small star plate; no check, no cross
  function answer(dur) {
    const Wd = mkWorld({}); const Y = room(Wd, { sx: 2.1, gx: -2.1, y: .75 });
    const cal = makeCal2(Wd, [-2.65, 2.51], 'ט״ו', 'ט״ו', .65); const halo = calHalo(Wd, -2.65, 2.51, .65);
    const rb = mkG(Wd, [-2.65, 2.82, -2.2]); rb.scale.setScalar(.7); face2(rb, 1.2, .13, 0x8a5a10, [0, 0, 0]); face2(rb, 1.16, .09, C_GOLD, [0, 0, .004]);
    [-1, 1].forEach(sd => { const tl = flat([[0, 0], [.14, 0], [.07, -.22]], C_GOLD); tl.position.set(.42 + sd * .08 - .07, -.05, .004); rb.add(tl); });
    const bw = flat([[-.1, 0], [0, .09], [.1, 0], [0, -.09]], 0x8a5a10); bw.position.set(.42, 0, .008); rb.add(bw);
    const st = makeStars(Wd, [2.55, 2.5], .5); st.set([1, 1, 1], 0);
    const sp = sparks(Wd, [-2.65, 2.51, -2.1], .6);
    Wd.on(t => {
      halo.material.opacity = .5 * (.75 + .25 * Math.sin(t * 3)); cal.g.rotation.z = .02 * Math.sin(t * 2.5);
      st.set([1, 1, 1], t); sparkUp(sp, t, 1);
      sway(Y, t, 1.6);
      eyes(Y, t, { smile: 1, look: [-.2, .2], talk: .65 * talkAmt(t, 3) }, { smile: 1, look: [.2, .2], talk: .55 * talkAmt(t, 4) });
    });
    Wd.fixed.push(cal.g, st.g);
    Wd.occ = []; Wd.center = [0, 1.3]; Wd.ansD = 6.4;
    Wd.camAns = cuts([[dur, HH(crane([0, 1.6, -1.0], { dur: dur, dist0: 5.2, dist1: 4.8, h0: .9, h1: 1.6, a0: 8, a1: -6, fov0: 42, fov1: 42, ease: 'out' }), 25)]]);
    return Wd;
  }

  return { hook, scenes: [s1, s2, s3, s4, s5, s6], answer };
};

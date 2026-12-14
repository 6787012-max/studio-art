// yomit-41 story: washing the WHOLE hands after the fast (motzaei Tisha BeAv). Storyboard A in storyboards_v42.md (14/12/2026). Built from yomit-37.
// NO people. Heroes: a two-handled washing CUP and a wide low washing BOWL, side by side on the counter. Function of local time only.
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

  // ================================================================ yomit-41 constants
  const Y0 = .52, HSC = 1.15, HSB = 1.3, HXX = 1.3, TY = 1.4, PX = .1, LIFT = .67, TILT = -.5, BARY = 2.42, TXC = .1;
  const JW = .45, LONG = 1.25, BLEN = 3 * JW + LONG, BRX = BLEN / 2, JF = 3 * JW / BLEN;       // bar: three short joints on the RIGHT, one long plain segment on the LEFT
  const SX = .78, SY = 1.58, WTOP = 1.38;                                   // pour: lip of the tipped cup, water surface of the bowl
  const starPts = r => { const a = []; for (let i = 0; i < 8; i++) { const Rr = i % 2 ? r * .38 : r, an = i / 8 * 2 * PI + PI / 2; a.push([Rr * Math.cos(an), Rr * Math.sin(an)]); } return a; };

  // ---------------------------------------------------------------- the room: wall, floor, counter, cloth, the two heroes (washing cup + wide bowl)
  function room(Wd, o) {
    o = o || {}; const HX = o.hx || HXX, y0 = o.y === undefined ? Y0 : o.y, hy = y0 + .03;
    Wd.on((t, cam) => { Wd.camObj = cam; Wd.slots = []; });
    const back = box(18, 6.4, .2, WALLC); back.position.set(0, 2.5, -2.4); Wd.add(back); WALLMAT = back.material;
    const floor = box(18, .1, 10, CLR_FLOOR); floor.position.set(0, -.05, -1.2); Wd.add(floor);
    const rs = box(9.6, y0, 2.1, 0xb98a5a); rs.position.set(0, y0 / 2, -1.3); Wd.add(rs);
    const cloth = box(8.8, .03, 1.8, 0x3b2f45); cloth.position.set(0, y0 + .015, -1.25); Wd.add(cloth);
    // CUP (hero): copper washing cup, wider at the top, rim, foot ring and two loop handles; face on the front
    const cup = new THREE.Group(); cup.position.set(-HX, hy, -1.25); cup.scale.setScalar(HSC); Wd.add(cup);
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
    // BOWL (hero): a wide low blue basin with a white rim ring and the water inside; face on its front
    const bowl = new THREE.Group(); bowl.position.set(HX, hy, -1.25); bowl.scale.setScalar(HSB); Wd.add(bowl);
    cy(bowl, .38, .4, .05, 0x2f5f9a, [0, .025, 0]);
    cy(bowl, .62, .46, .3, 0x5b95cf, [0, .2, 0]);
    const rimR = new THREE.Mesh(new THREE.TorusGeometry(.62, .045, 8, 48), toonOf(0xf4f7fa)); rimR.rotation.x = PI / 2; rimR.position.y = .35; bowl.add(rimR);
    const water = cy(bowl, .58, .58, .04, 0x8fc4ee, [0, .37, 0]);
    const bowlF = face(Wd, { w: .34, parent: bowl, pos: [0, .2, .585], seed: 33 });
    Wd.heroes = [cup, bowl]; Wd.fixed = [];
    return { cup, cupF, bowl, bowlF, water, hy, HX };
  }
  const eyes = (Y, t, a, b) => { F(Y.cupF, t, a); F(Y.bowlF, t, b); };
  const lvl = (Y, k) => { k = Math.min(k, .6); Y.water.scale.y = 1 + 2 * k; Y.water.position.y = .37 + .02 * k; };
  const pour = (Y, tip, t) => {
    Y.cup.rotation.z = TILT * tip + .02 * Math.sin(t * 5) * tip;
    Y.cup.position.x = lerp(-Y.HX, PX, tip); Y.cup.position.y = Y.hy + LIFT * tip;
  };
  const tipOf = (t, a0, a1, b0, b1) => sm(P(a0, a1, t)) * (1 - sm(P(b0, b1, t)));
  function makePour(Wd) {                                           // the stream from the lip of the tipped cup into the bowl, plus small splash drops
    const WT = mkG(Wd, [0, 0, 0]); const S = makeStream(WT, [SX, SY, -1.25], SY - WTOP);
    const dr = [0, 1, 2].map(() => dropMesh(Wd, .45, 0x5fb4f0, [SX, WTOP, -1.2]));
    return { WT, set(t, k, wide) { S.set(t, k); S.g.scale.x = wide || 1;
      dr.forEach((d, i) => { const u = (((t * 1.6 + i / 3) % 1) + 1) % 1; d.visible = k > .8; d.position.set(SX + (i - 1) * .22 * u, WTOP - .1 * u + .05 * Math.sin(u * PI), -1.2); d.scale.setScalar(.35 + .1 * (1 - u)); }); } };
  }
  const camStd = (s0, D, tx) => {
    tx = tx === undefined ? TXC : tx;
    return cuts([
      [D[0], V(orbitShot, [tx, TY, -1.4], D[0], [6.4, 6.0], [.5, .4], [-8, 5], [42, 42], s0)],
      [D[1], V(pushIn, [tx, TY, -1.5], D[1], [6.0, 5.7], [.4, .35], [5, -4], [42, 40], s0 + 1, [1.2])],
      [D[2], V(orbitShot, [tx, TY + .02, -1.4], D[2], [5.7, 5.6], [.35, .55], [-5, 7], [40, 41], s0 + 2)],
      [D[3], V(pullOut, [tx, TY, -1.4], D[3], [5.6, 6.4], [.55, .45], [6, -4], [41, 42], s0 + 3)]]);
  };

  // ---------------------------------------------------------------- the key diagram: a wall bar, three short joint segments on the right, one long plain segment on the left
  function makeBar(Wd, cy0, sc) {
    const B = mkG(Wd, [0, cy0, 0]); B.scale.setScalar(sc);
    plate(B, 3.0, .7, [0, 0, WZ], 0);                                // wall-material plate: the FIRST plane of the group (measured part)
    const z = WZ + .03, R = BRX;
    face2(B, BLEN + .08, .6, 0x4a3320, [0, 0, z]);
    face2(B, 3 * JW, .52, 0xf6d56a, [R - 1.5 * JW, 0, z + .004]);
    face2(B, LONG, .52, 0xc9ccd2, [R - 3 * JW - LONG / 2, 0, z + .004]);
    const water = mkG(B, [R, 0, z + .008]); face2(water, BLEN, .52, 0x7cc4f2, [-BLEN / 2, 0, 0]); water.visible = false;
    const edge = face2(B, .05, .52, 0xcdeaff, [R, 0, z + .01]); edge.visible = false;
    for (let i = 0; i <= 3; i++) { face2(B, .045, .6, 0x2b1c10, [R - JW * i, 0, z + .016]); disc(B, .045, 0x2b1c10, [R - JW * i, .31, z + .016]); }
    face2(B, .045, .6, 0x2b1c10, [-R, 0, z + .016]);
    const MK = mkG(B, [R - 3 * JW, 0, z + .02]);
    face2(MK, .09, .62, 0xd33b3b, [0, 0, .004]);
    const fl = flat([[0, 0], [-.28, -.09], [0, -.18]], 0xd33b3b); fl.position.set(-.04, .31, .008); MK.add(fl);
    const dash = mkG(B, [0, 0, z + .018]); dash.visible = false;
    { const x0 = -R, x1 = R - 3 * JW;
      for (let x = x0 + .04; x < x1 - .1; x += .23) [.31, -.31].forEach(y => face2(dash, .14, .035, 0x2f6ad0, [x + .07, y, 0]));
      for (let y = -.26; y < .27; y += .2) [x0 + .02, x1 - .02].forEach(x => face2(dash, .035, .12, 0x2f6ad0, [x, y + .05, 0])); }
    return { B, MK, dash, fill(k) { water.visible = k > .01; water.scale.x = Math.max(.001, k); edge.visible = k > .01 && k < .995; edge.position.x = R - k * BLEN; } };
  }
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
  function makeMoon(Wd, p) {                                         // night icon: plate in wall material, navy tile, crescent moon, stars
    const g = mkG(Wd, [p[0], p[1], 0]);
    plate(g, 1.4, 1.1, [0, 0, WZ], 0);
    face2(g, 1.04, .84, 0x24305e, [0, 0, WZ + .006]);
    const moon = mkG(g, [-.08, .02, WZ + .012]);
    disc(moon, .27, 0xffe27a, [0, 0, 0]); disc(moon, .23, 0x24305e, [.12, .06, .004]);
    const stars = [[.3, .25, .07], [.33, -.2, .05], [-.38, .28, .05], [-.3, -.28, .06]].map(([x, y, s]) => {
      const st = flat(starPts(s), 0xfff2a8); st.position.set(x, y, WZ + .012); g.add(st); return st; });
    return { g, moon, stars };
  }
  function makeCounter(Wd, p) {                                      // a plate with four dots (right to left); dots light one by one
    const g = mkG(Wd, [p[0], p[1], 0]);
    plate(g, 2.4, .7, [0, 0, WZ], 0);
    face2(g, 2.2, .52, 0x4a3320, [0, 0, WZ + .006]); face2(g, 2.14, .46, 0xf3e6c4, [0, 0, WZ + .01]);
    const xs = [.75, .25, -.25, -.75];
    const lit = xs.map((x, i) => {
      disc(g, .17, i === 3 ? 0xe08a2a : 0x7a6a50, [x, 0, WZ + .014]); disc(g, .14, 0xc9c0a8, [x, 0, WZ + .016]);
      const d = disc(g, .13, i === 3 ? 0xff9a2a : 0xffc61a, [x, 0, WZ + .02]); d.visible = false; return d; });
    return { g, lit };
  }
  function makePlaque(Wd, p, digit, col) {                           // same-size plaque: wall-material plate first, a coloured panel, one digit plane
    const g = mkG(Wd, [p[0], p[1], 0]);
    plate(g, 1.3, 1.05, [0, 0, WZ], 0);
    face2(g, 1.18, .93, 0x4a3320, [0, 0, WZ + .006]); face2(g, 1.12, .87, col, [0, 0, WZ + .01]);
    const dg = textPl(g, .7, .8, digit, '#ffffff', [0, 0, WZ + .02], true);
    return { g, dg };
  }

  // ================================================================ HOOK 0-14: close-up on the calendar page, pull out to the cup and bowl; the bar dim on the wall; "?"
  function hook(dur) {
    const Wd = mkWorld({}); const Y = room(Wd);
    const bar = makeBar(Wd, BARY, 1); bar.fill(.484);
    const veil = new THREE.Mesh(new THREE.PlaneGeometry(2.9, .66), new THREE.MeshBasicMaterial({ color: WALLC, transparent: true, opacity: .62, depthWrite: false, fog: false }));
    veil.position.set(0, BARY, WZ + .05); Wd.add(veil);
    const cal = makeCal2(Wd, [-2.2, 1.85], 'ט׳', 'י׳');
    const Q = makeBubble(Wd, [2.4, 1.9, -1.5], .66, .54, ['?'], '#ffffff', '#2f6ad0', -1);
    Wd.on(t => {
      cal.g.rotation.z = .03 * Math.sin(t * 3) * (1 - .6 * P(0, 6, t)); cal.A.rotation.x = .05 * Math.sin(t * 2.2);
      bar.MK.scale.setScalar(1 + .04 * Math.sin(t * 2.5));
      const k = popE(P(4.5, 5.3, t)); Q.visible = k > .01; Q.scale.setScalar(Math.max(.001, k * (1 + .06 * Math.sin(t * 4))));
      Y.cup.rotation.z = .03 * Math.sin(t * 1.6); Y.bowl.rotation.y = .06 * Math.sin(t * 1.3);
      lvl(Y, .15 + .1 * Math.sin(t * 2));
      eyes(Y, t, { smile: -.2, look: [t < 5 ? -.3 : .8, .3], talk: t > 5 && t < 9 ? .4 * talkAmt(t, 61) : 0 }, { smile: -.3, look: [-.8, .3], talk: t > 9 ? .4 * talkAmt(t, 62) : 0 });
    });
    Wd.fixed.push(bar.B, cal.g, Q, veil); Wd.occ = []; Wd.center = [TXC, .8]; Wd.noQ = true;
    Wd.mustSee = [{ g: cal.g, name: 'hook-calendar', from: 3.6, to: 14, minW: .12 }];
    Wd.cam = cuts([
      [1.0, V(pullOut, [-2.2, 1.85, -2.1], 1.0, [2.2, 2.9], [.15, .25], [6, -2], [36, 38], 41)],
      [2.5, V(orbitShot, [-1.5, 1.15, -1.8], 2.5, [4.6, 5.0], [.25, .35], [-5, 4], [40, 42], 42)],
      [3.5, V(pushIn, [-.1, TY, -1.5], 3.5, [6.0, 5.7], [.4, .35], [4, -4], [42, 40], 43, [1.8])],
      [3.5, V(orbitShot, [-.1, TY, -1.4], 3.5, [5.7, 5.6], [.35, .5], [-5, 6], [40, 41], 44)],
      [3.5, V(pullOut, [-.1, TY, -1.4], 3.5, [5.6, 6.4], [.5, .45], [-4, 4], [41, 42], 45)]]);
    return Wd;
  }

  // ================================================================ BEAT 1 (14): one short stream; the bar fills only the three joints and stops at the marker; tags
  function s1(dur) {
    const Wd = mkWorld({}); const Y = room(Wd);
    const bar = makeBar(Wd, BARY, 1), PR = makePour(Wd);
    const T1 = T2(Wd, .5, 'עד', BLUEP, .3), T2b = T2(Wd, .9, 'הפרקים', BLUEP, .3);
    Wd.on(t => {
      const tip = tipOf(t, 1.0, 2.2, 9.4, 10.8); pour(Y, tip, t);
      PR.set(t, tip > .95 ? sm(P(2.0, 2.5, t)) * (1 - sm(P(9.2, 9.6, t))) : 0, 1);
      const k = (sm(P(2.4, 3.6, t)) + sm(P(4.6, 5.8, t)) + sm(P(6.8, 8.0, t))) / 3 * JF;
      bar.fill(k); lvl(Y, k * 1.2);
      bar.MK.scale.setScalar(1 + (t > 8 ? .12 * Math.abs(Math.sin(t * 3.5)) : .03 * Math.sin(t * 2)));
      T1.set([-2.6, 2.2, -1.7], popE(P(1.0, 1.7, t)) * (1 + .05 * Math.sin(t * 3)), 0, 1);
      T2b.set([2.6, 2.2, -1.7], popE(P(1.8, 2.5, t)) * (1 + .05 * Math.sin(t * 3 + 2)), 0, 1);
      eyes(Y, t, { smile: .3, look: [.8, -.2], talk: t > 2 && t < 9 ? .35 * talkAmt(t, 101) : 0 }, { smile: t > 8 ? .8 : .3, look: [-.6, .2], talk: t > 9.5 && t < 13 ? .3 * talkAmt(t, 102) : 0 });
    });
    Wd.fixed.push(bar.B, PR.WT); Wd.mustSee = [{ g: bar.B, name: 's1-joint-bar', from: 0, to: 14, minW: .25 }, { g: bar.MK, name: 's1-marker', from: 2, to: 14, minW: .005 }];
    Wd.occ = []; Wd.center = [TXC, .8];
    Wd.cam = camStd(110, [4.5, 4, 3, 2.5]);
    return Wd;
  }

  // ================================================================ BEAT 2 (14): the long left segment stays dry grey, a dashed outline blinks around it; tags
  function s2(dur) {
    const Wd = mkWorld({}); const Y = room(Wd);
    const bar = makeBar(Wd, BARY, 1); bar.fill(JF); lvl(Y, .5);
    const T1 = T2(Wd, .5, 'לא', REDP, .3), T2b = T2(Wd, .9, 'שלמה', REDP, .3);
    const ring = new THREE.Mesh(new THREE.TorusGeometry(.18, .02, 6, 40), new THREE.MeshBasicMaterial({ color: 0xffffff })); ring.rotation.x = PI / 2; ring.position.set(0, .41, 0); Y.bowl.add(ring);
    Wd.on(t => {
      bar.dash.visible = t > .8 && (Math.floor(t * 2.6) % 2 === 0);
      bar.MK.scale.setScalar(1 + .06 * Math.sin(t * 3));
      Y.cup.rotation.z = .05 * Math.sin(t * 1.8); Y.bowl.rotation.y = .08 * Math.sin(t * 1.4); Y.cup.position.y = Y.hy + .03 * Math.sin(t * 2.4);
      const r = ((t * .5) % 1); ring.scale.setScalar(.5 + 1.9 * r); ring.visible = t > 1;
      T1.set([-2.6, 2.2, -1.7], popE(P(1.0, 1.7, t)) * (1 + .05 * Math.sin(t * 3)), 0, 1);
      T2b.set([2.6, 2.2, -1.7], popE(P(1.8, 2.5, t)) * (1 + .05 * Math.sin(t * 3 + 2)), 0, 1);
      eyes(Y, t, { smile: -.3, look: [-.3, .5], talk: t > 3 && t < 10 ? .35 * talkAmt(t, 111) : 0 }, { smile: -.2, look: [-.8, .5], talk: t > 10 && t < 13 ? .3 * talkAmt(t, 112) : 0 });
    });
    Wd.fixed.push(bar.B); Wd.mustSee = [{ g: bar.B, name: 's2-dry-segment', from: 0, to: 14, minW: .25 }];
    Wd.occ = []; Wd.center = [TXC, .8];
    Wd.cam = camStd(120, [4, 4, 3.5, 2.5]);
    return Wd;
  }

  // ================================================================ BEAT 3 (14): the calendar page flips from "ט׳ באב" to "י׳ באב"; a night icon glows; "?"
  function s3(dur) {
    const Wd = mkWorld({}); const Y = room(Wd);
    const cal = makeCal2(Wd, [1.0, 2.15], 'ט׳', 'י׳'), moon = makeMoon(Wd, [-1.0, 2.15]);
    const Q = makeBubble(Wd, [.05, 2.1, -1.9], .62, .5, ['?'], '#ffffff', '#2f6ad0', -1);
    Wd.on(t => {
      cal.flip(P(4.5, 6.2, t)); cal.g.rotation.z = .02 * Math.sin(t * 3);
      const gl = sm(P(6.0, 7.5, t)); moon.moon.scale.setScalar(1 + .1 * gl * Math.abs(Math.sin(t * 3))); moon.moon.position.y = .02 + .02 * Math.sin(t * 2);
      moon.stars.forEach((s, i) => s.scale.setScalar(.7 + .5 * gl * Math.abs(Math.sin(t * 3 + i * 1.3))));
      const k = popE(P(7.5, 8.3, t)); Q.visible = k > .01; Q.scale.setScalar(Math.max(.001, k * (1 + .06 * Math.sin(t * 4))));
      Y.cup.rotation.z = .04 * Math.sin(t * 1.7); Y.bowl.rotation.y = .07 * Math.sin(t * 1.3); lvl(Y, .5 + .15 * Math.sin(t * 2));
      eyes(Y, t, { smile: .3, look: [.5, .8], talk: t > 1 && t < 7 ? .35 * talkAmt(t, 121) : 0 }, { smile: .4, look: [-.4, .8], talk: t > 8 && t < 13 ? .3 * talkAmt(t, 122) : 0, surprise: t > 6 && t < 8 ? .6 : 0 });
    });
    Wd.fixed.push(cal.g, moon.g, Q); Wd.mustSee = [{ g: cal.g, name: 's3-calendar', from: 0, to: 14, minW: .12 }, { g: moon.g, name: 's3-night-plate', from: 6.2, to: 14, minW: .12 }];
    Wd.occ = []; Wd.center = [TXC, .8];
    Wd.cam = camStd(130, [4, 4, 3.5, 2.5]);
    return Wd;
  }

  // ================================================================ BEAT 4 (16, good): a big stream; the bar fills ALL segments to the left end; check; tags
  function s4(dur) {
    const Wd = mkWorld({}); const Y = room(Wd);
    const bar = makeBar(Wd, BARY, 1), PR = makePour(Wd);
    const CK = noShadow(mark3d(Wd, 'check', .45));
    const T1 = T2(Wd, .5, 'כל', GREENP, .3), T2b = T2(Wd, .9, 'הידיים', GREENP, .3);
    Wd.on(t => {
      const tip = tipOf(t, 1.0, 2.2, 12.4, 13.8); pour(Y, tip, t);
      PR.set(t, tip > .95 ? sm(P(2.0, 2.5, t)) * (1 - sm(P(12.2, 12.6, t))) : 0, 2.2);
      const w = JF / 3, k = w * sm(P(2.4, 3.4, t)) + w * sm(P(3.8, 4.8, t)) + w * sm(P(5.2, 6.2, t)) + (1 - JF) * sm(P(6.8, 11.0, t));
      bar.fill(k); lvl(Y, k * 1.4);
      bar.MK.visible = k < JF + .02 || t < 7.4; bar.MK.scale.setScalar(1 + .06 * Math.sin(t * 3));
      pinMark(Wd, CK, .68, .04, popE(P(3.0, 3.7, t)));
      T1.set([-2.6, 2.2, -1.7], popE(P(1.0, 1.7, t)) * (1 + .05 * Math.sin(t * 3)), 0, 1);
      T2b.set([2.6, 2.2, -1.7], popE(P(1.8, 2.5, t)) * (1 + .05 * Math.sin(t * 3 + 2)), 0, 1);
      eyes(Y, t, { smile: t > 3 ? .9 : .3, look: [.8, -.2], talk: t > 2 && t < 11 ? .35 * talkAmt(t, 131) : 0 }, { smile: t > 3 ? 1 : .3, look: [-.5, .2], talk: t > 11.5 && t < 15 ? .3 * talkAmt(t, 132) : 0 });
    });
    Wd.fixed.push(bar.B, PR.WT); Wd.mustSee = [{ g: bar.B, name: 's4-full-bar', from: 0, to: 16, minW: .25 }];
    Wd.occ = []; Wd.center = [TXC, .8];
    Wd.cam = camStd(140, [5, 4.5, 3.5, 3]);
    return Wd;
  }

  // ================================================================ BEAT 5 (14, good): the cup pours again and again; a counter plate lights 3 dots, then a 4th; check; tags
  function s5(dur) {
    const Wd = mkWorld({}); const Y = room(Wd);
    const ct = makeCounter(Wd, [0, BARY]), PR = makePour(Wd);
    const CK = noShadow(mark3d(Wd, 'check', .45));
    const T1 = T2(Wd, .8, 'שלוש', GREENP, .3), T2b = T2(Wd, .8, 'ארבע', GREENP, .3);
    const W = [[1.0, 2.0, 3.6, 4.4], [4.8, 5.8, 7.4, 8.2], [8.6, 9.6, 11.2, 12.0]];
    Wd.on(t => {
      let tip = 0; W.forEach(w => { tip = Math.max(tip, tipOf(t, w[0], w[1], w[2], w[3])); });
      tip = Math.max(tip, tipOf(t, 12.2, 12.9, 13.6, 14)); pour(Y, tip, t);
      PR.set(t, tip > .95 ? 1 : 0, 1.4);
      const times = [3.2, 7.0, 10.8, 13.4];
      ct.lit.forEach((d, i) => { d.visible = t > times[i]; d.scale.setScalar(Math.max(.001, popE(P(times[i], times[i] + .6, t)) * (1 + .1 * Math.sin(t * 5 + i)))); });
      lvl(Y, .3 + .5 * (ct.lit.filter(d => d.visible).length / 4));
      pinMark(Wd, CK, .68, .04, popE(P(3.4, 4.1, t)));
      T1.set([-2.6, 2.2, -1.7], popE(P(1.0, 1.7, t)) * (1 + .05 * Math.sin(t * 3)), 0, 1);
      T2b.set([2.6, 2.2, -1.7], popE(P(1.8, 2.5, t)) * (1 + .05 * Math.sin(t * 3 + 2)), 0, 1);
      eyes(Y, t, { smile: t > 3.4 ? .9 : .3, look: [.8, -.2], talk: t > 2 && t < 12 ? .35 * talkAmt(t, 141) : 0 }, { smile: t > 3.4 ? 1 : .3, look: [-.5, .2], talk: t > 12 ? .3 * talkAmt(t, 142) : 0 });
    });
    Wd.fixed.push(ct.g, PR.WT); Wd.mustSee = [{ g: ct.g, name: 's5-counter', from: 0, to: 14, minW: .2 }];
    Wd.occ = []; Wd.center = [TXC, .8];
    Wd.cam = camStd(150, [4, 4, 3.5, 2.5]);
    return Wd;
  }

  // ================================================================ BEAT 6 (14): two plaques of the same size, both lit together: "3" and "4"; tag "מנהג"; no check, no cross
  function s6(dur) {
    const Wd = mkWorld({}); const Y = room(Wd);
    const p3 = makePlaque(Wd, [.72, 2.25], '3', 0x2f6ad0), p4 = makePlaque(Wd, [-.72, 2.25], '4', 0x2f8a4a);
    const TG = T2(Wd, .9, 'מנהג', BLUEP, .3);
    Wd.on(t => {
      const gl = 1 + .05 * Math.sin(t * 3);
      [p3, p4].forEach((p, i) => { const k = popE(P(1.0, 1.7, t)); p.dg.scale.setScalar(Math.max(.001, k * gl)); p.dg.rotation.z = .03 * Math.sin(t * 2.5 + i); });
      Y.cup.rotation.z = .04 * Math.sin(t * 1.7); Y.bowl.rotation.y = .08 * Math.sin(t * 1.4); lvl(Y, .6 + .15 * Math.sin(t * 2));
      TG.set([0, 1.5, -1.7], popE(P(2.2, 2.9, t)) * (1 + .05 * Math.sin(t * 3)), 0, 1);
      eyes(Y, t, { smile: .6, look: [.4, .6], talk: t > 2 && t < 7 ? .35 * talkAmt(t, 151) : 0 }, { smile: .6, look: [-.4, .6], talk: t > 7 && t < 13 ? .35 * talkAmt(t, 152) : 0 });
    });
    Wd.fixed.push(p3.g, p4.g); Wd.mustSee = [{ g: p3.g, name: 's6-plaque-3', from: 1.8, to: 14, minW: .13 }, { g: p4.g, name: 's6-plaque-4', from: 1.8, to: 14, minW: .13 }];
    Wd.occ = []; Wd.center = [TXC, .8];
    Wd.cam = camStd(160, [4, 4, 3.5, 2.5]);
    return Wd;
  }

  // ================================================================ ANSWER (20): heroes smiling side by side, the full bar on the wall, the calendar on "י׳ באב"; no cross
  function answer(dur) {
    const Wd = mkWorld({}); const Y = room(Wd, { hx: 2.1, y: .85 });
    const bar = makeBar(Wd, 3.0, .7); bar.fill(1);
    const cal = makeCal2(Wd, [2.8, 2.35], 'ט׳', 'י׳'); cal.flip(1);
    const sp = sparks(Wd, [2.8, 2.35, -1.9], .8);
    Wd.on(t => {
      Y.cup.rotation.z = .08 * Math.sin(t * 1.5); Y.bowl.rotation.y = .12 * Math.sin(t * 1.3); lvl(Y, .8 + .1 * Math.sin(t * 2));
      sparkUp(sp, t, 1); bar.MK.visible = false;
      eyes(Y, t, { smile: 1, look: [.2, .2], talk: .4 * talkAmt(t, 3) }, { smile: 1, look: [-.2, .2], talk: .3 * talkAmt(t, 4) });
    });
    Wd.occ = []; Wd.center = [0, 1.3]; Wd.ansD = 6.4;
    Wd.camAns = cuts([[dur, HH(crane([0, 1.6, -1.0], { dur: dur, dist0: 5.2, dist1: 4.8, h0: .9, h1: 1.6, a0: 8, a1: -6, fov0: 42, fov1: 42, ease: 'out' }), 25)]]);
    return Wd;
  }

  return { hook, scenes: [s1, s2, s3, s4, s5, s6], answer };
};

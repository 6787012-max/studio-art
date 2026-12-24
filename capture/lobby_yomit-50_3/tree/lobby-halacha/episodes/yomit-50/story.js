// yomit-50 story (24/12/2026): tefilat haderech by hearing. Storyboard A in storyboards_v51.md. Built from yomit-48 (heroes, flat car, plates, tags) + the judged check of yomit-49.
// NO people: travellers are flat coloured dots. Heroes: a brown SIDDUR standing upright and a low wide blue SUITCASE beside it. Function of local time only.
// (frame fit: tags fitted to the live camera; each check takes its place from the group it judges)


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
    if (tgtH) se = s / .9 * tgtH * d * tn / h;             // marks: constant apparent size
    se *= Math.min(1, maxW / (w * se / (d * tn * asp)), maxH / (h * se / (d * tn)));
    const hw0 = w * se / 2 / (d * tn * asp), hh0 = (h + (up || 0)) * se / 2 / (d * tn);   // up = extra room above (the raised sheet): the rect grows upward, the anchor stays the visual centre
    const sh0 = (up || 0) * se / 2 / (d * tn);
    const slotR = (Wd.slots ||= []).map(r => ({ x0: r.x0 - .02, x1: r.x1 + .02, y0: r.y0 - .02, y1: r.y1 + .02 })), propR = [], heroRaw = [];
    for (const o of Wd.heroes || []) { if (isVis(o)) { const r = objRect(cam, o); if (r) heroRaw.push(r); } }
    for (const o of [...(Wd.fixed || []), ...(Wd.mustSee || []).map(m => m.g)]) { if (isVis(o)) { const r = objRect(cam, o); if (r) propR.push(r); } }
    const heroG = hg => heroRaw.map(r => ({ x0: r.x0 - hg, x1: r.x1 + hg, y0: r.y0 - hg, y1: r.y1 + hg }));
    let bx = 0, by = 0, hw = hw0, hh = hh0, found = false, shf = 0;
    // 16/12 r2: every fitted item keeps >= .10 NDC (.11 + the .015 test margin) from both heroes; a crowded frame relaxes only that gap (.06, then .0), never the wall props
    for (const hg of [.11, .06, 0]) {
      const rects = [...slotR, ...heroG(hg), ...propR];
      for (const f of hg > .1 ? [1, .85, .72, .6, .5] : [1, .85, .72]) {   // when the crowded frame has no free spot, the item shrinks a little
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
      if (found) break;
    }
    if (!found) { hw = hw0; hh = hh0; shf = sh0; bx = Math.max(-FX + hw, Math.min(FX - hw, nx)); by = Math.max(FYL + hh, Math.min(FYH - hh, ny + shf)); }
    Wd.slots.push({ x0: bx - hw, x1: bx + hw, y0: by - hh, y1: by + hh });   // registered in rect-centre terms (before the shift back)
    const dd = Math.min(d, 3.2);   // drawn nearer than the table edge and the props, so nothing can stand in front of it (same apparent size)
    by -= shf;   // back to the item's own centre
    _v.set(bx * dd * tn * asp, by * dd * tn, -dd).applyQuaternion(cam.quaternion).add(cam.position);
    return { p: [_v.x, _v.y, _v.z], s: se * dd / d, d: dd, tn };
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

  // ---------------------------------------------------------------- the ROAD plate (hook): a flat house on the right, a flat road going left, the car rocking
  function makeRoad(Wd, p, sc) {
    const W = 5.2, H = 1.6;
    const g = mkG(Wd, [p[0], p[1], WZ]); g.scale.setScalar(sc);
    plate(g, W, H, [0, 0, 0]);
    face2(g, W - .1, H - .1, 0x4a3320, [0, 0, .004]); face2(g, W - .2, H - .2, 0xf2e6c8, [0, 0, .008]);
    const ry = -.5, rh = .18, roadTop = ry + rh / 2, xL = -W / 2 + .3, xR = W / 2 - .25;
    face2(g, xR - xL, rh, 0x7b8088, [(xL + xR) / 2, ry, .012]);
    const dashes = []; const SP = .46, NDsh = Math.floor((xR - xL) / SP);
    for (let i = 0; i < NDsh; i++) dashes.push(face2(g, .2, .035, 0xf2e6c8, [0, ry, .016]));
    const hx = W / 2 - .75;
    const house = mkG(g, [hx, roadTop + .3, .014]);
    face2(house, .8, .56, 0x4a3320, [0, 0, 0]); face2(house, .72, .48, 0xe9c98c, [0, 0, .004]);
    flatAt(house, [[-.5, .27], [0, .64], [.5, .27]], 0x4a3320, .002); flatAt(house, [[-.42, .29], [0, .56], [.42, .29]], 0xb5502e, .006);
    face2(house, .16, .3, 0x6b4a2a, [0, -.09, .008]); face2(house, .17, .17, 0xbfe3f2, [.25, .04, .008]); face2(house, .17, .17, 0xbfe3f2, [-.25, .04, .008]);
    const car = makeCar(g, .9, 0xd9483b); car.position.set(-.5, roadTop + .26, .02);
    return { g, set(k, t) { g.visible = k > .01; g.scale.setScalar(Math.max(.001, k * sc));
        dashes.forEach((d, i) => { d.position.x = xL + ((i * SP + (t * .22 % 1) * SP + SP * 20) % ((xR - xL) - .2)) + .1; });
        car.position.x = -.5 + .06 * Math.sin(t * 2); car.rotation.z = .06 * Math.sin(t * 5); car.userData.tail.visible = Math.sin(t * 6) > -.3; } };
  }

  // ---------------------------------------------------------------- the big DIAGRAM plate: page icon, flat sound arcs, coloured dots
  const PW = 4.0, PH = 1.82, PAPER = 0xf2e6c8;
  const C_OR = 0xf08a24, C_BL = 0x2f6ad0, C_GR = 0x2f9e57, C_PU = 0x8a4fc0, C_GOLDD = 0xe0a81c, C_GREY = 0x7f858f, C_ARC = 0x3d9fe0, C_RING = 0x22a447;
  function makeBoard(Wd, p, sc) {
    const g = mkG(Wd, [p[0], p[1], WZ]); g.scale.setScalar(sc);
    plate(g, PW, PH, [0, 0, 0]);
    face2(g, PW - .1, PH - .1, 0x4a3320, [0, 0, .004]); face2(g, PW - .2, PH - .2, PAPER, [0, 0, .008]);
    return { g, set(k) { g.visible = k > .01; g.scale.setScalar(Math.max(.001, k * sc)); } };
  }
  // a sub group of the diagram with its own backing in the paper colour (same look, measurable)
  function zone(par, x, y, w, h) { const g = mkG(par, [x, y, .002]); face2(g, w, h, PAPER, [0, 0, .008]); return { g }; }
  // the flat page "תפילת הדרך": one word per plane
  function pageIcon(par, x, y, s) {
    const g = mkG(par, [x, y, .02]), n = mkG(g, [0, 0, 0]); n.scale.set(s, s, 1);
    const halo = face2(n, .96, 1.14, 0xffd54a, [0, 0, 0]); halo.visible = false;
    face2(n, .86, 1.04, 0x4a3320, [0, 0, .004]); face2(n, .78, .96, 0xfffbee, [0, 0, .008]);
    word(n, .74, .3, 'תפילת', '#1c2f66', [0, .22, .014]); word(n, .72, .3, 'הדרך', '#1c2f66', [0, -.08, .015]);
    [0, 1].forEach(j => face2(n, .56 - j * .14, .035, 0xb9a37a, [j * .06, -.3 - j * .1, .012]));
    return { g, set(k, lit, t) { g.visible = k > .01; g.scale.setScalar(Math.max(.001, k));
      halo.visible = lit > .05; halo.scale.setScalar(.95 + .05 * lit + .03 * Math.sin(t * 5)); } };
  }
  // flat sound arcs: sets of three concentric arcs travelling LEFT from x0 to x1
  function waves(par, x0, x1, y, sc, n) {
    const sets = Array.from({ length: n || 2 }, () => {
      const g = mkG(par, [x0, y, .03]);
      [.14, .25, .36].forEach(r => {
        const m = new THREE.Mesh(new THREE.RingGeometry(r, r + .045, 20, 1, PI * .72, PI * .56), new THREE.MeshBasicMaterial({ color: C_ARC, side: THREE.DoubleSide }));
        m.position.x = .18; g.add(m); });
      return g;
    });
    return { set(t, k) { sets.forEach((g, i) => { const u = (((t * .38 + i / sets.length) % 1) + 1) % 1;
      g.visible = k > .01 && u <= k; g.position.x = L(x0, x1, u); g.scale.setScalar(sc * (.75 + .35 * u)); }); } };
  }
  // a traveller = a flat coloured dot; a flat ring lights around it
  function dot(par, x, y, r, col) {
    const g = mkG(par, [x, y, .04]);
    const ring = new THREE.Mesh(new THREE.RingGeometry(r * 1.35, r * 1.68, 32), new THREE.MeshBasicMaterial({ color: C_RING, side: THREE.DoubleSide }));
    ring.position.z = .004; g.add(ring); ring.visible = false;
    disc(g, r * 1.12, 0x4a3320, [0, 0, 0]); const d = disc(g, r, col, [0, 0, .006]);
    return { g, set(k, lit, t, dim) { g.visible = k > .01; g.scale.setScalar(Math.max(.001, k * (1 + .05 * lit * Math.sin(t * 6))));
      ring.visible = lit > .02; ring.scale.setScalar(Math.max(.001, lit * (1 + .05 * Math.sin(t * 5))));
      d.material.color.copy(lerpC(col, 0xd8ccb0, dim || 0)); } };
  }
  // a small word plaque (height .42): words = [[text, width, x]]
  function tagPlaq(par, x, y, w, words, col) {
    const g = mkG(par, [x, y, .03]);
    face2(g, w + .08, .5, 0x4a3320, [0, 0, 0]); const pn = face2(g, w, .42, col, [0, 0, .006]);
    words.forEach((s, i) => word(g, s[1], .36, s[0], '#ffffff', [s[2], 0, .012 + i * .001]));
    return { g, set(k, lit, t) { g.visible = k > .01; g.scale.setScalar(Math.max(.001, k));
      pn.material.color.copy(lerpC(col, C_GOLDD, (lit || 0) * (.55 + .45 * Math.abs(Math.sin(t * 4))))); } };
  }
  // check: its place is taken from the group of the thing it judges
  const judge = (Wd, mk, grp, dx, dy, k, t) => {
    if (k <= .01) { mk.set([0, 1.5, -1.2], 0, 0); return; }
    grp.updateWorldMatrix(true, false); const v = grp.localToWorld(new THREE.Vector3(dx, dy, .12));
    mk.set([v.x, v.y, v.z], k * .62, .03 * Math.sin(t * 3));
  };

  const camB = (s0, D, tx, ty, ds) => {
    ds = ds || [[5.2, 5.05], [5.05, 4.95], [4.95, 5.0], [5.0, 5.2]];
    return cuts([
      [D[0], V(orbitShot, [tx, ty, -1.4], D[0], ds[0], [.45, .4], [-4, 3], [42, 42], s0)],
      [D[1], V(pushIn, [tx + .08, ty - .03, -1.5], D[1], ds[1], [.4, .38], [3, -2], [42, 41], s0 + 1, [1.2])],
      [D[2], V(orbitShot, [tx - .08, ty, -1.4], D[2], ds[2], [.38, .45], [-3, 4], [41, 41], s0 + 2)],
      [D[3], V(pullOut, [tx, ty, -1.4], D[3], ds[3], [.45, .4], [3, -2], [41, 42], s0 + 3)]]);
  };
  const TY2 = 1.4, PY = 1.8, BS2 = 1.0;                  // camera target height, plate centre height and scale
  const tags = (Wd, a, wa, b, wb, pal) => {               // right word first (right-to-left)
    const A = T2(Wd, wa, a, pal, .3), B = T2(Wd, wb, b, pal, .3);
    return t => { A.set([2.9, 2.25, -1.4], pulse(t, 1.0, 1.7), 0, 1); B.set([-2.9, 2.25, -1.4], pulse(t, 1.8, 2.5, 2), 0, 1); };
  };
  const must = (o, name, from, to, minW) => ({ g: o.g, name, from, to, minW });
  const stage = Wd => room(Wd, { sx: 2.2, gx: -2.25, bs: 1.0, ls: .95 });
  const finish = (Wd, Y, bd, seed, D) => {
    Wd.fixed.push(bd.g); Wd.occ = []; Wd.center = [0, .8];
    Wd.cam = camB(seed, D || [4, 4, 3.5, 2.5], 0, TY2); Wd.heroes = [Y.sid.g, Y.sc.g]; return Wd;
  };
  const talk = (t, a, b, k, sd) => t > a && t < b ? k * talkAmt(t, sd) : 0;

  // ================================================================ HOOK 0-14: close-up on the siddur, pull out to both heroes and the road plate; the car rocks; "?"
  function hook(dur) {
    const Wd = mkWorld({}); const Y = room(Wd, { y: .8, sx: 1.45, gx: -1.6, bs: 1.05 });
    const rd = makeRoad(Wd, [0, 2.45], .55);
    const Q = makeBubble(Wd, [2.55, 2.3, -1.5], .8, .66, ['?'], '#ffffff', '#2f6ad0', -1);
    Wd.on(t => {
      rd.set(popE(P(3.0, 3.8, t)), t);
      const k = popE(P(4.5, 5.3, t)); Q.visible = k > .01; Q.scale.setScalar(Math.max(.001, k * (1 + .06 * Math.sin(t * 4))));
      sway(Y, t);
      eyes(Y, t, { smile: -.2, look: [t < 5 ? -.3 : -.8, .3], talk: talk(t, 1, 9, .65, 61) }, { smile: -.3, look: [.8, .3], talk: talk(t, 9, 14, .65, 62) });
    });
    Wd.fixed.push(rd.g, Q);
    Wd.occ = []; Wd.center = [0, .8]; Wd.noQ = true;
    Wd.mustSee = [{ g: Q, name: 'hook-q', from: 5.5, to: 14, minW: .05 }, { g: rd.g, name: 'hook-road', from: 4.0, to: 14, minW: .12 }];
    Wd.cam = cuts([
      [1.0, V(pullOut, [1.45, 1.4, -1.1], 1.0, [2.0, 2.8], [.1, .2], [-6, 2], [36, 38], 41)],
      [2.5, V(orbitShot, [.1, 1.4, -1.5], 2.5, [5.6, 6.0], [.25, .35], [-5, 4], [40, 42], 42)],
      [3.5, V(pushIn, [.1, 1.45, -1.5], 3.5, [6.2, 5.9], [.4, .35], [4, -4], [42, 40], 43, [1.8])],
      [3.5, V(orbitShot, [.1, 1.45, -1.4], 3.5, [5.9, 5.8], [.35, .5], [-5, 6], [40, 41], 44)],
      [3.5, V(pullOut, [.1, 1.45, -1.4], 3.5, [5.8, 6.4], [.5, .45], [-4, 4], [41, 42], 45)]]);
    Wd.heroes = [Y.sid.g, Y.sc.g];
    return Wd;
  }

  // ================================================================ BEAT 1 (14): the car starts to drive; the page lights and the first arcs leave it; the orange dot "אומר" stands by the page
  function s1(dur) {
    const Wd = mkWorld({}); const Y = stage(Wd);
    const bd = makeBoard(Wd, [0, PY], BS2);
    const pg = pageIcon(bd.g, 1.32, .14, 1.15);
    const say = dot(bd.g, .5, .24, .17, C_OR), pl = tagPlaq(bd.g, .5, -.22, .66, [['אומר', .62, 0]], 0xb8641a);
    const wv = waves(bd.g, .78, -1.45, .24, 1.0, 2);
    face2(bd.g, 2.1, .12, 0x7b8088, [0, -.7, .012]);
    const dsh = [0, 1, 2, 3, 4].map(i => face2(bd.g, .18, .028, PAPER, [-.8 + i * .4, -.7, .016]));
    const car = makeCar(bd.g, .34, 0xd9483b);
    const T = tags(Wd, 'תפילת', .8, 'הדרך', .7, AMBP);
    Wd.on(t => {
      bd.set(popE(P(.4, 1.2, t)));
      pg.set(popE(P(.6, 1.3, t)), sm(P(2.2, 2.8, t)), t);
      say.set(popE(P(1.0, 1.7, t)), 0, t); pl.set(popE(P(1.2, 1.9, t)), 0, t);
      wv.set(t, sm(P(2.6, 3.6, t)));
      const u = sm(P(1.6, 12.5, t));
      car.position.set(L(.05, -1.0, u), -.56 + .006 * Math.sin(t * 14), .02);
      dsh.forEach((d, i) => { d.position.x = -.85 + ((i * .4 + t * .25) % 1.7); });
      sway(Y, t); T(t);
      eyes(Y, t, { smile: .5, look: [-.3, .7], talk: talk(t, 1.5, 8, .6, 101) }, { smile: .5, look: [.3, .7], talk: talk(t, 8.5, 13, .55, 102) });
    });
    Wd.mustSee = [must(bd, 's1-plate', 1.3, 14, .12), must(pg, 's1-page-icon', 2.0, 14, .12), must(pl, 's1-plaque-omer', 2.2, 14, .06)];
    return finish(Wd, Y, bd, 110);
  }

  // ================================================================ BEAT 2 (14, good): the arcs reach three more dots; each lights with a flat ring; check on the dots group
  function s2(dur) {
    const Wd = mkWorld({}); const Y = stage(Wd);
    const bd = makeBoard(Wd, [0, PY], BS2);
    const pg = pageIcon(bd.g, 1.36, .12, 1.12);
    const say = dot(bd.g, .66, .12, .13, C_OR), pl = tagPlaq(bd.g, .66, -.34, .5, [['אומר', .48, 0]], 0xb8641a);
    const z = zone(bd.g, -.72, .12, 2.1, .72);
    const wv = waves(z.g, 1.5, -.83, 0, 1.15, 3);
    const ds = [[.68, C_BL], [0, C_GR], [-.68, C_PU]].map(([x, c]) => dot(z.g, x, 0, .18, c));
    const CK = noShadow(mark3d(Wd, 'check', .45));
    const T = tags(Wd, 'לצאת', .7, 'בשמיעה', .9, GREENP);
    Wd.on(t => {
      bd.set(popE(P(.4, 1.2, t)));
      pg.set(popE(P(.6, 1.3, t)), 1, t); say.set(1, 0, t); pl.set(1, 0, t);
      wv.set(t, sm(P(1.2, 2.2, t)));
      ds.forEach((d, i) => d.set(popE(P(.8 + i * .25, 1.5 + i * .25, t)), popE(P(2.2 + i * .9, 2.8 + i * .9, t)), t));
      judge(Wd, CK, z.g, 0, .47, popE(P(3.6, 4.3, t)), t);
      sway(Y, t, .7); T(t);
      eyes(Y, t, { smile: .9, look: [-.4, .7], talk: talk(t, 1.5, 7, .6, 121) }, { smile: .9, look: [.3, .7], talk: talk(t, 7.5, 12, .55, 122) });
    });
    Wd.mustSee = [must(z, 's2-dots', 2.0, 14, .14), must(pg, 's2-page-icon', 1.8, 14, .12)];
    return finish(Wd, Y, bd, 120);
  }

  // ================================================================ BEAT 3 (14, good): equation - dot with arcs (right) "כאילו" the same dot with its own page, "אמר בעצמו" (left)
  function s3(dur) {
    const Wd = mkWorld({}); const Y = stage(Wd);
    const bd = makeBoard(Wd, [0, PY], BS2);
    const z = zone(bd.g, 0, .1, 3.66, 1.04);
    const a = dot(z.g, .82, .12, .18, C_BL), wv = waves(z.g, 1.66, 1.06, .12, 1.0, 2);
    const eq = tagPlaq(z.g, .08, .12, .78, [['כאילו', .74, 0]], 0x4a6fa5);
    const b = dot(z.g, -.66, .12, .18, C_BL), pg = pageIcon(z.g, -1.36, .12, .6);
    const w1 = word(z.g, .5, .36, 'אמר', '#1f3f1f', [-.66, -.3, .03]), w2 = word(z.g, .7, .36, 'בעצמו', '#1f3f1f', [-1.34, -.3, .031]);
    const CK = noShadow(mark3d(Wd, 'check', .45));
    const T = tags(Wd, 'שומע', .75, 'כעונה', .75, GREENP);
    Wd.on(t => {
      bd.set(popE(P(.4, 1.2, t)));
      a.set(popE(P(.8, 1.5, t)), popE(P(2.0, 2.6, t)), t); wv.set(t, sm(P(1.4, 2.2, t)));
      eq.set(popE(P(2.4, 3.1, t)), sm(P(3.0, 3.8, t)), t);
      const kb = popE(P(3.2, 3.9, t));
      b.set(kb, popE(P(4.4, 5.0, t)), t); pg.set(kb, sm(P(4.0, 4.6, t)), t);
      [w1, w2].forEach(w => { w.visible = t > 3.6; w.scale.setScalar(Math.max(.001, popE(P(3.6, 4.2, t)) * (1 + .04 * Math.sin(t * 4)))); });
      judge(Wd, CK, z.g, .06, .55, popE(P(4.2, 4.9, t)), t);
      sway(Y, t, .7); T(t);
      eyes(Y, t, { smile: .9, look: [-.4, .7], talk: talk(t, 1.5, 7, .6, 131) }, { smile: .9, look: [.3, .7], talk: talk(t, 7.5, 12, .55, 132) });
    });
    Wd.mustSee = [must(z, 's3-equation', 1.5, 14, .14), must(eq, 's3-plaque-keilu', 3.2, 14, .07), must(pg, 's3-own-page', 4.0, 14, .05)];
    return finish(Wd, Y, bd, 130);
  }

  // ================================================================ BEAT 4 (16, good): a row of four equal plaques slides in, right to left: "תפילת הדרך" then three "ברכה"
  function s4(dur) {
    const Wd = mkWorld({}); const Y = stage(Wd);
    const bd = makeBoard(Wd, [0, PY], BS2);
    const z = zone(bd.g, 0, .1, 3.72, .56);
    const xs = [1.38, .46, -.46, -1.38];
    const row = xs.map((x, i) => tagPlaq(z.g, x, 0, .76, i ? [['ברכה', .66, 0]] : [['תפילת', .4, .18], ['הדרך', .36, -.2]], 0x2f5f9a));
    const wv = waves(bd.g, 1.45, -1.55, .62, .5, 3);
    const CK = noShadow(mark3d(Wd, 'check', .45));
    const T = tags(Wd, 'כמו', .55, 'ברכות', .8, GREENP);
    Wd.on(t => {
      bd.set(popE(P(.4, 1.2, t)));
      row.forEach((r, i) => { const s = sm(P(.9 + i * .45, 1.7 + i * .45, t)); r.g.position.x = L(xs[i] + .24, xs[i], s);
        r.set(popE(P(.9 + i * .45, 1.6 + i * .45, t)), popE(P(3.4 + i * 1.2, 4.0 + i * 1.2, t)) * (t < 9.5 ? 1 : .6 + .4 * Math.sin(t * 3 - i)), t); });
      wv.set(t, sm(P(2.8, 4.2, t)));
      judge(Wd, CK, z.g, 0, -.6, popE(P(4.4, 5.1, t)), t);
      sway(Y, t, .7); T(t);
      eyes(Y, t, { smile: .9, look: [-.4, .7], talk: talk(t, 5, 12, .6, 141) }, { smile: .8, look: [.3, .7], talk: talk(t, 1.5, 5, .55, 142) });
    });
    Wd.mustSee = [must(z, 's4-row', 2.8, 16, .14)];
    return finish(Wd, Y, bd, 140, [5, 4.5, 3.5, 3]);
  }

  // ================================================================ BEAT 5 (14, good): a dot gets a gold pennant and the plaque "בקי"; the arcs reach it and it still lights with a ring
  function s5(dur) {
    const Wd = mkWorld({}); const Y = stage(Wd);
    const bd = makeBoard(Wd, [0, PY], BS2);
    const pg = pageIcon(bd.g, 1.3, .12, 1.12);
    const z = zone(bd.g, -.35, .08, 1.2, 1.34);
    const d = dot(z.g, 0, .12, .23, C_GOLDD);
    const pn = mkG(z.g, [.02, .66, .05]);                  // flat pennant, no pole
    flatAt(pn, [[.3, .17], [.3, -.17], [-.36, 0]], 0x4a3320, 0);
    flatAt(pn, [[.25, .11], [.25, -.11], [-.23, 0]], 0xffc21f, .004);
    const pl = tagPlaq(z.g, 0, -.48, .7, [['בקי', .6, 0]], 0x9a6a08);
    const wv = waves(bd.g, .75, -.35, .16, 1.0, 2);
    const CK = noShadow(mark3d(Wd, 'check', .45));
    const T = tags(Wd, 'גם', .5, 'בקי', .55, GREENP);
    Wd.on(t => {
      bd.set(popE(P(.4, 1.2, t)));
      pg.set(popE(P(.6, 1.3, t)), 1, t);
      d.set(popE(P(.8, 1.5, t)), popE(P(3.4, 4.0, t)), t);
      const kp = popE(P(1.4, 2.1, t)); pn.visible = kp > .01; pn.scale.setScalar(Math.max(.001, kp)); pn.rotation.z = .08 * Math.sin(t * 4);
      pl.set(popE(P(1.8, 2.5, t)), 0, t);
      wv.set(t, sm(P(2.4, 3.4, t)));
      judge(Wd, CK, z.g, -.95, .12, popE(P(3.8, 4.5, t)), t);
      sway(Y, t, .7); T(t);
      eyes(Y, t, { smile: .9, look: [-.4, .7], talk: talk(t, 1.5, 8, .6, 151) }, { smile: .9, surprise: t > 4 && t < 6 ? .5 : 0, look: [.3, .7], talk: talk(t, 8.5, 13, .55, 152) });
    });
    Wd.mustSee = [must(z, 's5-gold-dot-pennant', 2.0, 14, .12), must(pl, 's5-plaque-baki', 2.8, 14, .06), must(pg, 's5-page-icon', 1.8, 14, .12)];
    return finish(Wd, Y, bd, 150);
  }

  // ================================================================ BEAT 6 (14): two columns. RIGHT "תפילת הדרך": both dots lit. LEFT "שמונה עשרה": only the grey "אינו בקי" lit
  function s6(dur) {
    const Wd = mkWorld({}); const Y = stage(Wd);
    const bd = makeBoard(Wd, [0, PY], BS2);
    face2(bd.g, .05, 1.56, 0x4a3320, [0, 0, .016]);
    const column = (x, title) => {
      const z = zone(bd.g, x, .1, 1.78, 1.3);
      const hd = title.map((s, i) => word(z.g, s[1], .34, s[0], '#1c2f66', [s[2], .53, .02 + i * .001]));
      const gd = dot(z.g, .5, .17, .15, C_GOLDD), gr = dot(z.g, -.36, .17, .15, C_GREY);
      const p1 = tagPlaq(z.g, .5, -.24, .46, [['בקי', .44, 0]], 0x9a6a08);
      const p2 = tagPlaq(z.g, -.36, -.24, .9, [['אינו', .4, .22], ['בקי', .38, -.22]], 0x5c626c);
      return { g: z.g, hd, gd, gr, p1, p2 };
    };
    const R = column(.98, [['תפילת', .66, .34], ['הדרך', .6, -.34]]);
    const Lf = column(-.98, [['שמונה', .66, .34], ['עשרה', .62, -.34]]);
    Wd.on(t => {
      bd.set(popE(P(.4, 1.2, t)));
      [R, Lf].forEach((c, j) => {
        const t0 = .8 + j * 3.4, left = j === 1;
        c.hd.forEach(w => w.scale.setScalar(Math.max(.001, popE(P(t0, t0 + .7, t)))));
        c.gd.set(popE(P(t0 + .4, t0 + 1.1, t)), left ? 0 : popE(P(t0 + 1.6, t0 + 2.2, t)), t, left ? .65 * sm(P(t0 + 1.4, t0 + 2.4, t)) : 0);
        c.gr.set(popE(P(t0 + .6, t0 + 1.3, t)), popE(P(t0 + 2.0, t0 + 2.6, t)), t);
        c.p1.set(popE(P(t0 + .5, t0 + 1.2, t)), 0, t); c.p2.set(popE(P(t0 + .7, t0 + 1.4, t)), 0, t);
      });
      sway(Y, t);
      const rt = t < 7.5;
      eyes(Y, t, { smile: rt ? .9 : .3, look: [rt ? -.2 : -.7, .7], talk: talk(t, 1.5, 7, .6, 161) }, { smile: rt ? .8 : .3, look: [rt ? .7 : .2, .7], talk: talk(t, 7.5, 13, .55, 162) });
    });
    Wd.mustSee = [must(R, 's6-column-right', 2.2, 14, .14), must(Lf, 's6-column-left', 5.6, 14, .14)];
    return finish(Wd, Y, bd, 160);
  }

  // ================================================================ ANSWER (20): both heroes smiling, the page icon small on the wall with arcs; no cross
  function answer(dur) {
    const Wd = mkWorld({}); const Y = room(Wd, { sx: 2.1, gx: -2.05, y: .98, ls: .95, bs: 1.0 });
    const g = mkG(Wd, [2.1, 2.36, WZ]); g.scale.setScalar(.7);
    plate(g, 1.6, 1.4, [0, 0, 0]); face2(g, 1.5, 1.3, 0x4a3320, [0, 0, .004]); face2(g, 1.4, 1.2, PAPER, [0, 0, .008]);
    const pg = pageIcon(g, .24, 0, .9), wv = waves(g, -.18, -.5, 0, .9, 2);
    Wd.on(t => {
      pg.set(1, .6 + .4 * Math.sin(t * 2), t); wv.set(t, 1);
      g.rotation.z = .03 * Math.sin(t * 1.3);
      sway(Y, t, 1.6);
      eyes(Y, t, { smile: 1, look: [-.2, .2], talk: .65 * talkAmt(t, 3) }, { smile: 1, look: [.2, .2], talk: .55 * talkAmt(t, 4) });
    });
    Wd.fixed.push(g);
    Wd.occ = []; Wd.center = [0, 1.3]; Wd.ansD = 6.4;
    Wd.camAns = cuts([[dur, HH(crane([0, 1.6, -1.0], { dur: dur, dist0: 5.2, dist1: 4.8, h0: .9, h1: 1.6, a0: 8, a1: -6, fov0: 42, fov1: 42, ease: 'out' }), 25)]]);
    Wd.heroes = [Y.sid.g, Y.sc.g];
    return Wd;
  }

  return { hook, scenes: [s1, s2, s3, s4, s5, s6], answer };
};

// yomit-51 story (25/12/2026): shmone esre on a bus. Storyboard A in storyboards_v52.md. Built from yomit-50 (heroes, plates, tags, judged check, frame fit); sound arcs removed.
// NO people: flat wall icons only (bus with empty windows, empty seat, pages, empty shoes). Heroes: a brown SIDDUR standing upright and a low wide blue SUITCASE beside it. Function of local time only.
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

  // ---------------------------------------------------------------- flat wall icons (side profile, empty, no people)
  const PW = 4.0, PH = 1.82, PAPER = 0xf2e6c8, INK = 0x4a3320;
  const C_OR = 0xf08a24, C_GOLDD = 0xe0a81c;
  const shape = (par, draw, col, z, sc) => {                      // a flat filled shape
    const s = new THREE.Shape(); draw(s);
    const m = new THREE.Mesh(new THREE.ShapeGeometry(s, 16), new THREE.MeshBasicMaterial({ color: col, side: THREE.DoubleSide }));
    m.position.z = z; if (sc) m.scale.set(sc[0], sc[1], 1); par.add(m); return m;
  };
  // the BUS: long rounded body, row of EMPTY windows, door, windscreen, two flat wheels; faces LEFT
  function makeBus(par, p, s) {
    const g = mkG(par, p); g.scale.set(s, s, 1);
    const body = (col, z, grow) => shape(g, q => { const w = .95 + grow, t = .42 + grow, b = -.22 - grow;
      q.moveTo(-w, b); q.lineTo(-w, t - .18); q.quadraticCurveTo(-w, t, -w + .2, t); q.lineTo(w - .08, t); q.quadraticCurveTo(w, t, w, t - .08); q.lineTo(w, b); q.lineTo(-w, b); }, col, z);
    body(INK, 0, .04); body(0x2f9e57, .004, 0);
    face2(g, 1.88, .06, 0xffe9a8, [0, -.05, .008]);
    [-.36, -.06, .24, .54].forEach(x => { face2(g, .27, .27, INK, [x, .19, .008]); face2(g, .22, .22, 0xbfe3f2, [x, .19, .012]); });
    face2(g, .2, .33, INK, [-.74, .17, .008]); face2(g, .15, .28, 0xbfe3f2, [-.74, .17, .012]);
    face2(g, .17, .46, INK, [.82, .06, .008]); face2(g, .12, .41, 0xd8f0fa, [.82, .06, .012]);
    disc(g, .05, 0xffd54a, [-.9, -.12, .012]);
    [-.55, .55].forEach(x => { disc(g, .19, 0x26262c, [x, -.24, .016]); disc(g, .075, 0xc9ccd4, [x, -.24, .02]); });
    return g;
  }
  // the SEAT: a plain L-shaped bench seen from the side, always EMPTY
  function makeSeat(par, p, s) {
    const g = mkG(par, p); g.scale.set(s, s, 1);
    const L1 = (col, z, k) => shape(g, q => { q.moveTo(-.34 - k, -.06 + k); q.lineTo(.16 - k, -.06 + k); q.lineTo(.16 - k, .44 + k); q.lineTo(.34 + k, .44 + k); q.lineTo(.34 + k, -.24 - k); q.lineTo(-.34 - k, -.24 - k); q.lineTo(-.34 - k, -.06 + k); }, col, z);
    face2(g, .76, .96, PAPER, [0, -.01, -.003]);             // backing first: makes the icon measurable
    L1(INK, 0, .03); L1(0x3f78c8, .004, 0);
    [-.24, .24].forEach(x => face2(g, .09, .2, INK, [x, -.35, .006]));
    face2(g, .72, .06, INK, [0, -.46, .008]);
    return g;
  }
  // a page: a sheet with text lines (n of them); halo lights it
  function makePage(par, p, w, h, n, fill, lineCol) {
    const g = mkG(par, p);
    face2(g, w + .06, h + .06, PAPER, [0, 0, -.003]);        // backing first: makes the icon measurable
    const halo = face2(g, w + .16, h + .16, 0xffc21f, [0, 0, 0]); halo.visible = false;
    face2(g, w + .06, h + .06, INK, [0, 0, .004]);
    const sheet = face2(g, w, h, fill || 0xfffbee, [0, 0, .008]);
    const lines = [];
    for (let i = 0; i < n; i++) lines.push(face2(g, w * (i === n - 1 ? .5 : .78), .03, lineCol || 0x6b5a3a, [i === n - 1 ? w * .14 : 0, h / 2 - (i + 1) * h / (n + 1), .012]));
    return { g, sheet, lines, halo, lit(k, t) { halo.visible = k > .05; halo.scale.setScalar(.94 + .06 * k + .025 * Math.sin(t * 5)); } };
  }
  // a flat side-profile SHOE (the shape of yomit-36): empty, toe to the left, no leg
  function makeShoe(par, p, s) {
    const g = mkG(par, p); g.scale.set(s, s, 1);
    shape(g, q => { q.moveTo(.05, .43); q.quadraticCurveTo(.24, .51, .44, .46); q.lineTo(.4, .3); q.lineTo(.12, .3); q.lineTo(.05, .43); }, 0x140c08, .002);
    const up = q => { q.moveTo(-.52, .07); q.bezierCurveTo(-.6, .2, -.48, .26, -.32, .25); q.quadraticCurveTo(-.14, .25, .05, .43);
      q.quadraticCurveTo(.23, .27, .44, .46); q.quadraticCurveTo(.54, .4, .5, .07); q.lineTo(-.52, .07); };
    shape(g, up, 0x7a3f1c, .006);
    shape(g, q => { q.moveTo(-.55, .0); q.lineTo(.52, .0); q.lineTo(.52, .08); q.lineTo(-.52, .08); q.quadraticCurveTo(-.58, .05, -.55, .0); }, 0x2a1a10, .01);
    const stroke = (a, b, col, th) => { const m = face2(g, Math.hypot(b[0] - a[0], b[1] - a[1]), th, col, [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2, .014]); m.rotation.z = Math.atan2(b[1] - a[1], b[0] - a[0]); };
    [0, 1, 2].forEach(i => { const x = -.17 + i * .072, y = .24 + i * .056; stroke([x - .035, y - .03], [x + .045, y + .015], 0xfff4dc, .022); });
    stroke([-.34, .08], [-.31, .245], 0x2a1a10, .02); stroke([-.5, .15], [-.42, .205], 0xffffff, .03);
    return g;
  }
  // a flat curved arrow: an arc that goes over and down, with its head at the lower end
  function makeArrow(par, p, r, col) {
    const g = mkG(par, p);
    const arc = new THREE.Mesh(new THREE.RingGeometry(r - .055, r + .055, 28, 1, PI * .12, PI * .76), new THREE.MeshBasicMaterial({ color: col, side: THREE.DoubleSide }));
    arc.position.z = .006; g.add(arc);
    const ex = -r * Math.cos(PI * .12), ey = r * Math.sin(PI * .12);
    const hd = flat([[-.17, 0], [.17, 0], [0, -.22]], col); hd.position.set(ex, ey, .008); hd.rotation.z = -PI * .12; g.add(hd);
    return { g, set(lit, t) { const c = lerpC(0x9a9486, col, lit); arc.material.color.copy(c); hd.material.color.copy(c); g.scale.setScalar(1 + .05 * lit * Math.sin(t * 5)); } };
  }

  // ---------------------------------------------------------------- the ROAD plate (hook): the bus rocking gently on a flat road
  function makeRoad(Wd, p, sc) {
    const W = 5.2, H = 1.6;
    const g = mkG(Wd, [p[0], p[1], WZ]); g.scale.setScalar(sc);
    plate(g, W, H, [0, 0, 0]);
    face2(g, W - .1, H - .1, INK, [0, 0, .004]); face2(g, W - .2, H - .2, PAPER, [0, 0, .008]);
    const ry = -.52, xL = -W / 2 + .3, xR = W / 2 - .3;
    face2(g, xR - xL, .18, 0x7b8088, [0, ry, .012]);
    const dashes = []; const SP = .46, N = Math.floor((xR - xL) / SP);
    for (let i = 0; i < N; i++) dashes.push(face2(g, .2, .035, PAPER, [0, ry, .016]));
    const bus = makeBus(g, [0, .03, .02], 1.3);
    return { g, set(k, t) { g.visible = k > .01; g.scale.setScalar(Math.max(.001, k * sc));
        dashes.forEach((d, i) => { d.position.x = xL + ((i * SP + t * .3) % ((xR - xL) - .2)) + .1; });
        bus.position.x = .1 * Math.sin(t * 1.6); bus.position.y = .03 + .012 * Math.sin(t * 11); bus.rotation.z = .035 * Math.sin(t * 3.2); } };
  }
  function makeBoard(Wd, p, sc) {
    const g = mkG(Wd, [p[0], p[1], WZ]); g.scale.setScalar(sc);
    plate(g, PW, PH, [0, 0, 0]);
    face2(g, PW - .1, PH - .1, INK, [0, 0, .004]); face2(g, PW - .2, PH - .2, PAPER, [0, 0, .008]);
    return { g, set(k) { g.visible = k > .01; g.scale.setScalar(Math.max(.001, k * sc)); } };
  }
  // a sub group of the diagram with its own backing in the paper colour (same look, measurable)
  function zone(par, x, y, w, h) { const g = mkG(par, [x, y, .002]); face2(g, w, h, PAPER, [0, 0, .008]); return { g }; }
  // a small word plaque (height .42): words = [[text, width, x]]
  function tagPlaq(par, x, y, w, words, col) {
    const g = mkG(par, [x, y, .03]);
    face2(g, w + .08, .5, INK, [0, 0, 0]); const pn = face2(g, w, .42, col, [0, 0, .006]);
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
  const grow = (g, k) => { g.visible = k > .01; g.scale.setScalar(Math.max(.001, k)); };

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

  // ================================================================ HOOK 0-14: close-up on the siddur, pull out to both heroes and the bus plate; the bus rocks; "?"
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
    Wd.mustSee = [{ g: Q, name: 'hook-q', from: 5.5, to: 14, minW: .05 }, { g: rd.g, name: 'hook-bus', from: 4.0, to: 14, minW: .16 }];
    Wd.cam = cuts([
      [1.0, V(pullOut, [1.45, 1.4, -1.1], 1.0, [2.0, 2.8], [.1, .2], [-6, 2], [36, 38], 41)],
      [2.5, V(orbitShot, [.1, 1.4, -1.5], 2.5, [5.6, 6.0], [.25, .35], [-5, 4], [40, 42], 42)],
      [3.5, V(pushIn, [.1, 1.45, -1.5], 3.5, [6.2, 5.9], [.4, .35], [4, -4], [42, 40], 43, [1.8])],
      [3.5, V(orbitShot, [.1, 1.45, -1.4], 3.5, [5.9, 5.8], [.35, .5], [-5, 6], [40, 41], 44)],
      [3.5, V(pullOut, [.1, 1.45, -1.4], 3.5, [5.8, 6.4], [.5, .45], [-4, 4], [41, 42], 45)]]);
    Wd.heroes = [Y.sid.g, Y.sc.g];
    return Wd;
  }

  // ================================================================ BEAT 1 (14): the bus drives and shakes; a clock reaches a lit mark; the long page tilts with the shaking
  function s1(dur) {
    const Wd = mkWorld({}); const Y = stage(Wd);
    const bd = makeBoard(Wd, [0, PY], BS2);
    const bz = zone(bd.g, .15, -.02, 1.9, 1.2);
    const bus = makeBus(bz.g, [0, -.02, .02], .96);
    face2(bz.g, 1.9, .1, 0x7b8088, [0, -.48, .012]);
    const dsh = [0, 1, 2, 3].map(() => face2(bz.g, .18, .026, PAPER, [0, -.48, .016]));
    const ck = mkG(bd.g, [-1.38, .1, .02]);
    disc(ck, .42, INK, [0, 0, 0]); disc(ck, .37, 0xfffbee, [0, 0, .004]);
    for (let i = 0; i < 12; i++) disc(ck, .022, INK, [.3 * Math.sin(i * PI / 6), .3 * Math.cos(i * PI / 6), .008]);
    const mark = disc(ck, .075, 0x9a9486, [.3, 0, .012]);
    const hand = mkG(ck, [0, 0, .016]); face2(hand, .045, .28, 0xb5302a, [0, .12, 0]); disc(ck, .045, INK, [0, 0, .02]);
    const pg = makePage(bd.g, [1.5, .05, .02], .55, 1.2, 11);
    const T = tags(Wd, 'זמן', .55, 'תפילה', .75, AMBP);
    Wd.on(t => {
      bd.set(popE(P(.4, 1.2, t)));
      const go = sm(P(1.2, 2.2, t));
      bus.position.x = .04 * Math.sin(t * 2.1) * go; bus.position.y = -.02 + .018 * Math.sin(t * 13) * go; bus.rotation.z = .045 * Math.sin(t * 7) * go;
      dsh.forEach((d, i) => { d.position.x = -.8 + ((i * .42 + t * .5) % 1.6); });
      const u = sm(P(1.8, 6.5, t)); hand.rotation.z = -u * PI / 2;
      const on = sm(P(6.3, 6.9, t)); mark.material.color.copy(lerpC(0x9a9486, C_OR, on)); mark.scale.setScalar(1 + on * (.35 + .2 * Math.sin(t * 5)));
      grow(pg.g, popE(P(.8, 1.5, t))); pg.g.rotation.z = .09 * Math.sin(t * 6.5) * go; pg.lit(sm(P(6.9, 7.5, t)), t);
      sway(Y, t); T(t);
      eyes(Y, t, { smile: -.1, look: [-.4, .7], talk: talk(t, 1.5, 8, .6, 101) }, { smile: -.1, look: [.3, .7], talk: talk(t, 8.5, 13, .55, 102) });
    });
    Wd.mustSee = [must(bz, 's1-bus', 1.3, 14, .16), must(pg, 's1-long-page', 1.8, 14, .05)];
    return finish(Wd, Y, bd, 110);
  }

  // ================================================================ BEAT 2 (14, good): the long page glows beside the EMPTY seat; the short page stays dim
  function s2(dur) {
    const Wd = mkWorld({}); const Y = stage(Wd);
    const bd = makeBoard(Wd, [0, PY], BS2);
    const z = zone(bd.g, .84, 0, 1.96, 1.62);
    const pg = makePage(z.g, [.56, .24, .02], .6, .92, 10);
    const seat = makeSeat(z.g, [-.46, .02, .02], .82);
    const p1 = tagPlaq(z.g, .56, -.54, .68, [['שלמה', .62, 0]], 0x9a6a08);
    const p2 = tagPlaq(z.g, -.46, -.54, .8, [['בישיבה', .74, 0]], 0x2f5f9a);
    const sz = zone(bd.g, -1.25, 0, .9, 1.62);
    const sp = makePage(sz.g, [0, .24, .02], .56, .46, 2, 0xb9b9bd, 0x6c6f78);
    const p3 = tagPlaq(sz.g, 0, -.54, .68, [['קצרה', .62, 0]], 0x8d929c);
    const CK = noShadow(mark3d(Wd, 'check', .45));
    const T = tags(Wd, 'שלמה', .7, 'בישיבה', .85, GREENP);
    Wd.on(t => {
      bd.set(popE(P(.4, 1.2, t)));
      grow(pg.g, popE(P(.7, 1.4, t))); pg.lit(sm(P(2.0, 2.8, t)), t);
      grow(seat, popE(P(1.3, 2.0, t)));
      p1.set(popE(P(1.6, 2.3, t)), sm(P(2.4, 3.2, t)), t); p2.set(popE(P(2.0, 2.7, t)), 0, t);
      grow(sp.g, popE(P(2.6, 3.3, t))); p3.set(popE(P(2.8, 3.5, t)), 0, t);
      sp.g.rotation.z = .04 * Math.sin(t * 2);
      judge(Wd, CK, z.g, -.38, .56, popE(P(3.4, 4.1, t)), t);
      sway(Y, t, .7); T(t);
      eyes(Y, t, { smile: .9, look: [-.4, .7], talk: talk(t, 1.5, 7, .6, 121) }, { smile: .9, look: [.3, .7], talk: talk(t, 7.5, 12, .55, 122) });
    });
    Wd.mustSee = [must(z, 's2-long-page-and-seat', 2.0, 14, .14), must(sz, 's2-short-page', 3.5, 14, .08)];
    return finish(Wd, Y, bd, 120);
  }

  // ================================================================ BEAT 3 (14): a long time bar holds the LONG page; a very short one holds only the SHORT page (right to left)
  function s3(dur) {
    const Wd = mkWorld({}); const Y = stage(Wd);
    const bd = makeBoard(Wd, [0, PY], BS2);
    const bar = (z, x0, x1) => {                                 // frame + a fill that grows from the RIGHT
      const w = x1 - x0; face2(z.g, w + .08, .54, INK, [(x0 + x1) / 2, 0, .012]); face2(z.g, w, .46, 0xd8ccb0, [(x0 + x1) / 2, 0, .016]);
      const fl = face2(z.g, w, .46, 0x7cc48c, [0, 0, .02]);
      return k => { fl.visible = k > .01; fl.scale.x = Math.max(.001, k); fl.position.x = x1 - w * k / 2; };
    };
    const lying = (z, x, w, n) => {                              // a page lying on its side: many columns of text = long
      const g = mkG(z.g, [x, 0, .03]); face2(g, w + .05, .39, INK, [0, 0, 0]); face2(g, w, .34, 0xfffbee, [0, 0, .004]);
      for (let i = 0; i < n; i++) face2(g, .03, .25, 0x6b5a3a, [w / 2 - (i + 1) * w / (n + 1), 0, .008]);
      return g;
    };
    const top = zone(bd.g, 0, .38, 3.66, .62), bot = zone(bd.g, 0, -.42, 3.66, .66);
    const f1 = bar(top, -1.6, 1.6), lp = lying(top, 0, 2.9, 24);
    const f2 = bar(bot, .72, 1.6), sp = lying(bot, 1.16, .6, 2);
    const pl = tagPlaq(bot.g, -.5, 0, 1.36, [['אין', .46, .38], ['שהות', .66, -.26]], 0x9a6a08);
    const T = tags(Wd, 'אין', .5, 'שהות', .7, AMBP);
    Wd.on(t => {
      bd.set(popE(P(.4, 1.2, t)));
      f1(sm(P(1.4, 4.4, t)));
      const a = sm(P(4.2, 5.4, t)); grow(lp, popE(P(1.0, 1.7, t))); lp.position.x = L(-.14, 0, a) + .012 * Math.sin(t * 3);
      f2(sm(P(6.0, 7.2, t)));
      grow(sp, popE(P(6.8, 7.5, t))); sp.position.x = 1.16 + .03 * Math.sin(t * 4);
      pl.set(popE(P(5.4, 6.1, t)), sm(P(7.4, 8.2, t)), t);
      sway(Y, t, .7); T(t);
      eyes(Y, t, { smile: .5, look: [-.4, .7], talk: talk(t, 1.5, 7, .6, 131) }, { smile: .5, look: [.3, .7], talk: talk(t, 7.5, 12, .55, 132) });
    });
    Wd.mustSee = [must(top, 's3-long-row', 2.0, 14, .14), must(bot, 's3-short-row', 6.5, 14, .14)];
    return finish(Wd, Y, bd, 130);
  }

  // ================================================================ BEAT 4 (16, good): in front of the EMPTY seat, two empty shoes slide together
  function s4(dur) {
    const Wd = mkWorld({}); const Y = stage(Wd);
    const bd = makeBoard(Wd, [0, PY], BS2);
    const seat = makeSeat(bd.g, [.75, .28, .02], .95);
    const z = zone(bd.g, 0, -.45, 3.2, .62);
    face2(z.g, 3.0, .06, 0x8a6a44, [0, -.27, .012]);
    const a = makeShoe(z.g, [-.9, -.24, .02], 1.0), b = makeShoe(z.g, [.9, -.24, .024], 1.0);
    const pl = tagPlaq(bd.g, -.95, .36, 1.0, [['צמודות', .9, 0]], 0x2f5f9a);
    const CK = noShadow(mark3d(Wd, 'check', .45));
    const T = tags(Wd, 'רגליים', .8, 'צמודות', .85, GREENP);
    Wd.on(t => {
      bd.set(popE(P(.4, 1.2, t)));
      grow(seat, popE(P(.8, 1.5, t)));
      const u = sm(P(1.6, 4.2, t));
      a.position.x = L(-.95, -.52, u); b.position.x = L(.95, .53, u);
      a.position.y = b.position.y = -.24 + .025 * Math.abs(Math.sin(t * 9)) * (t > 1.6 && t < 4.2 ? 1 : 0);
      pl.set(popE(P(1.0, 1.7, t)), sm(P(4.2, 4.9, t)), t);
      judge(Wd, CK, z.g, 1.4, .02, popE(P(4.4, 5.1, t)), t);
      sway(Y, t, .7); T(t);
      eyes(Y, t, { smile: .9, look: [-.4, .5], talk: talk(t, 5, 12, .6, 141) }, { smile: .8, look: [.3, .5], talk: talk(t, 1.5, 5, .55, 142) });
    });
    Wd.mustSee = [must(z, 's4-shoes', 1.8, 16, .14), { g: seat, name: 's4-empty-seat', from: 1.8, to: 16, minW: .06 }];
    return finish(Wd, Y, bd, 140, [5, 4.5, 3.5, 3]);
  }

  // ================================================================ BEAT 5 (14, good): the SIDDUR itself bows twice; two flat bow arrows: standing (right, higher), sitting (left, lower)
  function s5(dur) {
    const Wd = mkWorld({}); const Y = stage(Wd);
    const bd = makeBoard(Wd, [0, PY], BS2);
    Y.sid.g.position.x = 2.08;                               // the bowing siddur comes nearer to the camera
    const R = zone(bd.g, .88, .02, 1.44, 1.56);
    const L1 = zone(bd.g, -.72, -.06, 1.44, 1.4);
    const a = makeArrow(R.g, [0, .14, .02], .5, 0x2f9e57), b = makeArrow(L1.g, [0, -.02, .02], .38, 0x2f6ad0);
    const p1 = tagPlaq(R.g, 0, -.17, .92, [['בעמידה', .84, 0]], 0x2f7a46);
    const p2 = tagPlaq(L1.g, 0, -.44, .88, [['בישיבה', .8, 0]], 0x2f5f9a);
    const seat = makeSeat(bd.g, [-1.66, -.14, .02], .5);
    const CK = noShadow(mark3d(Wd, 'check', .45));
    const T = tags(Wd, 'עומדים', .8, 'וכורעים', .95, GREENP);
    const bow = (t, t0) => Math.sin(PI * P(t0, t0 + 3.6, t));
    Wd.on(t => {
      bd.set(popE(P(.4, 1.2, t)));
      const kR = popE(P(.8, 1.5, t)), kL = popE(P(1.2, 1.9, t));
      grow(a.g, kR); grow(b.g, kL); grow(seat, kL * .5);
      const on1 = sm(P(2.0, 2.8, t)) * (1 - .6 * sm(P(6.6, 7.4, t))), on2 = sm(P(6.8, 7.6, t));
      if (kR > .01) a.set(on1, t); if (kL > .01) b.set(on2, t);
      p1.set(kR, on1, t); p2.set(kL, on2, t);
      judge(Wd, CK, bd.g, -.02, .58, popE(P(3.4, 4.1, t)), t);
      sway(Y, t, .5); T(t);
      Y.sid.g.rotation.x = .44 * (bow(t, 2.4) + bow(t, 7.6));
      eyes(Y, t, { smile: .9, look: [-.4, .5], talk: talk(t, 1.5, 8, .5, 151) }, { smile: .9, look: [.8, .3], talk: talk(t, 8.5, 13, .55, 152) });
    });
    Wd.mustSee = [must(R, 's5-arrow-standing', 2.0, 14, .12), must(L1, 's5-arrow-sitting', 2.4, 14, .12)];
    return finish(Wd, Y, bd, 150);
  }

  // ================================================================ BEAT 6 (14, good): three floor tiles going away from the page; a flat orange dot hops back over them
  function s6(dur) {
    const Wd = mkWorld({}); const Y = stage(Wd);
    const bd = makeBoard(Wd, [0, PY], BS2);
    const pg = makePage(bd.g, [1.48, .05, .02], .58, 1.1, 10);
    const z = zone(bd.g, -.28, .02, 2.64, 1.06);
    const xs = [.82, 0, -.82];
    const tiles = xs.map((x, i) => {
      const g = mkG(z.g, [x, -.06, .02]); face2(g, .76, .8, INK, [0, 0, 0]); const m = face2(g, .7, .74, CLR_FLOOR, [0, 0, .004]);
      word(g, .4, .42, String(i + 1), '#ffffff', [0, .12, .012]);
      return { g, m };
    });
    const hop = mkG(z.g, [1.3, -.28, .06]); disc(hop, .14, INK, [0, 0, 0]); disc(hop, .115, C_OR, [0, 0, .004]);
    const CK = noShadow(mark3d(Wd, 'check', .45));
    const T = tags(Wd, 'שלוש', .7, 'פסיעות', .85, GREENP);
    const px = [1.3, .82, 0, -.82], t0 = [3.0, 5.2, 7.4];
    Wd.on(t => {
      bd.set(popE(P(.4, 1.2, t)));
      grow(pg.g, popE(P(.7, 1.4, t)));
      tiles.forEach((c, i) => { grow(c.g, popE(P(1.0 + i * .35, 1.7 + i * .35, t)));
        const on = sm(P(t0[i] + 1.0, t0[i] + 1.4, t)); c.m.material.color.copy(lerpC(CLR_FLOOR, C_GOLDD, on * (.8 + .2 * Math.sin(t * 4 - i)))); });
      let x = px[0], h = 0;
      t0.forEach((s, i) => { const u = sm(P(s, s + 1.1, t)); if (u > 0) { x = L(px[i], px[i + 1], u); if (u < 1) h = .42 * Math.sin(PI * u); } });
      hop.position.set(x, -.28 + h + .012 * Math.sin(t * 6), .06); hop.visible = t > 2.0;
      judge(Wd, CK, z.g, -1.38, .06, popE(P(3.8, 4.5, t)), t);
      sway(Y, t, .7); T(t);
      eyes(Y, t, { smile: .9, look: [-.4, .7], talk: talk(t, 1.5, 7, .6, 161) }, { smile: .9, look: [.4, .7], talk: talk(t, 7.5, 13, .55, 162) });
    });
    Wd.mustSee = [must(z, 's6-tiles', 2.2, 14, .16), must(pg, 's6-page', 1.8, 14, .05)];
    return finish(Wd, Y, bd, 160);
  }

  // ================================================================ ANSWER (20): both heroes smiling, the long page glowing small on the wall; no cross
  function answer(dur) {
    const Wd = mkWorld({}); const Y = room(Wd, { sx: 2.1, gx: -2.05, y: .98, ls: .95, bs: 1.0 });
    const g = mkG(Wd, [2.1, 2.58, WZ]); g.scale.setScalar(.58);
    plate(g, 1.6, 1.4, [0, 0, 0]); face2(g, 1.5, 1.3, INK, [0, 0, .004]); face2(g, 1.4, 1.2, PAPER, [0, 0, .008]);
    const pg = makePage(g, [0, 0, .02], .6, .92, 10);
    Wd.on(t => {
      pg.lit(.6 + .4 * Math.sin(t * 2), t);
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

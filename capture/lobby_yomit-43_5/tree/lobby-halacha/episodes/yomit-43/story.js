// yomit-43 story (16/12/2026): machines in a shop (popcorn, coffee, slush, cotton candy) need tevila without a bracha; some say merchandise vessel. Storyboard A in storyboards_v44.md. Built from yomit-42.
// NO people. Heroes: a boxy popcorn machine (glass window, bits behind the glass) and a boxy coffee machine (spout, flat drip tray), side by side on the low counter. Function of local time only.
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


  // ================================================================ yomit-43 constants
  const Y0 = .42, HSC = 1.15, XP = -2.6, XC = -.95, PXC = 2.1, PZC = -1.35;
  const DGX = 2.15, DGY = 1.2, PLX = -1.9, PLY = 1.95;
  const AMBP = ['#fff1d6', '#6a3b12', '#c98a2b'];
  const C_DIM = 0x8d929c, C_AMB = 0xc98a2b, C_BLU = 0x2f6ad0, C_RED = 0xd33b3b;
  const lerpC = (a, b, k) => new THREE.Color(a).lerp(new THREE.Color(b), Math.max(0, Math.min(1, k)));
  const word = (par, w, h, txt, col, p, fs) => {                  // one word per plane (fs = fixed font fraction, so two plaques match)
    const m = texPlane(w, h, (c, W2, H) => {
      c.direction = 'rtl'; c.textAlign = 'center'; c.textBaseline = 'middle';
      const f = fitText(c, txt, { maxW: W2 * .9, maxLines: 1, max: H * (fs || .8), min: H * (fs || .2), lh: 1.1 });
      c.font = `700 ${f.size}px ${FONT}`; c.fillStyle = col; c.fillText(f.lines[0] || '', W2 / 2, H * .54);
    }, { cw: 512 });
    m.position.set(p[0], p[1], p[2]); par.add(m); return m;
  };
  const pulse = (t, a, b, s) => popE(P(a, b, t)) * (1 + .05 * Math.sin(t * 3 + (s || 0)));
  const dipAt = (t, t0, per) => { if (t < t0) return 0; const u = ((t - t0) % per) / per; return sm(P(0, .35, u)) * (1 - sm(P(.62, .97, u))); };
  const hop = (g, base, t, t0, d) => { g.position.y = base + .1 * Math.sin(PI * clamp((t - t0) / d, 0, 1)); };

  // ---------------------------------------------------------------- flat wall icons (side profile, no people)
  function iconCoffee() {
    const g = new THREE.Group();
    face2(g, .5, .5, 0x4a3128, [0, -.02, 0]);
    face2(g, .56, .08, 0x2f1f19, [0, .27, .002]);
    face2(g, .14, .1, 0x2f1f19, [-.14, .18, .004]);
    face2(g, .05, .08, 0x9aa0a8, [-.14, .1, .006]);
    face2(g, .34, .04, 0x9aa0a8, [-.14, -.3, .004]);
    face2(g, .18, .18, 0xfff1d6, [.1, .02, .004]);
    disc(g, .03, 0xd33b3b, [.1, .06, .008]); face2(g, .1, .025, 0x4a3128, [.1, -.04, .008]);
    return g;
  }
  function iconSlush() {
    const g = new THREE.Group();
    face2(g, .62, .12, 0x2a2f3a, [0, -.3, 0]);
    face2(g, .2, .5, 0x4fb8e8, [-.15, 0, .002]); face2(g, .2, .5, 0xe8504f, [.15, 0, .002]);
    face2(g, .24, .06, 0x2a2f3a, [-.15, .28, .004]); face2(g, .24, .06, 0x2a2f3a, [.15, .28, .004]);
    face2(g, .05, .14, 0x9aa0a8, [0, -.16, .004]);
    [[-.15, .1], [-.12, -.08], [.15, .05], [.18, -.12]].forEach(q => disc(g, .03, 0xffffff, [q[0], q[1], .006]));
    return g;
  }
  function iconPopcorn() {
    const g = new THREE.Group();
    face2(g, .56, .6, 0xd33b3b, [0, 0, 0]);
    face2(g, .64, .07, 0x7a1a1a, [0, -.33, .002]); face2(g, .6, .06, 0x7a1a1a, [0, .33, .002]);
    face2(g, .4, .26, 0xfff3c4, [0, .1, .004]);
    [[-.12, .04], [0, .02], [.12, .05], [-.06, .14], [.07, .15]].forEach(q => disc(g, .04, 0xffcf33, [q[0], q[1], .008]));
    face2(g, .4, .08, 0xffcf33, [0, -.14, .004]);
    return g;
  }
  function iconCandy() {
    const g = new THREE.Group();
    face2(g, .03, .4, 0xe0c090, [0, -.02, 0]);
    [[-.13, .12, .13], [.13, .12, .13], [0, .24, .14], [-.07, .0, .12], [.08, .0, .12]].forEach(q => disc(g, q[2], 0xff9ec4, [q[0], q[1], .004]));
    disc(g, .3, 0x6b6f78, [0, -.22, .006], 1.05, .42); disc(g, .24, 0x9aa0a8, [0, -.19, .008], 1.05, .36);
    return g;
  }
  function iconCup(col) {
    const g = new THREE.Group();
    const o = flat([[-.085, .12], [.085, .12], [.062, -.12], [-.062, -.12]], 0x4a3320); g.add(o);
    const b = flat([[-.07, .1], [.07, .1], [.052, -.1], [-.052, -.1]], col); b.position.z = .002; g.add(b);
    face2(g, .13, .035, 0xffffff, [0, .0, .004]);
    return g;
  }

  // a lit-up tile (wall plate, dark border, panel that turns from grey to cream, icon, dark label band with one white word)
  function makeTile(Wd, p, build, label, col, nolabel) {
    const g = mkG(Wd, [p[0], p[1], WZ]);
    plate(g, 1.0, 1.1, [0, 0, 0]);
    const bd = face2(g, .92, 1.02, 0x4a3320, [0, 0, .006]), pn = face2(g, .84, .94, C_DIM, [0, 0, .01]);
    const ic = build(); ic.position.set(0, .12, .02); ic.scale.setScalar(.85); g.add(ic);
    if (!nolabel) { face2(g, .76, .2, 0x4a3320, [0, -.34, .016]); word(g, .72, .2, label, '#ffffff', [0, -.34, .022]); }
    return { g, ic, set(k, t) {
      bd.material.color.copy(lerpC(0x4a3320, col, k * (.6 + .4 * Math.abs(Math.sin(t * 4)))));
      pn.material.color.copy(lerpC(C_DIM, 0xfff1d6, k)); ic.scale.setScalar(.85 * (1 + .07 * k * Math.sin(t * 5)));
    } };
  }
  // a cream panel on the wall (wall-material plate first, dark border, cream face)
  function makePanel(Wd, cx, y, w, h) {
    const g = mkG(Wd, [cx, y, WZ]);
    plate(g, w, h, [0, 0, 0]);
    face2(g, w - .08, h - .08, 0x4a3320, [0, 0, .006]); face2(g, w - .16, h - .16, 0xfff1d6, [0, 0, .01]);
    return g;
  }
  // a wall plaque: plate, border, panel (grey -> colour), one plane per word, optional price tag and slash
  function makePlaq(Wd, p, words, col, o) {
    o = o || {}; const W = o.w || 1.5, g = mkG(Wd, [p[0], p[1], WZ]);
    plate(g, W, .6, [0, 0, 0]);
    const bd = face2(g, W - .1, .5, 0x4a3320, [0, 0, .006]), pn = face2(g, W - .18, .42, C_DIM, [0, 0, .01]);
    const n = words.length, k2 = (W - .18) / 1.34;
    const tx = words.map((s, i) => word(g, n > 1 ? .56 * k2 + .1 : .8, .3, s, '#ffffff', [n > 1 ? (i ? -.31 : .31) * k2 + (o.tag ? .06 : 0) : 0, 0, .02 + i * .001], .6));
    if (o.tag) { const tg = flat([[-.07, .1], [.07, .1], [.07, -.03], [0, -.11], [-.07, -.03]], 0xffd23a); tg.position.set(-(W - .18) / 2 + .09, 0, .03); g.add(tg);
      disc(g, .018, 0x4a3320, [-(W - .18) / 2 + .09, .06, .034]); }
    const sl = face2(g, W * .96, .08, 0x6b6f78, [0, 0, .04]); sl.rotation.z = .42; sl.visible = false;
    return { g, sl, set(k, t, fk) { if (fk === undefined) fk = k;
      bd.material.color.copy(lerpC(0x4a3320, col, fk * (.6 + .4 * Math.abs(Math.sin(t * 4))))); pn.material.color.copy(lerpC(C_DIM, col, k));
      tx.forEach(m => m.scale.setScalar(1 + .05 * k * Math.sin(t * 4))); },
      slash(k) { sl.visible = k > .01; sl.scale.x = Math.max(.001, k); } };
  }

  // ---------------------------------------------------------------- the dipping diagram (flat): machine icon above a pool icon, a curved dotted arrow down into the water, ripple rings
  function makeDip(Wd, p, sc) {
    const g = mkG(Wd, [p[0], p[1], WZ]); g.scale.setScalar(sc || 1);
    plate(g, 1.9, 1.1, [0, 0, 0]);
    face2(g, 1.82, 1.02, 0x4a3320, [0, 0, .004]);
    const pn = face2(g, 1.74, .94, C_DIM, [0, 0, .008]);
    face2(g, 1.2, .34, 0x4aa8e8, [-.12, -.27, .012]); face2(g, 1.2, .045, 0x2f6ad0, [-.12, -.095, .014]);
    const mic = mkG(g, [-.12, .2, .02]); const ic = iconCoffee(); ic.scale.setScalar(.6); mic.add(ic);
    const ov = face2(g, 1.2, .34, 0x2f8fe0, [-.12, -.27, .04]); ov.material.transparent = true; ov.material.opacity = .42; ov.material.depthWrite = false;
    const arr = mkG(g, [0, 0, .03]), dots = [];
    const B = u => { const a = (1 - u) ** 2, b = 2 * u * (1 - u), c = u * u; return [a * .22 + b * .6 + c * .5, a * .38 + b * .38 + c * -.18]; };
    for (let i = 0; i < 9; i++) { const q = B(i / 8 * .92); dots.push(disc(arr, .028, 0x2f6ad0, [q[0], q[1], 0], 1.9, 1.9)); }
    const hd = flat([[-.1, 0], [.1, 0], [0, -.2]], 0x2f6ad0); hd.position.set(.5, -.09, 0); arr.add(hd);
    const rings = [0, 1, 2].map(() => { const r = new THREE.Mesh(new THREE.RingGeometry(.9, 1, 36), new THREE.MeshBasicMaterial({ color: 0xffffff, transparent: true, opacity: 0, side: THREE.DoubleSide, depthWrite: false }));
      r.position.set(-.12, -.11, .05); g.add(r); return r; });
    return { g, set(k, t, dip, rk) {
      pn.material.color.copy(lerpC(C_DIM, 0xfff1d6, k)); mic.position.y = .2 - .32 * dip;
      dots.forEach((d, i) => { const w = k > .01 ? .5 + .5 * Math.max(0, Math.sin(t * 5 - i * .7)) : .3; d.scale.setScalar(1.9 * (.8 + .3 * w)); });
      rings.forEach((r, i) => { const u = (((t * .6 + i / 3) % 1) + 1) % 1; r.visible = rk > .01; r.scale.set(.08 + .5 * u, .02 + .09 * u, 1); r.material.opacity = Math.max(0, (1 - u) * .85 * rk); });
    } };
  }

  // ---------------------------------------------------------------- the real mikveh for vessels: a wide low square pool on the floor, water plane first, tiled rim, three steps on the near side
  function makePool(Wd) {
    const g = mkG(Wd, [PXC, 0, PZC]);
    const wa = new THREE.Mesh(new THREE.PlaneGeometry(1.5, 1.1), new THREE.MeshBasicMaterial({ color: 0x3fa7e8 }));
    wa.rotation.x = -PI / 2; wa.position.y = .1; g.add(wa);
    bx(g, 2.0, .14, .22, 0xdfe6ea, [0, .07, -.66]); bx(g, 2.0, .14, .22, 0xdfe6ea, [0, .07, .66]);
    bx(g, .25, .14, 1.1, 0xdfe6ea, [-.875, .07, 0]); bx(g, .25, .14, 1.1, 0xdfe6ea, [.875, .07, 0]);
    [[.12, .1, .88], [.09, .07, 1.08], [.06, .04, 1.28]].forEach(([a, h, z], i) => bx(g, 1.0 - i * .1, h, .2, 0xc9d3d8, [0, h / 2, z]));
    const rings = [0, 1, 2].map(() => { const r = new THREE.Mesh(new THREE.RingGeometry(.9, 1, 40), new THREE.MeshBasicMaterial({ color: 0xffffff, transparent: true, opacity: 0, side: THREE.DoubleSide, depthWrite: false }));
      r.rotation.x = -PI / 2; r.position.y = .11; g.add(r); return r; });
    return { g, rip(t, k) { rings.forEach((r, i) => { const u = (((t * .5 + i / 3) % 1) + 1) % 1; r.visible = k > .01; r.scale.set(.1 + .6 * u, .1 + .5 * u, 1); r.material.opacity = Math.max(0, (1 - u) * .9 * k); }); } };
  }

  // ---------------------------------------------------------------- the two heroes: popcorn machine (red frame, glass window, bits behind the glass) and coffee machine (dark low box, spout, flat drip tray)
  function makePop(Wd, x, ty) {
    const g = mkG(Wd, [x, ty, -1.25]); g.scale.setScalar(HSC);
    bx(g, 1.14, .05, .62, 0x7a1a1a, [0, .025, 0]);
    bx(g, 1.1, .34, .6, 0xd33b3b, [0, .22, 0]);
    bx(g, 1.0, .36, .1, 0x4a3a2a, [0, .57, -.24]);
    [-1, 1].forEach(s => bx(g, .1, .36, .56, 0xd33b3b, [s * .5, .57, 0]));
    bx(g, 1.1, .07, .6, 0xb02a2a, [0, .785, 0]);
    bx(g, 1.12, .03, .62, 0xffcf33, [0, .405, 0]);
    const glass = new THREE.Mesh(new THREE.PlaneGeometry(.9, .36), new THREE.MeshBasicMaterial({ color: 0xcfeaff, transparent: true, opacity: .2, depthWrite: false, side: THREE.DoubleSide }));
    glass.position.set(0, .57, .29); g.add(glass);
    const bits = Array.from({ length: 12 }, (_, i) => { const b = ball(.055, i % 3 ? 0xffe27a : 0xfffbe6); b.position.set(0, .5, 0); g.add(b);
      return { b, x0: -.4 + (i % 6) * .16 + (i > 5 ? .07 : 0), z: -.12 + (i % 3) * .1, ph: i * 1.7 }; });
    const F0 = face(Wd, { w: .46, parent: g, pos: [0, .22, .31], seed: 41 });
    return { g, F: F0, bits };
  }
  function makeCof(Wd, x, ty) {
    const g = mkG(Wd, [x, ty, -1.25]); g.scale.setScalar(HSC);
    bx(g, 1.0, .74, .56, 0x2b2422, [0, .42, 0]);                      // dark front, nothing on top
    bx(g, 1.06, .06, .6, 0x181212, [0, .82, 0]);
    bx(g, .72, .5, .03, 0x4a403c, [.04, .42, .285]);
    // light round coffee-cup ICON decal on the front panel, beside the face (flat)
    const dc = mkG(g, [.4, .5, .305]);
    disc(dc, .115, 0xfff1d6, [0, 0, 0]);
    face2(dc, .11, .09, 0x4a3128, [-.005, -.005, .004]); face2(dc, .11, .02, 0x4a3128, [-.005, .05, .005]);
    face2(dc, .04, .05, 0x4a3128, [.07, -.005, .004]);
    // metal spout block and nozzle, short dark stream, flat drip tray
    bx(g, .2, .1, .2, 0x9aa0a8, [-.36, .68, .34]);
    cy(g, .045, .04, .16, 0xd3d8de, [-.36, .56, .38]);
    bx(g, .36, .03, .3, 0x9aa0a8, [-.34, .065, .43]);
    bx(g, .3, .012, .22, 0x4a4a52, [-.34, .088, .43]);
    const sg = mkG(g, [-.36, .49, .385]);
    const st = new THREE.Mesh(new THREE.PlaneGeometry(.04, .4), new THREE.MeshBasicMaterial({ color: 0x1c0d05, side: THREE.DoubleSide })); st.position.y = -.2; sg.add(st);
    sg.visible = false;
    // soft steam lines rise in front of the machine from the spout area (not from the top)
    const steam = [0, 1, 2].map(i => { const m = new THREE.Mesh(new THREE.PlaneGeometry(.03, .16), new THREE.MeshBasicMaterial({ color: 0xffffff, transparent: true, opacity: 0, side: THREE.DoubleSide, depthWrite: false })); m.position.set(-.36, .3, .5); g.add(m); return m; });
    const F0 = face(Wd, { w: .44, parent: g, pos: [0, .42, .31], seed: 43 });
    return { g, F: F0, sg, steam };
  }
  const popBits = (Y, t, k) => Y.pop.bits.forEach(o => { o.b.position.set(o.x0, .46 + (.35 + .65 * k) * .2 * Math.abs(Math.sin(t * 3.3 + o.ph)), o.z); });
  const cofFlow = (Y, t, k) => { const s = Y.cof.sg; s.visible = k > .01; s.scale.set(1 + .25 * Math.sin(t * 14), Math.max(.001, k), 1);
    Y.cof.steam.forEach((m, i) => { const u = (((t * .45 + i / 3) % 1) + 1) % 1; m.position.set(-.36 + (i - 1) * .07 + .03 * Math.sin(t * 3 + i * 2), .26 + .32 * u, .5);
      m.material.opacity = Math.max(0, Math.sin(PI * u)) * .7; m.rotation.z = .25 * Math.sin(t * 2.4 + i); }); };
  const eyes = (Y, t, a, b) => { F(Y.pop.F, t, a); F(Y.cof.F, t, b); };
  const sway = (Y, t) => { Y.pop.g.rotation.y = .04 * Math.sin(t * 1.4); Y.cof.g.rotation.y = .04 * Math.sin(t * 1.7); };

  // ---------------------------------------------------------------- the shop: back wall, floor, a long low counter (the heroes' floor), sign on a plate, the mikveh pool at the right
  function room(Wd, o) {
    o = o || {}; const ans = !!o.ans, y0 = ans ? .85 : Y0, ct = y0 + .05;
    Wd.on((t, cam) => { Wd.camObj = cam; Wd.slots = []; });
    const back = box(18, 6.4, .2, WALLC); back.position.set(0, 2.5, -2.4); Wd.add(back); WALLMAT = back.material;
    const floor = box(18, .1, 10, CLR_FLOOR); floor.position.set(0, -.05, -1.2); Wd.add(floor);
    const cw = ans ? 7.4 : 6.6, cx0 = ans ? 0 : -2.35;
    const rs = box(cw, y0, 2.1, 0xb98a5a); rs.position.set(cx0, y0 / 2, -1.3); Wd.add(rs);
    const slab = box(cw + .1, .05, 2.2, 0xd9b27a); slab.position.set(cx0, y0 + .025, -1.3); Wd.add(slab);
    const sign = mkG(Wd, [o.sx === undefined ? 2.15 : o.sx, 2.35, WZ]);
    plate(sign, 1.5, .56, [0, 0, 0]); face2(sign, 1.4, .46, 0x4a3320, [0, 0, .006]); face2(sign, 1.32, .38, 0xb23a3a, [0, 0, .01]);
    word(sign, .9, .3, 'חנות', '#ffffff', [0, 0, .02]);
    if (ans) sign.visible = false;
    const pool = ans ? null : makePool(Wd);
    const pop = makePop(Wd, ans ? -2.4 : XP, ct), cof = makeCof(Wd, ans ? 2.4 : XC, ct);
    Wd.heroes = [pop.g, cof.g]; Wd.fixed = [];
    return { pop, cof, sign, pool, ct };
  }

  const camA = (s0, D, tx, ty, ds, hh) => {
    ds = ds || [[5.8, 5.5], [5.5, 5.4], [5.4, 5.4], [5.4, 6.0]];
    hh = hh || [[.5, .4], [.4, .35], [.35, .5], [.5, .45]];
    return cuts([
      [D[0], V(orbitShot, [tx, ty, -1.4], D[0], ds[0], hh[0], [-8, 5], [42, 42], s0)],
      [D[1], V(pushIn, [tx + .1, ty + .05, -1.5], D[1], ds[1], hh[1], [5, -4], [42, 40], s0 + 1, [1.2])],
      [D[2], V(orbitShot, [tx - .1, ty, -1.4], D[2], ds[2], hh[2], [-5, 7], [40, 41], s0 + 2)],
      [D[3], V(pullOut, [tx, ty, -1.4], D[3], ds[3], hh[3], [6, -4], [41, 42], s0 + 3)]]);
  };
  const POOLH = [[1.5, 1.3], [1.3, 1.2], [1.2, 1.3], [1.3, 1.2]];     // raised camera so the floor pool reads
  const POOLD = [[6.0, 5.8], [5.8, 5.8], [5.8, 5.9], [5.9, 6.2]];

  // ================================================================ HOOK 0-14: close-up on the popcorn bits jumping behind the glass, pull out to both machines and the counter; "?"
  function hook(dur) {
    const Wd = mkWorld({}); const Y = room(Wd, { sx: .6 });
    const Q = makeBubble(Wd, [-.9, 2.2, -1.6], .66, .54, ['?'], '#ffffff', '#2f6ad0', -1);
    Wd.on(t => {
      const k = popE(P(4.5, 5.3, t)); Q.visible = k > .01; Q.scale.setScalar(Math.max(.001, k * (1 + .06 * Math.sin(t * 4))));
      Y.sign.visible = t > 1.8; popBits(Y, t, 1); cofFlow(Y, t, t > 6 && t < 11 ? .8 : 0); sway(Y, t);
      eyes(Y, t, { smile: -.2, look: [-.4, .3], surprise: t > 4.5 && t < 6 ? .6 : 0, talk: t > 5 && t < 9 ? .65 * talkAmt(t, 61) : 0 }, { smile: -.3, look: [-.8, .3], talk: t > 9 ? .65 * talkAmt(t, 62) : 0 });
    });
    Wd.fixed.push(Q); Wd.occ = []; Wd.center = [-.8, .8]; Wd.noQ = true;
    Wd.cam = cuts([
      [1.2, V(pullOut, [XP + .2, .95, -1.0], 1.2, [2.3, 3.2], [.1, .3], [8, -3], [36, 40], 41)],
      [2.6, V(orbitShot, [-1.2, 1.1, -1.4], 2.6, [5.4, 5.8], [.3, .4], [-5, 4], [40, 42], 42)],
      [3.4, V(pushIn, [-1.5, 1.15, -1.4], 3.4, [5.9, 5.5], [.4, .35], [4, -4], [42, 40], 43, [1.8])],
      [3.4, V(orbitShot, [-1.3, 1.1, -1.4], 3.4, [5.5, 5.5], [.35, .5], [-5, 6], [40, 41], 44)],
      [3.4, V(pullOut, [-1.0, 1.1, -1.4], 3.4, [5.5, 6.2], [.5, .45], [-4, 4], [41, 42], 45)]]);
    return Wd;
  }

  // ================================================================ BEAT 1 (14): four flat wall tiles light one after another right-to-left: coffee, slush, popcorn, cotton candy (one word each)
  function s1(dur) {
    const Wd = mkWorld({}); const Y = room(Wd);
    const xs = [1.1, .03, -1.03, -2.1], L = [1.2, 3.6, 6.0, 8.4];
    const tl = [makeTile(Wd, [xs[0], 2.05], iconCoffee, 'קפה', 0xc98a2b), makeTile(Wd, [xs[1], 2.05], iconSlush, 'ברד', 0x2f6ad0),
      makeTile(Wd, [xs[2], 2.05], iconPopcorn, 'פופקורן', 0xd33b3b), makeTile(Wd, [xs[3], 2.05], iconCandy, 'סוכר', 0xe0589a)];
    Wd.on(t => {
      tl.forEach((T, i) => { T.set(sm(P(L[i], L[i] + .5, t)), t); T.g.scale.setScalar(1 + .1 * Math.sin(PI * clamp((t - L[i]) / .9, 0, 1))); });
      hop(Y.cof.g, Y.ct, t, L[0], .9); hop(Y.pop.g, Y.ct, t, L[2], .9);
      popBits(Y, t, t > L[2] ? 1 : .3); cofFlow(Y, t, t > L[0] && t < L[1] + 1 ? .8 : 0); sway(Y, t);
      eyes(Y, t, { smile: .5, look: [.2, .8], talk: t > 6 && t < 12 ? .6 * talkAmt(t, 101) : 0 }, { smile: .5, look: [-.3, .8], talk: t > 1 && t < 6 ? .6 * talkAmt(t, 102) : 0 });
    });
    tl.forEach(T => Wd.fixed.push(T.g));
    Wd.mustSee = tl.map((T, i) => ({ g: T.g, name: 's1-tile-' + i, from: 1.0, to: 14, minW: .1 }));
    Wd.occ = []; Wd.center = [-.5, .8];
    Wd.cam = camA(110, [4.5, 4, 3, 2.5], -.5, 1.25);
    return Wd;
  }

  // ================================================================ BEAT 2 (14): a paper cup slides along a flat path from the coffee machine icon to a row of three customer cups; popcorn bits fill a flat bag; tags "מוכר" "לקוחות"
  function s2(dur) {
    const Wd = mkWorld({}); const Y = room(Wd);
    const pP = makePanel(Wd, 1.15, 2.0, 1.5, .95), pA = makePanel(Wd, -.55, 2.0, 1.8, .95), pC = makePanel(Wd, -2.15, 2.0, 1.4, .95);
    const ip = iconPopcorn(); ip.position.set(.4, 0, .02); ip.scale.setScalar(.85); pP.add(ip);
    const bag = mkG(pP, [-.35, -.02, .02]); face2(bag, .38, .5, 0xe9d7b0, [0, 0, 0]); face2(bag, .38, .07, 0xcdb98a, [0, .215, .002]);
    const fl = mkG(bag, [0, -.22, .004]); face2(fl, .32, .38, 0xffe27a, [0, .19, 0]);
    const flying = [0, 1, 2, 3].map(() => disc(pP, .04, 0xffcf33, [0, 0, .03]));
    const ic = iconCoffee(); ic.position.set(.55, 0, .02); ic.scale.setScalar(.85); pA.add(ic);
    face2(pA, .67, .07, 0x4a3320, [-.12, -.2, .02]); const hd = flat([[-.45, .11], [-.74, 0], [-.45, -.11]], 0x4a3320); hd.position.set(0, -.2, .02); pA.add(hd);
    const cup = iconCup(0xe8504f); cup.scale.setScalar(.9); Wd.add(cup);   // travels on the wall in world space, from the coffee icon to the customer cups
    const cps = [.4, 0, -.4].map(x => { const c = iconCup(0x4f8fe8); c.position.set(x, 0, .02); c.scale.setScalar(1.9); pC.add(c); return c; });
    const TA = T2(Wd, .7, 'מוכר', AMBP, .3), TB = T2(Wd, 1.0, 'לקוחות', AMBP, .3);
    Wd.on(t => {
      const lt = Math.max(0, t - 2) % 6.5, u = sm(P(0, 4.2, lt)), cx = -.1 - 1.55 * u; cup.position.set(cx, 1.83 + .04 * Math.sin(t * 9) * (u > 0 && u < 1 ? 1 : 0), WZ + .04); cup.scale.setScalar(.9 * (t < 1 ? 0 : 1) * (1 - .6 * sm(P(5.2, 6.2, lt))));
      flying.forEach((d, i) => { const q = (((t * .8 + i / 4) % 1) + 1) % 1; d.position.set(.3 - .65 * q, .1 + .32 * Math.sin(PI * q) - .12 * q, .03); });
      fl.scale.y = Math.max(.02, .15 + .85 * sm(P(1, 11, t)));
      cps.forEach((c, i) => { c.scale.setScalar(1.9 * (1 + .08 * Math.max(0, Math.sin(t * 2.2 - i * 1.1)))); });
      popBits(Y, t, 1); cofFlow(Y, t, .85); sway(Y, t);
      TA.set([.35, 1.0, -1.4], pulse(t, 1.0, 1.7), 0, 1); TB.set([-3.6, 1.3, -1.4], pulse(t, 1.8, 2.5, 2), 0, 1);
      eyes(Y, t, { smile: .6, look: [.5, .7], talk: t > 7 && t < 12 ? .6 * talkAmt(t, 111) : 0 }, { smile: .6, look: [-.5, .7], talk: t > 2 && t < 7 ? .6 * talkAmt(t, 112) : 0 });
    });
    Wd.fixed.push(pP, pA, pC);
    Wd.mustSee = [{ g: pA, name: 's2-path', from: 1.0, to: 14, minW: .12 }, { g: pC, name: 's2-cups', from: 1.0, to: 14, minW: .12 }];
    Wd.occ = []; Wd.center = [-.5, .8];
    Wd.cam = camA(120, [4, 4, 3.5, 2.5], -.5, 1.3);
    return Wd;
  }

  // ================================================================ BEAT 3 (14, good): the dipping diagram beside the real pool; the machine icon dips, ripples; green check; tag "טבילה"
  function s3(dur) {
    const Wd = mkWorld({}); const Y = room(Wd); Y.sign.visible = false;
    const dg = makeDip(Wd, [DGX, DGY], 1);
    const CK = noShadow(mark3d(Wd, 'check', .45)), TA = T2(Wd, .9, 'טבילה', GREENP, .3);
    Wd.on(t => {
      const k = sm(P(.6, 1.4, t)), dp = dipAt(t, 1.6, 4.2), rk = sm(P(1.8, 2.4, t));
      dg.set(k, t, dp, rk); Y.pool.rip(t, rk);
      pinMark(Wd, CK, -.02, .46, popE(P(3.0, 3.7, t)));
      TA.set([-3.4, 1.7, -1.6], pulse(t, 1.0, 1.7), 0, 1);
      popBits(Y, t, .6); cofFlow(Y, t, .4); sway(Y, t);
      eyes(Y, t, { smile: .9, look: [.8, .3], talk: t > 4 && t < 8 ? .55 * talkAmt(t, 121) : 0 }, { smile: .9, look: [.7, .3], talk: t > 8.5 && t < 13 ? .55 * talkAmt(t, 122) : 0 });
    });
    Wd.fixed.push(dg.g);
    Wd.mustSee = [{ g: dg.g, name: 's3-dip-diagram', from: 1.0, to: 14, minW: .14 }, { g: Y.pool.g, name: 's3-pool', from: 0, to: 14, minW: .14 }];
    Wd.occ = []; Wd.center = [0, .6];
    Wd.cam = camA(130, [4, 4, 3.5, 2.5], 0, .4, POOLD, POOLH);
    return Wd;
  }

  // ================================================================ BEAT 4 (16): the plaque "ברכה" gets a grey slash; the dipping diagram repeats; tags "בלי" "ברכה"
  function s4(dur) {
    const Wd = mkWorld({}); const Y = room(Wd);
    const dg = makeDip(Wd, [DGX, DGY], 1), pq = makePlaq(Wd, [PLX, PLY], ['ברכה'], C_AMB);
    const TA = T2(Wd, .7, 'בלי', BLUEP, .3), TB = T2(Wd, .9, 'ברכה', BLUEP, .3);
    Wd.on(t => {
      const k = sm(P(.4, 1.2, t)), dp = dipAt(t, 1.0, 4.0), rk = sm(P(1.4, 2.0, t));
      dg.set(k, t, dp, rk); Y.pool.rip(t, rk);
      pq.set(sm(P(.5, 1.2, t)), t, 1); pq.slash(sm(P(2.0, 2.8, t)));
      TA.set([-3.3, 1.2, -1.6], pulse(t, 1.0, 1.7), 0, 1); TB.set([-3.3, 2.2, -1.6], pulse(t, 1.8, 2.5, 2), 0, 1);
      popBits(Y, t, .6); cofFlow(Y, t, .5); sway(Y, t);
      eyes(Y, t, { smile: .3, look: [-.3, .8], talk: t > 2 && t < 9 ? .55 * talkAmt(t, 131) : 0 }, { smile: .3, look: [.6, .6], talk: t > 10 && t < 15 ? .55 * talkAmt(t, 132) : 0 });
    });
    Wd.fixed.push(dg.g, pq.g);
    Wd.mustSee = [{ g: pq.g, name: 's4-plaque-bracha', from: 1.2, to: 16, minW: .11 }, { g: dg.g, name: 's4-dip-diagram', from: 1.2, to: 16, minW: .14 }];
    Wd.occ = []; Wd.center = [-.3, .8];
    Wd.cam = camA(140, [5, 4.5, 3.5, 3], -.1, 1.2);
    return Wd;
  }

  // ================================================================ BEAT 5 (14): a flat balance wobbles; its two pans are two same-size plaques "כלי סחורה" (price tag) and "פטור"; no check, no cross
  function s5(dur) {
    const Wd = mkWorld({}); const Y = room(Wd, { sx: 1.55 });
    const BX = -1.5, BY = 2.7, HL = 1.1;
    const pa = makePlaq(Wd, [BX + HL, BY - .8], ['כלי', 'סחורה'], C_AMB, { w: 1.8, tag: true }), pb = makePlaq(Wd, [BX - HL, BY - .8], ['פטור'], C_BLU, { w: 1.8 });
    const beam = face2(Wd, 2.5, .07, 0x4a3320, [BX, BY, WZ + .03]);
    const piv = flat([[-.14, 0], [.14, 0], [0, .24]], 0x4a3320); piv.position.set(BX, BY + .03, WZ + .03); Wd.add(piv);
    const sa = face2(Wd, .025, .5, 0x4a3320, [0, 0, WZ + .03]), sb = face2(Wd, .025, .5, 0x4a3320, [0, 0, WZ + .03]);
    Wd.on(t => {
      const k = sm(P(.4, 1.2, t)), a = .13 * Math.sin(t * 1.8) * Math.min(1, t / 1.5);
      pa.set(k, t); pb.set(k, t);
      beam.rotation.z = a;
      const ey = HL * Math.sin(a), ex = HL * Math.cos(a);
      pa.g.position.set(BX + ex, BY - ey - .8, WZ); pb.g.position.set(BX - ex, BY + ey - .8, WZ);
      sa.position.set(BX + ex, BY - ey - .25, WZ + .03); sb.position.set(BX - ex, BY + ey - .25, WZ + .03);
      popBits(Y, t, .6); cofFlow(Y, t, .3); sway(Y, t);
      eyes(Y, t, { smile: .3, look: [.3, .9], talk: t > 7 && t < 12 ? .55 * talkAmt(t, 141) : 0 }, { smile: .3, look: [-.2, .9], talk: t > 2 && t < 7 ? .55 * talkAmt(t, 142) : 0 });
    });
    Wd.fixed.push(pa.g, pb.g);
    Wd.mustSee = [{ g: pa.g, name: 's5-plaque-merchandise', from: 1.2, to: 14, minW: .11 }, { g: pb.g, name: 's5-plaque-exempt', from: 1.2, to: 14, minW: .11 }];
    Wd.occ = []; Wd.center = [-.6, .8];
    Wd.cam = camA(150, [4, 4, 3.5, 2.5], -1.0, 1.3);
    return Wd;
  }

  // ================================================================ BEAT 6 (14, good): the "כלי סחורה" plaque dims and slides aside; the dipping diagram lights again, the pool ripples; green check; tag "טובלים"
  function s6(dur) {
    const Wd = mkWorld({}); const Y = room(Wd); Y.sign.visible = false;
    const dg = makeDip(Wd, [DGX, DGY], 1), pq = makePlaq(Wd, [.35, 1.65], ['כלי', 'סחורה'], C_AMB, { w: 1.8, tag: true });
    const CK = noShadow(mark3d(Wd, 'check', .45)), TA = T2(Wd, .9, 'טובלים', GREENP, .3);
    Wd.on(t => {
      const lit = 1 - sm(P(1.8, 3.2, t)), sl = sm(P(3.6, 7.0, t));
      pq.set(lit, t, lit * .5); pq.g.position.x = .35 + .4 * sl; pq.g.position.y = 1.65; pq.g.scale.setScalar(.5 - .12 * sl);
      const k = sm(P(4.0, 5.0, t)), dp = dipAt(t, 5.2, 4.0), rk = sm(P(5.2, 5.8, t));
      dg.set(k, t, dp, rk); Y.pool.rip(t, rk);
      pinMark(Wd, CK, .02, .48, popE(P(6.0, 6.7, t)));
      TA.set([-3.4, 1.0, -1.6], pulse(t, 5.4, 6.1), 0, 1);
      popBits(Y, t, .7); cofFlow(Y, t, t > 5 ? .5 : .2); sway(Y, t);
      eyes(Y, t, { smile: t > 5 ? .9 : .3, look: [.2, .8], talk: t > 1 && t < 5 ? .5 * talkAmt(t, 151) : 0 }, { smile: t > 5 ? .9 : .3, look: [.7, .4], talk: t > 8 && t < 13 ? .55 * talkAmt(t, 152) : 0 });
    });
    Wd.fixed.push(dg.g, pq.g);
    Wd.mustSee = [{ g: dg.g, name: 's6-dip-diagram', from: 5.0, to: 14, minW: .14 }, { g: Y.pool.g, name: 's6-pool', from: 0, to: 14, minW: .14 }];
    Wd.occ = []; Wd.center = [0, .6];
    Wd.cam = camA(160, [4, 4, 3.5, 2.5], 0, .4, POOLD, POOLH);
    return Wd;
  }

  // ================================================================ ANSWER (20): heroes smiling at the two sides, the four tiles small at the left, the pool icon with ripples small at the right; no cross
  function answer(dur) {
    const Wd = mkWorld({}); const Y = room(Wd, { ans: true });
    const q = [makeTile(Wd, [-2.8, 3.2], iconCoffee, '', 0xc98a2b, 1), makeTile(Wd, [-2.25, 3.2], iconSlush, '', 0x2f6ad0, 1),
      makeTile(Wd, [-2.8, 2.65], iconPopcorn, '', 0xd33b3b, 1), makeTile(Wd, [-2.25, 2.65], iconCandy, '', 0xe0589a, 1)];
    q.forEach(T => T.g.scale.setScalar(.5));
    const dg = makeDip(Wd, [2.5, 3.0], .55);
    Wd.on(t => {
      q.forEach((T, i) => T.set(1, t + i));
      dg.set(1, t, dipAt(t, 1, 4), 1);
      popBits(Y, t, 1); cofFlow(Y, t, .6); sway(Y, t);
      eyes(Y, t, { smile: 1, look: [.2, .2], talk: .65 * talkAmt(t, 3) }, { smile: 1, look: [-.2, .2], talk: .55 * talkAmt(t, 4) });
    });
    Wd.occ = []; Wd.center = [0, 1.3]; Wd.ansD = 6.4;
    Wd.camAns = cuts([[dur, HH(crane([0, 1.6, -1.0], { dur: dur, dist0: 5.2, dist1: 4.8, h0: .9, h1: 1.6, a0: 8, a1: -6, fov0: 42, fov1: 42, ease: 'out' }), 25)]]);
    return Wd;
  }

  return { hook, scenes: [s1, s2, s3, s4, s5, s6], answer };
};

// yomit-35 story: erev Tisha BeAv (halacha yomit 35). Storyboard A in storyboards_v36.md (08/12/2026). Built from yomit-34 helpers.
// NO people. Heroes: a white PLATE on a stand and a blue water JUG, side by side on a low cloth on the floor. Function of local time only.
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
  // ================================================================ yomit-35 : constants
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
  function steam(par, xs, y0) {                                  // thin steam lines rising and curling
    const L = xs.map((x, i) => { const b = box(.035, .24, .02, 0xf6f6f6); b.position.set(x, y0, 0); par.add(b); return { b, x, i }; });
    return t => L.forEach(s => { const u = (((t * .55 + s.i * .33) % 1) + 1) % 1;
      s.b.position.y = y0 + .45 * u; s.b.position.x = s.x + .05 * Math.sin(t * 3 + s.i * 2);
      s.b.scale.y = Math.max(.01, Math.sin(u * PI)); s.b.rotation.z = .25 * Math.sin(t * 2.5 + s.i); });
  }

  // ---------------------------------------------------------------- props (all rest directly on the floor cloth, origin = cloth top)
  function makeCloth(Wd, Y0, w) {                                // a low dark cloth spread flat; pivot at its right end so it unrolls right-to-left
    const g = new THREE.Group(); g.position.set(w / 2, Y0, -1.25); Wd.add(g);
    const m = box(w, .03, 1.8, 0x3b2f45); m.position.set(-w / 2, .015, 0); g.add(m);
    [-.85, .85].forEach(z => { const s = box(w, .034, .07, 0xc9a24a); s.position.set(-w / 2, .017, z); g.add(s); });
    return { g, set(k) { g.scale.x = Math.max(.001, k); g.visible = k > .01; } };
  }
  function makeBread(par, p) {                                   // round loaf: crust body, light cut lines, dark base ring
    const g = mkG(par, p);
    const lf = ball(.3, 0xb9762f); lf.scale.set(1.3, .55, 1); lf.position.y = .165; g.add(lf);
    const bs = cyl(.36, .38, .04, 0x8a5420); bs.position.y = .02; g.add(bs);
    [-.16, 0, .16].forEach(x => { const c = box(.04, .012, .24, 0xeccf8e); c.position.set(x, .325, 0); c.rotation.y = .5; g.add(c); });
    return g;
  }
  function makeEgg(par, p) {                                     // a white oval lying on its side, a shine mark, hidden grey ash speckles
    const g = mkG(par, p); const inner = new THREE.Group(); g.add(inner);
    const e = ball(.15, 0xfffdf4); e.scale.set(1.4, 1, 1); e.position.y = .15; inner.add(e);
    const sh = box(.1, .02, .02, 0xffffff); sh.position.set(-.04, .27, .1); sh.rotation.z = .2; inner.add(sh);
    const sp = [[-.12, .22, .08], [.02, .26, -.05], [.14, .18, .09], [-.2, .12, -.08], [.2, .12, -.07], [-.02, .1, .13], [.08, .27, .06]].map(([x, y, z]) => {
      const b = ball(.03, 0x6a6a6a); b.position.set(x, y, z); b.visible = false; inner.add(b); return b; });
    return { g, inner, sp };
  }
  function makeBar(par, p, w) {                                  // a red barrier bar with white stripes and two legs (drops onto the floor)
    const g = mkG(par, p);
    const pl = box(w, .12, .09, 0xd33b3b); pl.position.y = .26; g.add(pl);
    for (let x = -w / 2 + .15; x < w / 2 - .1; x += .3) { const s = box(.12, .125, .095, 0xffffff); s.position.set(x, .26, 0); g.add(s); }
    [-1, 1].forEach(s => { const l = box(.07, .26, .07, 0xffffff); l.position.set(s * (w / 2 - .08), .13, 0); g.add(l); });
    return g;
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
    g.add(pg);
    textPl(g, .3, .17, 'אב', '#ffffff', [0, .27, .01]);
    textPl(g, .3, .3, 'ט׳', '#2b2b2b', [.2, -.1, .01]);
    textPl(g, .4, .3, 'באב', '#2b2b2b', [-.17, -.1, .01]);
    const back = box(1.06, .86, .04, 0x8a5a30); back.position.z = -.04; g.add(back);
    [-.3, .3].forEach(x => { const r = ball(.035, 0x9aa0a8); r.position.set(x, .4, .02); g.add(r); });
    return g;
  }

  // ---------------------------------------------------------------- the room: wall, floor, cloth, the two heroes (plate + jug), window, calendar
  function room(Wd, o) {
    o = o || {}; const Y0 = o.y || 0, HX = o.hx || HXN, hy = Y0 + .03;
    Wd.on((t, cam) => { Wd.camObj = cam; Wd.slots = []; });
    const back = box(18, 6.4, .2, WALLC); back.position.set(0, 2.5, -2.4); Wd.add(back); WALLMAT = back.material;
    const floor = box(18, .1, 10, CLR_FLOOR); floor.position.set(0, -.05, -1.2); Wd.add(floor);
    if (o.riser) { const rs = box(9.6, Y0, 2.1, 0xb98a5a); rs.position.set(0, Y0 / 2, -1.3); Wd.add(rs); }
    const cloth = makeCloth(Wd, Y0, o.riser ? 8.8 : 8.4);
    // PLATE (hero): a white plate on a small stand, leaning back a little, face on the front
    const plateH = new THREE.Group(); plateH.position.set(-HX, hy, -1.25); plateH.scale.setScalar(HS); Wd.add(plateH);
    const pBase = box(.56, .05, .3, 0x8a5a30); pBase.position.y = .025; plateH.add(pBase);
    const pProp = box(.08, .34, .08, 0x6e4422); pProp.position.set(0, .2, -.12); plateH.add(pProp);
    const dg = new THREE.Group(); dg.position.set(0, .36, 0); dg.rotation.x = -.1; plateH.add(dg);
    const mk = (r, th, col, z) => { const m = cyl(r, r, th, col); m.rotation.x = PI / 2; m.scale.set(1.3, 1, .88); m.position.z = z; dg.add(m); return m; };
    mk(.33, .05, 0xc9d6e4, 0); mk(.3, .054, 0xffffff, .002); mk(.22, .058, 0xf1f5fa, .004);
    const plateF = face(Wd, { w: .36, parent: dg, pos: [0, 0, .05], seed: 31 });
    // JUG (hero): a low wide blue water jug; the spout with a cork points LEFT (toward the plate), handle on the right, face on the front
    const jug = new THREE.Group(); jug.position.set(HX, hy, -1.25); jug.scale.setScalar(HS); Wd.add(jug);
    const jb = cyl(.36, .38, .4, 0x2f6ad0); jb.position.y = .2; jug.add(jb);
    const jr = cyl(.37, .37, .05, 0x1c4590); jr.position.y = .425; jug.add(jr);
    const jl = cyl(.34, .34, .03, 0x6f9be0); jl.position.y = .46; jug.add(jl);
    const sp = box(.24, .1, .1, 0x2f6ad0); sp.position.set(-.46, .33, 0); jug.add(sp);
    const sr = box(.04, .14, .14, 0x1c4590); sr.position.set(-.6, .33, 0); jug.add(sr);
    const cork = new THREE.Group(); cork.position.set(-.66, .33, 0); jug.add(cork);
    const ck1 = cyl(.045, .05, .09, 0xc89a5b); ck1.rotation.z = PI / 2; cork.add(ck1);
    const ck2 = cyl(.05, .05, .02, 0x9a6a2a); ck2.rotation.z = PI / 2; ck2.position.x = -.05; cork.add(ck2);
    { const hv = box(.05, .26, .07, 0x1c4590); hv.position.set(.48, .22, 0); jug.add(hv); }
    [.33, .11].forEach(y => { const h = box(.12, .045, .07, 0x1c4590); h.position.set(.43, y, 0); jug.add(h); });
    const jugF = face(Wd, { w: .34, parent: jug, pos: [0, .2, .375], seed: 32 });
    const win = makeWin(Wd, o.win || [-3.1, 1.6]);
    const cal = o.cal ? makeCal(Wd, o.cal) : null;
    const Y = { plate: plateH, plateF, jug, jugF, cork, cloth, win, cal, hy, HX };
    Wd.heroes = [plateH, jug]; Wd.pair = [plateH, jug]; Wd.fixed = cal ? [win.g, cal] : [win.g];
    return Y;
  }
  const eyes = (Y, t, a, b) => { F(Y.plateF, t, a); F(Y.jugF, t, b); };
  const sunSet = (Y, t) => { Y.win.sun.position.y = .2 - .06 * t; };
  // a standard four-shot camera cut around target x tx (sums to dur)
  function cam4(tx, ty, dur, s0, durs) {
    const D = durs || [dur * .32, dur * .29, dur * .22, dur * .17];
    return cuts([
      [D[0], V(orbitShot, [tx, ty, -1.4], D[0], [5.4, 5.2], [.45, .4], [-6, 5], [42, 42], s0 + 1)],
      [D[1], V(pushIn, [tx + .1, ty, -1.4], D[1], [5.2, 4.8], [.4, .35], [5, -4], [42, 40], s0 + 2, [1.5])],
      [D[2], V(orbitShot, [tx, ty - .05, -1.4], D[2], [4.9, 5.1], [.35, .4], [-5, 6], [40, 42], s0 + 3)],
      [D[3], V(pullOut, [tx, ty, -1.4], D[3], [5.0, 5.6], [.4, .5], [4, -4], [42, 42], s0 + 4)]]);
  }

  // a four-shot cut seen from higher up (for things that lie flat on the floor); sums to dur
  function camHi(tx, ty, dur, s0, D, h, d) {
    d = d || 5.4;
    return cuts([
      [D[0], V(orbitShot, [tx, ty, -1.3], D[0], [d, d - .2], [h, h - .1], [-5, 4], [42, 42], s0 + 1)],
      [D[1], V(pushIn, [tx + .1, ty, -1.3], D[1], [d - .2, d - .5], [h - .1, h - .2], [4, -4], [42, 40], s0 + 2, [1.5])],
      [D[2], V(orbitShot, [tx, ty - .05, -1.3], D[2], [d - .4, d - .2], [h - .2, h], [-4, 5], [40, 42], s0 + 3)],
      [D[3], V(pullOut, [tx, ty, -1.3], D[3], [d - .3, d + .3], [h, h + .15], [4, -3], [42, 42], s0 + 4)]]);
  }

  // ---------------------------------------------------------------- yomit-35 props (no faces)
  const bx = (par, w, h, d, col, p) => { const m = box(w, h, d, col); m.position.set(p[0], p[1], p[2]); par.add(m); return m; };
  const cy = (par, r0, r1, h, col, p) => { const m = cyl(r0, r1, h, col); m.position.set(p[0], p[1], p[2]); par.add(m); return m; };
  function makeTree(par, p) {                                     // a small pine: trunk and two pointed tiers
    const g = mkG(par, p);
    cy(g, .045, .055, .14, 0x7a4a24, [0, .07, 0]);
    cy(g, 0, .2, .26, 0x2f8a46, [0, .27, 0]);
    cy(g, 0, .15, .22, 0x3fa356, [0, .43, 0]);
    return g;
  }
  const PATH = [[-2.35, -.35], [-1.6, -.6], [-1.3, -.95], [-1.75, -1.4], [-2.2, -1.75], [-1.65, -2.0]];
  const flat = (pts, col) => {                                    // a flat bright shape (no outline)
    const sh = new THREE.Shape(); pts.forEach(([x, y], i) => i ? sh.lineTo(x, y) : sh.moveTo(x, y));
    return new THREE.Mesh(new THREE.ShapeGeometry(sh), new THREE.MeshBasicMaterial({ color: col, side: THREE.DoubleSide }));
  };
  const ARROW = [[-.2, -.065], [0, -.065], [0, -.17], [.22, 0], [0, .17], [0, .065], [-.2, .065]];
  function makePath(par) {                                        // a wide winding stroll route on the floor with large bright arrows
    const g = mkG(par, [0, 0, 0]), seg = [], heads = [];
    for (let i = 0; i < PATH.length - 1; i++) {
      const A = PATH[i], B = PATH[i + 1], L = Math.hypot(B[0] - A[0], B[1] - A[1]), ry = -Math.atan2(B[1] - A[1], B[0] - A[0]);
      const sg = mkG(g, [0, 0, 0]); seg.push(sg);
      const m = bx(sg, L, .02, .5, 0xf0d9a4, [(A[0] + B[0]) / 2, .045 + i * .001, (A[1] + B[1]) / 2]); m.rotation.y = ry;
      [A, B].forEach(q => cy(sg, .25, .25, .018, 0xf0d9a4, [q[0], .044 + i * .001, q[1]]));
      if (i === 2) continue;                                      // the barrier stands on this segment
      const hd = mkG(g, [(A[0] + B[0]) / 2, .085, (A[1] + B[1]) / 2]); hd.rotation.y = ry;
      const a = flat(ARROW, 0xff6a00); a.rotation.x = -PI / 2; hd.add(a); heads.push(hd);
    }
    return { g, set(k, t) { seg.forEach((m, i) => { m.visible = k * seg.length > i; }); heads.forEach((h, i) => { h.visible = k * heads.length > i + .5; h.scale.setScalar(1.1 + .25 * Math.max(0, Math.sin(t * 4 - i))); }); } };
  }
  function makeClock(Wd, p) {                                     // wall clock: backing plate, rim, white dial, ticks, "12", two hands
    const g = new THREE.Group(); Wd.add(g); plate(g, .95, .95, [p[0], p[1], WZ], 0);
    const c = mkG(g, [p[0], p[1], WZ + .04]);
    const r = cy(c, .42, .42, .05, 0x5a3418, [0, 0, 0]); r.rotation.x = PI / 2;
    const d = cy(c, .36, .36, .06, 0xfffaf0, [0, 0, .005]); d.rotation.x = PI / 2;
    for (let i = 1; i < 12; i++) { const a = i / 12 * 2 * PI; const k = bx(c, .025, .06, .01, 0x2b2b2b, [Math.sin(a) * .3, Math.cos(a) * .3, .045]); k.rotation.z = -a; }
    textPl(c, .17, .15, '12', '#8a1a1a', [0, .26, .05], true);
    const hand = (len, w, col, z) => { const h = mkG(c, [0, 0, z]); bx(h, w, len, .012, col, [0, len / 2 - .03, 0]); return h; };
    const hr = hand(.2, .05, 0x2b2b2b, .06), mn = hand(.28, .03, 0xc0392b, .075);
    return { g, set(k) { hr.rotation.z = -(10 / 12 + 2 / 12 * k) * 2 * PI; mn.rotation.z = -(k * 2) * 2 * PI; } };
  }
  function makeBook(par, p, col) {                                // a closed book lying flat, and the same book open, leaning toward the camera
    const g = mkG(par, p), shut = mkG(g, [0, 0, 0]), open = mkG(g, [0, 0, 0]);
    bx(shut, .62, .04, .46, col, [0, .02, 0]); bx(shut, .58, .08, .43, 0xfff6de, [.02, .08, 0]); bx(shut, .62, .04, .46, col, [0, .14, 0]);
    bx(shut, .05, .16, .46, col, [-.31, .08, 0]); bx(shut, .3, .012, .1, 0xe0b84a, [0, .166, 0]);
    const lean = mkG(open, [0, .05, .12]); lean.rotation.x = -.35;
    bx(lean, .86, .56, .04, col, [0, .28, -.03]);
    [-1, 1].forEach(s => { const pg = mkG(lean, [s * .2, .28, .01]); pg.rotation.y = -s * .16;
      bx(pg, .37, .49, .025, 0xfffaf0, [0, 0, 0]);
      [.14, .07, 0, -.07, -.14].forEach(y => bx(pg, .27, .02, .008, 0x5a5048, [0, y, .018])); });
    bx(lean, .025, .52, .05, 0xb08a4a, [0, .28, .02]);
    bx(open, .6, .05, .16, 0x8a5a30, [0, .025, .14]);
    open.visible = false;
    return { g, set(k) { shut.visible = k < .02; open.visible = k >= .02; open.scale.set(Math.max(.05, k), .5 + .5 * k, 1); } };
  }
  function makeFish(par, p) {                                     // a fish on a flat tray: body, pointed tail, fins, gill line, eye dot (no face)
    const g = mkG(par, p);
    bx(g, 1.0, .04, .46, 0xb8895a, [0, .02, 0]);
    [-1, 1].forEach(s => bx(g, 1.0, .05, .03, 0x8a5a30, [0, .055, s * .23]));
    const f = mkG(g, [-.06, .25, 0]);
    const b = ball(.17, 0x8fb4cc); b.scale.set(1.9, 1, .5); f.add(b);
    const tl = cy(f, 0, .18, .24, 0x5f8aa8, [.39, 0, 0]); tl.rotation.z = PI / 2; tl.scale.z = .25;
    const fin = cy(f, 0, .1, .13, 0x5f8aa8, [.02, .19, 0]); fin.scale.z = .25;
    const gill = bx(f, .018, .2, .012, 0x4a6a84, [-.14, 0, .085]); gill.rotation.z = .15;
    const ey = ball(.028, 0x14202a); ey.position.set(-.22, .035, .085); f.add(ey);
    bx(f, .08, .012, .012, 0x4a6a84, [-.27, -.05, .075]);
    return g;
  }
  function makeMat(par, p, col) {                                 // a small flat square floor mat with a border and two stripes
    const g = mkG(par, p);
    bx(g, .5, .02, .5, 0xf1e2bd, [0, .01, 0]); bx(g, .4, .024, .4, col, [0, .012, 0]);
    [-.1, .1].forEach(z => bx(g, .4, .028, .045, 0xfff6de, [0, .014, z]));
    return g;
  }
  function makeSmallCup(par, p, col) {                            // a small cup with a handle and drink
    const g = mkG(par, p);
    cy(g, .1, .08, .18, col, [0, .09, 0]); cy(g, .085, .085, .012, 0x7a4a20, [0, .182, 0]); bx(g, .04, .1, .03, col, [.12, .09, 0]);
    return g;
  }
  function makeHourglass(par, p) {                                // wooden hourglass: two end boards, two posts, two glass cones, sand running down
    const g = mkG(par, p);
    bx(g, .5, .06, .3, 0x8a5a30, [0, .03, 0]); bx(g, .5, .06, .3, 0x8a5a30, [0, .83, 0]);
    [-1, 1].forEach(s => bx(g, .04, .76, .04, 0x6e4422, [s * .22, .43, 0]));
    const glass = new THREE.MeshBasicMaterial({ color: 0xcfeaff, transparent: true, opacity: .38, depthWrite: false });
    [[.19, .02, .62], [.02, .19, .24]].forEach(([a, b, y]) => { const m = new THREE.Mesh(new THREE.CylinderGeometry(a, b, .37, 20), glass); m.position.y = y; g.add(m); });
    const up = mkG(g, [0, .435, 0]), dn = mkG(g, [0, .065, 0]);
    cy(up, .14, .015, .25, 0xe0a030, [0, .125, 0]); cy(dn, 0, .16, .22, 0xe0a030, [0, .11, 0]);
    const st = bx(g, .015, .36, .015, 0xe0a030, [0, .25, 0]);
    return { g, set(k, t) { up.scale.setScalar(Math.max(.02, 1 - k)); dn.scale.set(.5 + .5 * k, Math.max(.05, k), .5 + .5 * k); st.visible = k < .98; st.scale.x = 1 + .5 * Math.sin(t * 20); } };
  }
  function makeBasket(par, p) {                                   // a woven basket with a hinged lid
    const g = mkG(par, p);
    bx(g, .86, .34, .5, 0xb07a3c, [0, .17, 0]);
    [.08, .19, .3].forEach(y => bx(g, .88, .035, .52, 0x7a4f22, [0, y, 0]));
    [-.28, 0, .28].forEach(x => bx(g, .05, .34, .53, 0xcf9a55, [x, .17, 0]));
    const lid = mkG(g, [0, .36, -.25]);
    bx(lid, .92, .08, .54, 0xc08a48, [0, .03, .26]); bx(lid, .22, .06, .06, 0x6e4422, [0, .1, .4]);
    return { g, set(open) { lid.rotation.x = -1.5 * open; } };
  }

  // ================================================================ HOOK 0-14: close-up on the sunset window, pull out to the heroes and the calendar page "ט׳ באב"; "?"
  function hook(dur) {
    const Wd = mkWorld({}); const Y = room(Wd, { cal: [1.9, 1.4], win: [-2.6, 1.55] });
    Wd.on(t => {
      Y.win.sun.position.y = .22 - .02 * t; Y.cal.rotation.z = .05 * Math.sin(t * 5) * (1 - .6 * P(0, 8, t)); Y.cal.rotation.x = .08 * Math.sin(t * 3.3);
      Y.cork.rotation.z = .25 * Math.sin(t * 6) * (t > 8 ? 1 : 0);
      eyes(Y, t, { smile: -.1, look: [t < 5 ? -.6 : .5, .3], talk: t > 5 ? .4 * talkAmt(t, 61) : 0 }, { smile: -.2, look: [-.6, .2], talk: t > 9 ? .4 * talkAmt(t, 62) : 0 });
    });
    Wd.occ = []; Wd.center = [0, .8]; Wd.qPos = [0, -1.3];
    Wd.cam = cuts([
      [3.5, V(pullOut, [-.35, .85, -1.8], 3.5, [4.8, 5.5], [.3, .5], [5, -4], [41, 42], 41)],
      [4, V(orbitShot, [0, .8, -1.5], 4, [5.4, 5.2], [.45, .5], [-8, 6], [42, 42], 42)],
      [3.5, V(pushIn, [.2, .85, -1.5], 3.5, [5.3, 4.9], [.5, .4], [5, -4], [42, 40], 43, [1.8])],
      [3, V(pullOut, [0, .85, -1.5], 3, [4.9, 5.6], [.4, .6], [-4, 4], [42, 44], 44)]]);
    return Wd;
  }

  // ================================================================ BEAT 1 (14, bad): a winding stroll path with arrows and two trees; the barrier drops across it; cross; tag "טיול"
  function s1(dur) {
    const Wd = mkWorld({}); const Y = room(Wd, { win: [-3.0, 1.3] });
    Y.plate.position.x = .4; Y.jug.position.x = 2.42;           // both heroes side by side on the right, the route takes the left half
    const B = board(Wd, -1.75, .47, 2.7, .88);
    const path = makePath(B); makeTree(B, [-2.75, .03, -1.15]).scale.setScalar(1.8); makeTree(B, [-.65, .03, -1.75]).scale.setScalar(1.8);
    const bar = makeBar(B, [-1.52, 1.5, -1.17], .95); bar.scale.setScalar(1.5); bar.rotation.y = .55;
    const CX = mark3d(Wd, 'cross', .45), SK = shock(Wd, 0xff5a5a);
    const LBL = T2(Wd, .75, 'טיול', REDP, .3);
    Wd.on(t => {
      sunSet(Y, t); path.set(sm(P(.3, 2.4, t)), t);
      const drop = sm(P(2.6, 3.1, t)); bar.position.y = lerp(1.5, .06, drop); bar.visible = t > 2.4; bar.rotation.z = .05 * Math.sin(t * 9) * (t > 3.2 && t < 5 ? 1 : 0);
      const cr = markSet(Wd, CX, [-1.6, 1.5, -1.2], popE(P(3.2, 3.9, t)) * .9, 0);
      SK.set(cr.p, P(3.2, 4.0, t), 1.2);
      LBL.set(Wd.camObj ? belowOf(Wd, cr.p, .31 * cr.s + .2) : [-1.6, 1.15, -1.2], popE(P(3.9, 4.6, t)), 0, 1);
      eyes(Y, t, { smile: t > 3.2 ? -.5 : .4, look: [-.8, -.4], surprise: t > 3.2 && t < 8 ? 1 : 0, talk: t > 5 && t < 12 ? .3 * talkAmt(t, 71) : 0 }, { smile: t > 3.2 ? -.4 : .4, look: [-.6, -.3], surprise: t > 3.2 && t < 8 ? 1 : 0, talk: t > 1 && t < 3 ? .3 * talkAmt(t, 72) : 0 });
    });
    Wd.fixed.push(B); Wd.mustSee = [{ g: B, name: 's1-path-barrier', from: 0, to: 14, minW: .25 }];
    Wd.occ = []; Wd.center = [LT, .8];
    Wd.cam = cuts([
      [4.5, V(orbitShot, [-.1, .25, -1.3], 4.5, [6.35, 6.2], [2.4, 2.3], [-4, 3], [42, 42], 111)],
      [4, V(pushIn, [-.1, .25, -1.3], 4, [6.3, 6.05], [2.3, 2.2], [3, -3], [42, 41], 112, [1.5])],
      [3, V(orbitShot, [-.1, .22, -1.3], 3, [6.15, 6.3], [2.2, 2.35], [-3, 4], [41, 42], 113)],
      [2.5, V(pullOut, [-.1, .25, -1.3], 2.5, [6.2, 6.45], [2.35, 2.5], [3, -2], [42, 42], 114)]]);
    return Wd;
  }

  // ================================================================ BEAT 2 (14, none): the wall clock reaches 12; two closed books slide in; one gets a gold glow and opens; tag "מחצות"
  function s2(dur) {
    const Wd = mkWorld({}); const Y = room(Wd, { win: [-3.1, 1.35] });
    const CL = makeClock(Wd, [3.0, 1.32]);
    const B = board(Wd, 3.15, .5, 1.6, .75);
    const bkA = makeBook(B, [6.5, .03, -1.25], 0x7a2f3a), bkB = makeBook(B, [6.5, .03, -1.25], 0x2f5a46);
    const gl = glow(1.05, .75, 0xffd040, .001, [2.75, .42, -1.5]); B.add(gl);
    const SPK = sparks(Wd, [2.3, 1.15, -1.1], .18);
    const TG = T2(Wd, .85, 'מחצות', BLUEP, .3);
    Wd.on(t => {
      sunSet(Y, t); CL.set(sm(P(.4, 3.6, t)));
      const ka = sm(P(.5, 2.2, t)), kb = sm(P(1.0, 2.7, t));
      bkA.g.position.x = lerp(6.5, 2.75, ka); bkB.g.position.x = lerp(6.5, 3.75, kb);
      bkA.set(sm(P(4.4, 5.6, t))); bkB.set(0);
      const gk = sm(P(3.6, 4.4, t)); gl.material.opacity = Math.max(.001, gk * (.45 + .15 * Math.sin(t * 4))); gl.scale.setScalar(.7 + .3 * gk);
      sparkUp(SPK, t, 4.6, 13);
      TG.set([1.9, 1.5, -1.2], popE(P(3.4, 4.1, t)), 0, 1);
      eyes(Y, t, { smile: .3, look: [.8, t < 4 ? .5 : -.2], talk: t > 5 && t < 12 ? .3 * talkAmt(t, 81) : 0 }, { smile: t > 4.4 ? .8 : .3, look: [.6, t < 4 ? .5 : -.2], talk: t > 1 && t < 3 ? .3 * talkAmt(t, 82) : 0 });
    });
    Wd.fixed.push(CL.g, B); Wd.mustSee = [{ g: CL.g, name: 's2-clock', from: 0, to: 14, minW: .07 }, { g: B, name: 's2-open-book', from: 0, to: 14, minW: .1 }];
    Wd.occ = []; Wd.center = [RT, .8];
    Wd.cam = cam4(.9, .65, 14, 120, [4.5, 4, 3, 2.5]);
    return Wd;
  }

  // ================================================================ BEAT 3 (14, good): the other book opens too; the sun sinks; a dashed arrow from the books to the window; check; tag "עד השקיעה"
  function s3(dur) {
    const Wd = mkWorld({}); const Y = room(Wd, { win: [3.1, 1.55] });
    const B = board(Wd, 3.15, .45, 1.7, .65);
    const bkA = makeBook(B, [2.7, .03, -1.25], 0x7a2f3a), bkB = makeBook(B, [3.7, .03, -1.25], 0x2f5a46);
    const AR = board(Wd, 2.35, 1.3, .85, .7);
    const AW = mkG(AR, [1.99, .93, WZ + .04]); AW.rotation.z = Math.atan2(.55, .52);   // arrow: three separate dashes and a head
    const dashes = [.06, .25, .44].map(x => { const d = flat([[-.055, -.032], [.055, -.032], [.055, .032], [-.055, .032]], 0x8a2b1a); d.position.x = x; AW.add(d); return d; });
    const head = flat([[0, -.13], [.23, 0], [0, .13]], 0x8a2b1a); head.position.x = .55; AW.add(head);
    const CK = mark3d(Wd, 'check', .45), SPK = sparks(Wd, [1.7, 1.7, -1.2], .18);
    const TG = T2(Wd, 1.0, 'עד השקיעה', GREENP, .28);
    Wd.on(t => {
      Y.win.sun.position.y = .22 - .035 * t;
      bkA.set(1); bkB.set(sm(P(.8, 2.2, t)));
      dashes.forEach((d, i) => { d.visible = t > 1.6 + i * .6; }); head.visible = t > 3.4; head.scale.setScalar(1 + .2 * Math.abs(Math.sin(t * 5)));
      const ck = markSet(Wd, CK, [1.9, 1.6, -1.2], popE(P(2.6, 3.3, t)) * .9, 0);
      sparkUp(SPK, t, 2.9, 11);
      TG.set(Wd.camObj ? belowOf(Wd, ck.p, .31 * ck.s + .2) : [1.9, 1.3, -1.2], popE(P(3.4, 4.1, t)), 0, 1);
      eyes(Y, t, { smile: t > 2.6 ? 1 : .3, look: [.8, t > 5 ? .4 : -.1], talk: t > 5 && t < 12 ? .3 * talkAmt(t, 91) : 0 }, { smile: t > 2.6 ? 1 : .3, look: [.6, t > 5 ? .4 : -.1], talk: t > 1 && t < 3 ? .3 * talkAmt(t, 92) : 0 });
    });
    Wd.fixed.push(B, AR); Wd.mustSee = [{ g: B, name: 's3-books', from: 0, to: 14, minW: .1 }, { g: AR, name: 's3-arrow', from: 0, to: 14, minW: .04 }];
    Wd.occ = []; Wd.center = [RT, .8];
    Wd.cam = cam4(.9, .65, 14, 130, [4.5, 4, 3, 2.5]);
    return Wd;
  }

  // ================================================================ BEAT 4 (16, bad): a fish on a flat tray; the barrier drops; the fish slides away; cross; tag "דגים"
  function s4(dur) {
    const Wd = mkWorld({}); const Y = room(Wd, { win: [-3.1, 1.15] });
    const B = board(Wd, -3.1, .445, 1.4, .49);
    const fish = makeFish(B, [-6.5, .03, -1.3]);
    const bar = makeBar(B, [-2.55, 1.5, -.85], .7);
    const CX = mark3d(Wd, 'cross', .45), SK = shock(Wd, 0xff5a5a);
    const LBL = T2(Wd, .8, 'דגים', REDP, .3);
    Wd.on(t => {
      sunSet(Y, t);
      const kf = sm(P(.3, 2.0, t)), back = sm(P(4.0, 6.0, t));
      fish.position.x = lerp(-6.5, -2.9, kf) - .35 * back; fish.rotation.y = .06 * Math.sin(t * 2.5);
      const drop = sm(P(2.8, 3.4, t)); bar.position.y = lerp(1.5, .03, drop); bar.rotation.z = .05 * Math.sin(t * 9) * (t > 3.4 && t < 5 ? 1 : 0);
      Y.plate.rotation.y = t > 3.4 && t < 9 ? .2 * Math.sin(t * 7) * (1 - P(7, 9, t)) : 0;
      const cr = markSet(Wd, CX, [-3.0, 1.1, -1.2], popE(P(3.4, 4.1, t)) * .9, 0);
      SK.set(cr.p, P(3.4, 4.2, t), 1.2);
      LBL.set(Wd.camObj ? belowOf(Wd, cr.p, .31 * cr.s + .2) : [-3.0, .85, -1.2], popE(P(4.1, 4.8, t)), 0, 1);
      eyes(Y, t, { smile: t > 3.4 ? -.5 : .2, look: [-.8, -.2], surprise: t > 3.4 && t < 9 ? 1 : 0, talk: t > 5 && t < 14 ? .3 * talkAmt(t, 101) : 0 }, { smile: t > 3.4 ? -.4 : .2, look: [-.6, -.2], surprise: t > 3.4 && t < 9 ? 1 : 0, talk: t > 1 && t < 3 ? .3 * talkAmt(t, 102) : 0 });
    });
    Wd.fixed.push(B, fish); Wd.mustSee = [{ g: B, name: 's4-fish-barrier', from: 0, to: 16, minW: .1 }];
    Wd.occ = []; Wd.center = [LT, .8];
    Wd.cam = camHi(-.8, .55, 16, 140, [5, 4.5, 3.5, 3], 1.0, 5.6);
    return Wd;
  }

  // ================================================================ BEAT 5 (14, bad): three mats together slide apart into three corners, a cup beside each; cross beside where they were; tag "שלושה יחד"
  function s5(dur) {
    const Wd = mkWorld({}); const Y = room(Wd, { win: [-3.1, 1.1] });
    const B = board(Wd, 3.15, .55, 1.7, .7);
    const FROM = [[2.65, -1.2], [3.17, -1.2], [2.91, -.68]], TO = [[2.45, -2.0], [3.75, -1.85], [3.1, -.4]];
    const mats = [0x2f6ad0, 0x3f9a4a, 0xc0392b].map((col, i) => ({ m: makeMat(B, [FROM[i][0], .03, FROM[i][1]], col), c: makeSmallCup(B, [0, .03, 0], [0xdfe8f4, 0xf4e6b8, 0xf3d3dc][i]) }));
    const CX = mark3d(Wd, 'cross', .45), SK = shock(Wd, 0xff5a5a);
    const LBL = T2(Wd, 1.1, 'שלושה יחד', REDP, .28);
    Wd.on(t => {
      sunSet(Y, t);
      const k = sm(P(3.6, 6.0, t));
      mats.forEach((o, i) => {
        const x = lerp(FROM[i][0], TO[i][0], k), z = lerp(FROM[i][1], TO[i][1], k);
        o.m.position.set(x, .03 + i * .002, z); o.m.rotation.y = .5 * Math.sin(k * PI) + (t < 3.6 ? .04 * Math.sin(t * 5 + i) : 0);
        const ck = popE(P(6.0 + i * .4, 6.6 + i * .4, t)); o.c.visible = ck > .02; o.c.scale.setScalar(Math.max(.001, ck));
        o.c.position.set(x + (i === 1 ? -.38 : .38), .03, z + .05);
      });
      const cr = markSet(Wd, CX, [2.9, 1.15, -1.2], popE(P(2.6, 3.3, t)) * .9, 0);
      SK.set(cr.p, P(2.6, 3.4, t), 1.2);
      LBL.set(Wd.camObj ? belowOf(Wd, cr.p, .31 * cr.s + .2) : [2.9, .85, -1.2], popE(P(3.3, 4.0, t)), 0, 1);
      eyes(Y, t, { smile: t > 6 ? .6 : (t > 2.6 ? -.5 : .2), look: [.8, -.4], surprise: t > 2.6 && t < 5 ? 1 : 0, talk: t > 5 && t < 12 ? .3 * talkAmt(t, 111) : 0 }, { smile: t > 6 ? .6 : (t > 2.6 ? -.4 : .2), look: [.6, -.4], surprise: t > 2.6 && t < 5 ? 1 : 0, talk: t > 1 && t < 3 ? .3 * talkAmt(t, 112) : 0 });
    });
    Wd.fixed.push(B); Wd.mustSee = [{ g: B, name: 's5-three-mats', from: 0, to: 14, minW: .1 }];
    Wd.occ = []; Wd.center = [RT, .8];
    Wd.cam = camHi(RT, .6, 14, 150, [4.5, 4, 3, 2.5], 1.8, 5.6);
    return Wd;
  }

  // ================================================================ BEAT 6 (14, none): clock, the sun touching the window sill, an hourglass emptying; bread and egg go into a closed basket before sunset; tag "קודם השקיעה"
  function s6(dur) {
    const Wd = mkWorld({}); const Y = room(Wd, { win: [-2.9, 1.55] });
    const CL = makeClock(Wd, [2.9, 1.55]);
    const B = board(Wd, -3.0, .6, 1.0, .85);
    const HG = makeHourglass(B, [-3.0, .03, -1.3]);
    const bs = makeBasket(Wd, [2.9, .03, -1.5]);
    const bread = makeBread(Wd, [2.35, .03, -.7]); bread.scale.setScalar(.75);
    const egg = makeEgg(Wd, [3.5, .03, -.7]);
    const TG = T2(Wd, 1.15, 'קודם השקיעה', BLUEP, .28);
    const hop = (g, x0, k) => { g.position.set(lerp(x0, 2.9, k), .03 + .75 * Math.sin(k * PI) + .1 * k, lerp(-.7, -1.5, k)); g.visible = k < .96; };
    Wd.on(t => {
      Y.win.sun.position.y = lerp(.15, -.1, P(0, 12.5, t));
      CL.set(sm(P(.3, 11, t))); HG.set(P(.5, 12, t), t);
      hop(bread, 2.35, sm(P(2.2, 3.8, t))); hop(egg.g, 3.5, sm(P(3.6, 5.2, t)));
      bs.set(1 - sm(P(5.5, 6.6, t)));
      bs.g.rotation.z = .05 * Math.sin(t * 14) * (t > 6.6 && t < 7.4 ? 1 : 0);
      TG.set([-1.6, 1.7, -1.2], popE(P(3.0, 3.8, t)), 0, 1);
      eyes(Y, t, { smile: t > 6.6 ? 1 : .2, look: [t < 7 ? .8 : -.8, .1], talk: t > 5 && t < 12 ? .3 * talkAmt(t, 121) : 0 }, { smile: t > 6.6 ? 1 : .2, look: [t < 7 ? .6 : -.8, .1], talk: t > 1 && t < 3 ? .3 * talkAmt(t, 122) : 0 });
    });
    Wd.fixed.push(B, Y.win.g, CL.g, bs.g); Wd.mustSee = [{ g: B, name: 's6-hourglass', from: 0, to: 14, minW: .06 }, { g: Y.win.g, name: 's6-window-sun', from: 0, to: 14, minW: .06 }];
    Wd.occ = []; Wd.center = [0, .8];
    Wd.cam = cuts([
      [4.5, V(orbitShot, [0, .65, -1.4], 4.5, [6.0, 5.8], [.5, .45], [-4, 4], [42, 42], 161)],
      [4, V(pushIn, [0, .65, -1.4], 4, [5.9, 5.6], [.45, .4], [4, -4], [42, 41], 162, [1.5])],
      [3, V(orbitShot, [0, .6, -1.4], 3, [5.7, 5.9], [.4, .45], [-4, 4], [41, 42], 163)],
      [2.5, V(pullOut, [0, .65, -1.4], 2.5, [5.8, 6.2], [.45, .55], [4, -3], [42, 42], 164)]]);
    return Wd;
  }

  // ================================================================ ANSWER (20): heroes smiling on the cloth (on a low riser), sunset window and calendar behind; the closed basket and an open book at the sides; no cross
  function answer(dur) {
    const Wd = mkWorld({}); const Y = room(Wd, { y: .85, hx: 2.0, riser: true, cal: [2.7, 2.1], win: [-3.1, 2.45] });
    const L = .88;
    const bs = makeBasket(Wd, [-3.1, L, -1.2]); bs.set(0);
    const bk = makeBook(Wd, [3.15, L, -1.2], 0x7a2f3a); bk.set(1);
    Wd.on(t => {
      Y.win.sun.position.y = .18 - .018 * t;
      eyes(Y, t, { smile: 1, look: [.2, .2], talk: .4 * talkAmt(t, 3) }, { smile: 1, look: [-.2, .2], talk: .3 * talkAmt(t, 4) });
    });
    Wd.occ = []; Wd.center = [0, 1.3]; Wd.ansD = 6.4;
    Wd.camAns = cuts([[dur, HH(crane([0, 1.6, -1.0], { dur: dur, dist0: 5.2, dist1: 4.8, h0: .9, h1: 1.6, a0: 8, a1: -6, fov0: 42, fov1: 42, ease: 'out' }), 25)]]);
    return Wd;
  }

  return { hook, scenes: [s1, s2, s3, s4, s5, s6], answer };
};

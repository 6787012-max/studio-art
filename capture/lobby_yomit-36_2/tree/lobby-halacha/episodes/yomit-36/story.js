// yomit-36 story: leather shoes and greeting on Tisha BeAv. Storyboard A in storyboards_v37.md (09/12/2026). Built from yomit-35.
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
  // ================================================================ yomit-36 : constants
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
    const pBase = box(.94, .05, .36, 0x8a5a30); pBase.position.y = .025; plateH.add(pBase);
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

  // ---------------------------------------------------------------- yomit-36 props (no faces)
  const bx = (par, w, h, d, col, p) => { const m = box(w, h, d, col); m.position.set(p[0], p[1], p[2]); par.add(m); return m; };
  const cy = (par, r0, r1, h, col, p) => { const m = cyl(r0, r1, h, col); m.position.set(p[0], p[1], p[2]); par.add(m); return m; };
  const flat = (pts, col) => {
    const sh = new THREE.Shape(); pts.forEach(([x, y], i) => i ? sh.lineTo(x, y) : sh.moveTo(x, y));
    return new THREE.Mesh(new THREE.ShapeGeometry(sh), new THREE.MeshBasicMaterial({ color: col, side: THREE.DoubleSide }));
  };
  // EMPTY shoes seen from the SIDE: extruded side profiles with an ink line, toe to the left
  const toonOf = col => box(.01, .01, .01, col).material;
  const prof = (par, draw, depth, col, z) => {
    const sh = new THREE.Shape(); draw(sh);
    const geo = new THREE.ExtrudeGeometry(sh, { depth, bevelEnabled: false, curveSegments: 16 });
    const m = new THREE.Mesh(geo, toonOf(col)); m.position.z = z - depth / 2; par.add(m);
    const pts = sh.getPoints(16).map(q => new THREE.Vector3(q.x, q.y, z + depth / 2 + .004));
    const path = new THREE.CurvePath(); for (let i = 0; i < pts.length; i++) { const a = pts[i], b = pts[(i + 1) % pts.length]; if (a.distanceTo(b) > 1e-4) path.add(new THREE.LineCurve3(a, b)); }
    par.add(new THREE.Mesh(new THREE.TubeGeometry(path, 180, .011, 6, true), new THREE.MeshBasicMaterial({ color: 0x1c120c })));
    return m;
  };
  const stroke = (par, a, b, col, th, z) => {
    const m = new THREE.Mesh(new THREE.PlaneGeometry(Math.hypot(b[0] - a[0], b[1] - a[1]), th), new THREE.MeshBasicMaterial({ color: col, side: THREE.DoubleSide }));
    m.position.set((a[0] + b[0]) / 2, (a[1] + b[1]) / 2, z); m.rotation.z = Math.atan2(b[1] - a[1], b[0] - a[0]); par.add(m); return m;
  };
  function makeShoe(par, p, col, dark, shiny, noSole) {
    const g = mkG(par, p);
    // dark inside of the open collar
    prof(g, q => { q.moveTo(.05, .43); q.quadraticCurveTo(.24, .51, .44, .46); q.lineTo(.4, .3); q.lineTo(.12, .3); q.lineTo(.05, .43); }, .16, 0x140c08, -.03);
    // upper: rounded toe, low vamp, high heel counter, dipping collar
    prof(g, q => { q.moveTo(-.52, .07); q.bezierCurveTo(-.6, .2, -.48, .26, -.32, .25); q.quadraticCurveTo(-.14, .25, .05, .43);
      q.quadraticCurveTo(.23, .27, .44, .46); q.quadraticCurveTo(.54, .4, .5, .07); q.lineTo(-.52, .07); }, .24, col, 0);
    if (!noSole) {                                                // flat thin sole and a low heel
      prof(g, q => { q.moveTo(-.55, .025); q.lineTo(.52, .025); q.lineTo(.52, .075); q.lineTo(-.52, .075); q.quadraticCurveTo(-.58, .055, -.55, .025); }, .27, dark, 0);
      prof(g, q => { q.moveTo(.22, 0); q.lineTo(.52, 0); q.lineTo(.52, .025); q.lineTo(.22, .025); q.lineTo(.22, 0); }, .27, 0x2a1a10, 0);
    }
    const z = .14;
    [0, 1, 2].forEach(i => { const x = -.17 + i * .072, y = .24 + i * .056;      // laces as small X strokes
      stroke(g, [x - .035, y - .03], [x + .045, y + .015], 0xfff4dc, .018, z + i * .001); stroke(g, [x + .005, y + .04], [x + .005, y - .045], 0xfff4dc, .018, z + .004 + i * .001); });
    stroke(g, [-.34, .08], [-.31, .245], 0x2a1a10, .012, z);       // toe cap seam
    stroke(g, [.3, .08], [.36, .36], 0x2a1a10, .012, z);           // heel counter seam
    if (shiny) { stroke(g, [-.5, .15], [-.42, .205], 0xffffff, .03, z); stroke(g, [-.12, .14], [.18, .15], 0xffffff, .022, z); }
    return g;
  }
  function makeSlipper(par, p) {                                  // a soft cloth slipper from the side: thin sole, rounded cloth front, open back
    const g = mkG(par, p);
    prof(g, q => { q.moveTo(-.04, .08); q.quadraticCurveTo(.2, .2, .46, .17); q.lineTo(.47, .07); q.lineTo(-.04, .08); }, .2, 0x5f86a8, -.02);
    prof(g, q => { q.moveTo(-.47, .07); q.bezierCurveTo(-.55, .24, -.28, .36, .06, .27); q.quadraticCurveTo(.02, .15, .14, .07); q.lineTo(-.47, .07); }, .26, 0x9fc8ea, 0);
    prof(g, q => { q.moveTo(-.49, 0); q.lineTo(.47, 0); q.lineTo(.48, .07); q.lineTo(-.48, .07); q.lineTo(-.49, 0); }, .28, 0xe8dcc0, 0);
    stroke(g, [.055, .25], [.125, .09], 0xffffff, .035, .145);
    [-.34, -.22, -.1].forEach(x => stroke(g, [x, .12], [x + .05, .13], 0xffffff, .016, .145));
    return g;
  }
  function makeShoeBox(par, p) {                                  // an open shoe box: floor, four walls, the lid leaning back
    const g = mkG(par, p);
    bx(g, .66, .04, .46, 0xb98a4a, [0, .02, 0]);
    [-1, 1].forEach(s => { bx(g, .04, .26, .46, 0xd2a25e, [s * .33, .15, 0]); bx(g, .7, .26, .04, 0xd2a25e, [0, .15, s * .23]); });
    bx(g, .72, .05, .05, 0x8a5a30, [0, .29, .23]);
    const lid = mkG(g, [0, .28, -.28]); lid.rotation.x = -.25;
    bx(lid, .74, .4, .04, 0xc08a48, [0, .2, 0]); bx(lid, .4, .1, .012, 0xfff6de, [0, .22, .027]);
    return g;
  }
  // a flat speech bubble (no face): outline, fill and tail drawn on one plane; every word is its own plane
  function makeBubble(par, p, w, h, words, bg, line, tail) {
    const g = mkG(par, p);
    const m = texPlane(w, h, (c, W2, H) => {
      c.fillStyle = bg; c.strokeStyle = line; c.lineWidth = H * .05; c.lineJoin = 'round';
      c.beginPath(); c.roundRect(W2 * .04, H * .05, W2 * .92, H * .68, H * .25); c.fill(); c.stroke();
      const tx = tail > 0 ? .72 : .28;
      c.beginPath(); c.moveTo(W2 * (tx - .08), H * .71); c.lineTo(W2 * (tx + .07 * tail), H * .96); c.lineTo(W2 * (tx + .08), H * .71); c.fill();
      c.beginPath(); c.moveTo(W2 * (tx - .08), H * .73); c.lineTo(W2 * (tx + .07 * tail), H * .96); c.lineTo(W2 * (tx + .08), H * .73); c.stroke();
    }, { cw: 512 });
    g.add(m);
    const n = words.length, ww = w * (n > 1 ? .4 : .66);          // right-to-left
    words.forEach((s, i) => textPl(g, ww, h * .44, s, '#2b2b2b', [n > 1 ? (i ? -.21 : .21) * w : 0, h * .11, .012 + i * .001]));
    return g;
  }
  function crossTag(Wd, CX, SK, LBL, t, a, at) {                  // cross pops at "a", the tag under it
    const cr = markSet(Wd, CX, at, popE(P(a, a + .7, t)) * .9, 0);
    if (SK) SK.set(cr.p, P(a, a + .8, t), 1.2);
    if (LBL) LBL.set(Wd.camObj ? belowOf(Wd, cr.p, .31 * cr.s + .2) : [at[0], at[1] - .3, at[2]], popE(P(a + .7, a + 1.4, t)), 0, 1);
    return cr;
  }
  const SH = [0x8a4a1e, 0x4f2a10];

  // ================================================================ HOOK 0-14: close-up on the calendar page, pull out to the heroes; a small bubble with "?"
  function hook(dur) {
    const Wd = mkWorld({}); const Y = room(Wd, { cal: [1.9, 1.4], win: [-2.6, 1.55] });
    const Q = makeBubble(Wd, [0, 1.25, -1.5], .66, .54, ['?'], '#ffffff', '#2f6ad0', -1);
    Wd.on(t => {
      sunSet(Y, t); Y.cal.rotation.z = .05 * Math.sin(t * 5) * (1 - .6 * P(0, 8, t)); Y.cal.rotation.x = .08 * Math.sin(t * 3.3);
      const k = popE(P(4, 4.8, t)); Q.visible = k > .01; Q.scale.setScalar(Math.max(.001, k * (1 + .06 * Math.sin(t * 4))));
      Y.cork.rotation.z = .25 * Math.sin(t * 6) * (t > 8 ? 1 : 0);
      eyes(Y, t, { smile: -.1, look: [t < 5 ? .8 : .5, .3], talk: t > 5 ? .4 * talkAmt(t, 61) : 0 }, { smile: -.2, look: [-.6, .2], talk: t > 9 ? .4 * talkAmt(t, 62) : 0 });
    });
    Wd.fixed.push(Q); Wd.occ = []; Wd.center = [0, .8]; Wd.noQ = true;      // only the small bubble: the big "?" covered the calendar
    Wd.cam = cuts([
      [3.5, V(pullOut, [.15, .6, -1.55], 3.5, [5.2, 5.6], [.45, .55], [3, -3], [42, 42], 41)],
      [4, V(orbitShot, [0, .48, -1.5], 4, [5.8, 5.6], [.6, .65], [-6, 5], [42, 42], 42)],
      [3.5, V(pushIn, [.15, .5, -1.5], 3.5, [5.7, 5.4], [.65, .55], [4, -4], [42, 41], 43, [1.8])],
      [3, V(pullOut, [0, .5, -1.5], 3, [5.4, 5.9], [.55, .75], [-4, 4], [42, 43], 44)]]);
    return Wd;
  }

  // ================================================================ BEAT 1 (14, bad): a pair of shiny leather shoes; barrier drops in front; cross; tag "עור"
  function s1(dur) {
    const Wd = mkWorld({}); const Y = room(Wd, { win: [-3.1, 1.3] });
    Y.plate.position.x = .55; Y.jug.position.x = 2.55;
    const B = board(Wd, -1.7, .45, 2.75, .6);
    const a = makeShoe(B, [-6.5, .03, -1.45], SH[0], SH[1], true), b = makeShoe(B, [-6.5, .03, -1.45], SH[0], SH[1], true);
    a.scale.setScalar(1.2); b.scale.setScalar(1.2);
    const bar = makeBar(B, [-1.7, 1.5, -.65], 1.2);
    const CX = mark3d(Wd, 'cross', .45), SK = shock(Wd, 0xff5a5a), LBL = T2(Wd, .7, 'עור', REDP, .3);
    Wd.on(t => {
      sunSet(Y, t);
      const k = sm(P(.2, 1.8, t)); a.position.x = lerp(-6.5, -2.4, k); b.position.x = lerp(-5.2, -1.05, k);
      b.rotation.y = .07 * Math.sin(t * 2.5); a.rotation.y = -.06 * Math.sin(t * 2.2);
      const d = sm(P(2.4, 3.0, t)); bar.position.y = lerp(1.5, .03, d); bar.visible = t > 2.2; bar.rotation.z = .05 * Math.sin(t * 9) * (t > 3 && t < 5 ? 1 : 0);
      crossTag(Wd, CX, SK, LBL, t, 3.0, [-1.8, 1.4, -1.2]);
      eyes(Y, t, { smile: t > 3 ? -.5 : .3, look: [-.8, -.3], surprise: t > 3 && t < 8 ? 1 : 0, talk: t > 5 && t < 12 ? .3 * talkAmt(t, 71) : 0 }, { smile: t > 3 ? -.4 : .3, look: [-.7, -.3], surprise: t > 3 && t < 8 ? 1 : 0, talk: t > 1 && t < 3 ? .3 * talkAmt(t, 72) : 0 });
    });
    Wd.fixed.push(B); Wd.mustSee = [{ g: B, name: 's1-shoes-barrier', from: 0, to: 14, minW: .1 }];
    Wd.occ = []; Wd.center = [LT, .8];
    Wd.cam = camHi(-.2, .5, 14, 110, [4.5, 4, 3, 2.5], 1.1, 5.6);
    return Wd;
  }

  // ================================================================ BEAT 2 (14, bad): a canvas shoe; a thin brown leather layer slides over and coats it; barrier; cross; tag "ציפוי"
  function s2(dur) {
    const Wd = mkWorld({}); const Y = room(Wd, { win: [.85, 1.35] });
    Y.plate.position.x = -2.65; Y.jug.position.x = -.5;
    const B = board(Wd, 1.85, .52, 2.3, .8);
    const sh = mkG(B, [1.85, .03, -1.35]); sh.scale.setScalar(1.8);
    makeShoe(sh, [0, 0, 0], 0xe4dcc4, 0xf6f2e6, false);
    const coat = makeShoe(sh, [0, 0, .012], SH[0], SH[1], true, true);   // the same side profile in leather
    const bar = makeBar(B, [1.85, 1.6, -.65], 1.2);
    const CX = mark3d(Wd, 'cross', .45), SK = shock(Wd, 0xff5a5a), LBL = T2(Wd, .8, 'ציפוי', REDP, .3);
    Wd.on(t => {
      sunSet(Y, t); sh.rotation.y = .08 * Math.sin(t * 1.8);
      const k = sm(P(1.6, 3.8, t)); coat.position.y = lerp(.45, 0, k); coat.position.x = lerp(.3, 0, k); coat.visible = t > .8;
      const d = sm(P(3.6, 4.2, t)); bar.position.y = lerp(1.6, .03, d); bar.visible = t > 3.4; bar.rotation.z = .05 * Math.sin(t * 9) * (t > 4.2 && t < 6 ? 1 : 0);
      crossTag(Wd, CX, SK, LBL, t, 3.9, [.8, 1.6, -1.2]);
      eyes(Y, t, { smile: t > 3.9 ? -.5 : .2, look: [.8, -.3], surprise: t > 3.9 && t < 8 ? 1 : 0, talk: t > 5 && t < 12 ? .3 * talkAmt(t, 81) : 0 }, { smile: t > 3.9 ? -.4 : .2, look: [.7, -.3], surprise: t > 3.9 && t < 8 ? 1 : 0, talk: t > 1 && t < 3 ? .3 * talkAmt(t, 82) : 0 });
    });
    Wd.fixed.push(B); Wd.mustSee = [{ g: B, name: 's2-coated-shoe', from: 0, to: 14, minW: .1 }];
    Wd.occ = []; Wd.center = [RT, .8];
    Wd.cam = camHi(.1, .55, 14, 120, [4.5, 4, 3, 2.5], 1.25, 5.6);
    return Wd;
  }

  // ================================================================ BEAT 3 (14, none): a tiny leather shoe beside a big one; the tiny one goes into the open box, a cloth slipper slides out; tag "גם קטן"
  function s3(dur) {
    const Wd = mkWorld({}); const Y = room(Wd, { win: [-3.0, 1.45] });
    Y.plate.position.x = .4; Y.jug.position.x = 2.42;
    const B = board(Wd, -1.75, .5, 2.7, .85);
    const big = makeShoe(B, [-2.45, .03, -1.6], SH[0], SH[1], true); big.scale.setScalar(1.3);
    const tiny = makeShoe(B, [-2.45, .03, -.75], SH[0], SH[1], true);
    const bxs = makeShoeBox(B, [-1.15, .03, -1.15]); bxs.scale.setScalar(1.15);
    const slip = makeSlipper(B, [-1.15, .2, -1.15]); slip.scale.setScalar(1.15);
    const TG = T2(Wd, .9, 'גם קטן', BLUEP, .3);
    Wd.on(t => {
      sunSet(Y, t); big.rotation.y = .08 * Math.sin(t * 2);
      const k = sm(P(2.6, 4.6, t));
      tiny.position.set(lerp(-2.45, -1.15, k), .03 + .65 * Math.sin(k * PI) + .08 * k, lerp(-.75, -1.15, k));
      tiny.scale.setScalar(.55 + (k < .02 ? .04 * Math.sin(t * 6) : 0)); tiny.visible = k < .97;
      const o = sm(P(5.2, 7.0, t)); slip.visible = o > .02;
      slip.position.set(lerp(-1.15, -1.8, o), .03 + .5 * Math.sin(o * PI) + .15 * (1 - o), lerp(-1.15, -.5, o));
      slip.rotation.y = .1 * Math.sin(t * 3) * o;
      bxs.rotation.y = .06 * Math.sin(t * 8) * (t > 4.6 && t < 5.4 ? 1 : 0);
      TG.set([-2.0, 1.4, -1.2], popE(P(2.0, 2.8, t)), .03 * Math.sin(t * 3), 1);
      eyes(Y, t, { smile: t > 7 ? 1 : .3, look: [-.8, -.4], talk: t > 5 && t < 12 ? .3 * talkAmt(t, 91) : 0 }, { smile: t > 7 ? .9 : .3, look: [-.7, -.3], talk: t > 1 && t < 3 ? .3 * talkAmt(t, 92) : 0 });
    });
    Wd.fixed.push(B); Wd.mustSee = [{ g: B, name: 's3-tiny-shoe-box', from: 0, to: 14, minW: .25 }];
    Wd.occ = []; Wd.center = [LT, .8];
    Wd.cam = cuts([
      [4.5, V(orbitShot, [-.1, .35, -1.3], 4.5, [6.35, 6.2], [1.9, 1.8], [-4, 3], [42, 42], 131)],
      [4, V(pushIn, [-.1, .35, -1.3], 4, [6.3, 6.05], [1.8, 1.7], [3, -3], [42, 41], 132, [1.5])],
      [3, V(orbitShot, [-.1, .32, -1.3], 3, [6.15, 6.3], [1.7, 1.85], [-3, 4], [41, 42], 133)],
      [2.5, V(pullOut, [-.1, .35, -1.3], 2.5, [6.2, 6.45], [1.85, 2.0], [3, -2], [42, 42], 134)]]);
    return Wd;
  }

  // ================================================================ BEAT 4 (16, bad): speech bubble "שלום", barrier drops, cross; later a second bubble "בוקר טוב"
  function s4(dur) {
    const Wd = mkWorld({}); const Y = room(Wd, { win: [-3.3, 1.9] });
    Y.plate.position.x = .5; Y.jug.position.x = 2.5;
    const B = board(Wd, -1.7, .85, 2.62, 1.55);
    const b1 = makeBubble(B, [-1.25, 1.25, -1.4], 1.2, .8, ['שלום'], '#ffffff', '#2f6ad0', 1);
    const b2 = makeBubble(B, [-2.2, .68, -1.3], 1.25, .64, ['בוקר', 'טוב'], '#fff6d8', '#c98a1a', 1);
    const bar = makeBar(B, [-1.45, 1.6, -.7], 1.5);
    const CX = mark3d(Wd, 'cross', .45), SK = shock(Wd, 0xff5a5a);
    Wd.on(t => {
      sunSet(Y, t);
      const k1 = popE(P(.4, 1.2, t)); b1.visible = k1 > .01; b1.scale.setScalar(Math.max(.001, k1 * (1 + .04 * Math.sin(t * 4))));
      const k2 = popE(P(7.0, 7.8, t)); b2.visible = k2 > .01; b2.scale.setScalar(Math.max(.001, k2 * (1 + .04 * Math.sin(t * 4 + 2))));
      const d = sm(P(2.4, 3.0, t)); bar.position.y = lerp(1.6, .03, d); bar.visible = t > 2.2;
      bar.rotation.z = .05 * Math.sin(t * 9) * ((t > 3 && t < 5) || (t > 8 && t < 9.5) ? 1 : 0);
      crossTag(Wd, CX, SK, null, t, 3.0, [-2.5, 1.45, -1.2]);
      eyes(Y, t, { smile: t > 3 ? -.5 : .3, look: [-.8, .2], surprise: t > 3 && t < 10 ? 1 : 0, talk: t > 10 && t < 14 ? .3 * talkAmt(t, 101) : 0 }, { smile: t > 3 ? -.4 : .3, look: [-.7, .2], surprise: t > 3 && t < 10 ? 1 : 0, talk: t > 1 && t < 3 ? .3 * talkAmt(t, 102) : 0 });
    });
    Wd.fixed.push(B); Wd.mustSee = [{ g: B, name: 's4-bubbles-barrier', from: 0, to: 16, minW: .25 }];
    Wd.occ = []; Wd.center = [LT, .8];
    Wd.cam = cuts([
      [5, V(orbitShot, [-.05, .75, -1.3], 5, [6.3, 6.15], [.6, .55], [-4, 3], [42, 42], 141)],
      [4.5, V(pushIn, [-.1, .75, -1.3], 4.5, [6.2, 5.95], [.55, .5], [3, -3], [42, 41], 142, [1.5])],
      [3.5, V(orbitShot, [-.05, .72, -1.3], 3.5, [6.05, 6.25], [.5, .6], [-3, 4], [41, 42], 143)],
      [3, V(pullOut, [-.05, .75, -1.3], 3, [6.1, 6.45], [.6, .75], [3, -2], [42, 42], 144)]]);
    return Wd;
  }

  // ================================================================ BEAT 5 (14, good): the jug tilts forward and back twice (a nod); curved arrow beside it; check; tag "נענוע"
  function s5(dur) {
    const Wd = mkWorld({}); const Y = room(Wd, { win: [-3.1, 1.4] });
    const B = board(Wd, 2.5, .8, .75, 1.0);
    const AR = mkG(B, [2.38, .72, -1.2]);                        // a curved two-headed arrow made of dots
    const dots = [];
    for (let i = 0; i < 9; i++) { const a = -1.0 + i * .25; const d = flat([[-.04, -.04], [.04, -.04], [.04, .04], [-.04, .04]], 0x1f7a2f); d.position.set(.34 * Math.cos(a), .38 * Math.sin(a), 0); d.rotation.z = a; AR.add(d); dots.push(d); }
    const h1 = flat([[-.11, 0], [.11, 0], [0, .17]], 0x1f7a2f); h1.position.set(.34 * Math.cos(1.15), .38 * Math.sin(1.15), 0); h1.rotation.z = 1.15; AR.add(h1);
    const h2 = flat([[-.11, 0], [.11, 0], [0, -.17]], 0x1f7a2f); h2.position.set(.34 * Math.cos(-1.15), .38 * Math.sin(-1.15), 0); h2.rotation.z = -1.15; AR.add(h2);
    const CK = mark3d(Wd, 'check', .45);
    const TG = T2(Wd, .85, 'נענוע', GREENP, .3);
    const nod = (t, a) => { const u = P(a, a + 3.2, t); return u > 0 && u < 1 ? .32 * Math.pow(Math.sin(u * 2 * PI), 2) : 0; };
    Wd.on(t => {
      sunSet(Y, t);
      const n = nod(t, 1.4) + nod(t, 8.0); Y.jug.rotation.x = n;
      dots.forEach((d, i) => d.scale.setScalar(1 + .35 * Math.max(0, Math.sin(t * 6 - i * .6))));
      h1.scale.setScalar(1 + .2 * Math.abs(Math.sin(t * 4))); h2.scale.setScalar(1 + .2 * Math.abs(Math.cos(t * 4)));
      AR.visible = t > .8;
      const ck = markSet(Wd, CK, [2.6, 1.55, -1.2], popE(P(2.6, 3.3, t)) * .9, 0);
      TG.set(Wd.camObj ? belowOf(Wd, ck.p, .31 * ck.s + .2) : [2.6, 1.25, -1.2], popE(P(3.4, 4.1, t)), 0, 1);
      eyes(Y, t, { smile: t > 2.6 ? 1 : .4, look: [.8, -.1], talk: t > 5 && t < 8 ? .3 * talkAmt(t, 111) : 0 }, { smile: 1, look: [-.5, -n * 2], talk: 0 });
    });
    Wd.fixed.push(B); Wd.mustSee = [{ g: B, name: 's5-nod-arrow', from: 0, to: 14, minW: .06 }];
    Wd.occ = []; Wd.center = [RT, .8];
    Wd.cam = cam4(.6, .7, 14, 150, [4.5, 4, 3, 2.5]);
    return Wd;
  }

  // ================================================================ BEAT 6 (14, none): a big bubble arrives from the side; the plate answers with a small pale bubble; the wall volume meter drops low; tag "בשקט"
  function s6(dur) {
    const Wd = mkWorld({}); const Y = room(Wd, { win: [-3.1, 1.55] });
    const BB = board(Wd, -2.5, 1.0, 1.2, .9);
    const big = makeBubble(BB, [-2.9, 1.0, -1.35], 1.15, .84, ['שלום'], '#ffffff', '#2f6ad0', 1);
    const SB = board(Wd, 0, 1.05, .8, .55);
    const small = makeBubble(SB, [0, 1.05, -1.4], .66, .46, ['שלום'], '#e9eef2', '#9aa8b4', -1);
    const MT = board(Wd, 2.75, 1.1, .6, 1.3);
    const mz = WZ + .03;
    bx(MT, .42, 1.14, .02, 0x3a3440, [2.75, 1.1, mz]);
    const cols = [0x3fc04a, 0x6fd04a, 0xd8d83a, 0xf0a030, 0xe0502a, 0xd02a2a];
    const bars = cols.map((c, i) => bx(MT, .3, .13, .02, c, [2.75, .66 + i * .176, mz + .025]));
    const ptr = flat([[0, 0], [.16, .1], [.16, -.1]], 0x2b2b2b); ptr.position.set(3.0, 1.54, mz + .05); MT.add(ptr);
    const TG = T2(Wd, .85, 'בשקט', BLUEP, .3);
    Wd.on(t => {
      sunSet(Y, t);
      const k = sm(P(.3, 2.0, t)); big.position.x = lerp(-2.9, -2.4, k); big.scale.setScalar(Math.max(.001, popE(P(.3, 1.2, t))) * (1 + .04 * Math.sin(t * 5))); big.visible = t > .35;
      const s = popE(P(3.6, 4.4, t)); small.visible = s > .01; small.scale.setScalar(Math.max(.001, s * (1 + .03 * Math.sin(t * 3))));
      const lv = lerp(5.6, 1.6, sm(P(3.0, 5.5, t))) + .35 * Math.sin(t * 7);
      bars.forEach((b, i) => { b.visible = i < lv; });
      ptr.position.y = .66 + clamp(lv - 1, 0, 5) * .176;
      TG.set([1.9, 1.75, -1.2], popE(P(4.6, 5.4, t)), 0, 1);
      eyes(Y, t, { smile: .1, look: [t < 3.5 ? -.8 : .3, .3], talk: t > 4 && t < 12 ? .25 * talkAmt(t, 121) : 0 }, { smile: .1, look: [t < 3.5 ? -.8 : .7, .3], talk: 0 });
    });
    Wd.fixed.push(BB, SB, MT); Wd.mustSee = [{ g: MT, name: 's6-volume-meter', from: 0, to: 14, minW: .05 }, { g: SB, name: 's6-small-bubble', from: 0, to: 14, minW: .08 }];
    Wd.occ = []; Wd.center = [0, .8];
    Wd.cam = cuts([
      [4.5, V(orbitShot, [0, .75, -1.4], 4.5, [6.0, 5.8], [.5, .45], [-4, 4], [42, 42], 161)],
      [4, V(pushIn, [0, .75, -1.4], 4, [5.9, 5.6], [.45, .4], [4, -4], [42, 41], 162, [1.5])],
      [3, V(orbitShot, [0, .72, -1.4], 3, [5.7, 5.9], [.4, .45], [-4, 4], [41, 42], 163)],
      [2.5, V(pullOut, [0, .75, -1.4], 2.5, [5.8, 6.2], [.45, .55], [4, -3], [42, 42], 164)]]);
    return Wd;
  }

  // ================================================================ ANSWER (20): heroes smiling, cloth slippers on the cloth, calendar page; no cross
  function answer(dur) {
    const Wd = mkWorld({}); const Y = room(Wd, { y: .85, hx: 2.0, riser: true, cal: [2.7, 2.1], win: [-3.1, 2.45] });
    const L = .88;
    const a = makeSlipper(Wd, [-3.25, L, -1.0]), b = makeSlipper(Wd, [3.25, L, -1.0]);
    a.scale.setScalar(1.1); b.scale.set(-1.1, 1.1, 1.1);
    Wd.on(t => {
      Y.win.sun.position.y = .18 - .018 * t;
      a.rotation.y = .12 * Math.sin(t * 1.7); b.rotation.y = -.12 * Math.sin(t * 1.4);
      Y.jug.rotation.x = .1 * Math.pow(Math.sin(t * 1.5), 2);
      eyes(Y, t, { smile: 1, look: [.2, .2], talk: .4 * talkAmt(t, 3) }, { smile: 1, look: [-.2, .2], talk: .3 * talkAmt(t, 4) });
    });
    Wd.occ = []; Wd.center = [0, 1.3]; Wd.ansD = 6.4;
    Wd.camAns = cuts([[dur, HH(crane([0, 1.6, -1.0], { dur: dur, dist0: 5.2, dist1: 4.8, h0: .9, h1: 1.6, a0: 8, a1: -6, fov0: 42, fov1: 42, ease: 'out' }), 25)]]);
    return Wd;
  }

  return { hook, scenes: [s1, s2, s3, s4, s5, s6], answer };
};

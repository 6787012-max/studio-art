// yomit-40 story: sitting on the ground on Tisha BeAv. Storyboard A in storyboards_v41.md (13/12/2026). Built from yomit-39.
// NO people. Heroes: a flat dark-blue floor CUSHION and a low wooden FOOTSTOOL BLOCK (no legs), side by side. Function of local time only.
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

  // ---------------------------------------------------------------- yomit-40 constants, heroes, small helpers
  const WZ = -2.285;                          // wall plates sit 0.015 in front of the wall face (-2.3)
  const CUX = -.75, STX = .55, ZH = -1.25;    // cushion x, footstool x (side by side), hero depth
  const CLR_FLOOR = 0xa9784a, WALLC = 0xeed9b5;
  const GREYP = ['#eceef0', '#3a3f46', '#7b838c'];
  const GREENP = ['#e4f8e6', '#1f6a2a', '#3f9a4a'];
  const BLUEP = ['#dbe9ff', '#14408f', '#2f6ad0'];
  const DIM = 0x8a8f96, GREENC = 0x3f9a4a, GOLDC = 0xe8a020;
  const eyes = (Y, t, a, b) => { F(Y.cuF, t, a); F(Y.stF, t, b); };
  function segBox(par, a, b, th, col) {       // one straight piece of a flat line from point a to point b
    const dx = b[0] - a[0], dy = b[1] - a[1], len = Math.hypot(dx, dy);
    const m = bx(par, len, th, .02, col, [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2, 0]); m.rotation.z = Math.atan2(dy, dx); return m;
  }
  function waveMesh(par, x0, y0, len, amp, th, col, cycles, z) {   // a flat wavy stroke; own material so it can fade
    const top = [], bot = [];
    for (let i = 0; i <= 30; i++) { const u = i / 30, x = x0 + len * u, y = y0 + amp * Math.sin(u * 2 * PI * cycles);
      top.push([x, y + th / 2]); bot.push([x, y - th / 2]); }
    const m = flat(top.concat(bot.reverse()), col); m.material.transparent = true; m.position.z = z || 0; par.add(m); return m;
  }
  const fl = (par, pts, col, z) => { const m = flat(pts, col); m.position.z = z; par.add(m); return m; };
  const dsc = (par, r, col, p) => disc(par, r, col, p);

  // an icon group: local origin = centre of its wall plate, sitting on the wall; the plate (wall material) is the FIRST child
  function iconG(Wd, cx, cy, s, pw, ph) {
    const g = new THREE.Group(); g.position.set(cx, cy, WZ); g.scale.setScalar(s || 1); Wd.add(g);
    if (pw) { const m = new THREE.Mesh(new THREE.PlaneGeometry(pw, ph), WALLMAT); m.position.set(0, 0, .015); g.add(m); }
    return g;
  }

  // ---------------------------------------------------------------- the room: wall, floor, window, two heroes (floor cushion + footstool block)
  function room(Wd, o) {
    o = o || {}; const Y0 = o.y || 0;
    const cx = o.cx === undefined ? CUX : o.cx, sx = o.sx === undefined ? 1.5 : o.sx;
    Wd.on((t, cam) => { Wd.camObj = cam; Wd.slots = []; });
    const back = box(18, 6.4, .2, WALLC); back.position.set(0, 2.5, -2.4); Wd.add(back); WALLMAT = back.material;
    const floor = box(18, .1, 10, CLR_FLOOR); floor.position.set(0, -.05, -1.2); Wd.add(floor);
    if (o.riser) { const rs = box(9.6, Y0, 2.1, 0xb98a5a); rs.position.set(0, Y0 / 2, -1.3); Wd.add(rs); }
    // CUSHION (hero): a flat square dark-blue floor cushion, thin, with piping and a centre button; face on its front edge
    const cu = new THREE.Group(); cu.position.set(cx, Y0, ZH); Wd.add(cu);
    const cub = new THREE.Group(); cu.add(cub);
    bx(cub, .95, .3, .95, 0x2a4a9a, [0, .15, 0]);
    bx(cub, .97, .035, .97, 0x1c3470, [0, .0175, 0]);
    bx(cub, .97, .035, .97, 0x1c3470, [0, .2825, 0]);
    bx(cub, .12, .04, .12, 0x8fb0f0, [0, .32, 0]);
    const pad = new THREE.Mesh(new THREE.PlaneGeometry(.6, .6), new THREE.MeshBasicMaterial({ color: 0x1c3470 })); pad.rotation.x = -PI / 2; pad.position.set(0, .325, 0); cub.add(pad);
    const cuF = face(Wd, { w: .32, parent: cu, pos: [0, .15, .5], seed: 31 });
    // FOOTSTOOL BLOCK (hero): a plain low solid wooden block, no legs, top slab; face on its front side
    const st = new THREE.Group(); st.position.set(sx, Y0, ZH); Wd.add(st);
    bx(st, .86, .5, .66, 0xa8743a, [0, .25, 0]);
    bx(st, .94, .07, .74, 0xc48a4a, [0, .535, 0]);
    bx(st, .9, .05, .7, 0x8a5a2a, [0, .025, 0]);
    const spad = new THREE.Mesh(new THREE.PlaneGeometry(.7, .5), new THREE.MeshBasicMaterial({ color: 0xa8743a })); spad.rotation.x = -PI / 2; spad.position.set(0, .574, 0); st.add(spad);
    const stF = face(Wd, { w: .32, parent: st, pos: [0, .26, .345], seed: 32 });
    const win = makeWin(Wd, o.win || [-3.3, 1.6]);
    const cal = o.cal ? makeCal(Wd, o.cal) : null;
    const Y = { cu, cub, cuF, st, stF, win, cal, Y0 };
    Wd.heroes = [cu, st]; Wd.pair = [cu, st]; Wd.fixed = cal ? [win.g, cal] : [win.g];
    return Y;
  }
  const mkG = (par, p) => { const g = new THREE.Group(); g.position.set(p[0], p[1], p[2]); par.add(g); return g; };
  const textPl = (par, w, h, txt, col, p, ltr) => {
    const m = texPlane(w, h, (c, W2, H) => { c.direction = ltr ? 'ltr' : 'rtl'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillStyle = col;
      c.font = `700 ${H * .78}px ${FONT}`; c.fillText(txt, W2 / 2, H * .54); }, { cw: 256 });
    m.position.set(p[0], p[1], p[2]); par.add(m); return m;
  };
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
    const g = new THREE.Group(); g.position.set(p[0], p[1], -2.2); g.scale.setScalar(1.3); Wd.add(g);
    const pg = texPlane(1.0, .8, (c, W2, H) => {
      c.fillStyle = '#fffaf0'; c.beginPath(); c.roundRect(W2 * .02, H * .02, W2 * .96, H * .96, H * .05); c.fill();
      c.fillStyle = '#c0392b'; c.beginPath(); c.roundRect(W2 * .02, H * .02, W2 * .96, H * .26, H * .05); c.fill(); }, { cw: 256 });
    pg.renderOrder = 5; g.add(pg);
    textPl(g, .3, .17, 'אב', '#ffffff', [0, .27, .01]);
    textPl(g, .3, .3, 'ט׳', '#2b2b2b', [.2, -.1, .01]);
    textPl(g, .4, .3, 'באב', '#2b2b2b', [-.17, -.1, .01]);
    const back = box(1.06, .86, .04, 0x8a5a30); back.position.z = -.04; g.add(back);
    [-.3, .3].forEach(x => { const r = ball(.035, 0x9aa0a8); r.position.set(x, .4, .02); g.add(r); });
    return g;
  }
  const sunSet = (Y, t) => { Y.win.sun.position.y = Math.max(-.1, .2 - .02 * t); };
  // four shots: wide orbit, medium push-in, insert orbit on the prop, pull-out (target y .6 keeps the low heroes and the wall plate both in the safe frame)
  function camHi(tx, ty, s0, D, h, d) {
    d = d || 5.5;
    return cuts([
      [D[0], V(orbitShot, [tx, ty, -1.3], D[0], [d, d - .2], [h, h - .1], [-5, 4], [42, 42], s0 + 1)],
      [D[1], V(pushIn, [tx + .1, ty, -1.3], D[1], [d - .4, d - .7], [h - .1, h - .2], [4, -4], [42, 40], s0 + 2, [1.5])],
      [D[2], V(orbitShot, [tx, ty + .03, -1.3], D[2], [d - .7, d - .5], [h - .2, h], [-4, 5], [40, 42], s0 + 3)],
      [D[3], V(pullOut, [tx, ty, -1.3], D[3], [d - .5, d + .4], [h, h + .15], [4, -3], [42, 42], s0 + 4)]]);
  }
  const bx = (par, w, h, d, col, p) => { const m = box(w, h, d, col); m.position.set(p[0], p[1], p[2]); par.add(m); return m; };
  const cy = (par, r0, r1, h, col, p) => { const m = cyl(r0, r1, h, col); m.position.set(p[0], p[1], p[2]); par.add(m); return m; };
  const flat = (pts, col) => {
    const sh = new THREE.Shape(); pts.forEach(([x, y], i) => i ? sh.lineTo(x, y) : sh.moveTo(x, y));
    return new THREE.Mesh(new THREE.ShapeGeometry(sh), new THREE.MeshBasicMaterial({ color: col, side: THREE.DoubleSide }));
  };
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
  const disc = (par, r, col, p, sx, sy) => {
    const m = new THREE.Mesh(new THREE.CircleGeometry(r, 28), new THREE.MeshBasicMaterial({ color: col, side: THREE.DoubleSide }));
    m.position.set(p[0], p[1], p[2]); m.scale.set(sx || 1, sy || 1, 1); par.add(m); return m;
  };
  const noShadow = m => { m.g.traverse(o => { o.castShadow = false; }); return m; };
  const checkAt = (Wd, CK, TG, t, a, at) => {                       // check pops at "a", the tag under it
    pinMark(Wd, CK, at[0], at[1], popE(P(a, a + .7, t)));
    TG.set([at[2], at[3], -1.5], popE(P(a + .7, a + 1.4, t)), 0, 1);
  };
  const goodEyes = (Y, t, at, lx) => eyes(Y, t,
    { smile: t > at ? 1 : .3, look: [lx, .1], talk: t > at + 3 && t < at + 8 ? .3 * talkAmt(t, 91) : 0 },
    { smile: t > at ? .9 : .3, look: [lx, .1], talk: t > .8 && t < at + 1 ? .3 * talkAmt(t, 92) : 0 });
  const pulse = (t, s) => 1 + .05 * Math.sin(t * 4 + s);

  // ---------------------------------------------------------------- the seat-height chart: three bars right-to-left: ארץ (a line at the floor), נמוך (short), רגיל (tall)
  function makeChart(Wd, cx, cy, s, small) {
    const g = iconG(Wd, cx, cy, s, 2.6, 1.1), base = -.2, X = { e: .8, l: 0, r: -.8 }, H = { e: .045, l: .3, r: .62 }, bars = {};
    bx(g, 2.3, .03, .02, 0x7a6a50, [0, base - .015, .03]);
    ['e', 'l', 'r'].forEach(k => {
      const halo = glow(.66, H[k] + .22, GOLDC, 0, [X[k], base + H[k] / 2, .025]); halo.material.opacity = 0; g.add(halo);
      const pv = new THREE.Group(); pv.position.set(X[k], base, .05); g.add(pv);
      const bar = bx(pv, .5, H[k], .06, DIM, [0, H[k] / 2, 0]);
      bars[k] = { pv, bar, halo, h: H[k] };
    });
    textPl(g, .5, .17, 'ארץ', '#3a2a1a', [X.e, base - .12, .03]);
    textPl(g, .5, .17, 'נמוך', '#3a2a1a', [X.l, base - .12, .03]);
    textPl(g, .5, .17, 'רגיל', '#3a2a1a', [X.r, base - .12, .03]);
    const cap = bx(g, .5, .07, .07, 0x4a4f56, [X.r, base + H.r + .035, .05]); cap.visible = false;   // dark grey cap: stays dark
    const arrow = new THREE.Group(); g.add(arrow); arrow.visible = false;
    fl(arrow, [[-.09, .12], [.09, .12], [0, 0]], 0xe8a020, .07); bx(arrow, .05, .14, .02, 0xe8a020, [0, .19, .07]);
    return { g, bars, cap, arrow, X, base, H,
      light(k, on, col, t) { const b = bars[k]; b.bar.material.color.set(on ? col : DIM); b.halo.material.color.set(col); b.halo.material.opacity = on ? .3 + .12 * Math.sin(t * 5) : 0; },
      arrowAt(k, on, t) { arrow.visible = on; if (on) arrow.position.set(X[k], base + H[k] + .13 + .05 * Math.sin(t * 5), .07); } };
  }

  // ---------------------------------------------------------------- flat side-profile car and bus icons (empty windows, no people), seats inside light up
  function makeCar(Wd, cx, cy, s, noPlate) {
    const g = iconG(Wd, cx, cy, s, noPlate ? 0 : 2.8, 1.1), yb = -.38, c = new THREE.Group(); g.add(c);
    const Q = a => a.map(([x, y]) => [x, y + yb]);
    fl(c, Q([[-1.0, .1], [1.0, .1], [1.0, .34], [.62, .4], [-.85, .4], [-1.0, .32]]), 0xe58a2a, .02);
    fl(c, Q([[-.64, .4], [-.4, .8], [.34, .8], [.68, .4]]), 0xe58a2a, .028);
    fl(c, Q([[-.5, .44], [-.34, .74], [-.03, .74], [-.03, .44]]), 0xcfe9f5, .036);
    fl(c, Q([[.03, .44], [.03, .74], [.3, .74], [.54, .44]]), 0xcfe9f5, .036);
    const seats = [];
    [[-.32, 1], [.14, .8]].forEach(([x, k]) => {
      seats.push(fl(c, Q([[x - .02, .46], [x + .05, .46], [x + .06, .68], [x - .01, .68]]), DIM, .044));      // seat back
      seats.push(fl(c, Q([[x - .02, .46], [x + .3, .46], [x + .3, .52], [x - .02, .52]]), DIM, .044));        // seat cushion at normal height
    });
    fl(c, Q([[.94, .22], [1.0, .22], [1.0, .3], [.94, .3]]), 0xffe36a, .036);
    fl(c, Q([[-1.0, .22], [-.95, .22], [-.95, .3], [-1.0, .3]]), 0xd33b3b, .036);
    const spokes = [];
    [-.58, .58].forEach(x => { dsc(c, .16, 0x23262b, [x, yb + .1, .03]); dsc(c, .08, 0xc9d2da, [x, yb + .1, .038]);
      const sp = new THREE.Group(); sp.position.set(x, yb + .1, .046); c.add(sp); bx(sp, .12, .02, .01, 0x23262b, [0, 0, 0]); bx(sp, .02, .12, .01, 0x23262b, [0, 0, 0]); spokes.push(sp); });
    const road = bx(g, 2.5, .06, .02, 0x5a5a5a, [0, yb - .09, .03]), dashes = [];
    for (let i = 0; i < 5; i++) dashes.push(bx(g, .26, .025, .02, 0xf4f1e6, [0, yb - .09, .042]));
    return { g, c, seats, spokes, dashes, yb,
      tick(t) { c.position.y = .012 * Math.sin(t * 6); spokes.forEach(sp => { sp.rotation.z = -t * 5; });
        dashes.forEach((d, i) => { d.position.x = ((i * .55 + t * .5) % 2.75) - 1.38; }); },
      lit(on, t) { seats.forEach((m, i) => m.material.color.set(on ? GREENC : DIM)); } };
  }
  function makeBus(Wd, cx, cy, s, noPlate) {
    const g = iconG(Wd, cx, cy, s, noPlate ? 0 : 3.2, 1.1), yb = -.4, c = new THREE.Group(); g.add(c);
    const Q = a => a.map(([x, y]) => [x, y + yb]);
    fl(c, Q([[-1.4, .1], [1.4, .1], [1.4, .88], [-1.4, .88]]), 0xf2b630, .02);
    fl(c, Q([[-1.4, .1], [1.4, .1], [1.4, .3], [-1.4, .3]]), 0xd99a20, .026);
    const seats = [];
    [-1.05, -.55, -.05, .45].forEach(x => {
      fl(c, Q([[x - .19, .5], [x + .19, .5], [x + .19, .84], [x - .19, .84]]), 0xcfe9f5, .034);       // empty window
      seats.push(fl(c, Q([[x - .1, .54], [x - .03, .54], [x - .03, .78], [x - .1, .78]]), DIM, .042));   // seat back
      seats.push(fl(c, Q([[x - .1, .54], [x + .14, .54], [x + .14, .6], [x - .1, .6]]), DIM, .042));      // seat cushion
    });
    fl(c, Q([[.8, .14], [1.22, .14], [1.22, .84], [.8, .84]]), 0x9ad0e8, .034);                          // door
    bx(c, .02, .7, .01, 0x4a6a80, [1.01, yb + .49, .04]);
    fl(c, Q([[1.34, .22], [1.4, .22], [1.4, .32], [1.34, .32]]), 0xffffff, .036);
    const spokes = [];
    [-.85, .85].forEach(x => { dsc(c, .2, 0x23262b, [x, yb + .12, .03]); dsc(c, .1, 0xc9d2da, [x, yb + .12, .038]);
      const sp = new THREE.Group(); sp.position.set(x, yb + .12, .046); c.add(sp); bx(sp, .16, .025, .01, 0x23262b, [0, 0, 0]); bx(sp, .025, .16, .01, 0x23262b, [0, 0, 0]); spokes.push(sp); });
    bx(g, 3.0, .05, .02, 0x5a5a5a, [0, yb - .1, .03]); const dashes = [];
    for (let i = 0; i < 6; i++) dashes.push(bx(g, .28, .022, .02, 0xf4f1e6, [0, yb - .1, .042]));
    return { g, c, seats, spokes, dashes, yb,
      tick(t) { c.position.x = .12 * Math.sin(t * .9); c.position.y = .01 * Math.sin(t * 6); spokes.forEach(sp => { sp.rotation.z = -t * 5; });
        dashes.forEach((d, i) => { d.position.x = ((i * .55 + t * .5) % 3.3) - 1.65; }); },
      lit(t0, t) { seats.forEach((m, i) => m.material.color.set(t > t0 + Math.floor(i / 2) * .35 ? GREENC : DIM)); } };
  }
  const dimAll = (o, k) => o.g.traverse(m => { if (m.material) { m.material = m.material.clone(); m.material.transparent = true; m.material.opacity = k; } });

  // ================================================================ HOOK 0-14: extreme close-up on the calendar page "ט׳ באב", pull out to the cushion and the footstool; dim bus icon; "?"
  function hook(dur) {
    const Wd = mkWorld({}); const Y = room(Wd, { cal: [0, 1.12], win: [3.2, 1.6], cx: CUX, sx: 1.5 });
    const bus = makeBus(Wd, -2.7, 1.35, .5, true); dimAll(bus, .3);
    const Q = makeBubble(Wd, [1.9, .95, -1.6], .66, .54, ['?'], '#ffffff', '#2f6ad0', -1);
    Wd.on(t => {
      sunSet(Y, t); bus.tick(t); Y.cal.rotation.z = .05 * Math.sin(t * 5) * (1 - .6 * P(0, 8, t)); Y.cal.rotation.x = .08 * Math.sin(t * 3.3);
      const k = popE(P(4.5, 5.3, t)); Q.visible = k > .01; Q.scale.setScalar(Math.max(.001, k * (1 + .06 * Math.sin(t * 4))));
      eyes(Y, t, { smile: -.2, look: [t < 5 ? .3 : .8, .1], talk: t > 5 && t < 9 ? .4 * talkAmt(t, 61) : 0 }, { smile: -.3, look: [-.8, .1], talk: t > 9 ? .4 * talkAmt(t, 62) : 0 });
    });
    Wd.fixed.push(Q); Wd.occ = []; Wd.center = [.4, .9]; Wd.noQ = true;
    Wd.heroes = [Y.cu, Y.st];
    Wd.mustSee = [{ g: Y.cal, name: 'hook-calendar', from: 4, to: 14, minW: .1 }];
    Wd.cam = cuts([
      [1, V(pullOut, [0, 1.25, -2.1], 1, [2.4, 2.9], [1.3, 1.3], [3, -3], [42, 42], 41)],
      [4.5, V(pullOut, [.3, .6, -1.6], 4.5, [5.2, 6.2], [1.1, 1.3], [-4, 4], [42, 43], 44)],
      [4.5, V(orbitShot, [.4, .48, -1.6], 4.5, [5.8, 5.6], [1.3, 1.4], [-6, 5], [42, 42], 42)],
      [4, V(pushIn, [.4, .5, -1.5], 4, [6.3, 6.0], [1.4, 1.2], [4, -4], [42, 41], 43, [1.8])]]);
    return Wd;
  }

  // ================================================================ BEAT 1 (14, none): the cushion slides to the centre of the floor and settles; the floor slot of the chart lights; tag "ארץ"
  function s1(dur) {
    const Wd = mkWorld({}); const Y = room(Wd, { win: [-3.4, 1.1], cx: -1.9 });
    const CH = makeChart(Wd, 0, 1.25, 1);
    const TA = T2(Wd, .6, 'ארץ', BLUEP, .3);
    Wd.on(t => {
      sunSet(Y, t);
      const k = sm(P(.4, 2.8, t)), bn = t > 2.8 ? .1 * Math.exp(-(t - 2.8) * 3) * Math.abs(Math.sin((t - 2.8) * 9)) : 0;
      Y.cu.position.x = lerp(-1.9, CUX, k); Y.cu.position.y = Y.Y0 + bn + (k > 0 && k < 1 ? .05 * Math.abs(Math.sin(t * 9)) : 0);
      Y.cub.scale.y = 1 - 2 * bn;
      CH.light('e', t > 3.0, GOLDC, t); CH.arrowAt('e', t > 3.2, t);
      TA.set([.8, 2.3, -1.7], popE(P(3.2, 3.9, t)) * pulse(t, 0), 0, 1);
      eyes(Y, t, { smile: t > 2.8 ? 1 : .3, look: [t < 2.8 ? .5 : .6, .1], talk: t > .5 && t < 8 ? .4 * talkAmt(t, 11) : 0 }, { smile: .3, look: [-.6, 0], talk: t > 9 && t < 13 ? .3 * talkAmt(t, 12) : 0 });
    });
    Wd.fixed.push(CH.g);
    Wd.mustSee = [{ g: CH.g, name: 's1-chart', from: 0, to: 14, minW: .12 }, { g: Y.cu, name: 's1-cushion', from: 3, to: 14, minW: .08 }];
    Wd.occ = []; Wd.center = [.2, .8];
    Wd.cam = camHi(.1, .6, 210, [4.5, 4, 3, 2.5], 1.0, 5.5);
    return Wd;
  }

  // ================================================================ BEAT 2 (14, none): a large half-round wall dial; a flat sun travels along the arc from right to the top; "חצות" lights
  function makeDial(Wd, cx, cy) {
    const g = iconG(Wd, cx, cy, 1, 2.2, 1.1), R = .7, oy = -.38, N = 24, segs = [];
    for (let i = 0; i < N; i++) { const a0 = PI * i / N, a1 = PI * (i + 1) / N;
      const sg = segBox(g, [R * Math.cos(a0), oy + R * Math.sin(a0)], [R * Math.cos(a1), oy + R * Math.sin(a1)], .06, 0x6a5a40); sg.position.z = .03; segs.push({ m: sg, a: a1 }); }
    bx(g, 2 * R + .12, .05, .02, 0x6a5a40, [0, oy, .03]);
    [0, 1, 2, 3, 4].forEach(k => { const a = k * PI / 4; bx(g, .06, .06, .02, 0x6a5a40, [(R - .12) * Math.cos(a), oy + (R - .12) * Math.sin(a), .03]); });
    const sunG = new THREE.Group(); sunG.position.z = .07; g.add(sunG);
    const halo = dsc(sunG, .22, 0xfff0a0, [0, 0, -.01]); halo.material.transparent = true; halo.material.opacity = .5;
    dsc(sunG, .13, 0xffc83a, [0, 0, 0]);
    const rays = new THREE.Group(); sunG.add(rays);
    for (let i = 0; i < 8; i++) { const a = i * PI / 4, r = bx(rays, .035, .1, .01, 0xffc83a, [.2 * Math.cos(a), .2 * Math.sin(a), 0]); r.rotation.z = a - PI / 2; }
    const ringO = dsc(g, .12, 0x9a9a9a, [0, oy + R, .05]), ringI = dsc(g, .075, WALLC, [0, oy + R, .056]);
    const word = textPl(g, .62, .2, 'חצות', '#7a4a10', [0, oy + R - .4, .04]); word.visible = false;
    return { g, segs, sunG, rays, ringO, ringI, word, R, oy };
  }
  function s2(dur) {
    const Wd = mkWorld({}); const Y = room(Wd, { win: [3.4, 1.1] });
    const DL = makeDial(Wd, 0, 1.25);
    const TU = T2(Wd, .5, 'עד', BLUEP, .3), TC = T2(Wd, .7, 'חצות', BLUEP, .3);
    Wd.on(t => {
      sunSet(Y, t);
      const a = lerp(.05, PI / 2 - .22, sm(P(1.2, 8.5, t)));
      DL.sunG.position.set(DL.R * Math.cos(a), DL.oy + DL.R * Math.sin(a), .07); DL.rays.rotation.z = t * .8;
      DL.segs.forEach(s => s.m.material.color.set(s.a <= a + .1 ? 0xe8a020 : 0x6a5a40));
      const rk = t > 8.8 ? popE(P(8.8, 9.5, t)) : 0;
      DL.ringO.material.color.set(rk > .01 ? GOLDC : 0x9a9a9a); DL.ringO.scale.setScalar(1 + .25 * rk * (1 + Math.sin(t * 6) * .3));
      DL.word.visible = t > 9.2;
      TU.set([.8, 2.2, -1.7], popE(P(1.2, 1.9, t)) * pulse(t, 0), 0, 1);
      TC.set([-.8, 2.2, -1.7], popE(P(9.0, 9.7, t)) * pulse(t, 1), 0, 1);
      eyes(Y, t, { smile: .3, look: [.2, .5], talk: t > 1 && t < 8 ? .35 * talkAmt(t, 21) : 0 }, { smile: .3, look: [-.3, .5], talk: t > 9.5 && t < 13 ? .3 * talkAmt(t, 22) : 0 });
    });
    Wd.fixed.push(DL.g);
    Wd.mustSee = [{ g: DL.g, name: 's2-dial', from: 0, to: 14, minW: .14 }];
    Wd.occ = []; Wd.center = [.2, .8];
    Wd.cam = camHi(.1, .6, 220, [4.5, 4, 3, 2.5], 1.0, 5.5);
    return Wd;
  }

  // ================================================================ BEAT 3 (14, none): the cushion sags (sad face); a flat grey wavy "hard" line on a wall plate beside it; tags "קשה" "לו"
  function s3(dur) {
    const Wd = mkWorld({}); const Y = room(Wd, { win: [-3.4, 1.1] });
    const HP = iconG(Wd, .3, 1.25, 1, 1.9, 1.0);
    const waves = [0, 1, 2].map(i => waveMesh(HP, -.7, .22 - i * .2, 1.4, .06, .05, 0x6c7076, 2, .03));
    const zz = [[-.7, -.32], [-.5, -.22], [-.3, -.34], [-.1, -.22], [.1, -.34], [.3, -.22], [.5, -.34], [.7, -.22]];
    zz.slice(0, -1).forEach((p, i) => { const sg = segBox(HP, p, zz[i + 1], .045, 0x4a4f56); sg.position.z = .03; });
    const T1 = T2(Wd, .6, 'קשה', GREYP, .3), T3 = T2(Wd, .45, 'לו', GREYP, .3);
    Wd.on(t => {
      sunSet(Y, t);
      waves.forEach((m, i) => { m.position.x = .05 * Math.sin(t * 3 + i * 1.3); m.position.y = .015 * Math.sin(t * 5 + i); });
      const sg = sm(P(3, 4.4, t));
      Y.cub.scale.y = 1 - .26 * sg + (t > 3 ? .02 * Math.sin(t * 6) : 0);
      T1.set([.9, 2.3, -1.7], popE(P(1.0, 1.7, t)) * pulse(t, 0), 0, 1);
      T3.set([-.4, 2.3, -1.7], popE(P(2.0, 2.7, t)) * pulse(t, 1), 0, 1);
      eyes(Y, t, { smile: t > 3 ? -.6 : .2, look: [t > 3 ? 0 : .5, t > 3 ? -.3 : .1], talk: t > 5 && t < 12 ? .3 * talkAmt(t, 31) : 0 },
        { smile: .2, look: [-.6, 0], talk: t > .8 && t < 4 ? .3 * talkAmt(t, 32) : 0 });
    });
    Wd.fixed.push(HP);
    Wd.mustSee = [{ g: HP, name: 's3-wavy-plate', from: 0, to: 14, minW: .12 }, { g: Y.cu, name: 's3-cushion', from: 0, to: 14, minW: .08 }];
    Wd.occ = []; Wd.center = [.2, .8];
    Wd.cam = camHi(.1, .56, 230, [4.5, 4, 3, 2.5], 1.0, 5.5);
    return Wd;
  }

  // ================================================================ BEAT 4 (16, good): the footstool slides forward beside the cushion; the "נמוך" bar lights green, "רגיל" stays dark grey with a cap; check; tags
  function s4(dur) {
    const Wd = mkWorld({}); const Y = room(Wd, { win: [-3.4, 1.1], sx: 2.0 });
    const CH = makeChart(Wd, 0, 1.25, 1);
    CH.bars.r.bar.material.color.set(0x5a5f66);
    const TL = T2(Wd, .6, 'נמוך', GREENP, .3), TR = T2(Wd, .8, 'מהרגיל', GREENP, .3), CK = noShadow(mark3d(Wd, 'check', .45));
    Wd.on(t => {
      sunSet(Y, t);
      const k = sm(P(1.0, 4.0, t)); Y.st.position.set(lerp(2.0, STX, k), Y.Y0 + (k > 0 && k < 1 ? .03 * Math.abs(Math.sin(t * 8)) : 0), lerp(-1.9, ZH, k));
      CH.light('l', t > 4.4, GREENC, t); CH.cap.visible = t > 4.8;
      CH.bars.r.bar.material.color.set(t > 4.8 ? 0x5a5f66 : DIM);
      CH.arrowAt('l', t > 5, t);
      checkAt(Wd, CK, TL, t, 4.6, [.42, .3, -.6, 2.3]);
      TR.set([.9, 2.3, -1.7], popE(P(5.4, 6.1, t)) * pulse(t, 2), 0, 1);
      eyes(Y, t, { smile: t > 4.6 ? 1 : .3, look: [.6, 0], talk: t > 5 && t < 12 ? .3 * talkAmt(t, 41) : 0 }, { smile: t > 4.6 ? .9 : .3, look: [-.6, 0], talk: t > .5 && t < 4 ? .3 * talkAmt(t, 42) : 0 });
    });
    Wd.fixed.push(CH.g);
    Wd.mustSee = [{ g: CH.g, name: 's4-chart', from: 0, to: 16, minW: .12 }, { g: Y.st, name: 's4-footstool', from: 4, to: 16, minW: .08 }];
    Wd.occ = []; Wd.center = [.2, .8];
    Wd.cam = camHi(.1, .6, 240, [5, 4, 4, 3], 1.0, 5.5);
    return Wd;
  }

  // ================================================================ BEAT 5 (14, good): a large flat car icon, its seat at normal height lights green; check; tag "מכונית"
  function s5(dur) {
    const Wd = mkWorld({}); const Y = room(Wd, { win: [-3.4, 1.1], cx: CUX, sx: STX });
    const CAR = makeCar(Wd, 0, 1.25, 1);
    const TC = T2(Wd, .75, 'מכונית', GREENP, .3), CK = noShadow(mark3d(Wd, 'check', .45));
    Wd.on(t => {
      sunSet(Y, t); CAR.tick(t); CAR.lit(t > 3.2, t);
      TC.set([.9, 2.3, -1.7], popE(P(1.0, 1.7, t)) * pulse(t, 0), 0, 1);
      checkAt(Wd, CK, TC, t, 3.6, [.42, .3, .9, 2.3]);
      goodEyes(Y, t, 3.6, .2);
    });
    Wd.fixed.push(CAR.g);
    Wd.mustSee = [{ g: CAR.g, name: 's5-car', from: 0, to: 14, minW: .14 }];
    Wd.occ = []; Wd.center = [-.1, .8];
    Wd.cam = camHi(-.1, .6, 250, [4.5, 4, 3, 2.5], 1.0, 5.5);
    return Wd;
  }

  // ================================================================ BEAT 6 (14, good): a large flat bus icon moves gently along a road line; its seats light green; check; tags
  function s6(dur) {
    const Wd = mkWorld({}); const Y = room(Wd, { win: [3.5, 1.1], cx: CUX, sx: STX });
    const BUS = makeBus(Wd, 0, 1.25, 1);
    const TB = T2(Wd, .85, 'אוטובוס', GREENP, .3), TK = T2(Wd, .6, 'כרגיל', GREENP, .3), CK = noShadow(mark3d(Wd, 'check', .45));
    Wd.on(t => {
      sunSet(Y, t); BUS.tick(t); BUS.lit(2.6, t);
      TB.set([.9, 2.3, -1.7], popE(P(1.0, 1.7, t)) * pulse(t, 0), 0, 1);
      checkAt(Wd, CK, TK, t, 3.6, [.44, .3, -.8, 2.3]);
      goodEyes(Y, t, 3.6, .2);
    });
    Wd.fixed.push(BUS.g);
    Wd.mustSee = [{ g: BUS.g, name: 's6-bus', from: 0, to: 14, minW: .14 }];
    Wd.occ = []; Wd.center = [-.1, .8];
    Wd.cam = camHi(-.1, .6, 260, [4.5, 4, 3, 2.5], 1.0, 5.5);
    return Wd;
  }

  // ================================================================ ANSWER (20): heroes smiling side by side on the floor; small chart, car and bus icons at the sides; no cross
  function answer(dur) {
    const Wd = mkWorld({}); const Y = room(Wd, { y: .85, riser: true, win: [0, 2.4], cx: -1.4, sx: 1.4 });
    const CH = makeChart(Wd, -2.55, 2.4, .55);
    CH.light('l', true, GREENC, 0); CH.light('e', true, GOLDC, 0); CH.bars.r.bar.material.color.set(0x5a5f66); CH.cap.visible = true;
    const CAR = makeCar(Wd, 2.55, 2.55, .5); CAR.lit(true, 0);
    const BUS = makeBus(Wd, 2.55, 1.85, .45); BUS.lit(0, 99);
    Wd.on(t => {
      Y.win.sun.position.y = Math.max(-.1, .18 - .018 * t); CAR.tick(t); BUS.tick(t); BUS.lit(0, 99);
      CH.light('l', true, GREENC, t); CH.light('e', true, GOLDC, t);
      eyes(Y, t, { smile: 1, look: [.2, .2], talk: .4 * talkAmt(t, 3) }, { smile: 1, look: [-.2, .2], talk: .3 * talkAmt(t, 4) });
    });
    Wd.fixed.push(CH.g, CAR.g, BUS.g);
    Wd.occ = []; Wd.center = [0, 1.3]; Wd.ansD = 6.4;
    Wd.camAns = cuts([[dur, HH(crane([0, 1.6, -1.0], { dur: dur, dist0: 5.2, dist1: 4.8, h0: .9, h1: 1.6, a0: 8, a1: -6, fov0: 42, fov1: 42, ease: 'out' }), 25)]]);
    return Wd;
  }

  return { hook, scenes: [s1, s2, s3, s4, s5, s6], answer };
};

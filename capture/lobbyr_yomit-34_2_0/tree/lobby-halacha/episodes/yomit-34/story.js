// yomit-34 story: seudah mafseket (halacha yomit 34). Storyboard A in storyboards_v35.md (07/12/2026). Built from yomit-33 helpers.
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
  // a dashed polyline made of small boxes; set(k) shows the first share k (0..1) of the dashes
  function dashLine(Wd, pts, col, step) {
    const g = new THREE.Group(); Wd.add(g); const dots = [];
    let acc = 0;
    for (let i = 0; i < pts.length - 1; i++) {
      const A = pts[i], B = pts[i + 1], L = Math.hypot(B[0] - A[0], B[1] - A[1]), ang = Math.atan2(B[1] - A[1], B[0] - A[0]);
      for (let d = 0; d < L - 1e-6; d += step) {
        const u = d / L, b = box(step * .55, .028, .022, col);
        b.position.set(A[0] + (B[0] - A[0]) * u, A[1] + (B[1] - A[1]) * u, A[2]); b.rotation.z = ang; b.visible = false; g.add(b); dots.push(b);
      }
    }
    return { g, dots, set(k) { dots.forEach((b, i) => { b.visible = i < Math.round(k * dots.length); }); } };
  }

  // ================================================================ yomit-34 : constants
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
  function makeAsh(par, p) {                                     // a shallow round dish with grey ash powder and clumps
    const g = mkG(par, p);
    const d = cyl(.32, .27, .07, 0x6e6a66); d.position.y = .035; g.add(d);
    const r = cyl(.33, .33, .016, 0x8a8680); r.position.y = .075; g.add(r);
    const a = cyl(.26, .26, .03, 0xb5b2ad); a.position.y = .08; g.add(a);
    [[-.1, .1, .04], [.08, .1, -.08], [.12, .1, .1]].forEach(([x, y, z]) => { const c = box(.09, .03, .07, 0x8f8c87); c.position.set(x, y, z); c.rotation.y = x * 5; g.add(c); });
    return g;
  }
  function makeGlass(par, p) {                                   // a glass with a water level
    const g = mkG(par, p);
    const gl = cyl(.1, .08, .2, 0xdff3ff); gl.position.y = .1; g.add(gl);
    const bs = cyl(.085, .085, .02, 0xb8d8ee); bs.position.y = .01; g.add(bs);
    const w = cyl(.092, .075, .16, 0x4fa6ff); w.position.y = .09; w.scale.y = .001; w.visible = false; g.add(w);
    return { g, w };
  }
  function makePot(par, p, col) {                                // a pot: body, rim, lid, flat knob, two handles, steam lines
    const g = mkG(par, p);
    const b = cyl(.3, .27, .34, col); b.position.y = .17; g.add(b);
    const r = cyl(.32, .32, .04, 0x4a4f58); r.position.y = .36; g.add(r);
    const l = cyl(.29, .29, .03, 0x9aa0aa); l.position.y = .395; g.add(l);
    const k = box(.12, .05, .1, 0x2b2b2b); k.position.y = .435; g.add(k);
    [-1, 1].forEach(s => { const h = box(.15, .05, .07, 0x2b2b2b); h.position.set(s * .4, .3, 0); g.add(h); });
    return { g, st: steam(g, [-.14, 0, .14], .5) };
  }
  function makePan(par, p) {                                     // a frying pan: dark pan, oil, long handle, a drumstick lying inside
    const g = mkG(par, p);
    const pn = cyl(.46, .42, .09, 0x26282c); pn.position.y = .045; g.add(pn);
    const oil = cyl(.4, .4, .012, 0xd9a441); oil.position.y = .092; g.add(oil);
    const h = box(.55, .05, .08, 0x3a2a1a); h.position.set(.74, .06, 0); g.add(h);
    const m = ball(.1, 0xb5532d); m.scale.set(1.25, .5, .95); m.position.set(-.1, .1, 0); g.add(m);
    const bn = cyl(.022, .022, .24, 0xf3ead6); bn.rotation.z = PI / 2; bn.position.set(.13, .1, 0); g.add(bn);
    [-.03, .03].forEach(z => { const k = box(.05, .03, .04, 0xf3ead6); k.position.set(.26, .1, z); g.add(k); });
    return { g, st: steam(g, [-.2, -.05, .1], .22) };
  }
  function makeCake(par, p) {                                    // a cake slice: three sponge layers, cream between, chocolate top, jam stripe
    const g = mkG(par, p);
    const a = box(.5, .08, .36, 0xf1c27d); a.position.y = .04; g.add(a);
    const c1 = box(.5, .03, .36, 0xfff3e0); c1.position.y = .095; g.add(c1);
    const b = box(.5, .08, .36, 0xd89a4a); b.position.y = .15; g.add(b);
    const j = box(.5, .02, .36, 0xc42b3a); j.position.y = .205; g.add(j);
    const t = box(.5, .05, .36, 0x5a2f1a); t.position.y = .24; g.add(t);
    return g;
  }
  function makeBottle(par, p) {                                  // a dark wine bottle with a label, shoulder, neck and cap
    const g = mkG(par, p);
    const b = cyl(.15, .15, .45, 0x3d1f2b); b.position.y = .225; g.add(b);
    const s = cyl(.1, .15, .12, 0x3d1f2b); s.position.y = .51; g.add(s);
    const n = cyl(.05, .05, .25, 0x3d1f2b); n.position.y = .695; g.add(n);
    const c = cyl(.056, .056, .05, 0xb02020); c.position.y = .84; g.add(c);
    const l = box(.2, .18, .02, 0xf3e3c8); l.position.set(0, .25, .15); g.add(l);
    return g;
  }
  function makeCarton(par, p) {                                  // a juice carton with an orange printed on it
    const g = mkG(par, p);
    const b = box(.38, .5, .28, 0xffffff); b.position.y = .25; g.add(b);
    const r = box(.38, .1, .14, 0xf0f0f0); r.position.y = .55; g.add(r);
    const c = box(.1, .05, .07, 0xff8c1a); c.position.y = .62; g.add(c);
    const pr = texPlane(.32, .32, (cx, W2, H) => {
      cx.fillStyle = '#ff9a1f'; cx.beginPath(); cx.arc(W2 / 2, H * .56, H * .34, 0, 2 * PI); cx.fill();
      cx.fillStyle = '#3fa14a'; cx.beginPath(); cx.ellipse(W2 * .6, H * .2, W2 * .12, H * .07, -.5, 0, 2 * PI); cx.fill(); }, { cw: 256 });
    pr.position.set(0, .26, .145); g.add(pr);
    return g;
  }
  function makeTea(par, p) {                                     // a white tea cup with a handle, tea, a tea bag string and paper tag, steam
    const g = mkG(par, p);
    const c = cyl(.17, .12, .17, 0xf3f6fa); c.position.y = .085; g.add(c);
    const t = cyl(.15, .15, .01, 0xb7701f); t.position.y = .17; g.add(t);
    const h = box(.05, .1, .04, 0xf3f6fa); h.position.set(.2, .09, 0); g.add(h);
    const sg = box(.01, .14, .01, 0xdddddd); sg.position.set(-.08, .24, 0); sg.rotation.z = .3; g.add(sg);
    const tg = box(.07, .05, .01, 0xe84a8a); tg.position.set(-.13, .3, 0); g.add(tg);
    return { g, st: steam(g, [-.05, .04, .1], .3) };
  }
  function makeMug(par, p) {                                     // a brown coffee mug with a handle, dark coffee, steam
    const g = mkG(par, p);
    const m = cyl(.16, .15, .3, 0x6e4220); m.position.y = .15; g.add(m);
    const cf = cyl(.14, .14, .012, 0x2b1a10); cf.position.y = .3; g.add(cf);
    const h = box(.06, .16, .05, 0x6e4220); h.position.set(.21, .15, 0); g.add(h);
    const st = box(.17, .03, .17, 0x55341a); st.position.y = .02; g.add(st);
    return { g, st: steam(g, [-.06, .03, .1], .36) };
  }
  function makeBar(par, p, w) {                                  // a red barrier bar with white stripes and two legs (drops onto the floor)
    const g = mkG(par, p);
    const pl = box(w, .12, .09, 0xd33b3b); pl.position.y = .26; g.add(pl);
    for (let x = -w / 2 + .15; x < w / 2 - .1; x += .3) { const s = box(.12, .125, .095, 0xffffff); s.position.set(x, .26, 0); g.add(s); }
    [-1, 1].forEach(s => { const l = box(.07, .26, .07, 0xffffff); l.position.set(s * (w / 2 - .08), .13, 0); g.add(l); });
    return g;
  }
  function makeRing(par, p, R, col) {                            // a flat ring on the cloth made of 16 small boxes
    const g = mkG(par, p);
    for (let i = 0; i < 16; i++) { const a = i / 16 * 2 * PI, b = box(.2, .03, .07, col); b.position.set(Math.cos(a) * R, .03, Math.sin(a) * R); b.rotation.y = -a + PI / 2; g.add(b); }
    g.visible = false; return g;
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

  // ================================================================ HOOK 0-14: extreme close-up on the sunset window, pull out: calendar "ט׳ באב", the cloth, plate and jug looking at each other; "?"
  function hook(dur) {
    const Wd = mkWorld({}); const Y = room(Wd, { cal: [1.9, 1.4] });
    Wd.on(t => {
      sunSet(Y, t); Y.cal.rotation.z = .05 * Math.sin(t * 5) * (1 - .6 * P(0, 8, t)); Y.cal.rotation.x = .08 * Math.sin(t * 3.3);
      Y.cork.rotation.z = .25 * Math.sin(t * 6) * (t > 8 ? 1 : 0);
      eyes(Y, t, { smile: -.1, look: [.5, .2], talk: t > 5 ? .4 * talkAmt(t, 61) : 0 }, { smile: -.2, look: [-.5, .2], talk: t > 9 ? .4 * talkAmt(t, 62) : 0 });
    });
    Wd.occ = []; Wd.center = [0, .8]; Wd.qPos = [0, -1.3];
    Wd.cam = cuts([
      [3.5, V(pullOut, [-.3, .7, -1.8], 3.5, [4.6, 5.4], [.3, .5], [6, -4], [40, 42], 41)],
      [4, V(orbitShot, [0, .8, -1.5], 4, [5.4, 5.2], [.45, .5], [-8, 6], [42, 42], 42)],
      [3.5, V(pushIn, [.2, .85, -1.5], 3.5, [5.3, 4.9], [.5, .4], [5, -4], [42, 40], 43, [1.8])],
      [3, V(pullOut, [0, .85, -1.5], 3, [4.9, 5.6], [.4, .6], [-4, 4], [42, 44], 44)]]);
    return Wd;
  }

  // ================================================================ BEAT 1 (14, no mood): the cloth unrolls flat from right to left; a dashed arrow from the sunset window down to the cloth; tag "על הקרקע"
  function s1(dur) {
    const Wd = mkWorld({}); const Y = room(Wd, {});
    const B = board(Wd, -2.9, .7, 1.3, .8);                   // the arrow's backing plate (first plane of the must-see group)
    const arr = dashLine(Wd, [[-2.9, 1.1, WZ + .03], [-2.9, .5, WZ + .03]], 0x8a2b1a, .09);
    const head = cyl(0, .09, .16, 0x8a2b1a); head.rotation.z = PI; head.position.set(-2.9, .4, WZ + .03); head.visible = false; B.add(head);
    B.add(arr.g);
    const TG = T2(Wd, 1.0, 'על הקרקע', BLUEP, .28);
    Wd.on(t => {
      sunSet(Y, t);
      Y.cloth.set(sm(P(.4, 3.0, t)));
      arr.set(P(.8, 3.4, t)); head.visible = t > 3.4; head.position.y = .4 - .04 * Math.abs(Math.sin(t * 5));
      const dn = sm(P(3.2, 4.2, t)), bob = t > 4.2 ? .03 * Math.sin(t * 3) : 0;
      Y.plate.position.y = Y.hy + .5 * (1 - dn) + bob; Y.jug.position.y = Y.hy + .5 * (1 - sm(P(3.5, 4.5, t))) + bob;
      TG.set([-1.6, .3, -.5], popE(P(4.6, 5.4, t)), 0, 1);
      eyes(Y, t, { smile: .3, look: [0, -.6], talk: t > 5 && t < 12 ? .3 * talkAmt(t, 71) : 0 }, { smile: .3, look: [0, -.6], talk: t > 8 && t < 13 ? .3 * talkAmt(t, 72) : 0 });
    });
    Wd.fixed.push(B); Wd.mustSee = [{ g: B, name: 's1-arrow', from: 0, to: 14, minW: .06 }];
    Wd.occ = []; Wd.center = [LT, .8];
    Wd.cam = cam4(LT, .75, 14, 110, [4.5, 4, 3, 2.5]);
    return Wd;
  }

  // ================================================================ BEAT 2 (14, good): bread and egg roll in on the cloth; the egg dips into the ash dish and comes out speckled; the jug pours water into a glass; check; tag "ביצה קשה"
  function s2(dur) {
    const Wd = mkWorld({}); const Y = room(Wd, {});
    const B = board(Wd, -2.85, .68, 1.3, .85);
    const bread = makeBread(B, [-5.8, .03, -.95]), egg = makeEgg(B, [-5.8, .03, -.75]), ash = makeAsh(B, [-3.3, .03, -1.5]);
    const gl = makeGlass(Wd, [.16, .03, -1.25]);
    const stream = box(.04, 1, .04, 0x4fa6ff); stream.visible = false; Wd.add(stream);
    const CK = mark3d(Wd, 'check', .45), SPK = sparks(Wd, [-3.0, 1.2, -1.2], .2);
    const TG = T2(Wd, 1.0, 'ביצה קשה', GREENP);
    Wd.on(t => {
      sunSet(Y, t);
      const bk = sm(P(.4, 1.6, t)); bread.position.x = lerp(-5.8, -2.5, bk); bread.position.y = .03 + .05 * Math.sin(bk * PI * 3) * (1 - bk);
      const ek = sm(P(1.2, 2.4, t)); egg.g.position.x = lerp(-5.8, -3.3, ek); egg.inner.rotation.y = (1 - ek) * 6;
      const a1 = sm(P(2.6, 3.4, t)), a2 = sm(P(3.4, 3.8, t)), a3 = sm(P(4.3, 5.3, t));
      let ex = lerp(-3.3, -3.3, a1), ez = lerp(-.75, -1.5, a1), ey = .03 + .24 * Math.sin(a1 * PI) * (1 - a2);
      ey = lerp(ey, .12, a2);
      ex = lerp(ex, -2.85, a3); ez = lerp(ez, -1.5, a3); ey = lerp(ey, .03, a3) + .12 * Math.sin(a3 * PI);
      if (t > 2.4) egg.g.position.set(ex, ey, ez); else egg.g.position.z = -.75;
      const spk = sm(P(3.8, 4.4, t)); egg.sp.forEach(b => { b.visible = spk > .05; b.scale.setScalar(Math.max(.001, spk)); });
      // the cork pops, the jug tilts and pours into the glass in the gap between the heroes
      const pop = P(1.6, 2.4, t); const cg = Y.cork;
      cg.position.set(-.66 - .5 * pop, .33 + .6 * Math.sin(pop * PI), 0); cg.rotation.z = pop * 6; cg.visible = t < 2.5;
      const tilt = sm(P(2.4, 3.2, t)) * (1 - sm(P(11.6, 12.4, t)));
      Y.jug.rotation.z = .12 * tilt; Y.jug.position.y = Y.hy + .3 * tilt;
      const r = .12 * tilt, tx = -.64 * Math.cos(r) - .33 * Math.sin(r), ty = -.64 * Math.sin(r) + .33 * Math.cos(r);
      const sx = Y.HX + HS * tx, sy = Y.hy + .3 * tilt + HS * ty, top = .03 + .2;
      const flow = sm(P(3.2, 3.7, t)) * (1 - sm(P(11.2, 11.8, t)));
      stream.visible = flow > .05; stream.scale.y = Math.max(.001, (sy - top) * flow); stream.position.set(sx, top + (sy - top) * flow / 2, -1.25);
      gl.g.position.x = sx; const fill = sm(P(3.7, 10, t)); gl.w.visible = fill > .02; gl.w.scale.y = Math.max(.001, fill);
      const ck = markSet(Wd, CK, [-3.0, 1.15, -1.2], popE(P(3.4, 4.1, t)) * .9, 0);
      sparkUp(SPK, t, 3.7, 10);
      TG.set(Wd.camObj ? belowOf(Wd, ck.p, .31 * ck.s + .2) : [-3.0, .9, -1.2], popE(P(4.1, 4.8, t)), 0, 1);
      eyes(Y, t, { smile: t > 3.5 ? 1 : .3, look: [-.6, -.1], talk: t > 5 && t < 12 ? .3 * talkAmt(t, 81) : 0 }, { smile: t > 3.5 ? 1 : .2, look: [-.3, -.2], talk: t > 1 && t < 3 ? .3 * talkAmt(t, 82) : 0 });
    });
    Wd.fixed.push(B); Wd.mustSee = [{ g: B, name: 's2-egg-ash-bread', from: 0, to: 14, minW: .1 }];
    Wd.occ = []; Wd.center = [LT, .8];
    Wd.cam = cam4(LT, .7, 14, 120, [4.5, 4, 3, 2.5]);
    return Wd;
  }

  // ================================================================ BEAT 3 (14, bad): two steaming pots slide in side by side; counter "1 2" on the wall; the barrier drops in front of the second pot, it slides back; cross + shock; label "שני תבשילים"
  function s3(dur) {
    const Wd = mkWorld({}); const Y = room(Wd, {});
    const B = board(Wd, 3.2, .68, 1.3, .85);
    const potA = makePot(B, [6.5, .03, -1.25], 0xc0392b), potB = makePot(B, [6.5, .03, -1.25], 0x5a7fa8);
    const bar = makeBar(B, [3.7, 1.4, -.65], 1.4);
    const CT = board(Wd, 3.2, 1.5, 1.3, .6);                  // the wall counter: dark frame, two discs, two digits (each on its own plane), right = first
    { const fr = box(1.2, .5, .04, 0x3a3a3a); fr.position.set(3.2, 1.5, WZ + .03); CT.add(fr); }
    const d1 = cyl(.2, .2, .04, 0xf5f0e6), d2 = cyl(.2, .2, .04, 0xf5f0e6);
    [[d1, 3.5], [d2, 2.9]].forEach(([d, x]) => { d.rotation.x = PI / 2; d.position.set(x, 1.5, WZ + .07); d.scale.setScalar(.001); CT.add(d); });
    const n1 = textPl(CT, .34, .34, '1', '#1f6a2a', [3.5, 1.5, WZ + .1], true), n2 = textPl(CT, .34, .34, '2', '#8a1a1a', [2.9, 1.5, WZ + .1], true);
    n1.visible = n2.visible = false;
    const CX = mark3d(Wd, 'cross', .45), SK = shock(Wd, 0xff5a5a);
    const LBL = T2(Wd, 1.15, 'שני תבשילים', REDP, .26);
    Wd.on(t => {
      sunSet(Y, t);
      const ka = sm(P(.4, 1.8, t)), kb = sm(P(1.2, 2.6, t)), back = sm(P(3.8, 5.6, t));
      potA.g.position.x = lerp(6.5, 2.8, ka); potB.g.position.x = lerp(6.5, 3.7, kb) + 1.1 * back;
      potA.g.position.y = .03 + .04 * Math.abs(Math.sin(ka * PI * 3)) * (1 - ka); potB.g.position.y = .03 + .04 * Math.abs(Math.sin(kb * PI * 3)) * (1 - kb);
      potA.st(t); potB.st(t);
      const s1k = popE(P(1.6, 2.1, t)), s2k = popE(P(2.6, 3.1, t));
      d1.scale.setScalar(Math.max(.001, s1k)); d2.scale.setScalar(Math.max(.001, s2k)); n1.visible = s1k > .5; n2.visible = s2k > .5;
      const drop = sm(P(3.0, 3.6, t)); bar.position.y = lerp(1.4, .03, drop); bar.rotation.z = .04 * Math.sin(t * 9) * (t > 3.6 && t < 5 ? 1 : 0);
      Y.plate.rotation.y = t > 3.4 && t < 9 ? .22 * Math.sin(t * 7) * (1 - P(7, 9, t)) : 0;
      const cr = markSet(Wd, CX, [3.7, 1.0, -1.2], popE(P(3.4, 4.1, t)) * .9, 0);
      SK.set(cr.p, P(3.4, 4.2, t), 1.2);
      LBL.set(Wd.camObj ? belowOf(Wd, cr.p, .31 * cr.s + .2) : [3.7, .8, -1.2], popE(P(4.1, 4.8, t)), 0, 1);
      eyes(Y, t, { smile: t > 3.4 ? -.5 : .2, look: [.8, -.1], surprise: t > 3.4 && t < 9 ? 1 : 0, talk: t > 5 && t < 12 ? .3 * talkAmt(t, 91) : 0 }, { smile: t > 3.4 ? -.4 : .2, look: [.6, -.1], surprise: t > 3.4 && t < 9 ? 1 : 0, talk: t > 1 && t < 3 ? .3 * talkAmt(t, 92) : 0 });
    });
    Wd.fixed.push(B, CT); Wd.mustSee = [{ g: B, name: 's3-two-pots', from: 0, to: 14, minW: .1 }, { g: CT, name: 's3-counter', from: 0, to: 14, minW: .06 }];
    Wd.occ = []; Wd.center = [RT, .8];
    Wd.cam = cam4(RT, .8, 14, 130, [4.5, 4, 3, 2.5]);
    return Wd;
  }

  // ================================================================ BEAT 4 (16, no mood): split floor: right = frying pan with a drumstick (= a cooked dish, red ring); left = cake slice (green ring); tag "נחשבים כתבשיל"
  function s4(dur) {
    const Wd = mkWorld({}); const Y = room(Wd, {});
    const BR = board(Wd, 2.9, .68, 1.0, .85), BL = board(Wd, -2.9, .68, 1.0, .85);
    const pan = makePan(BR, [7, .03, -1.3]), cake = makeCake(BL, [-7, .03, -1.3]);
    const ringR = makeRing(Wd, [3.0, 0, -1.3], .7, 0xd33b3b), ringG = makeRing(Wd, [-3.1, 0, -1.3], .6, 0x3f9a4a);
    const CD = board(Wd, 3.1, 1.5, 1.5, .6);                    // wall card: pan icon  =  pot icon
    const card = new THREE.Group(); CD.add(card); card.visible = false;
    { const pi = cyl(.16, .14, .05, 0x26282c); pi.position.set(3.45, 1.5, WZ + .05); card.add(pi);
      const ph = box(.2, .03, .04, 0x3a2a1a); ph.position.set(3.67, 1.5, WZ + .05); card.add(ph);
      textPl(card, .3, .3, '=', '#8a1a1a', [3.0, 1.5, WZ + .05], true);
      const po = cyl(.15, .13, .2, 0x8c9099); po.position.set(2.55, 1.5, WZ + .06); card.add(po);
      [-1, 1].forEach(s => { const h = box(.1, .04, .04, 0x2b2b2b); h.position.set(2.55 + s * .2, 1.52, WZ + .06); card.add(h); });
      const lid = box(.3, .04, .06, 0x4a4f58); lid.position.set(2.55, 1.62, WZ + .06); card.add(lid); }
    const SPK = sparks(Wd, [-3.1, 1.0, -1.3], .25);
    const TG = T2(Wd, 1.3, 'נחשבים כתבשיל', REDP, .28);
    Wd.on(t => {
      sunSet(Y, t);
      const kp = sm(P(.5, 2.0, t)), kc = sm(P(.8, 2.4, t));
      pan.g.position.x = lerp(7, 2.9, kp); cake.position.x = lerp(-7, -2.9, kc); cake.position.y = .03 + .05 * Math.abs(Math.sin(kc * PI * 3)) * (1 - kc);
      pan.st(t); card.visible = t > 2.2; card.scale.setScalar(1);
      const rr = popE(P(2.6, 3.2, t)), rg = popE(P(3.2, 3.8, t));
      ringR.visible = rr > .05; ringR.scale.setScalar(Math.max(.001, rr) * (1 + .05 * Math.sin(t * 6)));
      ringG.visible = rg > .05; ringG.scale.setScalar(Math.max(.001, rg) * (1 + .05 * Math.sin(t * 6)));
      sparkUp(SPK, t, 3.4, 14);
      TG.set([3.0, .95, -.7], popE(P(3.6, 4.4, t)), 0, 1);
      eyes(Y, t, { smile: .3, look: [-.4, -.1], talk: t > 5 && t < 14 ? .3 * talkAmt(t, 101) : 0 }, { smile: .3, look: [.4, -.1], talk: t > 2 && t < 5 ? .3 * talkAmt(t, 102) : 0 });
    });
    Wd.fixed.push(BR, BL, CD); Wd.mustSee = [{ g: BR, name: 's4-pan', from: 0, to: 16, minW: .08 }, { g: BL, name: 's4-cake', from: 0, to: 16, minW: .08 }];
    Wd.occ = []; Wd.center = [0, .8];
    Wd.cam = cuts([
      [5, V(orbitShot, [0, .75, -1.4], 5, [6.0, 5.8], [.5, .45], [-4, 4], [42, 42], 141)],
      [4.5, V(pushIn, [0, .75, -1.4], 4.5, [5.8, 5.5], [.45, .4], [4, -4], [42, 40], 142, [1.5])],
      [3.5, V(orbitShot, [0, .7, -1.4], 3.5, [5.5, 5.7], [.4, .45], [-4, 5], [40, 42], 143)],
      [3, V(pullOut, [0, .75, -1.4], 3, [5.6, 6.2], [.45, .55], [4, -3], [42, 42], 144)]]);
    return Wd;
  }

  // ================================================================ BEAT 5 (14, bad): the wine bottle and the juice carton glide toward the plate; the barrier drops in front; they slide back; cross + shock beside the carton; label "מיצי פירות"
  function s5(dur) {
    const Wd = mkWorld({}); const Y = room(Wd, {});
    const B = board(Wd, -2.85, .68, 1.3, .85);
    const bot = makeBottle(B, [-6.5, .03, -1.3]), car = makeCarton(B, [-6.5, .03, -1.3]);
    const bar = makeBar(B, [-3.1, 1.4, -.65], 1.5);
    const CX = mark3d(Wd, 'cross', .45), SK = shock(Wd, 0xff5a5a);
    const LBL = T2(Wd, 1.0, 'מיצי פירות', REDP, .28);
    Wd.on(t => {
      sunSet(Y, t);
      const kc = sm(P(.3, 1.8, t)), kb = sm(P(.7, 2.2, t)), bk = sm(P(3.6, 5.2, t));
      car.position.x = lerp(-6.5, -2.45, kc) - .9 * bk; bot.position.x = lerp(-6.5, -3.5, kb) - .9 * bk;
      car.position.y = .03 + .04 * Math.abs(Math.sin(kc * PI * 3)) * (1 - kc); bot.position.y = .03 + .04 * Math.abs(Math.sin(kb * PI * 3)) * (1 - kb);
      const wob = t > 5.5 ? .06 * Math.sin(t * 5) : 0; car.rotation.z = wob; bot.rotation.z = -wob;
      const drop = sm(P(2.4, 3.0, t)); bar.position.y = lerp(1.4, .03, drop); bar.rotation.z = .04 * Math.sin(t * 9) * (t > 3 && t < 4.6 ? 1 : 0);
      Y.plate.rotation.y = t > 3.2 && t < 9 ? .22 * Math.sin(t * 7) * (1 - P(7, 9, t)) : 0;
      const cr = markSet(Wd, CX, [-3.0, 1.05, -1.2], popE(P(3.2, 3.9, t)) * .9, 0);
      SK.set(cr.p, P(3.2, 4.0, t), 1.2);
      LBL.set(Wd.camObj ? belowOf(Wd, cr.p, .31 * cr.s + .2) : [-3.0, .85, -1.2], popE(P(3.9, 4.6, t)), 0, 1);
      eyes(Y, t, { smile: t > 3.2 ? -.5 : .2, look: [-.8, -.1], surprise: t > 3.2 && t < 9 ? 1 : 0, talk: t > 5 && t < 12 ? .3 * talkAmt(t, 111) : 0 }, { smile: t > 3.2 ? -.4 : .2, look: [-.6, -.1], surprise: t > 3.2 && t < 9 ? 1 : 0, talk: t > 1 && t < 3 ? .3 * talkAmt(t, 112) : 0 });
    });
    Wd.fixed.push(B, car, bot); Wd.mustSee = [{ g: B, name: 's5-bottle-carton-bar', from: 0, to: 14, minW: .1 }];
    Wd.occ = []; Wd.center = [LT, .8];
    Wd.cam = cam4(LT, .75, 14, 150, [4.5, 4, 3, 2.5]);
    return Wd;
  }

  // ================================================================ BEAT 6 (14, good): the tea cup and the coffee mug slide in beside the jug, steam lines curling; both heroes smile; check + sparkles; tag "תה וקפה"
  function s6(dur) {
    const Wd = mkWorld({}); const Y = room(Wd, {});
    const B = board(Wd, 3.2, .68, 1.5, .85);
    const tea = makeTea(B, [6.5, .03, -1.25]), mug = makeMug(B, [6.5, .03, -1.3]);
    const CK = mark3d(Wd, 'check', .45), SPK = sparks(Wd, [3.0, 1.2, -1.2], .2);
    const TG = T2(Wd, 1.0, 'תה וקפה', GREENP);
    Wd.on(t => {
      sunSet(Y, t);
      const ka = sm(P(.4, 1.9, t)), kb = sm(P(1.0, 2.5, t));
      tea.g.position.x = lerp(6.5, 2.8, ka); mug.g.position.x = lerp(6.5, 3.7, kb);
      tea.g.position.y = .03 + .04 * Math.abs(Math.sin(ka * PI * 3)) * (1 - ka); mug.g.position.y = .03 + .04 * Math.abs(Math.sin(kb * PI * 3)) * (1 - kb);
      tea.st(t); mug.st(t);
      const ck = markSet(Wd, CK, [3.0, 1.15, -1.2], popE(P(2.8, 3.5, t)) * .9, 0);
      sparkUp(SPK, t, 3.1, 12);
      TG.set(Wd.camObj ? belowOf(Wd, ck.p, .31 * ck.s + .2) : [3.0, .9, -1.2], popE(P(3.5, 4.2, t)), 0, 1);
      eyes(Y, t, { smile: t > 2.8 ? 1 : .3, look: [.8, -.1], talk: t > 5 && t < 12 ? .3 * talkAmt(t, 121) : 0 }, { smile: t > 2.8 ? 1 : .3, look: [.6, -.1], talk: t > 1 && t < 3 ? .3 * talkAmt(t, 122) : 0 });
    });
    Wd.fixed.push(B); Wd.mustSee = [{ g: B, name: 's6-tea-coffee', from: 0, to: 14, minW: .1 }];
    Wd.occ = []; Wd.center = [RT, .8];
    Wd.cam = cam4(RT, .75, 14, 160, [4.5, 4, 3, 2.5]);
    return Wd;
  }

  // ================================================================ ANSWER (20): slow crane over the floor cloth (on a low riser so it stays in view): plate and jug smiling at the sides; bread, egg with ash dish, tea cup on the cloth; window and calendar behind; no cross
  function answer(dur) {
    const Wd = mkWorld({}); const Y = room(Wd, { y: .85, hx: 2.0, riser: true, cal: [2.7, 2.1], win: [-3.1, 2.45] });
    const L = .88;
    makeBread(Wd, [-3.05, L, -.6]); const eg = makeEgg(Wd, [-3.0, L, -1.15]); eg.sp.forEach(b => { b.visible = true; });
    makeAsh(Wd, [-3.2, L, -1.8]); const te = makeTea(Wd, [3.1, L, -.9]);
    Wd.on(t => {
      sunSet(Y, t); te.st(t);
      eyes(Y, t, { smile: 1, look: [.2, .2], talk: .4 * talkAmt(t, 3) }, { smile: 1, look: [-.2, .2], talk: .3 * talkAmt(t, 4) });
    });
    Wd.occ = []; Wd.center = [0, 1.3]; Wd.ansD = 6.4;
    Wd.camAns = cuts([[dur, HH(crane([0, 1.6, -1.0], { dur: dur, dist0: 5.2, dist1: 4.8, h0: .9, h1: 1.6, a0: 8, a1: -6, fov0: 42, fov1: 42, ease: 'out' }), 25)]]);
    return Wd;
  }

  return { hook, scenes: [s1, s2, s3, s4, s5, s6], answer };
};

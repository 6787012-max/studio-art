// shabbat-g73 story (28/12/2026) - peeling: knife or peeler. Talking objects only, no human figures.
// Built from shabbat-g72 (frame-fit block, tags, faces, camera helpers) and the flat cucumber of shabbat-g68.
window.STORY = function (K) {
  const { THREE, box, cyl, ball, mkWorld, cuts, pullOut, truck, crane, insert, handheld, punch, pushIn, face, talkAmt,
          mark3d, shock, popE, ease, prog, lerp, clamp, texPlane, bill, fitText, FONT } = K;
  const PI = Math.PI, sm = ease.sm, P = (a, b, t) => prog(t, a, b);
  const HH = (c, sd) => handheld(c, .03, sd);
  const cl = (x, a, b) => Math.min(b, Math.max(a, x));
  const WZ = -1.87, WP = -1.885;                     // wall plates: texts just in front of the wall (face at -1.9); backing plates 0.015 in front, wall material, no outline
  const WALLC = 0xdbeaf1;
  const RED = 0xd42a2a, GRN = 0x3f9a4a, GOLD = 0xffd060, BLU = 0x2f6ad0, GREY = 0x9a9a9a;
  const BLK = 0x222222, WHITE = 0xfbfbfb, TUBEC = 0xe5553d, BRC = 0x3b86d8;
  const INK = '#1f2a44';
  const LC = .52, HZ0 = -.3, HS = 1.2, PY = 1.85, PSC = .7;               // counter top, hero z, hero scale
  const ST = { gold: ['#fff4c2', '#7a5a00', '#d9a63a'], green: ['#f6fff2', '#1f6a2a', '#3f9a4a'], blue: ['#d9eaff', '#14408f', '#2f6ad0'],
               orange: ['#ffe4c4', '#8a3a00', '#e07a20'], grey: ['#ececec', '#4a4a4a', '#9a9a9a'], red: ['#ffe2e0', '#8a1a1a', '#d42a2a'] };
  // ---------------------------------------------------------------- frame fit: labels and marks are slid along the camera ray into the safe frame
  // NDC x -0.80..0.80, y -0.33..0.60 (the check limit is x +-0.86, y -0.40..0.66), so no shot can cut them. An anchor that is already inside and free stays where it is.
  // Each placed item registers its screen rect for the frame (Wd.slots); the next one avoids the heroes (their whole rect), Wd.fixed objects and the earlier slots.
  const FX = .80, FYL = -.33, FYH = .60;
  const _v = new THREE.Vector3(), _q = new THREE.Quaternion(), _b = new THREE.Box3();
  function objRect(cam, o) {   // NDC rect of an object's box, projected by hand (the camera matrices are not refreshed yet when the updaters run)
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
    const hw0 = w * se / 2 / (d * tn * asp), hh0 = (h + (up || 0)) * se / 2 / (d * tn);
    const sh0 = (up || 0) * se / 2 / (d * tn);
    const rects = (Wd.slots ||= []).slice();
    for (const o of Wd.heroes || []) { if (isVis(o)) { const r = objRect(cam, o); if (r) rects.push(r); } }
    for (const o of Wd.fixed || []) { if (isVis(o)) { const r = objRect(cam, o); if (r) rects.push(r); } }
    let bx = 0, by = 0, hw = hw0, hh = hh0, found = false, shf = 0;
    for (const f of [1, .85, .72]) {   // when the crowded frame has no free spot, the item shrinks a little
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
    const dd = Math.min(d, 3.2);   // drawn nearer than the table edge and the props, so nothing can stand in front of it (same apparent size)
    by -= shf;
    _v.set(bx * dd * tn * asp, by * dd * tn, -dd).applyQuaternion(cam.quaternion).add(cam.position);
    return { p: [_v.x, _v.y, _v.z], s: se * dd / d, d: dd, tn };
  }
  // ---- world: a room corner
  const kW = () => mkWorld({ skyTop: 0xbfe6ff, skyBottom: 0xfff4e0, fogColor: 0xf3e6d0, fogNear: 26, fogFar: 100, hemi: 1.0, sun: .8, sunPos: [-9, 22, 12], shadowExt: 10 });
  const kWf = () => { const Wd = kW(); Wd.on((t, cam) => { Wd.camObj = cam; Wd.slots = []; }); return Wd; };
  // ---------------------------------------------------------------- tags and text planes
  function bb(Wd, w, h, draw, cw) {
    const m = texPlane(w, h, draw, { cw: cw || 512, ro: 9 }), g = new THREE.Group(), inner = new THREE.Group(); inner.add(m); g.add(inner); g.visible = false; Wd.add(g); bill(Wd, g);
    return { g, m, set(pos, s, rz, a) { g.visible = s > .01 && (a === undefined || a > .01); if (!g.visible) return; g.position.set(pos[0], pos[1], pos[2]); inner.scale.setScalar(s); inner.rotation.z = rz || 0; m.material.opacity = a === undefined ? 1 : a; } };
  }
  const drawTag = (text, st) => (c, W, H) => {
    c.fillStyle = st[0]; c.beginPath(); c.roundRect(W * .03, H * .06, W * .94, H * .88, H * .3); c.fill(); c.lineWidth = H * .07; c.strokeStyle = st[2]; c.stroke();
    c.direction = 'rtl'; c.textAlign = 'center'; c.textBaseline = 'middle'; const f = fitText(c, text, { maxW: W * .86, maxLines: 1, max: H * .62, min: H * .2, lh: 1.1 });
    c.font = `700 ${f.size}px ${FONT}`; c.fillStyle = st[1]; c.fillText(f.lines[0] || '', W / 2, H * .54);
  };
  const drawText = (text, col) => (c, W, H) => {
    c.direction = 'rtl'; c.textAlign = 'center'; c.textBaseline = 'middle'; const f = fitText(c, text, { maxW: W * .9, maxLines: 1, max: H * .66, min: H * .2, lh: 1.1 });
    c.font = `700 ${f.size}px ${FONT}`; c.fillStyle = col; c.fillText(f.lines[0] || '', W / 2, H * .54);
  };
  const tag = (Wd, text, style, w) => {
    const ww = Math.min(w, .72), hh = .42, o = bb(Wd, ww, hh, drawTag(text, ST[style]), w > 1.6 ? 900 : 520), raw = o.set;
    o.set = (pos, sc, rz, a) => {
      if (!Wd.camObj || sc <= .01 || (a !== undefined && a <= .01)) { raw(pos, sc, rz, a); return null; }
      const r = placeFit(Wd, pos, ww, hh, sc, .6, .3, 0); raw(r.p, r.s, rz, a); return r;
    };
    return o;
  };
  // N words = N text planes (one canvas per word), placed as one block, right-to-left (the first word on the right)
  const tagN = (Wd, words, style) => {
    const ww = .5, hh = .36, gp = .03, n = words.length, W = ww * n + gp * (n - 1);
    const os = words.map(w1 => bb(Wd, ww, hh, drawTag(w1, ST[style]), 360));
    return { gs: os.map(o => o.g), set(pos, sc) {
      if (!Wd.camObj || sc <= .01) { os.forEach(o => o.set(pos, 0)); return; }
      const r = placeFit(Wd, pos, W, hh, sc, .3 * n, .3, 0), rt = new THREE.Vector3(1, 0, 0).applyQuaternion(Wd.camObj.quaternion);
      os.forEach((o, i) => { const off = ((n - 1) / 2 - i) * (ww + gp) * r.s; o.set([r.p[0] + rt.x * off, r.p[1] + rt.y * off, r.p[2] + rt.z * off], r.s); });
    } };
  };
  // ---------------------------------------------------------------- flat helpers
  const flat = col => new THREE.MeshBasicMaterial({ color: col, side: THREE.DoubleSide });
  // a clear measuring plane (draws nothing) in front of a prop or diagram, so the checks see where it really is
  function ghost(par, x, y, z, w, h) { const m = texPlane(w, h, () => {}, { cw: 64 }); m.position.set(x, y, z); m.material.depthWrite = false; par.add(m); return m; }
  const shp = fn => { const s = new THREE.Shape(); fn(s); return new THREE.ShapeGeometry(s, 16); };
  const part = (par, geo, col, x, y, z) => { const m = new THREE.Mesh(geo, flat(col)); m.position.set(x || 0, y || 0, z || 0); par.add(m); return m; };
  const rect = (w, h) => new THREE.PlaneGeometry(w, h);
  const circ = r => new THREE.CircleGeometry(r, 18);
  const rr = (w, h, r) => shp(p => { const x = -w / 2, y = -h / 2; p.moveTo(x + r, y); p.lineTo(x + w - r, y); p.quadraticCurveTo(x + w, y, x + w, y + r); p.lineTo(x + w, y + h - r); p.quadraticCurveTo(x + w, y + h, x + w - r, y + h); p.lineTo(x + r, y + h); p.quadraticCurveTo(x, y + h, x, y + h - r); p.lineTo(x, y + r); p.quadraticCurveTo(x, y, x + r, y); });
  const tri = (w, h) => shp(p => { p.moveTo(-w / 2, 0); p.lineTo(w / 2, 0); p.lineTo(0, h); p.lineTo(-w / 2, 0); });
  const tr = m => { m.material.transparent = true; return m; };
  // wall diagram group at (x, y) on the wall; backing plate in the wall's own material, 0.015 in front of the wall, no outline
  function wallG(Wd, x, y, s, pw, ph) {
    const g = new THREE.Group(); g.position.set(x, y, WZ + .02); g.scale.setScalar(s); Wd.add(g);
    g.add(box(pw, ph, .02, WALLC, { pos: [0, 0, -.035 / s], ink: false }));
    ghost(g, 0, 0, .03, pw - .05, ph - .05);   // first plane of the group = what the checks measure
    return g;
  }

  /*SHAPES*/
  // flat prop outlines: [hex colour, points]; drawn in this order (first = back)
  const DK = 0x2b2b33;
  const bez = (p0, p1, p2, p3, n) => Array.from({ length: n + 1 }, (_, i) => { const u = i / n, v = 1 - u; return [0, 1].map(k => v * v * v * p0[k] + 3 * v * v * u * p1[k] + 3 * v * u * u * p2[k] + u * u * u * p3[k]); });
  const oval = (rx, ry, x, y, n) => Array.from({ length: n || 32 }, (_, i) => { const a = i / (n || 32) * 2 * Math.PI; return [(x || 0) + rx * Math.cos(a), (y || 0) + ry * Math.sin(a)]; });
  const rbox = (x0, x1, y0, y1, r) => { const q = (cx, cy, a0) => Array.from({ length: 7 }, (_, i) => { const a = a0 + i / 6 * Math.PI / 2; return [cx + r * Math.cos(a), cy + r * Math.sin(a)]; }); return q(x1 - r, y1 - r, 0).concat(q(x0 + r, y1 - r, Math.PI / 2), q(x0 + r, y0 + r, Math.PI), q(x1 - r, y0 + r, 1.5 * Math.PI)); };
  const limb = (a, b, w) => { const dx = b[0] - a[0], dy = b[1] - a[1], l = Math.hypot(dx, dy), nx = -dy / l * w / 2, ny = dx / l * w / 2; return [[a[0] + nx, a[1] + ny], [a[0] - nx, a[1] - ny], [b[0] - nx, b[1] - ny], [b[0] + nx, b[1] + ny]]; };
  // KNIFE, horizontal: long silver blade (straight lower edge, rounded tip on the left) + short brown handle with two rivets
  const bladeP = d => [[.3 + d, .15 + d], [-.6, .15 + d]].concat(bez([-.6, .15 + d], [-.9 - d, .15 + d], [-1.02 - d * 1.4, -.02], [-.9 - d, -.13 - d], 10), [[-.86, -.14 - d], [.3 + d, -.14 - d]]);
  const KNIFE = [[DK, bladeP(.03)], [0xc3ced9, bladeP(0)], [0xf4f8fc, [[-.88, -.12], [.29, -.12], [.29, -.055], [-.9, -.055]]],
    [DK, rbox(.27, 1.03, -.2, .21, .13)], [0x8a4f22, rbox(.3, 1.0, -.17, .18, .11)],
    [DK, oval(.075, .075, .5, .005, 16)], [0xf0e0b0, oval(.05, .05, .5, .005, 16)], [DK, oval(.075, .075, .8, .005, 16)], [0xf0e0b0, oval(.05, .05, .8, .005, 16)]];
  // Y PEELER: thick handle bar, wide fork, narrow blade across the fork with a long slot
  const PEELC = 0x1f8fb0;
  const PEELER = [[DK, rbox(-.1, .9, -.16, .16, .15)], [DK, limb([.05, .02], [-.68, .37], .19)], [DK, limb([.05, -.02], [-.68, -.37], .19)],
    [PEELC, limb([.06, .02], [-.69, .375], .13)], [PEELC, limb([.06, -.02], [-.69, -.375], .13)], [PEELC, rbox(-.07, .87, -.13, .13, .125)],
    [0x9fe0ee, rbox(.2, .34, -.13, .13, .02)], [0x9fe0ee, rbox(.46, .6, -.13, .13, .02)],
    [DK, rbox(-.86, -.63, -.45, .45, .09)], [0xc3ced9, rbox(-.835, -.655, -.425, .425, .07)], [DK, rbox(-.775, -.715, -.28, .28, .028)],
    [DK, oval(.05, .05, -.745, .355, 12)], [DK, oval(.05, .05, -.745, -.355, 12)]];
  // APPLE: two bumps on top, stem, one leaf
  const appleP = s => { const r = bez([0, .28], [.14, .52], [.6, .46], [.57, .0], 16).concat(bez([.57, .0], [.54, -.4], [.26, -.6], [0, -.47], 16).slice(1)); return r.concat(r.slice(1, -1).reverse().map(p => [-p[0], p[1]])).map(p => [p[0] * s, p[1] * s]); };
  const APPLE = [[DK, appleP(1.06)], [0xd8362c, appleP(1)], [DK, limb([0, .26], [.07, .6], .11)], [0x7a4a1e, limb([.002, .27], [.067, .58], .06)],
    [DK, bez([.07, .46], [.16, .68], [.36, .68], [.47, .55], 10).concat(bez([.47, .55], [.34, .4], [.18, .38], [.07, .46], 10))],
    [0x4caf50, bez([.11, .47], [.18, .63], [.33, .63], [.43, .55], 10).concat(bez([.43, .55], [.32, .44], [.2, .42], [.11, .47], 10))]];
  // PLATE, seen a little from above
  const PLATE = [[DK, oval(.6, .17)], [0xffffff, oval(.575, .148)], [0x3b86d8, oval(.45, .105, 0, .005)], [0xeef3f8, oval(.4, .082, 0, .005)]];
  // CUCUMBER icon, lengthwise: pale inside with seeds; the dark peel is a separate strip along its upper side
  const CW2 = 1.35, CH2 = .2;
  const cukeP = d => rbox(-CW2 - d, CW2 + d, -CH2 - d, CH2 + d, CH2 + d);
  const CUKEI = [[0x1d4f22, cukeP(.035)], [0xd8f0b0, cukeP(0)], [0xb4dc86, rbox(-CW2 + .14, CW2 - .14, -.075, .075, .075)]]
    .concat(Array.from({ length: 13 }, (_, i) => [0x7fae4e, oval(.045, .025, -1.08 + i * .18, i % 2 ? .03 : -.03, 10)]));
  const topY = x => { const a = Math.abs(x) - (CW2 - CH2); return a <= 0 ? CH2 : Math.sqrt(Math.max(0, CH2 * CH2 - a * a)); };
  const PEEL_N = 30, PEEL_X = i => -CW2 + i * 2 * CW2 / PEEL_N;
  const peelSeg = i => { const a = PEEL_X(i), b = PEEL_X(i + 1) + .004, xs = [a, (a + b) / 2, Math.min(b, CW2)]; return xs.map(x => [x, topY(x) + .075]).concat(xs.slice().reverse().map(x => [x, topY(x) - .06])); };
  /*END*/

  // ---------------------------------------------------------------- props: heroes = flat-lying CUCUMBER (left) + low wide white SALAD BOWL (right), side by side on the counter
  const CUKE = 0x2f7d32, CUKED = 0x1d4f22, STRIPE = 0xa6d96a, BOWL = 0xf7f7f2, CREAM = 0xfff4d2, DARK = 0x2b2b33;
  const noShadow = m => { m.g.traverse(o => { o.castShadow = false; }); return m; };
  const pulse = t => 1 + .04 * Math.sin(t * 3), wob = t => .06 * Math.sin(t * 3);
  const heroArc = f => f.g.children[0].children.find(m => m.geometry && m.geometry.type === 'TorusGeometry');
  const word = (g, text, col, w, h, x, y, z) => { const m = texPlane(w, h, drawText(text, col), { cw: 256 }); m.position.set(x, y, z === undefined ? .03 : z); g.add(m); return m; };
  const poly = pts => shp(p => { p.moveTo(pts[0][0], pts[0][1]); for (let i = 1; i < pts.length; i++) p.lineTo(pts[i][0], pts[i][1]); p.lineTo(pts[0][0], pts[0][1]); });
  const draw = (par, layers, z) => layers.map((l, i) => part(par, poly(l[1]), l[0], 0, 0, (z || .006) + i * .0012));
  // a wall item: clear measuring plane in front (first plane = what the checks measure); name -> userData.box for the layout check
  function item(Wd, name, x, y, w, h) {
    const g = new THREE.Group(); g.position.set(x, y, WZ + .02); Wd.add(g);
    ghost(g, 0, 0, .06, w, h);
    if (name) g.userData.box = name;
    return g;
  }
  // one word on a flat plaque; .face = the coloured field (it lights up)
  const plq = (g, text, x, y, w, h, bg, ink) => {
    part(g, rr(w, h, .08), DARK, x, y, .008); const face_ = part(g, rr(w - .06, h - .06, .06), bg === undefined ? CREAM : bg, x, y, .012);
    word(g, text, ink || INK, w - .12, h - .1, x, y, .022);
    return face_;
  };
  const plaqueI = (Wd, text, x, y, w, h, bg, ink) => { const g = item(Wd, 'plaque ' + text, x, y, w, h); g.userData.face = plq(g, text, 0, 0, w, h, bg, ink); return g; };
  const glow = (par, w, h, col) => { const m = part(par, rr(w, h, .2), col === undefined ? 0xffe9a0 : col, 0, 0, .002); m.visible = false; return m; };
  // ---- the wall icons (same outline points as the silhouettes that were checked)
  const knifeIcon = (Wd, x, y) => { const g = item(Wd, 'knife', x, y, 2.08, .42); draw(g, KNIFE); return g; };
  const peelerIcon = (Wd, x, y) => { const g = item(Wd, 'peeler', x, y, 1.76, .9); draw(g, PEELER); return g; };
  // the cucumber icon; peel(x) = everything left of x is already peeled
  function cukeIcon(Wd, x, y) {
    const g = item(Wd, 'cucumber icon', x, y, 2.76, .5);
    draw(g, CUKEI);
    const segs = Array.from({ length: PEEL_N }, (_, i) => { const m = part(g, poly(peelSeg(i)), CUKE, 0, 0, .03); m.userData.cx = (PEEL_X(i) + PEEL_X(i + 1)) / 2; return m; });
    return { g, peel: (from, to) => segs.forEach(m => { m.visible = !(m.userData.cx >= from && m.userData.cx <= to); }) };
  }
  // a flat ribbon of peel along a centre line: dark band with a light middle line
  function ribbon(par, n, z, cols) {
    const mk = (col, dz) => {
      const geo = new THREE.BufferGeometry(); geo.setAttribute('position', new THREE.BufferAttribute(new Float32Array(n * 6), 3));
      const ix = []; for (let i = 0; i < n - 1; i++) ix.push(i * 2, i * 2 + 1, i * 2 + 2, i * 2 + 1, i * 2 + 3, i * 2 + 2); geo.setIndex(ix);
      const m = new THREE.Mesh(geo, flat(col)); m.position.z = z + dz; m.frustumCulled = false; par.add(m); return m;
    };
    const [c0, c1, c2, w2] = cols || [DARK, CUKE, STRIPE, .26];
    const layers = [[mk(c0, 0), 1.28], [mk(c1, .002), 1], [mk(c2, .004), w2]];
    return (pts, w) => layers.forEach(([m, k]) => {
      const a = m.geometry.attributes.position.array;
      pts.forEach((p, i) => {
        const q = pts[Math.min(n - 1, i + 1)], o = pts[Math.max(0, i - 1)], dx = q[0] - o[0], dy = q[1] - o[1], l = Math.hypot(dx, dy) || 1, nx = -dy / l * w * k / 2, ny = dx / l * w * k / 2;
        a.set([p[0] + nx, p[1] + ny, 0, p[0] - nx, p[1] - ny, 0], i * 6);
      });
      m.geometry.attributes.position.needsUpdate = true; m.geometry.computeBoundingBox(); m.geometry.computeBoundingSphere();
    });
  }
  // the measuring plane of a ribbon (first child) covers the ribbon itself
  const fit = (g, pts) => { const X = pts.map(p => p[0]), Y = pts.map(p => p[1]), a = Math.min(...X), b = Math.max(...X), c = Math.min(...Y), d = Math.max(...Y); g.children[0].position.set((a + b) / 2 - g.position.x, (c + d) / 2 - g.position.y, .06); g.children[0].scale.set(Math.max(.05, b - a), Math.max(.05, d - c), 1); };
  // a curling centre line: starts at (x, y) with heading a and curls more and more
  const curl = (n, x, y, len, a, k) => { const out = [[x, y]]; let px = x, py = y; for (let i = 1; i < n; i++) { const s = i / (n - 1), h = a + k * s * s; px += Math.cos(h) * len / (n - 1); py += Math.sin(h) * len / (n - 1); out.push([px, py]); } return out; };

  function mkBase(Wd, L, o) {
    o = o || {};
    const bx = o.bx === undefined ? -2.0 : o.bx, nx = o.nx === undefined ? 1.95 : o.nx, hs = o.hs || .92;
    const add = (m, p) => { m.position.set(p[0], p[1], p[2]); Wd.add(m); return m; };
    add(box(14, 6, .3, WALLC), [0, 3, -2.05]);
    for (let i = -8; i <= 8; i++) add(box(.014, 6, .004, 0xb3cfda, { ink: false }), [i * .8, 3, -1.898]);
    for (let j = 1; j <= 7; j++) add(box(14, .014, .004, 0xb3cfda, { ink: false }), [0, j * .8, -1.898]);
    add(box(14, .12, 6, 0xcfc6b8), [0, -.06, .5]);
    add(box(7.6, L, 2.25, 0xf2eee6, { ink: false }), [0, L / 2, -.775]);
    const sign = texPlane(.74, .31, drawTag('שבת', ST.gold), { cw: 360 }); sign.position.set(o.sx === undefined ? 2.9 : o.sx, o.sy === undefined ? 2.3 : o.sy, WZ + .03); sign.userData.box = 'tag shabbat'; Wd.add(sign);
    // hero 1: the CUCUMBER lying flat on its side, face on the long front side, a small stem at one end
    const R = .3;
    const BT = new THREE.Group(); BT.position.set(bx, L, HZ0); BT.scale.setScalar(hs * 1.05); Wd.add(BT);
    const body = cyl(R, R, .9, CUKE); body.rotation.z = PI / 2; body.position.set(0, R, 0); BT.add(body);
    for (const x of [-.45, .45]) { const e = ball(R, CUKE); e.position.set(x, R, 0); BT.add(e); }
    for (const a of [-.95, .95, 1.4]) BT.add(box(1.0, .028, .012, STRIPE, { pos: [0, R + Math.sin(a) * (R + .004), Math.cos(a) * (R + .004)], ink: false }));
    const stem = cyl(.06, .09, .14, CUKED); stem.rotation.z = PI / 2; stem.position.set(-.8, R, 0); BT.add(stem);
    const tg = new THREE.Group(); BT.add(tg); ghost(tg, 0, .3, R + .04, .9, .42);
    const bf = face(Wd, { w: .36, parent: BT, pos: [0, .27, R + .02], seed: 68 });
    // hero 2: the low wide white SALAD BOWL: rounded profile, open top
    const BN = new THREE.Group(); BN.position.set(nx, L, HZ0); BN.scale.setScalar(hs * 1.05); Wd.add(BN);
    const bw = new THREE.Group(); bw.scale.z = .55; BN.add(bw);
    const prof = [[0, .045], [.3, .05], [.5, .1], [.64, .19], [.73, .31], [.79, .45], [.81, .53]].map(p => new THREE.Vector2(p[0], p[1]));
    const foot = cyl(.34, .38, .07, 0xc9d6e4); foot.position.set(0, .035, 0); bw.add(foot);
    const skin = cyl(.1, .1, .1, BOWL).material.clone(); skin.side = THREE.DoubleSide;
    const shellM = new THREE.Mesh(new THREE.LatheGeometry(prof, 36), skin); bw.add(shellM);
    const ink = new THREE.Mesh(shellM.geometry, new THREE.MeshBasicMaterial({ color: DARK, side: THREE.BackSide })); ink.scale.set(1.03, 1.0, 1.03); bw.add(ink);
    const rim = cyl(.84, .84, .05, 0x3b86d8); rim.position.set(0, .545, 0); bw.add(rim);
    const inside = cyl(.76, .76, .012, 0xe7eef2); inside.position.set(0, .574, 0); bw.add(inside);
    const ng = new THREE.Group(); BN.add(ng); ghost(ng, 0, .3, .47, .9, .4);
    const nf = face(Wd, { w: .36, parent: BN, pos: [0, .24, .43], seed: 69 });
    const a1 = heroArc(bf), a2 = heroArc(nf);
    const S = { sign, BT, BN, tg, ng, bf, nf };
    S.faces = (t, a, b) => { bf.set(t, a); nf.set(t, b); if (!o.keepMouth) { a1.position.y -= .4 * .075; a2.position.y -= .4 * .075; } };
    S.idle = t => { BT.rotation.z = .02 * Math.sin(t * 1.7); BN.rotation.z = .012 * Math.sin(t * 1.3 + 1); };
    return S;
  }
  // camera: three shots (wide truck, medium push, close insert); lift: the camera looks a little lower, so the faces stay above a two-line caption
  const shots = (d, sd, lift) => { const L = lift === undefined ? 0 : lift, ty = 1.3 - L; return cuts([
    [d[0], HH(punch(truck([-.1, ty, -.3], { dur: d[0], dist0: 5.3, dist1: 5.15, h0: .6 + L, h1: .5 + L, a0: -4, a1: 3, fov0: 42, fov1: 42 }), [4.0]), sd)],
    [d[1], HH(pushIn([.06, ty, -.3], { dur: d[1], dist0: 5.15, dist1: 4.95, h0: .65 + L, h1: .55 + L, a0: 4, a1: -3, fov0: 42, fov1: 42 }), sd + 1)],
    [d[2], HH(insert([-.1, ty, -.3], { dur: d[2], dist0: 5.05, dist1: 4.95, h0: .4 + L, h1: .3 + L, a0: -3, a1: 3, fov0: 40, fov1: 40 }), sd + 2)]
  ]); };
  const finish = (Wd, S, occ, fixed) => { Wd.heroes = [S.BT, S.BN]; Wd.center = [0, 0]; Wd.occ = occ; Wd.fixed = [S.sign].concat(fixed); };
  const see = (g, name, from, to, minW) => ({ g, name, from, to, minW });
  // a check / cross: its place comes from the group of the thing it judges
  function judge(Wd, kind, col) {
    const ck = noShadow(mark3d(Wd, kind, .6)), sk = shock(Wd, col);
    return { g: ck.g, at(t, t0, g, dx, dy) {
      const cp = [g.position.x + dx, g.position.y + dy, WZ + .2];
      ck.set(cp, popE(P(t0, t0 + .6, t)) * .68 * pulse(t), wob(t)); sk.set([cp[0], cp[1], cp[2] - .05], P(t0, t0 + .7, t), .5);
    } };
  }

  // ---------------------------------------------------------------- 0. HOOK 0-14: close-up on the cucumber, pull out; sign "שבת"; knife and peeler light in turn; "?"
  function hook(dur) {
    const Wd = kWf(); const S = mkBase(Wd, LC, { sy: 2.02 });
    const KN = knifeIcon(Wd, -1.62, 2.02), PL = peelerIcon(Wd, 1.52, 2.02);
    const gk = glow(KN, 2.24, .64), gp = glow(PL, 1.9, 1.06);
    const Q = item(Wd, 'plaque question', 0, 2.02, .58, .58); word(Q, '?', INK, .55, .58, 0, 0, .022); part(Q, circ(.29), CREAM, 0, 0, .012);
    Wd.on(t => {
      S.idle(t); S.sign.visible = t >= 3; KN.visible = t >= 3; PL.visible = t >= 3; Q.visible = t >= 3.5;
      const turn = Math.floor(Math.max(0, t - 4) / 1.6) % 2;
      gk.visible = t > 4 && turn === 0; gp.visible = t > 4 && turn === 1;
      KN.scale.setScalar(gk.visible ? 1 + .03 * Math.sin(t * 6) : 1); PL.scale.setScalar(gp.visible ? 1 + .03 * Math.sin(t * 6) : 1);
      KN.rotation.z = .02 * Math.sin(t * 1.8); PL.rotation.z = .02 * Math.sin(t * 1.8 + 2);
      Q.scale.setScalar(Math.max(.001, popE(P(3.5, 4.3, t)) * (1 + .06 * Math.sin(t * 4))));
      S.faces(t, { talk: t > 2 ? .7 * talkAmt(t, 68) : 0, smile: .1, look: [t > 4 && turn ? .7 : .2, .6] }, { talk: t > 8 ? .45 * talkAmt(t, 69) : 0, smile: .2, look: [t > 4 && !turn ? -.7 : -.2, .6] });
    });
    Wd.mustSee = [see(S.tg, 'cucumber', .3, 14, .05), see(S.ng, 'salad bowl', 3.5, 14, .05), see(KN, 'knife', 3.5, 14, .16), see(PL, 'peeler', 3.5, 14, .16)];
    finish(Wd, S, [Q], [KN, PL, Q]); Wd.noQ = true;
    Wd.cam = cuts([
      [3, HH(pullOut([-2.0, .74, -.3], { dur: 3, dist0: 2.6, dist1: 3.3, h0: .15, h1: .35, a0: -8, a1: 4, fov0: 36, fov1: 40 }), 1)],
      [5, HH(truck([-.16, .98, -.3], { dur: 5, dist0: 5.45, dist1: 5.3, h0: .6, h1: .5, a0: -4, a1: 3, fov0: 42, fov1: 42 }), 2)],
      [6, HH(pullOut([0, 1.0, -.3], { dur: 6, dist0: 5.1, dist1: 5.45, h0: .45, h1: .7, a0: 4, a1: -3, fov0: 42, fov1: 42 }), 3)]
    ]);
    return Wd;
  }

  // ---------------------------------------------------------------- 1. BEAT 14-28: the peel ribbon lifts off and moves left to "קליפה"; the light inside stays by "אוכל"; "?" between
  function s1(dur) {
    const Wd = kWf(); const S = mkBase(Wd, LC, {});
    const C = cukeIcon(Wd, .85, 2.34);
    const R = item(Wd, null, 0, 0, 1, 1); const setR = ribbon(R, 30, .05);
    const pP = plaqueI(Wd, 'קליפה', -2.35, 1.72, 1.05, .44, 0xb9cf9c, '#24401c'), pF = plaqueI(Wd, 'אוכל', 1.55, 1.72, .9, .44, 0xffd24a);
    const Q = item(Wd, 'plaque question', -.45, 1.72, .46, .46); word(Q, '?', INK, .44, .46, 0, 0, .022); part(Q, circ(.23), CREAM, 0, 0, .012);
    const gf = glow(pF, 1.02, .56);
    Wd.on(t => {
      S.idle(t);
      const cut = sm(P(.8, 2.8, t)), go = sm(P(2.8, 4.4, t));
      const front = lerp(1.4, -1.4, cut); C.peel(front, 9);
      // attached: a straight band that rises from the cutting point and curls; then the whole ribbon drifts left above "קליפה"
      const len = Math.max(.05, 2.2 * cut), sx = lerp(.85 + front, -1.05, go), sy = lerp(2.43, 2.36, go) + .03 * Math.sin(t * 2.6) * go;
      const a = lerp(.35, 2.9, go), k = lerp(5.2, 5.6, go) + .35 * Math.sin(t * 2.2) * go;
      const pts = curl(30, sx, sy - R.position.y, len * lerp(.4, .62, go), a, k);
      setR(pts.map(p => [p[0] - R.position.x, p[1]]), .14); fit(R, pts);
      R.visible = t > .9; R.userData.box = t > 4.4 ? 'ribbon' : undefined;
      Q.scale.setScalar(Math.max(.001, popE(P(3.6, 4.4, t)) * (1 + .07 * Math.sin(t * 4))));
      gf.visible = t > 3 && Math.sin(t * 3) > -.2; pP.scale.setScalar(pulse(t));
      S.faces(t, { talk: .8 * talkAmt(t, 68), smile: .2, look: [t < 2.8 ? .7 : -.2, .6] }, { talk: .2 * talkAmt(t, 69), smile: .2, look: [t < 4 ? -.2 : -.7, .6], surprise: t > 4.4 && t < 5.6 ? .6 : 0 });
    });
    Wd.mustSee = [see(C.g, 'cucumber icon', .5, 14, .24), see(R, 'peel ribbon', 4.5, 14, .06), see(pP, 'plaque peel', .5, 14, .07), see(pF, 'plaque food', .5, 14, .07)];
    finish(Wd, S, [Q], [C.g, pP, pF, Q]);
    Wd.cam = shots([4.6, 4.7, 4.7], 5);
    return Wd;
  }

  // the time strip, right to left: "קילוף" -> gold "אכילה" with a flat plate (and, in beat 3, a far grey block "לאחר" "זמן")
  function mkStrip(Wd, o) {
    const G = item(Wd, 'strip', o.cx, 2.12, o.w, .95);
    const lx = x => x - o.cx;
    const sub = x => { const g = new THREE.Group(); g.position.set(lx(x), 0, 0); G.add(g); return g; };
    part(G, rect(o.w - .2, .11), DARK, .1, -.53, .004); part(G, rect(o.w - .22, .07), 0x6fb4e8, .1, -.53, .006);
    const hd = part(G, tri(.22, .2), DARK, -o.w / 2 + .2, -.53, .01); hd.rotation.z = PI / 2;
    const B0 = sub(o.x0); plq(B0, 'קילוף', 0, -.16, .9, .46);
    const B1 = sub(o.x1); const gl = part(B1, rr(1.62, 1.04, .14), 0xffc21a, 0, 0, .001);
    part(B1, rr(1.5, .94, .1), DARK, 0, 0, .004); const bgc = part(B1, rr(1.44, .88, .08), 0xffe27a, 0, 0, .007);
    const wm = word(B1, 'אכילה', INK, .9, .38, 0, .22, .022);
    const pl = new THREE.Group(); pl.position.set(0, -.25, .012); B1.add(pl); draw(pl, PLATE);
    return { g: G, B0, B1, gl, bgc, wm, pl, lx };
  }
  // the small peeled cucumber that travels on the strip
  function peeled(G) { const g = new THREE.Group(); G.add(g); g.scale.setScalar(.34); draw(g, CUKEI, .01); g.position.z = .04; return g; }

  // ---------------------------------------------------------------- 2. BEAT 28-42 (good): peeled at once into the gold block; the plate fills; "לאלתר"; check on the gold block
  function s2(dur) {
    const Wd = kWf(); const S = mkBase(Wd, LC, { sx: 2.92 });
    const T = mkStrip(Wd, { cx: .85, w: 3.0, x0: 2.05, x1: .25 });
    const v = peeled(T.g);
    const pL = plaqueI(Wd, 'לאלתר', -2.25, 2.12, 1.05, .46, 0xffd24a);
    const J = judge(Wd, 'check', 0x8fe0a0);
    Wd.on(t => {
      S.idle(t);
      const m = sm(P(1.0, 3.0, t));
      v.position.set(lerp(T.lx(2.05), T.lx(.25), m), lerp(.3, -.17, m) + .025 * Math.sin(t * 4), .05);
      T.gl.visible = t > 3.0; T.gl.scale.set(1 + .02 * Math.sin(t * 5), 1 + .03 * Math.sin(t * 5), 1);
      T.pl.scale.setScalar(1 + .2 * sm(P(2.9, 3.6, t)) + .03 * Math.sin(t * 5));
      pL.scale.setScalar(Math.max(.001, popE(P(2.6, 3.3, t)) * pulse(t)));
      J.at(t, 3.4, T.g, T.lx(.25) - 1.4, 0);
      const good = sm(P(3.4, 4.1, t));
      S.faces(t, { talk: .8 * talkAmt(t, 68), smile: .2 + .8 * good, look: [t < 2 ? .8 : .2, .6] }, { talk: .2 * talkAmt(t, 69), smile: .1 + .8 * good, look: [-.4, .6] });
    });
    Wd.mustSee = [see(T.g, 'time strip', .5, 14, .3), see(pL, 'plaque at once', 3.5, 14, .08)];
    finish(Wd, S, [J.g], [T.g, pL]);
    Wd.cam = shots([4.6, 4.7, 4.7], 9);
    return Wd;
  }

  // ---------------------------------------------------------------- 3. BEAT 42-56 (bad): the longer strip; the gold block is dim, the cucumber passes it to "לאחר" "זמן"; cross on the far side
  function s3(dur) {
    const Wd = kWf(); const S = mkBase(Wd, LC, { sx: 2.93 });
    const T = mkStrip(Wd, { cx: -.16, w: 4.95, x0: 1.95, x1: .6 });
    const far = new THREE.Group(); far.position.set(-1.75, 0, 0); T.g.add(far);
    part(far, rr(1.62, .94, .1), DARK, 0, 0, .004); const fbg = part(far, rr(1.56, .88, .08), 0xd6d6d6, 0, 0, .007);
    word(far, 'לאחר', '#3a3a3a', .7, .42, .37, .2, .022); word(far, 'זמן', '#3a3a3a', .7, .42, -.37, .2, .022);
    const v = peeled(T.g);
    const J = judge(Wd, 'cross', 0xff7a7a);
    T.gl.visible = false;
    Wd.on(t => {
      S.idle(t);
      const m = sm(P(.8, 3.6, t));
      v.position.set(lerp(T.lx(1.95), T.lx(-1.75), m), lerp(.3, -.2, Math.min(1, m * 3)) + .025 * Math.sin(t * 4), .05);
      const dimmed = sm(P(.6, 1.6, t));
      T.bgc.material.color.setHex(dimmed > .5 ? 0xd9d2bc : 0xffe27a); T.wm.material.transparent = true; T.wm.material.opacity = 1 - .5 * dimmed;
      const lit = t > 3.7;
      fbg.material.color.setHex(lit ? 0xf0b4ae : 0xd6d6d6); far.scale.setScalar(1 + (lit ? .025 * Math.sin(t * 5) : 0));
      J.at(t, 3.8, T.g, T.lx(-1.75) - 1.2, 0);
      const bad = sm(P(3.8, 4.4, t));
      S.faces(t, { talk: .8 * talkAmt(t, 68), smile: .2 - .8 * bad, look: [t < 3 ? .2 : -.3, .6], surprise: t > 3.9 && t < 6 ? 1 : 0 }, { talk: .2 * talkAmt(t, 69), smile: .1 - .7 * bad, look: [-.7, .6], surprise: t > 3.9 && t < 6 ? 1 : 0 });
    });
    Wd.mustSee = [see(T.g, 'time strip', .5, 14, .34)];
    finish(Wd, S, [J.g], [T.g]);
    Wd.cam = shots([4.6, 4.7, 4.7], 13);
    return Wd;
  }

  // ---------------------------------------------------------------- 4. BEAT 56-72 (bad, 16 s): the PEELER takes off a very exact straight ribbon, stops and shakes; "מקלף", "כלי" lights red; cross on the peeler
  function s4(dur) {
    const Wd = kWf(); const S = mkBase(Wd, LC, { sx: -2.9 });
    const C = cukeIcon(Wd, .3, 1.73);
    const PL = peelerIcon(Wd, 0, 2.2);
    const R = item(Wd, 'ribbon', 0, 0, 1, 1); const setR = ribbon(R, 16, .05);
    const pN = plaqueI(Wd, 'מקלף', -1.95, 2.34, 1.0, .46), pK = plaqueI(Wd, 'כלי', -1.95, 1.76, .85, .46);
    const J = judge(Wd, 'cross', 0xff7a7a);
    Wd.on(t => {
      S.idle(t);
      const m = sm(P(.8, 3.8, t)), stop = t > 3.9, shake = stop ? .035 * Math.sin(t * 22) * (.35 + .65 * Math.max(0, Math.sin(t * 2.4))) : 0;
      const bx = lerp(-.9, .25, m);                                   // the blade
      PL.position.x = bx + .745 + shake;
      C.peel(-9, bx - .3);                                            // peeled behind the blade (pulled to the right)
      const len = Math.max(.04, (bx + .9) * .8);
      const pts = Array.from({ length: 16 }, (_, i) => { const u = i / 15 * len; return [bx - .03 + shake - u * .92, 1.92 + u * .4]; });
      setR(pts.map(p => [p[0], p[1]]), .13); fit(R, pts); R.visible = t > 1.0; R.userData.box = stop ? 'ribbon' : undefined;
      const red = t > 4.2;
      pK.userData.face.material.color.setHex(red ? (Math.sin(t * 5) > -.3 ? 0xf58a80 : 0xffc4bd) : 0xfff4d2); pK.scale.setScalar(red ? pulse(t) : 1);
      pN.scale.setScalar(pulse(t));
      J.at(t, 4.1, PL, 1.36, 0);
      const bad = sm(P(4.1, 4.7, t));
      S.faces(t, { talk: .8 * talkAmt(t, 68), smile: .2 - .8 * bad, look: [t < 4 ? .3 : .6, .7], surprise: t > 4.2 && t < 6.5 ? 1 : 0 }, { talk: .25 * talkAmt(t, 69), smile: .1 - .7 * bad, look: [-.5, .6], surprise: t > 4.2 && t < 6.5 ? 1 : 0 });
    });
    Wd.mustSee = [see(PL, 'peeler', .5, 16, .16), see(C.g, 'cucumber icon', .5, 16, .24), see(pK, 'plaque tool', .5, 16, .07), see(pN, 'plaque peeler', .5, 16, .07)];
    finish(Wd, S, [J.g], [C.g, PL, pN, pK]);
    Wd.cam = shots([5.0, 5.5, 5.5], 17);
    return Wd;
  }

  // ---------------------------------------------------------------- 5. BEAT 72-86 (good): the KNIFE in the same place slides calmly, the peel comes off in uneven pieces; "סכין", "ביד" lights gold; check on the knife
  function s5(dur) {
    const Wd = kWf(); const S = mkBase(Wd, LC, { sx: -2.9 });
    const C = cukeIcon(Wd, .3, 1.73);
    const KN = knifeIcon(Wd, 0, 2.06);
    const pN = plaqueI(Wd, 'סכין', -1.95, 2.34, 1.0, .46), pH = plaqueI(Wd, 'ביד', -1.95, 1.76, .85, .46);
    const J = judge(Wd, 'check', 0x8fe0a0);
    // uneven chunks: [start x, rest x, rest y, length, width, bend]
    const CH = [[-.95, -1.18, 2.5, .28, .12, 1.6], [-.68, -1.1, 2.78, .2, .1, -2.2], [-.45, -.86, 2.56, .36, .15, 2.6], [-.22, -.82, 2.81, .22, .09, -1.2], [0, -.55, 2.58, .3, .13, -2.8], [.2, -.3, 2.8, .18, .11, 2.0]];
    const chs = CH.map(c => { const g = new THREE.Group(); g.position.z = WZ + .09; Wd.add(g); const set = ribbon(g, 10, 0); const pts = curl(10, 0, 0, c[3], -c[5] / 3, c[5]), mx = pts[5][0], my = pts[5][1]; set(pts.map(p => [p[0] - mx, p[1] - my]), c[4]); return g; });
    Wd.on(t => {
      S.idle(t);
      const m = sm(P(.8, 5.2, t)), front = lerp(-.95, .42, m);
      KN.position.x = front + .55 + .025 * Math.sin(t * 2.6); KN.position.y = 2.06 + .018 * Math.sin(t * 5.2);
      C.peel(-9, front);
      chs.forEach((g, i) => {
        const c = CH[i], at = .8 + 4.4 * clamp((c[0] + 1.1) / 1.52, 0, 1), p = sm(P(at, at + 1.0, t));
        g.visible = t > at; g.position.x = lerp(c[0], c[1], p); g.position.y = lerp(1.96, c[2] - .14, p) + .02 * Math.sin(t * 3 + i) * p; g.rotation.z = p * (i - 2.5) * .5 + .12 * Math.sin(t * 2 + i);
      });
      const gold = t > 3.0;
      pH.userData.face.material.color.setHex(gold ? 0xffd24a : 0xfff4d2); pH.scale.setScalar(gold ? pulse(t) : 1);
      pN.scale.setScalar(pulse(t));
      J.at(t, 3.6, KN, 1.42, .02);
      const good = sm(P(3.6, 4.3, t));
      S.faces(t, { talk: .8 * talkAmt(t, 68), smile: .2 + .8 * good, look: [t < 5 ? 0 : .4, .7] }, { talk: .25 * talkAmt(t, 69), smile: .2 + .8 * good, look: [-.5, .6] });
    });
    Wd.mustSee = [see(KN, 'knife', .5, 14, .16), see(C.g, 'cucumber icon', .5, 14, .24), see(pH, 'plaque by hand', .5, 14, .07), see(pN, 'plaque knife', .5, 14, .07)];
    finish(Wd, S, [J.g], [C.g, KN, pN, pH]);
    Wd.cam = shots([4.6, 4.7, 4.7], 21);
    return Wd;
  }

  // ---------------------------------------------------------------- 6. BEAT 86-100 (good): a red APPLE, a peel ribbon coming off, slides at once to the gold block "אכילה"; "סמוך" "לאכילה"; check on the block
  function pairTag(Wd, a, b, x, y) {
    const g = new THREE.Group(); g.position.set(x, y, WZ + .05); g.userData.box = 'tag'; Wd.add(g); ghost(g, 0, 0, .02, 1.14, .44);
    [[a, .36, .46], [b, -.23, .68]].forEach(([w1, wx, tw]) => { const m = texPlane(tw, .44, drawTag(w1, ST.green), { cw: Math.round(tw * 643) }); m.position.x = wx; g.add(m); });
    return g;
  }
  function s6(dur) {
    const Wd = kWf(); const S = mkBase(Wd, LC, { sx: 2.9 });
    const B = item(Wd, 'block', -.02, 2.12, 1.5, 1.0);
    part(B, rr(1.62, 1.1, .14), 0xffc21a, 0, 0, .001); part(B, rr(1.5, 1.0, .1), DARK, 0, 0, .004); part(B, rr(1.44, .94, .08), 0xffe27a, 0, 0, .007);
    word(B, 'אכילה', INK, .96, .42, 0, .22, .022);
    const pl = new THREE.Group(); pl.position.set(0, -.25, .012); B.add(pl); draw(pl, PLATE);
    const A = item(Wd, 'apple', 1.85, 2.09, 1.2, 1.22); draw(A, APPLE);
    const rg = new THREE.Group(); A.add(rg); const setR = ribbon(rg, 24, .03, [DK, 0xd8362c, 0xfff0cf, .5]);   // the peel of a red apple is red, cream inside
    const tT = pairTag(Wd, 'סמוך', 'לאכילה', -2.25, 2.12);
    const J = judge(Wd, 'check', 0x8fe0a0);
    Wd.on(t => {
      S.idle(t);
      const c = sm(P(.3, 2.4, t)), m = sm(P(1.2, 2.8, t));
      setR(curl(24, .42, .05, Math.max(.05, 1.05 * c), -.55, -4.6 - .5 * Math.sin(t * 2.4)), .13); rg.visible = t > .35;
      A.position.x = lerp(1.85, 1.42, m); A.rotation.z = .05 * Math.sin(t * 2.2);
      tT.scale.setScalar(Math.max(.001, popE(P(3.0, 3.7, t)) * pulse(t)));
      pl.scale.setScalar(1 + .04 * Math.sin(t * 5));
      J.at(t, 3.5, B, -1.18, 0);
      const good = sm(P(3.5, 4.2, t));
      S.faces(t, { talk: .8 * talkAmt(t, 68), smile: .2 + .8 * good, look: [t < 3 ? .8 : .1, .6] }, { talk: .3 * talkAmt(t, 69), smile: .2 + .8 * good, look: [t < 3 ? .2 : -.6, .6] });
    });
    Wd.mustSee = [see(A, 'apple', .5, 14, .12), see(B, 'eating block', .5, 14, .13), see(tT, 'tags close to eating', 4, 14, .1)];
    finish(Wd, S, [J.g], [B, A, tT]);
    Wd.cam = shots([4.6, 4.7, 4.7], 25);
    return Wd;
  }

  // ---------------------------------------------------------------- ANSWER 100-120: both heroes smiling beside the card; the knife small and bright; no cross
  function answerBg(dur) {
    const LIFT = 1.25;
    const Wd = kWf(); const S = mkBase(Wd, LIFT, { keepMouth: true, hs: .8, bx: -2.9, nx: 2.9, sx: -3.4, sy: 3.3 });
    const KN = knifeIcon(Wd, 3.2, 3.3); KN.scale.setScalar(.62);
    Wd.on(t => {
      S.idle(t);
      KN.rotation.z = .05 * Math.sin(t * 2); KN.scale.setScalar(.62 * (1 + .04 * Math.sin(t * 3)));
      S.faces(t, { talk: .25 * talkAmt(t, 68), smile: 1, look: [.3, 0] }, { talk: .1 * talkAmt(t, 69), smile: .8, look: [-.3, 0] });
    });
    finish(Wd, S, [], [KN]); Wd.mustSee = [see(S.tg, 'cucumber', 1, 20, .05), see(S.ng, 'salad bowl', 1, 20, .05), see(KN, 'knife', 1, 20, .06)]; Wd.ansD = 6.4;
    Wd.camAns = cuts([[20, HH(K.crane([0, 1.78, -1.2], { dur: 20, dist0: 7.0, dist1: 6.85, h0: 0, h1: .3, a0: 2, a1: -2, fov0: 42, fov1: 42, ease: 'out' }), 25)]]);
    return Wd;
  }

  return { hook, scenes: [s1, s2, s3, s4, s5, s6], answer: answerBg };
};

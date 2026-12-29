// shabbat-g74 story (29/12/2026) - melon seeds: teaspoon or knife, close to eating. Talking objects only.
// Built from shabbat-g73 (frame-fit block, tags, faces, camera helpers, time strip).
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
  // KNIFE, horizontal: long silver blade + short brown handle with two rivets
  const bladeP = d => [[.3 + d, .15 + d], [-.6, .15 + d]].concat(bez([-.6, .15 + d], [-.9 - d, .15 + d], [-1.02 - d * 1.4, -.02], [-.9 - d, -.13 - d], 10), [[-.86, -.14 - d], [.3 + d, -.14 - d]]);
  const KNIFE = [[DK, bladeP(.03)], [0xc3ced9, bladeP(0)], [0xf4f8fc, [[-.88, -.12], [.29, -.12], [.29, -.055], [-.9, -.055]]],
    [DK, rbox(.27, 1.03, -.2, .21, .13)], [0x8a4f22, rbox(.3, 1.0, -.17, .18, .11)],
    [DK, oval(.075, .075, .5, .005, 16)], [0xf0e0b0, oval(.05, .05, .5, .005, 16)], [DK, oval(.075, .075, .8, .005, 16)], [0xf0e0b0, oval(.05, .05, .8, .005, 16)]];
  // TEASPOON, horizontal: oval bowl (darker inside) on the left, slim neck, handle that widens to a round end
  const handleP = d => [[-.34, .04 + d], [.05, .037 + d]].concat(bez([.05, .037 + d], [.35, .04 + d], [.52, .12 + d], [.72, .12 + d], 10), bez([.72, .12 + d], [.92 + d * 1.6, .12 + d], [.92 + d * 1.6, -.12 - d], [.72, -.12 - d], 14), bez([.72, -.12 - d], [.52, -.12 - d], [.35, -.04 - d], [.05, -.037 - d], 10), [[-.34, -.04 - d]]);
  const SPOON = [[DK, handleP(.03)], [DK, oval(.33, .23, -.56, 0)], [0xc3ced9, handleP(0)], [0xc3ced9, oval(.3, .2, -.56, 0)], [0x8d9bab, oval(.215, .135, -.575, 0)], [0xeef4fa, oval(.08, .028, -.6, -.075, 14)]];
  // HALF MELON cut lengthwise, lying: green-yellow rind, orange flesh, long darker hollow; a short stem at the left end
  const melonP = (rx, ry) => Array.from({ length: 48 }, (_, i) => { const a = i / 48 * 2 * Math.PI; return [rx * Math.cos(a), ry * Math.sin(a) * (1 - .07 * Math.cos(a) * Math.cos(a))]; });
  const HALF = [[DK, limb([-1.06, 0], [-1.26, .03], .13)], [0x5f8a2a, limb([-1.08, 0], [-1.23, .028], .075)],
    [DK, melonP(1.13, .6)], [0xc2cf3f, melonP(1.1, .57)], [0xe4ee9a, melonP(1.02, .5)], [0xf7a03a, melonP(.95, .435)],
    [0xd86f16, bez([-.76, 0], [-.45, .27], [.45, .27], [.76, 0], 18).concat(bez([.76, 0], [.45, -.27], [-.45, -.27], [-.76, 0], 18).slice(1, -1))]];
  // one SEED: cream, round at one end, pointed at the other (14 of them, two rows)
  const seedP = (rx, ry) => Array.from({ length: 20 }, (_, i) => { const a = i / 20 * 2 * Math.PI; return [rx * Math.cos(a), ry * Math.sin(a) * Math.sin(a / 2) * 1.15]; });
  const SEED = [[0x8a4a0c, seedP(.092, .058)], [0xfff1c6, seedP(.074, .042)]];
  const SEEDAT = Array.from({ length: 14 }, (_, i) => { const col = Math.floor(i / 2), row = i % 2; return [-.48 + col * .16 + (row ? .045 : -.02), row ? -.063 : .063, (col % 2 ? .25 : -.2) + (row ? -.12 : .12)]; });
  // flat TRAY seen from above with two hand slots
  const TRAY = [[DK, rbox(-1.19, 1.19, -.47, .47, .2)], [0x9a6a3a, rbox(-1.155, 1.155, -.435, .435, .175)], [0xf3e2bb, rbox(-.99, .99, -.33, .33, .12)],
    [DK, rbox(-1.105, -1.045, -.17, .17, .03)], [DK, rbox(1.045, 1.105, -.17, .17, .03)]];
  // whole ALMOND: brown pointed oval with darker grooves; SHELL bit: grey broken piece
  const almondP = (rx, ry) => bez([-rx, 0], [-rx, ry * 1.45], [rx * .25, ry * 1.2], [rx, 0], 14).concat(bez([rx, 0], [rx * .25, -ry * 1.2], [-rx, -ry * 1.45], [-rx, 0], 14).slice(1, -1));
  const ALMOND = [[DK, almondP(.215, .12)], [0xa9642c, almondP(.19, .098)], [0x6f3d14, limb([-.12, .02], [.08, .012], .013)], [0x6f3d14, limb([-.1, -.035], [.05, -.03], .012)], [0x6f3d14, limb([-.08, .055], [.03, .045], .011)]];
  const SHELL = [[DK, [[-.15, -.03], [-.09, .1], [-.01, .06], [.06, .12], [.15, .02], [.08, -.03], [.11, -.11], [-.02, -.08], [-.11, -.11]]],
    [0x9ea2a8, [[-.12, -.028], [-.078, .07], [-.008, .032], [.058, .086], [.118, .016], [.05, -.028], [.075, -.075], [-.022, -.05], [-.09, -.075]]]];
  const ALMAT = [[-.7, .14], [.23, .14], [.7, .13], [-.23, -.14], [.7, -.14]], BITAT = [[-.23, .14], [-.7, -.14], [.23, -.14]];
  // PLATE, seen a little from above
  const PLATE = [[DK, oval(.6, .17)], [0xffffff, oval(.575, .148)], [0x3b86d8, oval(.45, .105, 0, .005)], [0xeef3f8, oval(.4, .082, 0, .005)]];
  /*END*/

  // ---------------------------------------------------------------- props: heroes = whole MELON lying on its side (left) + low wide white SALAD BOWL (right), side by side on the counter
  const MELON = 0xf2cb3a, RIB = 0x4f8f2c, STEM = 0x55712a, BOWL = 0xf7f7f2, CREAM = 0xfff4d2, DARK = 0x2b2b33;
  const noShadow = m => { m.g.traverse(o => { o.castShadow = false; }); return m; };
  const pulse = t => 1 + .04 * Math.sin(t * 3), wob = t => .06 * Math.sin(t * 3);
  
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
  const glow = (par, w, h, col) => { const m = part(par, rr(w, h, Math.min(.2, h * .45)), col === undefined ? 0xffe9a0 : col, 0, 0, .002); m.visible = false; return m; };
  // ---- the wall icons (same outline points as the silhouettes that were checked)
  const knifeIcon = (Wd, x, y, s) => { const g = item(Wd, 'knife', x, y, 2.08, .42); draw(g, KNIFE); g.scale.setScalar(s || 1); return g; };
  const spoonIcon = (Wd, x, y, s) => { const g = item(Wd, 'teaspoon', x, y, 1.82, .34); draw(g, SPOON, .075); g.scale.setScalar(s || 1); return g; };
  // the half melon with its 14 seeds; each seed is its own group on the wall, so it can leave. put(i) = its home on the melon
  function halfMelon(Wd, x, y, s) {
    const g = item(Wd, 'half melon', x, y, 2.4, 1.2); g.scale.setScalar(s); draw(g, HALF);
    const lit = [0, 1].map(k => { const m = part(g, poly(oval(.66 - k * .02, .19 - k * .02)), 0xfff06a, 0, 0, .0155 + k * .0002); m.visible = false; return m; })[0];
    const seeds = SEEDAT.map(a => { const sg = new THREE.Group(); Wd.add(sg); draw(sg, SEED, .02); return sg; });
    const home = i => [g.position.x + SEEDAT[i][0] * s, g.position.y + SEEDAT[i][1] * s];
    const put = (i, p, k, rz) => { const q = p || home(i); seeds[i].position.set(q[0], q[1], WZ + .045); seeds[i].scale.setScalar(s * (k || 1)); seeds[i].rotation.z = rz === undefined ? SEEDAT[i][2] : rz; };
    SEEDAT.forEach((a, i) => put(i));
    return { g, seeds, lit, home, put, s };
  }

  function mkBase(Wd, L, o) {
    o = o || {};
    const bx = o.bx === undefined ? -2.07 : o.bx, nx = o.nx === undefined ? 1.95 : o.nx, hs = o.hs || .92;
    const add = (m, p) => { m.position.set(p[0], p[1], p[2]); Wd.add(m); return m; };
    add(box(14, 6, .3, WALLC), [0, 3, -2.05]);
    for (let i = -8; i <= 8; i++) add(box(.014, 6, .004, 0xb3cfda, { ink: false }), [i * .8, 3, -1.898]);
    for (let j = 1; j <= 7; j++) add(box(14, .014, .004, 0xb3cfda, { ink: false }), [0, j * .8, -1.898]);
    add(box(14, .12, 6, 0xcfc6b8), [0, -.06, .5]);
    add(box(7.6, L, 2.25, 0xf2eee6, { ink: false }), [0, L / 2, -.775]);
    const sign = texPlane(.74, .31, drawTag('שבת', ST.gold), { cw: 360 }); sign.position.set(o.sx === undefined ? 2.9 : o.sx, o.sy === undefined ? 2.3 : o.sy, WZ + .03); sign.userData.box = 'tag shabbat'; Wd.add(sign);
    // hero 1: the whole MELON lying on its side: yellow, green lengthwise ribs, a short stem at its LEFT end, face on the long front side
    const RX = .8, RY = .43;
    const BT = new THREE.Group(); BT.position.set(bx, L, HZ0); BT.scale.setScalar(hs * 1.03); Wd.add(BT);
    const body = ball(RY, MELON); body.scale.set(RX / RY, 1, 1); body.position.set(0, RY, 0); BT.add(body);
    for (const a of [-1.57, -.82, .82, 1.57, 2.36, -2.36]) {
      const pts = Array.from({ length: 25 }, (_, i) => { const u = .06 + i / 24 * (PI - .12), r = (RY + .006) * Math.sin(u); return new THREE.Vector3(-(RX + .006) * Math.cos(u), RY + r * Math.sin(a), r * Math.cos(a)); });
      BT.add(new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), 40, .017, 6), flat(RIB)));
    }
    const stem = cyl(.05, .07, .17, STEM); stem.rotation.z = PI / 2; stem.position.set(-RX - .06, RY, 0); BT.add(stem);
    const tg = new THREE.Group(); BT.add(tg); ghost(tg, 0, .3, RY + .04, .9, .5);
    const bf = face(Wd, { w: .4, parent: BT, pos: [0, .455, RY + .025], seed: 68 });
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
    const nf = face(Wd, { w: .36, parent: BN, pos: [0, .375, .48], seed: 69 });
    const S = { sign, BT, BN, tg, ng, bf, nf };
    S.faces = (t, a, b) => { bf.set(t, a); nf.set(t, b);  };
    S.idle = t => { BT.rotation.z = .016 * Math.sin(t * 1.7); BN.rotation.z = .012 * Math.sin(t * 1.3 + 1); };
    return S;
  }
  // camera: three shots (wide truck, medium push, close insert); lift: the camera looks a little lower, so the faces stay above a two-line caption
  const shots = (d, sd, lift) => { const L = lift === undefined ? .05 : lift, ty = 1.3 - L; return cuts([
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
  // two words that are one tag / plaque: one group, one text plane per word, the first word on the right
  function pairPlq(Wd, a, b, x, y, wa, wb) {
    const g = item(Wd, 'plaque ' + a + ' ' + b, x, y, wa + wb + .04, .46);
    plq(g, a, wb / 2 + .02, 0, wa, .46); plq(g, b, -wa / 2 - .02, 0, wb, .46);
    return g;
  }
  function pairTag(Wd, a, b, x, y) {
    const g = new THREE.Group(); g.position.set(x, y, WZ + .05); g.userData.box = 'tag ' + a + ' ' + b; Wd.add(g); ghost(g, 0, 0, .02, 1.14, .44);
    [[a, .36, .46], [b, -.23, .68]].forEach(([w1, wx, tw]) => { const m = texPlane(tw, .44, drawTag(w1, ST.green), { cw: Math.round(tw * 643) }); m.position.x = wx; g.add(m); });
    return g;
  }
  const qMark = (Wd, x, y, r) => { const Q = item(Wd, 'plaque question', x, y, r * 2, r * 2); word(Q, '?', INK, r * 1.9, r * 2, 0, 0, .022); part(Q, circ(r), CREAM, 0, 0, .012); return Q; };

  // ---------------------------------------------------------------- 0. HOOK 0-14: close-up on the melon, pull out; sign "שבת", half melon and teaspoon; "?"
  function hook(dur) {
    const Wd = kWf(); const S = mkBase(Wd, LC, { sy: 2.02 });
    const H = halfMelon(Wd, -.18, 1.98, .8), SP = spoonIcon(Wd, -.16, 1.23, .85);
    const Q = qMark(Wd, 1.12, 1.98, .29);
    const gs = glow(SP, 1.86, .6);
    Wd.on(t => {
      S.idle(t);
      const on = t >= 3; S.sign.visible = on; H.g.visible = on; SP.visible = on; H.seeds.forEach(m => m.visible = on); Q.visible = t >= 3.5;
      const k = Math.floor(t * 3) % 14; H.seeds.forEach((m, i) => H.put(i, null, i === k && t > 4 ? 1.35 : 1));
      SP.position.x = -.16 + .12 * Math.sin(t * 1.5); gs.visible = t > 6 && Math.sin(t * 3) > -.3;
      Q.scale.setScalar(Math.max(.001, popE(P(3.5, 4.3, t)) * (1 + .06 * Math.sin(t * 4))));
      S.faces(t, { talk: t > 2 ? .7 * talkAmt(t, 68) : 0, smile: .1, look: [t > 4 ? .7 : .2, .6] }, { talk: t > 8 ? .45 * talkAmt(t, 69) : 0, smile: .2, look: [-.6, .6] });
    });
    Wd.mustSee = [see(S.tg, 'melon', .3, 14, .05), see(S.ng, 'salad bowl', 3.5, 14, .05), see(H.g, 'half melon', 3.5, 14, .16), see(SP, 'teaspoon', 3.5, 14, .13)];
    finish(Wd, S, [Q], [H.g, SP, Q]); Wd.noQ = true;
    Wd.cam = cuts([
      [3, HH(pullOut([-2.07, .68, -.3], { dur: 3, dist0: 2.7, dist1: 3.4, h0: .15, h1: .35, a0: -8, a1: 4, fov0: 36, fov1: 40 }), 1)],
      [5, HH(truck([-.16, .98, -.3], { dur: 5, dist0: 5.45, dist1: 5.3, h0: .6, h1: .5, a0: -4, a1: 3, fov0: 42, fov1: 42 }), 2)],
      [6, HH(pullOut([0, 1.0, -.3], { dur: 6, dist0: 5.1, dist1: 5.45, h0: .45, h1: .7, a0: 4, a1: -3, fov0: 42, fov1: 42 }), 3)]
    ]);
    return Wd;
  }

  // ---------------------------------------------------------------- 1. BEAT 14-28: the half melon large; the seeds glow and wobble in turn; "אוכל" right, "גרעינים" left, "?" below
  function s1(dur) {
    const Wd = kWf(); const S = mkBase(Wd, LC, { sx: 2.92 });
    const H = halfMelon(Wd, .12, 2.02, 1.07);
    const pF = plaqueI(Wd, 'אוכל', 2.05, 2.2, .9, .46, 0xffd24a), pS = plaqueI(Wd, 'גרעינים', -2.15, 2.2, 1.15, .46, 0xd6d6d6);
    const Q = qMark(Wd, 0, 1.08, .24);
    const halo = SEEDAT.map(() => { const m = part(Wd, circ(.13), 0xfffbd0, 0, 0, WZ + .04); m.visible = false; return m; });
    Wd.on(t => {
      S.idle(t);
      const k = Math.floor(Math.max(0, t - .8) * 3.2) % 14;
      H.seeds.forEach((m, i) => { const act = t > .8 && i === k; H.put(i, null, act ? 1.45 : 1, SEEDAT[i][2] + (act ? .35 * Math.sin(t * 22) : .06 * Math.sin(t * 3 + i))); halo[i].visible = act; if (act) { const q = H.home(i); halo[i].position.set(q[0], q[1], WZ + .036); } });
      pF.scale.setScalar(Math.max(.001, popE(P(1.4, 2.1, t)) * pulse(t))); pS.scale.setScalar(Math.max(.001, popE(P(2.6, 3.3, t)) * pulse(t + 1)));
      Q.scale.setScalar(Math.max(.001, popE(P(4.2, 5.0, t)) * (1 + .07 * Math.sin(t * 4))));
      S.faces(t, { talk: .8 * talkAmt(t, 68), smile: .2, look: [.7, .6] }, { talk: .2 * talkAmt(t, 69), smile: .2, look: [-.6, .6] });
    });
    Wd.mustSee = [see(H.g, 'half melon', .5, 14, .26), see(pF, 'plaque food', 2.5, 14, .07), see(pS, 'plaque seeds', 3.5, 14, .09)];
    finish(Wd, S, [Q], [H.g, pF, pS, Q]);
    Wd.cam = shots([4.6, 4.7, 4.7], 5);
    return Wd;
  }

  // ---------------------------------------------------------------- 2. BEAT 28-42 (bad): the general rule, no melon: a tray of almonds; the shell bits lift out to "פסולת"; cross beside it
  function s2(dur) {
    const Wd = kWf(); const S = mkBase(Wd, LC, { sx: 2.9 });
    const TR = item(Wd, 'tray', .36, 2.11, 2.4, .96); draw(TR, TRAY);
    const al = ALMAT.map(p => { const g = new THREE.Group(); g.position.set(p[0], p[1], .02); TR.add(g); draw(g, ALMOND); return g; });
    const bits = BITAT.map(p => { const g = new THREE.Group(); g.position.set(.36 + p[0], 2.11 + p[1], WZ + .06); Wd.add(g); draw(g, SHELL); return g; });
    const pP = plaqueI(Wd, 'פסולת', -2.08, 2.2, 1.0, .46, 0xd6d6d6), pF = plaqueI(Wd, 'אוכל', 2.04, 2.2, .9, .46, 0xffd24a);
    const J = judge(Wd, 'cross', 0xff7a7a);
    Wd.on(t => {
      S.idle(t);
      al.forEach((g, i) => g.rotation.z = .09 * Math.sin(t * 2.3 + i * 1.7) + (i % 2 ? .3 : -.25));
      bits.forEach((g, i) => {
        const m = sm(P(1.0 + i * .45, 2.4 + i * .45, t)), x0 = .36 + BITAT[i][0], y0 = 2.11 + BITAT[i][1], x1 = [-1.12, -1.41, -1.12][i], y1 = [2.42, 2.2, 1.98][i];
        g.position.set(lerp(x0, x1, m), lerp(y0, y1, m) + .2 * Math.sin(m * PI) + .02 * Math.sin(t * 3 + i) * m, WZ + .06); g.rotation.z = m * (i - 1) * .8 + .15 * Math.sin(t * 2.5 + i);
      });
      pP.scale.setScalar(Math.max(.001, popE(P(.8, 1.5, t)) * pulse(t))); pF.scale.setScalar(Math.max(.001, popE(P(2.8, 3.5, t)) * pulse(t + 1)));
      J.at(t, 3.5, pP, -.83, 0);
      const bad = sm(P(3.5, 4.2, t));
      S.faces(t, { talk: .8 * talkAmt(t, 68), smile: .2 - .8 * bad, look: [t < 3 ? .7 : -.2, .6], surprise: t > 3.6 && t < 5.8 ? 1 : 0 }, { talk: .2 * talkAmt(t, 69), smile: .1 - .7 * bad, look: [-.7, .6], surprise: t > 3.6 && t < 5.8 ? 1 : 0 });
    });
    Wd.mustSee = [see(TR, 'almond tray', .5, 14, .22), see(pP, 'plaque waste', 2, 14, .08), see(pF, 'plaque food', 4, 14, .07)];
    finish(Wd, S, [J.g], [TR, pP, pF]);
    Wd.cam = shots([4.6, 4.7, 4.7], 9);
    return Wd;
  }

  // ---------------------------------------------------------------- 3. BEAT 42-56: the half melon tries to slide to the empty plate, the glowing seeds stop it, twice; "אי אפשר"
  function s3(dur) {
    const Wd = kWf(); const S = mkBase(Wd, LC, { sx: 2.9 });
    const H = halfMelon(Wd, .45, 2.05, 1.0);
    const PL = item(Wd, 'plate', -2.3, 2.1, 1.82, .54); const pl = new THREE.Group(); PL.add(pl); pl.scale.setScalar(1.5); draw(pl, PLATE);
    const pN = pairPlq(Wd, 'אי', 'אפשר', 0, 1.13, .62, .95);
    Wd.on(t => {
      S.idle(t);
      const go = (a) => sm(P(a, a + 1.6, t)) - sm(P(a + 2.8, a + 4.0, t));
      const m = Math.max(go(1.0), go(6.6)), stop = m > .93;
      H.g.position.x = lerp(.45, -.12, m) + (stop ? .04 * Math.sin(t * 24) : 0);
      H.lit.visible = stop && Math.sin(t * 9) > -.4;
      H.seeds.forEach((s, i) => H.put(i, null, stop ? 1.15 + .15 * Math.sin(t * 8 + i) : 1));
      pl.position.y = .012 * Math.sin(t * 4);
      pN.scale.setScalar(Math.max(.001, popE(P(2.7, 3.4, t)) * pulse(t)));
      S.faces(t, { talk: .8 * talkAmt(t, 68), smile: stop ? -.4 : .1, look: [stop ? -.2 : .7, .6] }, { talk: .2 * talkAmt(t, 69), smile: .1, look: [-.6, .6], surprise: stop ? .5 : 0 });
    });
    Wd.mustSee = [see(H.g, 'half melon', .5, 14, .22), see(PL, 'empty plate', .5, 14, .15), see(pN, 'plaque impossible', 3.5, 14, .13)];
    finish(Wd, S, [], [H.g, PL, pN]);
    Wd.cam = shots([4.6, 4.7, 4.7], 13);
    return Wd;
  }

  // ---------------------------------------------------------------- 4. BEAT 56-72 (good, 16 s): the teaspoon takes ALL the seeds out of the hollow to a grey tray at the left; knife beside; "כקילוף"; check
  function s4(dur) {
    const Wd = kWf(); const S = mkBase(Wd, LC, { sx: 2.9 });
    const H = halfMelon(Wd, .1, 2.02, 1.07);
    const PD = item(Wd, 'seed pile', -2.35, 2.09, 1.3, .8); part(PD, rr(1.3, .8, .2), DARK, 0, 0, .004); part(PD, rr(1.24, .74, .18), 0xb9bdc4, 0, 0, .008);
    const SP = spoonIcon(Wd, 1.3, 2.02, .78), KN = knifeIcon(Wd, .59, 1.15, .52);
    const gs = glow(SP, 1.82, .54), gk = glow(KN, 2.14, .72);
    const pK = plaqueI(Wd, 'כקילוף', 2.35, 2.34, 1.15, .46, 0xffd24a);
    const J = judge(Wd, 'check', 0x8fe0a0);
    S.sign.visible = false;   // the plaque takes the sign's place in this beat
    const hx = .1, rank = SEEDAT.map((a, i) => i).sort((i, j) => SEEDAT[j][0] - SEEDAT[i][0]);
    Wd.on(t => {
      S.idle(t);
      const sw = sm(P(.9, 3.5, t)), bowl = lerp(hx + .8, hx - .86, sw), back = sm(P(3.7, 4.9, t));
      SP.position.set(lerp(bowl + .56 * .78, -.68, back), lerp(2.02, 1.15, back) + .012 * Math.sin(t * 3), WZ + (back < .5 ? .09 : .02));
      SP.rotation.z = .24 * (1 - back);   // scooping angle: the handle rises
      SEEDAT.forEach((a, i) => {
        const r = rank.indexOf(i), h = H.home(i), carried = bowl - .05 - (r % 4) * .07 < h[0];
        const cur = carried ? [bowl - .02 - (r % 4) * .07, 2.02 + a[1] * 1.3] : h;
        const fly = sm(P(3.5 + r * .04, 4.4 + r * .04, t)), slot = [-2.35 - .44 + (i % 5) * .22, 2.09 + .21 - Math.floor(i / 5) * .21];
        H.put(i, [lerp(cur[0], slot[0], fly), lerp(cur[1], slot[1], fly)], 1 + (t > 6 ? .06 * Math.sin(t * 3 + i) : 0));
      });
      const two = t > 6.2 && Math.sin(t * 3.2) > -.3; gs.visible = two; gk.visible = two;
      KN.rotation.z = .025 * Math.sin(t * 2);
      pK.scale.setScalar(Math.max(.001, popE(P(2.0, 2.7, t)) * pulse(t)));
      J.at(t, 5.0, H.g, 1.62, -.22);
      const good = sm(P(5.0, 5.7, t));
      S.faces(t, { talk: .8 * talkAmt(t, 68), smile: .2 + .8 * good, look: [t < 5 ? .7 : .3, .6] }, { talk: .25 * talkAmt(t, 69), smile: .2 + .8 * good, look: [-.6, .6] });
    });
    Wd.mustSee = [see(H.g, 'half melon', .5, 16, .24), see(SP, 'teaspoon', .5, 16, .14), see(PD, 'seed pile', .5, 16, .1), see(pK, 'plaque like peeling', 3, 16, .09)];
    finish(Wd, S, [J.g], [H.g, PD, KN, pK]);
    Wd.cam = shots([5.0, 5.5, 5.5], 17);
    return Wd;
  }

  // the time strip, right to left: "הוצאה" -> gold "אכילה" with a flat plate (and, in beat 6, a far grey block "לאחר" "זמן")
  function mkStrip(Wd, o) {
    const G = item(Wd, 'strip', o.cx, o.y || 2.12, o.w, .95);
    const lx = x => x - o.cx;
    const sub = x => { const g = new THREE.Group(); g.position.set(lx(x), 0, 0); G.add(g); return g; };
    part(G, rect(o.w - .2, .11), DARK, .1, -.53, .004); part(G, rect(o.w - .22, .07), 0x6fb4e8, .1, -.53, .006);
    const hd = part(G, tri(.22, .2), DARK, -o.w / 2 + .2, -.53, .01); hd.rotation.z = PI / 2;
    const B0 = sub(o.x0); plq(B0, 'הוצאה', 0, -.16, .98, .46);
    const B1 = sub(o.x1); const gl = part(B1, rr(1.62, 1.04, .14), 0xffc21a, 0, 0, .001);
    part(B1, rr(1.5, .94, .1), DARK, 0, 0, .004); const bgc = part(B1, rr(1.44, .88, .08), 0xffe27a, 0, 0, .007);
    const wm = word(B1, 'אכילה', INK, .9, .38, 0, .22, .022);
    const pl = new THREE.Group(); pl.position.set(0, -.25, .012); B1.add(pl); draw(pl, PLATE);
    return { g: G, B0, B1, gl, bgc, wm, pl, lx };
  }
  // the small clean half melon (no seeds) that travels on the strip
  function cleanHalf(G) { const g = new THREE.Group(); G.add(g); g.scale.setScalar(.36); draw(g, HALF, .03); g.position.z = .02; return g; }

  // ---------------------------------------------------------------- 5. BEAT 72-86 (good): at once into the gold block; "סמוך" "לאכילה"; check on the gold block
  function s5(dur) {
    const Wd = kWf(); const S = mkBase(Wd, LC, { sx: 2.9 });
    const T = mkStrip(Wd, { cx: .83, w: 3.0, x0: 1.78, x1: .27 });
    const v = cleanHalf(T.g);
    const tT = pairTag(Wd, 'סמוך', 'לאכילה', -2.25, 2.12);
    const J = judge(Wd, 'check', 0x8fe0a0);
    Wd.on(t => {
      S.idle(t);
      const m = sm(P(1.0, 3.0, t));
      v.position.set(lerp(T.lx(1.78), T.lx(.27), m), lerp(.27, -.2, m) + .025 * Math.sin(t * 4), .02);
      T.gl.visible = t > 3.0; T.gl.scale.set(1 + .02 * Math.sin(t * 5), 1 + .03 * Math.sin(t * 5), 1);
      T.pl.scale.setScalar(1 + .2 * sm(P(2.9, 3.6, t)) + .03 * Math.sin(t * 5));
      tT.scale.setScalar(Math.max(.001, popE(P(2.6, 3.3, t)) * pulse(t)));
      J.at(t, 3.4, T.g, T.lx(.27) - 1.4, 0);
      const good = sm(P(3.4, 4.1, t));
      S.faces(t, { talk: .8 * talkAmt(t, 68), smile: .2 + .8 * good, look: [t < 2 ? .8 : .2, .6] }, { talk: .2 * talkAmt(t, 69), smile: .1 + .8 * good, look: [-.4, .6] });
    });
    Wd.mustSee = [see(T.g, 'time strip', .5, 14, .3), see(tT, 'tags close to eating', 3.5, 14, .1)];
    finish(Wd, S, [J.g], [T.g, tT]);
    Wd.cam = shots([4.6, 4.7, 4.7], 21);
    return Wd;
  }

  // ---------------------------------------------------------------- 6. BEAT 86-100 (bad): the longer strip; the gold block is dim, the half melon passes it to "לאחר" "זמן"; cross on the far side
  function s6(dur) {
    const Wd = kWf(); const S = mkBase(Wd, LC, { sx: 2.86 });
    const T = mkStrip(Wd, { cx: -.16, y: 2.3, w: 4.95, x0: 1.73, x1: .3 });
    const far = new THREE.Group(); far.position.set(-1.75, 0, 0); T.g.add(far);
    part(far, rr(1.62, .94, .1), DARK, 0, 0, .004); const fbg = part(far, rr(1.56, .88, .08), 0xd6d6d6, 0, 0, .007);
    word(far, 'לאחר', '#3a3a3a', .7, .42, .37, .2, .022); word(far, 'זמן', '#3a3a3a', .7, .42, -.37, .2, .022);
    const v = cleanHalf(T.g);
    const J = judge(Wd, 'cross', 0xff7a7a);
    T.gl.visible = false; T.g.scale.setScalar(.93);
    Wd.on(t => {
      S.idle(t);
      const m = sm(P(.8, 3.6, t));
      v.position.set(lerp(T.lx(1.73), T.lx(-1.75), m), lerp(.27, -.22, Math.min(1, m * 3)) + .025 * Math.sin(t * 4), .02);
      const dimmed = sm(P(.6, 1.6, t));
      T.bgc.material.color.setHex(dimmed > .5 ? 0xd9d2bc : 0xffe27a); T.wm.material.transparent = true; T.wm.material.opacity = 1 - .5 * dimmed;
      const lit = t > 3.7;
      fbg.material.color.setHex(lit ? 0xf0b4ae : 0xd6d6d6); far.scale.setScalar(1 + (lit ? .025 * Math.sin(t * 5) : 0));
      J.at(t, 3.8, T.g, T.lx(-1.75) - 1.15, 0);
      const bad = sm(P(3.8, 4.4, t));
      S.faces(t, { talk: .8 * talkAmt(t, 68), smile: .2 - .8 * bad, look: [t < 3 ? .2 : -.3, .6], surprise: t > 3.9 && t < 6 ? 1 : 0 }, { talk: .2 * talkAmt(t, 69), smile: .1 - .7 * bad, look: [-.7, .6], surprise: t > 3.9 && t < 6 ? 1 : 0 });
    });
    Wd.mustSee = [see(T.g, 'time strip', .5, 14, .34)];
    finish(Wd, S, [J.g], [T.g]);
    Wd.cam = shots([4.6, 4.7, 4.7], 25, -.02);
    return Wd;
  }

  // ---------------------------------------------------------------- ANSWER 100-120: both heroes smiling beside the card; the teaspoon small and bright; no cross
  function answerBg(dur) {
    const LIFT = 1.25;
    const Wd = kWf(); const S = mkBase(Wd, LIFT, { hs: .8, bx: -2.68, nx: 2.9, sx: -3.4, sy: 3.3 });
    const SP = spoonIcon(Wd, 3.2, 3.3, .7);
    Wd.on(t => {
      S.idle(t);
      SP.rotation.z = .05 * Math.sin(t * 2); SP.scale.setScalar(.7 * (1 + .04 * Math.sin(t * 3)));
      S.faces(t, { talk: .25 * talkAmt(t, 68), smile: 1, look: [.3, 0] }, { talk: .1 * talkAmt(t, 69), smile: .8, look: [-.3, 0] });
    });
    finish(Wd, S, [], [SP]); Wd.mustSee = [see(S.tg, 'melon', 1, 20, .05), see(S.ng, 'salad bowl', 1, 20, .05), see(SP, 'teaspoon', 1, 20, .06)]; Wd.ansD = 6.4;
    Wd.camAns = cuts([[20, HH(K.crane([0, 1.78, -1.2], { dur: 20, dist0: 7.0, dist1: 6.85, h0: 0, h1: .3, a0: 2, a1: -2, fov0: 42, fov1: 42, ease: 'out' }), 25)]]);
    return Wd;
  }

  return { hook, scenes: [s1, s2, s3, s4, s5, s6], answer: answerBg };
};

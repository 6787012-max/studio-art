// shabbat-g76 story (02/01/2027) - peeling an orange on Shabbat to eat it later in the garden. Talking objects only.
// Built from shabbat-g75 (frame-fit block, tags, faces, camera helpers, heroes).
window.STORY = function (K) {
  const { THREE, box, cyl, ball, mkWorld, cuts, pullOut, truck, crane, insert, handheld, punch, pushIn, face, talkAmt,
          mark3d, shock, popE, ease, prog, lerp, clamp, texPlane, bill, fitText, FONT } = K;
  const PI = Math.PI, sm = ease.sm, P = (a, b, t) => prog(t, a, b);
  const HH = (c, sd) => handheld(c, .03, sd);
  const cl = (x, a, b) => Math.min(b, Math.max(a, x));
  const WZ = -1.87, WP = -1.885;                     // wall plates: texts just in front of the wall (face at -1.9); backing plates 0.015 in front, wall material, no outline
  const WALLC = 0xdbeaf1;
  const RED = 0xd42a2a, GRN = 0x3f9a4a, GOLD = 0xffd060, BLU = 0x2f6ad0, GREY = 0x9a9a9a;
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
  // PLATE, seen a little from above
  const PLATE = [[DK, oval(.6, .17)], [0xffffff, oval(.575, .148)], [0x3b86d8, oval(.45, .105, 0, .005)], [0xeef3f8, oval(.4, .082, 0, .005)]];
  // WHOLE ORANGE: a little wider than tall, darker rim, scattered dimples, green star calyx, one wide leaf; no highlight
  const DIMPLE = [[-.3, .19], [-.13, .27], [.2, .2], [.37, .03], [-.38, -.04], [-.17, .06], [.08, .02], [-.27, -.22], [-.02, -.16], [.25, -.12], [.11, -.3], [-.1, -.33], [.29, -.26]];
  const leafOr = d => bez([.04, .41], [.08 - d, .66 + d], [.3, .74 + d], [.52 + d * 1.4, .64 + d * .5], 12).concat(bez([.52 + d * 1.4, .64 + d * .5], [.4, .44 - d], [.2, .36 - d], [.04, .41 - d * .5], 12));
  const star = (cx, cy, R, r) => Array.from({ length: 10 }, (_, i) => { const a = Math.PI / 2 + i * Math.PI / 5, q = i % 2 ? r : R; return [cx + q * Math.cos(a), cy + q * .7 * Math.sin(a)]; });
  const ORANGE = [[0xa84f08, oval(.525, .47, 0, 0, 44)], [0xf28c1b, oval(.49, .435, 0, 0, 44)]].concat(DIMPLE.map(p => [0xc4630c, oval(.021, .019, p[0], p[1], 10)]),
    [[DK, leafOr(.024)], [0x4caf3a, leafOr(0)], [0x2f7d32, limb([.09, .43], [.4, .6], .022)], [DK, star(-.02, .415, .15, .062)], [0x2f7d32, star(-.02, .415, .118, .045)]]);
  // PEELED ORANGE: cream ring + eight clear wedge segments with cream lines
  const PEEL_BASE = [[0x9a5208, oval(.5, .48, 0, 0, 44)], [0xfff2d0, oval(.47, .45, 0, 0, 44)]];
  const wedge = k => { const a0 = k * Math.PI / 4 + .06, a1 = (k + 1) * Math.PI / 4 - .06, m = (a0 + a1) / 2, R = .39;
    const arc = Array.from({ length: 9 }, (_, i) => { const a = a0 + (a1 - a0) * i / 8, q = R * (i === 0 || i === 8 ? .95 : 1); return [q * Math.cos(a), q * .96 * Math.sin(a)]; });
    return [[0xffa528, [[.075 * Math.cos(m), .072 * Math.sin(m)]].concat(arc)], [0xffd08a, limb([.17 * Math.cos(m), .165 * Math.sin(m)], [.31 * Math.cos(m), .3 * Math.sin(m)], .032)]]; };
  const PEELED = PEEL_BASE.concat([0, 1, 2, 3, 4, 5, 6, 7].flatMap(wedge));
  // ONE SEGMENT: a crescent slice, orange with a cream edge
  const segP = d => bez([-.5 - d * 1.6, .12 + d * .5], [-.38, -.34 - d * 1.4], [.38, -.34 - d * 1.4], [.5 + d * 1.6, .12 + d * .5], 16).concat(bez([.5 + d * 1.6, .12 + d * .5], [.22, .0 + d * 1.4], [-.22, .0 + d * 1.4], [-.5 - d * 1.6, .12 + d * .5], 16));
  const SEG = [[0x9a5208, segP(.055)], [0xfff2d0, segP(.036)], [0xff9a1f, segP(0)], [0xffd08a, limb([-.22, -.09], [-.06, -.13], .028)], [0xffd08a, limb([.06, -.13], [.22, -.09], .028)]];
  // PEEL: a wide spiral strip (centre line), orange outside with a cream inner side
  const spiral = (n, c, t) => Array.from({ length: n }, (_, i) => { const u = i / (n - 1) * c, a = u * 5 * Math.PI; return [-.95 + 1.9 * u - .21 * Math.sin(a), -.25 * Math.cos(a) + .012 * Math.sin(t * 3 + u * 9)]; });
  const PCOL = [0x7a3d06, 0xf28c1b, 0xfff0cf, .42];
  // GARDEN panel: blue sky band, green lawn, three tulips, a low white picket fence
  const tulipS = (x, col) => [[0x1f5a24, limb([x, -.25], [x, .2], .04)], [0x1f5a24, [[x, -.12], [x + .15, .05], [x + .03, -.18]]], [DK, [[x - .125, .36], [x - .06, .27], [x, .39], [x + .06, .27], [x + .125, .36], [x + .11, .19], [x, .12], [x - .11, .19]]], [col, [[x - .1, .325], [x - .055, .245], [x, .355], [x + .055, .245], [x + .1, .325], [x + .09, .2], [x, .145], [x - .09, .2]]]];
  const board = x => [[DK, [[x - .075, -.51], [x + .075, -.51], [x + .075, -.17], [x, -.08], [x - .075, -.17]]], [0xfbfbfb, [[x - .055, -.49], [x + .055, -.49], [x + .055, -.18], [x, -.11], [x - .055, -.18]]]];
  const GARDEN = [[DK, rbox(-1, 1, -.56, .56, .06)], [0x9fd4f5, rbox(-.97, .97, -.1, .53, .04)], [0x5fb04a, rbox(-.97, .97, -.53, .02, .04)]].concat(
    tulipS(-.55, 0xd9342b), tulipS(0, 0xf2c318), tulipS(.55, 0x8e4ab8), [[DK, rbox(-.9, .9, -.38, -.28, .03)], [0xfbfbfb, rbox(-.89, .89, -.365, -.295, .02)]],
    [-.8, -.53, -.27, 0, .27, .53, .8].flatMap(board));
  // HOME: flat house side icon, red roof, door, empty window
  const HOME = [[DK, rbox(-.48, .48, -.55, .14, .03)], [0xf4dfae, rbox(-.45, .45, -.52, .12, .02)], [DK, [[-.62, .08], [.62, .08], [0, .6]]], [0xd8362c, [[-.55, .11], [.55, .11], [0, .55]]],
    [DK, rbox(-.33, -.06, -.52, -.08, .02)], [0x8a5a2b, rbox(-.31, -.08, -.52, -.1, .02)], [0xffd060, oval(.022, .022, -.13, -.31, 10)],
    [DK, rbox(.07, .38, -.3, -.02, .02)], [0x9fd4f5, rbox(.095, .355, -.275, -.045, .01)], [0xfbfbfb, limb([.225, -.275], [.225, -.045], .022)], [0xfbfbfb, limb([.095, -.16], [.355, -.16], .022)]];
  // CUTLERY BASKET (hero): rounded-rectangle rings [height, half width, half depth]
  const BK = [[.02, .66, .29], [.2, .72, .33], [.45, .77, .37], [.66, .8, .39]];
  const ROWS = [.12, .24, .36, .48, .58];
  /*END*/

  // ---------------------------------------------------------------- props: heroes = EMPTY woven CUTLERY BASKET (left) + low wide white SALAD BOWL (right), side by side on the counter
  const BOWL = 0xf7f7f2, CREAM = 0xfff4d2;
  const noShadow = m => { m.g.traverse(o => { o.castShadow = false; }); return m; };
  const pulse = t => 1 + .04 * Math.sin(t * 3), wob = t => .06 * Math.sin(t * 3);
  const word = (g, text, col, w, h, x, y, z) => { const m = texPlane(w, h, drawText(text, col), { cw: 256 }); m.position.set(x, y, z === undefined ? .03 : z); g.add(m); return m; };
  const poly = pts => shp(p => { p.moveTo(pts[0][0], pts[0][1]); for (let i = 1; i < pts.length; i++) p.lineTo(pts[i][0], pts[i][1]); p.lineTo(pts[0][0], pts[0][1]); });
  const draw = (par, layers, z) => layers.map((l, i) => part(par, poly(l[1]), l[0], 0, 0, (z || .006) + i * .0009));
  // a wall item: clear measuring plane in front (first plane = what the checks measure); name -> userData.box for the layout check
  function item(Wd, name, x, y, w, h) {
    const g = new THREE.Group(); g.position.set(x, y, WZ + .02); Wd.add(g);
    ghost(g, 0, 0, .06, w, h);
    if (name) g.userData.box = name;
    return g;
  }
  const plq = (g, text, x, y, w, h, bg, ink) => {
    part(g, rr(w, h, .08), DARK, x, y, .008); const face_ = part(g, rr(w - .06, h - .06, .06), bg === undefined ? CREAM : bg, x, y, .012);
    word(g, text, ink || INK, w - .12, h - .1, x, y, .022);
    return face_;
  };
  const DARK = 0x2b2b33;
  const plaqueI = (Wd, text, x, y, w, h, bg, ink) => { const g = item(Wd, 'plaque ' + text, x, y, w, h); g.userData.face = plq(g, text, 0, 0, w, h, bg, ink); return g; };
  // two words that are one tag / plaque: one group, one text plane per word, the first word on the right
  function pairPlq(Wd, a, b, x, y, wa, wb, bg) {
    const g = item(Wd, 'plaque ' + a + ' ' + b, x, y, wa + wb + .04, .46);
    plq(g, a, wb / 2 + .02, 0, wa, .46, bg); plq(g, b, -wa / 2 - .02, 0, wb, .46, bg);
    return g;
  }
  const qMark = (Wd, x, y, r) => { const Q = item(Wd, 'plaque question', x, y, r * 2, r * 2); word(Q, '?', INK, r * 1.9, r * 2, 0, 0, .022); part(Q, circ(r), CREAM, 0, 0, .012); return Q; };
  // a flat ribbon of peel along a centre line: dark band with a light middle line
  function ribbon(par, n, z, cols) {
    const mk = (col, dz) => {
      const geo = new THREE.BufferGeometry(); geo.setAttribute('position', new THREE.BufferAttribute(new Float32Array(n * 6), 3));
      const ix = []; for (let i = 0; i < n - 1; i++) ix.push(i * 2, i * 2 + 1, i * 2 + 2, i * 2 + 1, i * 2 + 3, i * 2 + 2); geo.setIndex(ix);
      const m = new THREE.Mesh(geo, flat(col)); m.position.z = z + dz; m.frustumCulled = false; par.add(m); return m;
    };
    const [c0, c1, c2, w2] = cols;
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
    // hero 1: the EMPTY woven basket: light-brown walls, weave rows and stakes, thick rim, dark empty inside, face on the long front side
    const BT = new THREE.Group(); BT.position.set(bx, L, HZ0); BT.scale.setScalar(hs * 1.03); Wd.add(BT);
    const se = (a, ax, bz, y) => { const c = Math.cos(a), s = Math.sin(a); return new THREE.Vector3(ax * Math.sign(c) * Math.pow(Math.abs(c), .5), y, bz * Math.sign(s) * Math.pow(Math.abs(s), .5)); };
    const at = y => { let i = 0; while (i < BK.length - 2 && y > BK[i + 1][0]) i++; const a = BK[i], b = BK[i + 1], u = (y - a[0]) / (b[0] - a[0]); return [lerp(a[1], b[1], u), lerp(a[2], b[2], u)]; };
    const N = 72, pos = [], idx = [];
    BK.forEach(r => { for (let k = 0; k < N; k++) { const v = se(k / N * 2 * PI, r[1], r[2], r[0]); pos.push(v.x, v.y, v.z); } });
    for (let j = 0; j < BK.length - 1; j++) for (let k = 0; k < N; k++) { const a = j * N + k, b = j * N + (k + 1) % N; idx.push(a, a + N, b, b, a + N, b + N); }
    const geo = new THREE.BufferGeometry(); geo.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); geo.setIndex(idx); geo.computeVertexNormals();
    const skin = cyl(.1, .1, .1, 0xd9a866).material.clone(); skin.side = THREE.DoubleSide;
    BT.add(new THREE.Mesh(geo, skin));
    const ring = (y, ax, bz, tr, col, wav, ph) => { const pts = Array.from({ length: 144 }, (_, k) => { const a = k / 144 * 2 * PI, f = 1 + wav * Math.sin(a * 22 + ph); return se(a, ax * f, bz * f, y); }); BT.add(new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts, true), 220, tr, 6, true), flat(col))); };
    ROWS.forEach((y, i) => { const r = at(y); ring(y, r[0] + .008, r[1] + .008, .026, 0x8a5a26, .022, i % 2 ? PI : 0); });
    for (let k = 0; k < 18; k++) { const a = (k + .5) / 18 * 2 * PI, pts = BK.map(r => se(a, r[1] + .02, r[2] + .02, r[0])); BT.add(new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), 12, .013, 5), flat(0xb07c3c))); }
    ring(.685, .805, .395, .062, 0x9a6328, .012, 0);
    const hole = new THREE.Mesh(new THREE.ShapeGeometry(new THREE.Shape(Array.from({ length: 72 }, (_, k) => { const v = se(k / 72 * 2 * PI, .76, .355, 0); return new THREE.Vector2(v.x, v.z); }))), flat(0x6a431c)); hole.rotation.x = PI / 2; hole.position.y = .662; BT.add(hole);
    const tg = new THREE.Group(); BT.add(tg); ghost(tg, 0, .35, .46, .95, .55);
    const bf = face(Wd, { w: .4, parent: BT, pos: [0, .39, .43], seed: 68 });
    // hero 2: the low wide white SALAD BOWL: rounded profile, open top
    const BN = new THREE.Group(); BN.position.set(nx, L, HZ0); BN.scale.setScalar(hs * 1.05); Wd.add(BN);
    const bw = new THREE.Group(); bw.scale.z = .55; BN.add(bw);
    const prof = [[0, .045], [.3, .05], [.5, .1], [.64, .19], [.73, .31], [.79, .45], [.81, .53]].map(p => new THREE.Vector2(p[0], p[1]));
    const foot = cyl(.34, .38, .07, 0xc9d6e4); foot.position.set(0, .035, 0); bw.add(foot);
    const skinB = cyl(.1, .1, .1, BOWL).material.clone(); skinB.side = THREE.DoubleSide;
    const shellM = new THREE.Mesh(new THREE.LatheGeometry(prof, 36), skinB); bw.add(shellM);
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
  const shots = (d, sd, lift) => { const L = lift === undefined ? -.12 : lift, ty = 1.3 - L; return cuts([
    [d[0], HH(punch(truck([-.1, ty, -.3], { dur: d[0], dist0: 5.95, dist1: 5.8, h0: .6 + L, h1: .5 + L, a0: -4, a1: 3, fov0: 42, fov1: 42 }), [4.0]), sd)],
    [d[1], HH(pushIn([.06, ty, -.3], { dur: d[1], dist0: 5.8, dist1: 5.55, h0: .65 + L, h1: .55 + L, a0: 4, a1: -3, fov0: 42, fov1: 42 }), sd + 1)],
    [d[2], HH(insert([-.1, ty, -.3], { dur: d[2], dist0: 5.65, dist1: 5.55, h0: .4 + L, h1: .3 + L, a0: -3, a1: 3, fov0: 40, fov1: 40 }), sd + 2)]
  ]); };
  const finish = (Wd, S, occ, fixed) => { Wd.heroes = [S.BT, S.BN]; Wd.center = [0, 0]; Wd.occ = occ; Wd.fixed = [S.sign].concat(fixed); };
  const see = (g, name, from, to, minW) => ({ g, name, from, to, minW });
  // a check / cross: its place comes from the thing it judges
  function judge(Wd, kind, col) {
    const ck = noShadow(mark3d(Wd, kind, .6)), sk = shock(Wd, col);
    return { g: ck.g, at(t, t0, g, dx, dy) {
      const cp = [g.position.x + dx, g.position.y + dy, WZ + .2];
      ck.set(cp, popE(P(t0, t0 + .6, t)) * .68 * pulse(t), wob(t)); sk.set([cp[0], cp[1], cp[2] - .05], P(t0, t0 + .7, t), .5);
    } };
  }
  const grow = (o, t, a, ph) => o.scale.setScalar(Math.max(.001, popE(P(a, a + .7, t)) * pulse(t + (ph || 0))));

  // ---------------------------------------------------------------- the icons of this film (same outline points as the checked silhouettes)
  // a flat picture as one group; userData.box = name for the layout check; first plane (ghost) = what the checks measure
  function icon(Wd, name, x, y, s, w, h, layers) { const g = item(Wd, name, x, y, w, h); g.scale.setScalar(s); if (layers) draw(g, layers); return g; }
  const sub = (par, x, y, s, layers) => { const g = new THREE.Group(); g.position.set(x, y, 0); g.scale.setScalar(s); par.add(g); draw(g, layers); return g; };
  const orangeIcon = (Wd, name, x, y, s) => icon(Wd, name, x, y, s, 1.06, 1.15, ORANGE);
  // the peeled orange: base + eight wedges, each one its own group so that a wedge can leave
  function peeledParts(g) {
    draw(g, PEEL_BASE);
    return [0, 1, 2, 3, 4, 5, 6, 7].map(k => { const w = new THREE.Group(); w.position.z = .004; g.add(w); draw(w, wedge(k)); return w; });
  }
  function peeledIcon(Wd, name, x, y, s) { const g = icon(Wd, name, x, y, s, 1.0, .97); return { g, w: peeledParts(g) }; }
  // the peel: a flat spiral strip that unrolls from left to right; the measuring plane follows the drawn part
  function peelStrip(Wd, name, x, y, s) {
    const g = item(Wd, name, x, y, 1, 1); g.scale.setScalar(s);
    const rg = new THREE.Group(); g.add(rg); const set = ribbon(rg, 90, .02, PCOL);
    return { g, set(c, t) { const pts = spiral(90, Math.max(.03, c), t); set(pts, .17);
      const X = pts.map(p => p[0]), Y = pts.map(p => p[1]), a = Math.min(...X) - .1, b = Math.max(...X) + .1, lo = Math.min(...Y) - .1, hi = Math.max(...Y) + .1;
      g.children[0].position.set((a + b) / 2, (lo + hi) / 2, .06); g.children[0].scale.set(b - a, hi - lo, 1); } };
  }
  const plate = (Wd, x, y, s) => icon(Wd, 'plate', x, y, s, 1.2, .36, PLATE);
  const garden = (Wd, x, y, s) => { const g = icon(Wd, 'garden', x, y, s, 2.0, 1.12, GARDEN); g.scale.y = s * .8; return g; };
  const home = (Wd, x, y, s) => { const g = icon(Wd, 'home', x, y, s, 1.24, 1.16, HOME); g.scale.y = s * .8; return g; };
  const squash = (g, v) => g.scale.set(v, v * .8, v);
  // a segment on its way: a group that travels from a to b (world x, y on the wall)
  function segment(Wd, s) { const g = new THREE.Group(); g.visible = false; g.scale.setScalar(s); Wd.add(g); ghost(g, 0, -.05, .06, 1.05, .42); draw(g, SEG, .02); return g; }
  function fly(g, t, t0, dur, a, b) {
    const u = sm(P(t0, t0 + dur, t));
    g.position.set(lerp(a[0], b[0], u), lerp(a[1], b[1], u) + .2 * Math.sin(u * PI), WZ + .14); g.rotation.z = -.5 * (1 - u) + .04 * Math.sin(t * 4);
    return u;
  }
  const sway = (g, t, a, ph) => { g.rotation.z = (a || .03) * Math.sin(t * 2.1 + (ph || 0)); };

  // ---------------------------------------------------------------- 0. HOOK 0-14: close-up on the basket, pull out; sign "שבת", the orange rolls a little toward the garden and back; "?"
  function hook(dur) {
    const Wd = kWf(); const S = mkBase(Wd, LC, { sy: 2.05, sx: 3.15 });
    const G = garden(Wd, -1.75, 1.98, .76);
    const O = orangeIcon(Wd, 'orange', .9, 1.94, .84);
    const Q = qMark(Wd, -.42, 2.02, .27);
    Wd.on(t => {
      S.idle(t);
      const on = t >= 3; S.sign.visible = on; G.visible = on; O.visible = on; Q.visible = t >= 3.5;
      const roll = sm(P(5.0, 7.2, t)) - sm(P(8.6, 10.8, t));
      O.position.x = .9 - .4 * roll + .03 * Math.sin(t * 2); O.rotation.z = roll * .3 + .04 * Math.sin(t * 2.6);
      squash(G, .76 * (1 + .015 * Math.sin(t * 2.4)));
      Q.scale.setScalar(Math.max(.001, popE(P(3.5, 4.3, t)) * (1 + .06 * Math.sin(t * 4))));
      S.faces(t, { talk: t > 2 ? .7 * talkAmt(t, 68) : 0, smile: .1, look: [t > 4 ? (t < 8 ? .75 : -.5) : .2, .6] }, { talk: t > 8 ? .45 * talkAmt(t, 69) : 0, smile: .2, look: [t < 8 ? -.25 : -.75, .6] });
    });
    Wd.mustSee = [see(S.tg, 'cutlery basket', .3, 14, .05), see(S.ng, 'salad bowl', 3.5, 14, .05), see(O, 'orange', 3.5, 14, .08), see(G, 'garden', 3.5, 14, .12)];
    finish(Wd, S, [Q], [G, O, Q]); Wd.noQ = true;
    Wd.cam = cuts([
      [3, HH(pullOut([-2.07, .72, -.3], { dur: 3, dist0: 2.7, dist1: 3.4, h0: .15, h1: .35, a0: -8, a1: 4, fov0: 36, fov1: 40 }), 1)],
      [5, HH(truck([-.16, .98, -.3], { dur: 5, dist0: 5.45, dist1: 5.3, h0: .6, h1: .5, a0: -4, a1: 3, fov0: 42, fov1: 42 }), 2)],
      [6, HH(pullOut([0, 1.0, -.3], { dur: 6, dist0: 5.1, dist1: 5.45, h0: .45, h1: .7, a0: 4, a1: -3, fov0: 42, fov1: 42 }), 3)]
    ]);
    return Wd;
  }

  // ---------------------------------------------------------------- 1. BEAT 14-28: the orange; its peel unrolls to the right as a spiral strip, the peeled orange stays at the left; "פסולת" by the peel; "?"
  function s1(dur) {
    const Wd = kWf(); const S = mkBase(Wd, LC, { sx: 2.9 });
    S.sign.visible = false;
    const O = orangeIcon(Wd, null, -.6, 2.23, 1.3);
    const C = peeledIcon(Wd, 'peeled orange', -.6, 2.27, 1.43);
    const R = peelStrip(Wd, 'peel', 1.35, 2.03, .95);
    const pP = plaqueI(Wd, 'פסולת', 1.35, 2.72, 1.15, .44, 0xffd24a);
    const Q = qMark(Wd, -2.75, 2.4, .28);
    Wd.on(t => {
      S.idle(t);
      const open = t > 1.2;
      O.visible = !open; C.g.visible = open; sway(O, t, .06); C.g.rotation.z = .05 * Math.sin(t * 1.8);
      R.g.visible = open; R.set(sm(P(1.2, 3.4, t)), t);
      grow(pP, t, 3.4); grow(Q, t, 4.4, 1);
      S.faces(t, { talk: .8 * talkAmt(t, 68), smile: .2, look: [t < 4 ? .3 : .8, .6] }, { talk: .25 * talkAmt(t, 69), smile: .2, look: [-.6, .6] });
    });
    Wd.mustSee = [see(C.g, 'peeled orange', 2, 14, .14), see(R.g, 'peel', 3.5, 14, .14), see(pP, 'plaque waste', 4.5, 14, .09)];
    finish(Wd, S, [Q], [C.g, R.g, pP, Q]);
    Wd.cam = shots([4.6, 4.7, 4.7], 5);
    return Wd;
  }

  // ---------------------------------------------------------------- 2. BEAT 28-42 (good): the orange is peeled and at once segments slide to the flat plate icon; "לאלתר"; check on the plate
  function s2(dur) {
    const Wd = kWf(); const S = mkBase(Wd, LC, { sx: 2.9 });
    S.sign.visible = false;
    const O = orangeIcon(Wd, null, .5, 2.22, 1.3);
    const C = peeledIcon(Wd, 'peeled orange', .5, 2.26, 1.43);
    const R = peelStrip(Wd, 'peel', 2.3, 2.12, .55);
    const PL = plate(Wd, -1.4, 1.9, 1.15);
    const pL = plaqueI(Wd, 'לאלתר', -1.4, 2.76, 1.2, .44, 0xbfeac0);
    const segs = [4, 3, 5, 2, 1].map(() => segment(Wd, .72));
    const ORDER = [4, 3, 5, 2, 1];
    const J = judge(Wd, 'check', 0x8fe0a0);
    Wd.on(t => {
      S.idle(t);
      const open = t > 1.0;
      O.visible = !open; C.g.visible = open; R.g.visible = open; R.set(sm(P(1.0, 2.0, t)), t);
      C.g.rotation.z = .02 * Math.sin(t * 2);
      segs.forEach((g, i) => {
        const t0 = 2.0 + i * 1.9, last = i === segs.length - 1;
        C.w[ORDER[i]].visible = t < t0;
        g.visible = t >= t0 && (last || t < t0 + 1.9);
        if (g.visible) { const u = fly(g, t, t0, 1.2, [-.1, 2.3], [-1.4, 2.37]); g.scale.setScalar(.72 * (1 - (last ? 0 : .45 * sm(P(t0 + 1.4, t0 + 1.9, t)))) * (1 + .03 * u * Math.sin(t * 5))); }
      });
      PL.scale.setScalar(1.15 * (1 + .03 * Math.sin(t * 4)));
      grow(pL, t, 3.0);
      J.at(t, 4.0, PL, -1.15, .14);
      const good = sm(P(4.0, 4.7, t));
      S.faces(t, { talk: .8 * talkAmt(t, 68), smile: .3 + .7 * good, look: [.3, .6] }, { talk: .25 * talkAmt(t, 69), smile: .3 + .7 * good, look: [-.6, .6] });
    });
    Wd.mustSee = [see(C.g, 'peeled orange', 2, 14, .14), see(PL, 'plate', .5, 14, .12), see(pL, 'plaque at once', 4, 14, .09)];
    finish(Wd, S, [J.g], [C.g, PL, pL, R.g]);
    Wd.cam = shots([4.6, 4.7, 4.7], 9);
    return Wd;
  }

  // ---------------------------------------------------------------- 3. BEAT 42-56 (bad): right the home with the peeled orange, clock ticks light one by one, left the garden; the orange stops half way; cross
  function s3(dur) {
    const Wd = kWf(); const S = mkBase(Wd, LC, { sx: 2.9 });
    S.sign.visible = false;
    const G = garden(Wd, -3.0, 2.15, .99);
    const H = home(Wd, 3.15, 2.17, .96);
    const pG = plaqueI(Wd, 'גינה', -3.0, 2.82, .95, .42), pH = plaqueI(Wd, 'בית', 3.15, 2.85, .85, .42);
    const SO = peeledIcon(Wd, 'travelling orange', 1.82, 2.31, 1.28);
    const T = item(Wd, null, -.3, 1.38, 3.3, .3);
    part(T, rect(3.25, .05), DARK, 0, -.1, .004);
    const ticks = Array.from({ length: 9 }, (_, i) => { const m = part(T, rr(.09, .26, .04), 0x8d98a6, 1.5 - i * .375, .02, .01); return m; });   // index 0 = rightmost (the earliest)
    const pA = pairPlq(Wd, 'אחר', 'כך', -1.0, 2.76, .68, .58, 0xffe4c4);
    const J = judge(Wd, 'cross', 0xff7a7a);
    Wd.on(t => {
      S.idle(t);
      ticks.forEach((m, i) => { const on = t > .8 + i * .8; m.material.color.setHex(on ? 0xffb000 : 0x8d98a6); m.scale.y = on ? 1 + .16 * Math.max(0, Math.sin((t - i * .2) * 4)) : 1; });
      const go = sm(P(1.2, 4.0, t));
      SO.g.position.x = lerp(1.82, .42, go) + (t > 4.0 && t < 5.4 ? .04 * Math.sin(t * 22) : .012 * Math.sin(t * 2));
      SO.g.rotation.z = .1 * Math.sin(go * PI * 4) + .02 * Math.sin(t * 2.5);
      squash(G, .99 * (1 + .008 * Math.sin(t * 2.6)));
      grow(pA, t, 2.0);
      J.at(t, 4.25, SO.g, 1.1, -.05);
      const bad = sm(P(4.25, 4.8, t));
      S.faces(t, { talk: .8 * talkAmt(t, 68), smile: .2 - .8 * bad, look: [t < 3 ? .7 : .1, .6], surprise: t > 4.3 && t < 6.4 ? 1 : 0 }, { talk: .2 * talkAmt(t, 69), smile: .1 - .7 * bad, look: [-.6, .6], surprise: t > 4.3 && t < 6.4 ? 1 : 0 });
    });
    Wd.mustSee = [see(G, 'garden', .5, 14, .18), see(SO.g, 'peeled orange', .5, 14, .12), see(H, 'home', .5, 14, .09), see(pA, 'plaque later', 3, 14, .1)];
    finish(Wd, S, [J.g], [G, H, SO.g, pG, pH, pA]);
    Wd.cam = shots([4.6, 4.7, 4.7], 13);
    return Wd;
  }

  // ---------------------------------------------------------------- 4. BEAT 56-72 (good, 16 s): a segment leaves at once to the plate; "מעט" "מיד"; then the rest travels to the garden; check by the plate
  function s4(dur) {
    const Wd = kWf(); const S = mkBase(Wd, LC, { sx: 2.9 });
    S.sign.visible = false;
    const G = garden(Wd, -3.05, 2.15, .93);
    const pG = plaqueI(Wd, 'גינה', -3.05, 2.82, .95, .42);
    const C = peeledIcon(Wd, 'travelling orange', .8, 2.28, 1.27);
    const PL = plate(Wd, 2.9, 1.92, 1.05);
    const SG = segment(Wd, .9);
    const pM = pairPlq(Wd, 'מעט', 'מיד', 2.75, 2.8, .72, .62, 0xbfeac0);
    const J = judge(Wd, 'check', 0x8fe0a0);
    Wd.on(t => {
      S.idle(t);
      const out = t > .8;
      C.w[0].visible = !out; C.w[7].visible = !out;
      SG.visible = out && t < 6.4;
      if (SG.visible) { fly(SG, t, .8, 2.2, [1.75, 2.15], [2.9, 2.4]); SG.scale.setScalar(Math.max(.001, .9 * (1 + .04 * Math.sin(t * 5)) * (1 - .6 * sm(P(5.4, 6.4, t))))); }
      const go = sm(P(5.5, 11.0, t));
      C.g.position.x = lerp(.8, -1.2, go) + .012 * Math.sin(t * 2);
      C.g.rotation.z = .1 * Math.sin(go * PI * 6) + .02 * Math.sin(t * 2.4);
      squash(G, .93 * (1 + .012 * Math.sin(t * 3) + .03 * sm(P(11, 11.6, t))));
      PL.scale.setScalar(1.05 * (1 + .02 * Math.sin(t * 4)));
      grow(pM, t, 2.2);
      J.at(t, 3.6, PL, -1.0, -.02);
      const good = sm(P(3.6, 4.3, t));
      S.faces(t, { talk: .8 * talkAmt(t, 68), smile: .2 + .8 * good, look: [t < 5.5 ? .8 : -.3, .6] }, { talk: .25 * talkAmt(t, 69), smile: .2 + .8 * good, look: [t < 5.5 ? .3 : -.7, .6] });
    });
    Wd.mustSee = [see(C.g, 'peeled orange', .5, 16, .12), see(SG, 'segment', 1.2, 5, .05), see(G, 'garden', .5, 16, .16), see(PL, 'plate', .5, 16, .09), see(pM, 'plaque a little at once', 3.2, 16, .1)];
    finish(Wd, S, [J.g], [G, pG, C.g, PL, pM]);
    Wd.cam = shots([5.0, 5.5, 5.5], 17);
    return Wd;
  }

  // ---------------------------------------------------------------- 5. BEAT 72-86 (bad): a row of five oranges, each becomes peeled in turn, one small segment leaves each; the garden at the left; "רבים"; cross
  function s5(dur) {
    const Wd = kWf(); const S = mkBase(Wd, LC, { sx: 2.9 });
    S.sign.visible = false;
    const G = garden(Wd, -3.15, 2.17, .84);
    const pG = plaqueI(Wd, 'גינה', -3.15, 2.8, .95, .42);
    const RW = item(Wd, 'orange row', .36, 2.22, 3.7, .68);
    const five = Array.from({ length: 5 }, (_, i) => {
      const x = (i - 2) * .78;   // i = 0 is the leftmost; they are peeled from right to left
      const whole = sub(RW, x, 0, .72, ORANGE);
      const cut = new THREE.Group(); cut.position.set(x, 0, 0); cut.scale.setScalar(.76); RW.add(cut); const w = peeledParts(cut);
      const seg = sub(RW, x, -.02, .42, SEG); seg.position.z = .02;
      return { whole, cut, w, seg };
    });
    const pR = plaqueI(Wd, 'רבים', .35, 2.85, 1.05, .42, 0xffd24a);
    const J = judge(Wd, 'cross', 0xff7a7a);
    Wd.on(t => {
      S.idle(t);
      five.forEach((o, i) => {
        const t0 = .7 + (4 - i) * .5, open = t > t0, go = sm(P(t0 + .3, t0 + 1.1, t));
        o.whole.visible = !open; o.cut.visible = open; sway(o.whole, t, .08, i); sway(o.cut, t, .07, i);
        o.w[5].visible = o.w[6].visible = t < t0 + .3;
        o.seg.visible = t > t0 + .3; o.seg.position.y = lerp(-.1, -.5, go) + .02 * Math.sin(t * 3 + i); o.seg.rotation.z = .08 * Math.sin(t * 2.6 + i);
      });
      squash(G, .84 * (1 + .012 * Math.sin(t * 2.6)));
      grow(pR, t, 2.6);
      J.at(t, 4.2, RW, 2.5, -.04);
      const bad = sm(P(4.2, 4.8, t));
      S.faces(t, { talk: .8 * talkAmt(t, 68), smile: .2 - .8 * bad, look: [t < 4 ? .6 : .2, .6], surprise: t > 4.3 && t < 6.4 ? 1 : 0 }, { talk: .2 * talkAmt(t, 69), smile: .1 - .7 * bad, look: [-.6, .6], surprise: t > 4.3 && t < 6.4 ? 1 : 0 });
    });
    Wd.mustSee = [see(RW, 'row of oranges', .5, 14, .34), see(pR, 'plaque many', 4, 14, .08), see(G, 'garden', .5, 14, .13)];
    finish(Wd, S, [J.g], [G, pG, RW, pR]);
    Wd.cam = shots([4.6, 4.7, 4.7], 21);
    return Wd;
  }

  // ---------------------------------------------------------------- 6. BEAT 86-100 (good): two equal plaques: right "מיד" (lit gold) by a peeled orange and the plate; left "אחר" "כך" by an orange that fades to grey; check on "מיד"
  function s6(dur) {
    const Wd = kWf(); const S = mkBase(Wd, LC, { sx: 2.9 });
    S.sign.visible = false;
    const pN = plaqueI(Wd, 'מיד', .82, 2.835, 1.38, .42);
    const pA = pairPlq(Wd, 'אחר', 'כך', -.86, 2.825, .67, .67, CREAM);
    const C = peeledIcon(Wd, 'peeled orange', .6, 1.995, 1.205);
    const L = peeledIcon(Wd, 'later orange', -.625, 2.0, 1.205);
    const PL = plate(Wd, 2.35, 1.92, .98);
    const SG = segment(Wd, .6);
    const J = judge(Wd, 'check', 0x8fe0a0);
    const mats = []; L.g.traverse(o => { if (o.isMesh && o.material && o.material.color) mats.push([o.material, o.material.color.clone()]); });
    const grey = new THREE.Color();
    Wd.on(t => {
      S.idle(t);
      const g = sm(P(3.0, 6.0, t));
      mats.forEach(([m, c]) => { const v = .3 * c.r + .5 * c.g + .2 * c.b; grey.setRGB(v, v, v); m.color.copy(c).lerp(grey, g); });
      L.g.rotation.z = .04 * Math.sin(t * 1.4) * (1 - .6 * g);
      C.g.rotation.z = .06 * Math.sin(t * 2.4); { const v = 1.205 * (1 + .006 * Math.sin(t * 4)); C.g.scale.set(v, v * .95, v); } L.g.scale.y = 1.205 * .95;
      const k = (t - .8) % 2.6, i0 = t - (t > .8 ? k : 0);
      C.w[0].visible = !(t > .8);
      SG.visible = t > .8; if (SG.visible) { fly(SG, t, i0, 1.3, [1.15, 1.97], [2.35, 2.38]); }
      const lit = t > 2.2;
      pN.userData.face.material.color.setHex(lit ? 0xffc21a : CREAM);
      pN.scale.setScalar(1 + (lit ? .025 * Math.sin(t * 5) : 0));
      J.at(t, 3.6, pN, 1.2, -.14);
      const good = sm(P(3.6, 4.3, t));
      S.faces(t, { talk: .8 * talkAmt(t, 68), smile: .2 + .8 * good, look: [t < 3 ? -.2 : .6, .6] }, { talk: .25 * talkAmt(t, 69), smile: .2 + .8 * good, look: [t < 3 ? -.7 : -.2, .6] });
    });
    Wd.mustSee = [see(pN, 'plaque at once', .5, 14, .12), see(pA, 'plaque later', .5, 14, .12), see(C.g, 'peeled orange', .5, 14, .12), see(L.g, 'later orange', .5, 14, .12), see(PL, 'plate', .5, 14, .09)];
    finish(Wd, S, [J.g], [pN, pA, C.g, L.g, PL]);
    Wd.cam = shots([4.6, 4.7, 4.7], 25);
    return Wd;
  }

  // ---------------------------------------------------------------- ANSWER 100-120: both heroes smiling beside the card; one bright peeled orange; no cross
  function answerBg(dur) {
    const LIFT = 1.25;
    const Wd = kWf(); const S = mkBase(Wd, LIFT, { hs: .8, bx: -2.68, nx: 2.9, sx: -3.4, sy: 3.3 });
    const C = peeledIcon(Wd, 'peeled orange', 3.05, 2.98, .95);
    Wd.on(t => {
      S.idle(t);
      C.g.rotation.z = .25 * Math.sin(t * .9); C.g.scale.setScalar(1 + .05 * Math.sin(t * 3));
      S.faces(t, { talk: .25 * talkAmt(t, 68), smile: 1, look: [.3, 0] }, { talk: .1 * talkAmt(t, 69), smile: .8, look: [-.3, 0] });
    });
    finish(Wd, S, [], [C.g]); Wd.mustSee = [see(S.tg, 'cutlery basket', 1, 20, .05), see(S.ng, 'salad bowl', 1, 20, .05), see(C.g, 'peeled orange', 1, 20, .05)]; Wd.ansD = 6.4;
    Wd.camAns = cuts([[20, HH(K.crane([0, 1.78, -1.2], { dur: 20, dist0: 7.0, dist1: 6.85, h0: 0, h1: .3, a0: 2, a1: -2, fov0: 42, fov1: 42, ease: 'out' }), 25)]]);
    return Wd;
  }

  return { hook, scenes: [s1, s2, s3, s4, s5, s6], answer: answerBg };
};

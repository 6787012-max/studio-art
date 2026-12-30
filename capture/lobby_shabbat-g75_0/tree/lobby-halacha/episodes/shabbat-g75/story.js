// shabbat-g75 story (30/12/2026) - sorting cutlery on Shabbat night for the day meal. Talking objects only.
// Built from shabbat-g74 (frame-fit block, tags, faces, camera helpers).
window.STORY = function (K) {
  const { THREE, box, cyl, ball, mkWorld, cuts, pullOut, truck, crane, insert, handheld, punch, pushIn, face, talkAmt,
          mark3d, shock, popE, ease, prog, lerp, clamp, texPlane, bill, fitText, FONT } = K;
  const PI = Math.PI, sm = ease.sm, P = (a, b, t) => prog(t, a, b);
  const HH = (c, sd) => handheld(c, .03, sd);
  const cl = (x, a, b) => Math.min(b, Math.max(a, x));
  const WZ = -1.87, WP = -1.885;                     // wall plates: texts just in front of the wall (face at -1.9); backing plates 0.015 in front, wall material, no outline
  const WALLC = 0xdbeaf1;
  const RED = 0xd42a2a, GRN = 0x3f9a4a, GOLD = 0xffd060, BLU = 0x2f6ad0, GREY = 0x9a9a9a;
  const BLK = 0x222222, WHITE = 0xfbfbfb, TUBEC = 0xe5553d;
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
  // flat prop outlines: [hex colour, points]; drawn in this order (first = back). All cutlery and flowers lie HORIZONTAL
  const DK = 0x2b2b33;
  const bez = (p0, p1, p2, p3, n) => Array.from({ length: n + 1 }, (_, i) => { const u = i / n, v = 1 - u; return [0, 1].map(k => v * v * v * p0[k] + 3 * v * v * u * p1[k] + 3 * v * u * u * p2[k] + u * u * u * p3[k]); });
  const oval = (rx, ry, x, y, n) => Array.from({ length: n || 32 }, (_, i) => { const a = i / (n || 32) * 2 * Math.PI; return [(x || 0) + rx * Math.cos(a), (y || 0) + ry * Math.sin(a)]; });
  const rbox = (x0, x1, y0, y1, r) => { const q = (cx, cy, a0) => Array.from({ length: 7 }, (_, i) => { const a = a0 + i / 6 * Math.PI / 2; return [cx + r * Math.cos(a), cy + r * Math.sin(a)]; }); return q(x1 - r, y1 - r, 0).concat(q(x0 + r, y1 - r, Math.PI / 2), q(x0 + r, y0 + r, Math.PI), q(x1 - r, y0 + r, 1.5 * Math.PI)); };
  const limb = (a, b, w) => { const dx = b[0] - a[0], dy = b[1] - a[1], l = Math.hypot(dx, dy), nx = -dy / l * w / 2, ny = dx / l * w / 2; return [[a[0] + nx, a[1] + ny], [a[0] - nx, a[1] - ny], [b[0] - nx, b[1] - ny], [b[0] + nx, b[1] + ny]]; };
  // FORK: four tines, shoulder, neck, long handle that widens to a round end (length 2.0)
  const TY = [-.168, -.056, .056, .168];
  const forkHead = d => [[-.52 - d, .2 + d]].concat(bez([-.52, .2 + d], [-.34, .2 + d], [-.34, .045 + d], [-.18, .045 + d], 10), [[-.18, -.045 - d]], bez([-.18, -.045 - d], [-.34, -.045 - d], [-.34, -.2 - d], [-.52, -.2 - d], 10), [[-.52 - d, -.2 - d]]);
  const forkTail = d => [[-.2, .045 + d]].concat(bez([-.2, .045 + d], [.2, .045 + d], [.5, .12 + d], [.85, .12 + d], 10), bez([.85, .12 + d], [1.05 + d * 1.6, .12 + d], [1.05 + d * 1.6, -.12 - d], [.85, -.12 - d], 14), bez([.85, -.12 - d], [.5, -.12 - d], [.2, -.045 - d], [-.2, -.045 - d], 10));
  const FORK = TY.map(y => [DK, rbox(-1.025, -.47, y - .045, y + .045, .042)]).concat([[DK, forkHead(.028)], [DK, forkTail(.028)]],
    TY.map(y => [0xc3ced9, rbox(-1.0, -.47, y - .026, y + .026, .025)]), [[0xc3ced9, forkHead(0)], [0xc3ced9, forkTail(0)], [0xf4f8fc, limb([.1, .02], [.85, .05], .028)]]);
  // TABLE KNIFE: rounded silver blade + dark-blue handle (same length as the fork)
  const bladeP = d => [[.02, .085 + d], [-.82, .11 + d]].concat(bez([-.82, .11 + d], [-1.04 - d * 1.4, .11 + d], [-1.04 - d * 1.4, -.14 - d], [-.82, -.14 - d], 14), bez([-.82, -.14 - d], [-.55, -.15 - d], [-.25, -.085 - d], [.02, -.085 - d], 10));
  const KNIFE = [[DK, bladeP(.028)], [0xc3ced9, bladeP(0)], [0xf4f8fc, limb([-.85, .055], [-.1, .045], .028)],
    [DK, rbox(-.03, 1.03, -.15, .15, .13)], [0x1f3f8f, rbox(0, 1.0, -.122, .122, .11)], [0x6f8fd8, limb([.2, .055], [.82, .055], .028)]];
  // TULIP lying horizontal: pointed cup with three petals on the left, green stem, one long leaf
  const petals = (d, k) => bez([-.1, -.02 - d], [-.14, -.19 - d], [-.34, -.2 - d], [-.6 - d, -.17 - d], 10).concat([[-.4 - d, -.065]], [[-.64 - d * 1.5, 0]], [[-.4 - d, .065]], bez([-.6 - d, .17 + d], [-.34, .2 + d], [-.14, .19 + d], [-.1, .02 + d], 10));
  const leafP = d => bez([.0, -.02], [.14, -.2 - d], [.36, -.2 - d], [.56 + d * 1.5, -.13], 12).concat(bez([.56 + d * 1.5, -.13], [.36, -.08 + d], [.16, -.06 + d], [.0, .01], 12));
  const tulip = col => [[DK, rbox(-.14, .62, -.04, .04, .035)], [0x3f9a3a, rbox(-.12, .6, -.022, .022, .02)], [DK, leafP(.022)], [0x58b447, leafP(0)],
    [DK, petals(.028)], [col, petals(0)], [DK, limb([-.4, .065], [-.2, .02], .018)], [DK, limb([-.4, -.065], [-.2, -.02], .018)]];
  const TRED = 0xd9342b, TYEL = 0xf2c318, TPUR = 0x8e4ab8;
  // PLATE, seen a little from above
  const PLATE = [[DK, oval(.6, .17)], [0xffffff, oval(.575, .148)], [0x3b86d8, oval(.45, .105, 0, .005)], [0xeef3f8, oval(.4, .082, 0, .005)]];
  // night crescent
  const MOON = Array.from({ length: 15 }, (_, i) => { const a = (60 + i / 14 * 240) * Math.PI / 180; return [.13 * Math.cos(a), .13 * Math.sin(a)]; }).concat(bez([.065, -.1126], [-.055, -.08], [-.055, .08], [.065, .1126], 12));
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
  // ---- one piece of cutlery / one tulip as its own group, with a soft light behind it (hidden until used)
  function piece(par, layers, x, y, rz, s, z) {
    const g = new THREE.Group(); g.position.set(x, y, z || 0); g.rotation.z = rz || 0; g.scale.setScalar(s || 1); par.add(g);
    const lit = part(g, rr(2.2, .44, .2), 0xfff06a, 0, 0, .001); lit.visible = false; draw(g, layers);
    return { g, lit, x, y, rz: rz || 0 };
  }
  // the MIXTURE: three forks and three knives in one messy bunch (each within 25 degrees of horizontal)
  const MIX = [[-.28, .2, .3, 1], [.24, .13, -.24, 0], [-.12, .02, -.1, 1], [.2, -.06, .36, 0], [-.24, -.16, .2, 0], [.16, -.2, -.36, 1]];
  const mixIn = (par, s) => MIX.map((m, i) => piece(par, m[3] ? FORK : KNIFE, m[0] * s, m[1] * s, m[2], .68 * s, i * .012));
  function mixture(Wd, x, y, s, name) { const g = item(Wd, name || 'mixture', x, y, 1.95 * s, .74 * s); return { g, p: mixIn(g, s), s }; }
  const stir = (M, t, a) => M.p.forEach((q, i) => { q.g.rotation.z = q.rz + (a || .06) * Math.sin(t * 1.8 + i * 1.3); q.g.position.x = q.x + .03 * M.s * Math.sin(t * 1.4 + i * 2); });
  // flat vertical time block
  function block(par, x, w, h, bg) { const g = new THREE.Group(); g.position.x = x; par.add(g); part(g, rr(w, h, .1), DARK, 0, 0, .004); const f = part(g, rr(w - .06, h - .06, .08), bg, 0, 0, .007); return { g, f }; }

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

  // ---------------------------------------------------------------- 0. HOOK 0-14: close-up on the basket, pull out; sign "שבת", the mixture stirs; "?"
  function hook(dur) {
    const Wd = kWf(); const S = mkBase(Wd, LC, { sy: 2.02 });
    const M = mixture(Wd, -.15, 1.95, 1.05);
    const Q = qMark(Wd, 1.35, 1.98, .29);
    Wd.on(t => {
      S.idle(t);
      const on = t >= 3; S.sign.visible = on; M.g.visible = on; Q.visible = t >= 3.5;
      stir(M, t, .08);
      Q.scale.setScalar(Math.max(.001, popE(P(3.5, 4.3, t)) * (1 + .06 * Math.sin(t * 4))));
      S.faces(t, { talk: t > 2 ? .7 * talkAmt(t, 68) : 0, smile: .1, look: [t > 4 ? .7 : .2, .6] }, { talk: t > 8 ? .45 * talkAmt(t, 69) : 0, smile: .2, look: [-.6, .6] });
    });
    Wd.mustSee = [see(S.tg, 'cutlery basket', .3, 14, .05), see(S.ng, 'salad bowl', 3.5, 14, .05), see(M.g, 'mixture', 3.5, 14, .16)];
    finish(Wd, S, [Q], [M.g, Q]); Wd.noQ = true;
    Wd.cam = cuts([
      [3, HH(pullOut([-2.07, .72, -.3], { dur: 3, dist0: 2.7, dist1: 3.4, h0: .15, h1: .35, a0: -8, a1: 4, fov0: 36, fov1: 40 }), 1)],
      [5, HH(truck([-.16, .98, -.3], { dur: 5, dist0: 5.45, dist1: 5.3, h0: .6, h1: .5, a0: -4, a1: 3, fov0: 42, fov1: 42 }), 2)],
      [6, HH(pullOut([0, 1.0, -.3], { dur: 6, dist0: 5.1, dist1: 5.45, h0: .45, h1: .7, a0: 4, a1: -3, fov0: 42, fov1: 42 }), 3)]
    ]);
    return Wd;
  }

  // ---------------------------------------------------------------- 1. BEAT 14-28: the mixture large; forks and knives glow in turn and wobble; "תערובת" right, "?" left
  function s1(dur) {
    const Wd = kWf(); const S = mkBase(Wd, LC, { sx: 2.92 });
    S.sign.visible = false;
    const M = mixture(Wd, 0, 2.37, 1.39);
    const pM = plaqueI(Wd, 'תערובת', 2.3, 2.25, 1.15, .46, 0xffd24a);
    const Q = qMark(Wd, -2.1, 2.25, .26);
    Wd.on(t => {
      S.idle(t);
      const k = Math.floor(Math.max(0, t - .8) * 1.6) % 6;
      M.p.forEach((q, i) => { const act = t > .8 && i === k; q.lit.visible = act; q.g.rotation.z = q.rz + (act ? .12 * Math.sin(t * 16) : .05 * Math.sin(t * 2 + i)); q.g.position.z = act ? .09 : i * .012; });
      grow(pM, t, 1.4); grow(Q, t, 3.0, 1);
      S.faces(t, { talk: .8 * talkAmt(t, 68), smile: .2, look: [.7, .6] }, { talk: .2 * talkAmt(t, 69), smile: .2, look: [-.6, .6] });
    });
    Wd.mustSee = [see(M.g, 'mixture', .5, 14, .26), see(pM, 'plaque mixture', 2.5, 14, .09)];
    finish(Wd, S, [Q], [M.g, pM, Q]);
    Wd.cam = shots([4.6, 4.7, 4.7], 5);
    return Wd;
  }

  // ---------------------------------------------------------------- 2. BEAT 28-42: three equal tiles right to left "הרצוי" "ביד" "מיד"; one fork leaves a small mixture toward a flat plate
  function s2(dur) {
    const Wd = kWf(); const S = mkBase(Wd, LC, { sx: 2.9 });
    S.sign.visible = false;
    const TL = item(Wd, 'plaque three tiles', 0, 2.6, 3.8, .5);
    const faces = [['הרצוי', 1.3], ['ביד', 0], ['מיד', -1.3]].map(a => plq(TL, a[0], a[1], 0, 1.2, .5));
    const M = mixture(Wd, 1.15, 1.9, .6, 'small mixture');
    const PL = item(Wd, 'plate', -1.2, 1.9, 1.2, .36); draw(PL, PLATE);
    const F = item(Wd, '', .9, 1.9, 1.1, .2); piece(F, FORK, 0, 0, 0, .52, .1);
    Wd.on(t => {
      S.idle(t);
      faces.forEach((f, i) => { const on = t > 1.0 + i * 1.4; f.material.color.setHex(on ? 0xffd24a : 0xe4e4e4); });
      stir(M, t, .05);
      const m = sm(P(3.6, 6.0, t));
      F.position.set(lerp(1.0, -.04, m), 1.9 + .015 * Math.sin(t * 4), WZ + .1); F.rotation.z = (1 - m) * .2 + .03 * Math.sin(t * 3);
      PL.scale.setScalar(1 + .04 * Math.sin(t * 4) * sm(P(6, 6.6, t)));
      S.faces(t, { talk: .8 * talkAmt(t, 68), smile: .3, look: [t < 6 ? .7 : .3, .6] }, { talk: .2 * talkAmt(t, 69), smile: .3, look: [-.6, .6] });
    });
    Wd.mustSee = [see(TL, 'three tiles', .5, 14, .36), see(F, 'fork', .5, 14, .08), see(PL, 'plate', .5, 14, .09)];
    finish(Wd, S, [], [TL, M.g, PL]);
    Wd.cam = shots([4.6, 4.7, 4.7], 9);
    return Wd;
  }

  // ---------------------------------------------------------------- 3. BEAT 42-56 (bad): strip right "ליל שבת" (night), left "סעודת היום" (gold); the mixture sorts into forks | knives, travels and stops half way; cross at the right
  function s3(dur) {
    const Wd = kWf(); const S = mkBase(Wd, LC, { sx: 2.9 });
    S.sign.visible = false;
    const G = item(Wd, 'strip', 0, 1.97, 5.0, .74);
    part(G, rect(4.8, .11), DARK, 0, -.2, .001); part(G, rect(4.78, .07), 0x6fb4e8, 0, -.2, .002);
    const B0 = block(G, 1.75, 1.5, .74, 0x1f3566), B1 = block(G, -1.75, 1.5, .74, 0xffc93a);
    word(B0.g, 'ליל', '#ffffff', .6, .38, .35, -.14, .022); word(B0.g, 'שבת', '#ffffff', .68, .38, -.33, -.14, .022);
    const mo = new THREE.Group(); mo.position.set(0, .2, 0); B0.g.add(mo); draw(mo, [[0xfff2a8, MOON]], .012);
    word(B1.g, 'סעודת', INK, .74, .38, .33, -.14, .022); word(B1.g, 'היום', INK, .6, .38, -.37, -.14, .022);
    const pl = new THREE.Group(); pl.position.set(0, .2, .012); pl.scale.setScalar(.7); B1.g.add(pl); draw(pl, PLATE);
    const SO = item(Wd, 'sorted rows', 1.75, 2.79, 1.9, .5);
    const ps = mixIn(SO, .8);
    const seen = [0, 0];
    const tgt = ps.map((q, i) => { const k = MIX[i][3], n = seen[k]++; return [k ? .5 : -.5, .18 - n * .18]; });
    const J = judge(Wd, 'cross', 0xff7a7a);
    Wd.on(t => {
      S.idle(t);
      const m = sm(P(.8, 2.4, t));
      ps.forEach((q, i) => { q.g.position.set(lerp(q.x, tgt[i][0], m), lerp(q.y, tgt[i][1], m), i * .012); q.g.rotation.z = q.rz * (1 - m) + .02 * Math.sin(t * 3 + i); q.g.scale.setScalar(lerp(.54, .39, m)); });
      const go = sm(P(2.6, 3.8, t));
      SO.position.x = lerp(1.75, .1, go) + (t > 3.8 && t < 5.2 ? .05 * Math.sin(t * 24) : .012 * Math.sin(t * 2));
      B1.g.scale.setScalar(1 + .012 * Math.sin(t * 3));
      J.at(t, 3.9, SO, 1.35, -.08);
      const bad = sm(P(3.9, 4.5, t));
      S.faces(t, { talk: .8 * talkAmt(t, 68), smile: .2 - .8 * bad, look: [t < 3 ? .7 : .2, .6], surprise: t > 4 && t < 6.2 ? 1 : 0 }, { talk: .2 * talkAmt(t, 69), smile: .1 - .7 * bad, look: [-.7, .6], surprise: t > 4 && t < 6.2 ? 1 : 0 });
    });
    Wd.mustSee = [see(G, 'time strip', .5, 14, .38), see(SO, 'sorted rows', .5, 14, .16)];
    finish(Wd, S, [J.g], [G, SO]);
    Wd.cam = shots([4.6, 4.7, 4.7], 13);
    return Wd;
  }

  // ---------------------------------------------------------------- 4. BEAT 56-72 (good, 16 s): six tulips lying; the two red ones slide left, three gold scent lines; "נהנים מיד"; check
  function s4(dur) {
    const Wd = kWf(); const S = mkBase(Wd, LC, { sx: 2.9 });
    S.sign.visible = false;
    const G = item(Wd, 'tulips', -.35, 2.24, 3.0, 1.0);
    const fl = [[TYEL, .95, .34, .08], [TRED, 1.05, .17, -.05], [TPUR, .85, .03, .1], [TYEL, 1.1, -.12, -.08], [TRED, .9, -.25, .06], [TPUR, 1.0, -.38, -.04]]
      .map((a, i) => ({ q: piece(G, tulip(a[0]), a[1], a[2], a[3], .95, i * .014), red: a[0] === TRED }));
    const reds = fl.filter(f => f.red);
    const wave = Array.from({ length: 21 }, (_, i) => [-i / 20 * .5, .045 * Math.sin(i / 20 * 3 * PI)]);
    const scent = [.3, 0, -.3].map((a, k) => { const g = new THREE.Group(); g.position.set(-1.3, .02 + a * .9, .12); g.rotation.z = -a * .6; G.add(g); for (let i = 0; i < 20; i++) part(g, poly(limb(wave[i], wave[i + 1], .05)), 0xf2a900, 0, 0, i * .0001); return g; });
    const pN = pairPlq(Wd, 'נהנים', 'מיד', 2.3, 2.5, .85, .65, 0xffd24a);
    const J = judge(Wd, 'check', 0x8fe0a0), pick = { position: { x: -.35 - .62, y: 2.24 } };
    Wd.on(t => {
      S.idle(t);
      const m = sm(P(1.0, 2.8, t));
      reds.forEach((f, i) => { f.q.g.position.set(lerp(f.q.x, -.62, m), lerp(f.q.y, i ? -.17 : .17, m), .1 + i * .014); f.q.g.rotation.z = f.q.rz * (1 - m) + .025 * Math.sin(t * 3 + i); f.q.g.scale.setScalar(.95 * (1 + .1 * m + .02 * Math.sin(t * 4 + i))); });
      fl.filter(f => !f.red).forEach((f, i) => f.q.g.rotation.z = f.q.rz + .03 * Math.sin(t * 2 + i));
      scent.forEach((g, k) => { g.visible = t > 2.9; g.scale.setScalar(Math.max(.001, sm(P(2.9 + k * .15, 3.5 + k * .15, t)))); g.position.x = -1.3 - .06 * Math.sin(t * 3 + k * 2); });
      grow(pN, t, 3.2);
      J.at(t, 4.0, pick, -1.75, .2);
      const good = sm(P(4.0, 4.7, t));
      S.faces(t, { talk: .8 * talkAmt(t, 68), smile: .2 + .8 * good, look: [t < 4 ? .7 : .3, .6] }, { talk: .25 * talkAmt(t, 69), smile: .2 + .8 * good, look: [-.6, .6] });
    });
    Wd.mustSee = [see(G, 'tulips', .5, 16, .22), see(pN, 'plaque enjoy at once', 4, 16, .1)];
    finish(Wd, S, [J.g], [G, pN]);
    Wd.cam = shots([5.0, 5.5, 5.5], 17);
    return Wd;
  }

  // ---------------------------------------------------------------- 5. BEAT 72-86: two groups: right tulips + "יופי", left fork above knife beside a plate + "אכילה"; the left lights stronger at the end
  function s5(dur) {
    const Wd = kWf(); const S = mkBase(Wd, LC, { sx: 2.9 });
    S.sign.visible = false;
    const R = item(Wd, 'tulips', 1.35, 1.98, 1.85, .78);
    const fl = [[TRED, .1, .22, .06], [TYEL, .02, 0, -.03], [TPUR, .12, -.22, -.08]].map((a, i) => piece(R, tulip(a[0]), a[1], a[2], a[3], 1.15, i * .014));
    const L = item(Wd, 'cutlery and plate', -1.15, 1.98, 2.25, .66);
    const gl = part(L, rr(2.3, .72, .24), 0xffe27a, 0, 0, .0005); gl.visible = false;
    const fk = piece(L, FORK, .5, .17, 0, .55, .02), kn = piece(L, KNIFE, .5, -.17, 0, .55, .02);
    const pl = new THREE.Group(); pl.position.set(-.6, 0, .02); L.add(pl); pl.scale.setScalar(.8); draw(pl, PLATE);
    const pB = plaqueI(Wd, 'יופי', 1.35, 2.68, .95, .46), pE = plaqueI(Wd, 'אכילה', -1.15, 2.68, 1.1, .46);
    Wd.on(t => {
      S.idle(t);
      fl.forEach((q, i) => q.g.rotation.z = q.rz + .045 * Math.sin(t * 2.2 + i));
      fk.g.rotation.z = .02 * Math.sin(t * 3); kn.g.rotation.z = -.02 * Math.sin(t * 3);
      grow(pB, t, .8); grow(pE, t, 2.2, 1);
      const lit = t > 7.5;
      gl.visible = lit; pE.userData.face.material.color.setHex(lit ? 0xffc21a : CREAM);
      L.scale.setScalar(1 + .07 * sm(P(7.5, 8.4, t)) + (lit ? .012 * Math.sin(t * 5) : 0));
      S.faces(t, { talk: .8 * talkAmt(t, 68), smile: .3, look: [t < 7 ? .8 : .3, .6] }, { talk: .2 * talkAmt(t, 69), smile: .3, look: [t < 7 ? -.2 : -.7, .6] });
    });
    Wd.mustSee = [see(R, 'tulips', .5, 14, .16), see(L, 'fork knife plate', .5, 14, .16), see(pB, 'plaque beauty', 2, 14, .07), see(pE, 'plaque eating', 3.5, 14, .08)];
    finish(Wd, S, [], [R, L, pB, pE]);
    Wd.cam = shots([4.6, 4.7, 4.7], 21);
    return Wd;
  }

  // ---------------------------------------------------------------- 6. BEAT 86-100 (good): two touching blocks "בוחרים" | "סעודה" (gold); a fork and a knife go at once from the mixture to the plate; "סמוך לסעודה"; check on the gold block
  function s6(dur) {
    const Wd = kWf(); const S = mkBase(Wd, LC, { sx: 2.86 });
    S.sign.visible = false;
    const G = item(Wd, 'strip', -.1, 1.98, 3.3, .66);
    part(G, rect(3.3, .11), DARK, 0, -.24, .001); part(G, rect(3.28, .07), 0x6fb4e8, 0, -.24, .002);
    const B0 = block(G, .775, 1.55, .66, CREAM), B1 = block(G, -.775, 1.55, .66, 0xffc93a);
    word(B0.g, 'בוחרים', INK, 1.16, .46, 0, 0, .022); word(B1.g, 'סעודה', INK, 1.16, .46, 0, 0, .022);
    const M = mixture(Wd, 1.65, 2.7, .52, 'small mixture');
    const PL = item(Wd, 'plate', -1.6, 2.68, 1.08, .34); const pl = new THREE.Group(); pl.scale.setScalar(.9); PL.add(pl); draw(pl, PLATE);
    const FK = item(Wd, '', 1.65, 2.7, 1.7, .44); piece(FK, FORK, 0, .11, 0, .82, .1); piece(FK, KNIFE, 0, -.11, 0, .82, .12);
    const pS = pairPlq(Wd, 'סמוך', 'לסעודה', 2.6, 2.14, .72, .9, 0xbfeac0);
    const J = judge(Wd, 'check', 0x8fe0a0), gold = { position: { x: -.875, y: 1.98 } };
    Wd.on(t => {
      S.idle(t);
      stir(M, t, .05);
      const m = sm(P(1.0, 3.0, t));
      FK.position.set(lerp(1.65, -.04, m), lerp(2.7, 2.68, m) + .015 * Math.sin(t * 4), WZ + .12); FK.rotation.z = .03 * Math.sin(t * 3) * m;
      B1.g.scale.setScalar(1 + (t > 3 ? .025 * Math.sin(t * 5) : 0));
      grow(pS, t, 3.0);
      J.at(t, 3.5, gold, -1.25, 0);
      const good = sm(P(3.5, 4.2, t));
      S.faces(t, { talk: .8 * talkAmt(t, 68), smile: .2 + .8 * good, look: [t < 3 ? .8 : .3, .6] }, { talk: .2 * talkAmt(t, 69), smile: .1 + .8 * good, look: [-.4, .6] });
    });
    Wd.mustSee = [see(G, 'time strip', .5, 14, .3), see(FK, 'fork and knife', 1.5, 14, .14), see(PL, 'plate', .5, 14, .09), see(pS, 'plaque close to the meal', 4, 14, .1)];
    finish(Wd, S, [J.g], [G, PL, pS]);
    Wd.cam = shots([4.6, 4.7, 4.7], 25);
    return Wd;
  }

  // ---------------------------------------------------------------- ANSWER 100-120: both heroes smiling beside the card; one fork and one knife bright; no cross
  function answerBg(dur) {
    const LIFT = 1.25;
    const Wd = kWf(); const S = mkBase(Wd, LIFT, { hs: .8, bx: -2.68, nx: 2.9, sx: -3.4, sy: 3.3 });
    const FK = item(Wd, 'fork and knife', 3.05, 3.25, 1.5, .5); const a = piece(FK, FORK, 0, .13, 0, .72, .02), b = piece(FK, KNIFE, 0, -.13, 0, .72, .03);
    Wd.on(t => {
      S.idle(t);
      FK.rotation.z = .05 * Math.sin(t * 2); FK.scale.setScalar(1 + .04 * Math.sin(t * 3));
      S.faces(t, { talk: .25 * talkAmt(t, 68), smile: 1, look: [.3, 0] }, { talk: .1 * talkAmt(t, 69), smile: .8, look: [-.3, 0] });
    });
    finish(Wd, S, [], [FK]); Wd.mustSee = [see(S.tg, 'cutlery basket', 1, 20, .05), see(S.ng, 'salad bowl', 1, 20, .05), see(FK, 'fork and knife', 1, 20, .07)]; Wd.ansD = 6.4;
    Wd.camAns = cuts([[20, HH(K.crane([0, 1.78, -1.2], { dur: 20, dist0: 7.0, dist1: 6.85, h0: 0, h1: .3, a0: 2, a1: -2, fov0: 42, fov1: 42, ease: 'out' }), 25)]]);
    return Wd;
  }

  return { hook, scenes: [s1, s2, s3, s4, s5, s6], answer: answerBg };
};

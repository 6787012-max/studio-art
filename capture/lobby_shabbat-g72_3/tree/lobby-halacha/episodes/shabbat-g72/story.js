// shabbat-g72 story (27/12/2026) - borer: food out of waste, by hand, to eat right away. Objects only, no human figures.
// Built from shabbat-g68 (frame-fit block, tags, faces, camera helpers). Heroes: a low wide white BOWL (left) and a low wide NUT BOX (right).
window.STORY = function (K) {
  const { THREE, box, cyl, ball, mkWorld, cuts, pullOut, truck, crane, insert, handheld, punch, pushIn, face, talkAmt,
          mark3d, shock, popE, ease, prog, lerp, texPlane, bill, fitText, FONT, glowAt, arcPt } = K;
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


  // ---------------------------------------------------------------- props: heroes = low wide white BOWL (left) + low wide green NUT BOX (right), side by side on the counter
  const BOWL = 0xf7f7f2, NUT = 0xffc21a, NUTHI = 0xffe58a, SHELL = 0x8a7a68, SHELLD = 0x5c5044, BOX = 0x3f9a55, LID = 0xbfe3b4, CREAM = 0xfff4d2, DARK = 0x2b2b33;
  const noShadow = m => { m.g.traverse(o => { o.castShadow = false; }); return m; };
  const pulse = t => 1 + .04 * Math.sin(t * 3), wob = t => .06 * Math.sin(t * 3);
  const heroArc = f => f.g.children[0].children.find(m => m.geometry && m.geometry.type === 'TorusGeometry');
  const word = (g, text, col, w, h, x, y, z) => { const m = texPlane(w, h, drawText(text, col), { cw: 256 }); m.position.set(x, y, z === undefined ? .03 : z); g.add(m); return m; };
  // walnut: lumpy round outline, middle seam, wrinkles (light brown). Waste = dark walnut half shell with a rim and a hollow
  const WAL = 0xdcab68, WALD = 0x96622c, SHWALL = 0x7c481f, SHRIM = 0xb98450, SHIN = 0x43240e;
  const poly = pts => shp(p => { p.moveTo(pts[0][0], pts[0][1]); for (let i = 1; i < pts.length; i++) p.lineTo(pts[i][0], pts[i][1]); p.lineTo(pts[0][0], pts[0][1]); });
  const lumpy = (rx, ry, amp, tip) => poly(Array.from({ length: 48 }, (_, i) => { const a = i / 48 * 2 * PI, r = 1 + amp * Math.cos(9 * a) + (i === 0 ? tip || 0 : (i === 1 || i === 47) ? (tip || 0) * .5 : 0); return [rx * r * Math.cos(a), ry * r * Math.sin(a)]; }));
  // a thin curved groove: width w, bend up (+) or down (-)
  const groove = (w, bend, t) => { const top = Array.from({ length: 9 }, (_, i) => { const u = i / 4 - 1; return [u * w / 2, bend * (1 - u * u) + t / 2]; }); return poly(top.concat(top.slice().reverse().map(q => [q[0], q[1] - t]))); };
  function kernel(par, z) {
    const g = new THREE.Group(); g.position.z = z || 0; par.add(g);
    part(g, lumpy(.205, .175, .07), DARK, 0, 0, 0); part(g, lumpy(.183, .153, .07), WAL, 0, 0, .003);
    part(g, groove(.33, .008, .022), WALD, 0, 0, .006);
    for (const [x, y, b] of [[-.085, .08, .04], [.075, .082, -.035], [-.02, .05, -.03], [-.075, -.075, -.04], [.085, -.078, .035], [.01, -.052, .03]]) part(g, groove(.095, b, .015), WALD, x, y, .007);
    return g;
  }
  function shell(par, z) {
    const g = new THREE.Group(); g.position.z = z || 0; par.add(g);
    part(g, lumpy(.215, .178, .035, .16), DARK, 0, 0, 0); const a = part(g, lumpy(.194, .158, .035, .16), SHWALL, 0, 0, .003);
    const r = part(g, lumpy(.158, .124, .02, .14), SHRIM, 0, 0, .005), c = part(g, lumpy(.128, .096, .03, .1), SHIN, 0, 0, .007);
    const m = part(g, rect(.12, .022), SHRIM, -.07, 0, .009);
    g.userData.cols = [[a, SHWALL], [r, SHRIM], [c, SHIN], [m, SHRIM]];
    return g;
  }
  const dim = (g, on) => (g.userData.cols || []).forEach(([m, c]) => m.material.color.setHex(on ? 0xb9b4ac : c));
  // a wall item: clear measuring plane in front (first plane = what the checks measure); name -> userData.box for the layout check
  function item(Wd, name, x, y, w, h) {
    const g = new THREE.Group(); g.position.set(x, y, WZ + .02); Wd.add(g);
    ghost(g, 0, 0, .06, w, h);
    if (name) g.userData.box = name;
    return g;
  }
  const plq = (g, text, x, y, w, h, bg, ink) => {
    part(g, rr(w, h, .08), DARK, x, y, .008); part(g, rr(w - .06, h - .06, .06), bg === undefined ? CREAM : bg, x, y, .012);
    return word(g, text, ink || INK, w - .12, h - .1, x, y, .022);
  };
  const plaqueI = (Wd, text, x, y, w, h, bg, ink) => { const g = item(Wd, 'plaque ' + text, x, y, w, h); plq(g, text, 0, 0, w, h, bg, ink); return g; };
  // ten pieces mixed: 5 kernels, 5 shells (checkerboard of two rows)
  const MIX = []; for (let r = 0; r < 2; r++) for (let c = 0; c < 5; c++) MIX.push({ x: (c - 2) * .45 + (r ? .06 : -.04), y: r ? -.2 : .2, k: (c + r) % 2 === 0, rz: ((c * 7 + r * 3) % 5 - 2) * .25 });
  const KS = MIX.filter(m => m.k), WS = MIX.filter(m => !m.k);
  // a set of moving pieces; its measuring plane follows their bounding box
  function crowd(Wd, n, make) {
    const g = new THREE.Group(); g.position.set(0, 0, WZ + .02); Wd.add(g);
    const gh = ghost(g, 0, 0, .06, 1, 1);
    const ps = Array.from({ length: n }, (_, i) => make(g, .03 + i * .0005));
    const box_ = { x: 0, y: 0, w: 1, h: 1 };
    const place = (fn) => {
      let x0 = 99, x1 = -99, y0 = 99, y1 = -99;
      ps.forEach((p, i) => { const q = fn(i); p.position.x = q[0]; p.position.y = q[1]; p.rotation.z = q[2] || 0; p.scale.setScalar(q[3] || 1); const s = q[3] || 1; x0 = Math.min(x0, q[0] - .22 * s); x1 = Math.max(x1, q[0] + .22 * s); y0 = Math.min(y0, q[1] - .17 * s); y1 = Math.max(y1, q[1] + .17 * s); });
      box_.x = (x0 + x1) / 2; box_.y = (y0 + y1) / 2; box_.w = x1 - x0; box_.h = y1 - y0;
      gh.position.set(box_.x, box_.y, .06); gh.scale.set(box_.w, box_.h, 1);
    };
    return { g, ps, place, box: box_ };
  }
  // number tile at the edge: grey, then lights gold
  function numTile(Wd, n, x, y) {
    const g = item(Wd, 'plaque ' + n, x, y, .46, .5);
    part(g, rr(.46, .5, .08), DARK, 0, 0, .008); const c = part(g, rr(.4, .44, .06), 0xd8d8d8, 0, 0, .012); word(g, n, INK, .3, .38, 0, 0, .022);
    return { g, upd(t, lit) { c.material.color.setHex(lit ? NUT : 0xd8d8d8); g.scale.setScalar(1 + (lit ? .05 * Math.sin(t * 4) : 0)); } };
  }
  function mkBase(Wd, L, o) {
    o = o || {};
    const bx = o.bx === undefined ? -2.0 : o.bx, nx = o.nx === undefined ? 1.95 : o.nx, hs = o.hs || .92;
    const add = (m, p) => { m.position.set(p[0], p[1], p[2]); Wd.add(m); return m; };
    add(box(14, 6, .3, WALLC), [0, 3, -2.05]);
    for (let i = -8; i <= 8; i++) add(box(.014, 6, .004, 0xb3cfda, { ink: false }), [i * .8, 3, -1.898]);
    for (let j = 1; j <= 7; j++) add(box(14, .014, .004, 0xb3cfda, { ink: false }), [0, j * .8, -1.898]);
    add(box(14, .12, 6, 0xcfc6b8), [0, -.06, .5]);
    add(box(7.6, L, 2.25, 0xf2eee6, { ink: false }), [0, L / 2, -.775]);
    const sign = texPlane(.74, .31, drawTag('שבת', ST.gold), { cw: 360 }); sign.position.set(o.sx === undefined ? -2.4 : o.sx, o.sy === undefined ? 2.3 : o.sy, WZ + .03); sign.userData.box = 'tag shabbat'; Wd.add(sign);
    // hero 1: low wide white BOWL, a flat gold nut printed above the face
    const BN = new THREE.Group(); BN.position.set(bx, L, HZ0); BN.scale.setScalar(hs * 1.05); Wd.add(BN);
    const bw = new THREE.Group(); bw.scale.z = .55; BN.add(bw);
    // a low wide salad bowl: rounded profile, open top (rim + inside)
    const prof = [[0, .045], [.3, .05], [.5, .1], [.64, .19], [.73, .31], [.79, .45], [.81, .53]].map(p => new THREE.Vector2(p[0], p[1]));
    const foot = cyl(.34, .38, .07, 0xc9d6e4); foot.position.set(0, .035, 0); bw.add(foot);
    const skin = cyl(.1, .1, .1, BOWL).material.clone(); skin.side = THREE.DoubleSide;
    const shellM = new THREE.Mesh(new THREE.LatheGeometry(prof, 36), skin); bw.add(shellM);
    const ink = new THREE.Mesh(shellM.geometry, new THREE.MeshBasicMaterial({ color: DARK, side: THREE.BackSide })); ink.scale.set(1.03, 1.0, 1.03); bw.add(ink);
    const rim = cyl(.84, .84, .05, 0x3b86d8); rim.position.set(0, .545, 0); bw.add(rim);
    const inside = cyl(.76, .76, .012, 0xe7eef2); inside.position.set(0, .574, 0); bw.add(inside);
    const print = kernel(BN, .452); print.position.set(0, .445, .452); print.scale.setScalar(.48);
    const ng = new THREE.Group(); BN.add(ng); ghost(ng, 0, .3, .47, .9, .4);
    const bf = face(Wd, { w: .36, parent: BN, pos: [0, .22, .43], seed: 68 });
    // hero 2: a lunch box of nuts: rounded body, separate lighter lid with a seam, two clasps, big name plate
    const NB = new THREE.Group(); NB.position.set(nx, L, HZ0); NB.scale.setScalar(hs); Wd.add(NB);
    const slab = (w, h, r, d, col, y) => {
      const sh = new THREE.Shape(), x = -w / 2 + .02, yy = -h / 2 + .02, ww = w - .04, hh = h - .04;
      sh.moveTo(x + r, yy); sh.lineTo(x + ww - r, yy); sh.quadraticCurveTo(x + ww, yy, x + ww, yy + r); sh.lineTo(x + ww, yy + hh - r); sh.quadraticCurveTo(x + ww, yy + hh, x + ww - r, yy + hh); sh.lineTo(x + r, yy + hh); sh.quadraticCurveTo(x, yy + hh, x, yy + hh - r); sh.lineTo(x, yy + r); sh.quadraticCurveTo(x, yy, x + r, yy);
      const geo = new THREE.ExtrudeGeometry(sh, { depth: d - .04, bevelEnabled: true, bevelSize: .02, bevelThickness: .02, bevelSegments: 2, curveSegments: 8 }); geo.translate(0, 0, -(d - .04) / 2);
      const m = new THREE.Mesh(geo, cyl(.1, .1, .1, col).material); m.position.y = y; NB.add(m);
      const o = new THREE.Mesh(geo, new THREE.MeshBasicMaterial({ color: DARK, side: THREE.BackSide })); o.position.set(0, y, 0); o.scale.set(1 + .035 / w, 1 + .035 / h, 1); NB.add(o);
    };
    slab(1.34, .64, .16, .5, BOX, .32); slab(1.46, .2, .09, .56, LID, .745);
    for (const x of [-.52, .52]) { part(NB, rr(.15, .24, .05), DARK, x, .63, .286); part(NB, rr(.11, .2, .04), 0xf3f6f8, x, .63, .289); }
    part(NB, rr(.86, .27, .07), DARK, 0, .47, .256); part(NB, rr(.82, .23, .06), CREAM, 0, .47, .259); const boxName = word(NB, 'אגוזים', INK, .8, .25, 0, .47, .264);
    const tg = new THREE.Group(); NB.add(tg); ghost(tg, 0, .35, .29, .95, .5);
    const nf = face(Wd, { w: .36, parent: NB, pos: [0, .19, .265], seed: 69 });
    const a1 = heroArc(bf), a2 = heroArc(nf);
    const S = { sign, BN, NB, ng, tg, bf, nf, boxName };
    S.faces = (t, a, b) => { bf.set(t, a); nf.set(t, b); if (!o.keepMouth) { a1.position.y -= .4 * .075; a2.position.y -= .4 * .075; } };
    S.idle = t => { NB.rotation.z = .012 * Math.sin(t * 1.7); BN.rotation.z = .012 * Math.sin(t * 1.3 + 1); };
    return S;
  }
  // camera: three shots (wide truck, medium push, close insert)
  // lift > 0: the camera looks a little lower (same position), so the heroes' faces stay above a TWO-line caption (its top is NDC -0.40)
  const shots = (d, sd, lift) => { const L = lift || 0, ty = 1.3 - L; return cuts([
    [d[0], HH(punch(truck([-.1, ty, -.3], { dur: d[0], dist0: 5.3, dist1: 5.15, h0: .6 + L, h1: .5 + L, a0: -5, a1: 4, fov0: 42, fov1: 42 }), [2.5]), sd)],
    [d[1], HH(pushIn([.06, ty, -.3], { dur: d[1], dist0: 5.15, dist1: 4.95, h0: .65 + L, h1: .55 + L, a0: 5, a1: -3, fov0: 42, fov1: 42 }), sd + 1)],
    [d[2], HH(insert([-.1, ty, -.3], { dur: d[2], dist0: 5.05, dist1: 4.95, h0: .4 + L, h1: .3 + L, a0: -4, a1: 3, fov0: 40, fov1: 40 }), sd + 2)]
  ]); };
  const finish = (Wd, S, occ, fixed) => { Wd.heroes = [S.BN, S.NB]; Wd.center = [0, 0]; Wd.occ = occ; Wd.fixed = [S.sign].concat(fixed); };
  const see = (g, name, from, to, minW) => ({ g, name, from, to, minW });

  // ---------------------------------------------------------------- 0. HOOK 0-14: close-up on the bowl, pull out to both heroes, sign "שבת", the mixture swirls; "?"
  function hook(dur) {
    const Wd = kWf(); const S = mkBase(Wd, LC, { sy: 2.15, bx: -1.92 });
    const M = item(Wd, 'mixture', 0, 2.035, 2.36, .78);
    const ps = MIX.map((m, i) => (m.k ? kernel : shell)(M, .03 + i * .0005));
    const Q = item(Wd, 'plaque question', 1.66, 2.015, .56, .56); word(Q, '?', INK, .55, .58, 0, 0, .022); part(Q, circ(.29), CREAM, 0, 0, .012);
    Wd.on(t => {
      S.idle(t); S.sign.visible = t >= 3; S.boxName.visible = t >= 3; M.visible = t >= 3; Q.visible = t >= 3.5;
      Q.scale.setScalar(Math.max(.001, popE(P(3.5, 4.3, t)) * (1 + .06 * Math.sin(t * 4))));
      ps.forEach((p, i) => { const m = MIX[i]; p.position.x = m.x + .08 * Math.cos(t * 1.6 + i); p.position.y = m.y + .06 * Math.sin(t * 1.6 + i * 1.3); p.rotation.z = m.rz + .3 * Math.sin(t * 1.2 + i); });
      S.faces(t, { talk: t > 2 ? .7 * talkAmt(t, 68) : 0, smile: .1, look: [.6, .5] }, { talk: t > 8 ? .45 * talkAmt(t, 69) : 0, smile: .2, look: [-.6, .5] });
    });
    Wd.mustSee = [see(S.ng, 'bowl', .3, 14, .05), see(S.tg, 'nut box', 3.5, 14, .05), see(M, 'mixture', 4, 14, .2)];
    finish(Wd, S, [Q], [M, Q]); Wd.noQ = true;
    Wd.cam = cuts([
      [3, HH(pullOut([-2.0, .65, -.3], { dur: 3, dist0: 2.6, dist1: 3.3, h0: .15, h1: .35, a0: -8, a1: 4, fov0: 36, fov1: 40 }), 1)],
      [5, HH(truck([0, .92, -.3], { dur: 5, dist0: 5.3, dist1: 5.15, h0: .6, h1: .5, a0: -5, a1: 4, fov0: 42, fov1: 42 }), 2)],
      [6, HH(pullOut([0, .95, -.3], { dur: 6, dist0: 5.1, dist1: 5.5, h0: .45, h1: .7, a0: 5, a1: -4, fov0: 42, fov1: 42 }), 3)]
    ]);
    return Wd;
  }

  // ---------------------------------------------------------------- 1. BEAT 14-28 (bad): the SHELLS leave the food one by one toward "פסולת"; red cross on their far side
  function s1(dur) {
    const Wd = kWf(); const S = mkBase(Wd, LC, { sx: -3.0 });
    const MX = .95, MY = 2.17, M = item(Wd, 'mixture', MX, MY, 2.45, .9);
    const K_ = KS.map((m, i) => { const k = kernel(M, .03 + i * .0005); k.position.x = m.x; k.position.y = m.y; return k; });
    const W = crowd(Wd, 5, shell);
    const END = [[-1.78, 2.5], [-1.46, 2.5], [-1.14, 2.5], [-1.62, 2.32], [-1.3, 2.32]];
    const pW = plaqueI(Wd, 'פסולת', -1.44, 1.875, 1.0, .44, 0xcfc4b6, '#4a3c2c'), pF = plaqueI(Wd, 'אוכל', 2.75, 1.93, .8, .44, 0xffd24a);
    pF.position.y = MY + .02; pF.position.x = 2.72;
    // the arrow points from the mixture to the waste; its dashes run
    const AR = item(Wd, 'arrow', -.56, 2.45, .52, .24);
    const head = part(AR, tri(.24, .2), 0xd42a2a, -.06, 0, .012); head.rotation.z = PI / 2;
    const dash = [0, 1, 2].map(() => part(AR, rr(.08, .08, .02), 0xd42a2a, 0, 0, .01));
    const ck = noShadow(mark3d(Wd, 'cross', .6)), sk = shock(Wd, 0xff7a7a);
    Wd.on(t => {
      S.idle(t);
      K_.forEach((k, i) => { k.rotation.z = KS[i].rz + .15 * Math.sin(t * 2 + i); });
      const u = t < 6.5 ? t : (t - 6.5) % 4.6 + .3;          // the shells are taken out again and again
      const back = t < 6.5 ? 1 : Math.min(1, u / .6);
      W.place(i => { const m = WS[i], p = sm(P(.8 + i * .5, 1.7 + i * .5, u)), shake = P(4.0, 4.4, u) * .03 * Math.sin(t * 13 + i);
        return [lerp(MX + m.x, END[i][0], p) + shake, lerp(MY + m.y, END[i][1], p), m.rz * (1 - p) + .1 * Math.sin(t * 3 + i), back]; });
      W.g.userData.box = u > 3.8 ? 'shells' : undefined;
      dash.forEach((d, i) => { d.position.x = .24 - ((t * .35 + i / 3) % 1) * .26; });
      AR.scale.setScalar(1 + .05 * Math.sin(t * 5));
      pW.scale.setScalar(pulse(t));
      const cp = [AR.position.x, AR.position.y - .41, WZ + .2];
      ck.set(cp, popE(P(4.0, 4.6, t)) * .7 * pulse(t), wob(t)); sk.set([cp[0], cp[1], cp[2] - .05], P(4.0, 4.7, t), .5);
      const bad = sm(P(3.8, 4.4, t));
      S.faces(t, { talk: .8 * talkAmt(t, 68), smile: .2 - .8 * bad, look: [-.3, .6], surprise: t > 4 && t < 6 ? 1 : 0 }, { talk: .2 * talkAmt(t, 69), smile: .1 - .7 * bad, look: [-.7, .5], surprise: t > 4 && t < 6 ? 1 : 0 });
    });
    Wd.mustSee = [see(M, 'mixture', .5, 14, .24), see(W.g, 'shells moving out', 4.5, 14, .1), see(pW, 'plaque waste', .5, 14, .08)];
    finish(Wd, S, [ck.g], [M, pW, pF, AR]);
    Wd.cam = shots([4.6, 4.7, 4.7], 5);
    return Wd;
  }

  // ---------------------------------------------------------------- 2. BEAT 28-42 (good): the GOLD KERNELS leave one by one to the right, line up by "אוכל"; tile 1; check
  function s2(dur) {
    const Wd = kWf(); const S = mkBase(Wd, LC, { sy: 2.11, sx: -3.07 });
    const MX = -.98, MY = 2.17, M = item(Wd, 'mixture', MX, MY, 2.28, .6);   // the waste plaque stands under the mixture
    const W = crowd(Wd, 5, shell), F = crowd(Wd, 5, kernel);
    const pW = plaqueI(Wd, 'פסולת', MX, 1.65, 1.0, .44, 0xcfc4b6, '#4a3c2c');
    const pF = plaqueI(Wd, 'אוכל', .78, 1.71, .9, .44, 0xffd24a);
    const N = numTile(Wd, '1', -2.4, 2.03);
    const ck = noShadow(mark3d(Wd, 'check', .6)), sk = shock(Wd, 0x8fe0a0);
    Wd.on(t => {
      S.idle(t);
      W.place(i => { const m = WS[i]; return [MX + m.x, MY + m.y * .65, m.rz + .12 * Math.sin(t * 2 + i)]; });   // the shells stay, in their own colours
      F.place(i => { const m = KS[i], p = sm(P(.8 + i * .5, 1.7 + i * .5, t));
        return [lerp(MX + m.x, .46 + i * .37, p), lerp(MY + m.y * .65, 2.17, p) + .04 * Math.sin(t * 3 + i) * p, m.rz * (1 - p)]; });
      F.g.userData.box = t > 4.2 ? 'kernels' : undefined;
      N.upd(t, t > 4.2); pF.scale.setScalar(pulse(t));
      const cp = [F.box.x + F.box.w / 2 + .42, F.box.y - .09, WZ + .2];
      ck.set(cp, popE(P(3.9, 4.5, t)) * .72 * pulse(t), wob(t)); sk.set([cp[0], cp[1], cp[2] - .05], P(3.9, 4.6, t), .6);
      const good = sm(P(3.9, 4.6, t));
      S.faces(t, { talk: .3 * talkAmt(t, 68), smile: .2 + .8 * good, look: [.5, .5] }, { talk: .8 * talkAmt(t, 69), smile: .2 + .8 * good, look: [-.1, .6] });
    });
    Wd.mustSee = [see(F.g, 'kernels', 4.5, 14, .16), see(W.g, 'shells stay', .5, 14, .16), see(pF, 'plaque food', .5, 14, .07), see(pW, 'plaque waste', .5, 14, .07)];
    finish(Wd, S, [ck.g], [M, pF, pW, N.g]);
    Wd.cam = shots([4.6, 4.7, 4.7], 9, .17);   // two-line caption
    return Wd;
  }

  // ---------------------------------------------------------------- 3. BEAT 42-56 (good): "ביד" (right) with kernels coming out; flat SIEVE "כלי" dim and struck (left); tile 2; check
  function s3(dur) {
    const Wd = kWf(); const S = mkBase(Wd, LC, { sx: -2.85 });
    const pH = plaqueI(Wd, 'ביד', 1.55, 1.96, 1.25, .5, 0xffd24a);
    const F = crowd(Wd, 4, kernel);
    const SV = item(Wd, 'sieve', -1.4, 2.43, 1.55, .54);
    const oval = (rx, ry) => shp(p => { p.absellipse(0, 0, rx, ry, 0, 2 * PI, false, 0); });
    const WOOD = 0xc4884a;
    part(SV, oval(.645, .205), DARK, 0, -.055, .006); part(SV, rect(1.29, .1), DARK, 0, -.005, .007);
    part(SV, oval(.62, .185), 0x9a6430, 0, -.055, .008); part(SV, rect(1.24, .1), 0x9a6430, 0, -.005, .009);
    part(SV, oval(.645, .205), DARK, 0, .045, .01); part(SV, oval(.62, .185), WOOD, 0, .045, .012);
    part(SV, oval(.54, .145), 0xf6f1e4, 0, .045, .014);
    for (let i = -6; i <= 6; i++) { const x = i * .078; part(SV, rect(.015, 2 * .145 * Math.sqrt(1 - (x / .54) ** 2)), 0x55606c, x, .045, .016); }
    for (let j = -2; j <= 2; j++) { const y = j * .052; part(SV, rect(2 * .54 * Math.sqrt(1 - (y / .145) ** 2), .013), 0x55606c, 0, .045 + y, .017); }
    const pK = plaqueI(Wd, 'כלי', -1.4, 1.905, .9, .44, 0xd0d0d0, '#4a4a4a');
    const line = part(pK, rect(1.0, .022), DARK, 0, 0, .04);
    const N = numTile(Wd, '2', 0, 2.17);
    const ck = noShadow(mark3d(Wd, 'check', .6)), sk = shock(Wd, 0x8fe0a0);
    Wd.on(t => {
      S.idle(t);
      F.place(i => { const p = sm(P(.8 + i * .55, 1.7 + i * .55, t)); return [lerp(1.55, 1.04 + i * .34, p), lerp(2.0, 2.48, p) + .04 * Math.sin(t * 3 + i) * p, .25 * Math.sin(t * 2 + i), Math.max(.05, p)]; });
      F.ps.forEach((k, i) => { k.visible = t > .8 + i * .55; });
      F.g.userData.box = t > 3.6 ? 'kernels' : undefined;
      line.scale.x = Math.max(.001, sm(P(3.0, 3.8, t)));
      SV.rotation.z = .03 * Math.sin(t * 1.6); N.upd(t, t > 2.0); pH.scale.setScalar(pulse(t));
      const cp = [pH.position.x + 1.1, pH.position.y + .05, WZ + .2];
      ck.set(cp, popE(P(3.6, 4.2, t)) * .8 * pulse(t), wob(t)); sk.set([cp[0], cp[1], cp[2] - .05], P(3.6, 4.3, t), .6);
      const good = sm(P(3.6, 4.3, t));
      S.faces(t, { talk: .8 * talkAmt(t, 68), smile: .2 + .8 * good, look: [t < 5 ? .7 : -.4, .5] }, { talk: .2 * talkAmt(t, 69), smile: .1 + .7 * good, look: [0, .6] });
    });
    Wd.mustSee = [see(pH, 'plaque by hand', .5, 14, .12), see(SV, 'sieve', .5, 14, .14), see(pK, 'plaque tool', .5, 14, .08)];
    finish(Wd, S, [ck.g], [pH, pK, SV, N.g]);
    Wd.cam = shots([4.6, 4.7, 4.7], 13);
    return Wd;
  }

  // ---------------------------------------------------------------- 4. BEAT 56-72 (good, 16 s): time strip right to left: "ברירה" -> "אכילה לאלתר" (gold); "לאחר זמן" far left, dim
  function s4(dur) {
    const Wd = kWf(); const S = mkBase(Wd, LC, { sy: 2.13, sx: -3.08 });
    const X = -.1, SP_ = item(Wd, 'strip', X, 2.075, 5.1, .82);
    const sub = () => { const g = new THREE.Group(); SP_.add(g); return g; };
    const BAR = sub(), B0 = sub(), B1 = sub(), B2 = sub();
    part(BAR, rect(4.7, .12), DARK, .12, -.33, .004); part(BAR, rect(4.68, .08), 0x6fb4e8, .12, -.33, .007);
    const hd = part(BAR, tri(.2, .22), DARK, -2.2, -.33, .01); hd.rotation.z = PI / 2;
    plq(B0, 'ברירה', 2.05, .19, .9, .48);
    const gl = part(B1, rr(1.6, .5, .12), NUT, .25, .19, .002);
    part(B1, rr(1.5, .48, .08), DARK, .25, .19, .008); part(B1, rr(1.44, .42, .06), 0xffd24a, .25, .19, .012);
    word(B1, 'אכילה', INK, .66, .38, .61, .19, .022); word(B1, 'לאלתר', INK, .66, .38, -.11, .19, .022);
    part(B2, rr(1.1, .48, .08), 0x8a8a8a, -2.0, .19, .008); part(B2, rr(1.04, .42, .06), 0xd6d6d6, -2.0, .19, .012);
    word(B2, 'לאחר', '#5a5a5a', .48, .36, -1.75, .19, .022); word(B2, 'זמן', '#5a5a5a', .48, .36, -2.25, .19, .022);
    const mk = new THREE.Group(); BAR.add(mk); part(mk, circ(.09), DARK, 0, 0, .02); part(mk, circ(.066), 0xd42a2a, 0, 0, .023); part(mk, circ(.028), 0xffffff, 0, 0, .026);
    const ks = [0, 1, 2].map(i => kernel(BAR, .04 + i * .0005));
    const N = numTile(Wd, '3', 2.8, 2.2);
    const ck = noShadow(mark3d(Wd, 'check', .6)), sk = shock(Wd, 0x8fe0a0);
    Wd.on(t => {
      S.idle(t);
      const u = (t + 3.0) % 4.2, m = sm(P(.3, 2.5, u));
      mk.position.set(lerp(2.05, .25, m), -.33, 0); mk.scale.setScalar(1 + .15 * Math.sin(t * 6));
      ks.forEach((k, i) => { k.position.x = lerp(1.75 + i * .27, -.02 + i * .27, m); k.position.y = -.19 + .025 * Math.sin(t * 4 + i * 1.7); k.scale.setScalar(.65); k.rotation.z = .2 * Math.sin(t * 2 + i); });
      gl.visible = t > 3.4 && u > 2.3; gl.scale.set(1 + .02 * Math.sin(t * 5), 1 + .04 * Math.sin(t * 5), 1);
      N.upd(t, t > 3.4);
      const cp = [X + 1.3, 2.19, WZ + .2];
      ck.set(cp, popE(P(3.6, 4.2, t)) * .65 * pulse(t), wob(t)); sk.set([cp[0], cp[1], cp[2] - .05], P(3.6, 4.3, t), .4);
      const good = sm(P(3.6, 4.3, t));
      S.faces(t, { talk: .8 * talkAmt(t, 68), smile: .2 + .8 * good, look: [t < 2 ? .7 : .3, .5] }, { talk: .2 * talkAmt(t, 69), smile: .1 + .8 * good, look: [-.4, .5] });
    });
    Wd.mustSee = [see(SP_, 'time strip', .5, 16, .3)];
    finish(Wd, S, [ck.g], [SP_, N.g]);
    Wd.cam = shots([5.0, 5.5, 5.5], 17, .17);   // two-line caption
    return Wd;
  }

  // ---------------------------------------------------------------- 5. BEAT 72-86: three cards right to left: א/אוכל, י/יד, ל/לאלתר; flip in, then pulse in turn
  function mkCards(Wd, x, y) {
    const G = item(Wd, null, x, y, 3.55, .96);
    const cs = [['א', 'אוכל', 1.25], ['י', 'יד', 0], ['ל', 'לאלתר', -1.25]].map(([letter, w1, cx]) => {
      const c = new THREE.Group(); c.position.set(cx, 0, 0); c.userData.box = 'plaque ' + w1; G.add(c);
      part(c, rr(1.05, .96, .1), DARK, 0, 0, .002); part(c, rr(.99, .9, .08), 0xf6fbff, 0, 0, .005);
      word(c, letter, '#b06a00', .56, .46, 0, .21, .022); plq(c, w1, 0, -.22, .9, .42, 0xffd24a);
      return c;
    });
    return { g: G, cs };
  }
  function s5(dur) {
    const Wd = kWf(); const S = mkBase(Wd, LC, { sx: -2.7 });
    const C = mkCards(Wd, 0, 2.22);
    const T0 = [.6, 1.9, 3.2];
    Wd.on(t => {
      S.idle(t);
      C.cs.forEach((c, i) => {
        const k = popE(P(T0[i], T0[i] + .7, t)); c.visible = t > T0[i];
        const turn = t > 5 ? Math.max(0, Math.sin((t - 5) * 1.9 - i * 2.1)) : 0;
        c.scale.set(Math.max(.001, k * (1 + .05 * turn)), 1 + .03 * turn, 1);
        c.rotation.z = .015 * Math.sin(t * 2 + i);
      });
      const i = t < 1.9 ? 0 : t < 3.2 ? 1 : 2;
      S.faces(t, { talk: .8 * talkAmt(t, 68), smile: .7, look: [t < 6 ? [.6, .1, -.4][i] : .3, .6] }, { talk: .5 * talkAmt(t, 69), smile: .7, look: [t < 6 ? [.1, -.3, -.7][i] : -.3, .6] });
    });
    Wd.mustSee = [see(C.g, 'three cards', 4.2, 14, .34)];
    finish(Wd, S, [], [C.g]);
    Wd.cam = shots([4.6, 4.7, 4.7], 21);
    return Wd;
  }

  // ---------------------------------------------------------------- 6. BEAT 86-100 (good): kernels go straight from the mixture to a flat BOWL icon on a table line; check; tags "דרך" "אכילה"
  function pairTag(Wd, a, b) {
    const g = new THREE.Group(); g.visible = false; g.userData.box = 'tag'; Wd.add(g);
    [[a, .265], [b, -.265]].forEach(([w1, x]) => { const m = texPlane(.5, .36, drawTag(w1, ST.green), { cw: 360, ro: 9 }); m.position.x = x; g.add(m); });
    bill(Wd, g);
    return { g, set(pos, sc) {
      g.visible = !!Wd.camObj && sc > .01; if (!g.visible) return;
      const r = placeFit(Wd, pos, 1.03, .36, sc, .6, .3, 0); g.position.set(r.p[0], r.p[1], r.p[2]); g.scale.setScalar(r.s);
    } };
  }
  function s6(dur) {
    const Wd = kWf(); const S = mkBase(Wd, LC, { sx: -2.95, sy: 2.45 });
    const X = -.48, PT = item(Wd, 'path', X, 2.02, 2.95, .52);
    const lx = x => x - X;
    const dots = Array.from({ length: 9 }, (_, i) => part(PT, rr(.15, .09, .04), 0x9a9a9a, lx(.9 - i * .21), -.02, .006));
    part(PT, rect(1.1, .06), DARK, lx(-1.4), -.25, .008);                                            // table line
    part(PT, shp(p => { p.moveTo(-.46, .09); p.lineTo(.46, .09); p.quadraticCurveTo(.4, -.28, .2, -.29); p.lineTo(-.2, -.29); p.quadraticCurveTo(-.4, -.28, -.46, .09); }), DARK, lx(-1.4), .06, .01);
    part(PT, shp(p => { p.moveTo(-.42, .065); p.lineTo(.42, .065); p.quadraticCurveTo(.36, -.245, .19, -.255); p.lineTo(-.19, -.255); p.quadraticCurveTo(-.36, -.245, -.42, .065); }), BOWL, lx(-1.4), .06, .013);
    part(PT, rr(.98, .06, .03), 0x3b86d8, lx(-1.4), .155, .016);
    const M = item(Wd, 'mixture', 1.75, 2.1, 1.4, .8);
    const at = m => [1.75 + m.x * .57, 2.1 + m.y * .9];
    const GO = [...MIX.filter(m => m.k)].sort((a, b) => a.x - b.x).slice(0, 3);     // these three nuts are the ones that move
    MIX.filter(m => !GO.includes(m)).forEach((m, i) => { const p = (m.k ? kernel : shell)(M, .03 + i * .0005); p.position.x = m.x * .57; p.position.y = m.y * .9; p.rotation.z = m.rz; p.scale.setScalar(.65); });
    const ks = GO.map((m, i) => kernel(PT, .03 + i * .0005));
    const C = item(Wd, 'plaque cards', -.3, 2.515, 1.6, .36);
    const cs = [['א', .56], ['י', 0], ['ל', -.56]].map(([l, x]) => { const c = new THREE.Group(); c.position.x = x; C.add(c); part(c, rr(.42, .36, .06), DARK, 0, 0, .006); part(c, rr(.37, .31, .05), 0xffd24a, 0, 0, .009); word(c, l, INK, .32, .32, 0, 0, .02); return c; });
    const ck = noShadow(mark3d(Wd, 'check', .6)), sk = shock(Wd, 0x8fe0a0), tT = pairTag(Wd, 'דרך', 'אכילה');
    Wd.on(t => {
      S.idle(t);
      ks.forEach((k, i) => { const p = sm(P(1.0 + i * .7, 3.2 + i * .7, t)), a = at(GO[i]);
        k.position.x = lerp(lx(a[0]), lx(-1.62 + i * .22), p); k.position.y = lerp(a[1] - 2.02, .06, Math.min(1, p * 2.5)) + (p > .9 ? lerp(0, .1, P(.9, 1, p)) + .012 * Math.sin(t * 4 + i) : 0);
        k.rotation.z = GO[i].rz * (1 - p); k.scale.setScalar(.65); });
      dots.forEach((d, i) => { d.material.color.setHex(t > 1.0 + i * .28 ? NUT : 0x9a9a9a); d.scale.setScalar(1 + .12 * Math.max(0, Math.sin(t * 5 - i * .8))); });
      cs.forEach((c, i) => { c.scale.setScalar(Math.max(.001, popE(P(.3 + i * .3, 1.0 + i * .3, t)) * (1 + .06 * Math.sin(t * 3 - i)))); });
      const cp = [-2.45, 1.965, WZ + .2];
      ck.set(cp, popE(P(3.4, 4.0, t)) * .8 * pulse(t), wob(t)); sk.set([cp[0], cp[1], cp[2] - .05], P(3.4, 4.1, t), .55);
      tT.set([0, 1.4, .1], popE(P(3.8, 4.6, t)) * pulse(t));
      const good = sm(P(3.4, 4.1, t));
      S.faces(t, { talk: .8 * talkAmt(t, 68), smile: .2 + .8 * good, look: [t < 3 ? .6 : .1, .5] }, { talk: .3 * talkAmt(t, 69), smile: .2 + .8 * good, look: [-.6, .5] });
    });
    Wd.mustSee = [see(PT, 'path and bowl', .5, 14, .22)];
    finish(Wd, S, [ck.g, tT.g], [PT, M, C]);
    Wd.cam = shots([4.6, 4.7, 4.7], 25);
    return Wd;
  }

  // ---------------------------------------------------------------- ANSWER 100-120: both heroes smiling, the three cards small on the wall; no cross
  function answerBg(dur) {
    const LIFT = 1.25;
    const Wd = kWf(); const S = mkBase(Wd, LIFT, { keepMouth: true, hs: .8, bx: -2.9, nx: 2.9, sx: -3.6, sy: 3.4 });
    const C = mkCards(Wd, 3.25, 3.4); C.g.scale.setScalar(.46);
    Wd.on(t => {
      S.idle(t);
      C.cs.forEach((c, i) => { c.scale.setScalar(1 + .04 * Math.max(0, Math.sin(t * 2.2 - i * 2.1))); c.rotation.z = .02 * Math.sin(t * 2 + i); });
      S.faces(t, { talk: .25 * talkAmt(t, 68), smile: 1, look: [.3, 0] }, { talk: .1 * talkAmt(t, 69), smile: .8, look: [-.3, 0] });
    });
    finish(Wd, S, [], [C.g]); Wd.mustSee = [see(S.ng, 'bowl', 1, 20, .05), see(S.tg, 'nut box', 1, 20, .05)]; Wd.ansD = 6.4;
    Wd.camAns = cuts([[20, HH(K.crane([0, 1.78, -1.2], { dur: 20, dist0: 7.0, dist1: 6.85, h0: 0, h1: .3, a0: 2, a1: -2, fov0: 42, fov1: 42, ease: 'out' }), 25)]]);   // 27/12: whole answer card in frame, heroes beside it
    return Wd;
  }

  return { hook, scenes: [s1, s2, s3, s4, s5, s6], answer: answerBg };
};

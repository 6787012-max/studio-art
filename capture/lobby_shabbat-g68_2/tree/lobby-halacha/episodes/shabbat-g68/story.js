// shabbat-g68 story (23/12/2026) - vegetable salad on Shabbat: cut close to the meal, pieces a little bigger than usual (grinding), oil together with the salt (me'abed), big pieces = no kneading (OC 321). Objects only, no human figures.
// Built from shabbat-g67 (frame-fit block, tags, faces, camera helpers). Heroes: a low flat CUCUMBER (left) and a low wide white SALAD BOWL (right), side by side on the counter.
// Wall: light blue tiles, sign "שבת", flat diagrams on wall-material plates (three icons, time strip, two piece rows, salt and oil, three summary rows).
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


  // ---------------------------------------------------------------- props: heroes = flat-lying CUCUMBER (left) + low wide SALAD BOWL (right), side by side on the counter
  const CUKE = 0x2f7d32, CUKED = 0x1d4f22, STRIPE = 0xa6d96a, BOWL = 0xf7f7f2, SEED = 0x8fbf5a, LEAF = 0x4caf50, DARK = 0x2b2b33;
  const PALE = 0xd8f0b0, TOM = 0xe0432f, PEP = 0xf2a31b, OIL = 0xffd21f, GRN2 = 0x55bb3c, SHADE = 0x8d8d8d;
  // layout shared by all beats
  const PYY = 1.98;
  const BO = { bx: -1.35, nx: .95 };
  const HS2 = 1.05;
  function mkBase(Wd, L, o) {
    o = o || {};
    const hs = o.hs || HS2, bx = o.bx === undefined ? BO.bx : o.bx, nx = o.nx === undefined ? BO.nx : o.nx;
    const sx = o.sx === undefined ? -1.85 : o.sx, sy = o.sy === undefined ? 2.25 : o.sy;
    const add = (m, p) => { m.position.set(p[0], p[1], p[2]); Wd.add(m); return m; };
    add(box(14, 6, .3, WALLC), [0, 3, -2.05]);
    for (let i = -8; i <= 8; i++) add(box(.014, 6, .004, 0xb3cfda, { ink: false }), [i * .8, 3, -1.898]);
    for (let j = 1; j <= 7; j++) add(box(14, .014, .004, 0xb3cfda, { ink: false }), [0, j * .8, -1.898]);
    add(box(14, .12, 6, 0xcfc6b8), [0, -.06, .5]);
    add(box(7.6, L, 2.25, 0xf2eee6), [0, L / 2, -.775]);
    const sign = texPlane(.62, .26, drawTag('שבת', ST.gold), { cw: 360 }); sign.position.set(sx, sy, WZ + .03); Wd.add(sign);
    // hero 1: the CUCUMBER lying flat on its side: a long rounded dark-green body, light stripes along it, a small stem at one end, face on the long front side
    const R = .3;
    const BT = new THREE.Group(); BT.position.set(bx, L, HZ0); BT.scale.setScalar(hs); Wd.add(BT);
    const body = cyl(R, R, .9, CUKE); body.rotation.z = PI / 2; body.position.set(0, R, 0); BT.add(body);
    for (const x of [-.45, .45]) { const e = ball(R, CUKE); e.position.set(x, R, 0); BT.add(e); }
    for (const a of [-.95, .95, 1.4]) BT.add(box(1.0, .028, .012, STRIPE, { pos: [0, R + Math.sin(a) * (R + .004), Math.cos(a) * (R + .004)], ink: false }));
    const stem = cyl(.06, .09, .14, CUKED); stem.rotation.z = PI / 2; stem.position.set(-.8, R, 0); BT.add(stem);
    const tg = new THREE.Group(); BT.add(tg); ghost(tg, 0, .3, R + .04, .9, .42);          // measuring group: the face side of the cucumber
    const btF = face(Wd, { w: .38, parent: BT, pos: [0, .28, R + .02], seed: 68 });
    // hero 2: the SALAD BOWL: low wide white bowl on a foot ring, a darker rim, a flat green leaf above the face; nothing shows above the rim
    const BN = new THREE.Group(); BN.position.set(nx, L, HZ0); BN.scale.setScalar(hs); Wd.add(BN);
    const bw = new THREE.Group(); bw.scale.z = .55; BN.add(bw);
    const foot = cyl(.42, .44, .07, 0xc9d6e4); foot.position.set(0, .035, 0); bw.add(foot);
    const sh = cyl(.7, .47, .66, BOWL); sh.position.set(0, .39, 0); bw.add(sh);
    const rim = cyl(.73, .73, .05, 0x3b86d8); rim.position.set(0, .73, 0); bw.add(rim);
    const lf = part(BN, shp(q => { q.moveTo(-.17, 0); q.quadraticCurveTo(0, .12, .17, 0); q.quadraticCurveTo(0, -.12, -.17, 0); }), LEAF, 0, .58, .41);
    lf.rotation.z = .18; part(lf, rect(.3, .012), CUKED, 0, 0, .003);
    const ng = new THREE.Group(); BN.add(ng); ghost(ng, 0, .35, .44, .9, .55);             // measuring group: the face of the bowl
    const bnF = face(Wd, { w: .4, parent: BN, pos: [0, .28, .39], seed: 69 });
    const arc = bnF.g.children[0].children.find(m => m.geometry && m.geometry.type === 'TorusGeometry');
    const S = { sign, BT, BN, tg, ng, btF, bnF };
    S.faces = (t, a, b) => { btF.set(t, a); bnF.set(t, b); if (!o.keepMouth) arc.position.y -= .4 * .075; };
    S.idle = t => { BT.rotation.z = .025 * Math.sin(t * 1.7); BN.rotation.z = .012 * Math.sin(t * 1.3 + 1); };
    return S;
  }
  // ---------------------------------------------------------------- flat wall icons
  const fin = (g, s, k, L2) => { g.scale.setScalar(Math.max(.001, s * (.75 + .25 * k) * (1 + .05 * (L2 || 0)))); g.visible = k > .02; };
  const word = (g, text, col, w, h, x, y, z) => { const m = texPlane(w, h, drawText(text, col), { cw: 256 }); m.position.set(x, y, z || .03); g.add(m); return m; };
  const plq = (g, text, x, y, w) => { part(g, rr(w + .05, .33, .07), DARK, x, y, .008); part(g, rr(w, .28, .05), 0xfff0b0, x, y, .012); return word(g, text, INK, w - .06, .24, x, y, .022); };
  // one flat vegetable piece: dark outline + colour
  function piece(par, x, y, a, col, z) {
    const p = new THREE.Group(); p.position.set(x, y, z || .02); par.add(p);
    part(p, rr(a + .04, a + .04, a * .3), DARK, 0, 0, 0); const c = part(p, rr(a, a, a * .26), col, 0, 0, .003);
    part(p, circ(a * .16), PALE, 0, 0, .006);
    return { g: p, c, x, y };
  }
  const BIGC = [GRN2, TOM, GRN2, PEP, GRN2, TOM, PEP, GRN2];
  // a flat cucumber being cut (lengthwise view: dark rim, pale inside, seeds); 3 dashed lines in FRONT of it, then 4 round slices with gaps
  function cutCuke(par, x, y) {
    const W = .76, H = .27, g = new THREE.Group(); g.position.set(x, y, .02); par.add(g);
    const whole = new THREE.Group(); g.add(whole);
    part(whole, rr(W + .04, H + .04, (H + .04) / 2), DARK, 0, 0, 0); part(whole, rr(W, H, H / 2), CUKE, 0, 0, .003); part(whole, rr(W - .08, H - .09, (H - .09) / 2), PALE, 0, 0, .006);
    for (let i = 0; i < 9; i++) part(whole, circ(.017), SEED, -.24 + i * .06, i % 2 ? .035 : -.035, .009);
    const slices = [0, 1, 2, 3].map(i => { const q = new THREE.Group(); g.add(q); part(q, circ(.108), DARK, 0, 0, .012); part(q, circ(.095), CUKE, 0, 0, .015); part(q, circ(.068), PALE, 0, 0, .018);
      for (let k = 0; k < 3; k++) part(q, circ(.015), SEED, .03 * Math.cos(k * 2.1 + i), .03 * Math.sin(k * 2.1 + i), .021); return q; });
    // each line is 1.3 x the cucumber height: 15% out at the top and at the bottom
    const lines = [-.19, 0, .19].map(dx => Array.from({ length: 5 }, (_, k) => { const m = part(g, rect(.022, .05), 0x111111, dx, .15 - k * .075, .03); m.material.transparent = true; return m; }));
    // draw: 0..1 the lines are drawn; split: 0..1 the slices part and the lines fade
    const upd = (t, draw, split) => {
      whole.visible = split <= 0;
      slices.forEach((q, i) => { q.visible = split > 0; q.position.set((i - 1.5) * lerp(.19, .235, split), .012 * Math.sin(t * 3 + i * 1.6) * split, 0); });
      lines.forEach((ln, j) => ln.forEach((m, k) => { m.visible = draw * 15 > j * 5 + k && split < .98; m.material.opacity = 1 - split; }));
    };
    upd(0, 0, 0);
    return { g, upd };
  }
  // flat salt bag (white, folded top) and flat oil can (yellow, spout + handle)
  function saltIcon(par, x, y, w) {
    const g = new THREE.Group(); g.position.set(x, y, .02); par.add(g);
    const bag = (d, col, z) => part(g, shp(q => { q.moveTo(-.25 - d, -.32 - d); q.lineTo(.25 + d, -.32 - d); q.lineTo(.2 + d, .2 + d); q.lineTo(-.2 - d, .2 + d); q.lineTo(-.25 - d, -.32 - d); }), col, 0, 0, z);
    bag(.025, DARK, 0); bag(0, BOWL, .003);
    part(g, rect(.46, .13), DARK, 0, .26, .006); part(g, rect(.42, .09), 0xdfe6ee, 0, .26, .009);
    if (w) word(g, 'מלח', INK, .4, .22, 0, -.07, .016); else for (const [u, v] of [[-.08, -.05], [.07, .02], [0, -.17], [.1, -.14], [-.11, -.19]]) part(g, rect(.04, .04), 0x8fa3bb, u, v, .012);
    return g;
  }
  function oilIcon(par, x, y, w) {
    const g = new THREE.Group(); g.position.set(x, y, .02); par.add(g);
    part(g, rr(.5, .56, .08), DARK, 0, -.05, 0); part(g, rr(.45, .51, .06), OIL, 0, -.05, .003);
    const sp = part(g, rect(.3, .09), DARK, .25, .29, .002); sp.rotation.z = .6;
    part(g, rr(.24, .14, .05), DARK, -.08, .27, .001); part(g, rr(.13, .05, .02), WALLC, -.08, .27, .004);
    if (w) word(g, 'שמן', INK, .38, .22, 0, -.07, .016); else part(g, shp(q => { q.moveTo(0, .15); q.quadraticCurveTo(.16, -.08, 0, -.12); q.quadraticCurveTo(-.16, -.08, 0, .15); }), 0xb77a00, 0, -.07, .012);
    return g;
  }
  // beat 1: one topic = icon above + plaque below
  function mkTopic(Wd, x, y, s, kind, text) {
    const g = wallG(Wd, x, y, s, .95, 1.15);
    const cc = kind === 'cut' ? cutCuke(g, 0, .2) : null;
    if (kind === 'salt') saltIcon(g, 0, .17, false);
    if (kind === 'oil') oilIcon(g, 0, .17, false);
    plq(g, text, 0, -.39, .72);
    const upd = (t, k) => { if (cc) cc.upd(t, P(1.6, 3.2, t), sm(P(4.0, 5.0, t))); g.rotation.z = .02 * Math.sin(t * 1.8 + x * 3); fin(g, s, k, .5 * Math.max(0, Math.sin(t * 2 + x * 2))); };
    upd(0, 0);
    return { g, upd };
  }
  // beat 2: time strip running right to left, end block "סעודה" on the LEFT; a cucumber slides along it and is cut right beside the block
  function mkStrip(Wd, x, y, s) {
    const g = wallG(Wd, x, y, s, 3.0, 1.0);
    part(g, rect(2.0, .13), DARK, .35, -.27, .006); part(g, rect(1.98, .09), 0x6fb4e8, .35, -.27, .009);
    const hd = part(g, tri(.3, .24), DARK, -.64, -.27, .012); hd.rotation.z = PI / 2;
    for (let i = 0; i < 5; i++) part(g, rect(.035, .2), DARK, 1.2 - i * .36, -.27, .012);
    part(g, rr(.66, .72, .08), DARK, -1.13, -.04, .008); part(g, rr(.6, .66, .06), 0xfff0b0, -1.13, -.04, .012); word(g, 'סעודה', INK, .54, .3, -1.13, -.04, .022);
    const veg = new THREE.Group(); g.add(veg);
    ghost(veg, 0, 0, .03, .75, .36); const cc = cutCuke(veg, 0, 0);
    const upd = (t, k) => {
      const m = sm(P(1.0, 2.8, t)), c = sm(P(4.0, 5.0, t));
      cc.upd(t, P(2.9, 3.8, t), c);
      veg.position.set(lerp(.95, -.34, m), .02, .02);
      fin(g, s, k, 0);
    };
    upd(0, 0);
    return { g, veg, upd };
  }
  // beat 3: a row panel = two lines of pieces + its plaques
  function mkRows(Wd, x, y, s, big) {
    const g = wallG(Wd, x, y, s, 1.6, 1.15);
    part(g, rr(1.54, 1.1, .1), DARK, 0, 0, .002); part(g, rr(1.48, 1.04, .08), big ? 0xf4ffe9 : 0xd6d6d6, 0, 0, .005);
    const n = big ? 4 : 6, a = big ? .3 : .165, lines = big ? 1 : 2, ps = [];
    for (let j = 0; j < lines; j++) for (let i = 0; i < n; i++) ps.push(piece(g, (i - (n - 1) / 2) * (big ? .35 : .22), (big ? .17 : .29) - j * .22, a, big ? BIGC[i] : SHADE));
    if (!big) ps.forEach(q => q.g.children[2].material.color.setHex(0xbbbbbb));
    if (big) { plq(g, 'גדול', .34, -.32, .6); plq(g, 'יותר', -.34, -.32, .6); } else plq(g, 'רגיל', 0, -.32, .66);
    const upd = (t, k, lit) => {
      ps.forEach((q, i) => { const w = big ? 1 + .12 * (lit || 0) * Math.sin(t * 5 + i * .5) : 1; q.g.scale.setScalar(w); q.g.position.y = q.y + (big ? 0 : .008 * Math.sin(t * 4 + i)); });
      fin(g, s, k, big ? lit : 0);
    };
    upd(0, 0);
    return { g, upd };
  }
  // big flat pieces on a wall plate (two lines of four)
  function mkPieces(Wd, x, y, s) {
    const g = wallG(Wd, x, y, s, 2.1, .72), ps = [];
    for (let j = 0; j < 2; j++) for (let i = 0; i < 4; i++) ps.push(piece(g, (i - 1.5) * .48 + j * .07, .16 - j * .32, .25, BIGC[i + j * 4]));
    const upd = (t, k) => fin(g, s, k, 0);
    upd(0, 0);
    return { g, ps, upd };
  }
  // camera: three shots (wide truck, medium push, close insert) summing to the beat; sp = [[tx, dist, ty?], ...]
  const shots = (d, sp, sd, ty) => { ty = ty || 1.27; const T = r => r[2] === undefined ? ty : r[2]; return cuts([
    [d[0], HH(punch(truck([sp[0][0], T(sp[0]), -.3], { dur: d[0], dist0: sp[0][1], dist1: sp[0][1] - .15, h0: .65, h1: .55, a0: -5, a1: 4, fov0: 42, fov1: 42 }), [2.5]), sd)],
    [d[1], HH(pushIn([sp[1][0] + .06, T(sp[1]), -.3], { dur: d[1], dist0: sp[1][1], dist1: sp[1][1] - .2, h0: .85, h1: .7, a0: 5, a1: -3, fov0: 42, fov1: 42 }), sd + 1)],
    [d[2], HH(insert([sp[2][0] - .04, T(sp[2]), -.3], { dur: d[2], dist0: sp[2][1], dist1: sp[2][1] - .1, h0: .4, h1: .3, a0: -4, a1: 3, fov0: 40, fov1: 40 }), sd + 2)]
  ]); };
  const finish = (Wd, S, occ, fixed) => { Wd.heroes = [S.BT, S.BN]; Wd.center = [0, 0]; Wd.occ = occ; Wd.fixed = [S.sign].concat(fixed); };
  const wob = t => .06 * Math.sin(t * 3), pulse = t => 1 + .04 * Math.sin(t * 3);
  const SP = [[-.1, 5.25], [0, 5.1], [-.1, 5.0]];
  const heroSee = (S, to, from) => [{ g: S.tg, name: 'cucumber', from: from || .3, to, minW: .05 }, { g: S.ng, name: 'salad bowl', from: from || .3, to, minW: .05 }];
  // a green check placed beside the thing it judges (position read from that group), with its shock ring
  const stamp = (ck, sk, t, t0, g, dx, dy) => { const cp = [g.position.x + dx, g.position.y + dy, WZ + .2]; ck.set(cp, popE(P(t0, t0 + .7, t)) * (.62 + .04 * Math.sin(t * 4)), wob(t)); sk.set([cp[0], cp[1], cp[2] - .05], P(t0, t0 + .7, t), .7); };

  // ---------------------------------------------------------------- 0. HOOK 0-14: extreme close-up on the cucumber, pull out to both heroes and the sign "שבת"; "?"
  function hook(dur) {
    const Wd = kWf(); const S = mkBase(Wd, LC, { sy: 1.95, sx: -1.6 });
    const qT = tag(Wd, '?', 'grey', .6);
    Wd.on(t => {
      S.idle(t); S.sign.visible = t > 2.9;
      S.faces(t, { talk: t > 2 ? .7 * talkAmt(t, 68) : 0, smile: .1, look: [.6, .1] }, { talk: t > 8 ? .45 * talkAmt(t, 69) : 0, smile: .2, look: [-.6, .1] });
      qT.set([-.2, 1.9, .1], popE(P(3.5, 4.3, t)) * (1 + .09 * Math.sin(t * 4)), .08 * Math.sin(t * 3));
    });
    Wd.mustSee = [{ g: S.tg, name: 'cucumber', from: .3, to: 14, minW: .05 }, { g: S.ng, name: 'salad bowl', from: 3.5, to: 14, minW: .05 }, { g: S.sign, name: 'sign shabbat', from: 3.5, to: 14, minW: .05 }];
    finish(Wd, S, [qT.g], []); Wd.noQ = true;
    Wd.cam = cuts([
      [3, HH(pullOut([-1.35, .7, -.3], { dur: 3, dist0: 2.6, dist1: 3.3, h0: .15, h1: .35, a0: -8, a1: 4, fov0: 36, fov1: 40 }), 1)],
      [5, HH(punch(truck([-.25, .92, -.3], { dur: 5, dist0: 5.0, dist1: 4.85, h0: .65, h1: .55, a0: -5, a1: 4, fov0: 42, fov1: 42 }), [1.3]), 2)],
      [6, HH(pullOut([-.25, .9, -.3], { dur: 6, dist0: 4.7, dist1: 5.4, h0: .5, h1: .9, a0: 5, a1: -4, fov0: 42, fov1: 42 }), 3)]
    ]);
    return Wd;
  }

  // ---------------------------------------------------------------- 1. BEAT 14-28: three topics appear right to left: cutting, salt, oil (no check, no cross)
  function s1(dur) {
    const Wd = kWf(); const S = mkBase(Wd, LC, {});
    const A = mkTopic(Wd, 1.4, PYY, .9, 'cut', 'חיתוך'), B = mkTopic(Wd, .3, PYY, .9, 'salt', 'מלח'), C = mkTopic(Wd, -.8, PYY, .9, 'oil', 'שמן');
    Wd.on(t => {
      S.idle(t);
      A.upd(t, popE(P(.3, 1.1, t))); B.upd(t, popE(P(2.6, 3.4, t))); C.upd(t, popE(P(4.9, 5.7, t)));
      S.faces(t, { talk: .8 * talkAmt(t, 68), smile: .3, look: [t < 4 ? .7 : .2, .6] }, { talk: .1 * talkAmt(t, 69), smile: .1, look: [-.4, .5] });
    });
    Wd.mustSee = [{ g: A.g, name: 'cutting icon + plaque', from: 1.2, to: 14, minW: .06 }, { g: B.g, name: 'salt icon + plaque', from: 3.5, to: 14, minW: .06 }, { g: C.g, name: 'oil icon + plaque', from: 5.8, to: 14, minW: .06 }];
    finish(Wd, S, [], [A.g, B.g, C.g]);
    Wd.cam = shots([4.6, 4.7, 4.7], SP, 5);
    return Wd;
  }

  // ---------------------------------------------------------------- 2. BEAT 28-42 (good): time strip; the cucumber slides to the "סעודה" block and is cut beside it; check on the vegetable; tags "סמוך" "לסעודה"
  function s2(dur) {
    const Wd = kWf(); const S = mkBase(Wd, LC, {}); const ST2 = mkStrip(Wd, .2, PYY, .95);
    const ck = mark3d(Wd, 'check', .5), sk = shock(Wd, 0x66ff88), tN = tagN(Wd, ['סמוך', 'לסעודה'], 'green');
    Wd.on(t => {
      S.idle(t);
      ST2.upd(t, popE(P(.2, 1.0, t)));
      const vx = ST2.g.position.x + ST2.veg.position.x * .95;
      stamp(ck, sk, t, 4.2, { position: { x: vx, y: PYY } }, 0, .37);
      tN.set([.2, 1.6, .1], popE(P(6.2, 7.0, t)) * pulse(t));
      const good = sm(P(4.2, 5.0, t));
      S.faces(t, { talk: .8 * talkAmt(t, 68), smile: .2 + .8 * good, look: [.4, .6] }, { talk: .1 * talkAmt(t, 69), smile: .1 + .6 * good, look: [-.4, .5] });
    });
    Wd.mustSee = [{ g: ST2.g, name: 'time strip', from: 1.2, to: 14, minW: .14 }, { g: ST2.veg, name: 'vegetable', from: 1.2, to: 14, minW: .04 }];
    finish(Wd, S, tN.gs.concat([ck.g]), [ST2.g]);
    Wd.cam = shots([4.6, 4.7, 4.7], SP, 9);
    return Wd;
  }

  // ---------------------------------------------------------------- 3. BEAT 42-56 (good): usual tiny pieces (LEFT, dimmed) beside pieces a little bigger (RIGHT, pulsing); check on the right row; tags "קצת" "גדולות"
  function s3(dur) {
    const Wd = kWf(); const S = mkBase(Wd, LC, {});
    const R = mkRows(Wd, 1.15, PYY, .95, true), L = mkRows(Wd, -.6, PYY, .95, false);
    const ck = mark3d(Wd, 'check', .5), sk = shock(Wd, 0x66ff88), tN = tagN(Wd, ['קצת', 'גדולות'], 'green');
    Wd.on(t => {
      S.idle(t);
      L.upd(t, popE(P(.8, 1.6, t))); R.upd(t, popE(P(.2, 1.0, t)), sm(P(2.4, 3.2, t)));
      stamp(ck, sk, t, 3.2, R.g, 1.05, .2);
      tN.set([.2, 1.6, .1], popE(P(5.2, 6.0, t)) * pulse(t));
      const good = sm(P(3.2, 4.0, t));
      S.faces(t, { talk: .1 * talkAmt(t, 68), smile: .1 + .7 * good, look: [.6, .5] }, { talk: .8 * talkAmt(t, 69), smile: .2 + .8 * good, look: [.1, .6] });
    });
    Wd.mustSee = [{ g: R.g, name: 'bigger pieces row', from: 1.2, to: 14, minW: .12 }, { g: L.g, name: 'usual pieces row', from: 1.8, to: 14, minW: .12 }];
    finish(Wd, S, tN.gs.concat([ck.g]), [R.g, L.g]);
    Wd.cam = shots([4.6, 4.7, 4.7], SP, 13);
    return Wd;
  }

  // ---------------------------------------------------------------- 4. BEAT 56-72 (good, 16 s): salt sprinkles white dots on the big pieces, right away oil adds yellow drops; "וגם" between; check on the oil; tags "גם" "שמן"
  function s4(dur) {
    const Wd = kWf(); const S = mkBase(Wd, LC, {});
    const SA = wallG(Wd, 1.15, 2.22, .85, .8, .85), OI = wallG(Wd, -.55, 2.22, .85, .8, .85), PC = mkPieces(Wd, .3, 1.62, .9);
    saltIcon(SA, 0, 0, true); oilIcon(OI, 0, 0, true);
    const vg = new THREE.Group(); vg.position.set(.3, 2.22, WZ + .03); Wd.add(vg); word(vg, 'וגם', INK, .5, .3, 0, 0, 0);
    const lay = new THREE.Group(); lay.position.set(0, 0, WZ + .08); Wd.add(lay);
    const mk = (i, col, r) => { const m = part(lay, circ(r), col, 0, 0, i * .0004); return m; };
    const tgt = (i) => [PC.g.position.x + .9 * ((i % 4 - 1.5) * .48 + (i % 8 > 3 ? .07 : 0) + ((i >> 3) - .5) * .09), PC.g.position.y + .9 * (.16 - (i % 8 > 3 ? .32 : 0) + ((i >> 3) % 2 ? -.04 : .05))];
    const salt = Array.from({ length: 16 }, (_, i) => mk(i, 0xffffff, .032)), oil = Array.from({ length: 16 }, (_, i) => mk(i + 20, OIL, .045));
    const fly = (arr, t, t0, from, dy) => arr.forEach((m, i) => { const p = sm(P(t0 + i * .13, t0 + .9 + i * .13, t)), q = tgt(i); m.visible = p > .02; m.position.x = lerp(from, q[0] + dy, p); m.position.y = lerp(2.0, q[1] + dy, p) + .18 * Math.sin(p * PI); m.scale.set(1, p < 1 ? 1.4 : 1 + .06 * Math.sin(t * 4 + i), 1); });
    const ck = mark3d(Wd, 'check', .5), sk = shock(Wd, 0x66ff88), tN = tagN(Wd, ['גם', 'שמן'], 'green');
    Wd.on(t => {
      S.idle(t);
      const k0 = popE(P(.2, 1.0, t)); PC.upd(t, k0); fin(SA, .85, k0, t > 1.4 && t < 4 ? 1 : 0); SA.rotation.z = t > 1.4 && t < 4 ? .18 + .06 * Math.sin(t * 14) : .02 * Math.sin(t * 2);
      fin(OI, .85, popE(P(.8, 1.6, t)), sm(P(3.8, 4.5, t))); OI.rotation.z = t > 4 && t < 6.6 ? -.2 : .02 * Math.sin(t * 2 + 1);
      vg.visible = t > 3.6; vg.scale.setScalar(Math.max(.001, popE(P(3.6, 4.2, t)) * pulse(t)));
      fly(salt, t, 1.5, SA.position.x - .2, 0); fly(oil, t, 4.2, OI.position.x + .2, .045);
      stamp(ck, sk, t, 4.6, OI, -.62, .0);
      tN.set([.3, 1.12, .1], popE(P(7.0, 7.8, t)) * pulse(t));
      const good = sm(P(4.6, 5.4, t));
      S.faces(t, { talk: .8 * talkAmt(t, 68), smile: .2 + .8 * good, look: [.5, .5] }, { talk: .2 * talkAmt(t, 69), smile: .1 + .7 * good, look: [-.4, .6] });
    });
    Wd.mustSee = [{ g: SA, name: 'salt icon', from: 1.2, to: 16, minW: .05 }, { g: OI, name: 'oil icon', from: 1.8, to: 16, minW: .05 }, { g: PC.g, name: 'big pieces', from: 1.2, to: 16, minW: .14 }];
    finish(Wd, S, tN.gs.concat([ck.g]), [SA, OI, PC.g, vg]);
    Wd.cam = shots([5.0, 5.5, 5.5], [[-.1, 5.25], [0, 5.1], [-.1, 5.0]], 17, 1.27);
    return Wd;
  }

  // ---------------------------------------------------------------- 5. BEAT 72-86 (good): yellow drops run between the big pieces; each piece slides a little and keeps its own outline; check; tags "אין" "לישה"
  function s5(dur) {
    const Wd = kWf(); const S = mkBase(Wd, LC, {}); const PC = mkPieces(Wd, .1, 2.02, 1.2);
    const drops = Array.from({ length: 12 }, (_, i) => part(PC.g, circ(.038), OIL, 0, 0, .05));
    const ck = mark3d(Wd, 'check', .5), sk = shock(Wd, 0x66ff88), tN = tagN(Wd, ['אין', 'לישה'], 'green');
    Wd.on(t => {
      S.idle(t);
      PC.upd(t, popE(P(.2, 1.0, t)));
      const go = sm(P(1.2, 2.2, t));
      PC.ps.forEach((q, i) => { q.g.position.x = q.x + .045 * go * Math.sin(t * 1.9 + i * 1.7); q.g.position.y = q.y + .025 * go * Math.cos(t * 2.3 + i * 2.1); q.g.rotation.z = .12 * go * Math.sin(t * 1.5 + i); });
      drops.forEach((m, i) => {
        const col = i % 3, u = (t * .28 + i * .27) % 1; m.visible = t > 1.0; m.position.x = -.48 + col * .48 + .035 + .035 * Math.sin(u * PI * 4); m.position.y = .34 - u * .68; m.scale.set(.85, 1.35, 1);
      });
      stamp(ck, sk, t, 3.0, PC.g, 1.65, .1);
      tN.set([.2, 1.5, .1], popE(P(5.2, 6.0, t)) * pulse(t));
      const good = sm(P(3.0, 3.8, t));
      S.faces(t, { talk: .2 * talkAmt(t, 68), smile: .2 + .8 * good, look: [.4, .6] }, { talk: .8 * talkAmt(t, 69), smile: .2 + .8 * good, look: [-.2, .6] });
    });
    Wd.mustSee = [{ g: PC.g, name: 'pieces with oil', from: 1.2, to: 14, minW: .14 }];
    finish(Wd, S, tN.gs.concat([ck.g]), [PC.g]);
    Wd.cam = shots([4.6, 4.7, 4.7], SP, 21);
    return Wd;
  }

  // ---------------------------------------------------------------- 6. BEAT 86-100 (good): three rows light one after the other: meal block, big pieces, salt with oil; a small check at the end of each row; no tags
  function s6(dur) {
    const Wd = kWf(); const S = mkBase(Wd, LC, {});
    const rows = [2.46, 1.99, 1.52].map(y => {
      const g = wallG(Wd, .25, y, 1, 2.0, .52), gl = part(g, rr(2.0, .52, .1), GOLD, 0, 0, -.004);
      part(g, rr(1.92, .46, .08), DARK, 0, 0, .002); part(g, rr(1.87, .41, .07), 0xf6fbff, 0, 0, .005);
      return { g, gl };
    });
    const a = rows[0].g, b = rows[1].g, c = rows[2].g;
    part(a, rect(.95, .08), 0x6fb4e8, .3, -.05, .01); const hd = part(a, tri(.2, .16), DARK, -.15, -.05, .014); hd.rotation.z = PI / 2;
    part(a, rr(.62, .34, .05), DARK, -.52, 0, .012); part(a, rr(.57, .29, .04), 0xfff0b0, -.52, 0, .015); word(a, 'סעודה', INK, .5, .24, -.52, 0, .024);
    const dot = part(a, circ(.075), GRN2, .7, -.05, .016);
    const bp = [0, 1, 2, 3, 4].map(i => piece(b, (i - 2) * .34, 0, .24, BIGC[i]));
    const sI = saltIcon(c, .42, 0, false); sI.scale.setScalar(.56); const oI = oilIcon(c, -.42, 0, false); oI.scale.setScalar(.56);
    word(c, 'וגם', INK, .36, .24, 0, 0, .03);
    const marks = rows.map(() => ({ ck: mark3d(Wd, 'check', .5), sk: shock(Wd, 0x66ff88) }));
    const T0 = [1.0, 3.6, 6.2];
    Wd.on(t => {
      S.idle(t);
      rows.forEach((r, i) => {
        const lit = sm(P(T0[i], T0[i] + .7, t)); r.gl.visible = lit > .05; r.gl.scale.set(1 + .025 * Math.sin(t * 5) * lit, 1 + .07 * Math.sin(t * 5) * lit, 1);
        fin(r.g, 1, popE(P(.2 + i * .2, 1.0 + i * .2, t)), 0);
        const m = marks[i], cp = [r.g.position.x - 1.22, r.g.position.y, WZ + .2];
        m.ck.set(cp, popE(P(T0[i] + .5, T0[i] + 1.2, t)) * (.4 + .025 * Math.sin(t * 4 + i)), wob(t)); m.sk.set([cp[0], cp[1], cp[2] - .05], P(T0[i] + .5, T0[i] + 1.2, t), .45);
      });
      dot.position.x = .7 - .72 * ((t * .25) % 1);
      bp.forEach((q, i) => { q.g.position.y = .02 * Math.sin(t * 3 + i); });
      sI.rotation.z = .08 * Math.sin(t * 2.4); oI.rotation.z = .08 * Math.sin(t * 2.4 + 1.5);
      const good = sm(P(1.5, 2.3, t));
      S.faces(t, { talk: .8 * talkAmt(t, 68), smile: .2 + .8 * good, look: [.5, .6] }, { talk: .4 * talkAmt(t, 69), smile: .1 + .8 * good, look: [-.4, .6] });
    });
    Wd.mustSee = [{ g: a, name: 'row meal', from: 1.2, to: 14, minW: .14 }, { g: b, name: 'row big pieces', from: 1.4, to: 14, minW: .14 }, { g: c, name: 'row salt and oil', from: 1.6, to: 14, minW: .14 }];
    finish(Wd, S, marks.map(m => m.ck.g), [a, b, c]);
    Wd.cam = shots([4.6, 4.7, 4.7], [[-.1, 5.35], [0, 5.25], [-.1, 5.15]], 25, 1.3);
    return Wd;
  }

  // ---------------------------------------------------------------- ANSWER 100-120: both heroes smiling, the big pieces small on the wall; no cross
  function answerBg(dur) {
    const LIFT = 1.3;
    const Wd = kWf(); const S = mkBase(Wd, LIFT, { keepMouth: true, hs: .8, bx: -1.7, nx: 1.8, sx: -1.7, sy: LIFT + 1.0 });
    const PC = mkPieces(Wd, 2.0, 2.75, .55);
    Wd.on(t => {
      S.idle(t);
      PC.upd(t, 1); PC.ps.forEach((q, i) => { q.g.position.y = q.y + .025 * Math.sin(t * 2.5 + i); });
      S.faces(t, { talk: .25 * talkAmt(t, 68), smile: 1, look: [.3, 0] }, { talk: .1 * talkAmt(t, 69), smile: .8, look: [-.3, 0] });
    });
    finish(Wd, S, [], [PC.g]); Wd.mustSee = heroSee(S, 20, 1); Wd.ansD = 6.4;
    Wd.camAns = cuts([[20, HH(crane([0, 1.6, -1.0], { dur: 20, dist0: 5.2, dist1: 4.8, h0: .3, h1: .5, a0: 8, a1: -6, fov0: 42, fov1: 42, ease: 'out' }), 28)]]);
    return Wd;
  }

  return { hook, scenes: [s1, s2, s3, s4, s5, s6], answer: answerBg };
};

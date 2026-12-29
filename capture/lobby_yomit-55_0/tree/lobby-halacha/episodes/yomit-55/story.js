// yomit-55 story (29/12/2026) - the shofar in Elul: a custom, not an obligation. Talking objects only. Storyboard: storyboards_v56.md section A.
// Built from yomit-54 (room, frame-fit block, tags, two heroes, judged check, answer camera). Flat shapes = the silhouette check (sil.py).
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
  // ---------------------------------------------------------------- props: heroes = brown SIDDUR upright (LEFT) + low wide cream WALL-CALENDAR BLOCK (RIGHT), both on the counter itself
  const DARK = 0x2b2b33, CREAM = 0xfff4d2, DAY = 0xfdfaf0, GOLDT = 0xf2b92a, DAYC = 0xffd678, NIGHT = 0x23326e;
  const noShadow = m => { m.g.traverse(o => { o.castShadow = false; }); return m; };
  const mk3 = (Wd, k) => { const m = noShadow(mark3d(Wd, k, .5)); ghost(m.g, 0, 0, .01, .34, .34); return m; };
  const word = (g, text, col, w, h, x, y, z) => { const m = texPlane(w, h, drawText(text, col), { cw: 256 }); m.position.set(x, y, z || .03); g.add(m); return m; };
  function mkBase(Wd, L, o) {
    o = o || {};
    const hs = o.hs || .9, bx = o.bx === undefined ? -1.75 : o.bx, nx = o.nx === undefined ? 1.75 : o.nx;
    const add = (m, p) => { m.position.set(p[0], p[1], p[2]); Wd.add(m); return m; };
    add(box(14, 6, .3, WALLC), [0, 3, -2.05]);
    for (let i = -8; i <= 8; i++) add(box(.014, 6, .004, 0xb3cfda, { ink: false }), [i * .8, 3, -1.898]);
    for (let j = 1; j <= 7; j++) add(box(14, .014, .004, 0xb3cfda, { ink: false }), [0, j * .8, -1.898]);
    add(box(14, .12, 6, 0xcfc6b8), [0, -.06, .5]);
    add(box(7.6, L, 2.25, 0xb98a5e), [0, L / 2, -.775]);
    // hero 1: the brown SIDDUR standing upright on its bottom edge, left; the face is on the front cover
    const BN = new THREE.Group(); BN.position.set(bx, L, HZ0); BN.scale.setScalar(hs * .92); Wd.add(BN);
    const cov = 0x7b4b27, edge = 0x4d2c14, bxx = (w, h, d, c, p) => BN.add(box(w, h, d, c, { pos: p }));
    bxx(.74, .94, .12, 0xf3ead2, [0, .5, 0]); bxx(.8, 1.0, .04, edge, [0, .5, -.08]); bxx(.07, 1.0, .2, edge, [.385, .5, 0]);
    bxx(.8, 1.0, .035, cov, [0, .5, .09]);
    for (const y of [.9, .1]) bxx(.66, .045, .012, 0xe0b34a, [0, y, .112]);
    for (const x of [-.3, .3]) bxx(.045, .62, .012, 0xe0b34a, [x, .5, .112]);
    word(BN, 'סידור', '#ffe9a8', .46, .15, 0, .8, .12);
    const ng = new THREE.Group(); BN.add(ng); ghost(ng, 0, .61, .13, .76, .68);
    const bnF = face(Wd, { w: .5, parent: BN, pos: [0, .46, .122], seed: 31 });
    // hero 2: the low wide cream WALL-CALENDAR BLOCK, right: stacked page edges, red header strip, two rings, small day squares; no text
    const BT = new THREE.Group(); BT.position.set(nx, L, HZ0); BT.scale.setScalar(hs); Wd.add(BT);
    BT.add(box(1.32, .08, .34, 0xe8dfc4, { pos: [0, .04, -.02] }));
    BT.add(box(1.36, .08, .36, 0xf4ecd4, { pos: [0, .1, -.01] }));
    BT.add(box(1.4, .71, .3, CREAM, { pos: [0, .495, 0] }));
    BT.add(box(1.42, .18, .32, 0xd42a2a, { pos: [0, .76, 0] }));
    for (const x of [-.38, .38]) { const r = new THREE.Mesh(new THREE.TorusGeometry(.07, .018, 8, 24), flat(0x55596a)); r.position.set(x, .86, .175); BT.add(r); }
    for (const sx of [-1, 1]) for (let c = 0; c < 2; c++) for (let r = 0; r < 3; r++) part(BT, rect(.085, .085), 0x9a9ab0, sx * (.44 + c * .14), .53 - r * .14, .153);
    const tg = new THREE.Group(); BT.add(tg); ghost(tg, 0, .46, .17, 1.36, .8);
    const btF = face(Wd, { w: .6, parent: BT, pos: [0, .37, .155], seed: 71 });
    const S = { BT, BN, tg, ng, btF, bnF };
    // a = the siddur, b = the calendar
    S.faces = (t, a, b) => { bnF.set(t, a); btF.set(t, b); };
    S.idle = t => { BN.rotation.z = .02 * Math.sin(t * 1.7); BT.rotation.z = .008 * Math.sin(t * 1.3 + 1); };
    return S;
  }
  // ---------------------------------------------------------------- flat wall icons
  const sub = (par, x, y, z) => { const g = new THREE.Group(); g.position.set(x || 0, y || 0, z || 0); par.add(g); return g; };
  const item = (Wd, name, x, y) => { const g = new THREE.Group(); g.position.set(x, y, WZ + .03); g.userData.box = name; Wd.add(g); return g; };
  // a plaque with one word (one text plane per word)
  function pq(par, text, x, y, w, fill, h) {
    h = h || .46; const g = sub(par, x, y, .03);
    part(g, rr(w + .05, h, .09), DARK, 0, 0, .008); const f = part(g, rr(w, h - .05, .07), fill || 0xfff0b0, 0, 0, .012);
    word(g, text, INK, w - .06, Math.min(.36, h - .08), 0, 0, .022);
    return { g, f };
  }
  const popG = (g, t, t0, amp) => { const k = popE(P(t0, t0 + .7, t)); g.visible = k > .02; g.scale.setScalar(Math.max(.001, k) * (1 + (amp || 0) * Math.sin(t * 3))); };
  const glowR = (par, w, h, col) => tr(part(par, rr(w, h, .16), col || 0xffb020, 0, 0, -.006));
  // one page of the open book, same outline as the silhouette check
  const pageShape = (s, w, h) => shp(p => { const hw = w / 2, hh = h / 2; p.moveTo(0, -hh); p.quadraticCurveTo(s * hw * .5, -hh + h * .1, s * hw, -hh + h * .02); p.lineTo(s * hw, hh - h * .02); p.quadraticCurveTo(s * hw * .5, hh + h * .1, 0, hh - h * .05); p.lineTo(0, -hh); });
  // open siddur page icon; label = one word plaque on its lower part; o.lines = how many text lines; o.gap = an empty dashed golden slot on the left page
  function openPage(par, x, y, w, h, o) {
    o = o || {};
    const g = sub(par, x, y, .02); ghost(g, 0, 0, .06, w + .1, h + .09);
    part(g, rr(w + .1, h + .09, .06), 0x7b4b27, 0, 0, 0);
    const pages = [-1, 1].map(s => part(g, pageShape(s, w, h), 0xfdfaf0, 0, 0, .004));
    part(g, rect(.016, h * .9), 0xb9ad90, 0, 0, .006);
    const n = o.lines || 5, lines = [];
    for (const s of [-1, 1]) for (let i = 0; i < n; i++) {
      if (o.gap && s < 0 && i === 2) continue;
      lines.push(part(g, rect(w * .34, h * .05), 0x787884, s * w * .25, h * (.29 - i * (o.label ? .12 : .14)), .008));
    }
    let slot = null;
    if (o.gap) {
      const sw = w * .38, sh = h * .17, sy = h * (.29 - 2 * .14);
      slot = sub(g, -w * .25, sy, .012); ghost(slot, 0, 0, .065, sw, sh); tr(part(slot, rect(sw, sh), 0xffe9a0, 0, 0, 0)).material.opacity = .5;
      for (let i = 0; i < 5; i++) for (const yy of [-sh / 2, sh / 2]) part(slot, rect(sw * .13, .028), 0xd08a00, -sw * .4 + i * sw * .2, yy, .004);
      for (const xx of [-sw / 2, sw / 2]) part(slot, rect(.028, sh * .6), 0xd08a00, xx, 0, .004);
    }
    const label = o.label ? pq(g, o.label, 0, -h * .2, Math.min(.86, w * .72), 0xfff0b0, .44) : null;
    return { g, pages, lines, slot, label };
  }
  const flameShape = (w, h) => shp(p => { const hw = w / 2; p.moveTo(0, h); p.quadraticCurveTo(-hw * .2, h * .6, -hw, h * .3); p.quadraticCurveTo(-hw, 0, 0, 0); p.quadraticCurveTo(hw, 0, hw, h * .3); p.quadraticCurveTo(hw * .2, h * .6, 0, h); });
  const shots = (d, sp, sd, ty) => { ty = ty || 1.37; return cuts([
    [d[0], HH(punch(truck([sp[0][0], ty, -.3], { dur: d[0], dist0: (sp[0][1] + .25), dist1: (sp[0][1] + .25) - .15, h0: .65, h1: .55, a0: -5, a1: 4, fov0: 42, fov1: 42 }), [2.5]), sd)],
    [d[1], HH(pushIn([sp[1][0] + .06, ty, -.3], { dur: d[1], dist0: (sp[1][1] + .25), dist1: (sp[1][1] + .25) - .2, h0: .85, h1: .7, a0: 5, a1: -3, fov0: 42, fov1: 42 }), sd + 1)],
    [d[2], HH(insert([sp[2][0] - .04, ty, -.3], { dur: d[2], dist0: (sp[2][1] + .25), dist1: (sp[2][1] + .25) - .1, h0: .4, h1: .3, a0: -4, a1: 3, fov0: 40, fov1: 40 }), sd + 2)]
  ]); };
  const finish = (Wd, S, occ, fixed) => { Wd.heroes = [S.BT, S.BN]; Wd.center = [0, 0]; Wd.occ = occ; Wd.fixed = fixed; };
  const wob = t => .06 * Math.sin(t * 3), pulse = t => 1 + .025 * Math.sin(t * 3);
  const SP = [[-.05, 5.3], [0, 5.15], [0, 5.05]];
  // a check / cross that is a CHILD of the thing it judges (local position), with its shock ring
  const stamp = (ck, sk, t, t0, host, lp) => {
    ck.set(lp, popE(P(t0, t0 + .7, t)) * (.66 + .04 * Math.sin(t * 4)), wob(t));
    host.updateWorldMatrix(true, false); const w = host.localToWorld(new THREE.Vector3(lp[0], lp[1], lp[2] - .05)); sk.set([w.x, w.y, w.z], P(t0, t0 + .7, t), .7);
  };
  const SH = {"S":{"shofar":[["#2b1a0a",[[1.041,-0.002],[1.024,-0.008],[1.004,-0.015],[0.98,-0.024],[0.953,-0.034],[0.924,-0.046],[0.893,-0.058],[0.859,-0.07],[0.825,-0.083],[0.79,-0.096],[0.754,-0.11],[0.718,-0.123],[0.683,-0.135],[0.648,-0.148],[0.612,-0.161],[0.574,-0.175],[0.535,-0.189],[0.495,-0.204],[0.454,-0.219],[0.413,-0.233],[0.37,-0.248],[0.327,-0.261],[0.284,-0.274],[0.24,-0.286],[0.197,-0.296],[0.153,-0.306],[0.109,-0.314],[0.065,-0.322],[0.02,-0.33],[-0.026,-0.337],[-0.072,-0.343],[-0.117,-0.348],[-0.163,-0.352],[-0.207,-0.355],[-0.251,-0.358],[-0.295,-0.359],[-0.337,-0.358],[-0.378,-0.357],[-0.418,-0.355],[-0.457,-0.351],[-0.496,-0.346],[-0.535,-0.34],[-0.573,-0.333],[-0.61,-0.324],[-0.647,-0.314],[-0.684,-0.303],[-0.72,-0.29],[-0.756,-0.275],[-0.794,-0.257],[-0.834,-0.234],[-0.873,-0.206],[-0.909,-0.177],[-0.941,-0.148],[-0.971,-0.119],[-0.999,-0.091],[-1.025,-0.065],[-1.048,-0.042],[-1.068,-0.022],[-1.086,-0.006],[-1.098,0.002],[-1.109,0.006],[-0.691,0.334],[-0.682,0.312],[-0.67,0.287],[-0.659,0.262],[-0.648,0.237],[-0.637,0.211],[-0.626,0.186],[-0.614,0.162],[-0.602,0.14],[-0.591,0.12],[-0.581,0.102],[-0.574,0.089],[-0.566,0.077],[-0.555,0.065],[-0.539,0.051],[-0.522,0.037],[-0.504,0.023],[-0.484,0.01],[-0.462,-0.002],[-0.439,-0.014],[-0.415,-0.025],[-0.389,-0.035],[-0.362,-0.045],[-0.333,-0.054],[-0.303,-0.062],[-0.272,-0.069],[-0.238,-0.075],[-0.201,-0.08],[-0.163,-0.084],[-0.124,-0.087],[-0.083,-0.089],[-0.042,-0.09],[-0.0,-0.09],[0.041,-0.09],[0.083,-0.088],[0.124,-0.086],[0.163,-0.084],[0.202,-0.08],[0.241,-0.075],[0.281,-0.069],[0.321,-0.061],[0.362,-0.053],[0.403,-0.044],[0.444,-0.034],[0.484,-0.024],[0.524,-0.014],[0.563,-0.004],[0.601,0.006],[0.637,0.015],[0.673,0.024],[0.708,0.033],[0.744,0.043],[0.779,0.054],[0.814,0.064],[0.847,0.074],[0.879,0.084],[0.909,0.093],[0.936,0.102],[0.961,0.11],[0.982,0.116],[0.999,0.122]]],["#2b1a0a",[[-1.109,0.006],[-1.119,0.026],[-1.123,0.05],[-1.12,0.077],[-1.11,0.108],[-1.093,0.14],[-1.071,0.173],[-1.044,0.207],[-1.012,0.239],[-0.977,0.268],[-0.94,0.295],[-0.901,0.318],[-0.862,0.337],[-0.825,0.351],[-0.789,0.359],[-0.757,0.361],[-0.73,0.357],[-0.708,0.348],[-0.691,0.334],[-0.681,0.314],[-0.677,0.29],[-0.68,0.263],[-0.69,0.232],[-0.707,0.2],[-0.729,0.167],[-0.756,0.133],[-0.788,0.101],[-0.823,0.072],[-0.86,0.045],[-0.899,0.022],[-0.938,0.003],[-0.975,-0.011],[-1.011,-0.019],[-1.043,-0.021],[-1.07,-0.017],[-1.092,-0.008]]],["#c98a2c",[[1.032,0.024],[1.015,0.019],[0.995,0.011],[0.971,0.002],[0.944,-0.008],[0.915,-0.019],[0.883,-0.031],[0.85,-0.044],[0.816,-0.057],[0.781,-0.07],[0.745,-0.083],[0.71,-0.096],[0.675,-0.108],[0.64,-0.121],[0.603,-0.134],[0.566,-0.148],[0.527,-0.163],[0.487,-0.177],[0.447,-0.192],[0.405,-0.207],[0.363,-0.221],[0.321,-0.234],[0.278,-0.247],[0.235,-0.258],[0.192,-0.269],[0.15,-0.278],[0.106,-0.286],[0.062,-0.295],[0.017,-0.302],[-0.028,-0.309],[-0.073,-0.315],[-0.118,-0.32],[-0.163,-0.324],[-0.207,-0.327],[-0.25,-0.33],[-0.293,-0.331],[-0.334,-0.331],[-0.374,-0.329],[-0.413,-0.327],[-0.451,-0.324],[-0.489,-0.319],[-0.527,-0.314],[-0.564,-0.307],[-0.6,-0.298],[-0.636,-0.289],[-0.672,-0.278],[-0.707,-0.265],[-0.742,-0.251],[-0.778,-0.234],[-0.817,-0.212],[-0.854,-0.185],[-0.888,-0.158],[-0.92,-0.13],[-0.949,-0.102],[-0.977,-0.075],[-1.002,-0.049],[-1.025,-0.026],[-1.045,-0.006],[-1.063,0.01],[-1.076,0.018],[-1.087,0.024],[-0.713,0.316],[-0.704,0.296],[-0.693,0.27],[-0.682,0.246],[-0.671,0.221],[-0.66,0.195],[-0.648,0.17],[-0.636,0.145],[-0.624,0.122],[-0.612,0.1],[-0.601,0.082],[-0.591,0.067],[-0.582,0.054],[-0.569,0.041],[-0.552,0.026],[-0.534,0.011],[-0.515,-0.002],[-0.494,-0.016],[-0.471,-0.028],[-0.447,-0.041],[-0.422,-0.052],[-0.395,-0.062],[-0.367,-0.072],[-0.337,-0.081],[-0.306,-0.089],[-0.274,-0.096],[-0.239,-0.103],[-0.202,-0.108],[-0.163,-0.112],[-0.123,-0.115],[-0.082,-0.117],[-0.04,-0.118],[0.002,-0.118],[0.044,-0.117],[0.086,-0.116],[0.128,-0.114],[0.168,-0.111],[0.207,-0.108],[0.247,-0.102],[0.288,-0.096],[0.329,-0.088],[0.37,-0.08],[0.411,-0.07],[0.452,-0.061],[0.492,-0.051],[0.532,-0.041],[0.571,-0.03],[0.609,-0.021],[0.645,-0.012],[0.681,-0.003],[0.717,0.007],[0.753,0.017],[0.788,0.027],[0.823,0.037],[0.857,0.047],[0.888,0.057],[0.918,0.067],[0.945,0.075],[0.97,0.083],[0.991,0.09],[1.008,0.096]]],["#e4ad52",[[0.926,0.044],[0.896,0.034],[0.865,0.024],[0.831,0.013],[0.797,0.002],[0.761,-0.009],[0.725,-0.02],[0.69,-0.031],[0.654,-0.041],[0.618,-0.051],[0.581,-0.062],[0.542,-0.073],[0.503,-0.084],[0.462,-0.096],[0.422,-0.107],[0.38,-0.118],[0.339,-0.128],[0.298,-0.137],[0.256,-0.146],[0.215,-0.153],[0.175,-0.159],[0.134,-0.163],[0.092,-0.167],[0.05,-0.171],[0.007,-0.173],[-0.036,-0.175],[-0.079,-0.176],[-0.122,-0.176],[-0.163,-0.175],[-0.203,-0.173],[-0.242,-0.171],[-0.279,-0.167],[-0.314,-0.162],[-0.348,-0.156],[-0.381,-0.149],[-0.412,-0.141],[-0.442,-0.132],[-0.471,-0.122],[-0.499,-0.112],[-0.526,-0.101],[-0.551,-0.088],[-0.576,-0.075],[-0.599,-0.062],[-0.621,-0.047],[-0.641,-0.032],[-0.659,-0.017],[-0.677,0.002],[-0.695,0.023],[-0.713,0.046],[-0.73,0.071],[-0.747,0.096],[-0.763,0.122],[-0.777,0.147],[-0.791,0.17],[-0.791,0.192],[-0.777,0.169],[-0.763,0.144],[-0.747,0.118],[-0.73,0.093],[-0.713,0.068],[-0.695,0.045],[-0.677,0.024],[-0.659,0.005],[-0.641,-0.01],[-0.621,-0.025],[-0.599,-0.04],[-0.576,-0.053],[-0.551,-0.066],[-0.526,-0.079],[-0.499,-0.09],[-0.471,-0.1],[-0.442,-0.11],[-0.412,-0.119],[-0.381,-0.127],[-0.348,-0.134],[-0.314,-0.14],[-0.279,-0.145],[-0.242,-0.149],[-0.203,-0.151],[-0.163,-0.153],[-0.122,-0.154],[-0.079,-0.154],[-0.036,-0.153],[0.007,-0.151],[0.05,-0.149],[0.092,-0.145],[0.134,-0.141],[0.175,-0.137],[0.215,-0.131],[0.256,-0.124],[0.298,-0.115],[0.339,-0.106],[0.38,-0.096],[0.422,-0.085],[0.462,-0.074],[0.503,-0.062],[0.542,-0.051],[0.581,-0.04],[0.618,-0.029],[0.654,-0.019],[0.69,-0.009],[0.725,0.002],[0.761,0.013],[0.797,0.024],[0.831,0.035],[0.865,0.046],[0.896,0.056],[0.926,0.066]]],["#6e3f10",[[0.566,-0.148],[0.527,-0.163],[0.487,-0.177],[0.452,-0.061],[0.492,-0.051],[0.532,-0.041]]],["#6e3f10",[[0.192,-0.269],[0.15,-0.278],[0.106,-0.286],[0.086,-0.116],[0.128,-0.114],[0.168,-0.111]]],["#6e3f10",[[-0.25,-0.33],[-0.293,-0.331],[-0.334,-0.331],[-0.306,-0.089],[-0.274,-0.096],[-0.239,-0.103]]],["#6e3f10",[[-0.636,-0.289],[-0.672,-0.278],[-0.707,-0.265],[-0.552,0.026],[-0.534,0.011],[-0.515,-0.002]]],["#5a3410",[[1.033,0.021],[1.016,0.015],[0.996,0.007],[0.972,-0.002],[0.945,-0.012],[0.917,0.07],[0.944,0.079],[0.968,0.087],[0.989,0.094],[1.007,0.099]]],["#7a4a14",[[-1.09,0.021],[-1.098,0.037],[-1.1,0.057],[-1.096,0.08],[-1.085,0.107],[-1.069,0.135],[-1.048,0.164],[-1.023,0.193],[-0.994,0.222],[-0.962,0.249],[-0.928,0.273],[-0.893,0.295],[-0.858,0.313],[-0.825,0.326],[-0.794,0.335],[-0.766,0.338],[-0.742,0.337],[-0.723,0.33],[-0.71,0.319],[-0.702,0.303],[-0.7,0.283],[-0.704,0.26],[-0.715,0.233],[-0.731,0.205],[-0.752,0.176],[-0.777,0.147],[-0.806,0.118],[-0.838,0.091],[-0.872,0.067],[-0.907,0.045],[-0.942,0.027],[-0.975,0.014],[-1.006,0.005],[-1.034,0.002],[-1.058,0.003],[-1.077,0.01]]],["#f4d596",[[-1.059,0.045],[-1.064,0.056],[-1.064,0.071],[-1.059,0.089],[-1.049,0.109],[-1.035,0.131],[-1.016,0.154],[-0.994,0.178],[-0.969,0.201],[-0.942,0.224],[-0.914,0.244],[-0.885,0.263],[-0.857,0.279],[-0.83,0.291],[-0.805,0.3],[-0.783,0.305],[-0.765,0.306],[-0.75,0.302],[-0.741,0.295],[-0.736,0.284],[-0.736,0.269],[-0.741,0.251],[-0.751,0.231],[-0.765,0.209],[-0.784,0.186],[-0.806,0.162],[-0.831,0.139],[-0.858,0.116],[-0.886,0.096],[-0.915,0.077],[-0.943,0.061],[-0.97,0.049],[-0.995,0.04],[-1.017,0.035],[-1.035,0.034],[-1.05,0.038]]]],"arc0":[["#7a5200",[[-0.147,0.163],[-0.16,0.151],[-0.172,0.137],[-0.183,0.122],[-0.193,0.106],[-0.201,0.089],[-0.208,0.072],[-0.213,0.055],[-0.217,0.037],[-0.219,0.018],[-0.22,0.0],[-0.219,-0.018],[-0.217,-0.037],[-0.213,-0.055],[-0.208,-0.072],[-0.201,-0.089],[-0.193,-0.106],[-0.183,-0.122],[-0.172,-0.137],[-0.16,-0.151],[-0.147,-0.163],[-0.08,-0.089],[-0.087,-0.082],[-0.094,-0.075],[-0.1,-0.066],[-0.105,-0.058],[-0.11,-0.049],[-0.113,-0.039],[-0.116,-0.03],[-0.118,-0.02],[-0.12,-0.01],[-0.12,0.0],[-0.12,0.01],[-0.118,0.02],[-0.116,0.03],[-0.113,0.039],[-0.11,0.049],[-0.105,0.058],[-0.1,0.066],[-0.094,0.075],[-0.087,0.082],[-0.08,0.089]]],["#ffc21a",[[-0.136,0.151],[-0.148,0.139],[-0.159,0.126],[-0.169,0.112],[-0.178,0.098],[-0.185,0.083],[-0.192,0.067],[-0.197,0.05],[-0.2,0.034],[-0.202,0.017],[-0.203,0.0],[-0.202,-0.017],[-0.2,-0.034],[-0.197,-0.05],[-0.192,-0.067],[-0.185,-0.083],[-0.178,-0.098],[-0.169,-0.112],[-0.159,-0.126],[-0.148,-0.139],[-0.136,-0.151],[-0.092,-0.102],[-0.1,-0.094],[-0.107,-0.085],[-0.114,-0.076],[-0.12,-0.066],[-0.125,-0.056],[-0.129,-0.045],[-0.133,-0.034],[-0.135,-0.023],[-0.137,-0.011],[-0.137,0.0],[-0.137,0.011],[-0.135,0.023],[-0.133,0.034],[-0.129,0.045],[-0.125,0.056],[-0.12,0.066],[-0.114,0.076],[-0.107,0.085],[-0.1,0.094],[-0.092,0.102]]]],"arc1":[["#7a5200",[[-0.234,0.26],[-0.255,0.24],[-0.274,0.217],[-0.292,0.194],[-0.307,0.169],[-0.32,0.142],[-0.331,0.115],[-0.339,0.087],[-0.345,0.058],[-0.349,0.029],[-0.35,0.0],[-0.349,-0.029],[-0.345,-0.058],[-0.339,-0.087],[-0.331,-0.115],[-0.32,-0.142],[-0.307,-0.169],[-0.292,-0.194],[-0.274,-0.217],[-0.255,-0.24],[-0.234,-0.26],[-0.167,-0.186],[-0.182,-0.171],[-0.196,-0.155],[-0.208,-0.138],[-0.219,-0.12],[-0.228,-0.102],[-0.236,-0.082],[-0.242,-0.062],[-0.246,-0.042],[-0.249,-0.021],[-0.25,0.0],[-0.249,0.021],[-0.246,0.042],[-0.242,0.062],[-0.236,0.082],[-0.228,0.102],[-0.219,0.12],[-0.208,0.138],[-0.196,0.155],[-0.182,0.171],[-0.167,0.186]]],["#ffc21a",[[-0.223,0.247],[-0.243,0.228],[-0.261,0.207],[-0.277,0.184],[-0.292,0.16],[-0.304,0.135],[-0.314,0.11],[-0.323,0.083],[-0.328,0.056],[-0.332,0.028],[-0.333,0.0],[-0.332,-0.028],[-0.328,-0.056],[-0.323,-0.083],[-0.314,-0.11],[-0.304,-0.135],[-0.292,-0.16],[-0.277,-0.184],[-0.261,-0.207],[-0.243,-0.228],[-0.223,-0.247],[-0.179,-0.198],[-0.195,-0.183],[-0.209,-0.166],[-0.222,-0.148],[-0.234,-0.129],[-0.244,-0.109],[-0.252,-0.088],[-0.259,-0.066],[-0.263,-0.045],[-0.266,-0.022],[-0.267,0.0],[-0.266,0.022],[-0.263,0.045],[-0.259,0.066],[-0.252,0.088],[-0.244,0.109],[-0.234,0.129],[-0.222,0.148],[-0.209,0.166],[-0.195,0.183],[-0.179,0.198]]]],"arc2":[["#7a5200",[[-0.321,0.357],[-0.35,0.329],[-0.376,0.298],[-0.4,0.266],[-0.421,0.231],[-0.439,0.195],[-0.453,0.158],[-0.465,0.119],[-0.473,0.08],[-0.478,0.04],[-0.48,0.0],[-0.478,-0.04],[-0.473,-0.08],[-0.465,-0.119],[-0.453,-0.158],[-0.439,-0.195],[-0.421,-0.231],[-0.4,-0.266],[-0.376,-0.298],[-0.35,-0.329],[-0.321,-0.357],[-0.254,-0.282],[-0.277,-0.26],[-0.298,-0.236],[-0.317,-0.21],[-0.333,-0.183],[-0.347,-0.155],[-0.359,-0.125],[-0.368,-0.095],[-0.375,-0.063],[-0.379,-0.032],[-0.38,0.0],[-0.379,0.032],[-0.375,0.063],[-0.368,0.095],[-0.359,0.125],[-0.347,0.155],[-0.333,0.183],[-0.317,0.21],[-0.298,0.236],[-0.277,0.26],[-0.254,0.282]]],["#ffc21a",[[-0.31,0.344],[-0.338,0.317],[-0.363,0.288],[-0.386,0.256],[-0.406,0.223],[-0.423,0.188],[-0.437,0.152],[-0.448,0.115],[-0.457,0.077],[-0.461,0.039],[-0.463,0.0],[-0.461,-0.039],[-0.457,-0.077],[-0.448,-0.115],[-0.437,-0.152],[-0.423,-0.188],[-0.406,-0.223],[-0.386,-0.256],[-0.363,-0.288],[-0.338,-0.317],[-0.31,-0.344],[-0.266,-0.295],[-0.289,-0.272],[-0.311,-0.247],[-0.331,-0.22],[-0.348,-0.191],[-0.363,-0.161],[-0.375,-0.131],[-0.385,-0.099],[-0.391,-0.066],[-0.396,-0.033],[-0.397,0.0],[-0.396,0.033],[-0.391,0.066],[-0.385,0.099],[-0.375,0.131],[-0.363,0.161],[-0.348,0.191],[-0.331,0.22],[-0.311,0.247],[-0.289,0.272],[-0.266,0.295]]]],"stand":[["#4a2c10",[[-0.34,-0.62],[0.34,-0.62],[0.22,-0.5],[-0.22,-0.5]]],["#6a4420",[[-0.05,-0.51],[0.05,-0.51],[0.05,0.29],[-0.05,0.29]]],["#d9a441",[[0.07,0.42],[0.068,0.438],[0.061,0.455],[0.049,0.469],[0.035,0.481],[0.018,0.488],[0.0,0.49],[-0.018,0.488],[-0.035,0.481],[-0.049,0.469],[-0.061,0.455],[-0.068,0.438],[-0.07,0.42],[-0.068,0.402],[-0.061,0.385],[-0.049,0.371],[-0.035,0.359],[-0.018,0.352],[-0.0,0.35],[0.018,0.352],[0.035,0.359],[0.049,0.371],[0.061,0.385],[0.068,0.402]]]],"beam":[["#2b1a0a",[[-0.68,-0.05],[0.68,-0.05],[0.68,0.05],[-0.68,0.05]]],["#a8722e",[[-0.66,-0.033],[0.66,-0.033],[0.66,0.033],[-0.66,0.033]]],["#d9a441",[[0.085,0.0],[0.082,0.022],[0.074,0.042],[0.06,0.06],[0.043,0.074],[0.022,0.082],[0.0,0.085],[-0.022,0.082],[-0.042,0.074],[-0.06,0.06],[-0.074,0.042],[-0.082,0.022],[-0.085,0.0],[-0.082,-0.022],[-0.074,-0.042],[-0.06,-0.06],[-0.043,-0.074],[-0.022,-0.082],[-0.0,-0.085],[0.022,-0.082],[0.043,-0.074],[0.06,-0.06],[0.074,-0.043],[0.082,-0.022]]]],"pan":[["#2b2b33",[[0.013,-0.01],[-0.287,-0.41],[-0.313,-0.39],[-0.013,0.01]]],["#2b2b33",[[0.013,0.01],[0.313,-0.39],[0.287,-0.41],[-0.013,-0.01]]],["#8a6416",[[-0.34,-0.4],[-0.34,-0.4],[-0.333,-0.431],[-0.314,-0.461],[-0.283,-0.489],[-0.24,-0.513],[-0.189,-0.533],[-0.13,-0.548],[-0.066,-0.557],[-0.0,-0.56],[0.066,-0.557],[0.13,-0.548],[0.189,-0.533],[0.24,-0.513],[0.283,-0.489],[0.314,-0.461],[0.333,-0.431],[0.34,-0.4],[0.34,-0.4]]],["#e0b04a",[[-0.38,-0.43],[0.38,-0.43],[0.38,-0.37],[-0.38,-0.37]]],["#d9a441",[[0.045,0.0],[0.043,0.012],[0.039,0.022],[0.032,0.032],[0.023,0.039],[0.012,0.043],[0.0,0.045],[-0.012,0.043],[-0.022,0.039],[-0.032,0.032],[-0.039,0.022],[-0.043,0.012],[-0.045,0.0],[-0.043,-0.012],[-0.039,-0.022],[-0.032,-0.032],[-0.023,-0.039],[-0.012,-0.043],[-0.0,-0.045],[0.012,-0.043],[0.023,-0.039],[0.032,-0.032],[0.039,-0.023],[0.043,-0.012]]]],"book":[["#7b4b27",[[-0.365,-0.285],[0,-0.32],[0.365,-0.285],[0.365,0.27],[0,0.24],[-0.365,0.27]]],["#fdfaf0",[[0,-0.25],[-0.041,-0.239],[-0.083,-0.231],[-0.124,-0.225],[-0.165,-0.223],[-0.206,-0.223],[-0.247,-0.226],[-0.289,-0.231],[-0.33,-0.24],[-0.33,0.24],[-0.289,0.253],[-0.247,0.262],[-0.206,0.266],[-0.165,0.266],[-0.124,0.262],[-0.083,0.254],[-0.041,0.242],[0.0,0.225]]],["#fdfaf0",[[0,-0.25],[0.041,-0.239],[0.083,-0.231],[0.124,-0.225],[0.165,-0.223],[0.206,-0.223],[0.247,-0.226],[0.289,-0.231],[0.33,-0.24],[0.33,0.24],[0.289,0.253],[0.247,0.262],[0.206,0.266],[0.165,0.266],[0.124,0.262],[0.083,0.254],[0.041,0.242],[0.0,0.225]]],["#a89a78",[[-0.009,-0.24],[0.009,-0.24],[0.009,0.2],[-0.009,0.2]]],["#5a5a6a",[[-0.271,0.106],[-0.059,0.106],[-0.059,0.134],[-0.271,0.134]]],["#5a5a6a",[[-0.271,0.026],[-0.059,0.026],[-0.059,0.054],[-0.271,0.054]]],["#5a5a6a",[[-0.271,-0.054],[-0.059,-0.054],[-0.059,-0.026],[-0.271,-0.026]]],["#5a5a6a",[[-0.271,-0.134],[-0.059,-0.134],[-0.059,-0.106],[-0.271,-0.106]]],["#5a5a6a",[[0.059,0.106],[0.271,0.106],[0.271,0.134],[0.059,0.134]]],["#5a5a6a",[[0.059,0.026],[0.271,0.026],[0.271,0.054],[0.059,0.054]]],["#5a5a6a",[[0.059,-0.054],[0.271,-0.054],[0.271,-0.026],[0.059,-0.026]]],["#5a5a6a",[[0.059,-0.134],[0.271,-0.134],[0.271,-0.106],[0.059,-0.106]]]],"ribbon":[["#2b1a0a",[[-0.085,0.26],[0.085,0.26],[0.085,-0.28],[0,-0.19],[-0.085,-0.28]]],["#d42a2a",[[-0.062,0.24],[0.062,0.24],[0.062,-0.23],[0,-0.155],[-0.062,-0.23]]]]},"BELL":[-0.9,0.17]};
  // ---------------------------------------------------------------- yomit-55 props: the SHOFAR, its sound arcs, day tiles, two opinion cards, bookmark, open books, balance scale
  // the same outline points as the silhouette check (sil.py): flat layers [colour, points]
  const art = (par, layers, x, y, k, z) => {
    const g = sub(par, x || 0, y || 0, z || 0); g.scale.set(k || 1, k || 1, 1);
    layers.forEach(([c, pts], i) => { const s = new THREE.Shape(); pts.forEach(([a, b], j) => j ? s.lineTo(a, b) : s.moveTo(a, b)); part(g, new THREE.ShapeGeometry(s), parseInt(c.slice(1), 16), 0, 0, i * .0012); });
    return g;
  };
  const BELL = SH.BELL;
  // the shofar lies flat: mouthpiece right, wide bell at the left
  function shofar(par, x, y, k) {
    const g = sub(par, x, y, 0); g.scale.set(k, k, 1); ghost(g, -.05, .07, .001, 2.16, .7);
    return { g, a: art(g, SH.S.shofar, 0, 0, 1, .004) };
  }
  // three gold arcs that leave the bell and travel left; (x, y) = the bell mouth, k = size
  function arcs(Wd, x, y, k, host) {
    const g = sub(host || Wd, x, y, host ? .02 : WZ + .05);
    const list = [0, 1, 2].map(i => art(g, SH.S['arc' + i], 0, 0, k, i * .001));
    return { g, list, set(t, on) {
      g.visible = on > .02;
      list.forEach((a, i) => { const u = (t * 1.1 + (2 - i) * .33) % 1, s = k * Math.max(.001, on) * (.92 + .14 * u); a.position.x = -.13 * u * k; a.scale.set(s, s, 1); });
    } };
  }
  // the big shofar on the wall with its arcs
  function bigShofar(Wd, x, y, k) {
    const G = item(Wd, 'shofar', x, y), s = shofar(G, 0, 0, k);
    const ar = arcs(Wd, x + (BELL[0] - .06) * k, y + (BELL[1] + .05) * k, k);
    return { G, s, ar, idle(t, sound) { s.a.rotation.z = .012 * Math.sin(t * 2.2) + sound * .018 * Math.sin(t * 17); ar.set(t, sound); } };
  }
  // an opinion card: dark rim, cream face, a gold halo of the same strength on both
  function card(Wd, name, x, y) {
    const g = item(Wd, name, x, y); ghost(g, 0, 0, .001, 2.5, 1.22);
    const halo = glowR(g, 2.6, 1.32, 0xffc030);
    part(g, rr(2.5, 1.22, .1), DARK, 0, 0, -.003); part(g, rr(2.44, 1.16, .08), CREAM, 0, 0, -.001);
    return { g, halo };
  }
  const C0 = new THREE.Color(0xfff0b0), CG = new THREE.Color(0xffcf3a), CR = new THREE.Color(0xff8a80);

  // ---------------------------------------------------------------- 0. HOOK 0-14: close-up on the siddur, pull out to both heroes and the shofar; arcs leave the bell; "?"
  function hook(dur) {
    const Wd = kWf(); const S = mkBase(Wd, LC + .17, {});
    const B = bigShofar(Wd, .12, 2.36, 1.0);
    const qT = tag(Wd, '?', 'grey', .6);
    Wd.on(t => {
      S.idle(t); popG(B.G, t, 2.9, 0); B.idle(t, sm(P(4.2, 5.0, t)));
      S.faces(t, { talk: t > 2 ? .7 * talkAmt(t, 31) : 0, smile: .1, look: [.6, .5] }, { talk: t > 8 ? .45 * talkAmt(t, 71) : 0, smile: .2, look: [-.6 * Math.sin(t * .7), .5] });
      qT.set([1.95, 2.3, .1], popE(P(6.0, 6.8, t)) * (1 + .09 * Math.sin(t * 4)), .08 * Math.sin(t * 3));
    });
    Wd.mustSee = [{ g: S.ng, name: 'siddur', from: .3, to: 14, minW: .05 }, { g: S.tg, name: 'calendar', from: 3.5, to: 14, minW: .05 }, { g: B.G, name: 'shofar', from: 3.8, to: 14, minW: .2 }];
    finish(Wd, S, [qT.g], [B.G]); Wd.noQ = true;
    Wd.cam = cuts([
      [3, HH(pullOut([-1.45, 1.0, -.3], { dur: 3, dist0: 3.2, dist1: 3.9, h0: .15, h1: .35, a0: -8, a1: 4, fov0: 36, fov1: 40 }), 1)],
      [5, HH(punch(truck([0, 1.28, -.3], { dur: 5, dist0: 6.05, dist1: 5.9, h0: .65, h1: .55, a0: -5, a1: 4, fov0: 42, fov1: 42 }), [1.3]), 2)],
      [6, HH(pullOut([0, 1.28, -.3], { dur: 6, dist0: 5.85, dist1: 6.25, h0: .5, h1: .8, a0: 5, a1: -4, fov0: 42, fov1: 42 }), 3)]
    ]);
    return Wd;
  }

  // ---------------------------------------------------------------- 1. BEAT 14-28: "אלול", five day tiles light right to left, the "שחרית" page lights, then the shofar sounds
  function s1(dur) {
    const Wd = kWf(); const S = mkBase(Wd, LC, {});
    const B = bigShofar(Wd, -.03, 1.45, 1.05);
    const EL = item(Wd, 'plaque elul', 2.12, 2.7); pq(EL, 'אלול', 0, 0, .82);
    const PG = item(Wd, 'page shacharit', 2.12, 2.06), halo = glowR(PG, 1.14, .8, 0xffc030); openPage(PG, 0, 0, .95, .64, { lines: 2, label: 'שחרית' });
    const TR = item(Wd, 'tiles', -.45, 2.58); ghost(TR, 0, 0, .001, 3.0, .56);
    const days = [0, 1, 2, 3, 4].map(i => {
      const g = sub(TR, (2 - i) * .61, 0, 0);
      part(g, rr(.56, .56, .07), DARK, 0, 0, 0); const f = part(g, rr(.51, .51, .05), 0xfdfaf0, 0, 0, .003);
      part(g, rect(.51, .12), 0xd42a2a, 0, .195, .006);
      for (const x of [-.13, .13]) part(g, circ(.028), 0x55596a, x, .2, .009);
      const sf = art(g, SH.S.shofar, .012, -.09, .2, .01);
      return { g, f, sf };
    });
    const w0 = new THREE.Color(0xfdfaf0), w1 = new THREE.Color(0xffd860);
    Wd.on(t => {
      S.idle(t); popG(EL, t, .5, .03); popG(TR, t, 1.0, 0); popG(PG, t, 8.0, .015);
      days.forEach((d, i) => { const k = sm(P(2.2 + i * 1.25, 2.8 + i * 1.25, t)); d.f.material.color.copy(w0).lerp(w1, k); d.sf.visible = k > .05; d.sf.scale.set(.2 * Math.max(.01, k), .2 * Math.max(.01, k), 1); d.g.position.y = .02 * k * Math.sin(t * 3 + i); });
      const p = sm(P(8.6, 9.4, t)); halo.visible = p > .08; halo.material.opacity = p * (.6 + .3 * Math.sin(t * 3.2));
      B.idle(t, sm(P(9.8, 10.5, t)));
      S.faces(t, { talk: .8 * talkAmt(t, 31), smile: .4, look: [t < 8 ? .2 : .7, .6] }, { talk: .3 * talkAmt(t, 71), smile: .4, look: [t < 8 ? -.4 : .1, .6] });
    });
    Wd.mustSee = [{ g: B.G, name: 'shofar', from: .8, to: 14, minW: .22 }, { g: TR, name: 'day tiles', from: 2.0, to: 14, minW: .3 }, { g: EL, name: 'plaque elul', from: 1.4, to: 14, minW: .06 }, { g: PG, name: 'page shacharit', from: 8.8, to: 14, minW: .08 }];
    finish(Wd, S, [], [B.G, EL, PG, TR]);
    Wd.cam = shots([4.6, 4.7, 4.7], SP, 5, 1.45);
    return Wd;
  }

  // ---------------------------------------------------------------- 2. BEAT 28-42: two customs, the same size and the same strength, no mark: RIGHT "הרמ״א" "נוהגים", LEFT "רבים מבני ספרד" "לא נהגו"
  function s2(dur) {
    const Wd = kWf(); const S = mkBase(Wd, LC, {});
    const R = card(Wd, 'group rama', 1.37, 2.32), L = card(Wd, 'group sfarad', -1.37, 2.32);
    pq(R.g, 'הרמ״א', 0, .3, .96); pq(R.g, 'נוהגים', .58, -.27, .92);
    const rs = shofar(R.g, -.47, -.29, .4); rs.g.position.z = .03;
    const ra = arcs(Wd, (BELL[0] - .06) * .4, (BELL[1] + .05) * .4, .4, rs.g.parent); ra.g.position.set(-.47 + (BELL[0] - .06) * .4, -.29 + (BELL[1] + .05) * .4, .05);
    pq(L.g, 'רבים', .72, .3, .6); pq(L.g, 'מבני', .04, .3, .6); pq(L.g, 'ספרד', -.67, .3, .66);
    pq(L.g, 'לא', .84, -.27, .46); pq(L.g, 'נהגו', .25, -.27, .6);
    const ls = shofar(L.g, -.6, -.29, .4); ls.g.position.z = .03;
    Wd.on(t => {
      S.idle(t); popG(R.g, t, .3, 0); popG(L.g, t, .3, 0);
      const k = .65 + .25 * Math.sin(t * 2.6);
      for (const o of [R, L]) { o.halo.visible = t > 1.2; o.halo.material.opacity = k; o.g.scale.multiplyScalar(1 + .008 * Math.sin(t * 2.6)); }
      ra.set(t, .75 * sm(P(2.0, 2.8, t))); rs.a.rotation.z = .02 * Math.sin(t * 3); ls.a.rotation.z = .02 * Math.sin(t * 3);
      S.faces(t, { talk: .8 * talkAmt(t, 31), smile: .2, look: [Math.sin(t * .9) > 0 ? .7 : .2, .6] }, { talk: .4 * talkAmt(t, 71), smile: .2, look: [Math.sin(t * .9) > 0 ? -.2 : -.7, .6] });
    });
    Wd.mustSee = [{ g: R.g, name: 'group rama', from: 1.2, to: 14, minW: .2 }, { g: L.g, name: 'group sfarad', from: 1.2, to: 14, minW: .2 }];
    finish(Wd, S, [], [R.g, L.g]);
    Wd.cam = shots([4.6, 4.7, 4.7], [[0, 5.35], [-.04, 5.2], [.04, 5.1]], 9, 1.45);
    return Wd;
  }

  // ---------------------------------------------------------------- 3. BEAT 42-56 (good): "חיוב" slides away and fades; "מנהג" lights gold beside the quiet shofar; green check on "מנהג"
  function s3(dur) {
    const Wd = kWf(); const S = mkBase(Wd, LC, {});
    const B = bigShofar(Wd, -.03, 1.47, 1.0);
    const CH = item(Wd, 'plaque chiyuv', -1.1, 2.4), ch = pq(CH, 'חיוב', 0, 0, .9, 0xc4c4c4, .54);
    const fades = []; CH.traverse(o => { if (o.isMesh && o.material.opacity > 0) { o.material.transparent = true; fades.push([o, o.material.opacity]); } });
    const MN = item(Wd, 'plaque minhag', .4, 2.4), halo = glowR(MN, 1.3, .74, 0xffc030), mn = pq(MN, 'מנהג', 0, 0, 1.08, 0xfff0b0, .58);
    const ck = mk3(Wd, 'check'), sk = shock(Wd, 0x66ff88);
    MN.add(ck.g);
    Wd.on(t => {
      S.idle(t); popG(CH, t, .3, 0); popG(MN, t, 1.0, .015); B.idle(t, 0);
      const go = sm(P(1.8, 3.8, t));
      CH.position.x = lerp(-1.1, -2.6, go); CH.visible = CH.visible && go < .99; fades.forEach(([m, o0]) => { m.material.opacity = o0 * (1 - go); });
      const k = sm(P(2.4, 3.4, t)); mn.f.material.color.copy(C0).lerp(CG, k);
      halo.visible = k > .08; halo.material.opacity = k * (.6 + .3 * Math.sin(t * 3.2));
      stamp(ck, sk, t, 3.4, MN, [.95, 0, .12]);
      const good = sm(P(3.4, 4.2, t));
      S.faces(t, { talk: .8 * talkAmt(t, 31), smile: .2 + .8 * good, look: [t < 3 ? -.3 : .5, .6] }, { talk: .3 * talkAmt(t, 71), smile: .2 + .8 * good, look: [-.6, .6] });
    });
    Wd.mustSee = [{ g: B.G, name: 'shofar', from: .8, to: 14, minW: .16 }, { g: MN, name: 'plaque minhag', from: 1.8, to: 14, minW: .08 }, { g: ck.g, name: 'green check', from: 4.0, to: 14, minW: .03 }];
    finish(Wd, S, [ck.g], [B.G, MN, CH]);
    Wd.cam = shots([4.6, 4.7, 4.7], [[0, 5.3], [-.03, 5.15], [.03, 5.05]], 13, 1.45);
    return Wd;
  }

  // a large open page with "שמונה" "עשרה" (one group, the first word on the right)
  const amida = (g, w, h) => { const pg = openPage(g, 0, 0, w, h, { lines: 3, label: ' ' }); pg.label.g.visible = false; pq(g, 'שמונה', .37, -h * .21, .68); pq(g, 'עשרה', -.37, -h * .21, .64); return pg; };

  // ---------------------------------------------------------------- 4. BEAT 56-72 (16 s, bad): the page starts to slide toward the sounding shofar, shakes; "הפסקה" lights red; red cross on "הפסקה"
  function s4(dur) {
    const Wd = kWf(); const S = mkBase(Wd, LC, {});
    const B = bigShofar(Wd, -1.8, 2.3, .9);
    const PG = item(Wd, 'page amida', 1.66, 2.37); amida(PG, 1.74, .96);
    const rb = art(PG, SH.S.ribbon, .71, .2, .8, .07);
    const ST_ = item(Wd, 'plaque hafsaka', -.17, 2.22), halo = glowR(ST_, 1.18, .72, 0xff3020), st = pq(ST_, 'הפסקה', 0, 0, .98, 0xfff0b0, .54);
    const ck = mk3(Wd, 'cross'), sk = shock(Wd, 0xff6666);
    ST_.add(ck.g);
    Wd.on(t => {
      S.idle(t); popG(PG, t, .3, 0); popG(ST_, t, 1.8, 0);
      B.idle(t, sm(P(1.0, 1.8, t)));
      rb.position.y = lerp(.26, -.12, P(.5, 16, t)) + .025 * Math.sin(t * 3);
      const sl = sm(P(2.6, 3.8, t)), shake = P(3.6, 4.0, t) * (1 - .75 * P(7, 9, t));
      PG.position.x = 1.66 - .17 * sl + .03 * shake * Math.sin(t * 19);
      const k = sm(P(3.0, 3.8, t)); st.f.material.color.copy(C0).lerp(CR, k);
      halo.visible = k > .08; halo.material.opacity = k * (.6 + .3 * Math.sin(t * 4));
      stamp(ck, sk, t, 4.1, ST_, [0, -.57, .12]);
      const bad = sm(P(3.6, 4.4, t));
      S.faces(t, { talk: .8 * talkAmt(t, 31), smile: .1 - .7 * bad, surprise: bad * (1 - .6 * P(6, 9, t)), look: [t < 3 ? .5 : -.2, .6] }, { talk: .3 * talkAmt(t, 71), smile: .1 - .7 * bad, surprise: bad * (1 - .6 * P(6, 9, t)), look: [t < 3 ? -.7 : -.2, .6] });
    });
    Wd.mustSee = [{ g: PG, name: 'page amida', from: 1.2, to: 16, minW: .18 }, { g: B.G, name: 'shofar', from: 1.2, to: 16, minW: .18 }, { g: ST_, name: 'plaque hafsaka', from: 2.6, to: 16, minW: .08 }, { g: ck.g, name: 'red cross', from: 4.7, to: 16, minW: .03 }];
    finish(Wd, S, [ck.g], [B.G, PG, ST_]);
    Wd.cam = shots([5.0, 5.5, 5.5], [[0, 5.35], [-.03, 5.2], [.03, 5.1]], 17, 1.45);
    return Wd;
  }

  // ---------------------------------------------------------------- 5. BEAT 72-86 (good): the page back and large, its lines light gold one after another; the arcs pass far left and fade; green check on the page
  function s5(dur) {
    const Wd = kWf(); const S = mkBase(Wd, LC, {});
    const PG = item(Wd, 'page amida', -.14, 2.32), pg = amida(PG, 2.2, 1.08);
    // right page first (top to bottom), then the left one
    const order = pg.lines.slice(3).concat(pg.lines.slice(0, 3));
    const lit = order.map(m => part(pg.g, rr(2.2 * .4, .11, .04), 0xffc21a, m.position.x, m.position.y, .0065));
    const ar = arcs(Wd, -2.35, 2.35, .85);
    const fades = []; ar.g.traverse(o => { if (o.isMesh) { o.material.transparent = true; fades.push(o); } });
    const ck = mk3(Wd, 'check'), sk = shock(Wd, 0x66ff88);
    PG.add(ck.g);
    Wd.on(t => {
      S.idle(t); popG(PG, t, .3, .012);
      lit.forEach((m, i) => { const k = popE(P(2.0 + i * 1.6, 2.6 + i * 1.6, t)); m.visible = k > .02; m.scale.set(Math.max(.001, k), 1 + .12 * Math.sin(t * 4 - i), 1); });
      ar.set(t, sm(P(.6, 1.2, t))); const u = sm(P(1.2, 6.5, t)); ar.g.position.x = lerp(-2.0, -3.3, u); fades.forEach(m => { m.material.opacity = 1 - u; }); ar.g.visible = u < .98 && t > .6;
      stamp(ck, sk, t, 3.8, PG, [1.46, 0, .12]);
      const good = sm(P(3.8, 4.6, t));
      S.faces(t, { talk: .8 * talkAmt(t, 31), smile: .4 + .6 * good, look: [.6, .6] }, { talk: .25 * talkAmt(t, 71), smile: .4 + .6 * good, look: [-.6, .6] });
    });
    Wd.mustSee = [{ g: PG, name: 'page amida', from: 1.2, to: 14, minW: .22 }, { g: ck.g, name: 'green check', from: 4.4, to: 14, minW: .03 }];
    finish(Wd, S, [ck.g], [PG]);
    Wd.cam = shots([4.6, 4.7, 4.7], [[0, 5.3], [-.03, 5.15], [.03, 5.05]], 21, 1.45);
    return Wd;
  }

  // ---------------------------------------------------------------- 6. BEAT 86-100 (good): three open books light one after another, "תורה" gold; "יום" "הדין" and the balance that sinks to "זכות"; green check on "תורה"
  function s6(dur) {
    const Wd = kWf(); const S = mkBase(Wd, LC, {});
    const BK = item(Wd, 'books', 1.43, 2.06); ghost(BK, 0, 0, .001, 2.2, .6);
    const books = [0, 1, 2].map(i => { const g = sub(BK, (1 - i) * .74, 0, 0), halo = glowR(g, .76, .66, 0xffc030); art(g, SH.S.book, 0, 0, 1, .002); return { g, halo }; });
    const TO = item(Wd, 'plaque torah', 1.43, 2.695), th = glowR(TO, 1.2, .58, 0xffc030), tp = pq(TO, 'תורה', 0, 0, .98, 0xfff0b0, .52);
    const DN = item(Wd, 'plaque yom hadin', -.8, 2.65); ghost(DN, 0, 0, .06, 1.18, .46); pq(DN, 'יום', .32, 0, .5); pq(DN, 'הדין', -.28, 0, .6);
    const SC = item(Wd, 'scale', -.6, 1.78); ghost(SC, 0, -.13, .001, 1.66, 1.2); SC.scale.set(.9, .9, 1);
    art(SC, SH.S.stand, 0, 0, 1, .004);
    const beam = art(SC, SH.S.beam, 0, .3, 1, .02); beam.scale.x = .83;
    const pans = [1, -1].map(s => ({ s, p: art(SC, SH.S.pan, 0, 0, 1, .035 + (s > 0 ? .012 : 0)) }));
    pq(pans[0].p, 'זכות', 0, -.82, .6, 0xffd860, .44);
    const ck = mk3(Wd, 'check'), sk = shock(Wd, 0x66ff88);
    TO.add(ck.g);
    Wd.on(t => {
      S.idle(t); popG(BK, t, .3, 0); popG(TO, t, 1.0, .015); popG(DN, t, .6, .015); SC.visible = t > .5; SC.scale.setScalar(.9 * Math.max(.001, sm(P(.5, 1.2, t))));
      books.forEach((b, i) => { const k = sm(P(1.6 + i * 1.0, 2.2 + i * 1.0, t)); b.halo.visible = k > .08; b.halo.material.opacity = k * (.75 + .2 * Math.sin(t * 3 - i)); b.g.scale.setScalar(1 + .03 * k * Math.sin(t * 3 - i)); });
      const g = sm(P(2.2, 3.2, t)); tp.f.material.color.copy(C0).lerp(CG, g); th.visible = g > .08; th.material.opacity = g * (.6 + .3 * Math.sin(t * 3.2));
      const ang = -.22 * sm(P(3.0, 5.5, t)) + .025 * Math.sin(t * 2.3);
      beam.rotation.z = ang; for (const o of pans) o.p.position.set(o.s * .55 * Math.cos(ang), .3 + o.s * .55 * Math.sin(ang), o.p.position.z);
      stamp(ck, sk, t, 3.8, TO, [.84, -.05, .12]);
      const good = sm(P(3.8, 4.6, t));
      S.faces(t, { talk: .8 * talkAmt(t, 31), smile: .4 + .6 * good, look: [t < 7 ? .5 : .2, .6] }, { talk: .3 * talkAmt(t, 71), smile: .4 + .6 * good, look: [t < 7 ? -.2 : -.7, .6] });
    });
    Wd.mustSee = [{ g: BK, name: 'three books', from: 1.2, to: 14, minW: .22 }, { g: SC, name: 'balance scale', from: 1.4, to: 14, minW: .14 }, { g: TO, name: 'plaque torah', from: 1.8, to: 14, minW: .08 }, { g: DN, name: 'plaque yom hadin', from: 1.4, to: 14, minW: .09 }, { g: ck.g, name: 'green check', from: 4.4, to: 14, minW: .03 }];
    finish(Wd, S, [ck.g], [BK, TO, DN, SC]);
    Wd.cam = shots([4.6, 4.7, 4.7], [[0, 5.3], [-.03, 5.15], [.03, 5.05]], 25, 1.45);
    return Wd;
  }

  // ---------------------------------------------------------------- ANSWER 100-120: both heroes smiling beside the card; a small quiet shofar; no cross
  function answerBg(dur) {
    const Wd = kWf(); const S = mkBase(Wd, LC + .48, { bx: -3.05, nx: 3.05 });
    const A = item(Wd, 'shofar', 3.6, 3.0), sh = shofar(A, 0, 0, .55);
    Wd.on(t => {
      S.idle(t); A.scale.setScalar(1 + .025 * Math.sin(t * 2.6)); sh.a.rotation.z = .02 * Math.sin(t * 1.8);
      S.faces(t, { talk: .25 * talkAmt(t, 31), smile: 1, look: [.5, 0] }, { talk: .1 * talkAmt(t, 71), smile: .9, look: [-.5, 0] });
    });
    finish(Wd, S, [], [A]); Wd.center = [0, 1.6]; Wd.ansD = 6.4;
    Wd.mustSee = [{ g: S.ng, name: 'siddur', from: 1, to: 19.9, minW: .04 }, { g: S.tg, name: 'calendar', from: 1, to: 19.9, minW: .05 }, { g: A, name: 'small shofar', from: 1.5, to: 19.9, minW: .08 }];
    Wd.camAns = cuts([[20, HH(crane([0, 1.8, .4], { dur: 20, dist0: 7.0, dist1: 6.85, h0: 0, h1: .3, a0: 2, a1: -2, fov0: 42, fov1: 42, ease: 'out' }), 25)]]);
    return Wd;
  }

  return { hook, scenes: [s1, s2, s3, s4, s5, s6], answer: answerBg };
};

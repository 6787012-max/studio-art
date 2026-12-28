// yomit-54 story (28/12/2026) - forgot yaale veyavo on Friday mincha, remembered on Shabbat night. Objects only.
// Built from yomit-52 (room, frame-fit block, tags, siddur hero); answer camera of halashon-53.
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
  // two candles with flames on one low silver tray
  function candles(par, x, y, k) {
    const g = sub(par, x, y, .02); g.scale.setScalar(k);
    ghost(g, 0, .02, .05, .68, .86);
    const fl = [];
    for (const cx of [-.18, .18]) {
      part(g, rr(.15, .44, .025), DARK, cx, -.1, 0); part(g, rr(.12, .41, .02), 0xfaf8eb, cx, -.1, .003);
      part(g, rr(.24, .08, .025), 0x8d93a6, cx, -.33, .006);
      part(g, rect(.022, .07), DARK, cx, .14, .004);
      const f = sub(g, cx, .15, .006); part(f, flameShape(.17, .29), 0xff9a1a, 0, 0, 0); part(f, flameShape(.085, .15), 0xffeb78, 0, .025, .003); fl.push(f);
    }
    part(g, rr(.66, .08, .035), 0x8d93a6, 0, -.4, .008);
    return { g, fl, set(t, on) { fl.forEach((f, i) => { f.visible = on > .02; f.scale.set(1 + .06 * Math.sin(t * 7 + i), Math.max(.001, on * (1 + .09 * Math.sin(t * 9 + i * 2))), 1); }); } };
  }
  function sunIc(par, x, y) {
    const g = sub(par, x, y, .02), rays = sub(g, 0, 0, 0);
    for (let i = 0; i < 8; i++) { const a = i * PI / 4, m = part(rays, rr(.09, .035, .016), 0xe07a10, .24 * Math.cos(a), .24 * Math.sin(a), 0); m.rotation.z = a; }
    part(g, new THREE.CircleGeometry(.18, 32), DARK, 0, 0, .002); part(g, new THREE.CircleGeometry(.162, 32), 0xffa81e, 0, 0, .004);
    return { g, rays };
  }
  function moonIc(par, x, y, r) {
    const g = sub(par, x, y, .02);
    const s = new THREE.Shape(); const a0 = 75 * PI / 180, a1 = 315 * PI / 180;
    s.moveTo(r * Math.cos(a0), r * Math.sin(a0));
    for (let i = 1; i <= 40; i++) { const a = a0 + (a1 - a0) * i / 40; s.lineTo(r * Math.cos(a), r * Math.sin(a)); }
    s.quadraticCurveTo(-r * .75, -r * .12, r * Math.cos(a0), r * Math.sin(a0));
    const m = part(g, new THREE.ShapeGeometry(s, 16), 0xffec96, 0, 0, 0);
    return { g, m };
  }
  function starIc(par, x, y, r) {
    const s = new THREE.Shape();
    for (let i = 0; i < 10; i++) { const a = PI / 2 + i * PI / 5, q = i % 2 ? r * .45 : r; i ? s.lineTo(q * Math.cos(a), q * Math.sin(a)) : s.moveTo(q * Math.cos(a), q * Math.sin(a)); }
    return part(par, new THREE.ShapeGeometry(s), 0xffffe6, x, y, .02);
  }
  // the TIMELINE, right to left: RIGHT the warm day block (sun, "יום" "שישי"), LEFT the deep blue night block (moon, three stars, two candle flames, "שבת")
  function timeline(Wd, rosh) {
    const g = item(Wd, 'timeline', 0, 2.3); ghost(g, 0, 0, .001, 4.25, .96);
    const R = sub(g, 1.08, 0, 0), L = sub(g, -1.08, 0, 0);
    part(R, rr(2.14, 1.0, .09), DARK, 0, 0, 0); part(R, rr(2.08, .94, .07), DAYC, 0, 0, .003);
    part(L, rr(2.14, 1.0, .09), DARK, 0, 0, 0); part(L, rr(2.08, .94, .07), NIGHT, 0, 0, .003);
    const sun = sunIc(R, -.68, .08);
    pq(R, 'יום', .7, .1, .48, 0xfff8dc, .43); pq(R, 'שישי', .11, .1, .58, 0xfff8dc, .43);
    const rh = rosh ? sub(R, 0, 0, 0) : null, rhP = rosh ? [pq(rh, 'ראש', .68, -.27, .52, 0xfff0b0, .42), pq(rh, 'חודש', .06, -.27, .62, 0xfff0b0, .42)] : [];
    const halo = glowR(sub(L, .3, .08, .02), .92, .64, 0xffc030);
    const sh = pq(L, 'שבת', .3, .08, .72, 0xfff8dc);
    const moon = moonIc(L, -.62, .2, .21);
    const stars = [[.86, .34], [-.93, .36], [.86, -.26]].map(q => starIc(L, q[0], q[1], .085));
    const cd = candles(L, -.55, -.27, .5);
    // the flat marker (a triangle pointing down) on the top edge
    const mark = sub(g, 1.6, .47, .06);
    part(mark, tri(.24, .2), DARK, 0, 0, 0).rotation.z = PI; const mm = part(mark, tri(.17, .14), 0xff8a00, 0, -.025, .002); mm.rotation.z = PI; mark.position.y = .47;
    return { g, R, L, sun, rhP, sh, halo, moon, stars, cd, mark };
  }
  // idle motion of the timeline; night = 0 (day) .. 1 (night has begun)
  const tlSet = (T, t, night) => {
    T.sun.rays.rotation.z = t * .4; T.sun.g.position.y = lerp(.08, -.3, night); T.sun.g.scale.setScalar(1 - .25 * night);
    T.moon.g.scale.setScalar(.85 + .15 * night + .03 * Math.sin(t * 2.4));
    T.moon.m.material.color.setHex(0x8a8ab0).lerp(new THREE.Color(0xffec96), night);
    T.stars.forEach((m, i) => m.scale.setScalar(.6 + .4 * night + .14 * Math.sin(t * 3 + i * 2)));
    T.cd.set(t, night);
  };
  const shots = (d, sp, sd, ty) => { ty = ty || 1.37; return cuts([
    [d[0], HH(punch(truck([sp[0][0], ty, -.3], { dur: d[0], dist0: sp[0][1], dist1: sp[0][1] - .15, h0: .65, h1: .55, a0: -5, a1: 4, fov0: 42, fov1: 42 }), [2.5]), sd)],
    [d[1], HH(pushIn([sp[1][0] + .06, ty, -.3], { dur: d[1], dist0: sp[1][1], dist1: sp[1][1] - .2, h0: .85, h1: .7, a0: 5, a1: -3, fov0: 42, fov1: 42 }), sd + 1)],
    [d[2], HH(insert([sp[2][0] - .04, ty, -.3], { dur: d[2], dist0: sp[2][1], dist1: sp[2][1] - .1, h0: .4, h1: .3, a0: -4, a1: 3, fov0: 40, fov1: 40 }), sd + 2)]
  ]); };
  const finish = (Wd, S, occ, fixed) => { Wd.heroes = [S.BT, S.BN]; Wd.center = [0, 0]; Wd.occ = occ; Wd.fixed = fixed; };
  const wob = t => .06 * Math.sin(t * 3), pulse = t => 1 + .025 * Math.sin(t * 3);
  const SP = [[-.05, 5.3], [0, 5.15], [0, 5.05]];
  // a check / cross that is a CHILD of the thing it judges (local position), with its shock ring
  const stamp = (ck, sk, t, t0, host, lp) => {
    ck.set(lp, popE(P(t0, t0 + .7, t)) * (.66 + .04 * Math.sin(t * 4)), wob(t));
    host.updateWorldMatrix(true, false); const w = host.localToWorld(new THREE.Vector3(lp[0], lp[1], lp[2] - .05)); sk.set([w.x, w.y, w.z], P(t0, t0 + .7, t), .7);
  };

  // ---------------------------------------------------------------- 0. HOOK 0-14: close-up on the siddur, pull out to both heroes and the timeline; the marker wanders; "?"
  function hook(dur) {
    const Wd = kWf(); const S = mkBase(Wd, LC + .17, {});
    const T = timeline(Wd, false); T.g.position.y = 2.46;
    const qT = tag(Wd, '?', 'grey', .6);
    Wd.on(t => {
      S.idle(t); T.g.visible = t > 2.9;
      const u = .5 - .5 * Math.cos(t * .7);
      T.mark.position.x = lerp(1.6, -1.6, u); tlSet(T, t, u);
      T.halo.material.opacity = .25 + .2 * Math.sin(t * 3);
      S.faces(t, { talk: t > 2 ? .7 * talkAmt(t, 31) : 0, smile: .1, look: [.6, .5] }, { talk: t > 8 ? .45 * talkAmt(t, 71) : 0, smile: .2, look: [-.6 * Math.sin(t * .7), .5] });
      qT.set([2.9, 2.3, .1], popE(P(3.8, 4.6, t)) * (1 + .09 * Math.sin(t * 4)), .08 * Math.sin(t * 3));
    });
    Wd.mustSee = [{ g: S.ng, name: 'siddur', from: .3, to: 14, minW: .05 }, { g: S.tg, name: 'calendar', from: 3.5, to: 14, minW: .05 }, { g: T.g, name: 'timeline', from: 3.5, to: 14, minW: .3 }];
    finish(Wd, S, [qT.g], [T.g]); Wd.noQ = true;
    Wd.cam = cuts([
      [3, HH(pullOut([-1.45, 1.0, -.3], { dur: 3, dist0: 3.2, dist1: 3.9, h0: .15, h1: .35, a0: -8, a1: 4, fov0: 36, fov1: 40 }), 1)],
      [5, HH(punch(truck([0, 1.28, -.3], { dur: 5, dist0: 6.05, dist1: 5.9, h0: .65, h1: .55, a0: -5, a1: 4, fov0: 42, fov1: 42 }), [1.3]), 2)],
      [6, HH(pullOut([0, 1.28, -.3], { dur: 6, dist0: 5.85, dist1: 6.25, h0: .5, h1: .8, a0: 5, a1: -4, fov0: 42, fov1: 42 }), 3)]
    ]);
    return Wd;
  }

  // ---------------------------------------------------------------- 1. BEAT 14-28: the mincha page with an empty slot; "יעלה" "ויבוא" tries to reach it and stays outside
  function s1(dur) {
    const Wd = kWf(); const S = mkBase(Wd, LC, {});
    const PG = item(Wd, 'page', 0, 1.4), pg = openPage(PG, 0, 0, 2.0, .92, { gap: true });
    const MN = item(Wd, 'plaque mincha', 0, 2.36); pq(MN, 'מנחה', 0, 0, .9);
    const YY = item(Wd, 'tag yaale veyavo', -2.2, 2.2); ghost(YY, 0, 0, .06, 1.2, .46);
    const yy = [pq(YY, 'יעלה', .31, 0, .56), pq(YY, 'ויבוא', -.31, 0, .56)];
    const RC = item(Wd, 'tag rosh chodesh', 2.15, 2.2); ghost(RC, 0, 0, .06, 1.24, .46); pq(RC, 'ראש', .34, 0, .54); pq(RC, 'חודש', -.3, 0, .64);
    const bright = new THREE.Color(0xfff0b0), dim = new THREE.Color(0xbdb8a4);
    Wd.on(t => {
      S.idle(t); popG(PG, t, .3, .012); popG(MN, t, .9, .02); popG(RC, t, 1.6, .015); popG(YY, t, 2.4, 0);
      pg.slot.scale.setScalar(1 + .08 * Math.sin(t * 3.4));
      // three tries: comes near the slot, is pushed back outside
      const tryk = Math.pow(Math.max(0, Math.sin((t - 4) * 1.55)), 2) * P(3.6, 4.4, t);
      YY.position.x = -2.2 + .5 * tryk; YY.position.y = 2.2 - .18 * tryk + .025 * Math.sin(t * 2.6);
      yy.forEach(o => o.f.material.color.copy(bright).lerp(dim, .55 + .45 * sm(P(4, 6, t))));
      S.faces(t, { talk: .8 * talkAmt(t, 31), smile: -.2 - .2 * sm(P(5, 6, t)), look: [t < 2.4 ? .7 : .4, .5] }, { talk: .2 * talkAmt(t, 71), smile: -.1, look: [-.6, .5] });
    });
    Wd.mustSee = [{ g: PG, name: 'mincha page', from: 1.2, to: 14, minW: .22 }, { g: pg.slot, name: 'empty slot', from: 1.5, to: 14, minW: .05 }, { g: MN, name: 'plaque mincha', from: 2.0, to: 14, minW: .06 }, { g: YY, name: 'plaque yaale veyavo', from: 3.4, to: 14, minW: .1 }, { g: RC, name: 'plaque rosh chodesh', from: 2.6, to: 14, minW: .1 }];
    finish(Wd, S, [], [PG, MN, YY, RC]);
    Wd.cam = shots([4.6, 4.7, 4.7], SP, 5, 1.37);
    return Wd;
  }

  // ---------------------------------------------------------------- 2. BEAT 28-42: the marker slides from day to night; sun down, moon and candles light; "ראש חודש" greys, "שבת" lights gold
  function s2(dur) {
    const Wd = kWf(); const S = mkBase(Wd, LC, {});
    const T = timeline(Wd, true);
    const a = new THREE.Color(0xfff0b0), b = new THREE.Color(0xa9a9a9), c = new THREE.Color(0xfff8dc), d = new THREE.Color(0xffcf3a);
    Wd.on(t => {
      S.idle(t); popG(T.g, t, .2, .006);
      const go = sm(P(1.8, 5.2, t));
      T.mark.position.x = lerp(1.6, -1.45, go); T.mark.position.y = .47 + .02 * Math.sin(t * 4);
      tlSet(T, t, sm(P(2.6, 5.4, t)));
      const k = sm(P(4.6, 5.8, t));
      T.rhP.forEach(o => o.f.material.color.copy(a).lerp(b, k));
      T.sh.f.material.color.copy(c).lerp(d, k);
      T.halo.visible = k > .02; T.halo.material.opacity = k * (.6 + .3 * Math.sin(t * 3.4));
      T.sh.g.scale.setScalar(1 + k * (.08 + .04 * Math.sin(t * 3.4)));
      S.faces(t, { talk: .8 * talkAmt(t, 31), smile: .1 - .2 * k, look: [t < 3.5 ? .7 : .2, .6] }, { talk: .35 * talkAmt(t, 71), smile: .2, look: [lerp(.3, -.7, go), .6] });
    });
    Wd.mustSee = [{ g: T.g, name: 'timeline', from: 1.2, to: 14, minW: .34 }, { g: T.sh.g, name: 'plaque shabbat', from: 1.2, to: 14, minW: .06 }];
    finish(Wd, S, [], [T.g]);
    Wd.cam = shots([4.6, 4.7, 4.7], [[-.02, 5.3], [0, 5.15], [0, 5.05]], 9, 1.39);
    return Wd;
  }

  // ---------------------------------------------------------------- 3. BEAT 42-56: two opinions, the same size and the same strength, no mark: RIGHT "ר״י" "אין" "תשלומין", LEFT "הרי״ף" "יש" "תשלומין"
  function s3(dur) {
    const Wd = kWf(); const S = mkBase(Wd, LC, {});
    const op = (x, box1, name, verb) => {
      const g = item(Wd, box1, x, 2.3); ghost(g, 0, 0, .001, 1.9, .96);
      const halo = glowR(g, 2.06, 1.04, 0xffc030);
      part(g, rr(1.98, .99, .1), DARK, 0, 0, -.003); part(g, rr(1.92, .93, .08), CREAM, 0, 0, -.001);
      pq(g, name, -.27, .22, .9, 0xfff0b0, .43);
      pq(g, verb, .0, -.23, .46, 0xffffff, .43); pq(g, 'תשלומין', -.62, -.23, .66, 0xffffff, .43);
      openPage(g, .62, .04, .5, .62, { lines: 4 });
      return { g, halo };
    };
    const R = op(1.1, 'opinion right', 'ר״י', 'אין'), Lf = op(-1.1, 'opinion left', 'הרי״ף', 'יש');
    Wd.on(t => {
      S.idle(t); popG(R.g, t, .3, 0); popG(Lf.g, t, .3, 0);
      const w = Math.sin((t - 2) * PI / 3), on = P(1.6, 2.4, t);
      [[R, Math.max(0, w)], [Lf, Math.max(0, -w)]].forEach(([o, k]) => { o.halo.visible = k * on > .08; o.halo.material.opacity = k * on * .9; o.g.scale.multiplyScalar(1 + .025 * k * on); });
      S.faces(t, { talk: .8 * talkAmt(t, 31), smile: .15, look: [w > 0 ? .7 : .2, .6] }, { talk: .4 * talkAmt(t, 71), smile: .15, look: [w > 0 ? -.2 : -.7, .6] });
    });
    Wd.mustSee = [{ g: R.g, name: 'group ri', from: 1.2, to: 14, minW: .16 }, { g: Lf.g, name: 'group rif', from: 1.2, to: 14, minW: .16 }];
    finish(Wd, S, [], [R.g, Lf.g]);
    Wd.cam = shots([4.6, 4.7, 4.7], [[0, 5.35], [-.04, 5.2], [.04, 5.1]], 13, 1.39);
    return Wd;
  }

  // ---------------------------------------------------------------- 4. BEAT 56-72 (16 s): weekday night: "ערבית" page solid, then a second page "נדבה" slides in from the left and glows softly
  function s4(dur) {
    const Wd = kWf(); const S = mkBase(Wd, LC, {});
    const A = item(Wd, 'page arvit', .72, 2.27); openPage(A, 0, 0, 1.24, .85, { lines: 3, label: 'ערבית' });
    const N = item(Wd, 'page nedava', -.72, 2.27), halo = glowR(N, 1.48, 1.04, 0xffd860); openPage(N, 0, 0, 1.24, .85, { lines: 3, label: 'נדבה' });
    const LC2 = item(Wd, 'tag leil chol', 2.2, 2.42); ghost(LC2, 0, 0, .06, 1.06, .46); pq(LC2, 'ליל', .29, 0, .48); pq(LC2, 'חול', -.27, 0, .52);
    const pair = new THREE.Group(); Wd.add(pair); ghost(pair, 0, 2.27, WZ + .12, 2.76, .9);
    Wd.on(t => {
      S.idle(t); popG(LC2, t, .5, .02); popG(A, t, .9, .012);
      const go = sm(P(2.6, 5.0, t));
      N.visible = t > 2.4; N.position.x = lerp(-2.05, -.72, go); N.position.y = 2.27 + .012 * Math.sin(t * 2.6);
      const k = sm(P(5.0, 6.0, t)); halo.visible = k > .08; halo.material.opacity = k * (.5 + .25 * Math.sin(t * 2.4));
      S.faces(t, { talk: .8 * talkAmt(t, 31), smile: .5, look: [t < 2.6 ? .6 : .1, .6] }, { talk: .25 * talkAmt(t, 71), smile: .4, look: [t < 2.6 ? -.2 : -.7, .6] });
    });
    Wd.mustSee = [{ g: pair, name: 'both pages', from: 5.4, to: 16, minW: .3 }, { g: A, name: 'page arvit', from: 1.6, to: 16, minW: .12 }, { g: N, name: 'page nedava', from: 5.4, to: 16, minW: .12 }, { g: LC2, name: 'plaque leil chol', from: 1.4, to: 16, minW: .09 }];
    finish(Wd, S, [], [A, N, LC2]);
    Wd.cam = shots([5.0, 5.5, 5.5], [[0, 5.35], [-.03, 5.2], [.03, 5.1]], 17, 1.39);
    return Wd;
  }

  // ---------------------------------------------------------------- 5. BEAT 72-86 (bad): on Shabbat night the "נדבה" page meets a closed sliding door and goes back; red cross on its far side
  function doorIc(Wd, x, y) {
    const W = 1.15, H = 1.6, d = item(Wd, 'door', x, y); ghost(d, 0, 0, .001, W, H);
    part(d, rr(W, H, .03), 0x4a2712, 0, 0, 0);
    const pn = sub(d, 0, -.03, .004);
    part(pn, rect(W - .2, H - .14), 0x9c3f28, 0, 0, 0);
    for (const yy of [.33, -.36]) { part(pn, rect(W * .56, H * .34), 0x5e2014, 0, yy, .003); part(pn, rect(W * .46, H * .27), 0xb0523a, 0, yy, .006); }
    part(pn, rr(.26, .085, .02), 0xe0b34a, -.28, -.02, .01); part(pn, rect(.065, .15), 0xb07c14, -.22, -.02, .012);
    return d;
  }
  function s5(dur) {
    const Wd = kWf(); const S = mkBase(Wd, LC, {});
    const SH = item(Wd, 'tag leil shabbat', 2.18, 2.3); ghost(SH, 0, 0, .001, 1.12, .46); pq(SH, 'ליל', .3, 0, .48); pq(SH, 'שבת', -.29, 0, .58);
    const CD = item(Wd, 'candles', 3.17, 2.3), cd = candles(CD, 0, 0, .9);
    const D = doorIc(Wd, .42, 1.68);
    const N = item(Wd, 'page nedava', -1.45, 2.27); openPage(N, 0, 0, 1.2, .85, { lines: 3, label: 'נדבה' });
    const ck = mk3(Wd, 'cross'), sk = shock(Wd, 0xff6666);
    N.add(ck.g);
    Wd.on(t => {
      S.idle(t); popG(SH, t, .4, .02); popG(CD, t, .6, 0); cd.set(t, 1); popG(D, t, .3, 0);
      const inn = sm(P(1.4, 3.0, t)), back = sm(P(3.3, 4.4, t));
      N.visible = t > 1.2;
      N.position.x = lerp(lerp(-2.05, -.83, inn), -1.45, back) + (t > 4.6 ? .02 * Math.sin(t * 2.8) : 0);
      const hit = t > 3.0 && t < 3.6 ? Math.sin((t - 3.0) * 30) * .025 * (1 - (t - 3.0) / .6) : 0;
      D.position.x = .42 + hit;
      stamp(ck, sk, t, 4.2, N, [-1.04, 0, .12]);
      const bad = sm(P(3.0, 3.8, t));
      S.faces(t, { talk: .8 * talkAmt(t, 31), smile: .2 - .8 * bad, surprise: bad * (1 - .6 * P(5, 7, t)), look: [t < 3 ? -.2 : .3, .6] }, { talk: .25 * talkAmt(t, 71), smile: .2 - .8 * bad, surprise: bad * (1 - .6 * P(5, 7, t)), look: [-.7, .6] });
    });
    Wd.mustSee = [{ g: N, name: 'page nedava', from: 2.0, to: 14, minW: .12 }, { g: D, name: 'closed door', from: 1.0, to: 14, minW: .12 }, { g: ck.g, name: 'red cross', from: 4.8, to: 14, minW: .03 }, { g: SH, name: 'plaque leil shabbat', from: 1.2, to: 14, minW: .09 }, { g: CD, name: 'candle flames', from: 1.4, to: 14, minW: .04 }];
    finish(Wd, S, [ck.g], [D, N, SH, CD]);
    Wd.cam = shots([4.6, 4.7, 4.7], [[0, 5.45], [-.03, 5.3], [.03, 5.2]], 21, 1.39);
    return Wd;
  }

  // ---------------------------------------------------------------- 6. BEAT 86-100 (good): one single large page "ערבית" with the candle flames, bright gold; the second page fades out; tile "1"; green check
  function s6(dur) {
    const Wd = kWf(); const S = mkBase(Wd, LC, {});
    const A = item(Wd, 'page arvit', 0, 2.27), halo = glowR(A, 2.06, 1.02, 0xffc030), pg = openPage(A, 0, 0, 1.82, .85, { lines: 3, label: 'ערבית' });
    const second = item(Wd, 'page second', -2.2, 2.2), sec = openPage(second, 0, 0, .95, .72, { lines: 3 });
    const fades = []; second.traverse(o => { if (o.isMesh && o.material.opacity > 0) { o.material.transparent = true; fades.push([o, o.material.opacity]); } });
    const ONE = item(Wd, 'tag one', 1.47, 2.2); pq(ONE, '1', 0, 0, .52, 0xffd860, .56);
    const CD = item(Wd, 'candles', 2.35, 2.23), cd = candles(CD, 0, 0, .95);
    const ck = mk3(Wd, 'check'), sk = shock(Wd, 0x66ff88);
    A.add(ck.g);
    const gold = new THREE.Color(0xffe27a), white = new THREE.Color(0xfdfaf0);
    Wd.on(t => {
      S.idle(t); popG(A, t, .3, .015); popG(CD, t, .8, 0); cd.set(t, 1);
      const gone = sm(P(1.4, 3.2, t));
      second.visible = gone < .99; fades.forEach(([m, o0]) => { m.material.opacity = o0 * (1 - gone); });
      const k = sm(P(2.4, 3.6, t)); pg.pages.forEach(m => m.material.color.copy(white).lerp(gold, k));
      halo.visible = k > .08; halo.material.opacity = k * (.6 + .3 * Math.sin(t * 3.2));
      popG(ONE, t, 3.4, .05);
      stamp(ck, sk, t, 4.0, A, [-1.42, 0, .12]);
      const good = sm(P(4.0, 4.8, t));
      S.faces(t, { talk: .8 * talkAmt(t, 31), smile: .3 + .7 * good, look: [t < 3 ? -.2 : .5, .6] }, { talk: .25 * talkAmt(t, 71), smile: .3 + .7 * good, look: [-.6, .6] });
    });
    Wd.mustSee = [{ g: A, name: 'single page', from: 1.2, to: 14, minW: .2 }, { g: ONE, name: 'tile 1', from: 4.2, to: 14, minW: .04 }, { g: ck.g, name: 'green check', from: 4.6, to: 14, minW: .03 }, { g: CD, name: 'candle flames', from: 1.8, to: 14, minW: .04 }];
    finish(Wd, S, [ck.g], [A, ONE, CD]);
    Wd.cam = shots([4.6, 4.7, 4.7], [[0, 5.3], [-.03, 5.15], [.03, 5.05]], 25, 1.39);
    return Wd;
  }

  // ---------------------------------------------------------------- ANSWER 100-120: both heroes smiling beside the card; small page and candle flames above them; no cross
  function answerBg(dur) {
    const Wd = kWf(); const S = mkBase(Wd, LC + .48, { bx: -3.05, nx: 3.05 });
    const A = item(Wd, 'page arvit', -3.7, 3.0); openPage(A, 0, 0, 1.0, .85, { lines: 3, label: 'ערבית' });
    const CD = item(Wd, 'candles', 3.7, 3.0), cd = candles(CD, 0, 0, 1.0);
    Wd.on(t => {
      S.idle(t); cd.set(t, 1); A.scale.setScalar(1 + .03 * Math.sin(t * 2.6));
      S.faces(t, { talk: .25 * talkAmt(t, 31), smile: 1, look: [.5, 0] }, { talk: .1 * talkAmt(t, 71), smile: .9, look: [-.5, 0] });
    });
    finish(Wd, S, [], [A, CD]); Wd.center = [0, 1.6]; Wd.ansD = 6.4;
    Wd.mustSee = [{ g: S.ng, name: 'siddur', from: 1, to: 19.9, minW: .04 }, { g: S.tg, name: 'calendar', from: 1, to: 19.9, minW: .05 }, { g: A, name: 'small page', from: 1.5, to: 19.9, minW: .05 }, { g: CD, name: 'candle flames', from: 1.5, to: 19.9, minW: .03 }];
    Wd.camAns = cuts([[20, HH(crane([0, 1.8, .4], { dur: 20, dist0: 7.0, dist1: 6.85, h0: 0, h1: .3, a0: 2, a1: -2, fov0: 42, fov1: 42, ease: 'out' }), 25)]]);
    return Wd;
  }

  return { hook, scenes: [s1, s2, s3, s4, s5, s6], answer: answerBg };
};

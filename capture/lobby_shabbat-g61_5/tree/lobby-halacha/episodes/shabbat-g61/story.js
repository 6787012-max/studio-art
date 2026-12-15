// shabbat-g61 story (15/12/2026) - empty inverted vessel on an electric hotplate (section C of storyboards_v43.md). Objects only, no human figures.
// Built from shabbat-g60 (frame-fit block, tags, faces, camera helpers). Heroes: the grey EMPTY POT and the red FULL POT, side by side on the counter.
// Props without faces: the flat electric HOTPLATE (right) and a gas burner with a flat TIN COVER over a small blue flame (left).
window.STORY = function (K) {
  const { THREE, box, cyl, ball, mkWorld, cuts, pullOut, truck, crane, insert, handheld, punch, pushIn, face, talkAmt,
          mark3d, shock, popE, ease, prog, lerp, texPlane, bill, fitText, FONT, glowAt, arcPt } = K;
  const PI = Math.PI, sm = ease.sm, P = (a, b, t) => prog(t, a, b);
  const HH = (c, sd) => handheld(c, .03, sd);
  const cl = (x, a, b) => Math.min(b, Math.max(a, x));
  const WZ = -1.87, WP = -1.885;                     // wall plates: texts just in front of the wall (face at -1.9); backing plates 0.015 in front, wall material, no outline
  const WALLC = 0xf1dcb8;
  const RED = 0xd42a2a, GRN = 0x3f9a4a, GOLD = 0xffd060, BLU = 0x2f6ad0, GREY = 0x9a9a9a;
  const SILV = 0xe8ecf2, BLK = 0x222222, WOOD = 0xb07d48, WHITE = 0xfbfbfb, ORG = 0xe8802a, TIN = 0xc6ccd6, POTG = 0xa9adb5, POTR = 0xc2452f;
  const INK = '#1f2a44';
  const ST = { gold: ['#fff4c2', '#7a5a00', '#d9a63a'], green: ['#f6fff2', '#1f6a2a', '#3f9a4a'], blue: ['#d9eaff', '#14408f', '#2f6ad0'],
               orange: ['#ffe4c4', '#8a3a00', '#e07a20'], grey: ['#ececec', '#4a4a4a', '#9a9a9a'] };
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
  // a mark (cross / check) fitted into the frame; returns the fitted position
  function markSet(Wd, ck, pos, s, wob) {
    if (s <= .01 || !Wd.camObj) { ck.set(pos, s, wob); return { p: pos, s }; }
    const r = placeFit(Wd, pos, .62, .62, s, .3, .4, .26); ck.set(r.p, r.s, wob); return r;
  }
  // world point below a fitted object on screen (dy in world units at its depth), along the camera's up axis
  function belowOf(Wd, p, dy) { _v.set(0, 1, 0).applyQuaternion(Wd.camObj.quaternion); return [p[0] - _v.x * dy, p[1] - _v.y * dy, p[2] - _v.z * dy]; }
  // ---------------------------------------------------------------- world: a warm room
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
  // two words = two text planes (one canvas per word), placed as one block, right-to-left (w1 on the right)
  const tag2 = (Wd, w1, w2, style) => {
    const ww = .5, hh = .36, a = bb(Wd, ww, hh, drawTag(w1, ST[style]), 360), b = bb(Wd, ww, hh, drawTag(w2, ST[style]), 360);
    return { a, b, set(pos, sc) {
      if (!Wd.camObj || sc <= .01) { a.set(pos, 0); b.set(pos, 0); return; }
      const r = placeFit(Wd, pos, ww * 2 + .03, hh, sc, .6, .3, 0), rt = new THREE.Vector3(1, 0, 0).applyQuaternion(Wd.camObj.quaternion).multiplyScalar((ww + .03) / 2 * r.s);
      a.set([r.p[0] + rt.x, r.p[1] + rt.y, r.p[2] + rt.z], r.s); b.set([r.p[0] - rt.x, r.p[1] - rt.y, r.p[2] - rt.z], r.s);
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
  const card = (g, w, h, x, y) => { part(g, rect(w, h), 0x2b2b33, x, y, 0); part(g, rect(w - .07, h - .07), 0xffffff, x, y, .004); };

  // ---------------------------------------------------------------- props
  const PS = .85, HPX = 2.5, BX = -2.5, HZ0 = -.3, HS = 1.0, BS = .9;   // pot scale, hotplate x, burner x, counter z, hotplate / burner scale
  const HT = .46 * HS;                                                   // top of the hotplate slab = where an inverted pot rests
  // the set: wall, counter, Shabbat sign, hero EMPTY POT (grey, can be inverted), hero FULL POT (red, lid, steam), flat HOTPLATE (right), burner + flat TIN COVER + blue flame (left)
  // options: ex, fx pot x; inv 1 = the empty pot starts inverted; on 1 = the empty pot rests on the hotplate; hx, bx, hs, bs, sx, sy
  function mkBase(Wd, L, o) {
    o = o || {}; L = L || 0;
    const add = (m, p) => { m.position.set(p[0], p[1], p[2]); Wd.add(m); return m; };
    add(box(14, 6, .3, WALLC), [0, 3, -2.05]);
    add(box(14, .12, 6, 0x9a6a3a), [0, -.06, .5]);
    if (L > 0) add(box(7.4, L, 1.5, WOOD), [0, L / 2, HZ0 - .1]);
    const sign = texPlane(.62, .24, drawText('שבת', INK), { cw: 320 }); sign.position.set(o.sx === undefined ? -2.3 : o.sx, L + (o.sy === undefined ? 1.15 : o.sy), WZ + .03); Wd.add(sign);
    // hero 1: EMPTY POT - grey, open top (dark inside), two side handles; inner group flips around z, face stays on the outer group (side of the pot)
    const hx = o.hx === undefined ? HPX : o.hx, hs = o.hs || HS, ht = .46 * hs;
    const EP = new THREE.Group(); EP.position.set(o.on ? hx : (o.ex === undefined ? 1.1 : o.ex), L + (o.on ? ht : 0), HZ0); EP.scale.setScalar(PS); Wd.add(EP);
    const EPi = new THREE.Group(); EPi.position.y = .2; EP.add(EPi);
    EPi.add(cyl(.46, .44, .4, POTG, { pos: [0, 0, 0] }));
    EPi.add(cyl(.49, .49, .05, 0xc9cdd4, { pos: [0, .19, 0] }));
    EPi.add(cyl(.42, .42, .012, 0x2f3238, { pos: [0, .206, 0], ink: false }));
    EPi.add(cyl(.3, .3, .012, 0x82868e, { pos: [0, -.206, 0], ink: false }));
    for (const sx of [-1, 1]) { EPi.add(box(.16, .05, .09, BLK, { pos: [sx * .55, .12, 0] })); EPi.add(box(.05, .29, .09, BLK, { pos: [sx * .62, 0, 0] })); EPi.add(box(.16, .05, .09, BLK, { pos: [sx * .55, -.12, 0] })); }
    ghost(EP, 0, .2, .5, .9, .3);   // first plane of the pot = what the checks measure (before the face)
    const epF = face(Wd, { w: .42, parent: EP, pos: [0, .2, .465], seed: 61 });
    const setInv = k => { EPi.rotation.z = PI * k; };
    setInv(o.inv ? 1 : 0);
    // hero 2: FULL POT - red, flat lid with knob, side handles, a little steam
    const FP = new THREE.Group(); FP.position.set(o.fx === undefined ? -.5 : o.fx, L, HZ0); FP.scale.setScalar(PS); Wd.add(FP);
    FP.add(cyl(.46, .44, .4, POTR, { pos: [0, .2, 0] }));
    FP.add(cyl(.49, .49, .05, 0x8a2a1c, { pos: [0, .42, 0] }));
    FP.add(cyl(.47, .47, .05, 0x9fa6b2, { pos: [0, .47, 0] }));
    FP.add(box(.26, .05, .07, BLK, { pos: [0, .53, 0] })); for (const dx of [-.11, .11]) FP.add(box(.05, .07, .06, BLK, { pos: [dx, .5, 0] }));
    for (const sx of [-1, 1]) { FP.add(box(.16, .05, .09, BLK, { pos: [sx * .55, .34, 0] })); FP.add(box(.05, .16, .09, BLK, { pos: [sx * .62, .27, 0] })); FP.add(box(.16, .05, .09, BLK, { pos: [sx * .55, .2, 0] })); }
    ghost(FP, 0, .22, .5, .9, .3);
    const fpF = face(Wd, { w: .42, parent: FP, pos: [0, .22, .465], seed: 62 });
    const steam = [-.2, 0, .2].map((dx, i) => { const m = tr(part(FP, rect(.035, .2), 0xffffff, dx, .85, -.1)); m.material.opacity = .0; return m; });
    // prop: flat electric hotplate (no face) at the right
    const HPL = new THREE.Group(); HPL.position.set(hx, L, HZ0); HPL.scale.setScalar(hs); Wd.add(HPL);
    for (const dx of [-.44, .44]) HPL.add(box(.12, .06, .5, BLK, { pos: [dx, .03, 0] }));
    HPL.add(box(1.05, .36, .62, SILV, { pos: [0, .24, 0] }));
    HPL.add(box(.94, .035, .52, 0x33363e, { pos: [0, .438, 0] }));
    const coil = [-.17, -.06, .06, .17].map(z => { const m = box(.8, .016, .04, 0x7a2a2a, { pos: [0, .462, z], ink: false }); HPL.add(m); return m; });
    HPL.add(box(.09, .09, .03, BLK, { pos: [.41, .22, .325] })); HPL.add(box(.02, .06, .01, RED, { pos: [.41, .24, .345], ink: false }));
    ghost(HPL, 0, .2, .34, 1.0, .3);
    const GL = new THREE.Group(); GL.position.set(hx, L + .52 * hs, HZ0); Wd.add(GL); const gl = glowAt(GL, 1.1 * hs, 0xff4a2a, .01);
    // prop: gas burner, four posts, a flat TIN COVER (thin sheet) and a small blue flame under it (no face)
    const bs = o.bs || BS;
    const BU = new THREE.Group(); BU.position.set(o.bx === undefined ? BX : o.bx, L, HZ0); BU.scale.setScalar(bs); Wd.add(BU);
    BU.add(box(.9, .07, .7, 0x3a3a42, { pos: [0, .035, 0] }));                 // low flat burner on the counter
    BU.add(cyl(.3, .3, .05, 0x1a1a1a, { pos: [0, .095, 0] }));                 // burner ring
    BU.add(box(1.2, .03, .9, TIN, { pos: [0, .135, 0] }));                      // the thin tin sheet lies flat directly on the ring, wider than the burner
    for (const sz of [-1, 1]) { const m = box(1.2, .045, .03, 0x9aa1ad, { pos: [0, .1, sz * .45] }); m.rotation.x = sz * .45; BU.add(m); }
    for (const sx of [-1, 1]) { const m = box(.03, .045, .9, 0x9aa1ad, { pos: [sx * .6, .1, 0] }); m.rotation.z = -sx * .45; BU.add(m); }
    const flames = [[-.42, .5], [-.21, .5], [0, .5], [.21, .5], [.42, .5], [.66, .18], [.66, -.18], [-.66, .18], [-.66, -.18]].map(([x, z]) => { const m = cyl(0, .06, .16, 0x3a8cff, { pos: [x, .09, z], ink: false }); BU.add(m); return m; });
    const flIn = [];
    ghost(BU, 0, .12, .5, 1.2, .2);
    const BG = new THREE.Group(); BG.position.set(BU.position.x, L + .12 * bs, HZ0 + .45); Wd.add(BG); const bgl = glowAt(BG, .8 * bs, 0x4a9cff, .3);
    const S = { sign, EP, FP, HPL, BU, epF, fpF, L, ht, setInv, hx, bx: BU.position.x };
    S.heat = (t, k) => { coil.forEach((m, i) => m.material.color.set(0x7a2a2a).lerp(new THREE.Color(0xff5a1a), cl(k * (.8 + .2 * Math.sin(t * 5 + i)), 0, 1))); gl.material.opacity = .01 + .5 * k * (.85 + .15 * Math.sin(t * 4)); };
    S.flame = t => { flames.forEach((m, i) => { m.scale.set(1 + .1 * Math.sin(t * 11 + i), 1 + .18 * Math.sin(t * 13 + i * 1.7) + .08 * Math.sin(t * 23 + i), 1); }); flIn.forEach((m, i) => m.scale.y = 1 + .2 * Math.sin(t * 15 + i * 2)); bgl.material.opacity = .22 + .08 * Math.sin(t * 9); };
    S.steam = (t, k) => steam.forEach((m, i) => { const u = (t * .45 + i * .33) % 1; m.position.y = .78 + u * .3; m.position.x = (i - 1) * .2 + .03 * Math.sin(t * 4 + i); m.material.opacity = k * .55 * Math.sin(u * PI); });
    S.faces = (t, a, b) => { epF.set(t, a); fpF.set(t, b); };
    S.flame(0);
    return S;
  }
  // ---------------------------------------------------------------- flat icons for wall plates
  function potIcon(par, x, y, sc, col, inv) {
    const g = new THREE.Group(); g.position.set(x, y, .008); g.scale.setScalar(sc); par.add(g);
    for (const sx of [-1, 1]) part(g, rr(.2, .09, .03), 0x2b2b33, sx * .32, .03, 0);
    part(g, rr(.6, .36, .05), 0x2b2b33, 0, 0, .001); part(g, rr(.54, .3, .04), col, 0, 0, .003);
    if (!inv) part(g, rect(.5, .05), 0x3a3a44, 0, .13, .006);
    else { part(g, rect(.54, .035), 0x6e7078, 0, -.13, .006); part(g, rect(.3, .025), 0x6e7078, 0, .09, .006); }
    return g;
  }
  function flameIcon(par, x, y, sc) {
    const g = new THREE.Group(); g.position.set(x, y, .008); g.scale.setScalar(sc); par.add(g);
    part(g, circ(.1), 0x2b2b33, 0, 0, 0); part(g, tri(.2, .3), 0x2b2b33, 0, .02, 0);
    part(g, circ(.085), ORG, 0, 0, .003); part(g, tri(.17, .26), ORG, 0, .02, .003);
    part(g, circ(.045), 0xffe27a, 0, -.01, .006); part(g, tri(.09, .14), 0xffe27a, 0, .0, .006);
    return g;
  }
  function slabIcon(par, x, y, sc) {
    const g = new THREE.Group(); g.position.set(x, y, .008); g.scale.setScalar(sc); par.add(g);
    part(g, rect(.82, .16), 0x2b2b33, 0, 0, 0); part(g, rect(.76, .1), 0x9aa3b0, 0, 0, .003); part(g, rect(.7, .05), 0x33363e, 0, .06, .006);
    part(g, rect(.1, .06), 0x2b2b33, -.32, -.1, 0); part(g, rect(.1, .06), 0x2b2b33, .32, -.1, 0);
    const coils = [-.2, 0, .2].map(cx => part(g, rect(.14, .018), 0x7a2a2a, cx, .06, .01));
    return { g, coils };
  }
  // bubbles rising from (x, y): outline + light fill, loop
  function bubbles(par, x, y, w) {
    const bs = [0, 1, 2, 3].map(i => { const g = new THREE.Group(); g.position.set(x, y, .012); par.add(g); part(g, circ(.05), 0x2b2b33, 0, 0, 0); part(g, circ(.037), 0xcfe8ff, 0, 0, .002); return g; });
    return (t, k) => bs.forEach((g, i) => { const u = (t * .7 + i * .27) % 1; g.visible = k > .02; g.position.set(x + (i - 1.5) * w / 4 + .03 * Math.sin(t * 5 + i), y + u * .3, .012); g.scale.setScalar(k * (1 - .45 * u)); });
  }
  function flicker(g, t, ph) { g.scale.set(1 + .06 * Math.sin(t * 11 + ph), 1 + .12 * Math.sin(t * 13 + ph * 2), 1); }
  // curved dotted arrow over the pot (right to left, over the top): 10 opaque dots scaled x1.9 and a head about .5 long; k 0..1 = how much is drawn
  function mkFlipArrow(Wd, cx, cy, z, r) {
    const g = new THREE.Group(); g.position.set(cx, cy, z); Wd.add(g);
    const N = 10, dots = [];
    for (let i = 0; i < N; i++) { const a = (i + .3) / N * PI * .86; const d = part(g, circ(.05), BLU, r * Math.cos(a), r * Math.sin(a), 0); d.scale.setScalar(1.9); dots.push(d); }
    const ae = PI * .86 + .12, hd = part(g, tri(.4, .5), BLU, r * Math.cos(ae), r * Math.sin(ae), 0); hd.rotation.z = ae;
    const upd = (t, k) => { dots.forEach((d, i) => { d.visible = k * N > i + .2; d.scale.setScalar(1.9 * (1 + .12 * Math.sin(t * 8 - i))); }); hd.visible = k > .98; hd.scale.setScalar(1 + .1 * Math.sin(t * 8)); };
    upd(0, 0);
    return { g, upd };
  }
  // wall diagram (beat 3): right = weekday calendar page "חול", left = pot over a flame with bubbles (cooking)
  function mkWeek(Wd, x, y, s) {
    const g = wallG(Wd, x, y, s, 2.2, 1.15);
    card(g, .92, 1.0, .55, 0); card(g, .92, 1.0, -.55, 0);
    part(g, rect(.84, .22), RED, .55, .36, .008);
    for (const dx of [-.22, .22]) part(g, rect(.05, .12), 0x2b2b33, .55 + dx, .46, .012);
    const t1 = texPlane(.6, .3, drawText('חול', INK), { cw: 320 }); t1.position.set(.55, -.0, .012); g.add(t1);
    for (let i = 0; i < 4; i++) part(g, rect(.14, .08), 0xd8dde6, .55 - .27 + i * .18, -.32, .008);
    const fl = flameIcon(g, -.55, -.33, 1.0), pot = potIcon(g, -.55, -.04, 1.0, POTR, false), bub = bubbles(g, -.55, .22, .4);
    ghost(g, 0, 0, .03, 2.2, 1.1);
    const upd = (t, k, cook) => { flicker(fl, t, 1); bub(t, cook); pot.position.y = -.04 + .012 * Math.sin(t * 9) * cook; t1.scale.setScalar(.9 + .1 * Math.sin(t * 3)); };
    upd(0, 0, 0);
    return { g, upd };
  }
  // wall diagram (beat 4): two halves of the SAME size - right = flame + bubbling pot "בישול", left = hotplate slab + pot + soft warm waves "חימום"
  function mkHalves(Wd, x, y, s) {
    const g = wallG(Wd, x, y, s, 2.4, 1.2);
    card(g, 1.0, 1.0, .62, 0); card(g, 1.0, 1.0, -.62, 0);
    const l1 = texPlane(.7, .26, drawText('בישול', '#8a3a00'), { cw: 320 }); l1.position.set(.62, .36, .012); g.add(l1);
    const l2 = texPlane(.7, .26, drawText('חימום', '#8a3a00'), { cw: 320 }); l2.position.set(-.62, .36, .012); g.add(l2);
    const fl = flameIcon(g, .62, -.34, 1.0), pot1 = potIcon(g, .62, -.07, .9, POTR, false), bub = bubbles(g, .62, .13, .4);
    const sl = slabIcon(g, -.62, -.34, .95), pot2 = potIcon(g, -.62, -.12, .9, POTR, false);
    const waves = [-.2, 0, .2].map((dx, i) => [0, 1, 2].map(j => { const m = tr(part(g, circ(.022), ORG, -.62 + dx, .06, .014)); return m; }));
    ghost(g, 0, 0, .03, 2.4, 1.15);
    const upd = (t, k, heat) => {
      flicker(fl, t, 2); bub(t, k); pot1.position.y = -.07 + .01 * Math.sin(t * 10) * k;
      sl.coils.forEach((m, i) => m.material.color.set(0x7a2a2a).lerp(new THREE.Color(0xff5a1a), cl(heat * (.8 + .2 * Math.sin(t * 5 + i)), 0, 1)));
      waves.forEach((col, i) => col.forEach((m, j) => { const u = (t * .5 + i * .31 + j * .33) % 1; m.position.y = .0 + u * .22; m.position.x = -.62 + (i - 1) * .2 + .03 * Math.sin(u * 9 + i); m.material.opacity = heat * .8 * Math.sin(u * PI); }));
    };
    upd(0, 0, 0);
    return { g, upd };
  }
  // wall diagram (beat 6): FLAT - a pot icon with food (steam lines) on a tin-cover icon over a flame, and a smaller inverted pot icon drawn above it
  function mkFood(Wd, x, y, s) {
    const g = wallG(Wd, x, y, s, 2.0, 1.3);
    card(g, 1.7, 1.15, 0, 0);
    const fl = flameIcon(g, 0, -.45, .9);
    part(g, rect(.96, .06), 0x2b2b33, 0, -.275, .008); part(g, rect(.9, .035), TIN, 0, -.275, .011);
    for (const sx of [-1, 1]) part(g, rect(.05, .1), 0x2b2b33, sx * .38, -.34, .008);
    const pot = potIcon(g, 0, -.1, .85, POTR, false);
    const st = [-.12, 0, .12].map(dx => { const m = tr(part(g, rect(.03, .14), 0xb8bec9, dx, .19, .014)); return m; });
    const inv = potIcon(g, 0, .4, .8, POTG, true);
    ghost(g, 0, 0, .03, 2.0, 1.25);
    const upd = (t, k) => { flicker(fl, t, 3); st.forEach((m, i) => { const u = (t * .6 + i * .3) % 1; m.position.y = .13 + u * .05; m.rotation.z = .25 * Math.sin(t * 6 + i); m.material.opacity = k * .9 * Math.sin(u * PI); }); inv.position.y = .4 + .015 * Math.sin(t * 3) * k; };
    upd(0, 0);
    return { g, upd };
  }
  // flat dotted arrow lying on the counter (x0 -> x1 along +x at depth z): 9 opaque dots scaled x1.9 and a head .5 long; k 0..1 drawn
  function mkFloorArrow(Wd, x0, x1, z) {
    const g = new THREE.Group(); g.position.set(0, .02, z); g.rotation.x = -PI / 2; Wd.add(g);
    const N = 9, dots = [], len = x1 - x0 - .55;
    for (let i = 0; i < N; i++) { const d = part(g, circ(.05), BLU, x0 + len * i / (N - 1), 0, 0); d.scale.setScalar(1.9); dots.push(d); }
    const hd = part(g, tri(.5, .5), BLU, x1 - .5, 0, 0); hd.rotation.z = -PI / 2;
    const upd = (t, k) => { dots.forEach((d, i) => { d.visible = k * N > i + .2; d.scale.setScalar(1.9 * (1 + .15 * Math.sin(t * 7 - i * .8))); }); hd.visible = k > .98; hd.scale.setScalar(1 + .1 * Math.sin(t * 7)); };
    upd(0, 0);
    return { g, upd };
  }
  // wall diagram (beat 2): FLAT - hotplate icon with a small inverted pot icon resting on it
  function mkOnPlate(Wd, x, y, s) {
    const g = wallG(Wd, x, y, s, 1.8, 1.0);
    card(g, 1.65, .88, 0, 0);
    const sl = slabIcon(g, 0, -.25, 1.5), pot = potIcon(g, 0, .05, 1.0, POTG, true);
    ghost(g, 0, 0, .03, 1.8, .95);
    const upd = (t, e, heat) => { pot.position.y = .05 + .55 * (1 - e); sl.coils.forEach((m, i) => m.material.color.set(0x7a2a2a).lerp(new THREE.Color(0xff5a1a), cl(heat * (.8 + .2 * Math.sin(t * 5 + i)), 0, 1))); };
    upd(0, 0, 0);
    return { g, upd };
  }
  // wall plate (answer): hotplate slab with an inverted pot icon on it
  function mkAnsPlate(Wd, x, y, s) {
    const g = wallG(Wd, x, y, s, 1.6, 1.0);
    card(g, 1.45, .88, 0, 0);
    const sl = slabIcon(g, 0, -.28, 1.2), pot = potIcon(g, 0, .0, 1.0, POTG, true);
    ghost(g, 0, 0, .03, 1.6, .95);
    const upd = t => { sl.coils.forEach((m, i) => m.material.color.set(0x7a2a2a).lerp(new THREE.Color(0xff5a1a), .5 + .3 * Math.sin(t * 4 + i))); pot.position.y = .005 * Math.sin(t * 3); };
    upd(0);
    return { g, upd };
  }
  // a road barrier standing at x; drop(k) lets it fall onto the counter (never on a pot)
  function mkBarrier(Wd, L, x) {
    const g = new THREE.Group(); g.position.set(x, L, HZ0 + .12); g.visible = false; Wd.add(g);
    for (const dx of [-.2, .2]) { g.add(box(.055, .66, .055, BLK, { pos: [dx, .33, 0] })); g.add(box(.1, .05, .24, BLK, { pos: [dx, .025, 0] })); }
    for (const y of [.58, .36]) for (let i = 0; i < 5; i++) g.add(box(.092, .12, .06, i % 2 ? WHITE : RED, { pos: [-.184 + .092 * i, y, .05] }));
    ghost(g, 0, .42, .1, .5, .52);
    const drop = k => { g.visible = k > 0; const f = Math.min(1, k / .75), b = k > .75 && k < 1 ? .07 * Math.sin((k - .75) / .25 * PI) : 0; g.position.y = L + 1.1 * (1 - f * f) + b; };
    return { g, drop };
  }
  // camera: three shots (wide truck, medium push, close insert) summing to the beat; sp = [[tx, dist], [tx, dist], [tx, dist]]
  const shots = (d, sp, sd, ty) => { ty = ty || .36; return cuts([
    [d[0], HH(punch(truck([sp[0][0], ty, -.3], { dur: d[0], dist0: sp[0][1], dist1: sp[0][1] - .15, h0: .65, h1: .55, a0: -5, a1: 4, fov0: 42, fov1: 42 }), [2.5]), sd)],
    [d[1], HH(pushIn([sp[1][0] + .06, ty, -.3], { dur: d[1], dist0: sp[1][1], dist1: sp[1][1] - .25, h0: .85, h1: .7, a0: 5, a1: -3, fov0: 42, fov1: 42 }), sd + 1)],
    [d[2], HH(insert([sp[2][0] - .04, ty, -.3], { dur: d[2], dist0: sp[2][1], dist1: sp[2][1] - .12, h0: .4, h1: .3, a0: -4, a1: 3, fov0: 40, fov1: 40 }), sd + 2)]
  ]); };
  const finish = (Wd, S, occ, fixed) => { Wd.heroes = [S.EP, S.FP]; Wd.center = [0, 0]; Wd.occ = occ; Wd.fixed = [S.sign].concat(fixed); };

  // ---------------------------------------------------------------- 0. HOOK 0-14: close on the empty pot flipping upside down, pull out to both pots, the hotplate and the tin cover; "?"
  function hook(dur) {
    const Wd = kWf(); const S = mkBase(Wd, 0); const AR = mkFlipArrow(Wd, 1.1, .5, HZ0 - .05, .75);
    const qT = tag(Wd, '?', 'grey', .6);
    Wd.on(t => {
      const k = sm(P(.7, 2.5, t)); S.setInv(k); S.EP.position.y = .32 * Math.sin(PI * k); S.EP.rotation.z = 0;
      AR.upd(t, sm(P(.3, 2.2, t))); AR.g.visible = t < 6;
      S.heat(t, .12 + .06 * Math.sin(t * 2)); S.flame(t); S.steam(t, 1);
      S.sign.visible = t > 2.9;
      S.faces(t, { talk: t > 2 ? .7 * talkAmt(t, 61) : 0, smile: .1, look: [.5, .2], surprise: k > .1 && k < .9 ? .8 : 0 }, { talk: t > 8 ? .45 * talkAmt(t, 17) : 0, smile: .2, look: [.8, .1] });
      qT.set([0, 1.4, .1], popE(P(3.5, 4.3, t)) * (1 + .09 * Math.sin(t * 4)), .08 * Math.sin(t * 3));
    });
    Wd.mustSee = [{ g: S.EP, name: 'empty pot', from: .3, to: 14, minW: .08 }, { g: S.FP, name: 'full pot', from: 3.5, to: 14, minW: .08 }, { g: S.HPL, name: 'hotplate', from: 4, to: 14, minW: .08 }, { g: S.BU, name: 'tin cover burner', from: 4, to: 14, minW: .08 }];
    finish(Wd, S, [qT.g], [AR.g]); Wd.qPos = [0, -.3]; Wd.qSize = .8;
    Wd.cam = cuts([
      [3, HH(pullOut([0, .25, -.1], { dur: 3, dist0: 3.0, dist1: 3.9, h0: .15, h1: .35, a0: -8, a1: 4, fov0: 36, fov1: 40 }), 1)],
      [5, HH(punch(truck([-.05, .36, -.3], { dur: 5, dist0: 6.3, dist1: 6.1, h0: .65, h1: .55, a0: -5, a1: 4, fov0: 42, fov1: 42 }), [1.3]), 2)],
      [6, HH(pullOut([-.1, .36, -.3], { dur: 6, dist0: 5.8, dist1: 6.4, h0: .5, h1: .9, a0: 5, a1: -4, fov0: 42, fov1: 42 }), 3)]
    ]);
    return Wd;
  }

  // ---------------------------------------------------------------- 1. BEAT 14-28: the empty pot flips upside down beside the hotplate, a curved arrow shows the flip; tags "ריק" "הפוך"
  function s1(dur) {
    const Wd = kWf(); const S = mkBase(Wd, 0); const AR = mkFlipArrow(Wd, 1.1, .5, HZ0 - .05, .75);
    const tN = tag2(Wd, 'ריק', 'הפוך', 'blue');
    Wd.on(t => {
      const k = sm(P(.8, 2.2, t)); S.setInv(k); S.EP.position.y = .32 * Math.sin(PI * k);
      AR.upd(t, sm(P(.3, 1.8, t)));
      S.heat(t, .1 + .05 * Math.sin(t * 2)); S.flame(t); S.steam(t, 1);
      tN.set([1.3, 1.5, .1], popE(P(4.2, 5.0, t)) * (1 + .04 * Math.sin(t * 3)));
      S.faces(t, { talk: .8 * talkAmt(t, 61), smile: .2, look: [.4, .3], surprise: k > .1 && k < .9 ? .8 : 0 }, { talk: .15 * talkAmt(t, 17), smile: .3, look: [.6, .3] });
    });
    Wd.mustSee = [{ g: S.EP, name: 'inverted pot', from: 3.2, to: 14, minW: .1 }, { g: S.HPL, name: 'hotplate', from: 1, to: 14, minW: .1 }];
    finish(Wd, S, [tN.a.g, tN.b.g], [AR.g]);
    Wd.cam = shots([4.6, 4.7, 4.7], [[.6, 5.6], [.65, 5.2], [.7, 5.0]], 5);
    return Wd;
  }

  // ---------------------------------------------------------------- 2. BEAT 28-42 (good): the inverted empty pot stands BESIDE the hotplate; a flat dotted arrow on the counter points to the hotplate; a flat wall diagram shows the pot icon resting on the hotplate icon; the real hotplate glows; green check; tags "פלטה" "מותר"
  function s2(dur) {
    const Wd = kWf(); const S = mkBase(Wd, 0, { inv: 1, sx: -.5, sy: 1.25 }); const PL = mkOnPlate(Wd, .55, 1.3, .8); const FA = mkFloorArrow(Wd, .5, 2.1, HZ0 + .8);
    const ck = mark3d(Wd, 'check', .5), sk = shock(Wd, 0x66ff88), tN = tag2(Wd, 'פלטה', 'מותר', 'green');
    Wd.on(t => {
      const e = sm(P(.8, 2.4, t)); PL.upd(t, e, sm(P(2.6, 4.2, t))); PL.g.scale.setScalar(.8 * (.75 + .25 * popE(P(.2, 1.1, t))));
      FA.upd(t, sm(P(.6, 2.4, t)));
      S.EP.rotation.z = .03 * Math.sin(t * 5) * (e > .05 ? 1 : 0);
      S.heat(t, sm(P(2.6, 4.5, t)) * .5); S.flame(t); S.steam(t, 1);
      const cr = markSet(Wd, ck, [1.6, 1.3, .1], popE(P(2.9, 3.6, t)) * (.75 + .05 * Math.sin(t * 4)), .06 * Math.sin(t * 3));
      sk.set([cr.p[0], cr.p[1], cr.p[2] - .2], P(2.9, 3.6, t), 1.0);
      tN.set([1.3, 1.5, .1], popE(P(4.0, 4.8, t)) * (1 + .04 * Math.sin(t * 3)));
      const good = sm(P(2.8, 3.6, t));
      S.faces(t, { talk: .7 * talkAmt(t, 61), smile: .2 + .8 * good, look: [.7, .1] }, { talk: .25 * talkAmt(t, 17), smile: .3 + .5 * good, look: [.6, .2] });
    });
    Wd.mustSee = [{ g: PL.g, name: 'pot on hotplate diagram', from: 1.2, to: 14, minW: .12 }, { g: S.HPL, name: 'hotplate', from: 1, to: 14, minW: .1 }];
    finish(Wd, S, [tN.a.g, tN.b.g, ck.g], [PL.g]);
    Wd.cam = shots([4.6, 4.7, 4.7], [[.7, 5.6], [.8, 5.3], [.9, 5.1]], 9);
    return Wd;
  }

  // ---------------------------------------------------------------- 3. BEAT 42-56: wall plate - weekday calendar "חול" beside a pot over a flame with bubbles (cooking); tags "רגילים" "לבשל"
  function s3(dur) {
    const Wd = kWf(); const S = mkBase(Wd, 0, { inv: 1 }); const W = mkWeek(Wd, -.15, 1.3, .8);
    const tN = tag2(Wd, 'רגילים', 'לבשל', 'orange');
    Wd.on(t => {
      W.upd(t, 1, sm(P(1.8, 3.4, t))); W.g.scale.setScalar(.8 * (.75 + .25 * popE(P(.2, 1.1, t))));
      S.heat(t, 0); S.flame(t); S.steam(t, 1);
      tN.set([1.4, 1.5, .1], popE(P(4.6, 5.4, t)) * (1 + .04 * Math.sin(t * 3)));
      S.faces(t, { talk: .3 * talkAmt(t, 61), smile: .2, look: [-.5, .6] }, { talk: .8 * talkAmt(t, 17), smile: .3, look: [-.4, .6] });
    });
    Wd.mustSee = [{ g: W.g, name: 'weekday cooking plate', from: 1.2, to: 14, minW: .14 }];
    finish(Wd, S, [tN.a.g, tN.b.g], [W.g]);
    Wd.cam = shots([4.6, 4.7, 4.7], [[.4, 5.8], [.3, 5.5], [.2, 5.5]], 13);
    return Wd;
  }

  // ---------------------------------------------------------------- 4. BEAT 56-72 (16 s): split plate, two halves of the same size: flame + bubbling pot "בישול" | hotplate + warm waves "חימום"; the real hotplate glows softly; tags "לא" "רגילים"
  function s4(dur) {
    const Wd = kWf(); const S = mkBase(Wd, 0, { inv: 1 }); const H = mkHalves(Wd, -.15, 1.3, .8);
    const tN = tag2(Wd, 'לא', 'רגילים', 'orange');
    Wd.on(t => {
      const heat = sm(P(1.5, 4, t));
      H.upd(t, sm(P(1.2, 2.6, t)), heat); H.g.scale.setScalar(.8 * (.75 + .25 * popE(P(.2, 1.1, t))));
      S.heat(t, .45 * heat); S.flame(t); S.steam(t, 1);
      tN.set([1.4, 1.5, .1], popE(P(4.4, 5.2, t)) * (1 + .04 * Math.sin(t * 3)));
      S.faces(t, { talk: .3 * talkAmt(t, 61), smile: .3, look: [-.5, .5] }, { talk: .7 * talkAmt(t, 17), smile: .2, look: [-.4, .5] });
    });
    Wd.mustSee = [{ g: H.g, name: 'split plate', from: 1.2, to: 16, minW: .16 }];
    finish(Wd, S, [tN.a.g, tN.b.g], [H.g]);
    Wd.cam = shots([5.0, 5.5, 5.5], [[.4, 5.8], [.3, 5.5], [.2, 5.5]], 17);
    return Wd;
  }

  // ---------------------------------------------------------------- 5. BEAT 72-86 (bad): the inverted empty pot slides toward the tin cover over the flame; a barrier drops between; red cross; tags "כיסוי" "פח"
  function s5(dur) {
    const Wd = kWf(); const S = mkBase(Wd, 0, { inv: 1, ex: -.15, fx: 1.0, sx: .6, sy: 1.2 }); const BR = mkBarrier(Wd, 0, -1.6);
    const ck = mark3d(Wd, 'cross', .5), sk = shock(Wd, 0xff6a5a), tN = tag2(Wd, 'כיסוי', 'פח', 'orange');
    Wd.on(t => {
      const sl = sm(P(.5, 1.9, t));
      S.EP.position.x = -.15 - .65 * sl - .03 * Math.sin(P(1.9, 2.6, t) * PI); S.EP.position.y = .03 * Math.sin(t * 6) * (sl > .05 && sl < .98 ? 1 : 0);
      BR.drop(P(1.3, 2.5, t));
      S.heat(t, 0); S.flame(t); S.steam(t, 1);
      const cr = markSet(Wd, ck, [-1.1, 1.35, .1], popE(P(2.6, 3.3, t)) * (.75 + .05 * Math.sin(t * 4)), .06 * Math.sin(t * 3));
      sk.set([cr.p[0], cr.p[1], cr.p[2] - .2], P(2.6, 3.3, t), 1.0);
      tN.set(belowOf(Wd, cr.p, .45), popE(P(3.9, 4.7, t)) * (1 + .04 * Math.sin(t * 3)));
      const bad = sm(P(2.5, 3.3, t));
      S.faces(t, { talk: .5 * talkAmt(t, 61), smile: -.6 * bad, look: [-.8, 0], surprise: t > 2.7 ? 1 : 0 }, { talk: .5 * talkAmt(t, 17), smile: .1 - .7 * bad, look: [-.7, 0], surprise: t > 2.7 ? 1 : 0 });
    });
    Wd.mustSee = [{ g: S.BU, name: 'tin cover and flame', from: 1, to: 14, minW: .1 }, { g: BR.g, name: 'barrier', from: 2.6, to: 14, minW: .05 }, { g: S.EP, name: 'inverted pot', from: 1, to: 14, minW: .1 }];
    finish(Wd, S, [tN.a.g, tN.b.g, ck.g], [BR.g]);
    Wd.cam = shots([4.6, 4.7, 4.7], [[-.5, 5.6], [-.7, 5.2], [-.8, 5.0]], 21, .34);
    return Wd;
  }

  // ---------------------------------------------------------------- 6. BEAT 86-100 (good): FLAT diagram - a pot with food on a tin cover over a flame, a smaller inverted pot icon above; the full pot beside the tin cover; green check; tags "סיר" "אוכל"
  function s6(dur) {
    const Wd = kWf(); const S = mkBase(Wd, 0, { inv: 1, ex: .5, fx: -1.2 }); const F = mkFood(Wd, .35, 1.3, .8);
    const ck = mark3d(Wd, 'check', .5), sk = shock(Wd, 0x66ff88), tN = tag2(Wd, 'סיר', 'אוכל', 'green');
    Wd.on(t => {
      F.upd(t, sm(P(.8, 2.2, t))); F.g.scale.setScalar(.8 * (.75 + .25 * popE(P(.2, 1.1, t))));
      S.heat(t, 0); S.flame(t); S.steam(t, 1);
      const cr = markSet(Wd, ck, [1.7, 1.3, .1], popE(P(2.6, 3.3, t)) * (.75 + .05 * Math.sin(t * 4)), .06 * Math.sin(t * 3));
      sk.set([cr.p[0], cr.p[1], cr.p[2] - .2], P(2.6, 3.3, t), 1.0);
      tN.set([1.4, 1.5, .1], popE(P(4.2, 5.0, t)) * (1 + .04 * Math.sin(t * 3)));
      const good = sm(P(2.6, 3.4, t));
      S.faces(t, { talk: .3 * talkAmt(t, 61), smile: .2 + .7 * good, look: [-.5, .5] }, { talk: .7 * talkAmt(t, 17), smile: .3 + .7 * good, look: [.4, .5] });
    });
    Wd.mustSee = [{ g: F.g, name: 'food on tin cover diagram', from: 1.2, to: 14, minW: .14 }];
    finish(Wd, S, [tN.a.g, tN.b.g, ck.g], [F.g]);
    Wd.cam = shots([4.6, 4.7, 4.7], [[-.5, 5.8], [-.4, 5.5], [-.3, 5.5]], 25, .4);
    return Wd;
  }

  // ---------------------------------------------------------------- ANSWER 100-120: both pots smiling side by side (steam), the wall plate with the hotplate and the inverted pot icon, the sign "שבת"; no cross
  function answerBg(dur) {
    const LIFT = 1.5;
    const Wd = kWf(); const S = mkBase(Wd, LIFT, { inv: 1, ex: 1.15, fx: -1.15, hx: -2.95, hs: .8, bx: 2.9, sx: -2.0, sy: 1.0 });
    const A = mkAnsPlate(Wd, .1, 2.6, .5);
    Wd.on(t => {
      S.heat(t, .15 + .06 * Math.sin(t * 2)); S.flame(t); S.steam(t, 1); A.upd(t);
      S.faces(t, { talk: .25 * talkAmt(t, 61), smile: 1, look: [-.3, 0] }, { talk: .25 * talkAmt(t, 62), smile: 1, look: [.3, 0] });
    });
    finish(Wd, S, [], [A.g]); Wd.mustSee = [{ g: S.EP, name: 'empty pot', from: 1, to: 20, minW: .08 }, { g: S.FP, name: 'full pot', from: 1, to: 20, minW: .08 }]; Wd.ansD = 6.4;
    Wd.camAns = cuts([[20, HH(crane([0, 1.6, -1.0], { dur: 20, dist0: 5.2, dist1: 4.8, h0: .3, h1: .5, a0: 8, a1: -6, fov0: 42, fov1: 42, ease: 'out' }), 28)]]);
    return Wd;
  }

  return { hook, scenes: [s1, s2, s3, s4, s5, s6], answer: answerBg };
};

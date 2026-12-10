// shabbat-g56 story (10/12/2026) - heating a souffle on Shabbat (section C of storyboards_v38.md). Objects only, no human figures.
// Built from shabbat-g55 (frame-fit block, tags, faces, camera helpers). Heroes: the SOUFFLE in a white ramekin and the flat HOTPLATE, side by side.
window.STORY = function (K) {
  const { THREE, box, cyl, ball, mkWorld, cuts, pullOut, truck, crane, insert, handheld, punch, pushIn, face, talkAmt,
          mark3d, shock, popE, ease, prog, lerp, texPlane, bill, fitText, FONT, glowAt, arcPt } = K;
  const PI = Math.PI, sm = ease.sm, P = (a, b, t) => prog(t, a, b);
  const HH = (c, sd) => handheld(c, .03, sd);
  const cl = (x, a, b) => Math.min(b, Math.max(a, x));
    const WZ = -1.87, WP = -1.885;                     // wall plates: texts just in front of the wall (face at -1.9); backing plates 0.015 in front, wall material, no outline
  const WALLC = 0xf1dcb8;
  const TAGL = [-1.5, 1.0, .5], TAGR = [1.5, 1.0, .5];
  const RED = 0xd42a2a, GRN = 0x3f9a4a, GOLD = 0xffd060, BLU = 0x2f6ad0, GREY = 0x9a9a9a, GREYD = 0x9a9a9a, WINE = 0x8a1020;
  const SILV = 0xe8ecf2, BLK = 0x222222, BRN = 0x7a4f32, WOOD = 0xb07d48, DWOOD = 0x8a5a34, WHITE = 0xfbfbfb, ORG = 0xe8802a, DORG = 0xb85a14;
  const BING = 0x3a8a44, DING = 0x2c6e36;
  const INK = '#1f2a44';
  const ST = { gold: ['#fff4c2', '#7a5a00', '#d9a63a'], green: ['#f6fff2', '#1f6a2a', '#3f9a4a'], blue: ['#d9eaff', '#14408f', '#2f6ad0'],
               orange: ['#ffe4c4', '#8a3a00', '#e07a20'], grey: ['#ececec', '#4a4a4a', '#9a9a9a'] };
  // ---------------------------------------------------------------- frame fit (fix 4, 05/12): labels and marks are slid along the camera ray into the safe frame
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
    const hw0 = w * se / 2 / (d * tn * asp), hh0 = (h + (up || 0)) * se / 2 / (d * tn);   // up = extra room above (the raised sheet): the rect grows upward, the anchor stays the visual centre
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
    Wd.slots.push({ x0: bx - hw, x1: bx + hw, y0: by - hh, y1: by + hh });   // registered in rect-centre terms (before the shift back)
    const dd = Math.min(d, 3.2);   // drawn nearer than the table edge and the props, so nothing can stand in front of it (same apparent size)
    by -= shf;   // back to the item's own centre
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
  const kW0 = kW;
  const kWf = () => { const Wd = kW0(); Wd.on((t, cam) => { Wd.camObj = cam; Wd.slots = []; }); return Wd; };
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
  const drawWhite = (text) => drawText(text, '#ffffff');
  // a plain coloured card (a board or a mat behind a prop, so the prop has a flat face)
  const paint = (col) => (c, W, H) => { c.fillStyle = col; c.beginPath(); c.roundRect(W * .02, H * .04, W * .96, H * .92, H * .2); c.fill(); };
  const tag = (Wd, text, style, w) => {
    const ww = Math.min(w, .72), hh = .42, o = bb(Wd, ww, hh, drawTag(text, ST[style]), w > 1.6 ? 900 : 520), raw = o.set;
    o.set = (pos, sc, rz, a) => {
      if (!Wd.camObj || sc <= .01 || (a !== undefined && a <= .01)) { raw(pos, sc, rz, a); return null; }
      const r = placeFit(Wd, pos, ww, hh, sc, .6, .3, 0); raw(r.p, r.s, rz, a); return r;
    };
    return o;
  };

  // ---------------------------------------------------------------- props
  const SX = -1.05, HX = .55, HZ0 = -.3, GX = -.31;   // souffle and hotplate side by side; GX = the gap between them (barrier)
  const flat = col => new THREE.MeshBasicMaterial({ color: col, side: THREE.DoubleSide });
  // a clear measuring plane (draws nothing) in front of a prop or diagram, so the checks see where it really is
  function ghost(par, x, y, z, w, h) { const m = texPlane(w, h, () => {}, { cw: 64 }); m.position.set(x, y, z); m.material.depthWrite = false; par.add(m); return m; }
  // two words = two text planes (one canvas per word), placed as one block, right-to-left (w1 on the right)
  const tag2 = (Wd, w1, w2, style) => {
    const ww = .5, hh = .36, a = bb(Wd, ww, hh, drawTag(w1, ST[style]), 360), b = bb(Wd, ww, hh, drawTag(w2, ST[style]), 360);
    return { a, b, set(pos, sc) {
      if (!Wd.camObj || sc <= .01) { a.set(pos, 0); b.set(pos, 0); return; }
      const r = placeFit(Wd, pos, ww * 2 + .03, hh, sc, .6, .3, 0), rt = new THREE.Vector3(1, 0, 0).applyQuaternion(Wd.camObj.quaternion).multiplyScalar((ww + .03) / 2 * r.s);
      a.set([r.p[0] + rt.x, r.p[1] + rt.y, r.p[2] + rt.z], r.s); b.set([r.p[0] - rt.x, r.p[1] - rt.y, r.p[2] - rt.z], r.s);
    } };
  };
  // the set: wall, counter, Shabbat sign, hero SOUFFLE in a white ramekin, hero flat electric HOTPLATE. L = lift (answer only)
  function mkBase(Wd, L, o) {
    o = o || {}; L = L || 0;
    const add = (m, p) => { m.position.set(p[0], p[1], p[2]); Wd.add(m); return m; };
    add(box(14, 6, .3, WALLC), [0, 3, -2.05]);
    add(box(14, .12, 6, 0x9a6a3a), [0, -.06, .5]);
    if (L > 0) add(box(6.4, L, 1.5, WOOD), [0, L / 2, HZ0 - .1]);
    const sign = texPlane(.62, .24, drawText('שבת', INK), { cw: 320 }); sign.position.set(o.sx === undefined ? -2.1 : o.sx, L + (o.sy === undefined ? 1.08 : o.sy), WZ + .03); Wd.add(sign);
    // hero 1: white ramekin with the souffle puffed just above its rim; face on the ramekin
    const SF = new THREE.Group(); SF.position.set(o.ex === undefined ? SX : o.ex, L, HZ0); Wd.add(SF);
    SF.add(cyl(.42, .36, .44, WHITE, { pos: [0, .22, 0] }));
    SF.add(cyl(.45, .45, .04, 0xdfe6f2, { pos: [0, .455, 0] }));
    for (const a of [-1.45, -1.1, 1.1, 1.45]) SF.add(box(.025, .34, .025, 0xcfd8ea, { pos: [Math.sin(a) * .4, .23, Math.cos(a) * .4] }));
    SF.add(cyl(.39, .41, .06, 0x9a5424, { pos: [0, .5, 0] }));
    const dome = ball(.39, 0xc07a38, { pos: [0, .52, 0] }); dome.scale.set(1, .3, 1); SF.add(dome);
    const sfF = face(Wd, { w: .46, parent: SF, pos: [0, .23, .42], seed: 41 });
    // hero 2: flat electric hotplate - wide low body, feet, rectangular heating surface with red strips, side dial
    const HP = new THREE.Group(); HP.position.set(o.hx === undefined ? HX : o.hx, L, HZ0); Wd.add(HP);
    for (const dx of [-.44, .44]) HP.add(box(.12, .06, .5, BLK, { pos: [dx, .03, 0] }));
    HP.add(box(1.05, .36, .62, SILV, { pos: [0, .24, 0] }));
    HP.add(box(.94, .035, .52, 0x33363e, { pos: [0, .438, 0] }));
    const coil = [-.17, -.06, .06, .17].map(z => { const m = box(.8, .016, .04, 0x7a2a2a, { pos: [0, .462, z], ink: false }); HP.add(m); return m; });
    HP.add(box(.09, .09, .03, BLK, { pos: [.41, .22, .325] })); HP.add(box(.02, .06, .01, RED, { pos: [.41, .24, .345], ink: false }));
    const hpF = face(Wd, { w: .38, parent: HP, pos: [-.06, .23, .318], seed: 58 });
    const GL = new THREE.Group(); GL.position.set(HP.position.x, L + .52, HZ0); Wd.add(GL); const gl = glowAt(GL, 1.1, 0xff4a2a, .01);
    const S = { sign, SF, sfF, HP, hpF, L };
    S.heat = (t, k) => { coil.forEach((m, i) => m.material.color.set(0x7a2a2a).lerp(new THREE.Color(0xff5a1a), cl(k * (.8 + .2 * Math.sin(t * 5 + i)), 0, 1))); gl.material.opacity = .01 + .5 * k * (.85 + .15 * Math.sin(t * 4)); };
    S.faces = (t, a, b) => { sfF.set(t, a); hpF.set(t, b); };
    return S;
  }
  // flat shape on the wall from a list of path commands
  const shp = fn => { const s = new THREE.Shape(); fn(s); return new THREE.ShapeGeometry(s, 16); };
  const part = (par, geo, col, x, y, z) => { const m = new THREE.Mesh(geo, flat(col)); m.position.set(x || 0, y || 0, z || 0); par.add(m); return m; };
  const rect = (w, h) => new THREE.PlaneGeometry(w, h);
  // wall diagram: the souffle cut open - white dish, baked brown shell and a liquid chocolate centre that sloshes
  function mkCross(Wd, x, y, s) {
    const g = new THREE.Group(); g.position.set(x, y, WZ + .02); g.scale.setScalar(s); Wd.add(g);
    ghost(g, 0, .01, .04, 1.32, .88);
    const dish = (w, top, bot) => shp(p => { p.moveTo(-w, top); p.lineTo(-w * .86, bot + .06); p.quadraticCurveTo(-w * .84, bot, -w * .7, bot); p.lineTo(w * .7, bot); p.quadraticCurveTo(w * .84, bot, w * .86, bot + .06); p.lineTo(w, top); p.lineTo(-w, top); });
    part(g, dish(.66, .14, -.42), 0x2b2b33, 0, 0, 0);
    part(g, dish(.63, .12, -.395), 0xffffff, 0, 0, .003);
    const dome = (w, h, bot) => shp(p => { p.moveTo(-w, .1); p.quadraticCurveTo(-w * .9, h, 0, h); p.quadraticCurveTo(w * .9, h, w, .1); p.lineTo(w * .85, bot); p.lineTo(-w * .85, bot); p.lineTo(-w, .1); });
    part(g, dome(.56, .45, -.32), 0x5a2e10, 0, 0, .006);
    part(g, dome(.53, .42, -.295), 0xb5722f, 0, 0, .009);
    const liq = part(g, rect(.1, .1), 0x4a2008, 0, 0, .012);
    const shine = [0, 1, 2].map(() => part(g, rect(.12, .024), 0xa8602c, 0, 0, .015));
    const crumbs = []; for (let i = 0; i < 18; i++) { const m = part(g, new THREE.CircleGeometry(.022, 10), i % 2 ? 0x8a4e20 : 0xd8995a, -.33 + (i % 6) * .132 + (Math.floor(i / 6) % 2) * .04, -.19 + Math.floor(i / 6) * .12, .018); crumbs.push(m); }
    // solid 0..1: the liquid sets; wob = slosh strength
    const upd = (t, solid, wob) => {
      const amp = .05 * (1 - solid) * (wob === undefined ? 1 : wob);
      const top = u => .15 + amp * Math.sin(t * 3 + u * 5) + amp * .5 * Math.sin(t * 5.1 - u * 8);
      liq.geometry.dispose();
      liq.geometry = shp(p => { p.moveTo(-.4, -.18); for (let i = 0; i <= 14; i++) { const u = -1 + i / 7; p.lineTo(u * .41, top(u) - .05 * u * u); } p.lineTo(.4, -.18); p.quadraticCurveTo(0, -.3, -.4, -.18); });
      liq.material.color.set(0x4a2008).lerp(new THREE.Color(0xa8642a), solid);
      shine.forEach((m, i) => { m.visible = solid < .6; m.position.set(-.22 + .21 * i + .04 * Math.sin(t * 2 + i), .04 - .08 * (i % 2) + amp * Math.sin(t * 3 + i * 2), .015); m.rotation.z = .2 * Math.sin(t * 2.4 + i); });
      crumbs.forEach((m, i) => { const k = cl(solid * 1.8 - i / 24, 0, 1); m.visible = k > .02; m.scale.setScalar(k); });
    };
    upd(0, 0);
    return { g, upd };
  }
  // wall diagram: horizontal cooking meter, filled from the RIGHT; the end mark (a flag) stands at the left end
  function mkMeter(Wd, x, y, s) {
    const g = new THREE.Group(); g.position.set(x, y, WZ + .02); g.scale.setScalar(s); Wd.add(g);
    const W = 1.2;
    part(g, rect(W + .1, .3), 0x2b2b33, 0, 0, 0);
    part(g, rect(W + .02, .22), 0xffffff, 0, 0, .004);
    const fill = part(g, rect(1, .18), 0xf07818, 0, 0, .008);
    for (let i = 1; i < 4; i++) part(g, rect(.018, .07), 0x2b2b33, -W / 2 + i * W / 4, -.07, .012);
    part(g, rect(.05, .58), 0xb01c1c, -W / 2, .12, .016);
    part(g, shp(p => { p.moveTo(0, 0); p.lineTo(.22, -.085); p.lineTo(0, -.17); p.lineTo(0, 0); }), 0xd42a2a, -W / 2 + .02, .41, .018);
    ghost(g, 0, .06, .04, 1.34, .66);
    const upd = (t, f) => { const w = Math.max(.001, W * f); fill.scale.x = w; fill.position.x = W / 2 - w / 2; fill.scale.y = 1 + .07 * Math.sin(t * 4); };
    upd(0, 0);
    return { g, upd };
  }
  // speech bubble (body + tail) with a beating heart
  function mkBubble(Wd, x, y, z) {
    const g = new THREE.Group(); g.position.set(x, y, z); Wd.add(g);
    const body = (rx, ry) => shp(p => p.absellipse(0, 0, rx, ry, 0, 2 * PI));
    const tail = d => shp(p => { p.moveTo(.12 - d, -.24); p.lineTo(.46 + d, -.46 - d); p.lineTo(.38 + d, -.16); p.lineTo(.12 - d, -.24); });
    part(g, body(.45, .35), 0x2b2b33, 0, 0, 0); part(g, tail(.025), 0x2b2b33, 0, 0, .001);
    part(g, body(.425, .325), 0xffffff, 0, 0, .004); part(g, tail(0), 0xffffff, 0, 0, .005);
    const heart = part(g, shp(p => { p.moveTo(0, -.17); p.bezierCurveTo(-.3, .02, -.2, .22, 0, .08); p.bezierCurveTo(.2, .22, .3, .02, 0, -.17); }), 0xd42a4a, 0, 0, .008);
    ghost(g, 0, -.02, .03, .92, .8);
    return { g, heart };
  }
  // a road barrier standing in the gap between the heroes; drop(k) lets it fall onto the counter
  function mkBarrier(Wd, L) {
    const g = new THREE.Group(); g.position.set(GX, L, HZ0 + .12); g.visible = false; Wd.add(g);
    for (const dx of [-.2, .2]) { g.add(box(.055, .66, .055, BLK, { pos: [dx, .33, 0] })); g.add(box(.1, .05, .24, BLK, { pos: [dx, .025, 0] })); }
    for (const y of [.58, .36]) for (let i = 0; i < 5; i++) g.add(box(.092, .12, .06, i % 2 ? WHITE : RED, { pos: [-.184 + .092 * i, y, .05] }));
    ghost(g, 0, .42, .1, .5, .52);
    const drop = k => { g.visible = k > 0; const f = Math.min(1, k / .75), b = k > .75 && k < 1 ? .07 * Math.sin((k - .75) / .25 * PI) : 0; g.position.y = L + 1.1 * (1 - f * f) + b; };
    return { g, drop };
  }
  // camera: three shots (wide truck, medium push, close insert) summing to the beat
  const shots = (d, a, b, c, tx, sd) => cuts([
    [d[0], HH(punch(truck([tx, .38, -.3], { dur: d[0], dist0: a, dist1: a - .15, h0: .65, h1: .55, a0: -5, a1: 4, fov0: 42, fov1: 42 }), [2.5]), sd)],
    [d[1], HH(pushIn([tx + .06, .38, -.3], { dur: d[1], dist0: b, dist1: b - .25, h0: .85, h1: .7, a0: 5, a1: -3, fov0: 42, fov1: 42 }), sd + 1)],
    [d[2], HH(insert([tx - .04, .38, -.3], { dur: d[2], dist0: c, dist1: c - .12, h0: .4, h1: .3, a0: -4, a1: 3, fov0: 40, fov1: 40 }), sd + 2)]
  ]);
  const finish = (Wd, S, occ, fixed) => { Wd.heroes = [S.SF, S.HP]; Wd.center = [0, 0]; Wd.occ = occ; Wd.fixed = [S.sign].concat(fixed); };

  // ---------------------------------------------------------------- 0. HOOK 0-14: close on the ramekin, pull out to the hotplate; "?"
  function hook(dur) {
    const Wd = kWf(); const S = mkBase(Wd, 0);
    const qT = tag(Wd, '?', 'grey', .6);
    Wd.on(t => {
      S.heat(t, .25 + .12 * Math.sin(t * 2));
      S.sign.visible = t > 2.9; S.SF.rotation.z = .03 * Math.sin(t * 2.4);
      S.faces(t, { talk: t > 3 ? .7 * talkAmt(t, 41) : 0, smile: .1, look: t > 2 ? [.8, -.1] : [0, 0] }, { talk: t > 8 ? .45 * talkAmt(t, 17) : 0, smile: .2, look: [-.8, .1] });
      qT.set([-.2, 1.3, .1], popE(P(3.5, 4.3, t)) * (1 + .09 * Math.sin(t * 4)), .08 * Math.sin(t * 3));
    });
    Wd.mustSee = [{ g: S.SF, name: 'souffle', from: 3.5, to: 14, minW: .08 }, { g: S.HP, name: 'hotplate', from: 3.5, to: 14, minW: .1 }];
    ghost(S.SF, 0, .37, .46, .7, .46); ghost(S.HP, 0, .29, .37, .9, .3);
    finish(Wd, S, [qT.g], []); Wd.qPos = [-.25, -.3]; Wd.qSize = .8;
    Wd.cam = cuts([
      [3, HH(pullOut([SX, .38, -.1], { dur: 3, dist0: 1.7, dist1: 3.0, h0: .15, h1: .35, a0: -8, a1: 4, fov0: 36, fov1: 40 }), 1)],
      [5, HH(punch(truck([-.22, .36, -.3], { dur: 5, dist0: 3.9, dist1: 3.7, h0: .65, h1: .55, a0: -5, a1: 4, fov0: 42, fov1: 42 }), [1.3]), 2)],
      [6, HH(pullOut([-.2, .36, -.3], { dur: 6, dist0: 3.7, dist1: 4.4, h0: .5, h1: .9, a0: 5, a1: -4, fov0: 42, fov1: 42 }), 3)]
    ]);
    return Wd;
  }

  // ---------------------------------------------------------------- 1. BEAT 14-28: wall cross-section, the liquid centre sloshes; tag "נוזלי"
  function s1(dur) {
    const Wd = kWf(); const S = mkBase(Wd, 0); const C = mkCross(Wd, -.2, .96, 1.05);
    const tN = tag(Wd, 'נוזלי', 'blue', .66);
    Wd.on(t => {
      C.upd(t, 0, 1 + .5 * Math.sin(t * .9));
      C.g.scale.setScalar(1.05 * (.75 + .25 * popE(P(.2, 1.1, t))));
      S.heat(t, 0);
      tN.set([1.2, 1.2, .1], popE(P(2.4, 3.2, t)), .04 * Math.sin(t * 3));
      S.faces(t, { talk: .8 * talkAmt(t, 41), smile: .2, look: [.5, .6] }, { talk: .15 * talkAmt(t, 17), smile: .2, look: [-.5, .6] });
    });
    Wd.mustSee = [{ g: C.g, name: 'cross-section', from: 1.2, to: 14, minW: .14 }];
    finish(Wd, S, [tN.g], [C.g]);
    Wd.cam = shots([4.6, 4.7, 4.7], 4.3, 4.0, 3.8, -.2, 5);
    return Wd;
  }

  // ---------------------------------------------------------------- 2. BEAT 28-42: dotted arrow from the souffle toward the hotplate, stops midway, "?"; hotplate glows
  function s2(dur) {
    const Wd = kWf(); const S = mkBase(Wd, 0);
    const AR = new THREE.Group(); AR.position.set(0, 0, .05); Wd.add(AR);
    const A = [-.52, .72, 0], B = [-.12, .94, 0], dots = [];
    for (let i = 0; i < 6; i++) { const p = arcPt(A, B, i / 6, .22); const m = ball(.04, BLU, { pos: p }); AR.add(m); dots.push(m); }
    const head = new THREE.Group(); head.position.set(B[0], B[1], B[2]); head.rotation.z = -.5; AR.add(head);
    part(head, shp(p => { p.moveTo(-.04, .12); p.lineTo(.17, 0); p.lineTo(-.04, -.12); p.lineTo(-.04, .12); }), BLU);
    ghost(AR, -.3, .9, .06, .5, .34);
    const q = tag(Wd, '?', 'grey', .52);
    Wd.on(t => {
      S.heat(t, sm(P(.5, 3, t)));
      dots.forEach((m, i) => { const k = popE(P(1 + i * .45, 1.4 + i * .45, t)); m.visible = k > .02; m.scale.setScalar(k * (1 + .3 * Math.max(0, Math.sin(t * 5 - i)))); });
      const k = popE(P(3.9, 4.5, t)); head.visible = k > .02; head.scale.setScalar(k); head.position.x = B[0] + .04 * Math.max(0, Math.sin(t * 3.5));
      q.set([.05, 1.3, .1], popE(P(4.6, 5.3, t)) * (1 + .1 * Math.sin(t * 4)), .1 * Math.sin(t * 3));
      S.faces(t, { talk: .8 * talkAmt(t, 41), smile: .1, look: [.8, .2] }, { talk: .3 * talkAmt(t, 17), smile: 0, look: [-.8, .3], surprise: t > 4.6 && t < 8 ? .5 : 0 });
    });
    Wd.mustSee = [{ g: AR, name: 'dotted arrow', from: 4.5, to: 14, minW: .06 }, { g: S.HP, name: 'hotplate', from: .5, to: 14, minW: .1 }];
    ghost(S.HP, 0, .29, .37, .9, .3);
    finish(Wd, S, [q.g], [AR]);
    Wd.cam = shots([4.6, 4.7, 4.7], 4.0, 3.7, 3.4, -.2, 9);
    return Wd;
  }

  // ---------------------------------------------------------------- 3. BEAT 42-56 (bad): barrier drops between them; red cross; tag "אסור"
  function s3(dur) {
    const Wd = kWf(); const S = mkBase(Wd, 0); const BR = mkBarrier(Wd, 0);
    const ck = mark3d(Wd, 'cross', .5), sk = shock(Wd, 0xff6a5a), tN = tag(Wd, 'אסור', 'orange', .68);
    Wd.on(t => {
      S.heat(t, .8);
      BR.drop(P(.5, 1.7, t));
      const cr = markSet(Wd, ck, [-.3, 1.2, .1], popE(P(1.8, 2.5, t)) * (.75 + .05 * Math.sin(t * 4)), .06 * Math.sin(t * 3));
      sk.set([cr.p[0], cr.p[1], cr.p[2] - .2], P(1.8, 2.5, t), 1.0);
      tN.set([.8, 1.25, .1], popE(P(2.8, 3.6, t)), .03 * Math.sin(t * 3));
      const bad = sm(P(1.5, 2.2, t));
      S.faces(t, { talk: .6 * talkAmt(t, 41), smile: -.6 * bad, look: [.8, 0], surprise: t > 1.4 && t < 4.5 ? 1 : 0 }, { talk: .5 * talkAmt(t, 17), smile: -.6 * bad, look: [-.8, 0], surprise: t > 1.4 && t < 4.5 ? 1 : 0 });
    });
    Wd.mustSee = [{ g: BR.g, name: 'barrier', from: 1.9, to: 14, minW: .05 }];
    finish(Wd, S, [tN.g, ck.g], [BR.g]);
    Wd.cam = shots([4.6, 4.7, 4.7], 4.0, 3.7, 3.4, -.2, 13);
    return Wd;
  }

  // ---------------------------------------------------------------- 4. BEAT 56-72 (16 s): cooking meter fills to the middle only; tags "לא" "מבושל"
  function s4(dur) {
    const Wd = kWf(); const S = mkBase(Wd, 0); const M = mkMeter(Wd, -.2, .97, 1.25);
    const tN = tag2(Wd, 'לא', 'מבושל', 'orange');
    Wd.on(t => {
      S.heat(t, 0);
      M.upd(t, .52 * sm(P(1, 7, t)) + (t > 7 ? .015 * Math.sin(t * 5) : 0));
      tN.set([1.3, 1.2, .1], popE(P(7.2, 8, t)) * (1 + .05 * Math.sin(t * 3)));
      S.faces(t, { talk: .8 * talkAmt(t, 41), smile: t > 7 ? -.2 : .2, look: [.5, .6] }, { talk: .2 * talkAmt(t, 17), smile: .1, look: [-.5, .6] });
    });
    Wd.mustSee = [{ g: M.g, name: 'cooking meter', from: .5, to: 16, minW: .14 }];
    finish(Wd, S, [tN.a.g, tN.b.g], [M.g]);
    Wd.cam = shots([5.0, 5.5, 5.5], 4.3, 4.0, 3.7, -.2, 17);
    return Wd;
  }

  // ---------------------------------------------------------------- 5. BEAT 72-86: speech bubble with a heart beside the souffle; the cross-section wobbles happily; tags "אוהבים" "כך"
  function s5(dur) {
    const Wd = kWf(); const S = mkBase(Wd, 0, { sx: 1.75 }); const C = mkCross(Wd, .1, 1.0, 1.0);
    const B = mkBubble(Wd, -1.97, .92, -.4);
    const tN = tag2(Wd, 'אוהבים', 'כך', 'blue');
    Wd.on(t => {
      C.upd(t, 0, 1.4);
      C.g.rotation.z = .07 * Math.sin(t * 3);
      S.heat(t, 0);
      B.g.scale.setScalar(Math.max(.001, popE(P(.4, 1.3, t)))); B.g.position.y = .92 + .04 * Math.sin(t * 2.2);
      B.heart.scale.setScalar(1 + .18 * Math.abs(Math.sin(t * 3.4)));
      tN.set([1.4, 1.2, .1], popE(P(3, 3.8, t)) * (1 + .04 * Math.sin(t * 3)));
      S.SF.rotation.z = .045 * Math.sin(t * 3);
      S.faces(t, { talk: .5 * talkAmt(t, 41), smile: 1, look: [-.7, .4] }, { talk: .2 * talkAmt(t, 17), smile: .5, look: [-.8, .3] });
    });
    Wd.mustSee = [{ g: B.g, name: 'bubble with heart', from: 1.4, to: 14, minW: .06 }, { g: C.g, name: 'cross-section', from: .5, to: 14, minW: .12 }];
    finish(Wd, S, [tN.a.g, tN.b.g], [C.g, B.g]);
    Wd.cam = shots([4.6, 4.7, 4.7], 4.5, 4.2, 4.0, -.35, 21);
    return Wd;
  }

  // ---------------------------------------------------------------- 6. BEAT 86-100 (bad): the liquid turns solid while the meter rises; barrier; red cross; tag "בישול"
  function s6(dur) {
    const Wd = kWf(); const S = mkBase(Wd, 0); const C = mkCross(Wd, -.98, 1.02, .92); const M = mkMeter(Wd, .6, 1.0, .96); const BR = mkBarrier(Wd, 0);
    const ck = mark3d(Wd, 'cross', .5), sk = shock(Wd, 0xff6a5a), tN = tag(Wd, 'בישול', 'orange', .68);
    Wd.on(t => {
      const k = sm(P(.8, 9, t));
      C.upd(t, k);
      M.upd(t, .52 + .46 * k);
      S.heat(t, .5 + .5 * k);
      BR.drop(P(1.6, 2.8, t));
      const cr = markSet(Wd, ck, [1.7, 1.0, .1], popE(P(3, 3.7, t)) * (.72 + .05 * Math.sin(t * 4)), .06 * Math.sin(t * 3));
      sk.set([cr.p[0], cr.p[1], cr.p[2] - .2], P(3, 3.7, t), 1.0);
      tN.set([1.8, 1.5, .1], popE(P(4, 4.8, t)), .03 * Math.sin(t * 3));
      const bad = sm(P(2.6, 3.4, t));
      S.faces(t, { talk: .6 * talkAmt(t, 41), smile: .1 - .7 * bad, look: [.7, .5], surprise: t > 3 && t < 6 ? 1 : 0 }, { talk: .4 * talkAmt(t, 17), smile: .1 - .7 * bad, look: [-.8, .3] });
    });
    Wd.mustSee = [{ g: M.g, name: 'meter', from: .5, to: 14, minW: .1 }, { g: BR.g, name: 'barrier', from: 3, to: 14, minW: .05 }, { g: C.g, name: 'cross-section', from: .5, to: 14, minW: .1 }];
    finish(Wd, S, [tN.g, ck.g], [C.g, M.g, BR.g]);
    Wd.cam = shots([4.6, 4.7, 4.7], 4.4, 4.2, 4.0, -.15, 25);
    return Wd;
  }

  // ---------------------------------------------------------------- ANSWER 100-120: both smiling, the souffle far from the hotplate, the sign "שבת"; no cross
  function answerBg(dur) {
    const LIFT = 1.32;
    const Wd = kWf(); const S = mkBase(Wd, LIFT, { ex: -1.65, hx: 1.55, sx: -1.7, sy: 1.1 });
    ghost(S.SF, 0, .37, .46, .7, .46); ghost(S.HP, 0, .29, .37, .9, .3);
    Wd.on(t => {
      S.heat(t, .35 + .1 * Math.sin(t * 2));
      S.SF.rotation.z = .035 * Math.sin(t * 1.8);
      S.faces(t, { talk: .25 * talkAmt(t, 41), smile: 1, look: [.3, 0] }, { talk: .25 * talkAmt(t, 62), smile: 1, look: [-.3, 0] });
    });
    finish(Wd, S, [], []); Wd.mustSee = [{ g: S.SF, name: 'souffle', from: 1, to: 20, minW: .06 }, { g: S.HP, name: 'hotplate', from: 1, to: 20, minW: .08 }]; Wd.ansD = 6.4;
    Wd.camAns = cuts([[20, HH(crane([0, 1.6, -1.0], { dur: 20, dist0: 5.2, dist1: 4.8, h0: .3, h1: .5, a0: 8, a1: -6, fov0: 42, fov1: 42, ease: 'out' }), 28)]]);
    return Wd;
  }

  return { hook, scenes: [s1, s2, s3, s4, s5, s6], answer: answerBg };
};

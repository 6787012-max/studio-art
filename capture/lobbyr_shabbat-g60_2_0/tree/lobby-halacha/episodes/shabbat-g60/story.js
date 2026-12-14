// shabbat-g60 story (14/12/2026) - oven in Shabbat mode (section C of storyboards_v42.md). Objects only, no human figures.
// Built from shabbat-g56 (frame-fit block, tags, faces, camera helpers). Heroes: the countertop OVEN and the low POT, side by side; the flat HOTPLATE is a prop at the far left.
window.STORY = function (K) {
  const { THREE, box, cyl, ball, mkWorld, cuts, pullOut, truck, crane, insert, handheld, punch, pushIn, face, talkAmt,
          mark3d, shock, popE, ease, prog, lerp, texPlane, bill, fitText, FONT, glowAt, arcPt } = K;
  const PI = Math.PI, sm = ease.sm, P = (a, b, t) => prog(t, a, b);
  const HH = (c, sd) => handheld(c, .03, sd);
  const cl = (x, a, b) => Math.min(b, Math.max(a, x));
  const WZ = -1.87, WP = -1.885;                     // wall plates: texts just in front of the wall (face at -1.9); backing plates 0.015 in front, wall material, no outline
  const WALLC = 0xf1dcb8;
  const RED = 0xd42a2a, GRN = 0x3f9a4a, GOLD = 0xffd060, BLU = 0x2f6ad0, GREY = 0x9a9a9a;
  const SILV = 0xe8ecf2, BLK = 0x222222, WOOD = 0xb07d48, WHITE = 0xfbfbfb, ORG = 0xe8802a;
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
  const tr = m => { m.material.transparent = true; return m; };
  // wall diagram group at (x, y) on the wall; backing plate in the wall's own material, 0.015 in front of the wall, no outline
  function wallG(Wd, x, y, s, pw, ph) {
    const g = new THREE.Group(); g.position.set(x, y, WZ + .02); g.scale.setScalar(s); Wd.add(g);
    g.add(box(pw, ph, .02, WALLC, { pos: [0, 0, -.035 / s], ink: false }));
    ghost(g, 0, 0, .03, pw - .05, ph - .05);   // first plane of the group = what the checks measure
    return g;
  }
  const card = (g, w, h, x, y) => { part(g, rect(w, h), 0x2b2b33, x, y, 0); part(g, rect(w - .07, h - .07), 0xffffff, x, y, .004); };
  // the warm colour of the oven cavity (cut-away diagram and the real door window use the same one)
  const WARM_A = new THREE.Color(0xffb04a), WARM_B = new THREE.Color(0xff7a1c), DARKW = new THREE.Color(0x1c1c24), _c = new THREE.Color();
  const cavC = (t, out) => out.copy(WARM_A).lerp(WARM_B, .5 + .5 * Math.sin(t * 3.2));

  // ---------------------------------------------------------------- props
  const PX = -1.15, OX = .9, HPX = -2.5, HZ0 = -.3, GX = -.02;   // pot, oven, hotplate x; GX = the gap between pot and oven (barrier)
  // the set: wall, counter, Shabbat sign, hero OVEN (face above the door), hero POT (face on its side), prop flat HOTPLATE. L = lift (answer only)
  function mkBase(Wd, L, o) {
    o = o || {}; L = L || 0;
    const add = (m, p) => { m.position.set(p[0], p[1], p[2]); Wd.add(m); return m; };
    add(box(14, 6, .3, WALLC), [0, 3, -2.05]);
    add(box(14, .12, 6, 0x9a6a3a), [0, -.06, .5]);
    if (L > 0) add(box(7.4, L, 1.5, WOOD), [0, L / 2, HZ0 - .1]);
    const sign = texPlane(.62, .24, drawText('שבת', INK), { cw: 320 }); sign.position.set(o.sx === undefined ? -2.2 : o.sx, L + (o.sy === undefined ? 1.15 : o.sy), WZ + .03); Wd.add(sign);
    // hero 1: countertop oven - body, feet, door frame with a dark glass window, handle, two knobs, small display, face on the upper panel
    const OV = new THREE.Group(); OV.position.set(o.ox === undefined ? OX : o.ox, L, HZ0); Wd.add(OV);
    ghost(OV, 0, .51, .313, 1.3, .9);   // first plane of the oven = what the checks measure (behind the window, display and face)
    for (const dx of [-.5, .5]) OV.add(box(.16, .06, .4, BLK, { pos: [dx, .03, 0] }));
    OV.add(box(1.3, .9, .62, 0xb9c4d4, { pos: [0, .51, 0] }));
    OV.add(box(.98, .52, .04, 0x7d8899, { pos: [-.08, .35, .32] }));
    const winG = new THREE.Group(); winG.position.set(-.08, .35, .345); OV.add(winG);
    const winM = part(winG, rect(.78, .34), 0x1c1c24, 0, 0, 0);
    const sil = new THREE.Group(); sil.position.set(0, -.01, .004); sil.visible = false; winG.add(sil);   // the pot, a flat dark rounded shape seen through the glass
    part(sil, rr(.48, .17, .06), 0x2a1810, 0, 0, 0); part(sil, rect(.54, .03), 0x2a1810, 0, .1, 0); part(sil, rr(.07, .06, .02), 0x2a1810, -.28, .02, 0); part(sil, rr(.07, .06, .02), 0x2a1810, .28, .02, 0);
    ghost(winG, 0, 0, .008, .8, .36);
    OV.add(box(.7, .04, .05, BLK, { pos: [-.08, .64, .37] })); for (const dx of [-.4, .24]) OV.add(box(.04, .05, .06, BLK, { pos: [dx, .64, .34] }));
    for (const ky of [.5, .22]) { const kn = cyl(.065, .065, .06, BLK); kn.rotation.x = PI / 2; kn.position.set(.53, ky, .33); OV.add(kn); OV.add(box(.02, .05, .01, RED, { pos: [.53, ky + .02, .365], ink: false })); }
    const disp = new THREE.Group(); disp.position.set(.42, .8, .33); OV.add(disp);
    disp.add(box(.34, .15, .03, 0x14181c, { pos: [0, 0, 0] }));
    const dTx = texPlane(.28, .1, drawText('שבת', '#8dffa0'), { cw: 256 }); dTx.position.set(0, 0, .02); disp.add(dTx);
    ghost(disp, 0, 0, .03, .36, .17);
    const ovF = face(Wd, { w: .44, parent: OV, pos: [-.3, .8, .315], seed: 41 });
    const OGL = new THREE.Group(); OGL.position.set(-.08, .3, .46); OV.add(OGL); const wg = glowAt(OGL, .7, 0xff9a3a, .01);
    // hero 2: low wide pot with two side handles and a flat lid, face on its side
    const PT = new THREE.Group(); PT.position.set(o.px === undefined ? PX : o.px, L, HZ0); Wd.add(PT);
    PT.add(cyl(.46, .44, .4, 0xc2452f, { pos: [0, .2, 0] }));
    PT.add(cyl(.49, .49, .05, 0x8a2a1c, { pos: [0, .42, 0] }));
    PT.add(cyl(.47, .47, .05, 0x9fa6b2, { pos: [0, .47, 0] }));
    PT.add(box(.26, .05, .07, BLK, { pos: [0, .53, 0] })); for (const dx of [-.11, .11]) PT.add(box(.05, .07, .06, BLK, { pos: [dx, .5, 0] }));
    for (const sx of [-1, 1]) { PT.add(box(.16, .05, .09, BLK, { pos: [sx * .55, .34, 0] })); PT.add(box(.05, .16, .09, BLK, { pos: [sx * .62, .27, 0] })); PT.add(box(.16, .05, .09, BLK, { pos: [sx * .55, .2, 0] })); }
    const ptF = face(Wd, { w: .42, parent: PT, pos: [0, .22, .465], seed: 58 });
    ghost(PT, 0, .25, .5, 1.0, .5);
    // prop: flat electric hotplate (no face) at the far left
    const hs = o.hs || .85;
    const HPL = new THREE.Group(); HPL.position.set(o.hx === undefined ? HPX : o.hx, L, HZ0); HPL.scale.setScalar(hs); Wd.add(HPL);
    for (const dx of [-.44, .44]) HPL.add(box(.12, .06, .5, BLK, { pos: [dx, .03, 0] }));
    HPL.add(box(1.05, .36, .62, SILV, { pos: [0, .24, 0] }));
    HPL.add(box(.94, .035, .52, 0x33363e, { pos: [0, .438, 0] }));
    const coil = [-.17, -.06, .06, .17].map(z => { const m = box(.8, .016, .04, 0x7a2a2a, { pos: [0, .462, z], ink: false }); HPL.add(m); return m; });
    HPL.add(box(.09, .09, .03, BLK, { pos: [.41, .22, .325] })); HPL.add(box(.02, .06, .01, RED, { pos: [.41, .24, .345], ink: false }));
    ghost(HPL, 0, .25, .34, 1.05, .45);
    const GL = new THREE.Group(); GL.position.set(HPL.position.x, L + .52 * hs, HZ0); Wd.add(GL); const gl = glowAt(GL, 1.1 * hs, 0xff4a2a, .01);
    const S = { sign, OV, PT, HPL, ovF, ptF, disp, dTx, winG, winM, sil, L };
    S.heat = (t, k) => { coil.forEach((m, i) => m.material.color.set(0x7a2a2a).lerp(new THREE.Color(0xff5a1a), cl(k * (.8 + .2 * Math.sin(t * 5 + i)), 0, 1))); gl.material.opacity = .01 + .5 * k * (.85 + .15 * Math.sin(t * 4)); };
    // oven door window: k 0 dark .. 1 warm; col = optional colour (the same pulse as the cut-away)
    S.win = (t, k, pulse) => { if (pulse) { cavC(t, _c); winM.material.color.copy(DARKW).lerp(_c, k); } else winM.material.color.copy(DARKW).lerp(WARM_A, k); wg.material.opacity = .01 + .26 * k * (.85 + .15 * Math.sin(t * 3)); };
    S.faces = (t, a, b) => { ovF.set(t, a); ptF.set(t, b); };
    S.win(0, 0);
    return S;
  }
  // flat oven icon (box outline, dark window, two knobs) and flat hotplate icon (a slab) for wall plates
  function ovenIcon(par, x, y, sc) {
    const g = new THREE.Group(); g.position.set(x, y, .008); g.scale.setScalar(sc); par.add(g);
    part(g, rect(.74, .56), 0x2b2b33, 0, 0, 0); part(g, rect(.66, .48), 0xb9c4d4, 0, 0, .003);
    part(g, rect(.5, .26), 0x2b2b33, -.06, -.05, .006); const win = part(g, rect(.44, .2), 0x2a1810, -.06, -.05, .008);
    part(g, rect(.5, .035), 0x2b2b33, -.06, .12, .008);
    part(g, circ(.035), 0x2b2b33, .27, .08, .006); part(g, circ(.035), 0x2b2b33, .27, -.06, .006);
    return { g, win };
  }
  function plateIcon(par, x, y, sc) {
    const g = new THREE.Group(); g.position.set(x, y, .008); g.scale.setScalar(sc); par.add(g);
    part(g, rect(.82, .16), 0x2b2b33, 0, 0, 0); part(g, rect(.76, .1), 0x9aa3b0, 0, 0, .003); part(g, rect(.7, .05), 0x33363e, 0, .06, .006);
    part(g, rect(.1, .06), 0x2b2b33, -.32, -.1, 0); part(g, rect(.1, .06), 0x2b2b33, .32, -.1, 0);
    const coils = [-.2, 0, .2].map(cx => part(g, rect(.14, .018), 0x7a2a2a, cx, .06, .01));
    return { g, coils };
  }
  // wall diagram (beat 1): two cards side by side - right: grey jagged thermostat line (fades out), left: steady low green line
  function mkGraph(Wd, x, y, s) {
    const g = wallG(Wd, x, y, s, 2.0, 1.15);
    card(g, .9, .96, .5, 0); card(g, .9, .96, -.5, 0);
    part(g, rect(.7, .025), 0x2b2b33, .5, -.34, .008); part(g, rect(.7, .025), 0x2b2b33, -.5, -.34, .008);
    part(g, rect(.66, .012), 0xcfd3da, -.5, .26, .008);
    const pts = []; for (let i = 0; i < 10; i++) pts.push([.83 - i * .073, .0 + (i % 2 ? .24 : -.2) + .05 * Math.sin(i * 2.3)]);
    const segs = []; for (let i = 0; i < 9; i++) { const a = pts[i], b = pts[i + 1], len = Math.hypot(b[0] - a[0], b[1] - a[1]); const m = tr(part(g, rect(1, .04), 0x707070, (a[0] + b[0]) / 2, (a[1] + b[1]) / 2, .012)); m.scale.x = len + .02; m.rotation.z = Math.atan2(b[1] - a[1], b[0] - a[0]); segs.push(m); }
    const line = part(g, rect(1, .055), GRN, -.5, -.12, .012);
    const dot = part(g, circ(.06), GRN, -.5, -.12, .016);
    ghost(g, 0, 0, .03, 2.0, 1.1);
    const upd = (t, jag, fade, steady) => {
      segs.forEach((m, i) => { m.visible = jag * 9 > i + .4; m.material.opacity = 1 - .8 * fade; });
      const w = Math.max(.001, .66 * steady); line.scale.x = w; line.position.x = -.5 + .33 - w / 2; line.visible = steady > .01;
      dot.visible = steady > .01; dot.position.x = -.5 + .33 - w; dot.scale.setScalar(1 + .25 * Math.sin(t * 6));
    };
    upd(0, 0, 0, 0);
    return { g, upd };
  }
  // wall diagram (beat 2): small oven icon  =  small hotplate icon
  function mkEqual(Wd, x, y, s) {
    const g = wallG(Wd, x, y, s, 2.1, 1.0);
    card(g, 2.0, .84, 0, 0);
    const oi = ovenIcon(g, .62, 0, 1.0), pi = plateIcon(g, -.62, .0, 1.0);
    const bars = [.07, -.07].map(yy => part(g, rect(.3, .06), 0x2b2b33, 0, yy, .01));
    ghost(g, 0, 0, .03, 2.1, .95);
    const upd = (t, k, heat) => {
      bars.forEach(b => b.scale.set(k, 1 + .15 * Math.sin(t * 5), 1)); oi.g.rotation.z = .03 * Math.sin(t * 2.5); pi.g.rotation.z = -.03 * Math.sin(t * 2.5 + 1);
      pi.coils.forEach((m, i) => m.material.color.set(0x7a2a2a).lerp(new THREE.Color(0xff5a1a), cl(heat * (.8 + .2 * Math.sin(t * 5 + i)), 0, 1)));
      oi.win.material.color.set(0x2a1810).lerp(new THREE.Color(0xffa040), cl(heat * .8, 0, 1));
    };
    upd(0, 0, 0);
    return { g, upd };
  }
  // wall diagram (beat 3): wall clock (spinning hands) + calendar page "ערב" "שבת" (one text plane per word)
  function mkClockCal(Wd, x, y, s) {
    const g = wallG(Wd, x, y, s, 2.0, 1.15);
    card(g, .92, 1.0, .5, 0);
    part(g, rect(.84, .22), RED, .5, .36, .008);
    for (const dx of [-.22, .22]) part(g, rect(.05, .12), 0x2b2b33, .5 + dx, .46, .012);
    const t1 = texPlane(.6, .26, drawText('ערב', '#7a1a1a'), { cw: 320 }); t1.position.set(.5, .12, .012); g.add(t1);
    const t2 = texPlane(.6, .26, drawText('שבת', INK), { cw: 320 }); t2.position.set(.5, -.2, .012); g.add(t2);
    part(g, circ(.45), 0x2b2b33, -.5, 0, .002); part(g, circ(.4), 0xffffff, -.5, 0, .005);
    for (let i = 0; i < 4; i++) { const a = i * PI / 2; part(g, rect(.04, .08), 0x2b2b33, -.5 + Math.sin(a) * .32, Math.cos(a) * .32, .008).rotation.z = -a; }
    const hrG = new THREE.Group(); hrG.position.set(-.5, 0, .012); g.add(hrG); const hr = part(hrG, rect(.045, .2), 0x2b2b33, 0, .09, 0);
    const mnG = new THREE.Group(); mnG.position.set(-.5, 0, .014); g.add(mnG); const mn = part(mnG, rect(.035, .3), 0xb01c1c, 0, .14, 0);
    part(g, circ(.035), 0x2b2b33, -.5, 0, .016);
    ghost(g, 0, 0, .03, 2.0, 1.1);
    const upd = (t, k) => { mnG.rotation.z = -(1 - k) * 14 + .0; hrG.rotation.z = -(1 - k) * 1.2 - 1.9; };
    upd(0, 0);
    return { g, upd };
  }
  // wall diagram (beat 5): split plate, two halves of the SAME size: right = flat hotplate slab, left = oven with its box outline; a "not equal" plaque between
  function mkSplit(Wd, x, y, s) {
    const g = wallG(Wd, x, y, s, 2.3, 1.1);
    card(g, .98, .9, .62, 0); card(g, .98, .9, -.62, 0);
    const pi = plateIcon(g, .62, .02, 1.0); pi.g.scale.setScalar(1.0);
    const oi = ovenIcon(g, -.62, 0, 1.0);
    part(g, rect(.88, .02), 0xcfd3da, .62, -.3, .006);
    const pq = new THREE.Group(); pq.position.set(0, 0, .02); g.add(pq);
    part(pq, circ(.17), 0x2b2b33, 0, 0, 0); part(pq, circ(.145), 0xfff4c2, 0, 0, .004);
    part(pq, rect(.17, .035), 0x2b2b33, 0, .04, .008); part(pq, rect(.17, .035), 0x2b2b33, 0, -.04, .008); part(pq, rect(.28, .035), RED, 0, 0, .012).rotation.z = -1.0;
    ghost(g, 0, 0, .03, 2.3, 1.05);
    const upd = (t, k, heat) => {
      pq.scale.setScalar(Math.max(.001, k) * (1 + .06 * Math.sin(t * 4))); pq.rotation.z = .08 * Math.sin(t * 3);
      pi.coils.forEach((m, i) => m.material.color.set(0x7a2a2a).lerp(new THREE.Color(0xff5a1a), cl(heat * (.8 + .2 * Math.sin(t * 5 + i)), 0, 1)));
      cavC(t, _c); oi.win.material.color.set(0x2a1810).lerp(_c, cl(heat, 0, 1));
    };
    upd(0, 0, 0);
    return { g, upd };
  }
  // wall diagram (beat 6): big side cut-away of the oven; the hollow inner space glows warm orange and pulses
  function mkCutaway(Wd, x, y, s) {
    const g = wallG(Wd, x, y, s, 1.95, 1.3);
    part(g, rect(1.5, 1.0), 0x2b2b33, 0, 0, 0); part(g, rect(1.42, .92), 0xb9c4d4, 0, 0, .004);
    const cav = part(g, rect(1.14, .66), 0xffa040, -.07, .02, .008);
    part(g, rect(1.14, .03), 0x2b2b33, -.07, .35, .009);
    const el = [.27, -.25].map(yy => part(g, rect(.96, .035), RED, -.07, yy, .012));
    part(g, rect(1.0, .025), 0x2b2b33, -.07, -.03, .012); for (const dx of [-.5, .38]) part(g, rect(.04, .1), 0x2b2b33, -.07 + dx, -.07, .012);
    part(g, rect(.07, .88), 0x2b2b33, .66, 0, .008); part(g, rect(.06, .2), 0x2b2b33, .72, .12, .012);
    const sh = [0, 1, 2].map(i => tr(part(g, rect(.34, .03), 0xfff0c0, -.4 + i * .32, 0, .016)));
    for (const dx of [-.55, .55]) part(g, rect(.18, .06), 0x2b2b33, dx, -.53, .002);
    ghost(g, 0, 0, .03, 1.95, 1.3);
    const upd = (t, k) => {
      cavC(t, _c); cav.material.color.copy(_c).lerp(new THREE.Color(0x6a4a30), 1 - k);
      el.forEach((m, i) => m.material.color.set(RED).lerp(new THREE.Color(0xff8a40), .5 + .5 * Math.sin(t * 4 + i)));
      sh.forEach((m, i) => { const u = ((t * .5 + i * .33) % 1); m.position.y = -.2 + u * .42; m.material.opacity = k * .55 * Math.sin(u * PI); m.scale.x = 1 + .2 * Math.sin(t * 3 + i); });
    };
    upd(0, 0);
    return { g, upd };
  }
  // a road barrier standing in the gap between pot and oven; drop(k) lets it fall onto the counter
  function mkBarrier(Wd, L) {
    const g = new THREE.Group(); g.position.set(GX, L, HZ0 + .12); g.visible = false; Wd.add(g);
    for (const dx of [-.2, .2]) { g.add(box(.055, .66, .055, BLK, { pos: [dx, .33, 0] })); g.add(box(.1, .05, .24, BLK, { pos: [dx, .025, 0] })); }
    for (const y of [.58, .36]) for (let i = 0; i < 5; i++) g.add(box(.092, .12, .06, i % 2 ? WHITE : RED, { pos: [-.184 + .092 * i, y, .05] }));
    ghost(g, 0, .42, .1, .5, .52);
    const drop = k => { g.visible = k > 0; const f = Math.min(1, k / .75), b = k > .75 && k < 1 ? .07 * Math.sin((k - .75) / .25 * PI) : 0; g.position.y = L + 1.1 * (1 - f * f) + b; };
    return { g, drop };
  }
  // camera: three shots (wide truck, medium push, close insert) summing to the beat
  const shots = (d, a, b, c, tx, sd, ty) => { ty = ty || .46; return cuts([
    [d[0], HH(punch(truck([tx, ty, -.3], { dur: d[0], dist0: a, dist1: a - .15, h0: .65, h1: .55, a0: -5, a1: 4, fov0: 42, fov1: 42 }), [2.5]), sd)],
    [d[1], HH(pushIn([tx + .06, ty, -.3], { dur: d[1], dist0: b, dist1: b - .25, h0: .85, h1: .7, a0: 5, a1: -3, fov0: 42, fov1: 42 }), sd + 1)],
    [d[2], HH(insert([tx - .04, ty, -.3], { dur: d[2], dist0: c, dist1: c - .12, h0: .4, h1: .3, a0: -4, a1: 3, fov0: 40, fov1: 40 }), sd + 2)]
  ]); };
  const finish = (Wd, S, occ, fixed) => { Wd.heroes = [S.OV, S.PT]; Wd.center = [0, 0]; Wd.occ = occ; Wd.fixed = [S.sign].concat(fixed); };

  // ---------------------------------------------------------------- 0. HOOK 0-14: close on the oven display "שבת", pull out to the oven, the pot and the hotplate; "?"
  function hook(dur) {
    const Wd = kWf(); const S = mkBase(Wd, 0);
    const qT = tag(Wd, '?', 'grey', .6);
    Wd.on(t => {
      S.heat(t, .12 + .08 * Math.sin(t * 2)); S.win(t, .35 + .1 * Math.sin(t * 2.4));
      S.sign.visible = t > 2.9; S.OV.rotation.z = .01 * Math.sin(t * 2.4); S.dTx.material.opacity = .75 + .25 * Math.sin(t * 5);
      S.faces(t, { talk: t > 2 ? .7 * talkAmt(t, 41) : 0, smile: .1, look: t > 2 ? [-.8, -.1] : [0, 0] }, { talk: t > 8 ? .45 * talkAmt(t, 17) : 0, smile: .2, look: [.8, .1] });
      qT.set([-.2, 1.4, .1], popE(P(3.5, 4.3, t)) * (1 + .09 * Math.sin(t * 4)), .08 * Math.sin(t * 3));
    });
    Wd.mustSee = [{ g: S.disp, name: 'oven display', from: .3, to: 2.8, minW: .04 }, { g: S.OV, name: 'oven', from: 3.5, to: 14, minW: .1 }, { g: S.PT, name: 'pot', from: 3.5, to: 14, minW: .08 }, { g: S.HPL, name: 'hotplate', from: 4, to: 14, minW: .08 }];
    finish(Wd, S, [qT.g], []); Wd.qPos = [-.25, -.3]; Wd.qSize = .8;
    Wd.cam = cuts([
      [3, HH(pullOut([OX + .1, .55, -.1], { dur: 3, dist0: 2.2, dist1: 3.4, h0: .15, h1: .35, a0: -8, a1: 4, fov0: 36, fov1: 40 }), 1)],
      [5, HH(punch(truck([-.45, .46, -.3], { dur: 5, dist0: 5.6, dist1: 5.4, h0: .65, h1: .55, a0: -5, a1: 4, fov0: 42, fov1: 42 }), [1.3]), 2)],
      [6, HH(pullOut([-.5, .46, -.3], { dur: 6, dist0: 5.4, dist1: 6.0, h0: .5, h1: .9, a0: 5, a1: -4, fov0: 42, fov1: 42 }), 3)]
    ]);
    return Wd;
  }

  // ---------------------------------------------------------------- 1. BEAT 14-28: line graph - steady low green line beside a jagged thermostat line that fades out; tags "חום" "קבוע"
  function s1(dur) {
    const Wd = kWf(); const S = mkBase(Wd, 0); const G = mkGraph(Wd, -.15, 1.5, .8);
    const tN = tag2(Wd, 'חום', 'קבוע', 'blue');
    Wd.on(t => {
      G.upd(t, sm(P(1.2, 5, t)), sm(P(5.2, 8, t)), sm(P(4.5, 8.5, t)));
      G.g.scale.setScalar(.8 * (.75 + .25 * popE(P(.2, 1.1, t))));
      S.heat(t, 0); S.win(t, .3);
      tN.set([1.3, 1.5, .1], popE(P(5.6, 6.4, t)) * (1 + .04 * Math.sin(t * 3)));
      S.faces(t, { talk: .8 * talkAmt(t, 41), smile: .2, look: [-.3, .6] }, { talk: .15 * talkAmt(t, 17), smile: .2, look: [.5, .6] });
    });
    Wd.mustSee = [{ g: G.g, name: 'graph plate', from: 1.2, to: 14, minW: .14 }];
    finish(Wd, S, [tN.a.g, tN.b.g], [G.g]);
    Wd.cam = shots([4.6, 4.7, 4.7], 5.8, 5.5, 5.6, -.15, 5);
    return Wd;
  }

  // ---------------------------------------------------------------- 2. BEAT 28-42: small oven icon "=" small hotplate icon; the real hotplate glows softly; tag "פלטה"
  function s2(dur) {
    const Wd = kWf(); const S = mkBase(Wd, 0); const E = mkEqual(Wd, -.85, 1.5, .8);
    const tN = tag(Wd, 'פלטה', 'orange', .68);
    Wd.on(t => {
      const heat = sm(P(1.5, 4, t));
      E.upd(t, popE(P(2, 2.8, t)), heat); E.g.scale.setScalar(.8 * (.75 + .25 * popE(P(.3, 1.2, t))));
      S.heat(t, .75 * heat); S.win(t, .3);
      tN.set([-1.9, 1.3, .1], popE(P(4.2, 5, t)) * (1 + .04 * Math.sin(t * 3)), .03 * Math.sin(t * 3));
      S.faces(t, { talk: .8 * talkAmt(t, 41), smile: .3, look: [-.8, .3] }, { talk: .15 * talkAmt(t, 17), smile: .3, look: [-.5, .3] });
    });
    Wd.mustSee = [{ g: E.g, name: 'equals plate', from: 1.2, to: 14, minW: .14 }, { g: S.HPL, name: 'hotplate', from: 1, to: 14, minW: .1 }];
    finish(Wd, S, [tN.g], [E.g]);
    Wd.cam = shots([4.6, 4.7, 4.7], 5.9, 5.6, 5.7, -.7, 9);
    return Wd;
  }

  // ---------------------------------------------------------------- 3. BEAT 42-56 (good): "erev Shabbat" calendar + clock; the door glows, the pot shape appears behind the window; green check; tags "לפני" "שבת"
  function s3(dur) {
    const Wd = kWf(); const S = mkBase(Wd, 0); const C = mkClockCal(Wd, -.35, 1.5, .8);
    const ck = mark3d(Wd, 'check', .5), sk = shock(Wd, 0x66ff88), tN = tag2(Wd, 'לפני', 'שבת', 'green');
    Wd.on(t => {
      C.upd(t, sm(P(.6, 3.2, t))); C.g.scale.setScalar(.8 * (.75 + .25 * popE(P(.2, 1.1, t))));
      S.heat(t, 0); S.win(t, sm(P(1.2, 2.6, t)), true);
      const k = popE(P(2.6, 3.4, t)); S.sil.visible = k > .02; S.sil.scale.setScalar(.6 + .4 * Math.min(1, k)); S.sil.position.x = .12 * (1 - Math.min(1, k));
      const cr = markSet(Wd, ck, [1.6, 1.3, .1], popE(P(3.6, 4.3, t)) * (.75 + .05 * Math.sin(t * 4)), .06 * Math.sin(t * 3));
      sk.set([cr.p[0], cr.p[1], cr.p[2] - .2], P(3.6, 4.3, t), 1.0);
      tN.set([1.3, 1.5, .1], popE(P(4.6, 5.4, t)) * (1 + .04 * Math.sin(t * 3)));
      const good = sm(P(3.4, 4.2, t));
      S.faces(t, { talk: .7 * talkAmt(t, 41), smile: .2 + .8 * good, look: [-.4, .4] }, { talk: .25 * talkAmt(t, 17), smile: .3 + .5 * good, look: [.6, .2] });
    });
    Wd.mustSee = [{ g: C.g, name: 'erev shabbat plate', from: 1.2, to: 14, minW: .14 }, { g: S.winG, name: 'oven window', from: 3.6, to: 14, minW: .08 }];
    finish(Wd, S, [tN.a.g, tN.b.g, ck.g], [C.g]);
    Wd.cam = shots([4.6, 4.7, 4.7], 5.8, 5.5, 5.6, -.1, 13);
    return Wd;
  }

  // ---------------------------------------------------------------- 4. BEAT 56-72 (bad, 16 s): the pot is out beside the oven, slides toward the door; a barrier drops between; red cross; tags "אסור" "להחזיר"
  function s4(dur) {
    const Wd = kWf(); const S = mkBase(Wd, 0); const BR = mkBarrier(Wd, 0);
    const ck = mark3d(Wd, 'cross', .5), sk = shock(Wd, 0xff6a5a), tN = tag2(Wd, 'אסור', 'להחזיר', 'orange');
    Wd.on(t => {
      S.heat(t, 0); S.win(t, .55, true);
      const k = 1 - sm(P(.2, .9, t)); S.sil.visible = k > .02; S.sil.scale.setScalar(.6 + .4 * k);
      const slide = sm(P(1.0, 2.4, t)) * (1 - .35 * sm(P(3.2, 4.4, t)));
      S.PT.position.x = PX + .21 * slide; S.PT.rotation.z = .02 * Math.sin(t * 6) * (slide > .05 ? 1 : 0);
      BR.drop(P(1.9, 3.1, t));
      const cr = markSet(Wd, ck, [GX + .1, 1.35, .1], popE(P(3.3, 4, t)) * (.75 + .05 * Math.sin(t * 4)), .06 * Math.sin(t * 3));
      sk.set([cr.p[0], cr.p[1], cr.p[2] - .2], P(3.3, 4, t), 1.0);
      tN.set(belowOf(Wd, cr.p, .45), popE(P(4.6, 5.4, t)) * (1 + .04 * Math.sin(t * 3)));
      const bad = sm(P(3, 3.8, t));
      S.faces(t, { talk: .5 * talkAmt(t, 41), smile: -.6 * bad, look: [-.8, 0], surprise: t > 3.2 ? 1 : 0 }, { talk: .5 * talkAmt(t, 17), smile: .1 - .7 * bad, look: [.8, 0], surprise: t > 3.2 ? 1 : 0 });
    });
    Wd.mustSee = [{ g: BR.g, name: 'barrier', from: 3.2, to: 16, minW: .05 }, { g: S.PT, name: 'pot', from: 1, to: 16, minW: .1 }, { g: S.OV, name: 'oven', from: 1, to: 16, minW: .12 }];
    finish(Wd, S, [tN.a.g, tN.b.g, ck.g], [BR.g]);
    Wd.cam = shots([5.0, 5.5, 5.5], 5.8, 5.5, 5.6, -.1, 17, .38);
    return Wd;
  }

  // ---------------------------------------------------------------- 5. BEAT 72-86: split plate - right flat hotplate, left oven with its outline, "not equal" plaque; tag "שונה"
  function s5(dur) {
    const Wd = kWf(); const S = mkBase(Wd, 0); const SP = mkSplit(Wd, -.15, 1.5, .8);
    const tN = tag(Wd, 'שונה', 'blue', .66);
    Wd.on(t => {
      SP.upd(t, popE(P(1.5, 2.3, t)), sm(P(.8, 3, t))); SP.g.scale.setScalar(.8 * (.75 + .25 * popE(P(.2, 1.1, t))));
      S.heat(t, .4 * sm(P(.8, 3, t))); S.win(t, .6, true);
      tN.set([1.4, 1.5, .1], popE(P(3.4, 4.2, t)) * (1 + .05 * Math.sin(t * 3)), .04 * Math.sin(t * 3));
      S.faces(t, { talk: .5 * talkAmt(t, 41), smile: .2, look: [.3, .5] }, { talk: .5 * talkAmt(t, 17), smile: .2, look: [-.3, .5] });
    });
    Wd.mustSee = [{ g: SP.g, name: 'split plate', from: 1.2, to: 14, minW: .16 }];
    finish(Wd, S, [tN.g], [SP.g]);
    Wd.cam = shots([4.6, 4.7, 4.7], 5.8, 5.5, 5.6, -.15, 21);
    return Wd;
  }

  // ---------------------------------------------------------------- 6. BEAT 86-100: large cut-away of the oven, the hollow space glows and pulses; tag "חלל"; the real door window glows the same colour
  function s6(dur) {
    const Wd = kWf(); const S = mkBase(Wd, 0); const CA = mkCutaway(Wd, -.3, 1.52, .8);
    const tN = tag(Wd, 'חלל', 'gold', .68);
    Wd.on(t => {
      const k = sm(P(.6, 2.2, t));
      CA.upd(t, k); CA.g.scale.setScalar(.8 * (.75 + .25 * popE(P(.2, 1.1, t))));
      S.heat(t, 0); S.win(t, k, true);
      tN.set([1.5, 1.6, .1], popE(P(2.6, 3.4, t)) * (1 + .05 * Math.sin(t * 3)), .04 * Math.sin(t * 3));
      S.faces(t, { talk: .6 * talkAmt(t, 41), smile: .3, look: [-.4, .6] }, { talk: .2 * talkAmt(t, 17), smile: .4, look: [.4, .6] });
    });
    Wd.mustSee = [{ g: CA.g, name: 'cut-away', from: 1.2, to: 14, minW: .14 }];
    finish(Wd, S, [tN.g], [CA.g]);
    Wd.cam = shots([4.6, 4.7, 4.7], 5.8, 5.6, 5.7, -.2, 25, .5);
    return Wd;
  }

  // ---------------------------------------------------------------- ANSWER 100-120: both smiling side by side, the hotplate at the side, the cut-away on the wall, the sign "שבת"; no cross
  function answerBg(dur) {
    const LIFT = 1.5;
    const Wd = kWf(); const S = mkBase(Wd, LIFT, { px: -1.45, ox: 1.5, hx: -2.95, hs: .7, sx: -2.0, sy: 1.0 });
    const CA = mkCutaway(Wd, .1, 2.55, .45);
    Wd.on(t => {
      S.heat(t, .2 + .08 * Math.sin(t * 2)); S.win(t, .7, true); CA.upd(t, 1);
      S.OV.rotation.z = .015 * Math.sin(t * 1.8);
      S.faces(t, { talk: .25 * talkAmt(t, 41), smile: 1, look: [-.3, 0] }, { talk: .25 * talkAmt(t, 62), smile: 1, look: [.3, 0] });
    });
    finish(Wd, S, [], [CA.g]); Wd.mustSee = [{ g: S.OV, name: 'oven', from: 1, to: 20, minW: .08 }, { g: S.PT, name: 'pot', from: 1, to: 20, minW: .08 }]; Wd.ansD = 6.4;
    Wd.camAns = cuts([[20, HH(crane([0, 1.6, -1.0], { dur: 20, dist0: 5.2, dist1: 4.8, h0: .3, h1: .5, a0: 8, a1: -6, fov0: 42, fov1: 42, ease: 'out' }), 28)]]);
    return Wd;
  }

  return { hook, scenes: [s1, s2, s3, s4, s5, s6], answer: answerBg };
};

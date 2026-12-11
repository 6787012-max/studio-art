// shabbat-g57 story (11/12/2026) - food on an electric urn on Shabbat (section C of storyboards_v39.md). Objects only, no human figures.
// Built from shabbat-g56 (frame-fit block, tags, faces, camera helpers). Heroes: the pastry TRAY and the flat SEPARATOR (upside-down tray), side by side; the urn is a prop.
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
  const L0 = .28, UH = .93, SPH = .35, TX = -1.5, SPX = -.25, UX = 1.1, HZ0 = -.3;   // counter lift, urn lid height, separator height; tray, separator, urn x on the counter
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
  // the baking tray: a SHALLOW metal tray (thin rim, darker inside) seen from a slightly high angle, with three large golden crescent pastries lying inside it
  function trayParts(par, o) {
    o = o || {}; const pk = o.pk || 1, TW = 1.1, TD = .8, RH = o.rh || .18, PY = o.py || .05;
    const RIM = o.rim || 0xdfe4ec, RIMT = o.rimt || 0xf4f6fa, FL1 = o.fl1 || 0x6d7683, FL2 = o.fl2 || 0x4a525e;
    par.add(box(TW - .04, .03, TD - .04, FL1, { pos: [0, .015, 0] }));                            // dark inner floor
    par.add(box(TW - .14, .012, TD - .14, FL2, { pos: [0, .036, 0], ink: false }));               // darker inside liner
    par.add(box(TW, RH, .03, RIM, { pos: [0, RH / 2, TD / 2 - .015] })); par.add(box(TW, RH, .03, RIM, { pos: [0, RH / 2, -TD / 2 + .015] }));
    par.add(box(.03, RH, TD, RIM, { pos: [-TW / 2 + .015, RH / 2, 0] })); par.add(box(.03, RH, TD, RIM, { pos: [TW / 2 - .015, RH / 2, 0] }));
    par.add(box(TW + .04, .022, .05, RIMT, { pos: [0, RH + .008, TD / 2 - .005] })); par.add(box(TW + .04, .022, .05, RIMT, { pos: [0, RH + .008, -TD / 2 + .005] }));
    par.add(box(.05, .022, TD + .04, RIMT, { pos: [-TW / 2 + .005, RH + .008, 0] })); par.add(box(.05, .022, TD + .04, RIMT, { pos: [TW / 2 - .005, RH + .008, 0] }));
    // three pastries: each a crescent of five rolled bumps (3+ parts), golden brown with a light top and dark baked tips (pk = size, bigger and brighter on the copies)
    const cxs = o.big ? [-.34, 0, .34] : [-.34, 0, .34], arc = o.big ? .09 : .17;
    cxs.forEach((cx, k) => {
      const R = [.052, .07, .085, .07, .052].map(r => r * (o.big ? 1.2 : 1));
      for (let i = 0; i < 5; i++) {
        const a = (i - 2) * .55, x = cx + arc * Math.sin(a) * (k % 2 ? -1 : 1), z = -.04 + .15 * (Math.cos(a) - .8);
        const m = ball(R[i], i === 0 || i === 4 ? (o.big ? 0xd9923a : 0xb87430) : (o.big ? 0xf2ab3e : 0xd8923a), { pos: [x, PY + R[i] * .6, z] }); m.scale.set(1.15, .72, 1.0); par.add(m);
        par.add(box(R[i] * .9, .014, R[i] * .35, o.big ? 0xffe39a : 0xf6c870, { pos: [x, PY + R[i] * 1.2, z], ink: false }));
      }
    });
  }
  // the separator: a flat upside-down metal tray (flat top plate, aprons) standing on four short legs = a tray stand, silver, wider than the urn lid
  function sepParts(par) {
    const C1 = 0xdde3ee, C2 = 0xb4bccb;
    par.add(box(1.0, .04, .76, C1, { pos: [0, .30, 0] }));
    par.add(box(1.0, .16, .04, C2, { pos: [0, .22, .36] })); par.add(box(1.0, .16, .04, C2, { pos: [0, .22, -.36] }));
    par.add(box(.04, .16, .68, C2, { pos: [-.48, .22, 0] })); par.add(box(.04, .16, .68, C2, { pos: [.48, .22, 0] }));
    par.add(box(1.06, .025, .82, 0xf0f3f8, { pos: [0, .338, 0] }));
    for (const x of [-.44, .44]) for (const z of [-.32, .32]) { par.add(box(.07, .15, .07, 0x7d8696, { pos: [x, .075, z] })); par.add(box(.1, .02, .1, 0x5e6675, { pos: [x, .01, z] })); }
    for (const z of [-.2, .2]) par.add(box(.8, .012, .03, 0x8f98a8, { pos: [0, .356, z], ink: false }));
  }
  // the urn (a prop, no face): black base, tall steel cylinder, flat lid, tap, water gauge, red power light, cable to a wall socket
  function urnParts(par, Wd) {
    par.add(cyl(.42, .44, .1, BLK, { pos: [0, .05, 0] }));
    par.add(cyl(.34, .34, .72, SILV, { pos: [0, .46, 0] }));
    par.add(cyl(.36, .35, .04, 0xb5bfcc, { pos: [0, .84, 0] }));
    par.add(cyl(.34, .36, .07, 0xd9dfe8, { pos: [0, .895, 0] }));
    par.add(box(.1, .1, .08, BLK, { pos: [0, .26, .35] })); par.add(box(.05, .05, .14, 0x444444, { pos: [0, .22, .41] })); par.add(box(.16, .04, .04, RED, { pos: [0, .33, .37] }));
    par.add(box(.06, .46, .02, 0x9fd8ff, { pos: [.2, .5, .29] }));
    const lamp = box(.07, .07, .03, RED, { pos: [-.17, .3, .31], ink: false }); par.add(lamp);
    const LG = new THREE.Group(); LG.position.set(-.17, .3, .36); par.add(LG); const gl = glowAt(LG, .6, 0xff3030, .01);
    par.add(box(.035, .035, 1.15, BLK, { pos: [0, .03, -.98] })); par.add(box(.035, .17, .035, BLK, { pos: [0, .1, -1.55] })); par.add(box(.16, .22, .04, WHITE, { pos: [0, .2, -1.58] }));
    const ug = ghost(par, 0, .7, .46, .6, .5);
    return { lamp, gl, ug };
  }
  // the set: wall, counter, Shabbat sign, hero TRAY with pastries, hero SEPARATOR, the urn. L = counter height
  function mkBase(Wd, L, o) {
    o = o || {}; L = L === undefined ? L0 : L;
    const tx = o.tx === undefined ? TX : o.tx, spx = o.spx === undefined ? SPX : o.spx, ux = o.ux === undefined ? UX : o.ux;
    const add = (m, p) => { m.position.set(p[0], p[1], p[2]); Wd.add(m); return m; };
    add(box(14, 6, .3, WALLC), [0, 3, -2.05]);
    add(box(14, .12, 6, 0x9a6a3a), [0, -.06, .5]);
    add(box(9, L, 2.4, WOOD), [0, L / 2, -.7]); add(box(9, .06, .05, DWOOD), [0, L - .03, .52]);
    const sign = texPlane(.62, .24, drawText('שבת', INK), { cw: 320 }); sign.position.set(o.sx === undefined ? -2.5 : o.sx, L + (o.sy === undefined ? 1.08 : o.sy), WZ + .03); Wd.add(sign);
    const TR = new THREE.Group(); TR.position.set(tx, L, HZ0); Wd.add(TR); trayParts(TR);
    const trF = face(Wd, { w: .3, parent: TR, pos: [0, .095, .405], seed: 41 });
    const SP = new THREE.Group(); SP.position.set(spx, L + (o.sepOn ? UH : 0), HZ0); Wd.add(SP); sepParts(SP);
    const spF = face(Wd, { w: .28, parent: SP, pos: [0, .22, .385], seed: 58 });
    const UR = new THREE.Group(); UR.position.set(ux, L, HZ0); Wd.add(UR); const u = urnParts(UR, Wd);
    const S = { sign, TR, trF, SP, spF, UR, L, ux, tx, spx, ug: u.ug };
    S.pow = (t, k) => { u.lamp.material.color.set(0x5a1010).lerp(new THREE.Color(0xff3a2a), cl(k * (.85 + .15 * Math.sin(t * 5)), 0, 1)); u.gl.material.opacity = .01 + .7 * k * (.8 + .2 * Math.sin(t * 4)); };
    S.faces = (t, a, b) => { trF.set(t, a); spF.set(t, b); };
    return S;
  }
  // flat shape on the wall from a list of path commands
  const shp = fn => { const s = new THREE.Shape(); fn(s); return new THREE.ShapeGeometry(s, 16); };
  const part = (par, geo, col, x, y, z) => { const m = new THREE.Mesh(geo, flat(col)); m.position.set(x || 0, y || 0, z || 0); par.add(m); return m; };
  const rect = (w, h) => new THREE.PlaneGeometry(w, h);
  // a backing plate in the wall's own material and colour, 0.015 in front of the wall, no outline
  const plate = (par, w, h) => { const m = box(w, h, .03, WALLC, { ink: false }); m.position.set(0, 0, -.035); par.add(m); return m; };
  // a line segment from p0 to p1 made of one flat rectangle
  function seg(par, p0, p1, w, col, z) {
    const dx = p1[0] - p0[0], dy = p1[1] - p0[1], m = part(par, rect(Math.hypot(dx, dy) + w * .6, w), col, (p0[0] + p1[0]) / 2, (p0[1] + p1[1]) / 2, z || 0);
    m.rotation.z = Math.atan2(dy, dx); return m;
  }
  const flameShape = (w, h) => shp(p => {
    p.moveTo(0, -.5 * h); p.bezierCurveTo(.6 * w, -.5 * h, .62 * w, -.02 * h, .2 * w, .2 * h); p.bezierCurveTo(.2 * w, .34 * h, .06 * w, .4 * h, 0, .5 * h);
    p.bezierCurveTo(-.08 * w, .34 * h, -.3 * w, .3 * h, -.3 * w, .06 * h); p.bezierCurveTo(-.66 * w, -.1 * h, -.58 * w, -.5 * h, 0, -.5 * h);
  });
  // a big flame icon (dark outline, orange, gold core)
  function flameIcon(par, x, y, s) {
    const F = new THREE.Group(); F.position.set(x, y, 0); F.scale.setScalar(s); par.add(F);
    part(F, flameShape(.74, 1.0), 0x2b2b33, 0, 0, 0); part(F, flameShape(.66, .92), ORG, 0, -.005, .004); part(F, flameShape(.4, .6), GOLD, 0, -.12, .008);
    return F;
  }
  // wall diagram 1: small urn icon  =  flame icon (urn on the right, flame on the left)
  function mkEq(Wd, x, y, s) {
    const g = new THREE.Group(); g.position.set(x, y, WZ + .02); g.scale.setScalar(s); Wd.add(g);
    ghost(g, 0, 0, .05, 2.0, .8); plate(g, 2.4, 1.0);
    const U = new THREE.Group(); U.position.set(.68, 0, 0); g.add(U);
    part(U, rect(.52, .7), 0x2b2b33, 0, 0, 0); part(U, rect(.48, .66), SILV, 0, 0, .004); part(U, rect(.6, .1), BLK, 0, -.33, .008); part(U, rect(.56, .07), 0xd0d6e0, 0, .33, .008);
    part(U, rect(.05, .3), 0x9fd8ff, .15, 0, .01); part(U, rect(.12, .05), BLK, 0, -.2, .01);
    const lamp = part(U, rect(.08, .08), RED, -.12, -.08, .012);
    const eq = new THREE.Group(); g.add(eq); part(eq, rect(.46, .1), 0x2b2b33, 0, .09, 0); part(eq, rect(.46, .1), 0x2b2b33, 0, -.09, 0);
    const F = flameIcon(g, -.68, 0, .8);
    const upd = (t, a, b, c) => {
      U.scale.setScalar(Math.max(.001, a)); eq.scale.setScalar(Math.max(.001, b)); eq.rotation.z = .05 * Math.sin(t * 3) * b;
      F.scale.set(.8 * Math.max(.001, c) * (1 + .04 * Math.sin(t * 7)), .8 * Math.max(.001, c) * (1 + .1 * Math.sin(t * 9)), 1); F.rotation.z = .05 * Math.sin(t * 5);
      lamp.material.color.set(0x7a1010).lerp(new THREE.Color(0xff3a2a), .5 + .5 * Math.sin(t * 5));
    };
    upd(0, 0, 0, 0);
    return { g, upd };
  }
  // wall diagram 2a: cross-section of the urn - water, and the heating coil at the bottom drawn connected to the urn wall
  function mkXsUrn(Wd, x, y, s) {
    const g = new THREE.Group(); g.position.set(x, y, WZ + .02); g.scale.setScalar(s); Wd.add(g);
    ghost(g, 0, 0, .05, 1.2, .9); plate(g, 1.3, 1.0);
    part(g, rect(.74, .9), 0x2b2b33, 0, 0, 0); part(g, rect(.7, .86), 0xdfe5ee, 0, 0, .004); part(g, rect(.56, .66), 0x2b2b33, 0, .06, .008); part(g, rect(.52, .62), 0xa8d8ff, 0, .06, .012);
    part(g, rect(.84, .1), BLK, 0, -.46, .008); part(g, rect(.5, .05), 0xd0d6e0, 0, .45, .008);
    const pts = []; for (let i = 0; i <= 8; i++) pts.push([-.24 + i * .06, -.17 + (i % 2 ? .07 : -.07)]);
    const lead = [seg(g, [-.4, -.17], [-.26, -.17], .045, 0x2b2b33, .02), seg(g, [.4, -.17], [.26, -.17], .045, 0x2b2b33, .02)];
    const bolts = [-.355, .355].map(bx => part(g, rect(.07, .11), 0x555a66, bx, -.17, .024));
    const coil = []; for (let i = 0; i < 8; i++) coil.push(seg(g, pts[i], pts[i + 1], .03, 0x8a5a4a, .026));
    const arrows = []; for (let i = 0; i < 3; i++) { const a = new THREE.Group(); a.position.set(-.2 + i * .2, .02, .03); g.add(a); part(a, rect(.03, .16), 0xffffff, 0, 0, 0); part(a, shp(p => { p.moveTo(-.055, .06); p.lineTo(.055, .06); p.lineTo(0, .15); p.lineTo(-.055, .06); }), 0xffffff, 0, .06, 0); arrows.push(a); }
    const hot = new THREE.Color(0xff6a1a), cold = new THREE.Color(0x8a5a4a);
    const upd = (t, k) => {
      coil.forEach((m, i) => { const q = cl(k * 1.6 - i * .08, 0, 1) * (.85 + .15 * Math.sin(t * 6 + i)); m.material.color.copy(cold).lerp(hot, cl(q, 0, 1)); });
      arrows.forEach((a, i) => { const f = ((t * .5 + i * .33) % 1); a.visible = k > .4; a.position.y = -.05 + f * .5; a.children.forEach(m => m.material.opacity = 1); a.scale.setScalar(Math.max(.001, k) * (1 - .4 * f)); });
    };
    upd(0, 0);
    return { g, upd };
  }
  // wall diagram 2b: a pot standing above a stove flame, with a clear gap between them
  function mkXsPot(Wd, x, y, s) {
    const g = new THREE.Group(); g.position.set(x, y, WZ + .02); g.scale.setScalar(s); Wd.add(g);
    ghost(g, 0, 0, .05, 1.2, .9); plate(g, 1.3, 1.0);
    part(g, rect(.9, .07), 0x2b2b33, 0, -.42, 0); part(g, rect(.1, .12), 0x2b2b33, -.36, -.34, 0); part(g, rect(.1, .12), 0x2b2b33, .36, -.34, 0);
    part(g, rect(.7, .46), 0x2b2b33, 0, .2, 0); part(g, rect(.66, .42), 0xa0a6b4, 0, .2, .004); part(g, rect(.56, .26), 0xa8d8ff, 0, .15, .008);
    part(g, rect(.76, .06), 0x2b2b33, 0, .46, .004); part(g, rect(.72, .04), 0xd0d6e0, 0, .46, .008);
    const fl = [-.2, 0, .2].map(fx => flameIcon(g, fx, -.22, .3));
    // the gap: a double arrow between the flame tips and the pot bottom
    seg(g, [.44, -.02], [.44, -.1], .03, 0x2b2b33, .02); part(g, shp(p => { p.moveTo(-.05, .02); p.lineTo(.05, .02); p.lineTo(0, .09); p.lineTo(-.05, .02); }), 0x2b2b33, .44, -.0, .02);
    part(g, shp(p => { p.moveTo(-.05, -.02); p.lineTo(.05, -.02); p.lineTo(0, -.09); p.lineTo(-.05, -.02); }), 0x2b2b33, .44, -.1, .02);
    const upd = (t, k) => { fl.forEach((F, i) => { const q = Math.max(.001, k); F.scale.set(.3 * q * (1 + .05 * Math.sin(t * 7 + i)), .3 * q * (1 + .12 * Math.sin(t * 9 + i * 2)), 1); F.rotation.z = .06 * Math.sin(t * 5 + i); }); };
    upd(0, 0);
    return { g, upd };
  }
  // a road barrier; drop(k) lets it fall onto the counter at (x, L, z)
  function mkBarrier(Wd, L, x, z) {
    const g = new THREE.Group(); g.position.set(x, L, z); g.visible = false; Wd.add(g);
    for (const dx of [-.2, .2]) { g.add(box(.055, .66, .055, BLK, { pos: [dx, .33, 0] })); g.add(box(.1, .05, .24, BLK, { pos: [dx, .025, 0] })); }
    for (const y of [.58, .36]) for (let i = 0; i < 5; i++) g.add(box(.092, .12, .06, i % 2 ? WHITE : RED, { pos: [-.184 + .092 * i, y, .05] }));
    ghost(g, 0, .42, .1, .5, .52);
    const drop = k => { g.visible = k > 0; const f = Math.min(1, k / .75), b = k > .75 && k < 1 ? .07 * Math.sin((k - .75) / .25 * PI) : 0; g.position.y = L + 1.1 * (1 - f * f) + b; };
    return { g, drop };
  }
  // a half-transparent copy of the tray (the "ghost" tray that must not stand on the urn)
  function mkGhostTray(Wd) {
    const g = new THREE.Group(); g.visible = false; Wd.add(g); trayParts(g);
    const mats = []; g.traverse(o => { if (o.isMesh) { o.material = o.material.clone(); o.material.transparent = true; o.material.depthWrite = false; mats.push(o.material); } });
    return { g, setA(a) { mats.forEach(m => m.opacity = a); g.visible = a > .01; } };
  }
  // camera: three shots (wide truck, medium push, close insert) summing to the beat; every shot keeps the whole counter in view
  const shots = (d, a, b, c, tx, sd, ty) => {
    ty = ty === undefined ? .6 : ty;
    return cuts([
      [d[0], HH(punch(truck([tx, ty, -.3], { dur: d[0], dist0: a, dist1: a - .15, h0: .6, h1: .5, a0: -5, a1: 4, fov0: 42, fov1: 42, shift: [.4, 0, 0] }), [2.5]), sd)],
      [d[1], HH(pushIn([tx + .05, ty, -.3], { dur: d[1], dist0: b, dist1: b - .25, h0: .75, h1: .6, a0: 5, a1: -3, fov0: 42, fov1: 42 }), sd + 1)],
      [d[2], HH(insert([tx - .03, ty, -.3], { dur: d[2], dist0: c, dist1: c - .1, h0: .4, h1: .3, a0: -4, a1: 3, fov0: 40, fov1: 40 }), sd + 2)]
    ]);
  };
  const finish = (Wd, S, occ, fixed) => { Wd.heroes = [S.TR, S.SP]; Wd.center = [0, 0]; Wd.occ = occ; Wd.fixed = [S.sign, S.UR].concat(fixed); };
  const arcTo = (a, b, u, lift) => [lerp(a[0], b[0], u), lerp(a[1], b[1], u) + lift * Math.sin(PI * u), lerp(a[2], b[2], u)];

  // ---------------------------------------------------------------- 0. HOOK 0-14: close on the pastry tray, pull out to the urn beside it; "?"
  function hook(dur) {
    const Wd = kWf(); const S = mkBase(Wd);
    const qT = tag(Wd, '?', 'grey', .6);
    Wd.on(t => {
      S.pow(t, .35 + .35 * sm(P(4, 8, t)) + .1 * Math.sin(t * 2));
      S.sign.visible = t > 2.9; S.ug.visible = t > 3.2; S.TR.rotation.z = .03 * Math.sin(t * 2.4);
      S.faces(t, { talk: t > 3 ? .7 * talkAmt(t, 41) : 0, smile: .1, look: t > 2 ? [.8, -.1] : [0, 0] }, { talk: t > 8 ? .45 * talkAmt(t, 17) : 0, smile: .2, look: [-.8, .1] });
      qT.set([S.ux + .2, L0 + 1.45, .1], popE(P(3.5, 4.3, t)) * (1 + .09 * Math.sin(t * 4)), .08 * Math.sin(t * 3));
    });
    Wd.mustSee = [{ g: S.TR, name: 'tray', from: 3.5, to: 14, minW: .08 }, { g: S.UR, name: 'urn', from: 3.5, to: 14, minW: .08 }];
    ghost(S.TR, 0, .2, .4, .9, .4); ghost(S.SP, 0, .2, .41, .9, .36);
    finish(Wd, S, [qT.g], []); Wd.qPos = [-.4, -.3]; Wd.qSize = .8;
    Wd.cam = cuts([
      [3, HH(pullOut([TX, L0 + .2, -.1], { dur: 3, dist0: 1.7, dist1: 3.0, h0: .15, h1: .35, a0: -8, a1: 4, fov0: 36, fov1: 40 }), 1)],
      [5, HH(punch(truck([-.25, .6, -.3], { dur: 5, dist0: 4.6, dist1: 4.4, h0: .6, h1: .5, a0: -5, a1: 4, fov0: 42, fov1: 42, shift: [.4, 0, 0] }), [1.3]), 2)],
      [6, HH(pullOut([-.25, .6, -.3], { dur: 6, dist0: 4.4, dist1: 5.0, h0: .5, h1: .9, a0: 5, a1: -4, fov0: 42, fov1: 42 }), 3)]
    ]);
    return Wd;
  }

  // ---------------------------------------------------------------- 1. BEAT 14-28: a dotted arrow rises from the tray to the urn's flat lid, a "?" beside it; the urn's red light glows
  function s1(dur) {
    const Wd = kWf(); const S = mkBase(Wd);
    const AR = new THREE.Group(); AR.position.set(0, 0, .05); Wd.add(AR);
    const A = [TX + .68, L0 + .12, -.05], B = [UX - .5, L0 + 1.12, .05], dots = [];
    for (let i = 0; i < 9; i++) {   // flat dashes along the arc (no round dots), each turned along the path
      const p = arcPt(A, B, i / 9, .55), p0 = arcPt(A, B, Math.max(0, i / 9 - .04), .55), p1 = arcPt(A, B, Math.min(1, i / 9 + .04), .55);
      const m = box(.12, .045, .04, BLU, { pos: p }); m.rotation.z = Math.atan2(p1[1] - p0[1], p1[0] - p0[0]); AR.add(m); dots.push(m);
    }
    const pe0 = arcPt(A, B, .93, .55), head = new THREE.Group(); head.position.set(B[0], B[1], B[2]); head.rotation.z = Math.atan2(B[1] - pe0[1], B[0] - pe0[0]); AR.add(head);
    part(head, shp(p => { p.moveTo(-.04, .13); p.lineTo(.19, 0); p.lineTo(-.04, -.13); p.lineTo(-.04, .13); }), BLU);
    ghost(AR, -.1, L0 + .75, .06, 1.9, .9);
    const q = tag(Wd, '?', 'grey', .56);
    Wd.on(t => {
      S.pow(t, .25 + .75 * sm(P(.5, 3, t)));
      dots.forEach((m, i) => { const k = popE(P(.8 + i * .4, 1.2 + i * .4, t)); m.visible = k > .02; m.scale.setScalar(k * (1 + .3 * Math.max(0, Math.sin(t * 5 - i)))); });
      const k = popE(P(4.6, 5.2, t)); head.visible = k > .02; head.scale.setScalar(k); head.position.x = B[0] + .05 * Math.max(0, Math.sin(t * 3.5));
      q.set([S.ux + .1, L0 + 1.55, .1], popE(P(5.3, 6, t)) * (1 + .1 * Math.sin(t * 4)), .1 * Math.sin(t * 3));
      S.faces(t, { talk: .8 * talkAmt(t, 41), smile: .1, look: [.8, .4] }, { talk: .3 * talkAmt(t, 17), smile: 0, look: [.8, .3], surprise: t > 5.3 && t < 9 ? .5 : 0 });
    });
    Wd.mustSee = [{ g: AR, name: 'dotted arrow', from: 5.4, to: 14, minW: .1 }, { g: S.UR, name: 'urn', from: 1, to: 14, minW: .08 }];
    finish(Wd, S, [q.g], [AR]);
    Wd.cam = shots([4.6, 4.7, 4.7], 4.5, 4.2, 3.9, -.2, 5, .75);
    return Wd;
  }

  // ---------------------------------------------------------------- 2. BEAT 28-42 (bad): a ghost copy of the tray lands right on the urn lid; barrier drops on the counter; red cross; tag "ישירות"
  function s2(dur) {
    const Wd = kWf(); const S = mkBase(Wd); const GT = mkGhostTray(Wd); const BR = mkBarrier(Wd, L0, UX - .55, HZ0 + .12);
    const ck = mark3d(Wd, 'cross', .5), sk = shock(Wd, 0xff6a5a), tN = tag(Wd, 'ישירות', 'orange', .72);
    Wd.on(t => {
      S.pow(t, .8 + .2 * sm(P(1, 3, t)));
      const k = P(.6, 1.8, t); GT.setA(.42 * sm(P(.6, 1.2, t))); GT.g.position.set(UX, L0 + UH + .02 + .9 * (1 - k * k) + (k > .8 && k < 1 ? .05 * Math.sin((k - .8) / .2 * PI) : 0), HZ0);
      BR.drop(P(1.0, 1.9, t));
      const cr = markSet(Wd, ck, [UX - .7, L0 + 1.35, .1], popE(P(1.6, 2.3, t)) * (.75 + .05 * Math.sin(t * 4)), .06 * Math.sin(t * 3));
      sk.set([cr.p[0], cr.p[1], cr.p[2] - .2], P(1.6, 2.3, t), 1.0);
      tN.set([UX + .3, L0 + 1.5, .1], popE(P(2.5, 3.3, t)), .03 * Math.sin(t * 3));
      const bad = sm(P(1.5, 2.2));
      S.faces(t, { talk: .6 * talkAmt(t, 41), smile: -.6 * bad, look: [.8, .3], surprise: t > 1.6 && t < 7 ? 1 : 0 }, { talk: .5 * talkAmt(t, 17), smile: -.6 * bad, look: [.8, .3], surprise: t > 1.6 && t < 7 ? 1 : 0 });
    });
    Wd.mustSee = [{ g: S.UR, name: 'urn', from: 1, to: 14, minW: .08 }, { g: BR.g, name: 'barrier', from: 1.6, to: 14, minW: .05 }];
    finish(Wd, S, [tN.g, ck.g], [BR.g, GT.g]);
    Wd.cam = shots([4.6, 4.7, 4.7], 4.4, 4.1, 3.8, -.2, 9, .75);
    return Wd;
  }

  // ---------------------------------------------------------------- 3. BEAT 42-56: wall plate: urn icon = flame icon; tags "כמו" "אש"
  function s3(dur) {
    const Wd = kWf(); const S = mkBase(Wd); const E = mkEq(Wd, -.5, 1.22, 1.0);
    const tN = tag2(Wd, 'כמו', 'אש', 'orange');
    Wd.on(t => {
      S.pow(t, .8 + .1 * Math.sin(t * 2));
      E.g.scale.setScalar(.8 + .2 * popE(P(.2, 1.0, t)));
      E.upd(t, popE(P(.8, 1.6, t)), popE(P(2.2, 3.0, t)), popE(P(3.6, 4.6, t)));
      tN.set([-1.8, 1.0, .1], popE(P(5, 5.8, t)) * (1 + .04 * Math.sin(t * 3)));
      S.faces(t, { talk: .8 * talkAmt(t, 41), smile: .2, look: [.4, .7] }, { talk: .2 * talkAmt(t, 17), smile: .1, look: [-.4, .7] });
    });
    Wd.mustSee = [{ g: E.g, name: 'flame plate', from: 1, to: 14, minW: .14 }];
    finish(Wd, S, [tN.a.g, tN.b.g], [E.g]);
    Wd.cam = shots([4.6, 4.7, 4.7], 4.4, 4.1, 3.8, -.4, 13, .75);
    return Wd;
  }

  // ---------------------------------------------------------------- 4. BEAT 56-72 (16 s): two wall cross-sections: the urn (coil connected to its wall) and a pot above a flame with a gap; tags "מחובר" "סיר"
  function s4(dur) {
    const Wd = kWf(); const S = mkBase(Wd, L0, { sx: -2.95 }); const XU = mkXsUrn(Wd, -.05, 1.25, 1.0), XP = mkXsPot(Wd, -1.4, 1.25, 1.0);
    const t1 = tag(Wd, 'מחובר', 'blue', .56), t2 = tag(Wd, 'סיר', 'orange', .44);
    Wd.on(t => {
      S.pow(t, .6);
      XU.g.scale.setScalar(1.0 * (.8 + .2 * popE(P(.2, 1, t)))); XP.g.scale.setScalar(1.0 * (.8 + .2 * popE(P(5.5, 6.3, t))));
      XU.upd(t, sm(P(1.2, 4.5, t))); XP.upd(t, popE(P(6, 7, t)));
      t1.set([1.15, 1.35, .1], popE(P(4.8, 5.6, t)) * (1 + .04 * Math.sin(t * 3)));
      t2.set([-2.55, 1.35, .1], popE(P(8.5, 9.3, t)) * (1 + .04 * Math.sin(t * 3)));
      S.faces(t, { talk: .8 * talkAmt(t, 41), smile: .1, look: [.5, .7] }, { talk: .2 * talkAmt(t, 17), smile: .1, look: [-.5, .7] });
    });
    Wd.mustSee = [{ g: XU.g, name: 'urn cross-section', from: 1, to: 16, minW: .14 }, { g: XP.g, name: 'pot cross-section', from: 6, to: 16, minW: .14 }];
    finish(Wd, S, [t1.g, t2.g], [XU.g, XP.g]); Wd.fixed = Wd.fixed.filter(o => o !== S.UR);   // the urn is only a background prop here: tags may sit beside/over it, away from the two diagrams
    Wd.cam = shots([5.0, 5.5, 5.5], 4.7, 4.5, 4.3, -.7, 17, .75);
    return Wd;
  }

  // faceless copies that go onto the urn (no face on anything that sits on the urn)
  const mkSepCopy = Wd => { const g = new THREE.Group(); Wd.add(g); sepParts(g); ghost(g, 0, .2, .45, 1.0, .14); return g; };
  const mkTrayCopy = Wd => { const g = new THREE.Group(); Wd.add(g); trayParts(g, { big: 1, rh: .11, py: .06, rim: 0x4d5663, rimt: 0x6a7482, fl1: 0x343a44, fl2: 0x262b33 }); g.scale.setScalar(1.15); ghost(g, 0, .1, .45, 1.0, .18); return g; };
  // wall diagram of the layers: urn at the bottom / blue stop line / separator / tray with three pastries (flat, outlined)
  function mkLayers(Wd, x, y, s) {
    const g = new THREE.Group(); g.position.set(x, y, WZ + .02); g.scale.setScalar(s); Wd.add(g);
    ghost(g, 0, -.13, .05, 1.3, 1.1); plate(g, 1.5, 1.3);
    const INKC = 0x2b2b33;
    const U = new THREE.Group(); U.position.set(0, -.42, 0); g.add(U);   // layer 1: the urn
    part(U, rect(.6, .5), INKC, 0, 0, 0); part(U, rect(.56, .46), SILV, 0, .01, .004); part(U, rect(.68, .08), BLK, 0, -.25, .008); part(U, rect(.07, .07), RED, -.14, -.03, .012);
    const BLn = new THREE.Group(); BLn.position.set(0, -.08, 0); g.add(BLn);   // layer 2: the blue stop line
    const bl = part(BLn, rect(1.15, .05), BLU, 0, 0, .01); bl.material = new THREE.MeshBasicMaterial({ color: BLU, side: THREE.DoubleSide, transparent: true });
    const SPl = new THREE.Group(); SPl.position.set(0, .06, 0); g.add(SPl);   // layer 3: the separator (flat plate on short legs)
    part(SPl, rect(1.08, .09), INKC, 0, 0, 0); part(SPl, rect(1.04, .06), 0xdde3ee, 0, 0, .004);
    for (const lx of [-.46, .46]) part(SPl, rect(.07, .07), INKC, lx, -.07, 0);
    const TRl = new THREE.Group(); TRl.position.set(0, .3, 0); g.add(TRl);   // layer 4: the tray with three pastries
    part(TRl, rect(1.16, .22), INKC, 0, 0, 0); part(TRl, rect(1.12, .18), 0xdfe4ec, 0, 0, .004); part(TRl, rect(1.04, .1), 0x6d7683, 0, .03, .008);
    [-.34, 0, .34].forEach(px => { const m = part(TRl, new THREE.CircleGeometry(.1, 20), 0xd8923a, px, .12, .012); m.scale.set(1.4, .75, 1); });
    const upd = (t, a, b, c, d) => {
      const sc = (o, k) => { o.scale.setScalar(Math.max(.001, k)); o.visible = k > .01; };
      sc(U, a); bl.material.opacity = cl(b, 0, 1) * (.75 + .25 * Math.sin(t * 6)); BLn.visible = b > .01; BLn.scale.set(Math.max(.001, b), 1, 1); sc(SPl, c); sc(TRl, d);
      TRl.position.y = .3 + .02 * Math.sin(t * 3) * d;
    };
    upd(0, 0, 0, 0, 0);
    return { g, upd };
  }

  // ---------------------------------------------------------------- 5. BEAT 72-86 (good): a FACELESS copy of the separator slides onto the urn lid; blue stop line; green check; tags "עוד" "כלי"
  function s5(dur) {
    const Wd = kWf(); const S = mkBase(Wd); const SC = mkSepCopy(Wd);
    const BL = new THREE.Group(); BL.position.set(UX, L0 + UH - .03, HZ0); Wd.add(BL); const bm = [];
    for (const z of [-.4, .4]) bm.push(part(BL, new THREE.BoxGeometry(1.1, .035, .035), BLU, 0, 0, z));
    for (const x of [-.53, .53]) bm.push(part(BL, new THREE.BoxGeometry(.035, .035, .8), BLU, x, 0, 0));
    bm.forEach(m => { m.material.transparent = true; }); const blg = glowAt(BL, 1.9, 0x4a8aff, .01);
    const ck = mark3d(Wd, 'check', .5), tN = tag2(Wd, 'עוד', 'כלי', 'blue');
    const FROM = [UX + 1.5, L0 + .02, HZ0], TO = [UX, L0 + UH, HZ0];
    Wd.on(t => {
      S.pow(t, .7);
      const u = sm(P(1.2, 4.2, t)), p = arcTo(FROM, TO, u, .5); SC.position.set(p[0], p[1], p[2]); SC.rotation.z = .08 * Math.sin(PI * u); SC.visible = t > .9;
      const kk = P(4.3, 5.0, t); BL.visible = kk > 0; const pul = .75 + .25 * Math.sin(t * 6);
      bm.forEach(m => m.material.opacity = Math.min(1, kk * 1.4) * pul); blg.material.opacity = .01 + .55 * Math.min(1, kk) * pul; BL.scale.setScalar(1 + .06 * Math.sin(PI * Math.min(1, kk)));
      markSet(Wd, ck, [TX - .2, L0 + 1.1, .1], popE(P(4.6, 5.3, t)) * (.72 + .05 * Math.sin(t * 4)), .06 * Math.sin(t * 3));
      tN.set([TX + .4, L0 + 1.7, .1], popE(P(5.6, 6.4, t)) * (1 + .04 * Math.sin(t * 3)));
      S.faces(t, { talk: .5 * talkAmt(t, 41), smile: .8 * sm(P(4.3, 5, t)), look: [.9, .5] }, { talk: .7 * talkAmt(t, 17), smile: 1 * sm(P(4.3, 5, t)), look: [.4, .3] });
    });
    Wd.mustSee = [{ g: BL, name: 'stop line', from: 5, to: 14, minW: .1 }, { g: SC, name: 'separator copy on urn', from: 4.4, to: 14, minW: .1 }, { g: S.UR, name: 'urn', from: 1, to: 14, minW: .08 }];
    ghost(BL, 0, -.005, .45, 1.2, .05);
    finish(Wd, S, [tN.a.g, tN.b.g, ck.g], [BL, SC]);
    Wd.cam = shots([4.6, 4.7, 4.7], 4.8, 4.4, 4.0, -.2, 21, .75);
    return Wd;
  }

  // ---------------------------------------------------------------- 6. BEAT 86-100 (good): a FACELESS copy of the pastry tray settles onto the separator copy on the urn; wall diagram of the layers; warm waves; green check; tag "מפסיק"
  function s6(dur) {
    const Wd = kWf(); const S = mkBase(Wd); const SC = mkSepCopy(Wd), TC = mkTrayCopy(Wd);
    SC.position.set(UX, L0 + UH, HZ0);
    const waves = [];
    for (let j = 0; j < 6; j++) { const w = new THREE.Group(); Wd.add(w); const ms = []; for (let i = 0; i < 7; i++) { const m = new THREE.Mesh(new THREE.BoxGeometry(.11, .028, .02), flat(j % 2 ? ORG : 0xff7a3a)); m.material.transparent = true; w.add(m); ms.push(m); } waves.push({ w, ms, c: j < 3 ? -.95 : .95, ph: (j % 3) / 3 }); }
    const ck = mark3d(Wd, 'check', .5), tN = tag(Wd, 'מפסיק', 'green', .72);
    const FROM = [UX + 1.6, L0 + .02, HZ0], TO = [UX, L0 + UH + SPH, HZ0];
    Wd.on(t => {
      S.pow(t, .7); S.sign.visible = false;
      const u = sm(P(1.2, 4.6, t)), p = arcTo(FROM, TO, u, .7); TC.position.set(p[0], p[1], p[2]); TC.rotation.z = -.06 * Math.sin(PI * u); TC.visible = t > .9;
      const wk = sm(P(5, 6, t));
      waves.forEach((o, j) => {
        const f = ((t * .3 + o.ph) % 1), y0 = L0 + UH + SPH + .1 + f * .8; o.w.visible = wk > .01;
        o.ms.forEach((m, i) => { m.position.set(UX + o.c + (i - 3) * .09, y0 + .04 * Math.sin(i * 1.6 + t * 4 + j), HZ0 + .1); m.material.opacity = Math.sin(PI * f) * .85 * wk; });
      });
      markSet(Wd, ck, [UX + 1.35, L0 + 1.0, .1], popE(P(4.8, 5.5, t)) * (.72 + .05 * Math.sin(t * 4)), .06 * Math.sin(t * 3));
      tN.set([UX + 1.25, L0 + 1.9, .1], popE(P(5.8, 6.6, t)) * (1 + .04 * Math.sin(t * 3)));
      S.faces(t, { talk: .6 * talkAmt(t, 41), smile: 1 * sm(P(4.5, 5.3, t)), look: [.7, .4] }, { talk: .3 * talkAmt(t, 17), smile: .8 * sm(P(4.5, 5.3, t)), look: [.7, .4] });
    });
    Wd.mustSee = [{ g: S.UR, name: 'urn', from: 1, to: 14, minW: .08 }, { g: SC, name: 'separator copy on urn', from: 4.8, to: 14, minW: .1 }, { g: TC, name: 'tray copy on urn', from: 4.8, to: 14, minW: .1 }];
    finish(Wd, S, [tN.g, ck.g], [SC, TC]);
    Wd.cam = cuts([
      [4.6, HH(punch(truck([.1, .8, -.3], { dur: 4.6, dist0: 5.0, dist1: 4.8, h0: 2.4, h1: 2.3, a0: -5, a1: 4, fov0: 42, fov1: 42, shift: [.4, 0, 0] }), [1.8]), 25)],
      [4.7, HH(pushIn([.25, .85, -.3], { dur: 4.7, dist0: 4.6, dist1: 4.4, h0: 2.3, h1: 2.1, a0: 6, a1: -3, fov0: 42, fov1: 42 }), 26)],
      [4.7, HH(insert([.3, .9, -.3], { dur: 4.7, dist0: 4.3, dist1: 4.1, h0: 2.1, h1: 2.0, a0: -4, a1: 3, fov0: 40, fov1: 40 }), 27)]
    ]);
   return Wd;
  }

  // ---------------------------------------------------------------- ANSWER 100-120: the faceless stack stays on the urn; both heroes smile on the counter beside it; sign "שבת"; no cross
  function answerBg(dur) {
    const LIFT = 1.15;
    const Wd = kWf(); const S = mkBase(Wd, LIFT, { tx: -1.7, spx: -.55, ux: 1.7, sx: .55, sy: .9 });
    const rb = box(2.5, .12, 1.0, DWOOD); rb.position.set(-1.15, LIFT + .06, HZ0); Wd.add(rb); S.TR.position.y = LIFT + .12; S.SP.position.y = LIFT + .12;   // a low wooden board under the two heroes
    const SC = mkSepCopy(Wd), TC = mkTrayCopy(Wd); SC.position.set(1.7, LIFT + UH, HZ0); TC.position.set(1.7, LIFT + UH + SPH, HZ0); TC.scale.setScalar(1.0);
    ghost(S.TR, 0, .26, .4, .9, .3); ghost(S.SP, 0, .26, .41, .9, .3);
    Wd.on(t => {
      S.pow(t, .5 + .1 * Math.sin(t * 2));
      S.TR.rotation.z = .035 * Math.sin(t * 1.8); S.SP.rotation.z = .03 * Math.sin(t * 1.6 + 1);
      TC.position.y = LIFT + UH + SPH + .012 * Math.sin(t * 2);
      S.faces(t, { talk: .25 * talkAmt(t, 41), smile: 1, look: [.3, 0] }, { talk: .25 * talkAmt(t, 62), smile: 1, look: [-.3, 0] });
    });
    finish(Wd, S, [], [SC, TC]); Wd.mustSee = [{ g: S.TR, name: 'tray', from: 1, to: 20, minW: .06 }, { g: S.SP, name: 'separator', from: 1, to: 20, minW: .06 }, { g: TC, name: 'stack on urn', from: 1, to: 20, minW: .04 }]; Wd.ansD = 6.4;
    Wd.camAns = cuts([[20, HH(crane([0, 1.6, -1.0], { dur: 20, dist0: 5.2, dist1: 4.8, h0: .3, h1: .5, a0: 8, a1: -6, fov0: 42, fov1: 42, ease: 'out' }), 28)]]);
    return Wd;
  }

  return { hook, scenes: [s1, s2, s3, s4, s5, s6], answer: answerBg };
};

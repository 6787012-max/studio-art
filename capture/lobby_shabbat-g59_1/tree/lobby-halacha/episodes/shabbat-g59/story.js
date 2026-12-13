// shabbat-g59 story (13/12/2026) - taking a tissue out on Shabbat when the printed letters across the slit come apart (section C of storyboards_v41.md). Objects only, no human figures.
// Built from shabbat-g58 (frame-fit block, tags, camera helpers). Heroes: two flat TISSUE PACKS side by side on the counter (A light blue with the printed word across the slit, B mint plain), faces on the front edges.
// Key diagram: a wall plate showing the top of pack A: one slit across the middle, the word נעים split into upper and lower halves that move apart when the slit opens.
window.STORY = function (K) {
  const { THREE, box, mkWorld, cuts, pullOut, truck, crane, insert, handheld, punch, pushIn, face, talkAmt,
          mark3d, popE, ease, prog, texPlane, bill, fitText, FONT } = K;
  const PI = Math.PI, sm = ease.sm, P = (a, b, t) => prog(t, a, b);
  const HH = (c, sd) => handheld(c, .03, sd);
  const cl = (x, a, b) => Math.min(b, Math.max(a, x));
  const WZ = -1.87, WP = -1.885;                     // wall plates: texts just in front of the wall (face at -1.9); backing plates 0.015 in front, wall material, no outline
  const WALLC = 0xf1dcb8;
  const RED = 0xd42a2a, GRN = 0x3f9a4a, GOLD = 0xffd060, BLU = 0x2f6ad0, GREY = 0x9a9a9a, DGRY = 0x5a5a5a;
  const WOOD = 0xb07d48, DWOOD = 0x8a5a34, ORG = 0xe8802a, INK = '#1f2a44', INKC = 0x2b2b33;
  const SBLUE = 0x2f6ad0, SDARK = 0x1f4f9f, PAGEC = 0xfffdf4;
  const GRNC = new THREE.Color(GRN), DGRYC = new THREE.Color(DGRY);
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
  // two words = two text planes (one canvas per word), placed as one block, right-to-left (w1 on the right)
  const tag2 = (Wd, w1, w2, style) => {
    const ww = .5, hh = .36, a = bb(Wd, ww, hh, drawTag(w1, ST[style]), 360), b = bb(Wd, ww, hh, drawTag(w2, ST[style]), 360);
    return { a, b, set(pos, sc) {
      if (!Wd.camObj || sc <= .01) { a.set(pos, 0); b.set(pos, 0); return; }
      const r = placeFit(Wd, pos, ww * 2 + .03, hh, sc, .6, .3, 0), rt = new THREE.Vector3(1, 0, 0).applyQuaternion(Wd.camObj.quaternion).multiplyScalar((ww + .03) / 2 * r.s);
      a.set([r.p[0] + rt.x, r.p[1] + rt.y, r.p[2] + rt.z], r.s); b.set([r.p[0] - rt.x, r.p[1] - rt.y, r.p[2] - rt.z], r.s);
    } };
  };

  const lerp = (a, b, k) => a + (b - a) * k;

  // ---------------------------------------------------------------- props
  const L0 = .28, HZ = -.3, AX = -.45, BX = .65, DX = 2.3, DY = 1.1;   // counter top, heroes' depth, pack A x, pack B x, wall diagram centre
  const PCOL = 0x8cc8f0, PTOP = 0xb9def7, BCOL = 0x8fdcae, BTOP = 0xbdeed2;
  const flat = col => new THREE.MeshBasicMaterial({ color: col, side: THREE.DoubleSide });
  // a clear measuring plane (draws nothing) in front of a prop or diagram, so the checks see where it really is
  function ghost(par, x, y, z, w, h) { const m = texPlane(w, h, () => {}, { cw: 64 }); m.position.set(x, y, z); m.material.depthWrite = false; par.add(m); return m; }
  const part = (par, geo, col, x, y, z) => { const m = new THREE.Mesh(geo, flat(col)); m.position.set(x || 0, y || 0, z || 0); par.add(m); return m; };
  const rect = (w, h) => new THREE.PlaneGeometry(w, h);
  const shp = fn => { const s = new THREE.Shape(); fn(s); return new THREE.ShapeGeometry(s, 16); };
  // a backing plate in the wall's own material and colour, 0.015 in front of the wall, no outline
  const plate = (par, w, h) => { const m = box(w, h, .03, WALLC, { ink: false }); m.position.set(0, 0, -.035); par.add(m); return m; };
  const WORD = 'נעים';
  // a tissue pack lying flat: body, lighter top, a face on the front edge. Pack A (printed) also carries the word across the slit on its top.
  function mkPack(Wd, x, L, z, col, topCol, seed, printed) {
    const G = new THREE.Group(); G.position.set(x, L, z); Wd.add(G);
    ghost(G, 0, .17, .33, .9, .34);
    G.add(box(.92, .34, .62, col, { pos: [0, .17, 0] }));
    G.add(box(.84, .02, .54, topCol, { pos: [0, .35, 0], ink: false }));
    if (printed) {
      const top = texPlane(.8, .5, (c, W, H) => {
        c.direction = 'rtl'; c.textAlign = 'center'; c.textBaseline = 'middle';
        let fs = H * .55; c.font = `700 ${fs}px ${FONT}`; const w = c.measureText(WORD).width; if (w > W * .8) { fs *= W * .8 / w; c.font = `700 ${fs}px ${FONT}`; }
        c.fillStyle = '#14408f'; c.fillText(WORD, W / 2, H * .5);
        c.fillStyle = '#22252e'; c.beginPath(); c.roundRect(W * .04, H * .485, W * .92, H * .03, H * .015); c.fill();
      }, { cw: 512 });
      top.rotation.x = -PI / 2; top.position.set(0, .365, 0); G.add(top);
    }
    const fc = face(Wd, { w: .36, parent: G, pos: [0, .17, .32], seed });
    return { G, fc };
  }
  // a thin flat white sheet. k1 0..1: rises out of the slit, tilted (low); k2 0..1: slides left and lies down on the counter
  function mkTissue(Wd, S) {
    const G = new THREE.Group(); G.visible = false; Wd.add(G); G.add(box(.46, .012, .34, 0xffffff, { pos: [0, 0, 0] })); ghost(G, 0, .02, 0, .46, .34).rotation.x = -PI / 2;
    return { G, set(k1, k2) {
      G.visible = k1 > .001;
      G.position.set(lerp(S.ax, S.ts, k2), lerp(S.L + .26 + .13 * k1, S.L + .012, k2), lerp(HZ, -.05, k2));
      G.rotation.z = lerp(.55 * k1, 0, k2);
    } };
  }
  // a dashed outline lying flat on the counter where pack B stood (= there is no other pack)
  function mkDash(Wd, x, L, z) {
    const g = new THREE.Group(); g.position.set(x, L + .008, z); Wd.add(g);
    const m = texPlane(1.12, .8, (c, W, H) => {
      c.setLineDash([W * .035, W * .03]); c.lineWidth = H * .035; c.strokeStyle = '#4a4a4a'; c.beginPath(); c.roundRect(W * .05, H * .05, W * .9, H * .9, H * .12); c.stroke();
    }, { cw: 512 });
    m.rotation.x = -PI / 2; g.add(m); m.material.opacity = 0; g.visible = false;
    return { g, set(a) { g.visible = a > .01; m.material.opacity = a; } };
  }
  // a flat light arrow on the counter from x0 to x1 (grows with k)
  function mkArrow(Wd, L, x0, x1, z) {
    const g = new THREE.Group(); g.position.set(0, L + .014, z); Wd.add(g);
    const f = new THREE.Group(); f.rotation.x = -PI / 2; g.add(f);
    const sh = part(f, rect(1, .15), GOLD, 0, 0, 0), hd = part(f, shp(p => { p.moveTo(0, .17); p.lineTo(0, -.17); p.lineTo(.26, 0); p.lineTo(0, .17); }), GOLD, 0, 0, 0);
    sh.material.transparent = true; sh.material.opacity = .9; hd.material.transparent = true; hd.material.opacity = .9; g.visible = false;
    const len = x1 - x0 - .26;
    return { g, set(t, k) {
      g.visible = k > .01; const Ls = Math.max(.001, len * k);
      sh.scale.x = Ls; sh.position.x = x0 + Ls / 2; hd.position.x = x0 + Ls; f.scale.y = 1 + .12 * Math.sin(t * 5);
    } };
  }
  // the set: wall, counter, Shabbat sign (with a soft glow plate behind it), pack A, pack B, the tissue
  function mkBase(Wd, L, o) {
    o = o || {}; L = L === undefined ? L0 : L;
    const add = (m, p) => { m.position.set(p[0], p[1], p[2]); Wd.add(m); return m; };
    add(box(14, 6, .3, WALLC), [0, 3, -2.05]);
    add(box(14, .12, 6, 0x9a6a3a), [0, -.06, .5]);
    add(box(9, L, 2.4, WOOD), [0, L / 2, -.7]); add(box(9, .06, .05, DWOOD), [0, L - .03, .52]);
    const sx = o.sx === undefined ? -1.0 : o.sx, sy = L + (o.sy === undefined ? .98 : o.sy);
    const sign = texPlane(.9, .34, drawText('שבת', INK), { cw: 320 }); sign.position.set(sx, sy, WZ + .03); Wd.add(sign);
    const sglow = part(Wd.root || { add: m => Wd.add(m) }, rect(1.25, .62), GOLD, sx, sy, WZ - .0);
    sglow.material.transparent = true; sglow.material.opacity = 0; sglow.position.set(sx, sy, WZ + .005);
    const ax = o.ax === undefined ? AX : o.ax, bx = o.bx === undefined ? BX : o.bx;
    const A = mkPack(Wd, ax, L, HZ, PCOL, PTOP, 71, true), B = mkPack(Wd, bx, L, HZ, BCOL, BTOP, 58, false);
    const S = { sign, sglow, A, B, L, ax, bx, ts: ax - .85 };
    S.T = mkTissue(Wd, S);
    S.faces = (t, a, b) => { A.fc.set(t, a); B.fc.set(t, b); };
    return S;
  }
  const finish = (Wd, S, occ, fixed, heroes) => { Wd.heroes = heroes || [S.A.G, S.B.G]; Wd.center = [0, 0]; Wd.occ = occ; Wd.fixed = [S.sign].concat(fixed || []); };

  // ---------------------------------------------------------------- the wall diagram: the TOP of pack A. A slit across the middle, the word נעים in two halves.
  // Upper half letters + upper blue half move up, lower ones move down; the dark slit between them grows and a white tissue shows in it.
  const PWd = 1.3, PHd = .95;
  const drawHalf = up => (c, CW, CH) => {
    c.save(); c.beginPath(); c.rect(0, up ? 0 : CH / 2, CW, CH / 2); c.clip();
    c.direction = 'rtl'; c.textAlign = 'center'; c.textBaseline = 'middle';
    let fs = CH * .62; c.font = `700 ${fs}px ${FONT}`; const w = c.measureText(WORD).width; if (w > CW * .84) { fs *= CW * .84 / w; c.font = `700 ${fs}px ${FONT}`; }
    c.fillStyle = '#14408f'; c.fillText(WORD, CW / 2, CH * .5); c.restore();
  };
  function mkDiag(Wd, x, y) {
    const g = new THREE.Group(); g.position.set(x, y, WZ + .02); Wd.add(g);
    ghost(g, 0, 0, .05, PWd + .1, PHd + .1); plate(g, PWd + .36, PHd + .3);
    const UG = new THREE.Group(), DG = new THREE.Group(); g.add(UG); g.add(DG);
    part(UG, rect(PWd + .06, PHd / 2 + .03), INKC, 0, PHd / 4, .004); part(UG, rect(PWd, PHd / 2), PCOL, 0, PHd / 4, .008);
    part(DG, rect(PWd + .06, PHd / 2 + .03), INKC, 0, -PHd / 4, .004); part(DG, rect(PWd, PHd / 2), PCOL, 0, -PHd / 4, .008);
    const U = texPlane(PWd, PHd, drawHalf(true), { cw: 512 }), D = texPlane(PWd, PHd, drawHalf(false), { cw: 512 });
    U.position.z = .03; D.position.z = .03; UG.add(U); DG.add(D);
    const slit = part(g, rect(PWd + .06, 1), 0x22252e, 0, 0, .016);
    const strip = part(g, rect(PWd * .8, 1), 0xffffff, 0, 0, .02); strip.visible = false;
    const glow = part(g, rect(PWd * .95, PHd * .56), ORG, 0, 0, .014); glow.material.transparent = true; glow.material.opacity = 0;
    const PG = { g };
    // gap 0..1 (slit closed .. wide open), gl 0..1 glow, bl 0..1 blink strength
    PG.upd = (t, gap, gl, bl) => {
      const gp = cl(gap, 0, 1) * .3; UG.position.y = gp / 2; DG.position.y = -gp / 2;
      slit.scale.y = .03 + gp; strip.visible = gp > .03; strip.scale.y = Math.max(.001, gp * .8);
      glow.material.opacity = cl(gl || 0, 0, 1) * (.35 + .25 * Math.sin(t * 6));
      const o = (bl || 0) > .01 ? (Math.sin(t * 7) > 0 ? 1 : .3) : 1; U.material.opacity = o; D.material.opacity = o;
    };
    PG.upd(0, 0, 0, 0);
    return PG;
  }

  // camera: three shots (wide truck, medium push, close insert) summing to the beat; every shot keeps both heroes in view
  const shots = (d, a, b, c, tx, sd, ty) => {
    ty = ty === undefined ? .6 : ty;
    return cuts([
      [d[0], HH(punch(truck([tx, ty, -.3], { dur: d[0], dist0: a, dist1: a - .15, h0: .6, h1: .5, a0: -5, a1: 4, fov0: 40, fov1: 40, shift: [.4, 0, 0] }), [2.5]), sd)],
      [d[1], HH(pushIn([tx + .05, ty, -.3], { dur: d[1], dist0: b, dist1: b - .25, h0: .75, h1: .6, a0: 5, a1: -3, fov0: 40, fov1: 40 }), sd + 1)],
      [d[2], HH(insert([tx - .03, ty, -.3], { dur: d[2], dist0: c, dist1: c - .1, h0: .4, h1: .3, a0: -4, a1: 3, fov0: 40, fov1: 40 }), sd + 2)]
    ]);
  };
  const wob = (t, a) => 1 + (a || .04) * Math.sin(t * 3);

  // ---------------------------------------------------------------- 0. HOOK 0-14: close-up on the printed word across the slit of pack A; pull out to both packs; "?"
  function hook(dur) {
    const Wd = kWf(); const S = mkBase(Wd);
    const qT = tag(Wd, '?', 'grey', .6);
    Wd.on(t => {
      S.sign.visible = false; S.sglow.visible = false;
      S.faces(t, { talk: t > 3 ? .7 * talkAmt(t, 41) : 0, smile: .1, look: t > 2 ? [.8, -.1] : [0, 0] }, { talk: t > 8 ? .45 * talkAmt(t, 17) : 0, smile: .2, look: [-.8, .1] });
      qT.set([.1, L0 + 1.35, .1], popE(P(3.5, 4.3, t)) * (1 + .09 * Math.sin(t * 4)), .08 * Math.sin(t * 3));
    });
    Wd.mustSee = [{ g: S.A.G, name: 'pack A', from: 3.2, to: 14, minW: .1 }, { g: S.B.G, name: 'pack B', from: 3.5, to: 14, minW: .08 }];
    finish(Wd, S, [qT.g], []); Wd.qPos = [.1, -.3]; Wd.qSize = .8;
    Wd.cam = cuts([
      [3, HH(pullOut([AX + .1, .55, HZ], { dur: 3, dist0: 1.7, dist1: 2.8, h0: .9, h1: .75, a0: -6, a1: 3, fov0: 36, fov1: 38 }), 1)],
      [5, HH(punch(truck([.1, .42, -.3], { dur: 5, dist0: 3.6, dist1: 3.4, h0: .6, h1: .5, a0: -5, a1: 4, fov0: 40, fov1: 40, shift: [.2, 0, 0] }), [1.3]), 2)],
      [6, HH(pullOut([.1, .42, -.3], { dur: 6, dist0: 3.5, dist1: 4.2, h0: .5, h1: .9, a0: 5, a1: -4, fov0: 40, fov1: 40 }), 3)]
    ]);
    return Wd;
  }

  // ---------------------------------------------------------------- 1. BEAT 14-28: the wall diagram appears, slit closed, the letters whole and glowing; tags "אותיות" and "פתח"
  function s1(dur) {
    const Wd = kWf(); const S = mkBase(Wd); const PG = mkDiag(Wd, DX, DY);
    const t1 = tag(Wd, 'אותיות', 'blue', .6), t2 = tag(Wd, 'פתח', 'orange', .5);
    Wd.on(t => {
      S.T.set(0, 0); S.sglow.visible = false;
      PG.g.scale.setScalar(Math.max(.001, popE(P(.4, 1.4, t))));
      PG.upd(t, 0, popE(P(1.5, 2.5, t)), 0);
      t1.set([1.15, 1.75, .1], popE(P(2.2, 3.0, t)) * wob(t), .03 * Math.sin(t * 3));
      t2.set([1.15, 1.15, .1], popE(P(3.2, 4.0, t)) * wob(t), .03 * Math.sin(t * 3));
      S.faces(t, { talk: .8 * talkAmt(t, 41), smile: .1, look: [.8, .4] }, { talk: .3 * talkAmt(t, 17), smile: 0, look: [.8, .3] });
    });
    Wd.mustSee = [{ g: S.A.G, name: 'pack A', from: 1, to: 14, minW: .1 }, { g: PG.g, name: 'diagram closed', from: 1, to: 14, minW: .14 }];
    finish(Wd, S, [t1.g, t2.g], [PG.g]);
    Wd.cam = shots([4.6, 4.7, 4.7], 4.7, 4.5, 4.4, .55, 5);
    return Wd;
  }

  // ---------------------------------------------------------------- 2. BEAT 28-42: a tissue slides up out of pack A and lies beside it; the slit spreads, the letters split; tag "נפרדות"
  function s2(dur) {
    const Wd = kWf(); const S = mkBase(Wd); const PG = mkDiag(Wd, DX, DY);
    const t1 = tag(Wd, 'נפרדות', 'orange', .7);
    Wd.on(t => {
      S.sglow.visible = false;
      S.T.set(sm(P(1, 1.6, t)), sm(P(1.5, 3.8, t)));
      PG.upd(t, sm(P(1.6, 4, t)), 0, 0);
      t1.set([1.15, 1.6, .1], popE(P(4.6, 5.4, t)) * wob(t), .03 * Math.sin(t * 3));
      S.faces(t, { talk: .7 * talkAmt(t, 41), smile: .2, look: [.8, .4] }, { talk: .2 * talkAmt(t, 17), smile: .1, look: [.8, .3] });
    });
    Wd.mustSee = [{ g: PG.g, name: 'diagram split', from: 4.2, to: 14, minW: .14 }, { g: S.T.G, name: 'tissue', from: 5.2, to: 14, minW: .06 }, { g: S.A.G, name: 'pack A', from: 0, to: 14, minW: .1 }];
    finish(Wd, S, [t1.g], [PG.g]);
    Wd.cam = shots([4.6, 4.7, 4.7], 4.7, 4.5, 4.4, .55, 9);
    return Wd;
  }

  // ---------------------------------------------------------------- 3. BEAT 42-56: a "?" plane beside the diagram; the split letters blink; the "שבת" sign glows; tag "להפריד"
  function s3(dur) {
    const Wd = kWf(); const S = mkBase(Wd); const PG = mkDiag(Wd, DX, DY);
    const qT = tag(Wd, '?', 'grey', .5), t1 = tag(Wd, 'להפריד', 'orange', .7);
    Wd.on(t => {
      S.T.set(1, 1); S.sglow.visible = true; S.sglow.material.opacity = .55 * sm(P(1, 3, t)) * (.6 + .4 * Math.sin(t * 4));
      S.sign.scale.setScalar(1 + .06 * Math.sin(t * 3) * sm(P(1, 4, t)));
      PG.upd(t, 1, 0, sm(P(1.5, 2.5, t)));
      qT.set([1.15, 1.8, .1], popE(P(1.0, 1.8, t)) * (1 + .09 * Math.sin(t * 4)), .08 * Math.sin(t * 3));
      t1.set([1.15, 1.2, .1], popE(P(2.6, 3.4, t)) * wob(t), .03 * Math.sin(t * 3));
      S.faces(t, { talk: .5 * talkAmt(t, 41), smile: .2, look: [.6, .5] }, { talk: .3 * talkAmt(t, 17), smile: .1, look: [.6, .5] });
    });
    Wd.mustSee = [{ g: PG.g, name: 'diagram split', from: 1, to: 14, minW: .14 }, { g: qT.g, name: 'question plane', from: 2.2, to: 14, minW: .05 }];
    finish(Wd, S, [qT.g, t1.g], [PG.g]);
    Wd.cam = shots([4.6, 4.7, 4.7], 4.7, 4.5, 4.4, .55, 13);
    return Wd;
  }

  // ---------------------------------------------------------------- 4. BEAT 56-72 (16 s, good): pack B fades to a dashed outline; only pack A is solid; green check; tags "אין" "חבילה" "אחרת"
  function s4(dur) {
    const Wd = kWf(); const S = mkBase(Wd); const DS = mkDash(Wd, BX, L0, HZ);
    const ck = mark3d(Wd, 'check', .5), tN = tag2(Wd, 'אין', 'חבילה', 'green'), t3 = tag(Wd, 'אחרת', 'green', .5);
    Wd.on(t => {
      S.T.set(0, 0); S.sglow.visible = false; S.sign.visible = false;
      const k = sm(P(1.2, 3.2, t));
      S.B.G.scale.set(1, Math.max(.001, 1 - k), 1); S.B.G.visible = k < .99; DS.set(sm(P(2.4, 3.6, t)));
      markSet(Wd, ck, [.2, 2.0, .1], popE(P(1.2, 2.0, t)) * (.72 + .05 * Math.sin(t * 4)), .06 * Math.sin(t * 3));
      tN.set([-.1, 1.5, .1], popE(P(3.4, 4.2, t)) * wob(t));
      t3.set([-.1, 1.05, .1], popE(P(4.2, 5.0, t)) * wob(t), .03 * Math.sin(t * 3));
      S.faces(t, { talk: .8 * talkAmt(t, 41), smile: .8 * sm(P(1.2, 2, t)), look: [.6, .3] }, { talk: (1 - k) * .4 * talkAmt(t, 17), smile: .3, look: [-.6, .2] });
    });
    Wd.mustSee = [{ g: S.A.G, name: 'pack A', from: 0, to: 16, minW: .1 }, { g: DS.g, name: 'dashed outline of B', from: 3.6, to: 16, minW: .1 }];
    finish(Wd, S, [ck.g, tN.a.g, tN.b.g, t3.g], [DS.g], [S.A.G]);
    Wd.cam = shots([5.0, 5.5, 5.5], 3.9, 3.5, 3.2, .1, 17, .4);
    return Wd;
  }

  // ---------------------------------------------------------------- 5. BEAT 72-86 (good): pack A alone, a tissue comes out smoothly and lies beside it; the diagram splits; green check; tag "מותר"
  function s5(dur) {
    const Wd = kWf(); const S = mkBase(Wd); const PG = mkDiag(Wd, DX, DY); const DS = mkDash(Wd, BX, L0, HZ);
    const ck = mark3d(Wd, 'check', .5), tM = tag(Wd, 'מותר', 'green', .6);
    Wd.on(t => {
      S.sglow.visible = false; S.B.G.visible = false; DS.set(.6);
      S.T.set(sm(P(2, 2.6, t)), sm(P(2.5, 4.8, t)));
      PG.upd(t, sm(P(2.6, 5, t)), 0, 0);
      markSet(Wd, ck, [.3, 2.0, .1], popE(P(1.2, 2.0, t)) * (.72 + .05 * Math.sin(t * 4)), .06 * Math.sin(t * 3));
      tM.set([1.15, 1.4, .1], popE(P(2.6, 3.4, t)) * wob(t), .03 * Math.sin(t * 3));
      S.faces(t, { talk: .8 * talkAmt(t, 41), smile: .8 * sm(P(1.2, 2, t)), look: [.8, .4] }, {});
    });
    Wd.mustSee = [{ g: S.A.G, name: 'pack A', from: 0, to: 14, minW: .1 }, { g: S.T.G, name: 'tissue', from: 6.2, to: 14, minW: .06 }, { g: PG.g, name: 'diagram split', from: 5.2, to: 14, minW: .14 }];
    finish(Wd, S, [ck.g, tM.g], [PG.g, DS.g], [S.A.G]);
    Wd.cam = shots([4.6, 4.7, 4.7], 4.7, 4.5, 4.4, .55, 21);
    return Wd;
  }

  // ---------------------------------------------------------------- 6. BEAT 86-100: pack B becomes solid again and glows; a flat light arrow on the table points from the tissue to pack B; tags "חבילה" "אחרת"
  function s6(dur) {
    const Wd = kWf(); const S = mkBase(Wd); const AR = mkArrow(Wd, L0, S.ts + .38, BX - .1, .27);
    const glowB = part(Wd, rect(1.25, .9), GOLD, BX, L0 + .006, HZ); glowB.rotation.x = -PI / 2; glowB.material.transparent = true; glowB.material.opacity = 0;
    const tN = tag2(Wd, 'חבילה', 'אחרת', 'blue');
    Wd.on(t => {
      S.T.set(1, 1); S.sglow.visible = false; S.sign.visible = false;
      const b = popE(P(.4, 1.4, t)); S.B.G.visible = b > .01; S.B.G.scale.setScalar(Math.max(.001, b));
      glowB.material.opacity = .6 * sm(P(1.2, 2.4, t)) * (.6 + .4 * Math.sin(t * 5));
      AR.set(t, sm(P(2.2, 5, t)));
      tN.set([BX + .1, 1.5, .1], popE(P(3.0, 3.8, t)) * wob(t));
      S.faces(t, { talk: .3 * talkAmt(t, 41), smile: .2, look: [.9, .2] }, { talk: .7 * talkAmt(t, 17), smile: .7 * sm(P(1.2, 2, t)), look: [-.6, .3] });
    });
    Wd.mustSee = [{ g: S.B.G, name: 'pack B', from: 1.6, to: 14, minW: .1 }, { g: AR.g, name: 'arrow', from: 5.2, to: 14, minW: .1 }];
    finish(Wd, S, [tN.a.g, tN.b.g], [AR.g]);
    Wd.cam = shots([4.6, 4.7, 4.7], 4.5, 4.0, 3.6, -.4, 25, .4);
    return Wd;
  }

  // ---------------------------------------------------------------- ANSWER 100-120: both packs smile side by side, the tissue beside A, the diagram with split letters, the sign "שבת"; no cross
  function answerBg(dur) {
    const Wd = kWf(); const S = mkBase(Wd, 1.45, { sx: -1.6, ax: -1.7, bx: 1.7 }); const PG = mkDiag(Wd, 0, 2.5); PG.g.scale.setScalar(.6);
    Wd.on(t => {
      S.T.set(0, 0); S.sglow.visible = false; PG.upd(t, .6 + .4 * Math.sin(t * .8), 0, 0);
      S.faces(t, { talk: .25 * talkAmt(t, 41), smile: 1, look: [.3, 0] }, { talk: .25 * talkAmt(t, 62), smile: 1, look: [-.3, 0] });
    });
    finish(Wd, S, [], [PG.g]);
    Wd.mustSee = [{ g: S.A.G, name: 'pack A', from: 1, to: 20, minW: .06 }, { g: S.B.G, name: 'pack B', from: 1, to: 20, minW: .06 }, { g: PG.g, name: 'diagram', from: 1, to: 20, minW: .1 }];
    Wd.ansD = 6.4;
    Wd.camAns = cuts([[20, HH(crane([0, 1.6, -1.0], { dur: 20, dist0: 5.2, dist1: 4.8, h0: .3, h1: .5, a0: 8, a1: -6, fov0: 42, fov1: 42, ease: 'out' }), 28)]]);
    return Wd;
  }

  return { hook, scenes: [s1, s2, s3, s4, s5, s6], answer: answerBg };
};

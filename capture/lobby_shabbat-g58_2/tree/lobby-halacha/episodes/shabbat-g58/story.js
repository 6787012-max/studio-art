// shabbat-g58 story (12/12/2026) - closing a torn siddur on Shabbat (section C of storyboards_v40.md). Objects only, no human figures.
// Built from shabbat-g57 (frame-fit block, tags, camera helpers). Heroes: the blue SIDDUR (hinged front cover, face on the cover) and a LOW WIDE tilted BOOKSTAND (face on its front edge), side by side.
// Key diagram: one wall page with a zig-zag tear; the word שלום is split across the two pieces (upper and lower halves of the letters).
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

  // ---------------------------------------------------------------- props
  const L0 = .28, HZ = -.3, SX = -.7, BX = .35, DX = 2.2, DY = 1.0;   // counter top, heroes' depth, siddur x, bookstand x, wall page centre
  const flat = col => new THREE.MeshBasicMaterial({ color: col, side: THREE.DoubleSide });
  // a clear measuring plane (draws nothing) in front of a prop or diagram, so the checks see where it really is
  function ghost(par, x, y, z, w, h) { const m = texPlane(w, h, () => {}, { cw: 64 }); m.position.set(x, y, z); m.material.depthWrite = false; par.add(m); return m; }
  const part = (par, geo, col, x, y, z) => { const m = new THREE.Mesh(geo, flat(col)); m.position.set(x || 0, y || 0, z || 0); par.add(m); return m; };
  const rect = (w, h) => new THREE.PlaneGeometry(w, h);
  const shp = fn => { const s = new THREE.Shape(); fn(s); return new THREE.ShapeGeometry(s, 16); };
  // a backing plate in the wall's own material and colour, 0.015 in front of the wall, no outline
  const plate = (par, w, h) => { const m = box(w, h, .03, WALLC, { ink: false }); m.position.set(0, 0, -.035); par.add(m); return m; };
  // a line segment from p0 to p1 made of one flat rectangle
  function seg(par, p0, p1, w, col, z) {
    const dx = p1[0] - p0[0], dy = p1[1] - p0[1], m = part(par, rect(Math.hypot(dx, dy) + w * .6, w), col, (p0[0] + p1[0]) / 2, (p0[1] + p1[1]) / 2, z || 0);
    m.rotation.z = Math.atan2(dy, dx); return m;
  }
  // the siddur: dark back board, cream page block, dark spine, and a hinged FRONT COVER (pivot on the spine) that carries the face
  function mkSiddur(Wd, x, L, z) {
    const G = new THREE.Group(); G.position.set(x, L, z); Wd.add(G);
    ghost(G, 0, .45, .3, .72, .76); G.add(box(.68, .78, .05, SDARK, { pos: [0, .39, -.1] }));
    G.add(box(.64, .74, .14, PAGEC, { pos: [.01, .39, 0] }));
    const zig = [[-.3, .42], [-.2, .36], [-.1, .45], [0, .37], [.1, .46], [.2, .36], [.3, .43]];   // the torn page (dark zig-zag on the page front)
    for (let i = 0; i < zig.length - 1; i++) seg(G, zig[i], zig[i + 1], .028, INKC, .076);
    const CV = new THREE.Group(); CV.position.set(-.34, 0, .075); G.add(CV);
    CV.add(box(.68, .78, .04, SBLUE, { pos: [.34, .39, .02] }));
    CV.add(box(.46, .06, .012, GOLD, { pos: [.34, .7, .045], ink: false }));
    const fc = face(Wd, { w: .42, parent: CV, pos: [.34, .3, .06], seed: 71 });
    return { G, CV, fc, setOpen: k => { CV.rotation.y = -.5 * k; } };
  }
  // the bookstand: LOW and WIDE, no legs: a plinth, a tilted reading board, a front lip; the face sits on the front edge
  function mkStand(Wd, x, L, z) {
    const G = new THREE.Group(); G.position.set(x, L, z); Wd.add(G);
    ghost(G, 0, .3, .3, 1.0, .5); G.add(box(.9, .1, .5, DWOOD, { pos: [0, .05, 0] }));
    G.add(box(.9, .14, .05, DWOOD, { pos: [0, .07, .25] }));
    const TB = new THREE.Group(); TB.position.set(0, .1, -.2); TB.rotation.x = -.35; G.add(TB);
    TB.add(box(.86, .04, .46, WOOD, { pos: [0, 0, .23] }));
    const fc = face(Wd, { w: .34, parent: G, pos: [0, .2, .3], seed: 58 });
    return { G, fc };
  }
  // the set: wall, counter, Shabbat sign, the siddur, the bookstand
  function mkBase(Wd, L, o) {
    o = o || {}; L = L === undefined ? L0 : L;
    const add = (m, p) => { m.position.set(p[0], p[1], p[2]); Wd.add(m); return m; };
    add(box(14, 6, .3, WALLC), [0, 3, -2.05]);
    add(box(14, .12, 6, 0x9a6a3a), [0, -.06, .5]);
    add(box(9, L, 2.4, WOOD), [0, L / 2, -.7]); add(box(9, .06, .05, DWOOD), [0, L - .03, .52]);
    const sign = texPlane(.9, .34, drawText('שבת', INK), { cw: 320 }); sign.position.set(o.sx === undefined ? -.7 : o.sx, L + (o.sy === undefined ? 1.12 : o.sy), WZ + .03); Wd.add(sign);
    const sid = mkSiddur(Wd, SX, L, HZ), st = mkStand(Wd, BX, L, HZ);
    const S = { sign, sid, st, L };
    S.faces = (t, a, b) => { sid.fc.set(t, a); st.fc.set(t, b); };
    return S;
  }
  const finish = (Wd, S, occ, fixed) => { Wd.heroes = [S.sid.G, S.st.G]; Wd.center = [0, 0]; Wd.occ = occ; Wd.fixed = [S.sign].concat(fixed || []); };

  // ---------------------------------------------------------------- the wall page: one page with a zig-zag tear; the two pieces are two text planes drawn with the same word at the same place
  const PW = 1.5, PH = 1.2, PA = .084;                  // page size (world units), tear amplitude
  const zigW = i => (i % 2 ? PA : -PA);                 // world height of zig point i (8 steps across the page)
  function zigPath(c, CW, CH, up) {
    const N = 8, pts = []; for (let i = 0; i <= N; i++) pts.push([CW * i / N, CH / 2 - zigW(i) * CH / PH]);
    c.beginPath(); c.moveTo(0, up ? 0 : CH); c.lineTo(CW, up ? 0 : CH); c.lineTo(CW, pts[N][1]);
    for (let i = N - 1; i >= 0; i--) c.lineTo(pts[i][0], pts[i][1]);
    c.closePath();
  }
  const drawPiece = up => (c, CW, CH) => {
    c.save(); zigPath(c, CW, CH, up); c.fillStyle = '#fffdf6'; c.fill(); c.lineWidth = CH * .02; c.strokeStyle = '#2b2b33'; c.stroke(); c.clip();
    c.direction = 'rtl'; c.textAlign = 'center'; c.textBaseline = 'middle';
    let fs = CH * .5; c.font = `700 ${fs}px ${FONT}`; const w = c.measureText('שלום').width;
    if (w > CW * .8) { fs *= CW * .8 / w; c.font = `700 ${fs}px ${FONT}`; }
    c.fillStyle = INK; c.fillText('שלום', CW / 2, CH * .5); c.restore();
  };
  // the page: wall-colour backing plate, the upper and lower pieces (they slide apart: join 0; together: join 1), a glow on the tear, a grey strike line
  function mkPage(Wd, x, y) {
    const g = new THREE.Group(); g.position.set(x, y, WZ + .02); Wd.add(g);
    ghost(g, 0, 0, .05, PW + .1, PH + .1); plate(g, PW + .46, PH + .36);
    const U = texPlane(PW, PH, drawPiece(true), { cw: 512 }), D = texPlane(PW, PH, drawPiece(false), { cw: 512 });
    U.position.z = .02; D.position.z = .02; g.add(U); g.add(D);
    const GL = new THREE.Group(); GL.position.z = .03; g.add(GL); const glow = [];
    for (let i = 0; i < 8; i++) { const m = seg(GL, [-PW / 2 + PW * i / 8, zigW(i)], [-PW / 2 + PW * (i + 1) / 8, zigW(i + 1)], .05, ORG, 0); m.material.transparent = true; m.material.opacity = 0; glow.push(m); }
    const strike = seg(g, [-PW * .45, 0], [PW * .45, 0], .05, GREY, .04); strike.material.transparent = true; strike.material.opacity = 0; strike.visible = false;
    const PG = { g, U, D, glow, strike };
    // join: 1 = letters whole, 0 = pieces apart; gl: glow on the tear; sk: strike line 0..1
    PG.upd = (t, join, gl, sk) => {
      const gap = (1 - cl(join, 0, 1)) * .3; U.position.y = gap / 2; D.position.y = -gap / 2;
      glow.forEach(m => { m.material.opacity = cl(gl || 0, 0, 1) * (.6 + .4 * Math.sin(t * 6)); });
      strike.visible = (sk || 0) > .01; strike.material.opacity = .9; strike.scale.x = Math.max(.001, sk || .001);
    };
    PG.upd(0, 1, 0, 0);
    return PG;
  }
  // the pen: a flat quill (feather outline, feather fill, nib) on a small wall plate; Q wiggles
  function mkPen(Wd, x, y) {
    const g = new THREE.Group(); g.position.set(x, y, WZ + .02); Wd.add(g);
    ghost(g, 0, 0, .05, .84, .84); plate(g, .7, .7);
    const Q = new THREE.Group(); g.add(Q);
    const feather = shp(p => { p.moveTo(0, -.3); p.bezierCurveTo(.2, -.1, .22, .18, 0, .32); p.bezierCurveTo(-.22, .18, -.2, -.1, 0, -.3); });
    part(Q, feather, INKC, 0, 0, .004);
    part(Q, feather, 0xfffaf0, 0, 0, .008).scale.setScalar(.8);
    part(Q, shp(p => { p.moveTo(-.035, -.3); p.lineTo(.035, -.3); p.lineTo(0, -.44); p.lineTo(-.035, -.3); }), INKC, 0, 0, .01);
    return { g, Q };
  }
  // a round target plate on the wall; set(k) turns its disc from dark grey to green
  function mkTarget(Wd, x, y) {
    const g = new THREE.Group(); g.position.set(x, y, WZ + .02); Wd.add(g);
    ghost(g, 0, 0, .05, .9, .9); plate(g, .72, .72);
    part(g, new THREE.CircleGeometry(.25, 28), INKC, 0, 0, 0);
    const disc = part(g, new THREE.CircleGeometry(.2, 28), DGRY, 0, 0, .004);
    part(g, new THREE.CircleGeometry(.12, 28), 0xffffff, 0, 0, .008);
    return { g, set(k) { disc.material.color.set(DGRY).lerp(GRNC, cl(k, 0, 1)); } };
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

  // ---------------------------------------------------------------- 0. HOOK 0-14: the open siddur with its torn page; pull out to both heroes; "?"
  function hook(dur) {
    const Wd = kWf(); const S = mkBase(Wd);
    const qT = tag(Wd, '?', 'grey', .6);
    Wd.on(t => {
      S.sid.setOpen(1); S.sign.visible = t > 2.9;
      S.faces(t, { talk: t > 3 ? .7 * talkAmt(t, 41) : 0, smile: .1, look: t > 2 ? [.8, -.1] : [0, 0] }, { talk: t > 8 ? .45 * talkAmt(t, 17) : 0, smile: .2, look: [-.8, .1] });
      qT.set([SX + .05, L0 + 1.35, .1], popE(P(3.5, 4.3, t)) * (1 + .09 * Math.sin(t * 4)), .08 * Math.sin(t * 3));
    });
    Wd.mustSee = [{ g: S.sid.G, name: 'siddur', from: 3.5, to: 14, minW: .1 }, { g: S.st.G, name: 'bookstand', from: 3.5, to: 14, minW: .08 }];
    ghost(S.sid.G, 0, .4, .3, .8, .8); ghost(S.st.G, 0, .15, .3, 1.0, .6);
    finish(Wd, S, [qT.g], []); Wd.qPos = [-.4, -.3]; Wd.qSize = .8;
    Wd.cam = cuts([
      [3, HH(pullOut([-.3, .55, -.1], { dur: 3, dist0: 3.2, dist1: 4.0, h0: .2, h1: .4, a0: -8, a1: 4, fov0: 36, fov1: 38 }), 1)],
      [5, HH(punch(truck([.1, .6, -.3], { dur: 5, dist0: 4.4, dist1: 4.2, h0: .6, h1: .5, a0: -5, a1: 4, fov0: 40, fov1: 40, shift: [.2, 0, 0] }), [1.3]), 2)],
      [6, HH(pullOut([.1, .6, -.3], { dur: 6, dist0: 4.2, dist1: 4.6, h0: .5, h1: .9, a0: 5, a1: -4, fov0: 40, fov1: 40 }), 3)]
    ]);
    return Wd;
  }

  // ---------------------------------------------------------------- 1. BEAT 14-28: the page appears with its pieces apart and the tear glows; siddur open; tag "קרוע"
  function s1(dur) {
    const Wd = kWf(); const S = mkBase(Wd); const PG = mkPage(Wd, DX, DY);
    const tK = tag(Wd, 'קרוע', 'orange', .6);
    Wd.on(t => {
      S.sid.setOpen(1);
      PG.g.scale.setScalar(Math.max(.001, popE(P(.4, 1.4, t))));
      PG.upd(t, 0, popE(P(1.5, 2.5, t)), 0);
      tK.set([DX - .2, DY + 1.0, .1], popE(P(2.2, 3.0, t)) * (1 + .04 * Math.sin(t * 3)), .03 * Math.sin(t * 3));
      S.faces(t, { talk: .8 * talkAmt(t, 41), smile: .1, look: [.8, .4] }, { talk: .3 * talkAmt(t, 17), smile: 0, look: [.8, .3] });
    });
    Wd.mustSee = [{ g: S.sid.G, name: 'siddur', from: 1, to: 14, minW: .1 }, { g: PG.g, name: 'torn page', from: 1, to: 14, minW: .14 }];
    finish(Wd, S, [tK.g], [PG.g]);
    Wd.cam = shots([4.6, 4.7, 4.7], 4.8, 4.6, 4.5, 1.0, 5, .6);
    return Wd;
  }

  // ---------------------------------------------------------------- 2. BEAT 28-42: the siddur cover closes slowly; on the page the two pieces slide together, the letters whole; tag "מתחברות"
  function s2(dur) {
    const Wd = kWf(); const S = mkBase(Wd); const PG = mkPage(Wd, DX, DY);
    const tN = tag(Wd, 'מתחברות', 'blue', .8);
    Wd.on(t => {
      const j = sm(P(1, 6, t));
      S.sid.setOpen(1 - j); PG.upd(t, j, 0, 0);
      tN.set([DX - .6, DY + 1.0, .1], popE(P(6.6, 7.4, t)) * (1 + .04 * Math.sin(t * 3)), .03 * Math.sin(t * 3));
      S.faces(t, { talk: .7 * talkAmt(t, 41), smile: .2, look: [.8, .4] }, { talk: .2 * talkAmt(t, 17), smile: .1, look: [.8, .3] });
    });
    Wd.mustSee = [{ g: S.sid.G, name: 'siddur', from: 1, to: 14, minW: .1 }, { g: PG.g, name: 'page joined', from: 6, to: 14, minW: .14 }];
    finish(Wd, S, [tN.g], [PG.g]);
    Wd.cam = shots([4.6, 4.7, 4.7], 4.8, 4.6, 4.5, 1.0, 9, .6);
    return Wd;
  }

  // ---------------------------------------------------------------- 3. BEAT 42-56: the siddur closed, the page whole; a quill on a wall plate beside the page wiggles; tags "לכתוב" and "?"
  function s3(dur) {
    const Wd = kWf(); const S = mkBase(Wd); const PG = mkPage(Wd, DX, DY); const pen = mkPen(Wd, 3.6, 1.05);
    const tL = tag(Wd, 'לכתוב', 'orange', .6), qT = tag(Wd, '?', 'grey', .4);
    Wd.on(t => {
      S.sid.setOpen(0); PG.upd(t, 1, 0, 0);
      pen.Q.rotation.z = .22 * Math.sin(t * 4);
      tL.set([3.6, 1.6, .1], popE(P(1.0, 1.8, t)) * (1 + .04 * Math.sin(t * 3)), .03 * Math.sin(t * 3));
      qT.set([3.6, 2.1, .1], popE(P(1.4, 2.2, t)) * (1 + .09 * Math.sin(t * 4)), .08 * Math.sin(t * 3));
      S.faces(t, { talk: .5 * talkAmt(t, 41), smile: .2, look: [.6, .5] }, { talk: .3 * talkAmt(t, 17), smile: .1, look: [.6, .5] });
    });
    Wd.mustSee = [{ g: pen.g, name: 'quill', from: 2, to: 14, minW: .1 }, { g: PG.g, name: 'page whole', from: 1, to: 14, minW: .14 }];
    finish(Wd, S, [tL.g, qT.g], [PG.g, pen.g]);
    Wd.cam = shots([4.6, 4.7, 4.7], 4.8, 4.6, 4.5, 1.5, 13, .6);
    return Wd;
  }

  // ---------------------------------------------------------------- 4. BEAT 56-72 (16 s): the siddur opens; the pieces slide apart, the letters broken with a gap; a grey strike line crosses the word; tags "מתרחקות"
  function s4(dur) {
    const Wd = kWf(); const S = mkBase(Wd); const PG = mkPage(Wd, DX, DY);
    const tA = tag(Wd, 'מתרחקות', 'orange', .72);
    Wd.on(t => {
      S.sid.setOpen(sm(P(1, 5, t)));
      const join = 1 - sm(P(4, 8, t));
      const sk = sm(P(9, 11, t)) * (1 - sm(P(13, 14.5, t)));
      PG.upd(t, join, 0, sk);
      tA.set([DX - .4, DY + 1.0, .1], popE(P(8.5, 9.3, t)) * (1 + .04 * Math.sin(t * 3)), .03 * Math.sin(t * 3));
      S.faces(t, { talk: .8 * talkAmt(t, 41), smile: .1, look: [.6, .6] }, { talk: .2 * talkAmt(t, 17), smile: .1, look: [.6, .4] });
    });
    Wd.mustSee = [{ g: PG.g, name: 'pieces apart', from: 8, to: 16, minW: .14 }, { g: S.sid.G, name: 'open siddur', from: 5, to: 16, minW: .1 }];
    finish(Wd, S, [tA.g], [PG.g]);
    Wd.cam = shots([5.0, 5.5, 5.5], 4.9, 4.7, 4.6, 1.0, 17, .6);
    return Wd;
  }

  // ---------------------------------------------------------------- 5. BEAT 72-86 (good): two round targets on the wall; the one tagged "לסגור" lights green; the siddur stays closed; green check; tags "אינו" "רוצה"
  function s5(dur) {
    const Wd = kWf(); const S = mkBase(Wd, L0, { sx: -1.6, sy: 1.0 });
    const T1 = mkTarget(Wd, .1, 1.3), T2 = mkTarget(Wd, 1.0, 1.3);
    const tL = tag(Wd, 'לסגור', 'green', .6), tR = tag(Wd, 'לחבר', 'grey', .6);
    const ck = mark3d(Wd, 'check', .5), tN = tag2(Wd, 'אינו', 'רוצה', 'grey');
    Wd.on(t => {
      S.sid.setOpen(0);
      S.sign.visible = false; T1.set(sm(P(2.5, 4, t))); T2.set(0);
      markSet(Wd, ck, [.2, 2.2, .1], popE(P(1.2, 2.0, t)) * (.72 + .05 * Math.sin(t * 4)), .06 * Math.sin(t * 3));
      tL.set([.1, 1.85, .1], popE(P(1.0, 1.8, t)) * (1 + .04 * Math.sin(t * 3)), .03 * Math.sin(t * 3));
      tR.set([1.0, 1.85, .1], popE(P(1.4, 2.2, t)) * (1 + .04 * Math.sin(t * 3)), .03 * Math.sin(t * 3));
      tN.set([1.1, 2.45, .1], popE(P(2.0, 2.8, t)) * (1 + .04 * Math.sin(t * 3)));
      S.faces(t, { talk: .5 * talkAmt(t, 41), smile: .8 * sm(P(1.2, 2, t)), look: [.9, .5] }, { talk: .7 * talkAmt(t, 17), smile: .6 * sm(P(1.2, 2, t)), look: [.7, .5] });
    });
    Wd.mustSee = [{ g: T1.g, name: 'target lit', from: 2, to: 14, minW: .1 }, { g: T2.g, name: 'target dark', from: 2, to: 14, minW: .1 }, { g: S.sid.G, name: 'closed siddur', from: 0, to: 14, minW: .1 }];
    finish(Wd, S, [tL.g, tR.g, ck.g, tN.a.g, tN.b.g], [T1.g, T2.g]);
    Wd.cam = shots([4.6, 4.7, 4.7], 4.7, 4.5, 4.4, .2, 21, .6);
    return Wd;
  }

  // ---------------------------------------------------------------- 6. BEAT 86-100 (good): the closed siddur rests beside the bookstand; the wall sign "שבת" glows; green check; tags "מותר" "לסגור"
  function s6(dur) {
    const Wd = kWf(); const S = mkBase(Wd, L0);
    const ck = mark3d(Wd, 'check', .5), tN = tag2(Wd, 'מותר', 'לסגור', 'green');
    Wd.on(t => {
      S.sid.setOpen(0);
      S.sign.scale.setScalar(1 + .06 * Math.sin(t * 3) * sm(P(1, 4, t)));
      markSet(Wd, ck, [.2, 2.2, .1], popE(P(1.2, 2.0, t)) * (.72 + .05 * Math.sin(t * 4)), .06 * Math.sin(t * 3));
      tN.set([1.1, 2.45, .1], popE(P(1.6, 2.4, t)) * (1 + .04 * Math.sin(t * 3)));
      S.faces(t, { talk: .6 * talkAmt(t, 41), smile: sm(P(1.2, 2, t)), look: [.7, .5] }, { talk: .3 * talkAmt(t, 17), smile: .8 * sm(P(1.2, 2, t)), look: [.7, .5] });
    });
    Wd.mustSee = [{ g: S.sid.G, name: 'closed siddur', from: 0, to: 14, minW: .1 }, { g: S.sign, name: 'sign', from: 0, to: 14, minW: .1 }];
    finish(Wd, S, [tN.a.g, tN.b.g, ck.g], []);
    Wd.cam = shots([4.6, 4.7, 4.7], 4.7, 4.5, 4.4, .2, 25, .6);
    return Wd;
  }

  // ---------------------------------------------------------------- ANSWER 100-120: both heroes smile side by side, the siddur closed, the page with whole letters, the sign "שבת"; no cross
  function answerBg(dur) {
    const Wd = kWf(); const S = mkBase(Wd, 1.3, { sx: -1.6 }); const PG = mkPage(Wd, DX, 2.34); PG.g.scale.setScalar(.75);
    Wd.on(t => {
      S.sid.setOpen(0); PG.upd(t, 1, 0, 0);
      S.faces(t, { talk: .25 * talkAmt(t, 41), smile: 1, look: [.3, 0] }, { talk: .25 * talkAmt(t, 62), smile: 1, look: [-.3, 0] });
    });
    finish(Wd, S, [], [PG.g]);
    Wd.mustSee = [{ g: S.sid.G, name: 'siddur', from: 1, to: 20, minW: .06 }, { g: S.st.G, name: 'bookstand', from: 1, to: 20, minW: .06 }, { g: PG.g, name: 'page whole', from: 1, to: 20, minW: .1 }];
    Wd.ansD = 6.4;
    Wd.camAns = cuts([[20, HH(crane([0, 1.6, -1.0], { dur: 20, dist0: 5.2, dist1: 4.8, h0: .3, h1: .5, a0: 8, a1: -6, fov0: 42, fov1: 42, ease: 'out' }), 28)]]);
    return Wd;
  }

  return { hook, scenes: [s1, s2, s3, s4, s5, s6], answer: answerBg };
};

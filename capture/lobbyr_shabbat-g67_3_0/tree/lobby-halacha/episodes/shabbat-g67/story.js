// shabbat-g67 story (21/12/2026) - giving invitations on Shabbat: allowed, since invitations are a mitzva need and carry no prohibition of shtarei hedyotot (debt notes and accounts, OC 307). Objects only, no human figures.
// Built from shabbat-g66 (frame-fit block, tags, faces, camera helpers). Heroes: a low wide cream ENVELOPE and a low wide dark-green ACCOUNT BOOK, side by side on the counter.
// Wall: light blue tiles, sign "שבת", flat diagrams on wall-material plates (invitation card, bill page, plaques, cards-to-doors plate).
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
  // a mark (cross / check) fitted into the frame; returns the fitted position
  function markSet(Wd, ck, pos, s, wob) {
    if (s <= .01 || !Wd.camObj) { ck.set(pos, s, wob); return { p: pos, s }; }
    const r = placeFit(Wd, pos, .62, .62, s, .3, .4, .26); ck.set(r.p, r.s, wob); return r;
  }
  // world point below a fitted object on screen (dy in world units at its depth), along the camera's up axis
  function belowOf(Wd, p, dy) { _v.set(0, 1, 0).applyQuaternion(Wd.camObj.quaternion); return [p[0] - _v.x * dy, p[1] - _v.y * dy, p[2] - _v.z * dy]; }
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
  const card = (g, w, h, x, y) => { part(g, rect(w, h), 0x2b2b33, x, y, 0); part(g, rect(w - .07, h - .07), 0xffffff, x, y, .004); };


  // ---------------------------------------------------------------- props: heroes = cream ENVELOPE (left) + dark-green ACCOUNT BOOK (right), side by side on the counter
  const CREAM = 0xf3e8c8, CREAMD = 0xe2d09a, BOOKG = 0x1f5a34, BOOKD = 0x143d23, BRASS = 0xd9ad3c, SEALC = 0xd9a63a, SEALD = 0x7a5a2a;
  const RIMC = 0xd9a63a, RIML = 0xffe27a, PAPER = 0xfff6dc, DARK = 0x2b2b33;
  const cLit = new THREE.Color();
  const cu = (t, t0, per) => t < t0 ? -1 : (t - t0) % per;
  // layout shared by all beats: wall plate at PX, PYY (above and right of the heroes)
  const PX = .6, PYY = 2.0, PS = .76;
  const BO = { bx: -1.6, nx: .9 };
  const HS2 = 1.05;
  function mkBase(Wd, L, o) {
    o = o || {};
    const hs = o.hs || HS2, bx = o.bx === undefined ? BO.bx : o.bx, nx = o.nx === undefined ? BO.nx : o.nx;
    const sx = o.sx === undefined ? -1.6 : o.sx, sy = o.sy === undefined ? 2.25 : o.sy;
    const add = (m, p) => { m.position.set(p[0], p[1], p[2]); Wd.add(m); return m; };
    add(box(14, 6, .3, WALLC), [0, 3, -2.05]);
    for (let i = -8; i <= 8; i++) add(box(.014, 6, .004, 0xb3cfda, { ink: false }), [i * .8, 3, -1.898]);
    for (let j = 1; j <= 7; j++) add(box(14, .014, .004, 0xb3cfda, { ink: false }), [0, j * .8, -1.898]);
    add(box(14, .12, 6, 0xcfc6b8), [0, -.06, .5]);
    add(box(7.6, L, 2.25, 0xf2eee6), [0, L / 2, -.775]);
    const sign = texPlane(.62, .26, drawTag('שבת', ST.gold), { cw: 360 }); sign.position.set(sx, sy, WZ + .03); Wd.add(sign);
    const sgl = new THREE.Mesh(rect(.8, .44), flat(GOLD)); sgl.position.set(sx, sy, WZ + .012); sgl.visible = false; Wd.add(sgl);
    // hero 1: the ENVELOPE: thick flat cream rectangle, flap = a flat triangle with two dark lines, small gold seal at the flap tip, face on the front below the flap
    const ED = .22, fz = ED / 2 + .004;
    const BT = new THREE.Group(); BT.position.set(bx, L, HZ0); BT.scale.setScalar(hs); Wd.add(BT);
    BT.add(box(1.4, .85, ED, CREAM, { pos: [0, .425, 0] }));
    part(BT, shp(p => { p.moveTo(-.7, .85); p.lineTo(.7, .85); p.lineTo(0, .5); p.lineTo(-.7, .85); }), CREAMD, 0, 0, fz);
    const ln = Math.hypot(.7, .35), an = Math.atan2(.35, .7);
    const lL = box(ln, .035, .012, SEALD, { pos: [-.35, .675, fz + .004], ink: false }); lL.rotation.z = -an; BT.add(lL);
    const lR = box(ln, .035, .012, SEALD, { pos: [.35, .675, fz + .004], ink: false }); lR.rotation.z = an; BT.add(lR);
    part(BT, circ(.092), SEALD, 0, .5, fz + .012); part(BT, circ(.075), SEALC, 0, .5, fz + .016);
    const tg = new THREE.Group(); BT.add(tg); ghost(tg, 0, .25, ED / 2 + .04, .5, .38);       // measuring group: the face of the envelope
    const btF = face(Wd, { w: .36, parent: BT, pos: [0, .22, ED / 2 + .012], seed: 66 });
    // hero 2: the ACCOUNT BOOK: a closed thick dark-green book standing on its long edge: spine with brass bands (left), pages edge (top, right), brass corners, cream label "חשבון"
    const BD = .3;
    const BN = new THREE.Group(); BN.position.set(nx, L, HZ0); BN.scale.setScalar(hs); Wd.add(BN);
    BN.add(box(1.3, .85, BD, BOOKG, { pos: [0, .425, 0] }));
    BN.add(box(.16, .87, BD + .02, BOOKD, { pos: [-.62, .425, 0] }));
    for (const y1 of [.2, .65]) BN.add(box(.17, .045, BD + .04, BRASS, { pos: [-.62, y1, 0], ink: false }));
    BN.add(box(1.1, .03, BD - .06, 0xf4ecd6, { pos: [.04, .865, 0] }));
    BN.add(box(.03, .76, BD - .06, 0xf4ecd6, { pos: [.665, .425, 0] }));
    for (const y1 of [.08, .77]) BN.add(box(.16, .16, BD + .01, BRASS, { pos: [.57, y1, 0] }));
    const bz = BD / 2 + .003;
    BN.add(box(1.0, .022, .01, BRASS, { pos: [.04, .81, bz], ink: false })); BN.add(box(1.0, .022, .01, BRASS, { pos: [.04, .04, bz], ink: false }));
    BN.add(box(.022, .77, .01, BRASS, { pos: [-.46, .425, bz], ink: false })); BN.add(box(.022, .77, .01, BRASS, { pos: [.54, .425, bz], ink: false }));
    part(BN, rect(.8, .25), DARK, 0, .66, bz + .006); part(BN, rect(.76, .21), 0xf6efd6, 0, .66, bz + .01);
    const lab = texPlane(.66, .17, drawText('חשבון', '#14301c'), { cw: 256 }); lab.position.set(0, .66, bz + .016); BN.add(lab);
    const ng = new THREE.Group(); BN.add(ng); ghost(ng, 0, .3, BD / 2 + .04, .5, .5);       // measuring group: the face of the book
    const bnF = face(Wd, { w: .4, parent: BN, pos: [0, .3, BD / 2 + .012], seed: 67 });
    const S = { sign, BT, BN, tg, ng, btF, bnF, lab };
    S.faces = (t, a, b) => { btF.set(t, a); bnF.set(t, b); };
    S.glow = (t, k) => { sgl.visible = k > .03; sgl.scale.set(1 + .08 * Math.sin(t * 5) * k, 1 + .1 * Math.sin(t * 5) * k, 1); };
    S.idle = t => { BT.rotation.z = .03 * Math.sin(t * 1.7); BN.rotation.z = .012 * Math.sin(t * 1.3 + 1); };
    return S;
  }
  // ---------------------------------------------------------------- flat wall diagrams
  const glowRect = (g, w, h) => { const m = part(g, rect(w, h), GOLD, 0, 0, -.004); m.visible = false; return m; };
  const fin = (g, s, k, L2) => { g.scale.setScalar(s * (.75 + .25 * k) * (1 + .05 * (L2 || 0))); g.visible = k > .02; };
  const glowUpd = (gl, t, L2) => { gl.visible = L2 > .05; gl.scale.set(1 + .03 * Math.sin(t * 5) * L2, 1 + .06 * Math.sin(t * 5) * L2, 1); };
  const PW = .72, PH = .96;
  // flat INVITATION card: cream paper, gold rim, the word "הזמנה", a few lines of text (written in), no pictures
  function invSheet(par, x, y) {
    const g = new THREE.Group(); g.position.set(x, y, 0); par.add(g);
    part(g, rect(PW + .04, PH + .04), DARK, 0, 0, .004);
    const rim = part(g, rect(PW, PH), RIMC, 0, 0, .008);
    part(g, rect(PW - .1, PH - .1), PAPER, 0, 0, .012);
    const wd = texPlane(.5, .2, drawText('הזמנה', '#6a4a10'), { cw: 256 }); wd.position.set(0, .3, .02); g.add(wd);
    const ws = [.4, .44, .3], lines = ws.map((w, i) => part(g, rect(1, .05), 0x8a6a3a, .2 - w / 2, .08 - i * .15, .016));
    const wr = (i, r) => { lines[i].scale.x = Math.max(.001, ws[i] * r); lines[i].position.x = .2 - ws[i] * r / 2; lines[i].visible = r > .02; };
    return { g, rim, wr };
  }
  // flat BILL page: grey paper, a header word (or a gold plaque), rows = a label line (right) and a small number (left) with a column line between
  function billSheet(par, x, y, word, plaque, nums) {
    const g = new THREE.Group(); g.position.set(x, y, 0); par.add(g);
    part(g, rect(PW + .04, PH + .04), DARK, 0, 0, .004);
    part(g, rect(PW, PH), 0xbdbdbd, 0, 0, .008); part(g, rect(PW - .1, PH - .1), 0xdedede, 0, 0, .012);
    let hdr;
    if (plaque) {
      part(g, rr(.62, .22, .05), DARK, 0, .34, .014); part(g, rr(.56, .17, .04), 0xfff0b0, 0, .34, .016);
      hdr = texPlane(.5, .15, drawText(word, INK), { cw: 256 }); hdr.position.set(0, .34, .022);
    } else { hdr = texPlane(.5, .2, drawText(word, '#4a4a4a'), { cw: 256 }); hdr.position.set(0, .33, .02); }
    g.add(hdr);
    part(g, rect(.014, .66), 0x666666, -.02, -.1, .016);
    const ys = [.13, -.03, -.19, -.35], ws = [.3, .26, .3, .22];
    const lines = ys.map((yy, i) => part(g, rect(1, .05), 0x666666, .24 - ws[i] / 2, yy, .016));
    const nm = ys.map((yy, i) => { const m = texPlane(.26, .12, drawText(nums[i], '#2a2a2a'), { cw: 256 }); m.position.set(-.2, yy, .02); g.add(m); return m; });
    const wr = (i, r) => { lines[i].scale.x = Math.max(.001, ws[i] * r); lines[i].position.x = .24 - ws[i] * r / 2; lines[i].visible = r > .02; nm[i].visible = r > .35; };
    const bg = new THREE.Group(); bg.position.set(0, -.27, .03); bg.visible = false; g.add(bg);
    part(bg, rect(.86, .3), DARK, 0, 0, 0); part(bg, rect(.82, .26), 0x9a5a5a, 0, 0, .004);
    return { g, hdr, wr, bg };
  }
  const writeRows = (sh, n, t, erase) => { const tt = erase ? t % 9 : t; for (let i = 0; i < n; i++) sh.wr(i, sm(P(.6 + i * .6, 1.3 + i * .6, tt)) * (erase ? 1 - sm(P(7.4, 8.2, tt)) : 1)); };
  // plate with ONE invitation card; o.dx = slide offset, o.lit = gold glow (card rim lights too)
  function mkInv(Wd, x, y, s) {
    const g = wallG(Wd, x, y, s, 1.4, 1.1), gl = glowRect(g, 1.4, 1.0), sh = invSheet(g, 0, 0);
    const upd = (t, k, o) => {
      o = o || {}; const lit = o.lit || 0; g.position.x = x + (o.dx || 0);
      writeRows(sh, 3, t, false);
      sh.rim.material.color.setHex(RIMC).lerp(cLit.setHex(RIML), lit);
      glowUpd(gl, t, lit); g.rotation.z = .015 * Math.sin(t * 1.6 + 1); fin(g, s, k, lit);
    };
    upd(0, 0);
    return { g, upd };
  }
  // plate with ONE bill page; o.dx = slide offset, o.bar = 0..1 the red-grey bar slides in front of the lower lines
  function mkBill(Wd, x, y, s, word, plaque, nums, erase) {
    const g = wallG(Wd, x, y, s, 1.4, 1.1), sh = billSheet(g, 0, 0, word, plaque, nums);
    const upd = (t, k, o) => {
      o = o || {}; g.position.x = x + (o.dx || 0);
      writeRows(sh, 4, t, erase);
      const b = o.bar || 0; sh.bg.visible = b > .02; sh.bg.position.x = (1 - sm(b)) * 1.3;
      g.rotation.z = .015 * Math.sin(t * 1.6); fin(g, s, k, 0);
    };
    upd(0, 0);
    return { g, hdr: sh.hdr, upd };
  }
  // flat door icon
  function door(par, x, y) {
    part(par, rect(.66, .98), DARK, x, y, .004); part(par, rect(.58, .9), 0xb5773a, x, y, .008);
    part(par, rect(.4, .34), 0x9a5f26, x, y + .22, .01); part(par, rect(.4, .34), 0x9a5f26, x, y - .2, .01); part(par, circ(.045), BRASS, x + .22, y, .012);
  }
  // wide plate with three invitation cards in a stack at the right; they slide out one after another: to a row (doors = false) or to three flat door icons on the left (doors = true)
  function mkCards(Wd, x, y, s, doors, t0) {
    const g = wallG(Wd, x, y, s, 3.8, 1.1), gl = glowRect(g, 3.8, 1.0);
    const DX = [-1.35, -.4, .55], RX = [-1.1, 0, 1.1];
    if (doors) DX.forEach(dx => door(g, dx, 0));
    const cs = [0, 1, 2].map(i => { const c = invSheet(g, 1.45, 0); c.g.position.z = .03 + (2 - i) * .03; return c; });
    const upd = (t, k, lit) => {
      cs.forEach((c, i) => {
        const a = t0 + i * 1.7, p = sm(P(a, a + 1.5, t)), ex = doors ? DX[i] : RX[i], sc = doors ? lerp(.9, .62, p) : lerp(.9, 1, p);
        c.g.position.x = lerp(1.45, ex, p); c.g.position.y = doors ? .02 : 0; c.g.scale.setScalar(sc);
        for (let j = 0; j < 3; j++) c.wr(j, sm(P(.5 + j * .4, 1.1 + j * .4, t)));
      });
      glowUpd(gl, t, lit || 0); fin(g, s, k, lit);
    };
    upd(0, 0, 0);
    return { g, upd };
  }
  // the plaque (one word, gold, may change its word at sw)
  function mkPlaq2(Wd, x, y, s, w1, w2) {
    const g = wallG(Wd, x, y, s, 1.5, .62), gl = glowRect(g, 1.5, .58);
    part(g, rr(1.4, .5, .08), DARK, 0, 0, 0); part(g, rr(1.34, .44, .06), 0xfff0b0, 0, 0, .004);
    const a = texPlane(1.0, .34, drawText(w1, INK), { cw: 256 }); a.position.set(0, 0, .012); g.add(a);
    const b = texPlane(1.0, .34, drawText(w2 || w1, INK), { cw: 256 }); b.position.set(0, 0, .012); g.add(b);
    const upd = (t, k, lit, sw) => { a.visible = !(sw > .5); b.visible = sw > .5; glowUpd(gl, t, lit || 0); fin(g, s, k, lit); };
    upd(0, 0, 0, 0);
    return { g, upd };
  }
  // camera: three shots (wide truck, medium push, close insert) summing to the beat; sp = [[tx, dist, ty?], ...]
  const shots = (d, sp, sd, ty) => { ty = ty || 1.4; const T = r => r[2] === undefined ? ty : r[2]; return cuts([
    [d[0], HH(punch(truck([sp[0][0], T(sp[0]), -.3], { dur: d[0], dist0: sp[0][1], dist1: sp[0][1] - .15, h0: .65, h1: .55, a0: -5, a1: 4, fov0: 42, fov1: 42 }), [2.5]), sd)],
    [d[1], HH(pushIn([sp[1][0] + .06, T(sp[1]), -.3], { dur: d[1], dist0: sp[1][1], dist1: sp[1][1] - .2, h0: .85, h1: .7, a0: 5, a1: -3, fov0: 42, fov1: 42 }), sd + 1)],
    [d[2], HH(insert([sp[2][0] - .04, T(sp[2]), -.3], { dur: d[2], dist0: sp[2][1], dist1: sp[2][1] - .1, h0: .4, h1: .3, a0: -4, a1: 3, fov0: 40, fov1: 40 }), sd + 2)]
  ]); };
  const finish = (Wd, S, occ, fixed) => { Wd.heroes = [S.BT, S.BN]; Wd.center = [0, 0]; Wd.occ = occ; Wd.fixed = [S.sign].concat(fixed); };
  const wob = t => .06 * Math.sin(t * 3), pulse = t => 1 + .04 * Math.sin(t * 3);
  const SP = [[.1, 5.0], [.05, 4.8], [0, 4.7]];
  const NB = ['120', '45', '300', '18'], NA = ['80', '15', '60', '210'];

  // ---------------------------------------------------------------- 0. HOOK 0-14: extreme close-up on the envelope, pull out to both heroes and the sign "שבת"; "?"
  function hook(dur) {
    const Wd = kWf(); const S = mkBase(Wd, LC, { sy: 1.95 });
    const IV = mkInv(Wd, PX, 1.8, .65), qT = tag(Wd, '?', 'grey', .6);
    Wd.on(t => {
      S.idle(t); S.sign.visible = t > 2.9; S.lab.visible = t > 3.0;
      IV.upd(t, popE(P(3.0, 3.8, t)), { lit: .5 * sm(P(7, 8, t)) * (1 - sm(P(11, 12, t))) });
      S.faces(t, { talk: t > 2 ? .7 * talkAmt(t, 66) : 0, smile: .1, look: [.6, .1] }, { talk: t > 8 ? .45 * talkAmt(t, 67) : 0, smile: .2, look: [-.6, .1] });
      qT.set([-.3, 1.75, .1], popE(P(3.5, 4.3, t)) * (1 + .09 * Math.sin(t * 4)), .08 * Math.sin(t * 3));
    });
    Wd.mustSee = [{ g: S.tg, name: 'envelope', from: .3, to: 14, minW: .04 }, { g: S.ng, name: 'account book', from: 3.5, to: 14, minW: .05 }];
    finish(Wd, S, [qT.g], [IV.g]); Wd.noQ = true;
    Wd.cam = cuts([
      [3, HH(pullOut([-1.5, .7, -.3], { dur: 3, dist0: 2.7, dist1: 3.3, h0: .15, h1: .35, a0: -8, a1: 4, fov0: 36, fov1: 40 }), 1)],
      [5, HH(punch(truck([-.3, 1.02, -.3], { dur: 5, dist0: 5.0, dist1: 4.85, h0: .65, h1: .55, a0: -5, a1: 4, fov0: 42, fov1: 42 }), [1.3]), 2)],
      [6, HH(pullOut([-.3, .92, -.3], { dur: 6, dist0: 4.7, dist1: 5.4, h0: .5, h1: .9, a0: 5, a1: -4, fov0: 42, fov1: 42 }), 3)]
    ]);
    return Wd;
  }

  // ---------------------------------------------------------------- 1. BEAT 14-28: three flat invitation cards slide out one after another in a row; the sign glows; tags "לתת" "הזמנות" (no check, no cross)
  function s1(dur) {
    const Wd = kWf(); const S = mkBase(Wd, LC, {}); const CD = mkCards(Wd, PX, PYY, PS, false, 1.0);
    const tN = tagN(Wd, ['לתת', 'הזמנות'], 'orange');
    Wd.on(t => {
      S.idle(t);
      CD.upd(t, popE(P(.2, 1.0, t)), 0);
      S.glow(t, sm(P(2.0, 3.0, t)));
      tN.set([.3, 1.7, .1], popE(P(5.2, 6.0, t)) * pulse(t));
      S.faces(t, { talk: .8 * talkAmt(t, 66), smile: .3, look: [.4, .5] }, { talk: .1 * talkAmt(t, 67), smile: .1, look: [-.5, .3] });
    });
    Wd.mustSee = [{ g: CD.g, name: 'invitation cards plate', from: 1.2, to: 14, minW: .14 }, { g: S.sign, name: 'sign shabbat', from: 3.2, to: 14, minW: .05 }];
    finish(Wd, S, tN.gs, [CD.g]);
    Wd.cam = shots([4.6, 4.7, 4.7], SP, 5);
    return Wd;
  }

  // ---------------------------------------------------------------- 2. BEAT 28-42: the bill page slides in beside the sign; a flat red-grey bar slides in front of its lower lines; tags "שטרי" "הדיוטות"; the envelope looks worried
  function s2(dur) {
    const Wd = kWf(); const S = mkBase(Wd, LC, {}); const BL = mkBill(Wd, -.4, PYY, .95, 'חוב', false, NB, false);
    const tN = tagN(Wd, ['שטרי', 'הדיוטות'], 'orange');
    Wd.on(t => {
      S.idle(t);
      BL.upd(t, popE(P(.2, 1.0, t)), { dx: (1 - sm(P(.8, 2.4, t))) * 2.4, bar: P(3.4, 4.6, t) });
      tN.set([.3, 1.7, .1], popE(P(5.4, 6.2, t)) * pulse(t));
      S.faces(t, { talk: .15 * talkAmt(t, 66), smile: -.55, surprise: .25, look: [.6, .6] }, { talk: .7 * talkAmt(t, 67), smile: .05, look: [-.3, .4] });
    });
    Wd.mustSee = [{ g: BL.g, name: 'bill page', from: 2.6, to: 14, minW: .14 }];
    finish(Wd, S, tN.gs, [BL.g]);
    Wd.cam = shots([4.6, 4.7, 4.7], SP, 9);
    return Wd;
  }

  // ---------------------------------------------------------------- 3. BEAT 42-56: two flat pages side by side, plaques "חובות" (right) and "חשבונות" (left); number lines are written row after row; the plaques are the tags
  function s3(dur) {
    const Wd = kWf(); const S = mkBase(Wd, LC, {});
    const R = mkBill(Wd, 1.35, PYY, .9, 'חובות', true, NB, true), L = mkBill(Wd, -.25, PYY, .9, 'חשבונות', true, NA, true);
    Wd.on(t => {
      S.idle(t);
      R.upd(t, popE(P(.2, 1.0, t)), {}); L.upd(t - .9, popE(P(1.1, 1.9, t)), {});
      S.faces(t, { talk: .1 * talkAmt(t, 66), smile: .1, look: [.4, .5] }, { talk: .8 * talkAmt(t, 67), smile: .1, look: [-.3, .5] });
    });
    Wd.mustSee = [{ g: R.g, name: 'page hovot', from: 1.2, to: 14, minW: .12 }, { g: L.g, name: 'page cheshbonot', from: 2.0, to: 14, minW: .12 },
                  { g: R.hdr, name: 'plaque hovot', from: 1.2, to: 14, minW: .05 }, { g: L.hdr, name: 'plaque cheshbonot', from: 2.0, to: 14, minW: .05 }];
    finish(Wd, S, [], [R.g, L.g]);
    Wd.cam = shots([4.6, 4.7, 4.7], SP, 13);
    return Wd;
  }

  // ---------------------------------------------------------------- 4. BEAT 56-72 (good, 16 s): card RIGHT, bill page LEFT, a flat line between; the card slides away from the page to its own side and lights gold; check; tags "אין" "איסור"
  function s4(dur) {
    const Wd = kWf(); const S = mkBase(Wd, LC, {});
    const BL = mkBill(Wd, -.55, PYY, .9, 'חוב', false, NB, false), IV = mkInv(Wd, .95, PYY, .9);
    const dv = box(.05, 1.4, .02, DARK, { ink: false }); dv.position.set(.2, PYY, WZ + .01); dv.visible = false; Wd.add(dv);
    const ck = mark3d(Wd, 'check', .5), sk = shock(Wd, 0x66ff88), tN = tagN(Wd, ['אין', 'איסור'], 'green');
    Wd.on(t => {
      S.idle(t);
      const kk = popE(P(.2, 1.0, t)); dv.visible = kk > .02; dv.scale.y = Math.max(.01, kk);
      BL.upd(t, kk, {});
      IV.upd(t, kk, { dx: sm(P(1.6, 3.2, t)) * .8, lit: sm(P(2.8, 3.6, t)) });
      // QA 21/12: the fitted check landed beside the BILL page (read as "bills are allowed"); it is now stamped on the invitation card itself and moves with it
      const cp = [IV.g.position.x + .5, PYY - .12, WZ + .22]; ck.set(cp, popE(P(3.4, 4.1, t)) * (.62 + .04 * Math.sin(t * 4)), wob(t));
      sk.set([cp[0], cp[1], cp[2] - .05], P(3.4, 4.1, t), .8);
      tN.set([.3, 1.7, .1], popE(P(5.2, 6.0, t)) * pulse(t));
      const good = sm(P(3.3, 4.1, t));
      S.faces(t, { talk: .8 * talkAmt(t, 66), smile: .2 + .8 * good, look: [.4, .5] }, { talk: .1 * talkAmt(t, 67), smile: .1 + .6 * good, look: [-.3, .4] });
    });
    Wd.mustSee = [{ g: IV.g, name: 'invitation card', from: 1.2, to: 16, minW: .14 }, { g: BL.g, name: 'bill page', from: 1.2, to: 16, minW: .14 }];
    finish(Wd, S, tN.gs.concat([ck.g]), [IV.g, BL.g]);
    Wd.cam = shots([5.0, 5.5, 5.5], [[.2, 4.6], [.15, 4.4], [.1, 4.55]], 17, 1.4);
    return Wd;
  }

  // ---------------------------------------------------------------- 5. BEAT 72-86 (good): a flat plaque "מצווה" lights gold and the card's rim lights in the same gold; check; tags "צורך" "מצווה"; later the plaque carries "הזמנה"
  function s5(dur) {
    const Wd = kWf(); const S = mkBase(Wd, LC, {}); const IV = mkInv(Wd, .1, PYY, .9), PL = mkPlaq2(Wd, 1.65, PYY, .8, 'מצווה', 'הזמנה');
    const ck = mark3d(Wd, 'check', .5), sk = shock(Wd, 0x66ff88), tN = tagN(Wd, ['צורך', 'מצווה'], 'green');
    Wd.on(t => {
      S.idle(t);
      IV.upd(t, popE(P(.2, 1.0, t)), { lit: sm(P(1.8, 2.6, t)) });
      PL.upd(t, popE(P(.6, 1.4, t)), sm(P(1.6, 2.4, t)), sm(P(8.0, 8.4, t)));
      const cr = markSet(Wd, ck, [.4, 1.6, .1], popE(P(3.2, 3.9, t)) * (.75 + .05 * Math.sin(t * 4)), wob(t));
      sk.set([cr.p[0], cr.p[1], cr.p[2] - .2], P(3.2, 3.9, t), 1.0);
      tN.set([.3, 1.7, .1], popE(P(4.8, 5.6, t)) * pulse(t));
      const good = sm(P(3.1, 3.9, t));
      S.faces(t, { talk: .8 * talkAmt(t, 66), smile: .2 + .8 * good, look: [.4, .5] }, { talk: .1 * talkAmt(t, 67), smile: .1 + .6 * good, look: [-.3, .4] });
    });
    Wd.mustSee = [{ g: IV.g, name: 'invitation card', from: 1.2, to: 14, minW: .14 }, { g: PL.g, name: 'plaque mitzva', from: 1.6, to: 14, minW: .1 }];
    finish(Wd, S, tN.gs.concat([ck.g]), [IV.g, PL.g]);
    Wd.cam = shots([4.6, 4.7, 4.7], SP, 21);
    return Wd;
  }

  // ---------------------------------------------------------------- 6. BEAT 86-100 (good): the three cards slide one after another from the right to three flat door icons on the left; check; tags "מותר" "לתת"
  function s6(dur) {
    const Wd = kWf(); const S = mkBase(Wd, LC, {}); const CD = mkCards(Wd, PX, PYY, PS, true, 1.0);
    const ck = mark3d(Wd, 'check', .5), sk = shock(Wd, 0x66ff88), tN = tagN(Wd, ['מותר', 'לתת'], 'green');
    Wd.on(t => {
      S.idle(t);
      CD.upd(t, popE(P(.2, 1.0, t)), sm(P(5.2, 6.0, t)) * .5);
      const cr = markSet(Wd, ck, [.4, 1.6, .1], popE(P(3.4, 4.1, t)) * (.75 + .05 * Math.sin(t * 4)), wob(t));
      sk.set([cr.p[0], cr.p[1], cr.p[2] - .2], P(3.4, 4.1, t), 1.0);
      tN.set([.3, 1.7, .1], popE(P(5.4, 6.2, t)) * pulse(t));
      const good = sm(P(3.3, 4.1, t));
      S.faces(t, { talk: .8 * talkAmt(t, 66), smile: .2 + .8 * good, look: [.4, .5] }, { talk: .1 * talkAmt(t, 67), smile: .1 + .6 * good, look: [-.3, .4] });
    });
    Wd.mustSee = [{ g: CD.g, name: 'invitation cards plate', from: 1.2, to: 14, minW: .14 }];
    finish(Wd, S, tN.gs.concat([ck.g]), [CD.g]);
    Wd.cam = shots([4.6, 4.7, 4.7], SP, 25);
    return Wd;
  }

  // ---------------------------------------------------------------- ANSWER 100-120: both heroes smiling, one small invitation card on the wall; no cross
  function answerBg(dur) {
    const LIFT = 1.3;
    const Wd = kWf(); const S = mkBase(Wd, LIFT, { hs: .8, bx: -1.7, nx: 1.8, sx: -1.7, sy: LIFT + 1.0 });
    const IV = mkInv(Wd, 2.1, 2.6, .5);
    Wd.on(t => {
      S.idle(t);
      IV.upd(t, 1, { lit: .7 * sm(P(2, 3, t)) * (.6 + .4 * Math.sin(t * 2)) });
      S.faces(t, { talk: .25 * talkAmt(t, 66), smile: 1, look: [.3, 0] }, { talk: .1 * talkAmt(t, 67), smile: .8, look: [-.3, 0] });
    });
    finish(Wd, S, [], [IV.g]); Wd.mustSee = [{ g: S.tg, name: 'envelope', from: 1, to: 20, minW: .05 }, { g: S.ng, name: 'account book', from: 1, to: 20, minW: .05 }]; Wd.ansD = 6.4;
    Wd.camAns = cuts([[20, HH(crane([0, 1.6, -1.0], { dur: 20, dist0: 5.2, dist1: 4.8, h0: .3, h1: .5, a0: 8, a1: -6, fov0: 42, fov1: 42, ease: 'out' }), 28)]]);
    return Wd;
  }

  return { hook, scenes: [s1, s2, s3, s4, s5, s6], answer: answerBg };
};

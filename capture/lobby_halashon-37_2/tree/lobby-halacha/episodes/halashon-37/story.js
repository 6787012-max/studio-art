// halashon-37 story: Chafetz Chaim 4:9 - do not mock the one who erred; maybe he regretted, maybe he does not know; rebuke him. Talking objects only, NO people. Storyboard: storyboards_v38.md (B). Copied from halashon-36 and adapted.
window.STORY = function (K) {
  const { THREE, box, cyl, ball, mkWorld, cuts, handheld, punch, face, talkAmt, mark3d, shock, popE, ease, prog, texPlane, bill, FONT, fitText } = K;
  // whole-frame lift: every camera aims lower so the subject sits above the caption band
  const LIFT = .5;
  const lift = p => [p[0], p[1] - LIFT, p[2]];
  // every camera at most 6.5 from its target; anything further is pulled in and narrowed to 36 degrees so the heroes fill the frame
  const fit = o => { if (!o || o.dist0 === undefined) return o; if (o.dist0 <= 6.5 && o.dist1 <= 6.5) return o;
    return Object.assign({}, o, { dist0: Math.min(o.dist0, 6.5), dist1: Math.min(o.dist1, 6.5), fov0: 36, fov1: 36 }); };
  const pullOut = (p, o) => K.pullOut(lift(p), fit(o)), truck = (p, o) => K.truck(lift(p), fit(o));
  const crane = (p, o) => K.crane(lift(p), fit(o)), insert = (p, o) => K.insert(lift(p), fit(o));
  const PI = Math.PI, sm = ease.sm, P = (a, b, t) => prog(t, a, b);
  const HH = (c, sd) => handheld(c, .03, sd);
  const clamp01 = x => Math.max(0, Math.min(1, x));
  const mix = (a, b, s) => a + (b - a) * s;
  const DARK = 0x2b2b33, CREAM = 0xf4f1ea, BLUE = 0x2f6fd6, DKG = 0x4a4a55, GOLD = 0xd9a441;
  const ORANGE = 0xff8a3d, INK = 0x14141c, PALE = 0xb9c0cc, WHITE = 0xffffff, GREYB = 0x8d8d96;
  const WOOD = 0x9a6a3a, STONE = 0x7d7d86, RED = 0xd23a4a, LITW = 0xfff2b8, CURT = 0x8b2e3a, CLEAN = 0xcfe6ff;
  const PALEC = new THREE.Color(PALE), INKC = new THREE.Color(INK), STONEC = new THREE.Color(STONE), WHITEC = new THREE.Color(WHITE), GREYC = new THREE.Color(GREYB);
  const GAC = new THREE.Color(0xe0a92a), GBC = new THREE.Color(0xffe58a), DIMC = new THREE.Color(0x9a8a5a), NIGHT = new THREE.Color(0x14204a), DAY = new THREE.Color(0x9fd4ff);
  const TOP = .99;
    const DGREY = new THREE.Color(0x4a4a52);
  const FR = [-.65, TOP + .4, .4];            // the small blue siddur
  const BUB = [-1.75, TOP + .5, .4];          // the grey speech bubble, side by side with the siddur on the table
  const TAGR = [1.6, 2.1, .7];                // tag spot (placeFit moves it into a free spot)
  const BX = 3.0, BZ = -.5;                   // the model building "בית דין" on the right (centre of its step)
  const GREEN = 0x3fa04a, TBLUE = 0x8fc4f4, STRIPY = 3.3;
  const GTC = new THREE.Color(0x4a4a52), DOORC = new THREE.Color(0x6a3f22), GLOWC = new THREE.Color(0xffe58a), DARKC = new THREE.Color(0x2b2b33);
  // ---------------------------------------------------------------- frame fit (labels and marks are slid along the camera ray into the safe frame)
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
    for (const o of [...(Wd.fixed || []), ...(Wd.mustSee || []).map(m => m.g)]) { if (isVis(o)) { const r = objRect(cam, o); if (r) rects.push(r); } }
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
  const TAG_BAD = ['#ffe3e3', '#8a1010', '#c43030'];
  const TAG_NEU = ['#ffffff', '#222222', '#8a8a8a'];
  const TAG_GOLD = ['#fff6d6', '#5a3a10', '#c9a050'];
  const TAG_BLUE = ['#e3efff', '#174a8a', '#2f6fd6'];
  const TAG_GREEN = ['#e8fff0', '#1f6a2a', '#3f9a4a'];

  // ---------------------------------------------------------------- tags (billboards with a visible opacity)
  // ---------------------------------------------------------------- tags (billboards with a visible opacity); multi-word text: each word drawn on its own with a clear gap, right to left
  const mkDraw = (text, bg, fg, border) => (c, W, H) => {
    c.fillStyle = bg; c.beginPath(); c.roundRect(W * .03, H * .06, W * .94, H * .88, H * .3); c.fill();
    if (border) { c.lineWidth = H * .07; c.strokeStyle = border; c.stroke(); }
    c.direction = 'rtl'; c.textAlign = 'center'; c.textBaseline = 'middle';
    const ws = text.split(' ');
    const f = fitText(c, text, { maxW: W * (ws.length > 1 ? .74 : .86), maxLines: 1, max: H * .62, min: H * .2, lh: 1.1 });
    c.font = `700 ${f.size}px ${FONT}`; c.fillStyle = fg;
    if (ws.length === 1) { c.fillText(f.lines[0] || '', W / 2, H * .54); return; }
    const wd = ws.map(w => c.measureText(w).width), gap = f.size * .6, tot = wd.reduce((a, b) => a + b, 0) + gap * (ws.length - 1);
    let x = W / 2 + tot / 2; c.textAlign = 'right';
    ws.forEach((w, i) => { c.fillText(w, x, H * .54); x -= wd[i] + gap; });
  };
  function tag(Wd, w, h, text, bg, fg, border, up) {   // multi-word text: one plane per word, right to left
    const g = new THREE.Group(), inner = new THREE.Group(), planes = [], ws = text.split(' ');
    const add = (pw, ph, draw, x, z, ro) => { const m = texPlane(pw, ph, draw, { cw: 512, ro }); m.position.set(x, 0, z); inner.add(m); planes.push(m); };
    if (ws.length === 1) add(w, h, mkDraw(text, bg, fg, border), 0, 0, 9);
    else {
      add(w, h, mkDraw('', bg, fg, border), 0, 0, 9);
      const lens = ws.map(s => s.length + .6), tot = lens.reduce((s, v) => s + v, 0), use = w * .84;
      let x = use / 2;
      ws.forEach((word, i) => {
        const ww = use * lens[i] / tot;
        add(ww * .86, h * .8, (c, W, H) => {
          c.direction = 'rtl'; c.textAlign = 'center'; c.textBaseline = 'middle';
          const f = fitText(c, word, { maxW: W * .96, maxLines: 1, max: H * .74, min: H * .2, lh: 1.1 });
          c.font = `700 ${f.size}px ${FONT}`; c.fillStyle = fg; c.fillText(word, W / 2, H * .54);
        }, x - ww / 2, .006, 10);
        x -= ww;
      });
    }
    g.add(inner); g.visible = false; Wd.add(g); bill(Wd, g);
    return { g, w, h, set(pos, s, a) {
      const al = a === undefined ? 1 : a; g.visible = s > .01 && al > .01; if (!g.visible) return null;
      let p = pos, se = s; if (Wd.camObj) { const r = placeFit(Wd, pos, w, h, s, .6, .3, 0, up); p = r.p; se = r.s; }
      g.position.set(p[0], p[1], p[2]); inner.scale.setScalar(se); planes.forEach(m => { m.material.opacity = al; }); return { p, s: se }; } };
  }
  // a real visible backing plate (plain coloured plane); flat = lying on the table
  function board(Wd, w, h, pos, col, flat, parent) {
    const m = texPlane(w, h, (c, W, H) => { c.fillStyle = col; c.fillRect(0, 0, W, H); }, { cw: 256 });
    if (Wd.wallMat) m.material = Wd.wallMat; m.position.set(pos[0], pos[1], pos[2]); if (flat) m.rotation.x = -PI / 2; (parent || Wd).add(m); return m;
  }
  // a plain group at the origin that holds a prop and its backing plate together
  function group(Wd, ...objs) { const G = new THREE.Group(); Wd.add(G); objs.forEach(o => G.add(o)); return G; }

  // ---------------------------------------------------------------- the small blue siddur with a face (cover, page edge, spine, gold band)
  function friend(Wd) {
    const g = new THREE.Group(); g.position.set(FR[0], FR[1], FR[2]); Wd.add(g);
    g.add(box(.7, .8, .22, BLUE));
    const pe = box(.07, .72, .18, 0xfffdf4); pe.position.x = .37; g.add(pe);
    const sp = box(.09, .82, .25, 0x1f4f9f); sp.position.x = -.37; g.add(sp);
    const bnd = box(.56, .05, .03, GOLD); bnd.position.set(0, -.3, .12); g.add(bnd);
    const f = face(Wd, { w: .5, parent: g, pos: [0, .08, .13], seed: 71 });
    return { g, f };
  }
  // ---------------------------------------------------------------- the speech bubble: flat rounded rectangle with a dark outline and a tail pointing down
  function bubbleShape(p) {   // p = outline width added around the shape
    const w = .54 + p, y0 = -.2 - p, y1 = .46 + p, r = .16 + p, s = new THREE.Shape();
    s.moveTo(-w + r, y1); s.lineTo(w - r, y1); s.quadraticCurveTo(w, y1, w, y1 - r);
    s.lineTo(w, y0 + r); s.quadraticCurveTo(w, y0, w - r, y0);
    s.lineTo(-.02 + p * .6, y0); s.lineTo(-.26, -.48 - p * 1.6); s.lineTo(-.3 - p * .6, y0);
    s.lineTo(-w + r, y0); s.quadraticCurveTo(-w, y0, -w, y0 + r);
    s.lineTo(-w, y1 - r); s.quadraticCurveTo(-w, y1, -w + r, y1);
    return s;
  }
  function bubble(Wd) {
    const g = new THREE.Group(); g.position.set(BUB[0], BUB[1], BUB[2]); Wd.add(g);
    const slab = (p, d, col, z) => { const m = new THREE.Mesh(new THREE.ExtrudeGeometry(bubbleShape(p), { depth: d, bevelEnabled: false }), box(.1, .1, .1, col).material); m.position.z = z; g.add(m); };
    slab(.045, .06, DARK, -.06); slab(0, .08, 0xe6f2ff, -.02);
    const f = face(Wd, { w: .64, parent: g, pos: [0, .12, .07], seed: 81 });
    return { g, f, set(p, s) { g.position.set(p[0], p[1], p[2]); g.scale.setScalar(Math.max(.001, s)); } };
  }
  function stage(Wd) {
    base(Wd);
    const fr = friend(Wd), bu = bubble(Wd);
    Wd.heroes = [fr.g, bu.g]; Wd.occ = [fr.g, bu.g]; Wd.mustSee = [];
    return { fr, bu };
  }
  function base(Wd) {
    Wd.on((t, cam) => { Wd.camObj = cam; Wd.slots = []; });   // runs before the scene callbacks: they fit labels to the live camera
    const fl = box(26, .2, 9, 0xe9d3a0); fl.position.set(0, -.1, -.5); Wd.add(fl);
    const wall = box(26, 5, .3, 0xf6e7c6); wall.position.set(0, 2.5, -3.0); Wd.add(wall); Wd.wallMat = wall.material;
    const tb = box(17, .18, 3.0, 0xb07a4a); tb.position.set(-.1, TOP - .09, 0); Wd.add(tb);
    for (const lx of [-7.9, 7.9]) for (const lz of [-1.3, 1.3]) {
      const l = box(.2, TOP - .18, .2, 0x8a5a33); l.position.set(lx, (TOP - .18) / 2, lz); Wd.add(l);
    }
    const pk = box(9, .16, .08, 0x9a6a3a); pk.position.set(0, 3.75, -2.8); Wd.add(pk);
  }

  // ---------------------------------------------------------------- red-white barrier board with two feet
  function barrier(Wd) {
    const g = new THREE.Group(); Wd.add(g);
    const inn = new THREE.Group(); inn.rotation.y = -.6; g.add(inn);
    const bd = box(.8, .4, .1, RED); bd.position.y = .34; inn.add(bd);
    for (const x of [-.22, 0, .22]) { const s = box(.1, .46, .11, WHITE); s.position.set(x, .34, 0); s.rotation.z = .6; s.scale.y = .8; inn.add(s); }
    for (const x of [-.3, .3]) { const f = box(.09, .24, .4, DKG); f.position.set(x, .12, 0); inn.add(f); }
    return { g };
  }
  // dropping object: falls from 2.2 above and settles with a small bounce
  function drop(o, x, z, T0, t) {
    const p = P(T0, T0 + .6, t), b = p < 1 ? 2.2 * (1 - p) : Math.max(0, .1 * Math.sin((t - T0 - .6) * 9) * Math.exp(-(t - T0 - .6) * 3));
    o.visible = p > 0; o.position.set(x, TOP + b, z);
  }
  // wall-coloured measuring plate behind a table prop, grouped with it
  function plated(Wd, x, y, w, h, ...objs) {
    const pg = new THREE.Group(); Wd.add(pg);
    const plate = board(Wd, w, h, [x, y, -2.835], '#f6e7c6', false, pg);
    objs.forEach(o => pg.add(o));
    return { pg, plate };
  }
  // a wall icon: a wall-coloured plate with the 3D parts in front of it; returns the group and an inner group for the parts
  function icon(Wd, x, y, w, h) {
    const g = new THREE.Group(); g.position.set(x, y, 0); Wd.add(g);
    board(Wd, w, h, [0, 0, -2.835], '#f6e7c6', false, g);
    const p = new THREE.Group(); p.position.z = -2.74; g.add(p);
    return { g, p };
  }
  const tint = (m, a, b, v) => m.material.color.copy(a).lerp(b, clamp01(v));
  const CGOLD = new THREE.Color(0xe0a92a), CBLUE = new THREE.Color(0x4f8fd8), CGREY = new THREE.Color(0x9a9aa4), CRED = new THREE.Color(0xd6283c);

  // ---------------------------------------------------------------- gold crown: band, three points, three flat jewels; calm(v) softens gold to blue
  function crown(Wd, x, y) {
    const ic = icon(Wd, x, y, 1.15, .95), parts = [];
    const add = m => { ic.p.add(m); parts.push(m); return m; };
    add(box(.96, .24, .1, 0xe0a92a)).position.set(0, -.24, 0);
    for (const [px, h] of [[-.34, .42], [0, .56], [.34, .42]]) { const c = add(cyl(0, .17, h, 0xe0a92a)); c.position.set(px, -.12 + h / 2, 0); c.scale.z = .4; }
    for (const px of [-.28, 0, .28]) { const j = box(.1, .1, .05, RED); j.position.set(px, -.24, .07); j.rotation.z = PI / 4; ic.p.add(j); }
    return { g: ic.g, p: ic.p, calm(v) { parts.forEach(m => tint(m, CGOLD, CBLUE, v)); }, glow(a) { ic.p.scale.setScalar(1 + .08 * a); } };
  }
  // ---------------------------------------------------------------- steaming pot: body, lid, flat knob, two handles, rising steam strips
  function pot(Wd, x, y) {
    const ic = icon(Wd, x, y, 1.15, 1.15);
    const body = box(.7, .46, .12, 0x7a7f8a); body.position.y = -.2; ic.p.add(body);
    const lid = box(.82, .09, .14, DKG); lid.position.y = .08; ic.p.add(lid);
    const kn = box(.18, .09, .1, DKG); kn.position.y = .17; ic.p.add(kn);
    for (const s of [-1, 1]) { const h = box(.18, .08, .1, DKG); h.position.set(s * .43, -.08, 0); ic.p.add(h); }
    const steam = [-.22, 0, .22].map(px => {
      const pts = Array.from({ length: 9 }, (_, k) => new THREE.Vector3(.07 * Math.sin(k / 8 * 2.5 * PI), k / 8 * .38, 0));
      const st = new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), 32, .026, 8), box(.1, .1, .1, 0x9fb4d0).material);
      st.position.set(px, .26, 0); ic.p.add(st); return st; });
    return { g: ic.g, p: ic.p, run(t, a) { steam.forEach((st, k) => { const u = (t * .6 + k / 3) % 1; st.position.y = .24 + .14 * u; st.scale.setScalar(Math.max(.001, a * Math.sin(u * PI))); }); }, glow(a) { body.material.color.copy(CGREY).lerp(CRED, a * .75); ic.p.scale.setScalar(1 + .08 * a); } };
  }
  // ---------------------------------------------------------------- heart: dark rim, coloured face, two shine strips; warm(v) grey -> red
  function heartShape() {
    const s = new THREE.Shape();
    s.moveTo(0, -.45); s.bezierCurveTo(-.2, -.3, -.55, -.05, -.52, .18); s.bezierCurveTo(-.5, .46, -.12, .5, 0, .22);
    s.bezierCurveTo(.12, .5, .5, .46, .52, .18); s.bezierCurveTo(.55, -.05, .2, -.3, 0, -.45);
    return new THREE.ExtrudeGeometry(s, { depth: .08, bevelEnabled: false });
  }
  function heart(Wd, x, y) {
    const ic = icon(Wd, x, y, 1.7, 1.6);
    const rim = new THREE.Mesh(heartShape(), box(.1, .1, .1, DARK).material); rim.scale.set(1.1, 1.1, .6); rim.position.z = -.03; ic.p.add(rim);
    const fc = new THREE.Mesh(heartShape(), box(.1, .1, .1, 0x9a9aa4).material); fc.position.z = .02; ic.p.add(fc);
    const sh = box(.07, .2, .02, WHITE); sh.position.set(-.29, .16, .12); sh.rotation.z = -.7; ic.p.add(sh);
    const sh2 = box(.06, .06, .02, WHITE); sh2.position.set(-.36, .02, .12); ic.p.add(sh2);
    return { g: ic.g, p: ic.p, warm(v, t) { tint(fc, CGREY, CRED, v); ic.p.scale.setScalar(1 + .05 * v * Math.max(0, Math.sin(t * 5))); } };
  }
  // U-turn arrow drawn around the heart: segments pop in one after another, then the head
  function uArrow(Wd, x, y) {
    const g = new THREE.Group(); g.position.set(x, y, -2.68); Wd.add(g);
    const R = .75, segs = [], N = 18;
    for (let k = 0; k < N; k++) { const a = -.25 * PI + k / N * 1.45 * PI, s = box(.2, .09, .05, GREEN); s.position.set(R * Math.cos(a), R * Math.sin(a), 0); s.rotation.z = a + PI / 2; g.add(s); segs.push(s); }
    const a = -.25 * PI + 1.48 * PI, hg = new THREE.Group(); hg.position.set(R * Math.cos(a), R * Math.sin(a), 0); hg.rotation.z = a + PI / 2; g.add(hg);
    const hd = cyl(0, .17, .28, GREEN); hd.rotation.z = -PI / 2; hd.scale.z = .4; hg.add(hd); segs.push(hg);
    return { g, set(t, T0) { segs.forEach((s, k) => s.scale.setScalar(Math.max(.001, popE(P(T0 + .12 * k, T0 + .3 + .12 * k, t))))); } };
  }
  // ---------------------------------------------------------------- balance scale on the wall: base, post, beam, two hanging pans, a weight block; tilt(a), heavy(s)
  function scaleW(Wd, x, y) {
    const ic = icon(Wd, x, y, 2.1, 1.7);
    const ba = box(.7, .12, .12, DKG); ba.position.y = -.72; ic.p.add(ba);
    const post = box(.1, 1.3, .08, 0x7a4a26); post.position.y = -.06; ic.p.add(post);
    const beam = new THREE.Group(); beam.position.set(0, .56, .07); ic.p.add(beam);
    beam.add(box(1.56, .08, .06, GOLD));
    const pans = [-1, 1].map(s => {
      const h = new THREE.Group(); h.position.set(s * .74, .56, .08); ic.p.add(h);
      for (const q of [-1, 1]) { const c = box(.02, .62, .02, DKG); c.position.set(q * .13, -.28, 0); c.rotation.z = q * .45; h.add(c); }
      const pn = box(.6, .08, .14, GOLD); pn.position.y = -.58; h.add(pn);
      return { h, s };
    });
    const w = new THREE.Group(); w.position.y = -.54; pans[1].h.add(w);
    const wb = box(.3, .26, .14, 0xb9c0cc); wb.position.y = .13; w.add(wb);
    const wr = box(.1, .07, .08, DKG); wr.position.y = .29; w.add(wr);
    return { g: ic.g, set(a, heavy) {
      beam.rotation.z = -a;
      pans.forEach(p => { p.h.position.set(p.s * .74 * Math.cos(a), .56 - p.s * .74 * Math.sin(a), .08); });
      w.scale.setScalar(.55 + .6 * heavy); wb.material.color.copy(PALEC).lerp(INKC, heavy * .8);
    } };
  }
  // ---------------------------------------------------------------- megaphone on a stand; the horn opens to -x; aim(ry) swings it, shout(a) pulses the sound bars
  function megaphone(Wd, x, z) {
    const g = new THREE.Group(); g.position.set(x, TOP, z); Wd.add(g);
    const base_ = box(.5, .07, .4, DKG); base_.position.y = .035; g.add(base_);
    const pole = box(.08, .42, .08, GREYB); pole.position.y = .28; g.add(pole);
    const head = new THREE.Group(); head.position.y = .62; g.add(head);
    const horn = cyl(.1, .3, .62, ORANGE); horn.rotation.z = -PI / 2; head.add(horn);   // wide mouth at -x
    const rim = cyl(.33, .33, .06, WHITE); rim.rotation.z = PI / 2; rim.position.x = -.32; head.add(rim);
    const back = box(.16, .22, .22, DKG); back.position.x = .38; head.add(back);
    const grip = box(.09, .22, .09, DKG); grip.position.set(.2, -.24, 0); head.add(grip);
    const snd = [0, 1, 2].map(k => { const b = box(.045, .16 + .1 * k, .045, 0x8a1010); b.position.x = -.46 - .13 * k; head.add(b); return b; });
    return { g, head, aim(ry) { head.rotation.y = ry; }, shout(t, a) { snd.forEach((b, k) => b.scale.setScalar(Math.max(.001, a * (.55 + .45 * Math.sin(t * 7 - k * 1.2))))); } };
  }
  // ---------------------------------------------------------------- lectern with an open book
  function lectern(Wd, x, z) {
    const g = new THREE.Group(); g.position.set(x, TOP, z); Wd.add(g);
    const foot = box(1.05, .08, .62, 0x7a4a26); foot.position.y = .04; g.add(foot);
    for (const s of [-1, 1]) { const sd = box(.09, .5, .42, WOOD); sd.position.set(s * .38, .33, -.04); g.add(sd); }
    const top = new THREE.Group(); top.position.set(0, .64, 0); top.rotation.x = .62; g.add(top);
    top.add(box(1.1, .07, .7, WOOD));
    const lip = box(1.1, .1, .07, 0x7a4a26); lip.position.set(0, .06, .35); top.add(lip);
    for (const s of [-1, 1]) {
      const pg = box(.45, .05, .55, 0xfffdf4); pg.position.set(s * .235, .065, -.01); pg.rotation.z = s * .08; top.add(pg);
      for (let k = 0; k < 4; k++) { const ln = box(.32, .008, .028, DKG); ln.position.set(s * .235, .1, -.19 + .12 * k); ln.rotation.z = s * .08; top.add(ln); }
    }
    const sp = box(.05, .07, .57, 0x8b2e3a); sp.position.set(0, .06, -.01); top.add(sp);
    return { g };
  }
  function dotsLine(Wd, n, from, to, col) {
    const G = new THREE.Group(); Wd.add(G);
    const ds = Array.from({ length: n }, (_, k) => { const u = k / (n - 1), d = ball(.06, col); d.position.set(mix(from[0], to[0], u), mix(from[1], to[1], u) + .25 * Math.sin(u * PI), mix(from[2], to[2], u)); d.scale.setScalar(.001); G.add(d); return d; });
    return { g: G, set(t, T0, step) { ds.forEach((d, k) => d.scale.setScalar(Math.max(.001, popE(P(T0 + step * k, T0 + step * k + .3, t)) * (1 + .22 * Math.sin(t * 6 - k * .8))))); } };
  }
  // ---------------------------------------------------------------- circular arrow lying flat on the table (a habit going round)
  function loopArrow(Wd, pos) {
    const g = new THREE.Group(); g.position.set(pos[0], pos[1], pos[2]); Wd.add(g);
    const R = .62, N = 18, parts = [];
    for (let k = 0; k < N; k++) { const a = k / N * 1.72 * PI, s = box(.2, .08, .13, 0x7a4fb0); s.position.set(R * Math.cos(a), .05, -R * Math.sin(a)); s.rotation.y = a + PI / 2; g.add(s); parts.push(s); }
    const a = 1.8 * PI, hg = new THREE.Group(); hg.position.set(R * Math.cos(a), .09, -R * Math.sin(a)); hg.rotation.y = a + PI / 2; g.add(hg);
    const hd = cyl(0, .25, .56, 0x7a4fb0); hd.rotation.z = -PI / 2; hd.position.set(.1, .08, 0); hg.add(hd); parts.push(hg);
    return { g, set(t, T0) { g.rotation.y = -.3 * PI + .16 * Math.sin(t * 1.8); parts.forEach((p, k) => p.scale.setScalar(Math.max(.001, popE(P(T0 + .07 * k, T0 + .35 + .07 * k, t)) * (k < N ? 1 + .22 * Math.max(0, Math.sin(t * 5 - k * .55)) : 1)))); } };
  }

  const wobble = (t, a) => .05 * Math.sin(t * 4) * (t > a ? 1 : 0);

  // ---------------------------------------------------------------- camera shots (centre x, target y)
  const WIDE = (cx, cy, d, sd) => HH(truck([cx, cy, 0], { dur: d, dist0: 6.4, dist1: 6.0, h0: 1.7, h1: 1.9, a0: -6, a1: 6, fov0: 42, fov1: 42 }), sd);
  const MED = (cx, cy, d, sd, pt) => { const s = insert([cx, cy, 0], { dur: d, dist0: 5.8, dist1: 5.4, h0: 1.4, h1: 1.5, a0: 6, a1: -6, fov0: 42, fov1: 42 }); return HH(pt === undefined ? s : punch(s, [pt]), sd); };
  const CLO = (cx, cy, d, sd, pt) => { const s = insert([cx, cy, 0], { dur: d, dist0: 5.6, dist1: 5.3, h0: 1.5, h1: 1.6, a0: -7, a1: 5, fov0: 41, fov1: 40 }); return HH(pt === undefined ? s : punch(s, [pt]), sd); };
  const CRN = (cx, cy, d, sd) => HH(crane([cx, cy, 0], { dur: d, dist0: 6.3, dist1: 5.8, h0: 1.0, h1: 2.0, a0: 6, a1: -6, fov0: 42, fov1: 41 }), sd);
  const cover = (cx, cy, sd, durs, pt) => cuts([
    [durs[0], WIDE(cx, cy, durs[0], sd)],
    [durs[1], MED(cx - .15, cy + .05, durs[1], sd + 1, pt)],
    [durs[2], CLO(cx + .15, cy + .05, durs[2], sd + 2)],
    [durs[3], CRN(cx, cy, durs[3], sd + 3)]]);
  const D14 = [3.5, 3.5, 3.5, 3.5], D16 = [4, 4, 4, 4];

  // ================================================================ HOOK (14 s): close on the gold crown wall icon, pull out to the heroes; "?"
  function hook(dur) {
    const Wd = mkWorld({}); const S = stage(Wd);
    const cr = crown(Wd, 1.0, 2.3);
    const qq = tag(Wd, .8, .8, '?', ...TAG_GOLD);
    Wd.noQ = true; Wd.center = [0, 1.6]; Wd.fixed = [cr.g];
    Wd.mustSee = [{ g: cr.g, name: 'crown', from: 0, to: 13.9, minW: .05 }];
    Wd.on(t => {
      cr.glow(.5 + .5 * Math.sin(t * 3)); cr.p.rotation.z = .06 * Math.sin(t * 2);
      S.bu.set(BUB, 1 + .04 * Math.sin(t * 5)); S.bu.g.rotation.z = Math.sin(t * 5) * .05;
      S.bu.f.set(t, { smile: -.4, talk: talkAmt(t, 15), look: [1, .5] });
      S.fr.f.set(t, { smile: -.3, talk: talkAmt(t, 4) * .2, look: [1, .5] });
      qq.set([-1.1, 2.7 + .05 * Math.sin(t * 1.7), .2], popE(P(4.2, 5.0, t)));
    });
    Wd.cam = cuts([
      [4, HH(pullOut([-.75, 1.6 + LIFT, -2.7], { dur: 4, dist0: 6.4, dist1: 6.5, h0: -.1, h1: .1, a0: 3, a1: -3, fov0: 39, fov1: 46 }), 51)],
      [3.5, WIDE(.1, 2.0, 3.5, 52)],
      [3.5, MED(0, 2.0, 3.5, 53)],
      [3, CRN(.1, 2.0, 3, 54)]]);
    return Wd;
  }

  // ================================================================ BEAT 1 (14, bad): megaphone on a stand; a barrier drops before its mouth; cross; "מגונות"
  function beat1(dur) {
    const Wd = mkWorld({}); const S = stage(Wd);
    const mg = megaphone(Wd, 1.55, .2); const br = barrier(Wd);
    const ck = mark3d(Wd, 'cross', .6), sk = shock(Wd, 0xff7a7a);
    const tA = tag(Wd, 1.3, .4, 'מגונות', ...TAG_BAD);
    Wd.mustSee = [
      { g: plated(Wd, 2.1, 2.2, 1.1, .7, mg.g).plate, name: 'megaphone', from: 0, to: 13.9, minW: .06 },
      { g: plated(Wd, .6, 2.0, .8, .45, br.g).plate, name: 'barrier', from: 3.4, to: 13.9, minW: .04 }];
    Wd.center = [.4, 1.6]; Wd.fixed = [mg.g, br.g];
    Wd.on(t => {
      const stop = sm(P(3.0, 3.6, t));
      mg.shout(t, popE(P(.4, 1.0, t)) * (1 - .8 * stop)); mg.aim(.08 * Math.sin(t * 3) * (1 - stop));
      drop(br.g, .55, .65, 2.6, t);
      const cr = markSet(Wd, ck, [1.5, 2.5, .5], popE(P(3.4, 4.0, t)) * .9, wobble(t, 4.2));
      sk.set([cr.p[0], cr.p[1], cr.p[2] - .2], P(3.4, 4.0, t), 1.4);
      tA.set([2.5, 2.3, .4], popE(P(4.3, 5.0, t)));
      const sur = sm(P(3.1, 3.7, t));
      S.fr.f.set(t, { smile: -.6, talk: 0, surprise: sur * (1 - sm(P(7, 8, t))), look: [1, -.2] });
      S.bu.set(BUB, 1);
      S.bu.f.set(t, { smile: -.5, talk: talkAmt(t, 15), surprise: .6 * sur * (1 - sm(P(7, 8, t))), look: [1, -.1] });
    });
    Wd.cam = cover(.25, 1.9, 21, D14, 3.4);
    return Wd;
  }

  // ================================================================ BEAT 2 (14): two wall icons right to left - a crown, then a steaming pot; "גאוה" "כעס"
  function beat2(dur) {
    const Wd = mkWorld({}); const S = stage(Wd);
    const cr = crown(Wd, 1.75, 2.2), pt = pot(Wd, -.05, 2.2);
    const tA = tag(Wd, 1.0, .4, 'גאוה', ...TAG_GOLD), tB = tag(Wd, 1.0, .4, 'כעס', ...TAG_BAD);
    Wd.mustSee = [
      { g: cr.g, name: 'crown', from: 0, to: 13.9, minW: .05 },
      { g: pt.g, name: 'pot', from: 0, to: 13.9, minW: .05 }];
    Wd.center = [.5, 2.0]; Wd.fixed = [cr.g, pt.g];
    Wd.on(t => {
      const a = sm(P(.8, 1.6, t)), b = sm(P(5.4, 6.2, t));
      cr.glow(a * (1 + .5 * Math.sin(t * 5)) * (1 - .6 * b)); cr.p.rotation.z = .08 * a * Math.sin(t * 3);
      pt.glow(b * (.85 + .15 * Math.sin(t * 6))); pt.run(t, .35 + .65 * b); pt.p.rotation.z = .05 * b * Math.sin(t * 11);
      tA.set([1.8, 1.8, -.5], popE(P(1.6, 2.3, t)));
      tB.set([-.1, 1.8, -.5], popE(P(6.0, 6.7, t)));
      S.fr.f.set(t, { smile: -.2, talk: 0, look: [1 - .6 * b, .6] });
      S.bu.set(BUB, 1);
      S.bu.f.set(t, { smile: -.2, talk: talkAmt(t, 15), look: [1 - .5 * b, .6] });
    });
    Wd.cam = cover(.25, 2.15, 31, D14, undefined);
    return Wd;
  }

  // ================================================================ BEAT 3 (14): the heart turns from dull grey to warm red; a U-turn arrow draws around it; "אולי" "התחרט"
  function beat3(dur) {
    const Wd = mkWorld({}); const S = stage(Wd);
    const ht = heart(Wd, .8, 1.95), ar = uArrow(Wd, .8, 1.95); ht.g.attach(ar.g);
    const tA = tag(Wd, 1.0, .4, 'אולי', ...TAG_NEU), tB = tag(Wd, 1.2, .4, 'התחרט', ...TAG_GREEN);
    Wd.mustSee = [{ g: ht.g, name: 'heart', from: 0, to: 13.9, minW: .08 }];
    Wd.center = [.5, 2.0]; Wd.fixed = [ht.g, ar.g];
    Wd.on(t => {
      const w = sm(P(3.0, 8.0, t));
      ht.warm(w, t);
      ar.set(t, 2.4);
      ar.g.rotation.z = .08 * Math.sin(t * 1.8);
      tA.set([2.4, 2.8, -.5], popE(P(1.2, 1.9, t)));
      tB.set([-.9, 2.8, -.5], popE(P(5.2, 5.9, t)));
      S.fr.f.set(t, { smile: -.3 + 1.0 * w, talk: 0, look: [1, .6] });
      S.bu.set(BUB, 1);
      S.bu.f.set(t, { smile: -.3 + .9 * w, talk: talkAmt(t, 15), look: [1, .6] });
    });
    Wd.cam = cover(.25, 2.1, 41, D14, undefined);
    return Wd;
  }

  // ================================================================ BEAT 4 (16, bad): circular arrow on the table; the megaphone swings to it; barrier drops; cross; "ללעוג"
  function beat4(dur) {
    const Wd = mkWorld({}); const S = stage(Wd);
    const lo = loopArrow(Wd, [.65, TOP, .55]);
    const mg = megaphone(Wd, 2.4, -.3); mg.g.scale.setScalar(1.45); const br = barrier(Wd);
    const ck = mark3d(Wd, 'cross', .6), sk = shock(Wd, 0xff7a7a);
    const tA = tag(Wd, 1.3, .4, 'ללעוג', ...TAG_BAD);
    Wd.mustSee = [
      { g: plated(Wd, .8, 1.9, 1.2, .45, lo.g).plate, name: 'circular arrow', from: 1.5, to: 15.9, minW: .07 },
      { g: plated(Wd, 1.05, 2.2, .9, .45, br.g).plate, name: 'barrier', from: 4.8, to: 15.9, minW: .05 }];
    Wd.center = [.5, 1.7]; Wd.fixed = [lo.g, mg.g, br.g];
    Wd.on(t => {
      lo.set(t, .3);
      const sw = sm(P(2.0, 3.4, t));
      mg.aim(mix(-1.2, .55, sw) + .05 * Math.sin(t * 4));
      mg.shout(t, popE(P(2.8, 3.4, t)) * (1 - .8 * sm(P(4.4, 5.0, t))));
      drop(br.g, 1.55, .45, 3.8, t);
      const cr = markSet(Wd, ck, [1.2, 2.6, .5], popE(P(4.5, 5.1, t)) * .9, wobble(t, 5.3));
      sk.set([cr.p[0], cr.p[1], cr.p[2] - .2], P(4.5, 5.1, t), 1.4);
      tA.set([2.5, 2.2, .4], popE(P(5.5, 6.2, t)));
      const sur = sm(P(4.2, 4.8, t)) * (1 - sm(P(8, 9, t)));
      S.fr.f.set(t, { smile: -.6, talk: 0, surprise: sur, look: [1, -.3] });
      S.bu.set(BUB, 1);
      S.bu.f.set(t, { smile: -.5, talk: talkAmt(t, 15), surprise: .6 * sur, look: [1, -.3] });
    });
    Wd.cam = cover(.35, 1.85, 51, D16, 3.9);
    return Wd;
  }

  // ================================================================ BEAT 5 (14): a wall balance scale; one pan looks light, then the weight becomes heavy and the beam tilts; "לא" "יודע"
  function beat5(dur) {
    const Wd = mkWorld({}); const S = stage(Wd);
    const sc = scaleW(Wd, .75, 1.9);
    const tA = tag(Wd, .8, .4, 'לא', ...TAG_NEU), tB = tag(Wd, 1.1, .4, 'יודע', ...TAG_NEU);
    Wd.mustSee = [{ g: sc.g, name: 'scale', from: 0, to: 13.9, minW: .1 }];
    Wd.center = [.5, 2.0]; Wd.fixed = [sc.g];
    Wd.on(t => {
      const h = sm(P(4.5, 7.0, t));
      sc.set(.04 * Math.sin(t * 3) * (1 - h) + .3 * h + .02 * Math.sin(t * 2.5) * h, h);
      tA.set([2.6, 2.7, -.5], popE(P(2.0, 2.7, t)));
      tB.set([-1.0, 2.7, -.5], popE(P(2.6, 3.3, t)));
      S.fr.f.set(t, { smile: -.1, talk: 0, surprise: .7 * sm(P(5.5, 6.5, t)) * (1 - sm(P(9, 10, t))), look: [1, .5] });
      S.bu.set(BUB, 1);
      S.bu.f.set(t, { smile: -.2, talk: talkAmt(t, 15), look: [1, .5] });
    });
    Wd.cam = cover(.3, 2.05, 61, D14, undefined);
    return Wd;
  }

  // ================================================================ BEAT 6 (14, good): open book on a lectern; a dotted light path to the crown, which softens to blue; check; "תוכחה"
  function beat6(dur) {
    const Wd = mkWorld({}); const S = stage(Wd);
    const lec = lectern(Wd, 1.55, -.1);
    const cr = crown(Wd, .15, 2.15);
    const path = dotsLine(Wd, 12, [1.3, TOP + .95, -.2], [.55, 1.9, -2.55], 0xffd24a);
    const ck = mark3d(Wd, 'check', .6);
    const tA = tag(Wd, 1.3, .4, 'תוכחה', ...TAG_BLUE);
    Wd.mustSee = [
      { g: plated(Wd, 2.6, 1.95, 1.1, .6, lec.g).plate, name: 'open book', from: 0, to: 13.9, minW: .06 },
      { g: cr.g, name: 'crown', from: 0, to: 13.9, minW: .05 },
      { g: plated(Wd, 1.4, 2.25, .8, .4, path.g).plate, name: 'light path', from: 1.8, to: 13.9, minW: .04 }];
    Wd.center = [.5, 1.9]; Wd.fixed = [lec.g, cr.g, path.g];
    Wd.on(t => {
      path.set(t, .8, .14);
      const c = sm(P(2.6, 5.5, t));
      cr.calm(c); cr.glow(.4 * Math.sin(t * 2) * c); cr.p.rotation.z = .08 * Math.sin(t * 5) * (1 - c);
      markSet(Wd, ck, [2.3, 2.6, .5], popE(P(3.4, 4.1, t)) * .9, wobble(t, 4.3));
      tA.set([2.6, 2.2, .4], popE(P(1.6, 2.3, t)));
      const g = sm(P(3.0, 4.6, t));
      S.fr.f.set(t, { smile: -.1 + .9 * g, talk: talkAmt(t, 4) * .5, look: [1, .2] });
      S.bu.set(BUB, 1);
      S.bu.f.set(t, { smile: -.1 + .8 * g, talk: talkAmt(t, 15), look: [1, .2] });
    });
    Wd.cam = cover(.35, 1.95, 71, D14, 3.5);
    return Wd;
  }

  // ================================================================ ANSWER (20 s): slow crane; heroes smiling, warm heart, open book; no cross
  function answer(dur) {
    const Wd = mkWorld({}); const S = stage(Wd);
    const lec = lectern(Wd, 4.42, -.6); lec.g.scale.setScalar(.8); const ht = heart(Wd, -4.55, 3.2);
    Wd.center = [0, 1.6]; Wd.ansD = 6.4; Wd.fixed = [lec.g, ht.g];
    Wd.on(t => {
      ht.warm(1, t);
      S.fr.f.set(t, { smile: .9, talk: 0, look: [1, 0] });
      S.fr.g.position.x = 3.1; S.bu.set([-3.05, BUB[1], BUB[2]], 1 + .015 * Math.sin(t * 2));
      S.bu.f.set(t, { smile: .8, talk: 0, look: [1, 0] });
    });
    Wd.camAns = cuts([[20, HH(K.crane([0, 1.8, .4], { dur: 20, dist0: 7.0, dist1: 6.85, h0: 0, h1: .3, a0: 2, a1: -2, fov0: 42, fov1: 42, ease: 'out' }), 25)]]);   // 02/01: whole answer card in frame, heroes beside it
    return Wd;
  }

  return { hook, scenes: [beat1, beat2, beat3, beat4, beat5, beat6], answer };
};

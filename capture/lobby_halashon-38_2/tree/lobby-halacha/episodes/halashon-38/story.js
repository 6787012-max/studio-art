// halashon-38 story: Chafetz Chaim 4:10 - warn the students about a bad trait, only to protect them, not to mock. Talking objects only, NO people. Storyboard: storyboards_v39.md (B). Copied from halashon-37 and adapted.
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


  // ================================================================ new props for halashon-38
  const POTX = .35, POTY = 2.25, SHX = 2.05, SHY = 1.7, CRX = 2.1, CRY = 2.2;
  const NBX = 1.75, NBZ = .62;                       // the row of three notebooks lying flat on the table, front-right of the heroes
  const TEAL = 0x2aa198, ORNG = 0xe8943a, PURP = 0x7a4fb0;
  function sector(r0, r1, a0, a1) {
    const s = new THREE.Shape(), N = 22;
    for (let k = 0; k <= N; k++) { const a = a0 + (a1 - a0) * k / N; const x = r1 * Math.cos(a), y = r1 * Math.sin(a); if (k === 0) s.moveTo(x, y); else s.lineTo(x, y); }
    for (let k = N; k >= 0; k--) { const a = a0 + (a1 - a0) * k / N; s.lineTo(r0 * Math.cos(a), r0 * Math.sin(a)); }
    return s;
  }
  const extr = (shape, col, depth) => new THREE.Mesh(new THREE.ExtrudeGeometry(shape, { depth, bevelEnabled: false }), box(.1, .1, .1, col).material);

  // ---------------------------------------------------------------- one closed notebook lying flat: two covers, page block, dark spine, label, three rings
  function notebook(col, dark) {
    const g = new THREE.Group();
    const b = box(.5, .04, .4, col); b.position.y = .02; g.add(b);
    const pg = box(.46, .06, .36, 0xfffdf4); pg.position.set(.01, .07, 0); g.add(pg);
    const tp = box(.5, .04, .4, col); tp.position.y = .12; g.add(tp);
    const sp = box(.07, .14, .41, dark); sp.position.set(-.22, .07, 0); g.add(sp);
    const lb = box(.22, .012, .15, WHITE); lb.position.set(.06, .146, .02); g.add(lb);
    for (const k of [-1, 0, 1]) { const ln = box(.15, .014, .02, DKG); ln.position.set(.06, .152, .02 + k * .04); g.add(ln); }
    for (const z of [-.13, 0, .13]) { const r = box(.05, .03, .04, GREYB); r.position.set(-.255, .07, z); g.add(r); }
    return g;
  }
  // three notebooks side by side on a wall-coloured mat; wob(t) gives each a small idle wiggle; returns the mat plane as the measuring plate
  function notebooks(Wd, cx, cz) {
    const G = new THREE.Group(); Wd.add(G);
    const mat = board(Wd, 2.05, .46, [cx, TOP + .012, cz], '#f6e7c6', true, G);
    const nb = [[TEAL, 0x167a72], [ORNG, 0xa8601c], [PURP, 0x4f2f80]].map(([c, d], k) => { const n = notebook(c, d); n.position.set(cx + (k - 1) * .64, TOP + .012, cz); n.rotation.y = (k - 1) * -.05; G.add(n); return n; });
    return { g: G, mat, nb, idle(t, a) { nb.forEach((n, k) => { n.position.y = TOP + .012 + (a || 0) * .035 * Math.max(0, Math.sin(t * 3 - k * 1.1)); }); } };
  }
  // ---------------------------------------------------------------- flat shield wall icon: dark rim, blue face, gold band, gold diamond, white shine; glow(a) pulses
  function shieldShape(k) {
    const s = new THREE.Shape(), w = .4 * k, t = .5 * k, b = -.62 * k;
    s.moveTo(-w, t); s.lineTo(w, t); s.lineTo(w, 0); s.bezierCurveTo(w, -.3 * k, .15 * k, -.5 * k, 0, b); s.bezierCurveTo(-.15 * k, -.5 * k, -w, -.3 * k, -w, 0); s.lineTo(-w, t);
    return s;
  }
  function shieldIcon(Wd, x, y) {
    const ic = icon(Wd, x, y, 1.1, 1.28), sg = new THREE.Group(); sg.scale.setScalar(.85); ic.p.add(sg);
    const rim = extr(shieldShape(1.14), DARK, .05); rim.position.set(0, -.02, -.03); sg.add(rim);
    const fc = extr(shieldShape(1), 0x2f6fd6, .06); fc.position.z = .01; sg.add(fc);
    const bd = box(.11, .88, .03, GOLD); bd.position.set(0, -.02, .09); sg.add(bd);
    const dm = box(.2, .2, .03, GOLD); dm.position.set(0, .22, .115); dm.rotation.z = PI / 4; sg.add(dm);
    const sh = box(.05, .3, .02, WHITE); sh.position.set(-.27, .15, .1); sh.rotation.z = .12; sg.add(sh);
    return { g: ic.g, p: ic.p, glow(a) { fc.material.color.setHex(0x2f6fd6).lerp(new THREE.Color(0x7fb2ff), clamp01(a) * .7); ic.p.scale.setScalar(1 + .07 * a); } };
  }
  // ---------------------------------------------------------------- half-round wall dial: dark half disc, red zone (left), green zone (right), ticks, needle with hub; needle(a) a>0 leans left
  function dialIcon(Wd, x, y) {
    const ic = icon(Wd, x, y, 2.7, 1.65);
    const cg = new THREE.Group(); cg.position.set(0, -.5, 0); ic.p.add(cg);
    const bg = extr(sector(0, 1.14, 0, PI), DARK, .06); bg.position.z = 0; cg.add(bg);
    const rd = extr(sector(.42, 1.02, PI * .58, PI - .03), 0xd6283c, .05); rd.position.z = .07; cg.add(rd);
    const gr = extr(sector(.42, 1.02, .03, PI * .42), 0x3fa04a, .05); gr.position.z = .07; cg.add(gr);
    for (let k = 0; k <= 8; k++) { const a = k / 8 * PI, tk = box(.04, .12, .03, WHITE); tk.position.set(1.08 * Math.cos(a), 1.08 * Math.sin(a), .1); tk.rotation.z = a - PI / 2; cg.add(tk); }
    const nd = new THREE.Group(); nd.position.z = .16; cg.add(nd);
    const bl = box(.075, .86, .04, 0xf4f1ea); bl.position.y = .43; nd.add(bl);
    const tip = cyl(0, .07, .2, ORANGE); tip.position.y = .94; nd.add(tip);
    const hub = cyl(.13, .13, .08, GOLD); hub.rotation.x = PI / 2; hub.position.z = .02; nd.add(hub);
    return { g: ic.g, p: ic.p, needle(a) { nd.rotation.z = a; } };
  }
  // ---------------------------------------------------------------- red jagged sound lines fastened to the megaphone head (the horn opens to -x)
  function jagged(head) {
    const G = new THREE.Group(); head.add(G); const parts = [];
    for (const [yy, zz] of [[-.2, -.12], [0, 0], [.2, .12]]) {
      const L = new THREE.Group(); L.position.set(0, yy, zz); G.add(L);
      for (let k = 0; k < 6; k++) { const s = box(.24, .055, .055, 0xe0283c); s.position.set(-.62 - .2 * k, (k % 2 ? .08 : -.08), 0); s.rotation.z = k % 2 ? -.65 : .65; L.add(s); }
      parts.push(L);
    }
    return { g: G, set(t, a) { G.scale.setScalar(Math.max(.001, a)); parts.forEach((L, k) => { L.position.x = -.04 * Math.max(0, Math.sin(t * 9 - k)); }); } };
  }
  // translucent (steam, light): every mesh of the object, outline included, gets a see-through material
  function ghost(o, op) { o.traverse(m => { if (m.isMesh && m.material) { m.material = m.material.clone(); m.material.transparent = true; m.material.opacity = op; m.material.depthWrite = false; } }); return o; }
  // ---------------------------------------------------------------- grey steam puff drifting along a line (flat ellipsoid); fades to nothing at the end
  function puff() { const b = ghost(ball(.14, 0xaab4c4), .42); b.scale.set(1.3, .9, .35); return b; }
  // a flat wall-coloured plate lying on the table under a prop (measuring plate), grouped with the prop
  function matted(Wd, x, z, w, d, ...objs) {
    const G = new THREE.Group(); Wd.add(G);
    const plate = board(Wd, w, d, [x, TOP + .012, z], '#f6e7c6', true, G);
    objs.forEach(o => G.add(o));
    return { G, plate };
  }

  // ================================================================ HOOK (14 s): close-up on the steaming pot (anger) wall icon, pull out to the heroes and the notebooks; "?"
  function hook(dur) {
    const Wd = mkWorld({}); const S = stage(Wd);
    const pt = pot(Wd, POTX, POTY), nb = notebooks(Wd, NBX, NBZ);
    const qq = tag(Wd, .8, .8, '?', ...TAG_GOLD);
    Wd.noQ = true; Wd.center = [0, 1.6]; Wd.fixed = [pt.g, nb.g];
    Wd.mustSee = [{ g: pt.g, name: 'pot', from: 0, to: 13.9, minW: .05 }];
    Wd.on(t => {
      pt.glow(.6 + .4 * Math.sin(t * 4)); pt.run(t, 1); pt.p.rotation.z = .05 * Math.sin(t * 9); nb.idle(t, 1);
      S.bu.set(BUB, 1 + .04 * Math.sin(t * 5)); S.bu.g.rotation.z = Math.sin(t * 5) * .05;
      S.bu.f.set(t, { smile: -.2, talk: talkAmt(t, 15), look: [1, .5] });
      S.fr.f.set(t, { smile: -.2, talk: talkAmt(t, 4) * .2, look: [1, .5] });
      qq.set([-1.1, 2.7 + .05 * Math.sin(t * 1.7), .2], popE(P(4.2, 5.0, t)));
    });
    Wd.cam = cuts([
      [4, HH(pullOut([.05, 1.5 + LIFT, -2.7], { dur: 4, dist0: 6.2, dist1: 6.5, h0: .25, h1: .2, a0: 3, a1: -3, fov0: 36, fov1: 44 }), 51)],
      [3.5, WIDE(.2, 2.15, 3.5, 52)],
      [3.5, MED(.2, 2.05, 3.5, 53)],
      [3, CRN(.2, 2.05, 3, 54)]]);
    return Wd;
  }

  // ================================================================ BEAT 1 (14): two wall icons right to left - a crown (pride), then a steaming pot (anger); "גאוה" "כעס"
  function beat1(dur) {
    const Wd = mkWorld({}); const S = stage(Wd);
    const cr = crown(Wd, CRX, CRY), pt = pot(Wd, POTX, POTY);
    const tA = tag(Wd, 1.0, .4, 'גאוה', ...TAG_GOLD), tB = tag(Wd, 1.0, .4, 'כעס', ...TAG_BAD);
    Wd.mustSee = [
      { g: cr.g, name: 'crown', from: 0, to: 13.9, minW: .05 },
      { g: pt.g, name: 'pot', from: 0, to: 13.9, minW: .05 }];
    Wd.center = [.7, 2.0]; Wd.fixed = [cr.g, pt.g];
    Wd.on(t => {
      const a = sm(P(.8, 1.6, t)), b = sm(P(5.4, 6.2, t));
      cr.glow(a * (1 + .5 * Math.sin(t * 5)) * (1 - .6 * b)); cr.p.rotation.z = .08 * a * Math.sin(t * 3);
      pt.glow(b * (.85 + .15 * Math.sin(t * 6))); pt.run(t, .35 + .65 * b); pt.p.rotation.z = .05 * b * Math.sin(t * 11);
      tA.set([CRX, 1.75, -.5], popE(P(1.6, 2.3, t)));
      tB.set([POTX, 1.75, -.5], popE(P(6.0, 6.7, t)));
      S.fr.f.set(t, { smile: -.2, talk: 0, look: [1 - .6 * b, .6] });
      S.bu.set(BUB, 1);
      S.bu.f.set(t, { smile: -.2, talk: talkAmt(t, 15), look: [1 - .5 * b, .6] });
    });
    Wd.cam = cover(.55, 2.15, 31, D14, undefined);
    return Wd;
  }

  // ================================================================ BEAT 2 (14, good): a shield wall icon slides in between the pot icon and the notebooks; the bubble faces the notebooks; check; "להזהיר"
  function beat2(dur) {
    const Wd = mkWorld({}); const S = stage(Wd);
    const pt = pot(Wd, POTX, POTY), sh = shieldIcon(Wd, SHX + 3.4, SHY), nb = notebooks(Wd, NBX, NBZ);
    const ck = mark3d(Wd, 'check', .6);
    const tA = tag(Wd, 1.3, .4, 'להזהיר', ...TAG_GREEN), tB = tag(Wd, 1.4, .4, 'תלמידים', ...TAG_NEU);
    Wd.mustSee = [
      { g: sh.g, name: 'shield', from: 2.6, to: 13.9, minW: .05 },
      { g: nb.mat, name: 'notebooks', from: 0, to: 13.9, minW: .08 }];
    Wd.center = [.6, 1.7]; Wd.fixed = [pt.g, nb.g, sh.g];
    Wd.on(t => {
      pt.glow(.7 + .2 * Math.sin(t * 6)); pt.run(t, 1);
      const s = sm(P(.6, 2.4, t)); sh.g.position.x = SHX + 3.4 * (1 - s) + .06 * Math.sin(t * 3) * s;
      sh.glow(sm(P(2.4, 3.0, t)) * (.6 + .4 * Math.sin(t * 5)));
      nb.idle(t, sm(P(2.6, 3.2, t)));
      markSet(Wd, ck, [3.1, 2.4, .5], popE(P(2.8, 3.5, t)) * .9, wobble(t, 3.6));
      tB.set([NBX, TOP + .3, 1.5], popE(P(1.0, 1.7, t)));
      tA.set([SHX + .2, 1.2, -.5], popE(P(3.4, 4.1, t)));
      const g = sm(P(2.6, 3.8, t)), turn = sm(P(.8, 2.0, t));
      S.fr.f.set(t, { smile: -.1 + .9 * g, talk: talkAmt(t, 4) * .3, look: [1, .1] });
      S.bu.set(BUB, 1); S.bu.g.rotation.y = .45 * turn;
      S.bu.f.set(t, { smile: -.1 + .9 * g, talk: talkAmt(t, 15), look: [1, -.2] });
    });
    Wd.cam = cover(.75, 1.65, 41, D14, 2.9);
    return Wd;
  }

  // ================================================================ BEAT 3 (14): grey steam puffs float from the pot icon along a dotted path and stop at the shield, fading; "ילמדו"
  function beat3(dur) {
    const Wd = mkWorld({}); const S = stage(Wd);
    const pt = pot(Wd, POTX, POTY), sh = shieldIcon(Wd, SHX, SHY), nb = notebooks(Wd, NBX, NBZ);
    const A = [POTX + .45, POTY - .3, -2.5], B = [SHX - .5, SHY + .15, -2.5];
    const path = dotsLine(Wd, 9, A, B, 0x9fb4d0); ghost(path.g, .5);
    const pl = plated(Wd, (A[0] + B[0]) / 2, (A[1] + B[1]) / 2 + .05, .6, .5, path.g);
    const pf = [0, 1, 2, 3].map(() => { const b = puff(); Wd.add(b); b.visible = false; return b; });
    const tA = tag(Wd, 1.2, .4, 'ילמדו', ...TAG_NEU);
    Wd.mustSee = [
      { g: pl.plate, name: 'dotted path', from: 1.6, to: 13.9, minW: .04 },
      { g: sh.g, name: 'shield', from: 0, to: 13.9, minW: .05 }];
    Wd.center = [.6, 1.9]; Wd.fixed = [pt.g, sh.g, nb.g];
    Wd.on(t => {
      pt.glow(.6 + .2 * Math.sin(t * 6)); pt.run(t, 1);
      path.set(t, .6, .12);
      let hit = 0;
      pf.forEach((b, k) => {
        const u = ((t - 1.4) * .22 + k / 4) % 1, on = t > 1.4;
        b.visible = on; if (!on) return;
        const v = mix(A[0], B[0], u), y = mix(A[1], B[1], u) + .08 * Math.sin(u * 9 + k);
        b.position.set(v, y, A[2] + .06); const s = Math.max(.001, Math.sin(Math.min(1, u) * PI) * (u > .85 ? (1 - u) / .15 : 1) * 1.2);
        b.scale.set(1.3 * s, .9 * s, .35 * s); if (u > .8) hit = Math.max(hit, 1 - Math.abs(u - .9) * 5);
      });
      sh.glow(Math.max(0, hit) * .9 + .2 * sm(P(2, 3, t))); nb.idle(t, .6);
      tA.set([.55, 2.6, -.5], popE(P(3.0, 3.7, t)));
      S.fr.f.set(t, { smile: .1, talk: talkAmt(t, 4) * .25, look: [1, .5] });
      S.bu.set(BUB, 1); S.bu.g.rotation.y = .45;
      S.bu.f.set(t, { smile: .1, talk: talkAmt(t, 15), look: [1, .4] });
    });
    Wd.cam = cover(.6, 2.0, 51, D14, undefined);
    return Wd;
  }

  // ================================================================ BEAT 4 (16, bad): the megaphone turns to the pot icon and sends red jagged lines; barrier drops on the table in front; cross; "לבזות"
  function beat4(dur) {
    const Wd = mkWorld({}); const S = stage(Wd);
    const pt = pot(Wd, POTX + .2, POTY);
    const mg = megaphone(Wd, 2.0, -.2); mg.g.scale.setScalar(1.3); const jg = jagged(mg.head);
    const br = barrier(Wd);
    const mm = matted(Wd, 2.0, -.2, 1.2, .8, mg.g), bm = matted(Wd, .75, .6, .95, .5, br.g);
    const ck = mark3d(Wd, 'cross', .6), sk = shock(Wd, 0xff7a7a);
    const tA = tag(Wd, 1.3, .4, 'לבזות', ...TAG_BAD);
    Wd.mustSee = [
      { g: mm.plate, name: 'megaphone', from: 0, to: 15.9, minW: .06 },
      { g: bm.plate, name: 'barrier', from: 4.2, to: 15.9, minW: .04 }];
    Wd.center = [.8, 1.8]; Wd.fixed = [pt.g, mg.g, br.g];
    Wd.on(t => {
      const sw = sm(P(1.6, 3.0, t));
      mg.aim(mix(0, -.95, sw) + .04 * Math.sin(t * 4));
      const sp = popE(P(2.6, 3.2, t)) * (1 - .85 * sm(P(4.4, 5.0, t)));
      mg.shout(t, sp); jg.set(t, sp);
      pt.glow(sm(P(3.0, 3.6, t)) * (.8 + .2 * Math.sin(t * 9))); pt.run(t, 1); pt.p.rotation.z = .06 * sm(P(3.0, 3.6, t)) * Math.sin(t * 13);
      drop(br.g, .75, .6, 3.6, t);
      const cr = markSet(Wd, ck, [3.0, 2.3, .5], popE(P(4.2, 4.9, t)) * .9, wobble(t, 5.1));
      sk.set([cr.p[0], cr.p[1], cr.p[2] - .2], P(4.2, 4.9, t), 1.4);
      tA.set([2.5, 1.8, .4], popE(P(5.2, 5.9, t)));
      const sur = sm(P(4.0, 4.6, t)) * (1 - sm(P(8, 9, t)));
      S.fr.f.set(t, { smile: -.6, talk: 0, surprise: sur, look: [1, -.2] });
      S.bu.set(BUB, 1); S.bu.g.rotation.y = .1;
      S.bu.f.set(t, { smile: -.5, talk: talkAmt(t, 15), surprise: .6 * sur, look: [1, -.2] });
    });
    Wd.cam = cover(.7, 1.6, 61, D16, 4.2);
    return Wd;
  }

  // ================================================================ BEAT 5 (14, good): a half-round wall dial, red zone left "לבזות", green zone right "לשמור"; the needle swings from red to green; check
  function beat5(dur) {
    const Wd = mkWorld({}); const S = stage(Wd);
    const dl = dialIcon(Wd, 1.5, 1.95), ck = mark3d(Wd, 'check', .6);
    const tA = tag(Wd, 1.2, .4, 'לבזות', ...TAG_BAD), tB = tag(Wd, 1.2, .4, 'לשמור', ...TAG_GREEN);
    Wd.mustSee = [{ g: dl.g, name: 'dial', from: 0, to: 13.9, minW: .1 }];
    Wd.center = [.7, 2.0]; Wd.fixed = [dl.g];
    Wd.on(t => {
      const sw = sm(P(2.4, 5.4, t));
      dl.needle(mix(.9, -.85, sw) + .05 * Math.sin(t * 4) * (1 - sw) + .025 * Math.sin(t * 7) * sw);
      tA.set([.4, 1.45, -.5], popE(P(.6, 1.3, t)));
      tB.set([2.7, 1.45, -.5], popE(P(5.2, 5.9, t)));
      markSet(Wd, ck, [3.1, 2.7, .5], popE(P(3.8, 4.5, t)) * .9, wobble(t, 4.7));
      const g = sm(P(4.8, 5.8, t));
      S.fr.f.set(t, { smile: -.2 + 1.0 * g, talk: talkAmt(t, 4) * .2, look: [1, .4] });
      S.bu.set(BUB, 1);
      S.bu.f.set(t, { smile: -.2 + .9 * g, talk: talkAmt(t, 15), look: [1, .4] });
    });
    Wd.cam = cover(.75, 2.05, 71, D14, 4.0);
    return Wd;
  }

  // ================================================================ BEAT 6 (14): the open book on the lectern; a dotted light path to the notebooks; a "?" plane becomes a "!" plane beside them; "הטעם"
  function beat6(dur) {
    const Wd = mkWorld({}); const S = stage(Wd);
    const lec = lectern(Wd, .55, -.3); lec.g.scale.setScalar(.9);
    const lm = matted(Wd, .55, -.3, 1.3, .95, lec.g);
    const nb = notebooks(Wd, 2.35, NBZ);
    const path = dotsLine(Wd, 10, [.7, TOP + .95, -.15], [1.75, TOP + .25, NBZ - .1], 0xffd24a); ghost(path.g, .5);
    const pm = matted(Wd, .9, .35, 1.0, .6, path.g);
    const qm = tag(Wd, .7, .7, '?', ...TAG_GOLD), ex = tag(Wd, .7, .7, '!', ...TAG_GREEN);
    const tA = tag(Wd, 1.2, .4, 'הטעם', ...TAG_BLUE);
    Wd.mustSee = [
      { g: lm.plate, name: 'open book', from: 0, to: 13.9, minW: .06 },
      { g: pm.plate, name: 'light path', from: 1.8, to: 13.9, minW: .04 }];
    Wd.center = [.9, 1.7]; Wd.fixed = [lec.g, nb.g, path.g];
    Wd.on(t => {
      path.set(t, .8, .13); nb.idle(t, sm(P(4, 5, t)));
      const sw = sm(P(5.2, 6.0, t));
      qm.set([3.4, 2.0, .9], popE(P(3.0, 3.7, t)) * (1 - sw), 1 - sw);
      ex.set([3.4, 2.0, .9], popE(P(5.2, 5.9, t)), sw);
      tA.set([1.0, 2.9, -.5], popE(P(1.6, 2.3, t)));
      const g = sm(P(5.2, 6.4, t));
      S.fr.f.set(t, { smile: -.1 + .9 * g, talk: talkAmt(t, 4) * .5, look: [1, .2] });
      S.bu.set(BUB, 1); S.bu.g.rotation.y = .4;
      S.bu.f.set(t, { smile: -.1 + .8 * g, talk: talkAmt(t, 15), look: [1, .2] });
    });
    Wd.cam = cover(.9, 1.75, 81, D14, undefined);
    return Wd;
  }

  // ================================================================ ANSWER (20 s): slow crane; heroes smiling, shield on the wall, notebooks, open book; no cross
  function answer(dur) {
    const Wd = mkWorld({}); const S = stage(Wd);
    const lec = lectern(Wd, 4.42, -.6); lec.g.scale.setScalar(.8); const sh = shieldIcon(Wd, -4.55, 3.2), nb = notebooks(Wd, 1.0, .95);
    Wd.center = [0, 1.6]; Wd.ansD = 6.4; Wd.fixed = [lec.g, sh.g, nb.g];
    Wd.on(t => {
      sh.glow(.35 + .3 * Math.sin(t * 2)); nb.idle(t, 1);
      S.fr.f.set(t, { smile: .9, talk: 0, look: [1, 0] });
      S.fr.g.position.x = 3.1; S.bu.set([-3.05, BUB[1], BUB[2]], 1 + .015 * Math.sin(t * 2)); S.bu.g.rotation.y = .3;
      S.bu.f.set(t, { smile: .8, talk: 0, look: [1, 0] });
    });
    Wd.camAns = cuts([[20, HH(K.crane([0, 1.8, .4], { dur: 20, dist0: 7.0, dist1: 6.85, h0: 0, h1: .3, a0: 2, a1: -2, fov0: 42, fov1: 42, ease: 'out' }), 25)]]);   // 02/01: whole answer card in frame, heroes beside it
    return Wd;
  }

  return { hook, scenes: [beat1, beat2, beat3, beat4, beat5, beat6], answer };
};

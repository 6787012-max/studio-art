// halashon-40 story: Chafetz Chaim 4:12 - teshuva for lashon hara. Talking objects only, NO people. Storyboard: storyboards_v41.md section B. Copied from halashon-39 and adapted.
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
  const IOFF = .3;                          // wall icons are raised so the table edge never hides their lower part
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
    const g = new THREE.Group(); g.position.set(x, y + IOFF, 0); Wd.add(g);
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
  const CLO = (cx, cy, d, sd, pt) => { const s = insert([cx, cy, 0], { dur: d, dist0: 6.1, dist1: 5.8, h0: 1.5, h1: 1.6, a0: -7, a1: 5, fov0: 41, fov1: 40 }); return HH(pt === undefined ? s : punch(s, [pt]), sd); };
  const CRN = (cx, cy, d, sd) => HH(crane([cx, cy, 0], { dur: d, dist0: 6.3, dist1: 5.8, h0: 1.0, h1: 2.0, a0: 6, a1: -6, fov0: 42, fov1: 41 }), sd);
  const cover = (cx, cy, sd, durs, pt) => cuts([
    [durs[0], WIDE(cx, cy, durs[0], sd)],
    [durs[1], MED(cx - .15, cy + .05, durs[1], sd + 1, pt)],
    [durs[2], CLO(cx + .15, cy + .12, durs[2], sd + 2)],
    [durs[3], CRN(cx, cy, durs[3], sd + 3)]]);
  const D14 = [3.5, 3.5, 3.5, 3.5], D16 = [4, 4, 4, 4];

  // ================================================================ halashon-40 props (Chafetz Chaim 4:12: teshuva for lashon hara)
  const NBX = 1.15, NBZ = .62;                 // the three listener notebooks lying flat, front-right
  const RNX = -2.8, RNZ = .75, RNS = 1.4;     // the red notebook of the friend, lying flat, front-left, alone
  const PA = [-1.6, TOP + .12, 1.1], PB = [.05, TOP + .1, 1.0];     // dotted light path: bubble -> the three notebooks
  const RA = [-1.55, TOP + .12, .85], RB = [-2.5, TOP + .1, .85], PL = [-1.5, TOP + .1, .6], PM = [-2.2, TOP + .1, .62];   // dotted light path: bubble -> the red notebook
  const LA = [-1.45, TOP + .03, .85], LB = [-1.9, TOP + .03, 1.05];    // the letter: from the bubble to beside the red notebook
  const TEAL = 0x2aa198, ORNG = 0xe8943a, PURP = 0x7a4fb0, DKRED = 0xc0283a, SCR = 0x1a1a22;
  const bb = (c, W, H, col) => { c.fillStyle = col; c.fillRect(0, 0, W, H); };

  // one closed notebook lying flat: two covers, page block, dark spine, label, three rings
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
  // three notebooks side by side on a wall-coloured mat; halo[k] = a pale ring under notebook k (lit in turn)
  function notebooks(Wd, cx, cz) {
    const G = new THREE.Group(); Wd.add(G);
    const mat = board(Wd, 1.9, .46, [cx, TOP + .012, cz], '#f6e7c6', true, G);
    const nb = [[TEAL, 0x167a72], [ORNG, 0xa8601c], [PURP, 0x4f2f80]].map(([c, d], k) => { const n = notebook(c, d); n.position.set(cx + (k - 1) * .6, TOP + .012, cz); n.rotation.y = (k - 1) * -.05; G.add(n); return n; });
    const halo = nb.map((n, k) => { const h = box(.6, .01, .5, LITW); h.position.set(cx + (k - 1) * .6, TOP + .03, cz); h.visible = false; G.add(h); return h; });
    return { g: G, mat, nb, halo, idle(t, a) { nb.forEach((n, k) => { n.position.y = TOP + .012 + (a || 0) * .035 * Math.max(0, Math.sin(t * 3 - k * 1.1)); }); } };
  }
  function ghost(o, op) { o.traverse(m => { if (m.isMesh && m.material) { m.material = m.material.clone(); m.material.transparent = true; m.material.opacity = op; m.material.depthWrite = false; } }); return o; }
  const fadeOp = (o, a) => o.traverse(m => { if (m.isMesh && m.material && m.material.transparent) m.material.opacity = a; });
  function matted(Wd, x, z, w, d, ...objs) {
    const G = new THREE.Group(); Wd.add(G);
    const plate = board(Wd, w, d, [x, TOP + .012, z], '#f6e7c6', true, G);
    objs.forEach(o => G.add(o));
    return { G, plate };
  }

  // the dark jagged scribble (the lashon hara): two zig-zag strokes of flat bars
  function scribble(s) {
    const g = new THREE.Group();
    const stroke = (y0, ph) => { const N = 8, pts = Array.from({ length: N }, (_, k) => [-.4 + .8 * k / (N - 1), y0 + (k % 2 ? .075 : -.075) * ph]);
      for (let k = 0; k < N - 1; k++) { const a = pts[k], b = pts[k + 1], dx = b[0] - a[0], dy = b[1] - a[1];
        const m = box(Math.hypot(dx, dy) + .03, .045, .035, SCR); m.position.set((a[0] + b[0]) / 2, (a[1] + b[1]) / 2, 0); m.rotation.z = Math.atan2(dy, dx); g.add(m); } };
    stroke(.02, 1); stroke(-.02, -1);
    g.scale.setScalar(s || 1);
    return ghost(g, 1);
  }
  // the red notebook of the friend (no face) on a wall-coloured mat, with a bright halo; the smudge + crack is a flat canvas plane lying on its cover
  function redNb(Wd, x, z) {
    const n = notebook(DKRED, 0x8a1a28); n.position.set(x, TOP + .012, z); n.scale.setScalar(RNS); n.rotation.y = .08;
    const halo = box(.98, .01, .82, LITW); halo.position.set(x, TOP + .03, z); halo.rotation.y = .08; halo.visible = false;
    const sm_ = texPlane(.66, .5, (c, W, H) => {
      c.fillStyle = '#1b1417';
      for (const [ex, ey, rx, ry, ro] of [[.42, .5, .26, .2, .3], [.55, .42, .17, .15, -.4], [.33, .6, .16, .13, .9], [.5, .62, .12, .1, 0]]) { c.beginPath(); c.ellipse(W * ex, H * ey, W * rx, H * ry, ro, 0, 7); c.fill(); }
      c.strokeStyle = '#1b1417'; c.lineWidth = H * .045; c.lineJoin = 'round'; c.beginPath();
      [[.66, .42], [.78, .3], [.84, .46], [.94, .34]].forEach(([px, py], k) => k ? c.lineTo(W * px, H * py) : c.moveTo(W * px, H * py)); c.stroke();
      c.beginPath(); [[.3, .72], [.2, .84], [.28, .9], [.16, .98]].forEach(([px, py], k) => k ? c.lineTo(W * px, H * py) : c.moveTo(W * px, H * py)); c.stroke();
    }, { cw: 256 });
    sm_.rotation.x = -PI / 2; sm_.position.set(.0, .152, .0); sm_.scale.setScalar(.001); sm_.visible = false; n.add(sm_);
    const mt = matted(Wd, x, z, 1.0, .78, halo, n);
    return { G: mt.G, mat: mt.plate, n, halo, smudge: sm_,
      showSmudge(a) { sm_.visible = a > .01; sm_.scale.setScalar(Math.max(.001, a)); sm_.material.opacity = Math.min(1, a); },
      glow(a) { halo.visible = a > .02; halo.scale.setScalar(.97 + .03 * a); } };
  }
  // a flat folded letter lying on the table: body, flat canvas face (flap lines + red seal), plus a small shadow bar
  function letter(Wd) {
    const g = new THREE.Group(); Wd.add(g);
    const b = box(.5, .035, .34, 0xf4f1ea); b.position.y = .018; g.add(b);
    const face_ = texPlane(.5, .34, (c, W, H) => {
      c.fillStyle = '#f4f1ea'; c.fillRect(0, 0, W, H); c.strokeStyle = '#8a7a58'; c.lineWidth = H * .035; c.beginPath();
      c.moveTo(W * .03, H * .05); c.lineTo(W * .5, H * .6); c.lineTo(W * .97, H * .05); c.stroke();
      c.strokeRect(W * .03, H * .05, W * .94, H * .9);
      c.fillStyle = '#c0283a'; c.beginPath(); c.arc(W * .5, H * .6, H * .13, 0, 7); c.fill();
    }, { cw: 256 });
    face_.rotation.x = -PI / 2; face_.position.y = .04; g.add(face_);
    return { g, face: face_ };
  }
  // flat U-turn arrow icon on a wall plate that draws itself: right stem up, arc over, left stem down, arrow head
  function uturn(Wd, x, y) {
    const ic = icon(Wd, x, y, 1.5, 1.4), p = new THREE.Group(); p.scale.setScalar(1.15); ic.p.add(p);
    const stemR = new THREE.Group(); stemR.position.set(.38, -.5, 0); const sr = box(.17, .66, .07, BLUE); sr.position.y = .33; stemR.add(sr); p.add(stemR);
    const arc = Array.from({ length: 8 }, (_, k) => { const a = k / 7 * PI, s = box(.17, .21, .07, BLUE); s.position.set(.38 * Math.cos(a), .16 + .38 * Math.sin(a), 0); s.rotation.z = a; p.add(s); return s; });
    const stemL = new THREE.Group(); stemL.position.set(-.38, .16, 0); const sl = box(.17, .5, .07, BLUE); sl.position.y = -.25; stemL.add(sl); p.add(stemL);
    const head = cyl(.22, 0, .28, 0x1f4f9f); head.position.set(-.38, -.5, 0); head.scale.z = .4; p.add(head);
    return { g: ic.g, p: ic.p, draw(t, T0) {
      stemR.scale.y = Math.max(.001, sm(P(T0, T0 + .8, t)));
      arc.forEach((s, k) => s.scale.setScalar(Math.max(.001, popE(P(T0 + .8 + k * .1, T0 + 1.0 + k * .1, t)))));
      stemL.scale.y = Math.max(.001, sm(P(T0 + 1.8, T0 + 2.5, t)));
      head.scale.set(Math.max(.001, popE(P(T0 + 2.5, T0 + 2.9, t))), Math.max(.001, popE(P(T0 + 2.5, T0 + 2.9, t))), .4 * Math.max(.001, popE(P(T0 + 2.5, T0 + 2.9, t)))); } };
  }
  // a wall plate with one word that lights from grey to gold (right-to-left sequence in beat 3 / the answer)
  function wordPlate(Wd, x, y, word) {
    const ic = icon(Wd, x, y, 1.05, .7);
    const slab = box(.92, .52, .07, GREYB); ic.p.add(slab);
    const tx = texPlane(.8, .34, (c, W, H) => { c.direction = 'rtl'; c.textAlign = 'center'; c.textBaseline = 'middle';
      const f = fitText(c, word, { maxW: W * .9, maxLines: 1, max: H * .7, min: H * .2, lh: 1.1 }); c.font = `700 ${f.size}px ${FONT}`; c.fillStyle = '#14141c'; c.fillText(word, W / 2, H * .54); }, { cw: 512 });
    tx.position.z = .06; ic.p.add(tx);
    return { g: ic.g, p: ic.p, light(a) { slab.material.color.setHex(GREYB).lerp(new THREE.Color(GOLD), clamp01(a)); ic.p.scale.setScalar(1 + .07 * a); } };
  }
  // two flat notebook icons linked by a line on a wall plate (between a person and his friend)
  function linkPlate(Wd, x, y) {
    const ic = icon(Wd, x, y, 2.1, 1.0), p = ic.p;
    const nbi = (px, col, dk) => { const gg = new THREE.Group(); gg.position.x = px; gg.add(box(.5, .64, .06, col));
      const sp = box(.08, .66, .08, dk); sp.position.x = -.21; gg.add(sp);
      for (const k of [-1, 0, 1]) { const ln = box(.24, .03, .04, WHITE); ln.position.set(.05, .1 * k, .05); gg.add(ln); } p.add(gg); return gg; };
    const a = nbi(-.68, DKRED, 0x8a1a28), b = nbi(.68, TEAL, 0x167a72);
    const pv = new THREE.Group(); pv.position.x = .38; const ln = box(1.0, .07, .05, DARK); ln.position.x = -.5; pv.add(ln); p.add(pv);
    const nd = [.2, -.2].map(px => { const d = box(.12, .12, .05, GOLD); d.position.set(px, 0, .05); d.rotation.z = PI / 4; d.scale.setScalar(.001); p.add(d); return d; });
    return { g: ic.g, p, draw(t, T0) { pv.scale.x = Math.max(.001, sm(P(T0, T0 + 1.6, t))); nd.forEach((d, k) => d.scale.setScalar(Math.max(.001, popE(P(T0 + 1.2 + .3 * k, T0 + 1.7 + .3 * k, t))))); a.rotation.z = .04 * Math.sin(t * 3); } };
  }
  // flat wall calendar page "יום הכיפורים": page, red band, two ring bars, one text plane per word
  function calPage(Wd, x, y) {
    const ic = icon(Wd, x, y, 1.3, 1.3), p = new THREE.Group(); p.scale.setScalar(.87); ic.p.add(p);
    const page = box(1.1, 1.18, .06, WHITE); page.position.y = -.05; p.add(page);
    const band = box(1.1, .3, .08, 0xb8283a); band.position.y = .45; p.add(band);
    for (const px of [-.3, .3]) { const r = box(.07, .2, .1, DKG); r.position.set(px, .56, .02); p.add(r); }
    const word = (txt, py, sz) => { const m = texPlane(.95, sz, (c, W, H) => { c.direction = 'rtl'; c.textAlign = 'center'; c.textBaseline = 'middle';
      const f = fitText(c, txt, { maxW: W * .94, maxLines: 1, max: H * .8, min: H * .2, lh: 1.1 }); c.font = `700 ${f.size}px ${FONT}`; c.fillStyle = '#14141c'; c.fillText(txt, W / 2, H * .54); }, { cw: 512 });
      m.position.set(0, py, .05); p.add(m); };
    word('יום', .05, .4); word('הכיפורים', -.38, .42);
    return { g: ic.g, p, glow(a) { page.material.color.setHex(WHITE).lerp(new THREE.Color(LITW), clamp01(a) * .85); p.scale.setScalar(.87 * (1 + .06 * a)); } };
  }
  // standing plaque with a "?" that turns into "!" (the friend does not know / now knows)
  function plaque(Wd, x, z) {
    const g = new THREE.Group(); g.position.set(x, TOP, z); g.rotation.y = .35; Wd.add(g);
    const base = box(.6, .1, .34, DKG); base.position.y = .05; g.add(base);
    const bd = box(.66, .72, .07, 0xd9a441); bd.position.y = .5; g.add(bd);
    const card = texPlane(.58, .64, (c, W, H) => bb(c, W, H, '#fff6d6'), { cw: 128 }); card.position.set(0, .5, .045); g.add(card);
    const glyph = ch => { const m = texPlane(.5, .56, (c, W, H) => { c.textAlign = 'center'; c.textBaseline = 'middle'; c.font = `700 ${H * .85}px ${FONT}`; c.fillStyle = ch === '?' ? '#8a1010' : '#1f6a2a'; c.fillText(ch, W / 2, H * .55); }, { cw: 256 });
      m.position.set(0, .5, .06); g.add(m); return m; };
    const q = glyph('?'), ex = glyph('!'); ex.visible = false;
    return { g, card, q, ex };
  }
  // flat light beam lying on the table from point A to point B (grows with u)
  function beam(Wd, A, B) {
    const dx = B[0] - A[0], dz = B[2] - A[2], len = Math.hypot(dx, dz);
    const m = ghost(box(1, .012, .34, 0xffe58a), .5); m.rotation.y = -Math.atan2(dz, dx); Wd.add(m);
    return { m, set(u) { m.visible = u > .01; m.scale.x = Math.max(.001, len * u); m.position.set(A[0] + dx * u / 2, TOP + .02, A[2] + dz * u / 2); } };
  }
  const pathPt = (A, B, u, lift) => [mix(A[0], B[0], u), mix(A[1], B[1], u) + (lift === undefined ? .25 : lift) * Math.sin(u * PI) + .06, mix(A[2], B[2], u)];
  // scribble that sits on the bubble: top strip, above the face
  function bubbleScribble(S) { const sb = scribble(1.15); sb.position.set(0, .37, .1); S.bu.g.add(sb); return sb; }

  // ================================================================ HOOK (14 s): extreme close-up on the dark scribble on the bubble, pull out to the heroes, the three notebooks and the red notebook; "?"
  function hook(dur) {
    const Wd = mkWorld({}); const S = stage(Wd);
    const sb = bubbleScribble(S), nb = notebooks(Wd, NBX, NBZ), rn = redNb(Wd, RNX, RNZ);
    const qq = tag(Wd, .8, .8, '?', ...TAG_GOLD);
    Wd.noQ = true; Wd.center = [-.4, 1.7]; Wd.fixed = [nb.g, rn.G];
    Wd.mustSee = [
      { g: rn.mat, name: 'red notebook', from: 4.2, to: 13.9, minW: .05 },
      { g: nb.mat, name: 'notebooks', from: 4.2, to: 13.9, minW: .06 }];
    Wd.on(t => {
      nb.idle(t, .5); rn.glow(.5 + .5 * Math.sin(t * 2.5));
      sb.rotation.z = .05 * Math.sin(t * 6); sb.position.y = .37 + .015 * Math.sin(t * 9);
      S.bu.set(BUB, 1 + .04 * Math.sin(t * 5)); S.bu.g.rotation.z = Math.sin(t * 5) * .05;
      S.bu.f.set(t, { smile: -.2, talk: talkAmt(t, 15), look: [1, .5] });
      S.fr.f.set(t, { smile: -.2, talk: talkAmt(t, 4) * .2, look: [1, .5] });
      qq.set([-.3, 2.6 + .05 * Math.sin(t * 1.7), .2], popE(P(4.4, 5.2, t)));
    });
    Wd.cam = cuts([
      [4, HH(pullOut([BUB[0] + .45, 1.45 + LIFT, BUB[2] + .1], { dur: 4, dist0: 3.4, dist1: 5.4, h0: .08, h1: .6, a0: 3, a1: -3, fov0: 36, fov1: 42 }), 51)],
      [3.5, WIDE(-.7, 1.5, 3.5, 52)],
      [3.5, MED(-.7, 1.55, 3.5, 53)],
      [3, CRN(-.7, 1.5, 3, 54)]]);
    return Wd;
  }

  // ================================================================ BEAT 1 (14, none): the U-turn arrow draws itself (= return); the scribble lifts off the bubble; "תשובה"
  function beat1(dur) {
    const Wd = mkWorld({}); const S = stage(Wd);
    const sb = bubbleScribble(S), ut = uturn(Wd, .9, 1.35), rn = redNb(Wd, RNX, RNZ), nb = notebooks(Wd, NBX, NBZ);
    const tA = tag(Wd, 1.3, .4, 'תשובה', ...TAG_BLUE);
    Wd.mustSee = [{ g: ut.g, name: 'U-turn icon', from: 0, to: 13.9, minW: .1 }];
    Wd.center = [-.1, 1.85]; Wd.fixed = [ut.g, rn.G, nb.g];
    Wd.on(t => {
      ut.draw(t, .5); rn.glow(.4 + .3 * Math.sin(t * 2)); nb.idle(t, .2);
      const up = sm(P(3.4, 6.0, t));
      sb.position.y = .37 + .9 * up; sb.position.x = .25 * up; sb.rotation.z = .6 * up + .05 * Math.sin(t * 6); fadeOp(sb, 1 - sm(P(4.6, 6.4, t))); sb.scale.setScalar(Math.max(.001, 1.15 * (1 - .8 * sm(P(5, 6.6, t))))); sb.visible = t < 6.6;
      tA.set([.9, 2.7, -.5], popE(P(.6, 1.3, t)));
      const g = sm(P(5.5, 6.5, t));
      S.fr.f.set(t, { smile: -.1 + .7 * g, talk: talkAmt(t, 4) * .3, look: [1, .3] });
      S.bu.set(BUB, 1); S.bu.g.rotation.y = .3;
      S.bu.f.set(t, { smile: -.2 + .8 * g, talk: talkAmt(t, 15), look: [1, .3] });
    });
    Wd.cam = cover(-.1, 1.6, 31, D14, 1.0);
    return Wd;
  }

  // ================================================================ BEAT 2 (14, none): a scribble travels the dotted path to the three notebooks, they flip it back; the red notebook stays clean and bright; "דחו" "דבריו"
  function beat2(dur) {
    const Wd = mkWorld({}); const S = stage(Wd);
    const sb = bubbleScribble(S), nb = notebooks(Wd, NBX, NBZ), rn = redNb(Wd, RNX, RNZ);
    const path = dotsLine(Wd, 10, PA, PB, 0xffd24a); ghost(path.g, .5);
    const pm = matted(Wd, (PA[0] + PB[0]) / 2, (PA[2] + PB[2]) / 2, 2.2, .4, path.g);
    const tr = scribble(.7); Wd.add(tr);
    const tA = tag(Wd, 1.1, .4, 'דחו', ...TAG_GOLD), tB = tag(Wd, 1.5, .4, 'דבריו', ...TAG_NEU);
    Wd.mustSee = [
      { g: pm.plate, name: 'light path', from: 1.2, to: 13.9, minW: .04 },
      { g: nb.mat, name: 'notebooks', from: 0, to: 13.9, minW: .08 },
      { g: rn.mat, name: 'red notebook', from: 0, to: 13.9, minW: .05 }];
    Wd.center = [-.4, 1.75]; Wd.fixed = [nb.g, path.g, rn.G];
    Wd.on(t => {
      path.set(t, .6, .1);
      sb.scale.setScalar(Math.max(.001, 1.15 * (1 - sm(P(.8, 1.5, t))))); sb.visible = t < 1.6;
      const u = P(1.2, 5.0, t), back = sm(P(5.0, 6.8, t)), fade = 1 - sm(P(6.4, 7.4, t));
      const pos = pathPt(PA, PB, Math.min(1, u) * (1 - .55 * back), .25 + 1.1 * Math.sin(back * PI));
      tr.visible = t > 1.2 && fade > .01; tr.position.set(pos[0], pos[1] + .12, pos[2]); tr.rotation.z = .3 * Math.sin(t * 6) + 3 * back; tr.scale.setScalar(Math.max(.001, .7 * fade)); fadeOp(tr, fade);
      const hit = sm(P(5.0, 5.3, t)) * (1 - sm(P(6.4, 7.0, t)));
      nb.nb.forEach((n, k) => { n.position.y = TOP + .012 + .06 * hit * Math.abs(Math.sin(t * 9 - k)); n.rotation.z = .1 * hit * Math.sin(t * 10 - k * 1.2); });
      nb.halo.forEach((h, k) => { h.visible = t > 5.0 + .15 * k && t < 7.4; });
      rn.glow(.5 + .5 * Math.sin(t * 3) * (t > 2 ? 1 : .3));
      tA.set([-.6, 2.5, -.5], popE(P(1.0, 1.7, t)));
      tB.set([1.5, 2.5, -.5], popE(P(2.2, 2.9, t)));
      const g = sm(P(5.2, 6.4, t));
      S.fr.f.set(t, { smile: .1 + .5 * g, talk: talkAmt(t, 4) * .3, look: [1, .2] });
      S.bu.set(BUB, 1); S.bu.g.rotation.y = .4;
      S.bu.f.set(t, { smile: -.1 + .6 * g, talk: talkAmt(t, 15), look: [1, .1] });
    });
    Wd.cam = cover(-.7, 1.5, 41, D14, 5.0);
    return Wd;
  }

  // ================================================================ BEAT 3 (14, good): three wall plates light right to left "חרטה" "וידוי" "קבלה"; the scribble fades; check
  function beat3(dur) {
    const Wd = mkWorld({}); const S = stage(Wd);
    const sb = bubbleScribble(S), rn = redNb(Wd, RNX, RNZ);
    const p1 = wordPlate(Wd, 2.5, 1.7, 'חרטה'), p2 = wordPlate(Wd, 1.35, 1.7, 'וידוי'), p3 = wordPlate(Wd, .2, 1.7, 'קבלה');
    const ck = mark3d(Wd, 'check', .6);
    Wd.mustSee = [
      { g: p1.g, name: 'plate 1', from: 0, to: 13.9, minW: .05 },
      { g: p2.g, name: 'plate 2', from: 0, to: 13.9, minW: .05 },
      { g: p3.g, name: 'plate 3', from: 0, to: 13.9, minW: .05 }];
    Wd.center = [.5, 1.9]; Wd.fixed = [p1.g, p2.g, p3.g, rn.G];
    Wd.on(t => {
      p1.light(sm(P(.9, 1.4, t))); p2.light(sm(P(1.9, 2.4, t))); p3.light(sm(P(2.9, 3.4, t)));
      rn.glow(.3 + .2 * Math.sin(t * 2));
      const fd = 1 - sm(P(1.0, 4.2, t)); sb.visible = fd > .01; sb.rotation.z = .08 * Math.sin(t * 6); sb.scale.setScalar(Math.max(.001, 1.15 * fd)); fadeOp(sb, fd);
      markSet(Wd, ck, [3.6, 2.9, .5], popE(P(3.4, 4.1, t)) * .9, wobble(t, 4.4));
      const g = sm(P(2.8, 3.8, t));
      S.fr.f.set(t, { smile: .2 + .7 * g, talk: talkAmt(t, 4) * .3, look: [1, .3] });
      S.bu.set(BUB, 1); S.bu.g.rotation.y = .4;
      S.bu.f.set(t, { smile: .1 + .8 * g, talk: talkAmt(t, 15), look: [1, .3] });
    });
    Wd.cam = cover(.5, 1.65, 51, D14, 3.5);
    return Wd;
  }

  // ================================================================ BEAT 4 (16, none): the scribble reaches the red notebook and leaves a smudge + crack; a wall plate links two notebook icons; "בין אדם לחברו"
  function beat4(dur) {
    const Wd = mkWorld({}); const S = stage(Wd);
    const sb = bubbleScribble(S), rn = redNb(Wd, RNX, RNZ), lk = linkPlate(Wd, 1.15, 1.45);
    const path = dotsLine(Wd, 8, RA, RB, 0xffd24a); ghost(path.g, .5);
    const tr = scribble(.6); Wd.add(tr);
    const tA = tag(Wd, 2.3, .4, 'בין אדם לחברו', ...TAG_BAD);
    Wd.mustSee = [
      { g: rn.mat, name: 'red notebook', from: 0, to: 15.9, minW: .05 },
      { g: rn.smudge, name: 'smudge', from: 5.2, to: 15.9, minW: .04 },
      { g: lk.g, name: 'link plate', from: .5, to: 15.9, minW: .08 }];
    Wd.center = [-1.4, 1.75]; Wd.fixed = [rn.G, lk.g, path.g];
    Wd.on(t => {
      path.set(t, .5, .1); lk.draw(t, .8);
      sb.scale.setScalar(Math.max(.001, 1.15 * (1 - sm(P(.8, 1.5, t))))); sb.visible = t < 1.6;
      const u = P(1.2, 4.0, t), pos = pathPt(RA, RB, u, .35);
      tr.visible = t > 1.2 && t < 4.6; tr.position.set(pos[0], pos[1] + .12, pos[2]); tr.rotation.z = .3 * Math.sin(t * 6); tr.scale.setScalar(Math.max(.001, .6 * (1 - sm(P(4.0, 4.5, t)))));
      rn.showSmudge(popE(P(4.0, 4.8, t)));
      rn.n.rotation.z = .05 * Math.sin(t * 14) * sm(P(4.0, 4.2, t)) * (1 - sm(P(4.2, 5.2, t)));
      rn.glow(.15);
      tA.set([-1.4, 2.6, -.5], popE(P(1.4, 2.2, t)));
      const sur = sm(P(4.0, 4.6, t)) * (1 - sm(P(8, 9, t)));
      S.fr.f.set(t, { smile: -.5, talk: talkAmt(t, 4) * .2, surprise: .5 * sur, look: [-1, -.2] });
      S.bu.set(BUB, 1); S.bu.g.rotation.y = -.3;
      S.bu.f.set(t, { smile: -.5, talk: talkAmt(t, 15), surprise: .4 * sur, look: [-1, -.3] });
    });
    Wd.cam = cover(-1.2, 1.5, 61, D16, 4.2);
    return Wd;
  }

  // ================================================================ BEAT 5 (14, none): the calendar page "יום הכיפורים" glows but the smudge stays; the letter "מחילה" slides to the red notebook; only then the smudge fades
  function beat5(dur) {
    const Wd = mkWorld({}); const S = stage(Wd);
    const rn = redNb(Wd, RNX, RNZ), cal = calPage(Wd, 1.6, 1.25), lt = letter(Wd);
    const path = dotsLine(Wd, 8, PL, PM, 0xffd24a); ghost(path.g, .5);
    const tA = tag(Wd, 1.5, .4, 'מחילה', ...TAG_GOLD);
    rn.showSmudge(1);
    Wd.mustSee = [
      { g: cal.g, name: 'calendar page', from: 0, to: 13.9, minW: .07 },
      { g: rn.mat, name: 'red notebook', from: 0, to: 13.9, minW: .05 },
      { g: rn.smudge, name: 'smudge', from: 0, to: 8.4, minW: .04 },
      { g: lt.face, name: 'letter', from: 5.6, to: 13.9, minW: .02 }];
    Wd.center = [-1.4, 1.75]; Wd.fixed = [rn.G, cal.g, path.g];
    Wd.on(t => {
      cal.glow(.5 + .5 * Math.sin(t * 3) * sm(P(.4, 1.2, t)));
      const u = sm(P(4.4, 8.0, t)), pos = pathPt(LA, LB, u, .12);
      path.set(t, 4.0, .1);
      lt.g.visible = t > 4.2; lt.g.position.set(pos[0], pos[1], pos[2]); lt.g.rotation.y = .3 * (1 - u);
      rn.showSmudge(1 - sm(P(8.6, 10.6, t)));
      rn.glow(.25 + .75 * sm(P(8.6, 10.6, t)));
      tA.set([-2.9, 2.0 + .1 * Math.sin(t * 2), .3], popE(P(4.4, 5.1, t)));
      const g = sm(P(9.5, 10.6, t));
      S.fr.f.set(t, { smile: -.3 + .9 * g, talk: talkAmt(t, 4) * .3, look: [-1, -.1] });
      S.bu.set(BUB, 1); S.bu.g.rotation.y = -.3;
      S.bu.f.set(t, { smile: -.2 + .9 * g, talk: talkAmt(t, 15), look: [-1, -.2] });
    });
    Wd.cam = cover(-1.2, 1.5, 71, D14, 5.0);
    return Wd;
  }

  // ================================================================ BEAT 6 (14, none): a "?" plaque beside the red notebook; a light beam shows it the smudge ("?" turns "!"), then the letter arrives; "לגלות" "לו"
  function beat6(dur) {
    const Wd = mkWorld({}); const S = stage(Wd);
    const rn = redNb(Wd, RNX, RNZ), pq = plaque(Wd, -3.9, .3), lt = letter(Wd), bm = beam(Wd, [-1.7, 0, .9], [-2.3, 0, .85]);
    const tA = tag(Wd, 1.4, .4, 'לגלות', ...TAG_GOLD), tB = tag(Wd, .9, .4, 'לו', ...TAG_GOLD);
    rn.showSmudge(1);
    Wd.mustSee = [
      { g: rn.mat, name: 'red notebook', from: 0, to: 13.9, minW: .05 },
      { g: pq.card, name: 'question plane', from: 0, to: 13.9, minW: .04 },
      { g: rn.smudge, name: 'smudge', from: 0, to: 13.9, minW: .04 },
      { g: lt.face, name: 'letter', from: 8.0, to: 13.9, minW: .02 }];
    Wd.center = [-1.9, 1.75]; Wd.fixed = [rn.G, pq.g, bm.m];
    Wd.on(t => {
      const bu = sm(P(1.4, 2.6, t)) * (1 - sm(P(5.2, 6.0, t)));
      bm.set(bu);
      rn.glow(.3 + .5 * bu);
      rn.smudge.scale.setScalar(1 + .12 * bu * Math.sin(t * 8));
      const sw = t > 3.2; pq.q.visible = !sw; pq.ex.visible = sw;
      pq.g.position.y = TOP + .08 * Math.max(0, Math.sin(Math.min(1, Math.max(0, t - 3.2) * 1.5) * PI)) + (t < 3.2 ? .02 * Math.sin(t * 4) : 0);
      const u = sm(P(6.4, 9.6, t)), pos = pathPt(LA, LB, u, .12);
      lt.g.visible = t > 6.2; lt.g.position.set(pos[0], pos[1], pos[2]); lt.g.rotation.y = .3 * (1 - u);
      tA.set([-2.9, 2.5, -.5], popE(P(1.0, 1.7, t)));
      tB.set([-1.2, 2.5, -.5], popE(P(1.8, 2.5, t)));
      const g = sm(P(9.6, 10.8, t));
      S.fr.f.set(t, { smile: .1 + .8 * g, talk: talkAmt(t, 4) * .3, look: [-1, -.1] });
      S.bu.set(BUB, 1); S.bu.g.rotation.y = -.3;
      S.bu.f.set(t, { smile: .1 + .8 * g, talk: talkAmt(t, 15), look: [-1, -.2] });
    });
    Wd.cam = cover(-1.7, 1.5, 81, D14, 3.3);
    return Wd;
  }

  // ================================================================ ANSWER (20 s): slow crane; heroes smiling; red notebook clean; the three plates and the letter; no cross
  function answer(dur) {
    const Wd = mkWorld({}); const S = stage(Wd);
    const rn = redNb(Wd, -1.9, 1.1), lt = letter(Wd);
    const p1 = wordPlate(Wd, 4.55, 3.4, 'חרטה'), p2 = wordPlate(Wd, 4.55, 2.5, 'וידוי'), p3 = wordPlate(Wd, -4.55, 3.2, 'קבלה');
    lt.g.position.set(1.9, TOP + .03, 1.3); lt.g.rotation.y = .2;
    Wd.center = [.2, 1.6]; Wd.ansD = 6.4; Wd.fixed = [rn.G, p1.g, p2.g, p3.g, lt.g]; S.fr.g.position.x = 3.1;
    Wd.on(t => {
      p1.light(.8 + .2 * Math.sin(t * 2)); p2.light(.8 + .2 * Math.sin(t * 2 + 1)); p3.light(.8 + .2 * Math.sin(t * 2 + 2));
      rn.glow(.6 + .3 * Math.sin(t * 2));
      S.fr.f.set(t, { smile: .9, talk: 0, look: [1, 0] });
      S.bu.set([-3.05, BUB[1], BUB[2]], 1 + .015 * Math.sin(t * 2)); S.bu.g.rotation.y = .3;
      S.bu.f.set(t, { smile: .8, talk: 0, look: [1, 0] });
    });
    Wd.camAns = cuts([[20, HH(K.crane([0, 1.8, .4], { dur: 20, dist0: 7.0, dist1: 6.85, h0: 0, h1: .3, a0: 2, a1: -2, fov0: 42, fov1: 42, ease: 'out' }), 25)]]);   // 02/01: whole answer card in frame, heroes beside it
    return Wd;
  }

  return { hook, scenes: [beat1, beat2, beat3, beat4, beat5, beat6], answer };
};

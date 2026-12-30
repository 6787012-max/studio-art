// halashon-41 story: Chafetz Chaim 5:1 - not doing a favour does not permit disparaging. Talking objects only, NO people. Storyboard: storyboards_v42.md section B. Copied from halashon-40 and adapted.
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


  // a wall plate with one word that lights from grey to gold (right-to-left sequence in beat 3 / the answer)
  function wordPlate(Wd, x, y, word) {
    const ic = icon(Wd, x, y, 1.05, .7);
    const slab = box(.92, .52, .07, GREYB); ic.p.add(slab);
    const tx = texPlane(.8, .34, (c, W, H) => { c.direction = 'rtl'; c.textAlign = 'center'; c.textBaseline = 'middle';
      const f = fitText(c, word, { maxW: W * .9, maxLines: 1, max: H * .7, min: H * .2, lh: 1.1 }); c.font = `700 ${f.size}px ${FONT}`; c.fillStyle = '#14141c'; c.fillText(word, W / 2, H * .54); }, { cw: 512 });
    tx.position.z = .06; ic.p.add(tx);
    return { g: ic.g, p: ic.p, light(a) { slab.material.color.setHex(GREYB).lerp(new THREE.Color(GOLD), clamp01(a)); ic.p.scale.setScalar(1 + .07 * a); } };
  }

  // ================================================================ halashon-41 props (Chafetz Chaim 5:1: not doing a favour does not permit disparaging)
  const NBX = 1.4, NBZ = .62;                 // the three listener notebooks lying flat, front-right
  const RNX = -2.65, RNZ = .75, RNS = 1.4;     // the red notebook of the friend (who did not do the favour), lying flat, front-left, alone
  const PA = [-1.6, TOP + .12, 1.1], PB = [-.6, TOP + .1, 1.0];     // dotted light path: bubble -> toward the three notebooks (ends at the barrier)
  const BRX = -.05, BRZ = .95;                  // the barrier that drops on the table in front of the notebooks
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
  // three notebooks side by side on a wall-coloured mat
  function notebooks(Wd, cx, cz) {
    const G = new THREE.Group(); Wd.add(G);
    const mat = board(Wd, 1.9, .46, [cx, TOP + .012, cz], '#f6e7c6', true, G);
    const nb = [[TEAL, 0x167a72], [ORNG, 0xa8601c], [PURP, 0x4f2f80]].map(([c, d], k) => { const n = notebook(c, d); n.position.set(cx + (k - 1) * .6, TOP + .012, cz); n.rotation.y = (k - 1) * -.05; G.add(n); return n; });
    return { g: G, mat, nb, idle(t, a) { nb.forEach((n, k) => { n.position.y = TOP + .012 + (a || 0) * .035 * Math.max(0, Math.sin(t * 3 - k * 1.1)); }); } };
  }
  function ghost(o, op) { o.traverse(m => { if (m.isMesh && m.material) { m.material = m.material.clone(); m.material.transparent = true; m.material.opacity = op; m.material.depthWrite = false; } }); return o; }
  const fadeOp = (o, a) => o.traverse(m => { if (m.isMesh && m.material && m.material.transparent) m.material.opacity = a; });
  function matted(Wd, x, z, w, d, ...objs) {
    const G = new THREE.Group(); Wd.add(G);
    const plate = board(Wd, w, d, [x, TOP + .012, z], '#f6e7c6', true, G);
    objs.forEach(o => G.add(o));
    return { G, plate };
  }
  function dotsLine(Wd, n, from, to, col) {
    const G = new THREE.Group(); Wd.add(G);
    const ds = Array.from({ length: n }, (_, k) => { const u = k / (n - 1), d = ball(.06, col); d.position.set(mix(from[0], to[0], u), mix(from[1], to[1], u) + .25 * Math.sin(u * PI), mix(from[2], to[2], u)); d.scale.setScalar(.001); G.add(d); return d; });
    return { g: G, ds, set(t, T0, step) { ds.forEach((d, k) => d.scale.setScalar(Math.max(.001, popE(P(T0 + step * k, T0 + step * k + .3, t)) * (1 + .22 * Math.sin(t * 6 - k * .8))))); } };
  }
  const pathPt = (A, B, u, lift) => [mix(A[0], B[0], u), mix(A[1], B[1], u) + (lift === undefined ? .25 : lift) * Math.sin(u * PI) + .06, mix(A[2], B[2], u)];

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
  // the red notebook of the friend (no face) on a wall-coloured mat, with a bright halo
  function redNb(Wd, x, z) {
    const n = notebook(DKRED, 0x8a1a28); n.position.set(x, TOP + .012, z); n.scale.setScalar(RNS); n.rotation.y = .08;
    const halo = box(.98, .01, .82, LITW); halo.position.set(x, TOP + .03, z); halo.rotation.y = .08; halo.visible = false;
    const mt = matted(Wd, x, z, 1.0, .78, halo, n);
    return { G: mt.G, mat: mt.plate, n, halo, glow(a) { halo.visible = a > .02; halo.scale.setScalar(.97 + .03 * a); } };
  }
  function bubbleScribble(S) { const sb = scribble(1.15); sb.position.set(0, .37, .1); S.bu.g.add(sb); return sb; }

  // the barrier: dropped on the table beside the notebooks, on a wall-coloured mat (measurable)
  function barrierAt(Wd, x, z, s) {
    const br = barrier(Wd); br.g.scale.setScalar(s || 1);
    const bm = matted(Wd, x, z, .95 * (s || 1), .62 * (s || 1), br.g);
    return { g: br.g, mat: bm.plate, G: bm.G };
  }
  function dropB(br, x, z, T0, t, s) {
    const p = P(T0, T0 + .6, t), b = p < 1 ? 2.2 * (1 - p) : Math.max(0, .1 * Math.sin((t - T0 - .6) * 9) * Math.exp(-(t - T0 - .6) * 3));
    br.g.visible = p > 0; br.g.position.set(x, TOP + b, z); br.g.rotation.z = p >= 1 ? .035 * Math.sin((t - T0 - .6) * 11) * Math.exp(-(t - T0 - .6) * 1.5) : 0;
  }

  // ---------------------------------------------------------------- wall icons on wall-material plates
  // a flat blue siddur icon (cover, spine, page edge, gold band, two gold marker diamonds) on a plate of the same size as the link plate
  function sidPlate(Wd, x, y, k) {
    const ic = icon(Wd, x, y, 2.1 * k, 1.0 * k), p = new THREE.Group(); p.scale.setScalar(k); ic.p.add(p);
    const cov = box(.6, .76, .07, BLUE); p.add(cov);
    const sp = box(.09, .78, .09, 0x1f4f9f); sp.position.x = -.32; p.add(sp);
    const pe = box(.06, .68, .08, 0xfffdf4); pe.position.x = .32; p.add(pe);
    const bn = box(.44, .06, .09, GOLD); bn.position.set(0, -.24, .02); p.add(bn);
    const ln = [-.04, .1, .24].map(py => { const l = box(.34, .04, .09, WHITE); l.position.set(0, py, .02); p.add(l); return l; });
    const nd = [-.8, .8].map(px => { const d = box(.16, .16, .05, GOLD); d.position.set(px, 0, .05); d.rotation.z = PI / 4; p.add(d); return d; });
    return { g: ic.g, p, glow(t, a) { p.scale.setScalar(k * (1 + .05 * a * Math.sin(t * 3))); nd.forEach((d, i) => { d.rotation.z = PI / 4 + .25 * Math.sin(t * 2.4 + i * 2) * a; d.scale.setScalar(1 + .25 * a * Math.max(0, Math.sin(t * 3 + i))); }); } };
  }
  // two flat notebook icons linked by a line (a person and his friend)
  function linkPlateK(Wd, x, y, k) {
    const ic = icon(Wd, x, y, 2.1 * k, 1.0 * k), p = new THREE.Group(); p.scale.setScalar(k); ic.p.add(p);
    const nbi = (px, col, dk) => { const gg = new THREE.Group(); gg.position.x = px; gg.add(box(.5, .64, .06, col));
      const sp = box(.08, .66, .08, dk); sp.position.x = -.21; gg.add(sp);
      for (const q of [-1, 0, 1]) { const ln = box(.24, .03, .04, WHITE); ln.position.set(.05, .1 * q, .05); gg.add(ln); } p.add(gg); return gg; };
    const a = nbi(-.68, DKRED, 0x8a1a28), b = nbi(.68, TEAL, 0x167a72);
    const pv = new THREE.Group(); pv.position.x = .38; const ln = box(1.0, .07, .05, DARK); ln.position.x = -.5; pv.add(ln); p.add(pv);
    const nd = [.2, -.2].map(px => { const d = box(.12, .12, .05, GOLD); d.position.set(px, 0, .05); d.rotation.z = PI / 4; d.scale.setScalar(.001); p.add(d); return d; });
    return { g: ic.g, p, draw(t, T0) { pv.scale.x = Math.max(.001, sm(P(T0, T0 + 1.6, t))); nd.forEach((d, q) => d.scale.setScalar(Math.max(.001, popE(P(T0 + 1.2 + .3 * q, T0 + 1.7 + .3 * q, t))))); a.rotation.z = .04 * Math.sin(t * 3); p.scale.setScalar(k * (1 + .03 * Math.sin(t * 2.4))); } };
  }
  // a row of red dashes on a thin plate (a dashed barrier line under the two plates); dashes appear right to left
  function dashLine(Wd, x, y, w) {
    const ic = icon(Wd, x, y, w, .24), n = Math.floor(w / .36);
    const ds = Array.from({ length: n }, (_, k) => { const d = box(.22, .09, .05, RED); d.position.set(w / 2 - .22 - k * .36, 0, 0); ic.p.add(d); return d; });
    return { g: ic.g, set(t, T0) { ds.forEach((d, k) => d.scale.setScalar(Math.max(.001, popE(P(T0 + k * .08, T0 + k * .08 + .3, t))))); } };
  }
  // a flat gold COIN and a flat GIFT BOX on one wall plate
  function coinGift(Wd, x, y) {
    const ic = icon(Wd, x, y, 1.95, 1.0), p = ic.p;
    const coin = new THREE.Group(); coin.position.x = .55; p.add(coin);
    const c1 = cyl(.36, .36, .07, 0xe0a92a); c1.rotation.x = PI / 2; coin.add(c1);
    const c2 = cyl(.25, .25, .09, 0xf2c75a); c2.rotation.x = PI / 2; coin.add(c2);
    const c3 = box(.1, .34, .1, 0xe0a92a); coin.add(c3);
    const gift = new THREE.Group(); gift.position.x = -.55; p.add(gift);
    const gb = box(.66, .46, .1, TEAL); gb.position.y = -.1; gift.add(gb);
    const gl = box(.74, .14, .12, 0x167a72); gl.position.y = .2; gift.add(gl);
    const gr = box(.12, .7, .13, GOLD); gr.position.y = .02; gift.add(gr);
    for (const s of [-1, 1]) { const bw = box(.26, .12, .06, GOLD); bw.position.set(s * .15, .34, 0); bw.rotation.z = s * -.5; gift.add(bw); }
    return { g: ic.g, p, coin, gift, nope(t, a) { coin.rotation.y = a * .5 * Math.sin(t * 7); gift.rotation.z = a * .05 * Math.sin(t * 7 + 1); } };
  }
  // dotted arrow lifting from a point toward the plate and giving up halfway: dots light from the near end, then retreat
  function reachDots(Wd, n, from, to, col) {
    const G = new THREE.Group(); Wd.add(G);
    const ds = Array.from({ length: n }, (_, k) => { const u = k / (n - 1), d = ball(.07, col); d.position.set(mix(from[0], to[0], u), mix(from[1], to[1], u) + .12 * Math.sin(u * PI), mix(from[2], to[2], u)); d.scale.setScalar(.001); G.add(d); return d; });
    return { g: G, set(t, T0) { const f = t < T0 ? 0 : .7 * (.5 - .5 * Math.cos((t - T0) * 1.1)); ds.forEach((d, k) => d.scale.setScalar(Math.max(.001, clamp01(f * (n - 1) - k + 1) * (1 + .2 * Math.sin(t * 6 - k))))); } };
  }
  // a big flat red "!" on a wall plate (he saw it himself, it is clear)
  function exclPlate(Wd, x, y) {
    const ic = icon(Wd, x, y, 1.5, 1.2), p = new THREE.Group(); p.scale.setScalar(.9); ic.p.add(p);
    const bar = box(.3, .78, .08, RED); bar.position.y = .22; p.add(bar);
    const tip = box(.36, .12, .08, RED); tip.position.y = .62; p.add(tip);
    const dot = box(.3, .3, .08, RED); dot.position.y = -.4; p.add(dot);
    return { g: ic.g, p, pulse(t, a) { p.scale.setScalar(Math.max(.001, .9 * a * (1 + .06 * Math.sin(t * 5)))); } };
  }
  // a flat balance-scale icon on a wall plate: post, base, tilting beam, two flat pans on strings
  function scalePlate(Wd, x, y) {
    const ic = icon(Wd, x, y, 1.9, 1.2), p = ic.p; p.scale.setScalar(.9);
    const post = box(.1, .86, .07, DKG); post.position.y = -.08; p.add(post);
    const bs = box(.7, .1, .08, DKG); bs.position.y = -.52; p.add(bs);
    const bm = new THREE.Group(); bm.position.y = .36; p.add(bm);
    bm.add(box(1.36, .08, .08, DKG));
    const pans = [-1, 1].map(s => { const g = new THREE.Group(); g.position.x = s * .66; bm.add(g);
      for (const q of [-1, 1]) { const st = box(.025, .5, .04, GREYB); st.position.set(q * .12, -.25, 0); st.rotation.z = q * -.45; g.add(st); }
      const pn = box(.5, .07, .08, GOLD); pn.position.y = -.52; g.add(pn);
      const lp = box(.07, .12, .08, GOLD); lp.position.set(-.25, -.47, 0); g.add(lp); const rp = box(.07, .12, .08, GOLD); rp.position.set(.25, -.47, 0); g.add(rp);
      return g; });
    return { g: ic.g, p, tilt(a) { bm.rotation.z = a; pans.forEach(g => { g.rotation.z = -a; }); } };
  }

  // ================================================================ HOOK (14 s): extreme close-up on the bubble while a dark scribble grows on it, pull out to the heroes, the red notebook and the three notebooks; "?"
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
      const gr = .25 + .9 * sm(P(.3, 5.5, t));
      sb.scale.setScalar(gr); sb.rotation.z = .05 * Math.sin(t * 6); sb.position.y = .37 + .015 * Math.sin(t * 9);
      S.bu.set(BUB, 1 + .04 * Math.sin(t * 5)); S.bu.g.rotation.z = Math.sin(t * 5) * .05;
      S.bu.f.set(t, { smile: -.2, talk: talkAmt(t, 15), look: [1, .5] });
      S.fr.f.set(t, { smile: -.2, talk: talkAmt(t, 4) * .2, look: [1, .5] });
      qq.set([-.3, 2.6 + .05 * Math.sin(t * 1.7), .2], popE(P(4.4, 5.2, t)));
    });
    Wd.cam = cuts([
      [4, HH(pullOut([BUB[0] + .45, 1.45 + LIFT, BUB[2] + .1], { dur: 4, dist0: 3.4, dist1: 5.4, h0: .08, h1: .6, a0: 3, a1: -3, fov0: 36, fov1: 42 }), 51)],
      [3.5, WIDE(-.45, 1.5, 3.5, 52)],
      [3.5, MED(-.45, 1.55, 3.5, 53)],
      [3, CRN(-.45, 1.5, 3, 54)]]);
    return Wd;
  }

  // ================================================================ BEAT 1 (14, none): two same-size plates, right = siddur "מקום", left = two notebooks linked "חברו", both lit; a dashed barrier line under both
  function beat1(dur) {
    const Wd = mkWorld({}); const S = stage(Wd);
    const sd = sidPlate(Wd, 2.25, 1.6, 1), lk = linkPlateK(Wd, .0, 1.6, 1), dl = dashLine(Wd, 1.12, .92, 4.4);
    const rn = redNb(Wd, RNX, RNZ), nb = notebooks(Wd, NBX, NBZ);
    const tA = tag(Wd, 1.3, .4, 'מקום', ...TAG_BLUE), tB = tag(Wd, 1.3, .4, 'חברו', ...TAG_BLUE);
    Wd.mustSee = [
      { g: sd.g, name: 'siddur plate', from: 1.0, to: 13.9, minW: .1 },
      { g: lk.g, name: 'friend link plate', from: 1.0, to: 13.9, minW: .1 }];
    Wd.center = [.6, 1.8]; Wd.fixed = [sd.g, lk.g, dl.g, rn.G, nb.g];
    Wd.on(t => {
      sd.glow(t, sm(P(.6, 1.4, t))); lk.draw(t, .8); dl.set(t, 3.2);
      rn.glow(.35 + .25 * Math.sin(t * 2)); nb.idle(t, .2);
      tA.set([2.25, 2.7, -.5], popE(P(.8, 1.5, t)));
      tB.set([.0, 2.7, -.5], popE(P(1.8, 2.5, t)));
      const g = sm(P(2.5, 3.5, t));
      S.fr.f.set(t, { smile: .1 + .4 * g, talk: talkAmt(t, 4) * .3, look: [1, .3] });
      S.bu.set(BUB, 1); S.bu.g.rotation.y = .3;
      S.bu.f.set(t, { smile: .1 + .3 * g, talk: talkAmt(t, 15), look: [1, .3] });
    });
    Wd.cam = cover(.6, 1.7, 31, D14, 1.2);
    return Wd;
  }

  // ================================================================ BEAT 2 (14, none): coin + gift plate on the wall; a dotted arrow lifts from the red notebook toward them and gives up; the coin stays put; "לא" "היטיב"
  function beat2(dur) {
    const Wd = mkWorld({}); const S = stage(Wd);
    const cg = coinGift(Wd, -3.7, 1.45), rn = redNb(Wd, RNX, RNZ);
    const rd = reachDots(Wd, 9, [RNX, TOP + .25, RNZ - .1], [-3.7, TOP + .15, -1.4], 0xffd24a);
    const tA = tag(Wd, 1.0, .4, 'לא', ...TAG_NEU), tB = tag(Wd, 1.5, .4, 'היטיב', ...TAG_NEU);
    Wd.mustSee = [
      { g: cg.g, name: 'coin and gift plate', from: 0, to: 13.9, minW: .1 },
      { g: rn.mat, name: 'red notebook', from: 0, to: 13.9, minW: .05 }];
    Wd.center = [-2.3, 1.7]; Wd.fixed = [cg.g, rn.G, rd.g];
    Wd.on(t => {
      rd.set(t, 1.0);
      const nope = sm(P(2.6, 3.0, t));
      cg.nope(t, nope); rn.glow(.45 + .35 * Math.sin(t * 2.4));
      rn.n.position.y = TOP + .012 + .03 * Math.max(0, Math.sin(t * 2.2));
      tA.set([-1.0, 2.7, -.5], popE(P(1.0, 1.7, t)));
      tB.set([-3.7, 2.7, -.5], popE(P(2.2, 2.9, t)));
      S.fr.f.set(t, { smile: -.1, talk: talkAmt(t, 4) * .3, look: [-1, .3] });
      S.bu.set(BUB, 1); S.bu.g.rotation.y = -.3;
      S.bu.f.set(t, { smile: -.1, talk: talkAmt(t, 15), look: [-1, .3] });
    });
    Wd.cam = cover(-2.3, 1.5, 41, D14, 2.6);
    return Wd;
  }

  // the scribble travels the dotted path toward the notebooks, stops at the barrier and bounces back again and again
  function trip(t, T0) {
    const go = P(T0, T0 + 3.4, t), b = t > T0 + 3.4 ? .42 * Math.abs(Math.sin((t - T0 - 3.4) * 1.7)) : 0;
    return Math.min(1, go) - b;
  }

  // ================================================================ BEAT 3 (14, bad): the bubble sends a dark scribble along the dotted path; a barrier drops in front of the notebooks; red cross; "לשון" "הרע"
  function beat3(dur) {
    const Wd = mkWorld({}); const S = stage(Wd);
    const sb = bubbleScribble(S), nb = notebooks(Wd, NBX, NBZ), rn = redNb(Wd, RNX, RNZ);
    const path = dotsLine(Wd, 10, PA, PB, 0xffd24a); ghost(path.g, .5);
    const pm = matted(Wd, (PA[0] + PB[0]) / 2, (PA[2] + PB[2]) / 2, 1.9, .4, path.g);
    const tr = scribble(.7); Wd.add(tr);
    const br = barrierAt(Wd, BRX, BRZ, 1);
    const ck = mark3d(Wd, 'cross', .6), sk = shock(Wd, 0xff7a7a);
    const tA = tag(Wd, 1.3, .4, 'לשון', ...TAG_BAD), tB = tag(Wd, 1.3, .4, 'הרע', ...TAG_BAD);
    Wd.mustSee = [
      { g: pm.plate, name: 'light path', from: 1.2, to: 13.9, minW: .04 },
      { g: br.mat, name: 'barrier', from: 2.6, to: 13.9, minW: .04 },
      { g: nb.mat, name: 'notebooks', from: 0, to: 13.9, minW: .08 }];
    Wd.center = [-.1, 1.55]; Wd.fixed = [nb.g, pm.G, rn.G, br.G];
    Wd.on(t => {
      path.set(t, .6, .1); nb.idle(t, .2); rn.glow(.3);
      sb.scale.setScalar(Math.max(.001, 1.15 * (1 - sm(P(.8, 1.5, t))))); sb.visible = t < 1.6;
      const u = trip(t, 1.2), pos = pathPt(PA, PB, Math.max(0, u), 0);
      tr.visible = t > 1.2; tr.position.set(pos[0], pos[1] + .02, pos[2]); tr.rotation.z = .3 * Math.sin(t * 6); tr.scale.setScalar(.7);
      dropB(br, BRX, BRZ, 1.6, t);
      const cr = markSet(Wd, ck, [1.9, 2.3, .5], popE(P(2.6, 3.3, t)) * .9, wobble(t, 3.5));
      sk.set([cr.p[0], cr.p[1], cr.p[2] - .2], P(2.6, 3.3, t), 1.4);
      tA.set([1.2, 2.5, -.5], popE(P(.8, 1.5, t)));
      tB.set([-.6, 2.5, -.5], popE(P(1.6, 2.3, t)));
      const sur = sm(P(2.6, 3.2, t)) * (1 - sm(P(8, 9, t)));
      S.fr.f.set(t, { smile: -.6, talk: 0, surprise: sur, look: [1, -.2] });
      S.bu.set(BUB, 1); S.bu.g.rotation.y = .1;
      S.bu.f.set(t, { smile: -.5, talk: talkAmt(t, 15), surprise: .6 * sur, look: [1, -.2] });
    });
    Wd.cam = cover(-.1, 1.35, 51, D14, 2.6);
    return Wd;
  }

  // ================================================================ BEAT 4 (16, bad): a big "!" plate (he saw it himself); the scribble tries again; barrier; red cross; "ראה" "בעצמו"
  function beat4(dur) {
    const Wd = mkWorld({}); const S = stage(Wd);
    const ex = exclPlate(Wd, 2.5, 1.27), nb = notebooks(Wd, NBX, NBZ), rn = redNb(Wd, RNX, RNZ);
    const path = dotsLine(Wd, 10, PA, PB, 0xffd24a); ghost(path.g, .5);
    const pm = matted(Wd, (PA[0] + PB[0]) / 2, (PA[2] + PB[2]) / 2, 1.9, .4, path.g);
    const tr = scribble(.7); Wd.add(tr);
    const br = barrierAt(Wd, BRX, BRZ, 1);
    const ck = mark3d(Wd, 'cross', .6), sk = shock(Wd, 0xff7a7a);
    const tA = tag(Wd, 1.2, .4, 'ראה', ...TAG_BAD), tB = tag(Wd, 1.5, .4, 'בעצמו', ...TAG_BAD);
    Wd.mustSee = [
      { g: ex.g, name: 'exclamation plate', from: 1.0, to: 15.9, minW: .1 },
      { g: br.mat, name: 'barrier', from: 2.4, to: 15.9, minW: .04 }];
    Wd.center = [.3, 1.65]; Wd.fixed = [ex.g, nb.g, pm.G, rn.G, br.G];
    Wd.on(t => {
      path.set(t, .5, .08); nb.idle(t, .2); rn.glow(.3);
      ex.pulse(t, popE(P(.4, 1.1, t)));
      const u = trip(t, 1.6), pos = pathPt(PA, PB, Math.max(0, u), 0);
      tr.visible = t > 1.6; tr.position.set(pos[0], pos[1] + .02, pos[2]); tr.rotation.z = .3 * Math.sin(t * 6); tr.scale.setScalar(.7);
      dropB(br, BRX, BRZ, 1.2, t);
      const cr = markSet(Wd, ck, [2.0, 2.3, .5], popE(P(2.8, 3.5, t)) * .9, wobble(t, 3.7));
      sk.set([cr.p[0], cr.p[1], cr.p[2] - .2], P(2.8, 3.5, t), 1.4);
      tA.set([2.6, 2.7, -.5], popE(P(1.4, 2.1, t)));
      tB.set([.9, 2.7, -.5], popE(P(2.2, 2.9, t)));
      const sur = sm(P(2.8, 3.4, t)) * (1 - sm(P(8, 9, t)));
      S.fr.f.set(t, { smile: -.6, talk: 0, surprise: sur, look: [1, -.1] });
      S.bu.set(BUB, 1); S.bu.g.rotation.y = .15;
      S.bu.f.set(t, { smile: -.5, talk: talkAmt(t, 15), surprise: .6 * sur, look: [1, -.1] });
    });
    Wd.cam = cover(.3, 1.4, 61, D16, 2.8);
    return Wd;
  }

  // ================================================================ BEAT 5 (14, bad): a balance-scale icon "אמת" swings and settles; even so the barrier stays and the scribble bounces; red cross
  function beat5(dur) {
    const Wd = mkWorld({}); const S = stage(Wd);
    const sc = scalePlate(Wd, 2.5, 1.27), nb = notebooks(Wd, NBX, NBZ), rn = redNb(Wd, RNX, RNZ);
    const path = dotsLine(Wd, 10, PA, PB, 0xffd24a); ghost(path.g, .5);
    const pm = matted(Wd, (PA[0] + PB[0]) / 2, (PA[2] + PB[2]) / 2, 1.9, .4, path.g);
    const tr = scribble(.7); Wd.add(tr);
    const br = barrierAt(Wd, BRX, BRZ, 1);
    const ck = mark3d(Wd, 'cross', .6), sk = shock(Wd, 0xff7a7a);
    const tA = tag(Wd, 1.3, .4, 'אמת', ...TAG_GOLD);
    Wd.mustSee = [
      { g: sc.g, name: 'balance scale plate', from: 1.0, to: 13.9, minW: .1 },
      { g: br.mat, name: 'barrier', from: 2.2, to: 13.9, minW: .04 }];
    Wd.center = [.3, 1.65]; Wd.fixed = [sc.g, nb.g, pm.G, rn.G, br.G];
    Wd.on(t => {
      path.set(t, .5, .08); nb.idle(t, .2); rn.glow(.3);
      sc.tilt(.42 * Math.exp(-(Math.max(0, t - .6)) * .6) * Math.sin(Math.max(0, t - .6) * 3.2) + .05 * Math.sin(t * 2.1) * sm(P(4, 6, t)));
      const u = trip(t, 1.6), pos = pathPt(PA, PB, Math.max(0, u), 0);
      tr.visible = t > 1.6; tr.position.set(pos[0], pos[1] + .02, pos[2]); tr.rotation.z = .3 * Math.sin(t * 6); tr.scale.setScalar(.7);
      dropB(br, BRX, BRZ, 1.0, t);
      const cr = markSet(Wd, ck, [2.0, 2.3, .5], popE(P(2.6, 3.3, t)) * .9, wobble(t, 3.5));
      sk.set([cr.p[0], cr.p[1], cr.p[2] - .2], P(2.6, 3.3, t), 1.4);
      tA.set([2.5, 2.7, -.5], popE(P(1.0, 1.7, t)));
      const sur = sm(P(2.6, 3.2, t)) * (1 - sm(P(8, 9, t)));
      S.fr.f.set(t, { smile: -.6, talk: 0, surprise: sur, look: [1, -.1] });
      S.bu.set(BUB, 1); S.bu.g.rotation.y = .15;
      S.bu.f.set(t, { smile: -.5, talk: talkAmt(t, 15), surprise: .6 * sur, look: [1, -.1] });
    });
    Wd.cam = cover(.3, 1.4, 71, D14, 2.6);
    return Wd;
  }

  // ================================================================ BEAT 6 (14, bad): a flat dotted arrow on the table from the red notebook toward the siddur hero; barrier on it; plaques "תטור" "לא"; red cross
  function beat6(dur) {
    const Wd = mkWorld({}); const S = stage(Wd);
    const rn = redNb(Wd, RNX, RNZ);
    const AA = [-2.2, TOP + .1, 1.05], AB = [-.5, TOP + .1, .98];
    const path = dotsLine(Wd, 8, AA, AB, 0xffa51f);
    const hd = new THREE.Group(); for (const s of [-1, 1]) { const w = box(.5, .09, .13, 0xffa51f); w.position.set(-.17, 0, s * .16); w.rotation.y = s * .6; hd.add(w); }
    hd.position.set(AB[0] + .08, TOP + .1, AB[2] - .02); hd.rotation.y = .05; hd.scale.setScalar(.001);
    const am = matted(Wd, -1.25, 1.0, 1.7, .9, path.g, hd);
    const br = barrierAt(Wd, .1, 1.0, .7);
    const p1 = wordPlate(Wd, 2.55, 1.55, 'לא'), p2 = wordPlate(Wd, 1.35, 1.55, 'תטור');
    const ck = mark3d(Wd, 'cross', .6), sk = shock(Wd, 0xff7a7a);
    Wd.mustSee = [
      { g: am.plate, name: 'dotted arrow to siddur', from: 1.5, to: 13.9, minW: .06 },
      { g: p1.g, name: 'plaque lo', from: 1.0, to: 13.9, minW: .05 },
      { g: p2.g, name: 'plaque titor', from: 1.0, to: 13.9, minW: .05 },
      { g: br.mat, name: 'barrier', from: 2.6, to: 13.9, minW: .03 }];
    Wd.center = [-.3, 1.65]; Wd.fixed = [rn.G, am.G, p1.g, p2.g, br.G];
    Wd.on(t => {
      path.set(t, .5, .12); path.ds.forEach(d => d.scale.multiplyScalar(1.9)); rn.glow(.4 + .3 * Math.sin(t * 3));
      hd.scale.setScalar(Math.max(.001, popE(P(1.8, 2.4, t))));
      p1.light(sm(P(.8, 1.4, t))); p2.light(sm(P(1.6, 2.2, t)));
      dropB(br, .1, 1.0, 1.6, t);
      const cr = markSet(Wd, ck, [1.9, 2.3, .5], popE(P(2.6, 3.3, t)) * .9, wobble(t, 3.5));
      sk.set([cr.p[0], cr.p[1], cr.p[2] - .2], P(2.6, 3.3, t), 1.4);
      const sur = sm(P(2.6, 3.2, t)) * (1 - sm(P(8, 9, t)));
      S.fr.f.set(t, { smile: -.7, talk: 0, surprise: sur, look: [-1, -.2] });
      S.bu.set(BUB, 1); S.bu.g.rotation.y = -.2;
      S.bu.f.set(t, { smile: -.4, talk: talkAmt(t, 15), surprise: .5 * sur, look: [-1, -.2] });
    });
    Wd.cam = cover(-.3, 1.4, 81, D14, 2.6);
    return Wd;
  }

  // ================================================================ ANSWER (20 s): slow crane; heroes smiling; the red notebook clean; the two plates of beat 1 small at the sides; no cross
  function answer(dur) {
    const Wd = mkWorld({}); const S = stage(Wd);
    const rn = redNb(Wd, -1.9, 1.1);
    const sd = sidPlate(Wd, 4.6, 3.3, .6), lk = linkPlateK(Wd, -4.6, 3.3, .6);
    Wd.center = [.2, 1.6]; Wd.ansD = 6.4; Wd.fixed = [rn.G, sd.g, lk.g]; S.fr.g.position.x = 3.1;
    Wd.on(t => {
      sd.glow(t, 1); lk.draw(t, .2);
      rn.glow(.6 + .3 * Math.sin(t * 2));
      S.fr.f.set(t, { smile: .9, talk: 0, look: [1, 0] });
      S.bu.set([-3.05, BUB[1], BUB[2]], 1 + .015 * Math.sin(t * 2)); S.bu.g.rotation.y = .3;
      S.bu.f.set(t, { smile: .8, talk: 0, look: [1, 0] });
    });
    Wd.camAns = cuts([[20, HH(K.crane([0, 1.8, .4], { dur: 20, dist0: 7.0, dist1: 6.85, h0: 0, h1: .3, a0: 2, a1: -2, fov0: 42, fov1: 42, ease: 'out' }), 25)]]);   // 30/12: whole answer card in frame, heroes beside it
    return Wd;
  }

  return { hook, scenes: [beat1, beat2, beat3, beat4, beat5, beat6], answer };
};

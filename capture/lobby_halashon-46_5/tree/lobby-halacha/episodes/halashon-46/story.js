// halashon-46 story (19/12/2026): Chafetz Chaim LH 5:6 - praise for one is disgrace for another; lashon hara depends on the person spoken about. Talking objects only, NO people. Storyboard: storyboards_v47.md section B. Copied from halashon-45 and adapted.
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
  const FR = [.5, TOP + .4, .4];            // the small blue siddur
  const BUB = [-.6, TOP + .5, .4];          // the grey speech bubble, side by side with the siddur on the table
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
    const slotR = (Wd.slots ||= []).map(r => ({ x0: r.x0 - .02, x1: r.x1 + .02, y0: r.y0 - .02, y1: r.y1 + .02 })), propR = [], heroRaw = [];
    for (const o of Wd.heroes || []) { if (isVis(o)) { const r = objRect(cam, o); if (r) heroRaw.push(r); } }
    for (const o of [...(Wd.fixed || []), ...(Wd.mustSee || []).map(m => m.g)]) { if (isVis(o)) { const r = objRect(cam, o); if (r) propR.push(r); } }
    const heroG = hg => heroRaw.map(r => ({ x0: r.x0 - hg, x1: r.x1 + hg, y0: r.y0 - hg, y1: r.y1 + hg }));
    let bx = 0, by = 0, hw = hw0, hh = hh0, found = false, shf = 0;
    // 16/12 r2: every fitted item keeps >= .10 NDC (.11 + the .015 test margin) from both heroes; a crowded frame relaxes only that gap (.06, then .0), never the wall props
    for (const hg of [.11, .06, 0]) {
      const rects = [...slotR, ...heroG(hg), ...propR];
      for (const f of hg > .1 ? [1, .85, .72, .6, .5] : [1, .85, .72]) {   // when the crowded frame has no free spot, the item shrinks a little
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
      if (found) break;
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
        add(ww * .78, h * .8, (c, W, H) => {
          c.direction = 'rtl'; c.textAlign = 'center'; c.textBaseline = 'middle';
          const f = fitText(c, word, { maxW: W * .94, maxLines: 1, max: H * .6, min: H * .2, lh: 1.1 });
          c.font = `700 ${f.size}px ${FONT}`; c.fillStyle = fg; c.fillText(word, W / 2, H * .54);
        }, x - ww / 2, .006, 10);
        x -= ww;
      });
    }
    g.add(inner); g.visible = false; g.userData.gap = true; g.userData.name = 'tag ' + text; Wd.add(g); bill(Wd, g);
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
    const f = face(Wd, { w: .62, parent: g, pos: [0, .08, .13], seed: 71 });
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
    const f = face(Wd, { w: .78, parent: g, pos: [0, .12, .07], seed: 81 });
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

  const wobble = (t, a) => .05 * Math.sin(t * 4) * (t > a ? 1 : 0);

  // ---------------------------------------------------------------- camera shots (centre x, target y)
  const WIDE = (cx, cy, d, sd) => HH(truck([cx, cy, 0], { dur: d, dist0: 6.4, dist1: 6.0, h0: 1.7, h1: 1.9, a0: -6, a1: 6, fov0: 42, fov1: 42 }), sd);
  const MED = (cx, cy, d, sd, pt) => { const s = insert([cx, cy, 0], { dur: d, dist0: 6.3, dist1: 6.0, h0: 1.4, h1: 1.5, a0: 6, a1: -6, fov0: 42, fov1: 42 }); return HH(pt === undefined ? s : punch(s, [pt]), sd); };
  const CLO = (cx, cy, d, sd, pt) => { const s = insert([cx, cy, 0], { dur: d, dist0: 6.4, dist1: 6.1, h0: 1.5, h1: 1.6, a0: -7, a1: 5, fov0: 42, fov1: 41 }); return HH(pt === undefined ? s : punch(s, [pt]), sd); };
  const CRN = (cx, cy, d, sd) => HH(crane([cx, cy, 0], { dur: d, dist0: 6.3, dist1: 5.8, h0: 1.45, h1: 1.95, a0: 6, a1: -6, fov0: 42, fov1: 41 }), sd);
  const cover = (cx, cy, sd, durs, pt) => cuts([
    [durs[0], WIDE(cx, cy, durs[0], sd)],
    [durs[1], MED(cx - .15, cy + .05, durs[1], sd + 1, pt)],
    [durs[2], CLO(cx + .15, cy + .12, durs[2], sd + 2)],
    [durs[3], CRN(cx, cy, durs[3], sd + 3)]]);
  const D14 = [3.5, 3.5, 3.5, 3.5], D16 = [4, 4, 4, 4];
  function ghost(o, op) { o.traverse(m => { if (m.isMesh && m.material) { m.material = m.material.clone(); m.material.transparent = true; m.material.opacity = op; m.material.depthWrite = false; } }); return o; }
  function fadeG(o, a) { o.traverse(m => { if (m.isMesh && m.material) m.material.opacity = a; }); }
  function matted(Wd, x, z, w, d, ...objs) {
    const G = new THREE.Group(); Wd.add(G);
    const plate = board(Wd, w, d, [x, TOP + .012, z], '#f6e7c6', true, G);
    objs.forEach(o => G.add(o));
    return { G, plate };
  }
  // a flat polygon slab (extruded outline) and an octagon
  function poly(pts, depth, col) {
    const s = new THREE.Shape(); pts.forEach(([x, y], i) => i ? s.lineTo(x, y) : s.moveTo(x, y));
    return new THREE.Mesh(new THREE.ExtrudeGeometry(s, { depth, bevelEnabled: false }), box(.1, .1, .1, col).material);
  }
  const octPts = r => Array.from({ length: 8 }, (_, k) => [r * Math.cos((k + .5) * PI / 4), r * Math.sin((k + .5) * PI / 4)]);
  // a flat plaque: coloured slab with one text plane per word, right to left
  function plaque(w, h, text, col, fg) {
    const g = new THREE.Group(); g.add(box(w, h, .08, col));
    const ws = text.split(' '), lens = ws.map(s => s.length + .8), tot = lens.reduce((a, b) => a + b, 0), use = w * .88;
    let x = use / 2;
    ws.forEach((word, i) => {
      const ww = use * lens[i] / tot;
      const m = texPlane(ww * .92, h * .62, (c, W, H) => { c.direction = 'rtl'; c.textAlign = 'center'; c.textBaseline = 'middle';
        const f = fitText(c, word, { maxW: W * .96, maxLines: 1, max: H * .8, min: H * .2, lh: 1.1 }); c.font = `700 ${f.size}px ${FONT}`; c.fillStyle = fg; c.fillText(word, W / 2, H * .54); }, { cw: 512 });
      m.position.set(x - ww / 2, 0, .06); g.add(m); x -= ww;
    });
    return g;
  }
  // the lashon-hara scribble: a dark charcoal zig-zag decal on the LOWER part of the bubble front, behind the face layer so it never covers eyes or mouth
  function bubbleScribble(S) {
    const PW = .74, PH = .26, pts = [];   // two connected zig-zag passes across the lower part of the bubble (about 60% of its width)
    for (let k = 0; k < 8; k++) pts.push([k / 7, k % 2 ? .1 : .9]);
    for (let k = 7; k >= 0; k--) pts.push([k / 7, k % 2 ? .9 : .1]);
    const lens = pts.slice(1).map((b, k) => Math.hypot((b[0] - pts[k][0]) * PW, (b[1] - pts[k][1]) * PH)), tot = lens.reduce((a, b) => a + b, 0);
    const draw = (c, W, H, pr) => {
      c.clearRect(0, 0, W, H); c.strokeStyle = '#1a1a22'; c.lineWidth = H * .2; c.lineJoin = 'round'; c.lineCap = 'round';
      const X = (q, pad) => W * (.04 + .92 * q[0]), Y = q => H * (.12 + .76 * q[1]);
      let left = pr * tot; if (left <= 0) return;
      c.beginPath(); c.moveTo(X(pts[0]), Y(pts[0]));
      for (let k = 0; k < lens.length && left > 0; k++) { const f = Math.min(1, left / lens[k]); left -= lens[k];
        c.lineTo(X(pts[k]) + (X(pts[k + 1]) - X(pts[k])) * f, Y(pts[k]) + (Y(pts[k + 1]) - Y(pts[k])) * f); }
      c.stroke();
    };
    const m = texPlane(PW, PH, (c, W, H) => draw(c, W, H, 1), { cw: 512, ro: 3 });
    m.position.set(0, -.15, .064); S.bu.g.add(m);   // behind the face layer (face z .07): it can never cover eyes or mouth
    let last = -1;
    m.userData.setP = pr => { const q = Math.round(clamp01(pr) * 60); if (q === last) return; last = q;
      const cv = m.material.map && m.material.map.image; if (cv && cv.getContext) { draw(cv.getContext('2d'), cv.width, cv.height, q / 60); m.material.map.needsUpdate = true; } };
    m.userData.setP(0); return m;
  }

  const matOf = col => box(.1, .1, .1, col).material;
  const SCR = 0x1a1a22, DKRED = 0xc0283a;

  // ================================================================ halashon-46 props
  const BCX = 2.0, BCZ = -.2;                    // the brown briefcase lying flat, front-right (a busy working baal habayit)
  const BKX = -2.7, BKY = 1.15, BKK = .9;        // the bread-basket wall icon, left (one whose food others provide)
  const GOLDM = 0xe0a92a;

  // a number or a word on its own plane (one text plane per word)
  function wordPlane(text, w, h, fg, z) {
    const m = texPlane(w, h, (c, W, H) => { c.direction = 'rtl'; c.textAlign = 'center'; c.textBaseline = 'middle';
      const f = fitText(c, text, { maxW: W * .94, maxLines: 1, max: H * .85, min: H * .2, lh: 1.1 }); c.font = `700 ${f.size}px ${FONT}`; c.fillStyle = fg; c.fillText(text, W / 2, H * .54); }, { cw: 256, ro: 6 });
    m.position.z = z; return m;
  }
  function ellipse(rx, ry, n) { return Array.from({ length: n || 14 }, (_, k) => [rx * Math.cos(k / (n || 14) * 2 * PI), ry * Math.sin(k / (n || 14) * 2 * PI)]); }

  // a brown briefcase lying FLAT on a wall-material mat: body, lid rim, flat handle bar, two gold latches, dark seam, four gold corner guards
  function briefcase(Wd, x, z) {
    const g = new THREE.Group(); g.position.set(x, TOP + .012, z); g.scale.setScalar(1.1);
    const add = (m, px, py, pz) => { m.position.set(px, py, pz); g.add(m); return m; };
    add(box(1.0, .2, .66, 0x7a4a26), 0, .1, 0);
    add(box(1.04, .05, .7, 0x5a3418), 0, .225, 0);
    add(box(.5, .03, .07, 0x2b2b33), 0, .27, 0);
    add(box(.05, .06, .07, 0x2b2b33), -.22, .255, 0); add(box(.05, .06, .07, 0x2b2b33), .22, .255, 0);
    add(box(.98, .02, .03, 0x2b1a0e), 0, .2, .335);
    for (const sx of [-.28, .28]) add(box(.1, .11, .03, GOLD), sx, .17, .345);
    for (const sx of [-.5, .5]) for (const sz of [-.33, .33]) add(box(.07, .03, .07, GOLD), sx, .255, sz);
    const mt = matted(Wd, x, z, 1.3, .95, g);
    return { G: mt.G, mat: mt.plate, g, tick(t, a) { g.position.y = TOP + .012 + (a || 0) * .025 * Math.max(0, Math.sin(t * 3)); g.rotation.y = (a || 0) * .04 * Math.sin(t * 1.7); } };
  }

  // the bread basket: a FLAT wall icon (woven trapezoid, rim, arched handle, three golden loaves with score lines)
  function basketPlate(Wd, x, y, k) {
    const ic = icon(Wd, x, y, 1.5 * k, 1.2 * k), q = new THREE.Group(); q.scale.setScalar(k); q.position.y = -.05; ic.p.add(q);
    const WV = 0xb98a4a, WVD = 0x8a5a2a;
    const hd = Array.from({ length: 9 }, (_, i) => { const a0 = PI * i / 9, a1 = PI * (i + 1) / 9, ax = .55 * Math.cos(a0), ay = .55 * Math.sin(a0), bx = .55 * Math.cos(a1), by = .55 * Math.sin(a1);
      const m = box(Math.hypot(bx - ax, by - ay) + .03, .06, .05, WVD); m.position.set((ax + bx) / 2, (ay + by) / 2 + .02, .02); m.rotation.z = Math.atan2(by - ay, bx - ax); q.add(m); return m; });
    const body = poly([[-.62, 0], [.62, 0], [.5, -.58], [-.5, -.58]], .08, WV); q.add(body);
    const rim = box(1.34, .09, .12, WVD); rim.position.set(0, 0, .04); q.add(rim);
    [-.15, -.32, -.49].forEach((ry, r) => { const hw = .62 - .12 * (-ry) / .58;
      const bar = box(hw * 2 - .06, .035, .03, WVD); bar.position.set(0, ry, .09); q.add(bar);
      for (let i = -4; i <= 4; i++) { const px = i * .13 + (r % 2 ? .065 : 0); if (Math.abs(px) > hw - .09) continue; const tk = box(.035, .1, .03, WVD); tk.position.set(px, ry + .085, .09); q.add(tk); } });
    const loaves = [[-.33, .12, .25], [.05, .17, -.1], [.38, .1, -.3]].map(([lx, ly, rz]) => {
      const lg = new THREE.Group(); lg.position.set(lx, ly, .07); lg.rotation.z = rz; q.add(lg);
      lg.add(poly(ellipse(.34, .17, 14), .06, 0xe0a24a));
      for (const sx of [-.12, .06]) { const sc = box(.2, .035, .03, 0xa8681c); sc.position.set(sx, 0, .075); sc.rotation.z = .6; lg.add(sc); }
      return { lg, ly, rz }; });
    return { g: ic.g, p: ic.p, set(t, a) { loaves.forEach((o, i) => { o.lg.position.y = o.ly + (a || 0) * .035 * Math.sin(t * 2.6 - i * 1.3); o.lg.rotation.z = o.rz + (a || 0) * .05 * Math.sin(t * 2 + i); }); } };
  }

  // the plate "3-4 שעות": a blue slab, one text plane per word / number (left to right on screen: שעות, 3, dash, 4), a gold bar sweeping underneath
  function hourPlate(Wd, x, y) {
    const ic = icon(Wd, x, y, 2.5, .62), q = new THREE.Group(); ic.p.add(q);
    q.add(box(2.2, .46, .05, 0x2f6fd6));
    const w1 = wordPlane('שעות', .95, .34, '#ffffff', .04); w1.position.x = -.5; q.add(w1);
    const w2 = wordPlane('3', .3, .34, '#ffffff', .04); w2.position.x = .2; q.add(w2);
    const dsh = box(.16, .06, .03, WHITE); dsh.position.set(.47, 0, .04); q.add(dsh);
    const w3 = wordPlane('4', .3, .34, '#ffffff', .04); w3.position.x = .74; q.add(w3);
    const bar = box(.5, .04, .04, GOLD); bar.position.set(0, -.28, .02); q.add(bar);
    return { g: ic.g, p: ic.p, set(t, a) { q.scale.setScalar(1 + .025 * (a || 0) * Math.sin(t * 3)); bar.position.x = .7 * Math.sin(t * 1.6); } };
  }

  // a flat gold star plaque "שבח" on a wall plate; grows in, small gold sparks circle it
  function starPlate(Wd, x, y, k) {
    const ic = icon(Wd, x, y, 1.75 * k, 1.45 * k), q = new THREE.Group(); q.position.y = .02; q.scale.setScalar(.72); ic.p.add(q);
    const sp = (ro, ri) => Array.from({ length: 10 }, (_, i) => { const r = i % 2 ? ri : ro, a = PI / 2 + i * PI / 5; return [r * Math.cos(a), r * Math.sin(a)]; });
    const st = new THREE.Group(); q.add(st);
    st.add(poly(sp(.86, .4), .05, 0xa8761c));
    const inn = poly(sp(.74, .34), .04, GOLDM); inn.position.z = .05; st.add(inn);
    const wd = wordPlane('שבח', .92, .4, '#5a3a10', .12); wd.position.y = -.02; st.add(wd);
    const sparks = Array.from({ length: 4 }, (_, i) => { const d = poly([[0, .08], [.05, 0], [0, -.08], [-.05, 0]], .03, 0xffe58a); d.position.z = .1; q.add(d); return d; });
    return { g: ic.g, p: ic.p, set(t, s) { const sc = Math.max(.001, s); st.scale.setScalar(sc); st.rotation.z = (1 - Math.min(1, s)) * .8 + .04 * Math.sin(t * 2.4);
      sparks.forEach((d, i) => { const a = t * 1.3 + i * PI / 2, r = 1.0; d.position.set(r * Math.cos(a) * .95, r * Math.sin(a) * .8, .1); d.scale.setScalar(Math.max(.001, s > .6 ? 1 : 0)); d.rotation.z = t * 2; }); } };
  }

  // a flat grey plaque "גנאי" that drops in on the wall with a small bounce; a wall-material backing behind it
  function greyPlaque(Wd, x, y) {
    const g = new THREE.Group(); g.position.set(x, y, -2.74); Wd.add(g);
    board(Wd, 1.7, .6, [0, 0, -.095], '#f6e7c6', false, g);
    const pq = plaque(1.4, .46, 'גנאי', 0x6a6a74, '#ffffff'); g.add(pq);
    return { g, set(t, T0, ty) { const p = P(T0, T0 + .6, t), b = p < 1 ? .8 * (1 - p) : Math.max(0, .08 * Math.sin((t - T0 - .6) * 9) * Math.exp(-(t - T0 - .6) * 3));
      g.visible = p > .02; g.scale.setScalar(Math.max(.001, p < 1 ? sm(p) : 1)); g.position.y = ty + b; } };
  }

  // a swinging "?" plaque hung on the wall (pivot above, plaque below)
  function qPlaque(Wd, x, y, T0) {
    const piv = new THREE.Group(); piv.position.set(x, y + .36, -2.7); Wd.add(piv);
    const pq = plaque(.56, .56, '?', GOLD, '#5a3a10'); pq.position.y = -.36; piv.add(pq);
    const hk = box(.08, .08, .05, DKG); hk.position.set(0, 0, -.02); piv.add(hk);
    return { g: piv, set(t) { const d = t - T0, p = popE(P(T0, T0 + .6, t)); piv.visible = p > .01; piv.scale.setScalar(Math.max(.001, p));
      piv.rotation.z = d < 0 ? 0 : .8 * Math.exp(-d * .5) * Math.cos(d * 4.2) + .05 * Math.sin(t * 2.2); } };
  }

  // two flat wall icons of the same size: a coin jar with a slot (plaque "צדקה") and a flat braided challah loaf (plaque "שבת"), a flip plaque below each
  const FLX = 3.0;
  function flipPlaque(w, h) {
    const g = new THREE.Group(), fl = new THREE.Group(); g.add(fl);
    fl.add(plaque(w, h, 'שבח', GOLDM, '#5a3a10'));
    const gr = plaque(w, h, 'גנאי', 0x8d8d96, '#ffffff'); gr.rotation.y = PI; fl.add(gr);
    return { g, set(a) { fl.rotation.y = a; } };
  }
  function flipAng(t, T0, per, off) { const x = Math.max(0, (t - T0) / per), n = Math.floor(x), f = x - n, rp = sm(clamp01((f - .65) / .35)); return PI * (n + rp + (off || 0)); }
  function jarPlate(Wd, x, y) {
    const ic = icon(Wd, x, y, 1.6, 1.85), q = new THREE.Group(); q.scale.setScalar(1.05); ic.p.add(q);
    const jar = new THREE.Group(); jar.position.y = .35; q.add(jar);
    jar.add(box(.85, .85, .06, 0xcfe6ff));
    const lid = box(.97, .14, .12, 0x8d8d96); lid.position.y = .5; jar.add(lid);
    const sl = box(.45, .035, .03, SCR); sl.position.set(0, .5, .075); jar.add(sl);
    [[-.25, -.3], [0, -.3], [.25, -.3], [-.12, -.18], [.12, -.18], [0, -.06]].forEach(([cx, cy]) => { const c = cyl(.12, .12, .03, GOLD); c.rotation.x = PI / 2; c.position.set(cx, cy, .06); jar.add(c); });
    const coin = cyl(.12, .12, .03, GOLD); coin.rotation.x = PI / 2; q.add(coin);
    const nm = plaque(.8, .3, 'צדקה', 0x5a6a86, '#ffffff'); nm.position.set(0, -.28, .03); q.add(nm);
    const fp = flipPlaque(.8, .34); fp.g.position.set(0, -.7, .42); q.add(fp.g);
    return { g: ic.g, p: ic.p, fp, set(t, a) { jar.rotation.z = .02 * a * Math.sin(t * 2.2);
      const u = (t * .45) % 1; coin.position.set(0, mix(1.55, .88, Math.min(1, u * 1.25)), .1); coin.scale.setScalar(Math.max(.001, Math.min(1, (1 - u) * 6))); } };
  }
  function challahPlate(Wd, x, y) {
    const ic = icon(Wd, x, y, 1.6, 1.85), q = new THREE.Group(); q.scale.setScalar(1.05); ic.p.add(q);
    const lf = new THREE.Group(); lf.position.y = .35; q.add(lf);
    lf.add(poly(ellipse(.74, .3, 18), .06, 0xd99a3a));
    for (let i = 0; i < 6; i++) { const b = box(.3, .07, .03, i % 2 ? 0xa8681c : 0xf0c060); b.position.set(-.55 + i * .22, 0, .075); b.rotation.z = i % 2 ? -.95 : .95; lf.add(b); }
    const nm = plaque(.8, .3, 'שבת', 0x5a6a86, '#ffffff'); nm.position.set(0, -.28, .03); q.add(nm);
    const fp = flipPlaque(.8, .34); fp.g.position.set(0, -.7, .42); q.add(fp.g);
    return { g: ic.g, p: ic.p, fp, set(t, a) { lf.rotation.z = .03 * a * Math.sin(t * 2.2); lf.position.y = .35 + .02 * a * Math.sin(t * 3); } };
  }

  // a flat open-book plate "רמב״ם": two pages with text lines, spine, a flipping page, a glow behind; plaques "נזק" and "צער" slide out from behind it
  const BKPX = -3.2;
  function bookPlate(Wd, x, y) {
    const ic = icon(Wd, x, y, 4.6, 1.8), q = new THREE.Group(); ic.p.add(q);
    const glow = box(2.2, 1.3, .02, LITW); glow.position.set(0, .05, -.06); glow.visible = false; q.add(glow);
    const cov = box(1.9, 1.08, .05, 0x7a3a1a); cov.position.set(0, 0, -.02); q.add(cov);
    for (const sx of [-1, 1]) { const pg = box(.8, .92, .04, 0xfffdf4); pg.position.set(sx * .42, 0, .03); q.add(pg);
      for (let i = 0; i < 6; i++) { const ln = box(.52 - (i === 5 ? .2 : 0), .04, .02, DKG); ln.position.set(sx * .42 + (i === 5 ? sx * -.1 : 0), .33 - i * .13, .06); q.add(ln); } }
    const sp = box(.05, .95, .06, 0x5a2a10); sp.position.set(0, 0, .04); q.add(sp);
    const flip = new THREE.Group(); flip.position.x = 0; q.add(flip);
    const fpg = box(.78, .9, .02, 0xf0ead8); fpg.position.set(.4, 0, .09); flip.add(fpg);
    const ttl = plaque(1.05, .34, 'רמב״ם', 0x5a3a1c, '#ffffff'); ttl.position.set(0, .8, .03); q.add(ttl);
    const nz = plaque(1.05, .42, 'נזק', DKRED, '#ffffff'), tz = plaque(1.05, .42, 'צער', DKRED, '#ffffff');
    nz.position.set(0, 0, -.05); tz.position.set(0, 0, -.05); q.add(nz); q.add(tz);
    return { g: ic.g, p: ic.p, set(t, lit, sA, sB) {
      glow.visible = lit > .02; glow.scale.setScalar(.94 + .06 * lit + .02 * Math.sin(t * 5)); ttl.scale.setScalar(1 + .05 * lit * Math.sin(t * 3));
      const fa = (t * .5) % 1.4, fp = sm(clamp01(fa / .5)); flip.scale.x = Math.cos(fp * PI); fpg.visible = fa < .5; flip.scale.x = Math.abs(flip.scale.x) < .02 ? .02 : flip.scale.x;
      nz.position.set(mix(0, 1.55, sm(sA)), 0, mix(-.05, .06, sm(sA))); nz.visible = sA > .01;
      tz.position.set(mix(0, -1.55, sm(sB)), 0, mix(-.05, .06, sm(sB))); tz.visible = sB > .01; } };
  }

  // a flat wall LADDER (two rails + 5 rungs) with a flat gold pennant that climbs to a high rung, plaque "מדרגה" beside it
  function ladderPlate(Wd, x, y) {
    const ic = icon(Wd, x, y, 2.5, 1.7), q = new THREE.Group(); ic.p.add(q);
    const lad = new THREE.Group(); lad.position.x = .55; q.add(lad);
    for (const sx of [-.32, .32]) { const r = box(.1, 1.6, .05, WOOD); r.position.set(sx, 0, 0); lad.add(r); }
    for (let i = 0; i < 5; i++) { const rg = box(.64, .075, .05, 0xb07a4a); rg.position.set(0, -.62 + i * .31, .02); lad.add(rg); }
    const pen = poly([[0, 0], [.4, .13], [.4, -.13]], .04, 0xffc61a); pen.position.set(-.34, -.62, .08); lad.add(pen);
    const pq = plaque(.95, .36, 'מדרגה', 0x2f6fd6, '#ffffff'); pq.position.set(-.65, .2, .04); q.add(pq);
    return { g: ic.g, p: ic.p, set(t, u) { const rung = 3 * sm(u); pen.position.y = -.62 + rung * .31; pen.rotation.z = .08 * Math.sin(t * 5) * (u > .02 ? 1 : 0); pq.scale.setScalar(1 + .04 * Math.sin(t * 3)); } };
  }

  // a warm glow ring behind the speech bubble (the praise)
  function bubbleGlow(S) {
    const m = new THREE.Mesh(new THREE.ExtrudeGeometry(bubbleShape(.16), { depth: .02, bevelEnabled: false }), matOf(LITW));
    m.position.z = -.14; m.visible = false; S.bu.g.add(m);
    return { set(a) { m.visible = a > .02; m.scale.setScalar(.96 + .06 * a); } };
  }

  // ================================================================ HOOK (14 s)
  function hook(dur) {
    const Wd = mkWorld({}); const S = stage(Wd);
    const bc = briefcase(Wd, BCX, BCZ), bk = basketPlate(Wd, BKX, BKY, BKK), hp = hourPlate(Wd, 0, 2.12);
    const qq = tag(Wd, .8, .8, '?', ...TAG_GOLD);
    Wd.noQ = true; Wd.center = [0, 1.7]; Wd.fixed = [bc.G, bk.g, hp.g];
    Wd.mustSee = [
      { g: hp.g, name: 'hours plate', from: 4.2, to: 13.9, minW: .14 },
      { g: bc.mat, name: 'briefcase', from: 4.2, to: 13.9, minW: .06 },
      { g: bk.g, name: 'basket plate', from: 4.2, to: 13.9, minW: .1 }];
    Wd.on(t => {
      bc.tick(t, .6); bk.set(t, 1); hp.set(t, 1); hp.g.visible = t > 3.9; hp.g.scale.setScalar(Math.max(.001, popE(P(3.9, 4.4, t))));
      S.bu.set(BUB, 1 + .04 * Math.sin(t * 5)); S.bu.g.rotation.z = Math.sin(t * 5) * .05;
      S.bu.f.set(t, { smile: -.1, talk: talkAmt(t, 15), look: [1, .3] });
      S.fr.f.set(t, { smile: -.1, talk: talkAmt(t, 4) * .2, look: [1, .3] });
      qq.set([-.2, 2.3 + .05 * Math.sin(t * 1.7), .2], popE(P(5.0, 5.8, t)));
    });
    Wd.cam = cuts([
      [4, HH(pullOut([BUB[0] + .45, 1.45 + LIFT, BUB[2] + .1], { dur: 4, dist0: 3.4, dist1: 5.4, h0: .08, h1: .6, a0: 3, a1: -3, fov0: 36, fov1: 42 }), 51)],
      [3.5, HH(truck([-.4, 1.8, 0], { dur: 3.5, dist0: 6.5, dist1: 6.2, h0: 1.7, h1: 1.9, a0: -4, a1: 4, fov0: 44, fov1: 44 }), 52)],
      [3.5, HH(insert([-.4, 1.85, 0], { dur: 3.5, dist0: 6.3, dist1: 6.0, h0: 1.4, h1: 1.5, a0: 4, a1: -4, fov0: 44, fov1: 44 }), 53)],
      [3, HH(crane([-.4, 1.8, 0], { dur: 3, dist0: 6.5, dist1: 6.2, h0: 1.0, h1: 2.0, a0: 4, a1: -4, fov0: 44, fov1: 43 }), 54)]]);
    return Wd;
  }

  // ================================================================ BEAT 1 (14): two "?" plaques swing in, one over the briefcase and one over the basket; tags "תלוי" "באדם"
  function beat1(dur) {
    const Wd = mkWorld({}); const S = stage(Wd);
    const bc = briefcase(Wd, BCX, BCZ), bk = basketPlate(Wd, BKX, BKY, BKK);
    const qa = qPlaque(Wd, BCX, 2.34, 1.0), qb = qPlaque(Wd, BKX, 2.34, 1.6);
    const tA = tag(Wd, 1.2, .4, 'תלוי', ...TAG_GOLD), tB = tag(Wd, 1.3, .4, 'באדם', ...TAG_GOLD);
    Wd.mustSee = [
      { g: bc.mat, name: 'briefcase', from: .8, to: 13.9, minW: .06 },
      { g: bk.g, name: 'basket plate', from: .8, to: 13.9, minW: .1 }];
    Wd.center = [-.45, 1.7]; Wd.fixed = [bk.g, bc.G, qa.g, qb.g];
    Wd.on(t => {
      bc.tick(t, 1); bk.set(t, 1); qa.set(t); qb.set(t);
      tA.set([.9, 2.45, .2], popE(P(1.8, 2.5, t)));
      tB.set([-.6, 2.45, .2], popE(P(2.6, 3.3, t)));
      S.fr.f.set(t, { smile: 0, talk: 0, look: [mix(1, -1, sm(P(1, 6, t))), .3] });
      S.bu.set(BUB, 1); S.bu.g.rotation.y = .15;
      S.bu.f.set(t, { smile: 0, talk: talkAmt(t, 15) * .9, look: [mix(1, -1, sm(P(1, 6, t))), .3] });
    });
    Wd.cam = cover(-.45, 1.9, 31, D14, 2.0);
    return Wd;
  }

  // ================================================================ BEAT 2 (14, good): a flat gold star plaque "שבח" grows over the briefcase; the bubble glows; green check; tags "שבח" "גדול"
  function beat2(dur) {
    const Wd = mkWorld({}); const S = stage(Wd);
    const bc = briefcase(Wd, BCX, BCZ), bk = basketPlate(Wd, BKX, BKY, BKK), st = starPlate(Wd, 3.3, 1.62, 1), gl = bubbleGlow(S);
    const ck = mark3d(Wd, 'check', .6), sk = shock(Wd, 0x7aff9a);
    const tA = tag(Wd, 1.2, .4, 'שבח', ...TAG_GREEN), tB = tag(Wd, 1.3, .4, 'גדול', ...TAG_GREEN);
    Wd.mustSee = [
      { g: bc.mat, name: 'briefcase', from: .8, to: 13.9, minW: .06 },
      { g: st.g, name: 'star plaque plate', from: 2.0, to: 13.9, minW: .12 }];
    Wd.center = [.45, 1.7]; Wd.fixed = [st.g, bc.G, bk.g];
    Wd.on(t => {
      bc.tick(t, 1); bk.set(t, .5); st.set(t, popE(P(1.0, 1.9, t)));
      const a = sm(P(1.4, 2.4, t)); gl.set(a * (.8 + .2 * Math.sin(t * 4)));
      const cr = markSet(Wd, ck, [2.0, 2.4, .5], popE(P(2.6, 3.3, t)) * .9, wobble(t, 3.7));
      sk.set([cr.p[0], cr.p[1], cr.p[2] - .2], P(2.6, 3.3, t), 1.4);
      tA.set([.5, 2.45, .2], popE(P(1.2, 1.9, t)));
      tB.set([-.8, 2.45, .2], popE(P(2.0, 2.7, t)));
      S.fr.f.set(t, { smile: 1, talk: 0, look: [1, .3] });
      S.bu.set(BUB, 1 + .02 * a * Math.sin(t * 4)); S.bu.g.rotation.y = .1;
      S.bu.f.set(t, { smile: 1, talk: talkAmt(t, 15), look: [1, .3] });
    });
    Wd.cam = cover(.45, 1.9, 41, D14, 3.0);
    return Wd;
  }

  // ================================================================ BEAT 3 (14, bad): a flat grey plaque "גנאי" drops over the basket icon; the scribble grows on the bubble; red cross; tags "גנאי" "גדול"
  function beat3(dur) {
    const Wd = mkWorld({}); const S = stage(Wd);
    const bc = briefcase(Wd, BCX, BCZ), bk = basketPlate(Wd, BKX, BKY, BKK), gp = greyPlaque(Wd, BKX, 2.4), sb = bubbleScribble(S);
    const ck = mark3d(Wd, 'cross', .6), sk = shock(Wd, 0xff7a7a);
    const tA = tag(Wd, 1.2, .4, 'גנאי', ...TAG_BAD), tB = tag(Wd, 1.3, .4, 'גדול', ...TAG_BAD);
    Wd.mustSee = [
      { g: bk.g, name: 'basket plate', from: .8, to: 13.9, minW: .1 },
      { g: gp.g, name: 'grey plaque', from: 1.9, to: 13.9, minW: .1 }];
    Wd.center = [-.6, 1.7]; Wd.fixed = [bk.g, bc.G, sb];
    Wd.on(t => {
      bc.tick(t, .4); bk.set(t, 1); gp.set(t, 1.2, 2.4);
      sb.userData.setP(P(1.8, 6, t));
      const cr = markSet(Wd, ck, [-1.9, 2.3, .5], popE(P(2.6, 3.3, t)) * .9, wobble(t, 3.7));
      sk.set([cr.p[0], cr.p[1], cr.p[2] - .2], P(2.6, 3.3, t), 1.4);
      tA.set([.6, 2.5, .2], popE(P(1.6, 2.3, t)));
      tB.set([-.6, 2.5, .2], popE(P(2.4, 3.1, t)));
      const sur = sm(P(2.6, 3.2, t)) * (1 - sm(P(8, 9, t)));
      S.fr.f.set(t, { smile: -.6, talk: 0, surprise: sur, look: [-1, .1] });
      S.bu.set(BUB, 1); S.bu.g.rotation.y = -.1;
      S.bu.f.set(t, { smile: -.5, talk: talkAmt(t, 15), surprise: .6 * sur, look: [-1, .1] });
    });
    Wd.cam = cover(-.6, 1.95, 51, D14, 2.8);
    return Wd;
  }

  // ================================================================ BEAT 4 (16): coin jar + challah icons, a flip plaque under each flips gold "שבח" <-> grey "גנאי"; tags "צדקה" "שבת"; no check, no cross
  function beat4(dur) {
    const Wd = mkWorld({}); const S = stage(Wd);
    const jr = jarPlate(Wd, -FLX, 1.45), ch = challahPlate(Wd, FLX, 1.45), sb = bubbleScribble(S);
    const tA = tag(Wd, 1.0, .34, 'צדקה', ...TAG_NEU), tB = tag(Wd, .9, .34, 'שבת', ...TAG_NEU);
    Wd.mustSee = [
      { g: jr.g, name: 'coin jar icon', from: .8, to: 15.9, minW: .12 },
      { g: ch.g, name: 'challah icon', from: .8, to: 15.9, minW: .12 }];
    Wd.center = [0, 1.7]; Wd.fixed = [jr.g, ch.g, sb];
    Wd.on(t => {
      jr.set(t, 1); ch.set(t, 1);
      const aj = flipAng(t, 2.2, 3.2, 0), ac = flipAng(t, 2.2, 3.2, 1);
      jr.fp.set(aj); ch.fp.set(ac);
      sb.userData.setP((1 - Math.cos(aj)) / 2);
      tA.set([.8, 2.45, .2], popE(P(1.0, 1.7, t)));
      tB.set([-.6, 2.45, .2], popE(P(1.8, 2.5, t)));
      const gr = (1 - Math.cos(aj)) / 2;
      S.fr.f.set(t, { smile: mix(.3, -.3, gr), talk: 0, look: [Math.sin(t * .8), .3] });
      S.bu.set(BUB, 1); S.bu.g.rotation.y = .1;
      S.bu.f.set(t, { smile: mix(.2, -.4, gr), talk: talkAmt(t, 15) * .9, look: [Math.sin(t * .8), .3] });
    });
    Wd.cam = cover(0, 1.9, 61, D16, 4.0);
    return Wd;
  }

  // ================================================================ BEAT 5 (14): the flat book plate "רמב״ם" lights; two flat plaques "נזק" and "צער" slide out beside it; tags "נזק" "צער"
  function beat5(dur) {
    const Wd = mkWorld({}); const S = stage(Wd);
    const bp = bookPlate(Wd, BKPX, 1.35), sb = bubbleScribble(S);
    const tA = tag(Wd, 1.2, .4, 'נזק', ...TAG_BAD), tB = tag(Wd, 1.2, .4, 'צער', ...TAG_BAD);
    Wd.mustSee = [{ g: bp.g, name: 'book plate', from: .8, to: 13.9, minW: .12 }];
    Wd.center = [-1.6, 1.7]; Wd.fixed = [bp.g, sb];
    Wd.on(t => {
      bp.set(t, sm(P(.6, 1.6, t)), P(1.6, 2.6, t), P(2.4, 3.4, t));
      sb.userData.setP(1);
      tA.set([.4, 2.45, .2], popE(P(1.8, 2.5, t)));
      tB.set([-.6, 2.45, .2], popE(P(2.6, 3.3, t)));
      S.fr.f.set(t, { smile: -.2, talk: 0, look: [-1, .2] });
      S.bu.set(BUB, 1); S.bu.g.rotation.y = .15;
      S.bu.f.set(t, { smile: -.3, talk: talkAmt(t, 15), look: [-1, .2] });
    });
    Wd.cam = cover(-1.6, 1.9, 71, D14, 2.6);
    return Wd;
  }

  // ================================================================ BEAT 6 (14): a flat wall ladder, a gold pennant climbs to a high rung, plaque "מדרגה"; the scribble on the bubble shrinks and fades; tags "לפי" "מדרגתו"
  function beat6(dur) {
    const Wd = mkWorld({}); const S = stage(Wd);
    const ld = ladderPlate(Wd, -3.0, 1.3), sb = bubbleScribble(S);
    const tA = tag(Wd, 1.0, .4, 'לפי', ...TAG_GOLD), tB = tag(Wd, 1.6, .4, 'מדרגתו', ...TAG_GOLD);
    Wd.mustSee = [
      { g: ld.g, name: 'ladder plate', from: .8, to: 13.9, minW: .12 },
      { g: sb, name: 'scribble on bubble', from: .8, to: 4.0, minW: .05 }];
    Wd.center = [-1.3, 1.7]; Wd.fixed = [ld.g, sb];
    Wd.on(t => {
      ld.set(t, P(1.0, 7, t));
      sb.userData.setP(1); const k = 1 - sm(P(2.5, 10, t)); sb.scale.setScalar(Math.max(.001, k)); sb.visible = k > .02; sb.material.opacity = k;
      tA.set([.6, 2.45, .2], popE(P(1.0, 1.7, t)));
      tB.set([-.8, 2.45, .2], popE(P(1.8, 2.5, t)));
      const rel = sm(P(3, 10, t));
      S.fr.f.set(t, { smile: mix(-.1, .5, rel), talk: 0, look: [-1, .1] });
      S.bu.set(BUB, 1); S.bu.g.rotation.y = .2;
      S.bu.f.set(t, { smile: mix(-.3, .5, rel), talk: talkAmt(t, 15) * (1 - .6 * rel), look: [-1, .1] });
    });
    Wd.cam = cover(-1.3, 1.9, 81, D14, 2.2);
    return Wd;
  }

  // ================================================================ ANSWER (20 s): heroes smiling, the scribble gone; briefcase and basket calm; no cross
  function answer(dur) {
    const Wd = mkWorld({}); const S = stage(Wd);
    const bc = briefcase(Wd, 1.95, 1.1), bk = basketPlate(Wd, -4.6, 3.3, .85), gl = bubbleGlow(S);
    Wd.center = [.2, 1.6]; Wd.ansD = 6.4; Wd.fixed = [bc.G, bk.g]; S.fr.g.position.x = 3.1;
    Wd.on(t => {
      bc.tick(t, .5); bk.set(t, .6); gl.set(.5 + .3 * Math.sin(t * 2));
      S.fr.f.set(t, { smile: .9, talk: 0, look: [1, 0] });
      S.bu.set([-3.05, BUB[1], BUB[2]], 1 + .015 * Math.sin(t * 2)); S.bu.g.rotation.y = .3;
      S.bu.f.set(t, { smile: .8, talk: 0, look: [1, 0] });
    });
    Wd.camAns = cuts([[20, HH(K.crane([0, 1.8, .4], { dur: 20, dist0: 7.0, dist1: 6.85, h0: 0, h1: .3, a0: 2, a1: -2, fov0: 42, fov1: 42, ease: 'out' }), 25)]]);   // 29/12: whole answer card in frame, heroes beside it
    return Wd;
  }

  return { hook, scenes: [beat1, beat2, beat3, beat4, beat5, beat6], answer };
};

// halashon-47 story (20/12/2026): Chafetz Chaim LH 5:7 - dibah about a fellow's objects (shopkeeper and goods). Talking objects only, NO people. Storyboard: storyboards_v48.md section B. Copied from halashon-46.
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
  const SCR = 0x1a1a22, DKRED = 0xc0283a, GOLDM = 0xe0a92a;
  const SHR = 3.5, SHY = 1.55;                    // the two shop icons: right = blue, left = green
  const CRX = 3.0, CRY = 1.6;                     // the big goods-crate plate (right)
  const GREYT = new THREE.Color(0x8d8d96), SHINEC = new THREE.Color(0xfff2b8);

  // a number or a word on its own plane (one text plane per word)
  function wordPlane(text, w, h, fg, z) {
    const m = texPlane(w, h, (c, W, H) => { c.direction = 'rtl'; c.textAlign = 'center'; c.textBaseline = 'middle';
      const f = fitText(c, text, { maxW: W * .94, maxLines: 1, max: H * .85, min: H * .2, lh: 1.1 }); c.font = `700 ${f.size}px ${FONT}`; c.fillStyle = fg; c.fillText(text, W / 2, H * .54); }, { cw: 256, ro: 6 });
    m.position.z = z; return m;
  }

  // a dark zigzag scribble plane that draws itself (progress 0..1); two passes
  function zig(PW, PH, lw, ro, passes) {
    const pts = [], n = 7;
    for (let k = 0; k <= n; k++) pts.push([k / n, k % 2 ? .1 : .9]);
    if (passes > 1) for (let k = n; k >= 0; k--) pts.push([k / n, k % 2 ? .9 : .1]);
    const lens = pts.slice(1).map((b, k) => Math.hypot((b[0] - pts[k][0]) * PW, (b[1] - pts[k][1]) * PH)), tot = lens.reduce((a, b) => a + b, 0);
    const draw = (c, W, H, pr) => {
      c.clearRect(0, 0, W, H); c.strokeStyle = '#1a1a22'; c.lineWidth = H * lw; c.lineJoin = 'round'; c.lineCap = 'round';
      const X = q => W * (.04 + .92 * q[0]), Y = q => H * (.12 + .76 * q[1]);
      let left = pr * tot; if (left <= 0) return;
      c.beginPath(); c.moveTo(X(pts[0]), Y(pts[0]));
      for (let k = 0; k < lens.length && left > 0; k++) { const f = Math.min(1, left / lens[k]); left -= lens[k];
        c.lineTo(X(pts[k]) + (X(pts[k + 1]) - X(pts[k])) * f, Y(pts[k]) + (Y(pts[k + 1]) - Y(pts[k])) * f); }
      c.stroke();
    };
    const m = texPlane(PW, PH, (c, W, H) => draw(c, W, H, 1), { cw: 512, ro });
    let last = -1;
    m.userData.setP = pr => { const q = Math.round(clamp01(pr) * 60); if (q === last) return; last = q; m.visible = q > 0;
      const cv = m.material.map && m.material.map.image; if (cv && cv.getContext) { draw(cv.getContext('2d'), cv.width, cv.height, q / 60); m.material.map.needsUpdate = true; } };
    m.userData.setP(0); return m;
  }

  // a flat goods crate: wooden body, two slats, two edge strips, three flat square packages (each with a small darker label) standing in it
  function mkCrate(cw, ch, psz) {
    const g = new THREE.Group(), bodies = [], pk = [];
    const add = (m, x, y, z, arr) => { m.position.set(x, y, z); g.add(m); if (arr) arr.push(m); return m; };
    add(box(cw, ch, .1, 0xb07a4a), 0, 0, 0, bodies);
    for (const sy of [-.22, .22]) add(box(cw - .08, ch * .09, .03, 0x7a4a26), 0, sy * ch, .065);
    for (const sx of [-1, 1]) add(box(.05, ch, .04, 0x7a4a26), sx * (cw / 2 - .03), 0, .06);
    const cols = [0xf4ecd4, 0xf2c08a, 0xbfe3c8], xs = [-cw * .3, 0, cw * .3];
    cols.forEach((c, i) => { add(box(psz, psz, .06, c), xs[i], ch / 2 + psz / 2 - .03, .0, pk); add(box(psz * .5, psz * .2, .02, 0x7a5a3a), xs[i], ch / 2 + psz / 2 - .03 - psz * .1, .04); });
    const base = [...bodies, ...pk].map(m => m.material.color.clone());
    const all = [...bodies, ...pk];
    return { g, all, pk, xs, top: ch / 2 + psz - .03, tintGrey(v) { all.forEach((m, i) => m.material.color.copy(base[i]).lerp(GREYT, clamp01(v))); },
      tintShine(v) { pk.forEach((m, i) => { const bi = bodies.length + i; m.material.color.copy(base[bi]).lerp(SHINEC, clamp01(v) * .7); }); } };
  }

  // a flat shop wall icon: a counter front, a plain ONE-COLOUR awning and a goods crate in the middle; no people
  function shopIcon(Wd, x, y, col, k) {
    const ic = icon(Wd, x, y, 2.0 * k, 1.5 * k), q = new THREE.Group(); q.scale.setScalar(k); ic.p.add(q);
    const aw = poly([[-.92, .72], [.92, .72], [1.0, .4], [-1.0, .4]], .08, col); aw.position.z = .0; q.add(aw);
    const cf = box(1.7, .55, .1, 0x8a5a33); cf.position.set(0, -.5, 0); q.add(cf);
    const ct = box(1.8, .1, .16, 0xb07a4a); ct.position.set(0, -.2, .02); q.add(ct);
    const cr = mkCrate(.95, .24, .22); cr.g.position.set(0, -.04, .03); q.add(cr.g);
    const sparks = Array.from({ length: 4 }, () => { const d = poly([[0, .08], [.05, 0], [0, -.08], [-.05, 0]], .03, 0xffe58a); d.position.z = .12; q.add(d); return d; });
    return { g: ic.g, p: ic.p, crate: cr, set(t, o) { o = o || {};
      cr.tintGrey(o.grey || 0); cr.tintShine(o.shine || 0); cr.g.position.y = -.04 + (o.bob || 0) * .012 * Math.sin(t * 3);
      const sh = o.shine || 0; sparks.forEach((d, i) => { const a = t * 1.6 + i * PI / 2; d.visible = sh > .15;
        d.position.set(cr.xs[i % 3] * .9 + .1 * Math.cos(a), .2 + .16 * Math.sin(a), .12); d.scale.setScalar(Math.max(.001, sh) * (.7 + .3 * Math.sin(t * 6 + i))); d.rotation.z = t * 2; }); } };
  }

  // the big goods-crate plate: crate + packages, plaque "חפצים" above, a dark scribble that draws itself over the crate, a gold rim when clean
  function cratePlate(Wd, x, y) {
    const ic = icon(Wd, x, y, 2.5, 1.7), q = new THREE.Group(); q.position.y = -.02; ic.p.add(q);
    const pq = plaque(1.3, .4, 'חפצים', 0x2f6fd6, '#ffffff'); pq.position.set(0, .5, .04); q.add(pq);
    const cr = mkCrate(1.5, .6, .3); cr.g.position.set(0, -.43, .02); q.add(cr.g);
    const sc = zig(1.6, .95, .2, 9, 2); sc.position.set(0, -.25, .13); q.add(sc);
    const rim = new THREE.Group(); q.add(rim); rim.visible = false;
    [[1.9, .07, 0, .28], [1.9, .07, 0, -.83]].forEach(([w, h, px, py]) => { const b = box(w, h, .05, GOLDM); b.position.set(px, py, .03); rim.add(b); });
    for (const sx of [-.95, .95]) { const b = box(.07, 1.14, .05, GOLDM); b.position.set(sx, -.275, .03); rim.add(b); }
    return { g: ic.g, p: ic.p, sc, set(t, o) { o = o || {}; sc.userData.setP(o.scr || 0);
      cr.tintGrey(o.grey || 0); cr.tintShine(o.shine || 0);
      rim.visible = (o.rim || 0) > .02; rim.scale.setScalar(.9 + .1 * clamp01(o.rim || 0) + .01 * Math.sin(t * 4)); pq.scale.setScalar(1 + .03 * Math.sin(t * 3)); } };
  }

  // the plate "חברו" (right) + a grey "דיבה" plaque that slides in beside it
  function pairPlate(Wd, x, y) {
    const ic = icon(Wd, x, y, 4.4, .6), q = new THREE.Group(); ic.p.add(q);
    const fr = plaque(1.5, .46, 'חברו', BLUE, '#ffffff'); fr.position.set(.95, 0, .04); q.add(fr);
    const dz = plaque(1.5, .46, 'דיבה', 0x6a6a74, '#ffffff'); dz.position.set(-2.4, 0, .04); dz.visible = false; q.add(dz);
    return { g: ic.g, p: ic.p, set(t, T0) { const u = sm(P(T0, T0 + 1.4, t)); dz.visible = u > .02; dz.position.x = mix(-2.5, -.95, u);
      dz.scale.setScalar(1 + (u > .98 ? .03 * Math.sin(t * 4) : 0)); fr.scale.setScalar(1 + .03 * Math.sin(t * 3)); } };
  }

  // a flat speech-bubble icon with a zigzag (slides from one shop to the other)
  function bubbleIcon(Wd) {
    const g = new THREE.Group(); g.position.z = -2.7; Wd.add(g);
    const q = new THREE.Group(); q.scale.setScalar(.62); g.add(q);
    const slab = (p, d, col, z) => { const m = new THREE.Mesh(new THREE.ExtrudeGeometry(bubbleShape(p), { depth: d, bevelEnabled: false }), matOf(col)); m.position.z = z; q.add(m); };
    slab(.05, .05, DARK, -.04); slab(0, .06, 0xe6f2ff, .0);
    const z = zig(.9, .5, .2, 9, 1); z.position.set(0, .12, .08); q.add(z); z.userData.setP(1);
    g.visible = false;
    return { g, set(x, y, vis) { g.position.set(x, y, -2.7); g.visible = vis; } };
  }

  // a flat bar meter on a wall plate with a plaque "קנאה"; the bar fills (right to left) in dark green
  function meterPlate(Wd, x, y) {
    const ic = icon(Wd, x, y, 3.4, .6), q = new THREE.Group(); ic.p.add(q);
    const pq = plaque(.9, .42, 'קנאה', 0x5a6a86, '#ffffff'); pq.position.set(1.25, 0, .04); q.add(pq);
    const tr = box(2.2, .22, .04, 0xd8d0b8); tr.position.set(-.4, 0, .02); q.add(tr);
    const fill = box(2.2, .16, .05, 0x1f6a2a); fill.position.set(-.4, 0, .05); q.add(fill);
    for (let i = 1; i < 5; i++) { const tk = box(.03, .3, .03, DKG); tk.position.set(.7 - i * .44, 0, .06); q.add(tk); }
    return { g: ic.g, p: ic.p, set(t, u) { const v = Math.max(.001, u); fill.scale.x = v; fill.position.x = .7 - 1.1 * v; fill.visible = u > .01; pq.scale.setScalar(1 + .04 * Math.sin(t * 3)); } };
  }

  // a flat open-book plate "תורה": two pages with text lines, spine, a flipping page, a glow behind; two plaques slide out from behind it
  const BKPX = -3.5;
  function bookPlate(Wd, x, y, title, tA, tB) {
    const ic = icon(Wd, x, y, 3.8, 1.8), q = new THREE.Group(); ic.p.add(q);
    const glow = box(2.2, 1.3, .02, LITW); glow.position.set(0, .05, -.06); glow.visible = false; q.add(glow);
    const cov = box(1.9, 1.08, .05, 0x7a3a1a); cov.position.set(0, 0, -.02); q.add(cov);
    for (const sx of [-1, 1]) { const pg = box(.8, .92, .04, 0xfffdf4); pg.position.set(sx * .42, 0, .03); q.add(pg);
      for (let i = 0; i < 6; i++) { const ln = box(.52 - (i === 5 ? .2 : 0), .04, .02, DKG); ln.position.set(sx * .42 + (i === 5 ? sx * -.1 : 0), .33 - i * .13, .06); q.add(ln); } }
    const sp = box(.05, .95, .06, 0x5a2a10); sp.position.set(0, 0, .04); q.add(sp);
    const flip = new THREE.Group(); q.add(flip);
    const fpg = box(.78, .9, .02, 0xf0ead8); fpg.position.set(.4, 0, .09); flip.add(fpg);
    const ttl = plaque(1.05, .34, title, 0x5a3a1c, '#ffffff'); ttl.position.set(0, .8, .03); q.add(ttl);
    const nz = plaque(1.05, .42, tA, DKRED, '#ffffff'), tz = plaque(1.05, .42, tB, DKRED, '#ffffff');
    nz.position.set(0, 0, -.05); tz.position.set(0, 0, -.05); q.add(nz); q.add(tz);
    return { g: ic.g, p: ic.p, set(t, lit, sA, sB) {
      glow.visible = lit > .02; glow.scale.setScalar(.94 + .06 * lit + .02 * Math.sin(t * 5)); ttl.scale.setScalar(1 + .05 * lit * Math.sin(t * 3));
      const fa = (t * .5) % 1.4, fp = sm(clamp01(fa / .5)); flip.scale.x = Math.cos(fp * PI); fpg.visible = fa < .5; flip.scale.x = Math.abs(flip.scale.x) < .02 ? .02 : flip.scale.x;
      nz.position.set(mix(0, 1.3, sm(sA)), 0, mix(-.05, .06, sm(sA))); nz.visible = sA > .01;
      tz.position.set(mix(0, -1.3, sm(sB)), 0, mix(-.05, .06, sm(sB))); tz.visible = sB > .01; } };
  }

  // a warm glow ring behind the speech bubble
  function bubbleGlow(S) {
    const m = new THREE.Mesh(new THREE.ExtrudeGeometry(bubbleShape(.16), { depth: .02, bevelEnabled: false }), matOf(LITW));
    m.position.z = -.14; m.visible = false; S.bu.g.add(m);
    return { set(a) { m.visible = a > .02; m.scale.setScalar(.96 + .06 * a); } };
  }

  // like cover(), but the 3rd shot is a medium crane instead of a close-up (crowded frames: tags have more free room)
  const coverB = (cx, cy, sd, durs, pt) => cuts([
    [durs[0], WIDE(cx, cy, durs[0], sd)],
    [durs[1], MED(cx - .15, cy + .05, durs[1], sd + 1, pt)],
    [durs[2], CRN(cx, cy, durs[2], sd + 3)],
    [durs[3], WIDE(cx + .15, cy, durs[3], sd + 4)]]);

  // ================================================================ HOOK (14 s)
  function hook(dur) {
    const Wd = mkWorld({}); const S = stage(Wd);
    const cp = cratePlate(Wd, CRX, CRY);
    const qq = tag(Wd, .8, .8, '?', ...TAG_GOLD);
    Wd.noQ = true; Wd.center = [0, 1.7]; Wd.fixed = [cp.g];
    Wd.mustSee = [{ g: cp.g, name: 'goods crate plate', from: 4.2, to: 13.9, minW: .1 }];
    Wd.on(t => {
      cp.set(t, { shine: .3 + .3 * Math.sin(t * 2) }); cp.g.visible = t > 3.0; cp.g.scale.setScalar(Math.max(.001, popE(P(3.0, 3.8, t))));
      S.bu.set(BUB, 1 + .04 * Math.sin(t * 5)); S.bu.g.rotation.z = Math.sin(t * 5) * .05;
      S.bu.f.set(t, { smile: -.1, talk: talkAmt(t, 15), look: [1, .3] });
      S.fr.f.set(t, { smile: -.1, talk: talkAmt(t, 4) * .2, look: [1, .3] });
      qq.set([-.2, 2.3 + .05 * Math.sin(t * 1.7), .2], popE(P(5.0, 5.8, t)));
    });
    Wd.cam = cuts([
      [4, HH(pullOut([BUB[0] + .45, 1.45 + LIFT, BUB[2] + .1], { dur: 4, dist0: 3.4, dist1: 5.4, h0: .08, h1: .6, a0: 3, a1: -3, fov0: 36, fov1: 42 }), 51)],
      [3.5, HH(truck([.6, 1.8, 0], { dur: 3.5, dist0: 6.5, dist1: 6.2, h0: 1.7, h1: 1.9, a0: -4, a1: 4, fov0: 44, fov1: 44 }), 52)],
      [3.5, HH(insert([.6, 1.85, 0], { dur: 3.5, dist0: 6.3, dist1: 6.0, h0: 1.4, h1: 1.5, a0: 4, a1: -4, fov0: 44, fov1: 44 }), 53)],
      [3, HH(crane([.6, 1.8, 0], { dur: 3, dist0: 6.5, dist1: 6.2, h0: 1.0, h1: 2.0, a0: 4, a1: -4, fov0: 44, fov1: 43 }), 54)]]);
    return Wd;
  }

  // ================================================================ BEAT 1 (14): plaque "חברו" in the middle; the scribble grows on the bubble; a grey plaque "דיבה" slides in beside it; tags "דיבה" "חברו"
  function beat1(dur) {
    const Wd = mkWorld({}); const S = stage(Wd);
    const pp = pairPlate(Wd, 0, 2.0), sb = bubbleScribble(S);
    const tA = tag(Wd, 1.2, .4, 'דיבה', ...TAG_NEU), tB = tag(Wd, 1.3, .4, 'חברו', ...TAG_NEU);
    Wd.mustSee = [{ g: pp.g, name: 'friend + dibah plaques', from: .8, to: 13.9, minW: .14 }];
    Wd.center = [0, 1.7]; Wd.fixed = [pp.g, sb];
    Wd.on(t => {
      pp.set(t, 2.2); sb.userData.setP(P(1.2, 5, t));
      tA.set([.9, 2.6, .2], popE(P(1.8, 2.5, t)));
      tB.set([-.7, 2.6, .2], popE(P(2.6, 3.3, t)));
      S.fr.f.set(t, { smile: 0, talk: 0, look: [mix(1, -1, sm(P(1, 6, t))), .3] });
      S.bu.set(BUB, 1); S.bu.g.rotation.y = .15;
      S.bu.f.set(t, { smile: 0, talk: talkAmt(t, 15) * .9, look: [mix(1, -1, sm(P(1, 6, t))), .3] });
    });
    Wd.cam = cover(0, 1.9, 31, D14, 2.2);
    return Wd;
  }

  // ================================================================ BEAT 2 (14, bad): the big goods-crate plate "חפצים"; a dark scribble is drawn on the crate; red cross; tags "גם" "חפצים"
  function beat2(dur) {
    const Wd = mkWorld({}); const S = stage(Wd);
    const cp = cratePlate(Wd, CRX, CRY), sb = bubbleScribble(S);
    const ck = mark3d(Wd, 'cross', .6), sk = shock(Wd, 0xff7a7a);
    const tA = tag(Wd, 1.0, .4, 'גם', ...TAG_BAD), tB = tag(Wd, 1.5, .4, 'חפצים', ...TAG_BAD);
    Wd.mustSee = [{ g: cp.g, name: 'goods crate plate', from: .8, to: 13.9, minW: .12 }];
    Wd.center = [.9, 1.7]; Wd.fixed = [cp.g, sb];
    Wd.on(t => {
      cp.set(t, { scr: P(.8, 4.2, t) }); sb.userData.setP(1);
      const cr = markSet(Wd, ck, [1.8, 2.3, .5], popE(P(2.6, 3.3, t)) * .9, wobble(t, 3.7));
      sk.set([cr.p[0], cr.p[1], cr.p[2] - .2], P(2.6, 3.3, t), 1.4);
      tA.set([.7, 2.6, .2], popE(P(1.6, 2.3, t)));
      tB.set([-.7, 2.6, .2], popE(P(2.4, 3.1, t)));
      const sur = sm(P(2.6, 3.2, t)) * (1 - sm(P(8, 9, t)));
      S.fr.f.set(t, { smile: -.6, talk: 0, surprise: sur, look: [1, .2] });
      S.bu.set(BUB, 1); S.bu.g.rotation.y = -.05;
      S.bu.f.set(t, { smile: -.5, talk: talkAmt(t, 15), surprise: .6 * sur, look: [1, .2] });
    });
    Wd.cam = cover(.9, 1.95, 41, D14, 2.8);
    return Wd;
  }

  // ================================================================ BEAT 3 (14): two shops; a flat bubble icon with a zigzag slides from the right shop and stops before the left shop's crate, which turns greyer; tags "חנווני" "אחר"
  function beat3(dur) {
    const Wd = mkWorld({}); const S = stage(Wd);
    const sR = shopIcon(Wd, SHR, SHY, BLUE, 1), sL = shopIcon(Wd, -SHR, SHY, GREEN, 1), bi = bubbleIcon(Wd), sb = bubbleScribble(S);
    const tA = tag(Wd, .8, .28, 'חנווני', ...TAG_NEU), tB = tag(Wd, .56, .28, 'אחר', ...TAG_NEU);
    Wd.mustSee = [
      { g: sR.g, name: 'right shop', from: .8, to: 13.9, minW: .1 },
      { g: sL.g, name: 'left shop', from: .8, to: 13.9, minW: .1 }];
    Wd.center = [0, 1.7]; Wd.fixed = [sR.g, sL.g, sb, bi.g];
    Wd.on(t => {
      const u = sm(P(1.6, 7, t));
      bi.set(mix(2.0, -1.7, u), 2.45 + .05 * Math.sin(t * 3), t > 1.4);
      sR.set(t, { bob: 1 }); sL.set(t, { grey: sm(P(6.4, 9, t)) });
      sb.userData.setP(1);
      tA.set([1.2, 2.3, .2], popE(P(1.8, 2.5, t)));
      tB.set([-1.2, 2.3, .2], popE(P(2.6, 3.3, t)));
      S.fr.f.set(t, { smile: -.1, talk: 0, look: [mix(1, -1, u), .3] });
      S.bu.set(BUB, 1); S.bu.g.rotation.y = .1;
      S.bu.f.set(t, { smile: -.2, talk: talkAmt(t, 15) * .9, look: [mix(1, -1, u), .3] });
    });
    Wd.cam = coverB(0, 1.9, 51, D14, 2.6);
    return Wd;
  }

  // ================================================================ BEAT 4 (16): right shop + a bar meter with plaque "קנאה" that fills dark green; the left shop's packages shine; tags "מפני" "הקנאה"
  function beat4(dur) {
    const Wd = mkWorld({}); const S = stage(Wd);
    const sR = shopIcon(Wd, SHR, SHY, BLUE, 1), sL = shopIcon(Wd, -SHR, SHY, GREEN, 1), mt = meterPlate(Wd, .35, 2.0), sb = bubbleScribble(S);
    const tA = tag(Wd, 1.1, .4, 'מפני', ...TAG_NEU), tB = tag(Wd, 1.5, .4, 'הקנאה', ...TAG_NEU);
    Wd.mustSee = [
      { g: mt.g, name: 'envy meter', from: .8, to: 15.9, minW: .14 },
      { g: sR.g, name: 'right shop', from: .8, to: 15.9, minW: .1 }];
    Wd.center = [.2, 1.7]; Wd.fixed = [sR.g, sL.g, mt.g, sb];
    Wd.on(t => {
      const u = sm(P(1.2, 9, t));
      mt.set(t, u); sR.set(t, { bob: 1 }); sL.set(t, { shine: sm(P(5, 8, t)) });
      sb.userData.setP(1);
      tA.set([.9, 2.75, .2], popE(P(1.4, 2.1, t)));
      tB.set([-.7, 2.75, .2], popE(P(2.2, 2.9, t)));
      S.fr.f.set(t, { smile: -.2, talk: 0, look: [1, .2] });
      S.bu.set(BUB, 1); S.bu.g.rotation.y = .1;
      S.bu.f.set(t, { smile: -.3, talk: talkAmt(t, 15), look: [1, .2] });
    });
    Wd.cam = cover(.2, 1.9, 61, D16, 4.0);
    return Wd;
  }

  // ================================================================ BEAT 5 (14, bad): the open-book plate "תורה" lights; plaques "לשון" and "הרע" slide out beside it; red cross beside the crate plate; tags "מן" "התורה"
  function beat5(dur) {
    const Wd = mkWorld({}); const S = stage(Wd);
    const bp = bookPlate(Wd, BKPX, 1.35, 'תורה', 'לשון', 'הרע'), cp = cratePlate(Wd, 2.7, CRY), sb = bubbleScribble(S);
    const ck = mark3d(Wd, 'cross', .6), sk = shock(Wd, 0xff7a7a);
    const tA = tag(Wd, .8, .34, 'מן', ...TAG_BAD), tB = tag(Wd, 1.2, .34, 'התורה', ...TAG_BAD);
    Wd.mustSee = [{ g: bp.g, name: 'book plate', from: .8, to: 13.9, minW: .12 }];
    Wd.center = [-1.0, 1.7]; Wd.fixed = [bp.g, cp.g, sb];
    Wd.on(t => {
      bp.set(t, sm(P(.6, 1.6, t)), P(1.6, 2.6, t), P(2.4, 3.4, t));
      cp.set(t, { scr: 1 }); sb.userData.setP(1);
      const cr = markSet(Wd, ck, [2.6, 2.3, .5], popE(P(2.6, 3.3, t)) * .9, wobble(t, 3.7));
      sk.set([cr.p[0], cr.p[1], cr.p[2] - .2], P(2.6, 3.3, t), 1.4);
      tA.set([1.2, 2.75, .2], popE(P(1.8, 2.5, t)));
      tB.set([.1, 2.75, .2], popE(P(2.6, 3.3, t)));
      const sur = sm(P(2.6, 3.2, t)) * (1 - sm(P(8, 9, t)));
      S.fr.f.set(t, { smile: -.4, talk: 0, surprise: sur, look: [-1, .2] });
      S.bu.set(BUB, 1); S.bu.g.rotation.y = .15;
      S.bu.f.set(t, { smile: -.4, talk: talkAmt(t, 15), surprise: .6 * sur, look: [-1, .2] });
    });
    Wd.cam = coverB(-1.0, 1.9, 71, D14, 2.6);
    return Wd;
  }

  // ================================================================ BEAT 6 (14, good): the scribble on the bubble shrinks and fades; the crate plate turns clean with a gold rim; green check; tags "שומרים" "הלשון"
  function beat6(dur) {
    const Wd = mkWorld({}); const S = stage(Wd);
    const cp = cratePlate(Wd, CRX, CRY), sb = bubbleScribble(S);
    const ck = mark3d(Wd, 'check', .6), sk = shock(Wd, 0x7aff9a);
    const tA = tag(Wd, 1.5, .4, 'שומרים', ...TAG_GREEN), tB = tag(Wd, 1.5, .4, 'הלשון', ...TAG_GREEN);
    Wd.mustSee = [{ g: cp.g, name: 'goods crate plate', from: .8, to: 13.9, minW: .12 }];
    Wd.center = [.9, 1.7]; Wd.fixed = [cp.g, sb];
    Wd.on(t => {
      const k = 1 - sm(P(1.0, 6, t));
      cp.set(t, { scr: k, rim: sm(P(4, 6, t)) });
      sb.userData.setP(1); sb.scale.setScalar(Math.max(.001, k)); sb.visible = k > .02; sb.material.opacity = k;
      const cr = markSet(Wd, ck, [1.8, 2.3, .5], popE(P(2.6, 3.3, t)) * .9, wobble(t, 3.7));
      sk.set([cr.p[0], cr.p[1], cr.p[2] - .2], P(2.6, 3.3, t), 1.4);
      tA.set([.7, 2.75, .2], popE(P(1.6, 2.3, t)));
      tB.set([-.7, 2.75, .2], popE(P(2.4, 3.1, t)));
      const rel = sm(P(2, 7, t));
      S.fr.f.set(t, { smile: mix(0, 1, rel), talk: 0, look: [1, .2] });
      S.bu.set(BUB, 1); S.bu.g.rotation.y = .1;
      S.bu.f.set(t, { smile: mix(-.2, 1, rel), talk: talkAmt(t, 15) * (1 - .5 * rel), look: [1, .2] });
    });
    Wd.cam = cover(.9, 1.95, 81, D14, 2.8);
    return Wd;
  }

  // ================================================================ ANSWER (20 s): heroes smiling, the scribble gone, the two shops small on the wall; no cross
  function answer(dur) {
    const Wd = mkWorld({}); const S = stage(Wd);
    const sR = shopIcon(Wd, 4.6, 3.3, BLUE, .8), sL = shopIcon(Wd, -4.6, 3.3, GREEN, .8), gl = bubbleGlow(S);
    Wd.center = [0, 1.6]; Wd.ansD = 6.4; Wd.fixed = [sR.g, sL.g]; S.fr.g.position.x = 3.1;
    Wd.on(t => {
      sR.set(t, { bob: .5 }); sL.set(t, { bob: .5 }); gl.set(.5 + .3 * Math.sin(t * 2));
      S.fr.f.set(t, { smile: .9, talk: 0, look: [1, 0] });
      S.bu.set([-3.05, BUB[1], BUB[2]], 1 + .015 * Math.sin(t * 2)); S.bu.g.rotation.y = .3;
      S.bu.f.set(t, { smile: .8, talk: 0, look: [1, 0] });
    });
    Wd.camAns = cuts([[20, HH(K.crane([0, 1.8, .4], { dur: 20, dist0: 7.0, dist1: 6.85, h0: 0, h1: .3, a0: 2, a1: -2, fov0: 42, fov1: 42, ease: 'out' }), 25)]]);   // 29/12: whole answer card in frame, heroes beside it
    return Wd;
  }

  return { hook, scenes: [beat1, beat2, beat3, beat4, beat5, beat6], answer };
};

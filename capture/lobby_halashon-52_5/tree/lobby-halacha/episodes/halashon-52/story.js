// halashon-52 story (26/12/2026): Chafetz Chaim LH 6:4 - when it is a mitzva to hear. Talking objects only. Storyboard: storyboards_v53.md section B. Copied from halashon-51.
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
  const TOP = .8;
  const IOFF = .3;                          // wall icons are raised so the table edge never hides their lower part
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

  // a flat plaque: coloured slab with one text plane per word, right to left
  function plaque(w, h, text, col, fg) {
    const g = new THREE.Group(); g.userData.box = 'plaque ' + text; g.add(box(w, h, .08, col));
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
  const matOf = col => box(.1, .1, .1, col).material;
  const SCR = 0x1a1a22, DKRED = 0xc0283a, GOLDM = 0xe0a92a;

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

  // ---------------------------------------------------------------- camera shots: low and nearly level (faces above the caption band, door below the top)
  const CY = 1.9, TILT = .105, FOV = 34;
  const shot = (x, d, D0, D1, a0, a1, sd, pt) => { const f = t => { const u = sm(clamp01(t / d)), D = mix(D0, D1, u), a = mix(a0, a1, u) * PI / 180;
      return { pos: [x + Math.sin(a) * D, CY, Math.cos(a) * D], look: [x, CY - TILT * D, 0], fov: FOV }; };
    return HH(pt === undefined ? f : punch(f, [pt]), sd); };
  const cover = (cx, cy, sd, durs, pt) => cuts([
    [durs[0], shot(0, durs[0], 6.0, 5.8, -5, 5, sd)],
    [durs[1], shot(-.1, durs[1], 5.55, 5.35, 5, -4, sd + 1, pt)],
    [durs[2], shot(.1, durs[2], 5.4, 5.25, -5, 4, sd + 2)],
    [durs[3], shot(0, durs[3], 5.9, 5.6, 5, -5, sd + 3)]]);
  const D14 = [3.5, 3.5, 3.5, 3.5], D16 = [4, 4, 4, 4];


  // ---------------------------------------------------------------- the two heroes: the grey speech bubble (the story, right) and the low wide red heart-box (the heart, left), side by side
  const BS = 1.3, HY = 1.42, HZ = .4, GX = 1.52, BXX = -1.5;
  const GREYBODY = 0xb4b4bc, BOXRED = 0xc8323c, EMBLEM = 0xffdede;
  function bub(Wd, x, col, seed) {
    const g = new THREE.Group(); g.position.set(x, HY, HZ); g.scale.setScalar(BS); Wd.add(g);
    const slab = (p, d, c, z) => { const m = new THREE.Mesh(new THREE.ExtrudeGeometry(bubbleShape(p), { depth: d, bevelEnabled: false }), box(.1, .1, .1, c).material); m.position.z = z; g.add(m); };
    slab(.045, .06, DARK, -.06); slab(0, .08, col, -.02);
    const f = face(Wd, { w: .78, parent: g, pos: [0, .12, .07], seed });
    return { g, f, set(s) { g.scale.setScalar(BS * Math.max(.001, s)); } };
  }
  // flat heart outline shape, centred on the origin, about w wide
  function heartShape(w) {
    const s = new THREE.Shape(), k = w / 2;
    s.moveTo(0, -.8 * k);
    s.bezierCurveTo(-.9 * k, -.25 * k, -1.15 * k, .3 * k, -.8 * k, .65 * k);
    s.bezierCurveTo(-.5 * k, .95 * k, -.1 * k, .8 * k, 0, .45 * k);
    s.bezierCurveTo(.1 * k, .8 * k, .5 * k, .95 * k, .8 * k, .65 * k);
    s.bezierCurveTo(1.15 * k, .3 * k, .9 * k, -.25 * k, 0, -.8 * k);
    return s;
  }
  function heartBox(Wd, x, seed) {
    const g = new THREE.Group(); g.position.set(x, TOP + .425, HZ); Wd.add(g);
    g.add(box(1.3, .85, .55, BOXRED));
    const em = new THREE.Mesh(new THREE.ExtrudeGeometry(heartShape(.36), { depth: .012, bevelEnabled: false }), matOf(EMBLEM)); em.position.set(0, .24, .278); g.add(em);
    const slot = box(.18, .035, .012, DARK); slot.position.set(0, .25, .3); g.add(slot);
    const f = face(Wd, { w: .68, parent: g, pos: [0, -.13, .29], seed });
    return { g, f, set(s) { g.scale.setScalar(Math.max(.001, s)); } };
  }
  // the dark zig-zag on the lower part of the bubble, behind the face layer
  function scrib(g) {
    const m = zig(.74, .26, .2, 3, 2); m.position.set(0, -.15, .064); g.add(m); return m;
  }
  function base(Wd) {
    Wd.on((t, cam) => { Wd.camObj = cam; Wd.slots = []; });   // runs before the scene callbacks: they fit labels to the live camera
    const fl = box(26, .2, 9, 0xe9d3a0); fl.position.set(0, -.1, -.5); Wd.add(fl);
    const wall = box(26, 5, .3, 0xf6e7c6); wall.position.set(0, 2.5, -3.0); Wd.add(wall); Wd.wallMat = wall.material;
    const sk = box(26, .3, .1, 0xd9c08a); sk.position.set(0, .15, -2.8); Wd.add(sk);
    const pk = box(9, .16, .08, 0x9a6a3a); pk.position.set(0, 3.95, -2.8); Wd.add(pk);
    const tb = box(17, .18, 3.0, 0xb07a4a); tb.position.set(-.1, TOP - .09, 0); Wd.add(tb);   // a low counter the heroes stand on
    for (const lx of [-7.9, 7.9]) for (const lz of [-1.3, 1.3]) { const l = box(.2, TOP - .18, .2, 0x8a5a33); l.position.set(lx, (TOP - .18) / 2, lz); Wd.add(l); }
  }
  function stage(Wd) {
    base(Wd);
    const gr = bub(Wd, GX, GREYBODY, 81), bx = heartBox(Wd, BXX, 71);
    gr.g.rotation.y = -.1; bx.g.rotation.y = .1;
    Wd.heroes = [gr.g, bx.g]; Wd.occ = [gr.g, bx.g]; Wd.mustSee = [];
    return { gr, bx };
  }

  function heartPlane(w, h) {
    const draw = (c, W, H, pr, col) => {
      const path = () => { c.beginPath(); c.moveTo(.5 * W, .93 * H);
        c.bezierCurveTo(.08 * W, .66 * H, .01 * W, .40 * H, .08 * W, .22 * H); c.bezierCurveTo(.18 * W, .02 * H, .42 * W, .03 * H, .5 * W, .24 * H);
        c.bezierCurveTo(.58 * W, .03 * H, .82 * W, .02 * H, .92 * W, .22 * H); c.bezierCurveTo(.99 * W, .40 * H, .92 * W, .66 * H, .5 * W, .93 * H); c.closePath(); };
      c.clearRect(0, 0, W, H); path(); c.fillStyle = col; c.fill();
      if (pr > 0) { c.save(); path(); c.clip(); c.fillStyle = '#4a4a52'; c.fillRect(W * (1 - pr), 0, W * pr, H); c.restore(); }
      path(); c.lineJoin = 'round'; c.lineWidth = H * .07; c.strokeStyle = '#8a1420'; c.stroke();
    };
    const m = texPlane(w, h, (c, W, H) => draw(c, W, H, 0, '#ffffff'), { cw: 512, ro: 2 });
    let last = '';
    m.userData.set = (pr, col) => { const q = Math.round(clamp01(pr) * 60), key = q + col; if (key === last) return; last = key;
      const cv = m.material.map && m.material.map.image; if (cv && cv.getContext) { draw(cv.getContext('2d'), cv.width, cv.height, q / 60, col); m.material.map.needsUpdate = true; } };
    return m;
  }
  // a small flat speech-bubble icon (outline + fill), used on the wall plates
  function flatBubble(fill, k) {
    const g = new THREE.Group();
    const slab = (p, d, c, z) => { const m = new THREE.Mesh(new THREE.ExtrudeGeometry(bubbleShape(p), { depth: d, bevelEnabled: false }), matOf(c)); m.position.z = z; g.add(m); };
    slab(.06, .02, DARK, 0); slab(0, .03, fill, .005); g.userData.box = 'bubbleicon'; g.scale.set(k, k, 1); return g;
  }


  // ---------------------------------------------------------------- the flat receiver dish: a crescent bowl with a short feed rod, sitting directly on a wide low flat base (no neck); angle 0 = open to the right (toward the arcs), PI = turned away
  function dishIcon() {
    const g = new THREE.Group(), R = .46;
    const base = box(.7, .14, .04, DKG); base.position.set(0, -.44, .02); g.add(base);
    const head = new THREE.Group(); head.position.set(0, .08, .04); g.add(head);
    const s = new THREE.Shape(); s.moveTo(0, R); s.absarc(0, 0, R, PI / 2, 3 * PI / 2, false); s.quadraticCurveTo(-R * .9, 0, 0, R);
    const bowl = new THREE.Mesh(new THREE.ExtrudeGeometry(s, { depth: .04, bevelEnabled: false }), matOf(0x5f7ea8)); bowl.position.set(0, 0, 0); head.add(bowl);
    const rod = box(.4, .045, .02, DARK); rod.position.set(-.24, 0, .05); head.add(rod);
    const tip = box(.11, .11, .03, DARK); tip.position.set(-.02, 0, .06); head.add(tip);
    return { g, head };
  }
  // three flat sound arcs (convex toward the left, the way they travel)
  const ARC_DIM = new THREE.Color(0xc4bfb2), ARC_LIT = new THREE.Color(0x4c5670);
  function arcSet() {
    const g = new THREE.Group(), mat = matOf(0x8d8d96).clone(), list = [];
    for (let i = 0; i < 3; i++) { const m = new THREE.Mesh(new THREE.RingGeometry(.21, .27, 24, 1, PI - .8, 1.6), mat); g.add(m); list.push(m); }
    return { g, set(t, x0, x1, go, lit) {   // arcs loop from x0 to x1 (leftward); go 0..1 = how far the first wave got
      g.visible = go > .01; mat.color.copy(ARC_DIM).lerp(ARC_LIT, clamp01(lit));
      list.forEach((m, i) => { const u = (t * .45 + i / 3) % 1; m.position.set(mix(x0, x1, u * go) + .24, 0, 0); m.scale.setScalar(.75 + .45 * Math.sin(u * PI)); }); } };
  }

  // ---------------------------------------------------------------- KEY DIAGRAM: right = the story bubble with a zig-zag, middle = a gate of red/white blocks, left = the receiver dish, further left the heart outline
  const noShadow = m => { m.g.traverse(o => { o.castShadow = false; }); return m; };   // the cross shadow on the wall read as a finger (23/12)
  const AMBER = 0xe0962a, AMBER0 = new THREE.Color(0xb9b2a2), AMBER1 = new THREE.Color(AMBER);
  const GRN0 = new THREE.Color(0x9aab9c), GRN1 = new THREE.Color(0x2f8a3e), GR0 = new THREE.Color(0xb4b4bc), GR1 = new THREE.Color(0x5e5e68);
  const HX = -2.35, DX = -1.25, GTX = 0, SX = 1.5;
  const DW = 1.15, DH = 1.25, DYC = -.2;          // the door: width, height, centre (diagram units)
  const A0 = 1.02, AGATE = .7, ADISH = -1.0;      // arcs: start by the bubble icon, stop at the closed door, or inside the dish
  const DY = 1.95;                                // the wall diagrams: icon y (+IOFF)
  const WZ = -2.55;                               // marks stand just in front of the wall plates, beside the thing they judge

  // a part of the diagram: its own wall-coloured measuring plate, then the parts
  function part(Wd, parent, x, y, w, h) {
    const g = new THREE.Group(); g.position.set(x, y, 0); parent.add(g);
    if (w) board(Wd, w, h, [0, 0, .004], '#f6e7c6', false, g);
    return g;
  }
  // a flat sliding door: dark-brown frame, a red-brown panel that rises into the lintel, a bright opening behind it, a word plaque under it
  function doorIcon(parent, ajar) {   // ajar: open = the leaf stands at the right jamb, warm light inside and on the plate below
    const d = new THREE.Group(); d.userData.box = 'door'; d.position.z = .03; parent.add(d);
    const FR = 0x4a2712, IW = DW - .2, IH = DH - .2;
    const slab = (w, h, x, y, z, col, to, dp) => { const m = box(w, h, dp || .02, col); m.position.set(x, y, z); to.add(m); return m; };
    const light = slab(IW, IH, 0, 0, .0, 0xc8f53a, d);
    let spill = null, edge = null;
    if (ajar) {
      const flat = c => new THREE.MeshBasicMaterial({ color: c, side: THREE.DoubleSide });
      light.material = flat(0xfff0ae);
      spill = new THREE.Group(); d.add(spill);
      const y0 = -DH / 2, y1 = y0 - .5, sh = new THREE.Shape();   // the light trapezoid falling out of the doorway
      sh.moveTo(-IW / 2, y0); sh.lineTo(IW * .16, y0); sh.lineTo(IW * .3, y1); sh.lineTo(-IW * .8, y1); sh.closePath();
      const tr = new THREE.Mesh(new THREE.ShapeGeometry(sh), flat(0xffd85a)); tr.position.z = .0; spill.add(tr);
      slab(DW + .34, .035, 0, y0 - .005, .12, 0x4a2712, spill);    // the floor line
    }
    for (const sx of [-1, 1]) slab(.1, DH, sx * (DW - .1) / 2, 0, .06, FR, d, .08);
    slab(DW, .1, 0, (DH - .1) / 2, .07, FR, d, .09); slab(DW, .1, 0, -(DH - .1) / 2, .07, FR, d, .09);
    const pn = new THREE.Group(); pn.position.y = IH / 2; d.add(pn);        // hangs from the lintel, so scale.y slides it up into it
    slab(IW, IH, 0, -IH / 2, .035, 0x9c3f28, pn);
    for (const yy of [-.27, -.74]) { slab(IW * .74, IH * .34, 0, IH * yy, .055, 0x5e2014, pn); slab(IW * .62, IH * .24, 0, IH * yy, .07, 0xb0523a, pn); }
    const bolt = new THREE.Group(); bolt.position.set(-IW * .28, -IH * .505, .09); pn.add(bolt);
    slab(.3, .08, 0, 0, 0, GOLDM, bolt); slab(.07, .13, .06, 0, .02, 0xb07c14, bolt);
    const shut = plaque(.85, .4, 'סגור', 0x8e4a4a, '#ffffff'), open = plaque(.85, .4, 'פתוח', 0x2f8a3e, '#ffffff');
    for (const p of [shut, open]) { p.position.set(0, -DH / 2 - .25, .06); }   // the door words are not shown in this episode
    return { set(t, op) {
      const c = clamp01(op); pn.visible = c < .97; pn.scale.y = Math.max(.03, 1 - c);
      light.visible = true;
      if (ajar) {   // the leaf swings to the right jamb: about a third of its width, full height
        const w = 1 - .66 * c; pn.visible = true; pn.scale.set(w, 1, 1); pn.position.x = IW * (1 - w) / 2; spill.visible = false;
      }
      shut.visible = c < .5; open.visible = c >= .5;
      const pulse = 1 + .04 * Math.sin(t * 4); shut.scale.setScalar(pulse); open.scale.setScalar(pulse);
      bolt.position.x = -IW * .28 + .025 * Math.sin(t * 3);
    } };
  }
  // the shared wall plate: returns its group and the inner group q whose origin is (x, y + IOFF) on the wall
  function wallq(Wd, x, y) {
    const ic = icon(Wd, x - .36, y + .12, 4.8, .62), q = new THREE.Group(); q.position.set(.36, -.12, 0); ic.p.add(q);
    return { g: ic.g, q };
  }
  // a word plaque on its own measuring plate, placed inside a diagram
  function wordPart(Wd, parent, x, y, pw, ph, w, h, text, col, fg) {
    const g = part(Wd, parent, x, y, pw, ph), pq = plaque(w, h, text, col, fg || '#ffffff'); pq.position.z = .08; g.add(pq);
    return { g, pq };
  }
  const _w = new THREE.Vector3();
  // a mark takes its position from the group of the thing it judges
  function markAt(t, ck, sk, target, dx, dy, t0, size, front) {
    target.updateWorldMatrix(true, false); target.getWorldPosition(_w);
    const p = [_w.x + dx, _w.y + dy, WZ + (front || 0)];   // front: stands before the passing arcs
    ck.set(p, popE(P(t0, t0 + .7, t)) * (size || .95), wobble(t, t0 + 1.1));
    sk.set([p[0], p[1], p[2] - .1], P(t0, t0 + .7, t), 1.2);
  }
  // the parts of the story diagram
  function doorPart(Wd, q) {
    const g = part(Wd, q, GTX, DYC); board(Wd, DW, DH, [0, 0, .004], '#f6e7c6', false, g);
    const d = doorIcon(g, true); g.position.y = -.05; g.scale.set(1, .8, 1); return { g, set: d.set };   // a little shorter, above the tags
  }
  function heartPart(Wd, q) {
    const g = part(Wd, q, HX, .2), h = heartPlane(.62, .52); g.position.z = .06; g.add(h);
    g.userData.box = 'heart'; return { g, set(t, col) { h.userData.set(0, col || '#ffffff'); g.scale.setScalar(1 + .035 * Math.sin(t * 3.4)); } };
  }
  function arcsIn(q, y) { const a = arcSet(); a.g.userData.box = 'arcs'; a.g.position.set(0, y, .2); q.add(a.g); return a; }

  // two tags as ONE screen group between the heroes: the first word on top, the second under it (fixed reading order)
  const TW = .30, TH = .16, TY = [-.062, -.26];
  function tagPair(Wd, a, b, pal, bx) {
    const gs = [a, b].map(word => { const g = new THREE.Group(); const m = texPlane(TW * 16 / 9, TH, mkDraw(word, ...pal), { cw: 512, ro: 9 }); g.add(m); g.visible = false; g.userData.name = 'tag ' + word; g.userData.box = 'tag ' + word; Wd.add(g); return g; });
    return { set(sa, sb) {
      const cam = Wd.camObj; if (!cam) return;
      const tn = Math.tan(cam.fov * PI / 360), dd = 3.2;
      [sa, sb].forEach((v, i) => { const g = gs[i]; g.visible = v > .01; if (!g.visible) return;
        _v.set((bx || 0) * dd * tn * (cam.aspect || 16 / 9), TY[i] * dd * tn, -dd).applyQuaternion(cam.quaternion).add(cam.position);
        g.position.copy(_v); g.quaternion.copy(cam.quaternion); g.scale.setScalar(dd * tn * Math.min(1.06, v)); });
    } };
  }
  // the listening plaque: a flat cream plaque with one word; a gold rim lights up when the arcs arrive
  function listenPart(Wd, q, x, y) {
    const g = part(Wd, q, x, y, .96, .6); g.userData.box = 'listen';
    const rim = new THREE.Mesh(new THREE.PlaneGeometry(1.02, .66), new THREE.MeshBasicMaterial({ color: 0xffc62a, transparent: true, opacity: 0, depthWrite: false })); rim.position.z = .02; g.add(rim);
    const pq = plaque(.9, .54, 'שמיעה', 0xfff3d2, '#3a2a10'); pq.position.z = .08; g.add(pq);
    return { g, set(t, lit) { const l = clamp01(lit); rim.visible = l > .1; rim.material.opacity = l * (.85 + .15 * Math.sin(t * 4)); rim.scale.setScalar(1 + .035 * l * Math.sin(t * 4)); g.scale.setScalar(1 + .015 * Math.sin(t * 3)); } };
  }
  // calm cameras: straight ahead with a slow dolly, so the free column between the heroes stays where it is
  const calm = (sd, durs, pt) => cuts([[6.05, 5.9, -1.2, 1.2], [5.85, 5.7, 1.2, -1], [5.75, 5.65, -1, 1.2], [6.0, 5.8, 1.2, -1.2]].map(([d0, d1, a0, a1], i) =>
    [durs[i], shot(0, durs[i], d0, d1, a0, a1, sd + i, i === 1 ? pt : undefined)]));
  // one jigsaw piece (width w, height h): a round tab on the right side and a notch on the left, with a dark outline
  function jigsaw(w, h, notch, tab, col) {
    const x = w / 2, y = h / 2, s = new THREE.Shape();
    const bump = (bx, up) => { const d = up ? 1 : -1; s.lineTo(bx, -d * .135);
      s.bezierCurveTo(bx + .105, -d * .03, bx + .255, -d * .255, bx + .255, 0); s.bezierCurveTo(bx + .255, d * .255, bx + .105, d * .03, bx, d * .135); };
    s.moveTo(-x, -y); s.lineTo(x, -y); if (tab) bump(x, true); s.lineTo(x, y); s.lineTo(-x, y); if (notch) bump(-x, false); s.lineTo(-x, -y);
    const g = new THREE.Group(), m = new THREE.Mesh(new THREE.ExtrudeGeometry(s, { depth: .03, bevelEnabled: false }), matOf(col)); g.add(m);
    const pts = s.getPoints(8);
    for (let i = 1; i < pts.length; i++) { const a = pts[i - 1], b = pts[i], L = Math.hypot(b.x - a.x, b.y - a.y); if (L < .001) continue;
      const e = box(L + .012, .024, .012, DARK); e.position.set((a.x + b.x) / 2, (a.y + b.y) / 2, .036); e.rotation.z = Math.atan2(b.y - a.y, b.x - a.x); g.add(e); }
    return g;
  }

  // ================================================================ HOOK (14 s): close-up on the heart emblem, pull out to both heroes and the plate; the door is half open and moves a little; the zig-zag trembles
  function hook(dur) {
    const Wd = mkWorld({}); const S = stage(Wd);
    const W = wallq(Wd, 0, DY), door = doorPart(Wd, W.q), heart = heartPart(Wd, W.q);
    const qq = tagPair(Wd, '?', ' ', TAG_GOLD);
    heart.g.position.x = -2.5; door.g.position.x = .15;
    Wd.noQ = true; Wd.center = [0, 1.7]; Wd.fixed = [W.g];
    Wd.mustSee = [{ g: W.g, name: 'wall diagram', from: 4.2, to: 13.9, minW: .2 }, { g: door.g, name: 'half open door', from: 4.2, to: 13.9, minW: .1 }];
    Wd.on(t => {
      door.set(t, .5 + .14 * Math.sin(t * 2.2)); heart.set(t);
      S.gr.set(1 + .02 * Math.sin(t * 5)); S.gr.g.rotation.z = Math.sin(t * 5) * .035;
      S.gr.f.set(t, { smile: -.1, talk: talkAmt(t, 15), look: [-1, .2] });
      S.bx.f.set(t, { smile: -.1, talk: 0, look: [1, .3] });
      qq.set(popE(P(4.2, 4.9, t)), 0); W.g.visible = t > 3.9;
    });
    Wd.cam = cuts([
      [4, HH(pullOut([BXX + .3, 1.45 + LIFT, HZ], { dur: 4, dist0: 3.6, dist1: 5.4, h0: .1, h1: .6, a0: -3, a1: 3, fov0: 36, fov1: 42 }), 51)],
      [3.5, shot(0, 3.5, 6.0, 5.85, -1.2, 1.2, 52)],
      [3.5, shot(0, 3.5, 5.75, 5.6, 1.2, -1, 53)],
      [3, shot(0, 3, 5.95, 5.8, 1, -1, 54)]]);
    return Wd;
  }

  // ================================================================ BEAT 1 (14): the door is closed with a grey "אסור"; a gold line of light appears at its edge, it opens a little, "לפעמים" lights
  function beat1(dur) {
    const Wd = mkWorld({}); const S = stage(Wd);
    const W = wallq(Wd, 0, DY - .1), door = doorPart(Wd, W.q);
    const no = wordPart(Wd, W.q, -2.45, .2, 1.0, .44, 1.0, .44, 'אסור', 0x7a7a84);
    const yes = wordPart(Wd, W.q, .612, .12, .86, .44, .76, .44, 'לפעמים', 0x8d8d96);
    const line = new THREE.Mesh(new THREE.PlaneGeometry(.07, DH - .2), new THREE.MeshBasicMaterial({ color: 0xffc62a })); line.position.set(-(DW - .2) / 2 + .05, 0, .15); door.g.add(line);
    const tags = tagPair(Wd, 'לפעמים', 'מצווה', TAG_GOLD);
    Wd.mustSee = [{ g: door.g, name: 'door', from: .8, to: 13.9, minW: .12 }, { g: no.g, name: 'plaque asur', from: .8, to: 13.9, minW: .08 }, { g: yes.g, name: 'plaque lifamim', from: 3.8, to: 13.9, minW: .09 }];
    Wd.center = [0, 1.7]; Wd.fixed = [W.g]; door.g.position.x = -.455;
    Wd.on(t => {
      const op = sm(P(2.4, 3.8, t)) * (.55 + .05 * Math.sin(t * 2.5)), l = sm(P(1.4, 2.4, t)), lit = sm(P(3.0, 3.9, t));
      door.set(t, op);
      line.visible = l > .01; line.scale.set(1 + op * 2.2 + .25 * Math.sin(t * 6), Math.max(.01, l), 1);
      no.g.scale.setScalar(popE(P(.2, .8, t)) || .001);
      yes.g.visible = lit > .01; yes.g.scale.setScalar(Math.max(.001, sm(P(3.0, 3.9, t))) * (1 + .05 * Math.sin(t * 4)));
      tint(yes.pq.children[0], GR0, CGOLD, lit);
      tags.set(popE(P(4.2, 4.9, t)), popE(P(5.0, 5.7, t)));
      S.gr.f.set(t, { smile: .4 * lit, talk: talkAmt(t, 15), look: [-1, .2] });
      S.bx.f.set(t, { smile: .6 * lit, talk: 0, look: [.8, .5] });
    });
    Wd.cam = calm(31, D14, 3.2);
    return Wd;
  }

  // ================================================================ BEAT 2 (14, good): the door is open, the arcs reach the dish; a puzzle of 4 pieces fills, its zig-zag straightens into a clean line; "לא היה כך"; check on the puzzle
  function beat2(dur) {
    const Wd = mkWorld({}); const S = stage(Wd);
    const W = wallq(Wd, 0, DY - .1), ear = listenPart(Wd, W.q, -2.45, .2), arcs = arcsIn(W.q, .2);
    const pz = part(Wd, W.q, 0, .14, 2.12, .62); pz.position.z = .09; pz.userData.box = 'puzzle';
    const COLS = [0xf6c85f, 0xee9a5a, 0xf2b880, 0xe57d62];
    const FROM = [[0, .22], [0, -.6], [0, .22], [0, -.6]];
    const pieces = [0, 1, 2, 3].map(k => { const x = .75 - .5 * k, g = jigsaw(.5, .56, k < 3, k > 0, COLS[k]); pz.add(g);   // right to left
      return { g, x }; });
    // one thick zig-zag across all four pieces (two segments on each)
    const segs = [...Array(8)].map((_, i) => { const m = new THREE.Mesh(new THREE.BoxGeometry(1, .085, .02), new THREE.MeshBasicMaterial({ color: 0x3a1c0e })); pieces[Math.floor(i / 2)].g.add(m); m.position.z = .06; return m; });
    const DK = new THREE.Color(0x3a1c0e), LG = new THREE.Color(0x22963a);
    const pq = wordPart(Wd, W.q, -.3, -.55, 1.45, .44, 1.45, .44, 'לא היה כך', 0x2f8a3e);
    const ck = noShadow(mark3d(Wd, 'check', .6)), sk = shock(Wd, 0x8fe0a0);
    const tags = tagPair(Wd, 'שומעים', 'הכול', TAG_GREEN);
    Wd.mustSee = [{ g: pz, name: 'puzzle', from: .8, to: 13.9, minW: .2 }, { g: pq.g, name: 'plaque lo haya', from: 5.4, to: 13.9, minW: .12 }];
    Wd.center = [0, 1.7]; Wd.fixed = [W.g];
    Wd.on(t => {
      ear.set(t, sm(P(1.4, 2.0, t)));
      arcs.set(t, mix(-1.45, -1.7, sm(P(.3, 1.6, t))), -1.2, 1, .9);
      const st = sm(P(5.2, 7.2, t)), a = .15 * (1 - st);   // dark until all four pieces have landed
      pieces.forEach((p, k) => { const t0 = .5 + k * 1.0, u = sm(P(t0, t0 + .6, t));
        p.g.visible = u > .01; p.g.position.set(p.x + FROM[k][0] * (1 - u), FROM[k][1] * (1 - u), .03 + .004 * k); p.g.scale.setScalar(.6 + .4 * u); });
      segs.forEach((m, i) => {   // vertex i of the whole line: x from right to left, height +-a
        const vx = i2 => 1 - .25 * i2, vy = i2 => (i2 % 2 ? a : -a), px = pieces[Math.floor(i / 2)].x;
        const x0 = vx(i) - px, x1 = vx(i + 1) - px, y0 = vy(i), y1 = vy(i + 1);
        m.position.set((x0 + x1) / 2, (y0 + y1) / 2, .06); m.rotation.z = Math.atan2(y0 - y1, x0 - x1);
        m.scale.set(Math.hypot(x1 - x0, y1 - y0) + .035, 1 + .25 * st, 1); m.material.color.copy(DK).lerp(LG, st); });
      pz.scale.setScalar(1 + .012 * Math.sin(t * 3));
      pq.g.visible = t > 4.8; pq.g.scale.setScalar(Math.max(.001, popE(P(4.8, 5.4, t))) * (1 + .03 * Math.sin(t * 4)));
      markAt(t, ck, sk, pz, .82, -.67, 7.0, .5, .1);
      tags.set(popE(P(5.8, 6.5, t)), popE(P(6.6, 7.3, t)));
      S.gr.f.set(t, { smile: .3 * st, talk: talkAmt(t, 15) * (t < 5 ? 1 : .3), look: [-1, .2] });
      S.bx.f.set(t, { smile: mix(.2, .9, st), talk: talkAmt(t, 24) * (t > 5 && t < 11 ? .8 : 0), look: [.2, .7] });
    });
    Wd.cam = calm(41, D14, 4.7);
    return Wd;
  }

  // ================================================================ BEAT 3 (14, good): a flat wall balance; "זכות" slides into the right pan, which goes down and glows; check on that pan
  function beat3(dur) {
    const Wd = mkWorld({}); const S = stage(Wd);
    const W = wallq(Wd, 0, DY - .1);
    const sc = part(Wd, W.q, 0, .03, 0, 0); sc.position.z = .06; sc.userData.box = 'scale'; sc.scale.setScalar(.87);
    board(Wd, 2.2, 1.0, [0, -.14, .004], '#f6e7c6', false, sc);
    const slab = (w, h, x, y, col, to, z) => { const m = box(w, h, .03, col); m.position.set(x, y, z || 0); to.add(m); return m; };
    slab(.1, .9, 0, -.16, 0x6a4420, sc, 0); slab(.7, .12, 0, -.64, 0x6a4420, sc, .02);
    const beam = new THREE.Group(); beam.position.set(0, .29, .04); sc.add(beam); slab(1.7, .08, 0, 0, 0x8a5a2a, beam);
    const pans = [1, -1].map(sx => { const g = new THREE.Group(); g.position.z = .05; sc.add(g);
      slab(.04, .46, -.32, -.23, DKG, g); slab(.04, .46, .32, -.23, DKG, g); const tray = slab(.7, .1, 0, -.49, 0xc9a050, g); return { g, sx, tray }; });
    const zc = wordPart(Wd, sc, 0, 0, .74, .42, .62, .42, 'זכות', 0x8d8d96);
    const ck = noShadow(mark3d(Wd, 'check', .6)), sk = shock(Wd, 0x8fe0a0);
    const tags = tagPair(Wd, 'ללמד', 'זכות', TAG_GREEN);
    Wd.mustSee = [{ g: sc, name: 'balance scale', from: .8, to: 13.9, minW: .18 }, { g: zc.g, name: 'plaque zchut', from: 3.0, to: 13.9, minW: .06 }];
    Wd.center = [0, 1.7]; Wd.fixed = [W.g];
    Wd.on(t => {
      const inn = sm(P(1.0, 2.8, t)), down = sm(P(2.8, 4.4, t)), ang = -.17 * down + .012 * Math.sin(t * 2.6);
      beam.rotation.z = ang;
      for (const p of pans) p.g.position.set(p.sx * .8 * Math.cos(ang), .29 + p.sx * .8 * Math.sin(ang), .05);
      const r = pans[0].g.position;
      zc.g.visible = t > .9; zc.g.position.set(mix(0, r.x, inn), mix(.3, r.y - .23, inn), .14);
      tint(zc.pq.children[0], GR0, CGOLD, down); zc.g.scale.setScalar(1 + .04 * down * Math.sin(t * 4));
      tint(pans[0].tray, new THREE.Color(0xc9a050), new THREE.Color(0xffd23a), down * (.75 + .25 * Math.sin(t * 4)));
      markAt(t, ck, sk, pans[0].g, -.1, -.8, 4.4, .7, .15);
      tags.set(popE(P(5.0, 5.7, t)), popE(P(5.8, 6.5, t)));
      S.gr.f.set(t, { smile: .6 * down, talk: talkAmt(t, 15) * (t < 4 ? .8 : .2), look: [-1, .3] });
      S.bx.f.set(t, { smile: .8, talk: talkAmt(t, 24) * (t > 3 && t < 11 ? 1 : .2), look: [.8, .5] });
    });
    Wd.cam = calm(51, D14, 4.5);
    return Wd;
  }

  // ================================================================ BEAT 4 (16, good): the bubble is upset; the anger bar is full and red; the heart-box listens quietly, the bar shrinks to soft blue and the bubble calms; check on the bar
  function beat4(dur) {
    const Wd = mkWorld({}); const S = stage(Wd);
    const W = wallq(Wd, 0, DY - .1), arcs = arcsIn(W.q, -.79);
    const bar = part(Wd, W.q, 0, .2, 2.3, .42); bar.position.z = .06; bar.userData.box = 'bar'; bar.scale.setScalar(.87); bar.position.y = .27;
    bar.add(box(2.2, .34, .02, DARK));
    const bg = box(2.1, .25, .02, 0xffffff); bg.position.z = .02; bar.add(bg);
    const fill = box(2.06, .22, .02, 0xd6283c); fill.position.z = .045; bar.add(fill);
    const anger = wordPart(Wd, W.q, 0, -.19, 0, 0, .8, .42, 'כעס', 0xc0283a);
    const ck = noShadow(mark3d(Wd, 'check', .6)), sk = shock(Wd, 0x8fe0a0);
    const tags = tagPair(Wd, 'להשקיט', 'הכעס', TAG_GREEN);
    Wd.mustSee = [{ g: bar, name: 'anger bar', from: .8, to: 15.9, minW: .2 }, { g: anger.g, name: 'plaque kaas', from: .8, to: 15.9, minW: .06 }];
    Wd.center = [0, 1.7]; Wd.fixed = [W.g];
    const AMB = new THREE.Color(0xf0a030), SOFT = new THREE.Color(0x7fb8ee);
    Wd.on(t => {
      const calm = sm(P(3.0, 9.5, t)), w = 1 - .72 * calm + .012 * Math.sin(t * 9) * (1 - .6 * calm);
      fill.scale.x = w; fill.position.x = 1.03 * (1 - w);   // the right end stays, the bar empties from the left
      if (calm < .5) fill.material.color.copy(CRED).lerp(AMB, calm * 2); else fill.material.color.copy(AMB).lerp(SOFT, calm * 2 - 1);
      tint(anger.pq.children[0], new THREE.Color(0xc0283a), new THREE.Color(0x4f8fd8), calm);
      arcs.set(t, -.75, .85, sm(P(1.5, 3.5, t)), .8);
      const shake = (1 - calm) * Math.sin(t * 22);
      S.gr.g.rotation.z = .06 * shake; S.gr.g.position.x = GX + .03 * shake;
      markAt(t, ck, sk, bar, -.83, -.46, 4.6, .55, .1);
      tags.set(popE(P(5.2, 5.9, t)), popE(P(6.0, 6.7, t)));
      S.gr.f.set(t, { smile: mix(-.6, .6, calm), talk: talkAmt(t, 15) * (1 - calm), look: [-1, .1] });
      S.bx.f.set(t, { smile: .6, talk: 0, look: [1, .2] });
    });
    Wd.cam = calm(61, D16, 4.7);
    return Wd;
  }

  // ================================================================ BEAT 5 (14, good): the bubble icon on the right, three small white bubbles on the left; the arcs fade before they arrive; "שלום" opens; check on the plaque
  function beat5(dur) {
    const Wd = mkWorld({}); const S = stage(Wd);
    const W = wallq(Wd, 0, DY - .1);
    const one = part(Wd, W.q, .42, .165, .945, .78), sb = flatBubble(GREYBODY, .815); sb.position.z = .06; one.add(sb);
    const three = part(Wd, W.q, -2.45, .205, 2.44, .7); three.position.z = .02;
    const small = [.82, 0, -.82].map(x => { const b = flatBubble(WHITE, .68); b.position.set(x, .06, .06); three.add(b); return b; });
    const band = new THREE.Mesh(new THREE.PlaneGeometry(.1, .8), new THREE.MeshBasicMaterial({ color: 0x4fc06a, transparent: true, opacity: .42 })); band.position.set(-1.1, .2, .12); W.q.add(band);
    const arcG = new THREE.Group(); arcG.userData.box = 'arcs'; W.q.add(arcG);
    const sh = wordPart(Wd, W.q, -.2, -.58, 1.15, .46, 1.15, .46, 'שלום', 0x4fae6a);
    const rings = [0, 1, 2].map(() => { const m = new THREE.Mesh(new THREE.RingGeometry(.34, .46, 24, 1, PI - .7, 1.4), new THREE.MeshBasicMaterial({ color: 0x3a4460, transparent: true })); arcG.add(m); return m; });
    const ck = noShadow(mark3d(Wd, 'check', .6)), sk = shock(Wd, 0x8fe0a0);
    const tags = tagPair(Wd, 'יתרבה', 'השלום', TAG_GREEN);
    Wd.mustSee = [{ g: three, name: 'three white bubbles', from: .8, to: 13.9, minW: .24 }, { g: sh.g, name: 'plaque shalom', from: 3.4, to: 13.9, minW: .1 }, { g: one, name: 'bubble icon', from: .8, to: 13.9, minW: .1 }];
    Wd.center = [0, 1.7]; Wd.fixed = [W.g];
    Wd.on(t => {
      rings.forEach((m, i) => { const u = (t * .45 + i / 3) % 1; m.position.set(mix(.34, -.55, u), .2, .2); m.scale.setScalar(1 - .6 * sm(P(.5, 1, u))); m.material.opacity = (1 - sm(P(.55, 1, u))) * sm(P(.4, 1.2, t)); });
      band.material.opacity = .4 + .08 * Math.sin(t * 3);
      small.forEach((b, i) => { const k = .68 * (popE(P(.3 + i * .25, .9 + i * .25, t)) || .001) * (1 + .02 * Math.sin(t * 3 + i * 2)); b.scale.set(k, k, 1); });
      sb.scale.set(.815 * (1 + .02 * Math.sin(t * 5)), .815 * (1 + .02 * Math.sin(t * 5)), 1);
      const op = sm(P(2.4, 3.4, t));
      sh.g.visible = op > .01; sh.g.scale.set(Math.max(.001, op) * (1 + .035 * Math.sin(t * 3.5)), 1 + .035 * Math.sin(t * 3.5), 1);
      markAt(t, ck, sk, sh.g, .85, 0, 4.0, .55, .25);
      tags.set(popE(P(4.6, 5.3, t)), popE(P(5.4, 6.1, t)));
      S.gr.f.set(t, { smile: .7, talk: talkAmt(t, 15) * (t < 3 ? .6 : 0), look: [-1, .3] });
      S.bx.f.set(t, { smile: mix(.3, .9, op), talk: talkAmt(t, 24) * (t > 4 && t < 11 ? .9 : 0), look: [.8, .5] });
    });
    Wd.cam = calm(71, D14, 4.1);
    return Wd;
  }

  // ================================================================ BEAT 6 (14): the arcs reach the dish but stop before the heart, which stays clean with an amber ring; "חוששים" lights, "מאמינים" grey and struck through
  function beat6(dur) {
    const Wd = mkWorld({}); const S = stage(Wd);
    const W = wallq(Wd, 0, DY - .1), heart = heartPart(Wd, W.q), arcs = arcsIn(W.q, .2), ear = listenPart(Wd, W.q, -1.55, .2);
    heart.g.position.x = -2.6;
    const one = part(Wd, W.q, .1, .3, .62, .42), sb = flatBubble(GREYBODY, .42); sb.position.z = .02; one.add(sb);
    const own = zig(.38, .2, .16, 5, 2); own.position.set(0, .045, .08); one.add(own);
    const sus = wordPart(Wd, W.q, .52, -.45, .96, .46, .93, .42, 'חוששים', AMBER);
    const bel = wordPart(Wd, W.q, -.52, -.45, .96, .46, .93, .42, 'מאמינים', 0xd4d4da, '#1c1c24');
    const ring = new THREE.Mesh(new THREE.RingGeometry(.31, .35, 40), matOf(AMBER)); ring.position.z = .03; heart.g.add(ring);
    const tags = tagPair(Wd, 'לא', 'מאמינים', TAG_NEU);
    Wd.mustSee = [
      { g: heart.g, name: 'heart', from: .8, to: 13.9, minW: .06 },
      { g: sus.g, name: 'plaque choshshim', from: .8, to: 13.9, minW: .08 },
      { g: bel.g, name: 'plaque maaminim', from: .8, to: 13.9, minW: .08 }];
    Wd.center = [0, 1.7]; Wd.fixed = [W.g];
    Wd.on(t => {
      heart.set(t); own.userData.setP(1); own.position.x = .02 * Math.sin(t * 15);
      arcs.set(t, -.8, -.45, 1, .9); ear.set(t, sm(P(1.0, 1.8, t)));
      const r = popE(P(1.8, 2.7, t)); ring.visible = r > .01; ring.scale.setScalar(Math.max(.001, r) * (1 + .05 * Math.sin(t * 4)));
      const lit = sm(P(2.8, 3.8, t));
      tint(sus.pq.children[0], AMBER0, AMBER1, lit); sus.pq.scale.setScalar(1 + .05 * lit * Math.sin(t * 4));
      tags.set(popE(P(5.4, 6.1, t)), popE(P(6.2, 6.9, t)));
      S.gr.f.set(t, { smile: -.1, talk: talkAmt(t, 15) * .7, look: [-1, .3] });
      S.bx.f.set(t, { smile: 0, talk: talkAmt(t, 24) * (t > 8 ? .6 : 0), look: [-.5, .8] });
    });
    Wd.cam = calm(81, D14, 3.6);
    return Wd;
  }

  // ================================================================ ANSWER (20 s): the door open with warm light, the heart clean warm red; both heroes smiling; no cross
  function answer(dur) {
    const Wd = mkWorld({}); const S = stage(Wd);
    const W = wallq(Wd, 0, 1.415), door = doorPart(Wd, W.q), heart = heartPart(Wd, W.q);
    Wd.center = [0, 1.6]; heart.g.position.x = -4.5; door.g.position.x = 4.4; W.g.position.y += 1.8; heart.g.children[0].scale.set(1.3, 1.3, 1); S.gr.g.position.x = 3.1; S.bx.g.position.x = -3.05; Wd.ansD = 6.4; Wd.fixed = [W.g];
    Wd.mustSee = [{ g: heart.g, name: 'clean heart', from: 1.5, to: 19.9, minW: .05 }];
    Wd.on(t => {
      door.set(t, .95 + .05 * Math.sin(t * 2)); heart.set(t, '#d23a4a'); W.g.visible = t > 1.2;
      S.gr.set(1 + .015 * Math.sin(t * 2)); S.bx.set(1 + .015 * Math.sin(t * 2 + 1));
      S.gr.f.set(t, { smile: .9, talk: 0, look: [-.5, 0] });
      S.bx.f.set(t, { smile: .9, talk: 0, look: [.5, 0] });
    });
    Wd.camAns = cuts([[20, HH(K.crane([0, 1.8, .4], { dur: 20, dist0: 7.0, dist1: 6.85, h0: 0, h1: .3, a0: 2, a1: -2, fov0: 42, fov1: 42, ease: 'out' }), 25)]]);   // 27/12: whole answer card in frame, heroes beside it
    return Wd;
  }

  return { hook, scenes: [beat1, beat2, beat3, beat4, beat5, beat6], answer };
};

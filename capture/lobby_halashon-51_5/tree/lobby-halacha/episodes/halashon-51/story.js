// halashon-51 story (25/12/2026): Chafetz Chaim LH 6:3 - ask before you listen. Talking objects only, NO people. Storyboard: storyboards_v52.md section B. Copied from halashon-50.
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
  const BS = 1.3, HY = 1.42, HZ = .4, GX = 1.4, BXX = -1.4;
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
    slab(.06, .02, DARK, 0); slab(0, .03, fill, .005); g.scale.set(k, k, 1); return g;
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
    const d = new THREE.Group(); d.position.z = .03; parent.add(d);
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
    for (const p of [shut, open]) { p.position.set(0, -DH / 2 - .25, .06); d.add(p); }
    return { set(t, op) {
      const c = clamp01(op); pn.visible = c < .97; pn.scale.y = Math.max(.03, 1 - c);
      light.visible = true;
      if (ajar) {   // the leaf swings to the right jamb: about a third of its width, full height
        const w = 1 - .66 * c; pn.visible = true; pn.scale.set(w, 1, 1); pn.position.x = IW * (1 - w) / 2; spill.visible = c > .5;
      }
      shut.visible = c < .5; open.visible = c >= .5;
      const pulse = 1 + .04 * Math.sin(t * 4); shut.scale.setScalar(pulse); open.scale.setScalar(pulse);
      bolt.position.x = -IW * .28 + .025 * Math.sin(t * 3);
    } };
  }
  function diagram(Wd, x, y, k, o0) {
    const o = Object.assign({ heart: true, dish: true, gate: true }, o0);
    const ic = icon(Wd, x - .36 * k, y + .12 * k, 4.8 * k, .62 * k), q = new THREE.Group(); q.scale.setScalar(k); q.position.set(.36 * k, -.12 * k, 0); ic.p.add(q);
    let heartG = null, heart = null, dishG = null, dish = null, gateG = null, door = null;
    if (o.heart) { heartG = part(Wd, q, HX, .05); heartG.position.z = .06; heart = heartPlane(.92, .76); heartG.add(heart); }
    if (o.dish) { dishG = part(Wd, q, DX, -.05, 1.0, .9); dish = dishIcon(); dish.g.position.set(.1, 0, .02); dishG.add(dish.g); }
    if (o.gate) { gateG = part(Wd, q, GTX, DYC); board(Wd, DW, DH, [0, 0, .004], '#f6e7c6', false, gateG); door = doorIcon(gateG, o.ajar); }
    const bubG = part(Wd, q, SX, .19, .9, .45);
    const sb = flatBubble(GREYBODY, .68); sb.position.z = .02; bubG.add(sb);
    const own = zig(.55, .3, .16, 5, 2); own.position.set(0, .07, .08); bubG.add(own);
    const arcs = arcSet(); arcs.g.position.set(gateG ? -GTX : 0, gateG ? -DYC : 0, .2); (gateG || q).add(arcs.g);   // the arcs belong to the gate they pass
    return { g: ic.g, p: ic.p, q, heartG, dishG, gateG, bubG, set(t, s) {
      s = s || {};
      const zp = s.zig === undefined ? 1 : s.zig;
      own.userData.setP(zp); own.scale.setScalar(Math.max(.05, Math.min(1, zp * 1.6))); own.position.x = .03 * Math.sin(t * 15);
      bubG.children[1].scale.set(.68 * (1 + .025 * Math.sin(t * 5)), .68 * (1 + .025 * Math.sin(t * 5)), 1);
      if (heart) { heart.userData.set(0, s.col || '#ffffff'); heartG.scale.setScalar(1 + .035 * Math.sin(t * 3.4)); }
      if (dish) dish.head.rotation.z = .07 * Math.sin(t * 2.3);
      if (door) door.set(t, s.open || 0);
      const go = s.go === undefined ? 1 : s.go;
      if (s.back) arcs.set(t, s.stop === undefined ? AGATE : s.stop, A0, go, s.lit === undefined ? .2 : s.lit);
      else arcs.set(t, s.from === undefined ? A0 : s.from, s.stop === undefined ? AGATE : s.stop, go, s.lit === undefined ? .7 : s.lit);
    } };
  }
  // a word plaque on its own measuring plate, placed inside a diagram
  function wordPart(Wd, parent, x, y, pw, ph, w, h, text, col) {
    const g = part(Wd, parent, x, y, pw, ph), pq = plaque(w, h, text, col, '#ffffff'); pq.position.z = .08; g.add(pq);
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

  // ================================================================ HOOK (14 s): close-up on the heart emblem, pull out to both heroes and the plate; the door is closed, the zig-zag trembles
  function hook(dur) {
    const Wd = mkWorld({}); const S = stage(Wd);
    const dg = diagram(Wd, 0, DY, 1);
    const qq = tag(Wd, .8, .8, '?', ...TAG_GOLD);
    Wd.noQ = true; Wd.center = [0, 1.7]; Wd.fixed = [dg.g];
    Wd.mustSee = [{ g: dg.g, name: 'wall diagram', from: 4.2, to: 13.9, minW: .2 }];
    Wd.on(t => {
      dg.set(t, { go: sm(P(4, 8, t)) }); dg.g.visible = t > 3.9;
      S.gr.set(1 + .02 * Math.sin(t * 5)); S.gr.g.rotation.z = Math.sin(t * 5) * .035;
      S.gr.f.set(t, { smile: -.1, talk: talkAmt(t, 15), look: [-1, .2] });
      S.bx.f.set(t, { smile: -.1, talk: 0, look: [1, .3] });
      qq.set([3.0, 2.6 + .05 * Math.sin(t * 1.7), .2], popE(P(4.2, 4.9, t)));
    });
    Wd.cam = cuts([
      [4, HH(pullOut([BXX + .3, 1.45 + LIFT, HZ], { dur: 4, dist0: 3.6, dist1: 5.4, h0: .1, h1: .6, a0: -3, a1: 3, fov0: 36, fov1: 42 }), 51)],
      [3.5, shot(0, 3.5, 6.0, 5.8, -4, 4, 52)],
      [3.5, shot(-.1, 3.5, 5.55, 5.35, 4, -4, 53)],
      [3, shot(.1, 3, 5.8, 5.6, 4, -4, 54)]]);
    return Wd;
  }

  // ================================================================ BEAT 1 (14): the bubble talks, the zig-zag appears on the bubble icon; arcs leave it and stop at the closed door; tags "דברי" "גנות"
  function beat1(dur) {
    const Wd = mkWorld({}); const S = stage(Wd);
    const dg = diagram(Wd, 0, DY, 1), sg = scrib(S.gr.g);
    const tA = tag(Wd, .8, .3, 'דברי', ...TAG_NEU), tB = tag(Wd, .8, .3, 'גנות', ...TAG_NEU);
    Wd.mustSee = [{ g: dg.g, name: 'wall plate', from: .8, to: 13.9, minW: .2 }, { g: dg.gateG, name: 'closed door', from: .8, to: 13.9, minW: .12 }];
    Wd.center = [0, 1.7]; Wd.fixed = [dg.g];
    Wd.on(t => {
      dg.set(t, { zig: sm(P(1.2, 3.8, t)), go: sm(P(2.5, 6, t)) });
      sg.userData.setP(P(.8, 3.5, t));
      tA.set([-4.6, 3.3, -2.4], popE(P(.3, .9, t)));
      tB.set([-4.6, 2.5, -2.4], popE(P(.7, 1.3, t)));
      S.gr.f.set(t, { smile: 0, talk: talkAmt(t, 15), look: [-1, .1] });
      S.bx.f.set(t, { smile: 0, talk: 0, look: [1, .15] });
    });
    Wd.cam = cover(0, 2.15, 31, D14, 2.5);
    return Wd;
  }

  // ================================================================ BEAT 2 (14, good): the heart-box asks: two question plaques slide in at the closed door; green check on the plaques; tags "קודם" "שואלים"
  function beat2(dur) {
    const Wd = mkWorld({}); const S = stage(Wd);
    const dg = diagram(Wd, 0, DY, 1, { heart: false, dish: false });
    const qa = wordPart(Wd, dg.q, -1.47, .15, 1.75, .52, 1.65, .47, 'נוגע לי?', 0x2f6fd6);
    const qb = wordPart(Wd, dg.q, -1.47, -.37, 1.75, .52, 1.65, .47, 'אוכל לתקן?', 0x2f6fd6);
    const ck = noShadow(mark3d(Wd, 'check', .6)), sk = shock(Wd, 0x8fe0a0);
    const tA = tag(Wd, .85, .3, 'קודם', ...TAG_GREEN), tB = tag(Wd, .85, .3, 'שואלים', ...TAG_GREEN);
    Wd.mustSee = [
      { g: qa.g, name: 'plaque noge', from: 2.2, to: 13.9, minW: .14 },
      { g: qb.g, name: 'plaque letaken', from: 4.4, to: 13.9, minW: .14 }];
    Wd.center = [0, 1.7]; Wd.fixed = [dg.g];
    Wd.on(t => {
      dg.set(t, {});
      const a = sm(P(.6, 1.8, t)), b = sm(P(2.8, 4.0, t));
      qa.g.visible = a > .01; qa.g.position.x = -1.47 - 1.2 * (1 - a); qa.pq.scale.setScalar(1 + .03 * Math.sin(t * 4));
      qb.g.visible = b > .01; qb.g.position.x = -1.47 - 1.2 * (1 - b); qb.pq.scale.setScalar(1 + .03 * Math.sin(t * 4 + 2));
      markAt(t, ck, sk, qa.g, -1.25, -.31, 4.2);
      tA.set([3.4, 2.7, -2.4], popE(P(4.6, 5.3, t)));
      tB.set([3.4, 2.0, -2.4], popE(P(5.4, 6.1, t)));
      S.gr.f.set(t, { smile: 0, talk: 0, look: [-1, .2] });
      S.bx.f.set(t, { smile: mix(.2, .9, sm(P(4.2, 5, t))), talk: talkAmt(t, 24) * (t < 9 ? 1 : .3), look: [.8, .5] });
    });
    Wd.cam = cover(0, 2.15, 41, D14, 4.3);
    return Wd;
  }

  // ================================================================ BEAT 3 (14, good): plaque "כן" lights at the gate, the door slides aside, the arcs reach the dish; green check on the dish; tags "מותר" "לשמוע"
  function beat3(dur) {
    const Wd = mkWorld({}); const S = stage(Wd);
    const dg = diagram(Wd, 0, DY, 1, { ajar: true });
    const yes = wordPart(Wd, dg.q, HX, -.56, 0, 0, .8, .42, 'כן', 0x2f8a3e);
    const ck = noShadow(mark3d(Wd, 'check', .6)), sk = shock(Wd, 0x8fe0a0);
    // an unseen measuring plane the size of the check, so mark_check guards that the whole check stays in frame and uncovered
    const probe = new THREE.Mesh(new THREE.PlaneGeometry(.6, .6), new THREE.MeshBasicMaterial({ transparent: true, opacity: 0, depthWrite: false })); ck.g.children[0].add(probe);
    const tA = tag(Wd, .85, .3, 'מותר', ...TAG_GREEN), tB = tag(Wd, .85, .3, 'לשמוע', ...TAG_GREEN);
    Wd.mustSee = [
      { g: dg.dishG, name: 'dish', from: .8, to: 13.9, minW: .07 },
      { g: dg.gateG, name: 'door', from: .8, to: 13.9, minW: .12 },
      { g: ck.g, name: 'check at the dish', from: 5.0, to: 13.9, minW: .03 }];
    Wd.center = [0, 1.7]; Wd.fixed = [dg.g];
    Wd.on(t => {
      const lit = sm(P(.6, 1.4, t)), op = sm(P(1.5, 3.0, t)), pass = sm(P(2.6, 4.6, t));
      // while the leaf moves the arcs wait; once open they start left of the leaf, pass through the opening and reach the dish
      dg.set(t, { open: op, from: op < .5 ? A0 : 0, stop: op < .5 ? AGATE : mix(-.3, ADISH, pass), go: op > .03 && op < .97 ? 0 : 1, lit: .7 + .3 * pass });
      yes.g.visible = lit > .01; yes.g.scale.setScalar(Math.max(.001, popE(P(.6, 1.4, t))) * (1 + .04 * Math.sin(t * 4)));
      tint(yes.pq.children[0], GRN0, GRN1, lit);
      markAt(t, ck, sk, dg.dishG, .43, .13, 4.2, .76, .2);
      tA.set([3.4, 2.7, -2.4], popE(P(4.6, 5.3, t)));
      tB.set([-3.4, 2.7, -2.4], popE(P(5.4, 6.1, t)));
      S.gr.f.set(t, { smile: .5 * op, talk: talkAmt(t, 15) * (t > 4 ? .8 : .2), look: [-1, .2] });
      S.bx.f.set(t, { smile: .8 * op, talk: 0, look: [.3, .7] });
    });
    Wd.cam = cover(0, 2.15, 51, D14, 4.3);
    return Wd;
  }

  // ================================================================ BEAT 4 (16): the arcs reach the dish but stop before the heart, which stays clean with an amber ring; "חוששים" lights, "מאמינים" grey and struck through; tags "לא" "מאמינים"
  function beat4(dur) {
    const Wd = mkWorld({}); const S = stage(Wd);
    const dg = diagram(Wd, 0, DY, 1, { gate: false });
    const sus = wordPart(Wd, dg.q, .05, .17, 1.1, .5, 1.0, .42, 'חוששים', AMBER);
    const bel = wordPart(Wd, dg.q, .05, -.39, 1.1, .5, 1.0, .42, 'מאמינים', 0x8d8d96);
    const line = box(.92, .035, .02, DARK); line.position.set(0, .03, .08); bel.pq.add(line);
    const ring = new THREE.Mesh(new THREE.RingGeometry(.5, .57, 40), matOf(AMBER)); ring.position.z = .03; dg.heartG.add(ring);
    const tA = tag(Wd, .9, .42, 'לא', ...TAG_NEU), tB = tag(Wd, 1.6, .42, 'מאמינים', ...TAG_NEU);
    Wd.mustSee = [
      { g: dg.heartG, name: 'heart', from: .8, to: 15.9, minW: .06 },
      { g: sus.g, name: 'plaque choshshim', from: .8, to: 15.9, minW: .08 },
      { g: bel.g, name: 'plaque maaminim', from: .8, to: 15.9, minW: .08 }];
    Wd.center = [0, 1.7]; Wd.fixed = [dg.g];
    Wd.on(t => {
      dg.set(t, { from: -.74, stop: ADISH, lit: .9 });
      const r = popE(P(2.4, 3.3, t)); ring.visible = r > .01; ring.scale.setScalar(Math.max(.001, r) * (1 + .05 * Math.sin(t * 4)));
      const lit = sm(P(3.6, 4.6, t));
      tint(sus.pq.children[0], AMBER0, AMBER1, lit); sus.pq.scale.setScalar(1 + .05 * lit * Math.sin(t * 4));
      const cut = sm(P(6.0, 7.2, t)); line.visible = cut > .01; line.scale.x = Math.max(.001, cut);
      tA.set([3.4, 2.7, -2.4], popE(P(6.4, 7.1, t)));
      tB.set([3.4, 2.0, -2.4], popE(P(7.2, 7.9, t)));
      S.gr.f.set(t, { smile: -.1, talk: talkAmt(t, 15) * .7, look: [-1, .3] });
      S.bx.f.set(t, { smile: 0, talk: talkAmt(t, 24) * (t > 9 ? .6 : 0), look: [-.5, .8] });
    });
    Wd.cam = cover(0, 2.15, 61, D16, 4.6);
    return Wd;
  }

  // ================================================================ BEAT 5 (14, bad): "אין תועלת" lights, the door slides closed, the arcs bounce and fade; red cross on the bubble icon, on its far side; tags "אסור" "לשמוע"
  function beat5(dur) {
    const Wd = mkWorld({}); const S = stage(Wd);
    const dg = diagram(Wd, 0, DY, 1, { heart: false, dish: false, ajar: true }), sg = scrib(S.gr.g);
    const no = wordPart(Wd, dg.q, -1.55, .1, 0, 0, 1.3, .42, 'אין תועלת', 0x7a7a84);
    const ck = noShadow(mark3d(Wd, 'cross', .6)), sk = shock(Wd, 0xff7a7a);
    const tA = tag(Wd, 1.2, .42, 'אסור', ...TAG_BAD), tB = tag(Wd, .85, .3, 'לשמוע', ...TAG_BAD);
    Wd.mustSee = [
      { g: dg.gateG, name: 'door', from: .8, to: 13.9, minW: .12 },
      { g: dg.bubG, name: 'bubble icon', from: .8, to: 13.9, minW: .07 }];
    Wd.center = [0, 1.7]; Wd.fixed = [dg.g];
    Wd.on(t => {
      const lit = sm(P(.5, 1.3, t)), op = 1 - sm(P(1.0, 2.2, t)), back = t > 2.2;
      dg.set(t, { open: op, back, from: back ? undefined : 0, stop: back ? AGATE : -.6, lit: back ? .5 * (1 - sm(P(2.5, 8, t))) : .7, go: back ? 1 - .4 * sm(P(5, 9, t)) : op > .97 ? 1 : 0 });
      no.g.scale.setScalar(Math.max(.001, popE(P(.5, 1.3, t))) * (1 + .04 * Math.sin(t * 4)));
      tint(no.pq.children[0], GR0, GR1, lit);
      markAt(t, ck, sk, dg.bubG, 1.1, -.06, 1.2, .48);
      sg.userData.setP(P(.2, 1.4, t));
      tA.set([-3.4, 2.7, -2.4], popE(P(3.8, 4.5, t)));
      tB.set([-3.4, 2.0, -2.4], popE(P(4.6, 5.3, t)));
      const sur = sm(P(1.4, 2.0, t)) * (1 - sm(P(9, 10, t)));
      S.gr.f.set(t, { smile: -.6, talk: talkAmt(t, 15) * (t < 3 ? 1 : .2), surprise: sur, look: [-1, .3] });
      S.bx.f.set(t, { smile: -.5, talk: 0, surprise: .6 * sur, look: [.6, .6] });
    });
    Wd.cam = cover(0, 2.15, 71, D14, 1.6);
    return Wd;
  }

  // ================================================================ BEAT 6 (14, good): the heart-box answers: a clean white bubble icon "אין רצוני לשמוע" slides toward the grey one; the zig-zag shrinks away; check on the white bubble; tags "עונים" "לו"
  function beat6(dur) {
    const Wd = mkWorld({}); const S = stage(Wd);
    const dg = diagram(Wd, 0, DY, 1, { heart: false, dish: false, gate: false }), sg = scrib(S.gr.g);
    const wb = part(Wd, dg.q, -.85, -.24, 2.2, 1.3);
    const shape = flatBubble(WHITE, 1.75); shape.position.set(0, -.22, .02); wb.add(shape);
    [['אין', .66, .48], ['רצוני', .08, .62], ['לשמוע', -.62, .66]].forEach(([w, x, pw]) => { const p = plaque(pw, .44, w, 0x2f8a3e, '#ffffff'); p.position.set(x, .02, .1); wb.add(p); });
    const ck = noShadow(mark3d(Wd, 'check', .6)), sk = shock(Wd, 0x8fe0a0);
    const tA = tag(Wd, 1.3, .42, 'עונים', ...TAG_GREEN), tB = tag(Wd, .9, .42, 'לו', ...TAG_GREEN);
    Wd.mustSee = [{ g: wb, name: 'white bubble icon', from: 2.0, to: 13.9, minW: .16 }];
    Wd.center = [0, 1.7]; Wd.fixed = [dg.g];
    Wd.on(t => {
      const inn = sm(P(.5, 1.8, t)), sh = sm(P(3.0, 6.0, t));
      wb.visible = inn > .01; wb.position.x = -1.25 + .65 * inn + .02 * Math.sin(t * 3); wb.scale.setScalar(Math.max(.001, .9 + .1 * inn));
      dg.set(t, { zig: 1 - sh, go: 1 - sm(P(1, 2.5, t)) });
      sg.userData.setP(1 - sh); sg.visible = sh < .97;
      markAt(t, ck, sk, wb, -1.45, 0, 3.4);
      tA.set([3.6, 2.8, -2.4], popE(P(4.0, 4.7, t)));
      tB.set([3.6, 2.1, -2.4], popE(P(4.8, 5.5, t)));
      S.gr.f.set(t, { smile: mix(-.3, .7, sh), talk: 0, look: [-1, .1] });
      S.bx.f.set(t, { smile: .8, talk: talkAmt(t, 24) * (t < 10 ? 1 : .2), look: [.9, .3] });
    });
    Wd.cam = cover(0, 2.15, 81, D14, 3.5);
    return Wd;
  }

  // ================================================================ ANSWER (20 s): the gate closed, the arcs fade before it, the heart clean warm red; both heroes smiling; no cross
  function answer(dur) {
    const Wd = mkWorld({}); const S = stage(Wd);
    const hp = icon(Wd, -4.6, 3.3, 1.7, 1.3), heartG = new THREE.Group(), heart = heartPlane(1.15, .95); heartG.position.z = .06; heartG.add(heart); hp.p.add(heartG);   // 28/12: clean heart above the left hero
    const gt = icon(Wd, 4.6, 3.3, DW + .12, DH + .12), door = doorIcon(gt.p, true);
    Wd.center = [0, 1.6]; Wd.ansD = 6.4; Wd.fixed = [hp.g, gt.g]; S.gr.g.position.x = 3.1; S.bx.g.position.x = -3.05;
    Wd.mustSee = [{ g: heartG, name: 'clean heart', from: 1.5, to: 19.9, minW: .05 }];
    Wd.on(t => {
      heart.userData.set(0, '#d23a4a'); heartG.scale.setScalar(1 + .035 * Math.sin(t * 3.4)); hp.g.visible = t > 1.2; door.set(t, .02 + .02 * Math.sin(t * 2));   // closed: "forbidden even to listen"
      gt.g.visible = t > 1.2;
      S.gr.set(1 + .015 * Math.sin(t * 2)); S.bx.set(1 + .015 * Math.sin(t * 2 + 1));
      S.gr.f.set(t, { smile: .9, talk: 0, look: [-.5, 0] });
      S.bx.f.set(t, { smile: .9, talk: 0, look: [.5, 0] });
    });
    Wd.camAns = cuts([[20, HH(K.crane([0, 1.8, .4], { dur: 20, dist0: 7.0, dist1: 6.85, h0: 0, h1: .3, a0: 2, a1: -2, fov0: 42, fov1: 42, ease: 'out' }), 25)]]);   // 28/12: whole answer card in frame, heroes beside it
    return Wd;
  }

  return { hook, scenes: [beat1, beat2, beat3, beat4, beat5, beat6], answer };
};

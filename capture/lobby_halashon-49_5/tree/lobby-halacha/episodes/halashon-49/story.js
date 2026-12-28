// halashon-49 story (23/12/2026): Chafetz Chaim LH 6:1 - believing is also forbidden. Talking objects only, NO people. Storyboard: storyboards_v50.md section B. Copied from halashon-48.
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

  // ---------------------------------------------------------------- camera shots (centre x, target y)
  const WIDE = (cx, cy, d, sd) => HH(truck([cx, cy, 0], { dur: d, dist0: 6.2, dist1: 5.9, h0: 1.7, h1: 1.9, a0: -6, a1: 6, fov0: 42, fov1: 42 }), sd);
  const MED = (cx, cy, d, sd, pt) => { const s = insert([cx, cy, 0], { dur: d, dist0: 5.7, dist1: 5.4, h0: 1.4, h1: 1.5, a0: 6, a1: -6, fov0: 42, fov1: 42 }); return HH(pt === undefined ? s : punch(s, [pt]), sd); };
  const CLO = (cx, cy, d, sd, pt) => { const s = insert([cx, cy, 0], { dur: d, dist0: 5.3, dist1: 5.0, h0: 1.5, h1: 1.6, a0: -7, a1: 5, fov0: 42, fov1: 41 }); return HH(pt === undefined ? s : punch(s, [pt]), sd); };
  const CRN = (cx, cy, d, sd) => HH(crane([cx, cy, 0], { dur: d, dist0: 6.0, dist1: 5.6, h0: 1.4, h1: 1.7, a0: 6, a1: -6, fov0: 42, fov1: 41 }), sd);
  const cover = (cx, cy, sd, durs, pt) => cuts([
    [durs[0], WIDE(cx, cy, durs[0], sd)],
    [durs[1], MED(cx - .15, cy + .05, durs[1], sd + 1, pt)],
    [durs[2], CLO(cx + .15, cy + .22, durs[2], sd + 2)],
    [durs[3], CRN(cx, cy + .05, durs[3], sd + 3)]]);
  const D14 = [3.5, 3.5, 3.5, 3.5], D16 = [4, 4, 4, 4];


  // ---------------------------------------------------------------- the two heroes: the grey speech bubble (the story, right) and the low wide red heart-box (the heart, left), side by side
  const BS = 1.3, HY = 1.42, HZ = .4, GX = 1.15, BXX = -1.15;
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

  // ---------------------------------------------------------------- the plaque "חברו" (gold rim when clean) on a wall plate
  const BLUEC = new THREE.Color(BLUE), GREYC2 = new THREE.Color(0x8d8d96);
  function friendPlate(Wd, x, y, k) {
    const ic = icon(Wd, x, y, 2.3 * k, .95 * k), q = new THREE.Group(); q.scale.setScalar(k); ic.p.add(q);
    const pq = plaque(1.6, .5, 'חברו', BLUE, '#ffffff'); pq.position.z = .04; q.add(pq);
    const body = pq.children[0];
    const rim = new THREE.Group(); q.add(rim);
    for (const sy of [-.31, .31]) { const b = box(1.86, .07, .05, GOLDM); b.position.set(0, sy, .03); rim.add(b); }
    for (const sx of [-.915, .915]) { const b = box(.07, .69, .05, GOLDM); b.position.set(sx, 0, .03); rim.add(b); }
    return { g: ic.g, p: ic.p, set(t, o) { o = o || {};
      const gold = o.gold === undefined ? 1 : o.gold; rim.visible = gold > .02; rim.scale.setScalar(.97 + .03 * clamp01(gold) + .01 * Math.sin(t * 4));
      tint(body, BLUEC, GREYC2, 1 - gold); pq.scale.setScalar(1 + .03 * Math.sin(t * 3) * gold); q.position.y = -(o.sink || 0); } };
  }

  // ---------------------------------------------------------------- a big numeral plate that lights gold
  function numPlate(Wd, x, y, n, k) {
    const ic = icon(Wd, x, y, 1.5 * k, 1.5 * k), q = new THREE.Group(); q.scale.setScalar(k); ic.p.add(q);
    const rimB = box(1.3, 1.3, .05, GOLDM); rimB.position.z = -.02; q.add(rimB);
    const fc = box(1.12, 1.12, .07, 0xc9ccd6); fc.position.z = .03; q.add(fc);
    const num = wordPlane(String(n), .9, .9, '#222222', .08); q.add(num);
    const C0 = new THREE.Color(0xc9ccd6), C1 = new THREE.Color(0xf2c64a);
    return { g: ic.g, p: ic.p, set(t, lit) { tint(fc, C0, C1, lit); rimB.visible = lit > .02; q.scale.setScalar(k * (1 + .04 * clamp01(lit) * Math.sin(t * 5))); } };
  }

  // ---------------------------------------------------------------- a heart drawn on a plane: base colour, a dark grey fill that advances from right to left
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

  // ---------------------------------------------------------------- KEY DIAGRAM: right = the story bubble with a zig-zag, a dotted path, left = the big heart; plaque "אמת" under it
  const AMC0 = new THREE.Color(0x8d8d96), AMC1 = new THREE.Color(0x8a1420);
  const HX = -1.15, SX = 1.3;
  function diagram(Wd, x, y, opt) {
    const heartOnly = opt === 'heart', W = heartOnly ? 1.7 : 4.5;
    const ic = icon(Wd, x, y, W, 1.22), q = new THREE.Group(); ic.p.add(q);
    const hx = heartOnly ? 0 : HX;
    const hg = new THREE.Group(); hg.position.set(hx, -.05, .06); q.add(hg);
    const heart = heartPlane(.92, .74); hg.add(heart);
    const eg = new THREE.Group(); eg.position.set(hx + .92, .18, .05); eg.add(flatBubble(0xffffff, .44)); const blank = texPlane(.36, .22, (c, W, H) => { c.fillStyle = '#ffffff'; c.fillRect(0, 0, W, H); }, { cw: 128, ro: 3 }); blank.position.set(0, .06, .05); eg.add(blank); eg.visible = false; q.add(eg);
    const am = plaque(1.05, .42, 'אמת', 0x8d8d96, '#ffffff'); am.position.set(heartOnly ? hx : .1, heartOnly ? -.5 : .36, .06); am.visible = false; q.add(am);
    let trav = null;
    const dots = [];
    if (!heartOnly) {
      const sb = flatBubble(GREYBODY, .82); sb.position.set(SX, 0, .02); q.add(sb);
      for (let i = 0; i < 8; i++) { const d = box(.09, .07, .03, DKG); d.position.set(.72 - i * .17, -.3, .03); q.add(d); dots.push(d); }
      trav = zig(.55, .32, .16, 7, 2); trav.userData.setP(1); trav.position.set(SX, .02, .12); q.add(trav);
    }
    return { g: ic.g, p: ic.p, heartG: hg, emptyG: eg, set(t, o) {
      o = o || {};
      heart.userData.set(o.fill || 0, o.col || '#ffffff');
      hg.scale.setScalar(1 + .035 * Math.sin(t * 3.4));
      am.visible = o.amet !== undefined; if (am.visible) { tint(am.children[0], AMC0, AMC1, o.amet); am.scale.setScalar(1 + .05 * o.amet * Math.sin(t * 5)); }
      eg.visible = !!o.empty; eg.scale.setScalar(1 + .04 * Math.sin(t * 2.6));
      if (trav) { const u = o.u || 0; trav.visible = !o.noTrav;
        trav.position.set(mix(SX, HX, u) + (o.shake ? .05 * Math.sin(t * 17) : 0), (u > .02 && u < .98 ? .03 * Math.sin(t * 9) : 0) + (u >= .98 ? -.08 : .02), .12);
        trav.scale.setScalar(1 + .05 * Math.sin(t * 5));
        dots.forEach((d, i) => d.scale.setScalar(1 + .3 * Math.max(0, Math.sin(t * 4 - i * .8)))); }
    } };
  }

  // ---------------------------------------------------------------- the sin meter "עוון": two flat bars side by side, "מקבל" (right) fills first, then "מספר" (left)
  function barsPlate(Wd, x, y) {
    const ic = icon(Wd, x, y, 3.8, 1.7), q = new THREE.Group(); q.scale.setScalar(1.12); ic.p.add(q);
    const head = plaque(.9, .34, 'עוון', 0x5a6a86, '#ffffff'); head.position.set(0, .52, .04); q.add(head);
    const bars = [['מקבל', .85], ['מספר', -.85]].map(([word, bx]) => {
      const g = new THREE.Group(); g.position.set(bx, 0, 0); q.add(g);
      const pq = plaque(1.0, .36, word, 0x6a4a2a, '#ffffff'); pq.position.set(0, .06, .04); g.add(pq);
      const tr = box(1.45, .26, .04, 0xd8d0b8); tr.position.set(0, -.42, .02); g.add(tr);
      const fill = box(1.45, .2, .05, 0x9a1426); fill.position.set(0, -.42, .05); g.add(fill);
      return { g, fill, pq };
    });
    return { g: ic.g, p: ic.p, a: bars[0].g, b: bars[1].g, set(t, u1, u2) {
      [u1, u2].forEach((u, i) => { const v = Math.max(.001, u), f = bars[i].fill; f.scale.x = v; f.position.x = .725 * (1 - v); f.visible = u > .01;
        bars[i].pq.scale.setScalar(1 + .04 * clamp01(u) * Math.sin(t * 4)); });
      head.scale.setScalar(1 + .03 * Math.sin(t * 3)); } };
  }

  // ---------------------------------------------------------------- the open-book plate "תורה": two pages with text lines, spine, a flipping page, a glow behind
  const noShadow = m => { m.g.traverse(o => { o.castShadow = false; }); return m; };   // the cross shadow on the wall read as a finger (23/12)
  function bookPlate(Wd, x, y, title, k) {
    const ic = icon(Wd, x, y, 2.6 * k, 1.88 * k), q = new THREE.Group(); q.scale.setScalar(k); q.position.y = -.1 * k; ic.p.add(q);
    const glow = box(2.2, 1.3, .02, LITW); glow.position.set(0, .0, -.06); glow.visible = false; q.add(glow);
    const cov = box(1.9, 1.08, .05, 0x7a3a1a); cov.position.set(0, 0, -.02); q.add(cov);
    for (const sx of [-1, 1]) { const pg = box(.8, .92, .04, 0xfffdf4); pg.position.set(sx * .42, 0, .03); q.add(pg);
      for (let i = 0; i < 6; i++) { const ln = box(.52 - (i === 5 ? .2 : 0), .04, .02, DKG); ln.position.set(sx * .42 + (i === 5 ? sx * -.1 : 0), .33 - i * .13, .06); q.add(ln); } }
    const sp = box(.05, .95, .06, 0x5a2a10); sp.position.set(0, 0, .04); q.add(sp);
    const flip = new THREE.Group(); q.add(flip);
    const fpg = box(.78, .9, .02, 0xf0ead8); fpg.position.set(.4, 0, .09); flip.add(fpg);
    const ttl = plaque(1.6, .52, title, 0x5a3a1c, '#ffffff'); ttl.position.set(0, .72, .1); q.add(ttl);
    return { g: ic.g, p: ic.p, set(t, lit) {
      glow.visible = lit > .02; glow.scale.setScalar(.94 + .06 * lit + .02 * Math.sin(t * 5)); ttl.scale.setScalar(1 + .05 * lit * Math.sin(t * 3));
      const fa = (t * .5) % 1.4, fp = sm(clamp01(fa / .5)); flip.scale.x = Math.cos(fp * PI); fpg.visible = fa < .5; flip.scale.x = Math.abs(flip.scale.x) < .02 ? .02 : flip.scale.x; } };
  }
  // a single word plaque on its own wall plate
  function wordPlate(Wd, x, y, word, col) {
    const ic = icon(Wd, x, y, 1.5, .8);
    const pq = plaque(1.2, .5, word, col, '#ffffff'); pq.position.z = .04; ic.p.add(pq);
    return { g: ic.g, p: ic.p, set(t, s) { pq.scale.setScalar(Math.max(.001, s) * (1 + .04 * Math.sin(t * 3.2))); } };
  }

  const DY = 1.89;   // the wall diagrams: icon y (+IOFF)
  const WZ = -2.55; // crosses stand just in front of the wall plates, beside the thing they judge
  // a red cross beside the thing it judges: its position comes from that thing's own plate
  function crossAt(Wd, t, ck, sk, target, dx, dy, t0) {
    const p = [target.g.position.x + dx, target.g.position.y + dy, WZ];
    ck.set(p, popE(P(t0, t0 + .7, t)) * .95, wobble(t, t0 + 1.1));
    sk.set([p[0], p[1], p[2] - .1], P(t0, t0 + .7, t), 1.2);
  }

  // ================================================================ HOOK (14 s): close-up on the heart emblem, pull out to both heroes and the wall diagram; the zig-zag trembles by the bubble icon
  function hook(dur) {
    const Wd = mkWorld({}); const S = stage(Wd);
    const dg = diagram(Wd, 0, DY);
    const qq = tag(Wd, .8, .8, '?', ...TAG_GOLD);
    Wd.noQ = true; Wd.center = [0, 1.7]; Wd.fixed = [dg.g];
    Wd.mustSee = [{ g: dg.g, name: 'wall diagram', from: 4.2, to: 13.9, minW: .2 }];
    Wd.on(t => {
      dg.set(t, { u: 0, shake: true }); dg.g.visible = t > 3.9;
      S.gr.set(1 + .02 * Math.sin(t * 5)); S.gr.g.rotation.z = Math.sin(t * 5) * .035;
      S.gr.f.set(t, { smile: -.1, talk: talkAmt(t, 15), look: [-1, .2] });
      S.bx.f.set(t, { smile: -.1, talk: 0, look: [1, .3] });
      qq.set([3.0, 2.6 + .05 * Math.sin(t * 1.7), .2], popE(P(4.2, 4.9, t)));
    });
    Wd.cam = cuts([
      [4, HH(pullOut([BXX + .3, 1.45 + LIFT, HZ], { dur: 4, dist0: 3.6, dist1: 5.4, h0: .1, h1: .6, a0: -3, a1: 3, fov0: 36, fov1: 42 }), 51)],
      [3.5, HH(truck([0, 2.0, 0], { dur: 3.5, dist0: 6.2, dist1: 5.9, h0: 1.7, h1: 1.9, a0: -4, a1: 4, fov0: 44, fov1: 44 }), 52)],
      [3.5, HH(insert([0, 2.05, 0], { dur: 3.5, dist0: 5.7, dist1: 5.4, h0: 1.4, h1: 1.5, a0: 4, a1: -4, fov0: 44, fov1: 44 }), 53)],
      [3, HH(crane([0, 2.0, 0], { dur: 3, dist0: 6.0, dist1: 5.7, h0: 1.4, h1: 1.8, a0: 4, a1: -4, fov0: 44, fov1: 43 }), 54)]]);
    return Wd;
  }

  // ================================================================ BEAT 1 (14): the bubble talks and gets a zig-zag; the box is silent; on the wall the zig-zag goes half way and waits; tags "רק" "שמענו"
  function beat1(dur) {
    const Wd = mkWorld({}); const S = stage(Wd);
    const dg = diagram(Wd, 0, DY), sg = scrib(S.gr.g);
    const tA = tag(Wd, 1.0, .4, 'רק', ...TAG_NEU), tB = tag(Wd, 1.5, .4, 'שמענו', ...TAG_NEU);
    Wd.mustSee = [{ g: dg.g, name: 'wall diagram', from: .8, to: 13.9, minW: .2 }];
    Wd.center = [0, 1.7]; Wd.fixed = [dg.g];
    Wd.on(t => {
      dg.set(t, { u: .5 * sm(P(2, 7, t)), shake: t > 7 });
      sg.userData.setP(P(.8, 3.5, t));
      tA.set([3.0, 2.5, .2], popE(P(1.0, 1.7, t)));
      tB.set([-3.0, 2.5, .2], popE(P(1.8, 2.5, t)));
      S.gr.f.set(t, { smile: 0, talk: talkAmt(t, 15), look: [-1, .1] });
      S.bx.f.set(t, { smile: 0, talk: 0, look: [1, .15] });
    });
    Wd.cam = cover(0, 2.0, 31, D14, 2.5);
    return Wd;
  }

  // ================================================================ BEAT 2 (14, bad): the open-book plate "תורה" lights, plaque "לקבל" beside it, red cross beside that plaque; tag "אסור"
  function beat2(dur) {
    const Wd = mkWorld({}); const S = stage(Wd);
    const bk = bookPlate(Wd, .25, 1.89, 'תורה', .68), wp = wordPlate(Wd, -1.65, 1.85, 'לקבל', 0x6a4a2a);
    const ck = noShadow(mark3d(Wd, 'cross', .6)), sk = shock(Wd, 0xff7a7a);
    const tA = tag(Wd, 1.4, .42, 'אסור', ...TAG_BAD);
    Wd.mustSee = [
      { g: bk.g, name: 'book plate', from: .8, to: 13.9, minW: .12 },
      { g: wp.g, name: 'plaque lekabel', from: 1.6, to: 13.9, minW: .08 }];
    Wd.center = [0, 1.7]; Wd.fixed = [bk.g, wp.g];
    Wd.on(t => {
      bk.set(t, sm(P(.3, 1.4, t))); wp.set(t, popE(P(.6, 1.4, t))); wp.g.visible = t > .55;
      crossAt(Wd, t, ck, sk, wp, -1.25, 0, 2.4);
      tA.set([3.2, 2.6, .2], popE(P(3.2, 3.9, t)));
      const sur = sm(P(2.4, 3.0, t)) * (1 - sm(P(8, 9, t)));
      S.gr.f.set(t, { smile: -.4, talk: talkAmt(t, 15) * (t < 2.4 ? 1 : .3), surprise: .5 * sur, look: [-1, .4] });
      S.bx.f.set(t, { smile: -.5, talk: 0, surprise: sur, look: [-.2, .9] });
    });
    Wd.cam = cover(0, 2.0, 41, D14, 2.4);
    return Wd;
  }

  // ================================================================ BEAT 3 (14): the zig-zag goes all the way into the heart, the heart fills dark from right to left, plaque "אמת" lights; tags "להאמין" "בלב"
  function beat3(dur) {
    const Wd = mkWorld({}); const S = stage(Wd);
    const dg = diagram(Wd, 0, DY);
    const tA = tag(Wd, 1.5, .4, 'להאמין', ...TAG_NEU), tB = tag(Wd, 1.0, .4, 'בלב', ...TAG_NEU);
    Wd.mustSee = [{ g: dg.g, name: 'heart diagram', from: .8, to: 13.9, minW: .2 }];
    Wd.center = [0, 1.7]; Wd.fixed = [dg.g];
    Wd.on(t => {
      dg.set(t, { u: sm(P(.8, 4.5, t)), fill: P(4.3, 8.5, t), amet: sm(P(8.3, 9.3, t)) });
      tA.set([3.0, 2.5, .2], popE(P(1.2, 1.9, t)));
      tB.set([-3.0, 2.5, .2], popE(P(2.0, 2.7, t)));
      S.gr.f.set(t, { smile: -.2, talk: talkAmt(t, 15) * (t < 4.5 ? 1 : .3), look: [-1, .2] });
      S.bx.f.set(t, { smile: mix(0, -.4, sm(P(4.5, 8, t))), talk: talkAmt(t, 24) * (t > 8.5 ? .6 : 0), look: [.3, .9] });
    });
    Wd.cam = cover(0, 2.0, 51, D14, 8.6);
    return Wd;
  }

  // ================================================================ BEAT 4 (16, bad): the heart fills dark; the plaque "חברו" loses its gold rim, turns grey and sinks; red cross beside the dark heart; tags "יתבזה" "בעינינו"
  function beat4(dur) {
    const Wd = mkWorld({}); const S = stage(Wd);
    const dg = diagram(Wd, -1.2, DY - .16, 'heart'), fp = friendPlate(Wd, 1.15, 1.85, 1);
    const ck = noShadow(mark3d(Wd, 'cross', .6)), sk = shock(Wd, 0xff7a7a);
    const tA = tag(Wd, 1.4, .4, 'יתבזה', ...TAG_BAD), tB = tag(Wd, 1.6, .4, 'בעינינו', ...TAG_BAD);
    Wd.mustSee = [
      { g: fp.g, name: 'friend plaque', from: .8, to: 15.9, minW: .12 },
      { g: dg.g, name: 'heart', from: .8, to: 15.9, minW: .08 }];
    Wd.center = [0, 1.7]; Wd.fixed = [fp.g, dg.g];
    Wd.on(t => {
      dg.set(t, { fill: sm(P(1, 6, t)) });
      fp.set(t, { gold: 1 - sm(P(2, 6.5, t)), sink: .13 * sm(P(4, 8, t)) });
      crossAt(Wd, t, ck, sk, dg, -1.35, 0, 3.2);
      tA.set([3.2, 2.6, .2], popE(P(4.2, 4.9, t)));
      tB.set([-3.4, 3.0, .2], popE(P(5.0, 5.7, t)));
      const w = sm(P(2, 5, t)), sur = sm(P(3.2, 3.8, t)) * (1 - sm(P(9, 10, t)));
      S.gr.f.set(t, { smile: mix(0, -.5, w), talk: talkAmt(t, 15) * (t < 6 ? .6 : 0), look: [-.3, .9] });
      S.bx.f.set(t, { smile: mix(0, -.6, w), talk: talkAmt(t, 24) * (t > 8 ? .8 : 0), surprise: .7 * sur, look: [.6, .8] });
    });
    Wd.cam = cover(0, 2.0, 61, D16, 3.3);
    return Wd;
  }

  // ================================================================ BEAT 5 (14, bad): the box is silent and looks away, the small bubble above the wall heart stays empty, yet the heart is dark; red cross; tags "גם" "בשתיקה"
  function beat5(dur) {
    const Wd = mkWorld({}); const S = stage(Wd);
    const dg = diagram(Wd, .55, DY);
    const ck = noShadow(mark3d(Wd, 'cross', .6)), sk = shock(Wd, 0xff7a7a);
    const tA = tag(Wd, 1.0, .4, 'גם', ...TAG_BAD), tB = tag(Wd, 1.7, .4, 'בשתיקה', ...TAG_BAD);
    Wd.mustSee = [
      { g: dg.heartG, name: 'heart', from: .8, to: 13.9, minW: .07 },
      { g: dg.emptyG, name: 'empty bubble outline', from: .8, to: 13.9, minW: .03 }];
    Wd.center = [0, 1.7]; Wd.fixed = [dg.g];
    Wd.on(t => {
      dg.set(t, { u: 1, noTrav: true, fill: sm(P(.8, 3.5, t)), empty: true });
      crossAt(Wd, t, ck, sk, dg, HX - 1.3, -.05, 2.8);
      tA.set([3.0, 2.5, .2], popE(P(3.4, 4.1, t)));
      tB.set([3.4, 3.0, .2], popE(P(4.2, 4.9, t)));
      const sur = sm(P(2.8, 3.4, t)) * (1 - sm(P(8, 9, t)));
      S.gr.f.set(t, { smile: -.4, talk: 0, surprise: .5 * sur, look: [-1, .3] });
      S.bx.f.set(t, { smile: -.4, talk: 0, look: [-1, -.2] });
    });
    Wd.cam = cover(0, 2.0, 71, D14, 2.9);
    return Wd;
  }

  // ================================================================ BEAT 6 (14, bad): the bar "מקבל" fills, then the bar "מספר" too, the numeral "2" lights; red cross beside the numeral plate
  function beat6(dur) {
    const Wd = mkWorld({}); const S = stage(Wd);
    const br = barsPlate(Wd, .75, 1.8), nm = numPlate(Wd, -1.8, 1.8, 2, .7), sg = scrib(S.gr.g);
    const ck = noShadow(mark3d(Wd, 'cross', .6)), sk = shock(Wd, 0xff7a7a);
    Wd.mustSee = [
      { g: br.a, name: 'bar mekabel', from: .8, to: 13.9, minW: .07 },
      { g: br.b, name: 'bar mesaper', from: .8, to: 13.9, minW: .07 },
      { g: nm.g, name: 'numeral plate 2', from: .8, to: 13.9, minW: .06 }];
    Wd.center = [0, 1.7]; Wd.fixed = [br.g, nm.g];
    Wd.on(t => {
      br.set(t, sm(P(.8, 3.0, t)), sm(P(3.4, 6.0, t)));
      nm.set(t, sm(P(5.8, 6.6, t)));
      sg.userData.setP(P(3.2, 4.6, t));
      crossAt(Wd, t, ck, sk, nm, -1.15, 0, 3.6);
      const sur = sm(P(3.6, 4.2, t)) * (1 - sm(P(9, 10, t)));
      S.bx.f.set(t, { smile: -.5, talk: talkAmt(t, 24) * (t < 3.2 ? 1 : .2), surprise: .5 * sur, look: [.2, .9] });
      S.gr.f.set(t, { smile: -.5, talk: talkAmt(t, 15) * (t > 3.2 ? 1 : .1), look: [-1, .3] });
    });
    Wd.cam = cover(0, 2.0, 81, D14, 6.2);
    return Wd;
  }

  // ================================================================ ANSWER (20 s): the zig-zag stops before the heart, the heart is clean and warm red, the plaque "חברו" gold; both heroes smiling; no cross
  function answer(dur) {
    const Wd = mkWorld({}); const S = stage(Wd);
    const dg = diagram(Wd, -4.6, 3.3, 'heart'), fp = friendPlate(Wd, 4.6, 3.3, .7);
    Wd.center = [0, 1.6]; Wd.ansD = 6.4; Wd.fixed = [dg.g, fp.g]; S.gr.g.position.x = 3.1; S.bx.g.position.x = -3.05;
    Wd.mustSee = [{ g: dg.heartG, name: 'clean heart', from: 1.5, to: 19.9, minW: .05 }];
    Wd.on(t => {
      dg.set(t, { col: '#d23a4a' }); dg.g.visible = t > 1.2;
      fp.set(t, { gold: 1 }); fp.g.visible = t > 2.6;
      S.gr.set(1 + .015 * Math.sin(t * 2)); S.bx.set(1 + .015 * Math.sin(t * 2 + 1));
      S.gr.f.set(t, { smile: .9, talk: 0, look: [-.5, 0] });
      S.bx.f.set(t, { smile: .9, talk: 0, look: [.5, 0] });
    });
    Wd.camAns = cuts([[20, HH(K.crane([0, 1.8, .4], { dur: 20, dist0: 7.0, dist1: 6.85, h0: 0, h1: .3, a0: 2, a1: -2, fov0: 42, fov1: 42, ease: 'out' }), 25)]]);   // 28/12: whole answer card in frame, heroes beside it
    return Wd;
  }

  return { hook, scenes: [beat1, beat2, beat3, beat4, beat5, beat6], answer };
};

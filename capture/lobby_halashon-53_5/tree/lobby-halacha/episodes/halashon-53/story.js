// halashon-53 story (27/12/2026): Chafetz Chaim LH 6:5 - when the group starts talking. Talking objects only. Storyboard: storyboards_v54.md section B. Copied from halashon-52.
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
  const noShadow = m => { m.g.traverse(o => { o.castShadow = false; }); return m; };   // the cross shadow on the wall read as a finger (23/12)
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

  // ================================================================ halashon-53 parts
  const DW = 1.15, DH = 1.25;
  const IZ = -2.7, WZ = -2.45;              // wall items; marks stand just in front of them
  const WALLC = new THREE.Color(0xf6e7c6);
  // a wall item: a named group on the wall
  function item(Wd, name, x, y, parent) {
    const g = new THREE.Group(); g.position.set(x, y, parent ? 0 : IZ); if (name) g.userData.box = name; (parent || Wd).add(g); return g;
  }
  function extr(pts, depth, col, z, to) {   // flat extruded shape from a THREE.Shape
    const m = new THREE.Mesh(new THREE.ExtrudeGeometry(pts, { depth, bevelEnabled: false }), matOf(col).clone()); m.position.z = z || 0; to.add(m); return m;
  }
  function plate(Wd, g, w, h, x, y) {
    const m = board(Wd, w, h, [x || 0, y || 0, -2.835 - g.position.z], '#f6e7c6', false, g);
    g.children.splice(g.children.indexOf(m), 1); g.children.unshift(m); m.castShadow = false; m.receiveShadow = true;
  }
  function zz(w, h, th, mat) {
    const g = new THREE.Group(), n = 4, segs = [];
    for (let i = 0; i < n; i++) {
      const x0 = -w / 2 + w * i / n, x1 = -w / 2 + w * (i + 1) / n, y0 = i % 2 ? h / 2 : -h / 2, y1 = -y0;
      const m = new THREE.Mesh(new THREE.BoxGeometry(Math.hypot(x1 - x0, y1 - y0) + th * .6, th, .008), mat);
      m.position.set((x0 + x1) / 2, (y0 + y1) / 2, i * .0008); m.rotation.z = Math.atan2(y1 - y0, x1 - x0); g.add(m); segs.push(m);
    }
    g.userData.setP = pr => { g.visible = pr > .02; segs.forEach((m, i) => { m.visible = pr * n > i + .05; }); };
    return g;
  }
  // a small flat speech-bubble icon: calm light lines, or a dark zig-zag
  function bubIcon(Wd, name, x, y, k, col, parent) {
    const g = item(Wd, name, x, y, parent), b = flatBubble(col, k), mats = []; g.add(b);
    b.traverse(o => { if (o.isMesh) { o.material = o.material.clone(); mats.push([o.material, o.material.color.clone()]); } });
    delete b.userData.box;
    const lines = [.2, .06, -.06].map((yy, i) => { const m = new THREE.Mesh(new THREE.BoxGeometry((i === 2 ? .46 : .68) * k, .055 * k, .01), new THREE.MeshBasicMaterial({ color: 0xffffff })); m.position.set(0, (yy + .06) * k, .06); g.add(m); return m; });
    const z = zz(.74 * k, .34 * k, .065 * k, new THREE.MeshBasicMaterial({ color: 0x1a1a22 })); z.position.set(0, .12 * k, .075); g.add(z); z.userData.setP(0);
    return { g, set(t, dark, dim) {
      const d = clamp01(dim || 0);
      mats.forEach(([m, c]) => m.color.copy(c).lerp(WALLC, d * .6));
      lines.forEach(m => { m.visible = dark <= .02; });
      z.userData.setP(dark);
      g.position.y = y + .025 * Math.sin(t * 2.6 + x * 3);
    } };
  }
  // the small flat heart-box icon (= us)
  function heartIcon(Wd, x, y, parent) {
    const g = item(Wd, 'heartbox icon', x, y, parent);
    g.add(box(.42, .34, .04, BOXRED));
    const em = heartPlane(.36, .3); em.userData.set(0, '#ffdede'); em.position.set(0, 0, .032); g.add(em);
    return g;
  }
  // a low table in side profile: thick top with a lighter edge and two legs
  function tableIcon(Wd, x, y, w, parent) {
    const g = item(Wd, 'table icon', x, y, parent);
    const top = box(w, .12, .06, 0x9a6a3a); top.position.y = .05; g.add(top);
    const edge = box(w - .08, .03, .01, 0xc08a52); edge.position.set(0, .085, .045); g.add(edge);
    for (const sx of [-1, 1]) { const l = box(.08, .24, .05, 0x7a4e28); l.position.set(sx * (w / 2 - .12), -.13, 0); g.add(l); }
    return g;
  }
  // KEY DIAGRAM: four bubbles of soft colours in a wide half ring around a flat table, one small heart-box icon among them
  const SOFTS = [0xa9c8ee, 0xbfe0b0, 0xf2d49a, 0xd9c0ea];
  function ring(Wd) {   // right to left
    const G = new THREE.Group(); Wd.add(G);
    const at = [[.92, 2.16], [.17, 2.38], [-.95, 2.38], [-1.55, 2.2]];
    const bubs = at.map(([x, y], i) => { const b = bubIcon(Wd, 'bubble' + i, x, y, .5, SOFTS[i]); G.add(b.g); return b; });
    const heart = heartIcon(Wd, -.4, 2.3); G.add(heart);
    const tbl = tableIcon(Wd, -.35, 1.9, 1.0); G.add(tbl);
    plate(Wd, G, 2.95, .92, -.32, 2.14);
    return { g: G, bubs, heart, tbl };
  }
  // an empty heater shield with one number on its own plane
  function shield(Wd, name, x, y, k, num, parent) {
    const g = item(Wd, name, x, y, parent), inner = new THREE.Group(); g.add(inner); inner.scale.set(k, k, 1);
    const mk = (w, h) => { const s = new THREE.Shape(); s.moveTo(-w / 2, h / 2); s.lineTo(w / 2, h / 2); s.quadraticCurveTo(w / 2, -h * .22, 0, -h / 2); s.quadraticCurveTo(-w / 2, -h * .22, -w / 2, h / 2); return s; };
    extr(mk(.68, .78), .02, DARK, 0, inner);
    const face_ = extr(mk(.58, .66), .03, 0xb9b9c2, .012, inner);
    if (num) { const n = wordPlane(num, .3, .34, '#1c1c24', .065); n.position.y = .04; inner.add(n); }
    plate(Wd, g, .68 * k, .78 * k);
    const OFF = new THREE.Color(0xb9b9c2), ON = new THREE.Color(0xf0b52c);
    return { g, set(t, lit, s) { face_.material.color.copy(OFF).lerp(ON, clamp01(lit)); const v = (s === undefined ? 1 : s) * (1 + .03 * clamp01(lit) * Math.sin(t * 4)); g.visible = v > .01; g.scale.setScalar(Math.max(.001, v)); } };
  }
  // a plaque as a wall item
  function sign(Wd, name, x, y, w, text, col, fg, parent) {
    const g = item(Wd, name, x, y, parent), p = plaque(w, .44, text, col, fg || '#ffffff'); delete p.userData.box; g.add(p);
    return { g, p };
  }
  function strike(g, w) { const m = new THREE.Mesh(new THREE.BoxGeometry(w, .016, .01), new THREE.MeshBasicMaterial({ color: 0x1a1a22 })); m.position.set(0, 0, .09); g.add(m); return m; }
  function doorAt(Wd, x, y, open, sealed) {   // sealed = full closed panel with the word on it
    const g = item(Wd, 'door', x, y), d = doorIcon(g, open);
    g.children[0].userData.box = undefined;
    if (sealed) { const p = plaque(.8, .44, 'סגור', 0x8e4a4a, '#ffffff'); delete p.userData.box; p.position.set(0, -.04, .17); g.add(p); }
    return { g, set: d.set };
  }
  function closedDoor(Wd, x, y) {
    const g = item(Wd, 'door', x, y), W = .74, H = 1.08;
    const slab = (w, h, px, py, z, col, dp) => { const m = box(w, h, dp || .02, col); m.position.set(px, py, z); g.add(m); return m; };
    slab(W - .14, H - .08, 0, -.04, .03, 0x9c3f28);
    for (const sx of [-1, 1]) slab(.09, H, sx * (W - .09) / 2, 0, .06, 0x4a2712, .08);
    slab(W + .04, .1, 0, H / 2 - .05, .07, 0x4a2712, .09);
    slab(.44, .36, 0, .24, .048, 0x5e2014); slab(.44, .36, 0, -.3, .048, 0x5e2014); slab(.34, .26, 0, -.3, .06, 0xb0523a);
    slab(.07, .15, .22, -.05, .075, 0xb07c14); slab(.17, .055, .17, -.03, .095, 0xe0a92a);
    const p = plaque(.6, .44, 'סגור', 0x8e4a4a, '#ffffff'); delete p.userData.box; p.position.set(0, .22, .14); g.add(p);
    return { g };
  }
  // flat sound arcs with small zig-zags travelling leftward from x0 to x1, fading at the end
  function waves(Wd, x0, x1, y) {
    const g = item(Wd, 'arcs', x1, y), list = [];
    for (let i = 0; i < 3; i++) {
      const w = new THREE.Group(); g.add(w);
      const mat = new THREE.MeshBasicMaterial({ color: 0x3a4460, transparent: true });
      const r = new THREE.Mesh(new THREE.RingGeometry(.19, .25, 24, 1, PI - .8, 1.6), mat); r.position.x = .2; w.add(r);
      const zm = new THREE.MeshBasicMaterial({ color: 0x1a1a22, transparent: true }), z = zz(.2, .14, .03, zm); z.position.set(.14, 0, .02); w.add(z);
      list.push({ w, mat, zm });
    }
    return { g, set(t, go) {
      g.visible = go > .01;
      list.forEach((o, i) => { const u = (t * .4 + i / 3) % 1, a = (1 - sm(P(.7, 1, u))) * sm(P(0, .15, u)) * clamp01(go);
        o.w.position.x = mix(x0 - x1, 0, u); o.mat.opacity = a; o.zm.opacity = a; o.w.visible = a > .12; });
    } };
  }
  // one tag group: a single group, one text plane per word, first word on the right (a single word = one plate)
  function tagOne(Wd, words, pal) {
    const [bg, fg, border] = pal, g = new THREE.Group(), n = words.length, H = .17, W = n > 1 ? .9 : .3;
    g.add(texPlane(W, H, mkDraw('', bg, fg, border), { cw: 512, ro: 9 }));
    const lens = words.map(w => w.length + 1), tot = lens.reduce((a, b) => a + b, 0), use = W * .86;
    let x = use / 2;
    words.forEach((word, i) => { const ww = use * lens[i] / tot;
      const m = texPlane(ww * .84, H * .8, (c, Wp, Hp) => { c.direction = 'rtl'; c.textAlign = 'center'; c.textBaseline = 'middle';
        const f = fitText(c, word, { maxW: Wp * .96, maxLines: 1, max: Hp * .72, min: Hp * .2, lh: 1.1 }); c.font = `700 ${f.size}px ${FONT}`; c.fillStyle = fg; c.fillText(word, Wp / 2, Hp * .54); }, { cw: 512, ro: 10 });
      m.position.set(x - ww / 2, 0, .002); g.add(m); x -= ww; });
    g.visible = false; g.userData.name = 'tag ' + words.join(' '); g.userData.box = 'tag ' + words.join(' '); Wd.add(g);
    return { set(s) {
      const cam = Wd.camObj; if (!cam) return;
      g.visible = s > .01; if (!g.visible) return;
      const tn = Math.tan(cam.fov * PI / 360), dd = 3.2;
      _v.set(0, -.16 * dd * tn, -dd).applyQuaternion(cam.quaternion).add(cam.position);
      g.position.copy(_v); g.quaternion.copy(cam.quaternion); g.scale.setScalar(dd * tn * Math.min(1.04, s));
    } };
  }
  const _v = new THREE.Vector3(), _w = new THREE.Vector3();
  // a mark takes its position from the group of the thing it judges
  function markAt(t, ck, sk, target, dx, dy, t0, size) {
    target.updateWorldMatrix(true, false); target.getWorldPosition(_w);
    const p = [_w.x + dx, _w.y + dy, WZ];
    ck.set(p, popE(P(t0, t0 + .7, t)) * (size || .95), wobble(t, t0 + 1.1));
    sk.set([p[0], p[1], p[2] - .1], P(t0, t0 + .7, t), 1.2);
  }
  const mkCheck = Wd => ({ ck: noShadow(mark3d(Wd, 'check', .6)), sk: shock(Wd, 0x8fe0a0) });
  // calm cameras: nearly straight ahead with a slow dolly, sizes alternating a little, both heroes whole
  const calm = (sd, durs, pt) => cuts([[6.1, 5.9, -4, 4], [5.55, 5.4, 4, -3], [5.95, 5.75, -3, 4], [5.6, 5.45, 3, -3]].map(([d0, d1, a0, a1], i) =>
    [durs[i], shot(0, durs[i], d0, d1, a0 * .6, a1 * .6, sd + i, i === 1 ? pt : undefined)]));
  const D14 = [3.5, 3.5, 3.5, 3.5], D16 = [4, 4, 4, 4];
  const start = () => { const Wd = mkWorld({}); const S = stage(Wd); Wd.center = [0, 1.7]; /* heroes further apart and a little smaller: a wide free column for the diagrams */
    const KG = 1.1, KB = .82, gs = v => S.gr.g.scale.setScalar(KG * Math.max(.001, v)), bs = v => S.bx.g.scale.setScalar(KB * Math.max(.001, v));
    S.gr.set = gs; S.bx.set = bs; gs(1); bs(1); S.gr.g.position.x = 1.84; S.bx.g.position.x = -1.89; S.bx.g.position.y = TOP + .425 * KB; return [Wd, S]; };

  // ================================================================ HOOK (14 s): close-up on the heart-box, pull out to both heroes and the group; a zig-zag appears in one bubble; "?"
  function hook(dur) {
    const [Wd, S] = start(), R = ring(Wd), q = tagOne(Wd, ['?'], TAG_GOLD);
    Wd.noQ = true;
    const hi = f => t => { const r = f(t); return Object.assign({}, r, { look: [r.look[0], r.look[1] - .08, r.look[2]] }); };
    Wd.mustSee = [{ g: R.g, name: 'group diagram', from: 4.2, to: 13.9, minW: .3 }, { g: R.heart, name: 'heartbox icon', from: 4.2, to: 13.9, minW: .035 }];
    Wd.on(t => {
      R.g.visible = t > 2.4;
      R.bubs.forEach((b, i) => b.set(t, i === 0 ? sm(P(7, 8.5, t)) : 0));
      R.heart.position.x = -.4 + (t > 8.5 ? .02 * Math.sin(t * 17) : 0);
      S.gr.set(1 + .02 * Math.sin(t * 5)); S.gr.g.rotation.z = Math.sin(t * 5) * .03;
      S.gr.f.set(t, { smile: -.1, talk: talkAmt(t, 15), look: [-1, .2] });
      S.bx.f.set(t, { smile: mix(.4, -.3, sm(P(7.5, 9, t))), talk: 0, look: [1, .5] });
      q.set(popE(P(9, 9.7, t)));
    });
    Wd.cam = cuts([
      [4, HH(pullOut([BXX - .1, 1.45 + LIFT, HZ], { dur: 4, dist0: 3.6, dist1: 5.4, h0: .1, h1: .6, a0: -3, a1: 3, fov0: 36, fov1: 42 }), 51)],
      [3.5, hi(shot(0, 3.5, 6.1, 5.95, -1.2, 1.2, 52))],
      [3.5, hi(shot(0, 3.5, 5.75, 5.6, 1.2, -1, 53))],
      [3, hi(shot(0, 3, 6.0, 5.85, 1, -1, 54))]]);
    return Wd;
  }

  // ================================================================ BEAT 1 (14): calm lines, then one after another dark zig-zags; the heart-box trembles; grey "אסור"
  function beat1(dur) {
    const [Wd, S] = start(), R = ring(Wd);
    const no = sign(Wd, 'plaque asur', .68, 1.43, .85, 'אסור', 0x7a7a84);
    const tags = tagOne(Wd, ['דברים', 'אסורים'], TAG_NEU);
    Wd.mustSee = [{ g: R.g, name: 'group diagram', from: .8, to: 13.9, minW: .3 }, { g: no.g, name: 'plaque asur', from: 6.0, to: 13.9, minW: .07 }];
    Wd.on(t => {
      R.bubs.forEach((b, i) => b.set(t, sm(P(2 + i * .9, 2.7 + i * .9, t))));
      const sh = sm(P(2.5, 3.5, t));
      R.heart.position.x = -.4 + .025 * sh * Math.sin(t * 19);
      no.g.visible = t > 5.2; no.g.scale.setScalar(Math.max(.001, popE(P(5.2, 5.9, t))) * (1 + .03 * Math.sin(t * 4)));
      tags.set(popE(P(4.6, 5.3, t)));
      S.gr.f.set(t, { smile: -.3 * sh, talk: talkAmt(t, 15), look: [-1, .3] });
      S.bx.f.set(t, { smile: mix(.4, -.6, sh), talk: 0, look: [1, .6], surprise: sm(P(2.2, 2.8, t)) * (1 - sm(P(5, 6, t))) });
    });
    Wd.cam = calm(31, D14, 5.3);
    return Wd;
  }

  // ================================================================ BEAT 2 (14, good): the door stands open at the left; the heart-box icon slides into the light; the bubbles stay and grow dim; check on the door
  function beat2(dur) {
    const [Wd, S] = start();
    const door = doorAt(Wd, -.34, 2.06, true, false);
    const at = [[1.27, 2.45], [.72, 2.45], [1.27, 1.82], [.72, 1.82]];
    const bubs = at.map(([x, y], i) => bubIcon(Wd, 'bubble' + i, x, y, .42, SOFTS[i]));
    plate(Wd, door.g, 1.48, 1.75, 0, -.25);
    const heart = heartIcon(Wd, .22, 2.14); heart.position.z = IZ + .32;
    const M = mkCheck(Wd), tags = tagOne(Wd, ['מצווה', 'רבה'], TAG_GREEN);
    Wd.mustSee = [{ g: door.g, name: 'open door', from: .8, to: 13.9, minW: .14 }, { g: heart, name: 'heartbox icon', from: .8, to: 13.9, minW: .035 }];
    Wd.on(t => {
      door.set(t, .96 + .04 * Math.sin(t * 2));
      const u = sm(P(1.2, 4.8, t));
      heart.position.set(mix(.22, -.56, u), mix(2.14, 1.78, u) + .02 * Math.sin(t * 5), IZ + .32);
      bubs.forEach(b => b.set(t, 1, sm(P(3.5, 6, t))));
      markAt(t, M.ck, M.sk, door.g, -.98, -.05, 3.6, .9);
      
      tags.set(popE(P(4.8, 5.5, t)));
      S.gr.f.set(t, { smile: -.2, talk: talkAmt(t, 15) * (1 - .6 * u), look: [-1, .2] });
      S.bx.f.set(t, { smile: mix(0, .9, u), talk: talkAmt(t, 24) * (t > 5 && t < 11 ? .8 : 0), look: [.8, .6] });
    });
    Wd.cam = calm(41, D14, 3.8);
    return Wd;
  }

  // ================================================================ BEAT 3 (14): the door is closed; the heart-box stays by the bubbles; three shields 1 2 3 (right to left) light one after another
  function beat3(dur) {
    const [Wd, S] = start();
    const door = closedDoor(Wd, -1.13, 2.13);
    const at = [[1.27, 2.47], [.65, 2.47], [1.27, 1.92], [.65, 1.92]];
    const bubs = at.map(([x, y], i) => bubIcon(Wd, 'bubble' + i, x, y, .5, SOFTS[i]));
    const heart = heartIcon(Wd, -.22, 2.2); heart.scale.setScalar(.85);
    plate(Wd, door.g, .78, 1.08);
    const G = new THREE.Group(); Wd.add(G);
    const sh = [.89, -.08, -1.05].map((x, i) => { const s = shield(Wd, 'shield' + (i + 1), x, 1.23, .8, String(i + 1)); G.add(s.g); return s; });
    plate(Wd, G, 2.5, .62, -.08, 1.23);
    const tags = tagOne(Wd, ['שלושה', 'דברים'], TAG_BLUE);
    Wd.mustSee = [{ g: G, name: 'three shields', from: 3.0, to: 13.9, minW: .26 }, { g: door.g, name: 'closed door', from: .8, to: 13.9, minW: .07 }, { g: heart, name: 'heartbox icon', from: .8, to: 13.9, minW: .03 }];
    Wd.on(t => {
      bubs.forEach(b => b.set(t, 1));
      heart.position.x = -.22 + .015 * Math.sin(t * 13);
      sh.forEach((s, i) => { const t0 = 1.2 + i * 1.3; s.set(t, sm(P(t0 + .5, t0 + 1.1, t)), popE(P(t0, t0 + .6, t))); });
      tags.set(popE(P(5.4, 6.1, t)));
      S.gr.f.set(t, { smile: -.1, talk: talkAmt(t, 15), look: [-1, .2] });
      S.bx.f.set(t, { smile: mix(-.4, .6, sm(P(2, 6, t))), talk: talkAmt(t, 24) * (t > 5 && t < 11 ? .7 : 0), look: [.8, .3] });
    });
    Wd.cam = calm(51, D14, 4.0);
    return Wd;
  }

  // ================================================================ BEAT 4 (16, good): shield 1 large and gold; zig-zag arcs from the right bubble fade at it; the heart behind stays clean; "מאמינים" struck through
  function beat4(dur) {
    const [Wd, S] = start();
    const G = new THREE.Group(); Wd.add(G);
    const sh = shield(Wd, 'shield1', -.45, 2.16, 1.25, '1'); G.add(sh.g);
    const hg = item(Wd, 'heart', -1.45, 2.3), hp = heartPlane(.66, .56); hg.add(hp); G.add(hg);
    plate(Wd, G, 1.75, .98, -.9, 2.19);
    const src = bubIcon(Wd, 'bubble source', .86, 2.34, .46, SOFTS[0]);
    const arcs = waves(Wd, .34, .08, 2.2);
    const bel = sign(Wd, 'plaque maaminim', .62, 1.5, 1.0, 'מאמינים', 0xbdbdc6, '#1c1c24'); strike(bel.p, .92);
    const M = mkCheck(Wd), tags = tagOne(Wd, ['לא', 'להאמין'], TAG_NEU);
    Wd.mustSee = [{ g: G, name: 'shield and heart', from: .8, to: 15.9, minW: .14 }, { g: bel.g, name: 'plaque maaminim', from: 3.0, to: 15.9, minW: .08 }];
    Wd.on(t => {
      sh.set(t, sm(P(.4, 1.6, t)), popE(P(.2, .9, t)));
      hp.userData.set(0, '#d23a4a'); hg.scale.setScalar(1 + .035 * Math.sin(t * 3.4));
      src.set(t, 1); arcs.set(t, sm(P(1.2, 2.2, t)));
      bel.g.visible = t > 2.2; bel.g.scale.setScalar(Math.max(.001, popE(P(2.2, 2.9, t))));
      markAt(t, M.ck, M.sk, hg, -.72, 0, 4.0, .85);
      tags.set(popE(P(5.2, 5.9, t)));
      S.gr.f.set(t, { smile: -.2, talk: talkAmt(t, 15), look: [-1, .2] });
      S.bx.f.set(t, { smile: .7, talk: talkAmt(t, 24) * (t > 5 && t < 12 ? .8 : 0), look: [.6, .6] });
    });
    Wd.cam = calm(61, D16, 4.4);
    return Wd;
  }

  // ================================================================ BEAT 5 (14, good): shield 2; the enjoyment meter: the arcs push, the pointer trembles and falls back to the empty (right) end; check on the meter
  function beat5(dur) {
    const [Wd, S] = start();
    const meter = item(Wd, 'meter', -.85, 2.34), MW = 2.2;
    plate(Wd, meter, MW + .08, .46, 0, .06);
    meter.add(box(MW + .08, .3, .03, DARK));
    const bg = box(MW, .22, .02, 0xd9d9e0); bg.position.z = .025; meter.add(bg);
    const fill = box(MW, .2, .02, 0xd6283c); fill.position.z = .045; meter.add(fill);
    for (let i = 1; i < 5; i++) { const k = box(.03, .1, .01, DARK); k.position.set(-MW / 2 + i * MW / 5, -.06, .07); meter.add(k); }
    const pin = new THREE.Group(); meter.add(pin);
    const tri = new THREE.Shape(); tri.moveTo(-.11, .2); tri.lineTo(.11, .2); tri.lineTo(0, 0); tri.closePath(); extr(tri, .03, 0x1c1c24, .06, pin);
    const chev = [0, 1, 2].map(() => { const c = new THREE.Group();
      for (const u of [1, -1]) { const b = box(.14, .035, .01, 0x1c1c24); b.position.y = u * .04; b.rotation.z = -u * .7; c.add(b); }
      meter.add(c); return c; });
    const fun = sign(Wd, 'plaque hanaa', .82, 2.34, .9, 'הנאה', 0x8d5aa8);
    const sh = shield(Wd, 'shield2', -.55, 1.55, .9, '2');
    const src = bubIcon(Wd, 'bubble source', .9, 1.62, .42, SOFTS[1]);
    const arcs = waves(Wd, .43, -.14, 1.6);
    const M = mkCheck(Wd), tags = tagOne(Wd, ['לא', 'נהנים'], TAG_NEU);
    Wd.mustSee = [{ g: meter, name: 'enjoyment meter', from: .8, to: 13.9, minW: .22 }, { g: fun.g, name: 'plaque hanaa', from: .8, to: 13.9, minW: .07 }, { g: sh.g, name: 'shield 2', from: 1.0, to: 13.9, minW: .04 }];
    Wd.on(t => {
      sh.set(t, sm(P(.6, 1.6, t)), popE(P(.2, .9, t)));
      src.set(t, 1); arcs.set(t, sm(P(1.0, 1.8, t)));
      const rise = sm(P(1.4, 3.0, t)), fall = sm(P(3.8, 6.2, t));
      const v = Math.max(.012, mix(.3 + .45 * rise, .012, fall) + .015 * Math.sin(t * 17) * rise * (1 - fall));   // 0 = empty, right end
      pin.position.set(MW / 2 - MW * v, .15, 0);
      fill.scale.x = v; fill.position.x = MW / 2 * (1 - v);
      chev.forEach((c, i) => { c.visible = t > 3.8; c.position.set(-.45 + i * .4 + .1 * ((t * 1.3) % 1), -.27, .07); });
      markAt(t, M.ck, M.sk, meter, -.45, -.76, 4.4, .85);
      tags.set(popE(P(5.0, 5.7, t)));
      S.gr.f.set(t, { smile: .1, talk: talkAmt(t, 15), look: [-1, .2] });
      S.bx.f.set(t, { smile: -.2, talk: 0, look: [.6, .7] });
    });
    Wd.cam = calm(71, D14, 4.7);
    return Wd;
  }

  // ================================================================ BEAT 6 (14, good): shield 3; the grey stone does not move when the arcs hit it, the bubbles around it bob; "מסכים" stays dark and struck through; check on the stone
  function beat6(dur) {
    const [Wd, S] = start();
    const stone = item(Wd, 'stone', -.52, 1.69); stone.scale.y = .86;
    plate(Wd, stone, 1.6, .72, 0, .02);
    const poly = pts => { const s = new THREE.Shape(); pts.forEach(([x, y], i) => i ? s.lineTo(x, y) : s.moveTo(x, y)); s.closePath(); return s; };
    const PTS = [[-.78, -.3], [-.7, .02], [-.45, .12], [-.3, .34], [.08, .27], [.32, .38], [.55, .14], [.74, .06], [.78, -.3]];
    extr(poly(PTS.map(([x, y]) => [x * 1.02, y * 1.08])), .02, DARK, 0, stone);
    extr(poly(PTS), .03, 0x8d8d96, .014, stone);
    for (const [a, b] of [[[-.45, .12], [-.2, -.08]], [[-.2, -.08], [-.3, -.3]], [[.08, .27], [.18, 0]], [[.18, 0], [.55, .14]], [[.18, 0], [.3, -.3]]]) {
      const m = box(Math.hypot(b[0] - a[0], b[1] - a[1]), .025, .01, DKG); m.position.set((a[0] + b[0]) / 2, (a[1] + b[1]) / 2, .05); m.rotation.z = Math.atan2(b[1] - a[1], b[0] - a[0]); stone.add(m); }
    const nm = sign(Wd, 'plaque even', -.52, 1.125, .9, 'אבן', 0x6d6d78);
    const yes = sign(Wd, 'plaque maskim', .75, 1.14, .9, 'מסכים', 0x4a4a55, '#d8d8de'); strike(yes.p, .84).material.color.set(0xffffff);
    const sh = shield(Wd, 'shield3', -1.86, 2.46, .8, '3');
    const bubs = [[.72, 2.42], [-.1, 2.42], [-.94, 2.42]].map(([x, y], i) => bubIcon(Wd, 'bubble' + i, x, y, .54, SOFTS[i]));
    const arcs = waves(Wd, .95, .42, 1.62);
    const M = mkCheck(Wd), tags = tagOne(Wd, ['כאבן', 'דומם'], TAG_NEU);
    Wd.mustSee = [{ g: stone, name: 'stone', from: .8, to: 13.9, minW: .16 }, { g: yes.g, name: 'plaque maskim', from: .8, to: 13.9, minW: .07 }, { g: nm.g, name: 'plaque even', from: .8, to: 13.9, minW: .07 }];
    Wd.on(t => {
      sh.set(t, sm(P(.6, 1.6, t)), popE(P(.2, .9, t)));
      bubs.forEach((b, i) => { b.set(t, 1); b.g.position.y += .03 * Math.sin(t * 4 + i * 2); });
      arcs.set(t, sm(P(1.0, 1.8, t)));
      markAt(t, M.ck, M.sk, stone, -.98, .13, 4.0, .6);
      tags.set(popE(P(5.0, 5.7, t)));
      S.gr.f.set(t, { smile: -.1, talk: talkAmt(t, 15), look: [-1, .2] });
      S.bx.f.set(t, { smile: 0, talk: 0, look: [0, 0] });
    });
    Wd.cam = calm(81, D14, 4.3);
    return Wd;
  }

  // ================================================================ ANSWER (20 s): the door open with warm light, three small gold shields in a row, the heart clean; both heroes smiling
  function answer(dur) {
    const [Wd, S] = start();
    const door = doorAt(Wd, -4.05, 3.55, true, false); door.g.scale.set(1, 1, 1);
    plate(Wd, door.g, 1.48, 1.75, 0, -.25);
    const hg = item(Wd, 'heart', -5.25, 3.55), hp = heartPlane(.66, .56); hg.add(hp);
    const sh = [5.3, 4.55, 3.8].map((x, i) => shield(Wd, 'shield' + (i + 1), x, 3.5, .8, ''));
    S.gr.g.position.x = 3.05; S.bx.g.position.x = -3.05;
    Wd.center = [0, 1.6]; Wd.ansD = 6.4;
    Wd.mustSee = [{ g: hg, name: 'clean heart', from: 1.5, to: 19.9, minW: .05 }, { g: door.g, name: 'open door', from: 1.5, to: 19.9, minW: .08 }];
    Wd.on(t => {
      door.set(t, .95 + .05 * Math.sin(t * 2));
      hp.userData.set(0, '#d23a4a'); hg.scale.setScalar(1.3 * (1 + .035 * Math.sin(t * 3.4)));
      sh.forEach((s, i) => s.set(t, 1, popE(P(1 + i * .5, 1.6 + i * .5, t))));
      S.gr.set(1 + .015 * Math.sin(t * 2)); S.bx.set(1 + .015 * Math.sin(t * 2 + 1));
      S.gr.f.set(t, { smile: .9, talk: 0, look: [-.5, 0] });
      S.bx.f.set(t, { smile: .9, talk: 0, look: [.5, 0] });
    });
    Wd.camAns = cuts([[20, HH(K.crane([0, 1.8, .4], { dur: 20, dist0: 7.0, dist1: 6.85, h0: 0, h1: .3, a0: 2, a1: -2, fov0: 42, fov1: 42, ease: 'out' }), 25)]]);   // 27/12: whole answer card in frame, heroes beside it
    return Wd;
  }

  const clean = fn => dur => {
    const Wd = fn(dur), p = new THREE.Vector3(); Wd.scene.updateMatrixWorld(true);
    Wd.scene.traverse(o => { if (!o.isMesh) return; o.getWorldPosition(p); if (p.z < -2.2 && !(o.geometry.parameters && o.geometry.parameters.width > 8)) o.castShadow = false; });
    return Wd;
  };
  return { hook: clean(hook), scenes: [beat1, beat2, beat3, beat4, beat5, beat6].map(clean), answer: clean(answer) };
};

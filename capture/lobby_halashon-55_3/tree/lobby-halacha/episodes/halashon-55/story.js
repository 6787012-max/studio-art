// halashon-55 story (29/12/2026): Chafetz Chaim LH 6:8 - he lost his case and complains. Talking objects only. Storyboard: storyboards_v56.md section B. Copied from halashon-54.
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
  const noShadow = m => { m.g.traverse(o => { o.castShadow = false; }); return m; };   // the cross shadow on the wall read as a finger (23/12)
  // ================================================================ parts kept from halashon-54
  const SHAPES = {"house":[["#1c1c24",[[-1.1,-0.85],[1.1,-0.85],[1.1,-0.75],[-1.1,-0.75]]],["#b9b2a4",[[-1.0850000000000002,-0.835],[1.0850000000000002,-0.835],[1.0850000000000002,-0.765],[-1.0850000000000002,-0.765]]],["#1c1c24",[[-0.99,-0.75],[0.99,-0.75],[0.99,-0.65],[-0.99,-0.65]]],["#b9b2a4",[[-0.975,-0.735],[0.975,-0.735],[0.975,-0.665],[-0.975,-0.665]]],["#1c1c24",[[-0.9,-0.65],[0.9,-0.65],[0.9,-0.55],[-0.9,-0.55]]],["#b9b2a4",[[-0.885,-0.635],[0.885,-0.635],[0.885,-0.5650000000000001],[-0.885,-0.5650000000000001]]],["#1c1c24",[[-0.86,-0.55],[0.86,-0.55],[0.86,0.2],[-0.86,0.2]]],["#d8c59c",[[-0.84,-0.55],[0.84,-0.55],[0.84,0.2],[-0.84,0.2]]],["#1c1c24",[[-0.8049999999999999,-0.55],[-0.635,-0.55],[-0.635,0.2],[-0.8049999999999999,0.2]]],["#fffaf0",[[-0.7849999999999999,-0.55],[-0.655,-0.55],[-0.655,0.2],[-0.7849999999999999,0.2]]],["#fffaf0",[[-0.82,0.11],[-0.62,0.11],[-0.62,0.17],[-0.82,0.17]]],["#fffaf0",[[-0.82,-0.54],[-0.62,-0.54],[-0.62,-0.49],[-0.82,-0.49]]],["#cfc6b2",[[-0.74,-0.48],[-0.708,-0.48],[-0.708,0.1],[-0.74,0.1]]],["#1c1c24",[[-0.515,-0.55],[-0.345,-0.55],[-0.345,0.2],[-0.515,0.2]]],["#fffaf0",[[-0.495,-0.55],[-0.365,-0.55],[-0.365,0.2],[-0.495,0.2]]],["#fffaf0",[[-0.53,0.11],[-0.32999999999999996,0.11],[-0.32999999999999996,0.17],[-0.53,0.17]]],["#fffaf0",[[-0.53,-0.54],[-0.32999999999999996,-0.54],[-0.32999999999999996,-0.49],[-0.53,-0.49]]],["#cfc6b2",[[-0.45,-0.48],[-0.418,-0.48],[-0.418,0.1],[-0.45,0.1]]],["#1c1c24",[[0.345,-0.55],[0.515,-0.55],[0.515,0.2],[0.345,0.2]]],["#fffaf0",[[0.365,-0.55],[0.495,-0.55],[0.495,0.2],[0.365,0.2]]],["#fffaf0",[[0.32999999999999996,0.11],[0.53,0.11],[0.53,0.17],[0.32999999999999996,0.17]]],["#fffaf0",[[0.32999999999999996,-0.54],[0.53,-0.54],[0.53,-0.49],[0.32999999999999996,-0.49]]],["#cfc6b2",[[0.41,-0.48],[0.442,-0.48],[0.442,0.1],[0.41,0.1]]],["#1c1c24",[[0.635,-0.55],[0.8049999999999999,-0.55],[0.8049999999999999,0.2],[0.635,0.2]]],["#fffaf0",[[0.655,-0.55],[0.7849999999999999,-0.55],[0.7849999999999999,0.2],[0.655,0.2]]],["#fffaf0",[[0.62,0.11],[0.82,0.11],[0.82,0.17],[0.62,0.17]]],["#fffaf0",[[0.62,-0.54],[0.82,-0.54],[0.82,-0.49],[0.62,-0.49]]],["#cfc6b2",[[0.7,-0.48],[0.732,-0.48],[0.732,0.1],[0.7,0.1]]],["#1c1c24",[[-0.96,0.2],[0.96,0.2],[0.96,0.66],[-0.96,0.66]]],["#efe4c8",[[-0.94,0.22],[0.94,0.22],[0.94,0.64],[-0.94,0.64]]],["#1c1c24",[[-1.11,0.64],[1.11,0.64],[0,1.16]]],["#b0553a",[[-0.98,0.675],[0.98,0.675],[0,1.11]]],["#efe4c8",[[-0.62,0.71],[0.62,0.71],[0,0.99]]],["#1c1c24",[[-0.3,-0.55],[0.3,-0.55],[0.3,0.09],[-0.3,0.09]]]],"door":[["#4a2a14",[[0,-0.55],[0.54,-0.55],[0.54,0.06],[0,0.06]]],["#8a5a2a",[[0.035,-0.52],[0.505,-0.52],[0.505,0.03],[0.035,0.03]]],["#6e4520",[[0.09,-0.46],[0.45,-0.46],[0.45,-0.27],[0.09,-0.27]]],["#6e4520",[[0.09,-0.22],[0.45,-0.22],[0.45,-0.03],[0.09,-0.03]]],["#ffd23a",[[0.463,-0.245],[0.459,-0.229],[0.447,-0.216],[0.43,-0.212],[0.413,-0.216],[0.401,-0.229],[0.397,-0.245],[0.401,-0.262],[0.413,-0.274],[0.43,-0.278],[0.447,-0.274],[0.459,-0.262]]]],"seal":[["#7a1420",[[-0.1,-0.02],[-0.2,-0.42],[-0.11,-0.36],[-0.05,-0.45],[0.02,-0.04]]],["#9c1c2a",[[-0.02,-0.04],[0.05,-0.45],[0.11,-0.36],[0.2,-0.42],[0.1,-0.02]]],["#5e0f18",[[0.2,0.0],[0.219,0.05],[0.18,0.087],[0.176,0.14],[0.125,0.156],[0.098,0.203],[0.045,0.195],[0.0,0.225],[-0.045,0.195],[-0.098,0.203],[-0.125,0.156],[-0.176,0.14],[-0.18,0.087],[-0.219,0.05],[-0.2,0.0],[-0.219,-0.05],[-0.18,-0.087],[-0.176,-0.14],[-0.125,-0.156],[-0.098,-0.203],[-0.045,-0.195],[-0.0,-0.225],[0.045,-0.195],[0.098,-0.203],[0.125,-0.156],[0.176,-0.14],[0.18,-0.087],[0.219,-0.05]]],["#9c1c2a",[[0.14,0.0],[0.136,0.031],[0.126,0.061],[0.109,0.087],[0.087,0.109],[0.061,0.126],[0.031,0.136],[0.0,0.14],[-0.031,0.136],[-0.061,0.126],[-0.087,0.109],[-0.109,0.087],[-0.126,0.061],[-0.136,0.031],[-0.14,0.0],[-0.136,-0.031],[-0.126,-0.061],[-0.109,-0.087],[-0.087,-0.109],[-0.061,-0.126],[-0.031,-0.136],[-0.0,-0.14],[0.031,-0.136],[0.061,-0.126],[0.087,-0.109],[0.109,-0.087],[0.126,-0.061],[0.136,-0.031]]],["#c4404c",[[0.075,0.0],[0.073,0.017],[0.068,0.033],[0.059,0.047],[0.047,0.059],[0.033,0.068],[0.017,0.073],[0.0,0.075],[-0.017,0.073],[-0.033,0.068],[-0.047,0.059],[-0.059,0.047],[-0.068,0.033],[-0.073,0.017],[-0.075,0.0],[-0.073,-0.017],[-0.068,-0.033],[-0.059,-0.047],[-0.047,-0.059],[-0.033,-0.068],[-0.017,-0.073],[-0.0,-0.075],[0.017,-0.073],[0.033,-0.068],[0.047,-0.059],[0.059,-0.047],[0.068,-0.033],[0.073,-0.017]]],["#9c1c2a",[[0.045,0.0],[0.044,0.01],[0.041,0.02],[0.035,0.028],[0.028,0.035],[0.02,0.041],[0.01,0.044],[0.0,0.045],[-0.01,0.044],[-0.02,0.041],[-0.028,0.035],[-0.035,0.028],[-0.041,0.02],[-0.044,0.01],[-0.045,0.0],[-0.044,-0.01],[-0.041,-0.02],[-0.035,-0.028],[-0.028,-0.035],[-0.02,-0.041],[-0.01,-0.044],[-0.0,-0.045],[0.01,-0.044],[0.02,-0.041],[0.028,-0.035],[0.035,-0.028],[0.041,-0.02],[0.044,-0.01]]]],"bulb":[["#e0a000",[[0.4,0.128],[0.4,0.07200000000000001],[0.54,0.07200000000000001],[0.54,0.128]]],["#e0a000",[[0.26304372260139575,0.4026417023478424],[0.3026417023478424,0.3630437226013958],[0.401636651713959,0.4620386719675124],[0.3620386719675124,0.5016366517139591]]],["#e0a000",[[-0.027999999999999976,0.5],[0.028000000000000025,0.5],[0.028000000000000035,0.64],[-0.027999999999999966,0.64]]],["#e0a000",[[-0.3026417023478423,0.3630437226013958],[-0.2630437226013957,0.4026417023478424],[-0.3620386719675123,0.5016366517139591],[-0.40163665171395896,0.4620386719675124]]],["#e0a000",[[-0.4,0.07200000000000006],[-0.4,0.12800000000000006],[-0.54,0.12800000000000009],[-0.54,0.07200000000000008]]],["#1c1c24",[[0.16,-0.24],[0.214,-0.138],[0.257,-0.09],[0.29,-0.035],[0.311,0.025],[0.32,0.089],[0.316,0.153],[0.299,0.215],[0.27,0.272],[0.23,0.322],[0.181,0.364],[0.125,0.395],[0.064,0.414],[0.0,0.42],[-0.064,0.414],[-0.125,0.395],[-0.181,0.364],[-0.23,0.322],[-0.27,0.272],[-0.299,0.215],[-0.316,0.153],[-0.32,0.089],[-0.311,0.025],[-0.29,-0.035],[-0.257,-0.09],[-0.214,-0.138],[-0.16,-0.24]]],["#ffd23a",[[0.125,-0.24],[0.191,-0.112],[0.229,-0.07],[0.258,-0.02],[0.277,0.033],[0.285,0.09],[0.281,0.147],[0.266,0.202],[0.24,0.253],[0.205,0.298],[0.161,0.335],[0.111,0.362],[0.057,0.379],[0.0,0.385],[-0.057,0.379],[-0.111,0.362],[-0.161,0.335],[-0.205,0.298],[-0.24,0.253],[-0.266,0.202],[-0.281,0.147],[-0.285,0.09],[-0.277,0.033],[-0.258,-0.02],[-0.229,-0.07],[-0.191,-0.112],[-0.125,-0.24]]],["#fff6c0",[[-0.03,0.19],[-0.035,0.217],[-0.051,0.239],[-0.073,0.255],[-0.1,0.26],[-0.127,0.255],[-0.149,0.239],[-0.165,0.217],[-0.17,0.19],[-0.165,0.163],[-0.149,0.141],[-0.127,0.125],[-0.1,0.12],[-0.073,0.125],[-0.051,0.141],[-0.035,0.163]]],["#8a5f00",[[-0.09,-0.22],[-0.07,-0.22],[-0.045,0.05],[0.0,-0.03],[0.045,0.05],[0.07,-0.22],[0.09,-0.22],[0.055,0.13],[0,0.05],[-0.055,0.13]]],["#1c1c24",[[-0.15,-0.45],[0.15,-0.45],[0.15,-0.23],[-0.15,-0.23]]],["#c9ced8",[[-0.125,-0.29],[0.125,-0.29],[0.125,-0.25],[-0.125,-0.25]]],["#c9ced8",[[-0.125,-0.35],[0.125,-0.35],[0.125,-0.31],[-0.125,-0.31]]],["#c9ced8",[[-0.125,-0.41],[0.125,-0.41],[0.125,-0.37],[-0.125,-0.37]]],["#1c1c24",[[-0.09,-0.45],[0.09,-0.45],[0.045,-0.52],[-0.045,-0.52]]]]};
  const IZ = -2.7, WZ = -2.45;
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
  // a plaque as a wall item
  function sign(Wd, name, x, y, w, text, col, fg, parent) {
    const g = item(Wd, name, x, y, parent), p = plaque(w, .44, text, col, fg || '#ffffff'); delete p.userData.box; g.add(p);
    return { g, p };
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
  const calm = (sd, durs, pt) => cuts([[6.3, 6.15, -3, 3], [5.9, 5.8, 3, -2], [6.2, 6.05, -2, 3], [5.95, 5.85, 2, -2]].map(([d0, d1, a0, a1], i) =>
    [durs[i], shot(0, durs[i], d0, d1, a0 * .6, a1 * .6, sd + i, i === 1 ? pt : undefined)]));
  const D14 = [3.5, 3.5, 3.5, 3.5], D16 = [4, 4, 4, 4];
  const start = () => { const Wd = mkWorld({}); const S = stage(Wd); Wd.center = [0, 1.7]; /* heroes further apart and a little smaller: a wide free column for the diagrams */
    const KG = 1.1, KB = .82, gs = v => S.gr.g.scale.setScalar(KG * Math.max(.001, v)), bs = v => S.bx.g.scale.setScalar(KB * Math.max(.001, v));
    S.gr.set = gs; S.bx.set = bs; gs(1); bs(1); S.gr.g.position.x = 2.08; S.bx.g.position.x = -2.12; S.bx.g.position.y = TOP + .425 * KB; return [Wd, S]; };

  // flat layered artwork from the same outline points that were checked as silhouettes
  function art(to, parts, x, y, k, z) {
    const g = new THREE.Group(); g.position.set(x, y, z || 0); g.scale.set(k, k, 1); to.add(g);
    parts.forEach(([col, pts], i) => { const s = new THREE.Shape(); pts.forEach(([px, py], j) => j ? s.lineTo(px, py) : s.moveTo(px, py)); s.closePath();
      const m = new THREE.Mesh(new THREE.ExtrudeGeometry(s, { depth: .004, bevelEnabled: false }), matOf(new THREE.Color(col).getHex())); m.position.z = i * .0025; m.castShadow = false; g.add(m); });
    return g;
  }
  const slab = (to, w, h, x, y, z, col) => { const m = box(w, h, .02, col); m.position.set(x, y, z || 0); m.castShadow = false; to.add(m); return m; };
  // the flat wall balance: pans[0] = right = "לזכות", pans[1] = left = "לחובה"
  function scale(Wd, x, y, o) {
    const half = o.half || .8, tw = o.tray || .74, sd = tw * .43;
    const g = item(Wd, 'scale', x, y);
    if (o.labels) plate(Wd, g, Math.max(2.54, 2 * half + tw + .1), 1.6, 0, -.4); else plate(Wd, g, 2.54, 1.18, 0, -.2);
    slab(g, .1, .9, 0, -.16, .01, 0x6a4420); slab(g, .7, .12, 0, -.64, .02, 0x6a4420);
    const beam = new THREE.Group(); beam.position.set(0, .29, .05); g.add(beam); slab(beam, 2 * half + .1, .08, 0, 0, 0, 0x8a5a2a);
    const pans = [1, -1].map(sx => { const p = new THREE.Group(); p.position.z = .07; g.add(p);
      for (const d of [-sd, sd]) { const c = slab(p, .03, Math.hypot(d, .74), d / 2, -.37, 0, DKG); c.rotation.z = Math.atan2(d, .74); }
      const tray = slab(p, tw, .1, 0, -.78, .01, 0xc9a050); tray.material = tray.material.clone();
      if (o.labels) { const lab = plaque(.92, .43, sx > 0 ? 'לזכות' : 'לחובה', sx > 0 ? 0xe0a92a : 0x6d6d78, sx > 0 ? '#3a2400' : '#ffffff'); delete lab.userData.box; lab.position.set(0, -1.08, .02); p.add(lab); }
      return { p, sx, tray }; });
    art(g, [['#d9a441', [[-.09, -.13], [.09, -.13], [0, 0]]]], 0, .29, 1, .1);
    const S_ = { g, pans, set(ang) { beam.rotation.z = ang; for (const q of pans) q.p.position.set(q.sx * half * Math.cos(ang), .29 + q.sx * half * Math.sin(ang), .07); } };
    S_.set(0); return S_;
  }
  const TRAY = new THREE.Color(0xc9a050), TRAYL = new THREE.Color(0xffd23a);

  // ================================================================ halashon-55 props
  // the ruling: cream sheet, header plaque, grey text lines, dark-red wax seal with a ribbon
  function ruling(to, w, h) {
    const g = new THREE.Group(); to.add(g); const a = w / 2, b = h / 2;
    slab(g, w + .06, h + .06, 0, 0, 0, DARK); slab(g, w, h, 0, 0, .012, 0xfbf1d3);
    const hd = plaque(Math.min(w * .9, 1.2), .43, 'פסק דין', 0x6b4a1f, '#fff3d0'); delete hd.userData.box; hd.position.set(0, b - .3, .07); g.add(hd);
    const top = b - .66, bot = -b + .14, lines = [];
    for (let i = 0; i < 4; i++) { const m = slab(g, w * .76, .05, 0, mix(top, bot + .1, i / 3), .028, 0x8d8d96); lines.push(m); }
    const k = Math.min(1, w / 1.6); art(g, SHAPES.seal, -a + .3 * k, -b + .36 * k, k, .04);
    // set(t, f): the lines gently breathe; f 0..1 rewrites them (new lengths, gold)
    const C0 = new THREE.Color(0x8d8d96), C1 = new THREE.Color(0xc07a10);
    lines.forEach(m => { m.material = m.material.clone(); });
    return { g, lines, set(t, f) { const q = f || 0;
      lines.forEach((m, i) => { const len = mix([1, .9, 1, .6][i], [.55, 1, .7, 1][i], sm(clamp01(q * 4 - i))) * (1 + .025 * Math.sin(t * 3 + i));
        m.scale.x = len; m.position.x = w * .38 * (1 - len); m.material.color.copy(C0).lerp(C1, sm(clamp01(q * 4 - i))); }); } };
  }
  // the beit din building: steps, columns, roof, the sign above the door; open 0..1 = the door opens onto warm light
  function court(to, k) {
    const g = new THREE.Group(); g.scale.set(k, k, 1); to.add(g);
    art(g, SHAPES.house, 0, 0, 1, .0);
    const lt = slab(g, .54, .61, 0, -.245, .12, 0xffe27a); lt.material = new THREE.MeshBasicMaterial({ color: 0xffe27a });
    const leaf = art(g, SHAPES.door, -.27, 0, 1, .135);
    const sg = plaque(1.2 / k, .43 / k, 'בית דין', 0x6b4a1f, '#fff3d0'); delete sg.userData.box; sg.position.set(0, .43, .17); g.add(sg);
    return { g, set(t, open) { const o = clamp01(open || 0); leaf.scale.x = mix(1, .3, o); lt.visible = o > .02;
      lt.material.color.setHex(0xffe27a).multiplyScalar(.94 + .06 * Math.sin(t * 5)); } };
  }
  // one claim: a rounded gold tile with its word(s); two words are stacked, first on top
  function tile(to, words, w, h, col) {
    const g = new THREE.Group(); to.add(g);
    const shape = (p, c, z, d) => { const a = w / 2 + p, b = h / 2 + p, r = .11 + p, s = new THREE.Shape();
      s.moveTo(-a + r, b); s.lineTo(a - r, b); s.quadraticCurveTo(a, b, a, b - r); s.lineTo(a, -b + r); s.quadraticCurveTo(a, -b, a - r, -b);
      s.lineTo(-a + r, -b); s.quadraticCurveTo(-a, -b, -a, -b + r); s.lineTo(-a, b - r); s.quadraticCurveTo(-a, b, -a + r, b);
      extr(s, d, c, z, g).castShadow = false; };
    shape(.028, DARK, 0, .03); shape(0, col, .01, .03);
    const n = words.length;
    words.forEach((word, i) => { const m = wordPlane(word, w * .92, h / n * .92, '#3a2400', .05); m.position.y = (n - 1) / 2 * h / n * .9 - i * h / n * .9; g.add(m); });
    return g;
  }
  // a dark zig-zag arc that draws itself from right to left
  function arcZig(Wd, x, y, w, h) {
    const g = item(Wd, 'zigzag', x, y), m = zig(w, h, .12, 4, 1); m.rotation.z = PI; g.add(m);
    return { g, set(t, pr) { m.userData.setP(pr); m.position.y = .03 * Math.sin(t * 6); m.position.x = .025 * Math.sin(t * 4); } };
  }
  // the calm gold wave
  function wavePlane(w, h, col) {
    const g = new THREE.Group(), n = 26, segs = [], mat = new THREE.MeshBasicMaterial({ color: col });
    for (let i = 0; i < n; i++) { const m = new THREE.Mesh(new THREE.BoxGeometry(w / n * 1.5, .085, .01), mat); g.add(m); segs.push(m); }
    return { g, set(t, pr) { const Y = u => h / 2 * Math.sin(u * PI * 4 - t * 3);
      segs.forEach((m, i) => { const u = (i + .5) / n, du = .5 / n; m.position.set(w / 2 - u * w, Y(u), i * .0004);
        m.rotation.z = -Math.atan2(Y(u + du) - Y(u - du), w / n); m.visible = pr * n > i + .05; }); } };
  }
  const redCross = Wd => ({ ck: noShadow(mark3d(Wd, 'cross', .6)), sk: shock(Wd, 0xff8a8a) });
  const pop = (o, t, a, base) => { const v = popE(P(a, a + .7, t)); o.visible = v > .01; o.scale.setScalar(Math.max(.001, v) * (base || 1)); };

  // ================================================================ HOOK (14 s): close-up on the bubble hero, pull out to both heroes and the ruling; "?"
  function hook(dur) {
    const [Wd, S] = start(), q = tagOne(Wd, ['?'], TAG_GOLD);
    Wd.noQ = true;
    const G = item(Wd, 'ruling', -.1, 1.7); plate(Wd, G, 2.4, 1.58); const R = ruling(G, 2.3, 1.48);
    const hi = f => t => { const r = f(t); return Object.assign({}, r, { look: [r.look[0], r.look[1] - .08, r.look[2]] }); };
    Wd.mustSee = [{ g: G, name: 'ruling', from: 4.2, to: 13.9, minW: .22 }];
    Wd.on(t => {
      G.visible = t >= 4; R.set(t, 0); G.position.y = 1.7 + .02 * Math.sin(t * 2.4);
      S.gr.set(1 + .02 * Math.sin(t * 5)); S.gr.g.rotation.z = Math.sin(t * 5) * .03;
      S.gr.f.set(t, { smile: -.4, talk: talkAmt(t, 15), look: [-1, .2] });
      S.bx.f.set(t, { smile: mix(.4, -.2, sm(P(7.5, 9, t))), talk: 0, look: [1, .5] });
      q.set(popE(P(9, 9.7, t)));
    });
    Wd.cam = cuts([
      [4, HH(pullOut([GX + .42, 1.45 + LIFT, HZ], { dur: 4, dist0: 3.6, dist1: 5.4, h0: .1, h1: .6, a0: 3, a1: -3, fov0: 36, fov1: 42 }), 51)],
      [3.5, hi(shot(0, 3.5, 6.1, 5.95, -1.2, 1.2, 52))],
      [3.5, hi(shot(0, 3.5, 5.75, 5.6, 1.2, -1, 53))],
      [3, hi(shot(0, 3, 6.0, 5.85, 1, -1, 54))]]);
    return Wd;
  }

  // ================================================================ BEAT 1 (14): the ruling large in the middle; the bubble sends a dark zig-zag toward it; a dim "טעו!"
  function beat1(dur) {
    const [Wd, S] = start();
    const G = item(Wd, 'ruling', -.45, 1.72); plate(Wd, G, 2.4, 1.58); const R = ruling(G, 2.3, 1.48);
    const Z = arcZig(Wd, 1.3, 1.72, .8, .4);
    const tau = sign(Wd, 'plaque tau', 1.36, 2.34, .82, 'טעו!', 0xa7a7b0, '#3a3a44');
    Wd.mustSee = [{ g: G, name: 'ruling', from: .8, to: 13.9, minW: .22 }, { g: tau.g, name: 'plaque tau', from: 4.0, to: 13.9, minW: .06 }];
    Wd.on(t => {
      R.set(t, 0); G.scale.setScalar(1 + .008 * Math.sin(t * 3));
      Z.set(t, sm(P(1.4, 2.8, t)));
      pop(tau.g, t, 3.0, 1 + .025 * Math.sin(t * 3));
      S.gr.f.set(t, { smile: -.3, talk: talkAmt(t, 15), look: [-1, .3] });
      S.bx.f.set(t, { smile: 0, talk: 0, look: [1, .5] });
    });
    Wd.cam = calm(31, D14, 3.2);
    return Wd;
  }

  // ================================================================ BEAT 2 (14): the even balance; one claim slides into a pan and the beam tips; then the ruling rewrites its lines
  function beat2(dur) {
    const [Wd, S] = start();
    const B = scale(Wd, .6, 2.0, {});
    const G = item(Wd, 'ruling', -1.38, 1.55); plate(Wd, G, 1.2, 1.28); const R = ruling(G, 1.14, 1.2);
    const T = item(Wd, '', .05, -.22, B.g); const tl = tile(T, ['טענה'], .66, .42, 0xffd23a);
    Wd.mustSee = [{ g: B.g, name: 'balance scale', from: .8, to: 13.9, minW: .26 }, { g: T, name: 'claim tile', from: 2.0, to: 13.9, minW: .055 }];
    Wd.on(t => {
      const inn = sm(P(2.6, 4.8, t)), tip = sm(P(4.6, 6.0, t));
      B.set(-.16 * tip + .01 * Math.sin(t * 2.6));
      const p = B.pans[1].p.position, tx = .6 + p.x, ty = 2.0 + p.y - .5;
      T.position.set(mix(.65, tx, inn) - .6, mix(ty, ty, inn) - 2.0 + .02 * Math.sin(t * 4) * (1 - inn), .2);
      pop(tl, t, 1.0, 1 + .03 * Math.sin(t * 4));
      R.set(t, P(6.2, 9.5, t)); G.scale.setScalar(1 + .03 * sm(P(6.2, 7, t)) * Math.sin(t * 3));
      tint(B.pans[1].tray, TRAY, TRAYL, tip * (.7 + .3 * Math.sin(t * 4)));
      S.gr.f.set(t, { smile: 0, talk: talkAmt(t, 15), look: [-1, .3] });
      S.bx.f.set(t, { smile: .15, talk: 0, look: [inn > .5 ? 1 : .5, .6], surprise: .5 * sm(P(5.8, 6.3, t)) * (1 - sm(P(9, 10, t))) });
    });
    Wd.cam = calm(41, D14, 6.0);
    return Wd;
  }

  // ================================================================ BEAT 3 (14, bad): "טעו!" lands beside the heart, the heart gets a dark zig-zag; the beit din stands closed and unasked; cross at "טעו!"
  function beat3(dur) {
    const [Wd, S] = start();
    const hg = item(Wd, 'heart', -1.0, 2.0); plate(Wd, hg, 1.3, 1.08);
    const hp = heartPlane(1.22, 1.0); hg.add(hp);
    const z = zig(.68, .34, .16, 8, 2); z.position.set(0, .08, .03); hg.add(z);
    const H = item(Wd, 'beit din', .95, 1.32); plate(Wd, H, 1.79, 1.37, 0, .24); const C = court(H, .8);
    const tau = sign(Wd, 'plaque tau', -1.15, 1.1, .82, 'טעו!', 0xc0283a, '#ffffff');
    const no = sign(Wd, 'plaque lo shaalu', .95, 2.5, 1.2, 'לא שאלו', 0xa7a7b0, '#3a3a44');
    const X = redCross(Wd);
    Wd.mustSee = [{ g: hg, name: 'heart outline', from: .8, to: 13.9, minW: .12 }, { g: H, name: 'beit din', from: .8, to: 13.9, minW: .16 },
      { g: tau.g, name: 'plaque tau', from: 3.6, to: 13.9, minW: .06 }, { g: no.g, name: 'plaque lo shaalu', from: 5.6, to: 13.9, minW: .035 }];
    Wd.on(t => {
      hp.userData.set(0, '#fdeaea'); hg.scale.setScalar(1 + .025 * Math.sin(t * 3.4));
      const fly = sm(P(1.0, 3.0, t));
      tau.g.visible = t > 1.0;
      tau.g.position.set(mix(-.45, -1.15, fly), mix(1.1, 1.1, fly) + .02 * Math.sin(PI * fly) + .015 * Math.sin(t * 4), IZ);
      z.userData.setP(sm(P(3.0, 4.6, t))); z.position.x = .012 * Math.sin(t * 7);
      C.set(t, 0);
      pop(no.g, t, 4.6, 1 + .015 * Math.sin(t * 2));
      markAt(t, X.ck, X.sk, tau.g, -.68, 0, 3.8, .65);
      const hit = sm(P(4.0, 4.6, t)) * (1 - sm(P(8, 10, t)));
      S.gr.f.set(t, { smile: -.6, talk: talkAmt(t, 15), look: [-1, .3], surprise: hit * .5 });
      S.bx.f.set(t, { smile: -.6 * sm(P(2.6, 4, t)), talk: 0, look: [.8, .6], surprise: hit });
    });
    Wd.cam = calm(51, D14, 4.2);
    return Wd;
  }

  // ================================================================ BEAT 4 (16, good): right pan "לזכות": "כל אדם" slides in, then the larger gold "תלמיד חכם"; it sinks deep and shines; check
  function beat4(dur) {
    const [Wd, S] = start();
    const B = scale(Wd, -.14, 2.12, { labels: true, half: .84, tray: 1.18 });
    const a = tile(B.g, ['כל', 'אדם'], .46, .6, 0xe6d3a0), b = tile(B.g, ['תלמיד', 'חכם'], .6, .7, 0xffd23a);
    const M = mkCheck(Wd);
    Wd.mustSee = [{ g: B.g, name: 'balance scale', from: .8, to: 15.9, minW: .26 }];
    Wd.on(t => {
      const i1 = sm(P(1.2, 2.8, t)), s1 = sm(P(2.6, 3.4, t)), i2 = sm(P(3.4, 4.8, t)), s2 = sm(P(4.6, 5.8, t));
      B.set(-.09 * s1 - .2 * s2 + .008 * Math.sin(t * 2.6));
      const p = B.pans[0].p.position, fl = p.y - .73;
      a.visible = t > 1.0; b.visible = t > 3.2;
      a.position.set(mix(-.1, p.x + .3, i1), fl + .3 + .2 * (1 - i1), .16);
      b.position.set(mix(-.2, p.x - .27, i2), fl + .35 + .2 * (1 - i2), .2);
      b.scale.setScalar(1 + .035 * s2 * Math.sin(t * 4));
      tint(B.pans[0].tray, TRAY, TRAYL, s2 * (.7 + .3 * Math.sin(t * 4)));
      markAt(t, M.ck, M.sk, B.pans[0].p, .8, -1.08, 5.9, .6);
      S.gr.f.set(t, { smile: .6 * s2, talk: talkAmt(t, 15) * (1 - s2 * .6), look: [-1, .3] });
      S.bx.f.set(t, { smile: mix(0, 1, s2), talk: talkAmt(t, 24) * (t > 6 && t < 12 ? .8 : 0), look: [.8, .5] });
    });
    Wd.cam = calm(61, D16, 6.8);
    return Wd;
  }

  // ================================================================ BEAT 5 (14, good): the zig-zag turns into a calm gold wave, "בנחת"; three claims go into the open door and the ruling comes out; check
  function beat5(dur) {
    const [Wd, S] = start();
    const H = item(Wd, 'beit din', -1.06, 1.52); plate(Wd, H, 2.0, 1.54, 0, .27); const C = court(H, .9);
    const Z = arcZig(Wd, 1.38, 2.32, .85, .34); Z.g.userData.box = 'zigzag to wave';
    const W = item(Wd, '', 0, 0, Z.g), wv = wavePlane(.95, .24, 0xd99a10); W.add(wv.g);
    const calmP = sign(Wd, 'plaque benachat', .41, 2.4, .86, 'בנחת', 0xe0a92a, '#3a2400');
    const row = item(Wd, 'claim row', 0, 0); const tiles = [1.56, 1.04, .52].map((x, i) => { const T = item(Wd, '', x, 1.36, row); return { T, x, m: tile(T, ['טענה'], .46, .4, 0xffd23a), i }; });
    const G = item(Wd, 'ruling', 1.02, 1.45); plate(Wd, G, 1.08, 1.2); const R = ruling(G, 1.02, 1.14);
    const M = mkCheck(Wd);
    Wd.mustSee = [{ g: H, name: 'beit din', from: .8, to: 13.9, minW: .18 }, { g: G, name: 'ruling', from: 6.0, to: 13.9, minW: .09 },
      { g: calmP.g, name: 'plaque benachat', from: 3.2, to: 13.9, minW: .07 }];
    Wd.on(t => {
      const turn = sm(P(1.4, 2.6, t));
      Z.set(t, sm(P(.3, 1.1, t)) * (1 - turn)); wv.set(t, turn);
      pop(calmP.g, t, 2.2, 1 + .02 * Math.sin(t * 3));
      C.set(t, sm(P(2.0, 2.8, t)));
      tiles.forEach(o => { const a = 2.2 + (2 - o.i) * .4, u = sm(P(a + .6, a + 1.9, t));   // the row goes right to left into the door
        o.T.position.set(mix(o.x, -1.06, u), mix(1.36, 1.3, u) + .02 * Math.sin(t * 4 + o.i), .24);
        pop(o.m, t, 1.0 + o.i * .3, mix(1, .5, u)); if (u > .985) o.m.visible = false; });
      // the ruling comes out of the door once the claims are inside
      const out = sm(P(4.6, 5.9, t));
      G.visible = out > .01;
      G.position.set(mix(-1.06, 1.02, out), mix(1.3, 1.45, out) + .02 * Math.sin(t * 2.4), IZ + .2 * (1 - out));
      G.scale.setScalar(mix(.2, 1, out)); R.set(t, 0);
      markAt(t, M.ck, M.sk, G, -.78, .34, 6.2, .6);
      S.gr.f.set(t, { smile: mix(-.3, 1, turn), talk: talkAmt(t, 15) * (1 - out * .7), look: [-1, .3] });
      S.bx.f.set(t, { smile: mix(0, .9, turn), talk: talkAmt(t, 24) * (t > 3 && t < 10 ? .8 : 0), look: [.8, .5] });
    });
    Wd.cam = calm(71, D14, 9.0);
    return Wd;
  }

  // the flat light bulb
  const bulb = (to, x, y, k) => art(to, SHAPES.bulb, x, y, k, .05);

  // ================================================================ BEAT 6 (14, good): the ruling and a "?" slide to the beit din; the door opens; a bulb lights: "הטעם"; check
  function beat6(dur) {
    const [Wd, S] = start();
    const H = item(Wd, 'beit din', -1.06, 1.52); plate(Wd, H, 2.0, 1.54, 0, .27); const C = court(H, .9);
    const G = item(Wd, 'ruling', .9, 1.42); plate(Wd, G, 1.0, 1.16); const R = ruling(G, .94, 1.14);
    const qm = item(Wd, 'question mark', .9, 2.31), qp = wordPlane('?', .46, .5, '#8a5200', .06); qm.add(qp);
    const L = item(Wd, 'bulb', 1.55, 2.28); plate(Wd, L, .66, .7); bulb(L, 0, -.02, .62);
    const glow = slab(L, .02, .02, 0, 0, 0, 0xffe27a); glow.visible = false;
    const why = sign(Wd, 'plaque hataam', 1.55, 1.68, .86, 'הטעם', 0xe0a92a, '#3a2400');
    const M = mkCheck(Wd);
    Wd.mustSee = [{ g: H, name: 'beit din', from: .8, to: 13.9, minW: .2 }, { g: why.g, name: 'plaque hataam', from: 6.0, to: 13.9, minW: .065 }, { g: G, name: 'ruling', from: 3.4, to: 13.9, minW: .08 }];
    Wd.on(t => {
      const go = sm(P(1.0, 3.0, t)), dx = mix(.1, -.35, go);
      G.position.set(.9 + dx, 1.42 + .02 * Math.sin(t * 2.4), IZ); R.set(t, 0);
      const fade = sm(P(5.4, 6.6, t));
      qm.position.set(.9 + dx, 2.31 + .015 * Math.sin(t * 4), IZ); qp.material.transparent = true; qp.material.opacity = 1 - fade; qm.visible = fade < .98;
      C.set(t, sm(P(3.0, 4.2, t)));
      pop(L, t, 4.4, 1 + .045 * Math.sin(t * 5));
      pop(why.g, t, 4.9, 1 + .02 * Math.sin(t * 3));
      markAt(t, M.ck, M.sk, why.g, 0, -.54, 6.2, .6);
      S.gr.f.set(t, { smile: mix(0, 1, fade), talk: talkAmt(t, 15) * (1 - fade * .7), look: [-1, .3] });
      S.bx.f.set(t, { smile: mix(.1, 1, fade), talk: talkAmt(t, 24) * (t > 4 && t < 11 ? .8 : 0), look: [.8, .5] });
    });
    Wd.cam = calm(81, D14, 6.4);
    return Wd;
  }

  // ================================================================ ANSWER (20 s): the balance tipped to "לזכות", the beit din with an open door; both heroes smiling
  function answer(dur) {
    const [Wd, S] = start();
    const B = scale(Wd, 4.35, 3.77, { labels: true }); B.g.scale.setScalar(.95);
    const w = tile(B.g, ['תלמיד', 'חכם'], .52, .62, 0xffd23a);
    const H = item(Wd, 'beit din', -4.55, 3.2); plate(Wd, H, 2.0, 1.84); const C = court(H, .9);
    S.gr.g.position.x = 3.05; S.bx.g.position.x = -3.05;
    Wd.center = [0, 1.6]; Wd.ansD = 6.4;
    Wd.mustSee = [{ g: B.g, name: 'balance scale', from: 1.5, to: 19.9, minW: .1 }, { g: H, name: 'beit din', from: 1.5, to: 19.9, minW: .08 }];
    Wd.on(t => {
      B.set(-.17 + .015 * Math.sin(t * 2.2));
      const p = B.pans[0].p.position; w.position.set(p.x, p.y - .42, .16);
      tint(B.pans[0].tray, TRAY, TRAYL, .75 + .25 * Math.sin(t * 4));
      C.set(t, sm(P(1.0, 2.4, t)));
      H.scale.setScalar(1 + .012 * Math.sin(t * 3));
      S.gr.set(1 + .015 * Math.sin(t * 2)); S.bx.set(1 + .015 * Math.sin(t * 2 + 1));
      S.gr.f.set(t, { smile: .9, talk: 0, look: [-.5, 0] });
      S.bx.f.set(t, { smile: .9, talk: 0, look: [.5, 0] });
    });
    Wd.camAns = cuts([[20, HH(K.crane([0, 1.8, .4], { dur: 20, dist0: 7.0, dist1: 6.85, h0: 0, h1: .3, a0: 2, a1: -2, fov0: 42, fov1: 42, ease: 'out' }), 25)]]);
    return Wd;
  }


  const clean = fn => dur => {
    const Wd = fn(dur), p = new THREE.Vector3(); Wd.scene.updateMatrixWorld(true);
    Wd.scene.traverse(o => { if (!o.isMesh) return; o.getWorldPosition(p); if (p.z < -2.2 && !(o.geometry.parameters && o.geometry.parameters.width > 8)) o.castShadow = false; });
    return Wd;
  };
  return { hook: clean(hook), scenes: [beat1, beat2, beat3, beat4, beat5, beat6].map(clean), answer: clean(answer) };
};

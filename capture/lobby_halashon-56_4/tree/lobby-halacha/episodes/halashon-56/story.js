// halashon-56 story (30/12/2026): Chafetz Chaim LH 6:9 - an old story about a person. Talking objects only. Storyboard: storyboards_v57.md section B. Copied from halashon-55.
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
  // flat icons: the same outline points that were checked as silhouettes
  const SHAPES = {"card":[["#1c1c24",[[0.6,0.27],[0.595,0.297],[0.579,0.319],[0.557,0.335],[0.53,0.34],[-0.53,0.34],[-0.557,0.335],[-0.579,0.319],[-0.595,0.297],[-0.6,0.27],[-0.6,-0.27],[-0.595,-0.297],[-0.579,-0.319],[-0.557,-0.335],[-0.53,-0.34],[0.53,-0.34],[0.557,-0.335],[0.579,-0.319],[0.595,-0.297],[0.6,-0.27]]],["#d9a441",[[0.578,0.263],[0.574,0.284],[0.562,0.302],[0.544,0.314],[0.523,0.318],[-0.523,0.318],[-0.544,0.314],[-0.562,0.302],[-0.574,0.284],[-0.578,0.263],[-0.578,-0.263],[-0.574,-0.284],[-0.562,-0.302],[-0.544,-0.314],[-0.523,-0.318],[0.523,-0.318],[0.544,-0.314],[0.562,-0.302],[0.574,-0.284],[0.578,-0.263]]],["#fbf1d3",[[0.505,0.218],[0.503,0.229],[0.496,0.239],[0.486,0.246],[0.475,0.248],[-0.475,0.248],[-0.486,0.246],[-0.496,0.239],[-0.503,0.229],[-0.505,0.218],[-0.505,-0.218],[-0.503,-0.229],[-0.496,-0.239],[-0.486,-0.246],[-0.475,-0.248],[0.475,-0.248],[0.486,-0.246],[0.496,-0.239],[0.503,-0.229],[0.505,-0.218]]],["#8a5a10",[[-0.54,-0.318],[-0.502,-0.28],[-0.54,-0.24200000000000002],[-0.5780000000000001,-0.28]]],["#8a5a10",[[-0.54,0.24200000000000002],[-0.502,0.28],[-0.54,0.318],[-0.5780000000000001,0.28]]],["#8a5a10",[[0.54,-0.318],[0.5780000000000001,-0.28],[0.54,-0.24200000000000002],[0.502,-0.28]]],["#8a5a10",[[0.54,0.24200000000000002],[0.5780000000000001,0.28],[0.54,0.318],[0.502,0.28]]],["#d9a441",[[-0.3,-0.19],[0.3,-0.19],[0.3,-0.165],[-0.3,-0.165]]],["#d9a441",[[0,-0.214],[0.036,-0.178],[0,-0.142],[-0.036,-0.178]]]],"meter":[["#1c1c24",[[0.27,0.84],[0.265,0.863],[0.252,0.882],[0.233,0.895],[0.21,0.9],[-0.21,0.9],[-0.233,0.895],[-0.252,0.882],[-0.265,0.863],[-0.27,0.84],[-0.27,-0.76],[-0.265,-0.783],[-0.252,-0.802],[-0.233,-0.815],[-0.21,-0.82],[0.21,-0.82],[0.233,-0.815],[0.252,-0.802],[0.265,-0.783],[0.27,-0.76]]],["#efe4c8",[[0.245,0.83],[0.242,0.847],[0.232,0.862],[0.217,0.872],[0.2,0.875],[-0.2,0.875],[-0.217,0.872],[-0.232,0.862],[-0.242,0.847],[-0.245,0.83],[-0.245,-0.75],[-0.242,-0.767],[-0.232,-0.782],[-0.217,-0.792],[-0.2,-0.795],[0.2,-0.795],[0.217,-0.792],[0.232,-0.782],[0.242,-0.767],[0.245,-0.75]]],["#1c1c24",[[-0.215,-0.765],[0.215,-0.765],[0.215,-0.485],[-0.215,-0.485]]],["#a8762a",[[-0.195,-0.745],[0.195,-0.745],[0.195,-0.505],[-0.195,-0.505]]],["#1c1c24",[[-0.215,-0.44],[0.215,-0.44],[0.215,-0.16],[-0.215,-0.16]]],["#bd8a2e",[[-0.195,-0.42],[0.195,-0.42],[0.195,-0.18],[-0.195,-0.18]]],["#1c1c24",[[-0.215,-0.115],[0.215,-0.115],[0.215,0.165],[-0.215,0.165]]],["#d29e34",[[-0.195,-0.095],[0.195,-0.095],[0.195,0.145],[-0.195,0.145]]],["#1c1c24",[[-0.215,0.21],[0.215,0.21],[0.215,0.49],[-0.215,0.49]]],["#e6b23c",[[-0.195,0.23],[0.195,0.23],[0.195,0.47],[-0.195,0.47]]],["#1c1c24",[[-0.215,0.535],[0.215,0.535],[0.215,0.815],[-0.215,0.815]]],["#f8c847",[[-0.195,0.555],[0.195,0.555],[0.195,0.795],[-0.195,0.795]]],["#1c1c24",[[-0.38,-0.93],[0.38,-0.93],[0.38,-0.8],[-0.38,-0.8]]],["#8a5a2a",[[-0.36,-0.91],[0.36,-0.91],[0.36,-0.82],[-0.36,-0.82]]]],"book":[["#1c1c24",[[-0.62,-0.34],[-0.07,-0.34],[0,-0.41],[0.07,-0.34],[0.62,-0.34],[0.62,0.36],[-0.62,0.36]]],["#2f5fa8",[[-0.595,-0.315],[-0.06,-0.315],[0,-0.375],[0.06,-0.315],[0.595,-0.315],[0.595,0.335],[-0.595,0.335]]],["#1c1c24",[[-0.016,-0.315],[-0.155,-0.257],[-0.362,-0.247],[-0.564,-0.278],[-0.564,0.378],[-0.362,0.42],[-0.166,0.41],[-0.016,0.326]]],["#fdf8e8",[[-0.015,-0.3],[-0.15,-0.245],[-0.35,-0.235],[-0.545,-0.265],[-0.545,0.36],[-0.35,0.4],[-0.16,0.39],[-0.015,0.31]]],["#6d6d78",[[-0.47,0.236],[-0.09,0.236],[-0.09,0.264],[-0.47,0.264]]],["#6d6d78",[[-0.47,0.111],[-0.09,0.111],[-0.09,0.139],[-0.47,0.139]]],["#6d6d78",[[-0.47,-0.014],[-0.09,-0.014],[-0.09,0.014],[-0.47,0.014]]],["#6d6d78",[[-0.47,-0.139],[-0.09,-0.139],[-0.09,-0.111],[-0.47,-0.111]]],["#1c1c24",[[0.016,-0.315],[0.155,-0.257],[0.362,-0.247],[0.564,-0.278],[0.564,0.378],[0.362,0.42],[0.166,0.41],[0.016,0.326]]],["#fdf8e8",[[0.015,-0.3],[0.15,-0.245],[0.35,-0.235],[0.545,-0.265],[0.545,0.36],[0.35,0.4],[0.16,0.39],[0.015,0.31]]],["#6d6d78",[[0.09,0.236],[0.47,0.236],[0.47,0.264],[0.09,0.264]]],["#6d6d78",[[0.09,0.111],[0.47,0.111],[0.47,0.139],[0.09,0.139]]],["#6d6d78",[[0.09,-0.014],[0.47,-0.014],[0.47,0.014],[0.09,0.014]]],["#6d6d78",[[0.09,-0.139],[0.47,-0.139],[0.47,-0.111],[0.09,-0.111]]],["#8a6a3a",[[-0.012,-0.3],[0.012,-0.3],[0.012,0.32],[-0.012,0.32]]],["#c0283a",[[0.02,-0.28],[0.085,-0.28],[0.085,-0.5],[0.052,-0.455],[0.02,-0.5]]]],"case":[["#1c1c24",[[-0.23,0.2],[-0.23,0.42],[-0.17,0.47],[0.17,0.47],[0.23,0.42],[0.23,0.2],[0.13,0.2],[0.13,0.37],[-0.13,0.37],[-0.13,0.2]]],["#5a3416",[[-0.205,0.2],[-0.205,0.41],[-0.16,0.445],[0.16,0.445],[0.205,0.41],[0.205,0.2],[0.155,0.2],[0.155,0.395],[-0.155,0.395],[-0.155,0.2]]],["#1c1c24",[[0.62,0.18],[0.614,0.211],[0.597,0.237],[0.571,0.254],[0.54,0.26],[-0.54,0.26],[-0.571,0.254],[-0.597,0.237],[-0.614,0.211],[-0.62,0.18],[-0.62,-0.34],[-0.614,-0.371],[-0.597,-0.397],[-0.571,-0.414],[-0.54,-0.42],[0.54,-0.42],[0.571,-0.414],[0.597,-0.397],[0.614,-0.371],[0.62,-0.34]]],["#8a5226",[[0.595,0.17],[0.59,0.195],[0.576,0.216],[0.555,0.23],[0.53,0.235],[-0.53,0.235],[-0.555,0.23],[-0.576,0.216],[-0.59,0.195],[-0.595,0.17],[-0.595,-0.33],[-0.59,-0.355],[-0.576,-0.376],[-0.555,-0.39],[-0.53,-0.395],[0.53,-0.395],[0.555,-0.39],[0.576,-0.376],[0.59,-0.355],[0.595,-0.33]]],["#a8682f",[[-0.595,0.2],[-0.55,0.235],[0.55,0.235],[0.595,0.2],[0.595,0.02],[0.45,-0.05],[-0.45,-0.05],[-0.595,0.02]]],["#1c1c24",[[-0.45,-0.064],[0.45,-0.064],[0.45,-0.04],[-0.45,-0.04]]],["#1c1c24",[[-0.375,-0.14],[-0.225,-0.14],[-0.225,0.03],[-0.375,0.03]]],["#ffd23a",[[-0.355,-0.12],[-0.245,-0.12],[-0.245,0.01],[-0.355,0.01]]],["#8a5a10",[[-0.316,-0.085],[-0.284,-0.085],[-0.284,-0.03],[-0.316,-0.03]]],["#1c1c24",[[0.225,-0.14],[0.375,-0.14],[0.375,0.03],[0.225,0.03]]],["#ffd23a",[[0.245,-0.12],[0.355,-0.12],[0.355,0.01],[0.245,0.01]]],["#8a5a10",[[0.284,-0.085],[0.316,-0.085],[0.316,-0.03],[0.284,-0.03]]]],"strip":[["#1c1c24",[[-0.18,-0.075],[0.18,-0.075],[0.18,0.075],[-0.18,0.075]]],["#8a5a2a",[[-0.18,-0.05],[0.18,-0.05],[0.18,0.05],[-0.18,0.05]]],["#1c1c24",[[1.85,0.24],[1.844,0.271],[1.827,0.297],[1.801,0.314],[1.77,0.32],[0.18,0.32],[0.149,0.314],[0.123,0.297],[0.106,0.271],[0.1,0.24],[0.1,-0.24],[0.106,-0.271],[0.123,-0.297],[0.149,-0.314],[0.18,-0.32],[1.77,-0.32],[1.801,-0.314],[1.827,-0.297],[1.844,-0.271],[1.85,-0.24]]],["#b9bac2",[[1.825,0.23],[1.82,0.255],[1.806,0.276],[1.785,0.29],[1.76,0.295],[0.19,0.295],[0.165,0.29],[0.144,0.276],[0.13,0.255],[0.125,0.23],[0.125,-0.23],[0.13,-0.255],[0.144,-0.276],[0.165,-0.29],[0.19,-0.295],[1.76,-0.295],[1.785,-0.29],[1.806,-0.276],[1.82,-0.255],[1.825,-0.23]]],["#1c1c24",[[-0.1,0.24],[-0.106,0.271],[-0.123,0.297],[-0.149,0.314],[-0.18,0.32],[-1.77,0.32],[-1.801,0.314],[-1.827,0.297],[-1.844,0.271],[-1.85,0.24],[-1.85,-0.24],[-1.844,-0.271],[-1.827,-0.297],[-1.801,-0.314],[-1.77,-0.32],[-0.18,-0.32],[-0.149,-0.314],[-0.123,-0.297],[-0.106,-0.271],[-0.1,-0.24]]],["#f0bc3c",[[-0.125,0.23],[-0.13,0.255],[-0.144,0.276],[-0.165,0.29],[-0.19,0.295],[-1.76,0.295],[-1.785,0.29],[-1.806,0.276],[-1.82,0.255],[-1.825,0.23],[-1.825,-0.23],[-1.82,-0.255],[-1.806,-0.276],[-1.785,-0.29],[-1.76,-0.295],[-0.19,-0.295],[-0.165,-0.29],[-0.144,-0.276],[-0.13,-0.255],[-0.125,-0.23]]],["#1c1c24",[[-1.83,0.17],[-1.83,-0.17],[-2.0,0]]],["#1c1c24",[[0.22,-0.27],[0.25,-0.27],[0.25,-0.2],[0.22,-0.2]]],["#1c1c24",[[-1.73,-0.27],[-1.7,-0.27],[-1.7,-0.2],[-1.73,-0.2]]],["#1c1c24",[[0.42,-0.27],[0.45,-0.27],[0.45,-0.2],[0.42,-0.2]]],["#1c1c24",[[-1.53,-0.27],[-1.5,-0.27],[-1.5,-0.2],[-1.53,-0.2]]],["#1c1c24",[[0.62,-0.27],[0.65,-0.27],[0.65,-0.2],[0.62,-0.2]]],["#1c1c24",[[-1.33,-0.27],[-1.3,-0.27],[-1.3,-0.2],[-1.33,-0.2]]],["#1c1c24",[[0.82,-0.27],[0.85,-0.27],[0.85,-0.2],[0.82,-0.2]]],["#1c1c24",[[-1.13,-0.27],[-1.1,-0.27],[-1.1,-0.2],[-1.13,-0.2]]],["#1c1c24",[[1.02,-0.27],[1.05,-0.27],[1.05,-0.2],[1.02,-0.2]]],["#1c1c24",[[-0.93,-0.27],[-0.9,-0.27],[-0.9,-0.2],[-0.93,-0.2]]],["#1c1c24",[[1.22,-0.27],[1.25,-0.27],[1.25,-0.2],[1.22,-0.2]]],["#1c1c24",[[-0.73,-0.27],[-0.7,-0.27],[-0.7,-0.2],[-0.73,-0.2]]],["#1c1c24",[[1.42,-0.27],[1.45,-0.27],[1.45,-0.2],[1.42,-0.2]]],["#1c1c24",[[-0.53,-0.27],[-0.5,-0.27],[-0.5,-0.2],[-0.53,-0.2]]],["#1c1c24",[[1.62,-0.27],[1.65,-0.27],[1.65,-0.2],[1.62,-0.2]]],["#1c1c24",[[-0.33,-0.27],[-0.3,-0.27],[-0.3,-0.2],[-0.33,-0.2]]]]};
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
  // a rounded card with its word(s); two words are stacked, first on top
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

  // ================================================================ halashon-56 props
  const DUSTY = new THREE.Color(0x8a8a90);
  // remembers every colour of a flat icon, so it can dull and brighten without losing its own colours
  function paint(g) {
    const list = []; g.traverse(o => { if (o.isMesh && o.material && o.material.color) list.push([o.material, o.material.color.clone()]); });
    return v => list.forEach(([m, c]) => m.color.copy(c).lerp(DUSTY, .65 * clamp01(v)));
  }
  // flat gold rays around a centre
  function rays(to, x, y, rx, ry, n, col) {
    const g = new THREE.Group(); g.position.set(x, y, -.01); to.add(g);
    for (let i = 0; i < n; i++) { const a = (i + .5) / n * PI * 2, m = slab(g, .15, .045, Math.cos(a) * rx, Math.sin(a) * ry, 0, col || 0xffd23a); m.rotation.z = Math.atan2(Math.sin(a) * rx, Math.cos(a) * ry); }
    return g;
  }
  // the name card: cream card, gold frame, one word (it stands for the man)
  function nameCard(to, k) {
    const g = new THREE.Group(); to.add(g);
    const body = art(g, SHAPES.card, 0, 0, k, 0);
    const w = wordPlane('פלוני', .82 * k, .36 * k, '#3a2400', .06); w.position.y = .02 * k; g.add(w);
    return { g, dull: paint(body) };
  }
  // the respect meter: a tall bar in five gold steps
  function meter(to, k) { const g = new THREE.Group(); to.add(g); art(g, SHAPES.meter, 0, 0, k, 0); return g; }
  // the time strip: right = grey "years ago", left = gold "today"
  function strip(to, k) {
    const g = new THREE.Group(); g.scale.set(k, k, 1); to.add(g);
    art(g, SHAPES.strip, 0, 0, 1, 0).scale.set(1, 1.25, 1);
    const put = (text, x, w, fg) => { const m = wordPlane(text, w, .34, fg, .06); m.position.set(x, -.07, .06); g.add(m); };
    put('לפני', 1.37, .72, '#2e2e36'); put('שנים', .58, .72, '#2e2e36'); put('היום', -.975, .9, '#3a2400');
    return g;
  }
  // two equal plaques as one group, the first word on the right
  function pair(Wd, name, x, y, a, b, w, col, fg) {
    const g = item(Wd, name, x, y);
    const ps = [[a, 1], [b, -1]].map(([word, sx]) => { const p = plaque(w, .44, word, col, fg); delete p.userData.box; p.position.x = sx * (w / 2 + .03); g.add(p); return p; });
    return { g, ps };
  }

  // ================================================================ HOOK (14 s): close-up on the bubble hero, pull out to both heroes, the name card and the time strip; "?"
  function hook(dur) {
    const [Wd, S] = start(), q = tagOne(Wd, ['?'], TAG_GOLD);
    Wd.noQ = true;
    const C = item(Wd, 'name card', 0, 1.98); plate(Wd, C, 1.5, .84); const N = nameCard(C, 1.05);
    const T = item(Wd, 'time strip', .06, 1.12); plate(Wd, T, 3.3, .76); strip(T, .8);
    const hi = f => t => { const r = f(t); return Object.assign({}, r, { look: [r.look[0], r.look[1] - .08, r.look[2]] }); };
    Wd.mustSee = [{ g: C, name: 'name card', from: 4.2, to: 13.9, minW: .1 }, { g: T, name: 'time strip', from: 4.2, to: 13.9, minW: .26 }];
    Wd.on(t => {
      C.visible = T.visible = t >= 4; C.position.y = 1.98 + .03 * Math.sin(t * 2.4); N.g.rotation.z = .03 * Math.sin(t * 2); T.position.x = .06 + .03 * Math.sin(t * 1.7);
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

  // ================================================================ BEAT 1 (14): the bubble sends a dark zig-zag toward a heart; it stops before it, the heart stays clean; "אמת" and "?"
  function beat1(dur) {
    const [Wd, S] = start();
    const hg = item(Wd, 'heart', -.82, 1.6); plate(Wd, hg, 1.56, 1.36);
    const hp = heartPlane(1.4, 1.2); hg.add(hp);
    const zg = item(Wd, '', 1.6, 1.6), z = zz(.78, .36, .07, matOf(DARK)); zg.add(z);
    const em = sign(Wd, 'plaque emet', .55, 2.36, .74, 'אמת', 0xe0a92a, '#3a2400');
    const qm = item(Wd, 'question mark', 1.35, 2.36); qm.add(wordPlane('?', .46, .5, '#8a5200', .06));
    Wd.mustSee = [{ g: hg, name: 'heart', from: .8, to: 13.9, minW: .12 }, { g: em.g, name: 'plaque emet', from: 4.6, to: 13.9, minW: .055 }];
    Wd.on(t => {
      hp.userData.set(0, '#fdeaea'); hg.scale.setScalar(1 + .025 * Math.sin(t * 3.4));
      const fly = sm(P(1.2, 3.8, t)), push = t > 3.8 ? .06 * Math.abs(Math.sin((t - 3.8) * 2.6)) : 0;
      z.userData.setP(sm(P(1.0, 2.0, t)));
      zg.position.set(mix(1.6, .42, fly) + push, 1.6 + .03 * Math.sin(t * 6), IZ);
      pop(em.g, t, 3.8, 1 + .02 * Math.sin(t * 3));
      pop(qm, t, 4.4, 1); qm.position.y = 2.36 + .04 * Math.sin(t * 4);
      S.gr.f.set(t, { smile: -.3, talk: talkAmt(t, 15), look: [-1, .3] });
      S.bx.f.set(t, { smile: .5 * sm(P(4, 5, t)), talk: 0, look: [1, .5] });
    });
    Wd.cam = calm(31, D14, 4.2);
    return Wd;
  }

  // ================================================================ BEAT 2 (14): the zig-zag lies on the old block; the name card slides to "היום", turns bright, a gold wave under it; "כשורה"
  function beat2(dur) {
    const [Wd, S] = start();
    const T = item(Wd, 'time strip', .07, 1.14); plate(Wd, T, 4.05, .92); strip(T, 1);
    const zg = item(Wd, '', 1.04, 1.38), z = zz(.9, .14, .05, matOf(DARK)); z.position.z = .08; zg.add(z);
    const C = item(Wd, 'name card', 1.02, 2.25); plate(Wd, C, 1.3, .74); const N = nameCard(C, 1.05), R = rays(C, 0, 0, .73, .37, 14);
    const W = item(Wd, 'wave', -.95, 1.66), wv = wavePlane(1.3, .09, 0xd99a10); W.add(wv.g);
    const ks = sign(Wd, 'plaque keshura', .75, 2.3, .98, 'כשורה', 0xe0a92a, '#3a2400');
    Wd.mustSee = [{ g: T, name: 'time strip', from: .8, to: 13.9, minW: .36 }, { g: C, name: 'name card', from: .8, to: 13.9, minW: .12 },
      { g: ks.g, name: 'plaque keshura', from: 6.0, to: 13.9, minW: .07 }];
    Wd.on(t => {
      z.userData.setP(sm(P(.3, 1.2, t))); zg.position.x = 1.04 + .02 * Math.sin(t * 7);
      const go = sm(P(2.0, 4.4, t)), lit = sm(P(4.0, 4.8, t));
      C.position.set(mix(1.02, -.95, go), 2.25 + .04 * Math.sin(PI * go) + .02 * Math.sin(t * 3), IZ + .05);
      N.dull(.55 * (1 - lit));
      R.visible = lit > .02; R.scale.setScalar(Math.max(.001, lit) * (1 + .05 * Math.sin(t * 5)));
      wv.set(t, sm(P(4.2, 5.2, t)));
      pop(ks.g, t, 5.0, 1 + .02 * Math.sin(t * 3));
      S.gr.f.set(t, { smile: mix(-.3, .5, lit), talk: talkAmt(t, 15), look: [-1, .3] });
      S.bx.f.set(t, { smile: mix(0, .9, lit), talk: 0, look: [mix(1, .5, go), .6] });
    });
    Wd.cam = calm(41, D14, 5.4);
    return Wd;
  }

  // ================================================================ BEAT 3 (14, bad): the meter, the name card high beside it; the zig-zag flies in and the card slides DOWN and dulls; "ביזוי"; cross
  function beat3(dur) {
    const [Wd, S] = start();
    const M = item(Wd, 'respect meter', .16, 1.7); plate(Wd, M, .84, 2.0); meter(M, 1);
    const C = item(Wd, 'name card', -.88, 2.3); plate(Wd, C, 1.22, .66); const N = nameCard(C, .95);
    const zg = item(Wd, '', 2.0, 1.9), z = zz(.7, .26, .065, matOf(DARK)); z.position.z = .1; zg.add(z);
    const be = sign(Wd, 'plaque beeinenu', 1.06, 2.36, .86, 'בעינינו', 0x6b4a1f, '#fff3d0');
    const bz = sign(Wd, 'plaque bizui', 1.06, 1.45, .76, 'ביזוי', DKRED, '#ffffff');
    const X = redCross(Wd);
    Wd.mustSee = [{ g: M, name: 'respect meter', from: .8, to: 13.9, minW: .05 }, { g: C, name: 'name card', from: .8, to: 13.9, minW: .12 },
      { g: bz.g, name: 'plaque bizui', from: 4.8, to: 13.9, minW: .06 }, { g: be.g, name: 'plaque beeinenu', from: .8, to: 13.9, minW: .06 }];
    Wd.on(t => {
      const fly = sm(P(1.2, 2.6, t)), down = sm(P(2.6, 4.6, t));
      const cy = mix(2.3, 1.08, down);
      C.position.set(-.88, cy + .02 * Math.sin(t * 3) * (1 - .5 * down), IZ); C.rotation.z = -.05 * down + .012 * Math.sin(t * 2.4);
      N.dull(down);
      z.userData.setP(sm(P(.9, 1.5, t)));
      zg.position.set(mix(2.0, -.88, fly) + .02 * Math.sin(t * 7), mix(1.9, cy + .47, fly), IZ + .08);
      pop(bz.g, t, 3.6, 1 + .02 * Math.sin(t * 3));
      markAt(t, X.ck, X.sk, bz.g, .68, 0, 4.0, .6);
      const hit = sm(P(3.0, 3.8, t)) * (1 - sm(P(8, 10, t)));
      S.gr.f.set(t, { smile: -.6, talk: talkAmt(t, 15), look: [-1, .2], surprise: hit * .4 });
      S.bx.f.set(t, { smile: -.6 * down, talk: 0, look: [.8, mix(.7, 0, down)], surprise: hit });
    });
    Wd.cam = calm(51, D14, 4.0);
    return Wd;
  }

  // ================================================================ BEAT 4 (16, bad): three cards in a row, right to left; the zig-zag jumps from card to card; the last one dulls and droops; "בגלל אבותיו"; cross
  function beat4(dur) {
    const [Wd, S] = start();
    const RW = item(Wd, 'cards row', 0, 1.34); plate(Wd, RW, 3.9, .92);
    const XS = [1.36, 0, -1.36];
    for (const bx of [.68, -.68]) slab(RW, .36, .09, bx, 0, 0, 0x8a5a2a);
    const cards = ['סבא', 'אבא', 'פלוני'].map((w, i) => { const c = new THREE.Group(); c.position.x = XS[i]; RW.add(c); tile(c, [w], 1.0, .62, 0xfbf1d3); return c; });
    const dull = paint(cards[2]);
    const zg = item(Wd, '', XS[0], 1.86), z = zz(.66, .2, .055, matOf(DARK)); z.position.z = .1; zg.add(z);
    const G = pair(Wd, 'plaque biglal avotav', -.2, 2.38, 'בגלל', 'אבותיו', .8, DKRED, '#ffffff');
    const X = redCross(Wd);
    Wd.mustSee = [{ g: RW, name: 'cards row', from: .8, to: 15.9, minW: .36 }, { g: G.g, name: 'plaque biglal avotav', from: 6.2, to: 15.9, minW: .055 }];
    Wd.on(t => {
      z.userData.setP(sm(P(.6, 1.4, t)));
      const j1 = sm(P(2.0, 3.0, t)), j2 = sm(P(3.6, 4.6, t)), hit = sm(P(4.6, 5.4, t));
      const x = mix(mix(XS[0], XS[1], j1), XS[2], j2), hop = .2 * (Math.sin(PI * j1) + Math.sin(PI * j2));
      zg.position.set(x + .02 * Math.sin(t * 7), 1.84 + hop - .15 * hit, IZ + .08);
      dull(hit);
      cards[2].position.y = -.13 * hit + .012 * Math.sin(t * 3) * hit; cards[2].rotation.z = .11 * hit;
      cards[0].position.y = .02 * Math.sin(t * 2.6); cards[1].position.y = .02 * Math.sin(t * 2.6 + 1);
      pop(G.g, t, 4.8, 1 + .02 * Math.sin(t * 3));
      markAt(t, X.ck, X.sk, G.g, 1.18, 0, 5.2, .6);
      S.gr.f.set(t, { smile: -.6, talk: talkAmt(t, 15), look: [-1, .2] });
      S.bx.f.set(t, { smile: -.6 * hit, talk: 0, look: [mix(1, .4, j2), .6], surprise: hit * (1 - sm(P(9, 11, t))) });
    });
    Wd.cam = calm(61, D16, 5.4);
    return Wd;
  }

  // ================================================================ BEAT 5 (14, bad): the open book "תורה" and the briefcase "ענייני העולם"; "לא חכם" lands between them; cross
  function beat5(dur) {
    const [Wd, S] = start();
    const B = item(Wd, 'book', 1.4, 1.36); plate(Wd, B, 1.34, 1.04); const bk = art(B, SHAPES.book, 0, .02, 1.02, 0);
    const K_ = item(Wd, 'briefcase', -1.4, 1.34); plate(Wd, K_, 1.34, 1.04); const cs = art(K_, SHAPES.case, 0, 0, 1.0, 0);
    const to = sign(Wd, 'plaque tora', 1.4, 2.13, .8, 'תורה', 0x2f5fa8, '#ffffff');
    const ol = pair(Wd, 'plaque inyanei haolam', -1.45, 2.13, 'ענייני', 'העולם', .72, 0x8a5226, '#ffffff');
    const no = pair(Wd, 'plaque lo chacham', 0, 1.66, 'לא', 'חכם', .58, 0x2b2b33, '#ffffff');
    const X = redCross(Wd);
    Wd.mustSee = [{ g: B, name: 'book', from: .8, to: 13.9, minW: .12 }, { g: K_, name: 'briefcase', from: .8, to: 13.9, minW: .12 },
      { g: no.g, name: 'plaque lo chacham', from: 4.6, to: 13.9, minW: .045 }];
    Wd.on(t => {
      bk.rotation.z = .025 * Math.sin(t * 2.4); cs.rotation.z = .025 * Math.sin(t * 2.4 + 1.6);
      const fly = sm(P(1.6, 3.8, t));
      no.g.visible = t > 1.6;
      no.g.position.set(mix(1.6, 0, clamp01(fly / .65)), mix(2.6, 1.66, clamp01((fly - .65) / .35)) + .025 * Math.sin(t * 4), IZ + .15);
      no.g.scale.setScalar(mix(.5, 1, fly));
      markAt(t, X.ck, X.sk, no.g, 0, -.54, 4.2, .6);
      const hit = sm(P(3.4, 4.0, t)) * (1 - sm(P(9, 11, t)));
      S.gr.f.set(t, { smile: -.6, talk: talkAmt(t, 15), look: [-1, .2] });
      S.bx.f.set(t, { smile: -.45 * sm(P(3.6, 4.4, t)), talk: 0, look: [mix(1, -.6, sm(P(5, 6, t))), .2], surprise: hit });
      S.bx.g.rotation.z = .05 * sm(P(4.6, 5.4, t)) + .008 * Math.sin(t * 3);
    });
    Wd.cam = calm(71, D14, 4.2);
    return Wd;
  }

  // ================================================================ BEAT 6 (14): "אסור לספר" lights, a gold band runs right to left, "אסור לקבל" lights the same
  function beat6(dur) {
    const [Wd, S] = start();
    const R = pair(Wd, 'plaque asur lesaper', 1.02, 2.45, 'אסור', 'לספר', .86, 0x9a9aa4, '#1c1c24');
    const L = pair(Wd, 'plaque asur lekabel', -1.02, 2.45, 'אסור', 'לקבל', .86, 0x9a9aa4, '#1c1c24');
    const bd = item(Wd, 'gold band', 0, 1.8), band = slab(bd, 2.4, .2, 0, 0, 0, 0xffc62a), dot = slab(bd, .16, .28, 0, 0, .03, 0xfff2b8);
    for (const G of [R, L]) plate(Wd, G.g, 1.82, .5);
    const mats = G => G.ps.map(p => { const m = p.children[0].material.clone(); p.children[0].material = m; return m; });
    const mr = mats(R), ml = mats(L), OFF = new THREE.Color(0x9a9aa4), ON = new THREE.Color(0xffc62a);
    Wd.mustSee = [{ g: R.g, name: 'plaque asur lesaper', from: .8, to: 13.9, minW: .18 }, { g: L.g, name: 'plaque asur lekabel', from: .8, to: 13.9, minW: .18 }];
    Wd.on(t => {
      const a = sm(P(1.0, 1.8, t)), run = sm(P(2.4, 4.6, t)), b = sm(P(4.5, 5.3, t)), pulse = 1 + .03 * Math.sin(t * 4) * sm(P(5.3, 6, t));
      mr.forEach(m => m.color.copy(OFF).lerp(ON, a)); ml.forEach(m => m.color.copy(OFF).lerp(ON, b));
      R.g.scale.setScalar(a > .99 && b < .99 ? 1 + .025 * Math.sin(t * 4) : pulse); L.g.scale.setScalar(b > .99 ? pulse : 1);
      band.visible = run > .01; band.scale.x = Math.max(.001, run); band.position.x = 1.2 * (1 - run);
      dot.visible = run > .01; dot.position.x = run < .995 ? 1.2 - 2.4 * run : 1.2 - 2.4 * ((t * .35) % 1);
      S.gr.f.set(t, { smile: mix(-.2, .7, b), talk: talkAmt(t, 15) * (1 - b * .5), look: [-1, .3] });
      S.bx.f.set(t, { smile: mix(0, .9, b), talk: talkAmt(t, 24) * (t > 5 && t < 11 ? .8 : 0), look: [mix(1, .5, run), .5] });
    });
    Wd.cam = calm(81, D14, 5.4);
    return Wd;
  }

  // ================================================================ ANSWER (20 s): the name card bright beside the top of the meter; both heroes smiling
  function answer(dur) {
    const [Wd, S] = start();
    const M = item(Wd, 'respect meter', -3.75, 2.95); plate(Wd, M, .7, 1.68); meter(M, .8);
    const C = item(Wd, 'name card', -4.9, 3.25); plate(Wd, C, 1.18, .7); const N = nameCard(C, .95), R = rays(C, 0, 0, .65, .39, 14);
    S.gr.g.position.x = 3.05; S.bx.g.position.x = -3.05;
    Wd.center = [0, 1.6]; Wd.ansD = 6.4;
    Wd.mustSee = [{ g: M, name: 'respect meter', from: 1.5, to: 19.9, minW: .03 }, { g: C, name: 'name card', from: 1.5, to: 19.9, minW: .06 }];
    Wd.on(t => {
      N.dull(0); C.position.y = 3.25 + .04 * Math.sin(t * 2.2); R.scale.setScalar(1 + .06 * Math.sin(t * 4));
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

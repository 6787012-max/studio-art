// halashon-57 story (02/01/2027): Chafetz Chaim LH 6:10 - being wary without believing. Talking objects only. Storyboard: storyboards_v58.md section B. Copied from halashon-56.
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
    { const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshBasicMaterial({ visible: false })); m.position.z = .05; g.children.splice(1, 0, m); m.parent = g; }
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
  const SHAPES = {"card":[["#1c1c24",[[0.6,0.27],[0.595,0.297],[0.579,0.319],[0.557,0.335],[0.53,0.34],[-0.53,0.34],[-0.557,0.335],[-0.579,0.319],[-0.595,0.297],[-0.6,0.27],[-0.6,-0.27],[-0.595,-0.297],[-0.579,-0.319],[-0.557,-0.335],[-0.53,-0.34],[0.53,-0.34],[0.557,-0.335],[0.579,-0.319],[0.595,-0.297],[0.6,-0.27]]],["#d9a441",[[0.578,0.263],[0.574,0.284],[0.562,0.302],[0.544,0.314],[0.523,0.318],[-0.523,0.318],[-0.544,0.314],[-0.562,0.302],[-0.574,0.284],[-0.578,0.263],[-0.578,-0.263],[-0.574,-0.284],[-0.562,-0.302],[-0.544,-0.314],[-0.523,-0.318],[0.523,-0.318],[0.544,-0.314],[0.562,-0.302],[0.574,-0.284],[0.578,-0.263]]],["#fbf1d3",[[0.505,0.218],[0.503,0.229],[0.496,0.239],[0.486,0.246],[0.475,0.248],[-0.475,0.248],[-0.486,0.246],[-0.496,0.239],[-0.503,0.229],[-0.505,0.218],[-0.505,-0.218],[-0.503,-0.229],[-0.496,-0.239],[-0.486,-0.246],[-0.475,-0.248],[0.475,-0.248],[0.486,-0.246],[0.496,-0.239],[0.503,-0.229],[0.505,-0.218]]],["#8a5a10",[[-0.54,-0.318],[-0.502,-0.28],[-0.54,-0.24200000000000002],[-0.5780000000000001,-0.28]]],["#8a5a10",[[-0.54,0.24200000000000002],[-0.502,0.28],[-0.54,0.318],[-0.5780000000000001,0.28]]],["#8a5a10",[[0.54,-0.318],[0.5780000000000001,-0.28],[0.54,-0.24200000000000002],[0.502,-0.28]]],["#8a5a10",[[0.54,0.24200000000000002],[0.5780000000000001,0.28],[0.54,0.318],[0.502,0.28]]],["#d9a441",[[-0.3,-0.19],[0.3,-0.19],[0.3,-0.165],[-0.3,-0.165]]],["#d9a441",[[0,-0.214],[0.036,-0.178],[0,-0.142],[-0.036,-0.178]]]],"meter":[["#1c1c24",[[0.27,0.84],[0.265,0.863],[0.252,0.882],[0.233,0.895],[0.21,0.9],[-0.21,0.9],[-0.233,0.895],[-0.252,0.882],[-0.265,0.863],[-0.27,0.84],[-0.27,-0.76],[-0.265,-0.783],[-0.252,-0.802],[-0.233,-0.815],[-0.21,-0.82],[0.21,-0.82],[0.233,-0.815],[0.252,-0.802],[0.265,-0.783],[0.27,-0.76]]],["#efe4c8",[[0.245,0.83],[0.242,0.847],[0.232,0.862],[0.217,0.872],[0.2,0.875],[-0.2,0.875],[-0.217,0.872],[-0.232,0.862],[-0.242,0.847],[-0.245,0.83],[-0.245,-0.75],[-0.242,-0.767],[-0.232,-0.782],[-0.217,-0.792],[-0.2,-0.795],[0.2,-0.795],[0.217,-0.792],[0.232,-0.782],[0.242,-0.767],[0.245,-0.75]]],["#1c1c24",[[-0.215,-0.765],[0.215,-0.765],[0.215,-0.485],[-0.215,-0.485]]],["#a8762a",[[-0.195,-0.745],[0.195,-0.745],[0.195,-0.505],[-0.195,-0.505]]],["#1c1c24",[[-0.215,-0.44],[0.215,-0.44],[0.215,-0.16],[-0.215,-0.16]]],["#bd8a2e",[[-0.195,-0.42],[0.195,-0.42],[0.195,-0.18],[-0.195,-0.18]]],["#1c1c24",[[-0.215,-0.115],[0.215,-0.115],[0.215,0.165],[-0.215,0.165]]],["#d29e34",[[-0.195,-0.095],[0.195,-0.095],[0.195,0.145],[-0.195,0.145]]],["#1c1c24",[[-0.215,0.21],[0.215,0.21],[0.215,0.49],[-0.215,0.49]]],["#e6b23c",[[-0.195,0.23],[0.195,0.23],[0.195,0.47],[-0.195,0.47]]],["#1c1c24",[[-0.215,0.535],[0.215,0.535],[0.215,0.815],[-0.215,0.815]]],["#f8c847",[[-0.195,0.555],[0.195,0.555],[0.195,0.795],[-0.195,0.795]]],["#1c1c24",[[-0.38,-0.93],[0.38,-0.93],[0.38,-0.8],[-0.38,-0.8]]],["#8a5a2a",[[-0.36,-0.91],[0.36,-0.91],[0.36,-0.82],[-0.36,-0.82]]]],"shield":[["#1c1c24",[[-0.64,0.62],[-0.527,0.643],[-0.428,0.66],[-0.339,0.67],[-0.26,0.675],[-0.188,0.674],[-0.122,0.668],[-0.06,0.656],[0.0,0.64],[0.0,0.64],[0.06,0.656],[0.122,0.668],[0.188,0.674],[0.26,0.675],[0.339,0.67],[0.427,0.66],[0.527,0.643],[0.64,0.62],[0.64,0.12],[0.64,0.12],[0.636,0.043],[0.626,-0.029],[0.608,-0.098],[0.585,-0.163],[0.556,-0.225],[0.522,-0.284],[0.483,-0.34],[0.44,-0.392],[0.393,-0.443],[0.343,-0.491],[0.29,-0.537],[0.235,-0.58],[0.178,-0.622],[0.119,-0.663],[0.06,-0.702],[0.0,-0.74],[0.0,-0.74],[-0.06,-0.702],[-0.119,-0.663],[-0.178,-0.622],[-0.235,-0.58],[-0.29,-0.537],[-0.343,-0.491],[-0.393,-0.443],[-0.44,-0.393],[-0.483,-0.34],[-0.522,-0.284],[-0.556,-0.225],[-0.585,-0.163],[-0.608,-0.098],[-0.626,-0.029],[-0.636,0.043],[-0.64,0.12]]],["#e0a92a",[[-0.61,0.595],[-0.502,0.618],[-0.407,0.635],[-0.323,0.645],[-0.248,0.65],[-0.18,0.649],[-0.117,0.643],[-0.057,0.631],[0.0,0.615],[0.0,0.615],[0.057,0.631],[0.117,0.643],[0.18,0.649],[0.248,0.65],[0.323,0.645],[0.407,0.635],[0.502,0.618],[0.61,0.595],[0.61,0.12],[0.61,0.12],[0.607,0.044],[0.596,-0.028],[0.58,-0.094],[0.558,-0.157],[0.53,-0.216],[0.497,-0.271],[0.46,-0.323],[0.419,-0.372],[0.375,-0.419],[0.327,-0.463],[0.277,-0.506],[0.224,-0.547],[0.17,-0.586],[0.114,-0.625],[0.057,-0.662],[0.0,-0.7],[0.0,-0.7],[-0.057,-0.662],[-0.114,-0.625],[-0.17,-0.586],[-0.224,-0.547],[-0.277,-0.506],[-0.327,-0.463],[-0.375,-0.419],[-0.419,-0.372],[-0.46,-0.323],[-0.497,-0.271],[-0.53,-0.216],[-0.558,-0.157],[-0.58,-0.094],[-0.596,-0.028],[-0.607,0.044],[-0.61,0.12]]],["#1c1c24",[[-0.47,0.47],[-0.387,0.493],[-0.314,0.51],[-0.249,0.52],[-0.191,0.525],[-0.138,0.524],[-0.09,0.518],[-0.044,0.506],[0.0,0.49],[0.0,0.49],[0.044,0.506],[0.09,0.518],[0.138,0.524],[0.191,0.525],[0.249,0.52],[0.314,0.51],[0.387,0.493],[0.47,0.47],[0.47,0.12],[0.47,0.12],[0.467,0.046],[0.459,-0.021],[0.447,-0.08],[0.43,-0.132],[0.408,-0.179],[0.383,-0.221],[0.355,-0.258],[0.323,-0.292],[0.289,-0.324],[0.252,-0.354],[0.213,-0.383],[0.173,-0.412],[0.131,-0.441],[0.088,-0.471],[0.044,-0.504],[0.0,-0.54],[0.0,-0.54],[-0.044,-0.504],[-0.088,-0.471],[-0.131,-0.441],[-0.173,-0.412],[-0.213,-0.383],[-0.252,-0.354],[-0.289,-0.324],[-0.323,-0.292],[-0.355,-0.258],[-0.383,-0.221],[-0.408,-0.179],[-0.43,-0.132],[-0.447,-0.08],[-0.459,-0.021],[-0.467,0.046],[-0.47,0.12]]],["#2f6fd6",[[-0.45,0.45],[-0.371,0.473],[-0.301,0.49],[-0.238,0.5],[-0.183,0.505],[-0.132,0.504],[-0.086,0.498],[-0.042,0.486],[0.0,0.47],[0.0,0.47],[0.042,0.486],[0.086,0.498],[0.132,0.504],[0.183,0.505],[0.238,0.5],[0.301,0.49],[0.371,0.473],[0.45,0.45],[0.45,0.12],[0.45,0.12],[0.447,0.046],[0.44,-0.02],[0.428,-0.077],[0.411,-0.128],[0.391,-0.173],[0.367,-0.213],[0.34,-0.248],[0.309,-0.28],[0.276,-0.309],[0.241,-0.337],[0.204,-0.364],[0.165,-0.39],[0.125,-0.418],[0.084,-0.448],[0.042,-0.48],[0.0,-0.515],[0.0,-0.515],[-0.042,-0.48],[-0.084,-0.448],[-0.125,-0.418],[-0.165,-0.39],[-0.204,-0.364],[-0.241,-0.337],[-0.276,-0.309],[-0.309,-0.28],[-0.34,-0.248],[-0.367,-0.213],[-0.391,-0.173],[-0.411,-0.128],[-0.428,-0.077],[-0.44,-0.02],[-0.447,0.046],[-0.45,0.12]]],["#1c1c24",[[-0.45,0.55],[-0.458,0.59],[-0.481,0.624],[-0.515,0.647],[-0.555,0.655],[-0.595,0.647],[-0.629,0.624],[-0.652,0.59],[-0.66,0.55],[-0.652,0.51],[-0.629,0.476],[-0.595,0.453],[-0.555,0.445],[-0.515,0.453],[-0.481,0.476],[-0.458,0.51]]],["#f5c542",[[-0.473,0.55],[-0.479,0.581],[-0.497,0.608],[-0.524,0.626],[-0.555,0.632],[-0.586,0.626],[-0.613,0.608],[-0.631,0.581],[-0.637,0.55],[-0.631,0.519],[-0.613,0.492],[-0.586,0.474],[-0.555,0.468],[-0.524,0.474],[-0.497,0.492],[-0.479,0.519]]],["#1c1c24",[[0.66,0.55],[0.652,0.59],[0.629,0.624],[0.595,0.647],[0.555,0.655],[0.515,0.647],[0.481,0.624],[0.458,0.59],[0.45,0.55],[0.458,0.51],[0.481,0.476],[0.515,0.453],[0.555,0.445],[0.595,0.453],[0.629,0.476],[0.652,0.51]]],["#f5c542",[[0.637,0.55],[0.631,0.581],[0.613,0.608],[0.586,0.626],[0.555,0.632],[0.524,0.626],[0.497,0.608],[0.479,0.581],[0.473,0.55],[0.479,0.519],[0.497,0.492],[0.524,0.474],[0.555,0.468],[0.586,0.474],[0.613,0.492],[0.631,0.519]]]],"glow":[["#ffe9a0",[[-0.64,0.62],[-0.527,0.643],[-0.428,0.66],[-0.339,0.67],[-0.26,0.675],[-0.188,0.674],[-0.122,0.668],[-0.06,0.656],[0.0,0.64],[0.0,0.64],[0.06,0.656],[0.122,0.668],[0.188,0.674],[0.26,0.675],[0.339,0.67],[0.427,0.66],[0.527,0.643],[0.64,0.62],[0.64,0.12],[0.64,0.12],[0.636,0.043],[0.626,-0.029],[0.608,-0.098],[0.585,-0.163],[0.556,-0.225],[0.522,-0.284],[0.483,-0.34],[0.44,-0.392],[0.393,-0.443],[0.343,-0.491],[0.29,-0.537],[0.235,-0.58],[0.178,-0.622],[0.119,-0.663],[0.06,-0.702],[0.0,-0.74],[0.0,-0.74],[-0.06,-0.702],[-0.119,-0.663],[-0.178,-0.622],[-0.235,-0.58],[-0.29,-0.537],[-0.343,-0.491],[-0.393,-0.443],[-0.44,-0.393],[-0.483,-0.34],[-0.522,-0.284],[-0.556,-0.225],[-0.585,-0.163],[-0.608,-0.098],[-0.626,-0.029],[-0.636,0.043],[-0.64,0.12]]]],"burst":[["#1c1c24",[[0.519,0.105],[0.23,0.141],[0.271,0.34],[0.086,0.256],[-0.014,0.551],[-0.099,0.251],[-0.302,0.342],[-0.237,0.129],[-0.514,0.077],[-0.265,-0.054],[-0.362,-0.221],[-0.168,-0.211],[-0.172,-0.513],[0.007,-0.27],[0.171,-0.434],[0.179,-0.202],[0.447,-0.243],[0.267,-0.04]]],["#e0431c",[[0.48,0.097],[0.209,0.128],[0.25,0.314],[0.078,0.232],[-0.013,0.509],[-0.09,0.228],[-0.279,0.316],[-0.215,0.117],[-0.475,0.071],[-0.24,-0.049],[-0.334,-0.205],[-0.153,-0.192],[-0.159,-0.474],[0.006,-0.245],[0.158,-0.401],[0.162,-0.184],[0.413,-0.225],[0.242,-0.036]]],["#ff8a1e",[[0.294,0.06],[0.145,0.089],[0.153,0.192],[0.054,0.161],[-0.008,0.312],[-0.062,0.158],[-0.171,0.193],[-0.149,0.081],[-0.291,0.044],[-0.167,-0.034],[-0.205,-0.125],[-0.106,-0.133],[-0.097,-0.29],[0.004,-0.17],[0.097,-0.246],[0.113,-0.127],[0.253,-0.138],[0.168,-0.025]]],["#ffc23a",[[0.147,0.03],[0.077,0.047],[0.077,0.096],[0.029,0.085],[-0.004,0.156],[-0.033,0.084],[-0.085,0.097],[-0.079,0.043],[-0.145,0.022],[-0.088,-0.018],[-0.102,-0.063],[-0.056,-0.07],[-0.049,-0.145],[0.002,-0.09],[0.048,-0.123],[0.06,-0.067],[0.127,-0.069],[0.089,-0.013]]]],"gift1":[["#1c1c24",[[-0.034,0.178],[-0.034,0.178],[-0.0,0.261],[0.042,0.333],[0.093,0.393],[0.148,0.44],[0.206,0.474],[0.264,0.494],[0.319,0.501],[0.369,0.492],[0.412,0.468],[0.445,0.428],[0.445,0.428],[0.458,0.383],[0.455,0.341],[0.437,0.304],[0.405,0.271],[0.36,0.243],[0.302,0.22],[0.234,0.202],[0.154,0.188],[0.065,0.18],[-0.034,0.178]]],["#1c1c24",[[0.034,0.178],[0.034,0.178],[0.0,0.261],[-0.042,0.333],[-0.093,0.393],[-0.148,0.44],[-0.206,0.474],[-0.264,0.494],[-0.319,0.501],[-0.369,0.492],[-0.412,0.468],[-0.445,0.428],[-0.445,0.428],[-0.458,0.383],[-0.455,0.341],[-0.437,0.304],[-0.405,0.271],[-0.36,0.243],[-0.302,0.22],[-0.234,0.202],[-0.154,0.188],[-0.065,0.18],[0.034,0.178]]],["#1c1c24",[[-0.575,-0.465],[0.575,-0.465],[0.575,0.235],[-0.575,0.235]]],["#1c1c24",[[-0.62,0.07],[0.62,0.07],[0.62,0.275],[-0.62,0.275]]],["#2f9a4a",[[-0.55,-0.44],[0.55,-0.44],[0.55,0.09],[-0.55,0.09]]],["#3fbf62",[[-0.595,0.095],[0.595,0.095],[0.595,0.25],[-0.595,0.25]]],["#f5c542",[[-0.135,-0.44],[0.135,-0.44],[0.135,0.25],[-0.135,0.25]]],["#f5c542",[[0,0.2],[0.0,0.2],[0.029,0.273],[0.067,0.336],[0.111,0.389],[0.159,0.43],[0.21,0.46],[0.261,0.478],[0.309,0.483],[0.353,0.476],[0.391,0.455],[0.42,0.42],[0.42,0.42],[0.431,0.38],[0.428,0.343],[0.412,0.311],[0.384,0.282],[0.345,0.258],[0.295,0.237],[0.234,0.221],[0.165,0.209],[0.086,0.202],[0.0,0.2]]],["#f5c542",[[0,0.2],[-0.0,0.2],[-0.029,0.273],[-0.067,0.336],[-0.111,0.389],[-0.159,0.43],[-0.21,0.46],[-0.261,0.478],[-0.309,0.483],[-0.353,0.476],[-0.391,0.455],[-0.42,0.42],[-0.42,0.42],[-0.431,0.38],[-0.428,0.343],[-0.412,0.311],[-0.384,0.282],[-0.345,0.258],[-0.295,0.237],[-0.234,0.221],[-0.165,0.209],[-0.086,0.202],[-0.0,0.2]]],["#a8761a",[[0.132,0.277],[0.132,0.277],[0.145,0.31],[0.162,0.338],[0.182,0.362],[0.204,0.381],[0.226,0.394],[0.249,0.402],[0.271,0.405],[0.291,0.401],[0.308,0.392],[0.321,0.376],[0.321,0.376],[0.326,0.358],[0.325,0.342],[0.318,0.327],[0.305,0.314],[0.287,0.303],[0.265,0.294],[0.237,0.286],[0.206,0.281],[0.171,0.278],[0.132,0.277]]],["#a8761a",[[-0.132,0.277],[-0.132,0.277],[-0.145,0.31],[-0.162,0.338],[-0.182,0.362],[-0.204,0.381],[-0.226,0.394],[-0.249,0.402],[-0.271,0.405],[-0.291,0.401],[-0.308,0.392],[-0.321,0.376],[-0.321,0.376],[-0.326,0.358],[-0.325,0.342],[-0.318,0.327],[-0.305,0.314],[-0.287,0.303],[-0.265,0.294],[-0.237,0.286],[-0.206,0.281],[-0.171,0.278],[-0.132,0.277]]],["#f5c542",[[0.095,0.26],[0.088,0.296],[0.067,0.327],[0.036,0.348],[0.0,0.355],[-0.036,0.348],[-0.067,0.327],[-0.088,0.296],[-0.095,0.26],[-0.088,0.224],[-0.067,0.193],[-0.036,0.172],[-0.0,0.165],[0.036,0.172],[0.067,0.193],[0.088,0.224]]]],"gift2":[["#1c1c24",[[-0.034,0.178],[-0.034,0.178],[-0.0,0.261],[0.042,0.333],[0.093,0.393],[0.148,0.44],[0.206,0.474],[0.264,0.494],[0.319,0.501],[0.369,0.492],[0.412,0.468],[0.445,0.428],[0.445,0.428],[0.458,0.383],[0.455,0.341],[0.437,0.304],[0.405,0.271],[0.36,0.243],[0.302,0.22],[0.234,0.202],[0.154,0.188],[0.065,0.18],[-0.034,0.178]]],["#1c1c24",[[0.034,0.178],[0.034,0.178],[0.0,0.261],[-0.042,0.333],[-0.093,0.393],[-0.148,0.44],[-0.206,0.474],[-0.264,0.494],[-0.319,0.501],[-0.369,0.492],[-0.412,0.468],[-0.445,0.428],[-0.445,0.428],[-0.458,0.383],[-0.455,0.341],[-0.437,0.304],[-0.405,0.271],[-0.36,0.243],[-0.302,0.22],[-0.234,0.202],[-0.154,0.188],[-0.065,0.18],[0.034,0.178]]],["#1c1c24",[[-0.575,-0.465],[0.575,-0.465],[0.575,0.235],[-0.575,0.235]]],["#1c1c24",[[-0.62,0.07],[0.62,0.07],[0.62,0.275],[-0.62,0.275]]],["#7a4fb0",[[-0.55,-0.44],[0.55,-0.44],[0.55,0.09],[-0.55,0.09]]],["#9a6fd0",[[-0.595,0.095],[0.595,0.095],[0.595,0.25],[-0.595,0.25]]],["#f5c542",[[-0.135,-0.44],[0.135,-0.44],[0.135,0.25],[-0.135,0.25]]],["#f5c542",[[0,0.2],[0.0,0.2],[0.029,0.273],[0.067,0.336],[0.111,0.389],[0.159,0.43],[0.21,0.46],[0.261,0.478],[0.309,0.483],[0.353,0.476],[0.391,0.455],[0.42,0.42],[0.42,0.42],[0.431,0.38],[0.428,0.343],[0.412,0.311],[0.384,0.282],[0.345,0.258],[0.295,0.237],[0.234,0.221],[0.165,0.209],[0.086,0.202],[0.0,0.2]]],["#f5c542",[[0,0.2],[-0.0,0.2],[-0.029,0.273],[-0.067,0.336],[-0.111,0.389],[-0.159,0.43],[-0.21,0.46],[-0.261,0.478],[-0.309,0.483],[-0.353,0.476],[-0.391,0.455],[-0.42,0.42],[-0.42,0.42],[-0.431,0.38],[-0.428,0.343],[-0.412,0.311],[-0.384,0.282],[-0.345,0.258],[-0.295,0.237],[-0.234,0.221],[-0.165,0.209],[-0.086,0.202],[-0.0,0.2]]],["#a8761a",[[0.132,0.277],[0.132,0.277],[0.145,0.31],[0.162,0.338],[0.182,0.362],[0.204,0.381],[0.226,0.394],[0.249,0.402],[0.271,0.405],[0.291,0.401],[0.308,0.392],[0.321,0.376],[0.321,0.376],[0.326,0.358],[0.325,0.342],[0.318,0.327],[0.305,0.314],[0.287,0.303],[0.265,0.294],[0.237,0.286],[0.206,0.281],[0.171,0.278],[0.132,0.277]]],["#a8761a",[[-0.132,0.277],[-0.132,0.277],[-0.145,0.31],[-0.162,0.338],[-0.182,0.362],[-0.204,0.381],[-0.226,0.394],[-0.249,0.402],[-0.271,0.405],[-0.291,0.401],[-0.308,0.392],[-0.321,0.376],[-0.321,0.376],[-0.326,0.358],[-0.325,0.342],[-0.318,0.327],[-0.305,0.314],[-0.287,0.303],[-0.265,0.294],[-0.237,0.286],[-0.206,0.281],[-0.171,0.278],[-0.132,0.277]]],["#f5c542",[[0.095,0.26],[0.088,0.296],[0.067,0.327],[0.036,0.348],[0.0,0.355],[-0.036,0.348],[-0.067,0.327],[-0.088,0.296],[-0.095,0.26],[-0.088,0.224],[-0.067,0.193],[-0.036,0.172],[-0.0,0.165],[0.036,0.172],[0.067,0.193],[0.088,0.224]]]]};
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
  const redCross = Wd => ({ ck: noShadow(mark3d(Wd, 'cross', .6)), sk: shock(Wd, 0xff8a8a) });
  const pop = (o, t, a, base) => { const v = popE(P(a, a + .7, t)); o.visible = v > .01; o.scale.setScalar(Math.max(.001, v) * (base || 1)); };

  // ================================================================ halashon-57 props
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
  // two equal plaques as one group, the first word on the right
  function pair(Wd, name, x, y, a, b, w, col, fg) {
    const g = item(Wd, name, x, y);
    const ps = [[a, 1], [b, -1]].map(([word, sx]) => { const p = plaque(w, .44, word, col, fg); delete p.userData.box; p.position.x = sx * (w / 2 + .03); g.add(p); return p; });
    { const m = new THREE.Mesh(new THREE.PlaneGeometry(2 * w + .06, .44), new THREE.MeshBasicMaterial({ visible: false })); g.children.unshift(m); m.parent = g; }
    return { g, ps };
  }

  // the shield: blue, thick gold border, two gold studs on the upper corners
  function shieldIcon(to, k) { const g = new THREE.Group(); to.add(g); const body = art(g, SHAPES.shield, 0, 0, k, 0); return { g, body }; }
  const GREYSH = new THREE.Color(0x9a9aa0);
  function greyer(g) {
    const list = []; g.traverse(o => { if (o.isMesh) { o.material = o.material.clone(); list.push([o.material, o.material.color.clone()]); } });
    return v => list.forEach(([m, c]) => { const l = .25 + .6 * (c.r * .3 + c.g * .6 + c.b * .1); m.color.copy(c).lerp(new THREE.Color(l, l, l), clamp01(v)); });
  }
  const iconZ = (g, k, name) => art(g, SHAPES[name], 0, 0, k, 0);
  const probe = (g, w, h) => { const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshBasicMaterial({ visible: false })); g.children.unshift(m); m.parent = g; return m; };

  // ================================================================ HOOK (14 s): close-up on the bubble, pull out to both heroes, the name card and the shield beside it; "?"
  function hook(dur) {
    const [Wd, S] = start(), q = tagOne(Wd, ['?'], TAG_GOLD);
    Wd.noQ = true;
    const C = item(Wd, 'name card', -.74, 1.86); plate(Wd, C, 1.44, .84); const N = nameCard(C, 1.05);
    const H = item(Wd, 'shield', .82, 1.84); plate(Wd, H, 1.16, 1.24);
    const halo = art(H, SHAPES.glow, 0, 0, .8, -.01); const sd = shieldIcon(H, .8); sd.g.position.z = .02;
    const hi = f => t => { const r = f(t); return Object.assign({}, r, { look: [r.look[0], r.look[1] - .08, r.look[2]] }); };
    Wd.mustSee = [{ g: C, name: 'name card', from: 4.2, to: 13.9, minW: .12 }, { g: H, name: 'shield', from: 4.2, to: 13.9, minW: .09 }];
    Wd.on(t => {
      C.visible = H.visible = t >= 4; C.position.y = 1.86 + .03 * Math.sin(t * 2.4); N.g.rotation.z = .03 * Math.sin(t * 2);
      halo.scale.setScalar(.8 * (1.1 + .06 * Math.sin(t * 3.2))); halo.scale.z = 1;
      H.position.y = 1.84 + .025 * Math.sin(t * 2.1 + 1);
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

  // ================================================================ BEAT 1 (14, bad): the zig-zag flies from the bubble and lands in the flat heart, which turns dark; "אמת" lights beside it; cross on "אמת"
  function beat1(dur) {
    const [Wd, S] = start();
    const hg = item(Wd, 'heart', -.9, 1.7); plate(Wd, hg, 1.5, 1.3);
    const hp = heartPlane(1.4, 1.2); hg.add(hp);
    const zg = item(Wd, '', 1.7, 1.7), z = zz(.78, .36, .075, matOf(DARK)); z.position.z = .14; zg.add(z);
    const em = sign(Wd, 'plaque emet', .42, 2.12, .84, 'אמת', 0xe0a92a, '#3a2400');
    const X = redCross(Wd);
    Wd.mustSee = [{ g: hg, name: 'heart', from: .8, to: 13.9, minW: .12 }, { g: em.g, name: 'plaque emet', from: 4.6, to: 13.9, minW: .07 }];
    Wd.on(t => {
      const fly = sm(P(1.2, 3.4, t)), dark = sm(P(3.4, 4.8, t));
      hp.userData.set(dark, '#fdeaea'); hg.scale.setScalar(1 + .025 * Math.sin(t * 3.4) + .08 * Math.sin(PI * P(3.4, 4.0, t)));
      z.userData.setP(sm(P(.8, 1.6, t)) * (1 - P(3.5, 4.3, t)));
      zg.position.set(mix(1.7, -.9, fly), 1.7 + .25 * Math.sin(PI * fly) * -1 + .03 * Math.sin(t * 6), IZ);
      zg.scale.setScalar(mix(1, .6, sm(P(3.0, 4.3, t))));
      pop(em.g, t, 3.6, 1 + .02 * Math.sin(t * 3));
      markAt(t, X.ck, X.sk, em.g, .76, 0, 5.0, .6);
      const hit = sm(P(3.5, 4.2, t)) * (1 - sm(P(8, 10, t)));
      S.gr.f.set(t, { smile: -.4, talk: talkAmt(t, 15), look: [-1, .3] });
      S.bx.f.set(t, { smile: -.6 * dark, talk: 0, look: [1, .5], surprise: hit });
    });
    Wd.cam = calm(31, D14, 5.0);
    return Wd;
  }

  // ================================================================ BEAT 2 (14): "להאמין" (right) fades to grey, "לחשוש" (left) lights gold with a "?"; the shield starts to appear, half bright
  function beat2(dur) {
    const [Wd, S] = start();
    const W = 1.64;
    const R = sign(Wd, 'plaque lehaamin', 1.18, 2.4, W, 'להאמין', 0xfbf1d3, '#3a2400'); R.g.position.y = 2.3;
    const L = sign(Wd, 'plaque lachshosh', -.56, 2.4, W, 'לחשוש', 0xfbf1d3, '#3a2400'); L.g.position.y = 2.3;
    const qm = item(Wd, 'question mark', -1.68, 2.3); qm.add(wordPlane('?', .48, .56, '#8a5200', .06));
    const H = item(Wd, 'shield', -2.95, 2.32); plate(Wd, H, .82, .86); const sd = shieldIcon(H, .6), dim = greyer(sd.g);
    const own = p => { const m = p.children[0].material.clone(); p.children[0].material = m; return m; };
    const mr = own(R.p), ml = own(L.p), OFF = new THREE.Color(0xfbf1d3), ON = new THREE.Color(0xffc62a), FADE = new THREE.Color(0x8d8d96);
    Wd.mustSee = [{ g: R.g, name: 'plaque lehaamin', from: .8, to: 13.9, minW: .16 }, { g: L.g, name: 'plaque lachshosh', from: .8, to: 13.9, minW: .16 }];
    Wd.on(t => {
      const off = sm(P(1.6, 3.0, t)), on = sm(P(3.4, 4.4, t));
      mr.color.copy(OFF).lerp(FADE, off); ml.color.copy(OFF).lerp(ON, on);
      R.p.children.forEach((c, i) => { if (i) { c.material.transparent = true; c.material.opacity = 1 - .45 * off; } });
      R.g.scale.setScalar(1 - .04 * off); L.g.scale.setScalar(1 + on * (.02 + .025 * Math.sin(t * 4)));
      pop(qm, t, 4.4, 1); qm.position.y = 2.3 + .05 * Math.sin(t * 4);
      H.visible = t > 4.6; dim(mix(1, .5, sm(P(4.8, 5.8, t))));
      H.scale.setScalar(Math.max(.001, popE(P(4.6, 5.4, t))) * (1 + .02 * Math.sin(t * 2.6)));
      S.gr.f.set(t, { smile: mix(-.4, 0, on), talk: talkAmt(t, 15), look: [-1, .4] });
      S.bx.f.set(t, { smile: .5 * on, talk: talkAmt(t, 24) * (t > 5 && t < 9 ? .7 : 0), look: [mix(1, .3, on), .7] });
    });
    Wd.cam = calm(41, D14, 4.4);
    return Wd;
  }

  // ================================================================ BEAT 3 (14, good): the shield whole in the middle; the burst comes from the right, stops before it and shrinks; the clean heart at the left; "שמירה"; check
  function beat3(dur) {
    const [Wd, S] = start();
    const H = item(Wd, 'shield', 0, 1.42); plate(Wd, H, 1.4, 1.46); const sd = shieldIcon(H, 1.04);
    const hg = item(Wd, 'heart', -1.86, 2.26); plate(Wd, hg, 1.1, .92);
    const hp = heartPlane(1.04, .88); hg.add(hp);
    const bu = item(Wd, '', 1.75, 1.5), br = iconZ(bu, 1.0, 'burst'); br.position.z = .1;
    const sh = sign(Wd, 'plaque shmira', 1.37, 2.26, 1.1, 'שמירה', 0x2f6fd6, '#ffffff');
    const C = mkCheck(Wd);
    Wd.mustSee = [{ g: H, name: 'shield', from: .8, to: 13.9, minW: .14 }, { g: hg, name: 'heart', from: .8, to: 13.9, minW: .1 },
      { g: sh.g, name: 'plaque shmira', from: 5.4, to: 13.9, minW: .09 }];
    Wd.on(t => {
      const come = sm(P(1.4, 3.4, t)), shrink = sm(P(3.6, 5.0, t));
      bu.visible = t > .9;
      bu.position.set(mix(1.75, 1.24, come) + .1 * Math.sin(PI * P(3.4, 4.0, t)), 1.5 + .02 * Math.sin(t * 6), IZ);
      bu.scale.setScalar(Math.max(.001, popE(P(.9, 1.5, t))) * mix(1, .68, shrink) * (1 + .04 * Math.sin(t * 7)));
      H.scale.setScalar(1 + .07 * Math.sin(PI * P(3.3, 4.0, t)) + .015 * Math.sin(t * 2.6));
      hp.userData.set(0, '#fdf0f0'); hg.scale.setScalar(1 + .03 * Math.sin(t * 3));
      pop(sh.g, t, 4.6, 1 + .02 * Math.sin(t * 3));
      markAt(t, C.ck, C.sk, H, -1.06, -.14, 5.0, .6);
      S.gr.f.set(t, { smile: mix(-.4, .3, shrink), talk: talkAmt(t, 15) * (1 - shrink * .6), look: [-1, .2] });
      S.bx.f.set(t, { smile: mix(0, .9, shrink), talk: talkAmt(t, 24) * (t > 5 && t < 11 ? .8 : 0), look: [1, .5] });
    });
    Wd.cam = calm(51, D14, 5.0);
    return Wd;
  }

  // ================================================================ BEAT 4 (16): the meter, the name card HIGH beside it; the zig-zag comes near, slides off and fades; the card stays high; "חזקת כשרות"
  function beat4(dur) {
    const [Wd, S] = start();
    const M = item(Wd, 'respect meter', -1.81, 1.72); plate(Wd, M, .66, 1.66); meter(M, .83);
    const CY_ = 2.14;
    const C = item(Wd, 'name card', -.662, CY_); plate(Wd, C, 1.4, .82); const R = rays(C, 0, 0, .68, .4, 16), N = nameCard(C, 1.15);
    const zm = matOf(DARK).clone(); zm.transparent = true;
    const zg = item(Wd, '', 1.9, 1.5), z = zz(.7, .26, .065, zm); z.position.z = .16; zg.add(z);
    const G = pair(Wd, 'plaque chezkat kashrut', 1.083, 2.16, 'חזקת', 'כשרות', .835, 0xe0a92a, '#3a2400');
    Wd.mustSee = [{ g: M, name: 'respect meter', from: .8, to: 15.9, minW: .05 }, { g: C, name: 'name card', from: .8, to: 15.9, minW: .14 },
      { g: G.g, name: 'plaque chezkat kashrut', from: 6.0, to: 15.9, minW: .18 }];
    Wd.on(t => {
      const come = sm(P(1.2, 3.2, t)), slide = sm(P(3.2, 4.8, t));
      z.userData.setP(sm(P(.7, 1.4, t))); zg.visible = t > .7 && slide < .99; zm.opacity = 1 - slide;
      zg.position.set(mix(mix(1.9, .42, come), .72, slide), mix(mix(1.5, 1.82, come), 1.0, slide), IZ + .08);
      zg.rotation.z = -.6 * slide;
      const shake = t > 3.1 && t < 4.6 ? .035 * Math.sin((t - 3.1) * 28) * (1 - P(3.1, 4.6, t)) : 0;
      C.position.set(-.662 + shake, CY_, IZ);
      N.dull(0); const lit = sm(P(4.8, 5.6, t));
      R.visible = t < 3.1 || lit > .02; R.scale.setScalar((t < 3.1 ? 1 : Math.max(.001, lit)) * (1 + .05 * Math.sin(t * 5)));
      pop(G.g, t, 5.0, 1 + .02 * Math.sin(t * 3));
      const hit = sm(P(2.4, 3.2, t)) * (1 - sm(P(4.0, 5.0, t)));
      S.gr.f.set(t, { smile: -.4, talk: talkAmt(t, 15), look: [-1, .3] });
      S.bx.f.set(t, { smile: mix(.3, .9, lit), talk: talkAmt(t, 24) * (t > 6 && t < 12 ? .7 : 0), look: [1, .6], surprise: hit * .6 });
    });
    Wd.cam = calm(61, D16, 5.4);
    return Wd;
  }

  // ================================================================ BEAT 5 (14, good): a gift slides from the heart side to the name card, then a second one; "להיטיב"; the small shield at the far left; check
  function beat5(dur) {
    const [Wd, S] = start();
    const C = item(Wd, 'name card', .98, 2.23); plate(Wd, C, 1.56, .9); const R = rays(C, 0, 0, .84, .47, 16), N = nameCard(C, 1.2);
    const g1 = item(Wd, 'gift', -1.6, 1.22); iconZ(g1, .95, 'gift1').position.z = .1; probe(g1, 1.22, .9);
    const g2 = item(Wd, 'gift second', -1.7, 1.15); iconZ(g2, .82, 'gift2').position.z = .08; probe(g2, 1.0, .82);
    const H = item(Wd, 'shield', -3.12, 2.32); plate(Wd, H, .84, .94); shieldIcon(H, .6);
    const lh = sign(Wd, 'plaque leheitiv', -.74, 2.34, 1.3, 'להיטיב', 0x2f9a4a, '#ffffff');
    const X = mkCheck(Wd);
    Wd.mustSee = [{ g: g1, name: 'gift', from: .8, to: 13.9, minW: .12 }, { g: C, name: 'name card', from: .8, to: 13.9, minW: .14 },
      { g: lh.g, name: 'plaque leheitiv', from: 6.0, to: 13.9, minW: .1 }];
    Wd.on(t => {
      const a = sm(P(1.0, 2.8, t)), b = sm(P(3.2, 4.8, t)), lit = sm(P(2.6, 3.4, t));
      g1.position.set(mix(-1.45, .18, a), 1.15 + .05 * Math.abs(Math.sin(t * 5)) * (a < 1 ? 1 : .35), IZ);
      g2.visible = t > 3.1; g2.position.set(mix(-1.5, -1.12, b), 1.1 + .05 * Math.abs(Math.sin(t * 5 + 1)) * (b < 1 ? 1 : .35), IZ);
      C.position.y = 2.23 + .02 * Math.sin(t * 2.4);
      R.visible = lit > .02; R.scale.setScalar(Math.max(.001, lit) * (1 + .05 * Math.sin(t * 5)));
      H.scale.setScalar(1 + .02 * Math.sin(t * 2.2));
      markAt(t, X.ck, X.sk, g1, .98, -.02, 4.9, .58);
      pop(lh.g, t, 5.2, 1 + .02 * Math.sin(t * 3));
      S.gr.f.set(t, { smile: mix(0, .7, lit), talk: talkAmt(t, 15), look: [-1, .3] });
      S.bx.f.set(t, { smile: .9, talk: talkAmt(t, 24) * (t > 5.5 && t < 11 ? .8 : 0), look: [1, mix(.2, .6, a)] });
    });
    Wd.cam = calm(71, D14, 5.2);
    return Wd;
  }

  // ================================================================ BEAT 6 (14, bad): "אין נזק" at the right, no burst; the shield tries to rise, turns grey and lies faded; "לחשוש" beside it; cross on "לחשוש"
  function beat6(dur) {
    const [Wd, S] = start();
    const G = pair(Wd, 'plaque ein nezek', 1.06, 2.28, 'אין', 'נזק', .8, 0x2f9a4a, '#ffffff');
    const H = item(Wd, 'shield', -1.25, 1.32), sd = shieldIcon(H, .92), dim = greyer(sd.g); probe(H, 1.18, 1.05);
    const lc = sign(Wd, 'plaque lachshosh', -.82, 2.43, 1.16, 'לחשוש', 0xe0a92a, '#3a2400');
    const X = redCross(Wd);
    Wd.mustSee = [{ g: G.g, name: 'plaque ein nezek', from: 1.8, to: 13.9, minW: .16 }, { g: H, name: 'shield', from: .8, to: 13.9, minW: .12 },
      { g: lc.g, name: 'plaque lachshosh', from: 2.2, to: 13.9, minW: .1 }];
    const m = lc.p.children[0].material.clone(); lc.p.children[0].material = m;
    const ON = new THREE.Color(0xe0a92a), OFF = new THREE.Color(0xb7ab8c);
    Wd.on(t => {
      pop(G.g, t, .8, 1 + .02 * Math.sin(t * 3));
      pop(lc.g, t, 1.4, 1);
      const up = sm(P(1.6, 2.8, t)), fall = sm(P(3.2, 4.8, t));
      H.position.set(-1.25, mix(mix(1.28, 1.42, up), 1.25, fall), IZ);
      H.rotation.z = mix(mix(.3, .03, up), 1.35, fall) + .06 * Math.sin(t * 13) * up * (1 - fall) + .012 * Math.sin(t * 1.8) * fall;
      dim(.95 * fall); m.color.copy(ON).lerp(OFF, fall * .5);
      markAt(t, X.ck, X.sk, lc.g, -.92, -.1, 5.2, .6);
      const hit = sm(P(5.0, 5.6, t)) * (1 - sm(P(9, 11, t)));
      S.gr.f.set(t, { smile: -.5, talk: talkAmt(t, 15), look: [-1, .2] });
      S.bx.f.set(t, { smile: -.6 * fall, talk: 0, look: [1, mix(.6, 0, fall)], surprise: hit * .7 });
    });
    Wd.cam = calm(81, D14, 5.4);
    return Wd;
  }

  // ================================================================ ANSWER (20 s): the shield bright and the name card bright; both heroes smiling
  function answer(dur) {
    const [Wd, S] = start();
    const H = item(Wd, 'shield', -3.64, 2.88); plate(Wd, H, .82, .92); shieldIcon(H, .62);
    const C = item(Wd, 'name card', -4.9, 3.2); plate(Wd, C, 1.18, .7); const N = nameCard(C, .95), R = rays(C, 0, 0, .65, .39, 14);
    S.gr.g.position.x = 3.05; S.bx.g.position.x = -3.05;
    Wd.center = [0, 1.6]; Wd.ansD = 6.4;
    Wd.mustSee = [{ g: H, name: 'shield', from: 1.5, to: 19.9, minW: .03 }, { g: C, name: 'name card', from: 1.5, to: 19.9, minW: .06 }];
    Wd.on(t => {
      N.dull(0); C.position.y = 3.2 + .04 * Math.sin(t * 2.2); R.scale.setScalar(1 + .06 * Math.sin(t * 4));
      H.scale.setScalar(1 + .05 * Math.sin(t * 2.6));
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

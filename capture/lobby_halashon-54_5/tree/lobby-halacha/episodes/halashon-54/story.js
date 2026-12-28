// halashon-54 story (28/12/2026): Chafetz Chaim LH 6:7 - even about the truth, judge favourably. Talking objects only. Storyboard: storyboards_v55.md section B. Copied from halashon-53.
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


  const noShadow = m => { m.g.traverse(o => { o.castShadow = false; }); return m; };   // the cross shadow on the wall read as a finger (23/12)
  // ================================================================ halashon-54 parts
  const SHAPES = {"notebook":[["#1c1c24",[[0.27,0.33],[0.266,0.349],[0.255,0.365],[0.239,0.376],[0.22,0.38],[-0.22,0.38],[-0.239,0.376],[-0.255,0.365],[-0.266,0.349],[-0.27,0.33],[-0.27,-0.33],[-0.266,-0.349],[-0.255,-0.365],[-0.239,-0.376],[-0.22,-0.38],[0.22,-0.38],[0.239,-0.376],[0.255,-0.365],[0.266,-0.349],[0.27,-0.33]]],["#2f6fd6",[[0.24,0.315],[0.237,0.328],[0.23,0.34],[0.218,0.347],[0.205,0.35],[-0.205,0.35],[-0.218,0.347],[-0.23,0.34],[-0.237,0.328],[-0.24,0.315],[-0.24,-0.315],[-0.237,-0.328],[-0.23,-0.34],[-0.218,-0.347],[-0.205,-0.35],[0.205,-0.35],[0.218,-0.347],[0.23,-0.34],[0.237,-0.328],[0.24,-0.315]]],["#1d4f9e",[[0.12,-0.35],[0.17,-0.35],[0.17,0.35],[0.12,0.35]]],["#f4f1ea",[[0.07,0.21],[0.068,0.221],[0.061,0.231],[0.051,0.238],[0.04,0.24],[-0.15,0.24],[-0.161,0.238],[-0.171,0.231],[-0.178,0.221],[-0.18,0.21],[-0.18,0.08],[-0.178,0.069],[-0.171,0.059],[-0.161,0.052],[-0.15,0.05],[0.04,0.05],[0.051,0.052],[0.061,0.059],[0.068,0.069],[0.07,0.08]]],["#7a8499",[[-0.14,0.16],[0.03,0.16],[0.03,0.185],[-0.14,0.185]]],["#7a8499",[[-0.14,0.1],[0.03,0.1],[0.03,0.125],[-0.14,0.125]]],["#f4f1ea",[[-0.21,-0.33],[0.11,-0.33],[0.11,-0.29],[-0.21,-0.29]]],["#c9ced8",[[0.33,0.271],[0.328,0.279],[0.324,0.286],[0.317,0.29],[0.309,0.292],[0.221,0.292],[0.213,0.29],[0.206,0.286],[0.202,0.279],[0.2,0.271],[0.2,0.269],[0.202,0.261],[0.206,0.254],[0.213,0.25],[0.221,0.248],[0.309,0.248],[0.317,0.25],[0.324,0.254],[0.328,0.261],[0.33,0.269]]],["#c9ced8",[[0.33,0.163],[0.328,0.171],[0.324,0.178],[0.317,0.182],[0.309,0.184],[0.221,0.184],[0.213,0.182],[0.206,0.178],[0.202,0.171],[0.2,0.163],[0.2,0.161],[0.202,0.153],[0.206,0.146],[0.213,0.142],[0.221,0.14],[0.309,0.14],[0.317,0.142],[0.324,0.146],[0.328,0.153],[0.33,0.161]]],["#c9ced8",[[0.33,0.055],[0.328,0.063],[0.324,0.07],[0.317,0.074],[0.309,0.076],[0.221,0.076],[0.213,0.074],[0.206,0.07],[0.202,0.063],[0.2,0.055],[0.2,0.053],[0.202,0.045],[0.206,0.038],[0.213,0.034],[0.221,0.032],[0.309,0.032],[0.317,0.034],[0.324,0.038],[0.328,0.045],[0.33,0.053]]],["#c9ced8",[[0.33,-0.053],[0.328,-0.045],[0.324,-0.038],[0.317,-0.034],[0.309,-0.032],[0.221,-0.032],[0.213,-0.034],[0.206,-0.038],[0.202,-0.045],[0.2,-0.053],[0.2,-0.055],[0.202,-0.063],[0.206,-0.07],[0.213,-0.074],[0.221,-0.076],[0.309,-0.076],[0.317,-0.074],[0.324,-0.07],[0.328,-0.063],[0.33,-0.055]]],["#c9ced8",[[0.33,-0.161],[0.328,-0.153],[0.324,-0.146],[0.317,-0.142],[0.309,-0.14],[0.221,-0.14],[0.213,-0.142],[0.206,-0.146],[0.202,-0.153],[0.2,-0.161],[0.2,-0.163],[0.202,-0.171],[0.206,-0.178],[0.213,-0.182],[0.221,-0.184],[0.309,-0.184],[0.317,-0.182],[0.324,-0.178],[0.328,-0.171],[0.33,-0.163]]],["#c9ced8",[[0.33,-0.269],[0.328,-0.261],[0.324,-0.254],[0.317,-0.25],[0.309,-0.248],[0.221,-0.248],[0.213,-0.25],[0.206,-0.254],[0.202,-0.261],[0.2,-0.269],[0.2,-0.271],[0.202,-0.279],[0.206,-0.286],[0.213,-0.29],[0.221,-0.292],[0.309,-0.292],[0.317,-0.29],[0.324,-0.286],[0.328,-0.279],[0.33,-0.271]]]],"bag":[["#1c1c24",[[-0.15,0.26],[-0.15,0.4],[-0.09,0.46],[0.09,0.46],[0.15,0.4],[0.15,0.26],[0.085,0.26],[0.085,0.37],[0.06,0.395],[-0.06,0.395],[-0.085,0.37],[-0.085,0.26]]],["#1c1c24",[[-0.3,-0.05],[-0.304,-0.031],[-0.315,-0.015],[-0.331,-0.004],[-0.35,0.0],[-0.41,0.0],[-0.429,-0.004],[-0.445,-0.015],[-0.456,-0.031],[-0.46,-0.05],[-0.46,-0.29],[-0.456,-0.309],[-0.445,-0.325],[-0.429,-0.336],[-0.41,-0.34],[-0.35,-0.34],[-0.331,-0.336],[-0.315,-0.325],[-0.304,-0.309],[-0.3,-0.29]]],["#b4532a",[[-0.31,-0.06],[-0.313,-0.045],[-0.322,-0.032],[-0.335,-0.023],[-0.35,-0.02],[-0.4,-0.02],[-0.415,-0.023],[-0.428,-0.032],[-0.437,-0.045],[-0.44,-0.06],[-0.44,-0.28],[-0.437,-0.295],[-0.428,-0.308],[-0.415,-0.317],[-0.4,-0.32],[-0.35,-0.32],[-0.335,-0.317],[-0.322,-0.308],[-0.313,-0.295],[-0.31,-0.28]]],["#1c1c24",[[0.46,-0.05],[0.456,-0.031],[0.445,-0.015],[0.429,-0.004],[0.41,0.0],[0.35,0.0],[0.331,-0.004],[0.315,-0.015],[0.304,-0.031],[0.3,-0.05],[0.3,-0.29],[0.304,-0.309],[0.315,-0.325],[0.331,-0.336],[0.35,-0.34],[0.41,-0.34],[0.429,-0.336],[0.445,-0.325],[0.456,-0.309],[0.46,-0.29]]],["#b4532a",[[0.44,-0.06],[0.437,-0.045],[0.428,-0.032],[0.415,-0.023],[0.4,-0.02],[0.35,-0.02],[0.335,-0.023],[0.322,-0.032],[0.313,-0.045],[0.31,-0.06],[0.31,-0.28],[0.313,-0.295],[0.322,-0.308],[0.335,-0.317],[0.35,-0.32],[0.4,-0.32],[0.415,-0.317],[0.428,-0.308],[0.437,-0.295],[0.44,-0.28]]],["#1c1c24",[[-0.37,-0.36],[-0.31,-0.42],[0.31,-0.42],[0.37,-0.36],[0.37,0.1],[0.365,0.147],[0.352,0.192],[0.33,0.233],[0.3,0.27],[0.263,0.3],[0.222,0.322],[0.177,0.335],[0.13,0.34],[-0.13,0.34],[-0.177,0.335],[-0.222,0.322],[-0.263,0.3],[-0.3,0.27],[-0.33,0.233],[-0.352,0.192],[-0.365,0.147],[-0.37,0.1]]],["#d9682f",[[-0.34,-0.33],[-0.28,-0.39],[0.28,-0.39],[0.34,-0.33],[0.34,0.09],[0.336,0.133],[0.323,0.174],[0.303,0.212],[0.276,0.246],[0.242,0.273],[0.204,0.293],[0.163,0.306],[0.12,0.31],[-0.12,0.31],[-0.163,0.306],[-0.204,0.293],[-0.242,0.273],[-0.276,0.246],[-0.303,0.212],[-0.323,0.174],[-0.336,0.133],[-0.34,0.09]]],["#1c1c24",[[-0.31,0.06],[-0.22,0.16],[0,0.2],[0.22,0.16],[0.31,0.06],[0.31,0.02],[0.22,0.12],[0,0.16],[-0.22,0.12],[-0.31,0.02]]],["#1c1c24",[[0.26,-0.11],[0.255,-0.083],[0.239,-0.061],[0.217,-0.045],[0.19,-0.04],[-0.19,-0.04],[-0.217,-0.045],[-0.239,-0.061],[-0.255,-0.083],[-0.26,-0.11],[-0.26,-0.26],[-0.255,-0.287],[-0.239,-0.309],[-0.217,-0.325],[-0.19,-0.33],[0.19,-0.33],[0.217,-0.325],[0.239,-0.309],[0.255,-0.287],[0.26,-0.26]]],["#f0a04a",[[0.235,-0.12],[0.231,-0.099],[0.219,-0.081],[0.201,-0.069],[0.18,-0.065],[-0.18,-0.065],[-0.201,-0.069],[-0.219,-0.081],[-0.231,-0.099],[-0.235,-0.12],[-0.235,-0.255],[-0.231,-0.276],[-0.219,-0.294],[-0.201,-0.306],[-0.18,-0.31],[0.18,-0.31],[0.201,-0.306],[0.219,-0.294],[0.231,-0.276],[0.235,-0.255]]],["#1c1c24",[[-0.2,-0.135],[0.2,-0.135],[0.2,-0.11],[-0.2,-0.11]]],["#ffd23a",[[0.15,-0.14],[0.148,-0.132],[0.144,-0.126],[0.138,-0.122],[0.13,-0.12],[0.12,-0.12],[0.112,-0.122],[0.106,-0.126],[0.102,-0.132],[0.1,-0.14],[0.1,-0.19],[0.102,-0.198],[0.106,-0.204],[0.112,-0.208],[0.12,-0.21],[0.13,-0.21],[0.138,-0.208],[0.144,-0.204],[0.148,-0.198],[0.15,-0.19]]]],"arrow":[["#1c1c24",[[-0.2,0],[-0.03,0.14],[-0.03,0.06],[0.2,0.06],[0.2,-0.06],[-0.03,-0.06],[-0.03,-0.14]]]],"book":[["#1c1c24",[[-1.55,-0.39],[-1.0,-0.42],[-0.45,-0.37],[0,-0.45],[0.45,-0.37],[1.0,-0.42],[1.55,-0.39],[1.55,0.38],[1.0,0.36],[0.45,0.42],[0,0.33],[-0.45,0.42],[-1.0,0.36],[-1.55,0.38]]],["#f9f3df",[[0,-0.36],[-0.45,-0.28],[-1.0,-0.33],[-1.45,-0.3],[-1.45,0.34],[-1.0,0.31],[-0.45,0.37],[0,0.27]]],["#f9f3df",[[0,-0.36],[0.45,-0.28],[1.0,-0.33],[1.45,-0.3],[1.45,0.34],[1.0,0.31],[0.45,0.37],[0,0.27]]],["#8a7a5a",[[-0.012,-0.36],[0.012,-0.36],[0.012,-0.27],[-0.012,-0.27]]],["#8a7a5a",[[-0.012,0.2],[0.012,0.2],[0.012,0.27],[-0.012,0.27]]],["#c43030",[[0.0,-0.45],[0.07,-0.45],[0.07,-0.58],[0.035,-0.54],[0,-0.58]]]]};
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
  // a plaque as a wall item
  function sign(Wd, name, x, y, w, text, col, fg, parent) {
    const g = item(Wd, name, x, y, parent), p = plaque(w, .44, text, col, fg || '#ffffff'); delete p.userData.box; g.add(p);
    return { g, p };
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

  // flat layered artwork from the same outline points that were checked as silhouettes
  function art(to, parts, x, y, k, z) {
    const g = new THREE.Group(); g.position.set(x, y, z || 0); g.scale.set(k, k, 1); to.add(g);
    parts.forEach(([col, pts], i) => { const s = new THREE.Shape(); pts.forEach(([px, py], j) => j ? s.lineTo(px, py) : s.moveTo(px, py)); s.closePath();
      const m = new THREE.Mesh(new THREE.ExtrudeGeometry(s, { depth: .004, bevelEnabled: false }), matOf(new THREE.Color(col).getHex())); m.position.z = i * .0025; m.castShadow = false; g.add(m); });
    return g;
  }
  const slab = (to, w, h, x, y, z, col) => { const m = box(w, h, .02, col); m.position.set(x, y, z || 0); m.castShadow = false; to.add(m); return m; };
  // THE DEED: one picture card, the blue notebook lying away from the schoolbag
  function deedArt(to, w, h) {
    slab(to, w, h, 0, 0, 0, DARK); const inner = slab(to, w - .1, h - .1, 0, 0, .012, 0xfffaf0);
    const k = Math.min(h / 1.12, w / 2.2);
    const bag = art(to, SHAPES.bag, -w * .27, -.02 * k, k, .028), nb = art(to, SHAPES.notebook, w * .26, -.04 * k, k * .95, .028);
    nb.rotation.z = -.14;
    return { inner, bag, nb };
  }
  const CREAMC = new THREE.Color(0xfffaf0), SHINE = new THREE.Color(0xffe58a);
  // an explanation card: a plaque, the bag, the notebook and one flat arrow (toward the bag, or away from it)
  function caseCard(to, x, y, word, back) {
    const g = new THREE.Group(); g.position.set(x, y, 0); to.add(g);
    const rim = slab(g, 1.6, 1.3, 0, 0, 0, back ? GOLDM : GREYB); rim.material = rim.material.clone(); slab(g, 1.46, 1.16, 0, 0, .012, 0xfffaf0);
    const p = plaque(.95, .43, word, back ? 0xe0a92a : 0x6d6d78, back ? '#3a2400' : '#ffffff'); delete p.userData.box; p.position.set(0, .3, .08); g.add(p);
    art(g, SHAPES.bag, -.46, -.25, .55, .028); art(g, SHAPES.notebook, .22, -.26, .55, .028);
    const ar = art(g, SHAPES.arrow, back ? -.06 : .56, -.25, .6, .036); if (!back) ar.rotation.z = PI;
    return { g, rim, ar, x0: ar.position.x, dir: back ? -1 : 1 };
  }
  // the flat wall balance: pans[0] = right = "לזכות", pans[1] = left = "לחובה"
  function scale(Wd, x, y) {
    const g = item(Wd, 'scale', x, y);
    plate(Wd, g, 2.54, 1.52, 0, -.38);
    slab(g, .1, .9, 0, -.16, .01, 0x6a4420); slab(g, .7, .12, 0, -.64, .02, 0x6a4420);
    const beam = new THREE.Group(); beam.position.set(0, .29, .05); g.add(beam); slab(beam, 1.7, .08, 0, 0, 0, 0x8a5a2a);
    const pans = [1, -1].map(sx => { const p = new THREE.Group(); p.position.z = .07; g.add(p);
      for (const d of [-.32, .32]) { const c = slab(p, .03, Math.hypot(d, .74), d / 2, -.37, 0, DKG); c.rotation.z = Math.atan2(d, .74); }
      const tray = slab(p, .74, .1, 0, -.78, .01, 0xc9a050); tray.material = tray.material.clone();
      const lab = plaque(.92, .43, sx > 0 ? 'לזכות' : 'לחובה', sx > 0 ? 0xe0a92a : 0x6d6d78, sx > 0 ? '#3a2400' : '#ffffff'); delete lab.userData.box; lab.position.set(0, -1.08, .02); p.add(lab);
      return { p, sx, tray, lab }; });
    art(g, [['#d9a441', [[-.09, -.13], [.09, -.13], [0, 0]]]], 0, .29, 1, .1);
    return { g, pans, set(ang) { beam.rotation.z = ang; for (const o of pans) o.p.position.set(o.sx * .8 * Math.cos(ang), .29 + o.sx * .8 * Math.sin(ang), .07); } };
  }
  function weight(parent) {
    const g = new THREE.Group(); parent.add(g);
    art(g, [['#8a5f00', [[-.13, .19], [-.13, .34], [-.09, .38], [.09, .38], [.13, .34], [.13, .19], [.07, .19], [.07, .31], [.05, .325], [-.05, .325], [-.07, .31], [-.07, .19]]], ['#1c1c24', [[-.36, -.21], [.36, -.21], [.3, .21], [-.3, .21]]], ['#ffd23a', [[-.33, -.18], [.33, -.18], [.275, .18], [-.275, .18]]]], 0, 0, 1, 0);
    const w = wordPlane('מצווה', .56, .3, '#3a2400', .03); g.add(w);
    return g;
  }
  const TRAY = new THREE.Color(0xc9a050), TRAYD = new THREE.Color(0x2b2b33), TRAYL = new THREE.Color(0xffd23a);
  const appear = (o, t, a) => { const v = popE(P(a, a + .7, t)); o.visible = v > .01; o.scale.setScalar(Math.max(.001, v)); };

  // ================================================================ HOOK (14 s): close-up on the heart-box, pull out to both heroes and the deed card; "?"
  function hook(dur) {
    const [Wd, S] = start(), q = tagOne(Wd, ['?'], TAG_GOLD);
    Wd.noQ = true;
    const G = item(Wd, 'deed card', -.3, 1.85); plate(Wd, G, 2.4, 1.2); const D = deedArt(G, 2.35, 1.15);
    const hi = f => t => { const r = f(t); return Object.assign({}, r, { look: [r.look[0], r.look[1] - .08, r.look[2]] }); };
    Wd.mustSee = [{ g: G, name: 'deed card', from: 4.2, to: 13.9, minW: .22 }];
    Wd.on(t => {
      G.visible = t >= 4;
      D.nb.position.y = -.04 + .025 * Math.sin(t * 3);
      S.gr.set(1 + .02 * Math.sin(t * 5)); S.gr.g.rotation.z = Math.sin(t * 5) * .03;
      S.gr.f.set(t, { smile: -.1, talk: talkAmt(t, 15), look: [-1, .2] });
      S.bx.f.set(t, { smile: mix(.4, -.2, sm(P(7.5, 9, t))), talk: 0, look: [1, .5] });
      q.set(popE(P(9, 9.7, t)));
    });
    Wd.cam = cuts([
      [4, HH(pullOut([BXX - .1, 1.45 + LIFT, HZ], { dur: 4, dist0: 3.6, dist1: 5.4, h0: .1, h1: .6, a0: -3, a1: 3, fov0: 36, fov1: 42 }), 51)],
      [3.5, hi(shot(0, 3.5, 6.1, 5.95, -1.2, 1.2, 52))],
      [3.5, hi(shot(0, 3.5, 5.75, 5.6, 1.2, -1, 53))],
      [3, hi(shot(0, 3, 6.0, 5.85, 1, -1, 54))]]);
    return Wd;
  }

  // ================================================================ BEAT 1 (14): the deed card large in the middle; "אמת" stamps in gold beside it
  function beat1(dur) {
    const [Wd, S] = start();
    const G = item(Wd, 'deed card', -.4, 1.8); plate(Wd, G, 2.4, 1.24); const D = deedArt(G, 2.35, 1.18);
    const emet = sign(Wd, 'plaque emet', 1.26, 1.8, .78, 'אמת', 0xe0a92a, '#3a2400');
    Wd.mustSee = [{ g: G, name: 'deed card', from: .8, to: 13.9, minW: .24 }, { g: emet.g, name: 'plaque emet', from: 3.4, to: 13.9, minW: .06 }];
    Wd.on(t => {
      D.nb.position.y = -.04 + .03 * Math.sin(t * 3);
      D.bag.position.y = -.02 + .02 * Math.sin(t * 3 + 2);
      const s = sm(P(2.4, 3.0, t)); emet.g.visible = t > 2.4;
      emet.g.scale.setScalar(mix(1.06, 1, s) * (1 + .03 * Math.sin(t * 4)));
      S.gr.f.set(t, { smile: 0, talk: talkAmt(t, 15), look: [-1, .3] });
      S.bx.f.set(t, { smile: .1, talk: 0, look: [1, .6] });
    });
    Wd.cam = calm(31, D14, 3.0);
    return Wd;
  }

  // ================================================================ BEAT 2 (14): the deed card above splits its light to two cards of the same size, right "לזכות", left "לחובה"
  function beat2(dur) {
    const [Wd, S] = start();
    const top = item(Wd, 'deed card', -.08, 2.53); plate(Wd, top, .92, .48); deedArt(top, .88, .46);
    const G = item(Wd, 'two cards', -.08, 1.53); plate(Wd, G, 3.36, 1.34);
    const R = caseCard(G, .86, 0, 'לזכות', true), L = caseCard(G, -.86, 0, 'לחובה', false);
    const rays = [1, -1].map(sx => [0, 1, 2].map(() => { const m = box(.09, .09, .02, 0xe0a92a); m.castShadow = false; Wd.add(m); return { m, sx }; }));
    Wd.mustSee = [{ g: G, name: 'two cards', from: .8, to: 13.9, minW: .34 }];
    const RIM = [new THREE.Color(0xd9a441), new THREE.Color(0xfff0a0)], GRIM = [new THREE.Color(0x8d8d96), new THREE.Color(0xe8e8f0)];
    Wd.on(t => {
      const a = .5 + .5 * Math.sin(t * 1.5), lr = sm(clamp01(a * 2 - .5)), ll = 1 - lr;
      tint(R.rim, RIM[0], RIM[1], lr); tint(L.rim, GRIM[0], GRIM[1], ll);
      R.g.scale.setScalar(1 + .02 * lr); L.g.scale.setScalar(1 + .02 * ll);
      for (const c of [R, L]) c.ar.position.x = c.x0 + c.dir * .04 * Math.sin(t * 4);
      rays.forEach(list => list.forEach((o, i) => { const u = (t * .6 + i / 3) % 1; o.m.visible = t > 1;
        o.m.position.set(-.08 + o.sx * mix(.52, .82, u), mix(2.45, 2.24, u), WZ); }));
      S.gr.f.set(t, { smile: 0, talk: talkAmt(t, 15), look: [-1, .3] });
      S.bx.f.set(t, { smile: .1, talk: 0, look: [lr > .5 ? 1 : .5, .5] });
    });
    Wd.cam = calm(41, D14, 4.0);
    return Wd;
  }

  // the scale with the deed card hanging in its middle and the dark smudge over it
  function scaleScene(Wd) {
    const K_ = scale(Wd, -.2, 2.05);
    const card = new THREE.Group(); card.position.set(0, -.16, .11); K_.g.add(card); const D = deedArt(card, .82, .56);
    const smudge = zig(.76, .48, .13, 8, 2); smudge.position.z = .07; card.add(smudge);
    return Object.assign(K_, { card, D, smudge });
  }

  // ================================================================ BEAT 3 (14, bad): the teller judges to the side of guilt: a dark zig-zag arc, the left pan sinks, the card is smudged; red cross at the left pan
  function beat3(dur) {
    const [Wd, S] = start(), B = scaleScene(Wd);
    const arcs = waves(Wd, 1.42, 1.18, 2.05);
    const x = noShadow(mark3d(Wd, 'cross', .6)), sk = shock(Wd, 0xff8a8a);
    Wd.mustSee = [{ g: B.g, name: 'balance scale', from: .8, to: 13.9, minW: .26 }];
    Wd.on(t => {
      const down = sm(P(1.6, 3.4, t));
      B.set(.17 * down + .012 * Math.sin(t * 2.6));
      arcs.set(t, sm(P(.6, 1.4, t)));
      tint(B.pans[1].tray, TRAY, TRAYD, down);
      B.smudge.userData.setP(sm(P(2.0, 4.0, t)));
      B.smudge.position.x = .012 * Math.sin(t * 7);
      markAt(t, x, sk, B.pans[1].p, -.73, -.1, 3.4, .8);
      const hit = sm(P(3.4, 4.0, t)) * (1 - sm(P(8, 10, t)));
      S.gr.f.set(t, { smile: -.6, talk: talkAmt(t, 15), look: [-1, .3], surprise: hit * .5 });
      S.bx.f.set(t, { smile: -.6 * down, talk: 0, look: [1, .6], surprise: hit });
    });
    Wd.cam = calm(51, D14, 3.6);
    return Wd;
  }

  // ================================================================ BEAT 4 (16, good): the gold weight "מצווה" slides into the right pan, the beam tips to it, the smudge leaves; check at the right pan
  function beat4(dur) {
    const [Wd, S] = start(), B = scaleScene(Wd);
    const w = weight(B.g); w.position.z = .13;
    const M = mkCheck(Wd);
    Wd.mustSee = [{ g: B.g, name: 'balance scale', from: .8, to: 15.9, minW: .26 }];
    Wd.on(t => {
      const inn = sm(P(.8, 3.0, t)), tip = sm(P(3.0, 5.2, t)), ang = mix(.17, -.17, tip) + .012 * Math.sin(t * 2.6);
      B.set(ang);
      const p = B.pans[0].p.position;
      w.position.set(mix(1.2, p.x, inn), mix(p.y - .5, p.y - .52, inn), .13);
      tint(B.pans[1].tray, TRAY, TRAYD, 1 - tip);
      tint(B.pans[0].tray, TRAY, TRAYL, tip * (.75 + .25 * Math.sin(t * 4)));
      B.smudge.userData.setP(1 - sm(P(3.6, 5.4, t)));
      const shine = sm(P(5.0, 6.0, t));
      tint(B.D.inner, CREAMC, SHINE, shine * (.6 + .4 * Math.sin(t * 4)));
      B.card.scale.setScalar(1 + .04 * shine * Math.sin(t * 3));
      markAt(t, M.ck, M.sk, B.pans[0].p, .81, -.27, 4.6, .65);
      S.gr.f.set(t, { smile: .5 * tip, talk: talkAmt(t, 15) * (1 - tip * .6), look: [-1, .3] });
      S.bx.f.set(t, { smile: mix(-.2, 1, tip), talk: talkAmt(t, 24) * (t > 5 && t < 12 ? .8 : 0), look: [.8, .5] });
    });
    Wd.cam = calm(61, D16, 4.8);
    return Wd;
  }

  // ================================================================ BEAT 5 (14, bad): the open-book banner of the verse; it trembles and loses its glow; "מסכים" lights red, cross at it
  function beat5(dur) {
    const [Wd, S] = start();
    const book = item(Wd, 'verse', -.1, 2.17);
    plate(Wd, book, 3.3, .96);
    const halo = slab(book, 3.26, .94, 0, 0, -.004, 0xffd23a); halo.material = halo.material.clone();
    art(book, SHAPES.book, 0, 0, 1, .02);
    [['בצדק', .9], ['תשפוט', 0], ['עמיתך', -.9]].forEach(([w, x]) => { const m = wordPlane(w, .82, .46, '#7a4a00', .07); m.position.x = x; book.add(m); });
    const yes = sign(Wd, 'plaque maskim', .18, 1.12, 1.16, 'מסכים', 0x4a4a55, '#ffffff');
    const slabM = yes.p.children[0]; slabM.material = slabM.material.clone();
    const x = noShadow(mark3d(Wd, 'cross', .6)), sk = shock(Wd, 0xff8a8a);
    Wd.mustSee = [{ g: book, name: 'verse banner', from: .8, to: 13.9, minW: .34 }, { g: yes.g, name: 'plaque maskim', from: 3.0, to: 13.9, minW: .09 }];
    const HG = new THREE.Color(0xffd23a), HD = new THREE.Color(0xc4bba6), MK = new THREE.Color(0x4a4a55), MR = new THREE.Color(0xd6283c);
    Wd.on(t => {
      const lose = sm(P(3.6, 6.0, t));
      tint(halo, HG, HD, lose);
      book.position.x = -.1 + .025 * sm(P(3.2, 4.2, t)) * Math.sin(t * 17);
      yes.g.visible = t > 1.8; yes.g.scale.setScalar(Math.max(.001, popE(P(1.8, 2.5, t))) * (1 + .03 * Math.sin(t * 4)));
      tint(slabM, MK, MR, sm(P(2.8, 3.6, t)));
      markAt(t, x, sk, yes.g, .98, 0, 3.6, .8);
      const hit = sm(P(3.6, 4.2, t)) * (1 - sm(P(8, 10, t)));
      S.gr.f.set(t, { smile: -.6, talk: talkAmt(t, 15), look: [-1, .3], surprise: hit * .5 });
      S.bx.f.set(t, { smile: -.6, talk: 0, look: [.8, .6], surprise: hit });
    });
    Wd.cam = calm(71, D14, 3.8);
    return Wd;
  }

  // ================================================================ BEAT 6 (14, bad): dark zig-zag arcs fly from a bubble to a heart outline; the heart gets a zig-zag; "מקבל לשון הרע" lights red, cross at it
  function beat6(dur) {
    const [Wd, S] = start();
    const src = bubIcon(Wd, 'bubble source', 1.12, 2.2, .66, 0xa9c8ee);
    const hg = item(Wd, 'heart', -1.02, 2.16); plate(Wd, hg, 1.24, 1.02);
    const hp = heartPlane(1.14, .94); hg.add(hp);
    const z = zig(.64, .32, .16, 8, 2); z.position.set(0, .08, .03); hg.add(z);
    const arcs = waves(Wd, .52, -.16, 2.16);
    const pl = sign(Wd, 'plaque mekabel', -.4, 1.3, 1.9, 'מקבל לשון הרע', 0x6d6d78, '#ffffff');
    plate(Wd, pl.g, 1.9, .44);
    const slabM = pl.p.children[0]; slabM.material = slabM.material.clone();
    const x = noShadow(mark3d(Wd, 'cross', .6)), sk = shock(Wd, 0xff8a8a);
    Wd.mustSee = [{ g: hg, name: 'heart outline', from: .8, to: 13.9, minW: .12 }, { g: pl.g, name: 'plaque mekabel', from: 4.0, to: 13.9, minW: .18 }];
    const MK = new THREE.Color(0x6d6d78), MR = new THREE.Color(0xc0283a);
    Wd.on(t => {
      src.set(t, 1); arcs.set(t, sm(P(.6, 1.4, t)));
      hp.userData.set(0, '#fdeaea'); hg.scale.setScalar(1 + .025 * Math.sin(t * 3.4));
      z.userData.setP(sm(P(2.0, 3.6, t)));
      pl.g.visible = t > 2.6; pl.g.scale.setScalar(Math.max(.001, popE(P(2.6, 3.3, t))) * (1 + .02 * Math.sin(t * 4)));
      tint(slabM, MK, MR, sm(P(3.2, 4.0, t)));
      markAt(t, x, sk, pl.g, 1.45, 0, 3.8, .8);
      const hit = sm(P(3.8, 4.4, t)) * (1 - sm(P(8, 10, t)));
      S.gr.f.set(t, { smile: -.6, talk: talkAmt(t, 15), look: [-1, .3], surprise: hit * .5 });
      S.bx.f.set(t, { smile: -.6, talk: 0, look: [.8, .6], surprise: hit });
    });
    Wd.cam = calm(81, D14, 4.0);
    return Wd;
  }

  // ================================================================ ANSWER (20 s): the scale tipped to "לזכות", the deed card bright; both heroes smiling
  function answer(dur) {
    const [Wd, S] = start();
    const B = scale(Wd, 4.35, 3.77); B.g.scale.setScalar(.95);
    const w = weight(B.g);
    const G = item(Wd, 'deed card', -4.86, 3.5); plate(Wd, G, 1.8, .96); const D = deedArt(G, 1.75, .92);
    S.gr.g.position.x = 3.05; S.bx.g.position.x = -3.05;
    Wd.center = [0, 1.6]; Wd.ansD = 6.4;
    Wd.mustSee = [{ g: B.g, name: 'balance scale', from: 1.5, to: 19.9, minW: .1 }, { g: G, name: 'bright deed card', from: 1.5, to: 19.9, minW: .08 }];
    Wd.on(t => {
      B.set(-.17 + .015 * Math.sin(t * 2.2));
      const p = B.pans[0].p.position; w.position.set(p.x, p.y - .52, .13);
      tint(B.pans[0].tray, TRAY, TRAYL, .75 + .25 * Math.sin(t * 4));
      tint(D.inner, CREAMC, SHINE, .4 + .4 * Math.sin(t * 3));
      G.scale.setScalar(1 + .02 * Math.sin(t * 3));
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

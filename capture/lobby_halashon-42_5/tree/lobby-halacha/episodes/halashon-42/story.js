// halashon-42 story: Chafetz Chaim 5:2 - do not disparage for lacking qualities. Talking objects only, NO people. Storyboard: storyboards_v43.md section B. Copied from halashon-41 and adapted.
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
  const FR = [-.65, TOP + .4, .4];            // the small blue siddur
  const BUB = [-1.75, TOP + .5, .4];          // the grey speech bubble, side by side with the siddur on the table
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
    const rects = (Wd.slots ||= []).slice();
    for (const o of Wd.heroes || []) { if (isVis(o)) { const r = objRect(cam, o); if (r) rects.push(r); } }
    for (const o of [...(Wd.fixed || []), ...(Wd.mustSee || []).map(m => m.g)]) { if (isVis(o)) { const r = objRect(cam, o); if (r) rects.push(r); } }
    let bx = 0, by = 0, hw = hw0, hh = hh0, found = false, shf = 0;
    for (const f of [1, .85, .72]) {   // when the crowded frame has no free spot, the item shrinks a little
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
        add(ww * .86, h * .8, (c, W, H) => {
          c.direction = 'rtl'; c.textAlign = 'center'; c.textBaseline = 'middle';
          const f = fitText(c, word, { maxW: W * .96, maxLines: 1, max: H * .74, min: H * .2, lh: 1.1 });
          c.font = `700 ${f.size}px ${FONT}`; c.fillStyle = fg; c.fillText(word, W / 2, H * .54);
        }, x - ww / 2, .006, 10);
        x -= ww;
      });
    }
    g.add(inner); g.visible = false; Wd.add(g); bill(Wd, g);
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

  // ---------------------------------------------------------------- red-white barrier board with two feet
  function barrier(Wd) {
    const g = new THREE.Group(); Wd.add(g);
    const inn = new THREE.Group(); inn.rotation.y = -.6; g.add(inn);
    const bd = box(.8, .4, .1, RED); bd.position.y = .34; inn.add(bd);
    for (const x of [-.22, 0, .22]) { const s = box(.1, .46, .11, WHITE); s.position.set(x, .34, 0); s.rotation.z = .6; s.scale.y = .8; inn.add(s); }
    for (const x of [-.3, .3]) { const f = box(.09, .24, .4, DKG); f.position.set(x, .12, 0); inn.add(f); }
    return { g };
  }
  // dropping object: falls from 2.2 above and settles with a small bounce
  function drop(o, x, z, T0, t) {
    const p = P(T0, T0 + .6, t), b = p < 1 ? 2.2 * (1 - p) : Math.max(0, .1 * Math.sin((t - T0 - .6) * 9) * Math.exp(-(t - T0 - .6) * 3));
    o.visible = p > 0; o.position.set(x, TOP + b, z);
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
  const MED = (cx, cy, d, sd, pt) => { const s = insert([cx, cy, 0], { dur: d, dist0: 5.8, dist1: 5.4, h0: 1.4, h1: 1.5, a0: 6, a1: -6, fov0: 42, fov1: 42 }); return HH(pt === undefined ? s : punch(s, [pt]), sd); };
  const CLO = (cx, cy, d, sd, pt) => { const s = insert([cx, cy, 0], { dur: d, dist0: 6.1, dist1: 5.8, h0: 1.5, h1: 1.6, a0: -7, a1: 5, fov0: 41, fov1: 40 }); return HH(pt === undefined ? s : punch(s, [pt]), sd); };
  const CRN = (cx, cy, d, sd) => HH(crane([cx, cy, 0], { dur: d, dist0: 6.3, dist1: 5.8, h0: 1.0, h1: 2.0, a0: 6, a1: -6, fov0: 42, fov1: 41 }), sd);
  const cover = (cx, cy, sd, durs, pt) => cuts([
    [durs[0], WIDE(cx, cy, durs[0], sd)],
    [durs[1], MED(cx - .15, cy + .05, durs[1], sd + 1, pt)],
    [durs[2], CLO(cx + .15, cy + .12, durs[2], sd + 2)],
    [durs[3], CRN(cx, cy, durs[3], sd + 3)]]);
  const D14 = [3.5, 3.5, 3.5, 3.5], D16 = [4, 4, 4, 4];



  // ================================================================ halashon-42 props (Chafetz Chaim 5:2: do not disparage for lacking qualities)
  const NBX = 1.4, NBZ = .62;                 // the three listener notebooks lying flat, front-right
  const RNX = -2.65, RNZ = .75, RNS = 1.4;     // the red notebook of the friend, lying flat, front-left, alone
  const PA = [-1.6, TOP + .12, 1.1], PB = [-.6, TOP + .1, 1.0];     // dotted light path: bubble -> toward the three notebooks (ends at the barrier)
  const BRX = -.05, BRZ = .95;                  // the barrier that drops on the table in front of the notebooks
  const TEAL = 0x2aa198, ORNG = 0xe8943a, PURP = 0x7a4fb0, DKRED = 0xc0283a, SCR = 0x1a1a22;
  const QX = [3.2, 1.65, .1], QY = 1.4;       // three quality plates in a row, right to left: book, anvil, coins
  const PALEG = new THREE.Color(0xc9c9cf);

  // one closed notebook lying flat: two covers, page block, dark spine, label, three rings
  function notebook(col, dark) {
    const g = new THREE.Group();
    const b = box(.5, .04, .4, col); b.position.y = .02; g.add(b);
    const pg = box(.46, .06, .36, 0xfffdf4); pg.position.set(.01, .07, 0); g.add(pg);
    const tp = box(.5, .04, .4, col); tp.position.y = .12; g.add(tp);
    const sp = box(.07, .14, .41, dark); sp.position.set(-.22, .07, 0); g.add(sp);
    const lb = box(.22, .012, .15, WHITE); lb.position.set(.06, .146, .02); g.add(lb);
    for (const k of [-1, 0, 1]) { const ln = box(.15, .014, .02, DKG); ln.position.set(.06, .152, .02 + k * .04); g.add(ln); }
    for (const z of [-.13, 0, .13]) { const r = box(.05, .03, .04, GREYB); r.position.set(-.255, .07, z); g.add(r); }
    return g;
  }
  // three notebooks side by side on a wall-coloured mat
  function notebooks(Wd, cx, cz) {
    const G = new THREE.Group(); Wd.add(G);
    const mat = board(Wd, 1.9, .46, [cx, TOP + .012, cz], '#f6e7c6', true, G);
    const nb = [[TEAL, 0x167a72], [ORNG, 0xa8601c], [PURP, 0x4f2f80]].map(([c, d], k) => { const n = notebook(c, d); n.position.set(cx + (k - 1) * .6, TOP + .012, cz); n.rotation.y = (k - 1) * -.05; G.add(n); return n; });
    return { g: G, mat, nb, idle(t, a) { nb.forEach((n, k) => { n.position.y = TOP + .012 + (a || 0) * .035 * Math.max(0, Math.sin(t * 3 - k * 1.1)); }); } };
  }
  function ghost(o, op) { o.traverse(m => { if (m.isMesh && m.material) { m.material = m.material.clone(); m.material.transparent = true; m.material.opacity = op; m.material.depthWrite = false; } }); return o; }
  function matted(Wd, x, z, w, d, ...objs) {
    const G = new THREE.Group(); Wd.add(G);
    const plate = board(Wd, w, d, [x, TOP + .012, z], '#f6e7c6', true, G);
    objs.forEach(o => G.add(o));
    return { G, plate };
  }
  function dotsLine(Wd, n, from, to, col) {
    const G = new THREE.Group(); Wd.add(G);
    const ds = Array.from({ length: n }, (_, k) => { const u = k / (n - 1), d = ball(.06, col); d.position.set(mix(from[0], to[0], u), mix(from[1], to[1], u) + .25 * Math.sin(u * PI), mix(from[2], to[2], u)); d.scale.setScalar(.001); G.add(d); return d; });
    return { g: G, ds, set(t, T0, step) { ds.forEach((d, k) => d.scale.setScalar(Math.max(.001, popE(P(T0 + step * k, T0 + step * k + .3, t)) * (1 + .22 * Math.sin(t * 6 - k * .8))))); } };
  }
  const pathPt = (A, B, u, lift) => [mix(A[0], B[0], u), mix(A[1], B[1], u) + (lift === undefined ? .25 : lift) * Math.sin(u * PI) + .06, mix(A[2], B[2], u)];

  // the dark jagged scribble (the lashon hara): two zig-zag strokes of flat bars
  function scribble(s) {
    const g = new THREE.Group();
    const stroke = (y0, ph) => { const N = 8, pts = Array.from({ length: N }, (_, k) => [-.4 + .8 * k / (N - 1), y0 + (k % 2 ? .075 : -.075) * ph]);
      for (let k = 0; k < N - 1; k++) { const a = pts[k], b = pts[k + 1], dx = b[0] - a[0], dy = b[1] - a[1];
        const m = box(Math.hypot(dx, dy) + .03, .045, .035, SCR); m.position.set((a[0] + b[0]) / 2, (a[1] + b[1]) / 2, 0); m.rotation.z = Math.atan2(dy, dx); g.add(m); } };
    stroke(.02, 1); stroke(-.02, -1);
    g.scale.setScalar(s || 1);
    return ghost(g, 1);
  }
  // the red notebook of the friend (no face) on a wall-coloured mat, with a bright halo
  function redNb(Wd, x, z) {
    const n = notebook(DKRED, 0x8a1a28); n.position.set(x, TOP + .012, z); n.scale.setScalar(RNS); n.rotation.y = .08;
    const halo = box(.98, .01, .82, LITW); halo.position.set(x, TOP + .03, z); halo.rotation.y = .08; halo.visible = false;
    const mt = matted(Wd, x, z, 1.0, .78, halo, n);
    return { G: mt.G, mat: mt.plate, n, halo, glow(a) { halo.visible = a > .02; halo.scale.setScalar(.97 + .03 * a); } };
  }
  function bubbleScribble(S) { const sb = scribble(1.15); sb.position.set(-.95, .1, .1); S.bu.g.add(sb); return sb; }

  // the barrier: dropped on the table beside the notebooks, on a wall-coloured mat (measurable)
  function barrierAt(Wd, x, z, s) {
    const br = barrier(Wd); br.g.scale.setScalar(s || 1);
    const bm = matted(Wd, x, z, .95 * (s || 1), .62 * (s || 1), br.g);
    return { g: br.g, mat: bm.plate, G: bm.G };
  }
  function dropB(br, x, z, T0, t, s) {
    const p = P(T0, T0 + .6, t), b = p < 1 ? 2.2 * (1 - p) : Math.max(0, .1 * Math.sin((t - T0 - .6) * 9) * Math.exp(-(t - T0 - .6) * 3));
    br.g.visible = p > 0; br.g.position.set(x, TOP + b, z); br.g.rotation.z = p >= 1 ? .035 * Math.sin((t - T0 - .6) * 11) * Math.exp(-(t - T0 - .6) * 1.5) : 0;
  }
  // the scribble travels the dotted path toward the notebooks, stops at the barrier and bounces back again and again
  function trip(t, T0) {
    const go = P(T0, T0 + 3.4, t), b = t > T0 + 3.4 ? .42 * Math.abs(Math.sin((t - T0 - 3.4) * 1.7)) : 0;
    return Math.min(1, go) - b;
  }

  // ---------------------------------------------------------------- the three quality plates: flat icons on wall-material plates, all the same size
  // kind = 'book' (open book: cover, two pages, spine, text lines, bookmark) | 'anvil' (base, waist, face, horn, shine) | 'coins' (stack of three coins, tilted)
  function qplate(Wd, kind, x, y, k) {
    const ic = icon(Wd, x, y, 1.5 * k, 1.25 * k), q = new THREE.Group(); q.scale.setScalar(k * 1.25); ic.p.add(q);
    const parts = [];
    const add = (m, px, py, pz) => { m.position.set(px, py, pz); q.add(m); parts.push({ m, col: m.material.color.clone() }); return m; };
    if (kind === 'book') {
      add(box(1.0, .66, .06, 0x7a4a26), 0, 0, 0);
      const pl = add(box(.46, .56, .05, 0xfffdf4), -.245, 0, .05); pl.rotation.z = .04;
      const pr = add(box(.46, .56, .05, 0xfffdf4), .245, 0, .05); pr.rotation.z = -.04;
      add(box(.05, .62, .08, 0x5a3a1c), 0, 0, .05);
      for (const s of [-1, 1]) for (let r = 0; r < 4; r++) add(box(.3, .03, .03, DKG), s * .245, .18 - r * .12, .09);
      add(box(.07, .26, .03, RED), .12, -.4, .09);
    } else if (kind === 'anvil') {
      add(box(.86, .12, .1, 0x3a3a44), 0, -.4, 0);
      add(box(.5, .12, .1, 0x4a4a55), 0, -.29, 0);
      add(box(.34, .34, .1, 0x4a4a55), 0, -.1, 0);
      add(box(.98, .2, .12, 0x5a5a66), .02, .12, 0);
      const hn = add(cyl(.02, .1, .4, 0x5a5a66), -.66, .12, 0); hn.rotation.z = PI / 2; hn.scale.z = .6;
      add(box(.8, .04, .13, 0xb9c0cc), .06, .2, 0);
      add(box(.1, .22, .1, 0x3a3a44), .55, .12, .01);
    } else {
      const g = new THREE.Group(); g.rotation.x = .5; q.add(g);
      for (let i = 0; i < 3; i++) {
        const rm = cyl(.39, .39, .09, 0x8a5a10); rm.position.set((i % 2 ? .05 : -.05), -.22 + .17 * i, 0); g.add(rm); parts.push({ m: rm, col: rm.material.color.clone(), keep: 1 });
        const c = cyl(.35, .35, .11, 0xe8b02e); c.position.set((i % 2 ? .05 : -.05), -.22 + .17 * i, 0); g.add(c); parts.push({ m: c, col: c.material.color.clone(), keep: 1 });
        const r = cyl(.25, .25, .125, 0xf6d56a); r.position.copy(c.position); g.add(r); parts.push({ m: r, col: r.material.color.clone(), keep: 1 });
        const ri = cyl(.19, .19, .135, 0xc98e1e); ri.position.copy(c.position); g.add(ri); parts.push({ m: ri, col: ri.material.color.clone(), keep: 1 });
      }
    }
    // the empty slot of the missing quality: a small square frame in the lower corner
    const slot = new THREE.Group(); slot.position.set(.5, -.38, .1); q.add(slot);
    const sbars = [[0, .13, .28, .04], [0, -.13, .28, .04], [-.13, 0, .04, .28], [.13, 0, .04, .28]].map(([bx, by, bw, bh]) => { const b = box(bw, bh, .04, RED); b.position.set(bx, by, 0); slot.add(b); return b; });
    slot.visible = false;
    return { g: ic.g, p: ic.p, q, set(t, lit, slotA, shake) {
      const a = clamp01(lit);
      parts.forEach(o => o.m.material.color.copy(o.col).lerp(PALEG, (1 - a) * (o.keep ? .12 : .85)));
      q.scale.setScalar(k * 1.25 * (1 + .09 * a * Math.sin(t * 3)));
      q.rotation.z = (shake || 0) * .06 * Math.sin(t * 17);
      slot.visible = slotA > .02; slot.scale.setScalar(Math.max(.001, slotA * (.9 + .12 * Math.sin(t * 4))));
      sbars.forEach(b => b.material.color.setHex(Math.sin(t * 4) > 0 ? 0xd23a4a : 0x8a1a28));
    } };
  }
  // the one big word "אמת" on a plate the same size as the quality plates; light(a) turns the slab from grey to gold
  function bigWord(Wd, x, y, word) {
    const ic = icon(Wd, x, y, 1.5, 1.25);
    const slab = box(1.04, .68, .07, GREYB); ic.p.add(slab); ic.p.scale.setScalar(1.25);
    const tx = texPlane(.96, .5, (c, W, H) => { c.direction = 'rtl'; c.textAlign = 'center'; c.textBaseline = 'middle';
      const f = fitText(c, word, { maxW: W * .9, maxLines: 1, max: H * .8, min: H * .2, lh: 1.1 }); c.font = `700 ${f.size}px ${FONT}`; c.fillStyle = '#14141c'; c.fillText(word, W / 2, H * .54); }, { cw: 512 });
    tx.position.z = .06; ic.p.add(tx);
    return { g: ic.g, p: ic.p, light(a) { slab.material.color.setHex(GREYB).lerp(new THREE.Color(GOLD), clamp01(a)); ic.p.scale.setScalar(1.25 * (1 + .06 * a)); } };
  }
  // flat wall meter: a track filling from the right, a dark "true" mark at 35 %, the fill overshoots far beyond it and turns dark red
  function meter(Wd, x, y) {
    const ic = icon(Wd, x, y, 3.3, 1.0), p = ic.p;
    const rim = box(3.0, .3, .05, DKG); rim.position.set(0, -.05, 0); p.add(rim);
    const trk = box(2.9, .2, .06, 0xe4e6ec); trk.position.set(0, -.05, .02); p.add(trk);
    for (let k = 0; k <= 10; k++) { const tk = box(.03, k % 5 === 0 ? .2 : .12, .04, DKG); tk.position.set(1.45 - k * .29, -.3, .02); p.add(tk); }
    const fg = new THREE.Group(); fg.position.set(1.45, -.05, .05); p.add(fg);
    const fill = box(1, .16, .06, GOLD); fill.position.x = -.5; fg.add(fill);
    const mk = new THREE.Group(); mk.position.set(1.45 - .35 * 2.9, 0, .1); p.add(mk);
    const mb = box(.08, .55, .06, INK); mb.position.y = .02; mk.add(mb);
    const md = box(.2, .2, .06, 0xf2c75a); md.position.y = .36; md.rotation.z = PI / 4; mk.add(md);
    const cap = box(.08, .34, .07, DKG); cap.position.set(-1.5, -.05, .04); p.add(cap);
    return { g: ic.g, p, set(t, len, dark) {
      fg.scale.x = Math.max(.001, len * 2.9); fill.material.color.setHex(GOLD).lerp(new THREE.Color(0x7a0a14), clamp01(dark));
      mk.rotation.z = .05 * Math.sin(t * 3); md.scale.setScalar(1 + .12 * Math.sin(t * 5));
    } };
  }
  // loss plate: a flat coin (right) that slides down and away, a flat grey cloud with falling drops (left)
  function lossPlate(Wd, x, y) {
    const ic = icon(Wd, x, y, 2.4, 1.0), p = ic.p;
    const coin = new THREE.Group(); coin.position.set(.6, .15, .04); p.add(coin);
    const c1 = cyl(.34, .34, .07, 0xe0a92a); c1.rotation.x = PI / 2; coin.add(c1);
    const c2 = cyl(.24, .24, .09, 0xf2c75a); c2.rotation.x = PI / 2; coin.add(c2);
    const c3 = box(.09, .3, .1, 0xe0a92a); coin.add(c3);
    const cl = new THREE.Group(); cl.position.set(-.6, .0, .04); cl.scale.setScalar(.001); p.add(cl);
    const bs = box(.92, .22, .08, 0x7d7d86); bs.position.y = -.12; cl.add(bs);
    for (const [bx, by, br] of [[-.26, .02, .22], [.04, .14, .28], [.3, -.01, .2]]) { const b = ball(br, 0x8d8d96); b.position.set(bx, by, 0); b.scale.z = .3; cl.add(b); }
    const drops = [-.28, 0, .28].map(dx => { const d = box(.05, .17, .04, 0x5a6a88); d.position.set(dx, -.36, .03); cl.add(d); return d; });
    return { g: ic.g, p, set(t, T0) {
      const ph = t < T0 ? 0 : ((t - T0) / 4.2) % 1, u = sm(P(0, .75, ph));
      coin.position.set(.6 + .12 * u, .15 - .62 * u, .04); coin.rotation.z = .5 * u; coin.rotation.y = .3 * Math.sin(t * 3);
      coin.scale.setScalar(Math.max(.001, t < T0 ? 1 : popE(P(0, .1, ph)) * (1 - sm(P(.68, .92, ph)))));
      const ca = popE(P(T0 + 1.6, T0 + 2.4, t)); cl.scale.setScalar(Math.max(.001, ca));
      drops.forEach((d, k) => { const w = (t * 1.1 + k / 3) % 1; d.position.y = -.3 - .3 * w; d.scale.setScalar(Math.max(.001, ca * Math.sin(w * PI))); });
    } };
  }
  const threeQ = (Wd, k0, kk) => ['book', 'anvil', 'coins'].map((kd, i) => qplate(Wd, kd, QX[i], QY, 1));

  // ================================================================ HOOK (14 s): extreme close-up on the bubble while a dark scribble grows on it, pull out to the heroes, the red notebook and the three notebooks; "?"
  function hook(dur) {
    const Wd = mkWorld({}); const S = stage(Wd);
    const sb = bubbleScribble(S), nb = notebooks(Wd, NBX, NBZ), rn = redNb(Wd, RNX, RNZ);
    const qs = threeQ(Wd);
    const qq = tag(Wd, .8, .8, '?', ...TAG_GOLD);
    Wd.noQ = true; Wd.center = [-.4, 1.7]; Wd.fixed = [nb.g, rn.G, ...qs.map(o => o.g)];
    Wd.mustSee = [
      { g: rn.mat, name: 'red notebook', from: 4.2, to: 13.9, minW: .05 },
      { g: nb.mat, name: 'notebooks', from: 4.2, to: 13.9, minW: .06 }];
    Wd.on(t => {
      nb.idle(t, .5); rn.glow(.5 + .5 * Math.sin(t * 2.5));
      qs.forEach((o, i) => o.set(t, .35 + .15 * Math.sin(t * 2 + i), .8, 0));
      const gr = .25 + .9 * sm(P(.3, 5.5, t));
      sb.scale.setScalar(gr); sb.rotation.z = .05 * Math.sin(t * 6); sb.position.y = .1 + .03 * Math.sin(t * 9);
      S.bu.set(BUB, 1 + .04 * Math.sin(t * 5)); S.bu.g.rotation.z = Math.sin(t * 5) * .05;
      S.bu.f.set(t, { smile: -.2, talk: talkAmt(t, 15), look: [1, .5] });
      S.fr.f.set(t, { smile: -.2, talk: talkAmt(t, 4) * .2, look: [1, .5] });
      qq.set([-.3, 2.6 + .05 * Math.sin(t * 1.7), .2], popE(P(4.4, 5.2, t)));
    });
    Wd.cam = cuts([
      [4, HH(pullOut([BUB[0] + .45, 1.45 + LIFT, BUB[2] + .1], { dur: 4, dist0: 3.4, dist1: 5.4, h0: .08, h1: .6, a0: 3, a1: -3, fov0: 36, fov1: 42 }), 51)],
      [3.5, WIDE(-.45, 1.5, 3.5, 52)],
      [3.5, MED(-.45, 1.55, 3.5, 53)],
      [3, CRN(-.45, 1.5, 3, 54)]]);
    return Wd;
  }

  // ================================================================ BEAT 1 (14, none): the three quality plates on the wall; on each a small empty slot dims (missing quality); the red notebook below; "מעלות" "חסרות"
  function beat1(dur) {
    const Wd = mkWorld({}); const S = stage(Wd);
    const qs = threeQ(Wd), rn = redNb(Wd, RNX, RNZ), nb = notebooks(Wd, NBX, NBZ);
    const tA = tag(Wd, 1.3, .4, 'מעלות', ...TAG_BLUE), tB = tag(Wd, 1.3, .4, 'חסרות', ...TAG_BLUE);
    Wd.mustSee = qs.map((o, i) => ({ g: o.g, name: 'quality plate ' + i, from: 1.0, to: 13.9, minW: .1 }));
    Wd.center = [.9, 1.6]; Wd.fixed = [...qs.map(o => o.g), rn.G, nb.g];
    Wd.on(t => {
      qs.forEach((o, i) => o.set(t, .3 + .1 * Math.sin(t * 2.4 + i * 1.3), popE(P(.5 + .5 * i, 1.2 + .5 * i, t)), 0));
      rn.glow(.35 + .25 * Math.sin(t * 2)); nb.idle(t, .2);
      tA.set([2.2, 2.45, -.5], popE(P(.6, 1.2, t)));
      tB.set([.6, 2.45, -.5], popE(P(1.0, 1.6, t)));
      const g = sm(P(2.5, 3.5, t));
      S.fr.f.set(t, { smile: .1 + .3 * g, talk: talkAmt(t, 4) * .3, look: [1, .3] });
      S.bu.set(BUB, 1); S.bu.g.rotation.y = .3;
      S.bu.f.set(t, { smile: .1 + .2 * g, talk: talkAmt(t, 15), look: [1, .3] });
    });
    Wd.cam = cover(.9, 1.55, 31, D14, 1.2);
    return Wd;
  }

  // ================================================================ BEAT 2 (14, none): the three plates light one by one, book, anvil, coins, each with its tag
  function beat2(dur) {
    const Wd = mkWorld({}); const S = stage(Wd);
    const qs = threeQ(Wd), rn = redNb(Wd, RNX, RNZ), nb = notebooks(Wd, NBX, NBZ);
    const tags = [['חכמה', 1.5], ['גבורה', 3.5], ['עושר', 5.5]].map(([w]) => tag(Wd, 1.2, .4, w, ...TAG_GOLD));
    Wd.mustSee = qs.map((o, i) => ({ g: o.g, name: 'quality plate ' + i, from: 0.5, to: 13.9, minW: .1 }));
    Wd.center = [.9, 1.6]; Wd.fixed = [...qs.map(o => o.g), rn.G, nb.g];
    Wd.on(t => {
      qs.forEach((o, i) => { const T = 1.0 + 2.2 * i, l = sm(P(T, T + .8, t)); o.set(t, .3 + .7 * l, 1 - l, 0); });
      rn.glow(.35 + .25 * Math.sin(t * 2)); nb.idle(t, .2);
      tags.forEach((tg, i) => tg.set([QX[i], 2.3, -.5], popE(P(1.5 + 2.2 * i, 2.2 + 2.2 * i, t))));
      S.fr.f.set(t, { smile: .4, talk: talkAmt(t, 4) * .3, look: [1, .3] });
      S.bu.set(BUB, 1); S.bu.g.rotation.y = .3;
      S.bu.f.set(t, { smile: .3, talk: talkAmt(t, 15), look: [1, .3] });
    });
    Wd.cam = cover(.9, 1.55, 41, D14, 1.6);
    return Wd;
  }

  // ================================================================ BEAT 3 (14, bad): the bubble sends a dark scribble along the dotted path; the book plate flickers; a barrier drops; red cross; "אינו" "חכם"
  function beat3(dur) {
    const Wd = mkWorld({}); const S = stage(Wd);
    const sb = bubbleScribble(S), nb = notebooks(Wd, NBX, NBZ), rn = redNb(Wd, RNX, RNZ);
    const qs = threeQ(Wd);
    const path = dotsLine(Wd, 10, PA, PB, 0xffd24a); ghost(path.g, .5);
    const pm = matted(Wd, (PA[0] + PB[0]) / 2, (PA[2] + PB[2]) / 2, 1.9, .4, path.g);
    const tr = scribble(.7); Wd.add(tr);
    const br = barrierAt(Wd, BRX, BRZ, 1);
    const ck = mark3d(Wd, 'cross', .6), sk = shock(Wd, 0xff7a7a);
    const tA = tag(Wd, 1.3, .4, 'אינו', ...TAG_BAD), tB = tag(Wd, 1.3, .4, 'חכם', ...TAG_BAD);
    Wd.mustSee = [
      { g: pm.plate, name: 'light path', from: 1.2, to: 13.9, minW: .04 },
      { g: br.mat, name: 'barrier', from: 2.6, to: 13.9, minW: .04 },
      { g: nb.mat, name: 'notebooks', from: 0, to: 13.9, minW: .08 }];
    Wd.center = [.4, 1.5]; Wd.fixed = [nb.g, pm.G, rn.G, br.G, ...qs.map(o => o.g)];
    Wd.on(t => {
      path.set(t, .6, .1); nb.idle(t, .2); rn.glow(.3);
      const fl = t < 2 ? 1 : .55 + .45 * Math.sin(t * 11);
      qs[0].set(t, fl, 0, t < 2 ? 0 : 1); qs[1].set(t, 1, 0, 0); qs[2].set(t, 1, 0, 0);
      sb.scale.setScalar(Math.max(.001, 1.15 * (1 - sm(P(.8, 1.5, t))))); sb.visible = t < 1.6;
      const u = trip(t, 1.2), pos = pathPt(PA, PB, Math.max(0, u), 0);
      tr.visible = t > 1.2; tr.position.set(pos[0], pos[1] + .02, pos[2]); tr.rotation.z = .3 * Math.sin(t * 6); tr.scale.setScalar(.7);
      dropB(br, BRX, BRZ, 1.6, t);
      const cr = markSet(Wd, ck, [1.9, 2.3, .5], popE(P(2.6, 3.3, t)) * .9, wobble(t, 3.5));
      sk.set([cr.p[0], cr.p[1], cr.p[2] - .2], P(2.6, 3.3, t), 1.4);
      tA.set([1.4, 2.45, -.5], popE(P(.8, 1.5, t)));
      tB.set([-.2, 2.45, -.5], popE(P(1.6, 2.3, t)));
      const sur = sm(P(2.6, 3.2, t)) * (1 - sm(P(8, 9, t)));
      S.fr.f.set(t, { smile: -.6, talk: 0, surprise: sur, look: [1, -.2] });
      S.bu.set(BUB, 1); S.bu.g.rotation.y = .1;
      S.bu.f.set(t, { smile: -.5, talk: talkAmt(t, 15), surprise: .6 * sur, look: [1, -.2] });
    });
    Wd.cam = cover(.4, 1.35, 51, D14, 2.6);
    return Wd;
  }

  // ================================================================ BEAT 4 (16, bad): a big "אמת" plate beside the book plate; the scribble tries again; barrier; red cross; "לשון" "הרע"
  function beat4(dur) {
    const Wd = mkWorld({}); const S = stage(Wd);
    const bk = qplate(Wd, 'book', QX[0], QY - .22, 1), em = bigWord(Wd, QX[1], QY - .22, 'אמת');
    const nb = notebooks(Wd, NBX, NBZ), rn = redNb(Wd, RNX, RNZ);
    const path = dotsLine(Wd, 10, PA, PB, 0xffd24a); ghost(path.g, .5);
    const pm = matted(Wd, (PA[0] + PB[0]) / 2, (PA[2] + PB[2]) / 2, 1.9, .4, path.g);
    const tr = scribble(.7); Wd.add(tr);
    const br = barrierAt(Wd, BRX, BRZ, 1);
    const ck = mark3d(Wd, 'cross', .6), sk = shock(Wd, 0xff7a7a);
    const tA = tag(Wd, 1.3, .4, 'לשון', ...TAG_BAD), tB = tag(Wd, 1.3, .4, 'הרע', ...TAG_BAD);
    Wd.mustSee = [
      { g: em.g, name: 'emet plate', from: 1.0, to: 15.9, minW: .1 },
      { g: br.mat, name: 'barrier', from: 2.4, to: 15.9, minW: .04 }];
    Wd.center = [.6, 1.55]; Wd.fixed = [bk.g, em.g, nb.g, pm.G, rn.G, br.G];
    Wd.on(t => {
      path.set(t, .5, .08); nb.idle(t, .2); rn.glow(.3);
      bk.set(t, .6 + .3 * Math.sin(t * 5), 0, 0); em.light(sm(P(.5, 1.2, t)));
      const u = trip(t, 1.6), pos = pathPt(PA, PB, Math.max(0, u), 0);
      tr.visible = t > 1.6; tr.position.set(pos[0], pos[1] + .02, pos[2]); tr.rotation.z = .3 * Math.sin(t * 6); tr.scale.setScalar(.7);
      dropB(br, BRX, BRZ, 1.2, t);
      const cr = markSet(Wd, ck, [2.0, 2.3, .5], popE(P(2.8, 3.5, t)) * .9, wobble(t, 3.7));
      sk.set([cr.p[0], cr.p[1], cr.p[2] - .2], P(2.8, 3.5, t), 1.4);
      tA.set([1.8, 2.45, -.5], popE(P(1.4, 2.1, t)));
      tB.set([.3, 2.45, -.5], popE(P(2.2, 2.9, t)));
      const sur = sm(P(2.8, 3.4, t)) * (1 - sm(P(8, 9, t)));
      S.fr.f.set(t, { smile: -.6, talk: 0, surprise: sur, look: [1, -.1] });
      S.bu.set(BUB, 1); S.bu.g.rotation.y = .15;
      S.bu.f.set(t, { smile: -.5, talk: talkAmt(t, 15), surprise: .6 * sur, look: [1, -.1] });
    });
    Wd.cam = cover(.6, 1.4, 61, D16, 2.8);
    return Wd;
  }

  // ================================================================ BEAT 5 (14, bad): a wall meter with a true mark; the bar grows far beyond it and turns dark red; red cross; "מוציא" "שם" "רע"
  function beat5(dur) {
    const Wd = mkWorld({}); const S = stage(Wd);
    const mt = meter(Wd, 1.35, 1.35), nb = notebooks(Wd, NBX, NBZ), rn = redNb(Wd, RNX, RNZ);
    const path = dotsLine(Wd, 10, PA, PB, 0xffd24a); ghost(path.g, .5);
    const pm = matted(Wd, (PA[0] + PB[0]) / 2, (PA[2] + PB[2]) / 2, 1.9, .4, path.g);
    const tr = scribble(.7); Wd.add(tr);
    const ck = mark3d(Wd, 'cross', .6), sk = shock(Wd, 0xff7a7a);
    const tA = tag(Wd, 1.3, .4, 'מוציא', ...TAG_BAD), tB = tag(Wd, 1.0, .4, 'שם', ...TAG_BAD), tC = tag(Wd, 1.0, .4, 'רע', ...TAG_BAD);
    Wd.mustSee = [{ g: mt.g, name: 'meter', from: 0.8, to: 13.9, minW: .14 }];
    Wd.center = [.5, 1.6]; Wd.fixed = [mt.g, nb.g, pm.G, rn.G];
    Wd.on(t => {
      path.set(t, .5, .08); nb.idle(t, .2); rn.glow(.3);
      const len = t < 1 ? 0 : t < 3 ? .35 * sm(P(1, 2.2, t)) : .35 + .65 * sm(P(3, 6.5, t));
      mt.set(t, len + .02 * Math.sin(t * 6) * (t > 3 ? 1 : 0), sm(P(3.4, 6.5, t)));
      const w = t < 1.6 ? 0 : ((t - 1.6) / 3.2) % 1, pos = pathPt(PA, PB, w, 0);
      tr.visible = t > 1.6; tr.position.set(pos[0], pos[1] + .02, pos[2]); tr.rotation.z = .3 * Math.sin(t * 6); tr.scale.setScalar(.5 + .7 * w);
      const cr = markSet(Wd, ck, [2.0, 2.3, .5], popE(P(2.6, 3.3, t)) * .9, wobble(t, 3.5));
      sk.set([cr.p[0], cr.p[1], cr.p[2] - .2], P(2.6, 3.3, t), 1.4);
      tA.set([2.4, 2.45, -.5], popE(P(1.0, 1.7, t)));
      tB.set([1.3, 2.45, -.5], popE(P(1.8, 2.5, t)));
      tC.set([.3, 2.45, -.5], popE(P(2.6, 3.3, t)));
      const sur = sm(P(2.6, 3.2, t)) * (1 - sm(P(8, 9, t)));
      S.fr.f.set(t, { smile: -.6, talk: 0, surprise: sur, look: [1, -.1] });
      S.bu.set(BUB, 1); S.bu.g.rotation.y = .15;
      S.bu.f.set(t, { smile: -.5, talk: talkAmt(t, 15), surprise: .6 * sur, look: [1, -.1] });
    });
    Wd.cam = cover(.5, 1.4, 71, D14, 2.6);
    return Wd;
  }

  // ================================================================ BEAT 6 (14, bad): above the red notebook on the wall a flat coin slides down and away, a flat grey cloud appears; red cross; "הפסד" "ממון"
  function beat6(dur) {
    const Wd = mkWorld({}); const S = stage(Wd);
    const rn = redNb(Wd, RNX, RNZ), ls = lossPlate(Wd, -3.95, 1.35), nb = notebooks(Wd, NBX, NBZ);
    const ck = mark3d(Wd, 'cross', .6), sk = shock(Wd, 0xff7a7a);
    const tA = tag(Wd, 1.3, .4, 'הפסד', ...TAG_BAD), tB = tag(Wd, 1.3, .4, 'ממון', ...TAG_BAD);
    Wd.mustSee = [
      { g: ls.g, name: 'coin and cloud plate', from: 0.8, to: 13.9, minW: .12 },
      { g: rn.mat, name: 'red notebook', from: 0, to: 13.9, minW: .05 }];
    Wd.center = [-2.3, 1.55]; Wd.fixed = [rn.G, ls.g, nb.g];
    Wd.on(t => {
      ls.set(t, 1.2); nb.idle(t, .2);
      rn.glow(.35 + .2 * Math.sin(t * 3)); rn.n.rotation.y = .08 + (t > 3 ? .05 * Math.sin(t * 9) : 0);
      const cr = markSet(Wd, ck, [-.9, 2.3, .5], popE(P(2.6, 3.3, t)) * .9, wobble(t, 3.5));
      sk.set([cr.p[0], cr.p[1], cr.p[2] - .2], P(2.6, 3.3, t), 1.4);
      tA.set([-1.3, 2.45, -.5], popE(P(1.0, 1.7, t)));
      tB.set([-3.4, 2.45, -.5], popE(P(1.8, 2.5, t)));
      const sur = sm(P(2.6, 3.2, t)) * (1 - sm(P(8, 9, t)));
      S.fr.f.set(t, { smile: -.7, talk: 0, surprise: sur, look: [-1, -.2] });
      S.bu.set(BUB, 1); S.bu.g.rotation.y = -.2;
      S.bu.f.set(t, { smile: -.4, talk: talkAmt(t, 15), surprise: .5 * sur, look: [-1, -.2] });
    });
    Wd.cam = cover(-2.3, 1.4, 81, D14, 2.6);
    return Wd;
  }

  // ================================================================ ANSWER (20 s): slow crane; heroes smiling; the red notebook clean; the three quality plates small at the right; no cross
  function answer(dur) {
    const Wd = mkWorld({}); const S = stage(Wd);
    const rn = redNb(Wd, -1.9, 1.1);
    const qs = ['book', 'anvil', 'coins'].map((kd, i) => qplate(Wd, kd, [4.55, 4.55, -4.55][i], [3.5, 2.6, 3.3][i], .45));
    Wd.center = [.2, 1.6]; Wd.ansD = 6.4; Wd.fixed = [rn.G, ...qs.map(o => o.g)]; S.fr.g.position.x = 3.1;
    Wd.on(t => {
      qs.forEach((o, i) => o.set(t, 1, 0, 0));
      rn.glow(.6 + .3 * Math.sin(t * 2));
      S.fr.f.set(t, { smile: .9, talk: 0, look: [1, 0] });
      S.bu.set([-3.05, BUB[1], BUB[2]], 1 + .015 * Math.sin(t * 2)); S.bu.g.rotation.y = .3;
      S.bu.f.set(t, { smile: .8, talk: 0, look: [1, 0] });
    });
    Wd.camAns = cuts([[20, HH(K.crane([0, 1.8, .4], { dur: 20, dist0: 7.0, dist1: 6.85, h0: 0, h1: .3, a0: 2, a1: -2, fov0: 42, fov1: 42, ease: 'out' }), 25)]]);   // 30/12: whole answer card in frame, heroes beside it
    return Wd;
  }

  return { hook, scenes: [beat1, beat2, beat3, beat4, beat5, beat6], answer };
};

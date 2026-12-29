// halashon-44 story: Chafetz Chaim 5:4 - saying a craftsman is not good is lashon hara even if true. Talking objects only, NO people. Storyboard: storyboards_v45.md section B. Copied from halashon-43 and adapted.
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

  // ---------------------------------------------------------------- red-white barrier board with two feet
  function barrier(Wd) {
    const g = new THREE.Group(); Wd.add(g);   // 16/12 r2: a classic road barrier lying on the table: a long thin bar of 5 alternating red / white blocks standing on its edge (height .18), no legs
    const inn = new THREE.Group(); g.add(inn);
    for (let k = 0; k < 5; k++) { const bd = box(.3, .18, .08, k % 2 ? WHITE : RED); bd.position.set((k - 2) * .3, .09, 0); inn.add(bd); }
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
  const MED = (cx, cy, d, sd, pt) => { const s = insert([cx, cy, 0], { dur: d, dist0: 6.3, dist1: 6.0, h0: 1.4, h1: 1.5, a0: 6, a1: -6, fov0: 42, fov1: 42 }); return HH(pt === undefined ? s : punch(s, [pt]), sd); };
  const CLO = (cx, cy, d, sd, pt) => { const s = insert([cx, cy, 0], { dur: d, dist0: 6.4, dist1: 6.1, h0: 1.5, h1: 1.6, a0: -7, a1: 5, fov0: 42, fov1: 41 }); return HH(pt === undefined ? s : punch(s, [pt]), sd); };
  const CRN = (cx, cy, d, sd) => HH(crane([cx, cy, 0], { dur: d, dist0: 6.3, dist1: 5.8, h0: 1.45, h1: 1.95, a0: 6, a1: -6, fov0: 42, fov1: 41 }), sd);
  const cover = (cx, cy, sd, durs, pt) => cuts([
    [durs[0], WIDE(cx, cy, durs[0], sd)],
    [durs[1], MED(cx - .15, cy + .05, durs[1], sd + 1, pt)],
    [durs[2], CLO(cx + .15, cy + .12, durs[2], sd + 2)],
    [durs[3], CRN(cx, cy, durs[3], sd + 3)]]);
  const D14 = [3.5, 3.5, 3.5, 3.5], D16 = [4, 4, 4, 4];



  // ================================================================ halashon-44 props
  const NBX = 2.2, NBZ = .62;                 // the three listener notebooks lying flat, front-right
  const RNX = -2.5, RNZ = .65, RNS = 1.4;       // the red notebook of the friend, lying flat, front-left, alone
  const PA = [-1.15, TOP + .12, .9], PB = [-1.85, TOP + .1, 1.2];     // dotted light path: bubble -> toward the red notebook (ends at the barrier)
  const S5X = 3.7, S6X = 3.65;   // r2: stop-sign plates moved right so no sign touches the siddur on screen
  const BRX = -2.95, BRZ = 1.32, RN4Z = -.1;                // the barrier that drops on the table in front of the red notebook
  const TEAL = 0x2aa198, ORNG = 0xe8943a, PURP = 0x7a4fb0, DKRED = 0xc0283a, SCR = 0x1a1a22;
  const YETZ = 0x4a2a7a, WHISP = 0x9a6ad0;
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
  function fadeG(o, a) { o.traverse(m => { if (m.isMesh && m.material) m.material.opacity = a; }); }
  function matted(Wd, x, z, w, d, ...objs) {
    const G = new THREE.Group(); Wd.add(G);
    const plate = board(Wd, w, d, [x, TOP + .012, z], '#f6e7c6', true, G);
    objs.forEach(o => G.add(o));
    return { G, plate };
  }
  function dotsLine(Wd, n, from, to, col, r) {
    const G = new THREE.Group(); Wd.add(G);
    const ds = Array.from({ length: n }, (_, k) => { const u = k / (n - 1), d = ball(r || .06, col); d.position.set(mix(from[0], to[0], u), mix(from[1], to[1], u) + .25 * Math.sin(u * PI), mix(from[2], to[2], u)); d.scale.setScalar(.001); G.add(d); return d; });
    return { g: G, ds, set(t, T0, step) { ds.forEach((d, k) => d.scale.setScalar(Math.max(.001, popE(P(T0 + step * k, T0 + step * k + .3, t)) * (1 + .22 * Math.sin(t * 6 - k * .8))))); } };
  }
  const pathPt = (A, B, u, lift) => [mix(A[0], B[0], u), mix(A[1], B[1], u) + (lift === undefined ? .25 : lift) * Math.sin(u * PI) + .06, mix(A[2], B[2], u)];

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
  // flat decal zig-zag line made of thin texPlane strips (no depth); setP(0..1) draws it progressively
  function zigDecal(pts, th, col, ro) {
    const g = new THREE.Group(), segs = [];
    for (let k = 0; k < pts.length - 1; k++) {
      const a = pts[k], b = pts[k + 1], m = texPlane(1, 1, (c, W, H) => { c.fillStyle = col; c.fillRect(0, 0, W, H); }, { cw: 16, ro: ro === undefined ? 6 : ro });
      m.userData.a = a; m.userData.b = b; m.userData.len = Math.hypot(b[0] - a[0], b[1] - a[1]); m.userData.ang = Math.atan2(b[1] - a[1], b[0] - a[0]);
      m.rotation.z = m.userData.ang; g.add(m); segs.push(m);
    }
    const setP = pr => { const n = segs.length;
      segs.forEach((m, k) => { const f = clamp01(pr * n - k), u = m.userData; m.visible = f > .001;
        m.scale.set(Math.max(.001, u.len * f + (f > 0 ? th * .7 : 0)), th, 1);
        m.position.set(u.a[0] + (u.b[0] - u.a[0]) * f / 2, u.a[1] + (u.b[1] - u.a[1]) * f / 2, 0); }); };
    setP(0); g.userData.setP = setP; return g;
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

  // the barrier: dropped on the table beside the red notebook, on a wall-coloured mat (measurable)
  function barrierAt(Wd, x, z, s) {
    const br = barrier(Wd); br.g.scale.setScalar(s || 1);
    const bm = matted(Wd, x, z, 1.6 * (s || 1), .26 * (s || 1), br.g);
    return { g: br.g, mat: bm.plate, G: bm.G };
  }
  function dropB(br, x, z, T0, t) {
    const p = P(T0, T0 + .6, t), b = p < 1 ? 2.2 * (1 - p) : Math.max(0, .1 * Math.sin((t - T0 - .6) * 9) * Math.exp(-(t - T0 - .6) * 3));
    br.g.visible = p > 0; br.g.position.set(x, TOP + b, z); br.g.rotation.z = p >= 1 ? .035 * Math.sin((t - T0 - .6) * 11) * Math.exp(-(t - T0 - .6) * 1.5) : 0;
  }
  // the scribble travels the dotted path toward the red notebook, stops at the barrier and bounces back again and again
  function trip(t, T0) {
    const go = P(T0, T0 + 3.4, t), b = t > T0 + 3.4 ? .42 * Math.abs(Math.sin((t - T0 - 3.4) * 1.7)) : 0;
    return Math.min(1, go) - b;
  }

  const matOf = col => box(.1, .1, .1, col).material;
  const CSLATE = new THREE.Color(0x5a6a86), CLIT = new THREE.Color(0x4f8fd8);

  // a flat open-book glyph (cover, two pages, spine, text lines, ribbon)
  function bookGlyph() {
    const q = new THREE.Group();
    const add = (m, px, py, pz) => { m.position.set(px, py, pz); q.add(m); return m; };
    add(box(1.0, .66, .06, 0x7a4a26), 0, 0, 0);
    const pl = add(box(.46, .56, .05, 0xfffdf4), -.245, 0, .05); pl.rotation.z = .04;
    const pr = add(box(.46, .56, .05, 0xfffdf4), .245, 0, .05); pr.rotation.z = -.04;
    add(box(.05, .62, .08, 0x5a3a1c), 0, 0, .05);
    for (const s of [-1, 1]) for (let r = 0; r < 4; r++) add(box(.3, .03, .03, DKG), s * .245, .18 - r * .12, .09);
    add(box(.07, .26, .03, RED), .12, -.4, .09);
    return q;
  }

  // BEAT 1: a FLAT wall globe icon (blue circle, white meridian arcs, equator) on a wall-material plate; no stand, nothing 3D
  function globe(Wd, x, y, k) {
    const ic = icon(Wd, x, y, 1.9 * k, 1.9 * k);
    const draw = (c, W, H, ph) => {
      c.clearRect(0, 0, W, H); const R = W * .44;
      c.fillStyle = '#2f6fd6'; c.beginPath(); c.arc(W / 2, H / 2, R, 0, 2 * PI); c.fill();
      c.strokeStyle = '#ffffff'; c.lineWidth = W * .028; c.lineCap = 'round';
      for (const o of [0, PI / 3, 2 * PI / 3]) { const rx = R * Math.abs(Math.cos(ph + o));
        c.beginPath(); c.ellipse(W / 2, H / 2, Math.max(2, rx), R, 0, 0, 2 * PI); c.stroke(); }
      c.beginPath(); c.moveTo(W / 2 - R, H / 2); c.lineTo(W / 2 + R, H / 2); c.stroke();
    };
    const m = texPlane(1.7 * k, 1.7 * k, (c, W, H) => draw(c, W, H, 0), { cw: 512, ro: 6 }); m.position.z = -2.825; ic.g.add(m);
    let last = -1;
    return { g: ic.g, p: ic.p, set(t, a) {
      const st = Math.floor(t * 3) % 36, cv = m.material.map && m.material.map.image;
      if (st !== last && cv && cv.getContext) { last = st; draw(cv.getContext('2d'), cv.width, cv.height, st / 36 * PI); m.material.map.needsUpdate = true; }
      m.scale.setScalar(1 + .04 * a * Math.sin(t * 3));
    } };
  }

  // BEAT 2: a level plate: tall level bar rising, the open-book glyph at its top level (high = thought a Torah scholar)
  function levelPlate(Wd, x, y, k) {
    const ic = icon(Wd, x, y, 2.1 * k, 1.9 * k), q = new THREE.Group(); q.scale.setScalar(k); ic.p.add(q);
    const trk = box(.18, 1.5, .05, 0xe4e6ec); trk.position.set(.55, -.05, .02); q.add(trk);
    for (let i = 0; i <= 4; i++) { const tk = box(.14, .03, .04, DKG); tk.position.set(.33, -.75 + i * .35 - .05, .04); q.add(tk); }
    const fg = new THREE.Group(); fg.position.set(.55, -.8, .06); q.add(fg);
    const fill = box(.12, 1, .05, BLUE); fill.position.y = .5; fg.add(fill);
    const bk = bookGlyph(); bk.scale.setScalar(.55); bk.position.set(-.35, .6, .02); q.add(bk);
    const lnk = box(.5, .035, .03, GOLD); lnk.position.set(.07, .6, .05); q.add(lnk);
    const top = box(.3, .04, .04, GOLD); top.position.set(.55, .65, .08); q.add(top);
    const cap = plaque(.7, .3, 'גבוה', 0x2f6fd6, '#ffffff'); cap.position.set(-.05, -.72, .03); q.add(cap);
    return { g: ic.g, p: ic.p, set(t, lv) {
      fg.scale.y = Math.max(.001, lv * 1.45);
      bk.scale.setScalar(.55 * (1 + .05 * lv * Math.sin(t * 3))); bk.rotation.z = .03 * Math.sin(t * 2);
      lnk.scale.x = .6 + .4 * lv; top.position.y = .65 + .015 * Math.sin(t * 5);
    } };
  }

  // BEAT 3 + hook + answer: a flat STAIRCASE descending to the left (earlier step on the right); a gold pennant marker slides down it
  const STEPH = [1.1, .9, .7, .5, .3];
  function stairs(Wd, x, y, k) {
    const ic = icon(Wd, x, y, 2.4 * k, 1.7 * k), q = new THREE.Group(); q.scale.setScalar(k); ic.p.add(q);
    STEPH.forEach((h, i) => { const s = box(.4, h, .06, i % 2 ? 0x7b869a : 0x8d98aa); s.position.set(.8 - i * .4, -.75 + h / 2, 0); q.add(s); });
    const mk = new THREE.Group(); mk.position.z = .08; q.add(mk);
    const MKW = .54, flag = texPlane(MKW, MKW, (c, W, H) => {
      c.lineJoin = 'round'; c.lineCap = 'round'; c.strokeStyle = '#14141c'; c.fillStyle = '#ffc61a';
      // 17/12 supervisor: flat gold down-pointing marker, NO pole (lesson 15/12: a pole reads as a stick with a head)
      c.lineWidth = W * .07; c.beginPath(); c.moveTo(W * .08, H * .3); c.lineTo(W * .92, H * .3); c.lineTo(W * .5, H * .92); c.closePath(); c.fill(); c.stroke();
    }, { cw: 256, ro: 7 }); mk.add(flag);
    const posAt = f => { const i = Math.max(0, Math.min(3, Math.floor(f))), fr = Math.max(0, Math.min(1, f - i));
      const tY = j => -.75 + STEPH[j] + .2, ee = sm(fr);
      return [.8 - (i + ee) * .4, mix(tY(i), tY(i + 1), ee) + .1 * Math.sin(ee * PI)]; };
    return { g: ic.g, p: ic.p, mk, set(t, u, bob) {
      const p = posAt(Math.max(0, Math.min(4, u * 4 - 1e-6)) );
      mk.position.x = p[0] + .065; mk.position.y = p[1] + .09 + (bob || 0) * .03 * Math.sin(t * 5);
    } };
  }

  // glow under the three listener notebooks
  function listenHalo(nb) { const h = box(1.9, .01, .44, LITW); h.position.set(NBX, TOP + .03, NBZ); h.visible = false; nb.g.add(h); return h; }

  // BEAT 4: a plain "אמת" plaque on a wall plate (lights up, no check)
  function truthPlate(Wd, x, y) {
    const ic = icon(Wd, x, y, 2.2, 1.2), p = ic.p;
    const halo = box(1.95, .9, .04, LITW); halo.position.z = -.03; halo.visible = false; p.add(halo);
    const pq = plaque(1.6, .62, 'אמת', 0x5a6a86, '#ffffff'); pq.position.z = .02; p.add(pq);
    return { g: ic.g, p, set(t, lit) {
      tint(pq.children[0], CSLATE, CLIT, lit); halo.visible = lit > .05; halo.scale.setScalar(.96 + .04 * Math.sin(t * 5));
      pq.scale.setScalar(1 + .06 * lit * Math.sin(t * 4));
    } };
  }

  // BEAT 5: a flat grey rain cloud (no face) with flat drops, and a flat red meter that rises
  function cloudPlate(Wd, x, y, k) {
    const ic = icon(Wd, x, y, 2.5 * k, 1.9 * k), q = new THREE.Group(); q.scale.setScalar(k); ic.p.add(q);
    const CL = 0x9a9aa4, cl = new THREE.Group(); cl.position.set(.55, .4, 0); q.add(cl);
    const bsl = box(1.1, .3, .08, CL); bsl.position.set(0, -.05, 0); cl.add(bsl);
    for (const [px, py, r] of [[-.4, .1, .24], [-.12, .22, .3], [.2, .16, .27], [.42, .04, .2]]) { const m = cyl(r, r, .08, CL); m.rotation.x = PI / 2; m.position.set(px, py, 0); cl.add(m); }
    const drops = Array.from({ length: 6 }, (_, i) => { const d = poly([[0, .1], [.05, 0], [0, -.07], [-.05, 0]], .03, 0x4f8fd8); d.position.z = .06; q.add(d); return { d, ph: i / 6, x: .0 + i * .22 }; });
    const mg = new THREE.Group(); mg.position.set(-.85, .1, 0); q.add(mg);
    const bgp = texPlane(.34, 1.2, (c, W, H) => { c.fillStyle = '#f6e7c6'; c.fillRect(0, 0, W, H); }, { cw: 128 }); bgp.material = Wd.wallMat; bgp.position.z = -.01; mg.add(bgp);
    const trk = box(.17, 1.1, .05, 0xe4e6ec); mg.add(trk);
    for (let i = 0; i <= 4; i++) { const tk = box(.1, .025, .04, DKG); tk.position.set(-.14, -.55 + i * .275, .01); mg.add(tk); }
    const fg = new THREE.Group(); fg.position.set(0, -.52, .04); mg.add(fg);
    const fill = box(.11, 1, .05, GOLD); fill.position.y = .5; fg.add(fill);
    const lb = plaque(.8, .32, 'צער', DKRED, '#ffffff'); lb.position.set(-.85, -.72, .03); q.add(lb);
    return { g: ic.g, p: ic.p, mg, set(t, lv) {
      cl.position.y = .4 + .02 * Math.sin(t * 2);
      drops.forEach(o => { const u = (t * .5 + o.ph) % 1; o.d.position.set(o.x, .1 - .8 * u, .06); o.d.visible = u < .96; });
      fg.scale.y = Math.max(.001, lv * 1.0); fill.material.color.setHex(GOLD).lerp(new THREE.Color(0xd6283c), clamp01(lv * 1.3));
      mg.position.x = -.85 + .008 * Math.sin(t * 17) * (lv > .5 ? 1 : 0);
    } };
  }

  // a thick dark zigzag crack decal across the red notebook cover (flat, lying on the cover)
  function crack(parent, x, z) {
    const g = new THREE.Group(); g.position.set(x, TOP + .235, z); g.rotation.x = -PI / 2; g.rotation.z = -.08; parent.add(g);
    const N = 9, pts = Array.from({ length: N }, (_, k) => [-.32 + .64 * k / (N - 1), (k % 2 ? .1 : -.1)]);
    const zz = zigDecal(pts, .075, '#14141c', 7); g.add(zz);
    return { g, set(t, T0, T1) { g.visible = t > T0; zz.userData.setP(P(T0, T1, t)); } };
  }

  // BEAT 6: a red TOOLBOX lying flat (low box, flat arched handle bar, gold latches) on a wall-material mat; no face
  function toolbox(Wd, x, z) {
    const g = new THREE.Group(); g.position.set(x, TOP + .012, z); g.scale.setScalar(1.15);
    const add = (m, px, py, pz) => { m.position.set(px, py, pz); g.add(m); return m; };
    add(box(.9, .26, .55, RED), 0, .13, 0);
    add(box(.94, .05, .59, 0xa81f2e), 0, .285, 0);
    add(box(.04, .1, .05, DKG), -.2, .36, 0); add(box(.04, .1, .05, DKG), .2, .36, 0); add(box(.44, .04, .06, DKG), 0, .43, 0);
    for (const sx of [-.28, .28]) add(box(.08, .12, .03, GOLD), sx, .24, .29);
    add(box(.5, .03, .02, 0xfff2b8), 0, .15, .28);
    const mt = matted(Wd, x, z, 1.35, .9, g);
    return { G: mt.G, mat: mt.plate, g, tick(t, a) { g.position.y = TOP + .012 + (a || 0) * .02 * Math.max(0, Math.sin(t * 3)); } };
  }

  // BEAT 6: flat hammer and saw icons on ONE wall-material plate (plate behind, icons .01 in front)
  function toolPlate(Wd, x, y, k) {
    const ic = icon(Wd, x, y, 2.5 * k, 1.5 * k);
    const m = texPlane(2.3 * k, 1.3 * k, (c, W, H) => {
      const INKS = '#14141c'; c.lineJoin = 'round'; c.lineWidth = W * .012; c.strokeStyle = INKS;
      const rect = (x0, y0, w, h, col) => { c.fillStyle = col; c.fillRect(x0, y0, w, h); c.strokeRect(x0, y0, w, h); };
      c.save(); c.translate(W * .27, H * .5); c.rotate(-.5);
      rect(-W * .026, -H * .12, W * .052, H * .66, '#9a6a3a');
      rect(-W * .12, -H * .36, W * .24, H * .24, '#4a4a55');
      c.fillStyle = '#4a4a55'; c.beginPath(); c.moveTo(W * .12, -H * .36); c.lineTo(W * .21, -H * .24); c.lineTo(W * .12, -H * .12); c.closePath(); c.fill(); c.stroke();
      c.restore();
      c.save(); c.translate(W * .7, H * .5);
      c.fillStyle = '#c9c9cf'; c.beginPath(); c.moveTo(-W * .19, -H * .2); c.lineTo(W * .14, -H * .2); c.lineTo(W * .14, H * .1); c.lineTo(-W * .19, H * .04); c.closePath(); c.fill(); c.stroke();
      for (let i = 0; i < 8; i++) { const tx = -W * .19 + i * W * .0425; c.beginPath(); c.moveTo(tx, H * .04 + i * H * .0086); c.lineTo(tx + W * .02, H * .15 + i * H * .0086); c.lineTo(tx + W * .0425, H * .045 + (i + 1) * H * .0086); c.closePath(); c.fillStyle = '#c9c9cf'; c.fill(); c.stroke(); }
      rect(W * .14, -H * .24, W * .11, H * .4, '#9a6a3a');
      c.restore();
    }, { cw: 512, ro: 6 }); m.position.z = -2.825; ic.g.add(m);
    return { g: ic.g, p: ic.p, set(t, a) { m.rotation.z = .025 * a * Math.sin(t * 3); m.scale.setScalar(1 + .02 * a * Math.sin(t * 4)); } };
  }

  // ================================================================ HOOK (14 s)
  function hook(dur) {
    const Wd = mkWorld({}); const S = stage(Wd);
    const sb = bubbleScribble(S), nb = notebooks(Wd, NBX, NBZ), rn = redNb(Wd, RNX, RNZ);
    const st = stairs(Wd, -2.9, 1.35, 1);
    const qq = tag(Wd, .8, .8, '?', ...TAG_GOLD);
    Wd.noQ = true; Wd.center = [0, 1.7]; Wd.fixed = [nb.g, rn.G, st.g];
    Wd.mustSee = [
      { g: rn.mat, name: 'red notebook', from: 4.2, to: 13.9, minW: .05 },
      { g: nb.mat, name: 'notebooks', from: 4.2, to: 13.9, minW: .06 }];
    Wd.on(t => {
      nb.idle(t, .5); rn.glow(.5 + .5 * Math.sin(t * 2.5));
      st.set(t, 0, 1); st.mk.visible = t > 2.2;
      sb.userData.setP(P(.4, 9, t));
      S.bu.set(BUB, 1 + .04 * Math.sin(t * 5)); S.bu.g.rotation.z = Math.sin(t * 5) * .05;
      S.bu.f.set(t, { smile: -.2, talk: talkAmt(t, 15), look: [1, .5] });
      S.fr.f.set(t, { smile: -.2, talk: talkAmt(t, 4) * .2, look: [1, .5] });
      qq.set([-.2, 2.6 + .05 * Math.sin(t * 1.7), .2], popE(P(4.4, 5.2, t)));
    });
    Wd.cam = cuts([
      [4, HH(pullOut([BUB[0] + .45, 1.45 + LIFT, BUB[2] + .1], { dur: 4, dist0: 3.4, dist1: 5.4, h0: .08, h1: .6, a0: 3, a1: -3, fov0: 36, fov1: 42 }), 51)],
      [3.5, HH(truck([0, 1.5, 0], { dur: 3.5, dist0: 6.5, dist1: 6.2, h0: 1.7, h1: 1.9, a0: -4, a1: 4, fov0: 44, fov1: 44 }), 52)],
      [3.5, HH(insert([0, 1.55, 0], { dur: 3.5, dist0: 6.3, dist1: 6.0, h0: 1.4, h1: 1.5, a0: 4, a1: -4, fov0: 44, fov1: 44 }), 53)],
      [3, HH(crane([0, 1.5, 0], { dur: 3, dist0: 6.5, dist1: 6.2, h0: 1.0, h1: 2.0, a0: 4, a1: -4, fov0: 44, fov1: 43 }), 54)]]);
    return Wd;
  }

  // ================================================================ BEAT 1 (14): globe plate = worldly matters; the scribble grows on the bubble; "ענייני" "העולם"
  function beat1(dur) {
    const Wd = mkWorld({}); const S = stage(Wd);
    const gl = globe(Wd, 2.4, 1.35, 1), sb = bubbleScribble(S),
      rn = redNb(Wd, RNX, RNZ), nb = notebooks(Wd, NBX, NBZ);
    const tA = tag(Wd, 1.5, .4, 'ענייני', ...TAG_GOLD), tB = tag(Wd, 1.4, .4, 'העולם', ...TAG_GOLD);
    Wd.mustSee = [
      { g: gl.g, name: 'globe plate', from: .8, to: 13.9, minW: .12 },
      { g: sb, name: 'scribble decal on bubble', from: 1.5, to: 13.9, minW: .05 }];
    Wd.center = [.6, 1.6]; Wd.fixed = [gl.g, rn.G, nb.g, sb];
    Wd.on(t => {
      gl.set(t, .6 + .4 * Math.sin(t * 2)); rn.glow(.35 + .2 * Math.sin(t * 2)); nb.idle(t, .2);
      sb.userData.setP(P(1, 8, t));
      tA.set([1.4, 2.45, .2], popE(P(1.4, 2.1, t)));
      tB.set([-.2, 2.45, .2], popE(P(2.2, 2.9, t)));
      S.fr.f.set(t, { smile: -.1, talk: 0, look: [1, .4] });
      S.bu.set(BUB, 1); S.bu.g.rotation.y = .2;
      S.bu.f.set(t, { smile: -.2, talk: talkAmt(t, 15) * .8, look: [1, .5] });
    });
    Wd.cam = cover(.6, 1.85, 31, D14, 2.2);
    return Wd;
  }

  // ================================================================ BEAT 2 (14): level plate; the bar rises to the book at the top; tags "רק" "מעט"
  function beat2(dur) {
    const Wd = mkWorld({}); const S = stage(Wd);
    const lv = levelPlate(Wd, 2.4, 1.35, 1), rn = redNb(Wd, RNX, RNZ), nb = notebooks(Wd, NBX, NBZ);
    const tA = tag(Wd, 1.0, .4, 'רק', ...TAG_GOLD), tB = tag(Wd, 1.3, .4, 'מעט', ...TAG_GOLD);
    Wd.mustSee = [{ g: lv.g, name: 'level plate', from: .8, to: 13.9, minW: .12 }];
    Wd.center = [.6, 1.6]; Wd.fixed = [lv.g, rn.G, nb.g];
    Wd.on(t => {
      lv.set(t, .1 + .88 * sm(P(1, 6, t)) + .02 * Math.sin(t * 5) * (t > 6 ? 1 : 0));
      rn.glow(.35 + .2 * Math.sin(t * 2)); nb.idle(t, .2);
      tA.set([2.0, 2.5, .2], popE(P(3.4, 4.1, t)));
      tB.set([1.0, 2.55, .2], popE(P(4.2, 4.9, t)));
      S.fr.f.set(t, { smile: .1, talk: talkAmt(t, 4) * .3, look: [1, .4] });
      S.bu.set(BUB, 1); S.bu.g.rotation.y = .25;
      S.bu.f.set(t, { smile: -.2, talk: talkAmt(t, 15) * .8, look: [1, .4] });
    });
    Wd.cam = cover(.6, 1.85, 41, D14, 3.4);
    return Wd;
  }

  // ================================================================ BEAT 3 (14, bad): the staircase above the red notebook; the gold marker slides down; listeners glow; red cross; "מדרגה" "יורדת"
  function beat3(dur) {
    const Wd = mkWorld({}); const S = stage(Wd);
    const st = stairs(Wd, -2.9, 1.35, 1), rn = redNb(Wd, RNX, RNZ), nb = notebooks(Wd, NBX, NBZ), hl = listenHalo(nb);
    const ck = mark3d(Wd, 'cross', .6), sk = shock(Wd, 0xff7a7a);
    const tA = tag(Wd, 1.5, .4, 'מדרגה', ...TAG_BAD), tB = tag(Wd, 1.4, .4, 'יורדת', ...TAG_BAD);
    Wd.mustSee = [{ g: st.g, name: 'staircase', from: .8, to: 13.9, minW: .12 }];
    Wd.center = [-.9, 1.55]; Wd.fixed = [st.g, rn.G, nb.g];
    Wd.on(t => {
      st.set(t, sm(P(1.2, 6.5, t)), t > 6.5 ? 1 : 0); rn.glow(.3);
      const g = sm(P(3, 4, t)); hl.visible = g > .05; hl.scale.set(.96 + .04 * Math.sin(t * 5), 1, 1); nb.idle(t, .2 + 1.0 * g);
      const cr = markSet(Wd, ck, [.4, 2.3, .5], popE(P(2.6, 3.3, t)) * .9, wobble(t, 3.5));
      sk.set([cr.p[0], cr.p[1], cr.p[2] - .2], P(2.6, 3.3, t), 1.4);
      tA.set([.8, 2.45, .2], popE(P(1.0, 1.7, t)));
      tB.set([-.5, 2.45, .2], popE(P(1.8, 2.5, t)));
      const sur = sm(P(2.6, 3.2, t)) * (1 - sm(P(8, 9, t)));
      S.fr.f.set(t, { smile: -.6, talk: 0, surprise: sur, look: [-1, .2] });
      S.bu.set(BUB, 1); S.bu.g.rotation.y = .15;
      S.bu.f.set(t, { smile: -.5, talk: talkAmt(t, 15), surprise: .6 * sur, look: [-1, .2] });
    });
    Wd.cam = cover(-.9, 1.75, 51, D14, 2.6);
    return Wd;
  }

  // ================================================================ BEAT 4 (16, bad): plain "אמת" plaque lights; the scribble travels the dotted path; the barrier drops in front of the red notebook; red cross; "גם" "אמת"
  function beat4(dur) {
    const Wd = mkWorld({}); const S = stage(Wd);
    const sb = bubbleScribble(S), rn = redNb(Wd, RNX, RN4Z), nb = notebooks(Wd, NBX, NBZ);
    const tp = truthPlate(Wd, -2.9, 1.25);
    const path = dotsLine(Wd, 9, PA, PB, 0xffd24a, .09); ghost(path.g, 1);
    const pm = matted(Wd, (PA[0] + PB[0]) / 2, (PA[2] + PB[2]) / 2, 1.05, .6, path.g);
    const tr = scribble(.4); Wd.add(tr);
    const br = barrierAt(Wd, BRX, BRZ, 1);
    const ck = mark3d(Wd, 'cross', .6), sk = shock(Wd, 0xff7a7a);
    const tA = tag(Wd, 1.0, .4, 'גם', ...TAG_BAD), tB = tag(Wd, 1.3, .4, 'אמת', ...TAG_BAD);
    Wd.mustSee = [
      { g: tp.g, name: 'truth plaque', from: .8, to: 15.9, minW: .1 },
      { g: pm.plate, name: 'light path', from: 1.2, to: 15.9, minW: .04 },
      { g: br.mat, name: 'barrier', from: 2.8, to: 15.9, minW: .04 }];
    Wd.center = [-1.4, 1.5]; Wd.fixed = [tp.g, pm.G, rn.G, br.G, nb.g];
    Wd.on(t => {
      path.set(t, .6, .12); nb.idle(t, .2); rn.glow(.3); tp.set(t, sm(P(.6, 1.6, t)));
      sb.userData.setP(1); sb.scale.setScalar(Math.max(.001, 1 - sm(P(.8, 1.5, t)))); sb.visible = t < 1.6;
      const u = trip(t, 1.2), pos = pathPt(PA, PB, Math.max(0, u), 0);
      tr.visible = t > 1.2; tr.position.set(pos[0], pos[1] + .02, pos[2]); tr.rotation.z = .3 * Math.sin(t * 6); tr.scale.setScalar(.4);
      dropB(br, BRX, BRZ, 2.2, t);
      const cr = markSet(Wd, ck, [-1.2, 2.3, .5], popE(P(3.0, 3.7, t)) * .9, wobble(t, 3.9));
      sk.set([cr.p[0], cr.p[1], cr.p[2] - .2], P(3.0, 3.7, t), 1.4);
      tA.set([.5, 2.5, .2], popE(P(1.2, 1.9, t)));
      tB.set([-.6, 2.5, .2], popE(P(2.0, 2.7, t)));
      const sur = sm(P(3.0, 3.6, t)) * (1 - sm(P(9, 10, t)));
      S.fr.f.set(t, { smile: -.6, talk: 0, surprise: sur, look: [-1, -.2] });
      S.bu.set(BUB, 1); S.bu.g.rotation.y = -.1;
      S.bu.f.set(t, { smile: -.5, talk: talkAmt(t, 15), surprise: .6 * sur, look: [-1, -.3] });
    });
    Wd.cam = cover(-1.4, 1.4, 61, D16, 3.0);
    return Wd;
  }

  // ================================================================ BEAT 5 (14, bad): cloud with drops above the red notebook, the red meter "צער" rises, a crack grows on the notebook cover; red cross; "נזק" "צער"
  function beat5(dur) {
    const Wd = mkWorld({}); const S = stage(Wd);
    const cp = cloudPlate(Wd, -3.0, 1.37, .95), rn = redNb(Wd, RNX, RNZ), nb = notebooks(Wd, NBX, NBZ);
    const ckr = crack(rn.G, RNX, RNZ);
    const ck = mark3d(Wd, 'cross', .6), sk = shock(Wd, 0xff7a7a);
    const tA = tag(Wd, 1.2, .4, 'נזק', ...TAG_BAD), tB = tag(Wd, 1.2, .4, 'צער', ...TAG_BAD);
    Wd.mustSee = [
      { g: cp.g, name: 'cloud plate', from: .8, to: 13.9, minW: .12 },
      { g: cp.mg, name: 'sorrow meter', from: 1.5, to: 13.9, minW: .02 }];
    Wd.center = [-.9, 1.55]; Wd.fixed = [cp.g, nb.g, rn.G];
    Wd.on(t => {
      cp.set(t, t < 1.2 ? .05 : .05 + .9 * sm(P(1.2, 9, t))); rn.glow(.3); nb.idle(t, .25);
      ckr.set(t, 1.5, 5);
      tA.set([2.6, 2.45, .2], popE(P(1.0, 1.7, t)));
      tB.set([1.7, 2.55, .2], popE(P(1.8, 2.5, t)));
      const cr = markSet(Wd, ck, [1.8, 2.2, .5], popE(P(2.6, 3.3, t)) * .9, wobble(t, 3.5));
      sk.set([cr.p[0], cr.p[1], cr.p[2] - .2], P(2.6, 3.3, t), 1.4);
      const sur = sm(P(2.6, 3.2, t)) * (1 - sm(P(8, 9, t)));
      S.fr.f.set(t, { smile: -.6, talk: 0, surprise: sur, look: [-1, 0] });
      S.bu.set(BUB, 1); S.bu.g.rotation.y = .15;
      S.bu.f.set(t, { smile: -.5, talk: talkAmt(t, 15), surprise: .6 * sur, look: [-1, 0] });
    });
    Wd.cam = cover(-.9, 1.75, 71, D14, 2.6);
    return Wd;
  }

  // ================================================================ BEAT 6 (14, bad): the red toolbox beside the red notebook; hammer + saw plate; the scribble heads along the path, the barrier stops it; red cross; "אומן" "כראוי"
  function beat6(dur) {
    const Wd = mkWorld({}); const S = stage(Wd);
    const TBX = -3.5, TBZ = RN4Z, RN6X = -2.0;
    const rn = redNb(Wd, RN6X, RN4Z), tbx = toolbox(Wd, TBX, TBZ), tl = toolPlate(Wd, -2.9, 1.35, 1);
    const path = dotsLine(Wd, 9, PA, PB, 0xffd24a, .09); ghost(path.g, 1);
    const pm = matted(Wd, (PA[0] + PB[0]) / 2, (PA[2] + PB[2]) / 2, 1.05, .6, path.g);
    const tr = scribble(.4); Wd.add(tr);
    const br = barrierAt(Wd, BRX, BRZ, 1);
    const ck = mark3d(Wd, 'cross', .6), sk = shock(Wd, 0xff7a7a);
    const tA = tag(Wd, 1.3, .4, 'אומן', ...TAG_BAD), tB = tag(Wd, 1.5, .4, 'כראוי', ...TAG_BAD);
    Wd.mustSee = [
      { g: tbx.mat, name: 'toolbox', from: .8, to: 13.9, minW: .08 },
      { g: tl.g, name: 'tool icons', from: .8, to: 13.9, minW: .12 }];
    Wd.center = [-1.5, 1.5]; Wd.fixed = [tl.g, tbx.G, rn.G, pm.G, br.G];
    Wd.on(t => {
      path.set(t, .6, .12); rn.glow(.3); tl.set(t, 1); tbx.tick(t, 1);
      const u = trip(t, 1.2), pos = pathPt(PA, PB, Math.max(0, u), 0);
      tr.visible = t > 1.2; tr.position.set(pos[0], pos[1] + .02, pos[2]); tr.rotation.z = .3 * Math.sin(t * 6); tr.scale.setScalar(.4);
      dropB(br, BRX, BRZ, 1.6, t);
      const cr = markSet(Wd, ck, [-1.6, 2.3, .5], popE(P(2.8, 3.5, t)) * .9, wobble(t, 3.7));
      sk.set([cr.p[0], cr.p[1], cr.p[2] - .2], P(2.8, 3.5, t), 1.4);
      tA.set([.4, 2.5, .2], popE(P(1.0, 1.7, t)));
      tB.set([-.8, 2.5, .2], popE(P(1.8, 2.5, t)));
      const sur = sm(P(2.8, 3.4, t)) * (1 - sm(P(8, 9, t)));
      S.fr.f.set(t, { smile: -.6, talk: 0, surprise: sur, look: [-1, -.2] });
      S.bu.set(BUB, 1); S.bu.g.rotation.y = -.1;
      S.bu.f.set(t, { smile: -.5, talk: talkAmt(t, 15), surprise: .6 * sur, look: [-1, -.3] });
    });
    Wd.cam = cover(-1.5, 1.65, 81, D14, 2.8);
    return Wd;
  }

  // ================================================================ ANSWER (20 s): heroes smiling; red notebook and toolbox clean; the staircase marker back on top; no cross
  function answer(dur) {
    const Wd = mkWorld({}); const S = stage(Wd);
    const rn = redNb(Wd, -1.9, 1.1), tbx = toolbox(Wd, 1.9, 1.1), st = stairs(Wd, -4.6, 3.3, .7), tp = toolPlate(Wd, 4.6, 3.3, .68);
    Wd.center = [.2, 1.6]; Wd.ansD = 6.4; Wd.fixed = [rn.G, st.g, tp.g]; tbx.G.visible = false; S.fr.g.position.x = 3.1;
    Wd.on(t => {
      st.set(t, 0, 1); tp.set(t, .5); tbx.tick(t, .5);
      rn.glow(.6 + .3 * Math.sin(t * 2));
      S.fr.f.set(t, { smile: .9, talk: 0, look: [1, 0] });
      S.bu.set([-3.05, BUB[1], BUB[2]], 1 + .015 * Math.sin(t * 2)); S.bu.g.rotation.y = .3;
      S.bu.f.set(t, { smile: .8, talk: 0, look: [1, 0] });
    });
    Wd.camAns = cuts([[20, HH(K.crane([0, 1.8, .4], { dur: 20, dist0: 7.0, dist1: 6.85, h0: 0, h1: .3, a0: 2, a1: -2, fov0: 42, fov1: 42, ease: 'out' }), 25)]]);   // 29/12: whole answer card in frame, heroes beside it
    return Wd;
  }

  return { hook, scenes: [beat1, beat2, beat3, beat4, beat5, beat6], answer };
};

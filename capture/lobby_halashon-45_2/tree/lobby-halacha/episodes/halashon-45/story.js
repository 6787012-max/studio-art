// halashon-45 story: Chafetz Chaim 5:5 - telling that someone is weak or poor, when it can harm him, is lashon hara. Talking objects only, NO people. Storyboard: storyboards_v46.md section B. Copied from halashon-44 and adapted.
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

  // BEAT 1 + hook: a FLAT strength meter on a wall plate: tall track with ticks, the red fill stays very low and flickers, a flat gold pennant marks its top; plaque "חלש"
  function strengthPlate(Wd, x, y, k) {
    const ic = icon(Wd, x, y, 2.1 * k, 1.9 * k), q = new THREE.Group(); q.scale.setScalar(k); ic.p.add(q);
    const trk = box(.2, 1.5, .05, 0xe4e6ec); trk.position.set(.55, -.05, .02); q.add(trk);
    for (let i = 0; i <= 4; i++) { const tk = box(.14, .03, .04, DKG); tk.position.set(.33, -.75 + i * .35 - .05, .04); q.add(tk); }
    const fg = new THREE.Group(); fg.position.set(.55, -.8, .06); q.add(fg);
    const fill = box(.13, 1, .05, DKRED); fill.position.y = .5; fg.add(fill);
    const mk = poly([[0, 0], [-.24, .11], [-.24, -.11]], .03, 0xffc61a); mk.position.set(.44, -.8, .09); q.add(mk);
    const pq = plaque(.8, .34, 'חלש', 0x4a4a55, '#ffffff'); pq.position.set(-.38, .55, .03); q.add(pq);
    const lowl = box(.7, .035, .03, DKRED); lowl.position.set(-.38, -.62, .05); q.add(lowl);
    return { g: ic.g, p: ic.p, set(t, lv) {
      fg.scale.y = Math.max(.001, lv * 1.45); mk.position.y = -.8 + lv * 1.45;
      pq.scale.setScalar(1 + .04 * Math.sin(t * 3)); lowl.scale.x = .7 + .3 * Math.sin(t * 4);
    } };
  }

  // BEAT 2: a FLAT chalkboard icon (wood frame, green board, white letters word, chalk tray, chalk line that grows) = a melamed
  function chalkPlate(Wd, x, y, k) {
    const ic = icon(Wd, x, y, 2.1 * k, 1.7 * k), q = new THREE.Group(); q.scale.setScalar(k); ic.p.add(q);
    q.add(box(1.62, 1.12, .05, WOOD));
    const bd = box(1.44, .94, .05, 0x2f4a3a); bd.position.z = .03; q.add(bd);
    const tray = box(1.62, .07, .11, 0x7a4a26); tray.position.set(0, -.6, .05); q.add(tray);
    const ch = box(.22, .045, .05, WHITE); ch.position.set(.4, -.54, .09); q.add(ch);
    const lt = texPlane(.95, .5, (c, W, H) => { c.direction = 'rtl'; c.textAlign = 'center'; c.textBaseline = 'middle';
      const f = fitText(c, 'אבג', { maxW: W * .9, maxLines: 1, max: H * .85, min: H * .2, lh: 1.1 }); c.font = `700 ${f.size}px ${FONT}`; c.fillStyle = '#ffffff'; c.fillText('אבג', W / 2, H * .54); }, { cw: 512, ro: 6 });
    lt.position.set(0, .2, .07); q.add(lt);
    const l1 = box(1, .045, .03, WHITE), l2 = box(.8, .045, .03, WHITE); l1.position.set(0, -.12, .07); l2.position.set(0, -.28, .07); q.add(l1); q.add(l2);
    return { g: ic.g, p: ic.p, set(t, a) {
      lt.scale.setScalar(1 + .05 * a * Math.sin(t * 3)); l1.scale.x = .35 + .65 * sm(clamp01((t * .45) % 1.2));
      l2.scale.x = .3 + .7 * sm(clamp01(((t + .5) * .45) % 1.2)); ch.position.x = .4 + .03 * Math.sin(t * 4);
    } };
  }

  // BEAT 3: a FLAT wallet icon (body, flap, gold clasp); flat coins slide out one after another toward the flat plaque "חובות"
  function walletPlate(Wd, x, y, k) {
    const ic = icon(Wd, x, y, 2.6 * k, 1.5 * k), q = new THREE.Group(); q.scale.setScalar(k); ic.p.add(q);
    const wl = new THREE.Group(); wl.position.set(.7, -.05, 0); q.add(wl);
    wl.add(box(.9, .62, .08, 0x7a4a26));
    const fl = box(.9, .28, .1, 0x5a3a1c); fl.position.set(0, .17, .03); wl.add(fl);
    const cl = box(.15, .13, .12, GOLD); cl.position.set(0, .03, .06); wl.add(cl);
    const sl = box(.84, .025, .11, 0xc89a5a); sl.position.set(0, -.2, .03); wl.add(sl);
    const pq = plaque(.9, .36, 'חובות', DKRED, '#ffffff'); pq.position.set(-.85, -.05, .03); q.add(pq);
    const coins = Array.from({ length: 5 }, (_, i) => { const c = cyl(.1, .1, .03, GOLD); c.rotation.x = PI / 2; c.position.z = .08; q.add(c); return { c, ph: i / 5 }; });
    return { g: ic.g, p: ic.p, set(t, a) {
      wl.rotation.z = .04 * Math.sin(t * 3) * a; pq.scale.setScalar(1 + .04 * Math.sin(t * 3 + 1));
      coins.forEach(o => { const u = ((t * .32 + o.ph) % 1); o.c.position.set(mix(.18, -.3, u), -.05 + .1 * Math.sin(u * PI), .08); o.c.scale.setScalar(Math.max(.001, Math.min(1, u * 8, (1 - u) * 8))); });
    } };
  }

  // BEAT 4: a FLAT shop-counter front icon (red/white awning, back wall, wooden counter, ledger plaque "הקפה"); a flat grey shutter slides down over the opening
  function shopPlate(Wd, x, y, k) {
    const ic = icon(Wd, x, y, 2.4 * k, 1.7 * k), q = new THREE.Group(); q.scale.setScalar(k); ic.p.add(q);
    const bw = box(1.7, .95, .05, 0xd9c9a0); bw.position.set(0, .05, 0); q.add(bw);
    for (let k = 0; k < 8; k++) { const a = box(.2125, .24, .07, k % 2 ? WHITE : RED); a.position.set(-.744 + k * .2125, .62, .05); q.add(a); }
    const cn = box(1.8, .45, .1, WOOD); cn.position.set(0, -.55, .04); q.add(cn);
    const ct = box(1.9, .07, .14, 0x7a4a26); ct.position.set(0, -.3, .05); q.add(ct);
    const pq = plaque(.95, .32, 'הקפה', 0x5a6a86, '#ffffff'); pq.position.set(0, -.56, .12); q.add(pq);
    const sh = new THREE.Group(); sh.position.set(0, .5, .09); q.add(sh);
    sh.add((() => { const m = box(1.64, .8, .04, 0x9a9aa4); m.position.y = -.4; return m; })());
    for (let i = 0; i < 4; i++) { const sl = box(1.64, .025, .05, DKG); sl.position.set(0, -.12 - i * .18, .01); sh.add(sl); }
    return { g: ic.g, p: ic.p, set(t, s) { sh.scale.y = Math.max(.001, s); sh.visible = s > .02; pq.scale.setScalar(1 + .04 * Math.sin(t * 3)); } };
  }

  // BEAT 6 + answer: a FLAT gold shield on a wall plate (outer rim, inner face, two rivets) with the plaque "זהירות"
  function shieldPlate(Wd, x, y, k) {
    const ic = icon(Wd, x, y, 2.0 * k, 1.9 * k), q = new THREE.Group(); q.scale.setScalar(k); ic.p.add(q);
    const pts = [[-.6, .7], [.6, .7], [.6, 0], [.45, -.35], [0, -.75], [-.45, -.35], [-.6, 0]];
    const outer = poly(pts, .05, 0xa8761c); q.add(outer);
    const inner = poly(pts, .04, 0xe0a92a); inner.scale.setScalar(.84); inner.position.z = .05; q.add(inner);
    for (const sx of [-.4, .4]) { const rv = box(.07, .07, .04, 0xa8761c); rv.position.set(sx, .55, .1); q.add(rv); }
    const pq = plaque(.92, .34, 'זהירות', 0x2f6fd6, '#ffffff'); pq.position.set(0, .12, .1); q.add(pq);
    const ln = box(.5, .05, .03, 0xa8761c); ln.position.set(0, -.28, .1); q.add(ln);
    return { g: ic.g, p: ic.p, set(t, a) { q.rotation.z = .03 * a * Math.sin(t * 2.2); pq.scale.setScalar(1 + .05 * a * Math.sin(t * 3)); ln.scale.x = .6 + .4 * Math.sin(t * 3) * a; } };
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

  // a one-way trip along the dotted path toward the red notebook, repeated (no barrier)
  function loopTrip(t, T0) { return t < T0 ? 0 : ((t - T0) / 3.4) % 1; }

  // ================================================================ HOOK (14 s)
  function hook(dur) {
    const Wd = mkWorld({}); const S = stage(Wd);
    const sb = bubbleScribble(S), nb = notebooks(Wd, NBX, NBZ), rn = redNb(Wd, RNX, RNZ);
    const sp = strengthPlate(Wd, 2.7, 1.45, .8);
    const qq = tag(Wd, .8, .8, '?', ...TAG_GOLD);
    Wd.noQ = true; Wd.center = [0, 1.7]; Wd.fixed = [nb.g, rn.G, sp.g];
    Wd.mustSee = [
      { g: rn.mat, name: 'red notebook', from: 4.2, to: 13.9, minW: .05 },
      { g: nb.mat, name: 'notebooks', from: 4.2, to: 13.9, minW: .06 },
      { g: sp.g, name: 'strength meter plate', from: 4.2, to: 13.9, minW: .1 }];
    Wd.on(t => {
      nb.idle(t, .5); rn.glow(.5 + .5 * Math.sin(t * 2.5));
      sp.set(t, .1 + .05 * Math.sin(t * 8) * Math.sin(t * 2.3));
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

  // ================================================================ BEAT 1 (14): the flat strength meter stays very low and flickers; plaque "חלש"; tags "חלש" "מטבעו"
  function beat1(dur) {
    const Wd = mkWorld({}); const S = stage(Wd);
    const sp = strengthPlate(Wd, 2.4, 1.35, 1), sb = bubbleScribble(S),
      rn = redNb(Wd, RNX, RNZ), nb = notebooks(Wd, NBX, NBZ);
    const tA = tag(Wd, 1.2, .4, 'חלש', ...TAG_GOLD), tB = tag(Wd, 1.5, .4, 'מטבעו', ...TAG_GOLD);
    Wd.mustSee = [{ g: sp.g, name: 'strength meter plate', from: .8, to: 13.9, minW: .12 }];
    Wd.center = [.6, 1.6]; Wd.fixed = [sp.g, rn.G, nb.g, sb];
    Wd.on(t => {
      sp.set(t, .1 + .05 * Math.sin(t * 8) * Math.sin(t * 2.3) + .02 * Math.sin(t * 19)); rn.glow(.35 + .2 * Math.sin(t * 2)); nb.idle(t, .2);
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

  // ================================================================ BEAT 2 (14, bad): red toolbox (a worker) beside the red notebook + chalkboard icon (a melamed); the scribble travels the dotted path; red cross; "פועל" "מלמד"
  function beat2(dur) {
    const Wd = mkWorld({}); const S = stage(Wd);
    const TBX = -3.5, TBZ = RN4Z, RN6X = -2.0;
    const rn = redNb(Wd, RN6X, RN4Z), tbx = toolbox(Wd, TBX, TBZ), cp = chalkPlate(Wd, -2.9, 1.3, .9);
    const path = dotsLine(Wd, 9, PA, PB, 0xffd24a, .09); ghost(path.g, 1);
    const pm = matted(Wd, (PA[0] + PB[0]) / 2, (PA[2] + PB[2]) / 2, 1.05, .6, path.g);
    const tr = scribble(.4); Wd.add(tr);
    const ck = mark3d(Wd, 'cross', .6), sk = shock(Wd, 0xff7a7a);
    const tA = tag(Wd, 1.2, .4, 'פועל', ...TAG_BAD), tB = tag(Wd, 1.3, .4, 'מלמד', ...TAG_BAD);
    Wd.mustSee = [
      { g: tbx.mat, name: 'toolbox', from: .8, to: 13.9, minW: .08 },
      { g: cp.g, name: 'chalkboard icon', from: .8, to: 13.9, minW: .12 }];
    Wd.center = [-1.5, 1.5]; Wd.fixed = [cp.g, tbx.G, rn.G, pm.G];
    Wd.on(t => {
      path.set(t, .6, .12); rn.glow(.3); cp.set(t, 1); tbx.tick(t, 1);
      const u = loopTrip(t, 1.2), pos = pathPt(PA, PB, u, 0);
      tr.visible = t > 1.2; tr.position.set(pos[0], pos[1] + .02, pos[2]); tr.rotation.z = .3 * Math.sin(t * 6); tr.scale.setScalar(.4);
      const cr = markSet(Wd, ck, [-1.6, 2.3, .5], popE(P(2.6, 3.3, t)) * .9, wobble(t, 3.7));
      sk.set([cr.p[0], cr.p[1], cr.p[2] - .2], P(2.6, 3.3, t), 1.4);
      tA.set([.4, 2.5, .2], popE(P(1.0, 1.7, t)));
      tB.set([-.8, 2.5, .2], popE(P(1.8, 2.5, t)));
      const sur = sm(P(2.6, 3.2, t)) * (1 - sm(P(8, 9, t)));
      S.fr.f.set(t, { smile: -.6, talk: 0, surprise: sur, look: [-1, -.2] });
      S.bu.set(BUB, 1); S.bu.g.rotation.y = -.1;
      S.bu.f.set(t, { smile: -.5, talk: talkAmt(t, 15), surprise: .6 * sur, look: [-1, -.3] });
    });
    Wd.cam = cover(-1.5, 1.65, 41, D14, 2.8);
    return Wd;
  }

  // ================================================================ BEAT 3 (14): the flat wallet icon; flat coins slide out to the plaque "חובות"; tags "עני" "חייב"
  function beat3(dur) {
    const Wd = mkWorld({}); const S = stage(Wd);
    const wp = walletPlate(Wd, -2.95, 1.3, .9), rn = redNb(Wd, RNX, RNZ), nb = notebooks(Wd, NBX, NBZ);
    const tA = tag(Wd, 1.0, .4, 'עני', ...TAG_GOLD), tB = tag(Wd, 1.3, .4, 'חייב', ...TAG_GOLD);
    Wd.mustSee = [{ g: wp.g, name: 'wallet plate', from: .8, to: 13.9, minW: .12 }];
    Wd.center = [-.9, 1.55]; Wd.fixed = [wp.g, rn.G, nb.g];
    Wd.on(t => {
      wp.set(t, 1); rn.glow(.3 + .1 * Math.sin(t * 2)); nb.idle(t, .25);
      tA.set([.8, 2.45, .2], popE(P(1.0, 1.7, t)));
      tB.set([-.5, 2.45, .2], popE(P(1.8, 2.5, t)));
      S.fr.f.set(t, { smile: -.1, talk: 0, look: [-1, .2] });
      S.bu.set(BUB, 1); S.bu.g.rotation.y = .15;
      S.bu.f.set(t, { smile: -.2, talk: talkAmt(t, 15) * .9, look: [-1, .2] });
    });
    Wd.cam = cover(-.9, 1.75, 51, D14, 2.4);
    return Wd;
  }

  // ================================================================ BEAT 4 (16, bad): shop counter icon with the ledger plaque "הקפה"; the shutter slides down; the barrier drops in front of the red notebook; red cross; "אין" "הקפה"
  function beat4(dur) {
    const Wd = mkWorld({}); const S = stage(Wd);
    const sb = bubbleScribble(S), rn = redNb(Wd, RNX, RN4Z), nb = notebooks(Wd, NBX, NBZ);
    const shp = shopPlate(Wd, -3.1, 1.2, .85);
    const path = dotsLine(Wd, 9, PA, PB, 0xffd24a, .09); ghost(path.g, 1);
    const pm = matted(Wd, (PA[0] + PB[0]) / 2, (PA[2] + PB[2]) / 2, 1.05, .6, path.g);
    const tr = scribble(.4); Wd.add(tr);
    const br = barrierAt(Wd, BRX, BRZ, 1);
    const ck = mark3d(Wd, 'cross', .6), sk = shock(Wd, 0xff7a7a);
    const tA = tag(Wd, 1.0, .4, 'אין', ...TAG_BAD), tB = tag(Wd, 1.4, .4, 'הקפה', ...TAG_BAD);
    Wd.mustSee = [
      { g: shp.g, name: 'shop counter icon', from: .8, to: 15.9, minW: .12 },
      { g: br.mat, name: 'barrier', from: 2.8, to: 15.9, minW: .04 }];
    Wd.center = [-1.4, 1.5]; Wd.fixed = [shp.g, pm.G, rn.G, br.G, nb.g];
    Wd.on(t => {
      path.set(t, .6, .12); nb.idle(t, .2); rn.glow(.3); shp.set(t, sm(P(.8, 3.2, t)));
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

  // ================================================================ BEAT 6 (14): the flat gold shield plaque "זהירות"; the scribble on the bubble shrinks and fades; tags "להיזהר" "מאוד"; no cross, no check
  function beat6(dur) {
    const Wd = mkWorld({}); const S = stage(Wd);
    const sh = shieldPlate(Wd, -3.1, 1.3, .85), sb = bubbleScribble(S), rn = redNb(Wd, RNX, RNZ), nb = notebooks(Wd, NBX, NBZ);
    const tA = tag(Wd, 1.6, .4, 'להיזהר', ...TAG_GOLD), tB = tag(Wd, 1.3, .4, 'מאוד', ...TAG_GOLD);
    Wd.mustSee = [
      { g: sh.g, name: 'shield plate', from: .8, to: 13.9, minW: .12 },
      { g: sb, name: 'scribble on bubble', from: .8, to: 4.0, minW: .05 }];
    Wd.center = [-1.3, 1.55]; Wd.fixed = [sh.g, rn.G, nb.g];
    Wd.on(t => {
      sh.set(t, 1); nb.idle(t, .2); rn.glow(.3 + .5 * sm(P(4, 9, t)));
      sb.userData.setP(1); const k = 1 - sm(P(2.5, 10, t)); sb.scale.setScalar(Math.max(.001, k)); sb.visible = k > .02; sb.material.opacity = k;
      tA.set([.6, 2.45, .2], popE(P(1.0, 1.7, t)));
      tB.set([-.8, 2.45, .2], popE(P(1.8, 2.5, t)));
      const rel = sm(P(3, 10, t));
      S.fr.f.set(t, { smile: mix(-.1, .5, rel), talk: 0, look: [-1, .1] });
      S.bu.set(BUB, 1); S.bu.g.rotation.y = .2;
      S.bu.f.set(t, { smile: mix(-.3, .5, rel), talk: talkAmt(t, 15) * (1 - .6 * rel), look: [-1, .1] });
    });
    Wd.cam = cover(-1.3, 1.65, 81, D14, 2.2);
    return Wd;
  }

  // ================================================================ ANSWER (20 s): heroes smiling; the scribble gone; red notebook clean (no crack) and glowing; toolbox, shield and chalkboard calm; no cross
  function answer(dur) {
    const Wd = mkWorld({}); const S = stage(Wd);
    const rn = redNb(Wd, -1.9, 1.1), tbx = toolbox(Wd, 1.9, 1.1), sh = shieldPlate(Wd, -4.6, 3.3, .75), cp = chalkPlate(Wd, 4.6, 3.3, .75);
    Wd.center = [.2, 1.6]; Wd.ansD = 6.4; Wd.fixed = [rn.G, sh.g, cp.g]; tbx.G.visible = false; S.fr.g.position.x = 3.1;
    Wd.on(t => {
      sh.set(t, .5); cp.set(t, .5); tbx.tick(t, .5);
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

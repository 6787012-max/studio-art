// halashon-36 story: Chafetz Chaim 4:6 - telling the rav for the sinner's benefit (hedged 'efshar'); two witnesses only to the city judges, not to others. Talking objects only, NO people. Storyboard: storyboards_v37.md (B). Copied from halashon-35 and adapted.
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
    for (const o of Wd.fixed || []) { if (isVis(o)) { const r = objRect(cam, o); if (r) rects.push(r); } }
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

  // ---------------------------------------------------------------- the small blue siddur with a face
  function friend(Wd) {
    const g = new THREE.Group(); g.position.set(FR[0], FR[1], FR[2]); Wd.add(g);
    g.add(box(.7, .8, .22, BLUE));
    const f = face(Wd, { w: .5, parent: g, pos: [0, .08, .13], seed: 71 });
    return { g, f };
  }

  // ---------------------------------------------------------------- the grey speech bubble with a face; set(pos, scale) moves it
  function bubble(Wd) {
    const g = new THREE.Group(); g.position.set(BUB[0], BUB[1], BUB[2]); Wd.add(g);
    g.add(ball(.5, 0xa4aab8));
    const f = face(Wd, { w: .64, parent: g, pos: [0, .03, .485], seed: 81 });
    return { g, f, set(p, s) { g.position.set(p[0], p[1], p[2]); g.scale.setScalar(Math.max(.001, s)); } };
  }
  // ---------------------------------------------------------------- the two heroes plus the shared set
  function stage(Wd) {
    base(Wd);
    const fr = friend(Wd), bu = bubble(Wd);
    return { fr, bu };
  }

  // ---------------------------------------------------------------- a circle of small balls (sparkles); set(s, spin)
  function ring(Wd, c, r, n, col, sz) {
    const bs = Array.from({ length: n }, () => { const b = ball(sz, col); b.scale.setScalar(.001); Wd.add(b); return b; });
    return { set(s, spin, c2, r2) {
      const cc = c2 || c, rr = r2 || r;
      bs.forEach((b, k) => {
        const a = k / n * 2 * PI + (spin || 0);
        b.position.set(cc[0] + Math.cos(a) * rr, cc[1] + Math.sin(a) * rr, cc[2]);
        b.scale.setScalar(Math.max(.001, s));
      });
    } };
  }

  // ---------------------------------------------------------------- set: floor, warm back wall, long table, a decorative strip of wall tiles
  function base(Wd) {
    Wd.on((t, cam) => { Wd.camObj = cam; Wd.slots = []; });   // runs before the scene callbacks: they fit labels to the live camera
    const fl = box(26, .2, 9, 0xe9d3a0); fl.position.set(0, -.1, -.5); Wd.add(fl);
    const wall = box(26, 5, .3, 0xf6e7c6); wall.position.set(0, 2.5, -3.0); Wd.add(wall); Wd.wallMat = wall.material;
    const tb = box(17, .18, 3.0, 0xb07a4a); tb.position.set(-.1, TOP - .09, 0); Wd.add(tb);
    for (const lx of [-7.9, 7.9]) for (const lz of [-1.3, 1.3]) {
      const l = box(.2, TOP - .18, .2, 0x8a5a33); l.position.set(lx, (TOP - .18) / 2, lz); Wd.add(l);
    }
    const pk = box(5.2, .5, .08, 0x9a6a3a); pk.position.set(.8, STRIPY, -2.78); Wd.add(pk);
    for (let k = 0; k < 9; k++) { const b = box(.34, .34, .1, TBLUE); b.position.set(2.8 - .5 * k, STRIPY, -2.68); Wd.add(b); }
  }

  // ---------------------------------------------------------------- multi-word tags: every word is drawn separately, with a clear gap (right to left)
  // (mkDraw is defined below, before tag())

  // wall-coloured measuring plate behind props, grouped with them
  function plated(Wd, x, y, w, h, ...objs) {
    const pg = new THREE.Group(); Wd.add(pg);
    const plate = board(Wd, w, h, [x, y, -2.835], '#f6e7c6', false, pg);
    objs.forEach(o => pg.add(o));
    return { pg, plate };
  }
  function arrowR(col, L, th) {   // arrow pointing to +x: shaft + cone head
    const g = new THREE.Group();
    const sh = box(L * .62, th, th, col); sh.position.x = -L * .19; g.add(sh);
    const hd = cyl(0, th * 1.5, L * .38, col); hd.rotation.z = -PI / 2; hd.position.x = L * .31; g.add(hd);
    return g;
  }
  function arrowUp(col, L, th) { const o = new THREE.Group(); const a = arrowR(col, L, th); a.rotation.z = PI / 2; o.add(a); return o; }

  // ---------------------------------------------------------------- the white sealed letter (envelope with a V flap and a red seal), leaning back so its face looks up at the camera
  function letter(Wd) {
    const g = new THREE.Group(); g.scale.setScalar(.001); Wd.add(g);
    const inn = new THREE.Group(); inn.rotation.x = -.85; g.add(inn);
    const body = box(.7, .46, .06, 0xfafafa); inn.add(body);
    const f1 = box(.42, .03, .07, 0xd8d8e0); f1.position.set(-.17, .12, .002); f1.rotation.z = -.55; inn.add(f1);
    const f2 = box(.42, .03, .07, 0xd8d8e0); f2.position.set(.17, .12, .002); f2.rotation.z = .55; inn.add(f2);
    const sl = ball(.075, RED); sl.position.set(0, .0, .05); sl.scale.z = .5; inn.add(sl);
    return { g, body, set(p, s, ry) { g.position.set(p[0], p[1], p[2]); g.scale.setScalar(Math.max(.001, s)); g.rotation.y = ry || 0; },
      grey(a) { body.material.color.copy(WHITEC).lerp(GREYC, a); } };
  }
  const drawEye = (c, W, H) => {
    const almond = () => { c.beginPath(); c.moveTo(W * .04, H * .5); c.quadraticCurveTo(W * .5, -H * .3, W * .96, H * .5); c.quadraticCurveTo(W * .5, H * 1.3, W * .04, H * .5); c.closePath(); };
    almond(); c.fillStyle = '#ffffff'; c.fill();
    c.save(); almond(); c.clip();
    c.beginPath(); c.arc(W / 2, H / 2, H * .37, 0, 2 * PI); c.fillStyle = '#1f3f8a'; c.fill();
    c.beginPath(); c.arc(W / 2, H / 2, H * .17, 0, 2 * PI); c.fillStyle = '#000000'; c.fill();
    c.restore();
    almond(); c.lineWidth = H * .045; c.strokeStyle = '#14204a'; c.stroke();
  };
  // ---------------------------------------------------------------- red-white barrier board with two feet
  function barrier(Wd) {
    const g = new THREE.Group(); Wd.add(g);
    const inn = new THREE.Group(); inn.rotation.y = -.9; g.add(inn);
    const bd = box(1.1, .5, .1, RED); bd.position.y = .4; inn.add(bd);
    for (const x of [-.3, 0, .3]) { const s = box(.14, .62, .11, WHITE); s.position.set(x, .4, 0); s.rotation.z = .6; s.scale.y = .8; inn.add(s); }
    for (const x of [-.4, .4]) { const f = box(.1, .3, .5, DKG); f.position.set(x, .15, 0); inn.add(f); }
    return { g };
  }
  // ---------------------------------------------------------------- the public: a row of 4 wall windows (frame, pane, sill, bar each)
  function windows(Wd, cx, y) {
    const g = new THREE.Group(); Wd.add(g); const gl = [];
    for (let k = 0; k < 4; k++) {
      const x = cx + (1.5 - k) * .75;
      const fr = box(.56, .56, .06, DKG); fr.position.set(x, y, -2.73); g.add(fr);
      const pn = box(.42, .42, .08, 0x2b2b33); pn.position.set(x, y, -2.7); g.add(pn); gl.push(pn);
      const sl = box(.66, .07, .14, 0x9a6a3a); sl.position.set(x, y - .33, -2.72); g.add(sl);
      const br = box(.04, .42, .09, DKG); br.position.set(x, y, -2.66); g.add(br);
    }
    return { g, one(k, a) { gl[k].material.color.copy(DARKC).lerp(GLOWC, clamp01(a)); }, set(a) { gl.forEach((p, k) => p.material.color.copy(DARKC).lerp(GLOWC, clamp01(a * 1.4 - k * .1))); } };
  }

  // ---------------------------------------------------------------- camera shots (centre x, target y)
  const WIDE = (cx, cy, d, sd) => HH(truck([cx, cy, 0], { dur: d, dist0: 6.5, dist1: 6.2, h0: 1.8, h1: 2.0, a0: -6, a1: 6, fov0: 44, fov1: 44, shift: [.6, 0, 0] }), sd);
  const MED = (cx, cy, d, sd, pt) => { const s = insert([cx, cy, 0], { dur: d, dist0: 5.9, dist1: 5.5, h0: 1.4, h1: 1.5, a0: 6, a1: -6, fov0: 44, fov1: 44 }); return HH(pt === undefined ? s : punch(s, [pt]), sd); };
  const CLO = (cx, cy, d, sd, pt) => { const s = insert([cx, cy, 0], { dur: d, dist0: 5.7, dist1: 5.4, h0: 1.5, h1: 1.6, a0: -6, a1: 6, fov0: 43, fov1: 43 }); return HH(pt === undefined ? s : punch(s, [pt]), sd); };
  const CRN = (cx, cy, d, sd) => HH(crane([cx, cy, 0], { dur: d, dist0: 6.4, dist1: 6.0, h0: 1.0, h1: 2.0, a0: 6, a1: -6, fov0: 44, fov1: 42 }), sd);
  const cover = (cx, cy, sd, durs, pt1, pt2) => cuts([
    [durs[0], WIDE(cx, cy, durs[0], sd)],
    [durs[1], MED(cx - .2, cy + .1, durs[1], sd + 1, pt1)],
    [durs[2], CLO(cx + .25, cy + .1, durs[2], sd + 2, pt2)],
    [durs[3], CRN(cx, cy, durs[3], sd + 3)]]);


  // ---------------------------------------------------------------- the study corner of the rav (never a figure): a low lectern with two side boards, slanted top, lip, open book; a small lamp stands beside it
  const LX = 2.0, LZ = -.1;
  function lectern(Wd) {
    const g = new THREE.Group(); g.position.set(LX, TOP, LZ); Wd.add(g);
    const foot = box(1.05, .08, .62, 0x7a4a26); foot.position.y = .04; g.add(foot);
    for (const s of [-1, 1]) { const sd = box(.09, .62, .42, WOOD); sd.position.set(s * .38, .39, -.04); g.add(sd); }
    const shelf = box(.7, .07, .36, 0x7a4a26); shelf.position.set(0, .32, -.04); g.add(shelf);
    const top = new THREE.Group(); top.position.set(0, .76, 0); top.rotation.x = .55; g.add(top);
    const bd = box(1.05, .07, .66, WOOD); top.add(bd);
    const lip = box(1.05, .1, .07, 0x7a4a26); lip.position.set(0, .06, .33); top.add(lip);
    for (const s of [-1, 1]) {
      const pg = box(.4, .05, .5, 0xfffdf4); pg.position.set(s * .21, .065, -.01); pg.rotation.z = s * .08; top.add(pg);
      for (let k = 0; k < 4; k++) { const ln = box(.28, .008, .025, DKG); ln.position.set(s * .21, .098, -.18 + .11 * k); ln.rotation.z = s * .08; top.add(ln); }
    }
    const sp = box(.05, .07, .52, 0x8b2e3a); sp.position.set(0, .06, -.01); top.add(sp);
    return { g };
  }
  function lamp(Wd, lec) {
    const g = new THREE.Group(); g.position.set(.82, 0, -.05); lec.g.add(g);
    const bs = cyl(.17, .19, .07, DKG); bs.position.y = .035; g.add(bs);
    const st = box(.05, .62, .05, GOLD); st.position.y = .37; g.add(st);
    const sh = cyl(.12, .25, .24, 0x2f7a52); sh.position.y = .76; g.add(sh);
    const li = box(.26, .04, .26, LITW); li.position.y = .63; g.add(li);
    return { g };
  }
  // the "רבו" wall plate on its own plane (fitted into the frame like every tag)
  function ravPlate(Wd) { return tag(Wd, .7, .34, 'רבו', ...TAG_GOLD); }

  // ---------------------------------------------------------------- wine-red curtain on a rod, BEHIND the lectern; cset(open) 1 = open, 0 = closed
  function curtain(Wd) {
    const g = new THREE.Group(); g.position.set(LX + .2, TOP, LZ - .75); Wd.add(g);
    const rod = cyl(.035, .035, 2.7, DKG); rod.rotation.z = PI / 2; rod.position.y = 1.62; g.add(rod);
    for (const s of [-1, 1]) { const p = box(.07, 1.66, .07, DKG); p.position.set(s * 1.35, .83, 0); g.add(p); }
    const halves = [-1, 1].map(() => {
      const h = new THREE.Group(); g.add(h);
      for (let k = 0; k < 4; k++) {
        const f = box(.15, 1.5, .06, k % 2 ? 0x5e0f1c : 0x9a1c2e); f.position.set((k - 1.5) * .14, .8, (k % 2) * .04); h.add(f);
        const rn = ball(.04, GOLD); rn.position.set((k - 1.5) * .14, 1.57, .05); h.add(rn);
      }
      const hem = box(.58, .06, .09, GOLD); hem.position.set(0, .08, .02); h.add(hem);
      return h;
    });
    return { g, cset(open) { halves[0].position.x = -(.29 + .75 * open); halves[1].position.x = .29 + .75 * open; } };
  }

  // ---------------------------------------------------------------- flat grey tile on the table (frame, tile, four corner studs); gold(v) turns it gold
  function floorTile(Wd, pos) {
    const g = new THREE.Group(); g.position.set(pos[0], pos[1], pos[2]); Wd.add(g);
    const fr = box(.86, .08, .86, DKG); fr.position.y = .04; g.add(fr);
    const tl = box(.68, .12, .68, GREYB); tl.position.y = .08; g.add(tl);
    for (const sx of [-1, 1]) for (const sz of [-1, 1]) { const d = box(.08, .05, .08, PALE); d.position.set(sx * .37, .1, sz * .37); g.add(d); }
    return { g, gold(v, t) { tl.material.color.copy(GREYC).lerp(GAC, v).lerp(GBC, v * (.5 + .5 * Math.sin(t * 4))); } };
  }

  // ---------------------------------------------------------------- padlock: body, shackle of three bars, keyhole
  function padlock(Wd) {
    const g = new THREE.Group(); Wd.add(g);
    const bd = box(.5, .42, .2, GOLD); bd.position.y = .21; g.add(bd);
    for (const s of [-1, 1]) { const b = box(.08, .28, .08, GREYB); b.position.set(s * .15, .54, 0); g.add(b); }
    const tp = box(.38, .08, .08, GREYB); tp.position.set(0, .68, 0); g.add(tp);
    const kh = box(.07, .16, .03, DARK); kh.position.set(0, .2, .11); g.add(kh);
    return { g };
  }
  // dropping object: falls from 2.2 above and settles with a small bounce
  function drop(o, x, z, T0, t) {
    const p = P(T0, T0 + .6, t), b = p < 1 ? 2.2 * (1 - p) : Math.max(0, .1 * Math.sin((t - T0 - .6) * 9) * Math.exp(-(t - T0 - .6) * 3));
    o.visible = p > 0; o.position.set(x, TOP + b, z);
  }
  function dotsLine(Wd, n, from, to, col) {
    const G = new THREE.Group(); Wd.add(G);
    const ds = Array.from({ length: n }, (_, k) => { const u = k / (n - 1), d = ball(.055, col); d.position.set(mix(from[0], to[0], u), mix(from[1], to[1], u), mix(from[2], to[2], u)); d.scale.setScalar(.001); G.add(d); return d; });
    return { g: G, set(t, T0, step) { ds.forEach((d, k) => d.scale.setScalar(Math.max(.001, popE(P(T0 + step * k, T0 + step * k + .3, t))))); } };
  }
  const wobble = (t, a) => .05 * Math.sin(t * 4) * (t > a ? 1 : 0);

  // ================================================================ HOOK (14 s): close-up on the sealed letter, pull out; "?"
  function hook(dur) {
    const Wd = mkWorld({}); const S = stage(Wd); Wd.heroes = [S.fr.g, S.bu.g]; Wd.mustSee = [];
    const lec = lectern(Wd); const lp = lamp(Wd, lec); const rv = ravPlate(Wd); const lt = letter(Wd);
    const qq = tag(Wd, .6, .6, '?', ...TAG_GOLD);
    Wd.qPos = [-1.2, -.4];
    Wd.occ = [S.fr.g, S.bu.g]; Wd.center = [.5, 1.6]; Wd.fixed = [lec.g, lt.g];
    Wd.on(t => {
      lec.g.visible = t > 4.0;
      lt.set([.5, TOP + .3 + .02 * Math.sin(t * 3), .75], 1.1, .1 * Math.sin(t * 1.5));
      S.bu.set(BUB, 1 + .04 * Math.sin(t * 5));
      S.bu.g.rotation.z = Math.sin(t * 5) * .05;
      S.bu.f.set(t, { smile: -.5, talk: talkAmt(t, 15), look: [.5, -.5] });
      S.fr.f.set(t, { smile: -.4, talk: talkAmt(t, 4) * .2, look: [-.5, -.5] });
      qq.set([-1.2, 2.6 + .05 * Math.sin(t * 1.7), .2], popE(P(4.2, 5.0, t)));
      rv.set([2.0, 2.45, 0], popE(P(4.4, 5.2, t)));
    });
    Wd.cam = cuts([
      [4, HH(pullOut([.5, 1.3 + LIFT, .75], { dur: 4, dist0: 3.0, dist1: 6.2, h0: .8, h1: 1.9, a0: 8, a1: -4, fov0: 36, fov1: 44 }), 51)],
      [3.5, WIDE(.5, 2.0, 3.5, 52)],
      [3.5, MED(.4, 2.0, 3.5, 53)],
      [3, CRN(.5, 2.0, 3, 54)]]);
    return Wd;
  }

  // ---------------------------------------------------------------- circular arrow lying flat around the tile: 18 pieces and a head; spin(a), pop(t), brk(v) = it snaps apart
  function loopArrow(Wd, pos) {
    const g = new THREE.Group(); g.position.set(pos[0], pos[1], pos[2]); Wd.add(g);
    const R = .6, N = 18, parts = [];
    for (let k = 0; k < N; k++) {
      const a = k / N * 1.72 * PI, s = box(.19, .07, .12, ORANGE);
      s.position.set(R * Math.cos(a), .05, -R * Math.sin(a)); s.rotation.y = a + PI / 2; g.add(s); parts.push({ s, a, r: R });
    }
    const a = 1.8 * PI, hg = new THREE.Group(); hg.position.set(R * Math.cos(a), .09, -R * Math.sin(a)); hg.rotation.y = a + PI / 2; g.add(hg);
    const hd = cyl(0, .17, .3, ORANGE); hd.rotation.z = -PI / 2; hg.add(hd);
    parts.push({ s: hg, a, r: R });
    return { g, set(t, T0, spin, brk) {
      g.rotation.y = spin;
      parts.forEach((p, k) => {
        const gap = brk * (k % 3 === 0 ? .2 : k % 3 === 1 ? .08 : .13), r = p.r + gap;
        p.s.position.x = r * Math.cos(p.a); p.s.position.z = -r * Math.sin(p.a);
        const dead = k % 3 === 2 ? 1 - .85 * brk : 1;
        p.s.scale.setScalar(Math.max(.001, popE(P(T0 + .07 * k, T0 + .35 + .07 * k, t)) * dead));
      });
    } };
  }

  function dashLine(Wd, n, from, to, col) {   // flat short dashes lying on the table
    const G = new THREE.Group(); Wd.add(G); const ry = -Math.atan2(to[2] - from[2], to[0] - from[0]);
    const ds = Array.from({ length: n }, (_, k) => { const u = k / (n - 1), d = box(.13, .02, .045, col); d.position.set(mix(from[0], to[0], u), from[1], mix(from[2], to[2], u)); d.rotation.y = ry; d.scale.setScalar(.001); G.add(d); return d; });
    return { g: G, set(t, T0, step) { ds.forEach((d, k) => d.scale.setScalar(Math.max(.001, popE(P(T0 + step * k, T0 + step * k + .3, t))))); } };
  }

  // ================================================================ BEAT 1 (14 s): the grey tile with a large circular arrow around it; "חוזר"
  function beat1(dur) {
    const Wd = mkWorld({}); const S = stage(Wd); Wd.heroes = [S.fr.g, S.bu.g];
    const lec = lectern(Wd); const lp = lamp(Wd, lec); const rv = ravPlate(Wd);
    const tile = floorTile(Wd, [.55, TOP, .65]); const lo = loopArrow(Wd, [.55, TOP, .65]);
    const tA = tag(Wd, 1.0, .38, 'חוזר', ...TAG_NEU);
    Wd.mustSee = [
      { g: plated(Wd, 0.6, 1.6, 1.4, 0.5, lo.g).plate, name: 'circular arrow', from: 2, to: 13.9, minW: .1 },
      { g: plated(Wd, 0.6, 1.5, 0.9, 0.4, tile.g).plate, name: 'grey tile', from: 0, to: 13.9, minW: .06 }];
    Wd.occ = [S.fr.g, S.bu.g]; Wd.center = [.5, 1.8]; Wd.fixed = [lec.g, lo.g];
    Wd.fixed.push(...Wd.mustSee.map(m => m.g));   // tags and marks also keep clear of the measured plates
    Wd.on(t => {
      lo.set(t, .3, t * 1.3, 0);
      tile.gold(0, t);
      tA.set([-.4, 2.6, .5], popE(P(1.6, 2.3, t)));
      rv.set([2.2, 2.6, 0], popE(P(.3, 1.0, t)));
      S.fr.f.set(t, { smile: -.4, talk: 0, look: [1, -.4] });
      S.bu.set(BUB, 1);
      S.bu.f.set(t, { smile: -.4, talk: talkAmt(t, 15), look: [1, -.4] });
    });
    Wd.cam = cover(.5, 1.8, 21, [3.5, 3.5, 3.5, 3.5], undefined, undefined);
    return Wd;
  }

  // ================================================================ BEAT 2 (14 s): dotted lines spread from the lectern to the wall windows, which light one by one; "להמון"
  function beat2(dur) {
    const Wd = mkWorld({}); const S = stage(Wd); Wd.heroes = [S.fr.g, S.bu.g];
    const lec = lectern(Wd); const lp = lamp(Wd, lec); const rv = ravPlate(Wd);
    const wn = windows(Wd, .5, 2.45);
    const lines = [0, 1, 2, 3].map(k => dotsLine(Wd, 11, [LX - .25, TOP + 1.0, LZ - .2], [.5 + (1.5 - k) * .75, 2.1, -2.6], ORANGE));
    const tA = tag(Wd, 1.2, .38, 'להמון', ...TAG_NEU);
    Wd.mustSee = [
      { g: plated(Wd, 2.95, 2.05, 1.2, 0.6, lec.g).plate, name: 'lectern', from: 0, to: 13.9, minW: .08 },
      { g: plated(Wd, 0.5, 2.45, 3.4, 0.8, wn.g).plate, name: 'public windows', from: 0, to: 13.9, minW: .14 }];
    Wd.occ = [S.fr.g, S.bu.g]; Wd.center = [.5, 1.9]; Wd.fixed = [wn.g, lec.g];
    Wd.fixed.push(...Wd.mustSee.map(m => m.g));   // tags and marks also keep clear of the measured plates
    Wd.on(t => {
      lines.forEach((l, k) => l.set(t, .8 + 1.3 * k, .08));
      [0, 1, 2, 3].forEach(k => wn.one(k, sm(P(1.8 + 1.3 * k, 2.4 + 1.3 * k, t)) * (.85 + .15 * Math.sin(t * 3 + k))));
      tA.set([-1.9, 2.7, .4], popE(P(3.0, 3.8, t)));
      rv.set([3.5, 1.9, 0], popE(P(.3, 1.0, t)));
      const w = sm(P(2, 4, t));
      S.fr.f.set(t, { smile: -.4 * w, talk: 0, look: [1, .6] });
      S.bu.set(BUB, 1);
      S.bu.f.set(t, { smile: -.3 * w, talk: talkAmt(t, 15), look: [1, .5] });
    });
    Wd.cam = cover(.5, 2.0, 31, [3.5, 3.5, 3.5, 3.5], undefined, undefined);
    return Wd;
  }

  // ================================================================ BEAT 3 (14 s): sound arcs travel from the lectern to the grey tile; the circular arrow breaks and stops; "תוכחה"
  function beat3(dur) {
    const Wd = mkWorld({}); const S = stage(Wd); Wd.heroes = [S.fr.g, S.bu.g];
    const lec = lectern(Wd); const lp = lamp(Wd, lec); const rv = ravPlate(Wd);
    const tile = floorTile(Wd, [.4, TOP, .65]); const lo = loopArrow(Wd, [.4, TOP, .65]);
    const arcs = new THREE.Group(); Wd.add(arcs);
    const waves = [0, 1, 2].map(() => {
      const w = new THREE.Group(); arcs.add(w);
      for (let k = -3; k <= 3; k++) { const a = k * .27, s = box(.07, .13, .07, BLUE); s.position.set(-.42 * Math.cos(a), .42 * Math.sin(a), 0); s.rotation.z = -a; w.add(s); }
      return w;
    });
    const tA = tag(Wd, 1.2, .38, 'תוכחה', ...TAG_BLUE);
    Wd.mustSee = [
      { g: plated(Wd, 1.3, 2.05, 0.7, 0.6, arcs).plate, name: 'sound arcs', from: 1, to: 13.9, minW: .05 },
      { g: plated(Wd, 0.3, 1.8, 1.0, 0.4, tile.g).plate, name: 'grey tile', from: 0, to: 13.9, minW: .06 }];
    Wd.occ = [S.fr.g, S.bu.g]; Wd.center = [.5, 1.8]; Wd.fixed = [lec.g, lo.g, arcs];
    Wd.fixed.push(...Wd.mustSee.map(m => m.g));   // tags and marks also keep clear of the measured plates
    Wd.on(t => {
      waves.forEach((w, k) => {
        const u = ((t * .45 + k / 3) % 1);
        w.position.set(mix(1.8, .78, u), mix(TOP + 1.05, TOP + .3, u), mix(.15, .65, u));
        w.rotation.z = .5; w.scale.setScalar(Math.max(.001, popE(P(.2 + .25 * k, .7 + .25 * k, t)) * (.6 + .5 * Math.sin(u * PI))));
      });
      const stop = sm(P(3.4, 5.2, t));
      lo.set(t, .1, 1.4 * (Math.min(t, 3.4) + .9 * (stop - stop * stop / 2) * 2), sm(P(4.0, 5.0, t)));
      tile.gold(0, t); tile.g.rotation.y = .05 * Math.sin(t * 2);
      tA.set([-.5, 2.6, .5], popE(P(1.4, 2.2, t)));
      rv.set([2.2, 2.7, 0], popE(P(.3, 1.0, t)));
      const g = sm(P(4.2, 5.4, t));
      S.fr.f.set(t, { smile: .5 * g, talk: 0, look: [1, -.3] });
      S.bu.set(BUB, 1);
      S.bu.f.set(t, { smile: .4 * g, talk: talkAmt(t, 15), look: [1, -.2] });
    });
    Wd.cam = cover(.5, 1.8, 41, [3.5, 3.5, 3.5, 3.5], undefined, undefined);
    return Wd;
  }

  // ================================================================ BEAT 4 (16 s, good): the letter glides on a dotted path to the lectern; the grey tile turns gold; check; "אפשר" "לתועלת"
  function beat4(dur) {
    const Wd = mkWorld({}); const S = stage(Wd); Wd.heroes = [S.fr.g, S.bu.g];
    const lec = lectern(Wd); const lp = lamp(Wd, lec); const rv = ravPlate(Wd); const lt = letter(Wd);
    const tile = floorTile(Wd, [.5, TOP, -.35]);
    const path = dashLine(Wd, 8, [.15, TOP + .015, .9], [1.65, TOP + .015, .55], 0x6a6a76);
    const ck = mark3d(Wd, 'check', .6);
    const tA = tag(Wd, 1.0, .36, 'אפשר', ...TAG_GREEN), tB = tag(Wd, 1.2, .36, 'לתועלת', ...TAG_GOLD);
    Wd.mustSee = [
      { g: plated(Wd, -0.1, 1.6, 0.8, 0.4, lt.g, path.g).plate, name: 'letter', from: .6, to: 15.9, minW: .04 },
      { g: plated(Wd, 2.7, 1.45, 1.4, 0.7, lec.g).plate, name: 'lectern', from: 0, to: 15.9, minW: .08 },
      { g: plated(Wd, 0.6, 1.95, 0.9, 0.35, tile.g).plate, name: 'gold tile', from: 0, to: 15.9, minW: .06 }];
    Wd.occ = [S.fr.g, S.bu.g]; Wd.center = [.5, 1.8]; Wd.fixed = [lec.g, lt.g, tile.g];
    Wd.fixed.push(...Wd.mustSee.map(m => m.g));   // tags and marks also keep clear of the measured plates
    Wd.on(t => {
      path.set(t, .2, .08);
      const keep = Wd.fixed; Wd.fixed = [lec.g]; rv.set([LX, 2.45, LZ], popE(P(.3, 1.0, t))); Wd.fixed = keep;   // placed first: stays above the lectern
      const u = sm(P(1, 4.2, t));
      lt.set([mix(.2, 1.65, u), TOP + .3 + .08 * Math.abs(Math.sin(u * 9)) + .02 * Math.sin(t * 3), mix(.95, .55, u)], .9 * popE(P(.1, .5, t)), .08 * Math.sin(t * 2));
      tile.gold(sm(P(4.0, 8.0, t)), t); tile.g.rotation.y = .06 * Math.sin(t * 1.5);
      markSet(Wd, ck, [.3, 2.5, .6], popE(P(3.4, 4.1, t)) * .9, wobble(t, 4.3));
      tA.set([-.9, 2.5, .5], popE(P(1.4, 2.2, t)));
      tB.set([1.2, 2.6, .5], popE(P(5.0, 5.8, t)));
      S.fr.f.set(t, { smile: .8 * sm(P(3.2, 4.4, t)), talk: 0, look: [1, -.2] });
      S.bu.set(BUB, 1);
      S.bu.f.set(t, { smile: .7 * sm(P(3.2, 4.4, t)), talk: talkAmt(t, 15), look: [1, -.1] });
    });
    Wd.cam = cover(.5, 1.8, 51, [4, 4, 4, 4], 3.8, undefined);
    return Wd;
  }

  // ---------------------------------------------------------------- the closed court door: frame, leaf, two panels, knob, step, its own "דיינים" sign
  function courtDoor(Wd, x, y) {
    const g = new THREE.Group(); g.position.set(x, y, -2.72); g.scale.setScalar(1.2); Wd.add(g);
    const fr = box(1.04, 1.5, .08, DKG); g.add(fr);
    const lf = box(.84, 1.34, .1, 0x8a5a33); lf.position.set(0, -.05, .02); g.add(lf);
    for (const py of [-.08, -.48]) { const p = box(.6, .3, .12, 0x6a3f22); p.position.set(0, py, .02); g.add(p); }
    const kn = box(.08, .08, .08, GOLD); kn.position.set(-.33, -.27, .11); g.add(kn);
    const st = box(1.2, .1, .22, STONE); st.position.set(0, -.78, .05); g.add(st);
    const sg = texPlane(.8, .3, mkDraw('דיינים', ...TAG_GOLD), { cw: 512, ro: 9 }); sg.position.set(0, .38, .1); g.add(sg);
    return { g };
  }

  // ================================================================ BEAT 5 (14 s, bad): left a closed court door + two eyes, green arrow only to it; the arrow to the windows hits a barrier; cross; "לא לאחרים"
  function beat5(dur) {
    const Wd = mkWorld({}); const S = stage(Wd); Wd.heroes = [S.fr.g, S.bu.g];
    const door = courtDoor(Wd, -1.7, 2.18);
    const eyes = [-.7, -.2].map(x => {
      const e = new THREE.Group(); e.position.set(x, 2.8, -2.7); Wd.add(e);
      board(Wd, .45, .3, [0, 0, 0], '#f6e7c6', false, e);
      const ey = texPlane(.43, .22, drawEye, { cw: 512, ro: 9 }); ey.position.z = .015; e.add(ey);
      return e;
    });
    const wn = windows(Wd, 1.9, 2.45); const br = barrier(Wd);
    const go = new THREE.Group(); Wd.add(go); go.add(arrowR(GREEN, .85, .12));
    const no = new THREE.Group(); Wd.add(no); no.add(arrowR(ORANGE, .7, .12));
    const ck = mark3d(Wd, 'cross', .6), sk = shock(Wd, 0xff7a7a);
    const tA = tag(Wd, 1.7, .38, 'לא לאחרים', ...TAG_BAD);
    Wd.mustSee = [
      { g: door.g, name: 'court door', from: 0, to: 13.9, minW: .07 },
      { g: plated(Wd, 1.5, 1.85, 0.7, 0.35, br.g).plate, name: 'barrier', from: 3.2, to: 13.9, minW: .05 },
      { g: plated(Wd, -0.6, 2.15, 0.8, 0.35, go).plate, name: 'green arrow', from: 1.5, to: 13.9, minW: .04 }];
    Wd.occ = [S.fr.g, S.bu.g]; Wd.center = [.5, 1.8]; Wd.fixed = [door.g, wn.g, br.g, go, ...eyes];
    Wd.fixed.push(...Wd.mustSee.map(m => m.g));   // tags and marks also keep clear of the measured plates
    Wd.on(t => {
      wn.set(.5 + .1 * Math.sin(t * 3));
      eyes.forEach((e, k) => e.scale.setScalar(Math.max(.001, popE(P(.8 + .5 * k, 1.3 + .5 * k, t)) * (1 + .05 * Math.sin(t * 4 + k)))));
      go.position.set(-.45 - .12 * Math.sin(t * 3.5), 2.15, -1.9); go.rotation.z = PI - .12;
      go.scale.setScalar(Math.max(.001, popE(P(.4, 1.0, t))));
      const u = sm(P(1.4, 2.8, t)), back = sm(P(3.1, 3.8, t));
      no.position.set(mix(-.1, .3, u) - .12 * back + .02 * Math.sin(t * 6), TOP + .75, -.4); no.rotation.z = .2;
      no.scale.setScalar(Math.max(.001, popE(P(1.0, 1.5, t))));
      drop(br.g, .95, -.35, 2.3, t);
      const cr = markSet(Wd, ck, [2.6, 2.2, .6], popE(P(3.2, 3.8, t)) * .9, wobble(t, 4.0));
      sk.set([cr.p[0], cr.p[1], cr.p[2] - .2], P(3.2, 3.8, t), 1.4);
      tA.set([2.2, 1.9, .4], popE(P(4.0, 4.7, t)));
      S.fr.f.set(t, { smile: -.6 * sm(P(1.8, 3, t)), talk: 0, surprise: sm(P(3.1, 3.7, t)), look: [1, .3] });
      S.bu.set(BUB, 1);
      S.bu.f.set(t, { smile: -.5 * sm(P(1.8, 3, t)), talk: talkAmt(t, 15), surprise: .6 * sm(P(3.1, 3.7, t)), look: [1, .3] });
    });
    Wd.cam = cover(.3, 2.0, 61, [3.5, 3.5, 3.5, 3.5], 3.3, undefined);
    return Wd;
  }

  // ================================================================ BEAT 6 (14 s): wall digit "1"; a U-turn arrow on the table; the tile turns gold; "פעם אחת" and "תשובה"
  function beat6(dur) {
    const Wd = mkWorld({}); const S = stage(Wd); Wd.heroes = [S.fr.g, S.bu.g];
    const lec = lectern(Wd); const lp = lamp(Wd, lec); const rv = ravPlate(Wd);
    const one = new THREE.Group(); one.position.set(.8, 2.25, -2.6); Wd.add(one);
    one.add(box(.8, .8, .05, DKG));
    const dg = texPlane(.7, .7, mkDraw('1', ...TAG_NEU), { cw: 256, ro: 9 }); dg.position.z = .04; one.add(dg);
    const tile = floorTile(Wd, [.3, TOP, .1]);
    // U-turn lying flat: out to the left along the back lane, half circle, back to the right along the front lane
    const uG = new THREE.Group(); Wd.add(uG); const segs = [];
    const UX = .35, UZ = .55, UR = .6;
    const seg = (x, z, ry) => { const s = box(.2, .07, .13, GREEN); s.position.set(x, TOP + .05, z); s.rotation.y = ry; uG.add(s); segs.push(s); };
    for (let k = 0; k < 4; k++) seg(UX + .72 - .2 * k, UZ - UR, 0);
    for (let k = 1; k < 12; k++) { const a = k / 12 * PI; seg(UX - UR * Math.sin(a), UZ - UR * Math.cos(a), -a); }
    for (let k = 0; k < 4; k++) seg(UX + .12 + .2 * k, UZ + UR, 0);
    const hd = cyl(0, .2, .34, GREEN); hd.rotation.z = -PI / 2; hd.position.set(UX + 1.0, TOP + .1, UZ + UR); uG.add(hd);
    const tA = tag(Wd, 1.4, .38, 'פעם אחת', ...TAG_NEU), tB = tag(Wd, 1.2, .38, 'תשובה', ...TAG_GREEN);
    Wd.mustSee = [
      { g: one, name: 'digit one', from: 1.5, to: 13.9, minW: .04 },
      { g: plated(Wd, -0.3, 2.0, 1.2, 0.4, uG).plate, name: 'U-turn arrow', from: 3.2, to: 13.9, minW: .08 },
      { g: plated(Wd, 1.8, 2.2, 0.9, 0.35, tile.g).plate, name: 'gold tile', from: 0, to: 13.9, minW: .06 }];
    Wd.occ = [S.fr.g, S.bu.g]; Wd.center = [.6, 1.8]; Wd.fixed = [lec.g, tile.g, uG, one];
    Wd.fixed.push(...Wd.mustSee.map(m => m.g));   // tags and marks also keep clear of the measured plates
    Wd.on(t => {
      one.scale.setScalar(Math.max(.001, popE(P(.5, 1.2, t)) * (1 + .06 * Math.sin(t * 4))));
      segs.forEach((s, k) => s.scale.setScalar(Math.max(.001, popE(P(1.0 + .1 * k, 1.4 + .1 * k, t)) * (1 + .1 * Math.sin(t * 5 - k * .6)))));
      hd.scale.setScalar(Math.max(.001, popE(P(2.9, 3.4, t))));
      tile.gold(sm(P(3.0, 4.6, t)), t);
      tA.set([-.9, 2.6, .5], popE(P(1.4, 2.1, t)));
      tB.set([1.6, 2.5, .5], popE(P(3.8, 4.5, t)));
      rv.set([2.8, 2.0, 0], popE(P(.3, 1.0, t)));
      const g = sm(P(3.2, 4.6, t));
      S.fr.f.set(t, { smile: .8 * g, talk: 0, look: [1, -.3] });
      S.bu.set(BUB, 1);
      S.bu.f.set(t, { smile: .7 * g, talk: talkAmt(t, 15), look: [1, -.2] });
    });
    Wd.cam = cover(.5, 1.8, 71, [3.5, 3.5, 3.5, 3.5], undefined, undefined);
    return Wd;
  }

  // ================================================================ ANSWER (20 s): slow crane; heroes smiling; the lectern; the gold tile; no cross
  function answer(dur) {
    const Wd = mkWorld({}); const S = stage(Wd); Wd.heroes = [S.fr.g, S.bu.g];
    const lec = lectern(Wd); const lp = lamp(Wd, lec); const rv = ravPlate(Wd); const tile = floorTile(Wd, [.5, TOP, .55]);
    Wd.mustSee = [];
    Wd.occ = [S.fr.g, S.bu.g]; Wd.center = [0, 1.6]; Wd.ansD = 6.4; Wd.fixed = [lec.g, tile.g];
    Wd.on(t => {
      tile.gold(1, t); tile.g.rotation.y = .1 * Math.sin(t * 1.4);
      rv.set([2.0, 2.6, 0], 1);
      S.fr.f.set(t, { smile: .9, talk: 0, look: [1, 0] });
      S.bu.set(BUB, 1);
      S.bu.f.set(t, { smile: .8, talk: 0, look: [1, 0] });
    });
    Wd.camAns = cuts([[20, HH(crane([0, 1.6, -1.0], { dur: 20, dist0: 5.2, dist1: 4.8, h0: 1.0, h1: 2.2, a0: 6, a1: -6, fov0: 44, fov1: 42, ease: 'out' }), 25)]]);
    return Wd;
  }

  return { hook, scenes: [beat1, beat2, beat3, beat4, beat5, beat6], answer };
};

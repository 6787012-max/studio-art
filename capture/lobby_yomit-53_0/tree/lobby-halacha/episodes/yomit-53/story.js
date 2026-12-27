// yomit-53 story (27/12/2026): food under the bus seats. Storyboard A in storyboards_v54.md. Built from yomit-51 (suitcase hero, wall plates, flat bus and seat, check taken from the judged group).
// NO people: flat wall icons only (bus cut-away with empty windows and empty seats, empty bed, moon). Heroes on the floor: a low wide blue SUITCASE (left) and a low wide orange LUNCH BOX (right). Function of local time only.
// All wall items sit at fixed places (camera almost frontal): the heroes flank a central diagram, so nothing is re-ordered at run time.


window.STORY = function (K) {
  const { THREE, box, cyl, mkWorld, cuts, pullOut, pushIn, orbitShot, crane, handheld, punch, face, talkAmt,
          mark3d, popE, ease, prog, clamp, lerp, texPlane, fitText, FONT } = K;
  const HH = (c, sd) => handheld(c, .03, sd);
  const sm = ease.sm, P = (a, b, t) => prog(t, a, b), PI = Math.PI;
  const FB = { talk: 0, smile: .6, look: [0, 0], surprise: 0, open: 1 };
  const F = (f, t, o) => f.set(t, Object.assign({}, FB, o));
  const V = (fn, tg, dur, d, h, a, f, sd, pn) => {
    let c = fn(tg, { dur, dist0: d[0], dist1: d[1], h0: h[0], h1: h[1], a0: a[0], a1: a[1], fov0: f[0], fov1: f[1] });
    if (pn) c = punch(c, pn);
    return HH(c, sd);
  };
  // ---------------------------------------------------------------- frame fit (copied from yomit-44): labels and marks are slid along the camera ray into the safe frame
  const FX = .80, FYL = -.33, FYH = .655;
  const _v = new THREE.Vector3(), _q = new THREE.Quaternion(), _b = new THREE.Box3();
  function objRect(cam, o) {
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
    for (const hg of [.16, .11, .06]) {
      const rects = [...slotR, ...heroG(hg), ...propR];
      for (const f of hg > .12 ? [1, .85, .72, .6, .5] : [1, .85, .72]) {   // when the crowded frame has no free spot, the item shrinks a little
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

  // a free tag / plaque keeps its home on the wall, but every frame it is slid into the safe frame and away from heroes and props
  const fitTag = (Wd, g, w, h, home, k) => {
    g.visible = k > .01; if (!g.visible || !Wd.camObj) return;
    g.visible = false; const r = placeFit(Wd, home, w, h, k, .6, .4, 0, 0); g.visible = true;   // hidden while fitting, so it never avoids itself
    g.position.set(r.p[0], r.p[1], r.p[2]); g.scale.setScalar(r.s); g.quaternion.copy(Wd.camObj.quaternion);
  };

  // ---------------------------------------------------------------- small helpers
  const WZ = -2.285;                       // wall plates sit 0.015 in front of the wall face (-2.3)
  const WALLC = 0xeed9b5, CLR_FLOOR = 0xa9784a;
  const L = (a, b, k) => a + (b - a) * k;
  const mkG = (par, p) => { const g = new THREE.Group(); g.position.set(p[0], p[1], p[2]); par.add(g); return g; };
  const bx = (par, w, h, d, col, p) => { const m = box(w, h, d, col); m.position.set(p[0], p[1], p[2]); par.add(m); return m; };
  const face2 = (par, w, h, col, p) => { const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshBasicMaterial({ color: col, side: THREE.DoubleSide })); m.position.set(p[0], p[1], p[2]); par.add(m); return m; };
  const disc = (par, r, col, p) => {
    const m = new THREE.Mesh(new THREE.CircleGeometry(r, 28), new THREE.MeshBasicMaterial({ color: col, side: THREE.DoubleSide }));
    m.position.set(p[0], p[1], p[2]); par.add(m); return m;
  };
  const lerpC = (a, b, k) => new THREE.Color(a).lerp(new THREE.Color(b), Math.max(0, Math.min(1, k)));
  const word = (par, w, h, txt, col, p) => {                      // one word per plane
    const m = texPlane(w, h, (c, W2, H) => {
      c.direction = 'rtl'; c.textAlign = 'center'; c.textBaseline = 'middle';
      const f = fitText(c, txt, { maxW: W2 * .9, maxLines: 1, max: H * .8, min: H * .2, lh: 1.1 });
      c.font = `700 ${f.size}px ${FONT}`; c.fillStyle = col; c.fillText(f.lines[0] || '', W2 / 2, H * .54);
    }, { cw: 512 });
    m.position.set(p[0], p[1], p[2]); par.add(m); return m;
  };
  // the SUITCASE: a low wide blue box standing on the counter (about 1.5 wide, .7 high); the face on its front; a thin flat handle strip and two flat straps on the front; no wheels, no legs
  function suitcase(Wd, pos, sc, seed) {
    const g = mkG(Wd, pos); g.scale.setScalar(sc);
    const BODY = 0x3f78c8, TRIM = 0x2c5aa0, STRAP = 0x244a80, GOLD = 0xe0b34a;
    bx(g, 1.5, .7, .5, BODY, [0, .35, 0]);
    bx(g, 1.54, .05, .54, TRIM, [0, .725, 0]);
    bx(g, 1.54, .05, .54, TRIM, [0, .025, 0]);
    [-1, 1].forEach(sd => {
      bx(g, .1, .7, .012, STRAP, [sd * .55, .35, .256]);
      bx(g, .13, .07, .016, GOLD, [sd * .55, .22, .264]);
      [0, 1].forEach(j => bx(g, .09, .09, .56, GOLD, [sd * .73, j ? .68 : .04, 0]));
    });
    bx(g, .56, .07, .02, STRAP, [0, .63, .26]);
    [-.22, .22].forEach(x => bx(g, .07, .15, .09, 0x2a2a34, [x, .82, 0]));          // carry handle: an open loop, two posts and a grip
    bx(g, .56, .065, .11, 0x2a2a34, [0, .915, 0]);
    [-.55, .55].forEach(x => { bx(g, .17, .11, .02, GOLD, [x, .5, .268]); bx(g, .07, .045, .024, 0x3a2a14, [x, .5, .272]); });   // buckles
    const f = face(Wd, { w: .42, parent: g, pos: [0, .34, .262], seed });
    return { g, f };
  }

  // ---------------------------------------------------------------- the lunch box: low wide orange box, flat closed clasp plate on the front above the face; nothing on top
  function lunchbox(Wd, pos, sc, seed) {
    const g = mkG(Wd, pos); g.scale.setScalar(sc);
    const BODY = 0xf08a24, TRIM = 0xb85f12;
    bx(g, 1.4, .8, .5, BODY, [0, .4, 0]);
    bx(g, 1.47, .045, .545, TRIM, [0, .825, 0]);
    bx(g, 1.44, .05, .54, TRIM, [0, .025, 0]);
    bx(g, 1.46, .17, .53, 0xffbe5c, [0, .725, 0]);                              // the lid
    bx(g, 1.47, .04, .54, 0x4a3320, [0, .63, 0]);                               // the seam between lid and box
    bx(g, .24, .12, .03, 0xc9ccd4, [0, .65, .282]);                             // the catch, over the seam
    bx(g, .11, .045, .036, 0x50535c, [0, .63, .286]);
    const f = face(Wd, { w: .46, parent: g, pos: [0, .38, .262], seed });
    [-.47, .47].forEach(x => disc(g, .17, 0xfff6e0, [x, .34, .258]));
    breadIcon(g, [-.47, .34, .262], 1.15); appleIcon(g, [.47, .32, .262], 1.05);
    return { g, f };
  }

  // ---------------------------------------------------------------- the room: wall, floor, the two heroes standing on the floor
  function room(Wd, o) {
    o = o || {}; const fy = o.fy || 0, hx = o.hx || 2.38;
    Wd.on((t, cam) => { Wd.camObj = cam; Wd.slots = []; }); Wd.fixed = [];
    const back = box(18, 7, .2, WALLC); back.position.set(0, 2.8, -2.4); Wd.add(back); Wd.wallMat = back.material;
    const floor = box(18, .1, 10, CLR_FLOOR); floor.position.set(0, fy - .05, -1.2); Wd.add(floor);
    const sc = suitcase(Wd, [-hx, fy, -1.25], .84, 33);
    const lb = lunchbox(Wd, [hx, fy, -1.25], .86, 31);
    Wd.heroes = [sc.g, lb.g];
    return { sc, lb };
  }
  const eyes = (Y, t, a, b) => { F(Y.lb.f, t, a); F(Y.sc.f, t, b); };
  const sway = (Y, t, k) => { k = k === undefined ? 1 : k; Y.lb.g.rotation.y = .04 * k * Math.sin(t * 1.4); Y.sc.g.rotation.y = .04 * k * Math.sin(t * 1.5 + 1); };
  const talk = (t, a, b, k, sd) => t > a && t < b ? k * talkAmt(t, sd) : 0;

  // ---------------------------------------------------------------- flat shapes
  const INK = 0x4a3320, PAPER = 0xf2e6c8, C_OR = 0xf08a24, C_GOLDD = 0xe0a81c, C_HOLD = 0x2f5f9a, C_DIM = 0x8d929c, C_WARM = 0xffe99a, C_GLOW = 0x9fe0a4;
  const shape = (par, draw, col, z) => {
    const s = new THREE.Shape(); draw(s);
    const m = new THREE.Mesh(new THREE.ShapeGeometry(s, 16), new THREE.MeshBasicMaterial({ color: col, side: THREE.DoubleSide }));
    m.position.z = z; par.add(m); return m;
  };
  const rr = (par, w, h, r, col, p) => {
    const m = shape(par, q => { const x = -w / 2, y = -h / 2;
      q.moveTo(x + r, y); q.lineTo(-x - r, y); q.quadraticCurveTo(-x, y, -x, y + r); q.lineTo(-x, -y - r); q.quadraticCurveTo(-x, -y, -x - r, -y);
      q.lineTo(x + r, -y); q.quadraticCurveTo(x, -y, x, -y - r); q.lineTo(x, y + r); q.quadraticCurveTo(x, y, x + r, y); }, col, p[2]);
    m.position.set(p[0], p[1], p[2]); return m;
  };
  const measure = (par, w, h) => {                 // invisible measuring plane of exactly the drawn size (first child of a mustSee group)
    const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshBasicMaterial({ visible: false })); par.add(m); return m;
  };
  const wallG = (Wd, name, x, y, free) => { const g = mkG(Wd, [x, y, WZ]); g.userData.box = name; if (!free) Wd.fixed.push(g); return g; };   // diagrams are fixed props that the tags avoid
  const grow = (g, k, s) => { g.visible = k > .01; g.scale.setScalar(Math.max(.001, k * (s || 1))); };

  // flat food shapes: a bread slice and an apple slice
  const breadIcon = (par, p, k) => {
    const g = mkG(par, p); g.scale.set(k, k, 1);
    const one = (c, q2, z) => { const m = shape(g, q => { q.moveTo(-.1, -.09); q.lineTo(.1, -.09); q.lineTo(.1, .03); q.quadraticCurveTo(.15, .1, .04, .1); q.quadraticCurveTo(0, .08, -.04, .1); q.quadraticCurveTo(-.15, .1, -.1, .03); q.lineTo(-.1, -.09); }, c, z); m.scale.set(q2, q2, 1); };
    one(0xa06428, 1, .001); one(0xf5d796, .8, .003); return g;
  };
  const appleIcon = (par, p, k) => {
    const g = mkG(par, p); g.scale.set(k, k, 1);
    const body = (c, q2, z) => { const m = shape(g, q => { q.moveTo(0, .06); q.bezierCurveTo(.05, .11, .15, .08, .135, -.015); q.bezierCurveTo(.125, -.1, .05, -.135, 0, -.105);
      q.bezierCurveTo(-.05, -.135, -.125, -.1, -.135, -.015); q.bezierCurveTo(-.15, .08, -.05, .11, 0, .06); }, c, z); m.scale.set(q2, q2, 1); };
    body(0x7a1414, 1.1, .001); body(0xd62828, 1, .003);
    face2(g, .022, .085, 0x5a3a14, [.004, .095, .006]).rotation.z = -.2;                                             // stem
    shape(g, q => { q.moveTo(.012, .1); q.quadraticCurveTo(.05, .17, .115, .13); q.quadraticCurveTo(.07, .08, .012, .1); }, 0x2f8f3a, .008);   // leaf
    return g;
  };
  // the LUNCH-BOX icon (.6 x .36), lid hinged at the back edge, food behind it
  function boxIcon(par, p) {
    const g = mkG(par, p); measure(g, .6, .37);
    const glow = rr(g, .72, .47, .12, 0xffd54a, [0, 0, .001]); glow.visible = false;
    rr(g, .6, .28, .06, INK, [0, -.045, .004]); rr(g, .55, .24, .05, C_OR, [0, -.045, .008]);
    rr(g, .6, .03, .01, INK, [0, .09, .012]);                                   // seam
    const lid = mkG(g, [-.29, .095, .02]);                                      // pivot = the hinge at the left end of the box's top edge
    rr(lid, .6, .1, .035, INK, [.29, .048, 0]); rr(lid, .55, .065, .025, 0xffbe5c, [.29, .048, .004]);
    disc(g, .032, 0x6c6f78, [-.29, .095, .03]);
    const clasp = face2(g, .11, .08, 0xc9ccd4, [0, .095, .032]);
    const food = mkG(g, [0, -.045, .012]); food.visible = false;
    breadIcon(food, [-.13, .015, .001], 1); appleIcon(food, [.14, 0, .001], .95);
    const front = mkG(g, [0, -.06, .012]); breadIcon(front, [-.14, 0, 0], .72); appleIcon(front, [.14, -.008, 0], .68);   // the picture on the front
    return { g, set(open, lit, t) {
      lid.rotation.z = .46 * open; clasp.visible = open < .05; front.visible = open < .05; food.visible = open > .05;
      glow.visible = lit > .05; glow.scale.setScalar(.95 + .05 * lit + .03 * Math.sin(t * 5)); } };
  }
  // the SEAT: an empty L-shaped bench seen from the side
  function makeSeat(par, p, s, col) {
    const g = mkG(par, p); g.scale.set(s, s, 1);
    const L1 = (c, z, k) => shape(g, q => { q.moveTo(-.34 - k, -.06 + k); q.lineTo(.16 - k, -.06 + k); q.lineTo(.16 - k, .44 + k); q.lineTo(.34 + k, .44 + k); q.lineTo(.34 + k, -.24 - k); q.lineTo(-.34 - k, -.24 - k); q.lineTo(-.34 - k, -.06 + k); }, c, z);
    L1(INK, .004, .035); const main = L1(col || 0x3f78c8, .008, 0);
    face2(g, .34, .07, INK, [0, .13, .014]); face2(g, .05, .2, INK, [-.14, .03, .012]);   // armrest
    [-.24, .24].forEach(x => face2(g, .09, .2, INK, [x, -.35, .01]));
    face2(g, .72, .06, INK, [0, -.46, .012]);
    return { g, main };
  }
  // the BUS cut-away (2.8 x 1.5): empty windows, three empty seats, a floor line, a separate hold with a light inside; a sliding door for the hold
  function makeBus(par, p) {
    const g = mkG(par, p); measure(g, 2.8, 1.5);
    rr(g, 2.8, 1.32, .14, INK, [0, .05, .002]); rr(g, 2.72, 1.24, .11, 0x2f9e57, [0, .05, .004]);
    face2(g, 2.58, .76, 0xfff1d6, [0, .24, .006]);
    const wins = [-1.0, -.5, 0, .5, 1.0];
    wins.forEach(x => { face2(g, .38, .25, INK, [x, .5, .008]); face2(g, .33, .2, 0xbfe3f2, [x, .5, .01]); });
    [-.75, 0, .75].forEach(x => makeSeat(g, [x, .14, .012], .52));
    face2(g, 2.72, .075, INK, [0, -.11, .02]);
    face2(g, 1.76, .5, C_HOLD, [0, -.39, .022]);
    const hold = mkG(g, [0, -.39, 0]); measure(hold, 1.76, .5).position.z = .03;
    const inside = face2(hold, 1.64, .4, C_WARM, [0, 0, .024]);
    const door = mkG(hold, [0, .2, .12]);
    const trap = (w0, w1, h, col, z, y0) => shape(door, q => { q.moveTo(-w0 / 2, y0); q.lineTo(w0 / 2, y0); q.lineTo(w1 / 2, h); q.lineTo(-w1 / 2, h); q.lineTo(-w0 / 2, y0); }, col, z);
    trap(1.74, 1.94, .22, INK, 0, -.005); const leaf = trap(1.66, 1.84, .2, 0x7b8088, .003, .008); face2(door, .34, .045, INK, [0, .155, .006]);
    door.visible = false;
    const wheels = [-1.14, 1.14].map(x => { const w = mkG(g, [x, -.56, .06]); disc(w, .19, 0x26262c, [0, 0, 0]); disc(w, .08, 0xc9ccd4, [0, 0, .004]); face2(w, .3, .035, 0xc9ccd4, [0, 0, .008]); face2(w, .035, .3, 0xc9ccd4, [0, 0, .008]); return w; });
    return { g, hold, inside, wins,
      drive(t, k) { wheels.forEach(w => w.rotation.z = t * 3 * k); g.rotation.z = .012 * k * Math.sin(t * 5); },
      hatch(k) { door.visible = true; const v = lerp(1, -2, k); door.scale.y = Math.abs(v) < .02 ? .02 : v; },
      glow(k, col, t) { inside.material.color.copy(lerpC(C_WARM, col, k * (.75 + .25 * Math.sin(t * 4)))); leaf.material.color.copy(lerpC(0x7b8088, col, k * .7 * (.75 + .25 * Math.sin(t * 4)))); } };
  }
  // the BED (2.3 x .9): empty, a low mattress, a pillow block at the head, two short legs, a plain flat blanket
  function makeBed(par, p, s) {
    const g = mkG(par, p); g.scale.set(s, s, 1); measure(g, 2.35, .92);
    face2(g, .12, .86, INK, [1.11, .02, .004]); face2(g, .11, .56, INK, [-1.11, -.13, .004]);
    rr(g, 2.16, .26, .1, 0x6f8fc4, [0, -.02, .008]); rr(g, .46, .2, .09, 0xffffff, [.78, .18, .012]);
    face2(g, 2.3, .12, INK, [0, -.2, .016]);
    [-1.0, 1.0].forEach(x => face2(g, .12, .22, INK, [x, -.35, .016]));
    return g;
  }
  // a flat mist: wavy streaks only
  function makeMist(Wd, x, y, s) {
    const g = mkG(Wd, [x, y, WZ + .12]);
    const ms = [0, 1, 2].map(i => { const m = shape(g, q => { q.moveTo(-.4, 0); q.bezierCurveTo(-.2, .1, -.05, -.06, .15, .03); q.bezierCurveTo(.28, .08, .34, .02, .4, .03);
      q.lineTo(.4, -.04); q.bezierCurveTo(.3, -.04, .24, .01, .13, -.04); q.bezierCurveTo(-.06, -.13, -.2, .03, -.4, -.07); q.lineTo(-.4, 0); }, 0x9a86b8, i * .002);
      m.material.transparent = true; m.material.opacity = .45; m.position.set((i - 1) * .1, (i - 1) * .14, i * .002); return m; });
    return { g, set(a, t) { g.visible = a > .02; g.scale.set(s, s, 1); ms.forEach((m, i) => { m.material.opacity = .45 * a; m.position.x = (i - 1) * .1 + .06 * Math.sin(t * 2 + i * 2); }); } };
  }
  // a tag / plaque: one plate per word, first word on the right
  function plaque(Wd, name, x, y, words, col, o) {
    o = o || {}; const par = o.par, g = par ? mkG(par, [x, y, .03]) : wallG(Wd, name, x, y, true);
    const gap = .04, W = words.reduce((a, w) => a + w[1], 0) + gap * (words.length - 1);
    measure(g, W + .08, .5);
    face2(g, W + .08, .5, INK, [0, 0, .004]);
    let edge = W / 2; const pns = [];
    words.forEach((w, i) => { const cx = edge - w[1] / 2; edge -= w[1] + gap;
      pns.push(face2(g, w[1], .42, col, [cx, 0, .008])); word(g, w[1] * .94, .34, w[0], '#ffffff', [cx, 0, .016 + i * .001]); });
    return { g, set(k, t, lit) { if (par) grow(g, k); else fitTag(Wd, g, W + .08, .5, [x, y, WZ], k); pns.forEach(p => p.material.color.copy(lerpC(col, C_GOLDD, (lit || 0) * (.6 + .4 * Math.abs(Math.sin(t * 3.5)))))); } };
  }
  // a check: its place is taken from the group of the thing it judges
  function check(Wd) { const m = mark3d(Wd, 'check', .45); m.g.traverse(o => { o.castShadow = false; }); return m; }
  const judge = (Wd, mk, grp, dx, dy, k, t) => {
    if (k <= .01) { mk.set([0, 1.5, -1.2], 0, 0); return; }
    grp.updateWorldMatrix(true, false); const v = grp.localToWorld(new THREE.Vector3(dx, dy, .12));
    mk.set([v.x, v.y, v.z], k * .5, .03 * Math.sin(t * 3));
    const r = Wd.camObj && objRect(Wd.camObj, mk.g); if (r) Wd.slots.push(r);
  };

  // ---------------------------------------------------------------- camera: almost frontal, four shots summing to the beat
  const TY = .85;
  const cam = (s0, D) => cuts([
    [D[0], V(orbitShot, [0, TY, -1.4], D[0], [5.35, 5.3], [.35, .35], [-3, 2], [42, 42], s0)],
    [D[1], V(pushIn, [.04, TY, -1.5], D[1], [5.32, 5.22], [.35, .33], [2, -1.5], [42, 41.5], s0 + 1)],
    [D[2], V(orbitShot, [-.04, TY, -1.4], D[2], [5.3, 5.25], [.33, .37], [-2, 3], [41.5, 41.5], s0 + 2)],
    [D[3], V(pullOut, [0, TY, -1.4], D[3], [5.25, 5.35], [.37, .35], [2, -2], [41.5, 42], s0 + 3)]]);
  const finish = (Wd, seed, D) => { Wd.occ = []; Wd.center = [0, .8]; Wd.cam = cam(seed, D || [4, 4, 3.5, 2.5]); return Wd; };
  const must = (o, name, from, to, minW) => ({ g: o.g, name, from, to, minW });
  const pop = (t, a) => popE(P(a, a + .7, t));
  const BY = .9;                                    // bus centre height

  // ================================================================ HOOK 0-14: close-up on the lunch box, pull out to both heroes and the bus cut-away; the box in the hold glows; "?"
  function hook(dur) {
    const Wd = mkWorld({}); const Y = room(Wd);
    const bus = wallG(Wd, 'plaque bus', 0, BY), b = makeBus(bus, [0, 0, .002]);
    const ic = boxIcon(b.g, [0, -.39, .035]);
    const q = wallG(Wd, 'tag q', 2.45, 1.75, true); measure(q, .66, .62);
    rr(q, .66, .62, .2, 0x2f6ad0, [0, 0, .004]); rr(q, .58, .54, .17, 0xffffff, [0, 0, .008]); word(q, .5, .46, '?', '#2b2b2b', [0, 0, .016]);
    Wd.on(t => {
      grow(bus, pop(t, 2.8)); b.drive(t, .5); ic.set(0, sm(P(4.0, 4.6, t)), t);
      fitTag(Wd, q, .66, .62, [2.45, 1.68, WZ], pop(t, 4.5) * (1 + .06 * Math.sin(t * 4)));
      sway(Y, t);
      eyes(Y, t, { smile: -.2, look: [t < 5 ? -.3 : -.8, .3], talk: talk(t, 1, 9, .65, 61) }, { smile: -.3, look: [.8, .3], talk: talk(t, 9, 14, .65, 62) });
    });
    Wd.occ = []; Wd.center = [0, .8]; Wd.noQ = true;
    Wd.mustSee = [{ g: q, name: 'hook-q', from: 5.5, to: 14, minW: .05 }, { g: b.g, name: 'hook-bus', from: 4.0, to: 14, minW: .28 }];
    Wd.cam = cuts([
      [2.6, V(pullOut, [2.38, .5, -1.25], 2.6, [2.0, 2.7], [.1, .2], [-6, 2], [36, 38], 41)],
      [3.9, V(orbitShot, [0, TY - .25, -1.4], 3.9, [5.45, 5.3], [.3, .35], [-3, 2], [42, 42], 42)],
      [3.7, V(pushIn, [0, TY - .25, -1.45], 3.7, [5.3, 5.15], [.35, .3], [2, -2], [42, 41.5], 43)],
      [3.8, V(pullOut, [0, TY - .25, -1.4], 3.8, [5.2, 5.45], [.35, .35], [-2, 2], [41.5, 42], 44)]]);
    return Wd;
  }

  // ================================================================ BEAT 1 (14): the bus drives, the moon rises in a window, "sleep" lights over the seats, the box pulses in the hold
  function s1(dur) {
    const Wd = mkWorld({}); const Y = room(Wd);
    const bus = wallG(Wd, 'plaque bus', 0, BY), b = makeBus(bus, [0, 0, .002]);
    const ic = boxIcon(b.g, [0, -.39, .035]);
    const moon = shape(b.g, q => { q.moveTo(0, .09); q.absarc(0, 0, .09, Math.PI / 2, Math.PI * 1.5, false); q.quadraticCurveTo(-.08, 0, 0, .09); }, C_GOLDD, .016);
    const pl = plaque(Wd, 'plaque sleep', 0, 1.95, [['שינה', .8]], 0x5a4a8a);
    const tg = plaque(Wd, 'tag hold', -2.38, 1.6, [['תא', .42], ['המטען', .76]], C_HOLD);
    Wd.on(t => {
      grow(bus, pop(t, .4), .94); b.drive(t, sm(P(1.0, 2.0, t)));
      const u = sm(P(1.6, 4.6, t)); moon.position.set(b.wins[3] + .04, .41 + .1 * u + .006 * Math.sin(t * 2), .016); moon.visible = t > 1.6;
      pl.set(pop(t, 2.2), t, sm(P(3.0, 3.8, t)));
      ic.set(0, sm(P(4.0, 4.6, t)), t); ic.g.scale.setScalar(1 + .06 * Math.sin(t * 4));
      tg.set(pop(t, 4.4), t, .3);
      sway(Y, t);
      eyes(Y, t, { smile: -.1, look: [-.5, .5], talk: talk(t, 1.5, 8, .6, 101) }, { smile: -.1, look: [.6, .5], talk: talk(t, 8.5, 13, .55, 102) });
    });
    Wd.mustSee = [must(b, 's1-bus', 1.3, 14, .30), must(ic, 's1-box-in-hold', 4.5, 14, .06)];
    return finish(Wd, 110);
  }

  // ================================================================ BEAT 2 (14): the empty bed, the box under it; a grey-violet mist settles on the box
  function s2(dur) {
    const Wd = mkWorld({}); const Y = room(Wd);
    const bed = wallG(Wd, 'plaque bedicon', 0, 1.06), bd = makeBed(bed, [0, 0, .002], 1.15);
    const ic = boxIcon(bd, [0, -.37, .03]); ic.g.scale.set(.86, .86, 1);
    const pl = plaque(Wd, 'plaque bed', 0, 1.93, [['מיטה', .84]], 0x2f5f9a);
    const tg = plaque(Wd, 'tag under', -2.32, 1.6, [['תחת', .54], ['המיטה', .76]], 0x6a4a8a);
    const mist = makeMist(Wd, 0, 1.3, 1.1);
    Wd.on(t => {
      grow(bed, pop(t, .4)); ic.set(0, 0, t);
      pl.set(pop(t, 1.4), t, sm(P(2.2, 3.0, t)));
      const u = sm(P(2.4, 5.8, t)); mist.g.position.y = lerp(1.5, .66, u) + .02 * Math.sin(t * 2.4); mist.set(sm(P(2.4, 3.2, t)), t);
      tg.set(pop(t, 3.2), t, .3);
      sway(Y, t, .7);
      eyes(Y, t, { smile: -.6, look: [-.6, .4], talk: talk(t, 1.5, 8, .6, 121) }, { smile: -.4, look: [.6, .4], talk: talk(t, 8.5, 13, .55, 122) });
    });
    Wd.mustSee = [{ g: bd, name: 's2-bed', from: 1.3, to: 14, minW: .24 }, must(ic, 's2-box-under-bed', 1.3, 14, .05)];
    return finish(Wd, 120);
  }

  // ================================================================ BEAT 3 (14): two opinions, same size, side by side (first on the right); no check, no cross
  function s3(dur) {
    const Wd = mkWorld({}); const Y = room(Wd);
    const panel = (name, x, col) => {
      const g = wallG(Wd, name, x, 1.21); measure(g, 1.52, 1.96);
      const bdr = face2(g, 1.52, 1.96, INK, [0, 0, .004]); face2(g, 1.42, 1.86, PAPER, [0, 0, .008]);
      makeBed(g, [0, .23, .012], .42);
      return { g, lit(k, t) { bdr.material.color.copy(lerpC(INK, col, k * (.7 + .3 * Math.abs(Math.sin(t * 3.5))))); } };
    };
    const R = panel('plaque gra', .83, C_GOLDD), Lf = panel('plaque shvut', -.83, C_GOLDD);
    const h1 = plaque(Wd, '', 0, .66, [['הגר״א', .92]], 0x7a4a1a, { par: R.g });
    const h2 = plaque(Wd, '', 0, .66, [['שבות', .62], ['יעקב', .62]], 0x7a4a1a, { par: Lf.g });
    const r1 = plaque(Wd, '', 0, -.27, [['אין', .42], ['לאוכלם', .84]], 0x2f5f9a, { par: R.g });
    const l1 = plaque(Wd, '', 0, -.2, [['בדיעבד', .92]], 0x2f5f9a, { par: Lf.g });
    const l2 = plaque(Wd, '', 0, -.7, [['אין', .46], ['איסור', .72]], 0x2f5f9a, { par: Lf.g });
    Wd.on(t => {
      grow(R.g, pop(t, .3)); grow(Lf.g, pop(t, .3));
      h1.set(pop(t, .9), t); h2.set(pop(t, .9), t);
      const a = sm(P(2.2, 2.8, t)) * (1 - sm(P(7.2, 7.8, t))), c = sm(P(7.6, 8.2, t));
      R.lit(a, t); Lf.lit(c, t);
      r1.set(pop(t, 2.2), t); l1.set(pop(t, 3.6), t); l2.set(pop(t, 4.3), t);
      sway(Y, t, .7);
      eyes(Y, t, { smile: .1, look: [-.7, .4], talk: talk(t, 2, 7, .6, 131) }, { smile: .1, look: [.7, .4], talk: talk(t, 7.6, 13, .55, 132) });
    });
    Wd.mustSee = [must(R, 's3-gra', 1.2, 14, .14), must(Lf, 's3-shvut-yaakov', 1.2, 14, .14)];
    return finish(Wd, 130);
  }

  // ================================================================ BEAT 4 (16, good): bed (right) is not equal to the bus seat (left); the mist fades before it reaches the seat
  function s4(dur) {
    const Wd = mkWorld({}); const Y = room(Wd);
    const bed = wallG(Wd, 'plaque bedicon', .95, 1.0), bd = makeBed(bed, [0, 0, .002], .52);
    const st = wallG(Wd, 'plaque seaticon', -.95, .93); measure(st, 1.22, 1.36);
    const seat = makeSeat(st, [0, 0, .004], 1.35);
    const p1 = plaque(Wd, 'plaque bed', .95, 1.93, [['מיטה', .84]], 0x2f5f9a);
    const p2 = plaque(Wd, 'plaque seat', -.95, 1.93, [['מושב', .84]], 0x2f7a46);
    const ne = wallG(Wd, 'tag neq', 0, 1.1);
    face2(ne, .46, .09, INK, [0, .11, .004]); face2(ne, .46, .09, INK, [0, -.11, .004]);
    const sl = face2(ne, .09, .6, 0xb5302a, [0, 0, .008]); sl.rotation.z = -.45;
    const tg = plaque(Wd, 'tag notbed', -2.38, 1.93, [['אינו', .5], ['מיטה', .66]], 0x2f7a46);
    const mist = makeMist(Wd, .95, 1.42, .9);
    const CK = check(Wd);
    Wd.on(t => {
      grow(bed, pop(t, .4)); grow(st, pop(t, .9));
      judge(Wd, CK, st, -.92, .37, popE(P(3.8, 4.5, t)), t);
      p1.set(pop(t, 1.0), t); p2.set(pop(t, 1.5), t, sm(P(3.2, 4.0, t)));
      const d = sm(P(2.0, 2.8, t)); grow(ne, popE(P(2.0, 2.6, t)), 1 + .06 * Math.sin(t * 3)); ne.position.y = 1.1 + .6 * (1 - d);
      const u = sm(P(3.0, 7.0, t)); mist.g.position.x = lerp(.95, .15, u); mist.set(sm(P(1.6, 2.4, t)) * (1 - sm(P(5.0, 7.0, t))), t);
      seat.main.material.color.copy(lerpC(0x3f78c8, 0xf6a93a, sm(P(3.6, 4.6, t)) * (.8 + .2 * Math.sin(t * 3))));
      tg.set(pop(t, 4.6), t, .3);
      sway(Y, t, .7);
      eyes(Y, t, { smile: .9, look: [-.6, .4], talk: talk(t, 5, 12, .6, 141) }, { smile: .9, look: [.6, .4], talk: talk(t, 1.5, 5, .55, 142) });
    });
    Wd.mustSee = [must({ g: st }, 's4-seat', 1.8, 16, .14), { g: bd, name: 's4-bed', from: 1.3, to: 16, minW: .14 }];
    return finish(Wd, 140, [5, 4.5, 3.5, 3]);
  }

  // ================================================================ BEAT 5 (14, good): the box slides out of the hold, clean and gold; its lid opens and food shines
  function s5(dur) {
    const Wd = mkWorld({}); const Y = room(Wd);
    const bus = wallG(Wd, 'plaque bus', -.6, 1.0), b = makeBus(bus, [0, 0, .002]);
    const pl = plaque(Wd, 'plaque sleep', -.6, 1.93, [['שינה', .8]], 0x5a4a8a);
    const out = wallG(Wd, 'plaque box', 0, 0), ic = boxIcon(out, [0, 0, .002]);
    const tg = plaque(Wd, 'tag noissur', -2.38, 1.93, [['אין', .46], ['איסור', .72]], 0x2f7a46);
    const CK = check(Wd);
    const path = mkG(Wd, [0, 1.0 - .39 * .7, WZ + .12]); [-.22, -.02, .18, .38].forEach(x => { disc(path, .066, INK, [x, 0, 0]); disc(path, .043, 0xffffff, [x, 0, .003]); });
    Wd.on(t => {
      grow(bus, pop(t, .3), .7); b.drive(t, .25); pl.set(pop(t, .9), t, .6);
      const u = sm(P(1.6, 3.0, t)), v = sm(P(3.0, 4.2, t)), hy = 1.0 - .39 * .7;
      b.hatch(0);
      out.visible = t > .9; out.position.set(lerp(lerp(-.6, .72, u), 1.12, v), lerp(hy, 1.0, v) + .012 * Math.sin(t * 3) * v, WZ + .14); out.scale.setScalar(lerp(.7, 2.0, v));
      path.visible = t > 1.2; path.children.forEach((d, i) => d.scale.setScalar(1 + .22 * Math.max(0, Math.sin(t * 6 - i))));
      judge(Wd, CK, out, -.2, .52, popE(P(3.8, 4.5, t)), t);
      ic.set(sm(P(4.2, 5.2, t)), sm(P(2.6, 3.4, t)), t);
      tg.set(pop(t, 4.4), t, .3);
      const hop = Math.abs(Math.sin(t * 4)) * .1 * (t > 4.6 && t < 8 ? 1 : 0); Y.lb.g.position.y = hop;
      sway(Y, t, .7);
      eyes(Y, t, { smile: 1, look: [-.7, .4], talk: talk(t, 4.6, 11, .6, 151) }, { smile: .9, look: [.7, .4], talk: talk(t, 1.5, 4.5, .55, 152) });
    });
    Wd.mustSee = [{ g: ic.g, name: 's5-box', from: 4.5, to: 14, minW: .14 }];
    return finish(Wd, 150);
  }

  // ================================================================ BEAT 6 (14, good): the box slides in along a short dotted path; the door closes; the hold glows green
  function s6(dur) {
    const Wd = mkWorld({}); const Y = room(Wd);
    const bus = wallG(Wd, 'plaque bus', .1, BY), b = makeBus(bus, [0, 0, .002]);
    const dots = [1.28, 1.12, .96, .8].map(x => { const d = mkG(b.g, [x, -.39, .2]); disc(d, .066, INK, [0, 0, 0]); disc(d, .043, 0xffffff, [0, 0, .003]); return d; });
    const ic = boxIcon(b.hold, [0, 0, .035]);
    const tg = plaque(Wd, 'tag lechat', 2.4, 1.96, [['אף', .4], ['לכתחילה', .86]], 0x2f7a46);
    const CK = check(Wd);
    Wd.on(t => {
      grow(bus, pop(t, .3), .94);
      const u = sm(P(1.8, 4.2, t));
      ic.g.visible = t > .9 && t < 5.4; ic.g.position.set(lerp(1.48, 0, u), 0, lerp(.08, .035, sm(P(3.6, 4.2, t)))); ic.set(0, sm(P(1.2, 1.8, t)), t);
      dots.forEach((d, i) => { d.visible = t > 1.0 && t < 4.6; d.scale.setScalar(1 + .25 * Math.max(0, Math.sin(t * 6 + i))); });
      b.hatch(sm(P(4.3, 5.3, t))); b.glow(sm(P(5.2, 5.9, t)), C_GLOW, t);
      judge(Wd, CK, b.g, -1.74, -.39, popE(P(5.3, 5.9, t)), t);
      tg.set(pop(t, 4.6), t, .3);
      sway(Y, t, .7);
      eyes(Y, t, { smile: 1, look: [-.7, .4], talk: talk(t, 1.5, 7, .6, 161) }, { smile: 1, look: [.7, .4], talk: talk(t, 7.5, 13, .55, 162) });
    });
    Wd.mustSee = [{ g: b.hold, name: 's6-hold', from: 1.2, to: 14, minW: .18 }];
    return finish(Wd, 160);
  }

  // ================================================================ ANSWER (20): both heroes smiling, the bus with the glowing hold small on the wall; no cross
  function answer(dur) {
    const Wd = mkWorld({}); const Y = room(Wd, { fy: .95, hx: 2.1 });
    const bus = wallG(Wd, 'plaque bus', 2.1, 2.45), b = makeBus(bus, [0, 0, .002]);
    b.hatch(1);
    Wd.on(t => {
      bus.scale.setScalar(.52); bus.rotation.z = .02 * Math.sin(t * 1.3); b.glow(1, C_GLOW, t);
      sway(Y, t, 1.6);
      eyes(Y, t, { smile: 1, look: [-.2, .2], talk: .65 * talkAmt(t, 3) }, { smile: 1, look: [.2, .2], talk: .55 * talkAmt(t, 4) });
    });
    Wd.occ = []; Wd.center = [0, 1.3]; Wd.ansD = 6.4;
    Wd.camAns = cuts([[dur, HH(crane([0, 1.6, -1.0], { dur, dist0: 5.2, dist1: 4.8, h0: .9, h1: 1.6, a0: 8, a1: -6, fov0: 42, fov1: 42, ease: 'out' }), 25)]]);
    return Wd;
  }

  return { hook, scenes: [s1, s2, s3, s4, s5, s6], answer };
};

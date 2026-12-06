// yomit-33 story: "הפטורים מצום תשעה באב" (halacha yomit 33). Storyboard A in storyboards_v34.md (06/12/2026).
// Built from episodes/yomit-32/story.js (same helpers, camera, faces, tags, checks, frame-fit block).
// NO people, NO figures. Heroes: an empty white PLATE on a stand and a low blue water JUG with a cork, side by side on a table.
// Everything is a function of local time t. No Math.random, no Date.
window.STORY = function (K) {
  const { THREE, box, cyl, ball, mkWorld, cuts, pullOut, pushIn, orbitShot, crane, handheld, punch, face, talkAmt,
          mark3d, shock, popE, ease, prog, clamp, lerp, texPlane, bill, fitText, FONT } = K;
  const HH = (c, sd) => handheld(c, .03, sd);
  const sm = ease.sm, P = (a, b, t) => prog(t, a, b), PI = Math.PI;
  const FB = { talk: 0, smile: .3, look: [0, 0], surprise: 0, open: 1 };
  const F = (f, t, o) => f.set(t, Object.assign({}, FB, o));
  const V = (fn, tg, dur, d, h, a, f, sd, pn) => {
    let c = fn(tg, { dur, dist0: d[0], dist1: d[1], h0: h[0], h1: h[1], a0: a[0], a1: a[1], fov0: f[0], fov1: f[1] });
    if (pn) c = punch(c, pn);
    return HH(c, sd);
  };

  // ---------------------------------------------------------------- positions (metres; floor y=0; back wall face z=-2.3; table top at TOP; heroes on the table at z=-1.25)
  const TOP = .52, TBL_Z = -1.3;
  const PLATE_P = [-.8, TOP, -1.25], JUG_P = [.8, TOP, -1.25];
  const CAL_P = [0, 1.38, -2.2];
  const FR_X = [1.5, .5, -.5, -1.5], FR_Y = 2.12, FR_Z = -2.18;
  const SMALLP = [-.03, TOP, -1.0];                 // small plate with bread, in the gap between the heroes
  const CUP_P = [1.45, TOP, -1.25];                 // cup under the jug's spout
  const BED_P = [-2.4, 0, -1.55], BAT_P = [-2.4, 1.55, -2.12], MIG_P = [-2.2, 1.5, -2.12];
  const THERMO_P = [2.2, 1.05, -1.7], AGE_P = [0, 1.66, -2.12];
  const SIDE_X = -2.8, BARRIER_P = [-1.7, TOP, -1.25];
  const CLR_FLOOR = 0xb98a5a;
  const REDP = ['#ffe3e3', '#8a1a1a', '#d33b3b'];
  const GREENP = ['#e4f8e6', '#1f6a2a', '#3f9a4a'];
  const BLUEP = ['#dbe9ff', '#14408f', '#2f6ad0'];

  // ---------------------------------------------------------------- frame fit (copied from yomit-32): labels and marks are slid along the camera ray into the safe frame
  const FX = .80, FYL = -.33, FYH = .60;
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
    if (tgtH) se = s / .9 * tgtH * d * tn / h;
    se *= Math.min(1, maxW / (w * se / (d * tn * asp)), maxH / (h * se / (d * tn)));
    const hw0 = w * se / 2 / (d * tn * asp), hh0 = (h + (up || 0)) * se / 2 / (d * tn);
    const sh0 = (up || 0) * se / 2 / (d * tn);
    const rects = (Wd.slots ||= []).slice();
    for (const o of Wd.heroes || []) { if (isVis(o)) { const r = objRect(cam, o); if (r) rects.push(r); } }
    for (const o of Wd.fixed || []) { if (isVis(o)) { const r = objRect(cam, o); if (r) rects.push(r); } }
    let bx = 0, by = 0, hw = hw0, hh = hh0, found = false, shf = 0;
    for (const f of [1, .85, .72]) {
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
    Wd.slots.push({ x0: bx - hw, x1: bx + hw, y0: by - hh, y1: by + hh });
    const dd = Math.min(d, 3.2);
    by -= shf;
    _v.set(bx * dd * tn * asp, by * dd * tn, -dd).applyQuaternion(cam.quaternion).add(cam.position);
    return { p: [_v.x, _v.y, _v.z], s: se * dd / d, d: dd, tn };
  }
  function markSet(Wd, ck, pos, s, wob) {
    if (s <= .01 || !Wd.camObj) { ck.set(pos, s, wob); return { p: pos, s }; }
    const r = placeFit(Wd, pos, .62, .62, s, .3, .4, .26); ck.set(r.p, r.s, wob); return r;
  }
  function belowOf(Wd, p, dy) { _v.set(0, 1, 0).applyQuaternion(Wd.camObj.quaternion); return [p[0] - _v.x * dy, p[1] - _v.y * dy, p[2] - _v.z * dy]; }

  // ---------------------------------------------------------------- tags (every tag is fitted into the frame by placeFit)
  function bb(Wd, w, h, draw, cw) {
    const m = texPlane(w, h, draw, { cw: cw || 512, ro: 9 }), g = new THREE.Group(), inner = new THREE.Group();
    inner.add(m); g.add(inner); g.visible = false; Wd.add(g); bill(Wd, g);
    return { g, m, set(pos, s, rz, a) { g.visible = s > .01 && (a === undefined || a > .01); if (!g.visible) return;
      let p = pos, se = s * .8; if (Wd.camObj) { const r = placeFit(Wd, pos, w, h, s * .8, .6, .3, 0, 0); p = r.p; se = r.s; }
      g.position.set(p[0], p[1], p[2]); inner.scale.setScalar(se); inner.rotation.z = rz || 0; m.material.opacity = a === undefined ? 1 : a; } };
  }
  const drawTag = (text, bg, fg, border) => (c, W2, H) => {
    c.fillStyle = bg; c.beginPath(); c.roundRect(W2 * .03, H * .06, W2 * .94, H * .88, H * .3); c.fill();
    c.lineWidth = H * .07; c.strokeStyle = border; c.stroke();
    c.direction = 'rtl'; c.textAlign = 'center'; c.textBaseline = 'middle';
    const f = fitText(c, text, { maxW: W2 * .86, maxLines: 1, max: H * .62, min: H * .2, lh: 1.1 });
    c.font = `700 ${f.size}px ${FONT}`; c.fillStyle = fg; c.fillText(f.lines[0] || '', W2 / 2, H * .54);
  };
  const T2 = (Wd, w, text, pal, h) => bb(Wd, w, h || .3, drawTag(text, pal[0], pal[1], pal[2]));

  function sparks(Wd, c, r) {
    return Array.from({ length: 6 }, (_, i) => { const b = ball(.045, 0xffe36a); b.visible = false; Wd.add(b);
      return { b, c, r, a: i / 6 * 2 * PI, i }; });
  }
  const sparkUp = (S, t, a0, a1) => S.forEach(s => {
    const k = popE(P(a0, a0 + .6, t)) * (a1 === undefined ? 1 : 1 - P(a1, a1 + .8, t));
    s.b.visible = k > .01;
    s.b.position.set(s.c[0] + Math.cos(s.a + t * 2) * s.r, s.c[1] + Math.sin(s.a + t * 2) * s.r, s.c[2]);
    s.b.scale.setScalar(Math.max(.001, k * (.8 + .4 * Math.abs(Math.sin(t * 4 + s.i)))));
  });
  const glow = (w, h, col, op, p) => {
    const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshBasicMaterial({ color: col, transparent: true, opacity: op, depthWrite: false, fog: false }));
    m.position.set(p[0], p[1], p[2]); return m;
  };
  // a real, visible backing board directly behind a prop (a must-see prop is measured by this board; it is always the FIRST plane of its group)
  let WALLMAT = null;   // the back wall's own material: every backing plate shares it, so it is lit exactly like the wall
  const plate = (parent, w, h, p, col) => {
    const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), WALLMAT);
    m.position.set(p[0], p[1], p[2]); parent.add(m); return m;
  };
  const grp = (Wd, p) => { const g = new THREE.Group(); g.position.set(p[0], p[1], p[2]); Wd.add(g); return g; };
  // a dashed polyline made of small boxes; set(k) shows the first share k (0..1) of the dashes
  function dashLine(Wd, pts, col, step) {
    const g = new THREE.Group(); Wd.add(g); const dots = [];
    let acc = 0;
    for (let i = 0; i < pts.length - 1; i++) {
      const A = pts[i], B = pts[i + 1], L = Math.hypot(B[0] - A[0], B[1] - A[1]), ang = Math.atan2(B[1] - A[1], B[0] - A[0]);
      for (let d = 0; d < L - 1e-6; d += step) {
        const u = d / L, b = box(step * .55, .028, .022, col);
        b.position.set(A[0] + (B[0] - A[0]) * u, A[1] + (B[1] - A[1]) * u, A[2]); b.rotation.z = ang; b.visible = false; g.add(b); dots.push(b);
      }
    }
    return { g, dots, set(k) { dots.forEach((b, i) => { b.visible = i < Math.round(k * dots.length); }); } };
  }

  // ---------------------------------------------------------------- props
  function makeCal(Wd) {                                        // the tear-off calendar page "ט׳ באב": page (first plane), dark backing board, two binding rings
    const g = grp(Wd, CAL_P);
    const pg = texPlane(1.0, .8, (c, W2, H) => {
      c.fillStyle = '#fffaf0'; c.beginPath(); c.roundRect(W2 * .02, H * .02, W2 * .96, H * .96, H * .05); c.fill();
      c.fillStyle = '#c0392b'; c.beginPath(); c.roundRect(W2 * .02, H * .02, W2 * .96, H * .26, H * .05); c.fill();
      c.direction = 'rtl'; c.textAlign = 'center'; c.textBaseline = 'middle';
      c.font = `700 ${H * .17}px ${FONT}`; c.fillStyle = '#ffffff'; c.fillText('אב', W2 / 2, H * .16);
      const f = fitText(c, 'ט׳ באב', { maxW: W2 * .8, maxLines: 1, max: H * .4, min: H * .15, lh: 1.1 });
      c.font = `700 ${f.size}px ${FONT}`; c.fillStyle = '#2b2b2b'; c.fillText(f.lines[0] || '', W2 / 2, H * .64);
    }, { cw: 512 });
    g.add(pg);
    const back = box(1.06, .86, .04, 0x8a5a30); back.position.z = -.04; g.add(back);
    [-.3, .3].forEach(x => { const r = ball(.035, 0x9aa0a8); r.position.set(x, .4, .02); g.add(r); });
    return g;
  }
  function makeFrames(Wd, withPlate) {                          // four small round empty frames in a row on the wall (right = first) with hidden icons
    const g = grp(Wd, [0, FR_Y, FR_Z]);
    if (withPlate) plate(g, 3.5, .36, [0, -.01, -.03], '#e6d3a8');
    const items = FR_X.map((x, i) => {
      const f = new THREE.Group(); f.position.set(x, 0, 0); g.add(f);
      const o = cyl(.17, .17, .04, 0xb8862a); o.rotation.x = PI / 2; f.add(o);
      const inn = cyl(.14, .14, .05, 0xfff4dc); inn.rotation.x = PI / 2; f.add(inn);
      const ic = new THREE.Group(); ic.position.z = .05; ic.scale.setScalar(.001); ic.visible = false; f.add(ic);
      return { f, inn, ic };
    });
    const add = (ic, m, x, y, z, rz) => { m.position.set(x, y, z || 0); if (rz) m.rotation.z = rz; ic.add(m); return m; };
    { const ic = items[0].ic;                                   // tiny bed: frame, mattress, headboard, pillow, blanket
      add(ic, box(.18, .02, .09, 0x8a5a30), 0, -.06, 0); add(ic, box(.15, .04, .08, 0xe8ecf4), 0, -.03, 0);
      add(ic, box(.02, .12, .09, 0x8a5a30), -.09, -.01, 0); add(ic, box(.045, .025, .06, 0xffffff), -.05, 0, .005); add(ic, box(.09, .02, .075, 0x6aa0d8), .03, -.002, .005); }
    { const ic = items[1].ic;                                   // tiny lightning
      add(ic, box(.035, .1, .02, 0xffd21f), .02, .05, 0, .5); add(ic, box(.1, .03, .02, 0xffd21f), 0, 0, 0); add(ic, box(.035, .1, .02, 0xffd21f), -.02, -.05, 0, .5); }
    { const ic = items[2].ic;                                   // tiny thermometer
      add(ic, box(.045, .2, .02, 0xffffff), 0, .02, 0); add(ic, box(.026, .12, .025, 0xd33b3b), 0, -.02, .004); add(ic, ball(.04, 0xd33b3b), 0, -.1, 0); }
    { const ic = items[3].ic;                                   // the digits 13 crossed by an arrow pointing right
      add(ic, box(.025, .14, .02, 0x2b2b2b), -.06, 0, 0);
      add(ic, box(.07, .02, .02, 0x2b2b2b), .03, .06, 0); add(ic, box(.07, .02, .02, 0x2b2b2b), .03, 0, 0); add(ic, box(.07, .02, .02, 0x2b2b2b), .03, -.06, 0); add(ic, box(.02, .14, .02, 0x2b2b2b), .065, 0, 0);
      add(ic, box(.2, .02, .03, 0xd33b3b), -.01, 0, .02); const hd = add(ic, cyl(0, .04, .06, 0xd33b3b), .1, 0, .02); hd.rotation.z = -PI / 2; }
    return { g, items,
      fill(i, k) { const it = items[i]; it.ic.visible = k > .01; it.ic.scale.setScalar(Math.max(.001, k)); },
      blink(i, on) { items[i].inn.material.color.set(on ? 0xffe27a : 0xfff4dc); } };
  }
  const fillBefore = (Fr, n) => { for (let i = 0; i < n; i++) Fr.fill(i, 1); };
  function makeBed(Wd, p, withPlate) {                          // an EMPTY bed: legs, rails, head and foot boards, flat mattress, flat blanket, pillow
    const g = grp(Wd, p);
    if (withPlate) plate(g, 1.5, .5, [0, .7, -.6], '#f3e3c8');
    [[-.58, -.3], [.58, -.3], [-.58, .3], [.58, .3]].forEach(([x, z]) => { const l = box(.07, .2, .07, 0x6e4422); l.position.set(x, .1, z); g.add(l); });
    [-.34, .34].forEach(z => { const r = box(1.3, .08, .05, 0x8a5a30); r.position.set(0, .24, z); g.add(r); });
    const head = box(.07, .42, .8, 0x8a5a30); head.position.set(-.64, .3, 0); g.add(head);
    const foot = box(.07, .26, .8, 0x8a5a30); foot.position.set(.64, .25, 0); g.add(foot);
    const mat = box(1.18, .1, .7, 0xe8ecf4); mat.position.set(0, .33, 0); g.add(mat);
    const blanket = box(.76, .03, .66, 0x6aa0d8); blanket.position.set(.22, .395, 0); g.add(blanket);
    const pillow = box(.3, .08, .5, 0xffffff); pillow.position.set(-.42, .42, 0); g.add(pillow);
    return { g, pillow };
  }
  function makeBattery(Wd, p) {                                 // a battery outline with 4 bars (bars[0] is the right one and drops first)
    const g = grp(Wd, p); g.scale.setScalar(.001);
    plate(g, .95, .55, [0, 0, -.03], '#f3e3c8');
    const body = box(.72, .32, .05, 0x333a45); g.add(body);
    const inner = box(.66, .26, .06, 0xf6f6f6); inner.position.z = .01; g.add(inner);
    const nub = box(.06, .14, .05, 0x333a45); nub.position.x = .39; g.add(nub);
    const bars = [.24, .08, -.08, -.24].map(x => { const b = box(.14, .2, .07, 0x3fbf5b); b.position.set(x, 0, .02); g.add(b); return b; });
    return { g, bars, inner };
  }
  function makeBolt(parent, x, y) {                             // a yellow zigzag from three boxes
    const b = new THREE.Group(); b.position.set(x, y, .03); parent.add(b);
    const a = box(.07, .22, .03, 0xffd21f); a.position.set(.04, .13, 0); a.rotation.z = .5; b.add(a);
    const m = box(.2, .06, .03, 0xffd21f); b.add(m);
    const c = box(.07, .22, .03, 0xffd21f); c.position.set(-.04, -.13, 0); c.rotation.z = .5; b.add(c);
    return b;
  }
  function makeSmallPlate(Wd, withBread) {                      // a small plate (disc + rim) with a slice of bread (crust, crumb, two top bumps)
    const g = grp(Wd, SMALLP);
    const d = cyl(.13, .12, .02, 0xffffff); d.position.y = .01; g.add(d);
    const rim = cyl(.14, .14, .012, 0xdde6f0); rim.position.y = .005; g.add(rim);
    const br = new THREE.Group(); br.position.y = .05; g.add(br);
    const crust = box(.17, .03, .15, 0x9a6a2a); br.add(crust);
    const crumb = box(.15, .035, .13, 0xe3b66b); crumb.position.y = .006; br.add(crumb);
    [-.05, .05].forEach(x => { const bump = ball(.045, 0xe3b66b); bump.position.set(x, .03, -.06); bump.scale.y = .7; br.add(bump); });
    br.visible = !!withBread;
    return { g, br };
  }
  function makeCup(Wd) {                                        // a cup with a water level
    const g = grp(Wd, CUP_P);
    const body = cyl(.1, .075, .15, 0xf3f6fa); body.position.y = .075; g.add(body);
    const handle = box(.04, .08, .03, 0xf3f6fa); handle.position.set(.12, .08, 0); g.add(handle);
    const water = cyl(.088, .072, .1, 0x4fa6ff); water.position.y = .06; g.add(water);
    water.scale.y = .001; water.visible = false;
    return { g, water };
  }
  function makeTray(Wd, p) {                                    // a tray with a wrapped candy, a slice of cake, a drumstick; a backing plate behind (first plane)
    const g = grp(Wd, p);
    plate(g, 1.0, .5, [0, .25, -.62], '#f3e3c8');
    const tb = box(.9, .04, .5, 0xd4a017); tb.position.y = .02; g.add(tb);
    const tr = box(.94, .03, .54, 0xffe36a); tr.position.y = .012; g.add(tr);
    { const c = new THREE.Group(); c.position.set(.28, .1, 0); g.add(c);          // candy: body, two twisted ends, a stripe
      const cb = ball(.065, 0xe84a8a); cb.scale.set(1.2, 1, 1); c.add(cb);
      [-1, 1].forEach(s => { const e = cyl(0, .05, .07, 0xe84a8a); e.rotation.z = s * PI / 2; e.position.x = s * .1; c.add(e); });
      const st = box(.03, .1, .02, 0xffffff); st.position.z = .06; st.rotation.z = .5; c.add(st); }
    { const c = new THREE.Group(); c.position.set(-.02, .06, 0); g.add(c);       // cake slice: sponge, cream, top, cherry
      const a = box(.2, .06, .17, 0xf1c27d); c.add(a);
      const b = box(.2, .025, .17, 0xfff3e0); b.position.y = .042; c.add(b);
      const t = box(.2, .05, .17, 0xd89a4a); t.position.y = .082; c.add(t);
      const ch = ball(.03, 0xd62828); ch.position.set(.05, .125, 0); c.add(ch); }
    { const c = new THREE.Group(); c.position.set(-.3, .1, 0); g.add(c);         // drumstick: meat ball, bone, two knobs
      const m = ball(.09, 0xb5532d); m.scale.set(1.2, .95, 1); c.add(m);
      const bn = cyl(.022, .022, .16, 0xf3ead6); bn.rotation.z = PI / 2; bn.position.x = -.16; c.add(bn);
      [-.03, .03].forEach(z => { const k = ball(.03, 0xf3ead6); k.position.set(-.24, 0, z); c.add(k); }); }
    return g;
  }

  // ---------------------------------------------------------------- the room: wall, floor, table, the two heroes, the calendar, the four wall frames
  function room(Wd, o) {
    o = o || {};
    Wd.on((t, cam) => { Wd.camObj = cam; Wd.slots = []; });
    const back = box(14, 6, .2, 0xf3e3c8); back.position.set(0, 2.5, -2.4); Wd.add(back); WALLMAT = back.material;
    const floor = box(14, .1, 10, CLR_FLOOR); floor.position.set(0, -.05, -1.2); Wd.add(floor);
    const tb = box(3.2, .5, .9, 0xb07a4a); tb.position.set(0, .25, TBL_Z); Wd.add(tb);
    const tt = box(3.3, .04, .98, 0x8a5a30); tt.position.set(0, TOP - .02, TBL_Z); Wd.add(tt);

    // PLATE (hero): an empty white plate on a small stand, wider than tall, leaning back a little, face on the front (+z)
    const plateH = grp(Wd, PLATE_P);
    const pBase = box(.56, .05, .3, 0x8a5a30); pBase.position.y = .025; plateH.add(pBase);
    const pProp = box(.08, .34, .08, 0x6e4422); pProp.position.set(0, .2, -.12); plateH.add(pProp);
    const dg = new THREE.Group(); dg.position.set(0, .36, 0); dg.rotation.x = -.1; plateH.add(dg);
    const mk = (r, th, col, z) => { const m = cyl(r, r, th, col); m.rotation.x = PI / 2; m.scale.set(1.3, 1, .88); m.position.z = z; dg.add(m); return m; };
    mk(.33, .05, 0xc9d6e4, 0); mk(.3, .054, 0xffffff, .002); mk(.22, .058, 0xf1f5fa, .004);
    const plateF = face(Wd, { w: .36, parent: dg, pos: [0, 0, .05], seed: 31 });

    // JUG (hero): a low wide blue water jug, a short spout at the right with a cork, a side handle at the left, face on the front
    const jug = grp(Wd, JUG_P);
    const jb = cyl(.36, .38, .4, 0x2f6ad0); jb.position.y = .2; jug.add(jb);
    const jr = cyl(.37, .37, .05, 0x1c4590); jr.position.y = .425; jug.add(jr);
    const jl = cyl(.34, .34, .03, 0x6f9be0); jl.position.y = .46; jug.add(jl);
    const sp = box(.24, .1, .1, 0x2f6ad0); sp.position.set(.46, .33, 0); jug.add(sp);
    const sr = box(.04, .14, .14, 0x1c4590); sr.position.set(.6, .33, 0); jug.add(sr);
    const cork = new THREE.Group(); cork.position.set(.66, .33, 0); jug.add(cork);
    const ck1 = cyl(.045, .05, .09, 0xc89a5b); ck1.rotation.z = PI / 2; cork.add(ck1);
    const ck2 = cyl(.05, .05, .02, 0x9a6a2a); ck2.rotation.z = PI / 2; ck2.position.x = .05; cork.add(ck2);
    { const hv = box(.05, .26, .07, 0x1c4590); hv.position.set(-.48, .22, 0); jug.add(hv); }
    [.33, .11].forEach(y => { const h = box(.12, .045, .07, 0x1c4590); h.position.set(-.43, y, 0); jug.add(h); });
    const jugF = face(Wd, { w: .34, parent: jug, pos: [0, .2, .375], seed: 32 });

    const Fr = makeFrames(Wd, !!o.framesPlate);
    const cal = o.cal ? makeCal(Wd) : null;
    const Y = { plate: plateH, plateF, jug, jugF, cork, Fr, cal, tb, tt };
    Wd.heroes = [plateH, jug]; Wd.pair = [plateH, jug]; Wd.fixed = [];
    return Y;
  }
  const eyes = (Y, t, a, b) => { F(Y.plateF, t, a); F(Y.jugF, t, b); };

  // ================================================================ HOOK 0-14: extreme close-up on the calendar page "ט׳ באב" fluttering, pull out to the plate and the corked jug; "?" above
  function hook(dur) {
    const Wd = mkWorld({}); const Y = room(Wd, { cal: true });
    Wd.on(t => {
      Y.cal.rotation.z = .05 * Math.sin(t * 5) * (1 - .6 * P(0, 8, t));
      Y.cal.rotation.x = .08 * Math.sin(t * 3.3);
      Y.cork.rotation.z = .25 * Math.sin(t * 6) * (t > 8 ? 1 : 0);
      eyes(Y, t, { smile: -.1, look: [.5, .2], talk: t > 5 ? .4 * talkAmt(t, 61) : 0 }, { smile: -.2, look: [-.5, .2], talk: t > 9 ? .4 * talkAmt(t, 62) : 0 });
    });
    Wd.fixed = [Y.cal];
    Wd.occ = []; Wd.center = [0, .8]; Wd.qPos = [0, -1.3];
    Wd.cam = cuts([
      [3.5, V(pullOut, [0, 1.0, -2.0], 3.5, [4.3, 5.0], [.35, .5], [6, -4], [40, 42], 41)],
      [4, V(orbitShot, [0, .95, -1.5], 4, [5.0, 4.8], [.45, .5], [-8, 6], [42, 42], 42)],
      [3.5, V(pushIn, [0, 1.0, -1.5], 3.5, [4.8, 4.2], [.5, .4], [5, -4], [42, 40], 43, [1.8])],
      [3, V(pullOut, [0, 1.0, -1.5], 3, [4.2, 5.2], [.4, .6], [-4, 4], [42, 44], 44)]]);
    return Wd;
  }

  // ================================================================ BEAT 1 (14, no mood): the calendar page in the middle; four dashed lines draw themselves right-to-left to four empty round frames that blink one after another; tag "הפטורים"
  function s1(dur) {
    const Wd = mkWorld({}); const Y = room(Wd, { cal: true, framesPlate: true });
    const TG = T2(Wd, 1.0, 'הפטורים', BLUEP, .28);
    const lines = FR_X.map(x => dashLine(Wd, [[0, 1.8, -2.16], [0, 1.88, -2.16], [x, 1.88, -2.16], [x, FR_Y - .19, -2.16]], 0x8a5a30, .07));
    Wd.on(t => {
      Y.cal.rotation.z = .02 * Math.sin(t * 1.4);
      lines.forEach((l, i) => {
        const a = .8 + 1.5 * i, e = a + 1.6; l.set(P(a, e, t));
        Y.Fr.blink(i, t > e && Math.sin((t - e) * 7) > 0 && t < e + 6);
      });
      TG.set([0, 1.05, -1.5], popE(P(1.5, 2.3, t)), 0, 1);
      eyes(Y, t, { smile: .3, look: [.4, .7], talk: t > 1 && t < 12 ? .3 * talkAmt(t, 71) : 0 }, { smile: .3, look: [-.4, .7], talk: t > 6 && t < 13 ? .3 * talkAmt(t, 72) : 0 });
    });
    Wd.fixed = [Y.cal, Y.Fr.g];
    Wd.mustSee = [{ g: Y.cal, name: 's1-calendar', from: 0, to: 14, minW: .08 }, { g: Y.Fr.g, name: 's1-frames', from: 0, to: 14, minW: .2 }];
    Wd.occ = []; Wd.center = [0, .8];
    Wd.cam = cuts([
      [4, V(orbitShot, [0, 1.2, -1.8], 4, [5.2, 5.0], [.4, .4], [-6, 6], [42, 42], 111)],
      [4, V(pushIn, [0, 1.2, -1.8], 4, [5.0, 4.5], [.4, .35], [5, -4], [42, 40], 112, [1.0])],
      [3, V(orbitShot, [0, 1.17, -1.8], 3, [4.7, 4.9], [.4, .45], [-5, 7], [40, 42], 113)],
      [3, V(pullOut, [0, 1.15, -1.8], 3, [4.6, 5.3], [.4, .5], [4, -4], [42, 42], 114)]]);
    return Wd;
  }

  // ================================================================ BEAT 2 (14, good): the empty bed slides in; the battery meter's bars drop 4 to 0 and it blinks red; the cork pops, the jug pours into a cup, a slice of bread lands on a small plate beside the hero plate; check; tag "חולה"
  function s2(dur) {
    const Wd = mkWorld({}); const Y = room(Wd, {});
    fillBefore(Y.Fr, 0);
    const bed = makeBed(Wd, BED_P, true), bat = makeBattery(Wd, BAT_P);
    const SPL = makeSmallPlate(Wd, true), cup = makeCup(Wd);
    const stream = box(.045, 1, .045, 0x4fa6ff); stream.visible = false; Wd.add(stream);
    const CK = mark3d(Wd, 'check', .45), SPK = sparks(Wd, [0, 1.15, -1.0], .2);
    const TG = T2(Wd, .7, 'חולה', GREENP);
    const corkW = new THREE.Group(); Wd.add(corkW); corkW.visible = false;
    Wd.on(t => {
      const sl = sm(P(.1, 1.6, t));
      bed.g.position.x = lerp(-5.2, BED_P[0], sl);
      bat.g.scale.setScalar(Math.max(.001, popE(P(.8, 1.4, t))));
      bat.bars.forEach((b, i) => { const k = P(1.6 + .55 * i, 1.9 + .55 * i, t); b.visible = k < 1; b.position.y = -.25 * k; b.scale.y = Math.max(.01, 1 - k); });
      const dead = t > 3.8 && t < 7.5, bl = dead && Math.sin(t * 8) > 0;
      bat.inner.material.color.set(bl ? 0xff8a8a : 0xf6f6f6);
      bed.pillow.position.y = .42 - .03 * sm(P(3, 4, t));
      // the cork pops out of the spout, the jug tilts and hovers, pours into the cup
      const pop = P(4.0, 4.9, t);
      Y.cork.visible = t < 4.0; corkW.visible = t >= 4.0 && t < 5.2;
      corkW.position.set(JUG_P[0] + .66 + .5 * pop, JUG_P[1] + .33 + .5 * Math.sin(pop * PI) + .1 * pop, JUG_P[2]);
      corkW.scale.setScalar(Math.max(.001, 1 - P(4.9, 5.2, t))); corkW.rotation.z = pop * 6;
      const tilt = sm(P(4.3, 5.2, t)) * (1 - sm(P(11.5, 12.5, t)));
      Y.jug.rotation.z = -.12 * tilt; Y.jug.position.y = JUG_P[1] + .1 * tilt;
      const r = -.12 * tilt, tx = .6 * Math.cos(r) - .33 * Math.sin(r), ty = .6 * Math.sin(r) + .33 * Math.cos(r);
      const sx = JUG_P[0] + tx, sy = JUG_P[1] + .1 * tilt + ty, sTop = TOP + .15;
      const flow = sm(P(5.0, 5.5, t)) * (1 - sm(P(11.2, 11.8, t)));
      stream.visible = flow > .05; stream.scale.y = Math.max(.001, (sy - sTop) * flow); stream.position.set(sx, sTop + (sy - sTop) * flow / 2, JUG_P[2]);
      cup.g.position.x = CUP_P[0] + (sx - (JUG_P[0] + .654)) * 0 + 0;
      const fill = sm(P(5.5, 11, t)); cup.water.visible = fill > .02; cup.water.scale.y = Math.max(.001, fill);
      // the bread lands on the small plate beside the hero plate
      const bk = sm(P(5.4, 6.6, t));
      SPL.br.position.set(0, lerp(1.0, .05, bk) + .1 * Math.sin(bk * PI), lerp(.4, 0, bk)); SPL.br.visible = t > 5.4;
      const ck = markSet(Wd, CK, [0, 1.15, -1.0], popE(P(4.2, 4.9, t)) * .9, 0);
      sparkUp(SPK, t, 4.5, 10);
      TG.set(Wd.camObj ? belowOf(Wd, ck.p, .31 * ck.s + .2) : [0, .9, -1.0], popE(P(4.9, 5.6, t)), 0, 1);
      Y.Fr.fill(0, popE(P(7.5, 8.5, t)));
      eyes(Y, t, { smile: t > 4.4 ? 1 : .3, look: [-.6, .2], talk: t > 5 && t < 12 ? .3 * talkAmt(t, 81) : 0 }, { smile: t > 4.4 ? 1 : .2, look: [-.3, .3], talk: t > 1 && t < 4 ? .3 * talkAmt(t, 82) : 0 });
    });
    Wd.fixed = [bed.g, bat.g];
    Wd.mustSee = [{ g: bed.g, name: 's2-bed', from: 1.8, to: 14, minW: .1 }, { g: bat.g, name: 's2-battery', from: 1.6, to: 14, minW: .06 }];
    Wd.occ = []; Wd.center = [-.8, .8];
    Wd.cam = cuts([
      [4, V(orbitShot, [-1.3, 1.0, -1.6], 4, [6.0, 5.8], [.4, .4], [-6, 5], [42, 42], 121)],
      [4, V(pushIn, [-1.3, 1.0, -1.6], 4, [5.9, 5.4], [.4, .35], [4, -4], [42, 40], 122, [.5])],
      [3, V(orbitShot, [-1.25, 1.0, -1.6], 3, [5.6, 5.8], [.35, .4], [-5, 6], [40, 42], 123)],
      [3, V(pullOut, [-1.25, 1.0, -1.6], 3, [5.6, 6.2], [.4, .5], [4, -4], [42, 42], 124)]]);
    return Wd;
  }

  // ================================================================ BEAT 3 (14, good): three yellow zigzags pulse beside the pillow, bigger each time; the gauge needle climbs from "כאב ראש" (right) toward "מיגרנה" (left), a dashed arrow shows where it goes; check; tag "מיגרנה"
  function s3(dur) {
    const Wd = mkWorld({}); const Y = room(Wd, {});
    fillBefore(Y.Fr, 1);
    const bed = makeBed(Wd, BED_P, false);
    const SPL = makeSmallPlate(Wd, true), cup = makeCup(Wd); cup.water.visible = true; cup.water.scale.y = 1;
    const mg = grp(Wd, MIG_P);
    plate(mg, 2.7, 1.04, [.1, .12, -.03], '#dde7f0');
    const bolts = [-.85, -.55, -.25].map((x, i) => makeBolt(mg, x, 0));
    const gx = .55, gy = -.2;
    const gface = texPlane(.96, .6, (c, W2, H) => {
      const cx = W2 / 2, cy = H * .84, R = H * .66;
      c.lineWidth = H * .13; c.lineCap = 'butt';
      [['#3fbf5b', 1.67, 2], ['#f2a03a', 1.33, 1.67], ['#d33b3b', 1, 1.33]].forEach(([col, a, b]) => { c.strokeStyle = col; c.beginPath(); c.arc(cx, cy, R, a * PI, b * PI); c.stroke(); });
    }, { cw: 512 });
    gface.position.set(gx, gy + .12, .01); gface.scale.setScalar(1.3); mg.add(gface);
    const word = (txt, x) => { const m = texPlane(.62, .24, (c, W2, H) => {
      c.direction = 'rtl'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillStyle = '#2b2b2b';
      const f = fitText(c, txt, { maxW: W2 * .8, maxLines: 1, max: H * .7, min: H * .25, lh: 1.1 });
      c.font = `700 ${f.size}px ${FONT}`; c.fillText(f.lines[0] || '', W2 / 2, H * .54); }, { cw: 512 });
      m.position.set(x, .5, .02); mg.add(m); return m; };
    word('כאב ראש', 1.05); word('מיגרנה', .1);
    const pivot = new THREE.Group(); pivot.position.set(gx, gy + .0, .05); mg.add(pivot);
    const needle = box(.3, .035, .03, 0xd33b3b); needle.position.x = .15; pivot.add(needle);
    const hub = ball(.04, 0x333333); pivot.add(hub);
    const dash = [];
    for (let i = 0; i < 6; i++) { const a = 2.0 + i * .16; const d = box(.06, .028, .02, 0x6a4a9a); d.position.set(gx + Math.cos(a) * .4, gy + Math.sin(a) * .4, .05); d.rotation.z = a + PI / 2; d.visible = false; mg.add(d); dash.push(d); }
    const ah = cyl(0, .05, .09, 0x6a4a9a); { const a = 2.99; ah.position.set(gx + Math.cos(a) * .4, gy + Math.sin(a) * .4, .05); ah.rotation.z = a; } ah.visible = false; mg.add(ah);
    const CK = mark3d(Wd, 'check', .45), SPK = sparks(Wd, [0, 1.15, -1.0], .2);
    const TG = T2(Wd, .8, 'מיגרנה', GREENP);
    Wd.on(t => {
      bolts.forEach((b, i) => {
        const pulse = [1.0, 2.2, 3.4].map((a, k) => k >= 0 ? popE(P(a + .2 * i, a + .2 * i + .5, t)) * (1 - P(a + .2 * i + .6, a + .2 * i + 1.1, t)) : 0).reduce((u, v) => Math.max(u, v), 0);
        const base = .8 + .15 * (t > 1.2) + .15 * (t > 2.4) + .15 * (t > 3.6);
        b.scale.setScalar(base * (1 + .35 * pulse)); b.rotation.z = .05 * Math.sin(t * 6 + i);
      });
      const ang = lerp(.15, 2.1, sm(P(1.2, 6.5, t))) + .03 * Math.sin(t * 9);
      pivot.rotation.z = ang;
      dash.forEach((d, i) => { d.visible = t > 3 + i * .3; }); ah.visible = t > 3 + 6 * .3;
      const ck = markSet(Wd, CK, [0, 1.15, -1.0], popE(P(3.8, 4.5, t)) * .9, 0);
      sparkUp(SPK, t, 4.1, 10);
      TG.set(Wd.camObj ? belowOf(Wd, ck.p, .31 * ck.s + .2) : [0, .9, -1.0], popE(P(4.5, 5.2, t)), 0, 1);
      Y.Fr.fill(1, popE(P(7, 8, t)));
      eyes(Y, t, { smile: t > 4 ? 1 : .2, look: [-.7, .6], talk: t > 5 && t < 12 ? .3 * talkAmt(t, 91) : 0 }, { smile: t > 4 ? 1 : .2, look: [-.7, .6], talk: t > 1 && t < 4 ? .3 * talkAmt(t, 92) : 0 });
    });
    Wd.fixed = [mg, bed.g];
    Wd.mustSee = [{ g: mg, name: 's3-gauge-zigzags', from: 0, to: 14, minW: .1 }];
    Wd.occ = []; Wd.center = [-.9, .8];
    Wd.cam = cuts([
      [4, V(orbitShot, [-1.4, 1.0, -1.6], 4, [5.4, 5.2], [.4, .4], [-6, 5], [42, 42], 131)],
      [4, V(pushIn, [-1.4, 1.05, -1.6], 4, [5.2, 4.6], [.4, .35], [4, -4], [42, 40], 132, [.5])],
      [3, V(orbitShot, [-1.35, 1.0, -1.6], 3, [4.9, 5.1], [.35, .4], [-5, 6], [40, 42], 133)],
      [3, V(pullOut, [-1.35, 1.0, -1.6], 3, [4.9, 5.5], [.4, .5], [4, -4], [42, 42], 134)]]);
    return Wd;
  }

  // ================================================================ BEAT 4 (16, good): the big thermometer slides to the middle; the red column climbs 36, 37 and stops at the 38 line; the number 38 grows and glows; a ring burst; check; tag "חום 38"
  function s4(dur) {
    const Wd = mkWorld({}); const Y = room(Wd, {});
    fillBefore(Y.Fr, 2);
    const SPL = makeSmallPlate(Wd, true), cup = makeCup(Wd); cup.water.visible = true; cup.water.scale.y = 1;
    const th = grp(Wd, THERMO_P);
    plate(th, 1.1, 1.0, [.05, 0, -.03], '#f3e3c8');
    { const st = box(.9, .56, .3, 0x8a5a30); st.position.set(0, -.78, -.05); th.add(st); }
    const tube = box(.1, .84, .03, 0xf0f6fa); tube.position.set(-.06, .1, .02); th.add(tube);
    const bulb = ball(.1, 0xd33b3b); bulb.position.set(-.06, -.4, .03); th.add(bulb);
    const col = box(.05, 1, .04, 0xd33b3b); col.position.set(-.06, -.4, .04); th.add(col); col.scale.y = .001;
    const yv = v => -.2 + (v - 36) * .21;
    const nums = texPlane(.34, .9, (c, W2, H) => {
      c.direction = 'ltr'; c.textAlign = 'center'; c.textBaseline = 'middle';
      [36, 37, 38, 39].forEach(v => { c.fillStyle = v === 38 ? '#b01818' : '#2b2b2b'; c.font = `700 ${W2 * (v === 38 ? .5 : .36)}px ${FONT}`; c.fillText(String(v), W2 / 2, H * (.5 - (yv(v) - .1) / .9)); });
    }, { cw: 256 });
    nums.position.set(-.32, .1, .02); th.add(nums);
    [36, 37, 38, 39].forEach(v => { const tk = box(v === 38 ? .2 : .06, .02, .03, v === 38 ? 0xd33b3b : 0x555555); tk.position.set(v === 38 ? .0 : -.1, yv(v), .035); th.add(tk); });
    const line38 = box(.3, .03, .03, 0xd33b3b); line38.position.set(.02, yv(38), .045); th.add(line38);
    const big = new THREE.Group(); big.position.set(.38, yv(38), .05); th.add(big);
    const bigGlow = glow(.26, .22, 0xffe27a, .0, [0, 0, -.005]); big.add(bigGlow);
    const bigTx = texPlane(.26, .2, (c, W2, H) => { c.direction = 'ltr'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillStyle = '#d33b3b'; c.font = `700 ${H * .8}px ${FONT}`; c.fillText('38', W2 / 2, H * .54); }, { cw: 256 });
    big.add(bigTx);
    const burst = []; for (let i = 0; i < 8; i++) { const b = ball(.03, 0xffb02e); b.visible = false; th.add(b); burst.push(b); }
    const CK = mark3d(Wd, 'check', .45), SPK = sparks(Wd, [0, 1.25, -1.3], .2);
    const TG = T2(Wd, .95, 'חום 38', GREENP);
    Wd.on(t => {
      th.scale.setScalar(Math.max(.001, popE(P(0, 1.0, t))));
      const v = t < 1.5 ? 36 : t < 3 ? lerp(36, 37, sm(P(1.5, 3, t))) : lerp(37, 38, sm(P(3, 5, t)));
      const top = yv(v) + .0;
      col.scale.y = Math.max(.001, top + .4); col.position.y = -.4 + (top + .4) / 2;
      const gl = sm(P(5, 6, t)); big.scale.setScalar(.7 + .6 * gl + .08 * Math.sin(t * 5) * gl); bigGlow.material.opacity = .55 * gl * (.7 + .3 * Math.sin(t * 6));
      burst.forEach((b, i) => { const k = P(5, 6.4, t); b.visible = k > 0 && k < 1; const a = i / 8 * 2 * PI; b.position.set(.02 + Math.cos(a) * .3 * k, yv(38) + Math.sin(a) * .3 * k, .06); b.scale.setScalar(Math.max(.001, 1 - k)); });
      const ck = markSet(Wd, CK, [0, 1.25, -1.3], popE(P(5.3, 6.0, t)) * .9, 0);
      sparkUp(SPK, t, 5.6, 12);
      TG.set(Wd.camObj ? belowOf(Wd, ck.p, .31 * ck.s + .2) : [0, 1.0, -1.3], popE(P(6.0, 6.8, t)), 0, 1);
      Y.Fr.fill(2, popE(P(8.5, 9.5, t)));
      eyes(Y, t, { smile: t > 5.3 ? 1 : .2, look: [.4, .7], talk: t > 6 && t < 14 ? .3 * talkAmt(t, 101) : 0 }, { smile: t > 5.3 ? 1 : .2, look: [-.4, .7], talk: t > 2 && t < 5 ? .3 * talkAmt(t, 102) : 0 });
    });
    Wd.fixed = [th];
    Wd.mustSee = [{ g: th, name: 's4-thermometer', from: 2.2, to: 16, minW: .06 }];
    Wd.occ = []; Wd.center = [0, .8];
    Wd.cam = cuts([
      [4, V(orbitShot, [1.0, 1.0, -1.6], 4, [5.0, 4.8], [.4, .4], [-6, 5], [42, 42], 141)],
      [4.4, V(pushIn, [1.0, 1.0, -1.6], 4.4, [4.8, 4.3], [.4, .35], [5, -5], [42, 40], 142, [.8])],
      [4, V(orbitShot, [1.0, 1.0, -1.6], 4, [4.5, 4.7], [.35, .4], [-5, 7], [40, 42], 143)],
      [3.6, V(pullOut, [1.0, 1.0, -1.6], 3.6, [4.6, 5.3], [.4, .5], [4, -4], [42, 42], 144)]]);
    return Wd;
  }

  // ================================================================ BEAT 5 (14, good): the age line on the wall, right to left 9 10 11 12 13; a glowing dot hops along and stops before the golden gate at 13; the part before the gate turns green; check; tag "עד גיל מצוות"
  function s5(dur) {
    const Wd = mkWorld({}); const Y = room(Wd, {});
    fillBefore(Y.Fr, 3);
    const SPL = makeSmallPlate(Wd, true), cup = makeCup(Wd); cup.water.visible = true; cup.water.scale.y = 1;
    const ag = grp(Wd, AGE_P);
    plate(ag, 3.0, .56, [0, 0, -.03], '#e9dfc9');
    const gxs = n => 1.05 - (n - 9) * .525;
    const grey = box(2.7, .07, .04, 0xb9b9b9); grey.position.set(0, .04, .02); ag.add(grey);
    const green = box(1, .08, .05, 0x3fbf5b); green.position.set(1.35, .04, .03); green.scale.x = .001; ag.add(green);
    const nums = texPlane(2.7, .22, (c, W2, H) => {
      c.direction = 'ltr'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillStyle = '#2b2b2b'; c.font = `700 ${H * .75}px ${FONT}`;
      [9, 10, 11, 12, 13].forEach(n => c.fillText(String(n), (gxs(n) + 1.35) / 2.7 * W2, H * .52));
    }, { cw: 1024 });
    nums.position.set(0, -.1, .02); ag.add(nums);
    const gate = new THREE.Group(); gate.position.set(gxs(13), -.0, .04); ag.add(gate);
    [-.12, .12].forEach(x => { const p = box(.05, .3, .05, 0xd4a017); p.position.set(x, .13, 0); p.scale.y = .66; gate.add(p); });
    const arch = box(.3, .05, .05, 0xffe36a); arch.position.set(0, .23, 0); gate.add(arch);
    const gem = ball(.035, 0xff6a3a); gem.position.set(0, .28, 0); gate.add(gem);
    const lab = texPlane(.8, .16, (c, W2, H) => { c.direction = 'rtl'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillStyle = '#8a5a00'; c.font = `700 ${H * .78}px ${FONT}`; c.fillText('גיל מצוות', W2 / 2, H * .54); }, { cw: 512 });
    lab.position.set(gxs(13) + .02, -.26, .07); ag.add(lab);
    const dot = ball(.08, 0xffe36a); dot.position.set(gxs(9), .12, .06); ag.add(dot);
    const dotGlow = glow(.3, .3, 0xfff1a0, .5, [gxs(9), .08, .055]); ag.add(dotGlow);
    const CK = mark3d(Wd, 'check', .45), SPK = sparks(Wd, [0, 1.25, -1.5], .2);
    const TG = T2(Wd, 1.2, 'עד גיל מצוות', GREENP);
    const stops = [9, 10, 11, 12].map(gxs);
    Wd.on(t => {
      const u = clamp((t - .8) / 3.3, 0, 1) * 3, k = Math.min(2, Math.floor(u)), f = sm(u - k);
      const x = t < .8 ? stops[0] : (u >= 3 ? stops[3] : lerp(stops[k], stops[k + 1], f));
      const hop = u >= 3 || t < .8 ? 0 : .1 * Math.sin((u - k) * PI);
      dot.position.set(x, .12 + hop, .06); dotGlow.position.set(x, .12 + hop, .055); dotGlow.material.opacity = .45 + .2 * Math.sin(t * 6);
      const gw = clamp(1.35 - x, 0, 9) + sm(P(4.2, 5, t)) * (x - gxs(13) - .12);
      green.scale.x = Math.max(.001, Math.min(gw, 1.35 - gxs(13) - .12)); green.position.x = 1.35 - green.scale.x / 2;
      gem.scale.setScalar(1 + .3 * Math.sin(t * 5));
      const ck = markSet(Wd, CK, [0, 1.25, -1.5], popE(P(4.6, 5.3, t)) * .9, 0);
      sparkUp(SPK, t, 4.9, 10);
      TG.set(Wd.camObj ? belowOf(Wd, ck.p, .31 * ck.s + .2) : [0, 1.0, -1.5], popE(P(5.3, 6.1, t)), 0, 1);
      Y.Fr.fill(3, popE(P(7.5, 8.5, t)));
      eyes(Y, t, { smile: t > 4.6 ? 1 : .3, look: [.2, .7], talk: t > 5 && t < 12 ? .3 * talkAmt(t, 111) : 0 }, { smile: t > 4.6 ? 1 : .3, look: [-.2, .7], talk: t > 1 && t < 4.5 ? .3 * talkAmt(t, 112) : 0 });
    });
    Wd.fixed = [ag];
    Wd.mustSee = [{ g: ag, name: 's5-age-line', from: 0, to: 14, minW: .2 }];
    Wd.occ = []; Wd.center = [0, .8];
    Wd.cam = cuts([
      [4, V(orbitShot, [0, 1.15, -1.7], 4, [5.0, 4.8], [.4, .4], [-5, 5], [42, 42], 151)],
      [4, V(pushIn, [0, 1.2, -1.7], 4, [4.8, 4.4], [.4, .35], [4, -4], [42, 40], 152, [.5])],
      [3, V(orbitShot, [0, 1.15, -1.7], 3, [4.5, 4.7], [.35, .4], [-5, 6], [40, 42], 153)],
      [3, V(pullOut, [0, 1.15, -1.7], 3, [4.6, 5.3], [.4, .5], [4, -4], [42, 42], 154)]]);
    return Wd;
  }

  // ================================================================ BEAT 6 (14, bad): the small plate with bread and the cup stay; the tray with candy, cake and meat glides toward the hero plate; a red barrier drops, the tray slides back; red cross; label "מתיקה ובשר"
  function s6(dur) {
    const Wd = mkWorld({}); const Y = room(Wd, {});
    fillBefore(Y.Fr, 4);
    const side = box(1.6, .5, .9, 0xb07a4a); side.position.set(SIDE_X + .2, .25, TBL_Z); Wd.add(side);
    const sideT = box(1.7, .04, .98, 0x8a5a30); sideT.position.set(SIDE_X + .2, TOP - .02, TBL_Z); Wd.add(sideT);
    const SPL = makeSmallPlate(Wd, true), cup = makeCup(Wd); cup.water.visible = true; cup.water.scale.y = 1;
    const tray = makeTray(Wd, [SIDE_X, TOP, -1.35]);
    const bar = new THREE.Group(); bar.position.set(BARRIER_P[0], BARRIER_P[1], BARRIER_P[2]); Wd.add(bar);
    { const p = box(.07, .62, .07, 0xffffff); p.position.set(0, .31, 0); bar.add(p); const c = box(.09, .1, .09, 0xd33b3b); c.position.set(0, .66, 0); bar.add(c); }
    const armG = new THREE.Group(); armG.position.set(0, .6, 0); bar.add(armG);
    const arm = box(.06, .1, .5, 0xd33b3b); arm.position.set(0, 0, .25); armG.add(arm);
    [.1, .25, .4].forEach(z => { const st = box(.065, .1, .06, 0xffffff); st.position.set(0, 0, z); armG.add(st); });
    const CX = mark3d(Wd, 'cross', .45), SK = shock(Wd, 0xff5a5a);
    const LBL = T2(Wd, 1.15, 'מתיקה ובשר', REDP, .26);
    Wd.on(t => {
      const go = sm(P(.5, 2.0, t)) * (1 - sm(P(3.0, 4.4, t)));
      tray.position.x = SIDE_X + .3 * go;
      const drop = sm(P(1.8, 2.5, t)) * (1 - sm(P(8.5, 9.5, t)));
      armG.rotation.x = -1.2 * (1 - drop);
      bar.rotation.y = .04 * Math.sin(t * 9) * (t > 2.5 && t < 4.5 ? 1 : 0);
      Y.plate.rotation.y = t > 3 && t < 9 ? .22 * Math.sin(t * 7) * (1 - P(7, 9, t)) : 0;   // the plate shakes its "no"
      const cr = markSet(Wd, CX, [-3.0, 1.3, -1.35], popE(P(2.9, 3.6, t)) * .9, 0);
      SK.set(cr.p, P(2.9, 3.7, t), 1.2);
      LBL.set(Wd.camObj ? belowOf(Wd, cr.p, .31 * cr.s + .2) : [-3.0, 1.0, -1.35], popE(P(3.6, 4.3, t)), 0, 1);
      eyes(Y, t, { smile: t > 2.9 ? -.5 : .2, look: [-.8, .2], surprise: t > 2.9 && t < 9 ? 1 : 0, talk: t > 4.5 && t < 12 ? .3 * talkAmt(t, 121) : 0 }, { smile: t > 2.9 ? -.3 : .2, look: [-.5, .3], talk: t > 1 && t < 3 ? .3 * talkAmt(t, 122) : 0 });
    });
    Wd.fixed = [tray];
    Wd.mustSee = [{ g: tray, name: 's6-tray', from: 0, to: 14, minW: .1 }];
    Wd.occ = []; Wd.center = [-1.0, .8];
    Wd.cam = cuts([
      [4, V(orbitShot, [-1.3, 1.0, -1.5], 4, [5.3, 5.1], [.4, .4], [-5, 5], [42, 42], 161)],
      [4, V(pushIn, [-1.3, 1.0, -1.5], 4, [5.1, 4.6], [.4, .35], [4, -4], [42, 40], 162, [.5])],
      [3, V(orbitShot, [-1.25, 1.0, -1.5], 3, [4.8, 5.0], [.35, .4], [-5, 6], [40, 42], 163)],
      [3, V(pullOut, [-1.25, 1.0, -1.5], 3, [4.8, 5.5], [.4, .5], [4, -4], [42, 42], 164)]]);
    return Wd;
  }

  // ================================================================ ANSWER (20): the smiling plate and jug on a low riser, the four filled wall frames above, the calendar behind; the tray far at the side with the barrier down; no cross, no check
  function answer(dur) {
    const Wd = mkWorld({}); const Y = room(Wd, { cal: true });
    fillBefore(Y.Fr, 4);
    const riser = box(6.4, 1.0, 1.2, 0xb98a5a); riser.position.set(0, .5, -1.3); Wd.add(riser);
    Y.plate.position.set(-.8, 1.0, -1.0); Y.jug.position.set(.8, 1.0, -1.0);
    const tray = makeTray(Wd, [-2.5, 1.0, -1.1]);
    const bar = new THREE.Group(); bar.position.set(-1.75, 1.0, -1.0); Wd.add(bar);
    [-.3, .3].forEach(z => { const p = box(.07, .62, .07, 0xffffff); p.position.set(0, .31, z); bar.add(p); });
    const arm = box(.06, .1, .7, 0xd33b3b); arm.position.set(0, .52, 0); bar.add(arm);
    Wd.on(t => {
      eyes(Y, t, { smile: 1, look: [.2, .2], talk: .4 * talkAmt(t, 3) }, { smile: 1, look: [-.2, .2], talk: .3 * talkAmt(t, 4) });
    });
    Wd.occ = []; Wd.center = [0, 1.3]; Wd.ansD = 6.4;
    Wd.camAns = cuts([[dur, HH(crane([0, 1.6, -1.0], { dur: dur, dist0: 5.2, dist1: 4.8, h0: .9, h1: 1.6, a0: 8, a1: -6, fov0: 42, fov1: 42, ease: 'out' }), 25)]]);
    return Wd;
  }

  return { hook, scenes: [s1, s2, s3, s4, s5, s6], answer };
};

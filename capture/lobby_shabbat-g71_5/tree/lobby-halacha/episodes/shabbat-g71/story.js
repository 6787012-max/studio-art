// shabbat-g71 story (26/12/2026) - non-electric thermos: kli rishon or kli sheni on Shabbat. Its walls were never heated on the fire, so it is called a kli sheni.
// Objects only. Built from shabbat-g70 (room, frame-fit block, tags, camera helpers); potIcon / flameIcon from shabbat-g61; heroes: thermos jug + low steel pot.
window.STORY = function (K) {
  const { THREE, box, cyl, ball, mkWorld, cuts, pullOut, truck, crane, insert, handheld, punch, pushIn, face, talkAmt,
          mark3d, shock, popE, ease, prog, lerp, texPlane, bill, fitText, FONT, glowAt, arcPt } = K;
  const PI = Math.PI, sm = ease.sm, P = (a, b, t) => prog(t, a, b);
  const HH = (c, sd) => handheld(c, .03, sd);
  const cl = (x, a, b) => Math.min(b, Math.max(a, x));
  const WZ = -1.87, WP = -1.885;                     // wall plates: texts just in front of the wall (face at -1.9); backing plates 0.015 in front, wall material, no outline
  const WALLC = 0xdbeaf1;
  const RED = 0xd42a2a, GRN = 0x3f9a4a, GOLD = 0xffd060, BLU = 0x2f6ad0, GREY = 0x9a9a9a;
  const BLK = 0x222222, WHITE = 0xfbfbfb, TUBEC = 0xe5553d, BRC = 0x3b86d8;
  const INK = '#1f2a44';
  const LC = .52, HZ0 = -.3, HS = 1.2, PY = 1.85, PSC = .7;               // counter top, hero z, hero scale
  const ST = { gold: ['#fff4c2', '#7a5a00', '#d9a63a'], green: ['#f6fff2', '#1f6a2a', '#3f9a4a'], blue: ['#d9eaff', '#14408f', '#2f6ad0'],
               orange: ['#ffe4c4', '#8a3a00', '#e07a20'], grey: ['#ececec', '#4a4a4a', '#9a9a9a'], red: ['#ffe2e0', '#8a1a1a', '#d42a2a'] };
  // ---------------------------------------------------------------- frame fit: labels and marks are slid along the camera ray into the safe frame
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
    const hw0 = w * se / 2 / (d * tn * asp), hh0 = (h + (up || 0)) * se / 2 / (d * tn);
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
    Wd.slots.push({ x0: bx - hw, x1: bx + hw, y0: by - hh, y1: by + hh });
    const dd = Math.min(d, 3.2);   // drawn nearer than the table edge and the props, so nothing can stand in front of it (same apparent size)
    by -= shf;
    _v.set(bx * dd * tn * asp, by * dd * tn, -dd).applyQuaternion(cam.quaternion).add(cam.position);
    return { p: [_v.x, _v.y, _v.z], s: se * dd / d, d: dd, tn };
  }
  // ---- world: a room corner
  const kW = () => mkWorld({ skyTop: 0xbfe6ff, skyBottom: 0xfff4e0, fogColor: 0xf3e6d0, fogNear: 26, fogFar: 100, hemi: 1.0, sun: .8, sunPos: [-9, 22, 12], shadowExt: 10 });
  const kWf = () => { const Wd = kW(); Wd.on((t, cam) => { Wd.camObj = cam; Wd.slots = []; }); return Wd; };
  // ---------------------------------------------------------------- tags and text planes
  function bb(Wd, w, h, draw, cw) {
    const m = texPlane(w, h, draw, { cw: cw || 512, ro: 9 }), g = new THREE.Group(), inner = new THREE.Group(); inner.add(m); g.add(inner); g.visible = false; Wd.add(g); bill(Wd, g);
    return { g, m, set(pos, s, rz, a) { g.visible = s > .01 && (a === undefined || a > .01); if (!g.visible) return; g.position.set(pos[0], pos[1], pos[2]); inner.scale.setScalar(s); inner.rotation.z = rz || 0; m.material.opacity = a === undefined ? 1 : a; } };
  }
  const drawTag = (text, st, ref) => (c, W, H) => {
    c.fillStyle = st[0]; c.beginPath(); c.roundRect(W * .03, H * .06, W * .94, H * .88, H * .3); c.fill(); c.lineWidth = H * .07; c.strokeStyle = st[2]; c.stroke();
    c.direction = 'rtl'; c.textAlign = 'center'; c.textBaseline = 'middle'; const f = fitText(c, ref || text, { maxW: W * .86, maxLines: 1, max: H * .62, min: H * .2, lh: 1.1 });
    c.font = `700 ${f.size}px ${FONT}`; c.fillStyle = st[1]; c.fillText(ref ? text : (f.lines[0] || ''), W / 2, H * .54);
  };
  const drawText = (text, col) => (c, W, H) => {
    c.direction = 'rtl'; c.textAlign = 'center'; c.textBaseline = 'middle'; const f = fitText(c, text, { maxW: W * .9, maxLines: 1, max: H * .66, min: H * .2, lh: 1.1 });
    c.font = `700 ${f.size}px ${FONT}`; c.fillStyle = col; c.fillText(f.lines[0] || '', W / 2, H * .54);
  };
  const tag = (Wd, text, style, w) => {
    const ww = Math.min(w, .72), hh = .42, o = bb(Wd, ww, hh, drawTag(text, ST[style]), w > 1.6 ? 900 : 520), raw = o.set;
    o.set = (pos, sc, rz, a) => {
      if (!Wd.camObj || sc <= .01 || (a !== undefined && a <= .01)) { raw(pos, sc, rz, a); return null; }
      const r = placeFit(Wd, pos, ww, hh, sc, .6, .3, 0); raw(r.p, r.s, rz, a); return r;
    };
    return o;
  };
  // N words = N text planes, one letter height, at ONE fixed place on screen (column between the heroes; a row when opt.row)
  const tagN = (Wd, words, style, opt) => {
    const o = Object.assign({ x: 0, y: -.2, hn: .15, row: 0 }, opt || {});
    const ww = .66, hh = .36, n = words.length, ref = words.slice().sort((a, b) => b.length - a.length)[0];
    const os = words.map(w1 => bb(Wd, ww, hh, drawTag(w1, ST[style], ref), 360)); os.forEach(q => { q.g.userData.tg = 1; });
    return { gs: os.map(q => q.g), set(pos, sc) {
      const cam = Wd.camObj;
      if (!cam || sc <= .01) { os.forEach(q => q.set(pos, 0)); return; }
      const d = 3.2, tn = Math.tan(cam.fov * PI / 360), asp = cam.aspect || 16 / 9, k = o.hn * d * tn / hh * Math.min(sc, 1.08);
      const wn = o.hn * ww / hh / asp + .012, hg = o.hn + .016;
      os.forEach((q, i) => { const c = (n - 1) / 2 - i, nx = o.x + (o.row ? c * wn : 0), ny = o.y + (o.row ? 0 : c * hg); _v.set(nx * d * tn * asp, ny * d * tn, -d).applyQuaternion(cam.quaternion).add(cam.position); q.set([_v.x, _v.y, _v.z], k); });
    } };
  };
  // ---------------------------------------------------------------- flat helpers
  const flat = col => new THREE.MeshBasicMaterial({ color: col, side: THREE.DoubleSide });
  // a clear measuring plane (draws nothing) in front of a prop or diagram, so the checks see where it really is
  function ghost(par, x, y, z, w, h) { const m = texPlane(w, h, () => {}, { cw: 64 }); m.position.set(x, y, z); m.material.depthWrite = false; par.add(m); return m; }
  const shp = fn => { const s = new THREE.Shape(); fn(s); return new THREE.ShapeGeometry(s, 16); };
  const part = (par, geo, col, x, y, z) => { const m = new THREE.Mesh(geo, flat(col)); m.position.set(x || 0, y || 0, z || 0); par.add(m); return m; };
  const rect = (w, h) => new THREE.PlaneGeometry(w, h);
  const circ = r => new THREE.CircleGeometry(r, 18);
  const rr = (w, h, r) => shp(p => { const x = -w / 2, y = -h / 2; p.moveTo(x + r, y); p.lineTo(x + w - r, y); p.quadraticCurveTo(x + w, y, x + w, y + r); p.lineTo(x + w, y + h - r); p.quadraticCurveTo(x + w, y + h, x + w - r, y + h); p.lineTo(x + r, y + h); p.quadraticCurveTo(x, y + h, x, y + h - r); p.lineTo(x, y + r); p.quadraticCurveTo(x, y, x + r, y); });
  const tri = (w, h) => shp(p => { p.moveTo(-w / 2, 0); p.lineTo(w / 2, 0); p.lineTo(0, h); p.lineTo(-w / 2, 0); });
  const tr = m => { m.material.transparent = true; return m; };
  // wall diagram group at (x, y) on the wall; backing plate in the wall's own material, 0.015 in front of the wall, no outline
  function wallG(Wd, x, y, s, pw, ph) {
    const g = new THREE.Group(); g.position.set(x, y, WZ + .02); g.scale.setScalar(s); Wd.add(g);
    g.add(box(pw, ph, .02, WALLC, { pos: [0, 0, -.035 / s], ink: false }));
    ghost(g, 0, 0, .03, pw - .05, ph - .05);   // first plane of the group = what the checks measure
    return g;
  }
  const SH = {"BODY":[[-0.3,0],[0.3,0],[0.3371,0.0059],[0.3705,0.0229],[0.3971,0.0495],[0.4141,0.0829],[0.42,0.12],[0.355,0.66],[0.373,0.7087],[0.3947,0.755],[0.4199,0.7987],[0.4487,0.84],[0.4812,0.8788],[0.5172,0.915],[0.5568,0.9487],[0.6,0.98],[0.33,0.9],[-0.33,0.9],[-0.405,0.12],[-0.42,0.12],[-0.4141,0.0829],[-0.3971,0.0495],[-0.3705,0.0229],[-0.3371,0.0059]],"HANDLE":[[-0.3,0.86],[-0.64,0.86],[-0.7011,0.8544],[-0.7511,0.8378],[-0.79,0.81],[-0.8178,0.7711],[-0.8344,0.7211],[-0.84,0.66],[-0.84,0.34],[-0.8344,0.2819],[-0.8178,0.2344],[-0.79,0.1975],[-0.7511,0.1711],[-0.7011,0.1553],[-0.64,0.15],[-0.32,0.15]],"HOLE":[[-0.36,0.73],[-0.64,0.73],[-0.675,0.7238],[-0.7,0.705],[-0.715,0.6737],[-0.72,0.63],[-0.72,0.39],[-0.7144,0.3463],[-0.6975,0.315],[-0.6694,0.2963],[-0.63,0.29],[-0.36,0.29]],"LID":[[-0.33,0.945],[-0.3276,0.9295],[-0.3205,0.9156],[-0.3094,0.9045],[-0.2955,0.8974],[-0.28,0.895],[0.28,0.895],[0.2955,0.8974],[0.3094,0.9045],[0.3205,0.9156],[0.3276,0.9295],[0.33,0.945],[0.33,0.97],[0.3276,0.9855],[0.3205,0.9994],[0.3094,1.0105],[0.2955,1.0176],[0.28,1.02],[-0.28,1.02],[-0.2955,1.0176],[-0.3094,1.0105],[-0.3205,0.9994],[-0.3276,0.9855],[-0.33,0.97]],"THIC":[[2829107,[[-0.2743,0.885],[-0.6411,0.885],[-0.7063,0.8791],[-0.7626,0.8603],[-0.8079,0.8279],[-0.8403,0.7826],[-0.8591,0.7263],[-0.865,0.6611],[-0.865,0.3388],[-0.859,0.2765],[-0.8401,0.2225],[-0.8075,0.1791],[-0.7621,0.1484],[-0.706,0.1306],[-0.6411,0.125],[-0.2957,0.125]],[[-0.385,0.705],[-0.6378,0.705],[-0.6648,0.7002],[-0.6801,0.6887],[-0.6906,0.6667],[-0.695,0.6286],[-0.695,0.3916],[-0.6902,0.354],[-0.6785,0.3324],[-0.6601,0.3201],[-0.628,0.315],[-0.385,0.315]]],[13621474,[[-0.3,0.86],[-0.64,0.86],[-0.7011,0.8544],[-0.7511,0.8378],[-0.79,0.81],[-0.8178,0.7711],[-0.8344,0.7211],[-0.84,0.66],[-0.84,0.34],[-0.8344,0.2819],[-0.8178,0.2344],[-0.79,0.1975],[-0.7511,0.1711],[-0.7011,0.1553],[-0.64,0.15],[-0.32,0.15]],[[-0.36,0.73],[-0.64,0.73],[-0.675,0.7238],[-0.7,0.705],[-0.715,0.6737],[-0.72,0.63],[-0.72,0.39],[-0.7144,0.3463],[-0.6975,0.315],[-0.6694,0.2963],[-0.63,0.29],[-0.36,0.29]]],[2829107,[[-0.3024,-0.03],[0.3024,-0.03],[0.3465,-0.023],[0.3884,-0.0017],[0.4217,0.0316],[0.443,0.0735],[0.4503,0.1194],[0.3857,0.6564],[0.4007,0.6972],[0.4213,0.7411],[0.4453,0.7826],[0.4726,0.8217],[0.5034,0.8585],[0.5376,0.893],[0.5753,0.9251],[0.6201,0.9899],[0.3256,0.93],[-0.3573,0.93],[-0.4323,0.15],[-0.4551,0.15],[-0.443,0.0735],[-0.4217,0.0316],[-0.3884,-0.0017],[-0.3465,-0.023]]],[13621474,[[-0.2991,0.012],[0.2991,0.012],[0.3333,0.0174],[0.3634,0.0327],[0.3873,0.0566],[0.4026,0.0867],[0.4079,0.1202],[0.3427,0.6614],[0.362,0.7134],[0.384,0.7606],[0.4098,0.8052],[0.4392,0.8473],[0.4723,0.8868],[0.509,0.9238],[0.5494,0.9582],[0.5919,0.976],[0.3317,0.888],[-0.3191,0.888],[-0.3941,0.108],[-0.4059,0.108],[-0.4026,0.0867],[-0.3873,0.0566],[-0.3634,0.0327],[-0.3333,0.0174]]],[2829107,[[-0.2962,0.048],[0.2962,0.048],[0.3221,0.0521],[0.342,0.0622],[0.3578,0.078],[0.3679,0.0979],[0.3715,0.1209],[0.306,0.6658],[0.3287,0.7273],[0.3521,0.7772],[0.3794,0.8245],[0.4106,0.8692],[0.4457,0.9111],[0.4845,0.9502],[0.5271,0.9865],[0.5678,0.9642],[0.337,0.852],[-0.2864,0.852],[-0.3614,0.072],[-0.3638,0.072],[-0.3679,0.0979],[-0.3578,0.078],[-0.342,0.0622],[-0.3221,0.0521]]],[16054523,[[-0.2939,0.078],[0.2939,0.078],[0.3127,0.081],[0.3241,0.0868],[0.3332,0.0959],[0.339,0.1073],[0.3413,0.1215],[0.2753,0.6694],[0.301,0.7389],[0.3255,0.7911],[0.354,0.8407],[0.3868,0.8875],[0.4235,0.9314],[0.4641,0.9723],[0.5086,1.0101],[0.5477,0.9543],[0.3413,0.822],[-0.2591,0.822],[-0.3341,0.042],[-0.3287,0.042],[-0.339,0.1073],[-0.3332,0.0959],[-0.3241,0.0868],[-0.3127,0.081]]]],"THLID":[[2829107,[[-0.355,0.943],[-0.3516,0.9217],[-0.3409,0.9007],[-0.3243,0.8841],[-0.3033,0.8734],[-0.282,0.87],[0.282,0.87],[0.3033,0.8734],[0.3243,0.8841],[0.3409,0.9007],[0.3516,0.9217],[0.355,0.943],[0.355,0.972],[0.3516,0.9933],[0.3409,1.0143],[0.3243,1.0309],[0.3033,1.0416],[0.282,1.045],[-0.282,1.045],[-0.3033,1.0416],[-0.3243,1.0309],[-0.3409,1.0143],[-0.3516,0.9933],[-0.355,0.972]]],[9213606,[[-0.33,0.945],[-0.3276,0.9295],[-0.3205,0.9156],[-0.3094,0.9045],[-0.2955,0.8974],[-0.28,0.895],[0.28,0.895],[0.2955,0.8974],[0.3094,0.9045],[0.3205,0.9156],[0.3276,0.9295],[0.33,0.945],[0.33,0.97],[0.3276,0.9855],[0.3205,0.9994],[0.3094,1.0105],[0.2955,1.0176],[0.28,1.02],[-0.28,1.02],[-0.2955,1.0176],[-0.3094,1.0105],[-0.3205,0.9994],[-0.3276,0.9855],[-0.33,0.97]]]],"POTIC":[[2829107,[[-0.802,0.3533],[-0.799,0.3342],[-0.7894,0.3155],[-0.7745,0.3006],[-0.7558,0.291],[-0.7367,0.288],[-0.5433,0.288],[-0.5242,0.291],[-0.5055,0.3006],[-0.4906,0.3155],[-0.481,0.3342],[-0.478,0.3533],[-0.478,0.3667],[-0.481,0.3858],[-0.4906,0.4045],[-0.5055,0.4194],[-0.5242,0.429],[-0.5433,0.432],[-0.7367,0.432],[-0.7558,0.429],[-0.7745,0.4194],[-0.7894,0.4045],[-0.799,0.3858],[-0.802,0.3667]]],[2829107,[[0.478,0.3533],[0.481,0.3342],[0.4906,0.3155],[0.5055,0.3006],[0.5242,0.291],[0.5433,0.288],[0.7367,0.288],[0.7558,0.291],[0.7745,0.3006],[0.7894,0.3155],[0.799,0.3342],[0.802,0.3533],[0.802,0.3667],[0.799,0.3858],[0.7894,0.4045],[0.7745,0.4194],[0.7558,0.429],[0.7367,0.432],[0.5433,0.432],[0.5242,0.429],[0.5055,0.4194],[0.4906,0.4045],[0.481,0.3858],[0.478,0.3667]]],[9213606,[[-0.78,0.355],[-0.7778,0.3411],[-0.7714,0.3285],[-0.7615,0.3186],[-0.7489,0.3122],[-0.735,0.31],[-0.545,0.31],[-0.5311,0.3122],[-0.5185,0.3186],[-0.5086,0.3285],[-0.5022,0.3411],[-0.5,0.355],[-0.5,0.365],[-0.5022,0.3789],[-0.5086,0.3915],[-0.5185,0.4014],[-0.5311,0.4078],[-0.545,0.41],[-0.735,0.41],[-0.7489,0.4078],[-0.7615,0.4014],[-0.7714,0.3915],[-0.7778,0.3789],[-0.78,0.365]]],[9213606,[[0.5,0.355],[0.5022,0.3411],[0.5086,0.3285],[0.5185,0.3186],[0.5311,0.3122],[0.545,0.31],[0.735,0.31],[0.7489,0.3122],[0.7615,0.3186],[0.7714,0.3285],[0.7778,0.3411],[0.78,0.355],[0.78,0.365],[0.7778,0.3789],[0.7714,0.3915],[0.7615,0.4014],[0.7489,0.4078],[0.735,0.41],[0.545,0.41],[0.5311,0.4078],[0.5185,0.4014],[0.5086,0.3915],[0.5022,0.3789],[0.5,0.365]]],[2829107,[[-0.56,0.545],[-0.56,0.179],[-0.5543,0.1054],[-0.5367,0.0407],[-0.5065,-0.0137],[-0.4637,-0.0565],[-0.4093,-0.0867],[-0.3446,-0.1043],[-0.271,-0.11],[0.271,-0.11],[0.3446,-0.1043],[0.4093,-0.0867],[0.4637,-0.0565],[0.5065,-0.0137],[0.5367,0.0407],[0.5543,0.1054],[0.56,0.179],[0.56,0.545]]],[9085112,[[-0.535,0.52],[-0.535,0.18],[-0.5296,0.1097],[-0.5134,0.0502],[-0.4863,0.0015],[-0.4485,-0.0363],[-0.3998,-0.0634],[-0.3403,-0.0796],[-0.27,-0.085],[0.27,-0.085],[0.3403,-0.0796],[0.3998,-0.0634],[0.4485,-0.0363],[0.4863,0.0015],[0.5134,0.0502],[0.5296,0.1097],[0.535,0.18],[0.535,0.52]]],[2829107,[[-0.472,0.542],[-0.472,0.1792],[-0.4681,0.1285],[-0.4558,0.0835],[-0.4347,0.0454],[-0.4046,0.0153],[-0.3665,-0.0058],[-0.3215,-0.0181],[-0.2708,-0.022],[0.2708,-0.022],[0.3215,-0.0181],[0.3665,-0.0058],[0.4046,0.0153],[0.4347,0.0454],[0.4558,0.0835],[0.4681,0.1285],[0.472,0.1792],[0.472,0.542]]],[16054523,[[-0.45,0.52],[-0.45,0.18],[-0.4463,0.1322],[-0.4353,0.0918],[-0.4169,0.0588],[-0.3912,0.0331],[-0.3582,0.0147],[-0.3178,0.0037],[-0.27,0.0],[0.27,0],[0.3178,0.0037],[0.3582,0.0147],[0.3912,0.0331],[0.4169,0.0588],[0.4353,0.0918],[0.4463,0.1322],[0.45,0.18],[0.45,0.52]]]],"RIM":[[2829107,[[-0.612,0.5133],[-0.6095,0.4973],[-0.6013,0.4813],[-0.5887,0.4687],[-0.5727,0.4605],[-0.5567,0.458],[-0.4533,0.458],[-0.4373,0.4605],[-0.4213,0.4687],[-0.4087,0.4813],[-0.4005,0.4973],[-0.398,0.5133],[-0.398,0.5367],[-0.4005,0.5527],[-0.4087,0.5687],[-0.4213,0.5813],[-0.4373,0.5895],[-0.4533,0.592],[-0.5567,0.592],[-0.5727,0.5895],[-0.5887,0.5813],[-0.6013,0.5687],[-0.6095,0.5527],[-0.612,0.5367]]],[2829107,[[0.398,0.5133],[0.4005,0.4973],[0.4087,0.4813],[0.4213,0.4687],[0.4373,0.4605],[0.4533,0.458],[0.5567,0.458],[0.5727,0.4605],[0.5887,0.4687],[0.6013,0.4813],[0.6095,0.4973],[0.612,0.5133],[0.612,0.5367],[0.6095,0.5527],[0.6013,0.5687],[0.5887,0.5813],[0.5727,0.5895],[0.5567,0.592],[0.4533,0.592],[0.4373,0.5895],[0.4213,0.5813],[0.4087,0.5687],[0.4005,0.5527],[0.398,0.5367]]],[11187910,[[-0.59,0.515],[-0.5883,0.5042],[-0.5833,0.4944],[-0.5756,0.4867],[-0.5658,0.4817],[-0.555,0.48],[-0.455,0.48],[-0.4442,0.4817],[-0.4344,0.4867],[-0.4267,0.4944],[-0.4217,0.5042],[-0.42,0.515],[-0.42,0.535],[-0.4217,0.5458],[-0.4267,0.5556],[-0.4344,0.5633],[-0.4442,0.5683],[-0.455,0.57],[-0.555,0.57],[-0.5658,0.5683],[-0.5756,0.5633],[-0.5833,0.5556],[-0.5883,0.5458],[-0.59,0.535]]],[11187910,[[0.42,0.515],[0.4217,0.5042],[0.4267,0.4944],[0.4344,0.4867],[0.4442,0.4817],[0.455,0.48],[0.555,0.48],[0.5658,0.4817],[0.5756,0.4867],[0.5833,0.4944],[0.5883,0.5042],[0.59,0.515],[0.59,0.535],[0.5883,0.5458],[0.5833,0.5556],[0.5756,0.5633],[0.5658,0.5683],[0.555,0.57],[0.455,0.57],[0.4442,0.5683],[0.4344,0.5633],[0.4267,0.5556],[0.4217,0.5458],[0.42,0.535]]]],"CUPIC":[[2829107,[[-0.3139,-0.028],[0.3139,-0.028],[0.4428,0.788],[-0.4428,0.788]]],[12376298,[[-0.29,0],[0.29,0],[0.41,0.76],[-0.41,0.76]]],[2829107,[[-0.2301,0.092],[0.2301,0.092],[0.3515,0.778],[-0.3515,0.778]]],[16054523,[[-0.215,0.11],[0.215,0.11],[0.33,0.76],[-0.33,0.76]]]],"PLUG":[[2829107,[[-0.1909,-0.0375],[-0.2536,-0.036],[-0.3052,-0.0401],[-0.3467,-0.0491],[-0.3781,-0.0623],[-0.4002,-0.0786],[-0.4149,-0.098],[-0.4239,-0.1224],[-0.4271,-0.1539],[-0.4232,-0.1926],[-0.4137,-0.2219],[-0.3995,-0.246],[-0.3807,-0.2654],[-0.3563,-0.281],[-0.3251,-0.2929],[-0.2865,-0.3006],[-0.2403,-0.3034],[-0.1868,-0.3009],[-0.1248,-0.2928],[-0.1152,-0.3672],[-0.1801,-0.3756],[-0.2407,-0.3784],[-0.2958,-0.375],[-0.3455,-0.3651],[-0.3899,-0.3481],[-0.4281,-0.3235],[-0.4593,-0.2913],[-0.4821,-0.2524],[-0.4968,-0.2074],[-0.5021,-0.1543],[-0.4971,-0.1058],[-0.4807,-0.062],[-0.4527,-0.0251],[-0.4148,0.0031],[-0.3689,0.0225],[-0.3158,0.0342],[-0.2555,0.039],[-0.1891,0.0375]]],[2829107,[[-0.2,-0.1],[-0.08,-0.1],[0.02,-0.23],[0.2,-0.23],[0.2,0.23],[0.02,0.23],[-0.08,0.1],[-0.2,0.1]]],[2829107,[[0.19,0.105],[0.1917,0.0942],[0.1967,0.0844],[0.2044,0.0767],[0.2142,0.0717],[0.225,0.07],[0.445,0.07],[0.4558,0.0717],[0.4656,0.0767],[0.4733,0.0844],[0.4783,0.0942],[0.48,0.105],[0.48,0.115],[0.4783,0.1258],[0.4733,0.1356],[0.4656,0.1433],[0.4558,0.1483],[0.445,0.15],[0.225,0.15],[0.2142,0.1483],[0.2044,0.1433],[0.1967,0.1356],[0.1917,0.1258],[0.19,0.115]]],[2829107,[[0.19,-0.115],[0.1917,-0.1258],[0.1967,-0.1356],[0.2044,-0.1433],[0.2142,-0.1483],[0.225,-0.15],[0.445,-0.15],[0.4558,-0.1483],[0.4656,-0.1433],[0.4733,-0.1356],[0.4783,-0.1258],[0.48,-0.115],[0.48,-0.105],[0.4783,-0.0942],[0.4733,-0.0844],[0.4656,-0.0767],[0.4558,-0.0717],[0.445,-0.07],[0.225,-0.07],[0.2142,-0.0717],[0.2044,-0.0767],[0.1967,-0.0844],[0.1917,-0.0942],[0.19,-0.105]]]],"IN":{"thermos":[0.325,0.25,0.08,0.82],"pot":[0.45,0.45,0,0.52],"cup":[0.215,0.33,0.11,0.76]}};
  Object.assign(SH, {"FLAME":[[2829107,[[-0.1251,0.0137],[-0.1411,0.099],[-0.1193,0.2694],[-0.0578,0.1672],[0.0053,0.3593],[0.0606,0.1799],[0.1267,0.262],[0.1411,0.0883],[0.1198,0.0032],[0.0632,-0.076],[-0.0634,-0.076]]],[15886872,[[-0.11,0.02],[-0.125,0.1],[-0.115,0.25],[-0.055,0.14],[0.005,0.34],[0.055,0.15],[0.12,0.24],[0.125,0.09],[0.105,0.01],[0.055,-0.06],[-0.055,-0.06]]],[16767034,[[-0.0572,0.001],[-0.065,0.045],[-0.0598,0.1275],[-0.0286,0.067],[0.0026,0.177],[0.0286,0.0725],[0.0624,0.122],[0.065,0.0395],[0.0546,-0.0045],[0.0286,-0.043],[-0.0286,-0.043]]]],"POTU":[[-0.535,0.52],[-0.535,0.18],[-0.5296,0.1097],[-0.5134,0.0502],[-0.4863,0.0015],[-0.4485,-0.0363],[-0.3998,-0.0634],[-0.3403,-0.0796],[-0.27,-0.085],[0.27,-0.085],[0.3403,-0.0796],[0.3998,-0.0634],[0.4485,-0.0363],[0.4863,0.0015],[0.5134,0.0502],[0.5296,0.1097],[0.535,0.18],[0.535,0.52],[0.45,0.52],[0.45,0.18],[0.4463,0.1322],[0.4353,0.0918],[0.4169,0.0588],[0.3912,0.0331],[0.3582,0.0147],[0.3178,0.0037],[0.27,0],[-0.27,0.0],[-0.3178,0.0037],[-0.3582,0.0147],[-0.3912,0.0331],[-0.4169,0.0588],[-0.4353,0.0918],[-0.4463,0.1322],[-0.45,0.18],[-0.45,0.52]],"TILTW":[[-0.45,0.5],[-0.45,0.18],[-0.4463,0.1322],[-0.4353,0.0918],[-0.4169,0.0588],[-0.3912,0.0331],[-0.3582,0.0147],[-0.3178,0.0037],[-0.27,0.0],[0.1459,0.0]]});
  const POTG = 0xaab2bf, ORG = 0xf07818, DARK = 0x2b2b33;
  function potIcon(par, x, y, sc, col, inv) {
    const g = new THREE.Group(); g.position.set(x, y, .008); g.scale.setScalar(sc); par.add(g);
    for (const sx of [-1, 1]) part(g, rr(.2, .09, .03), 0x2b2b33, sx * .32, .03, 0);
    part(g, rr(.6, .36, .05), 0x2b2b33, 0, 0, .001); part(g, rr(.54, .3, .04), col, 0, 0, .003);
    if (!inv) part(g, rect(.5, .05), 0x3a3a44, 0, .13, .006);
    else { part(g, rect(.54, .035), 0x6e7078, 0, -.13, .006); part(g, rect(.3, .025), 0x6e7078, 0, .09, .006); }
    return g;
  }
  function flameIcon(par, x, y, sc) {
    const g = new THREE.Group(); g.position.set(x, y, .008); g.scale.setScalar(sc); par.add(g);
    part(g, circ(.1), 0x2b2b33, 0, 0, 0); part(g, tri(.2, .3), 0x2b2b33, 0, .02, 0);
    part(g, circ(.085), ORG, 0, 0, .003); part(g, tri(.17, .26), ORG, 0, .02, .003);
    part(g, circ(.045), 0xffe27a, 0, -.01, .006); part(g, tri(.09, .14), 0xffe27a, 0, .0, .006);
    return g;
  }
  // ---------------------------------------------------------------- heroes: low wide steel POT (right) + stocky blue THERMOS jug (left), both on the counter itself
  const BO = { bx: -1.5, nx: 1.4 };
  const TY = 1.25, EL = .5;   // camera target height and extra camera elevation (lifts the wall diagrams clear of the heroes on screen)
  const noShadow = m => { m.g.traverse(o => { o.castShadow = false; }); return m; };
  const mk3 = (Wd, k) => noShadow(mark3d(Wd, k, .5));
  const word = (g, text, col, w, h, x, y, z) => { const m = texPlane(w, h, drawText(text, col), { cw: 256 }); m.position.set(x, y, z || .03); g.add(m); return m; };
  const shapeOf = (pts, hole) => { const sh = new THREE.Shape(); pts.forEach((q, i) => i ? sh.lineTo(q[0], q[1]) : sh.moveTo(q[0], q[1])); if (hole) { const h = new THREE.Path(); hole.forEach((q, i) => i ? h.lineTo(q[0], q[1]) : h.moveTo(q[0], q[1])); sh.holes.push(h); } return sh; };
  // extruded side profile, toon material borrowed from box()
  function ext(par, pts, hole, depth, col) {
    const bv = .018, geo = new THREE.ExtrudeGeometry(shapeOf(pts, hole), { depth: depth - bv * 2, bevelEnabled: true, bevelThickness: bv, bevelSize: .008, bevelSegments: 2 });
    geo.translate(0, 0, -(depth - bv * 2) / 2);
    const m = new THREE.Mesh(geo, box(.1, .1, .1, col).material); m.castShadow = true; par.add(m); return m;
  }
  function mkBase(Wd, L, o) {
    o = o || {};
    const hs = o.hs || .82, bx = o.bx === undefined ? BO.bx : o.bx, nx = o.nx === undefined ? BO.nx : o.nx;
    const sx = o.sx === undefined ? -3.0 : o.sx, sy = o.sy === undefined ? 1.95 : o.sy;
    const add = (m, p) => { m.position.set(p[0], p[1], p[2]); Wd.add(m); return m; };
    add(box(14, 6, .3, WALLC), [0, 3, -2.05]);
    for (let i = -8; i <= 8; i++) add(box(.014, 6, .004, 0xb3cfda, { ink: false }), [i * .8, 3, -1.898]);
    for (let j = 1; j <= 7; j++) add(box(14, .014, .004, 0xb3cfda, { ink: false }), [0, j * .8, -1.898]);
    add(box(14, .12, 6, 0xcfc6b8), [0, -.06, .5]);
    add(box(7.6, L, 2.25, 0xb98a5e), [0, L / 2, -.775]);
    const sign = texPlane(.62, .3, drawTag('שבת', ST.gold), { cw: 360 }); sign.position.set(sx, sy, WZ + .03); Wd.add(sign);
    // hero 1: THERMOS carafe: tapered body with beak spout, open D handle, flat low lid, steel band
    const TH = new THREE.Group(); TH.position.set(bx, L, HZ0); TH.scale.setScalar(hs); Wd.add(TH);
    ext(TH, SH.BODY, null, .5, 0x2f74c8);
    ext(TH, SH.HANDLE, SH.HOLE, .14, 0x1f4f8a);
    ext(TH, SH.LID, null, .52, 0x9aa1ad);
    TH.add(box(.83, .1, .515, 0xc4cad4, { pos: [.003, .15, 0] }));
    const tg = new THREE.Group(); TH.add(tg); ghost(tg, 0, .62, .28, .72, .5);
    const thF = face(Wd, { w: .52, parent: TH, pos: [0, .52, .275], seed: 71 });
    // hero 2: low wide steel POT, open rim, two flat side lugs, no lid knob
    const PT = new THREE.Group(); PT.position.set(nx, L, HZ0); PT.scale.setScalar(hs); Wd.add(PT);
    PT.add(cyl(.52, .5, .56, POTG, { pos: [0, .28, 0] }));
    PT.add(cyl(.55, .55, .055, 0xc9cdd4, { pos: [0, .57, 0] }));
    PT.add(cyl(.47, .47, .012, 0x2f3238, { pos: [0, .6, 0], ink: false }));
    for (const s of [-1, 1]) PT.add(box(.16, .09, .2, BLK, { pos: [s * .59, .42, 0] }));
    const pg = new THREE.Group(); PT.add(pg); ghost(pg, 0, .55, .54, 1.0, .22);
    const ptF = face(Wd, { w: .48, parent: PT, pos: [0, .35, .525], seed: 31 });
    const S = { sign, TH, PT, tg, pg, thF, ptF };
    // a = the thermos, b = the pot
    S.faces = (t, a, b) => { thF.set(t, a); ptF.set(t, b); };
    S.idle = t => { TH.rotation.z = .012 * Math.sin(t * 1.3 + 1); PT.rotation.z = .014 * Math.sin(t * 1.7); };
    return S;
  }
  // ---------------------------------------------------------------- flat wall icons: cut-away vessels seen from the side
  const sub = (par, x, y, z) => { const g = new THREE.Group(); g.position.set(x || 0, y || 0, z || 0); par.add(g); return g; };
  const fin = (g, k) => { g.scale.setScalar(Math.max(.001, .75 + .25 * k)); g.visible = k > .02; };
  const plq = (g, text, x, y, w, col) => { part(g, rr(w + .05, .49, .09), col || DARK, x, y, .008); part(g, rr(w, .44, .07), 0xfff0b0, x, y, .012); return word(g, text, col === GRN ? '#1f6a2a' : INK, w - .06, .36, x, y, .022); };
  const COLD = 0x8aa0b8, HOT = 0xff5a1a, WATER = 0x8fc8ee, WARM = 0xf29a5a;
  const poly = (par, pts, col, z) => part(par, shp(s => { s.moveTo(pts[0][0], pts[0][1]); for (const p of pts.slice(1)) s.lineTo(p[0], p[1]); s.lineTo(pts[0][0], pts[0][1]); }), col, 0, 0, z);
  // a U of walls: inner half-widths at bottom (wb) and top (wt), y from y0 to y1, thickness th
  function uWalls(g, wb, wt, y0, y1, th, col, z) {
    const xat = (s, y) => s * lerp(wb, wt, (y - y0) / (y1 - y0));
    const ms = [-1, 1].map(s => poly(g, [[xat(s, y0), y0], [xat(s, y0) + s * th, y0], [xat(s, y1) + s * th, y1], [xat(s, y1), y1]], col, z));
    ms.push(part(g, rect(wb * 2 + th * 2, th), col, 0, y0 - th / 2, z));
    return { ms, xat };
  }
  const icon = (par, layers, z) => layers.map((l, i) => part(par, new THREE.ShapeGeometry(shapeOf(l[1], l[2])), l[0], 0, 0, z + i * .0012));
  // water inside a vessel: blue at the bottom, warm tint towards a wavy top (same outline formula as the silhouette drawing)
  const wCol = new THREE.Color(), wBlue = new THREE.Color(0x4aa6e6), wWarm = new THREE.Color(0xf2903c);
  function waterGeo(kind, level, warm, ph) {
    const [wb, wt, y0, y1] = SH.IN[kind], top = y0 + (y1 - y0) * level, x = y => wb + (wt - wb) * (y - y0) / (y1 - y0);
    const rd = kind === 'thermos' ? .08 : (kind === 'pot' ? .13 : 0), pts = [];
    const bz = (a, b, c) => { for (let i = 0; i <= 5; i++) { const u = i / 5; pts.push([0, 1].map(k => (1 - u) * (1 - u) * a[k] + 2 * (1 - u) * u * b[k] + u * u * c[k])); } };
    if (rd) { bz([-x(y0 + rd), y0 + rd], [-x(y0), y0], [-x(y0) + rd, y0]); bz([x(y0) - rd, y0], [x(y0), y0], [x(y0 + rd), y0 + rd]); } else pts.push([-wb, y0], [wb, y0]);
    const w = x(top);
    for (let i = 0; i <= 16; i++) pts.push([w - 2 * w * i / 16, top + .028 * Math.sin(i / 16 * 4 * Math.PI + ph)]);
    const geo = new THREE.ShapeGeometry(shapeOf(pts)), a = geo.attributes.position, cols = [];
    for (let i = 0; i < a.count; i++) { wCol.copy(wBlue).lerp(wWarm, cl(warm, 0, 1)); cols.push(wCol.r, wCol.g, wCol.b); }
    geo.setAttribute('color', new THREE.Float32BufferAttribute(cols, 3));
    return geo;
  }
  // kind: 'pot' | 'cup' | 'thermos'; the group origin is the visual centre. The first plane is the measuring plane.
  const VS = { thermos: [1.44, 1.02, .12, -.51], pot: [1.58, .66, 0, -.28], cup: [.86, .8, 0, -.38] };
  function vessel(par, x, y, kind, sc) {
    const g = sub(par, x, y, .02); g.scale.setScalar(sc || 1); g.userData.ic = kind;
    const [gw, gh, ox, oy] = VS[kind]; ghost(g, 0, 0, .09, gw, gh);
    const c = sub(g, ox, oy, 0);
    const base = icon(c, kind === 'thermos' ? SH.THIC : (kind === 'pot' ? SH.POTIC : SH.CUPIC), .012);
    let hot = null;
    if (kind === 'pot') {
      hot = sub(c, 0, -.085, .034); const inner = sub(hot, 0, .085, 0);
      part(inner, new THREE.ShapeGeometry(shapeOf(SH.POTU)), HOT, 0, 0, 0); hot.visible = false;
    }
    const wm = new THREE.Mesh(new THREE.PlaneGeometry(.001, .001), new THREE.MeshBasicMaterial({ vertexColors: true, side: THREE.DoubleSide })); wm.position.z = .037; c.add(wm);
    const lid = kind === 'thermos' ? sub(c, 0, 0, .045) : null; if (lid) icon(lid, SH.THLID, 0);
    if (kind === 'pot') icon(c, SH.RIM, .042);
    return { g, c, base, lid,
      walls(k) { if (hot) { hot.visible = k > .02; hot.scale.y = Math.max(.001, k); } },
      water(level, warm, t) { wm.visible = level > .03; if (!wm.visible) return; wm.geometry.dispose(); wm.geometry = waterGeo(kind, level, warm, (t || 0) * 3.2); } };
  }
  // vertical thermometer-like heat meter: rounded rectangle, tick marks, no bulb; fills from the bottom; stands beside an icon
  function heatBar(par, x, y, h) {
    const g = sub(par, x, y, .03); g.userData.ic = 'meter';
    part(g, rr(.17, h + .07, .055), DARK, 0, 0, 0); part(g, rect(.1, h), 0xffffff, 0, 0, .002);
    const m = part(g, rect(.1, 1), 0xf2903c, 0, 0, .004), a = new THREE.Color(), b = new THREE.Color(0x2f6ad0);
    for (let i = 1; i < 5; i++) part(g, rect(.055, .016), DARK, .03, -h / 2 + h * i / 5, .006);
    return { g, set(k, cold, t) { const hh = Math.max(.001, h * k * (1 - .012 * (1 + Math.sin((t || 0) * 5)))); m.scale.y = hh; m.position.y = -h / 2 + hh / 2; m.material.color.copy(a.set(0xf2903c).lerp(b, cold)); } };
  }
  // 3 S-shaped steam curls rising above (x, y)
  function steam(par, x, y) {
    const curl = []; for (let i = 0; i <= 12; i++) curl.push([.045 * Math.sin(i / 12 * 2 * PI), i / 12 * .22]);
    const poly1 = curl.map(q => [q[0] - .024, q[1]]).concat(curl.slice().reverse().map(q => [q[0] + .024, q[1]]));
    const ls = [-.2, .02, .24].map(dx => { const g = sub(par, x + dx, y, .06); part(g, new THREE.ShapeGeometry(shapeOf(poly1)), 0x6f7d8f, 0, 0, 0); return { g }; });
    return (t, k) => ls.forEach((l, i) => { const u = (t * .5 + i * .33) % 1; l.g.visible = k > .05; l.g.position.y = y + u * .05; l.g.scale.set(1, Math.max(.001, k * (.75 + .25 * Math.sin(u * PI))), 1); });
  }
  function flames(par, x, y, n, sc) {
    const g = sub(par, x, y, 0), fs = [];
    for (let i = 0; i < n; i++) { const f = sub(g, (i - (n - 1) / 2) * .27 * sc, 0, .012); icon(f, SH.FLAME, 0); f.scale.setScalar(sc); fs.push(f); }
    ghost(g, 0, .07 * sc, .13, n * .27 * sc + .04, .36 * sc);
    return { g, flick: t => fs.forEach((f, i) => f.scale.set(sc * (1 + .07 * Math.sin(t * 11 + i)), sc * (1 + .14 * Math.sin(t * 13 + i * 1.9)), 1)) };
  }
  const PLY = 1.97;   // wall plate height
  // camera: three shots (wide truck, medium push, close insert) summing to the beat
  const shots = (d, sp, sd) => { const ty = TY; return cuts([
    [d[0], HH(punch(truck([sp[0][0], ty, -.3], { dur: d[0], dist0: sp[0][1], dist1: sp[0][1] - .15, h0: .65 + EL, h1: .55 + EL, a0: -5, a1: 4, fov0: 42, fov1: 42 }), [2.5]), sd)],
    [d[1], HH(pushIn([sp[1][0] + .06, ty, -.3], { dur: d[1], dist0: sp[1][1], dist1: sp[1][1] - .2, h0: .85 + EL, h1: .7 + EL, a0: 5, a1: -3, fov0: 42, fov1: 42 }), sd + 1)],
    [d[2], HH(insert([sp[2][0] - .04, ty, -.3], { dur: d[2], dist0: sp[2][1], dist1: sp[2][1] - .1, h0: .4 + EL, h1: .3 + EL, a0: -4, a1: 3, fov0: 40, fov1: 40 }), sd + 2)]
  ]); };
  const finish = (Wd, S, occ, fixed) => { Wd.heroes = [S.TH, S.PT]; Wd.center = [0, 0]; Wd.occ = occ; Wd.fixed = [S.sign].concat(fixed); };
  const wob = t => .06 * Math.sin(t * 3), pulse = t => 1 + .04 * Math.sin(t * 3);
  const SP = [[-.05, 5.3], [0, 5.15], [0, 5.05]];
  const heroSee = (S, to, from) => [{ g: S.tg, name: 'thermos hero', from: from || .3, to, minW: .05 }, { g: S.pg, name: 'pot hero', from: from || .3, to, minW: .05 }];
  // a check placed beside the thing it judges (position taken from that thing's group), with its shock ring
  const stamp = (ck, sk, t, t0, x, y) => { const cp = [x, y, WZ + .2]; ck.set(cp, popE(P(t0, t0 + .7, t)) * (.62 + .04 * Math.sin(t * 4)), wob(t)); sk.set([cp[0], cp[1], cp[2] - .05], P(t0, t0 + .7, t), .7); };

  // ---------------------------------------------------------------- 0. HOOK 0-14: close-up on the thermos, pull out to both heroes, the sign and the steaming thermos cut-away; "?"
  function hook(dur) {
    const Wd = kWf(); const S = mkBase(Wd, LC, { sy: 1.645 }); const HY = .92;
    const W = wallG(Wd, -.1, 1.72, 1, 1.8, 1.16), V = vessel(W, 0, -.05, 'thermos', .92), st = steam(W, .08, .44);
    const qT = tag(Wd, '?', 'grey', .6);
    Wd.on(t => {
      S.idle(t); S.sign.visible = t > 2.9; W.visible = t > 3;
      V.water(.75, 1, t); st(t, 1); V.g.rotation.z = .03 * Math.sin(t * 1.6);
      S.faces(t, { talk: t > 2 ? .7 * talkAmt(t, 71) : 0, smile: .15, look: [.5, .6] }, { talk: t > 8 ? .45 * talkAmt(t, 31) : 0, smile: .2, look: [-.6, .5] });
      qT.set([1.45, 1.72, .1], popE(P(3.8, 4.6, t)) * (1 + .09 * Math.sin(t * 4)), .08 * Math.sin(t * 3));
    });
    Wd.mustSee = [{ g: S.tg, name: 'thermos hero', from: .3, to: 14, minW: .05 }, { g: S.pg, name: 'pot hero', from: 3.5, to: 14, minW: .05 }, { g: S.sign, name: 'sign shabbat', from: 3.5, to: 14, minW: .05 }, { g: V.g, name: 'thermos icon', from: 3.5, to: 14, minW: .12 }];
    finish(Wd, S, [qT.g], [W]); Wd.noQ = true;
    Wd.cam = cuts([
      [3, HH(pullOut([-1.45, .95, -.3], { dur: 3, dist0: 3.2, dist1: 3.9, h0: .15, h1: .35, a0: -8, a1: 4, fov0: 36, fov1: 40 }), 1)],
      [5, HH(punch(truck([0, HY, -.3], { dur: 5, dist0: 5.3, dist1: 5.15, h0: .65 + EL, h1: .55 + EL, a0: -5, a1: 4, fov0: 42, fov1: 42 }), [1.3]), 2)],
      [6, HH(pullOut([0, HY, -.3], { dur: 6, dist0: 5.0, dist1: 5.5, h0: .5 + EL, h1: .8 + EL, a0: 5, a1: -4, fov0: 42, fov1: 42 }), 3)]
    ]);
    return Wd;
  }

  // ---------------------------------------------------------------- 1. BEAT 14-28: the tilted pot pours one continuous ribbon into the open carafe; the dark plug is struck through
  function s1(dur) {
    const Wd = kWf(); const S = mkBase(Wd, LC, {});
    const W = wallG(Wd, 0, PLY, 1, 4.2, 1.34);
    const V = vessel(W, -.16, -.445, 'thermos', .93), hs1 = steam(W, -.5, .1); V.lid.visible = false;
    const PI_ = sub(W, .78, .12, .05); PI_.userData.ic = 'pour'; ghost(PI_, .03, .13, .09, .8, .4);
    const tp = sub(PI_, 0, 0, .02), tc = sub(tp, 0, -.14, 0); tp.scale.setScalar(.82);
    tc.position.set(0, -.28, 0); icon(tc, SH.POTIC, .012); part(tc, new THREE.ShapeGeometry(shapeOf(SH.TILTW)), 0xf2903c, 0, 0, .037); icon(tc, SH.RIM, .042);
    const PG = sub(W, -1.75, -.06, .02); PG.userData.ic = 'plug'; ghost(PG, 0, 0, .09, 1.14, .62); icon(sub(PG, .012, .05, 0), SH.PLUG.map(l => [l[0], l[1].map(q => [q[0] * 1.15, q[1] * 1.15])]), .012);
    const SK = sub(W, -1.75, -.06, .09); part(SK, rr(1.2, .15, .06), 0xf4f8fb, 0, 0, 0); part(SK, rr(1.16, .11, .045), 0x55555f, 0, 0, .002); SK.rotation.z = .55;
    const rib = new THREE.Mesh(new THREE.PlaneGeometry(.001, .001), flat(0xf2903c)); rib.position.set(0, 0, .14); W.add(rib);
    const glints = []; for (let i = 0; i < 5; i++) glints.push(part(W, rr(.11, .026, .012), 0xffe0b0, 0, 0, .15));
    const tN = tagN(Wd, ['לא', 'חשמלי'], 'gold');
    Wd.on(t => {
      S.idle(t); fin(W, popE(P(.2, 1.0, t)));
      const tilt = sm(P(.9, 1.7, t)), ang = .70 * tilt + .02 * Math.sin(t * 3); tp.rotation.z = ang;
      const lx = -.51 * .82, ly = .26 * .82, lip = [.78 + lx * Math.cos(ang) - ly * Math.sin(ang), .12 + lx * Math.sin(ang) + ly * Math.cos(ang)];
      const fill = sm(P(2.2, 5.6, t)); V.water(.36 + .46 * fill, 1, t); hs1(t, sm(P(2.4, 3.4, t)));
      const end = [-.01, -.5 + .32 * fill], c = [0, .08], k = sm(P(1.6, 2.4, t));
      const at = u => [0, 1].map(i => (1 - u) * (1 - u) * lip[i] + 2 * (1 - u) * u * c[i] + u * u * end[i]);
      rib.visible = k > .03;
      if (rib.visible) {
        const a = [], b = [];
        for (let i = 0; i <= 20; i++) { const u = k * i / 20, q = at(u), n = at(u + .02), m = at(u - .02), dx = n[0] - m[0], dy = n[1] - m[1], l = Math.hypot(dx, dy) || 1, w = .055 * (1 - .25 * u) * (1 + .12 * Math.sin(u * 22 - t * 11)); a.push([q[0] - dy / l * w, q[1] + dx / l * w]); b.push([q[0] + dy / l * w, q[1] - dx / l * w]); }
        rib.geometry.dispose(); rib.geometry = new THREE.ShapeGeometry(shapeOf(a.concat(b.reverse())));
      }
      glints.forEach((m, i) => { const u = (t * .9 + i / 5) % 1, q = at(u), n = at(u + .02); m.visible = k >= 1 && u < .93; m.position.set(q[0], q[1], .15); m.rotation.z = Math.atan2(n[1] - q[1], n[0] - q[0]); });
      const x = popE(P(3.4, 4.2, t)); SK.visible = x > .02; SK.scale.set(Math.max(.001, x), 1, 1);
      PG.rotation.z = .07 * Math.sin(t * 2.3);
      tN.set([0, 1.0, .1], popE(P(4.8, 5.6, t)) * pulse(t));
      S.faces(t, { talk: .8 * talkAmt(t, 71), smile: .4, look: [t < 6 ? .6 : -.4, .6] }, { talk: .2 * talkAmt(t, 31), smile: .3, look: [-.5, .6] });
    });
    Wd.mustSee = [{ g: V.g, name: 'thermos icon', from: 1.2, to: 14, minW: .14 }, { g: PI_, name: 'pouring pot icon', from: 1.2, to: 14, minW: .08 }, { g: PG, name: 'plug struck through', from: 1.2, to: 14, minW: .10 }];
    finish(Wd, S, tN.gs, [W]);
    Wd.cam = shots([4.6, 4.7, 4.7], SP, 5);
    return Wd;
  }

  // ---------------------------------------------------------------- 2. BEAT 28-42: pot cut-away above the flame; heat climbs the walls; plaque "כלי ראשון"
  function s2(dur) {
    const Wd = kWf(); const S = mkBase(Wd, LC, {});
    const W = wallG(Wd, 0, PLY, 1, 3.8, 1.34);
    const PF = sub(W, .72, 0, 0); ghost(PF, 0, -.03, .1, 1.52, 1.12);
    const V = vessel(PF, 0, .14, 'pot', .93), st = steam(PF, 0, .36), F = flames(PF, 0, -.36, 4, .85), B = heatBar(W, 1.72, .02, .72);
    const P1 = sub(W, -.95, .05, .02); ghost(P1, 0, 0, .1, 1.4, .5); plq(P1, 'כלי', .42, 0, .5); plq(P1, 'ראשון', -.25, 0, .72);
    const tN = tagN(Wd, ['דפנות', 'חמות'], 'orange');
    Wd.on(t => {
      S.idle(t); fin(W, popE(P(.2, 1.0, t))); F.flick(t);
      const h = sm(P(1.4, 4.8, t)); V.walls(h * (.97 + .03 * Math.sin(t * 5))); V.water(.72, 1, t); st(t, 1); B.set(1, 0, t);
      fin(P1, popE(P(3.2, 4.0, t))); P1.rotation.z = .015 * Math.sin(t * 2);
      tN.set([0, 1.0, .1], popE(P(5.0, 5.8, t)) * pulse(t));
      S.faces(t, { talk: .25 * talkAmt(t, 71), smile: .2, look: [.6, .6] }, { talk: .85 * talkAmt(t, 31), smile: .4, look: [-.3, .6] });
    });
    Wd.mustSee = [{ g: PF, name: 'pot icon over flame', from: 1.2, to: 14, minW: .16 }, { g: F.g, name: 'flame', from: 1.2, to: 14, minW: .05 }, { g: P1, name: 'plaque first vessel', from: 4.2, to: 14, minW: .12 }];
    finish(Wd, S, tN.gs, [W]);
    Wd.cam = shots([4.6, 4.7, 4.7], SP, 9);
    return Wd;
  }

  // ---------------------------------------------------------------- 3. BEAT 42-56: the cup cut-away, no flame; grey-blue walls, the heat bar shrinks red to blue; plaque "כלי שני"
  function s3(dur) {
    const Wd = kWf(); const S = mkBase(Wd, LC, {});
    const W = wallG(Wd, 0, PLY, 1, 3.8, 1.34);
    const CB = sub(W, .72, 0, 0); ghost(CB, 0, -.03, .1, 1.52, 1.1);
    const V = vessel(CB, 0, -.02, 'cup', 1.06), B = heatBar(W, 1.5, -.02, .72), st = steam(CB, 0, .36);
    const P1 = sub(W, -.95, .05, .02); ghost(P1, 0, 0, .1, 1.3, .5); plq(P1, 'כלי', .36, 0, .5); plq(P1, 'שני', -.3, 0, .66);
    const tN = tagN(Wd, ['המים', 'מתקררים'], 'blue');
    Wd.on(t => {
      S.idle(t); fin(W, popE(P(.2, 1.0, t)));
      const c = sm(P(1.8, 11.5, t));
      V.water(.8, 1 - c, t); B.set(1 - .78 * c, c, t); st(t, 1 - .9 * c);
      V.g.rotation.z = .02 * Math.sin(t * 2.1);
      fin(P1, popE(P(2.8, 3.6, t))); P1.rotation.z = .015 * Math.sin(t * 2);
      tN.set([0, 1.0, .1], popE(P(5.0, 5.8, t)) * pulse(t));
      S.faces(t, { talk: .2 * talkAmt(t, 71), smile: .2, look: [.5, .6] }, { talk: .8 * talkAmt(t, 31), smile: .1 - .3 * c, look: [-.3, .6] });
    });
    Wd.mustSee = [{ g: CB, name: 'cup icon and heat bar', from: 1.2, to: 14, minW: .16 }, { g: V.g, name: 'cup icon', from: 1.2, to: 14, minW: .1 }, { g: P1, name: 'plaque second vessel', from: 3.8, to: 14, minW: .12 }];
    finish(Wd, S, tN.gs, [W]);
    Wd.cam = shots([4.6, 4.7, 4.7], SP, 13);
    return Wd;
  }

  // ---------------------------------------------------------------- 4. BEAT 56-72 (16 s): the thermos slides a long way from the cup side toward the pot, stops, "?" between it and the pot, trembles
  const S4 = { cup: -2.8, from: -1.9, to: .85, pot: 2.65 };
  function s4(dur) {
    const Wd = kWf(); const S = mkBase(Wd, LC, { sx: -3.0, sy: 2.36 }); S.sign.scale.setScalar(.8);
    const W = wallG(Wd, 0, PLY, 1, 5.2, 1.34);
    const PT = vessel(W, S4.pot, -.05, 'pot', .68), CP = vessel(W, S4.cup, -.192, 'cup', .79);
    const TM = sub(W, S4.from, 0, .02); TM.userData.ic = 'slide'; ghost(TM, .06, -.05, .1, 1.46, .86);
    const V = vessel(TM, 0, .01, 'thermos', .79), B = heatBar(TM, .7, -.03, .66);
    const Q = sub(W, S4.to + 1.02, .02, .06); Q.userData.ic = 'q'; plq(Q, '?', 0, 0, .42);
    const D = sub(W, 0, .48, .03); ghost(D, 0, 0, .02, 2.95, .13); part(D, rr(3.0, .1, .04), DARK, 0, 0, 0); part(D, rect(2.94, .05), 0xffffff, 0, 0, .002);
    const df = part(D, rect(1, .05), 0x6a6f9a, 0, 0, .004), mk = part(D, rr(.09, .13, .04), DARK, 0, 0, .008);
    for (let i = 0; i <= 6; i++) part(D, rect(.022, .1), DARK, -1.47 + i * .49, 0, .006);
    const tN = tagN(Wd, ['לא', 'מתקרר'], 'gold');
    Wd.on(t => {
      S.idle(t); fin(W, popE(P(.2, 1.0, t)));
      PT.walls(1); PT.water(.72, 1, t); CP.water(.75, 0, t + 2);
      V.water(.78, 1, t); B.set(1, 0, t);
      const d = prog(t, .8, 15.2), ww = Math.max(.001, 2.94 * d); df.scale.x = ww; df.position.x = 1.47 - ww / 2; mk.position.x = 1.47 - ww;
      const go = sm(P(1.0, 4.8, t)), tr1 = sm(P(5.0, 5.6, t));
      TM.position.x = lerp(S4.from, S4.to, go) + .025 * Math.sin(t * 17) * tr1; TM.rotation.z = .035 * Math.sin(t * 15) * tr1;
      const q = popE(P(4.8, 5.5, t)); Q.visible = q > .02; Q.scale.setScalar(Math.max(.001, q) * (1 + .06 * Math.sin(t * 4)));
      tN.set([0, 1.0, .1], popE(P(8.0, 8.8, t)) * pulse(t));
      S.faces(t, { talk: .8 * talkAmt(t, 71), smile: .3, surprise: .6 * sm(P(5.4, 6.2, t)) * (1 - sm(P(9, 10, t))), look: [.6, .6] }, { talk: .2 * talkAmt(t, 31), smile: .2, look: [-.6, .6] });
    });
    Wd.mustSee = [{ g: TM, name: 'thermos icon and heat bar', from: 1.2, to: 16, minW: .14 }, { g: PT.g, name: 'pot icon', from: 1.2, to: 16, minW: .08 }, { g: CP.g, name: 'cup icon', from: 1.2, to: 16, minW: .07 }, { g: Q, name: 'plaque question', from: 6.0, to: 16, minW: .04 }, { g: D, name: 'day bar', from: 1.2, to: 16, minW: .2 }];
    finish(Wd, S, tN.gs, [W]);
    Wd.cam = shots([5.0, 5.5, 5.5], SP, 17);
    return Wd;
  }

  // ---------------------------------------------------------------- 5. BEAT 72-86 (good): between the heroes the thermos slides LEFT to the cup, a green frame closes around both; plaque + check, no tags
  function s5(dur) {
    const Wd = kWf(); const S = mkBase(Wd, LC, {});
    const W = wallG(Wd, 0, PLY, 1, 5.0, 1.34);
    const PT = vessel(W, 2.0, -.12, 'pot', .68);
    const FR = sub(W, -.02, .035, .02); FR.userData.ic = 'frame'; ghost(FR, 0, 0, .0, 2.3, 1.08);
    const CP = vessel(FR, -.68, -.22, 'cup', .79), V = vessel(FR, .95, -.24, 'thermos', .69);
    const bars = [[2.34, .05, 0, .57], [2.34, .05, 0, -.57], [.05, 1.18, 1.17, 0], [.05, 1.18, -1.17, 0]].map(([w, h, x, y]) => ({ m: part(FR, rect(w, h), GRN, x, y, .05), x, y }));
    const P1 = sub(FR, .28, .325, .06); ghost(P1, 0, 0, .1, 1.3, .44); plq(P1, 'כלי', .36, 0, .5, GRN); plq(P1, 'שני', -.3, 0, .66, GRN);
    const ck = mk3(Wd, 'check'), sk = shock(Wd, 0x66ff88);
    Wd.on(t => {
      S.idle(t); fin(W, popE(P(.2, 1.0, t)));
      PT.walls(1); PT.water(.72, 1, t); CP.water(.75, 0, t + 2); V.water(.78, .9, t);
      const go = sm(P(1.2, 3.0, t)); V.g.position.x = lerp(.95, .38, go); V.g.rotation.z = .16 * Math.sin(PI * go) + .02 * Math.sin(t * 3);
      const fr = sm(P(3.0, 4.0, t)); bars.forEach(b => { b.m.visible = fr > .02; b.m.position.set(b.x * (1 + .2 * (1 - fr)), b.y * (1 + .2 * (1 - fr)), .05); });
      const p = popE(P(3.8, 4.6, t)); P1.visible = p > .02; P1.scale.setScalar(Math.max(.001, p) * .89 * (1 + .02 * Math.sin(t * 3)));
      stamp(ck, sk, t, 4.0, W.position.x + FR.position.x - .86, PLY + .3);
      const good = sm(P(4.0, 4.8, t));
      S.faces(t, { talk: .8 * talkAmt(t, 71), smile: .3 + .7 * good, look: [.3, .6] }, { talk: .2 * talkAmt(t, 31), smile: .2 + .5 * good, look: [-.5, .6] });
    });
    Wd.mustSee = [{ g: FR, name: 'frame thermos and cup', from: 4.2, to: 14, minW: .22 }, { g: V.g, name: 'thermos icon', from: 1.2, to: 14, minW: .09 }, { g: CP.g, name: 'cup icon', from: 1.2, to: 14, minW: .07 }, { g: PT.g, name: 'pot icon', from: 1.2, to: 14, minW: .08 }, { g: P1, name: 'green plaque second vessel', from: 4.8, to: 14, minW: .1 }];
    finish(Wd, S, [ck.g], [W]);
    Wd.cam = shots([4.6, 4.7, 4.7], SP, 21);
    return Wd;
  }

  // ---------------------------------------------------------------- 6. BEAT 86-100 (good): pot over the flame (right) vs thermos on an empty line (left); check on the thermos
  function s6(dur) {
    const Wd = kWf(); const S = mkBase(Wd, LC, { sx: -3.0 });
    const W = wallG(Wd, 0, PLY, 1, 4.4, 1.34);
    const PF = sub(W, 1.4, 0, 0); ghost(PF, 0, -.06, .1, 1.52, 1.04);
    const PT = vessel(PF, 0, .1, 'pot', .93), F = flames(PF, 0, -.38, 4, .75);
    part(PF, rect(1.5, .06), DARK, 0, -.55, .02);
    const TM = sub(W, -.42, .04, 0); ghost(TM, 0, -.06, .1, 1.34, 1.04);
    const V = vessel(TM, 0, -.02, 'thermos', .92);
    part(TM, rect(1.34, .06), DARK, 0, -.55, .02);
    const ck = mk3(Wd, 'check'), sk = shock(Wd, 0x66ff88), tN = tagN(Wd, ['לא', 'על', 'האש'], 'green', { row: 1, x: -.085, y: .102, hn: .112 });
    const wall = [[3, 0x24406e, 0x6f9bd0], [4, 0x7f9cc4, 0xdcebff], [5, 0x24406e, 0x6f9bd0]].map(([i, a, b]) => ({ m: V.base[i].material, a: new THREE.Color(a), b: new THREE.Color(b) }));
    Wd.on(t => {
      S.idle(t); fin(W, popE(P(.2, 1.0, t))); F.flick(t);
      PT.walls(.97 + .03 * Math.sin(t * 5)); PT.water(.72, 1, t); V.water(.78, 1, t);
      wall.forEach(w => w.m.color.copy(w.a).lerp(w.b, .5 + .5 * Math.sin(t * 3.4))); TM.scale.setScalar(1 + .025 * Math.sin(t * 3.4) * sm(P(2, 3, t)));
      stamp(ck, sk, t, 3.6, W.position.x + TM.position.x - 1.08, PLY + .1);
      tN.set([0, 1.0, .1], popE(P(5.0, 5.8, t)) * pulse(t));
      const good = sm(P(3.6, 4.4, t));
      S.faces(t, { talk: .85 * talkAmt(t, 71), smile: .3 + .7 * good, look: [.3, .6] }, { talk: .2 * talkAmt(t, 31), smile: .2 + .6 * good, look: [-.5, .6] });
    });
    Wd.mustSee = [{ g: TM, name: 'thermos icon no flame', from: 1.2, to: 14, minW: .14 }, { g: PF, name: 'pot icon over flame', from: 1.2, to: 14, minW: .14 }, { g: F.g, name: 'flame', from: 1.2, to: 14, minW: .05 }];
    finish(Wd, S, tN.gs.concat([ck.g]), [W]);
    Wd.cam = shots([4.6, 4.7, 4.7], SP, 25);
    return Wd;
  }

  // ---------------------------------------------------------------- ANSWER 100-120: both heroes smiling, thermos and cup icons together small on the wall; no cross
  function answerBg(dur) {
    const LIFT = 1.3;
    const Wd = kWf(); const S = mkBase(Wd, LIFT, { hs: .8, bx: -1.6, nx: 1.7, sx: -2.0, sy: LIFT + 1.22 });
    const W = wallG(Wd, 2.0, 2.58, .6, 2.2, 1.1), I = sub(W, 0, 0, 0); ghost(I, 0, 0, .1, 2.1, .9);
    const T = vessel(I, -.42, 0, 'thermos', .8), C = vessel(I, .66, 0, 'cup', .8);
    Wd.on(t => {
      S.idle(t); T.water(.75, 1, t); C.water(.75, 0, t + 2); I.scale.setScalar(1 + .04 * Math.sin(t * 2.6));
      S.faces(t, { talk: .25 * talkAmt(t, 71), smile: 1, look: [.3, 0] }, { talk: .1 * talkAmt(t, 31), smile: .9, look: [-.3, 0] });
    });
    finish(Wd, S, [], [W]); Wd.mustSee = heroSee(S, 20, 1); Wd.ansD = 6.4;
    Wd.camAns = cuts([[20, HH(crane([0, 1.6, -1.0], { dur: 20, dist0: 5.2, dist1: 4.8, h0: .3, h1: .5, a0: 8, a1: -6, fov0: 42, fov1: 42, ease: 'out' }), 28)]]);
    return Wd;
  }

  return { hook, scenes: [s1, s2, s3, s4, s5, s6], answer: answerBg };
};

// yomit-56 story (30/12/2026) - not to distress a friend (by speech, deed or hint). Talking objects only. Storyboard: storyboards_v57.md section A.
// Built from yomit-55 (room, frame-fit block, tags, two heroes, judged check, answer camera). Flat shapes = the silhouette check (sil.py).
window.STORY = function (K) {
  const { THREE, box, cyl, ball, mkWorld, cuts, pullOut, truck, crane, insert, handheld, punch, pushIn, face, talkAmt,
          mark3d, shock, popE, ease, prog, lerp, texPlane, bill, fitText, FONT, glowAt, arcPt } = K;
  const PI = Math.PI, sm = ease.sm, P = (a, b, t) => prog(t, a, b);
  const HH = (c, sd) => handheld(c, .03, sd);
  const cl = (x, a, b) => Math.min(b, Math.max(a, x));
  const WZ = -1.87, WP = -1.885;                     // wall plates: texts just in front of the wall (face at -1.9); backing plates 0.015 in front, wall material, no outline
  const WALLC = 0xdbeaf1;
  const RED = 0xd42a2a, GRN = 0x3f9a4a, GOLD = 0xffd060, BLU = 0x2f6ad0, GREY = 0x9a9a9a;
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
  const drawTag = (text, st) => (c, W, H) => {
    c.fillStyle = st[0]; c.beginPath(); c.roundRect(W * .03, H * .06, W * .94, H * .88, H * .3); c.fill(); c.lineWidth = H * .07; c.strokeStyle = st[2]; c.stroke();
    c.direction = 'rtl'; c.textAlign = 'center'; c.textBaseline = 'middle'; const f = fitText(c, text, { maxW: W * .86, maxLines: 1, max: H * .62, min: H * .2, lh: 1.1 });
    c.font = `700 ${f.size}px ${FONT}`; c.fillStyle = st[1]; c.fillText(f.lines[0] || '', W / 2, H * .54);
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
  // N words = N text planes (one canvas per word), placed as one block, right-to-left (the first word on the right)
  const tagN = (Wd, words, style) => {
    const ww = .5, hh = .36, gp = .03, n = words.length, W = ww * n + gp * (n - 1);
    const os = words.map(w1 => bb(Wd, ww, hh, drawTag(w1, ST[style]), 360));
    return { gs: os.map(o => o.g), set(pos, sc) {
      if (!Wd.camObj || sc <= .01) { os.forEach(o => o.set(pos, 0)); return; }
      const r = placeFit(Wd, pos, W, hh, sc, .3 * n, .3, 0), rt = new THREE.Vector3(1, 0, 0).applyQuaternion(Wd.camObj.quaternion);
      os.forEach((o, i) => { const off = ((n - 1) / 2 - i) * (ww + gp) * r.s; o.set([r.p[0] + rt.x * off, r.p[1] + rt.y * off, r.p[2] + rt.z * off], r.s); });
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
  const SH = {"heart":[["#5a0f14",[[0.0,0.361],[0.002,0.378],[0.013,0.424],[0.043,0.491],[0.096,0.566],[0.174,0.633],[0.272,0.679],[0.384,0.694],[0.5,0.674],[0.607,0.619],[0.694,0.535],[0.75,0.43],[0.77,0.313],[0.75,0.193],[0.694,0.075],[0.607,-0.038],[0.5,-0.144],[0.384,-0.246],[0.272,-0.342],[0.174,-0.433],[0.096,-0.518],[0.043,-0.591],[0.013,-0.648],[0.002,-0.685],[0.0,-0.698],[-0.002,-0.685],[-0.013,-0.648],[-0.043,-0.591],[-0.096,-0.518],[-0.174,-0.433],[-0.272,-0.342],[-0.384,-0.246],[-0.5,-0.144],[-0.607,-0.038],[-0.694,0.075],[-0.75,0.193],[-0.77,0.313],[-0.75,0.43],[-0.694,0.535],[-0.607,0.619],[-0.5,0.674],[-0.384,0.694],[-0.272,0.679],[-0.174,0.633],[-0.096,0.566],[-0.043,0.491],[-0.013,0.424],[-0.002,0.378]]],["#e3262f",[[0.0,0.333],[0.002,0.348],[0.012,0.391],[0.04,0.453],[0.089,0.522],[0.16,0.584],[0.251,0.626],[0.355,0.64],[0.461,0.621],[0.56,0.571],[0.64,0.493],[0.692,0.396],[0.71,0.288],[0.692,0.178],[0.64,0.069],[0.56,-0.035],[0.461,-0.133],[0.355,-0.226],[0.251,-0.315],[0.16,-0.4],[0.089,-0.477],[0.04,-0.545],[0.012,-0.598],[0.002,-0.632],[0.0,-0.643],[-0.002,-0.632],[-0.012,-0.598],[-0.04,-0.545],[-0.089,-0.477],[-0.16,-0.4],[-0.251,-0.315],[-0.355,-0.226],[-0.461,-0.133],[-0.56,-0.035],[-0.64,0.069],[-0.692,0.178],[-0.71,0.288],[-0.692,0.396],[-0.64,0.493],[-0.56,0.571],[-0.461,0.621],[-0.355,0.64],[-0.251,0.626],[-0.16,0.584],[-0.089,0.522],[-0.04,0.453],[-0.012,0.391],[-0.002,0.348]]]],"crack":[["#1a0b0d",[[0.054,0.395],[-0.098,0.209],[0.142,0.034],[-0.058,-0.205],[0.102,-0.331],[0.008,-0.539],[-0.068,-0.501],[0.018,-0.349],[-0.142,-0.195],[0.058,0.026],[-0.182,0.191],[-0.014,0.445]]]],"zig":[["#24202e",[[-0.396,-0.038],[-0.227,0.18],[-0.12,-0.098],[0.0,0.183],[0.12,-0.098],[0.227,0.18],[0.396,-0.038],[0.324,-0.082],[0.253,0.1],[0.12,-0.183],[0.0,0.098],[-0.12,-0.183],[-0.253,0.1],[-0.324,-0.082]]]],"bubble":[["#1f2a44",[[0.67,0.2],[0.663,0.252],[0.643,0.3],[0.611,0.341],[0.57,0.373],[0.522,0.393],[0.47,0.4],[-0.47,0.4],[-0.522,0.393],[-0.57,0.373],[-0.611,0.341],[-0.643,0.3],[-0.663,0.252],[-0.67,0.2],[-0.67,-0.2],[-0.663,-0.252],[-0.643,-0.3],[-0.611,-0.341],[-0.57,-0.373],[-0.522,-0.393],[-0.47,-0.4],[0.47,-0.4],[0.522,-0.393],[0.57,-0.373],[0.611,-0.341],[0.643,-0.3],[0.663,-0.252],[0.67,-0.2]]],["#1f2a44",[[0.097,-0.33],[0.457,-0.33],[0.477,-0.61]]],["#fff6da",[[0.63,0.16],[0.623,0.212],[0.603,0.26],[0.571,0.301],[0.53,0.333],[0.482,0.353],[0.43,0.36],[-0.43,0.36],[-0.482,0.353],[-0.53,0.333],[-0.571,0.301],[-0.603,0.26],[-0.623,0.212],[-0.63,0.16],[-0.63,-0.16],[-0.623,-0.212],[-0.603,-0.26],[-0.571,-0.301],[-0.53,-0.333],[-0.482,-0.353],[-0.43,-0.36],[0.43,-0.36],[0.482,-0.353],[0.53,-0.333],[0.571,-0.301],[0.603,-0.26],[0.623,-0.212],[0.63,-0.16]]],["#fff6da",[[0.137,-0.33],[0.417,-0.33],[0.477,-0.53]]]],"pencil":[["#2b2b33",[[-0.83,0],[-0.56,0.14],[0.83,0.14],[0.83,-0.14],[-0.56,-0.14]]],["#e6bd88",[[-0.78,0],[-0.555,0.11],[-0.555,-0.11]]],["#33333c",[[-0.79,0],[-0.69,0.05],[-0.69,-0.05]]],["#ffcc22",[[0.475,0.1],[0.475,0.103],[0.474,0.105],[0.472,0.107],[0.47,0.109],[0.468,0.11],[0.465,0.11],[-0.545,0.11],[-0.548,0.11],[-0.55,0.109],[-0.552,0.107],[-0.554,0.105],[-0.555,0.103],[-0.555,0.1],[-0.555,-0.1],[-0.555,-0.103],[-0.554,-0.105],[-0.552,-0.107],[-0.55,-0.109],[-0.548,-0.11],[-0.545,-0.11],[0.465,-0.11],[0.468,-0.11],[0.47,-0.109],[0.472,-0.107],[0.474,-0.105],[0.475,-0.103],[0.475,-0.1]]],["#e0a800",[[0.475,0.015],[0.475,0.018],[0.474,0.02],[0.472,0.022],[0.47,0.024],[0.468,0.025],[0.465,0.025],[-0.545,0.025],[-0.548,0.025],[-0.55,0.024],[-0.552,0.022],[-0.554,0.02],[-0.555,0.018],[-0.555,0.015],[-0.555,-0.015],[-0.555,-0.018],[-0.554,-0.02],[-0.552,-0.022],[-0.55,-0.024],[-0.548,-0.025],[-0.545,-0.025],[0.465,-0.025],[0.468,-0.025],[0.47,-0.024],[0.472,-0.022],[0.474,-0.02],[0.475,-0.018],[0.475,-0.015]]],["#b9bec9",[[0.605,0.11],[0.605,0.113],[0.604,0.115],[0.602,0.117],[0.6,0.119],[0.598,0.12],[0.595,0.12],[0.485,0.12],[0.482,0.12],[0.48,0.119],[0.478,0.117],[0.476,0.115],[0.475,0.113],[0.475,0.11],[0.475,-0.11],[0.475,-0.113],[0.476,-0.115],[0.478,-0.117],[0.48,-0.119],[0.482,-0.12],[0.485,-0.12],[0.595,-0.12],[0.598,-0.12],[0.6,-0.119],[0.602,-0.117],[0.604,-0.115],[0.605,-0.113],[0.605,-0.11]]],["#8b909c",[[0.552,0.115],[0.552,0.116],[0.552,0.117],[0.551,0.119],[0.55,0.119],[0.549,0.12],[0.547,0.12],[0.533,0.12],[0.531,0.12],[0.53,0.119],[0.529,0.119],[0.528,0.117],[0.528,0.116],[0.528,0.115],[0.528,-0.115],[0.528,-0.116],[0.528,-0.117],[0.529,-0.119],[0.53,-0.119],[0.531,-0.12],[0.533,-0.12],[0.547,-0.12],[0.549,-0.12],[0.55,-0.119],[0.551,-0.119],[0.552,-0.117],[0.552,-0.116],[0.552,-0.115]]],["#ff8fae",[[0.81,0.055],[0.808,0.071],[0.802,0.085],[0.792,0.097],[0.78,0.107],[0.766,0.113],[0.75,0.115],[0.66,0.115],[0.644,0.113],[0.63,0.107],[0.618,0.097],[0.608,0.085],[0.602,0.071],[0.6,0.055],[0.6,-0.055],[0.602,-0.071],[0.608,-0.085],[0.618,-0.097],[0.63,-0.107],[0.644,-0.113],[0.66,-0.115],[0.75,-0.115],[0.766,-0.113],[0.78,-0.107],[0.792,-0.097],[0.802,-0.085],[0.808,-0.071],[0.81,-0.055]]]],"arrow":[["#2b2b33",[[0.738,-0.063],[0.661,0.013],[0.587,0.08],[0.513,0.14],[0.441,0.193],[0.369,0.238],[0.299,0.277],[0.231,0.308],[0.164,0.332],[0.098,0.35],[0.033,0.36],[-0.03,0.364],[-0.093,0.362],[-0.155,0.353],[-0.216,0.337],[-0.277,0.315],[-0.337,0.286],[-0.397,0.249],[-0.458,0.206],[-0.517,0.156],[-0.578,0.097],[-0.662,0.183],[-0.598,0.245],[-0.531,0.301],[-0.463,0.35],[-0.394,0.391],[-0.323,0.425],[-0.251,0.452],[-0.178,0.47],[-0.104,0.481],[-0.029,0.484],[0.047,0.48],[0.123,0.467],[0.2,0.447],[0.276,0.419],[0.353,0.384],[0.431,0.342],[0.508,0.292],[0.586,0.235],[0.665,0.171],[0.744,0.1],[0.822,0.023]]],["#2b2b33",[[-0.83,-0.09],[-0.74,0.27],[-0.49,0.04]]]],"scroll":[["#8a6a2a",[[1.68,0.58],[1.679,0.59],[1.675,0.6],[1.668,0.608],[1.66,0.615],[1.65,0.619],[1.64,0.62],[-1.64,0.62],[-1.65,0.619],[-1.66,0.615],[-1.668,0.608],[-1.675,0.6],[-1.679,0.59],[-1.68,0.58],[-1.68,-0.58],[-1.679,-0.59],[-1.675,-0.6],[-1.668,-0.608],[-1.66,-0.615],[-1.65,-0.619],[-1.64,-0.62],[1.64,-0.62],[1.65,-0.619],[1.66,-0.615],[1.668,-0.608],[1.675,-0.6],[1.679,-0.59],[1.68,-0.58]]],["#fdf0c8",[[1.67,0.56],[1.669,0.568],[1.666,0.575],[1.661,0.581],[1.655,0.586],[1.648,0.589],[1.64,0.59],[-1.64,0.59],[-1.648,0.589],[-1.655,0.586],[-1.661,0.581],[-1.666,0.575],[-1.669,0.568],[-1.67,0.56],[-1.67,-0.56],[-1.669,-0.568],[-1.666,-0.575],[-1.661,-0.581],[-1.655,-0.586],[-1.648,-0.589],[-1.64,-0.59],[1.64,-0.59],[1.648,-0.589],[1.655,-0.586],[1.661,-0.581],[1.666,-0.575],[1.669,-0.568],[1.67,-0.56]]],["#8a6a2a",[[-1.61,0.59],[-1.614,0.618],[-1.625,0.645],[-1.642,0.668],[-1.665,0.685],[-1.692,0.696],[-1.72,0.7],[-1.74,0.7],[-1.768,0.696],[-1.795,0.685],[-1.818,0.668],[-1.835,0.645],[-1.846,0.618],[-1.85,0.59],[-1.85,-0.59],[-1.846,-0.618],[-1.835,-0.645],[-1.818,-0.668],[-1.795,-0.685],[-1.768,-0.696],[-1.74,-0.7],[-1.72,-0.7],[-1.692,-0.696],[-1.665,-0.685],[-1.642,-0.668],[-1.625,-0.645],[-1.614,-0.618],[-1.61,-0.59]]],["#e9cf8e",[[-1.64,0.585],[-1.643,0.607],[-1.651,0.628],[-1.665,0.645],[-1.683,0.659],[-1.703,0.667],[-1.725,0.67],[-1.735,0.67],[-1.757,0.667],[-1.777,0.659],[-1.795,0.645],[-1.809,0.628],[-1.817,0.607],[-1.82,0.585],[-1.82,-0.585],[-1.817,-0.607],[-1.809,-0.628],[-1.795,-0.645],[-1.777,-0.659],[-1.757,-0.667],[-1.735,-0.67],[-1.725,-0.67],[-1.703,-0.667],[-1.683,-0.659],[-1.665,-0.645],[-1.651,-0.628],[-1.643,-0.607],[-1.64,-0.585]]],["#8a6a2a",[[1.85,0.59],[1.846,0.618],[1.835,0.645],[1.818,0.668],[1.795,0.685],[1.768,0.696],[1.74,0.7],[1.72,0.7],[1.692,0.696],[1.665,0.685],[1.642,0.668],[1.625,0.645],[1.614,0.618],[1.61,0.59],[1.61,-0.59],[1.614,-0.618],[1.625,-0.645],[1.642,-0.668],[1.665,-0.685],[1.692,-0.696],[1.72,-0.7],[1.74,-0.7],[1.768,-0.696],[1.795,-0.685],[1.818,-0.668],[1.835,-0.645],[1.846,-0.618],[1.85,-0.59]]],["#e9cf8e",[[1.82,0.585],[1.817,0.607],[1.809,0.628],[1.795,0.645],[1.777,0.659],[1.757,0.667],[1.735,0.67],[1.725,0.67],[1.703,0.667],[1.683,0.659],[1.665,0.645],[1.651,0.628],[1.643,0.607],[1.64,0.585],[1.64,-0.585],[1.643,-0.607],[1.651,-0.628],[1.665,-0.645],[1.683,-0.659],[1.703,-0.667],[1.725,-0.67],[1.735,-0.67],[1.757,-0.667],[1.777,-0.659],[1.795,-0.645],[1.809,-0.628],[1.817,-0.607],[1.82,-0.585]]]],"ray":[["#e8a400",[[0,-0.035],[0.26,-0.065],[0.26,0.065],[0,0.035]]]],"bag":[["#1f2a44",[[-0.61,0.45],[-0.613,0.476],[-0.623,0.5],[-0.639,0.521],[-0.66,0.537],[-0.684,0.547],[-0.71,0.55],[-0.77,0.55],[-0.796,0.547],[-0.82,0.537],[-0.841,0.521],[-0.857,0.5],[-0.867,0.476],[-0.87,0.45],[-0.87,0.15],[-0.867,0.124],[-0.857,0.1],[-0.841,0.079],[-0.82,0.063],[-0.796,0.053],[-0.77,0.05],[-0.71,0.05],[-0.684,0.053],[-0.66,0.063],[-0.639,0.079],[-0.623,0.1],[-0.613,0.124],[-0.61,0.15]]],["#2f68c4",[[-0.64,0.44],[-0.643,0.461],[-0.651,0.48],[-0.663,0.497],[-0.68,0.509],[-0.699,0.517],[-0.72,0.52],[-0.76,0.52],[-0.781,0.517],[-0.8,0.509],[-0.817,0.497],[-0.829,0.48],[-0.837,0.461],[-0.84,0.44],[-0.84,0.16],[-0.837,0.139],[-0.829,0.12],[-0.817,0.103],[-0.8,0.091],[-0.781,0.083],[-0.76,0.08],[-0.72,0.08],[-0.699,0.083],[-0.68,0.091],[-0.663,0.103],[-0.651,0.12],[-0.643,0.139],[-0.64,0.16]]],["#1f2a44",[[0.87,0.45],[0.867,0.476],[0.857,0.5],[0.841,0.521],[0.82,0.537],[0.796,0.547],[0.77,0.55],[0.71,0.55],[0.684,0.547],[0.66,0.537],[0.639,0.521],[0.623,0.5],[0.613,0.476],[0.61,0.45],[0.61,0.15],[0.613,0.124],[0.623,0.1],[0.639,0.079],[0.66,0.063],[0.684,0.053],[0.71,0.05],[0.77,0.05],[0.796,0.053],[0.82,0.063],[0.841,0.079],[0.857,0.1],[0.867,0.124],[0.87,0.15]]],["#2f68c4",[[0.84,0.44],[0.837,0.461],[0.829,0.48],[0.817,0.497],[0.8,0.509],[0.781,0.517],[0.76,0.52],[0.72,0.52],[0.699,0.517],[0.68,0.509],[0.663,0.497],[0.651,0.48],[0.643,0.461],[0.64,0.44],[0.64,0.16],[0.643,0.139],[0.651,0.12],[0.663,0.103],[0.68,0.091],[0.699,0.083],[0.72,0.08],[0.76,0.08],[0.781,0.083],[0.8,0.091],[0.817,0.103],[0.829,0.12],[0.837,0.139],[0.84,0.16]]],["#1f2a44",[[0.73,0.66],[0.723,0.712],[0.703,0.76],[0.671,0.801],[0.63,0.833],[0.582,0.853],[0.53,0.86],[-0.53,0.86],[-0.582,0.853],[-0.63,0.833],[-0.671,0.801],[-0.703,0.76],[-0.723,0.712],[-0.73,0.66],[-0.73,0.2],[-0.723,0.148],[-0.703,0.1],[-0.671,0.059],[-0.63,0.027],[-0.582,0.007],[-0.53,0.0],[0.53,0.0],[0.582,0.007],[0.63,0.027],[0.671,0.059],[0.703,0.1],[0.723,0.148],[0.73,0.2]]],["#3f7fe0",[[0.695,0.65],[0.689,0.697],[0.671,0.74],[0.642,0.777],[0.605,0.806],[0.562,0.824],[0.515,0.83],[-0.515,0.83],[-0.562,0.824],[-0.605,0.806],[-0.642,0.777],[-0.671,0.74],[-0.689,0.697],[-0.695,0.65],[-0.695,0.21],[-0.689,0.163],[-0.671,0.12],[-0.642,0.083],[-0.605,0.054],[-0.562,0.036],[-0.515,0.03],[0.515,0.03],[0.562,0.036],[0.605,0.054],[0.642,0.083],[0.671,0.12],[0.689,0.163],[0.695,0.21]]],["#1f2a44",[[0.68,0.62],[0.673,0.672],[0.653,0.72],[0.621,0.761],[0.58,0.793],[0.532,0.813],[0.48,0.82],[-0.48,0.82],[-0.532,0.813],[-0.58,0.793],[-0.621,0.761],[-0.653,0.72],[-0.673,0.672],[-0.68,0.62],[-0.68,0.36],[-0.673,0.308],[-0.653,0.26],[-0.621,0.219],[-0.58,0.187],[-0.532,0.167],[-0.48,0.16],[0.48,0.16],[0.532,0.167],[0.58,0.187],[0.621,0.219],[0.653,0.26],[0.673,0.308],[0.68,0.36]]],["#2456b0",[[0.655,0.615],[0.649,0.662],[0.631,0.705],[0.602,0.742],[0.565,0.771],[0.522,0.789],[0.475,0.795],[-0.475,0.795],[-0.522,0.789],[-0.565,0.771],[-0.602,0.742],[-0.631,0.705],[-0.649,0.662],[-0.655,0.615],[-0.655,0.365],[-0.649,0.318],[-0.631,0.275],[-0.602,0.238],[-0.565,0.209],[-0.522,0.191],[-0.475,0.185],[0.475,0.185],[0.522,0.191],[0.565,0.209],[0.602,0.238],[0.631,0.275],[0.649,0.318],[0.655,0.365]]],["#1f2a44",[[0.27,0.88],[0.269,0.889],[0.265,0.897],[0.26,0.905],[0.253,0.91],[0.244,0.914],[0.235,0.915],[-0.235,0.915],[-0.244,0.914],[-0.253,0.91],[-0.26,0.905],[-0.265,0.897],[-0.269,0.889],[-0.27,0.88],[-0.27,0.85],[-0.269,0.841],[-0.265,0.833],[-0.26,0.825],[-0.253,0.82],[-0.244,0.816],[-0.235,0.815],[0.235,0.815],[0.244,0.816],[0.253,0.82],[0.26,0.825],[0.265,0.833],[0.269,0.841],[0.27,0.85]]],["#c9a45a",[[0.24,0.868],[0.239,0.874],[0.237,0.88],[0.233,0.886],[0.228,0.89],[0.221,0.892],[0.215,0.893],[-0.215,0.893],[-0.221,0.892],[-0.227,0.89],[-0.233,0.886],[-0.237,0.88],[-0.239,0.874],[-0.24,0.868],[-0.24,0.862],[-0.239,0.856],[-0.237,0.85],[-0.233,0.844],[-0.228,0.84],[-0.221,0.838],[-0.215,0.837],[0.215,0.837],[0.221,0.838],[0.228,0.84],[0.233,0.844],[0.237,0.849],[0.239,0.856],[0.24,0.862]]],["#16336e",[[-0.425,0.35],[-0.426,0.355],[-0.428,0.36],[-0.431,0.364],[-0.435,0.367],[-0.44,0.369],[-0.445,0.37],[-0.515,0.37],[-0.52,0.369],[-0.525,0.367],[-0.529,0.364],[-0.532,0.36],[-0.534,0.355],[-0.535,0.35],[-0.535,0.19],[-0.534,0.185],[-0.532,0.18],[-0.529,0.176],[-0.525,0.173],[-0.52,0.171],[-0.515,0.17],[-0.445,0.17],[-0.44,0.171],[-0.435,0.173],[-0.431,0.176],[-0.428,0.18],[-0.426,0.185],[-0.425,0.19]]],["#7a5a00",[[-0.385,0.205],[-0.386,0.213],[-0.389,0.22],[-0.394,0.226],[-0.4,0.231],[-0.407,0.234],[-0.415,0.235],[-0.545,0.235],[-0.553,0.234],[-0.56,0.231],[-0.566,0.226],[-0.571,0.22],[-0.574,0.213],[-0.575,0.205],[-0.575,0.115],[-0.574,0.107],[-0.571,0.1],[-0.566,0.094],[-0.56,0.089],[-0.553,0.086],[-0.545,0.085],[-0.415,0.085],[-0.407,0.086],[-0.4,0.089],[-0.394,0.094],[-0.389,0.1],[-0.386,0.107],[-0.385,0.115]]],["#ffd24a",[[-0.402,0.193],[-0.403,0.199],[-0.406,0.205],[-0.41,0.21],[-0.415,0.214],[-0.421,0.217],[-0.427,0.217],[-0.532,0.217],[-0.539,0.217],[-0.545,0.214],[-0.55,0.21],[-0.554,0.205],[-0.557,0.199],[-0.557,0.193],[-0.557,0.128],[-0.557,0.121],[-0.554,0.115],[-0.55,0.11],[-0.545,0.106],[-0.539,0.103],[-0.532,0.103],[-0.427,0.103],[-0.421,0.103],[-0.415,0.106],[-0.41,0.11],[-0.406,0.115],[-0.403,0.121],[-0.402,0.128]]],["#16336e",[[-0.445,0.174],[-0.445,0.177],[-0.446,0.178],[-0.447,0.18],[-0.449,0.181],[-0.451,0.182],[-0.453,0.182],[-0.507,0.182],[-0.509,0.182],[-0.511,0.181],[-0.513,0.18],[-0.514,0.178],[-0.515,0.177],[-0.515,0.174],[-0.515,0.146],[-0.515,0.143],[-0.514,0.142],[-0.513,0.14],[-0.511,0.139],[-0.509,0.138],[-0.507,0.138],[-0.453,0.138],[-0.451,0.138],[-0.449,0.139],[-0.447,0.14],[-0.446,0.142],[-0.445,0.143],[-0.445,0.146]]],["#16336e",[[0.535,0.35],[0.534,0.355],[0.532,0.36],[0.529,0.364],[0.525,0.367],[0.52,0.369],[0.515,0.37],[0.445,0.37],[0.44,0.369],[0.435,0.367],[0.431,0.364],[0.428,0.36],[0.426,0.355],[0.425,0.35],[0.425,0.19],[0.426,0.185],[0.428,0.18],[0.431,0.176],[0.435,0.173],[0.44,0.171],[0.445,0.17],[0.515,0.17],[0.52,0.171],[0.525,0.173],[0.529,0.176],[0.532,0.18],[0.534,0.185],[0.535,0.19]]],["#7a5a00",[[0.575,0.205],[0.574,0.213],[0.571,0.22],[0.566,0.226],[0.56,0.231],[0.553,0.234],[0.545,0.235],[0.415,0.235],[0.407,0.234],[0.4,0.231],[0.394,0.226],[0.389,0.22],[0.386,0.213],[0.385,0.205],[0.385,0.115],[0.386,0.107],[0.389,0.1],[0.394,0.094],[0.4,0.089],[0.407,0.086],[0.415,0.085],[0.545,0.085],[0.553,0.086],[0.56,0.089],[0.566,0.094],[0.571,0.1],[0.574,0.107],[0.575,0.115]]],["#ffd24a",[[0.557,0.193],[0.557,0.199],[0.554,0.205],[0.55,0.21],[0.545,0.214],[0.539,0.217],[0.532,0.217],[0.427,0.217],[0.421,0.217],[0.415,0.214],[0.41,0.21],[0.406,0.205],[0.403,0.199],[0.402,0.193],[0.402,0.128],[0.403,0.121],[0.406,0.115],[0.41,0.11],[0.415,0.106],[0.421,0.103],[0.427,0.103],[0.532,0.103],[0.539,0.103],[0.545,0.106],[0.55,0.11],[0.554,0.115],[0.557,0.121],[0.557,0.128]]],["#16336e",[[0.515,0.174],[0.515,0.177],[0.514,0.178],[0.513,0.18],[0.511,0.181],[0.509,0.182],[0.507,0.182],[0.453,0.182],[0.451,0.182],[0.449,0.181],[0.447,0.18],[0.446,0.178],[0.445,0.177],[0.445,0.174],[0.445,0.146],[0.445,0.143],[0.446,0.142],[0.447,0.14],[0.449,0.139],[0.451,0.138],[0.453,0.138],[0.507,0.138],[0.509,0.138],[0.511,0.139],[0.513,0.14],[0.514,0.142],[0.515,0.143],[0.515,0.146]]]]};
  // ---------------------------------------------------------------- props: heroes = brown CHUMASH book upright (LEFT) + low wide blue SCHOOLBAG (the friend, RIGHT), both on the counter itself
  const DARK = 0x2b2b33, CREAM = 0xfff4d2;
  const noShadow = m => { m.g.traverse(o => { o.castShadow = false; }); return m; };
  const mk3 = (Wd, k) => { const m = noShadow(mark3d(Wd, k, .5)); ghost(m.g, 0, 0, .01, .34, .34); return m; };
  const word = (g, text, col, w, h, x, y, z) => { const m = texPlane(w, h, drawText(text, col), { cw: 256 }); m.position.set(x, y, z || .03); g.add(m); return m; };
  const sub = (par, x, y, z) => { const g = new THREE.Group(); g.position.set(x || 0, y || 0, z || 0); par.add(g); return g; };
  // the same outline points as the silhouette check (sil.py): flat layers [colour, points]
  const art = (par, layers, x, y, k, z) => {
    const g = sub(par, x || 0, y || 0, z || 0); g.scale.set(k || 1, k || 1, 1);
    layers.forEach(([c, pts], i) => { const s = new THREE.Shape(); pts.forEach(([a, b], j) => j ? s.lineTo(a, b) : s.moveTo(a, b)); part(g, new THREE.ShapeGeometry(s), parseInt(c.slice(1), 16), 0, 0, i * .0012); });
    return g;
  };
  function mkBase(Wd, L, o) {
    o = o || {};
    const hs = .9, bx = o.bx === undefined ? -1.75 : o.bx, nx = o.nx === undefined ? 1.75 : o.nx;
    const add = (m, p) => { m.position.set(p[0], p[1], p[2]); Wd.add(m); return m; };
    add(box(14, 6, .3, WALLC), [0, 3, -2.05]);
    for (let i = -8; i <= 8; i++) add(box(.014, 6, .004, 0xb3cfda, { ink: false }), [i * .8, 3, -1.898]);
    for (let j = 1; j <= 7; j++) add(box(14, .014, .004, 0xb3cfda, { ink: false }), [0, j * .8, -1.898]);
    add(box(14, .12, 6, 0xcfc6b8), [0, -.06, .5]);
    add(box(7.6, L, 2.25, 0xb98a5e), [0, L / 2, -.775]);
    // hero 1: the brown CHUMASH standing upright on its bottom edge, left; the face is on the front cover
    const BN = new THREE.Group(); BN.position.set(bx, L, HZ0); BN.scale.setScalar(hs * .92); Wd.add(BN);
    const cov = 0x7b4b27, edge = 0x4d2c14, bxx = (w, h, d, c, p) => BN.add(box(w, h, d, c, { pos: p }));
    bxx(.74, .94, .12, 0xf3ead2, [0, .5, 0]); bxx(.8, 1.0, .04, edge, [0, .5, -.08]); bxx(.07, 1.0, .2, edge, [.385, .5, 0]);
    bxx(.8, 1.0, .035, cov, [0, .5, .09]);
    for (const y of [.9, .1]) bxx(.66, .045, .012, 0xe0b34a, [0, y, .112]);
    for (const x of [-.3, .3]) bxx(.045, .62, .012, 0xe0b34a, [x, .5, .112]);
    const bw = word(BN, 'חומש', '#ffe9a8', .46, .15, 0, .8, .12);
    const ng = new THREE.Group(); BN.add(ng); ghost(ng, 0, .61, .13, .76, .68);
    const bnF = face(Wd, { w: .5, parent: BN, pos: [0, .46, .122], seed: 31 });
    // hero 2: the SCHOOLBAG: low, wider than tall, side pockets, big darker flap, two gold buckles, a flat grip flush on top
    const BT = new THREE.Group(); BT.position.set(nx, L, HZ0); BT.scale.setScalar(hs); Wd.add(BT);
    const bs = new THREE.Shape(); SH.bag[5][1].forEach(([a, b], j) => j ? bs.lineTo(a, b) : bs.moveTo(a, b));
    const body = new THREE.Mesh(new THREE.ExtrudeGeometry(bs, { depth: .28, bevelEnabled: false }), flat(0x2a5cae)); body.position.z = -.14; body.castShadow = true; BT.add(body);
    art(BT, SH.bag, 0, 0, 1, .15);
    const tg = new THREE.Group(); BT.add(tg); ghost(tg, 0, .45, .19, 1.66, .88);
    const btF = face(Wd, { w: .56, parent: BT, pos: [0, .52, .2], seed: 71 });
    const S = { BT, BN, bw, tg, ng, btF, bnF };
    // a = the book, b = the schoolbag
    S.faces = (t, a, b) => { bnF.set(t, a); btF.set(t, b); };
    S.idle = t => { BN.rotation.z = .02 * Math.sin(t * 1.7); BT.rotation.z = .008 * Math.sin(t * 1.3 + 1); };
    return S;
  }
  // ---------------------------------------------------------------- flat wall icons
  const item = (Wd, name, x, y, z) => { const g = new THREE.Group(); g.position.set(x, y, WZ + (z || .03)); g.userData.box = name; Wd.add(g); return g; };
  // a plaque with one word (one text plane per word)
  function pq(par, text, x, y, w, fill, h) {
    h = h || .46; const g = sub(par, x, y, .03);
    part(g, rr(w + .05, h, .09), DARK, 0, 0, .008); const f = part(g, rr(w, h - .05, .07), fill || 0xfff0b0, 0, 0, .012);
    word(g, text, INK, w - .06, Math.min(.36, h - .08), 0, 0, .022);
    return { g, f };
  }
  const popG = (g, t, t0, amp) => { const k = popE(P(t0, t0 + .7, t)); g.visible = k > .02; g.scale.setScalar(Math.max(.001, k) * (1 + (amp || 0) * Math.sin(t * 3))); };
  const glowR = (par, w, h, col) => tr(part(par, rr(w, h, .16), col || 0xffb020, 0, 0, -.006));
  const BRIGHT = new THREE.Color(0xe3262f), DULL = new THREE.Color(0x8d5457);
  // the flat red HEART = the state of the friend. set(t, hurt 0..1): hurt = 80%, dull red, a dark zigzag crack in front
  function heartI(Wd, x, y, k) {
    const g = item(Wd, 'heart', x, y), h = sub(g, 0, 0, 0); ghost(h, 0, 0, .001, 1.54, 1.38);
    const a = art(h, SH.heart, 0, 0, 1, .004), cr = art(h, SH.crack, 0, 0, 1, .02);
    const set = (t, hurt, col) => {
      a.children[1].material.color.copy(BRIGHT).lerp(DULL, col === undefined ? hurt : col);
      cr.visible = hurt > .05; cr.scale.set(1, Math.max(.01, Math.min(1, hurt * 1.6)), 1);
      h.scale.setScalar(k * (1 - .2 * hurt) * (1 + (hurt > .5 ? .012 * Math.sin(t * 9) : .04 * Math.pow(Math.sin(t * 2.6), 4))));
    };
    set(0, 0);
    return { g, h, set };
  }
  // the speech BUBBLE with a tail; inside: a dark zigzag, or three dark dots
  function bubbleI(Wd, x, y, dots, k) {
    const g = item(Wd, 'bubble', x, y), b = sub(g, 0, 0, 0); b.scale.setScalar(k || 1); ghost(b, 0, 0, .001, 1.34, .8);
    art(b, SH.bubble, 0, 0, 1, .004);
    let z = null; const d = [];
    if (dots) for (let i = 0; i < 3; i++) d.push(part(b, circ(.085), 0x24202e, (i - 1) * .3, 0, .02));
    else z = art(b, SH.zig, 0, 0, 1.15, .02);
    return { g, b, z, d };
  }
  const shots = (d, sp, sd, ty) => { ty = ty || 1.37; return cuts([
    [d[0], HH(punch(truck([sp[0][0], ty, -.3], { dur: d[0], dist0: (sp[0][1] + .25), dist1: (sp[0][1] + .25) - .15, h0: .65, h1: .55, a0: -5, a1: 4, fov0: 42, fov1: 42 }), [2.5]), sd)],
    [d[1], HH(pushIn([sp[1][0] + .06, ty, -.3], { dur: d[1], dist0: (sp[1][1] + .25), dist1: (sp[1][1] + .25) - .2, h0: .85, h1: .7, a0: 5, a1: -3, fov0: 42, fov1: 42 }), sd + 1)],
    [d[2], HH(insert([sp[2][0] - .04, ty, -.3], { dur: d[2], dist0: (sp[2][1] + .25), dist1: (sp[2][1] + .25) - .1, h0: .4, h1: .3, a0: -4, a1: 3, fov0: 40, fov1: 40 }), sd + 2)]
  ]); };
  const finish = (Wd, S, occ, fixed) => { Wd.heroes = [S.BT, S.BN]; Wd.center = [0, 0]; Wd.occ = occ; Wd.fixed = fixed; };
  const wob = t => .06 * Math.sin(t * 3);
  const SP = [[-.05, 5.3], [0, 5.15], [0, 5.05]];
  // a check / cross that is a CHILD of the thing it judges (local position), with its shock ring
  const stamp = (ck, sk, t, t0, host, lp) => {
    ck.set(lp, popE(P(t0, t0 + .7, t)) * (.66 + .04 * Math.sin(t * 4)), wob(t));
    host.updateWorldMatrix(true, false); const w = host.localToWorld(new THREE.Vector3(lp[0], lp[1], lp[2] - .05)); sk.set([w.x, w.y, w.z], P(t0, t0 + .7, t), .7);
  };
  const C0 = new THREE.Color(0xfff0b0), CR = new THREE.Color(0xff8a80), CPALE = new THREE.Color(0xe9e6da), CLG = new THREE.Color(0xffdf6a);
  const redden = (pl, k) => pl.f.material.color.copy(C0).lerp(CR, k);

  // ---------------------------------------------------------------- 0. HOOK 0-14: close-up on the schoolbag, pull out to both heroes, the bubble and the heart; "?"
  function hook(dur) {
    const Wd = kWf(); const S = mkBase(Wd, LC + .17, {});
    const H = heartI(Wd, -.68, 2.24, .62), B = bubbleI(Wd, .68, 2.38, false, .8);
    const qT = tag(Wd, '?', 'grey', .6);
    Wd.on(t => {
      S.idle(t); popG(H.g, t, 2.9, 0); popG(B.g, t, 3.2, 0); H.set(t, 0);
      S.bw.visible = t > 2.9; B.g.position.x = .68 - .16 * Math.pow(Math.sin(PI * P(5, 14, t) * 2), 2);
      S.faces(t, { talk: t > 2 ? .7 * talkAmt(t, 31) : 0, smile: .1, look: [.6, .5] }, { talk: t > 8 ? .45 * talkAmt(t, 71) : 0, smile: .2, look: [-.6 * Math.sin(t * .7), .5] });
      qT.set([0, 1.55, -1.6], popE(P(6.0, 6.8, t)) * (1 + .09 * Math.sin(t * 4)), .08 * Math.sin(t * 3));
    });
    Wd.mustSee = [{ g: S.tg, name: 'schoolbag', from: .3, to: 14, minW: .05 }, { g: S.ng, name: 'chumash', from: 3.5, to: 14, minW: .05 }, { g: H.g, name: 'heart', from: 3.8, to: 14, minW: .08 }, { g: B.g, name: 'bubble', from: 4.2, to: 14, minW: .1 }];
    finish(Wd, S, [qT.g], [H.g, B.g]); Wd.noQ = true;
    Wd.cam = cuts([
      [3, HH(pullOut([1.55, .98, -.3], { dur: 3, dist0: 4.1, dist1: 4.6, h0: .15, h1: .35, a0: 8, a1: -4, fov0: 36, fov1: 40 }), 1)],
      [5, HH(punch(truck([0, 1.22, -.3], { dur: 5, dist0: 6.05, dist1: 5.9, h0: .65, h1: .55, a0: -5, a1: 4, fov0: 42, fov1: 42 }), [1.3]), 2)],
      [6, HH(pullOut([0, 1.18, -.3], { dur: 6, dist0: 5.85, dist1: 6.25, h0: .5, h1: .8, a0: 5, a1: -4, fov0: 42, fov1: 42 }), 3)]
    ]);
    return Wd;
  }

  // ---------------------------------------------------------------- 1. BEAT 14-28: the scroll plate, "ולא תונו איש את עמיתו" light gold right to left; the whole heart beats at the left
  function s1(dur) {
    const Wd = kWf(); const S = mkBase(Wd, LC, {});
    const SC = item(Wd, 'plaque pasuk', .5, 2.4), sc = art(SC, SH.scroll, 0, 0, 1, 0); sc.scale.y = .92;
    const WG = sub(SC, 0, 0, .01); ghost(WG, 0, 0, .001, 3.3, 1.04);
    const words = [['ולא', 1.08, .27], ['תונו', 0, .27], ['איש', -1.08, .27], ['את', .55, -.27], ['עמיתו', -.55, -.27]].map(w => pq(WG, w[0], w[1], w[2], .98, 0xe9e6da, .48));
    const H = heartI(Wd, -2.12, 2.42, .66);
    Wd.on(t => {
      S.idle(t); popG(SC, t, .3, 0); popG(H.g, t, .8, 0); H.set(t, 0);
      words.forEach((w, i) => { const k = sm(P(1.6 + i * 1.2, 2.2 + i * 1.2, t)); w.f.material.color.copy(CPALE).lerp(CLG, k); w.g.scale.setScalar(1 + .025 * k * Math.sin(t * 3 - i)); });
      S.faces(t, { talk: .8 * talkAmt(t, 31), smile: .4, look: [t < 8 ? .7 : .2, .6] }, { talk: .2 * talkAmt(t, 71), smile: .6, look: [t < 8 ? -.3 : -.8, .6] });
    });
    Wd.mustSee = [{ g: WG, name: 'pasuk words', from: 1.2, to: 14, minW: .34 }, { g: H.g, name: 'heart', from: 1.6, to: 14, minW: .1 }];
    finish(Wd, S, [], [SC, H.g]);
    Wd.cam = shots([4.6, 4.7, 4.7], SP, 5, 1.45);
    return Wd;
  }

  // ---------------------------------------------------------------- 2. BEAT 28-42 (bad): the zigzag leaves the bubble and reaches the heart; the heart is hurt; "דיבור"; red cross on the bubble
  function s2(dur) {
    const Wd = kWf(); const S = mkBase(Wd, LC, {});
    const H = heartI(Wd, -1.5, 2.38, .95), B = bubbleI(Wd, 1.35, 2.46, false, 1.22);
    const PL = item(Wd, 'plaque dibur', -.08, 2.68); pq(PL, 'דיבור', 0, 0, 1.0);
    const fly = sub(Wd, 1.35, 2.3, WZ + .1); art(fly, SH.zig, 0, 0, 1.15, 0);
    const ck = mk3(Wd, 'cross'), sk = shock(Wd, 0xff6666); B.g.add(ck.g);
    Wd.on(t => {
      S.idle(t); popG(B.g, t, .3, 0); popG(H.g, t, .5, 0); popG(PL, t, 1.4, .02);
      const u = sm(P(2.4, 4.4, t)), hurt = sm(P(4.3, 5.1, t));
      fly.visible = t > 2.4 && u < .995; fly.position.set(lerp(1.35, -1.5, u), 2.3 + .03 * Math.sin(t * 14), WZ + .1);
      B.z.visible = t < 2.4 || t > 6; B.z.rotation.z = .08 * Math.sin(t * 8);
      H.set(t, hurt);
      stamp(ck, sk, t, 4.4, B.g, [1.26, 0, .12]);
      const bad = sm(P(4.4, 5.2, t));
      S.faces(t, { talk: .8 * talkAmt(t, 31), smile: .1 - .7 * bad, surprise: bad * (1 - .6 * P(7, 9, t)), look: [t < 2.4 ? .6 : -.4, .6] }, { talk: .2 * talkAmt(t, 71), smile: .3 - .9 * bad, surprise: bad * (1 - .7 * P(6, 8, t)), look: [t < 2.4 ? .2 : -.7, .5] });
    });
    Wd.mustSee = [{ g: B.g, name: 'bubble', from: 1.2, to: 14, minW: .16 }, { g: H.g, name: 'heart', from: 1.4, to: 14, minW: .12 }, { g: PL, name: 'plaque dibur', from: 2.2, to: 14, minW: .08 }, { g: ck.g, name: 'red cross', from: 5.0, to: 14, minW: .03 }];
    finish(Wd, S, [ck.g], [B.g, H.g, PL]);
    Wd.cam = shots([4.6, 4.7, 4.7], [[0, 5.35], [-.03, 5.2], [.03, 5.1]], 9, 1.45);
    return Wd;
  }

  // ---------------------------------------------------------------- 3. BEAT 42-56 (bad): the schoolbag's pencil is pulled away behind a panel edge; the heart is hurt; red cross on "מעשה"
  function s3(dur) {
    const Wd = kWf(); const S = mkBase(Wd, LC, {});
    const H = heartI(Wd, -.15, 2.34, .94);
    const PC = item(Wd, 'pencil', 1.75, 2.06, .05); ghost(PC, 0, 0, .001, 1.66, .3); art(PC, SH.pencil, 0, 0, 1, .004);
    // the wall-coloured panel at the far left, with a shaded edge
    const PN = sub(Wd, -3.4, 2.06, WZ + .1); part(PN, rect(1.9, .72), WALLC, 0, 0, 0); part(PN, rect(.07, .76), 0x7fa3b4, .97, 0, .002); part(PN, rect(1.9, .05), 0x9fc0ce, 0, .37, .002); part(PN, rect(1.9, .05), 0x9fc0ce, 0, -.37, .002);
    const PL = item(Wd, 'plaque maase', 1.35, 2.68); const pl = pq(PL, 'מעשה', 0, 0, .98);
    const ck = mk3(Wd, 'cross'), sk = shock(Wd, 0xff6666); PL.add(ck.g);
    Wd.on(t => {
      S.idle(t); popG(H.g, t, .3, 0); popG(PC, t, .4, 0); popG(PL, t, 1.6, 0);
      const u = sm(P(2.2, 3.4, t)), x = lerp(1.75, -2.75, u);
      PC.position.x = x; PC.position.y = 2.06 - .66 * Math.max(0, 1 - (x / 1.5) * (x / 1.5)) + .015 * Math.sin(t * 3);
      PC.rotation.z = .015 * Math.sin(t * 2.4);
      const hurt = sm(P(2.9, 3.5, t)); H.set(t, hurt);
      redden(pl, sm(P(3.8, 4.5, t)));
      stamp(ck, sk, t, 4.2, PL, [.96, 0, .12]);
      const bad = sm(P(3.0, 3.8, t));
      S.faces(t, { talk: .8 * talkAmt(t, 31), smile: .1 - .7 * bad, surprise: bad * (1 - .6 * P(8, 10, t)), look: [t < 3 ? .7 : -.5, .6] }, { talk: .2 * talkAmt(t, 71), smile: .4 - 1.0 * bad, surprise: bad * (1 - .7 * P(7, 9, t)), look: [t < 3 ? .1 : -.8, .6] });
    });
    Wd.mustSee = [{ g: PC, name: 'pencil', from: 0, to: 2.2, minW: .16 }, { g: H.g, name: 'heart', from: 1.2, to: 14, minW: .12 }, { g: PL, name: 'plaque maase', from: 2.4, to: 14, minW: .08 }, { g: ck.g, name: 'red cross', from: 4.9, to: 14, minW: .03 }];
    finish(Wd, S, [ck.g], [H.g, PL, PC]);
    Wd.cam = shots([4.6, 4.7, 4.7], [[0, 5.35], [-.04, 5.2], [.04, 5.1]], 13, 1.45);
    return Wd;
  }

  // ---------------------------------------------------------------- 4. BEAT 56-72 (16 s, bad): only three dots, a curved arrow goes to the heart; the heart is hurt; red cross on "רמז"
  function s4(dur) {
    const Wd = kWf(); const S = mkBase(Wd, LC, {});
    const H = heartI(Wd, -1.5, 2.38, .95), B = bubbleI(Wd, 1.45, 2.46, true, 1.22);
    const AR = sub(Wd, .68, 2.44, WZ + .06), ar = art(AR, SH.arrow, -.69, 0, .88, 0); ghost(ar, 0, .16, .02, 1.66, .56);
    const PL = item(Wd, 'plaque remez', -.55, 1.42); const pl = pq(PL, 'רמז', 0, 0, .9);
    const ck = mk3(Wd, 'cross'), sk = shock(Wd, 0xff6666); PL.add(ck.g);
    Wd.on(t => {
      S.idle(t); popG(B.g, t, .3, 0); popG(H.g, t, .5, 0); popG(PL, t, 1.6, 0);
      B.d.forEach((d, i) => { d.scale.setScalar(Math.max(.001, popE(P(.8 + i * .4, 1.3 + i * .4, t))) * (1 + .18 * Math.max(0, Math.sin(t * 4 - i * 1.3)))); });
      const u = sm(P(2.6, 4.2, t)); AR.visible = u > .02; AR.scale.set(Math.max(.001, u), Math.max(.001, u) * (1 + .03 * Math.sin(t * 3)), 1);
      const hurt = sm(P(4.2, 5.0, t)); H.set(t, hurt);
      redden(pl, sm(P(3.8, 4.5, t)));
      stamp(ck, sk, t, 4.6, PL, [.92, 0, .12]);
      const bad = sm(P(4.3, 5.1, t));
      S.faces(t, { talk: .8 * talkAmt(t, 31), smile: .1 - .7 * bad, surprise: bad * (1 - .6 * P(7, 9, t)), look: [t < 2.6 ? .6 : -.5, .6] }, { talk: .2 * talkAmt(t, 71), smile: .3 - .9 * bad, surprise: bad * (1 - .7 * P(6, 8, t)), look: [-.6, .5] });
    });
    Wd.mustSee = [{ g: B.g, name: 'bubble with dots', from: 1.4, to: 16, minW: .16 }, { g: H.g, name: 'heart', from: 1.4, to: 16, minW: .12 }, { g: AR, name: 'curved arrow', from: 4.4, to: 16, minW: .14 }, { g: PL, name: 'plaque remez', from: 2.4, to: 16, minW: .08 }, { g: ck.g, name: 'red cross', from: 5.2, to: 16, minW: .03 }];
    finish(Wd, S, [ck.g], [B.g, H.g, PL]);
    Wd.cam = shots([5.0, 5.5, 5.5], [[0, 5.35], [-.03, 5.2], [.03, 5.1]], 17, 1.45);
    return Wd;
  }

  // ---------------------------------------------------------------- 5. BEAT 72-86 (bad): doubt: the heart swings bright / dull with "?"; the bubble starts toward it and is stopped; "אסור"; red cross on the bubble
  function s5(dur) {
    const Wd = kWf(); const S = mkBase(Wd, LC, {});
    const H = heartI(Wd, -.86, 2.26, .9), B = bubbleI(Wd, 2.05, 2.45);
    const Q = item(Wd, 'tag q', -1.97, 2.4); pq(Q, '?', 0, 0, .5, 0xffffff, .66);
    const SF = item(Wd, 'plaque safek', -1.08, 1.25); pq(SF, 'ספק', 0, 0, .9);
    const AS = item(Wd, 'plaque asur', .49, 2.45), halo = glowR(AS, 1.1, .6, 0xff3020), as = pq(AS, 'אסור', 0, 0, .92);
    const ck = mk3(Wd, 'cross'), sk = shock(Wd, 0xff6666); B.g.add(ck.g);
    Wd.on(t => {
      S.idle(t); popG(H.g, t, .3, 0); popG(B.g, t, .5, 0); popG(Q, t, 1.0, .05); popG(SF, t, 1.4, 0); popG(AS, t, 3.6, 0);
      H.set(t, 0, .5 - .5 * Math.cos(t * 1.7));
      const u = sm(P(1.8, 3.4, t)), jolt = P(3.4, 3.5, t) * (1 - P(3.5, 4.4, t));
      B.g.position.x = lerp(2.05, 1.75, u) + .07 * jolt * Math.sin(t * 30);
      B.z.rotation.z = .08 * Math.sin(t * 8) * (1 - .6 * P(3.4, 4.4, t));
      const r = sm(P(3.6, 4.3, t)); redden(as, r); halo.visible = r > .08; halo.material.opacity = r * (.6 + .3 * Math.sin(t * 4));
      stamp(ck, sk, t, 4.1, B.g, [1.14, 0, .12]);
      const bad = sm(P(3.8, 4.6, t));
      S.faces(t, { talk: .8 * talkAmt(t, 31), smile: .1 - .7 * bad, surprise: bad * (1 - .6 * P(7, 9, t)), look: [t < 3.6 ? .2 : .7, .6] }, { talk: .2 * talkAmt(t, 71), smile: .2 - .8 * bad, surprise: bad * (1 - .7 * P(6, 8, t)), look: [-.6, .6] });
    });
    Wd.mustSee = [{ g: H.g, name: 'heart', from: 1.2, to: 14, minW: .14 }, { g: SF, name: 'plaque safek', from: 2.2, to: 14, minW: .08 }, { g: B.g, name: 'bubble', from: 1.4, to: 14, minW: .1 }, { g: AS, name: 'plaque asur', from: 4.4, to: 14, minW: .08 }, { g: ck.g, name: 'red cross', from: 4.7, to: 14, minW: .03 }];
    finish(Wd, S, [ck.g], [H.g, B.g, SF, AS, Q]);
    Wd.cam = shots([4.6, 4.7, 4.7], [[0, 5.3], [-.03, 5.15], [.03, 5.05]], 21, 1.45);
    return Wd;
  }

  // ---------------------------------------------------------------- 6. BEAT 86-100 (good): the zigzag fades, the bubble moves back; "נמנעים"; the heart grows whole with gold rays; green check beside the heart
  function s6(dur) {
    const Wd = kWf(); const S = mkBase(Wd, LC, {});
    const H = heartI(Wd, -.092, 2.23, .985), B = bubbleI(Wd, 1.42, 2.42);
    const rays = [40, 12, -12, 140, 168].map(a => { const c = Math.cos(a * PI / 180), s = Math.sin(a * PI / 180), g = sub(H.g, c * .78, s * .74, .01); art(g, SH.ray, 0, 0, 1, 0); g.rotation.z = Math.atan2(s * .92, c * .8); return g; });
    const PL = item(Wd, 'plaque nimnaim', -2.2, 2.675); pq(PL, 'נמנעים', 0, 0, 1.12, 0xfff0b0, .48);
    const ck = mk3(Wd, 'check'), sk = shock(Wd, 0x66ff88); H.g.add(ck.g);
    Wd.on(t => {
      S.idle(t); popG(H.g, t, .3, 0); popG(B.g, t, .3, 0); popG(PL, t, 1.6, .02);
      const f = sm(P(1.2, 3.0, t)); B.z.visible = f < .97; B.z.scale.setScalar(1.15 * (1 - f) + .001);
      B.g.position.x = lerp(1.42, 1.95, sm(P(2.0, 4.0, t))); B.g.position.y = 2.42 + .02 * Math.sin(t * 1.8);
      const good = sm(P(2.6, 4.0, t)); H.set(t, 0); H.h.scale.multiplyScalar(.82 + .18 * good);
      rays.forEach((r, i) => { const k = sm(P(3.4 + i * .15, 4.0 + i * .15, t)); r.visible = k > .02; r.scale.setScalar(Math.max(.001, k) * (1 + .22 * Math.sin(t * 4 - i))); });
      stamp(ck, sk, t, 4.0, H.g, [-1.22, -.12, .12]);
      S.faces(t, { talk: .8 * talkAmt(t, 31), smile: .4 + .6 * good, look: [.6, .6] }, { talk: .25 * talkAmt(t, 71), smile: .2 + .8 * good, look: [-.6, .6] });
    });
    Wd.mustSee = [{ g: H.h, name: 'heart', from: 4.2, to: 14, minW: .16 }, { g: PL, name: 'plaque nimnaim', from: 2.4, to: 14, minW: .08 }, { g: B.g, name: 'quiet bubble', from: 1.2, to: 14, minW: .1 }, { g: ck.g, name: 'green check', from: 4.6, to: 14, minW: .03 }];
    finish(Wd, S, [ck.g], [H.g, B.g, PL]);
    Wd.cam = shots([4.6, 4.7, 4.7], [[0, 5.3], [-.03, 5.15], [.03, 5.05]], 25, 1.45);
    return Wd;
  }

  // ---------------------------------------------------------------- ANSWER 100-120: both heroes smiling beside the card; the whole bright heart; no cross, no crack
  function answerBg(dur) {
    const Wd = kWf(); const S = mkBase(Wd, LC + .48, { bx: -3.05, nx: 3.05 });
    const H = heartI(Wd, 3.5, 3.02, .66);
    Wd.on(t => {
      S.idle(t); H.set(t, 0); H.g.scale.setScalar(1 + .025 * Math.sin(t * 2.6));
      S.faces(t, { talk: .25 * talkAmt(t, 31), smile: 1, look: [.5, 0] }, { talk: .1 * talkAmt(t, 71), smile: 1, look: [-.5, 0] });
    });
    finish(Wd, S, [], [H.g]); Wd.center = [0, 1.6]; Wd.ansD = 6.4;
    Wd.mustSee = [{ g: S.ng, name: 'chumash', from: 1, to: 19.9, minW: .04 }, { g: S.tg, name: 'schoolbag', from: 1, to: 19.9, minW: .05 }, { g: H.g, name: 'heart', from: 1.5, to: 19.9, minW: .07 }];
    Wd.camAns = cuts([[20, HH(crane([0, 1.8, .4], { dur: 20, dist0: 7.0, dist1: 6.85, h0: 0, h1: .3, a0: 2, a1: -2, fov0: 42, fov1: 42, ease: 'out' }), 25)]]);
    return Wd;
  }

  return { hook, scenes: [s1, s2, s3, s4, s5, s6], answer: answerBg };
};

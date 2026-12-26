/* The pie logo in 3D, drawn flat: solid colours, no lighting, no cast shadows, like the logo itself.
   One canvas, driven by a single number `s`:
   0 the logo, 1 the logo opened into six stages, 2..7 one stage each, 8 the logo again.
   Nothing here is a picture of the software: the small models illustrate audit concepts. */
window.AuditScene = function (canvas, opt) {
  'use strict';
  var T = window.THREE, RM = opt.reduced, PI = Math.PI;
  var renderer;
  try { renderer = new T.WebGLRenderer({ canvas: canvas, alpha: true, antialias: true, powerPreference: 'high-performance' }); }
  catch (e) { return null; }
  var scene = new T.Scene(), cam = new T.PerspectiveCamera(20, 1, 1, 80);
  var C = { white: 0xffffff, sky: 0xbfe0f7, blue: 0x8cc4ee, mid: 0x3a8fd0, navy: 0x0b3a66 }, SIDE = new T.Color(0x8cc4ee), NAVY_SIDE = new T.Color(0x072746);
  var col = {}, mat = {};
  /* flat paint: one colour on top, one darker tint on the sides */
  function paint(hex) {
    var c = new T.Color(hex), m = new T.ShaderMaterial({ uniforms: { c: { value: c } },
      vertexShader: 'varying float u;void main(){u=normalize(mat3(modelMatrix)*normal).y;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
      fragmentShader: 'uniform vec3 c;varying float u;void main(){gl_FragColor=vec4(mix(c*vec3(.74,.87,.965),c,smoothstep(.52,.58,u)),1.);}' });
    m.color = c; return m;
  }
  Object.keys(C).forEach(function (k) { col[k] = new T.Color(C[k]); mat[k] = paint(C[k]); });
  function own(k) { return paint(C[k]); }

  var rig = new T.Group(), pie = new T.Group(); scene.add(rig); rig.add(pie);
  var floor = (function () {
    var c = document.createElement('canvas'), g, x = c.getContext('2d'); c.width = c.height = 128;
    g = x.createRadialGradient(64, 64, 0, 64, 64, 64); g.addColorStop(0, 'rgba(30,104,168,.30)'); g.addColorStop(.6, 'rgba(30,104,168,.12)'); g.addColorStop(1, 'rgba(30,104,168,0)');
    x.fillStyle = g; x.fillRect(0, 0, 128, 128);
    var m = new T.Mesh(new T.PlaneGeometry(6, 6), new T.MeshBasicMaterial({ map: new T.CanvasTexture(c), transparent: true, depthWrite: false }));
    m.rotation.x = -PI / 2; m.position.y = -1; scene.add(m); return m;
  })();

  /* ---- slices ---- */
  var R = 2, H = .4, N = 26, slices = [];
  /* Every slice has two outlines with the same number of points: an even sixth of the pie,
     and its share of the logo. Morphing between them turns the logo into the six stages. */
  var K = R / 37.75, LOGO = 2.304, A1 = Math.atan2(35.407, 13.093), A0 = Math.atan2(9.32, 36.581);
  function outline(n) {
    var six = [[0, 0]], logo = [], j, a, al = LOGO + n * PI / 3 * dir, cs = Math.cos(al), sn = Math.sin(al);
    for (j = 0; j <= N; j++) { a = -PI / 6 + j / N * PI / 3; six.push([Math.sin(a) * R, Math.cos(a) * R]); }
    var inv = function (x, y) { x *= K; y *= K; return [x * cs - y * sn, x * sn + y * cs]; };
    if (n === 0) {
      var p = [28.212, -47.874], q = [50.561, -23.053], mx = (p[0] + q[0]) / 2, my = (p[1] + q[1]) / 2, dx = q[0] - p[0], dy = q[1] - p[1], L = Math.hypot(dx, dy), h = Math.sqrt(37.75 * 37.75 - L * L / 4);
      var c = [mx - dy / L * h, my + dx / L * h], b0 = Math.atan2(q[1] - c[1], q[0] - c[0]), b1 = Math.atan2(p[1] - c[1], p[0] - c[0]);
      logo.push(inv(11.519, -10.372));
      for (j = 0; j <= N; j++) { a = b0 + (b1 - b0) * j / N; logo.push(inv(c[0] + 37.75 * Math.cos(a), c[1] + 37.75 * Math.sin(a))); }
    } else {
      /* the five other slices share the notch and split the rest of the circle */
      var k = dir > 0 ? n - 1 : 5 - n, span = (2 * PI - (A1 - A0)) / 5, s0 = A1 + k * span;
      logo.push(inv(-4.458, 4.014));
      for (j = 0; j <= N; j++) { a = s0 + j / N * span; logo.push(inv(37.75 * Math.cos(a), -37.75 * Math.sin(a))); }
    }
    return [six, logo];
  }
  function shapeSlice(sl, n) {
    var o = outline(n), g = new T.BufferGeometry(), build = function (p) {
      var v = [], j, wall = function (a, b) { v.push(a[0], H, a[1], a[0], 0, a[1], b[0], 0, b[1], a[0], H, a[1], b[0], 0, b[1], b[0], H, b[1]); };
      for (j = 1; j <= N; j++) v.push(p[0][0], H, p[0][1], p[j][0], H, p[j][1], p[j + 1][0], H, p[j + 1][1]);
      for (j = 1; j <= N; j++) wall(p[j], p[j + 1]);
      wall(p[0], p[1]); wall(p[N + 1], p[0]);
      return new T.Float32BufferAttribute(v, 3);
    };
    g.setAttribute('position', build(o[0])); g.morphAttributes.position = [build(o[1])];
    g.addGroup(0, N * 3, 0); g.addGroup(N * 3, N * 6, 1); g.addGroup(N * 9, 6, 2); g.addGroup(N * 9 + 6, 6, 3);
    if (sl.mesh.geometry) sl.mesh.geometry.dispose();
    sl.mesh.geometry = g; sl.mesh.updateMorphTargets();
  }
  var dir = 1;
  for (var i = 0; i < 6; i++) {
    var arm = new T.Group(), mover = new T.Group(), ms = [0, 1, 2, 3].map(function () { return new T.MeshBasicMaterial({ side: T.DoubleSide }); });
    var m = new T.Mesh(new T.BufferGeometry(), ms); m.frustumCulled = false; mover.add(m); arm.add(mover); pie.add(arm);
    slices.push({ arm: arm, mover: mover, mesh: m, ms: ms, parts: [], tick: null });
  }

  /* ---- small parts ---- */
  var cache = {};
  function boxG(w, h, d, r) {
    var k = [w, h, d, r].join(); if (cache[k]) return cache[k];
    var b = Math.min(r, h / 2 - .001, .03), x = w / 2 - b, z = d / 2 - b, q = Math.max(.001, r - b), s = new T.Shape();
    s.moveTo(-x + q, -z); s.lineTo(x - q, -z); s.quadraticCurveTo(x, -z, x, -z + q); s.lineTo(x, z - q); s.quadraticCurveTo(x, z, x - q, z);
    s.lineTo(-x + q, z); s.quadraticCurveTo(-x, z, -x, z - q); s.lineTo(-x, -z + q); s.quadraticCurveTo(-x, -z, -x + q, -z);
    var g = new T.ExtrudeGeometry(s, { depth: h - 2 * b, bevelEnabled: true, bevelSize: b, bevelThickness: b, bevelSegments: 2, curveSegments: 5 });
    g.translate(0, 0, b); g.rotateX(-PI / 2); return (cache[k] = g);
  }
  function add(i, geo, material, x, y, z, delay, axis) {
    var o = new T.Mesh(geo, material);
    return put(i, o, x, y, z, delay, axis);
  }
  function put(i, o, x, y, z, delay, axis) {
    o.position.set(x, H + y, z); slices[i].mover.add(o);
    slices[i].parts.push({ o: o, d: delay || 0, y: axis === 'y' }); return o;
  }
  var clamp = function (v) { return v < 0 ? 0 : v > 1 ? 1 : v; };
  var smooth = function (v) { v = clamp(v); return v * v * (3 - 2 * v); };
  var back = function (v) { v = clamp(v); var c = 1.5; return 1 + (c + 1) * Math.pow(v - 1, 3) + c * Math.pow(v - 1, 2); };
  var mix = function (a, b, t) { return a + (b - a) * t; };

  /* 1 planning: a year of twelve tiles, audits placed on it, highest risk first */
  (function () {
    var h = [.62, .5, 0, .4, .32, 0, .25, .2, 0, .14, 0, .1], blocks = [];
    for (var n = 0; n < 12; n++) {
      var x = (n % 4 - 1.5) * .29, z = 1 + Math.floor(n / 4) * .29;
      add(0, boxG(.25, .04, .25, .04), mat.white, x, 0, z, n * .03);
      if (h[n]) blocks.push(add(0, boxG(.17, h[n], .17, .03), n < 2 ? mat.mid : n < 7 ? mat.blue : mat.sky, x, .04, z, .3 + n * .045, 'y'));
    }
    slices[0].tick = function (t) { blocks.forEach(function (b, n) { b.position.y = H + .04 + Math.max(0, Math.sin(t * 1.6 - n * .55)) * .035; }); };
  })();

  /* 2 risk and control: a 5x5 matrix, one marker stepping from inherent to residual risk */
  (function () {
    var ht = function (a, b) { return .05 + .021 * (a + 1) * (b + 1); }, at = function (a, b) { return [(a - 2) * .215, (2 - b) * .215 + 1.36]; };
    for (var a = 0; a < 5; a++) for (var b = 0; b < 5; b++) {
      var v = (a + 1) * (b + 1), p = at(a, b);
      add(1, boxG(.195, ht(a, b), .195, .025), v > 14 ? mat.mid : v > 7 ? mat.blue : v > 3 ? mat.sky : mat.white, p[0], 0, p[1], (a + b) * .06, 'y');
    }
    var ball = add(1, new T.SphereGeometry(.088, 28, 20), mat.navy, 0, 0, 0, .75), path = [[4, 4], [3, 3], [2, 2], [1, 1], [0, 1]];
    slices[1].tick = function (t) {
      var u = RM ? 4 : Math.min(4, Math.max(0, (t % 5.4) * 1.25 - .8)), k = Math.min(3, Math.floor(u)), f = smooth(u - k);
      var p = at(path[k][0], path[k][1]), q = at(path[k + 1][0], path[k + 1][1]);
      ball.position.set(mix(p[0], q[0], f), H + mix(ht(path[k][0], path[k][1]), ht(path[k + 1][0], path[k + 1][1]), f) + .088 + Math.sin(f * PI) * .16, mix(p[1], q[1], f));
    };
  })();

  /* 3 fieldwork: a population, the sample drawn from it, and the working papers */
  (function () {
    var g = new T.SphereGeometry(.058, 20, 14), pegs = [], cols = [6, 7, 8], sets = [[1, 5, 9, 16, 19], [3, 7, 11, 14, 20], [0, 4, 10, 13, 17]];
    cols.forEach(function (c, r) { for (var n = 0; n < c; n++) { var o = add(2, g, own('white'), (n - (c - 1) / 2) * .16, .058, .98 + r * .17, pegs.length * .02); pegs.push({ o: o, k: 0 }); } });
    for (var n = 0; n < 5; n++) { var sh = add(2, boxG(.52, .03, .34, .02), n === 4 ? mat.white : n % 2 ? mat.sky : mat.white, (n % 2 ? .015 : -.01), n * .036, 1.66, .5 + n * .07); sh.rotation.y = (n - 2) * .05; }
    [.3, .36, .22].forEach(function (w, n) { add(2, boxG(w, .012, .03, .006), n ? mat.blue : mat.mid, -.19 + w / 2, .176, 1.58 + n * .075, .95).rotation.y = .1; });
    slices[2].tick = function (t, dt) {
      var set = sets[RM ? 0 : Math.floor(t / 2.6) % 3];
      pegs.forEach(function (p, n) {
        p.k += ((set.indexOf(n) >= 0 ? 1 : 0) - p.k) * Math.min(1, dt * 6);
        p.o.position.y = H + .058 + p.k * .2; p.o.material.color.copy(col.white).lerp(col.mid, p.k);
      });
    };
  })();

  /* 4 findings: one record and the four things attached to it */
  (function () {
    var doc = new T.Group(), sheet = new T.Mesh(boxG(.78, .05, 1, .05), mat.white); doc.add(sheet);
    [[.3, .1, -.36, 'mid'], [.56, .045, -.2, 'sky'], [.56, .045, -.1, 'sky'], [.4, .045, 0, 'sky'], [.56, .045, .16, 'sky'], [.48, .045, .26, 'sky'], [.24, .07, .39, 'blue']].forEach(function (l) {
      var o = new T.Mesh(boxG(l[0], .02, l[1], .015), mat[l[3]]); o.position.set(-.29 + l[0] / 2, .045, l[2]); doc.add(o);
    });
    doc.rotation.x = PI / 2 - .32; put(3, doc, 0, .5, 1.24, .1);
    var disc = new T.CylinderGeometry(.115, .115, .05, 36), rod = new T.CylinderGeometry(.012, .012, 1, 8), pts = [];
    [[-.68, .72, 'mid'], [-.72, .26, 'blue'], [.68, .72, 'blue'], [.72, .26, 'mid']].forEach(function (d, n) {
      var o = add(3, disc, mat[d[2]], d[0], d[1], 1.42, .45 + n * .13); o.rotation.x = PI / 2 - .32;
      var r = add(3, rod, mat.sky, d[0] * .76, d[1] - .02, 1.36, .4 + n * .13); r.rotation.z = PI / 2; r.userData.sy = .24; pts.push(o);
    });
    slices[3].tick = function (t) { pts.forEach(function (o, n) { o.position.y = H + [.72, .26, .72, .26][n] + Math.sin(t * 1.3 + n * 1.4) * .025; }); };
  })();

  /* 5 follow-up: an action rolls from open to closed */
  (function () {
    var xs = [-.72, -.24, .24, .72], zs = [1.3, 1.5, 1.5, 1.3], pads = [], curve = new T.CatmullRomCurve3(xs.map(function (x, n) { return new T.Vector3(x, 0, zs[n]); }));
    add(4, new T.TubeGeometry(curve, 40, .028, 8), mat.sky, 0, .05, 0, .1);
    xs.forEach(function (x, n) { pads.push(add(4, new T.CylinderGeometry(.17, .18, .09, 40), own('white'), x, .045, zs[n], .15 + n * .12)); });
    var ball = add(4, new T.SphereGeometry(.095, 28, 20), mat.blue, 0, 0, 0, .7);
    var s = new T.Shape(); s.moveTo(-.2, .02); s.lineTo(-.12, .1); s.lineTo(-.04, .02); s.lineTo(.17, .24); s.lineTo(.25, .16); s.lineTo(-.04, -.14); s.closePath();
    var cg = new T.ExtrudeGeometry(s, { depth: .06, bevelEnabled: true, bevelSize: .012, bevelThickness: .012, bevelSegments: 2 });
    var holder = new T.Group(), ck = new T.Mesh(cg, mat.white); ck.position.z = -.03; holder.add(ck); put(4, holder, .72, .42, 1.3, .8);
    slices[4].tick = function (t, dt) {
      var u = RM ? 1 : smooth(((t % 6) - .5) / 3.2), p = curve.getPoint(u);
      ball.position.set(p.x, H + .185, p.z);
      pads.forEach(function (o, n) { var hit = u >= n / 3 - .02 ? 1 : 0; o.material.color.lerp(hit ? col.mid : col.white, Math.min(1, dt * 7)); });
      var done = u > .985 ? 1 : 0; ck.userData.k = mix(ck.userData.k || 0, done, Math.min(1, dt * 8));
      ck.scale.setScalar(Math.max(.001, ck.userData.k)); ck.rotation.y = (1 - ck.userData.k) * 3;
    };
  })();

  /* 6 reporting: open findings falling, coverage filling */
  (function () {
    var bars = [], sets = [[.72, .6, .47, .34, .2], [.6, .66, .4, .26, .14], [.74, .52, .5, .3, .17]];
    for (var n = 0; n < 5; n++) bars.push(add(5, boxG(.13, 1, .13, .025), n > 2 ? mat.blue : mat.mid, -.62 + n * .175, 0, 1.38, .1 + n * .08, 'y'));
    bars.forEach(function (b, n) { b.userData.h = sets[0][n]; });
    add(5, boxG(.98, .035, .3, .03), mat.white, -.27, 0, 1.38, 0);
    var g = new T.Group(), a = new T.Mesh(new T.TorusGeometry(.27, .05, 16, 60), mat.white), b = new T.Mesh(new T.TorusGeometry(.27, .068, 16, 60, PI * 1.5), mat.mid);
    g.add(a); g.add(b); put(5, g, .6, .38, 1.36, .4);
    slices[5].tick = function (t, dt) {
      var set = sets[RM ? 0 : Math.floor(t / 2.4) % 3];
      bars.forEach(function (o, n) { o.userData.h += (set[n] - o.userData.h) * Math.min(1, dt * 4); });
      b.rotation.z = PI / 2 + Math.sin(t * .8) * .25;
    };
  })();

  /* ---- labels: HTML, pinned to points on the models ---- */
  var labels = (opt.labels || []).map(function (el) {
    var p = el.dataset.at.split(',').map(Number);
    return { el: el, i: +el.dataset.stage, v: new T.Vector3(p[0], H + p[1], p[2]), side: el.dataset.side || 'c', name: el.dataset.name === '1', w: 0 };
  });

  /* ---- camera keys ---- */
  var W = 1, HH = 1, phone = false, tmp = new T.Vector3();
  function keyAt(n) {
    var x = opt.rtl() ? -1 : 1, D;
    /* on a phone the pie sits in whatever room is left under the headline and buttons */
    var gap = phone ? opt.heroBottom() + 6 : 0, hd = phone ? Math.max(W * .5, Math.min(W * .66, (HH - gap) * .84)) : 0;
    if (n === 0) return { el: 73, D: phone ? hd : Math.min(W * .32, HH * .54), sx: phone ? 0 : .235 * x, sy: phone ? (gap + hd * .66) / HH - .5 : .05, rot: LOGO, ex: 0, tz: 0, ty: 0, roll: .3 };
    if (n === 1) return { el: 46, D: phone ? W * .62 : Math.min(W * .32, HH * .6), sx: phone ? 0 : -.235 * x, sy: phone ? -.18 : .02, rot: 1.2, ex: .34, tz: 0, ty: 0, roll: 0 };
    if (n === 8) return { el: 73, D: phone ? W * .62 : Math.min(W * .32, HH * .6), sx: phone ? 0 : -.235 * x, sy: phone ? -.17 : .02, rot: dir > 0 ? LOGO - 2 * PI : LOGO, ex: 0, tz: 0, ty: 0, roll: .3 };
    return { el: 40, D: phone ? W * 1.22 : Math.min(W * .48, HH * .92), sx: phone ? 0 : -.235 * x, sy: phone ? -.165 : .03, rot: -(n - 2) * PI / 3 * dir, ex: .05, tz: .35, ty: .1, roll: 0 };
  }
  var F = ['el', 'D', 'sx', 'sy', 'rot', 'ex', 'tz', 'ty', 'roll'];

  var cur = 0, want = 0, mx = 0, my = 0, px = 0, py = 0, clock = 0, born = 0, last = 0, on = false, raf = 0, dpr = 1, slow = 0;

  function size() {
    var r = canvas.parentNode.getBoundingClientRect(); W = r.width; HH = r.height; phone = W < 860;
    renderer.setPixelRatio(dpr); renderer.setSize(W, HH, false); cam.aspect = W / HH; turn();
  }
  function turn() { labels.forEach(function (l) { l.w = l.el.offsetWidth; }); dir = opt.rtl() ? -1 : 1; slices.forEach(function (s, n) { s.arm.rotation.y = n * PI / 3 * dir; shapeSlice(s, n); }); }

  function draw(dt) {
    clock += dt; born = RM ? 1 : Math.min(1, born + dt / 1.3);
    cur = RM ? Math.round(want) : cur + (want - cur) * (1 - Math.exp(-dt * 6));
    px += (mx - px) * Math.min(1, dt * 4); py += (my - py) * Math.min(1, dt * 4);
    var a = Math.max(0, Math.min(7, Math.floor(cur))), f = smooth((cur - a - .14) / .72), A = keyAt(a), Z = keyAt(a + 1), k = {};
    F.forEach(function (n) { k[n] = mix(A[n], Z[n], f); });
    var calm = RM ? 0 : 1, logo = Math.max(1 - smooth(cur / .75), smooth((cur - 7.25) / .6)), away = 1 - logo, rise = 1 - Math.pow(1 - born, 4);

    pie.rotation.y = k.rot;
    rig.rotation.z = k.roll + (px * .3 + Math.sin(clock * .5) * .07 * calm) * (.25 + logo * .75);
    rig.rotation.x = (py * .2 + Math.sin(clock * .7) * .04 * calm) * (.25 + logo * .75);
    rig.position.y = (1 - rise) * -.5; floor.material.opacity = rise * (1 - logo * .35);

    slices.forEach(function (s, n) {
      var act = smooth(1.25 - Math.abs(cur - 2 - n) * 1.7), g = clamp((1 - Math.abs(cur - 2 - n)) / .55), own0 = n === 0 ? logo : 0;
      if (RM) g = cur === n + 2 ? 1 : 0;
      /* in the logo the slice breathes gently in and out, as it does on the current site */
      var pull = own0 * (.5 + .5 * Math.sin(clock * .57 - 1.2) * calm);
      s.mover.position.set(0, act * .16 + pull * .3 - own0 * (1 - rise) * .4, k.ex * away + act * .14 + pull * .06 - own0 * (1 - rise) * .7);
      s.mesh.morphTargetInfluences[0] = logo;
      var ink = Math.max(act, own0);
      if (ink < .5) s.ms[0].color.copy(col.white).lerp(col.blue, ink * 2); else s.ms[0].color.copy(col.blue).lerp(col.navy, ink * 2 - 1); s.ms[1].color.copy(SIDE).lerp(NAVY_SIDE, ink);
      /* walls hidden inside the logo body take the top colour, so no seams show */
      var last = dir > 0 ? 5 : 1, first = dir > 0 ? 1 : 5;
      s.ms[2].color.copy(s.ms[1].color); s.ms[3].color.copy(s.ms[1].color);
      if (n) { if (n !== first) s.ms[2].color.lerp(col.white, smooth(logo * 3 - 2)); if (n !== last) s.ms[3].color.lerp(col.white, smooth(logo * 3 - 2)); }
      s.parts.forEach(function (p) {
        var v = back((g * 2.1 - p.d) / .9); p.o.visible = v > .004; if (!p.o.visible) return;
        if (p.y) p.o.scale.set(Math.min(1, v * 1.4), v * (p.o.userData.h || 1), Math.min(1, v * 1.4));
        else p.o.scale.set(v, v * (p.o.userData.sy || 1), v);
      });
      if (g > 0) s.tick(clock, RM ? 1 : dt);
      s.act = act; s.open = smooth(1.5 - Math.abs(cur - 1) * 2.6);
    });

    var el = k.el * PI / 180, dist = 4 / (k.D / HH) / (2 * Math.tan(cam.fov * PI / 360));
    cam.position.set(0, k.ty + Math.sin(el) * dist, k.tz + Math.cos(el) * dist); cam.lookAt(0, k.ty, k.tz);
    cam.setViewOffset(W, HH, -k.sx * W, -k.sy * HH, W, HH);
    scene.updateMatrixWorld(); cam.updateMatrixWorld();

    labels.forEach(function (l) {
      var o = l.name ? slices[l.i].open : smooth((slices[l.i].act - .72) / .28); l.el.style.opacity = o.toFixed(2);
      if (o < .01) return;
      var side = phone ? 'c' : l.side; tmp.copy(l.v); if (phone && l.i === 3 && !l.name) { tmp.x *= .84; tmp.y += l.v.y > H + .5 ? .2 : -.21; } tmp.applyMatrix4(slices[l.i].mover.matrixWorld).project(cam);
      var x = (tmp.x + 1) / 2 * W - (side === 'l' ? l.w : side === 'r' ? 0 : l.w / 2);
      l.el.style.transform = 'translate(' + Math.max(8, Math.min(W - l.w - 8, x)).toFixed(1) + 'px,' + ((1 - tmp.y) / 2 * HH).toFixed(1) + 'px) translateY(-50%)';
    });
    renderer.render(scene, cam);
    if (opt.onframe) opt.onframe(cur);
  }
  function loop(now) {
    raf = requestAnimationFrame(loop);
    var dt = Math.min(.05, (now - last) / 1000 || .016);
    /* a slow device gets fewer pixels rather than fewer frames */
    if (now - last > 30 && now - last < 400) { if (++slow > 40 && dpr > 1) { dpr = Math.max(1, dpr - .35); slow = 0; size(); } } else if (slow > 0) slow -= .5;
    last = now; draw(dt);
  }
  dpr = Math.min(window.devicePixelRatio || 1, opt.small ? 2 : 1.75);
  size();
  return {
    to: function (s) { want = s; if (RM) draw(.016); },
    jump: function (s) { want = cur = s; },
    mouse: function (x, y) { mx = x; my = y; },
    resize: function () { size(); if (RM || !on) draw(.016); },
    run: function (v) { if (v === on) return; on = v; if (RM) { if (v) draw(.016); return; } if (v) { last = performance.now(); raf = requestAnimationFrame(loop); } else cancelAnimationFrame(raf); },
    step: function (dt) { draw(dt); }
  };
};

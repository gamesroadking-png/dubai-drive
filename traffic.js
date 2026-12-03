(function () {
  if (typeof THREE === 'undefined') return;
  var S = THREE.Scene, main = null;
  THREE.Scene = function () { var s = new S(); if (!main) main = s; return s; };
  THREE.Scene.prototype = S.prototype;

  var ZIP = 'kenney_car-kit_3.1%20(1).zip';
  var BASE = 'Models/GLB format/';
  var NAMES = ['taxi', 'police', 'ambulance', 'sedan', 'suv', 'truck', 'delivery', 'van', 'sedan-sports', 'suv-luxury', 'hatchback-sports'];
  var models = {}, ready = false, cars = [], pl = null, last = performance.now();

  function load(src) {
    return new Promise(function (ok, no) {
      var s = document.createElement('script');
      s.src = src; s.onload = ok; s.onerror = no;
      document.head.appendChild(s);
    });
  }
  function R(a, b) { return a + Math.random() * (b - a); }

  Promise.all([
    load('https://cdn.jsdelivr.net/npm/jszip@3.10.1/dist/jszip.min.js'),
    load('https://cdn.jsdelivr.net/npm/three@0.149.0/examples/js/loaders/GLTFLoader.js')
  ])
    .then(function () { return fetch(ZIP); })
    .then(function (r) { if (!r.ok) throw 0; return r.arrayBuffer(); })
    .then(function (b) { return JSZip.loadAsync(b); })
    .then(function (z) {
      return z.file(BASE + 'Textures/colormap.png').async('blob').then(function (bl) {
        var url = URL.createObjectURL(bl);
        var mgr = new THREE.LoadingManager();
        mgr.setURLModifier(function (u) { return /colormap\.png$/.test(u) ? url : u; });
        var ld = new THREE.GLTFLoader(mgr);
        return Promise.all(NAMES.map(function (n) {
          var f = z.file(BASE + n + '.glb');
          if (!f) return null;
          return f.async('arraybuffer').then(function (ab) {
            return new Promise(function (ok) {
              ld.parse(ab, '', function (g) { models[n] = g.scene; ok(); }, function () { ok(); });
            });
          });
        }));
      });
    })
    .then(function () { ready = Object.keys(models).length > 0; })
    .catch(function () {});

  function dress(c) {
    var keys = Object.keys(models);
    var name = keys[Math.random() * keys.length | 0];
    if (c.m) c.g.remove(c.m);
    var m = models[name].clone(true);
    var big = name === 'truck' || name === 'delivery' || name === 'ambulance';
    m.scale.setScalar(big ? 1.9 : 1.7);
    c.w = [];
    m.traverse(function (o) {
      if (o.isMesh) o.castShadow = true;
      if (/wheel/.test(o.name)) c.w.push(o);
    });
    c.m = m;
    c.g.add(m);
  }

  function place(c, px, pz) {
    c.axis = Math.random() < 0.5 ? 0 : 1;
    c.dir = Math.random() < 0.5 ? 1 : -1;
    c.v = R(8, 16);
    var pc = c.axis ? px : pz, pa = c.axis ? pz : px;
    c.road = Math.round(pc / 80) + Math.floor(R(-2, 3));
    c.p = pa + R(50, 170) * (Math.random() < 0.5 ? -1 : 1);
    c.off = c.dir * 3.5 * (c.axis ? -1 : 1);
    c.g.rotation.y = c.axis ? (c.dir > 0 ? 0 : Math.PI) : (c.dir > 0 ? Math.PI / 2 : -Math.PI / 2);
    dress(c);
  }

  function tick() {
    requestAnimationFrame(tick);
    var now = performance.now(), dt = Math.min(0.05, (now - last) / 1000);
    last = now;
    if (!main || !ready) return;
    if (!pl) {
      pl = main.children.find(function (o) {
        return o.isGroup && o.children.length === 1 && o.children[0].isGroup;
      });
    }
    if (!pl) return;
    var px = pl.position.x, pz = pl.position.z;
    if (!cars.length) {
      for (var i = 0; i < 14; i++) {
        var c = { g: new THREE.Group() };
        main.add(c.g);
        place(c, px, pz);
        cars.push(c);
      }
    }
    cars.forEach(function (c) {
      c.p += c.dir * c.v * dt;
      var rx = c.axis ? c.road * 80 + c.off : c.p;
      var rz = c.axis ? c.p : c.road * 80 + c.off;
      c.g.position.set(rx, 0, rz);
      c.w.forEach(function (w) { w.rotation.x += c.v * dt / 0.3; });
      if (Math.abs(rx - px) > 230 || Math.abs(rz - pz) > 230) place(c, px, pz);
    });
  }
  requestAnimationFrame(tick);
})();

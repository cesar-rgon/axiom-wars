/* Navidad en la web: copos, aurora y nieve que cuaja en los paneles, con los
   valores que Cesar eligió para el juego (cmd/gclient/xmas.json) y en sus
   mismas fechas: del 20 de diciembre al 6 de enero, según el reloj del
   visitante. Fuera de ellas este fichero no hace nada.
   ?fecha=2026-12-24 en la dirección prueba otro día. Con
   prefers-reduced-motion no cae nada: nieve ya cuajada y aurora quieta. */
(function () {
  'use strict';
  var q = /[?&]fecha=(\d{4})-(\d{2})-(\d{2})/.exec(location.search), now = new Date();
  var md = q ? +q[2] * 100 + +q[3] : (now.getMonth() + 1) * 100 + now.getDate();
  if (md < 1220 && md > 106) return;

  var NIEVE = { cantidad: 190, viento: 12, vaiven: 14, delante: 15, opacidad: 0.8 };
  var CAPA = { altura: 9, crecer: 25, opacidad: 0.92 };
  var AURORA = { intensidad: 0.7, altura: 520, velocidad: 0.5, colores: ['61,255,176', '92,140,255'] };
  var PANELES = '.steps3 li, .phase, .unit, .discord-card, .note, .cmdbox, .shot, .era a, .credit, .helpers';
  var still = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var W = 0, H = 0, dpr = 1, sin = Math.sin;

  function rnd(i, k) { var x = sin(i * 127.1 + k * 311.7 + 7.3) * 43758.5453; return x - Math.floor(x); }
  function mod(a, b) { return ((a % b) + b) % b; }
  function clamp(x) { return Math.min(1, Math.max(0, x)); }
  function canvas(w, h) { var c = document.createElement('canvas'); c.width = w; c.height = h; c.setAttribute('aria-hidden', 'true'); return c; }
  function layer(z) {
    var c = canvas(1, 1);
    c.style.cssText = 'position:fixed;inset:0;width:100%;height:100%;pointer-events:none;z-index:' + z;
    return c;
  }

  // De atrás adelante: cielo (#sky), aurora, copos de fondo, la página y unos pocos copos por delante.
  var aur = layer(-1), back = layer(-1), front = layer(5), sky = document.getElementById('sky');
  document.body.insertBefore(aur, sky ? sky.nextSibling : document.body.firstChild);
  aur.after(back);
  document.body.appendChild(front);
  // La portada tapa el cielo con su propia imagen: lleva una copia encima de ella, bajo el texto.
  var media = document.querySelector('.hero-media'), hero = null;
  if (media) {
    hero = canvas(1, 1);
    hero.style.cssText = 'position:absolute;inset:0;width:100%;height:100%;pointer-events:none;z-index:2';
    media.appendChild(hero);
  }

  var flake = canvas(64, 64);
  (function () {
    var x = flake.getContext('2d'), g = x.createRadialGradient(32, 32, 0, 32, 32, 32);
    g.addColorStop(0, '#fff'); g.addColorStop(0.35, 'rgba(255,255,255,.85)'); g.addColorStop(1, 'rgba(255,255,255,0)');
    x.fillStyle = g; x.fillRect(0, 0, 64, 64);
  })();
  var strips = AURORA.colores.map(function (c) {
    var s = canvas(1, 128), x = s.getContext('2d'), g = x.createLinearGradient(0, 0, 0, 128);
    g.addColorStop(0, 'rgba(' + c + ',0)'); g.addColorStop(0.75, 'rgba(' + c + ',.75)'); g.addColorStop(1, 'rgba(' + c + ',0)');
    x.fillStyle = g; x.fillRect(0, 0, 1, 128);
    return s;
  });

  // La aurora se pinta a 1/8 de tamaño y el navegador la amplía: sale suave y no cuesta nada.
  function aurora(t) {
    var x = aur.getContext('2d'), w = aur.width, T = t * AURORA.velocidad, A = Math.min(AURORA.altura, H * 0.58);
    x.clearRect(0, 0, w, aur.height);
    x.globalCompositeOperation = 'lighter';
    for (var b = 0; b < 2; b++) {
      for (var X = 0; X < w; X++) {
        var u = X / w, wave = sin(u * 7 + T * 0.6 + b * 2) + 0.5 * sin(u * 17 - T * 0.9 + b);
        var k = 0.55 + 0.45 * sin(u * 23 + T * 1.3 + b * 4) * sin(u * 5 - T * 0.4);
        var h = A * (0.6 + 0.25 * sin(u * 9 + T * 0.5 + b));
        x.globalAlpha = AURORA.intensidad * clamp(k) * 0.8;
        x.drawImage(strips[b], X, (A * 0.75 + wave * A * 0.14 + b * 30 - h) / 8, 1, h / 8);
      }
    }
  }

  function snow(t) {
    var xb = back.getContext('2d'), xf = front.getContext('2d'), live = document.querySelector('.stream-wrap:not([hidden])');
    var n = Math.round(NIEVE.cantidad * Math.min(2, Math.max(0.25, W * H / 1440000)));
    [xb, xf].forEach(function (x) { x.setTransform(1, 0, 0, 1, 0, 0); x.clearRect(0, 0, back.width, back.height); x.setTransform(dpr, 0, 0, dpr, 0, 0); });
    for (var i = 0; i < n; i++) {
      var f = rnd(i, 9) * 100 < NIEVE.delante, z = f ? 0.75 + 0.25 * rnd(i, 1) : 0.2 + 0.6 * rnd(i, 1), s = 2.6 + 8 * z * z;
      var y = mod(rnd(i, 2) * (H + 60) + t * (22 + 70 * z), H + 60) - 30;
      var X = mod(rnd(i, 3) * (W + 80) + t * NIEVE.viento * (0.4 + z) + sin(t * (0.4 + rnd(i, 4) * 0.7) + i) * NIEVE.vaiven * (0.4 + z), W + 80) - 40;
      var c = f ? xf : xb;
      c.globalAlpha = NIEVE.opacidad * (0.6 + 0.4 * z) * (f ? 0.75 : 1);
      c.drawImage(flake, X - s, y - s, s * 2, s * 2);
    }
    if (live) { var r = live.getBoundingClientRect(); xf.clearRect(r.left, r.top, r.width, r.height); } // el directo, limpio
  }

  function copyToHero() {
    if (!hero) return;
    var r = media.getBoundingClientRect(), x = hero.getContext('2d');
    if (r.bottom <= 0 || r.top >= H) return;
    x.setTransform(1, 0, 0, 1, 0, 0);
    x.clearRect(0, 0, hero.width, hero.height);
    x.setTransform(dpr, 0, 0, dpr, -r.left * dpr, -r.top * dpr);
    x.globalAlpha = 0.75; x.drawImage(aur, 0, 0, W, H);
    x.globalAlpha = 1; x.drawImage(back, 0, 0, W, H);
  }

  // Nieve en los paneles: un lienzo por panel sobre su borde de arriba. Crece con CSS desde que se abre la página.
  function cap(c, w, seed) {
    var x = c.getContext('2d'), A = CAPA.altura, y0 = 14;
    c.width = Math.round(w * dpr); c.height = Math.round(24 * dpr);
    x.setTransform(dpr, 0, 0, dpr, 0, 0);
    function h(X) { return A * Math.sqrt(clamp(Math.min(X, w - X) / 22)) * (0.62 + 0.22 * sin(X * 0.031 + seed * 2) + 0.16 * sin(X * 0.083 + seed)); }
    function path() {
      var X;
      x.beginPath(); x.moveTo(0, y0 + 2);
      for (X = 0; X <= w; X += 4) x.lineTo(X, y0 + 1 - h(X));
      x.lineTo(w, y0 + 2);
      for (X = w; X >= 0; X -= 4) x.lineTo(X, y0 + 2 + h(X) * 0.28 * (1 + sin(X * 0.12 + seed)));
      x.closePath();
    }
    x.fillStyle = '#b9d3ea'; path(); x.fill();
    x.save(); x.clip(); x.translate(0, -A * 0.2); x.fillStyle = '#fbfdff'; path(); x.fill(); x.restore();
  }
  var caps = [];
  document.querySelectorAll(PANELES).forEach(function (p, i) {
    // Si recorta, o si i18n.js reescribe su contenido, la nieve va en su padre.
    var host = getComputedStyle(p).overflow === 'visible' && !p.hasAttribute('data-i18n') ? p : p.parentElement;
    if (getComputedStyle(host).position === 'static') host.style.position = 'relative';
    var c = canvas(1, 1);
    c.style.cssText = 'position:absolute;height:24px;margin:0;padding:0;border:0;background:none;pointer-events:none;z-index:2;opacity:' + CAPA.opacidad +
      ';transform-origin:0 15px;transform:scaleY(0);transition:transform ' + CAPA.crecer + 's cubic-bezier(.2,.6,.4,1)';
    host.appendChild(c);
    caps.push({ p: p, c: c, host: host, seed: i * 1.7 });
  });
  function placeCaps() {
    // Primero se mide todo y luego se escribe, para no recolocar la página una vez por panel.
    caps.map(function (k) {
      var r = k.p.getBoundingClientRect(), o = k.host.getBoundingClientRect();
      return { w: Math.round(r.width) - 6, x: r.left - o.left - k.host.clientLeft + 3, y: r.top - o.top - k.host.clientTop - 14 };
    }).forEach(function (m, i) {
      var k = caps[i];
      k.c.style.display = m.w > 60 ? 'block' : 'none';
      k.c.style.left = m.x + 'px'; k.c.style.top = m.y + 'px'; k.c.style.width = m.w + 'px';
      if (m.w > 60 && (m.w !== k.w || dpr !== k.d)) { cap(k.c, m.w, k.seed); k.w = m.w; k.d = dpr; }
    });
  }

  function size() {
    dpr = Math.min(window.devicePixelRatio || 1, 1.5);
    W = back.clientWidth; H = back.clientHeight; // lo que ocupa de verdad: en el móvil la barra del navegador aparece y desaparece
    back.width = front.width = Math.round(W * dpr); back.height = front.height = Math.round(H * dpr);
    aur.width = Math.ceil(W / 8); aur.height = Math.ceil(H / 8);
    if (hero) { hero.width = Math.round(media.clientWidth * dpr); hero.height = Math.round(media.clientHeight * dpr); }
    placeCaps();
    aurora(still ? 20 : performance.now() / 1000);
    if (still) copyToHero();
  }
  size();
  var timer = 0;
  function later() { clearTimeout(timer); timer = setTimeout(size, 150); }
  addEventListener('resize', later);
  addEventListener('load', later);
  if (window.ResizeObserver) {
    var ro = new ResizeObserver(later);
    ro.observe(document.body); ro.observe(back); // imágenes, idioma, desplegables…
  }
  requestAnimationFrame(function () { requestAnimationFrame(function () { caps.forEach(function (k) { k.c.style.transform = 'none'; }); }); });

  if (still) return;
  var lastAurora = 0;
  (function loop(ms) { // con la pestaña oculta el navegador no llama
    var t = (ms || performance.now()) / 1000;
    if (t - lastAurora > 0.05) { aurora(t); lastAurora = t; }
    snow(t);
    copyToHero();
    requestAnimationFrame(loop);
  })(0);
})();

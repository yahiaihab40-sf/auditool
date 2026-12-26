(function () {
  'use strict';
  var root = document.documentElement; root.classList.add('js');
  var RM = matchMedia('(prefers-reduced-motion: reduce)').matches, FINE = matchMedia('(hover: hover) and (pointer: fine)').matches;
  var $ = function (s, c) { return (c || document).querySelector(s); }, $$ = function (s, c) { return Array.prototype.slice.call((c || document).querySelectorAll(s)); };
  var NS = 'http://www.w3.org/2000/svg', AR = window.AR;
  var svg = function (tag, at, host) { var e = document.createElementNS(NS, tag); for (var k in at) e.setAttribute(k, at[k]); host.appendChild(e); return e; };

  /* ---------- language ---------- */
  var MSG = {
    en: { need: 'Please fill in your name, company, and a valid work email.', sending: 'Sending your request…', fail: 'Something went wrong and the request was not sent. Please try again, or email hello@3d-pi.com or call +20 122 210 8577.', preview: 'This is a design preview, so nothing was sent.', title: 'AUDITool | Internal Audit Management System', wa: 'Hello AUDITool team, I have an inquiry about AUDITool.', nav: 'Primary', lang: 'Language', menu: 'Menu', drag: 'Compare the English and Arabic layouts' },
    ar: { need: 'اكتب الاسم والشركة وبريد عمل صحيحًا.', sending: 'نرسل طلبك الآن…', fail: 'لم يُرسَل الطلب بسبب خطأ. حاول مرة أخرى، أو راسلنا على hello@3d-pi.com أو اتصل بنا على ‎+20 122 210 8577.', preview: 'هذه معاينة للتصميم، ولم يُرسَل أي طلب.', title: 'AUDITool | نظام إدارة المراجعة الداخلية', wa: 'مرحبًا فريق AUDITool، لديّ استفسار بخصوص AUDITool.', nav: 'التنقل الرئيسي', lang: 'اللغة', menu: 'القائمة', drag: 'قارن بين التخطيط الإنجليزي والعربي' }
  };
  var nodes = $$('[data-i]'), EN = {}, lang = 'en', scene = null;
  nodes.forEach(function (n) { if (!(n.dataset.i in EN)) EN[n.dataset.i] = n.innerHTML; });

  /* ---------- customer reviews, from reviews.js ---------- */
  var REV = window.REVIEWS || [];
  function drawReviews(l) {
    var list = $('#quotes'); $('#reviews').hidden = !REV.length; list.textContent = ''; list.dataset.n = Math.min(REV.length, 4);
    REV.forEach(function (r) {
      var add = function (tag, text, host) { var e = document.createElement(tag); e.textContent = text; host.appendChild(e); return e; }, t = function (f) { return r[f] ? r[f][l] || r[f].en || r[f].ar : ''; };
      var fig = add('figure', '', add('li', '', list)); add('p', t('quote'), add('blockquote', '', fig));
      var by = add('figcaption', '', fig); add('strong', t('name'), by); add('span', [t('role'), t('company')].filter(Boolean).join(l === 'ar' ? '، ' : ', '), by);
      if (r.note) add('small', t('note'), by);
    });
  }
  drawReviews('en');
  function applyLang(l) {
    lang = l; root.lang = l; root.dir = l === 'ar' ? 'rtl' : 'ltr';
    nodes.forEach(function (n) { var k = n.dataset.i; n.innerHTML = l === 'ar' && AR[k] ? AR[k] : EN[k]; });
    drawReviews(l);
    var m = MSG[l]; document.title = m.title;
    $('#nav').setAttribute('aria-label', m.nav); $('.lang').setAttribute('aria-label', m.lang); $('#menu').setAttribute('aria-label', m.menu); $('#mirror-x').setAttribute('aria-label', m.drag);
    $('.lang').dataset.on = l; $('#wa').href = 'https://wa.me/201222108577?text=' + encodeURIComponent(m.wa);
    $$('.lang button').forEach(function (b) { b.setAttribute('aria-pressed', String(b.dataset.lang === l)); });
    $('#status').textContent = '';
    if (scene) { scene.resize(); measure(); }
    try { localStorage.setItem('auditool-lang', l); } catch (e) {}
  }
  function setLang(l) {
    if (l === lang) return; if (RM) { applyLang(l); return; }
    document.body.classList.add('swap'); setTimeout(function () { applyLang(l); document.body.classList.remove('swap'); }, 170);
  }
  $$('.lang button').forEach(function (b) { b.addEventListener('click', function () { setLang(b.dataset.lang); }); });

  /* ---------- menu ---------- */
  var head = $('header'), menu = $('#menu');
  function setMenu(v) { head.classList.toggle('open', v); menu.setAttribute('aria-expanded', String(v)); }
  menu.addEventListener('click', function () { setMenu(!head.classList.contains('open')); });
  $('#nav').addEventListener('click', function (e) { if (e.target.closest('a')) setMenu(false); });
  addEventListener('keydown', function (e) { if (e.key === 'Escape' && head.classList.contains('open')) { setMenu(false); menu.focus(); } });

  /* ---------- 3D film: scroll position becomes one number, 0 to 8 ---------- */
  var film = $('#film'), says = $$('.say'), stops = [$('#hero'), $('#intro')].concat($$('.film ol .step'), [$('#fin')]), pos = [], rail = $$('#rail a'), vh = innerHeight, heroB = 500;
  function measure() {
    vh = innerHeight; heroB = $('.hero-copy').offsetHeight + 100;
    pos = stops.map(function (e, i) { var r = e.getBoundingClientRect(), t = r.top + scrollY; return i ? t + r.height / 2 : t + vh / 2; });
  }
  function where() {
    var y = scrollY + vh / 2; if (y <= pos[0]) return 0;
    for (var i = 0; i < pos.length - 1; i++) if (y < pos[i + 1]) return i + (y - pos[i]) / (pos[i + 1] - pos[i]);
    return pos.length - 1;
  }
  function onframe(s) {
    film.classList.toggle('stage', s > 1.55 && s < 7.5); film.classList.toggle('story', s > .5);
    rail.forEach(function (a, i) { a.style.setProperty('--f', Math.max(0, Math.min(1, s - 1.5 - i)).toFixed(3)); a.classList.toggle('on', Math.round(s) === i + 2); });
  }
  if (window.THREE && window.AuditScene) scene = AuditScene($('#stage3d'), { reduced: RM, small: innerWidth < 860, rtl: function () { return root.dir === 'rtl'; }, labels: $$('.lb'), heroBottom: function () { return heroB; }, onframe: onframe });
  if (!scene) root.classList.add('nogl');

  var tick = false;
  function onScroll() {
    tick = false; head.classList.toggle('scrolled', scrollY > 24);
    var y = scrollY; $('#dock').classList.toggle('on', y > vh * .8 && $('#demo').getBoundingClientRect().top > vh * .7);
    if (!scene) return;
    scene.to(where());
    if (!RM && y < film.offsetHeight) says.forEach(function (e) {
      var r = e.getBoundingClientRect(), c = r.top + r.height / 2, far = innerWidth < 860 ? (c < vh * .5 ? (vh * .5 - c) / (vh * .3) : 0) : Math.abs(c - vh / 2) / (vh * .25);
      e.style.setProperty('--o', Math.max(0, Math.min(1, 1.55 - far)).toFixed(2));
    });
  }
  addEventListener('scroll', function () { if (!tick) { tick = true; requestAnimationFrame(onScroll); } }, { passive: true });
  var rz, lw = innerWidth; addEventListener('resize', function () { clearTimeout(rz); rz = setTimeout(function () { if (scene) scene.resize(); measure(); onScroll(); lw = innerWidth; }, 120); });
  addEventListener('load', function () { measure(); onScroll(); });
  if (document.fonts && document.fonts.ready) document.fonts.ready.then(function () { measure(); onScroll(); });

  /* ---------- founders: one tick a year around Ihab's portrait ---------- */
  var ticks = [], dial = $('#dial svg');
  for (var i = 0; i < 30; i++) { var a = i * 12 * Math.PI / 180, c = Math.sin(a), s = -Math.cos(a); ticks.push(svg('line', { x1: c * 88, y1: s * 88, x2: c * 104, y2: s * 104, 'class': 'on' }, dial)); }
  function runDial() {
    if (RM) return; var t0 = performance.now(), el = $('#count');
    (function step(n) { var k = Math.min(1, (n - t0) / 1900), v = Math.round(30 * (1 - Math.pow(1 - k, 2.4))); el.textContent = v; ticks.forEach(function (l, j) { l.setAttribute('class', j < v ? 'on' : ''); }); if (k < 1) requestAnimationFrame(step); })(t0);
  }

  /* ---------- security ring: six controls, six arcs ---------- */
  var arcs = [], lis = $$('#controls li'), at = 0, held = false, secOn = false;
  for (i = 0; i < 6; i++) { var r0 = 118, b0 = (i * 60 - 87) * Math.PI / 180, b1 = (i * 60 - 33) * Math.PI / 180; arcs.push(svg('path', { d: 'M' + r0 * Math.cos(b0) + ' ' + r0 * Math.sin(b0) + 'A' + r0 + ' ' + r0 + ' 0 0 1 ' + r0 * Math.cos(b1) + ' ' + r0 * Math.sin(b1) }, $('#arcs'))); }
  function light(n) { at = n; arcs.forEach(function (p, j) { p.setAttribute('class', j === n ? 'on' : ''); }); lis.forEach(function (l, j) { l.classList.toggle('on', j === n); }); }
  lis.forEach(function (l, j) { l.addEventListener('pointerenter', function () { held = true; light(j); }); l.addEventListener('pointerleave', function () { held = false; }); });
  light(0); if (!RM) setInterval(function () { if (secOn && !held) light((at + 1) % 6); }, 2200);

  /* ---------- English / Arabic mirror ---------- */
  var mir = $('#mirror'), rng = $('#mirror-x'), touched = false, mirOn = false, setX = function (v) { mir.style.setProperty('--x', v + '%'); };
  rng.addEventListener('input', function () { touched = true; setX(rng.value); });
  if (!RM) (function sway(n) { if (touched) return; if (mirOn) { var v = 50 + Math.sin(n / 1500) * 38; setX(v.toFixed(2)); rng.value = v; } requestAnimationFrame(sway); })(0);

  /* ---------- visibility ---------- */
  if ('IntersectionObserver' in window) {
    var watch = function (el, f) { new IntersectionObserver(function (es) { f(es[es.length - 1].isIntersecting); }).observe(el); };
    if (scene) watch(film, function (v) { scene.run(v); });
    watch($('#security'), function (v) { secOn = v; }); watch(mir, function (v) { mirOn = v; });
    var rio = new IntersectionObserver(function (es) { es.forEach(function (e) { if (e.isIntersecting) { e.target.classList.add('in'); rio.unobserve(e.target); if (e.target.querySelector('#dial')) runDial(); } }); }, { rootMargin: '0px 0px -10% 0px', threshold: .08 });
    $$('.rv').forEach(function (el) { rio.observe(el); });
    var links = $$('#nav a'), sio = new IntersectionObserver(function (es) { es.forEach(function (e) { if (e.isIntersecting) links.forEach(function (a) { a.classList.toggle('on', a.getAttribute('href') === '#' + e.target.id); }); }); }, { rootMargin: '-45% 0px -50% 0px' });
    $$('main section[id]').forEach(function (s) { sio.observe(s); });
  } else { $$('.rv').forEach(function (el) { el.classList.add('in'); }); if (scene) scene.run(true); }

  /* ---------- pointer ---------- */
  if (FINE && !RM) {
    addEventListener('pointermove', function (e) { if (scene) scene.mouse(e.clientX / innerWidth * 2 - 1, e.clientY / vh * 2 - 1); }, { passive: true });
    $$('.tilt').forEach(function (el) {
      el.addEventListener('pointermove', function (e) { var r = el.getBoundingClientRect(); el.classList.add('live'); el.style.setProperty('--ry', (((e.clientX - r.left) / r.width - .5) * 12).toFixed(2) + 'deg'); el.style.setProperty('--rx', ((.5 - (e.clientY - r.top) / r.height) * 14).toFixed(2) + 'deg'); });
      el.addEventListener('pointerleave', function () { el.classList.remove('live'); el.style.setProperty('--rx', '0deg'); el.style.setProperty('--ry', '0deg'); });
    });
  }

  /* ---------- demo form: sends only from the real site ---------- */
  var LIVE = /(^|\.)auditool\.software$|^yahiaihab40-sf\.github\.io$/.test(location.hostname);
  $('#form').addEventListener('submit', function (e) {
    e.preventDefault();
    var f = e.target, v = function (n) { return f.elements[n].value.trim(); }, st = $('#status'), btn = $('button[type=submit]', f);
    if (!v('name') || !v('company') || !/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(v('email'))) { st.textContent = MSG[lang].need; return; }
    if (v('_honey')) return;
    if (!LIVE) { st.textContent = MSG[lang].preview; return; }
    btn.disabled = true; st.textContent = MSG[lang].sending;
    fetch('https://formspree.io/f/mvkadldz', { method: 'POST', headers: { 'Content-Type': 'application/json', 'Accept': 'application/json' }, body: JSON.stringify({
      _subject: 'AUDITool demo request: ' + v('company'), email: v('email'),
      'Full name': v('name'), 'Job title': v('title'), 'Company': v('company'), 'Sector': v('sector'), 'Phone': v('phone'), 'Page language': lang }) })
      .then(function (r) { if (!r.ok) throw 0; })
      .then(function () { f.classList.add('sent'); st.textContent = ''; $('#done').hidden = false; $('#done').focus(); })
      .catch(function () { btn.disabled = false; st.textContent = MSG[lang].fail; });
  });

  var saved = null; try { saved = localStorage.getItem('auditool-lang'); } catch (e) {}
  if (location.hash === '#ar') saved = 'ar';
  if (saved === 'ar') applyLang('ar');
  measure(); onScroll(); window.__scene = scene;
})();

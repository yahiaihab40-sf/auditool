(function () {
  'use strict';
  var root = document.documentElement; root.classList.add('js');
  var RM = matchMedia('(prefers-reduced-motion: reduce)').matches, FINE = matchMedia('(hover: hover) and (pointer: fine)').matches;
  var $ = function (s, c) { return (c || document).querySelector(s); }, $$ = function (s, c) { return Array.prototype.slice.call((c || document).querySelectorAll(s)); };
  var NS = 'http://www.w3.org/2000/svg', AR = window.AR;
  var svg = function (tag, at, host) { var e = document.createElementNS(NS, tag); for (var k in at) e.setAttribute(k, at[k]); host.appendChild(e); return e; };

  /* ---------- language ---------- */
  var MSG = {
    en: { need: 'Please fill in your name, company, and a valid work email, and accept the privacy notice.', sending: 'Sending your request…', fail: 'Something went wrong and the request was not sent. Please try again, or email hello@3d-pi.com or call +20 122 210 8577.', preview: 'This is a design preview, so nothing was sent.', title: 'AUDITool | Internal Audit Management System', wa: 'Hello AUDITool team, I have an inquiry about AUDITool.', nav: 'Primary', lang: 'Language', menu: 'Menu', revs: 'Customer reviews', revh: 'What audit teams say about AUDITool.', first: 'Be the first to review AUDITool.', prev: 'Previous review', next: 'Next review', pause: 'Pause', play: 'Play', words: ['Press a star to start', 'Poor', 'Fair', 'Good', 'Very good', 'Excellent'], low: 'What should we improve?', high: 'What worked best for you?', rneed: 'Please choose a rating, write your review, and fill in your name.', rmail: 'Please correct the email address, or leave it empty.', ragree: 'Please tick both boxes so we can receive and publish your review.', drag: 'Compare the English and Arabic layouts' },
    ar: { need: 'اكتب الاسم والشركة وبريد عمل صحيحًا، ووافق على إشعار الخصوصية.', sending: 'نرسل طلبك الآن…', fail: 'لم يُرسَل الطلب بسبب خطأ. حاول مرة أخرى، أو راسلنا على hello@3d-pi.com أو اتصل بنا على ‎+20 122 210 8577.', preview: 'هذه معاينة للتصميم، ولم يُرسَل أي طلب.', title: 'AUDITool | نظام إدارة المراجعة الداخلية', wa: 'مرحبًا فريق AUDITool، لديّ استفسار بخصوص AUDITool.', nav: 'التنقل الرئيسي', lang: 'اللغة', menu: 'القائمة', revs: 'آراء العملاء', revh: 'رأي فرق المراجعة في AUDITool.', first: 'كن أول من يكتب رأيه في AUDITool.', prev: 'الرأي السابق', next: 'الرأي التالي', pause: 'إيقاف مؤقت', play: 'تشغيل', words: ['اختر نجمة للبدء', 'ضعيف', 'مقبول', 'جيد', 'جيد جدًا', 'ممتاز'], low: 'ما الذي يحتاج إلى تحسين؟', high: 'ما أكثر ما أفادك؟', rneed: 'اختر التقييم، واكتب رأيك واسمك.', rmail: 'صحّح البريد الإلكتروني أو اتركه فارغًا.', ragree: 'ضع علامة على خانتي الموافقة حتى نستلم رأيك وننشره.', drag: 'قارن بين التخطيط الإنجليزي والعربي' }
  };
  /* top ribbon: four copies of the labels, so the loop has no gap on wide screens */
  var labels = $('.strip ul'); for (var n = 0; n < 3; n++) labels.parentNode.appendChild(labels.cloneNode(true)).setAttribute('aria-hidden', 'true');
  var nodes = $$('[data-i]'), EN = {}, lang = 'en', scene = null;
  nodes.forEach(function (n) { if (!(n.dataset.i in EN)) EN[n.dataset.i] = n.innerHTML; });

  /* ---------- customer reviews: a turning wheel of cards, from reviews.js ---------- */
  var REAL = window.REVIEWS || [], REV = REAL.length ? REAL : window.REVIEW_PROMPTS || [], wheel = $('#wheel'), cards = [], turn = 0, still = false, over = false, seen = false, STAR = $('.stars path').getAttribute('d');
  function drawReviews(l) {
    var list = $('#quotes'); wheel.hidden = $('#v-head').hidden = !REV.length; $('.spin-ctl').hidden = REV.length < 2; list.textContent = '';
    cards = (REV.length === 2 ? REV.concat(REV) : REV).map(function (r) {
      var add = function (tag, text, host) { var e = document.createElement(tag); e.textContent = text; host.appendChild(e); return e; }, t = function (f) { return r[f] ? r[f][l] || r[f].en || r[f].ar : ''; };
      var li = add('li', '', list), fig = add('figure', '', li), top = add('div', '', fig);
      if (r.stars) { var row = add('div', '', top); row.className = 'given'; row.setAttribute('role', 'img'); row.setAttribute('aria-label', r.stars + ' / 5'); for (var i = 1; i <= 5; i++) svg('path', { d: STAR, 'class': i <= r.stars ? 'on' : '' }, svg('svg', { viewBox: '0 0 24 24' }, row)); }
      add('p', t('quote'), add('blockquote', '', top));
      var by = add('figcaption', '', fig); add('strong', t('name'), by); var job = [t('role'), t('company')].filter(Boolean).join(l === 'ar' ? '، ' : ', '); if (job) add('span', job, by);
      if (r.note) add('small', t('note'), by);
      return li;
    });
    var m = MSG[l]; $('#v-head h2').textContent = m[REAL.length ? 'revh' : 'first']; wheel.setAttribute('aria-label', m.revs); $('#v-prev').setAttribute('aria-label', m.prev); $('#v-next').setAttribute('aria-label', m.next);
    hold(still); place();
  }
  function place() {
    var n = cards.length;
    cards.forEach(function (c, i) {
      var d = ((i - turn) % n + n) % n; if (d > n / 2) d -= n;
      c.style.setProperty('--d', d); c.style.setProperty('--a', Math.abs(d)); c.classList.toggle('now', d === 0); c.classList.toggle('far', Math.abs(d) > 1); c.inert = d !== 0; c.setAttribute('aria-hidden', String(d !== 0));
    });
    if (n) $('#v-count').textContent = turn % REV.length + 1 + ' / ' + REV.length;
  }
  function spin(k) { if (cards.length > 1) { turn = (turn + k + cards.length) % cards.length; place(); } }
  function hold(v) { still = v; wheel.classList.toggle('held', v); $('#v-hold').setAttribute('aria-label', MSG[lang][v ? 'play' : 'pause']); }
  $('#v-prev').addEventListener('click', function () { spin(-1); hold(true); }); $('#v-next').addEventListener('click', function () { spin(1); hold(true); });
  $('#v-hold').addEventListener('click', function () { hold(!still); });
  wheel.addEventListener('keydown', function (e) { var k = e.key === 'ArrowRight' ? 1 : e.key === 'ArrowLeft' ? -1 : 0; if (k) { e.preventDefault(); spin(root.dir === 'rtl' ? -k : k); hold(true); } });
  wheel.addEventListener('pointerenter', function (e) { if (e.pointerType === 'mouse') over = true; }); wheel.addEventListener('pointerleave', function () { over = false; });
  var sx = null; wheel.addEventListener('touchstart', function (e) { sx = [e.touches[0].clientX, e.touches[0].clientY]; }, { passive: true });
  wheel.addEventListener('touchend', function (e) { if (!sx) return; var x = e.changedTouches[0].clientX - sx[0], y = e.changedTouches[0].clientY - sx[1]; sx = null; if (Math.abs(x) > 40 && Math.abs(x) > Math.abs(y)) { spin((x < 0 ? 1 : -1) * (root.dir === 'rtl' ? -1 : 1)); hold(true); } });
  if (RM) still = true;
  drawReviews('en');
  setInterval(function () { if (seen && !still && !over && !document.hidden && !wheel.contains(document.activeElement)) spin(1); }, 4500);

  function applyLang(l) {
    lang = l; root.lang = l; root.dir = l === 'ar' ? 'rtl' : 'ltr';
    nodes.forEach(function (n) { var k = n.dataset.i; n.innerHTML = l === 'ar' && AR[k] ? AR[k] : EN[k]; });
    drawReviews(l);
    var m = MSG[l]; document.title = m.title;
    $('#nav').setAttribute('aria-label', m.nav); $('.lang').setAttribute('aria-label', m.lang); $('#menu').setAttribute('aria-label', m.menu); $('#mirror-x').setAttribute('aria-label', m.drag);
    $('.lang').dataset.on = l; $('#wa').href = 'https://wa.me/201222108577?text=' + encodeURIComponent(m.wa);
    $$('.lang button').forEach(function (b) { b.setAttribute('aria-pressed', String(b.dataset.lang === l)); });
    $('#status').textContent = $('#rstatus').textContent = '';
    if (scene) { scene.resize(); measure(); }
    if (rform) rated();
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
  var film = $('#film'), says = $$('.say'), stops = [$('#hero'), $('#intro')].concat($$('.film ol .step'), [$('#fin')]), pos = [], rail = $$('#rail a'), heroRows = $$('#hero>.wrap'), vh = innerHeight, hang = 0, heroB = 500;
  function measure() {
    vh = innerHeight; heroB = $('.hero-copy').offsetHeight + 138;
    /* each caption pins where its row meets --hang; the model holds a little longer, then turns as the next caption arrives */
    var small = innerWidth < 860; hang = small ? (innerWidth > 560 ? vh * .74 : vh - 84) : vh / 2;
    says.forEach(function (e) { e.style.setProperty('--h', e.offsetHeight + 'px'); });
    var tops = stops.map(function (e) { return e.getBoundingClientRect().top + scrollY; }), row = tops[3] - tops[2];
    pos = tops.map(function (t, i) { return i ? t - hang + says[i - 1].offsetHeight * (small ? 1 : .5) + vh / 2 + row * (i > 1 || small ? .25 : -.25) : t + vh / 2; });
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
  root.classList.add(scene ? 'deck' : 'nogl');

  var tick = false;
  function onScroll() {
    tick = false; head.classList.toggle('scrolled', scrollY > 24);
    var y = scrollY; $('#dock').classList.toggle('on', y > vh * .8 && $('#demo').getBoundingClientRect().top > vh * .7);
    if (!scene) return;
    scene.to(where());
    if (y < film.offsetHeight) captions();
  }
  /* one caption leaves only as the next one reaches it, so the story never shows an empty screen */
  function captions() {
    var small = innerWidth < 860;
    /* on wide screens the pie crosses to the other side, so the first screen clears out of its way */
    [2.4, 1.2].forEach(function (k, i) { heroRows[i].style.opacity = small || RM ? '' : Math.max(0, Math.min(1, k - scrollY / (vh * .25))).toFixed(2); });
    var box = says.map(function (e) { return e.getBoundingClientRect(); });
    says.forEach(function (e, i) {
      var next = box[i + 1], prev = box[i - 1], o = 1;
      if (small) { if (next) o = (next.bottom - hang) / 90; }
      else {
        if (prev) o = 1 - (box[i].top - prev.bottom) / (vh * .24);
        if (next) o = (next.top + next.bottom) / 2 <= hang + 1 ? 0 : Math.min(o, (next.top - box[i].bottom) / (vh * .14) + .04);
      }
      if (RM) o = o > .5 ? 1 : 0;
      e.style.setProperty('--o', Math.max(0, Math.min(1, o)).toFixed(2));
    });
  }
  addEventListener('scroll', function () { if (!tick) { tick = true; requestAnimationFrame(onScroll); } }, { passive: true });
  var rz, lw = innerWidth; addEventListener('resize', function () { clearTimeout(rz); rz = setTimeout(function () { if (scene) scene.resize(); measure(); onScroll(); lw = innerWidth; }, 120); });
  addEventListener('load', function () { measure(); onScroll(); });
  if (document.fonts && document.fonts.ready) document.fonts.ready.then(function () { measure(); onScroll(); });

  /* ---------- founders: 30 ticks light up around Ihab's portrait ---------- */
  var ticks = [], dial = $('#dial svg');
  for (var i = 0; i < 30; i++) { var a = i * 12 * Math.PI / 180, c = Math.sin(a), s = -Math.cos(a); ticks.push(svg('line', { x1: c * 88, y1: s * 88, x2: c * 104, y2: s * 104, 'class': 'on' }, dial)); }
  function runDial() {
    if (RM) return; var t0 = performance.now();
    (function step(n) { var k = Math.min(1, (n - t0) / 1900), v = Math.round(30 * (1 - Math.pow(1 - k, 2.4))); ticks.forEach(function (l, j) { l.setAttribute('class', j < v ? 'on' : ''); }); if (k < 1) requestAnimationFrame(step); })(t0);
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
    watch($('#security'), function (v) { secOn = v; }); watch(wheel, function (v) { seen = v; }); watch(mir, function (v) { mirOn = v; });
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

  /* ---------- both forms: mark what is missing and go to the first one ---------- */
  var NOTICE = '2026-12-26'; /* the date shown on privacy.html; change both together */
  var MAIL = /^[^@\s]+@[^@\s]+\.[^@\s]+$/;
  function wrong(el) { return el.type === 'checkbox' ? el.required && !el.checked : el.name === 'email' ? (el.required || el.value.trim()) && !MAIL.test(el.value.trim()) : el.required && !el.value.trim(); }
  function check(f) {
    var bad = $$('input:not([type=radio]),textarea', f).filter(function (el) { var w = wrong(el); if (w) el.setAttribute('aria-invalid', 'true'); else el.removeAttribute('aria-invalid'); return w; });
    if (bad[0]) { bad[0].focus({ preventScroll: true }); bad[0].scrollIntoView({ block: 'center', behavior: RM ? 'auto' : 'smooth' }); }
    return !bad.length;
  }
  $$('#form,#rform').forEach(function (f) { f.addEventListener('input', function (e) { if (e.target.hasAttribute('aria-invalid') && !wrong(e.target)) e.target.removeAttribute('aria-invalid'); }); });

  /* ---------- demo form: sends only from the real site ---------- */
  var LIVE = /(^|\.)auditool\.software$|^yahiaihab40-sf\.github\.io$/.test(location.hostname);
  $('#form').addEventListener('submit', function (e) {
    e.preventDefault();
    var f = e.target, v = function (n) { return f.elements[n].value.trim(); }, st = $('#status'), btn = $('button[type=submit]', f);
    if (!check(f)) { st.textContent = MSG[lang].need; return; }
    if (v('_honey')) return;
    if (!LIVE) { st.textContent = MSG[lang].preview; return; }
    btn.disabled = true; st.textContent = MSG[lang].sending;
    fetch('https://formspree.io/f/mvkadldz', { method: 'POST', headers: { 'Content-Type': 'application/json', 'Accept': 'application/json' }, body: JSON.stringify({
      _subject: 'AUDITool demo request: ' + v('company'), email: v('email'),
      'Full name': v('name'), 'Job title': v('title'), 'Company': v('company'), 'Sector': v('sector'), 'Phone': v('phone'), 'Accepted privacy notice': 'Yes, version ' + NOTICE, 'Page language': lang }) })
      .then(function (r) { if (!r.ok) throw 0; })
      .then(function () { f.classList.add('sent'); st.textContent = ''; $('#done').hidden = false; $('#done').focus(); })
      .catch(function () { btn.disabled = false; st.textContent = MSG[lang].fail; });
  });

  /* ---------- review form: arrives by email, and is added to reviews.js once checked ---------- */
  var rform = $('#rform'), more = $('#rmore');
  function rated(peek) {
    var on = $('.stars input:checked'), n = peek || (on ? +on.value : 0);
    $('#v-word').textContent = MSG[lang].words[n];
    if (on) $('label[for="r-text"]').textContent = MSG[lang][+on.value > 3 ? 'high' : 'low'];
  }
  function openForm() { more.hidden = false; $('#v-open').hidden = true; rform.classList.remove('beckon'); }
  $('#v-open').addEventListener('click', function () { openForm(); $('.stars input').focus({ preventScroll: true }); });
  $$('.stars label').forEach(function (el, i) {
    el.addEventListener('pointerenter', function (e) { if (e.pointerType === 'mouse') rated(i + 1); });
    el.addEventListener('pointerleave', function () { rated(); });
  });
  $('.stars').addEventListener('change', function () { openForm(); rated(); $('.stars').classList.remove('bad'); });
  rform.classList.add('beckon'); rated();
  $('#rform').addEventListener('submit', function (e) {
    e.preventDefault(); if (more.hidden) { openForm(); return; }
    var f = e.target, v = function (n) { return f.elements[n].value.trim(); }, st = $('#rstatus'), btn = $('button[type=submit]', f), ok = check(f);
    $('.stars').classList.toggle('bad', !v('stars'));
    if (!v('stars') || !v('review') || !v('name')) { st.textContent = MSG[lang].rneed; return; }
    if (v('email') && !MAIL.test(v('email'))) { st.textContent = MSG[lang].rmail; return; }
    if (!ok) { st.textContent = MSG[lang].ragree; return; }
    if (v('_honey')) return;
    if (!LIVE) { st.textContent = MSG[lang].preview; return; }
    btn.disabled = true; st.textContent = MSG[lang].sending;
    fetch('https://formspree.io/f/mvkadldz', { method: 'POST', headers: { 'Content-Type': 'application/json', 'Accept': 'application/json' }, body: JSON.stringify({
      _subject: 'AUDITool review: ' + v('stars') + '/5 from ' + (v('company') || v('name')), email: v('email') || undefined,
      'Rating': v('stars') + ' / 5', 'Review': v('review'), 'Full name': v('name'), 'Job title': v('title'), 'Company': v('company'), 'Agreed to publish': 'Yes', 'Accepted privacy notice': 'Yes, version ' + NOTICE, 'Page language': lang }) })
      .then(function (r) { if (!r.ok) throw 0; })
      .then(function () { f.classList.add('sent'); st.textContent = ''; $('#rdone').hidden = false; $('#rdone').focus(); })
      .catch(function () { btn.disabled = false; st.textContent = MSG[lang].fail; });
  });

  var saved = null; try { saved = localStorage.getItem('auditool-lang'); } catch (e) {}
  if (location.hash === '#ar') saved = 'ar';
  if (saved === 'ar') applyLang('ar');
  measure(); onScroll(); window.__scene = scene;
})();

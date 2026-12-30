(function () {
  'use strict';
  var root = document.documentElement; root.classList.add('js');
  var RM = matchMedia('(prefers-reduced-motion: reduce)').matches, FINE = matchMedia('(hover: hover) and (pointer: fine)').matches;
  var $ = function (s, c) { return (c || document).querySelector(s); }, $$ = function (s, c) { return Array.prototype.slice.call((c || document).querySelectorAll(s)); };
  var NS = 'http://www.w3.org/2000/svg', AR = window.AR;
  var svg = function (tag, at, host) { var e = document.createElementNS(NS, tag); for (var k in at) e.setAttribute(k, at[k]); host.appendChild(e); return e; };

  /* ---------- language ---------- */
  var MSG = {
    en: { need: 'Please fill in your name, company, and a valid work email.', sending: 'Sending your request…', fail: 'Something went wrong and the request was not sent. Please try again, or email hello@3d-pi.com or call +20 122 210 8577.', preview: 'This is a design preview, so nothing was sent.', title: 'AUDITool | Internal Audit Management System', wa: 'Hello AUDITool team, I have an inquiry about AUDITool.', nav: 'Primary', lang: 'Language', menu: 'Menu', revs: 'Customer reviews', revh: 'What audit teams say about AUDITool.', first: 'Be the first to review AUDITool.', prev: 'Previous review', next: 'Next review', pause: 'Pause', play: 'Play', words: ['Press a star to start', 'Poor', 'Fair', 'Good', 'Very good', 'Excellent'], low: 'What should we improve?', high: 'What worked best for you?', rneed: 'Please choose a rating, write your review, and fill in your name.', rmail: 'Please correct the email address, or leave it empty.', ragree: 'Please tick the box so we can publish your review.', drag: 'Compare the English and Arabic layouts' },
    ar: { need: 'اكتب الاسم والشركة وبريد عمل صحيحًا.', sending: 'نرسل طلبك الآن…', fail: 'لم يُرسَل الطلب بسبب خطأ. حاول مرة أخرى، أو راسلنا على hello@3d-pi.com أو اتصل بنا على ‎+20 122 210 8577.', preview: 'هذه معاينة للتصميم، ولم يُرسَل أي طلب.', title: 'AUDITool | نظام إدارة المراجعة الداخلية', wa: 'مرحبًا فريق AUDITool، لديّ استفسار بخصوص AUDITool.', nav: 'التنقل الرئيسي', lang: 'اللغة', menu: 'القائمة', revs: 'آراء العملاء', revh: 'رأي فرق المراجعة في AUDITool.', first: 'كن أول من يكتب رأيه في AUDITool.', prev: 'الرأي السابق', next: 'الرأي التالي', pause: 'إيقاف مؤقت', play: 'تشغيل', words: ['اختر نجمة للبدء', 'ضعيف', 'مقبول', 'جيد', 'جيد جدًا', 'ممتاز'], low: 'ما الذي يحتاج إلى تحسين؟', high: 'ما أكثر ما أفادك؟', rneed: 'اختر التقييم، واكتب رأيك واسمك.', rmail: 'صحّح البريد الإلكتروني أو اتركه فارغًا.', ragree: 'ضع علامة على الموافقة حتى نتمكن من نشر رأيك.', drag: 'قارن بين التخطيط الإنجليزي والعربي' }
  };
  var nodes = $$('[data-i]'), EN = {}, lang = 'en', scene = null;
  nodes.forEach(function (n) { if (!(n.dataset.i in EN)) EN[n.dataset.i] = n.innerHTML; });

  /* ---------- customer reviews: a turning wheel of cards, from reviews.js ---------- */
  var REAL = window.REVIEWS || [], REV = REAL.length ? REAL : window.REVIEW_PROMPTS || [], wheel = $('#wheel'), cards = [], turn = 0, still = false, over = false, seen = false, STAR = $('.stars path').getAttribute('d');
  function drawReviews(l) {
    var list = $('#quotes'); wheel.hidden = $('#v-head').hidden = !REV.length; $('.spin-ctl').hidden = REV.length < 2; list.textContent = '';
    cards = (REV.length === 2 ? REV.concat(REV) : REV).map(function (r) {
      var add = function (tag, text, host) { var e = document.createElement(tag); e.textContent = text; host.appendChild(e); return e; }, t = function (f) { return r[f] ? r[f][l] || r[f].en || r[f].ar : ''; };
      var li = add('li', '', list), fig = add('figure', '', li), top = add('div', '', fig), q = t('quote'); li.className = q.length < 60 ? 'short' : q.length > 220 ? 'long' : '';
      if (r.stars) { var row = add('div', '', top); row.className = 'given'; row.setAttribute('role', 'img'); row.setAttribute('aria-label', r.stars + ' / 5'); for (var i = 1; i <= 5; i++) svg('path', { d: STAR, 'class': i <= r.stars ? 'on' : '' }, svg('svg', { viewBox: '0 0 24 24' }, row)); }
      add('p', q, add('blockquote', '', top)).dir = 'auto';
      var by = add('figcaption', '', fig);
      if (r.stars) { var n = t('name').trim().split(/\s+/), f = add('i', (n[0].charAt(0) + (n.length > 1 ? n[n.length - 1].charAt(0) : '')).toUpperCase(), by); f.className = 'face-i'; f.setAttribute('aria-hidden', 'true'); }
      add('strong', t('name'), by); var job = [t('role'), t('company')].filter(Boolean).join(l === 'ar' ? '، ' : ', '); if (job) add('span', job, by);
      if (r.note) add('small', t('note'), by);
      return li;
    });
    var m = MSG[l]; $('#v-head h2').textContent = m[REAL.length ? 'revh' : 'first']; wheel.setAttribute('aria-label', m.revs); $('#v-prev').setAttribute('aria-label', m.prev); $('#v-next').setAttribute('aria-label', m.next);
    hold(still); place();
  }
  /* a card stays up long enough to read: about four words a second, and at least 5 seconds. Counted in half seconds */
  var wait = 0;
  function place() {
    var n = cards.length; if (n) wait = Math.max(10, 4 + cards[turn].querySelector('blockquote').textContent.split(/\s+/).length / 2);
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
  setInterval(function () { if (seen && !still && !over && !document.hidden && !wheel.contains(document.activeElement)) { if (--wait <= 0) spin(1); } }, 500);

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
  var film = $('#film'), says = $$('.say'), stops = [$('#hero'), $('#intro')].concat($$('.film ol .step'), [$('#fin')]), pos = [], rail = $$('#rail a'), vh = innerHeight, heroB = 500;
  function measure() {
    vh = innerHeight; heroB = $('.hero-copy').offsetHeight + 100;
    /* each stop is [start, end]: a stage's text sticks between the two, so the scene waits there as well */
    pos = stops.map(function (e, i) {
      var r = e.getBoundingClientRect(), t = r.top + scrollY, w = e.classList.contains('tall') && e.firstElementChild;
      if (!w) { t += i ? r.height / 2 : vh / 2; return [t, t]; }
      t += vh / 2 - (parseFloat(getComputedStyle(w).top) || 0); return [t, t + r.height - w.offsetHeight];
    });
  }
  function where() {
    var y = scrollY + vh / 2; if (y <= pos[0][1]) return 0;
    for (var i = 0; i < pos.length - 1; i++) { if (y < pos[i + 1][0]) return i + (y - pos[i][1]) / (pos[i + 1][0] - pos[i][1]); if (y <= pos[i + 1][1]) return i + 1; }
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
  $('.stars').addEventListener('change', function () { openForm(); rated(); });
  rform.classList.add('beckon'); rated();
  $('#rform').addEventListener('submit', function (e) {
    e.preventDefault(); if (more.hidden) { openForm(); return; }
    var f = e.target, v = function (n) { return f.elements[n].value.trim(); }, st = $('#rstatus'), btn = $('button[type=submit]', f);
    if (!v('stars') || !v('review') || !v('name')) { st.textContent = MSG[lang].rneed; return; }
    if (v('email') && !/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(v('email'))) { st.textContent = MSG[lang].rmail; return; }
    if (!f.elements.agree.checked) { st.textContent = MSG[lang].ragree; return; }
    if (v('_honey')) return;
    if (!LIVE) { st.textContent = MSG[lang].preview; return; }
    btn.disabled = true; st.textContent = MSG[lang].sending;
    fetch('https://formspree.io/f/mvkadldz', { method: 'POST', headers: { 'Content-Type': 'application/json', 'Accept': 'application/json' }, body: JSON.stringify({
      _subject: 'AUDITool review: ' + v('stars') + '/5 from ' + (v('company') || v('name')), email: v('email') || undefined,
      'Rating': v('stars') + ' / 5', 'Review': v('review'), 'Full name': v('name'), 'Job title': v('title'), 'Company': v('company'), 'Agreed to publish': 'Yes', 'Page language': lang }) })
      .then(function (r) { if (!r.ok) throw 0; })
      .then(function () { f.classList.add('sent'); st.textContent = ''; $('#rdone').hidden = false; $('#rdone').focus(); })
      .catch(function () { btn.disabled = false; st.textContent = MSG[lang].fail; });
  });

  var saved = null; try { saved = localStorage.getItem('auditool-lang'); } catch (e) {}
  if (location.hash === '#ar') saved = 'ar';
  if (saved === 'ar') applyLang('ar');
  measure(); onScroll(); window.__scene = scene;
})();

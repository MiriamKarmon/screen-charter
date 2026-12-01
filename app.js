(function () {
  var S = window.SETTINGS;
  var $ = function (id) { return document.getElementById(id); };
  var demo = !S.SCRIPT_URL || /[?&]demo=1/.test(location.search);

  /* ---------- טקסטים ---------- */
  $('schoolName').textContent = S.SCHOOL_NAME;
  $('title').textContent = S.TITLE;
  $('charterName').textContent = S.CHARTER_NAME;
  $('subtitle').textContent = S.SUBTITLE;
  $('charterHeading').textContent = S.CHARTER_HEADING;
  $('charterIntro').textContent = S.CHARTER_INTRO; $('charterIntro').hidden = !S.CHARTER_INTRO;
  $('charterClosing').textContent = S.CHARTER_CLOSING;
  $('prizeText').textContent = S.PRIZE_TEXT;
  $('submitLine').textContent = S.SUBMIT_LINE;
  document.title = S.TITLE + ' - ' + S.SCHOOL_NAME;
  S.RULES.forEach(function (r) {
    var li = document.createElement('li');
    var ic = document.createElement('div'); ic.className = 'ic'; ic.textContent = r.icon;
    var box = document.createElement('div');
    var b = document.createElement('b'); b.textContent = r.title;
    var s = document.createElement('span'); s.textContent = r.text;
    box.appendChild(b); box.appendChild(s); li.appendChild(ic); li.appendChild(box);
    $('rules').appendChild(li);
  });

  /* ---------- התקדמות ---------- */
  var classNames = S.CLASSES.slice();
  function fillSelect(names) {
    var sel = $('classSelect'), cur = sel.value || preClass;
    sel.innerHTML = '<option value="">בחרו כיתה…</option>';
    names.forEach(function (n) {
      var o = document.createElement('option'); o.value = n; o.textContent = 'כיתה ' + n; sel.appendChild(o);
    });
    sel.value = cur;
  }
  var qs = {}; location.search.replace(/^\?/, '').split('&').forEach(function (p) { var x = p.split('='); if (x[0]) qs[x[0]] = decodeURIComponent((x[1] || '').replace(/\+/g, ' ')); });
  var preClass = qs.c || '';
  fillSelect(classNames);

  function niceClass(n) { return n.length > 1 ? n.charAt(0) + "'" + n.slice(1) : n; }
  function render(data) {
    var list = data.classes || [];
    classNames = list.map(function (c) { return c.name; });
    fillSelect(classNames);
    $('totalSigned').textContent = data.total || 0;
    var schoolTotal = list.reduce(function (s, c) { return s + (c.size || 0); }, 0);
    if (schoolTotal > 0) {
      var sp = Math.min(100, Math.floor((data.total || 0) * 100 / schoolTotal));
      $('schoolPctNum').textContent = sp + '%';
      $('schoolPct').hidden = false;
      requestAnimationFrame(function () { requestAnimationFrame(function () { $('schoolPctFill').style.width = sp + '%'; }); });
    }
    var winner = null;
    list.forEach(function (c) {
      c.pct = c.size > 0 ? Math.min(100, Math.floor(c.signed * 100 / c.size)) : 0;
      if (c.finishedAt && (!winner || c.finishedAt < winner.finishedAt)) winner = c;
    });
    var max = Math.max.apply(null, list.map(function (c) { return c.pct; }).concat([0]));
    var w = $('winner');
    if (winner) { w.hidden = false; w.textContent = '🏆 כיתה ' + winner.name + ' הגיעה ראשונה ל־100% וזוכה בארוחת בוקר! 🥳'; }
    else { w.hidden = true; }
    var bars = $('bars'); bars.innerHTML = '';
    list.forEach(function (c) {
      var d = document.createElement('div');
      d.className = 'bar' + (c.pct >= 100 ? ' done' : (!winner && c.pct === max && max > 0 ? ' leader' : ''));
      var n = document.createElement('div'); n.className = 'name'; n.textContent = c.name;
      var t = document.createElement('div'); t.className = 'track';
      var f = document.createElement('div'); f.className = 'fill'; f.style.width = '0%'; t.appendChild(f);
      var p = document.createElement('div'); p.className = 'pct'; p.textContent = c.pct + '%';
      d.appendChild(n); d.appendChild(t); d.appendChild(p);
      bars.appendChild(d);
      requestAnimationFrame(function () { requestAnimationFrame(function () { f.style.width = c.pct + '%'; }); });
    });
  }

  var DEMO = { total: 187, classes: [["א1",21,28],["א2",9,27],["ב1",26,26],["ב2",14,29],["ב3",5,30],["ג1",18,30],["ג2",11,28],["ד1",24,31],["ד2",7,29],["ה1",15,30],["ה2",20,32],["ו1",12,30],["ו2",27,29]].map(function (a) {
    return { name: a[0], signed: a[1], size: a[2], finishedAt: a[1] >= a[2] ? '2026-12-01T08:00:00Z' : '' }; }) };

  function load() {
    if (demo) { render(DEMO); return; }
    fetch(S.SCRIPT_URL + (S.SCRIPT_URL.indexOf('?') < 0 ? '?' : '&') + 'action=stats&t=' + Date.now())
      .then(function (r) { return r.json(); })
      .then(function (d) { if (d && d.classes) render(d); })
      .catch(function () { $('bars').innerHTML = '<p class="loading">לא הצלחנו לטעון את ההתקדמות. נסו לרענן.</p>'; });
  }
  load();
  if (!demo) setInterval(load, 15000);

  /* ---------- לוח חתימה ---------- */
  var canvas = $('pad'), ctx, drawing = false, hasInk = false;
  function sizePad() {
    var r = canvas.getBoundingClientRect(), dpr = window.devicePixelRatio || 1;
    var keep = hasInk ? canvas.toDataURL() : null;
    canvas.width = Math.round(r.width * dpr); canvas.height = Math.round(r.height * dpr);
    ctx = canvas.getContext('2d'); ctx.scale(dpr, dpr);
    ctx.lineWidth = 2.6; ctx.lineCap = 'round'; ctx.lineJoin = 'round'; ctx.strokeStyle = '#111';
    if (keep) { var im = new Image(); im.onload = function () { ctx.drawImage(im, 0, 0, r.width, r.height); }; im.src = keep; }
  }
  function pos(e) { var r = canvas.getBoundingClientRect(); return { x: e.clientX - r.left, y: e.clientY - r.top }; }
  canvas.addEventListener('pointerdown', function (e) {
    e.preventDefault(); drawing = true; canvas.setPointerCapture(e.pointerId);
    var p = pos(e); ctx.beginPath(); ctx.moveTo(p.x, p.y); ctx.lineTo(p.x + .1, p.y + .1); ctx.stroke();
    hasInk = true; $('padPh').style.display = 'none';
  });
  canvas.addEventListener('pointermove', function (e) {
    if (!drawing) return; e.preventDefault(); var p = pos(e); ctx.lineTo(p.x, p.y); ctx.stroke();
  });
  ['pointerup', 'pointercancel', 'pointerleave'].forEach(function (ev) { canvas.addEventListener(ev, function () { drawing = false; }); });
  $('clearPad').addEventListener('click', function () {
    hasInk = false; sizePad(); ctx.clearRect(0, 0, canvas.width, canvas.height); $('padPh').style.display = '';
  });
  sizePad();
  window.addEventListener('resize', function () { if (!drawing) sizePad(); });

  function exportSig() { /* תמונה קטנה ואחידה, רקע לבן */
    var out = document.createElement('canvas'); out.width = 500; out.height = 170;
    var c = out.getContext('2d'); c.fillStyle = '#fff'; c.fillRect(0, 0, 500, 170);
    c.drawImage(canvas, 0, 0, 500, 170);
    return out.toDataURL('image/png');
  }

  /* ---------- שליחה ---------- */
  var lastClass = '';
  function showError(msg) { var e = $('error'); e.textContent = msg; e.hidden = !msg; if (msg) e.scrollIntoView({ block: 'center' }); }
  $('form').addEventListener('submit', function (ev) {
    ev.preventDefault(); showError('');
    var f = ev.target, v = {};
    ['childFirst', 'childLast', 'class', 'website'].forEach(function (k) { v[k] = (f.elements[k].value || '').trim(); });
    if (!v.childFirst || !v.childLast) return showError('נא למלא שם פרטי ושם משפחה של הילד');
    if (!v.class) return showError('נא לבחור כיתה');
    if (!hasInk) return showError('נא לחתום בתוך המסגרת');
    var btn = $('submitBtn'); btn.disabled = true; btn.textContent = 'שולח…';
    v.signature = exportSig();
    var done = function (res) {
      btn.disabled = false; btn.textContent = 'שליחת החתימה';
      if (res && res.ok) {
        lastClass = v.class;
        f.hidden = true; $('thanks').hidden = false;
        $('thanksClass').textContent = res.duplicate ? 'החתימה של ' + v.childFirst + ' כבר קיימת אצלנו, תודה!' : 'כיתה ' + v.class + ' התקדמה בזכותכם 💜';
        $('thanks').scrollIntoView({ block: 'center' });
        load();
      } else if (res && res.already) showError('כבר נחתם: עבור ' + v.childFirst + ' ' + v.childLast + ' בכיתה ' + v.class + ' כבר התקבלה חתימה.');
      else showError((res && res.error) || 'משהו השתבש. נסו שוב בעוד רגע.');
    };
    if (demo) { setTimeout(function () { done({ ok: true }); }, 500); return; }
    fetch(S.SCRIPT_URL, { method: 'POST', body: JSON.stringify(v) })
      .then(function (r) { return r.json(); }).then(done)
      .catch(function () { done({ ok: false, error: 'בעיית חיבור. בדקו אינטרנט ונסו שוב.' }); });
  });

  $('shareBtn').addEventListener('click', function () {
    window.open('https://wa.me/?text=' + encodeURIComponent(S.SHARE_TEXT + ' ' + location.href.split('?')[0].split('#')[0] + (classNames.indexOf(lastClass) >= 0 ? '?c=' + encodeURIComponent(lastClass) : '')), '_blank');
  });
})();

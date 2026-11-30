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
    var sel = $('classSelect'), cur = sel.value;
    sel.innerHTML = '<option value="">בחרו כיתה…</option>';
    names.forEach(function (n) {
      var o = document.createElement('option'); o.value = n; o.textContent = 'כיתה ' + n; sel.appendChild(o);
    });
    sel.value = cur;
  }
  fillSelect(classNames);

  function niceClass(n) { return n.length > 1 ? n.charAt(0) + "'" + n.slice(1) : n; }
  var seen = null, toastQ = [], toasting = false;
  function toast(msg) {
    toastQ.push(msg); if (toasting) return; toasting = true;
    (function next() {
      var m = toastQ.shift(); if (!m) { toasting = false; return; }
      var t = document.createElement('div'); t.className = 'toast'; t.textContent = m; $('toasts').appendChild(t);
      requestAnimationFrame(function () { requestAnimationFrame(function () { t.classList.add('show'); }); });
      setTimeout(function () { t.classList.remove('show'); setTimeout(function () { t.remove(); next(); }, 500); }, 4200);
    })();
  }
  function renderWall(signers) {
    var wall = $('wall'), isNew = {};
    var list = signers || [];
    if (seen) list.forEach(function (s) { if (!seen[s.k]) { isNew[s.k] = 1; toast('🎈 ' + s.f + ' התווסף/ה לכיתה ' + niceClass(s.c)); } });
    seen = {}; list.forEach(function (s) { seen[s.k] = 1; });
    $('wallCount').textContent = list.length ? 'כבר ' + list.length + ' ילדים בקיר, ועוד בדרך' : 'היו הראשונים לחתום!';
    wall.innerHTML = '';
    list.forEach(function (s) {
      var c = document.createElement('span'); c.className = 'chip' + (isNew[s.k] ? ' new' : '');
      c.textContent = s.n; var sm = document.createElement('small'); sm.textContent = s.c; c.appendChild(sm); wall.appendChild(c);
    });
    if (!list.length) wall.innerHTML = '<span class="loading">עדיין אין חותמים</span>';
  }
  function render(data) {
    renderWall(data.signers);
    var list = data.classes || [];
    classNames = list.map(function (c) { return c.name; });
    fillSelect(classNames);
    $('totalSigned').textContent = data.total || 0;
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

  var FN = ['נועם כהן','שירה לוי','איתמר פרידמן','מאיה אברהם','יונתן ביטון','תמר שפירא','אורי גולדשטיין','הילה מזרחי','דניאל רוזן','ליאור אזולאי','רותם דהן','אדל קליין','עידו חדד','נועה פרץ','אריאל סגל','מיכל בר','יובל אוחנה','שני וקנין','אלון כץ','גלי מלכה'];
  DEMO.signers = FN.map(function (n, i) { return { k: 'd' + i, n: n, f: n.split(' ')[0], c: DEMO.classes[i % 13].name }; });
  function load() {
    if (demo) { render(DEMO); return; }
    fetch(S.SCRIPT_URL + (S.SCRIPT_URL.indexOf('?') < 0 ? '?' : '&') + 'action=stats&t=' + Date.now())
      .then(function (r) { return r.json(); })
      .then(function (d) { if (d && d.classes) render(d); })
      .catch(function () { $('bars').innerHTML = '<p class="loading">לא הצלחנו לטעון את ההתקדמות. נסו לרענן.</p>'; });
  }
  load();
  if (demo && /[?&]toast=1/.test(location.search)) setTimeout(function () { DEMO.signers.unshift({ k: 'dx', n: 'איתמה כהן', f: 'איתמה', c: 'ה1' }); render(DEMO); }, 1200);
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
  function showError(msg) { var e = $('error'); e.textContent = msg; e.hidden = !msg; if (msg) e.scrollIntoView({ block: 'center' }); }
  $('form').addEventListener('submit', function (ev) {
    ev.preventDefault(); showError('');
    var f = ev.target, v = {};
    ['childFirst', 'childLast', 'parentFirst', 'parentLast', 'phone', 'class', 'website'].forEach(function (k) { v[k] = (f.elements[k].value || '').trim(); });
    if (!v.childFirst || !v.childLast) return showError('נא למלא שם פרטי ושם משפחה של הילד/ה');
    if (!v.class) return showError('נא לבחור כיתה');
    if (!v.parentFirst || !v.parentLast) return showError('נא למלא שם פרטי ושם משפחה של ההורה');
    var digits = v.phone.replace(/[^\d+]/g, '');
    if (!/^(\+972|972|0)\d{8,9}$/.test(digits)) return showError('מספר הטלפון לא נראה תקין. לדוגמה: 0501234567');
    if (!hasInk) return showError('נא לחתום בתוך המסגרת');
    if (!f.elements.agree.checked) return showError('נא לסמן שקראתם ומסכימים לאמנה');
    var btn = $('submitBtn'); btn.disabled = true; btn.textContent = 'שולח…';
    v.phone = digits; v.signature = exportSig();
    var done = function (res) {
      btn.disabled = false; btn.textContent = 'שליחת החתימה';
      if (res && res.ok) {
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
    window.open('https://wa.me/?text=' + encodeURIComponent(S.SHARE_TEXT + ' ' + location.href.split('?')[0]), '_blank');
  });
})();

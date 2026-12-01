(function () {
  var S = window.SETTINGS;
  var $ = function (id) { return document.getElementById(id); };
  var q = {}; location.search.replace(/^\?/, '').split('&').forEach(function (p) { var a = p.split('='); if (a[0]) q[a[0]] = decodeURIComponent((a[1] || '').replace(/\+/g, ' ')); });
  var demo = !S.SCRIPT_URL || q.demo === '1';
  var cn = q.c || '', key = q.k || '';
  var C = 2 * Math.PI * 52;
  function niceClass(n) { return n.length > 1 ? n.charAt(0) + "'" + n.slice(1) : n; }
  function fail(msg) { $('classMsg').textContent = msg; $('classMsg').hidden = false; $('classBody').hidden = true; $('famCard').hidden = true; }
  function render(d) {
    if (!d || !d.ok) return fail('הקישור לא תקין. בקשו את הקישור מהקבוצה של הכיתה.');
    var pct = d.size > 0 ? Math.min(100, Math.floor(d.signed * 100 / d.size)) : 0;
    $('classTitle').textContent = 'כיתה ' + niceClass(d.name);
    $('classMsg').hidden = true; $('classBody').hidden = false; $('famCard').hidden = false;
    $('ringPct').textContent = pct + '%';
    $('ringCount').textContent = d.signed + ' מתוך ' + d.size + ' חתמו';
    var fg = $('ringFg'); fg.style.strokeDasharray = C; fg.style.strokeDashoffset = C;
    requestAnimationFrame(function () { requestAnimationFrame(function () { fg.style.strokeDashoffset = C * (1 - pct / 100); }); });
    fg.setAttribute('class', 'ring-fg' + (pct >= 100 ? ' done' : ''));
    var w = $('classWin'); w.hidden = pct < 100; if (pct >= 100) w.textContent = '🏆 הכיתה הגיעה ל־100%! כל הכבוד!';
    $('classSign').href = 'index.html?c=' + encodeURIComponent(d.name) + '#sign';
    var list = d.families || [], box = $('fams'); box.innerHTML = '';
    $('famCount').textContent = d.signed ? d.signed + ' משפחות כבר חתמו, ועוד בדרך' : 'היו הראשונים לחתום!';
    list.forEach(function (f) {
      var c = document.createElement('span'); c.className = 'chip';
      c.textContent = 'משפחת ' + f.l; box.appendChild(c);
    });
    if (d.hidden > 0) { var h = document.createElement('span'); h.className = 'chip'; h.textContent = d.hidden === 1 ? (list.length ? 'ועוד משפחה אחת' : 'משפחה אחת') : (list.length ? 'ועוד ' : '') + d.hidden + ' משפחות'; box.appendChild(h); }
    if (!list.length && !(d.hidden > 0)) box.innerHTML = '<span class="loading">עדיין אין חותמים</span>';
  }
  var DEMO = { ok: true, name: 'ה1', size: 30, signed: 17, families: ['כהן','לוי','פרידמן','אברהם','ביטון','שפירא','גולדשטיין','מזרחי','רוזן','אזולאי','דהן','קליין','חדד','פרץ','סגל','בר','אוחנה'].map(function (l, i) { return { l: l }; }) };
  function load() {
    if (demo) { render(DEMO); return; }
    if (!cn || !key) return fail('הקישור לא תקין. בקשו את הקישור מהקבוצה של הכיתה.');
    fetch(S.SCRIPT_URL + (S.SCRIPT_URL.indexOf('?') < 0 ? '?' : '&') + 'action=class&c=' + encodeURIComponent(cn) + '&k=' + encodeURIComponent(key) + '&t=' + Date.now())
      .then(function (r) { return r.text(); })
      .then(function (t) {
        var d; try { d = JSON.parse(t); } catch (e) { return fail('השרת החזיר תשובה לא צפויה (בדקו את הרשאות הפריסה ב-Apps Script וש-SCRIPT_URL נכון).'); }
        try { render(d); } catch (e) { fail('שגיאה בהצגת הדף: ' + (e && e.message)); }
      })
      .catch(function () { fail('אין חיבור לשרת. נסו לרענן.'); });
  }
  load();
  if (!demo) setInterval(load, 15000);
})();

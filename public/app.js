/* CodeLab: the app shell. Everything runs in the browser; no server is needed. */
(function () {
  'use strict';

  var Data = window.CodeLabLessons;
  var Runner = window.CodeLabRunner;
  var TRACKS = Data.TRACKS;
  var LESSONS = Data.LESSONS;

  function $(id) { return document.getElementById(id); }

  /* ---------- storage (never trusted to exist) ---------- */
  var store = {
    get: function (k) { try { return JSON.parse(localStorage.getItem(k)); } catch (e) { return null; } },
    set: function (k, v) { try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) {} },
    del: function (k) { try { localStorage.removeItem(k); } catch (e) {} },
  };
  var doneMap = store.get('codelab:done') || {};

  /* ---------- state ---------- */
  var lesson = null;
  var editor = null;
  var docs = {};
  var activeFile = 'js';
  var runId = 0;
  var hintsShown = 0;
  var runTimer = null;
  var errorLine = null;
  var consoleErrors = 0;
  var pendingCheck = false;
  var toastTimer = null;
  var loading = false;

  var iframe = $('preview');
  var consoleEl = $('console');
  var checksEl = $('checks');

  /* ---------- helpers ---------- */
  function byId(id) { return LESSONS.filter(function (l) { return l.id === id; })[0]; }
  function inTrack(t) { return LESSONS.filter(function (l) { return l.track === t; }); }
  function toast(msg) {
    var t = $('toast');
    t.textContent = msg;
    t.classList.add('show');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(function () { t.classList.remove('show'); }, 2400);
  }
  function isMobile() { return window.matchMedia('(max-width: 760px)').matches; }
  function fileName(kind) { return kind === 'react' ? 'App.jsx' : 'script.js'; }

  /* ---------- header: tracks, progress, lesson picker ---------- */
  function renderTracks() {
    var box = $('tracks');
    box.innerHTML = '';
    TRACKS.forEach(function (t) {
      var list = inTrack(t.id);
      var n = list.filter(function (l) { return doneMap[l.id]; }).length;
      var b = document.createElement('button');
      b.setAttribute('role', 'tab');
      b.setAttribute('aria-selected', String(lesson && lesson.track === t.id));
      b.textContent = t.label + ' ' + n + '/' + list.length;
      b.addEventListener('click', function () {
        if (lesson && lesson.track === t.id) return;
        var next = list.filter(function (l) { return !doneMap[l.id]; })[0] || list[0];
        openLesson(next.id);
      });
      box.appendChild(b);
    });
  }

  function renderProgress() {
    var total = LESSONS.length;
    var n = LESSONS.filter(function (l) { return doneMap[l.id]; }).length;
    $('barFill').style.width = (n / total) * 100 + '%';
    $('progressText').textContent = n + ' of ' + total + ' done';
  }

  function renderSelect() {
    var sel = $('lessonSelect');
    sel.innerHTML = '';
    TRACKS.forEach(function (t) {
      var g = document.createElement('optgroup');
      g.label = t.label;
      inTrack(t.id).forEach(function (l, i) {
        var o = document.createElement('option');
        o.value = l.id;
        o.textContent = (doneMap[l.id] ? '\u2713 ' : '') + (i + 1) + '. ' + l.title;
        if (lesson && lesson.id === l.id) o.selected = true;
        g.appendChild(o);
      });
      sel.appendChild(g);
    });
  }

  /* ---------- lesson pane ---------- */
  function renderLesson(keepScroll) {
    var body = $('lessonBody');
    var top = keepScroll ? body.scrollTop : 0;
    var list = inTrack(lesson.track);
    var idx = list.indexOf(lesson);
    var next = list[idx + 1];
    var html = '';
    html += '<h1>' + lesson.title + '</h1>';
    html += '<p class="blurb">' + lesson.blurb + '</p>';
    html += lesson.learn;
    html += '<div class="try"><h2>Play with it first</h2><ol>' +
      lesson.try.map(function (t) { return '<li>' + t + '</li>'; }).join('') + '</ol></div>';
    html += '<div class="challenge"><h2>Your challenge' +
      (doneMap[lesson.id] ? '<span class="done-badge">Done</span>' : '') +
      '</h2><p>' + lesson.challenge + '</p></div>';
    html += '<div class="hints" id="hints">' +
      lesson.hints.slice(0, hintsShown).map(function (h, i) {
        return '<div class="hint"><b>Hint ' + (i + 1) + '</b>' + h + '</div>';
      }).join('') + '</div>';
    if (doneMap[lesson.id] && next) {
      html += '<div class="next-wrap"><button class="btn primary" id="btnNext">Next: ' + next.title + '</button></div>';
    } else if (doneMap[lesson.id]) {
      var other = TRACKS.filter(function (t) { return t.id !== lesson.track; })[0];
      var first = other && inTrack(other.id)[0];
      html += '<div class="next-wrap"><p>You finished the ' + TRACKS.filter(function (t) { return t.id === lesson.track; })[0].label + ' track.</p>' +
        (first ? '<button class="btn primary" id="btnNextTrack">Start ' + other.label + '</button>' : '') + '</div>';
    }
    body.innerHTML = html;
    body.scrollTop = top;
    var bn = $('btnNext');
    if (bn) bn.addEventListener('click', function () { openLesson(next.id); });
    var bt = $('btnNextTrack');
    if (bt) bt.addEventListener('click', function () { openLesson(first.id); });
    updateHintButton();
  }

  function updateHintButton() {
    var left = lesson.hints.length - hintsShown;
    var b = $('btnHint');
    b.disabled = left <= 0;
    b.textContent = left > 0 ? (hintsShown ? 'Next hint' : 'Hint') + ' (' + left + ' left)' : 'No more hints';
  }

  /* ---------- editor ---------- */
  function makeEditor() {
    editor = CodeMirror($('editor'), {
      value: '',
      lineNumbers: true,
      tabSize: 2,
      indentUnit: 2,
      indentWithTabs: false,
      lineWrapping: false,
      styleActiveLine: true,
      matchBrackets: true,
      autoCloseBrackets: true,
      autoCloseTags: true,
      extraKeys: {
        Tab: function (cm) {
          if (cm.somethingSelected()) cm.indentSelection('add');
          else cm.replaceSelection('  ', 'end');
        },
        'Shift-Tab': function (cm) { cm.indentSelection('subtract'); },
        'Cmd-/': 'toggleComment',
        'Ctrl-/': 'toggleComment',
        'Cmd-Enter': function () { check(); },
        'Ctrl-Enter': function () { check(); },
      },
    });
    editor.on('change', function () {
      if (loading) return;
      saveCode();
      clearErrorMark();
      scheduleRun();
    });
  }

  function modeFor(file) {
    if (file === 'css') return 'css';
    if (file === 'html') return 'text/html';
    return lesson.kind === 'react' ? 'jsx' : 'javascript';
  }

  function buildDocs() {
    var saved = store.get('codelab:code:' + lesson.id) || {};
    docs = {};
    docs.js = CodeMirror.Doc(typeof saved.js === 'string' ? saved.js : lesson.code, modeFor('js'));
    if (lesson.css != null) docs.css = CodeMirror.Doc(typeof saved.css === 'string' ? saved.css : lesson.css, modeFor('css'));
    if (lesson.stage) docs.html = CodeMirror.Doc(lesson.stage, modeFor('html'));
  }

  function renderFileTabs() {
    var box = $('fileTabs');
    box.innerHTML = '';
    var files = [['js', fileName(lesson.kind)]];
    if (docs.css) files.push(['css', 'styles.css']);
    if (docs.html) files.push(['html', 'index.html (read only)']);
    files.forEach(function (f) {
      var b = document.createElement('button');
      b.setAttribute('role', 'tab');
      b.setAttribute('aria-selected', String(activeFile === f[0]));
      b.textContent = f[1];
      b.addEventListener('click', function () { switchFile(f[0]); });
      box.appendChild(b);
    });
  }

  function switchFile(name) {
    activeFile = name;
    editor.swapDoc(docs[name]);
    editor.setOption('readOnly', name === 'html' ? true : false);
    renderFileTabs();
    editor.refresh();
    editor.focus();
  }

  function saveCode() {
    var o = { js: docs.js.getValue() };
    if (docs.css) o.css = docs.css.getValue();
    store.set('codelab:code:' + lesson.id, o);
  }

  function clearErrorMark() {
    if (errorLine != null) {
      try { docs.js.removeLineClass(errorLine, 'background', 'err-line'); } catch (e) {}
      errorLine = null;
    }
  }
  function markError(line) {
    if (!line || errorLine != null) return;
    var i = line - 1;
    if (i < 0 || i >= docs.js.lineCount()) return;
    docs.js.addLineClass(i, 'background', 'err-line');
    errorLine = i;
  }

  /* ---------- console ---------- */
  function clearConsole() {
    consoleEl.innerHTML = '';
    consoleErrors = 0;
    updateConsoleBadge();
    var e = document.createElement('div');
    e.className = 'empty';
    e.textContent = 'console.log() output shows up here.';
    consoleEl.appendChild(e);
  }
  function updateConsoleBadge() {
    var b = $('consoleCount');
    b.hidden = consoleErrors === 0;
    b.textContent = consoleErrors;
  }
  function logLine(level, text) {
    var empty = consoleEl.querySelector('.empty');
    if (empty) empty.remove();
    var d = document.createElement('div');
    d.className = 'line ' + level;
    d.textContent = text;
    consoleEl.appendChild(d);
    consoleEl.parentNode.scrollTop = consoleEl.parentNode.scrollHeight;
    if (level === 'error') {
      consoleErrors++;
      updateConsoleBadge();
    }
  }

  function showOut(which) {
    var isConsole = which === 'console';
    consoleEl.hidden = !isConsole;
    checksEl.hidden = isConsole;
    $('tabConsole').classList.toggle('on', isConsole);
    $('tabChecks').classList.toggle('on', !isConsole);
    $('btnClear').hidden = !isConsole;
  }

  /* ---------- checks panel ---------- */
  function resetChecks() {
    checksEl.innerHTML = '<div class="empty">Press <b>Check my answer</b> to test your code against the challenge.</div>';
    var b = $('checksCount');
    b.hidden = true;
    b.className = '';
  }

  function showChecks(msg) {
    var html = '';
    var badge = $('checksCount');
    if (msg.crashed) {
      html += '<div class="verdict crash">Your code has an error, so the checks could not run. Fix the red message in the Console first.</div>';
      badge.hidden = false; badge.textContent = '!'; badge.className = '';
      checksEl.innerHTML = html;
      return false;
    }
    var passed = msg.results.filter(function (r) { return r.pass; }).length;
    var total = msg.results.length;
    var all = passed === total;
    html += '<div class="verdict ' + (all ? 'pass' : 'fail') + '">' +
      (all ? 'All ' + total + ' checks passed. Nice work.' : passed + ' of ' + total + ' checks passed. Keep going.') + '</div>';
    msg.results.forEach(function (r) {
      html += '<div class="check ' + (r.pass ? 'pass' : 'fail') + '"><span class="ico">' + (r.pass ? '\u2713' : '\u00d7') + '</span><div>' +
        esc(r.name) + (r.pass ? '' : '<div class="msg">' + esc(r.message) + '</div>') + '</div></div>';
    });
    checksEl.innerHTML = html;
    badge.hidden = false;
    badge.textContent = all ? '\u2713' : (total - passed);
    badge.className = all ? 'good' : '';
    return all;
  }
  function esc(s) {
    return String(s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; });
  }

  /* ---------- running code ---------- */
  function scheduleRun() {
    clearTimeout(runTimer);
    runTimer = setTimeout(function () { run(false); }, 450);
  }

  function run(withTests) {
    clearTimeout(runTimer);
    if (!window.Babel) {
      // Babel is a large file; try again shortly if it is still downloading.
      setTimeout(function () { run(withTests); }, 150);
      return;
    }
    var id = ++runId;
    clearConsole();
    clearErrorMark();
    pendingCheck = withTests;
    var pulse = document.querySelector('.live i');
    pulse.classList.remove('pulse');
    void pulse.offsetWidth;
    pulse.classList.add('pulse');

    var code = docs.js.getValue();
    var compiled;
    try {
      compiled = Runner.compile(window.Babel, code, lesson.kind);
    } catch (e) {
      var x = Runner.explainError(e);
      logLine('error', 'Syntax error: ' + x.message + (x.line ? ' (line ' + x.line + ')' : ''));
      markError(x.line);
      iframe.srcdoc = '<!doctype html><body style="font:14px system-ui;color:#c2362f;padding:18px">Fix the syntax error in your code and the preview will come back.</body>';
      if (withTests) {
        showChecks({ crashed: true, results: [] });
        showOut('console');
      }
      pendingCheck = false;
      return;
    }

    iframe.srcdoc = Runner.buildSrcdoc({
      compiled: compiled,
      css: docs.css ? docs.css.getValue() : '',
      kind: lesson.kind,
      stage: lesson.stage,
      tests: lesson.tests,
      runTests: withTests,
      source: code,
      runId: id,
      vendorBase: location.origin + location.pathname.replace(/[^/]*$/, '') + 'vendor/',
    });
  }

  window.addEventListener('message', function (e) {
    var d = e.data;
    if (!d || !d.codelab || e.source !== iframe.contentWindow || d.runId !== runId) return;
    if (d.type === 'console') {
      logLine(d.level, d.text);
      if (d.level === 'error' && d.line) markError(d.line);
    } else if (d.type === 'clear') {
      clearConsole();
    } else if (d.type === 'tests') {
      var all = showChecks(d);
      if (pendingCheck) {
        pendingCheck = false;
        showOut(d.crashed ? 'console' : 'checks');
        if (all) markDone();
      }
      // the checks click around in the preview; restore a clean live view afterwards
      setTimeout(function () { if (d.runId === runId) quietRerun(); }, 600);
    }
  });

  function quietRerun() {
    var keepChecks = checksEl.innerHTML;
    var keepBadge = [$('checksCount').hidden, $('checksCount').textContent, $('checksCount').className];
    var tab = !checksEl.hidden;
    run(false);
    checksEl.innerHTML = keepChecks;
    var b = $('checksCount');
    b.hidden = keepBadge[0]; b.textContent = keepBadge[1]; b.className = keepBadge[2];
    if (tab) showOut('checks');
  }

  function check() {
    if (isMobile()) setPane('result');
    run(true);
  }

  function markDone() {
    var first = !doneMap[lesson.id];
    doneMap[lesson.id] = true;
    store.set('codelab:done', doneMap);
    renderProgress();
    renderTracks();
    renderSelect();
    renderLesson(true);
    if (first) toast('Lesson complete');
  }

  /* ---------- actions ---------- */
  function revealHint() {
    if (hintsShown >= lesson.hints.length) return;
    hintsShown++;
    renderLesson(true);
    var body = $('lessonBody');
    body.scrollTop = body.scrollHeight;
    if (isMobile()) setPane('learn');
  }

  function showSolution() {
    if (!window.confirm('Replace your code with the solution? Press Ctrl/Cmd + Z in the editor to get your code back.')) return;
    docs.js.setValue(lesson.solution);
    if (docs.css) docs.css.setValue(lesson.cssSolution);
    if (activeFile === 'html') switchFile('js');
    toast('Solution loaded. Study it, then try changing it.');
  }

  function resetLesson() {
    if (!window.confirm('Start this lesson over? Your current code will be replaced with the starting code. (Ctrl/Cmd + Z in the editor undoes it.)')) return;
    docs.js.setValue(lesson.code);
    if (docs.css) docs.css.setValue(lesson.css);
    store.del('codelab:code:' + lesson.id);
    resetChecks();
    toast('Back to the starting code');
  }

  /* ---------- open a lesson ---------- */
  function openLesson(id, fromHash) {
    var l = byId(id) || LESSONS[0];
    lesson = l;
    hintsShown = 0;
    loading = true;
    activeFile = 'js';
    buildDocs();
    editor.swapDoc(docs.js);
    editor.setOption('readOnly', false);
    editor.setOption('mode', modeFor('js'));
    editor.clearHistory();
    loading = false;
    renderFileTabs();
    renderTracks();
    renderSelect();
    renderLesson(false);
    resetChecks();
    showOut('console');
    store.set('codelab:last', l.id);
    if (!fromHash && location.hash.slice(1) !== l.id) {
      history.replaceState(null, '', '#' + l.id);
    }
    document.title = l.title + ' | CodeLab';
    if (isMobile()) setPane('learn');
    editor.refresh();
    run(false);
  }

  /* ---------- mobile panes ---------- */
  function setPane(p) {
    $('lab').setAttribute('data-pane', p);
    [].forEach.call($('mobileTabs').children, function (b) {
      b.classList.toggle('on', b.getAttribute('data-pane') === p);
    });
    if (editor) setTimeout(function () { editor.refresh(); }, 0);
  }

  /* ---------- boot ---------- */
  function init() {
    makeEditor();

    $('lessonSelect').addEventListener('change', function (e) { openLesson(e.target.value); });
    $('btnCheck').addEventListener('click', check);
    $('btnHint').addEventListener('click', revealHint);
    $('btnSolution').addEventListener('click', showSolution);
    $('btnReset').addEventListener('click', resetLesson);
    $('btnRerun').addEventListener('click', function () { run(false); });
    $('btnClear').addEventListener('click', clearConsole);
    $('tabConsole').addEventListener('click', function () { showOut('console'); });
    $('tabChecks').addEventListener('click', function () { showOut('checks'); });
    [].forEach.call($('mobileTabs').children, function (b) {
      b.addEventListener('click', function () { setPane(b.getAttribute('data-pane')); });
    });
    window.addEventListener('resize', function () { editor.refresh(); });
    window.addEventListener('hashchange', function () {
      var id = location.hash.slice(1);
      if (id && byId(id) && (!lesson || lesson.id !== id)) openLesson(id, true);
    });

    var startId = location.hash.slice(1);
    if (!byId(startId)) startId = store.get('codelab:last');
    if (!byId(startId)) startId = LESSONS[0].id;
    renderProgress();
    openLesson(startId, true);
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init);
  else init();
})();

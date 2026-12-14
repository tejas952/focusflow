(function () {
  'use strict';
  var DURATIONS = { focus: 25 * 60, short: 5 * 60, long: 15 * 60 };
  var key = 'focusflow.v1';
  var state = load();

  function load() {
    try {
      var saved = JSON.parse(localStorage.getItem(key));
      if (saved && typeof saved === 'object') return saved;
    } catch (e) {}
    return { tasks: [], completed: 0, totalFocus: 0, sessionsToday: 0, lastDay: today(), streak: 0, days: {} };
  }
  function save() { localStorage.setItem(key, JSON.stringify(state)); }
  function today() { var d = new Date(); return d.getFullYear() + '-' + (d.getMonth() + 1) + '-' + d.getDate(); }

  var mode = 'focus', remaining = DURATIONS.focus, running = false, timer = null;
  var clock = document.getElementById('clock');
  var roundEl = document.getElementById('round');
  var startBtn = document.getElementById('start');

  function renderClock() {
    var m = Math.floor(remaining / 60), s = remaining % 60;
    clock.textContent = (m < 10 ? '0' : '') + m + ':' + (s < 10 ? '0' : '') + s;
  }
  function beep() {
    try {
      var Ctx = window.AudioContext || window.webkitAudioContext;
      if (!Ctx) return;
      var ctx = new Ctx(), osc = ctx.createOscillator(), gain = ctx.createGain();
      osc.connect(gain); gain.connect(ctx.destination);
      osc.frequency.value = 660; gain.gain.value = 0.12;
      osc.start(); osc.stop(ctx.currentTime + 0.25);
    } catch (e) {}
  }
  function completeSession() {
    beep();
    if (mode === 'focus') {
      state.sessionsToday++;
      state.totalFocus += 25;
      state.days[today()] = (state.days[today()] || 0) + 1;
      var y = new Date(); y.setDate(y.getDate() - 1);
      var yesterday = y.getFullYear() + '-' + (y.getMonth() + 1) + '-' + y.getDate();
      state.streak = state.days[yesterday] ? state.streak + 1 : 1;
      roundEl.textContent = String((state.sessionsToday % 4) + 1);
    }
    save(); renderStats();
    setMode(mode === 'focus' ? (state.sessionsToday % 4 === 0 ? 'long' : 'short') : 'focus');
  }
  function tick() {
    remaining--;
    if (remaining <= 0) { stop(); completeSession(); return; }
    renderClock();
  }
  function start() {
    if (running) return;
    running = true; startBtn.textContent = 'Pause';
    timer = setInterval(tick, 1000);
  }
  function stop() {
    running = false; startBtn.textContent = 'Start';
    clearInterval(timer); timer = null;
  }
  function setMode(next) {
    stop(); mode = next; remaining = DURATIONS[mode]; renderClock();
    document.querySelectorAll('.mode').forEach(function (b) {
      b.classList.toggle('active', b.dataset.mode === mode);
    });
  }
  startBtn.addEventListener('click', function () { running ? stop() : start(); });
  document.getElementById('reset').addEventListener('click', function () { setMode(mode); });
  document.getElementById('skip').addEventListener('click', function () {
    stop(); setMode(mode === 'focus' ? 'short' : 'focus');
  });
  document.querySelectorAll('.mode').forEach(function (b) {
    b.addEventListener('click', function () { setMode(b.dataset.mode); });
  });

  function renderTasks() {
    var list = document.getElementById('tasks');
    var empty = document.getElementById('empty');
    list.innerHTML = '';
    empty.style.display = state.tasks.length ? 'none' : 'block';
    state.tasks.forEach(function (task, i) {
      var li = document.createElement('li');
      if (task.done) li.className = 'done';
      var check = document.createElement('button');
      check.textContent = task.done ? '☑' : '☐';
      check.title = 'Toggle done';
      check.addEventListener('click', function () { task.done = !task.done; if (task.done) state.completed++; save(); renderTasks(); renderStats(); });
      var text = document.createElement('span');
      text.className = 'text'; text.textContent = task.text;
      var del = document.createElement('button');
      del.textContent = '×'; del.title = 'Delete';
      del.addEventListener('click', function () { state.tasks.splice(i, 1); save(); renderTasks(); });
      li.appendChild(check); li.appendChild(text); li.appendChild(del);
      list.appendChild(li);
    });
  }
  document.getElementById('task-form').addEventListener('submit', function (e) {
    e.preventDefault();
    var input = document.getElementById('task-input');
    var text = input.value.trim();
    if (!text) return;
    state.tasks.push({ text: text, done: false });
    input.value = ''; save(); renderTasks();
  });
  function renderStats() {
    document.getElementById('sessions-today').textContent = state.sessionsToday;
    document.getElementById('streak').textContent = state.streak;
    document.getElementById('completed').textContent = state.completed;
    var mins = state.totalFocus;
    document.getElementById('total-focus').textContent = mins >= 60 ? Math.floor(mins / 60) + 'h ' + (mins % 60) + 'm' : mins + 'm';
  }
  document.addEventListener('keydown', function (e) {
    var tag = (e.target.tagName || '').toLowerCase();
    if (tag === 'input' || tag === 'textarea') return;
    if (e.code === 'Space') { e.preventDefault(); running ? stop() : start(); }
    else if (e.key.toLowerCase() === 'r') { setMode(mode); }
    else if (e.key.toLowerCase() === 'n') { e.preventDefault(); document.getElementById('task-input').focus(); }
  });

  if (state.lastDay !== today()) { state.sessionsToday = 0; state.lastDay = today(); save(); }
  setMode('focus'); renderTasks(); renderStats();
})();

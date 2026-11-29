/* Class page: Class ID, the roster with every login, one-click Reset and
   New username, adding and removing students, and printable login cards. */
(async function () {
  'use strict';
  var A = window.Account;
  var me = await A.requireRole(['teacher']);
  if (!me) return;

  var params = new URLSearchParams(location.search);
  var classId = params.get('id');
  var note = A.$('[data-note]');
  var cls = null;
  var students = [];

  function byName(a, b) { return a.display_name.localeCompare(b.display_name, undefined, { sensitivity: 'base', numeric: true }); }
  function paused(s) { return s.paused_until && new Date(s.paused_until) > new Date(); }
  function time(iso) { return new Date(iso).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }); }

  async function load() {
    var c = await A.sb.from('classes').select('id, name, code, grade, region, created_at').eq('id', classId).maybeSingle();
    if (c.error || !c.data) { A.say(note, 'That class wasn\u2019t found. It may belong to another teacher.', 'error'); return false; }
    cls = c.data;
    var r = await A.sb.from('class_students')
      .select('id, display_name, theme, username, password, user_id, paused_until')
      .eq('class_id', classId);
    if (r.error) { A.say(note, A.friendlyError(r.error), 'error'); return false; }
    students = r.data.sort(byName);
    return true;
  }

  function renderHead() {
    document.title = cls.name + ' · Apporatory';
    A.$('[data-class-name]').textContent = cls.name;
    var n = students.length;
    A.$('[data-class-meta]').textContent = (cls.grade ? A.label(A.LEVELS, cls.grade) + ' · ' : '') + n + (n === 1 ? ' student' : ' students');
    A.$('[data-class-code]').textContent = cls.code;
    var R = window.Regions;
    A.$('[data-class-region]').innerHTML = (cls.region ? '' : '<option value="" selected>Not set: each student\u2019s own</option>') +
      R.options(cls.region, false);
    A.$('[data-head]').hidden = false;
  }

  A.$('[data-class-region]').addEventListener('change', async function (e) {
    var saved = A.$('[data-region-saved]');
    var value = e.target.value || null;
    saved.textContent = 'Saving\u2026';
    var res = await A.sb.from('classes').update({ region: value }).eq('id', classId);
    if (res.error) { saved.textContent = ''; A.say(note, A.friendlyError(res.error), 'error'); return; }
    cls.region = value;
    saved.textContent = 'Saved';
  });

  function renderRoster() {
    var rows = students.map(function (s, i) {
      var badges = '';
      if (s.theme) badges += ' <span class="tag">' + A.esc(A.label(A.THEMES, s.theme)) + ' theme</span>';
      if (paused(s)) badges += ' <span class="tag tag--warn"><svg class="icon" aria-hidden="true"><use href="#i-lock"/></svg>Login paused until ' + time(s.paused_until) + '</span>';
      var login = s.user_id
        ? '<td class="clear class-roster__user">' + A.esc(s.username) + '</td><td class="clear class-roster__pass">' + A.esc(s.password) + '</td>'
        : '<td colspan="2" class="class-roster__none">No login yet</td>';
      var actions = s.user_id
        ? '<button type="button" class="tool tool--small" data-act="copy" data-id="' + s.id + '"><svg class="icon" aria-hidden="true"><use href="#i-copy"/></svg>Copy<span class="visually-hidden"> login for ' + A.esc(s.display_name) + '</span></button>' +
          '<button type="button" class="tool tool--small" data-act="reset" data-id="' + s.id + '"><svg class="icon" aria-hidden="true"><use href="#i-reset"/></svg>Reset<span class="visually-hidden"> password for ' + A.esc(s.display_name) + '</span></button>' +
          '<button type="button" class="tool tool--small" data-act="rename" data-id="' + s.id + '">New username<span class="visually-hidden"> for ' + A.esc(s.display_name) + '</span></button>'
        : '';
      actions += '<button type="button" class="tool tool--small tool--quiet" data-act="remove" data-id="' + s.id + '"><svg class="icon" aria-hidden="true"><use href="#i-trash"/></svg><span class="visually-hidden">Remove ' + A.esc(s.display_name) + '</span></button>';
      return '<tr data-row="' + s.id + '"><td class="class-roster__no">' + (i + 1) + '</td><th scope="row" class="class-roster__name">' + A.esc(s.display_name) + badges + '</th>' +
        login + '<td class="class-roster__actions"><div class="class-roster__btns">' + actions + '</div></td></tr>';
    });
    A.$('[data-roster]').innerHTML = rows.join('') || '<tr><td colspan="5" class="class-roster__none">No students yet. Use Add students.</td></tr>';
    A.$('[data-missing]').hidden = !students.some(function (s) { return !s.user_id; });
    A.$('[data-roster-panel]').hidden = false;
    renderCards();
  }

  function renderCards() {
    var where = A.siteAddress.replace(/\/$/, '') + '/login.html';
    A.$('[data-cards]').innerHTML = students.filter(function (s) { return s.user_id; }).map(function (s) {
      return '<article class="login-card">' +
        '<header class="login-card__top"><span class="login-card__brand"><span class="brand__mark"><svg class="icon"><use href="#i-mark"/></svg></span>Apporatory</span>' +
        '<span class="login-card__class">' + A.esc(cls.name) + ' · Class ID <b class="clear">' + A.esc(cls.code) + '</b></span></header>' +
        '<p class="login-card__name">' + A.esc(s.display_name) + '</p>' +
        '<dl class="login-card__creds"><div><dt>Username</dt><dd class="clear">' + A.esc(s.username) + '</dd></div>' +
        '<div><dt>Password</dt><dd class="clear">' + A.esc(s.password) + '</dd></div></dl>' +
        '<p class="login-card__where">Log in at <b>' + A.esc(where) + '</b></p></article>';
    }).join('');
  }

  async function refresh() { if (await load()) { renderHead(); renderRoster(); } }

  function find(id) { return students.filter(function (s) { return s.id === id; })[0]; }

  async function copy(text) {
    try { await navigator.clipboard.writeText(text); return true; } catch (e) { return false; }
  }

  A.$('[data-roster]').addEventListener('click', async function (e) {
    var b = e.target.closest('[data-act]');
    if (!b) return;
    var s = find(b.getAttribute('data-id'));
    if (!s) return;
    var act = b.getAttribute('data-act');
    if (act === 'copy') {
      var ok = await copy('Username: ' + s.username + '\nPassword: ' + s.password);
      A.say(note, ok ? 'Copied ' + s.display_name + '\u2019s login.' : 'Couldn\u2019t copy. Select the username and password in the table instead.', ok ? 'ok' : 'error');
      return;
    }
    if (act === 'remove' && !window.confirm('Remove ' + s.display_name + ' from ' + cls.name + '? Their login stops working straight away.')) return;
    A.busy(b, true);
    try {
      if (act === 'reset') {
        var r = await A.sb.rpc('reset_student_password', { student_id: s.id });
        if (r.error) throw r.error;
        A.say(note, 'New password for ' + s.display_name + ': ' + r.data + '. Any login pause is lifted.', 'ok');
      } else if (act === 'rename') {
        var n = await A.sb.rpc('new_student_username', { student_id: s.id });
        if (n.error) throw n.error;
        A.say(note, 'New username for ' + s.display_name + ': ' + n.data + '.', 'ok');
      } else if (act === 'remove') {
        await A.invoke('class-accounts', { action: 'remove', class_id: cls.id, student_id: s.id });
        A.say(note, s.display_name + ' was removed from the class.', 'ok');
      }
      await refresh();
      var row = A.$('[data-row="' + s.id + '"]');
      if (row) { row.classList.add('is-changed'); }
    } catch (err) {
      A.busy(b, false);
      A.say(note, A.friendlyError(err), 'error');
    }
  });

  async function makeLogins(button) {
    A.busy(button, true, 'Making logins\u2026');
    try {
      var out = await A.invoke('class-accounts', { action: 'create', class_id: cls.id });
      A.say(note, out.failed ? out.created + ' logins made; ' + out.failed + ' didn\u2019t work. Try again in a moment.' : 'Logins made.', out.failed ? 'error' : 'ok');
    } catch (err) {
      A.say(note, A.friendlyError(err), 'error');
    }
    A.busy(button, false);
    await refresh();
  }
  A.$('[data-make-missing]').addEventListener('click', function (e) { makeLogins(e.currentTarget); });

  var addToggle = A.$('[data-add-toggle]');
  var addForm = A.$('[data-add-form]');
  addToggle.addEventListener('click', function () {
    addForm.hidden = !addForm.hidden;
    addToggle.setAttribute('aria-expanded', addForm.hidden ? 'false' : 'true');
    if (!addForm.hidden) addForm.elements.names.focus();
  });
  addForm.addEventListener('submit', async function (e) {
    e.preventDefault();
    var names = window.parseStudentNames(addForm.elements.names.value);
    if (!names.length) { A.say(note, 'Type at least one name.', 'error'); return; }
    if (students.length + names.length > 300) { A.say(note, 'A class can have up to 300 students.', 'error'); return; }
    var button = addForm.querySelector('button[type="submit"]');
    A.busy(button, true, 'Adding\u2026');
    var r = await A.sb.from('class_students').insert(names.map(function (n) { return { class_id: cls.id, display_name: n }; }));
    A.busy(button, false);
    if (r.error) { A.say(note, A.friendlyError(r.error), 'error'); return; }
    addForm.elements.names.value = '';
    addForm.hidden = true;
    addToggle.setAttribute('aria-expanded', 'false');
    await makeLogins(button);
  });

  A.$('[data-copy-code]').addEventListener('click', async function () {
    var ok = await copy(cls.code);
    A.say(note, ok ? 'Copied the Class ID ' + cls.code + '.' : 'Couldn\u2019t copy the Class ID.', ok ? 'ok' : 'error');
  });
  A.$('[data-print]').addEventListener('click', function () {
    if (!students.some(function (s) { return s.user_id; })) { A.say(note, 'There are no logins to print yet.', 'error'); return; }
    renderCards();
    window.print();
  });

  if (!classId) { A.say(note, 'No class was chosen.', 'error'); return; }
  await refresh();
  if (params.get('new') && cls) {
    A.$('[data-created]').hidden = false;
    history.replaceState(null, '', location.pathname + '?id=' + encodeURIComponent(classId));
  }
})();

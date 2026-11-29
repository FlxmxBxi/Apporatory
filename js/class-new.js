/* Create a class: name, grade, students and optional themes, then a login
   for every student. */
(async function () {
  'use strict';
  var A = window.Account;
  var me = await A.requireRole(['teacher']);
  if (!me) return;

  var MAX = 300;
  var form = A.$('[data-new-class]');
  var note = A.$('[data-note]', form);
  var count = A.$('[data-count]');
  var list = A.$('[data-theme-list]');
  var themes = {};

  if (new URLSearchParams(location.search).get('first')) A.$('[data-kicker]').textContent = 'Your first class';
  form.elements.grade.innerHTML = '<option value="">No grade</option>' + A.LEVELS.map(function (l) {
    return '<option value="' + l[0] + '">' + A.esc(l[1]) + '</option>';
  }).join('');
  var own = me.profile.region;
  form.elements.region.innerHTML = window.Regions.options(
    own && own !== 'custom' ? own : window.Regions.fromCurriculum(me.profile.curriculum) || window.Regions.guess(), false);

  function names() { return window.parseStudentNames(form.elements.names.value); }

  function refresh() {
    var all = names();
    var n = all.length;
    count.textContent = n + (n === 1 ? ' student' : ' students') + (n > MAX ? ' — that\u2019s over the limit of ' + MAX : '');
    count.classList.toggle('is-over', n > MAX);
    var seen = {};
    list.innerHTML = all.slice(0, MAX).map(function (name, i) {
      var key = name.toLowerCase();
      var repeat = seen[key];
      seen[key] = true;
      var current = themes[i] || '';
      return '<li class="theme-list__row"><span class="theme-list__name">' + A.esc(name) +
        (repeat ? ' <span class="tag tag--warn">Same name twice — add an initial?</span>' : '') + '</span>' +
        '<label class="visually-hidden" for="theme-' + i + '">Theme for ' + A.esc(name) + '</label>' +
        '<select class="field__input field__input--small" id="theme-' + i + '" data-theme-index="' + i + '">' +
        '<option value="">Their choice</option>' +
        A.THEMES.map(function (t) { return '<option value="' + t[0] + '"' + (t[0] === current ? ' selected' : '') + '>' + A.esc(t[1]) + '</option>'; }).join('') +
        '</select></li>';
    }).join('') || '<li class="field__hint">Add some names first.</li>';
  }
  list.addEventListener('change', function (e) {
    var i = e.target.getAttribute('data-theme-index');
    if (i != null) themes[i] = e.target.value;
  });
  form.elements.names.addEventListener('input', refresh);
  refresh();

  form.addEventListener('submit', async function (e) {
    e.preventDefault();
    var name = form.elements.name.value.trim();
    var all = names();
    if (!name) { A.say(note, 'Give the class a name.', 'error'); form.elements.name.focus(); return; }
    if (!all.length) { A.say(note, 'Add at least one student.', 'error'); form.elements.names.focus(); return; }
    if (all.length > MAX) { A.say(note, 'A class can have up to ' + MAX + ' students.', 'error'); return; }

    var button = A.$('[data-create]');
    A.busy(button, true, 'Creating the class\u2026');
    A.say(note, '');
    var made = await A.sb.from('classes').insert({ name: name, grade: form.elements.grade.value || null, region: form.elements.region.value }).select('id').single();
    if (made.error) { A.busy(button, false); A.say(note, A.friendlyError(made.error), 'error'); return; }
    var classId = made.data.id;

    var rows = all.map(function (n, i) { return { class_id: classId, display_name: n, theme: themes[i] || null }; });
    var added = await A.sb.from('class_students').insert(rows);
    if (added.error) {
      A.say(note, 'The class was made, but the students weren\u2019t added: ' + A.friendlyError(added.error), 'error');
      A.go('class.html?id=' + encodeURIComponent(classId));
      return;
    }
    A.say(note, 'Making ' + rows.length + (rows.length === 1 ? ' login' : ' logins') + '\u2026', '');
    button.textContent = 'Making logins\u2026';
    try {
      await A.invoke('class-accounts', { action: 'create', class_id: classId });
    } catch (err) {
      // The class page offers "Make the missing logins" for any that failed.
    }
    A.go('class.html?id=' + encodeURIComponent(classId) + '&new=1');
  });
})();

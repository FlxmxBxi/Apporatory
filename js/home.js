/* Student home (also for Personal use): a greeting by name, level, first
   subject, username (personal learners can change theirs) and, for class
   students, their class. Class students are greeted by the name their teacher
   typed, Google learners by their Google name, and anyone without either by
   their username. */
(async function () {
  'use strict';
  var A = window.Account;
  var me = await A.requireRole(['personal', 'student']);
  if (!me) return;

  var p = me.profile;
  var subjects = { maths: 'Maths', physics: 'Physics', chemistry: 'Chemistry', biology: 'Biology' };
  A.$('[data-kicker]').textContent = p.role === 'personal' ? 'Personal use' : 'Student home';
  var meta = me.user.user_metadata || {};
  var rosterName = '';
  if (p.role === 'student') {
    var named = await A.sb.rpc('my_name');
    if (!named.error && named.data) rosterName = named.data.trim();
  }
  var name = rosterName || (meta.full_name || meta.name || '').trim() || p.username || 'explorer';
  A.$('[data-hello]').textContent = 'Hi, ' + name + '!';
  A.$('[data-sub]').textContent = 'This is your page. Only you can see it.';
  A.$('[data-level]').textContent = p.level ? A.label(A.LEVELS, p.level) : 'Not picked yet';
  A.$('[data-subject]').textContent = p.first_subject ? 'First subject: ' + subjects[p.first_subject] + '.' : '';

  // Your username: personal learners can change theirs; a class student's is
  // the one on their login card.
  var shown = A.$('[data-username]');
  if (p.username) {
    shown.textContent = p.username;
    A.$('[data-username-card]').hidden = false;
  }
  if (p.role === 'student' && rosterName) {
    A.$('[data-username-hint]').textContent = 'This is the username on your login card.';
  }
  if (p.role === 'personal') {
    var edit = A.$('[data-username-edit]');
    var form = A.$('[data-username-form]');
    var input = A.$('#new-username');
    var checker = window.UsernameCheck(input, A.$('#new-username-note'));
    var close = function () {
      form.hidden = true;
      edit.hidden = false;
      edit.setAttribute('aria-expanded', 'false');
      checker.clear();
    };
    edit.hidden = false;
    A.$('[data-username-card]').hidden = false;
    edit.addEventListener('click', function () {
      A.say(A.$('[data-username-saved]'), '');
      form.hidden = false;
      edit.hidden = true;
      edit.setAttribute('aria-expanded', 'true');
      input.value = p.username || '';
      input.focus();
      input.select();
    });
    A.$('[data-username-cancel]').addEventListener('click', function () { close(); edit.focus(); });
    form.addEventListener('submit', async function (e) {
      e.preventDefault();
      var value = input.value.trim();
      if (value === p.username) { close(); edit.focus(); return; }
      var button = form.querySelector('button[type="submit"]');
      if (!(await checker.check()).ok) { input.focus(); return; }
      A.busy(button, true, 'Saving\u2026');
      var saved = await A.sb.from('profiles').update({ username: value }).eq('id', me.user.id);
      A.busy(button, false);
      if (saved.error) {
        checker.showProblem(saved.error.code === '23505' ? 'That username is already taken. Please choose another one.' : A.friendlyError(saved.error));
        input.focus();
        return;
      }
      p.username = value;
      shown.textContent = value;
      close();
      A.say(A.$('[data-username-saved]'), 'Saved. Your username is now ' + value + '.', 'ok');
      edit.focus();
    });
  }

  var region = await window.Regions.current(A);
  A.$('[data-region-name]').textContent = window.Regions.regionName(region.choice.region) +
    (region.source === 'class' ? ' (your class)' : '');
  A.$('[data-region-summary]').textContent = window.Regions.summary(region.choice) + '.';

  var res = await A.sb.rpc('my_classes');
  if (!res.error && res.data && res.data.length) {
    A.$('[data-my-classes]').innerHTML = res.data.map(function (c) {
      return '<li><span class="my-classes__name">' + A.esc(c.name) + '</span>' +
        '<span class="my-classes__meta">' + (c.grade ? A.esc(A.label(A.LEVELS, c.grade)) + ' · ' : '') + 'Class ID <b class="clear">' + A.esc(c.code) + '</b></span></li>';
    }).join('');
    A.$('[data-class-card]').hidden = false;
  }
})();

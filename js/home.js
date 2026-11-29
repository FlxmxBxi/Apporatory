/* Student home (also for Personal use): username, level, first subject and,
   for class students, their class. */
(async function () {
  'use strict';
  var A = window.Account;
  var me = await A.requireRole(['personal', 'student']);
  if (!me) return;

  var p = me.profile;
  var subjects = { maths: 'Maths', physics: 'Physics', chemistry: 'Chemistry', biology: 'Biology' };
  A.$('[data-kicker]').textContent = p.role === 'personal' ? 'Personal use' : 'Student home';
  A.$('[data-hello]').textContent = 'Hi, ' + (p.username || 'explorer') + '!';
  A.$('[data-sub]').textContent = 'This is your page. Only you can see it.';
  A.$('[data-level]').textContent = p.level ? A.label(A.LEVELS, p.level) : 'Not picked yet';
  A.$('[data-subject]').textContent = p.first_subject ? 'First subject: ' + subjects[p.first_subject] + '.' : '';

  var res = await A.sb.rpc('my_classes');
  if (!res.error && res.data && res.data.length) {
    A.$('[data-my-classes]').innerHTML = res.data.map(function (c) {
      return '<li><span class="my-classes__name">' + A.esc(c.name) + '</span>' +
        '<span class="my-classes__meta">' + (c.grade ? A.esc(A.label(A.LEVELS, c.grade)) + ' · ' : '') + 'Class ID <b class="clear">' + A.esc(c.code) + '</b></span></li>';
    }).join('');
    A.$('[data-class-card]').hidden = false;
  }
})();

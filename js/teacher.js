/* Teacher home: the signed-in teacher's classes. */
(async function () {
  'use strict';
  var A = window.Account;
  var me = await A.requireRole(['teacher']);
  if (!me) return;

  var first = (me.profile.display_name || '').split(/\s+/)[0];
  var curricula = { ib: 'IB', uk: 'UK', us: 'US', other: 'Other' };
  A.$('[data-hello]').textContent = (first ? 'Hi, ' + first + '. ' : '') +
    (me.profile.curriculum ? 'Curriculum: ' + curricula[me.profile.curriculum] + '.' : '');

  var res = await A.sb.from('classes')
    .select('id, name, code, grade, created_at, class_students(count)')
    .is('archived_at', null)
    .order('created_at', { ascending: false });
  if (res.error) { A.say(A.$('[data-note]'), A.friendlyError(res.error), 'error'); return; }

  var list = A.$('[data-classes]');
  var clashes = ['var(--accent)', 'var(--accent-2)', 'var(--accent-3)'];
  list.innerHTML = res.data.map(function (c, i) {
    var count = c.class_students && c.class_students[0] ? c.class_students[0].count : 0;
    return '<li><a class="panel class-tile" style="--clash: ' + clashes[i % 3] + '" href="class.html?id=' + encodeURIComponent(c.id) + '">' +
      '<span class="class-tile__name">' + A.esc(c.name) + '</span>' +
      '<span class="class-tile__meta">' + (c.grade ? A.esc(A.label(A.LEVELS, c.grade)) + ' · ' : '') + count + (count === 1 ? ' student' : ' students') + '</span>' +
      '<span class="class-tile__id">Class ID <b class="clear">' + A.esc(c.code) + '</b></span>' +
      '<svg class="icon class-tile__go" aria-hidden="true"><use href="#i-arrow"/></svg></a></li>';
  }).join('');
  A.$('[data-empty]').hidden = res.data.length > 0;
})();

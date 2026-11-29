/* Settings: region and units. Signed-in accounts save to their profile;
   visitors save on this device. Class students can also choose "Same as my
   class", which follows whatever region their teacher set. */
(async function () {
  'use strict';
  var A = window.Account;
  var R = window.Regions;
  var form = A.$('[data-region-form]');
  var note = A.$('[data-note]', form);

  var cur = await R.current(A);
  var p = cur.profile;
  if (cur.user && (!p || !p.onboarded_at)) { A.go('onboarding.html'); return; }

  var back = new URLSearchParams(location.search).get('back');
  if (back && /^[a-z0-9-]+\.html(\?[\w=&%-]*)?$/i.test(back)) {
    A.$('[data-back]').href = back;
    A.$('[data-back-label]').textContent = 'Back';
  } else if (cur.user) {
    A.$('[data-back]').href = A.homeFor(p);
    A.$('[data-back-label]').textContent = p.role === 'teacher' ? 'My classes' : 'My page';
  }

  var where = A.$('[data-where]');
  if (!cur.user) where.textContent = 'This is saved on this device. Log in to keep it with your account.';
  else if (p.role === 'teacher') where.textContent = 'New classes start with your region. Each class page lets you change that class\u2019s region.';
  else if (cur.classRegion) where.textContent = 'Your teacher set your class to ' + R.regionName(cur.classRegion) + '. Pick another region here if you\u2019d rather use different units.';
  else where.textContent = 'This is saved to your account, so it follows you to other devices.';

  var picker = R.picker(A.$('[data-region-picker]'), {
    value: cur.source === 'class' ? null : cur.choice,
    classRegion: cur.classRegion,
    hint: 'Pick Custom to choose every unit and the money yourself.',
    onChange: function () { A.say(note, ''); }
  });

  form.addEventListener('submit', async function (e) {
    e.preventDefault();
    var value = picker.value();
    var button = form.querySelector('button[type="submit"]');
    if (!cur.user) {
      R.remember(value);
      A.say(note, 'Saved on this device: ' + R.regionName(value.region) + '.', 'ok');
      return;
    }
    A.busy(button, true, 'Saving\u2026');
    var res = await A.sb.from('profiles').update(value || R.columns(null)).eq('id', cur.user.id);
    A.busy(button, false);
    if (res.error) { A.say(note, A.friendlyError(res.error), 'error'); return; }
    A.say(note, !value ? 'Saved. Your questions follow your class: ' + R.regionName(cur.classRegion) + '.'
      : value.region === 'custom' ? 'Saved. Your questions now use the units and money you picked.'
      : 'Saved. Your questions now use the units and money for ' + R.regionName(value.region) + '.', 'ok');
  });
})();

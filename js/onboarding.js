/* Onboarding: where Google sign-in lands. Works out which kind of account is
   being made, asks that path's quick questions, then saves the profile. */
(async function () {
  'use strict';
  var A = window.Account;
  var steps = A.$$('[data-step]');
  function step(name) {
    steps.forEach(function (s) { s.hidden = s.getAttribute('data-step') !== name; });
    var h = A.$('[data-step="' + name + '"] h1');
    if (h) { h.setAttribute('tabindex', '-1'); h.focus({ preventScroll: true }); }
  }
  function fail(message) {
    A.$('[data-error-text]').textContent = message;
    step('error');
  }

  var query = new URLSearchParams(location.search);
  var hash = new URLSearchParams(location.hash.replace(/^#/, ''));
  var oauthError = query.get('error_description') || hash.get('error_description');
  if (oauthError) { fail(oauthError.replace(/\+/g, ' ')); return; }

  var me;
  try { me = await A.getProfile(); } catch (err) { fail(A.friendlyError(err)); return; }
  if (!me.user) { A.go('login.html'); return; }
  if (query.get('code')) history.replaceState(null, '', location.pathname);
  if (me.profile && me.profile.onboarded_at) { A.go(A.homeFor(me.profile)); return; }

  var meta = me.user.user_metadata || {};
  var fullName = (meta.full_name || meta.name || '').trim();

  function start(role) {
    if (role === 'teacher') return startTeacher();
    return startLearner(role);
  }

  // ---------------------------------------------------- unknown account type --
  function startChooser() {
    step('choose');
    A.$$('[data-pick]').forEach(function (b) {
      b.addEventListener('click', function () {
        var role = b.getAttribute('data-pick');
        A.$$('[data-pick]').forEach(function (o) { o.setAttribute('aria-pressed', o === b ? 'true' : 'false'); });
        if (role === 'student') { A.$('[data-has-teacher]').hidden = false; return; }
        start(role);
      });
    });
    A.$$('[data-class-student]').forEach(function (b) {
      b.addEventListener('click', function () {
        if (b.getAttribute('data-class-student') === 'yes') A.$('[data-card-hint]').hidden = false;
        else start('student');
      });
    });
  }

  // ------------------------------------------------------------------ teacher --
  function startTeacher() {
    var form = A.$('[data-step="teacher"]');
    var note = A.$('[data-note]', form);
    if (fullName) A.$('[data-first-name]').textContent = ', ' + fullName.split(/\s+/)[0];
    A.$('[data-grade-pills]').innerHTML = A.LEVELS.map(function (l) {
      return '<label class="pill"><input type="checkbox" name="grade" value="' + l[0] + '"><span>' + A.esc(l[1]) + '</span></label>';
    }).join('');
    var region = window.Regions.picker(A.$('[data-region-teacher]'), {
      id: 'teacher-region',
      label: '<span class="step-no">3</span>Where do you teach?',
      hint: 'Questions use this region\u2019s units and money, and your new classes start with it. Pick Custom to choose each unit yourself.'
    });
    step('teacher');
    form.addEventListener('submit', async function (e) {
      e.preventDefault();
      var curriculum = form.querySelector('input[name="curriculum"]:checked');
      if (!curriculum) { A.say(note, 'Pick your school\u2019s curriculum first.', 'error'); return; }
      var button = form.querySelector('button[type="submit"]');
      A.busy(button, true, 'Saving\u2026');
      var values = function (name) { return A.$$('input[name="' + name + '"]:checked', form).map(function (i) { return i.value; }); };
      var res = await A.sb.from('profiles').insert(Object.assign({
        id: me.user.id,
        role: 'teacher',
        display_name: fullName.slice(0, 80) || null,
        curriculum: curriculum.value,
        teaches_grades: values('grade'),
        teaches_subjects: values('subject'),
        onboarded_at: new Date().toISOString()
      }, region.value()));
      if (res.error) { A.busy(button, false); A.say(note, A.friendlyError(res.error), 'error'); return; }
      A.remember(A.KEY_ROLE, null);
      A.go('class-new.html?first=1');
    });
  }

  // ------------------------------------------ personal use and students --
  function startLearner(role) {
    var form = A.$('[data-step="learner"]');
    var note = A.$('[data-note]', form);
    var classStudent = !!me.profile;
    var pills = A.$('[data-username-pills]');
    var select = form.elements.level;

    A.$('[data-learner-kicker]').textContent = role === 'personal' ? 'Personal use' : 'Student';
    A.$('[data-level-label]').textContent = role === 'student' ? 'Your grade' : 'Starting level';
    select.innerHTML = '<option value="">Choose…</option>' + A.LEVELS.map(function (l) {
      return '<option value="' + l[0] + '">' + A.esc(l[1]) + '</option>';
    }).join('');

    // A class student already has a username, and their class sets the level
    // and the region (they can change the region later in Settings).
    var region = null;
    if (classStudent) {
      A.$('[data-username-field]').hidden = true;
      A.$('[data-level-field]').hidden = true;
      A.$('[data-curriculum-field]').hidden = true;
      A.$('[data-region-learner]').hidden = true;
      A.$('[data-subject-no]').textContent = '1';
      A.$('[data-step="learner"] h1').textContent = 'Hi, ' + me.profile.username + '!';
    } else {
      region = window.Regions.picker(A.$('[data-region-learner]'), {
        id: 'learner-region',
        label: '<span class="step-no">4</span>Where do you live?',
        hint: 'Questions use this region\u2019s units and money. Pick Custom to choose each unit yourself. You can change it later.'
      });
    }

    // Personal learners type their own username; the word-list picks become
    // ideas that fill the box. Students without a teacher pick from the list.
    var own = role === 'personal' && !classStudent;
    var input = A.$('#custom-username');
    var checker = null;
    if (own) {
      A.$('[data-custom-username]').hidden = false;
      A.$('[data-username-legend]').textContent = 'Choose your username';
      checker = window.UsernameCheck(input, A.$('#custom-username-note'));
      pills.addEventListener('change', function (e) {
        if (e.target.name !== 'username') return;
        input.value = e.target.value;
        checker.check();
      });
    }

    async function names() {
      pills.innerHTML = '<p class="field__hint">Finding usernames…</p>';
      var res = await A.sb.rpc('suggest_usernames', { how_many: 6 });
      if (res.error) { pills.innerHTML = ''; A.say(note, A.friendlyError(res.error), 'error'); return; }
      pills.innerHTML = res.data.map(function (n, i) {
        return '<label class="pill pill--name"><input type="radio" name="username" value="' + A.esc(n) + '"' + (i || own ? '' : ' checked') + '><span>' + A.esc(n) + '</span></label>';
      }).join('');
    }
    if (!classStudent) {
      names();
      A.$('[data-more-names]').addEventListener('click', names);
    }
    step('learner');

    form.addEventListener('submit', async function (e) {
      e.preventDefault();
      var subject = form.querySelector('input[name="first_subject"]:checked');
      var picked = form.querySelector('input[name="username"]:checked');
      var username = picked ? picked.value : '';
      var curriculum = form.querySelector('input[name="curriculum"]:checked');
      if (own) {
        username = input.value.trim();
        if (!username) { A.say(note, 'Choose a username.', 'error'); input.focus(); return; }
        if (!(await checker.check()).ok) { A.say(note, 'Choose a different username first.', 'error'); input.focus(); return; }
      } else if (!classStudent && !username) { A.say(note, 'Pick a username.', 'error'); return; }
      if (!classStudent && !select.value) { A.say(note, 'Choose a level.', 'error'); select.focus(); return; }
      if (!subject) { A.say(note, 'Pick a first subject.', 'error'); return; }
      var button = form.querySelector('button[type="submit"]');
      A.busy(button, true, 'Saving\u2026');
      var now = new Date().toISOString();
      var res = classStudent
        ? await A.sb.from('profiles').update({ first_subject: subject.value, onboarded_at: now }).eq('id', me.user.id)
        : await A.sb.from('profiles').insert(Object.assign({
          id: me.user.id, role: role, username: username, level: select.value,
          curriculum: curriculum ? curriculum.value : null, first_subject: subject.value, onboarded_at: now
        }, region.value()));
      if (res.error) {
        A.busy(button, false);
        if (res.error.code === '23505') { A.say(note, 'Someone just took that username. Please choose another one.', 'error'); if (!own) names(); return; }
        if (own && res.error.code === '22023') { checker.showProblem(res.error.message); A.say(note, ''); input.focus(); return; }
        A.say(note, A.friendlyError(res.error), 'error');
        return;
      }
      A.remember(A.KEY_ROLE, null);
      A.go('home.html');
    });
  }

  var role = me.profile ? me.profile.role : A.recall(A.KEY_ROLE);
  if (['personal', 'teacher', 'student'].indexOf(role) >= 0) start(role); else startChooser();
})();

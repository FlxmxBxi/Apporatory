/* Log in: Continue with Google, or a class student's login card. */
(function () {
  'use strict';
  var A = window.Account;

  // Someone already signed in goes straight to their own page.
  A.getProfile().then(function (me) { if (me.user) A.go(A.homeFor(me.profile)); });

  var googleNote = A.$('[data-google-note]');
  A.$('[data-google]').addEventListener('click', function (e) {
    var button = e.currentTarget;
    A.say(googleNote, '');
    A.busy(button, true, 'Opening Google\u2026');
    A.signInWithGoogle(null).catch(function (err) {
      A.busy(button, false);
      A.say(googleNote, A.friendlyError(err), 'error');
    });
  });

  var form = A.$('[data-card-form]');
  var note = A.$('[data-card-note]');
  var submit = A.$('[data-card-submit]');
  var pass = form.elements.password;
  var show = A.$('[data-show-password]');
  show.addEventListener('click', function () {
    var on = pass.type === 'password';
    pass.type = on ? 'text' : 'password';
    show.setAttribute('aria-pressed', on ? 'true' : 'false');
    show.textContent = on ? 'Hide' : 'Show';
  });

  function minutes(seconds) {
    var m = Math.max(1, Math.ceil((seconds || 60) / 60));
    return m === 1 ? '1 minute' : m + ' minutes';
  }

  form.addEventListener('submit', async function (e) {
    e.preventDefault();
    var username = form.elements.username.value.trim();
    var password = pass.value.trim();
    if (!username || !password) {
      A.say(note, 'Type both the username and the password from your card.', 'error');
      (username ? pass : form.elements.username).focus();
      return;
    }
    A.say(note, '');
    A.busy(submit, true, 'Checking\u2026');
    try {
      var res = await fetch(window.APPORATORY_CONFIG.supabaseUrl + '/functions/v1/student-login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', apikey: window.APPORATORY_CONFIG.supabaseKey },
        body: JSON.stringify({ username: username, password: password })
      });
      var data = await res.json();
      if (!data.ok) {
        A.busy(submit, false);
        if (data.reason === 'paused') {
          A.say(note, 'Too many wrong tries, so logins for this username are paused for ' + minutes(data.retry_after) + '. Check your card, or ask your teacher to reset your password.', 'error');
        } else if (data.reason === 'slow-down') {
          A.say(note, 'Lots of wrong tries from this computer. Please wait ' + minutes(data.retry_after) + ' and try again.', 'error');
        } else if (data.reason === 'wrong') {
          var left = data.tries_left;
          A.say(note, 'That username and password don\u2019t match.' + (left ? ' ' + left + (left === 1 ? ' try' : ' tries') + ' left before a short pause.' : ' Check your card and try again.'), 'error');
          pass.select();
        } else {
          A.say(note, 'Something went wrong. Please try again.', 'error');
        }
        return;
      }
      var set = await A.sb.auth.setSession(data.session);
      if (set.error) throw set.error;
      if (data.student && data.student.theme) A.applyTheme(data.student.theme);
      A.say(note, 'Welcome, ' + data.student.username + '!', 'ok');
      A.go('home.html');
    } catch (err) {
      A.busy(submit, false);
      A.say(note, A.friendlyError(err), 'error');
    }
  });

  if (location.hash === '#card') form.elements.username.focus();
})();

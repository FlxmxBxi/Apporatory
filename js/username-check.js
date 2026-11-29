/* Live feedback for a username a personal learner types. The rules (length,
   characters, reserved names, the inappropriate-word list and uniqueness)
   live only in the database's username_problem(), which also guards every
   save, so this page and the database can never disagree. */
window.UsernameCheck = function (input, note) {
  'use strict';
  var A = window.Account;
  var timer = 0;
  var asked = 0;
  var state = { value: '', ok: false };

  function show(message, ok) {
    A.say(note, message, ok ? 'ok' : (message ? 'error' : ''));
    input.setAttribute('aria-invalid', message && !ok ? 'true' : 'false');
  }

  async function check() {
    var value = input.value.trim();
    var ticket = ++asked;
    if (!value) { state = { value: value, ok: false }; show(''); return state; }
    var res = await A.sb.rpc('username_problem', { candidate: value });
    if (ticket !== asked) return state;
    if (res.error) { state = { value: value, ok: false }; show(A.friendlyError(res.error)); return state; }
    state = { value: value, ok: !res.data };
    show(res.data || value + ' is free.', !res.data);
    return state;
  }

  input.addEventListener('input', function () {
    clearTimeout(timer);
    state.ok = false;
    timer = setTimeout(check, 350);
  });

  return {
    check: check,
    showProblem: function (message) { show(message); },
    clear: function () { show(''); }
  };
};

/* Sign up: "How will you use Apporatory?", then the next step for each. */
(function () {
  'use strict';
  var A = window.Account;

  A.getProfile().then(function (me) { if (me.user && me.profile) A.go(A.homeFor(me.profile)); });

  var radios = A.$$('input[name="use"]');
  var panels = A.$$('[data-next]');
  function show(value, focus) {
    panels.forEach(function (p) { p.hidden = p.getAttribute('data-next') !== value; });
    var open = A.$('[data-next="' + value + '"]');
    if (open && focus) open.scrollIntoView({ block: 'nearest', behavior: document.documentElement.getAttribute('data-motion') === 'off' ? 'auto' : 'smooth' });
  }
  radios.forEach(function (r) {
    r.addEventListener('change', function () { if (r.checked) show(r.value, true); });
  });

  var preset = new URLSearchParams(location.search).get('as');
  radios.forEach(function (r) { if (r.value === preset) { r.checked = true; show(preset, false); } });

  A.$$('[data-teacher]').forEach(function (b) {
    b.addEventListener('click', function () {
      var yes = b.getAttribute('data-teacher') === 'yes';
      A.$$('[data-teacher]').forEach(function (o) { o.setAttribute('aria-pressed', o === b ? 'true' : 'false'); });
      A.$('[data-teacher-yes]').hidden = !yes;
      A.$('[data-teacher-no]').hidden = yes;
    });
  });

  A.$$('[data-google]').forEach(function (button) {
    button.addEventListener('click', function () {
      var note = button.parentNode.querySelector('[data-google-note]');
      A.say(note, '');
      A.busy(button, true, 'Opening Google\u2026');
      A.signInWithGoogle(button.getAttribute('data-google')).catch(function (err) {
        A.busy(button, false);
        A.say(note, A.friendlyError(err), 'error');
      });
    });
  });
})();

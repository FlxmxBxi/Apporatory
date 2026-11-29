/* For pages without the account scripts (home, About, Privacy, Terms, Coming
   soon). Loads them only when someone is signed in on this device, or when
   Google sign-in has just sent them here, so visitors don't download the
   Supabase library. account.js then swaps Log in for the person's own page
   and finishes any sign-in that landed here. */
(function () {
  'use strict';
  var returning = /[?&#](code|error_description)=/.test(location.search + location.hash);
  var signedIn = false;
  try {
    for (var i = 0; i < localStorage.length; i++) {
      if (/^sb-.+-auth-token$/.test(localStorage.key(i))) signedIn = true;
    }
  } catch (e) { /* storage blocked: treat as signed out */ }
  if (location.protocol === 'file:' || (!returning && !signedIn)) return;

  var files = ['vendor/supabase.js', 'js/account-config.js', 'js/account.js'];
  (function next() {
    var file = files.shift();
    if (!file) return;
    var s = document.createElement('script');
    s.src = file;
    s.onload = next;
    document.body.appendChild(s);
  })();
})();

/* Shared account helpers for the log in, sign-up, onboarding, teacher and
   student pages: the Supabase client, Google sign-in, the signed-in profile,
   where each kind of account lands, and small DOM helpers. */
(function () {
  'use strict';

  var cfg = window.APPORATORY_CONFIG;
  var KEY_ROLE = 'apporatory:signup-role';
  var KEY_THEME = 'apporatory:theme';
  var sb = window.supabase.createClient(cfg.supabaseUrl, cfg.supabaseKey, {
    auth: { flowType: 'pkce', persistSession: true, autoRefreshToken: true, detectSessionInUrl: true }
  });

  var LEVELS = [
    ['g1', 'Grade 1'], ['g2', 'Grade 2'], ['g3', 'Grade 3'], ['g4', 'Grade 4'], ['g5', 'Grade 5'],
    ['g6', 'Grade 6'], ['g7', 'Grade 7'], ['g8', 'Grade 8'], ['g9', 'Grade 9'], ['g10', 'Grade 10'],
    ['g11', 'Grade 11'], ['g12', 'Grade 12'], ['c1', 'College 1'], ['c2', 'College 2']
  ];
  var THEMES = [
    ['light', 'Light'], ['dark', 'Dark'], ['red-green', 'Red–green friendly'],
    ['blue-yellow', 'Blue–yellow friendly'], ['greyscale', 'Greyscale'], ['high-contrast', 'High contrast']
  ];

  function store() { try { return window.localStorage; } catch (e) { return null; } }
  function remember(key, value) {
    var s = store();
    if (!s) return;
    try { if (value == null) s.removeItem(key); else s.setItem(key, value); } catch (e) { /* private mode */ }
  }
  function recall(key) { var s = store(); return s ? s.getItem(key) : null; }

  function $(sel, root) { return (root || document).querySelector(sel); }
  function $$(sel, root) { return Array.prototype.slice.call((root || document).querySelectorAll(sel)); }
  function esc(text) {
    return String(text == null ? '' : text).replace(/[&<>"']/g, function (c) {
      return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c];
    });
  }
  function label(list, value) {
    for (var i = 0; i < list.length; i++) if (list[i][0] === value) return list[i][1];
    return '';
  }
  function page(name) { return new URL(name, location.href).href.split('?')[0].split('#')[0]; }
  function go(name) { location.replace(name); }

  // A status line under a form: kind is "error", "ok" or "" for plain.
  function say(el, message, kind) {
    if (!el) return;
    el.textContent = message || '';
    el.hidden = !message;
    el.className = 'note' + (kind ? ' note--' + kind : '');
  }

  function busy(button, on, text) {
    if (!button) return;
    if (on) {
      button.dataset.idle = button.innerHTML;
      button.disabled = true;
      button.setAttribute('aria-busy', 'true');
      if (text) button.textContent = text;
    } else {
      button.disabled = false;
      button.removeAttribute('aria-busy');
      if (button.dataset.idle) button.innerHTML = button.dataset.idle;
    }
  }

  async function getUser() {
    var res = await sb.auth.getSession();
    return res.data.session ? res.data.session.user : null;
  }

  async function getProfile() {
    var user = await getUser();
    if (!user) return { user: null, profile: null };
    var res = await sb.from('profiles').select('*').eq('id', user.id).maybeSingle();
    return { user: user, profile: res.data || null };
  }

  function homeFor(profile) {
    if (!profile || !profile.onboarded_at) return 'onboarding.html';
    return profile.role === 'teacher' ? 'teacher.html' : 'home.html';
  }

  async function signInWithGoogle(role) {
    if (location.protocol === 'file:') {
      throw new Error('Google sign-in needs the site served from an address. Run "python3 -m http.server 4500" in the Apporatory folder and open http://localhost:4500.');
    }
    var settings = await fetch(cfg.supabaseUrl + '/auth/v1/settings', { headers: { apikey: cfg.supabaseKey } })
      .then(function (r) { return r.json(); })
      .catch(function () { return null; });
    if (settings && settings.external && !settings.external.google) {
      throw new Error('Google sign-in isn\u2019t switched on yet. Please try again soon, or use your login card if you have one.');
    }
    if (role) remember(KEY_ROLE, role);
    var res = await sb.auth.signInWithOAuth({
      provider: 'google',
      options: { redirectTo: page('onboarding.html'), queryParams: { prompt: 'select_account' } }
    });
    if (res.error) throw res.error;
  }

  async function signOut() {
    await sb.auth.signOut();
    remember(KEY_ROLE, null);
    go('index.html');
  }

  // Sends people who shouldn't be on a page somewhere useful, and returns
  // the signed-in user and profile when they should.
  async function requireRole(roles) {
    var me = await getProfile();
    if (!me.user) { go('login.html'); return null; }
    if (!me.profile || !me.profile.onboarded_at) { go('onboarding.html'); return null; }
    if (roles && roles.indexOf(me.profile.role) < 0) { go(homeFor(me.profile)); return null; }
    return me;
  }

  // Every Log in link becomes a way back to your own page.
  async function syncBar() {
    var links = $$('[data-account-link]');
    if (!links.length) return;
    var me = await getProfile();
    if (!me.user) return;
    var text = !me.profile || !me.profile.onboarded_at ? 'Finish signing up'
      : me.profile.role === 'teacher' ? 'My classes' : 'My page';
    links.forEach(function (link) {
      link.href = homeFor(me.profile);
      link.textContent = text;
    });
  }

  // Supabase sends Google sign-in back to the Site URL (usually the home
  // page) when the return address isn't on its allowed list. Wherever it
  // lands, finish the sign-in and carry on to the right page.
  function finishStraySignIn() {
    if (/onboarding\.html$/.test(location.pathname)) return;
    var query = new URLSearchParams(location.search);
    if (query.get('error_description') || /error_description=/.test(location.hash)) {
      location.replace(page('onboarding.html') + location.search + location.hash);
      return;
    }
    if (!query.get('code')) return;
    getProfile().then(function (me) {
      if (me.user) go(homeFor(me.profile));
    });
  }

  function applyTheme(theme) {
    if (!theme || label(THEMES, theme) === '') return;
    remember(KEY_THEME, theme);
    document.documentElement.setAttribute('data-theme', theme);
  }

  function friendlyError(error) {
    var text = (error && (error.message || error.error_description || error.msg)) || String(error || '');
    if (/Failed to fetch|NetworkError|Load failed/i.test(text)) return 'Apporatory couldn\u2019t reach its servers. Check the internet connection and try again.';
    return text || 'Something went wrong. Please try again.';
  }

  async function invoke(name, body) {
    var res = await sb.functions.invoke(name, { body: body });
    if (res.error) {
      var detail = null;
      try { detail = res.error.context && (await res.error.context.json()); } catch (e) { detail = null; }
      throw new Error((detail && detail.error) || res.error.message);
    }
    return res.data;
  }

  window.Account = {
    sb: sb, LEVELS: LEVELS, THEMES: THEMES, KEY_ROLE: KEY_ROLE,
    $: $, $$: $$, esc: esc, label: label, say: say, busy: busy, go: go, page: page,
    remember: remember, recall: recall,
    getUser: getUser, getProfile: getProfile, homeFor: homeFor, requireRole: requireRole,
    signInWithGoogle: signInWithGoogle, signOut: signOut, applyTheme: applyTheme,
    friendlyError: friendlyError, invoke: invoke, siteAddress: cfg.siteAddress || location.host || 'apporatory'
  };

  finishStraySignIn();
  syncBar();
  $$('[data-sign-out]').forEach(function (b) { b.addEventListener('click', signOut); });
})();

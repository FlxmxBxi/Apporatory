/* Where Apporatory's accounts live. Both values are public by design: the
   publishable key only reaches what row-level security allows. The
   service-role key never belongs in this repo or in the browser. */
window.APPORATORY_CONFIG = {
  supabaseUrl: 'https://aflbwasnxwwitsojdffe.supabase.co',
  supabaseKey: 'sb_publishable_HvQZJHPsy5YU1tqFtAPTPQ_m-v5OxLe',
  // Printed on login cards; the address the page is served from when empty.
  siteAddress: ''
};

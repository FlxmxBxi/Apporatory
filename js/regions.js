/* Regions, measurement units and money. A region fills in five settings
   (length, mass, capacity, temperature, currency); Custom lets the learner
   pick each one. Questions read the result through Regions.units(), so a
   learner in the US sees "$9" and "12 in" where one in the UK sees "£9" and
   "12 cm". The region list must match the database's check constraints
   (supabase/migrations/20261129150000_regions_and_units.sql). */
(function () {
  'use strict';

  var KEY = 'apporatory:region';

  // code: [name, currency, length, mass, capacity, temperature]
  var REGIONS = {
    au: ['Australia', 'AUD', 'metric', 'metric', 'metric', 'c'],
    ca: ['Canada', 'CAD', 'metric', 'metric', 'metric', 'c'],
    cn: ['China', 'CNY', 'metric', 'metric', 'metric', 'c'],
    eu: ['Euro area (Ireland, Germany, France, Spain…)', 'EUR', 'metric', 'metric', 'metric', 'c'],
    hk: ['Hong Kong', 'HKD', 'metric', 'metric', 'metric', 'c'],
    in: ['India', 'INR', 'metric', 'metric', 'metric', 'c'],
    jp: ['Japan', 'JPY', 'metric', 'metric', 'metric', 'c'],
    ke: ['Kenya', 'KES', 'metric', 'metric', 'metric', 'c'],
    my: ['Malaysia', 'MYR', 'metric', 'metric', 'metric', 'c'],
    mx: ['Mexico', 'MXN', 'metric', 'metric', 'metric', 'c'],
    nz: ['New Zealand', 'NZD', 'metric', 'metric', 'metric', 'c'],
    ng: ['Nigeria', 'NGN', 'metric', 'metric', 'metric', 'c'],
    ph: ['Philippines', 'PHP', 'metric', 'metric', 'metric', 'c'],
    sg: ['Singapore', 'SGD', 'metric', 'metric', 'metric', 'c'],
    za: ['South Africa', 'ZAR', 'metric', 'metric', 'metric', 'c'],
    kr: ['South Korea', 'KRW', 'metric', 'metric', 'metric', 'c'],
    ae: ['United Arab Emirates', 'AED', 'metric', 'metric', 'metric', 'c'],
    uk: ['United Kingdom', 'GBP', 'metric', 'metric', 'metric', 'c'],
    us: ['United States', 'USD', 'imperial', 'imperial', 'us', 'f'],
    intl: ['Somewhere else (metric, US dollars)', 'USD', 'metric', 'metric', 'metric', 'c']
  };
  var ORDER = ['au', 'ca', 'cn', 'eu', 'hk', 'in', 'jp', 'ke', 'my', 'mx', 'nz', 'ng', 'ph', 'sg', 'za', 'kr', 'ae', 'uk', 'us', 'intl'];

  // code: [symbol, space after symbol, one, many, minor one, minor many]
  var CURRENCIES = {
    USD: ['$', false, 'US dollar', 'US dollars', 'cent', 'cents'],
    CAD: ['$', false, 'Canadian dollar', 'Canadian dollars', 'cent', 'cents'],
    MXN: ['$', false, 'Mexican peso', 'Mexican pesos', 'centavo', 'centavos'],
    GBP: ['£', false, 'pound', 'pounds', 'penny', 'pence'],
    EUR: ['€', false, 'euro', 'euros', 'cent', 'cents'],
    AUD: ['$', false, 'Australian dollar', 'Australian dollars', 'cent', 'cents'],
    NZD: ['$', false, 'New Zealand dollar', 'New Zealand dollars', 'cent', 'cents'],
    INR: ['₹', false, 'rupee', 'rupees', 'paisa', 'paise'],
    SGD: ['$', false, 'Singapore dollar', 'Singapore dollars', 'cent', 'cents'],
    MYR: ['RM', false, 'ringgit', 'ringgit', 'sen', 'sen'],
    PHP: ['₱', false, 'peso', 'pesos', 'centavo', 'centavos'],
    CNY: ['¥', false, 'yuan', 'yuan', 'fen', 'fen'],
    HKD: ['$', false, 'Hong Kong dollar', 'Hong Kong dollars', 'cent', 'cents'],
    JPY: ['¥', false, 'yen', 'yen', '', ''],
    KRW: ['₩', false, 'won', 'won', '', ''],
    AED: ['AED', true, 'dirham', 'dirhams', 'fils', 'fils'],
    ZAR: ['R', false, 'rand', 'rand', 'cent', 'cents'],
    NGN: ['₦', false, 'naira', 'naira', 'kobo', 'kobo'],
    KES: ['KSh', true, 'Kenyan shilling', 'Kenyan shillings', 'cent', 'cents']
  };
  var CURRENCY_ORDER = ['USD', 'GBP', 'EUR', 'CAD', 'AUD', 'NZD', 'SGD', 'HKD', 'INR', 'MYR', 'PHP', 'CNY', 'JPY', 'KRW', 'AED', 'ZAR', 'NGN', 'KES', 'MXN'];

  // Each size: [abbreviation, one, many]
  var UNITS = {
    length: {
      metric: { name: 'Metric', tiny: ['mm', 'millimetre', 'millimetres'], small: ['cm', 'centimetre', 'centimetres'], medium: ['m', 'metre', 'metres'], large: ['km', 'kilometre', 'kilometres'] },
      imperial: { name: 'Inches and feet', tiny: ['in', 'inch', 'inches'], small: ['in', 'inch', 'inches'], medium: ['ft', 'foot', 'feet'], large: ['mi', 'mile', 'miles'] }
    },
    mass: {
      metric: { name: 'Metric', small: ['g', 'gram', 'grams'], medium: ['kg', 'kilogram', 'kilograms'] },
      imperial: { name: 'Ounces and pounds', small: ['oz', 'ounce', 'ounces'], medium: ['lb', 'pound', 'pounds'] }
    },
    capacity: {
      metric: { name: 'Metric', small: ['ml', 'millilitre', 'millilitres'], medium: ['l', 'litre', 'litres'] },
      us: { name: 'US cups and gallons', small: ['cups', 'cup', 'cups'], medium: ['gal', 'gallon', 'gallons'] },
      imperial: { name: 'UK pints and gallons', small: ['pt', 'pint', 'pints'], medium: ['gal', 'gallon', 'gallons'] }
    },
    temperature: {
      c: { name: 'Celsius', abbr: '°C', word: 'degrees Celsius' },
      f: { name: 'Fahrenheit', abbr: '°F', word: 'degrees Fahrenheit' }
    }
  };
  var CUSTOM_LABELS = {
    length: { metric: 'millimetres, centimetres, metres, kilometres', imperial: 'inches, feet, miles' },
    mass: { metric: 'grams, kilograms', imperial: 'ounces, pounds' },
    capacity: { metric: 'millilitres, litres', us: 'cups, gallons (US)', imperial: 'pints, gallons (UK)' },
    temperature: { c: 'degrees Celsius (°C)', f: 'degrees Fahrenheit (°F)' }
  };

  function isRegion(code) { return code === 'custom' || Object.prototype.hasOwnProperty.call(REGIONS, code); }
  function regionName(code) { return code === 'custom' ? 'Custom' : (REGIONS[code] ? REGIONS[code][0] : ''); }

  // A best guess from the browser's language, for visitors and new accounts.
  function guess() {
    var langs = (navigator.languages && navigator.languages.length ? navigator.languages : [navigator.language || '']);
    var map = {
      'en-us': 'us', 'es-us': 'us', 'en-gb': 'uk', 'cy': 'uk', 'gd': 'uk', 'en-ca': 'ca', 'fr-ca': 'ca',
      'en-au': 'au', 'en-nz': 'nz', 'mi': 'nz', 'en-in': 'in', 'hi': 'in', 'en-sg': 'sg', 'zh-sg': 'sg',
      'zh-cn': 'cn', 'zh-hans': 'cn', 'zh-hk': 'hk', 'zh-tw': 'intl', 'ja': 'jp', 'ko': 'kr', 'ms': 'my',
      'en-my': 'my', 'en-ph': 'ph', 'fil': 'ph', 'tl': 'ph', 'en-za': 'za', 'af': 'za', 'zu': 'za',
      'en-ng': 'ng', 'yo': 'ng', 'ha': 'ng', 'ig': 'ng', 'en-ke': 'ke', 'sw': 'ke', 'ar-ae': 'ae',
      'es-mx': 'mx', 'en-ie': 'eu', 'ga': 'eu', 'de': 'eu', 'fr': 'eu', 'it': 'eu', 'es-es': 'eu', 'es': 'eu',
      'nl': 'eu', 'pt-pt': 'eu', 'fi': 'eu', 'el': 'eu', 'et': 'eu', 'lv': 'eu', 'lt': 'eu', 'sk': 'eu',
      'sl': 'eu', 'hr': 'eu', 'mt': 'eu', 'lb': 'eu', 'zh': 'cn', 'en': 'us'
    };
    for (var i = 0; i < langs.length; i++) {
      var tag = String(langs[i] || '').toLowerCase();
      if (map[tag]) return map[tag];
      var base = tag.split('-')[0];
      if (map[base] && base !== 'en') return map[base];
    }
    return 'intl';
  }

  // The five settings for a saved choice: { region, unit_length, unit_mass,
  // unit_capacity, unit_temperature, currency } as stored on a profile.
  function settings(choice) {
    var code = choice && isRegion(choice.region) ? choice.region : guess();
    if (code === 'custom') {
      return {
        region: 'custom',
        length: UNITS.length[choice.unit_length] ? choice.unit_length : 'metric',
        mass: UNITS.mass[choice.unit_mass] ? choice.unit_mass : 'metric',
        capacity: UNITS.capacity[choice.unit_capacity] ? choice.unit_capacity : 'metric',
        temperature: UNITS.temperature[choice.unit_temperature] ? choice.unit_temperature : 'c',
        currency: CURRENCIES[choice.currency] ? choice.currency : 'USD'
      };
    }
    var r = REGIONS[code];
    return { region: code, currency: r[1], length: r[2], mass: r[3], capacity: r[4], temperature: r[5] };
  }

  function num(n) { return Number(n).toLocaleString('en-GB', { maximumFractionDigits: 3 }); }

  // Units and money for one learner, ready for question templates.
  function units(choice) {
    var s = settings(choice);
    var cur = CURRENCIES[s.currency];
    function pick(kind, size) {
      var sys = UNITS[kind][s[kind]];
      return sys[size] || sys.small;
    }
    function measure(kind, n, size, words) {
      var u = pick(kind, size);
      if (words) return num(n) + ' ' + (n === 1 ? u[1] : u[2]);
      return num(n) + (u[0].length > 3 ? ' ' : '\u00a0') + u[0];
    }
    return {
      settings: s,
      region: s.region,
      regionName: regionName(s.region),
      currency: s.currency,
      symbol: cur[0],
      symbolSpace: cur[1],
      money: function (n) {
        var amount = Math.round(n * 100) / 100;
        var text = Math.round(amount) === amount ? num(amount)
          : amount.toLocaleString('en-GB', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
        return (amount < 0 ? '\u2212' : '') + cur[0] + (cur[1] ? '\u00a0' : '') + text.replace('-', '');
      },
      moneyName: function (n) { return n === 1 ? cur[2] : cur[3]; },
      minorName: function (n) { return n === 1 ? cur[4] : cur[5]; },
      hasMinor: !!cur[4],
      unit: function (kind, size) { var u = pick(kind, size); return { abbr: u[0], one: u[1], many: u[2] }; },
      length: function (n, size, words) { return measure('length', n, size || 'small', words); },
      mass: function (n, size, words) { return measure('mass', n, size || 'medium', words); },
      capacity: function (n, size, words) { return measure('capacity', n, size || 'medium', words); },
      temp: function (n) { return num(n) + UNITS.temperature[s.temperature].abbr; },
      tempUnit: UNITS.temperature[s.temperature],
      metricLength: s.length === 'metric',
      // A comfortable day's temperature in this learner's scale.
      warmDay: s.temperature === 'f' ? 72 : 22
    };
  }

  // One line summary: "$ · inches and feet · ounces and pounds · °F".
  function summary(choice) {
    var s = settings(choice);
    return [
      CURRENCIES[s.currency][0] + ' ' + CURRENCIES[s.currency][3],
      CUSTOM_LABELS.length[s.length].split(', ').slice(-3).join(', '),
      CUSTOM_LABELS.mass[s.mass],
      UNITS.temperature[s.temperature].abbr
    ].join(' · ');
  }

  function remember(choice) {
    try { localStorage.setItem(KEY, JSON.stringify(columns(choice))); } catch (e) { /* storage blocked */ }
  }
  function recall() {
    try { var v = JSON.parse(localStorage.getItem(KEY) || 'null'); return v && isRegion(v.region) ? v : null; } catch (e) { return null; }
  }

  // Database columns for a choice: unit columns only for custom.
  function columns(choice) {
    var custom = choice && choice.region === 'custom';
    var s = custom ? settings(choice) : null;
    return {
      region: choice && isRegion(choice.region) ? choice.region : null,
      unit_length: custom ? s.length : null,
      unit_mass: custom ? s.mass : null,
      unit_capacity: custom ? s.capacity : null,
      unit_temperature: custom ? s.temperature : null,
      currency: custom ? s.currency : null
    };
  }

  // The region a curriculum suggests, when nothing better is known.
  function fromCurriculum(curriculum) {
    return curriculum === 'us' ? 'us' : curriculum === 'uk' ? 'uk' : null;
  }

  // The choice in force for whoever is looking: their profile's region, else
  // their class's, else this device's, else a guess. Account is window.Account
  // when the account scripts are loaded. Resolves to { choice, source, classRegion }.
  async function current(Account) {
    var me = null;
    if (Account) { try { me = await Account.getProfile(); } catch (e) { me = null; } }
    var p = me && me.profile;
    var classRegion = null;
    if (p && p.role === 'student') {
      var res = await Account.sb.rpc('my_class_region');
      if (!res.error && res.data) classRegion = res.data;
    }
    if (p && p.region) return { choice: columns(p), source: 'account', classRegion: classRegion, profile: p, user: me.user };
    if (classRegion) return { choice: { region: classRegion }, source: 'class', classRegion: classRegion, profile: p, user: me.user };
    var device = recall();
    if (device) return { choice: device, source: 'device', classRegion: null, profile: p, user: me && me.user };
    var hint = p && fromCurriculum(p.curriculum);
    return { choice: { region: hint || guess() }, source: 'guess', classRegion: null, profile: p, user: me && me.user };
  }

  function esc(text) {
    return String(text == null ? '' : text).replace(/[&<>"']/g, function (c) {
      return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c];
    });
  }

  // <option>s for every named region, optionally with Custom at the end.
  function options(selected, withCustom) {
    var html = ORDER.map(function (code) {
      return '<option value="' + code + '"' + (code === selected ? ' selected' : '') + '>' + esc(REGIONS[code][0]) + '</option>';
    }).join('');
    if (withCustom) html += '<option value="custom"' + (selected === 'custom' ? ' selected' : '') + '>Custom (pick each unit)</option>';
    return html;
  }

  // The region picker: a region list, the five Custom choices, and a preview
  // of how questions will look. opts: { value, classRegion, id, label, hint }.
  // value is a choice object, or null for "same as my class".
  function picker(root, opts) {
    opts = opts || {};
    var id = opts.id || 'region';
    var start = opts.value || (opts.classRegion ? null : { region: guess() });
    var custom = settings(start && start.region === 'custom' ? start : { region: 'custom', unit_length: 'metric', unit_mass: 'metric', unit_capacity: 'metric', unit_temperature: 'c', currency: start ? settings(start).currency : 'USD' });

    function pills(kind, values) {
      return '<fieldset class="field region-custom__set"><legend class="field__label region-custom__legend">' + esc(kind[1]) + '</legend><div class="pills pills--small">' +
        values.map(function (v) {
          return '<label class="pill"><input type="radio" name="' + id + '-' + kind[0] + '" value="' + v[0] + '"' + (custom[kind[0]] === v[0] ? ' checked' : '') + '><span>' + esc(v[1]) + '</span></label>';
        }).join('') + '</div></fieldset>';
    }
    var lists = [
      pills(['length', 'Length'], [['metric', CUSTOM_LABELS.length.metric], ['imperial', CUSTOM_LABELS.length.imperial]]),
      pills(['mass', 'Weight'], [['metric', CUSTOM_LABELS.mass.metric], ['imperial', CUSTOM_LABELS.mass.imperial]]),
      pills(['capacity', 'Capacity'], [['metric', CUSTOM_LABELS.capacity.metric], ['us', CUSTOM_LABELS.capacity.us], ['imperial', CUSTOM_LABELS.capacity.imperial]]),
      pills(['temperature', 'Temperature'], [['c', CUSTOM_LABELS.temperature.c], ['f', CUSTOM_LABELS.temperature.f]])
    ].join('');
    var money = '<div class="field region-custom__set"><label class="field__label region-custom__legend" for="' + id + '-currency">Money</label>' +
      '<select class="field__input" id="' + id + '-currency">' + CURRENCY_ORDER.map(function (c) {
        var cur = CURRENCIES[c];
        return '<option value="' + c + '"' + (custom.currency === c ? ' selected' : '') + '>' + esc(cur[0] + ' ' + cur[3].charAt(0).toUpperCase() + cur[3].slice(1)) + '</option>';
      }).join('') + '</select></div>';

    var first = opts.classRegion
      ? '<option value=""' + (start ? '' : ' selected') + '>Same as my class (' + esc(regionName(opts.classRegion)) + ')</option>'
      : '';
    root.innerHTML =
      '<div class="field">' +
        '<label class="field__label" for="' + id + '">' + (opts.label || 'Region') + '</label>' +
        (opts.hint ? '<p class="field__hint" id="' + id + '-hint">' + opts.hint + '</p>' : '') +
        '<select class="field__input region-pick__select" id="' + id + '"' + (opts.hint ? ' aria-describedby="' + id + '-hint"' : '') + '>' +
          first + options(start ? start.region : '', true) +
        '</select>' +
      '</div>' +
      '<div class="region-custom" data-region-custom hidden>' +
        '<p class="field__hint">Pick the units and money your questions should use.</p>' + lists + money +
      '</div>' +
      '<div class="region-preview" aria-live="polite">' +
        '<p class="region-preview__title">Questions will look like this</p>' +
        '<ul class="region-preview__list" data-region-preview></ul>' +
      '</div>';

    var select = root.querySelector('#' + id);
    var customBox = root.querySelector('[data-region-custom]');
    var preview = root.querySelector('[data-region-preview]');

    function value() {
      var code = select.value;
      if (!code) return null;
      if (code !== 'custom') return columns({ region: code });
      function radio(kind) { var r = root.querySelector('input[name="' + id + '-' + kind + '"]:checked'); return r ? r.value : null; }
      return columns({
        region: 'custom', unit_length: radio('length'), unit_mass: radio('mass'),
        unit_capacity: radio('capacity'), unit_temperature: radio('temperature'),
        currency: root.querySelector('#' + id + '-currency').value
      });
    }
    function refresh() {
      customBox.hidden = select.value !== 'custom';
      var v = value() || { region: opts.classRegion };
      var u = units(v);
      preview.innerHTML = [
        'Mia has ' + u.money(9) + '. She gets ' + u.money(5) + ' more. How much does she have now?',
        'The ribbon is ' + u.length(12, 'small') + ' long. The path is ' + u.length(40, 'medium') + ' long.',
        'The bag of apples weighs ' + u.mass(2, 'medium') + '. The jug holds ' + u.capacity(2, 'medium') + '.',
        'It is ' + u.temp(u.warmDay) + ' outside.'
      ].map(function (line) { return '<li>' + esc(line) + '</li>'; }).join('');
      if (opts.onChange) opts.onChange(v);
    }
    root.addEventListener('change', refresh);
    refresh();
    return { value: value, select: select, refresh: refresh };
  }

  window.Regions = {
    REGIONS: REGIONS, ORDER: ORDER, CURRENCIES: CURRENCIES, UNITS: UNITS,
    isRegion: isRegion, regionName: regionName, guess: guess, settings: settings, units: units,
    summary: summary, columns: columns, remember: remember, recall: recall, current: current,
    fromCurriculum: fromCurriculum, options: options, picker: picker
  };
})();

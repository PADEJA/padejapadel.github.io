/* Padeja Admin console: one sign-in, one top bar and one list of "what you may open",
 * shared by every admin page. Load it after supabase-js:
 *
 *   <script src="https://cdn.jsdelivr.net/npm/@supabase/supabase-js@2.119.2/dist/umd/supabase.js"></script>
 *   <script src="padeja-console.js"></script>
 *   var access = await PadejaConsole.require('clubmanager');   // resolves only if this person may open it
 *
 * Hiding things here is for tidiness only. The database decides what each account can
 * read or change, so never rely on this file for security.
 */
(function () {
  'use strict';

  var SUPABASE_URL = 'https://odrckirnjavfptlfygbo.supabase.co';
  var SUPABASE_KEY = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6Im9kcmNraXJuamF2ZnB0bGZ5Z2JvIiwicm9sZSI6ImFub24iLCJpYXQiOjE3Nzk1MzY3MzQsImV4cCI6MjA5NTExMjczNH0.rjoAQhEaTw6Sp-nGrQmYYvLdVKD7ewrKwG1PmMbyYgo';
  var STORAGE_KEY = 'sb-odrckirnjavfptlfygbo-auth-token';
  // Where each page kept its own sign-in before there was one shared one.
  var OLD_KEYS = ['padeja_admin_refresh', 'padeja_cm_refresh', 'padeja_stmt_refresh', 'padeja_clubads_refresh',
                  'padeja_store_refresh'];
  var PASSCODE_KEYS = ['padeja_store_code', 'benefitAdminKey'];

  // Sign-in links come back with an error in the address; read it before supabase tidies the URL.
  var urlError = '';
  try {
    if (location.hash.indexOf('error_description=') >= 0) {
      urlError = new URLSearchParams(location.hash.slice(1)).get('error_description') || 'Sign-in failed';
      history.replaceState(null, '', location.pathname + location.search);
    }
  } catch (e) {}

  var sb = window.supabase.createClient(SUPABASE_URL, SUPABASE_KEY);

  function isSA(a) { return a.is_super_admin === true; }
  function has(list) { return !!(list && list.length); }
  function anyone() { return true; }

  // open: may use the page.  nav: show it in the menu (defaults to open).
  var APPS = [
    { id: 'home', href: 'padeja-admin.html', label: 'Home', blurb: '', open: anyone },
    { id: 'users', href: 'padeja-admin.html#users', label: 'Users', blurb: 'Accounts, password resets and who can open what', open: isSA },
    { id: 'devices', href: 'padeja-admin.html#tablets', label: 'Devices', blurb: 'Court tablets and clubhouse kiosks', open: isSA },
    { id: 'host-console', href: 'host-console.html', label: 'Host console', blurb: 'Create and run any competition', open: isSA },
    { id: 'clubconsole', href: 'clubconsole.html', label: 'Club console', blurb: 'Run your club’s competitions', open: function (a) { return has(a.organiser_clubs); } },
    { id: 'tournament-builder', href: 'tournament-builder.html', label: 'Tournaments', blurb: 'Build and run branded Americano, Mexicano, knockout and custom tournaments',
      open: function (a) { return isSA(a) || has(a.tournament_builder_clubs) || has(a.tournament_builder_locked); } },
    { id: 'hostmanager', href: 'hostmanager.html', label: 'Host manager', blurb: 'Competitions you host: entries, payments and results', open: anyone,
      nav: function (a) { return isSA(a) || a.hosting_count > 0; } },
    { id: 'scorer', href: 'scorer.html', label: 'Scorer', blurb: 'Enter scores for your events', open: anyone,
      nav: function (a) { return isSA(a) || a.scoring_count > 0; } },
    { id: 'clubmanager', href: 'clubmanager.html', label: 'Court booking', blurb: 'Courts, prices, bookings and members', open: function (a) { return has(a.booking_clubs); } },
    { id: 'club-ads', href: 'club-ads.html', label: 'Tablet screens', blurb: 'Pictures shown on your court tablets', open: function (a) { return isSA(a) || has(a.booking_clubs); },
      nav: function (a) { return !isSA(a) && has(a.booking_clubs); } },   // super-admins reach it under Devices
    { id: 'kiosk-adverts', href: 'kiosk-adverts.html', label: 'Kiosk offers', blurb: 'Offers and partners on your clubhouse kiosk', open: function (a) { return isSA(a) || has(a.booking_clubs); },
      nav: function (a) { return !isSA(a) && has(a.booking_clubs); } },   // super-admins reach it under Devices
    { id: 'store', href: 'storeadmin.html', label: 'Store', blurb: 'Products, orders and discounts', open: function (a) { return has(a.stores); } },
    { id: 'statements', href: 'statements.html', label: 'Statements', blurb: 'Income and payout statements', open: function (a) { return has(a.statement_accounts); } },
    { id: 'benefits', href: 'Benefitsadmin.html', label: 'Benefits', blurb: 'Member partner offers', open: isSA }
  ];
  function appById(id) { return APPS.filter(function (a) { return a.id === id; })[0]; }
  function menuFor(access) { return APPS.filter(function (a) { return (a.nav || a.open)(access); }); }

  function esc(v) {
    return String(v == null ? '' : v).replace(/[&<>"']/g, function (c) {
      return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c];
    });
  }
  function forget(keys) { keys.forEach(function (k) { try { localStorage.removeItem(k); } catch (e) {} }); }

  async function session() { return (await sb.auth.getSession()).data.session; }
  // The current access token, renewed by supabase-js when it is close to expiring.
  async function token() { var s = await session(); return s ? s.access_token : null; }
  async function refresh() { await sb.auth.refreshSession(); return token(); }

  async function signOut() {
    // 'local' signs this browser out of every console without signing the person out of the phone apps.
    try { await sb.auth.signOut({ scope: 'local' }); } catch (e) {}
    forget([STORAGE_KEY].concat(OLD_KEYS, PASSCODE_KEYS));
    location.reload();
  }

  // ---------------- styling (kept inside shadow roots so page CSS cannot clash) ----------------
  // Colours: DESIGN.md section 2.
  var CSS =
    ':host{all:initial}' +
    '*{box-sizing:border-box;margin:0;padding:0;font-family:"Hanken Grotesk",system-ui,-apple-system,"Segoe UI",sans-serif}' +
    '.bar{display:flex;align-items:center;gap:14px;padding:10px 16px;background:#0D1B2E;border-bottom:1px solid #1E3050;color:#FFFFFF}' +
    '.logo{display:flex;align-items:center;gap:9px;text-decoration:none;color:#FFFFFF;font-weight:800;font-size:15px;white-space:nowrap}' +
    '.logo img{width:28px;height:28px;border-radius:8px;display:block}' +
    '.logo i{color:#3BC8F5;font-style:normal}' +
    '@media print{.bar{display:none}}' +
    'nav{display:flex;gap:4px;flex-wrap:wrap;flex:1;min-width:0}' +
    'nav a{color:#8AA4C0;text-decoration:none;font-size:13px;font-weight:700;padding:7px 12px;border-radius:999px;border:1px solid transparent;white-space:nowrap}' +
    'nav a:hover{color:#FFFFFF;border-color:#1E3050}' +
    'nav a.on{background:#3BC8F5;color:#000000}' +
    '.who{color:#5A7A99;font-size:12px;white-space:nowrap;max-width:220px;overflow:hidden;text-overflow:ellipsis}' +
    '@media (max-width:760px){.who,.logo span{display:none}nav{flex-wrap:nowrap;overflow-x:auto;scrollbar-width:none}}' +
    '.gate{position:fixed;inset:0;z-index:2147483000;background:#0A1624;color:#FFFFFF;overflow:auto;padding:7vh 16px 32px}' +
    '.box{max-width:420px;margin:0 auto;background:#162035;border:1px solid #1E3050;border-radius:14px;padding:22px}' +
    '.box img{width:56px;height:56px;border-radius:14px;display:block;margin-bottom:14px}' +
    'h1{font-size:22px;font-weight:800;margin-bottom:4px}' +
    'p{color:#8AA4C0;font-size:14px;line-height:1.5;margin-bottom:16px}' +
    'label{display:block;font-size:11px;font-weight:800;letter-spacing:.15em;text-transform:uppercase;color:#8AA4C0;margin:0 0 6px}' +
    'input{width:100%;background:#0D1B2E;color:#FFFFFF;border:1px solid #1E3050;border-radius:10px;padding:11px 12px;font-size:15px;margin-bottom:12px}' +
    'input::placeholder{color:#5A7A99}' +
    'button{cursor:pointer;border-radius:10px;padding:10px 16px;font-size:14px;font-weight:700;border:1px solid #1E3050;background:transparent;color:#FFFFFF}' +
    'button.primary{background:#3BC8F5;border-color:#3BC8F5;color:#000000}' +
    'button:disabled{opacity:.5;cursor:default}' +
    '.wide{width:100%;margin-bottom:8px}' +
    '.link{border:0;padding:6px 0;color:#3BC8F5;font-weight:600}' +
    '.or{height:1px;background:#1E3050;margin:14px 0}' +
    '.msg{color:#F56040;font-size:14px;font-weight:600;min-height:20px;margin-top:6px}' +
    '.msg.ok{color:#3DE39E}' +
    '.list a{display:block;text-decoration:none;color:#FFFFFF;border:1px solid #1E3050;border-radius:12px;padding:11px 14px;margin-bottom:8px;font-weight:700;font-size:14px}' +
    '.list a small{display:block;color:#8AA4C0;font-weight:500;margin-top:2px}';

  function shadowHost(id) {
    var host = document.getElementById(id);
    if (!host) {
      host = document.createElement('div');
      host.id = id;
      document.body.insertBefore(host, document.body.firstChild);
      host.attachShadow({ mode: 'open' });
    }
    return host.shadowRoot;
  }
  function gate(html) {
    var root = shadowHost('pj-gate');
    root.innerHTML = '<style>' + CSS + '</style><div class="gate"><div class="box"><img src="padeja-icon-180.png" alt="">' + html + '</div></div>';
    return root;
  }
  function closeGate() { var g = document.getElementById('pj-gate'); if (g) g.remove(); }

  // ---------------- sign in ----------------
  var PROVIDERS = [['google', 'Google'], ['apple', 'Apple'], ['azure', 'Microsoft']];

  function showSignIn(app, notice) {
    return new Promise(function (resolve) {
      var title = app && app.id !== 'home' ? app.label : 'Padeja Admin';
      var root = gate(
        '<h1>' + esc(title) + '</h1><p>Sign in once with your Padeja account to open every console you have access to.</p>' +
        '<div id="providers"></div>' +
        '<form id="f" novalidate>' +
        '<label for="email">Email</label><input id="email" type="email" autocomplete="username" placeholder="you@email.com">' +
        '<label for="pw">Password</label><input id="pw" type="password" autocomplete="current-password">' +
        '<button class="primary wide" type="submit" id="go">Sign in</button></form>' +
        '<button class="wide" type="button" id="magic">Email me a sign-in link</button>' +
        '<button class="link" type="button" id="forgot">Forgot your password?</button>' +
        '<div class="msg" id="msg"></div>');
      function $(id) { return root.getElementById(id); }
      function say(text, good) { $('msg').className = good ? 'msg ok' : 'msg'; $('msg').textContent = text || ''; }
      if (notice) say(notice);
      var here = location.origin + location.pathname;
      function needEmail() {
        var v = $('email').value.trim();
        if (!v) say('Enter your email first.');
        return v;
      }

      // Plain words for the sign-in errors people actually hit.
      function plain(err) {
        var code = err.code || '', m = err.message || '';
        if (code === 'otp_disabled' || /signups not allowed/i.test(m)) return 'No Padeja account uses that email. Check the spelling.';
        if (code === 'invalid_credentials' || /invalid login credentials/i.test(m)) return 'Wrong email or password. Check the spelling of your email, or press Forgot your password?';
        if (code === 'email_not_confirmed') return 'This email has not been confirmed yet. Use Email me a sign-in link.';
        if (code === 'over_email_send_rate_limit' || err.status === 429) return 'Too many tries. Wait a minute, then try again.';
        return m;
      }

      var done = false;
      function finish() { if (!done) { done = true; sub.data.subscription.unsubscribe(); resolve(); } }
      // Also covers signing in from another tab. Nothing async inside: supabase-js would deadlock.
      var sub = sb.auth.onAuthStateChange(function (event, s) { if (s) setTimeout(finish, 0); });

      $('f').addEventListener('submit', async function (e) {
        e.preventDefault();
        var email = needEmail(); if (!email) return;
        if (!$('pw').value) return say('Enter your password, or use the email link.');
        $('go').disabled = true; say('Signing in…', true);
        var r = await sb.auth.signInWithPassword({ email: email, password: $('pw').value });
        $('go').disabled = false;
        if (r.error) return say(plain(r.error));
        finish();
      });
      $('magic').onclick = async function () {
        var email = needEmail(); if (!email) return;
        // Only existing accounts get a link: this never creates one.
        var r = await sb.auth.signInWithOtp({ email: email, options: { shouldCreateUser: false, emailRedirectTo: here } });
        say(r.error ? plain(r.error) : 'Check your email for the sign-in link.', !r.error);
      };
      $('forgot').onclick = async function () {
        var email = needEmail(); if (!email) return;
        var r = await sb.auth.resetPasswordForEmail(email, { redirectTo: location.origin + '/reset-password.html' });
        say(r.error ? r.error.message : 'If that email has an account, a reset link is on its way.', !r.error);
      };
      // Only offer the providers that are switched on in Supabase.
      fetch(SUPABASE_URL + '/auth/v1/settings', { headers: { apikey: SUPABASE_KEY } })
        .then(function (r) { return r.json(); })
        .then(function (cfg) {
          var on = PROVIDERS.filter(function (p) { return cfg.external && cfg.external[p[0]]; });
          if (!on.length || done) return;
          $('providers').innerHTML = on.map(function (p) {
            return '<button type="button" class="wide" data-p="' + p[0] + '">Continue with ' + p[1] + '</button>';
          }).join('') + '<div class="or"></div>';
          $('providers').querySelectorAll('button').forEach(function (b) {
            b.onclick = function () { sb.auth.signInWithOAuth({ provider: b.getAttribute('data-p'), options: { redirectTo: here } }); };
          });
        }).catch(function () {});
    });
  }

  function showDenied(app, access) {
    var others = menuFor(access).filter(function (a) { return a.id !== 'home' && a.id !== app.id; });
    var root = gate(
      '<h1>No access to ' + esc(app.label) + '</h1>' +
      '<p>You are signed in as ' + esc(access.email) + '. This account has not been given this console. Ask a Padeja super-admin to add you.</p>' +
      '<div class="list">' + others.map(function (a) {
        return '<a href="' + a.href + '">' + esc(a.label) + '<small>' + esc(a.blurb) + '</small></a>';
      }).join('') + '</div>' +
      '<button class="wide" type="button" id="out">Sign out and use another account</button>');
    root.getElementById('out').onclick = signOut;
  }

  function showProblem(text) {
    return new Promise(function (resolve) {
      var root = gate('<h1>Could not check your access</h1><p>' + esc(text) + '</p>' +
        '<button class="primary wide" type="button" id="retry">Try again</button>' +
        '<button class="wide" type="button" id="out">Sign out</button>');
      root.getElementById('retry').onclick = resolve;
      root.getElementById('out').onclick = signOut;
    });
  }

  // ---------------- top bar ----------------
  var barState = null;
  function drawBar() {
    var root = shadowHost('pj-bar');
    root.innerHTML = '<style>' + CSS + '</style><div class="bar">' +
      '<a class="logo" href="padeja-admin.html"><img src="padeja-icon-180.png" alt="Padeja"><span><i>PADEJA</i> Admin</span></a>' +
      '<nav>' + menuFor(barState.access).map(function (a) {
        return '<a href="' + a.href + '"' + (a.id === barState.active ? ' class="on" aria-current="page"' : '') + '>' + esc(a.label) + '</a>';
      }).join('') + '</nav>' +
      '<span class="who">' + esc(barState.access.email) + '</span>' +
      '<button type="button" id="out">Sign out</button></div>';
    root.getElementById('out').onclick = signOut;
    var on = root.querySelector('nav a.on');
    if (on) { var n = root.querySelector('nav'); n.scrollLeft = on.offsetLeft - n.offsetLeft - 40; }
  }
  function setActive(id) { if (barState) { barState.active = id; drawBar(); } }

  // ---------------- entry point ----------------
  async function require_(appId) {
    var app = appById(appId);
    if (!app) {   // the page is newer than this file: a copy kept by the browser
      gate('<p>This page has just been updated.</p><p><button type="button" onclick="location.reload()">Refresh</button></p>');
      return new Promise(function () {});
    }
    forget(OLD_KEYS);
    gate('<p>Checking your sign-in…</p>');
    var access = null, notice = urlError;
    while (!access) {
      if (!(await session())) { await showSignIn(app, notice); notice = ''; gate('<p>Checking your access…</p>'); }
      var r = await sb.rpc('console_my_access');
      if (!r.error) { access = r.data; break; }
      if (r.status === 401) {          // the stored sign-in is no longer good
        try { await sb.auth.signOut({ scope: 'local' }); } catch (e) {}
        forget([STORAGE_KEY]);
        notice = 'Your session ended. Please sign in again.';
      } else {
        await showProblem(r.error.message || 'Check your connection.');
      }
    }
    // Signed out, or a different person signed in (here or in another tab): start again.
    sb.auth.onAuthStateChange(function (event, s) {
      if (event === 'SIGNED_OUT' || (s && s.user.id !== access.user_id)) setTimeout(function () { location.reload(); }, 0);
    });
    barState = { access: access, active: appId };
    if (!app.open(access)) {
      showDenied(app, access);
      return new Promise(function () {});   // the page must not carry on
    }
    closeGate();
    drawBar();
    return access;
  }

  window.PadejaConsole = {
    url: SUPABASE_URL, key: SUPABASE_KEY, sb: sb,
    require: require_, token: token, refresh: refresh, session: session,
    signOut: signOut, setActive: setActive,
    apps: menuFor
  };
})();

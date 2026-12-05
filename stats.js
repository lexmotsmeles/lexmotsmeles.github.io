/* Statistiques de visite du site LEX (Google Analytics), UNIQUEMENT avec l'accord du visiteur.
   - Sans clic sur « Accepter », rien n'est chargé et aucun cookie de mesure n'est déposé.
   - Réglages côté Google : pas de signaux Google, pas de personnalisation publicitaire, pas de partage,
     pas de position précise, données effacées au bout de 2 mois.
   - Le choix est gardé 6 mois, puis redemandé. Lien « Gérer les cookies » en bas de chaque page. */
(function () {
  var ID = 'G-45QP38MNJX';
  var KEY = 'lex-consent';
  var SIX_MONTHS = 1000 * 60 * 60 * 24 * 182;

  function readChoice() {
    try {
      var v = JSON.parse(localStorage.getItem(KEY) || 'null');
      if (v && (v.c === 'yes' || v.c === 'no') && Date.now() - v.t < SIX_MONTHS) return v.c;
    } catch (e) {}
    return null;
  }
  function saveChoice(c) {
    try { localStorage.setItem(KEY, JSON.stringify({ c: c, t: Date.now() })); } catch (e) {}
  }

  function startAnalytics() {
    if (window.__lexGa) return;
    window.__lexGa = true;
    window.dataLayer = window.dataLayer || [];
    window.gtag = function () { window.dataLayer.push(arguments); };
    window.gtag('js', new Date());
    window.gtag('config', ID, { allow_google_signals: false, allow_ad_personalization_signals: false });
    var s = document.createElement('script');
    s.async = true;
    s.src = 'https://www.googletagmanager.com/gtag/js?id=' + ID;
    document.head.appendChild(s);
  }

  function eraseCookies() {
    var host = location.hostname;
    document.cookie.split(';').forEach(function (c) {
      var name = c.split('=')[0].trim();
      if (name.indexOf('_ga') === 0) {
        document.cookie = name + '=; Max-Age=0; path=/';
        document.cookie = name + '=; Max-Age=0; path=/; domain=' + host;
        document.cookie = name + '=; Max-Age=0; path=/; domain=.' + host;
      }
    });
  }

  function showBanner() {
    if (document.getElementById('lex-consent')) return;
    var css = document.createElement('style');
    css.textContent =
      '#lex-consent{position:fixed;left:12px;right:12px;bottom:12px;z-index:9999;max-width:720px;margin:0 auto;' +
      'background:linear-gradient(170deg,#4c1d95,#1e0d4a);color:#f3ecff;border:2px solid rgba(255,201,74,.55);' +
      'border-radius:20px;padding:16px 18px;box-shadow:0 10px 30px rgba(0,0,0,.5);font:16px/1.45 Fredoka,"Trebuchet MS",system-ui,sans-serif}' +
      '#lex-consent p{margin:0 0 12px}#lex-consent a{color:#ffc94a}' +
      '#lex-consent .b{display:flex;flex-wrap:wrap;gap:10px;justify-content:flex-end}' +
      '#lex-consent button{font:600 16px Fredoka,system-ui,sans-serif;border-radius:999px;padding:10px 18px;min-height:44px;cursor:pointer}' +
      '#lex-consent .no{background:transparent;color:#fff7e6;border:2px solid rgba(255,247,230,.6)}' +
      '#lex-consent .yes{background:#ffc94a;color:#1e0d4a;border:2px solid #ffc94a}' +
      '#lex-consent button:focus-visible{outline:3px solid #fff}';
    document.head.appendChild(css);

    var box = document.createElement('div');
    box.id = 'lex-consent';
    box.setAttribute('role', 'dialog');
    box.setAttribute('aria-label', 'Statistiques de visite');
    box.innerHTML =
      '<p>Pouvons-nous compter les visites de ce site avec Google Analytics ? ' +
      'Cela nous dit quelles pages sont lues, sans savoir qui vous êtes. ' +
      '<a href="confidentialite.html#site">En savoir plus</a></p>' +
      '<div class="b"><button type="button" class="no">Refuser</button>' +
      '<button type="button" class="yes">Accepter</button></div>';
    document.body.appendChild(box);
    box.querySelector('.no').onclick = function () { saveChoice('no'); eraseCookies(); box.remove(); if (window.__lexGa) location.reload(); };
    box.querySelector('.yes').onclick = function () { saveChoice('yes'); box.remove(); startAnalytics(); };
  }

  function addFooterLink() {
    var footer = document.querySelector('footer');
    if (!footer || document.getElementById('lex-cookies')) return;
    var a = document.createElement('a');
    a.href = '#';
    a.id = 'lex-cookies';
    a.textContent = 'Gérer les cookies';
    a.onclick = function (e) {
      e.preventDefault();
      showBanner();
    };
    footer.appendChild(document.createTextNode(' · '));
    footer.appendChild(a);
  }

  function init() {
    addFooterLink();
    var c = readChoice();
    if (c === 'yes') startAnalytics();
    else if (c === null) showBanner();
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init);
  else init();
})();

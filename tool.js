/* ===================================================
   Outil de mots-clés — Keyword Profit Pro
   Transparence des données :
   - Niches prédéfinies : valeurs INDICATIVES saisies manuellement
     [mot-clé, volume régional, volume global, CPC en $]. Elles ne sont pas
     mises à jour en temps réel.
   - Sujet libre : uniquement les suggestions de saisie semi-automatique
     de Google. AUCUN volume ni CPC n'est inventé pour ces requêtes.
=================================================== */
(function () {
  'use strict';

  var CPM_FACTOR = 4.5; // CPM estimé = CPC × 4,5 (équivaut à un CTR implicite de 0,45 %)

  var NICHES = {
    'Marketing digital': { icon: '📈', kws: [
      ['Digital Marketing', 165000, 850000, 2.80], ['Digital Marketing Services', 90500, 280000, 3.20],
      ['Content Marketing', 40500, 450000, 2.10], ['Social Media Marketing', 33100, 520000, 2.60],
      ['Affiliate Marketing', 27100, 620000, 4.50], ['Facebook Marketing', 22200, 410000, 2.30],
      ['Instagram Marketing', 18100, 360000, 2.40], ['TikTok Marketing', 14800, 340000, 2.10],
      ['Digital Marketing Agency', 12100, 280000, 5.80], ['Digital Marketing Course', 9900, 220000, 3.40],
      ['Google Ads Marketing', 8100, 190000, 4.20], ['Email Marketing', 6600, 310000, 2.90],
      ['Influencer Marketing', 5400, 180000, 3.10], ['Digital Marketing PDF', 1900, 12000, 1.20],
      ['Digital Marketing for Beginners', 2400, 45000, 2.40]
    ]},
    'Gagner de l\'argent en ligne': { icon: '💰', kws: [
      ['Make Money Online', 135000, 920000, 2.40], ['Ways to Make Money Online', 74000, 340000, 2.10],
      ['Make Money Online No Investment', 49500, 120000, 2.50], ['Make Money on YouTube', 40500, 280000, 2.20],
      ['Make Money on Facebook', 33100, 190000, 1.90], ['Make Money on TikTok', 27100, 220000, 1.80],
      ['Walking Apps to Earn Money', 22200, 45000, 1.30], ['Make Money Online for Beginners', 18100, 85000, 2.00],
      ['Work From Home Jobs', 14800, 560000, 2.30], ['Best Ways to Make Money Online', 12100, 95000, 2.60],
      ['Make Money Online Egypt', 9900, 22000, 2.40], ['Make Money Online Saudi', 8100, 18000, 2.80],
      ['Earn Dollars Online', 5400, 35000, 3.40], ['Freelance Writing Jobs', 3600, 75000, 1.90],
      ['Freelance Programming', 2400, 48000, 3.20]
    ]},
    'Intelligence artificielle': { icon: '🤖', kws: [
      ['Artificial Intelligence', 201000, 2400000, 2.20], ['AI Tools', 110000, 890000, 2.80],
      ['ChatGPT', 180000, 6200000, 1.90], ['Best AI Tools', 60500, 520000, 3.10],
      ['AI in Education', 40500, 280000, 2.40], ['Learn Artificial Intelligence', 33100, 410000, 3.40],
      ['AI Writing Tools', 27100, 290000, 3.20], ['AI Trading', 22200, 180000, 4.80],
      ['AI Image Generator', 18100, 620000, 2.60], ['Artificial Intelligence Course', 14800, 290000, 4.10],
      ['Midjourney', 12100, 420000, 2.30], ['AI in Marketing', 4400, 110000, 3.60],
      ['AI in Programming', 2400, 85000, 3.80], ['AI Video Generator', 1900, 190000, 3.20],
      ['AI for Beginners', 5400, 95000, 2.40]
    ]},
    'E-commerce': { icon: '🛒', kws: [
      ['E-commerce', 135000, 620000, 3.20], ['Create Online Store', 60500, 290000, 4.80],
      ['Ecommerce for Beginners', 40500, 120000, 2.80], ['Best Ecommerce Platform', 33100, 180000, 4.60],
      ['Shopify', 27100, 2400000, 3.40], ['Dropshipping', 22200, 890000, 4.20],
      ['Learn Ecommerce', 18100, 95000, 3.40], ['Ecommerce Saudi Arabia', 14800, 22000, 3.80],
      ['Ecommerce Egypt', 12100, 18000, 3.60], ['Online Store Business Plan', 9900, 45000, 3.20],
      ['Ecommerce Business Ideas', 8100, 95000, 2.90], ['WooCommerce', 5400, 520000, 3.60],
      ['Ecommerce Shipping', 3600, 85000, 5.20], ['Ecommerce 2026', 2900, 35000, 3.20],
      ['Ecommerce PDF', 6600, 22000, 1.40]
    ]}
  };

  var state = { items: [], hasMetrics: false, title: '', filter: '', sort: 'global', running: false };

  var $ = function (id) { return document.getElementById(id); };
  var elInput = $('kwInput'), elBtn = $('kwSearchBtn'), elNiches = $('kwNiches');
  var elLoader = $('kwLoader'), elLoaderText = $('kwLoaderText'), elError = $('kwError'), elBanner = $('kwBanner');
  var elResults = $('kwResults'), elStats = $('kwStats'), elContent = $('kwContent');
  var elFilter = $('kwFilter'), elSort = $('kwSort'), elStatus = $('kwStatus');

  function esc(s) {
    return String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;').replace(/'/g, '&#39;');
  }
  function fmtVol(v) {
    if (v >= 1e6) return (v / 1e6).toFixed(1).replace('.', ',') + ' M';
    if (v >= 1e3) return Math.round(v / 1e3) + ' K';
    return String(v);
  }
  function fmtUsd(v) { return (v || 0).toFixed(2).replace('.', ',') + ' $'; }
  function cpmOf(c) { return c * CPM_FACTOR; }
  function say(msg) {
    elStatus.textContent = msg;
    clearTimeout(say._t);
    say._t = setTimeout(function () { elStatus.textContent = ''; }, 3500);
  }
  function showError(m) { elError.textContent = m; elError.classList.add('active'); }
  function hideError() { elError.classList.remove('active'); }

  /* ---------- Niches ---------- */
  function buildNiches() {
    var html = '';
    Object.keys(NICHES).forEach(function (name) {
      html += '<button type="button" class="kw-niche" aria-pressed="false" data-niche="' + esc(name) + '">' +
        '<span class="kw-niche-icon" aria-hidden="true">' + NICHES[name].icon + '</span><span>' + esc(name) + '</span></button>';
    });
    elNiches.innerHTML = html;
    Array.prototype.forEach.call(elNiches.querySelectorAll('.kw-niche'), function (btn) {
      btn.addEventListener('click', function () {
        elInput.value = btn.getAttribute('data-niche');
        runSearch();
      });
    });
  }
  function markNiche(name) {
    Array.prototype.forEach.call(elNiches.querySelectorAll('.kw-niche'), function (b) {
      b.setAttribute('aria-pressed', String(b.getAttribute('data-niche') === name));
    });
  }
  function findNiche(q) {
    var s = q.toLowerCase();
    var keys = Object.keys(NICHES);
    for (var i = 0; i < keys.length; i++) if (keys[i].toLowerCase() === s) return keys[i];
    return null; // pas de correspondance approximative : un sujet libre reste un sujet libre
  }

  /* ---------- Suggestions Google (JSONP) ---------- */
  function googleSuggest(query) {
    return new Promise(function (resolve) {
      var cb = 'kwcb_' + Math.random().toString(36).slice(2, 11);
      var script = document.createElement('script');
      var done = false;
      var timer = setTimeout(function () { finish(null); }, 6000);
      function finish(data) {
        if (done) return; done = true;
        clearTimeout(timer);
        if (script.parentNode) script.parentNode.removeChild(script);
        try { delete window[cb]; } catch (e) { window[cb] = undefined; }
        resolve(data);
      }
      window[cb] = function (d) { finish(d && Array.isArray(d[1]) ? d[1] : []); };
      script.onerror = function () { finish(null); };
      script.src = 'https://suggestqueries.google.com/complete/search?client=firefox&hl=fr&q=' + encodeURIComponent(query) + '&callback=' + cb;
      document.body.appendChild(script);
    });
  }

  /* ---------- Recherche ---------- */
  function setBusy(b) {
    state.running = b;
    elBtn.disabled = b;
    elBtn.textContent = b ? '⏳ Chargement…' : '🔍 Rechercher';
    elLoader.classList.toggle('active', b);
  }

  function runSearch() {
    if (state.running) return;
    var q = elInput.value.trim();
    if (!q) { showError('Veuillez choisir une niche ou saisir un sujet.'); return; }
    hideError();
    elResults.classList.remove('active');
    elBanner.classList.remove('active');
    elContent.innerHTML = ''; elStats.innerHTML = '';
    state.filter = ''; elFilter.value = '';

    var niche = findNiche(q);
    if (niche) {
      markNiche(niche);
      elInput.value = niche;
      state.items = NICHES[niche].kws.map(function (r) { return { k: r[0], a: r[1], g: r[2], c: r[3] }; });
      state.hasMetrics = true; state.title = niche; state.sort = 'global';
      elBanner.textContent = 'Valeurs indicatives (ordres de grandeur), non mises à jour en temps réel. Voir la méthodologie plus bas sur cette page.';
      elBanner.classList.add('active');
      show();
      return;
    }

    markNiche(null);
    setBusy(true);
    elLoaderText.textContent = 'Récupération des suggestions Google…';
    var queries = [q, q + ' prix', q + ' meilleur'];
    Promise.all(queries.map(googleSuggest)).then(function (lists) {
      var failed = lists.every(function (l) { return l === null; });
      if (failed) {
        showError('Les suggestions Google sont indisponibles (réseau ou bloqueur de contenu). Réessayez plus tard.');
        return;
      }
      var seen = {}, out = [];
      lists.forEach(function (l) {
        (l || []).forEach(function (kw) {
          kw = String(kw || '').trim();
          var key = kw.toLowerCase();
          if (kw.length >= 3 && !seen[key]) { seen[key] = true; out.push({ k: kw }); }
        });
      });
      if (!out.length) { showError('Aucune suggestion trouvée pour « ' + q + ' ».'); return; }
      state.items = out.slice(0, 30);
      state.hasMetrics = false; state.title = q; state.sort = 'az';
      elBanner.textContent = 'Sujet libre : voici les suggestions de saisie semi-automatique de Google. Aucun volume ni CPC n\'est affiché, car ces données ne sont pas disponibles pour les requêtes libres.';
      elBanner.classList.add('active');
      show();
    }).then(function () { setBusy(false); }, function () { setBusy(false); showError('Une erreur est survenue.'); });
  }

  function show() {
    buildSortOptions();
    renderStats();
    renderList();
    elResults.classList.add('active');
    elResults.scrollIntoView({ behavior: 'smooth', block: 'start' });
  }

  function buildSortOptions() {
    var opts = state.hasMetrics
      ? [['global', 'Volume global le plus élevé'], ['regional', 'Volume régional le plus élevé'], ['cpc', 'CPC le plus élevé'], ['potential', 'Volume global × CPC'], ['az', 'Ordre alphabétique']]
      : [['az', 'Ordre alphabétique'], ['orig', 'Ordre Google']];
    elSort.innerHTML = opts.map(function (o) { return '<option value="' + o[0] + '">' + o[1] + '</option>'; }).join('');
    elSort.value = state.hasMetrics ? 'global' : 'orig';
    state.sort = elSort.value;
  }

  function renderStats() {
    var n = state.items.length, html = '';
    html += '<div class="kw-stat"><span class="kw-stat-num">' + n + '</span><span class="kw-stat-label">Mots-clés</span></div>';
    if (state.hasMetrics) {
      var vol = 0, cpc = 0, high = 0;
      state.items.forEach(function (x) { vol += x.g; cpc += x.c; if (x.c >= 3) high++; });
      html += '<div class="kw-stat"><span class="kw-stat-num">' + fmtVol(vol) + '</span><span class="kw-stat-label">Volume global cumulé</span></div>';
      html += '<div class="kw-stat"><span class="kw-stat-num">' + fmtUsd(cpc / n) + '</span><span class="kw-stat-label">CPC moyen</span></div>';
      html += '<div class="kw-stat"><span class="kw-stat-num">' + high + '</span><span class="kw-stat-label">CPC ≥ 3 $</span></div>';
    } else {
      html += '<div class="kw-stat"><span class="kw-stat-num">Google</span><span class="kw-stat-label">Source des suggestions</span></div>';
    }
    elStats.innerHTML = html;
  }

  function sorted() {
    var f = state.filter.trim().toLowerCase();
    var list = state.items.filter(function (x) { return !f || x.k.toLowerCase().indexOf(f) !== -1; });
    var s = state.sort;
    if (s === 'az') list.sort(function (a, b) { return a.k.localeCompare(b.k); });
    else if (s === 'cpc') list.sort(function (a, b) { return b.c - a.c; });
    else if (s === 'regional') list.sort(function (a, b) { return b.a - a.a; });
    else if (s === 'potential') list.sort(function (a, b) { return b.g * b.c - a.g * a.c; });
    else if (s === 'global') list.sort(function (a, b) { return b.g - a.g; });
    return list;
  }

  function renderList() {
    var list = sorted();
    if (!list.length) { elContent.innerHTML = '<div class="kw-empty">Aucun résultat pour ce filtre.</div>'; return; }
    var html = '<div class="kw-list">';
    list.forEach(function (it) {
      html += '<div class="kw-item"><div class="kw-item-text">' + esc(it.k) + '</div><div class="kw-item-metrics">';
      if (state.hasMetrics) {
        html += '<div class="kw-metric vol"><span class="kw-metric-label">Vol. rég.</span><span class="kw-metric-value">' + fmtVol(it.a) + '</span></div>';
        html += '<div class="kw-metric vol"><span class="kw-metric-label">Vol. global</span><span class="kw-metric-value">' + fmtVol(it.g) + '</span></div>';
        html += '<div class="kw-metric cpc' + (it.c >= 3 ? ' high' : '') + '"><span class="kw-metric-label">CPC</span><span class="kw-metric-value">' + fmtUsd(it.c) + '</span></div>';
        html += '<div class="kw-metric cpm"><span class="kw-metric-label">CPM estimé</span><span class="kw-metric-value">' + fmtUsd(cpmOf(it.c)) + '</span></div>';
      }
      html += '<button type="button" class="kw-copy-btn" data-kw="' + esc(it.k) + '" aria-label="Copier ' + esc(it.k) + '">Copier</button></div></div>';
    });
    elContent.innerHTML = html + '</div>';
    Array.prototype.forEach.call(elContent.querySelectorAll('.kw-copy-btn'), function (b) {
      b.addEventListener('click', function () { copyText(b.getAttribute('data-kw')).then(function () { say('Copié : ' + b.getAttribute('data-kw')); }); });
    });
  }

  function copyText(t) {
    if (navigator.clipboard && window.isSecureContext) return navigator.clipboard.writeText(t);
    return new Promise(function (resolve) {
      var ta = document.createElement('textarea');
      ta.value = t; ta.style.position = 'fixed'; ta.style.opacity = '0';
      document.body.appendChild(ta); ta.select();
      try { document.execCommand('copy'); } catch (e) {}
      document.body.removeChild(ta); resolve();
    });
  }

  /* ---------- Export ---------- */
  window.kwCopyAll = function () {
    if (!state.items.length) return;
    copyText(state.items.map(function (x) { return x.k; }).join('\n')).then(function () { say(state.items.length + ' mots-clés copiés.'); });
  };

  window.kwExport = function (fmt) {
    if (!state.items.length) return;
    var base = 'keywords_' + (state.title || 'niche').toLowerCase().replace(/[^a-z0-9]+/g, '_').replace(/^_|_$/g, '');
    var content = '', mime = 'text/plain;charset=utf-8;';
    if (fmt === 'csv') {
      content = '\uFEFF' + (state.hasMetrics ? 'Mot-clé,Volume régional (indicatif),Volume global (indicatif),CPC ($),CPM estimé ($)\n' : 'Mot-clé\n');
      state.items.forEach(function (x) {
        var k = '"' + x.k.replace(/"/g, '""') + '"';
        content += state.hasMetrics ? k + ',' + x.a + ',' + x.g + ',' + x.c + ',' + cpmOf(x.c).toFixed(2) + '\n' : k + '\n';
      });
      mime = 'text/csv;charset=utf-8;';
    } else if (fmt === 'json') {
      content = JSON.stringify({
        sujet: state.title, genere_le: new Date().toISOString(), donnees_indicatives: state.hasMetrics,
        mots_cles: state.items.map(function (x) {
          return state.hasMetrics ? { mot_cle: x.k, volume_regional: x.a, volume_global: x.g, cpc: x.c, cpm_estime: +cpmOf(x.c).toFixed(2) } : { mot_cle: x.k };
        })
      }, null, 2);
      mime = 'application/json;charset=utf-8;';
    } else {
      state.items.forEach(function (x) {
        content += state.hasMetrics ? x.k + ' | vol. rég. ' + x.a + ' | vol. global ' + x.g + ' | CPC ' + x.c + ' $ | CPM estimé ' + cpmOf(x.c).toFixed(2) + ' $\n' : x.k + '\n';
      });
    }
    var url = URL.createObjectURL(new Blob([content], { type: mime }));
    var a = document.createElement('a');
    a.href = url; a.download = base + '.' + fmt;
    document.body.appendChild(a); a.click(); document.body.removeChild(a);
    URL.revokeObjectURL(url);
    say('Fichier ' + base + '.' + fmt + ' téléchargé.');
  };

  window.kwResetAll = function () {
    state.items = []; state.filter = ''; state.title = '';
    elInput.value = ''; elFilter.value = '';
    elResults.classList.remove('active'); elBanner.classList.remove('active');
    elContent.innerHTML = ''; elStats.innerHTML = '';
    hideError(); markNiche(null); elInput.focus();
  };

  elBtn.addEventListener('click', runSearch);
  elInput.addEventListener('keydown', function (e) { if (e.key === 'Enter') { e.preventDefault(); runSearch(); } });
  var ft;
  elFilter.addEventListener('input', function () {
    clearTimeout(ft);
    var v = this.value;
    ft = setTimeout(function () { state.filter = v; if (state.items.length) renderList(); }, 150);
  });
  elSort.addEventListener('change', function () { state.sort = this.value; if (state.items.length) renderList(); });

  buildNiches();
})();

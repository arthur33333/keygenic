/* ===================================================
   CONFIGURATION — À MODIFIER AVANT LA MISE EN LIGNE
   Adresse qui reçoit les messages du formulaire /contact/.
   Tant qu'elle n'est pas remplacée, le formulaire affiche une erreur.
=================================================== */
const CONTACT_EMAIL = "YOUR_EMAIL@example.com";

(function () {
  'use strict';
  var nav = document.getElementById('siteNav');
  var burger = document.getElementById('siteBurger');
  var drop = document.getElementById('siteDrop');
  var dropBtn = document.getElementById('siteDropBtn');
  var topBtn = document.getElementById('siteTopBtn');

  if (burger && nav) {
    burger.addEventListener('click', function (e) {
      e.stopPropagation();
      var open = nav.classList.toggle('open');
      burger.setAttribute('aria-expanded', String(open));
    });
  }
  if (dropBtn && drop) {
    dropBtn.addEventListener('click', function (e) {
      e.preventDefault(); e.stopPropagation();
      var open = drop.classList.toggle('open');
      dropBtn.setAttribute('aria-expanded', String(open));
    });
    document.addEventListener('click', function (e) {
      if (!drop.contains(e.target)) { drop.classList.remove('open'); dropBtn.setAttribute('aria-expanded', 'false'); }
    });
  }
  document.addEventListener('keydown', function (e) {
    if (e.key === 'Escape') {
      if (nav) nav.classList.remove('open');
      if (drop) drop.classList.remove('open');
    }
  });

  window.addEventListener('scroll', function () {
    if (topBtn) topBtn.classList.toggle('show', window.pageYOffset > 500);
  }, { passive: true });
  if (topBtn) topBtn.addEventListener('click', function () { window.scrollTo({ top: 0, behavior: 'smooth' }); });

  /* ---- Formulaire de contact (mailto) ---- */
  var form = document.getElementById('contactForm');
  if (form) {
    form.addEventListener('submit', function (e) {
      e.preventDefault();
      var status = document.getElementById('formStatus');
      function show(msg, cls) { status.textContent = msg; status.className = 'form-status visible ' + cls; }
      if (/YOUR_EMAIL|example\.com$/i.test(CONTACT_EMAIL)) {
        show("Le formulaire n'est pas encore configuré. Merci de réessayer plus tard.", 'error');
        return;
      }
      var name = form.elements['name'].value.trim();
      var email = form.elements['email'].value.trim();
      var subject = form.elements['subject'].value;
      var message = form.elements['message'].value.trim();
      var body = 'Nom : ' + name + '\nE-mail : ' + email + '\nSujet : ' + subject + '\n\nMessage :\n' + message;
      window.location.href = 'mailto:' + CONTACT_EMAIL + '?subject=' + encodeURIComponent('[Keyword Profit Pro] ' + subject) + '&body=' + encodeURIComponent(body);
      show("Votre application e-mail devrait s'ouvrir avec un message pré-rempli. Sinon, écrivez-nous directement à " + CONTACT_EMAIL + '.', 'ok');
    });
  }
})();

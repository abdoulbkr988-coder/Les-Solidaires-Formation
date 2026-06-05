
// ---- MENU MOBILE ----
function toggleMenu() {
  const menu = document.getElementById('mobileMenu');
  if (menu) menu.classList.toggle('open');
}

// Fermer le menu si on clique en dehors
document.addEventListener('click', function (e) {
  const menu = document.getElementById('mobileMenu');
  const burger = document.querySelector('.burger');
  if (menu && burger && !menu.contains(e.target) && !burger.contains(e.target)) {
    menu.classList.remove('open');
  }
});

// ---- SCROLL REVEAL ----
const observer = new IntersectionObserver((entries) => {
  entries.forEach(entry => {
    if (entry.isIntersecting) {
      entry.target.classList.add('visible');
    }
  });
}, { threshold: 0.12 });

document.querySelectorAll('.reveal').forEach(el => observer.observe(el));

// ---- UTILS VALIDATION ----

function showError(inputId, message) {
  const input = document.getElementById(inputId);
  const errEl = document.getElementById('err-' + inputId);
  if (input) { input.classList.add('invalid'); input.classList.remove('valid'); }
  if (errEl) errEl.textContent = message;
}

function showValid(inputId) {
  const input = document.getElementById(inputId);
  const errEl = document.getElementById('err-' + inputId);
  if (input) { input.classList.remove('invalid'); input.classList.add('valid'); }
  if (errEl) errEl.textContent = '';
}

function getValue(id) {
  const el = document.getElementById(id);
  return el ? el.value.trim() : '';
}

// ---- REGEX PAR CHAMP ----

/**
 * Nom et Prénom :
 * - Lettres uniquement (latines + accentuées + africaines courantes)
 * - Espaces, tirets et apostrophes autorisés (pour noms composés : Jean-Pierre, N'Guessan)
 * - Au moins 2 mots (prénom ET nom), chaque mot min. 2 lettres
 * - Aucun chiffre ni caractère spécial
 */
const REGEX_NOM = /^[A-Za-zÀ-ÖØ-öø-ÿ]{2,}(?:['\- ][A-Za-zÀ-ÖØ-öø-ÿ]{2,})+$/;

function isValidNom(nom) {
  return REGEX_NOM.test(nom.trim());
}

/**
 * Email :
 * - Format standard : local@domaine.extension
 * - Local : lettres, chiffres, points, tirets, underscores, plus
 * - Domaine : lettres, chiffres, tirets
 * - Extension : 2 à 6 lettres (com, fr, bj, org, gouv, etc.)
 * - Pas de doubles points, pas de point en début ou fin de local
 */
const REGEX_EMAIL = /^[a-zA-Z0-9]+([._+-][a-zA-Z0-9]+)*@[a-zA-Z0-9-]+(\.[a-zA-Z0-9-]+)*\.[a-zA-Z]{2,6}$/;

function isValidEmail(email) {
  return REGEX_EMAIL.test(email.trim());
}

/**
 * Téléphone :
 * - Optionnellement un indicatif pays : +229, +33, etc. (+ suivi de 1 à 3 chiffres)
 * - Puis des groupes de chiffres séparés par espaces, points ou tirets
 * - Total de chiffres : entre 8 et 15 (norme internationale ITU-T E.164)
 */
const REGEX_PHONE = /^(\+\d{1,3}[\s.-]?)?(\d[\s.-]?){8,14}\d$/;

function isValidPhone(phone) {
  const cleaned = phone.trim();
  const digitsOnly = cleaned.replace(/\D/g, '');
  return REGEX_PHONE.test(cleaned) && digitsOnly.length >= 8 && digitsOnly.length <= 15;
}

/**
 * Sujet du message :
 * - Lettres, chiffres, espaces et ponctuation courante
 * - Minimum 5 caractères, maximum 120
 * - Interdit : balises HTML, caractères de contrôle
 */
const REGEX_SUJET = /^[A-Za-zÀ-ÖØ-öø-ÿ0-9 ,.''\-!?()«»:]{5,120}$/;

function isValidSujet(sujet) {
  return REGEX_SUJET.test(sujet.trim());
}

/**
 * Message :
 * - Tout caractère sauf balises HTML (<, >)
 * - Minimum 20 caractères, maximum 2000
 */
const REGEX_MESSAGE = /^[^<>]{20,2000}$/;

function isValidMessage(msg) {
  return REGEX_MESSAGE.test(msg.trim());
}

/**
 * Date de naissance :
 * - Vérification : pas dans le futur, âge minimum 16 ans
 */
function isAdult(dateStr) {
  if (!dateStr) return false;
  const birth = new Date(dateStr);
  const today = new Date();
  const age = today.getFullYear() - birth.getFullYear();
  const m = today.getMonth() - birth.getMonth();
  const adjusted = m < 0 || (m === 0 && today.getDate() < birth.getDate()) ? age - 1 : age;
  return adjusted >= 16;
}

function isFutureDate(dateStr) {
  if (!dateStr) return false;
  return new Date(dateStr) > new Date();
}

// ========== FORMULAIRE INSCRIPTION ==========

const inscForm = document.getElementById('inscriptionForm');
if (inscForm) {

  // Validation en temps réel
  document.getElementById('nomPrenom')?.addEventListener('input', function () {
    const v = this.value.trim();
    if (!v) showError('nomPrenom', 'Ce champ est obligatoire.');
    else if (!isValidNom(v)) showError('nomPrenom', 'Lettres uniquement, entrez un prénom ET un nom (ex : Koffi Mensah).');
    else showValid('nomPrenom');
  });

  document.getElementById('emailInsc')?.addEventListener('input', function () {
    const v = this.value.trim();
    if (!v) showError('emailInsc', 'Ce champ est obligatoire.');
    else if (!isValidEmail(v)) showError('emailInsc', 'Email invalide (ex : nom@domaine.com).');
    else showValid('emailInsc');
  });

  document.getElementById('telephone')?.addEventListener('input', function () {
    const v = this.value.trim();
    if (!v) showError('telephone', 'Ce champ est obligatoire.');
    else if (!isValidPhone(v)) showError('telephone', 'Numéro invalide (ex : +229 01 23 45 67 89 ou 01 23 45 67).');
    else showValid('telephone');
  });

  document.getElementById('filiere')?.addEventListener('change', function () {
    if (!this.value) showError('filiere', 'Veuillez choisir une filière.');
    else showValid('filiere');
  });

  document.getElementById('dateNaissance')?.addEventListener('change', function () {
    if (!this.value) {
      showError('dateNaissance', 'Veuillez entrer votre date de naissance.');
    } else if (isFutureDate(this.value)) {
      showError('dateNaissance', 'La date de naissance ne peut pas être dans le futur.');
    } else if (!isAdult(this.value)) {
      showError('dateNaissance', 'Vous devez avoir au moins 16 ans pour vous inscrire.');
    } else {
      showValid('dateNaissance');
    }
  });

  // Soumission
  inscForm.addEventListener('submit', async function (e) {
    e.preventDefault();
    let valid = true;

    const nomPrenom     = getValue('nomPrenom');
    const emailInsc     = getValue('emailInsc');
    const telephone     = getValue('telephone');
    const filiere       = getValue('filiere');
    const dateNaissance = getValue('dateNaissance');

    // Nom et Prénom
    if (!nomPrenom) {
      showError('nomPrenom', 'Ce champ est obligatoire.');
      valid = false;
    } else if (!isValidNom(nomPrenom)) {
      showError('nomPrenom', 'Lettres uniquement, entrez un prénom ET un nom (ex : Koffi Mensah).');
      valid = false;
    } else { showValid('nomPrenom'); }

    // Email
    if (!emailInsc) {
      showError('emailInsc', 'Ce champ est obligatoire.');
      valid = false;
    } else if (!isValidEmail(emailInsc)) {
      showError('emailInsc', 'Email invalide (ex : nom@domaine.com).');
      valid = false;
    } else { showValid('emailInsc'); }

    // Téléphone
    if (!telephone) {
      showError('telephone', 'Ce champ est obligatoire.');
      valid = false;
    } else if (!isValidPhone(telephone)) {
      showError('telephone', 'Numéro invalide (ex : +229 01 23 45 67 89 ou 01 23 45 67).');
      valid = false;
    } else { showValid('telephone'); }

    // Filière
    if (!filiere) {
      showError('filiere', 'Veuillez sélectionner une filière de formation.');
      valid = false;
    } else { showValid('filiere'); }

    // Date de naissance
    if (!dateNaissance) {
      showError('dateNaissance', 'Veuillez entrer votre date de naissance.');
      valid = false;
    } else if (isFutureDate(dateNaissance)) {
      showError('dateNaissance', 'La date de naissance ne peut pas être dans le futur.');
      valid = false;
    } else if (!isAdult(dateNaissance)) {
      showError('dateNaissance', 'Vous devez avoir au moins 16 ans pour vous inscrire.');
      valid = false;
    } else { showValid('dateNaissance'); }

    if (!valid) {
      // Scroller vers la première erreur
      const firstErr = inscForm.querySelector('.invalid');
      if (firstErr) firstErr.scrollIntoView({ behavior: 'smooth', block: 'center' });
      return;
    }

    // ── Envoi au serveur ──
    const btn = document.getElementById('btnInscription');
    if (btn) {
      btn.disabled = true;
      btn.querySelector('.btn-text').textContent = 'Envoi en cours…';
    }

    try {
      const reponse = await fetch('/api/inscription', {
        method : 'POST',
        headers: { 'Content-Type': 'application/json' },
        body   : JSON.stringify({
          nomPrenom    : nomPrenom,
          email        : emailInsc,
          telephone    : telephone,
          filiere      : filiere,
          dateNaissance: dateNaissance,
        }),
      });

      const resultat = await reponse.json();

      if (resultat.succes) {
        // Afficher le message de succès renvoyé par le serveur
        inscForm.querySelectorAll('.form-group, .btn-submit').forEach(el => el.style.display = 'none');
        const successEl = document.getElementById('successInscription');
        if (successEl) {
          successEl.querySelector('p').textContent = resultat.message;
          successEl.style.display = 'block';
        }
      } else {
        // Afficher les erreurs de validation renvoyées par le serveur
        const msgs = resultat.erreurs ? resultat.erreurs.join('\n') : (resultat.message || 'Erreur inconnue.');
        alert('⚠️ Erreur :\n' + msgs);
        if (btn) { btn.disabled = false; btn.querySelector('.btn-text').textContent = 'Soumettre ma candidature'; }
      }

    } catch (err) {
      alert('❌ Impossible de joindre le serveur. Vérifiez votre connexion.');
      console.error('[Inscription] Erreur fetch :', err);
      if (btn) { btn.disabled = false; btn.querySelector('.btn-text').textContent = 'Soumettre ma candidature'; }
    }
  });
}

// ========== FORMULAIRE CONTACT ==========

const contactForm = document.getElementById('contactForm');
if (contactForm) {

  // Validation en temps réel
  document.getElementById('nomPrenomContact')?.addEventListener('input', function () {
    const v = this.value.trim();
    if (!v) showError('nomPrenomContact', 'Ce champ est obligatoire.');
    else if (!isValidNom(v)) showError('nomPrenomContact', 'Lettres uniquement, entrez un prénom ET un nom (ex : Koffi Mensah).');
    else showValid('nomPrenomContact');
  });

  document.getElementById('emailContact')?.addEventListener('input', function () {
    const v = this.value.trim();
    if (!v) showError('emailContact', 'Ce champ est obligatoire.');
    else if (!isValidEmail(v)) showError('emailContact', 'Email invalide (ex : nom@domaine.com).');
    else showValid('emailContact');
  });

  document.getElementById('sujet')?.addEventListener('input', function () {
    const v = this.value.trim();
    if (!v) showError('sujet', 'Ce champ est obligatoire.');
    else if (v.length < 5) showError('sujet', 'Le sujet doit contenir au moins 5 caractères.');
    else if (!isValidSujet(v)) showError('sujet', 'Le sujet contient des caractères non autorisés.');
    else showValid('sujet');
  });

  document.getElementById('message')?.addEventListener('input', function () {
    const v = this.value.trim();
    if (!v) showError('message', 'Ce champ est obligatoire.');
    else if (v.length < 20) showError('message', `Message trop court (${v.length}/20 caractères minimum).`);
    else if (!isValidMessage(v)) showError('message', 'Le message ne doit pas contenir de balises HTML.');
    else showValid('message');
  });

  // Soumission
  contactForm.addEventListener('submit', async function (e) {
    e.preventDefault();
    let valid = true;

    const nomPrenomContact = getValue('nomPrenomContact');
    const emailContact     = getValue('emailContact');
    const sujet            = getValue('sujet');
    const message          = getValue('message');

    // Nom et Prénom
    if (!nomPrenomContact) {
      showError('nomPrenomContact', 'Ce champ est obligatoire.');
      valid = false;
    } else if (!isValidNom(nomPrenomContact)) {
      showError('nomPrenomContact', 'Lettres uniquement, entrez un prénom ET un nom (ex : Koffi Mensah).');
      valid = false;
    } else { showValid('nomPrenomContact'); }

    // Email
    if (!emailContact) {
      showError('emailContact', 'Ce champ est obligatoire.');
      valid = false;
    } else if (!isValidEmail(emailContact)) {
      showError('emailContact', 'Email invalide (ex : nom@domaine.com).');
      valid = false;
    } else { showValid('emailContact'); }

    // Sujet
    if (!sujet) {
      showError('sujet', 'Ce champ est obligatoire.');
      valid = false;
    } else if (sujet.length < 5) {
      showError('sujet', 'Le sujet doit contenir au moins 5 caractères.');
      valid = false;
    } else if (!isValidSujet(sujet)) {
      showError('sujet', 'Le sujet contient des caractères non autorisés.');
      valid = false;
    } else { showValid('sujet'); }

    // Message
    if (!message) {
      showError('message', 'Ce champ est obligatoire.');
      valid = false;
    } else if (message.length < 20) {
      showError('message', `Message trop court (${message.length}/20 caractères minimum).`);
      valid = false;
    } else if (!isValidMessage(message)) {
      showError('message', 'Le message ne doit pas contenir de balises HTML.');
      valid = false;
    } else { showValid('message'); }

    if (!valid) {
      const firstErr = contactForm.querySelector('.invalid');
      if (firstErr) firstErr.scrollIntoView({ behavior: 'smooth', block: 'center' });
      return;
    }

    // ── Envoi au serveur ──
    const btn = document.getElementById('btnContact');
    if (btn) {
      btn.disabled = true;
      btn.querySelector('.btn-text').textContent = 'Envoi en cours…';
    }

    try {
      const reponse = await fetch('/api/contact', {
        method : 'POST',
        headers: { 'Content-Type': 'application/json' },
        body   : JSON.stringify({
          nomPrenom: nomPrenomContact,
          email    : emailContact,
          sujet    : sujet,
          message  : message,
        }),
      });

      const resultat = await reponse.json();

      if (resultat.succes) {
        contactForm.querySelectorAll('.form-group, .btn-submit').forEach(el => el.style.display = 'none');
        const successEl = document.getElementById('successContact');
        if (successEl) {
          successEl.querySelector('p').textContent = resultat.message;
          successEl.style.display = 'block';
        }
      } else {
        const msgs = resultat.erreurs ? resultat.erreurs.join('\n') : (resultat.message || 'Erreur inconnue.');
        alert('⚠️ Erreur :\n' + msgs);
        if (btn) { btn.disabled = false; btn.querySelector('.btn-text').textContent = 'Envoyer le message'; }
      }

    } catch (err) {
      alert('❌ Impossible de joindre le serveur. Vérifiez votre connexion.');
      console.error('[Contact] Erreur fetch :', err);
      if (btn) { btn.disabled = false; btn.querySelector('.btn-text').textContent = 'Envoyer le message'; }
    }
  });
}
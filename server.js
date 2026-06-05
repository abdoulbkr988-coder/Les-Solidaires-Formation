
const http = require('http');
const fs   = require('fs');
const path = require('path');

// ── Configuration ───────────────────────────────────
const PORT         = 3000;
const STATIC_DIR   = path.join(__dirname);           // dossier des fichiers du site
const INSC_FILE    = path.join(__dirname, 'data', 'inscriptions.json');
const CONTACT_FILE = path.join(__dirname, 'data', 'contacts.json');

// ── Types MIME pour les fichiers statiques ──────────
const MIME_TYPES = {
  '.html': 'text/html; charset=utf-8',
  '.css' : 'text/css; charset=utf-8',
  '.js'  : 'application/javascript; charset=utf-8',
  '.json': 'application/json; charset=utf-8',
  '.png' : 'image/png',
  '.jpg' : 'image/jpeg',
  '.jpeg': 'image/jpeg',
  '.svg' : 'image/svg+xml',
  '.ico' : 'image/x-icon',
  '.woff': 'font/woff',
  '.woff2': 'font/woff2',
};

// ── Initialisation du dossier et des fichiers JSON ──
function initDataFiles() {
  const dataDir = path.join(__dirname, 'data');

  // Créer le dossier /data s'il n'existe pas
  if (!fs.existsSync(dataDir)) {
    fs.mkdirSync(dataDir);
    console.log('[INIT] Dossier /data créé.');
  }

  // Créer inscriptions.json s'il n'existe pas
  if (!fs.existsSync(INSC_FILE)) {
    fs.writeFileSync(INSC_FILE, JSON.stringify([], null, 2), 'utf-8');
    console.log('[INIT] Fichier inscriptions.json créé.');
  }

  // Créer contacts.json s'il n'existe pas
  if (!fs.existsSync(CONTACT_FILE)) {
    fs.writeFileSync(CONTACT_FILE, JSON.stringify([], null, 2), 'utf-8');
    console.log('[INIT] Fichier contacts.json créé.');
  }
}

// ── Lire le corps d'une requête POST (retourne une Promise) ──
function readBody(req) {
  return new Promise((resolve, reject) => {
    let body = '';
    req.on('data', chunk => {
      body += chunk.toString();
      // Sécurité : limiter à 100 Ko
      if (body.length > 100 * 1024) {
        req.destroy();
        reject(new Error('Données trop volumineuses.'));
      }
    });
    req.on('end',   () => resolve(body));
    req.on('error', err => reject(err));
  });
}

// ── Lire un fichier JSON existant ──
function lireJSON(fichier) {
  try {
    const contenu = fs.readFileSync(fichier, 'utf-8');
    return JSON.parse(contenu);
  } catch {
    return [];  // si le fichier est vide ou corrompu, on repart d'un tableau vide
  }
}

// ── Ajouter une entrée et sauvegarder le fichier JSON ──
function ajouterEntree(fichier, nouvelleEntree) {
  const donnees = lireJSON(fichier);
  donnees.push(nouvelleEntree);
  fs.writeFileSync(fichier, JSON.stringify(donnees, null, 2), 'utf-8');
}

// ── Envoyer une réponse JSON ──
function repondreJSON(res, statusCode, payload) {
  const corps = JSON.stringify(payload);
  res.writeHead(statusCode, {
    'Content-Type' : 'application/json; charset=utf-8',
    'Content-Length': Buffer.byteLength(corps),
    'Access-Control-Allow-Origin': '*',
  });
  res.end(corps);
}

// ── Envoyer une réponse d'erreur ──
function repondreErreur(res, statusCode, message) {
  repondreJSON(res, statusCode, { succes: false, message });
}

// ── Servir un fichier statique ──
function servirFichier(res, filePath) {
  fs.readFile(filePath, (err, data) => {
    if (err) {
      res.writeHead(404, { 'Content-Type': 'text/plain; charset=utf-8' });
      res.end('404 — Fichier introuvable');
      return;
    }
    const ext      = path.extname(filePath).toLowerCase();
    const mimeType = MIME_TYPES[ext] || 'application/octet-stream';
    res.writeHead(200, { 'Content-Type': mimeType });
    res.end(data);
  });
}

// ── Validation côté serveur ──────────────────────────
const REGEX_NOM     = /^[A-Za-zÀ-ÖØ-öø-ÿ]{2,}(?:['\- ][A-Za-zÀ-ÖØ-öø-ÿ]{2,})+$/;
const REGEX_EMAIL   = /^[a-zA-Z0-9]+([._+-][a-zA-Z0-9]+)*@[a-zA-Z0-9-]+(\.[a-zA-Z0-9-]+)*\.[a-zA-Z]{2,6}$/;
const REGEX_PHONE   = /^(\+\d{1,3}[\s.-]?)?(\d[\s.-]?){8,14}\d$/;
const REGEX_SUJET   = /^[A-Za-zÀ-ÖØ-öø-ÿ0-9 ,.''\-!?()«»:]{5,120}$/;
const REGEX_MESSAGE = /^[^<>]{20,2000}$/;

const FILIERES_VALIDES = [
  'informatique', 'gestion', 'sante',
  'marketing', 'electricite', 'hotellerie'
];

function validerInscription(d) {
  const erreurs = [];
  if (!d.nomPrenom || !REGEX_NOM.test(d.nomPrenom.trim()))
    erreurs.push('Nom et prénom invalides (lettres uniquement, prénom + nom requis).');
  if (!d.email || !REGEX_EMAIL.test(d.email.trim()))
    erreurs.push('Adresse email invalide.');
  if (!d.telephone || !REGEX_PHONE.test(d.telephone.trim()))
    erreurs.push('Numéro de téléphone invalide.');
  if (!d.filiere || !FILIERES_VALIDES.includes(d.filiere))
    erreurs.push('Filière invalide ou non sélectionnée.');
  if (!d.dateNaissance)
    erreurs.push('Date de naissance manquante.');
  else {
    const naissance = new Date(d.dateNaissance);
    const today     = new Date();
    if (naissance > today)
      erreurs.push('La date de naissance ne peut pas être dans le futur.');
    else {
      const age = today.getFullYear() - naissance.getFullYear() -
        (today < new Date(today.getFullYear(), naissance.getMonth(), naissance.getDate()) ? 1 : 0);
      if (age < 16) erreurs.push('Vous devez avoir au moins 16 ans.');
    }
  }
  return erreurs;
}

function validerContact(d) {
  const erreurs = [];
  if (!d.nomPrenom || !REGEX_NOM.test(d.nomPrenom.trim()))
    erreurs.push('Nom et prénom invalides (lettres uniquement, prénom + nom requis).');
  if (!d.email || !REGEX_EMAIL.test(d.email.trim()))
    erreurs.push('Adresse email invalide.');
  if (!d.sujet || !REGEX_SUJET.test(d.sujet.trim()))
    erreurs.push('Sujet invalide (5 à 120 caractères, sans balises HTML).');
  if (!d.message || !REGEX_MESSAGE.test(d.message.trim()))
    erreurs.push('Message invalide (20 à 2000 caractères, sans balises HTML).');
  return erreurs;
}

// ── Routeur principal ────────────────────────────────
async function routeur(req, res) {
  const methode = req.method.toUpperCase();
  const url     = req.url.split('?')[0]; // ignorer les query strings

  console.log(`[${new Date().toLocaleTimeString('fr-FR')}] ${methode} ${url}`);

  // ── OPTIONS (pré-vol CORS) ──
  if (methode === 'OPTIONS') {
    res.writeHead(204, {
      'Access-Control-Allow-Origin' : '*',
      'Access-Control-Allow-Methods': 'GET, POST, OPTIONS',
      'Access-Control-Allow-Headers': 'Content-Type',
    });
    res.end();
    return;
  }

  // ══════════════════════════════════
  //  POST /api/inscription
  // ══════════════════════════════════
  if (methode === 'POST' && url === '/api/inscription') {
    let body;
    try {
      body = await readBody(req);
    } catch (err) {
      return repondreErreur(res, 400, err.message);
    }

    let donnees;
    try {
      donnees = JSON.parse(body);
    } catch {
      return repondreErreur(res, 400, 'Corps de la requête JSON invalide.');
    }

    const erreurs = validerInscription(donnees);
    if (erreurs.length > 0) {
      return repondreJSON(res, 422, { succes: false, erreurs });
    }

    // Construire l'entrée à sauvegarder
    const entree = {
      id           : Date.now(),
      nomPrenom    : donnees.nomPrenom.trim(),
      email        : donnees.email.trim().toLowerCase(),
      telephone    : donnees.telephone.trim(),
      filiere      : donnees.filiere,
      dateNaissance: donnees.dateNaissance,
      dateInscription: new Date().toISOString(),
    };

    try {
      ajouterEntree(INSC_FILE, entree);
    } catch (err) {
      console.error('[ERREUR] Écriture inscriptions.json :', err.message);
      return repondreErreur(res, 500, 'Erreur serveur lors de l\'enregistrement.');
    }

    console.log(`[INSCRIPTION] ${entree.nomPrenom} — ${entree.filiere}`);
    return repondreJSON(res, 201, {
      succes : true,
      message: `Inscription enregistrée avec succès ! Bienvenue, ${entree.nomPrenom}.`,
      id     : entree.id,
    });
  }

  // ══════════════════════════════════
  //  POST /api/contact
  // ══════════════════════════════════
  if (methode === 'POST' && url === '/api/contact') {
    let body;
    try {
      body = await readBody(req);
    } catch (err) {
      return repondreErreur(res, 400, err.message);
    }

    let donnees;
    try {
      donnees = JSON.parse(body);
    } catch {
      return repondreErreur(res, 400, 'Corps de la requête JSON invalide.');
    }

    const erreurs = validerContact(donnees);
    if (erreurs.length > 0) {
      return repondreJSON(res, 422, { succes: false, erreurs });
    }

    const entree = {
      id      : Date.now(),
      nomPrenom: donnees.nomPrenom.trim(),
      email   : donnees.email.trim().toLowerCase(),
      sujet   : donnees.sujet.trim(),
      message : donnees.message.trim(),
      dateEnvoi: new Date().toISOString(),
    };

    try {
      ajouterEntree(CONTACT_FILE, entree);
    } catch (err) {
      console.error('[ERREUR] Écriture contacts.json :', err.message);
      return repondreErreur(res, 500, 'Erreur serveur lors de l\'enregistrement.');
    }

    console.log(`[CONTACT] ${entree.nomPrenom} — ${entree.sujet}`);
    return repondreJSON(res, 201, {
      succes : true,
      message: `Message reçu, ${entree.nomPrenom} ! Nous vous répondrons très prochainement.`,
    });
  }

  // ══════════════════════════════════
  //  GET — Fichiers statiques
  // ══════════════════════════════════
  if (methode === 'GET') {
    // Sécurité : bloquer les chemins qui remontent dans l'arborescence (../)
    const urlDecodee = decodeURIComponent(url);
    if (urlDecodee.includes('..')) {
      res.writeHead(403, { 'Content-Type': 'text/plain' });
      res.end('403 — Accès interdit');
      return;
    }

    // Bloquer l'accès direct aux fichiers JSON de données
    if (url.startsWith('/data/')) {
      res.writeHead(403, { 'Content-Type': 'text/plain' });
      res.end('403 — Accès interdit');
      return;
    }

    // / → index.html
    let fichier = url === '/' ? '/index.html' : url;
    const filePath = path.join(STATIC_DIR, fichier);

    servirFichier(res, filePath);
    return;
  }

  // ── Route introuvable ──
  res.writeHead(404, { 'Content-Type': 'text/plain; charset=utf-8' });
  res.end('404 — Route introuvable');
}

// ── Démarrage du serveur ─────────────────────────────
initDataFiles();

const serveur = http.createServer(routeur);

serveur.listen(PORT, () => {
  console.log('');
  console.log('LES SOLIDAIRES FORMATION — Serveur');
  console.log(`http://localhost:${PORT}`);
  console.log('');
  console.log('GET  /               → index.html');
  console.log('GET  /contact.html   → contact.html');
  console.log('POST /api/inscription → inscriptions');
  console.log(' POST /api/contact     → contacts');
  console.log('');
});

serveur.on('error', (err) => {
  if (err.code === 'EADDRINUSE') {
    console.error(`[ERREUR] Le port ${PORT} est déjà utilisé. Changez PORT dans server.js.`);
  } else {
    console.error('[ERREUR] Serveur :', err.message);
  }
  process.exit(1);
});
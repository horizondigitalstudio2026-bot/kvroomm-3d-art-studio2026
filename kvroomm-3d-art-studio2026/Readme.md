# Kvroomm 3D Art Studio (version HTML statique + API JSON)

Plateforme de partage et de vente d'oeuvres d'art 3D, inspirée de Pinterest — design futuriste, sombre, accents bleu électrique et violet.

**Changement important par rapport à la version précédente :** les pages ne sont plus des templates EJS rendus par le serveur, ce sont maintenant de **vraies pages `.html` statiques**, servies telles quelles. Tout le contenu dynamique (statistiques, galerie, boutique, détail d'une œuvre) est chargé en JavaScript via `fetch()` depuis une petite API JSON (`/api/...`) fournie par le serveur Express.

## Installation

```bash
cd kvroomm-3d-art-studio
npm install
cp .env.example .env
# Ouvrez .env et changez au minimum : SESSION_SECRET, FOUNDER_EMAIL, FOUNDER_PASSWORD
npm run seed            # crée automatiquement le compte fondateur
npm run seed:samples    # (optionnel) ajoute 12 oeuvres d'exemple à la boutique
npm start                # ou "npm run dev" avec nodemon
```

Le site sera accessible sur **http://localhost:3000** (redirige vers `intro.html`).

### Remplacer la vidéo de présentation
Déposez votre propre fichier vidéo (max. 20 secondes), avec exactement ce nom :
```
public/assets/intro-video.mp4
```

## Structure du projet

```
kvroomm-3d-art-studio/
├── .env.example              → à renommer en .env et à completer
├── package.json
├── server.js                  # sert le HTML statique + l'API JSON
├── database/
│   ├── schema.sql              # 16 tables + relations
│   ├── db.js
│   ├── seed.js                 # crée le compte fondateur
│   └── seed-samples.js         # 12 oeuvres de démonstration
├── controllers/
│   └── apiController.js        # toute la logique dynamique, en JSON
├── routes/
│   └── api.js                  # routes /api/...
├── middlewares/
│   └── auth.js
├── config/
│   └── countries.js
└── public/                     # TOUT ce qui est servi tel quel au navigateur
    ├── intro.html               # page d'introduction (9s)
    ├── index.html                # page d'accueil
    ├── shop.html                  # boutique (grille Masonry)
    ├── artwork.html                # détail d'une œuvre (via ?uuid=...)
    ├── 404.html
    ├── css/
    │   ├── variables.css           # palette de couleurs, typographie
    │   ├── main.css                 # styles globaux, header, footer
    │   ├── intro.css
    │   ├── home.css
    │   └── shop.css
    ├── js/
    │   ├── main.js                  # menu mobile + session (connecté/invité)
    │   ├── intro.js                  # minuteur 9s de l'intro
    │   ├── home.js                    # charge stats/galerie/catégories
    │   ├── shop.js                     # charge la boutique + filtres
    │   └── artwork.js                   # charge le détail d'une œuvre
    └── assets/
        └── images/
            ├── samples/                  # sample-3d-01.jpg à sample-3d-12.jpg
            └── icons/                     # favicon, avatar par défaut, poster vidéo
```

## Où placer chaque fichier

Recréez exactement les dossiers ci-dessus. Points d'attention :

- **`public/`** est le seul dossier visible du navigateur. Toutes les pages `.html`, `.css`, `.js` et `assets/` doivent être dedans.
- **`database/`, `controllers/`, `routes/`, `middlewares/`, `config/`** restent côté serveur (jamais accessibles directement par le navigateur).
- Le fichier vidéo va dans `public/assets/intro-video.mp4` (à la racine de `assets/`, pas dans `images/`).

## Ce que vous devez changer

| Fichier | Action |
|---|---|
| `.env.example` → renommez en `.env` | Changez `SESSION_SECRET`, `FOUNDER_EMAIL`, `FOUNDER_PASSWORD` |
| `public/assets/intro-video.mp4` | À ajouter vous-même (votre vidéo, max 20s) |
| `public/assets/images/samples/*.jpg` | Remplaçables par vos vraies œuvres 3D |
| Variables de paiement dans `.env` | À remplir quand vous aurez vos comptes marchands (MonCash, Zelle, PayPal...) |

## Comment ça fonctionne (HTML + API)

Chaque page HTML contient des conteneurs vides (ex. `<div id="popularGrid">`) que le script JS associé remplit au chargement en appelant l'API :

- `index.html` → `js/home.js` → `GET /api/stats`, `GET /api/images/popular`, `GET /api/categories`
- `shop.html` → `js/shop.js` → `GET /api/shop?category=...&type=...&q=...`
- `artwork.html?uuid=...` → `js/artwork.js` → `GET /api/artwork/:uuid`
- Toutes les pages → `js/main.js` → `GET /api/session` (pour afficher les bons liens du menu selon que vous êtes connecté ou non)

## État d'avancement

### ✅ Livré (Module 1, converti en HTML statique)
Architecture, base de données, intro, accueil, boutique + détail d'œuvre.

### 🔜 Prochains modules
Authentification, Publication, ChatVroomm, ChatAS, ChatSAM, Paiement, À propos, Administration — chacun ajoutera ses propres pages `.html` + scripts `.js` + routes `/api/...`, en suivant exactement le même principe que ci-dessus.
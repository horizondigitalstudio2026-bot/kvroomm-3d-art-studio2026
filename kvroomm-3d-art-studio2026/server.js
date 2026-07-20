/**
 * server.js
 * -----------------------------------------------------------
 * Point d'entrée de Kvroomm 3D Art Studio.
 * Sert les pages HTML statiques (public/) et expose l'API
 * JSON (/api/...) consommée par le JavaScript front pour tout
 * le contenu dynamique (statistiques, galerie, boutique...).
 * -----------------------------------------------------------
 */

require('dotenv').config();
const path = require('path');
const express = require('express');
const session = require('express-session');
const SQLiteStore = require('connect-sqlite3')(session);
const helmet = require('helmet');
const compression = require('compression');
const morgan = require('morgan');
const cookieParser = require('cookie-parser');
const http = require('http');
const { Server } = require('socket.io');

const { initSchema } = require('./database/db');
const seedFounder = require('./database/seed');

// ------------------------------------------------------------
// 1. Initialisation de la base de donnees + compte fondateur
// ------------------------------------------------------------
initSchema();
seedFounder().catch((err) => console.error('[Kvroomm] Erreur seed fondateur:', err));

// ------------------------------------------------------------
// 2. Initialisation Express + serveur HTTP + Socket.io
// ------------------------------------------------------------
const app = express();
const server = http.createServer(app);
const io = new Server(server);
app.set('io', io);

// ------------------------------------------------------------
// 3. Middlewares de securite et de performance
// ------------------------------------------------------------
app.use(helmet({ contentSecurityPolicy: false }));
app.use(compression());
app.use(morgan(process.env.NODE_ENV === 'production' ? 'combined' : 'dev'));
app.use(express.json({ limit: '2mb' }));
app.use(express.urlencoded({ extended: true, limit: '2mb' }));
app.use(cookieParser());

// ------------------------------------------------------------
// 4. Sessions (stockees en SQLite, persistantes)
// ------------------------------------------------------------
app.use(session({
    store: new SQLiteStore({ db: 'sessions.sqlite', dir: path.join(__dirname, 'database') }),
    secret: process.env.SESSION_SECRET || 'dev_secret_change_me',
    resave: false,
    saveUninitialized: false,
    cookie: {
        maxAge: 1000 * 60 * 60 * 24 * 7,
        httpOnly: true,
        secure: process.env.NODE_ENV === 'production',
    },
}));

// ------------------------------------------------------------
// 5. API JSON (donnees dynamiques consommees par le HTML)
// ------------------------------------------------------------
app.use('/api', require('./routes/api'));

// Les routes API suivantes seront activees au fur et a mesure des prochains modules :
// app.use('/api/auth', require('./routes/authApi'));
// app.use('/api/admin', require('./routes/adminApi'));
// app.use('/api/chatvroomm', require('./routes/chatvroommApi'));
// app.use('/api/chatas', require('./routes/chatasApi'));
// app.use('/api/chatsam', require('./routes/chatsamApi'));
// app.use('/api/payment', require('./routes/paymentApi'));

// ------------------------------------------------------------
// 6. Fichiers statiques (toutes les pages HTML + assets)
// ------------------------------------------------------------
app.use(express.static(path.join(__dirname, 'public')));

// Page racine "/" -> animation d'introduction
app.get('/', (req, res) => {
    res.sendFile(path.join(__dirname, 'public', 'intro.html'));
});

// ------------------------------------------------------------
// 7. 404 (pour toute route HTML non trouvee)
// ------------------------------------------------------------
app.use((req, res) => {
    res.status(404).sendFile(path.join(__dirname, 'public', '404.html'));
});

// ------------------------------------------------------------
// 8. Socket.io - namespace de base (etendu dans sockets/ au fur et a mesure)
// ------------------------------------------------------------
io.on('connection', (socket) => {
    console.log('[Kvroomm][Socket] Nouvelle connexion:', socket.id);
    socket.on('disconnect', () => {
        console.log('[Kvroomm][Socket] Deconnexion:', socket.id);
    });
});

// ------------------------------------------------------------
// 9. Lancement du serveur
// ------------------------------------------------------------
const PORT = process.env.PORT || 3000;
server.listen(PORT, () => {
    console.log('======================================================');
    console.log(`  Kvroomm 3D Art Studio - serveur demarre`);
    console.log(`  URL locale : http://localhost:${PORT}`);
    console.log('======================================================');
});
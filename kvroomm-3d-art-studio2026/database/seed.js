/**
 * database/seed.js
 * -----------------------------------------------------------
 * Crée automatiquement le compte FONDATEUR à partir des
 * variables d'environnement (.env) si celui-ci n'existe pas
 * encore. Ce compte a tous les droits d'administration.
 *
 * Exécuté automatiquement au démarrage du serveur (server.js)
 * et peut aussi être lancé manuellement via : npm run seed
 * -----------------------------------------------------------
 */

const bcrypt = require('bcrypt');
const { v4: uuidv4 } = require('uuid');
require('dotenv').config();
const { db, initSchema } = require('./db');

async function seedFounder() {
    initSchema();

    const founderEmail = process.env.FOUNDER_EMAIL || 'founder@kvroomm.com';
    const existing = db.prepare('SELECT id FROM users WHERE email = ?').get(founderEmail);

    if (existing) {
        console.log('[Kvroomm] Compte fondateur deja existant, aucune action necessaire.');
        return;
    }

    const saltRounds = parseInt(process.env.BCRYPT_SALT_ROUNDS || '12', 10);
    const passwordHash = await bcrypt.hash(
        process.env.FOUNDER_PASSWORD || 'ChangeMoi123!',
        saltRounds
    );

    const insertUser = db.prepare(`
        INSERT INTO users (uuid, full_name, username, email, password_hash, role, email_verified)
        VALUES (?, ?, ?, ?, ?, 'founder', 1)
    `);

    const result = insertUser.run(
        uuidv4(),
        process.env.FOUNDER_NAME || 'Fondateur Kvroomm',
        'kvroomm_founder',
        founderEmail,
        passwordHash
    );

    db.prepare(`
        INSERT INTO administrators (user_id, permissions, is_founder)
        VALUES (?, 'all', 1)
    `).run(result.lastInsertRowid);

    console.log('======================================================');
    console.log('[Kvroomm] Compte FONDATEUR cree avec succes !');
    console.log('  Email    :', founderEmail);
    console.log('  Mot de passe : celui defini dans .env (FOUNDER_PASSWORD)');
    console.log('  -> Pensez a le changer apres la premiere connexion.');
    console.log('======================================================');
}

// Permet l'exécution directe (npm run seed) ET l'import depuis server.js
if (require.main === module) {
    seedFounder().then(() => process.exit(0));
} else {
    module.exports = seedFounder;
}
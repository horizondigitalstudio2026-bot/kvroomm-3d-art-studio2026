/**
 * database/db.js
 * -----------------------------------------------------------
 * Initialise la connexion SQLite et exécute automatiquement
 * database/schema.sql au démarrage du serveur (création de
 * toutes les tables si elles n'existent pas encore).
 * -----------------------------------------------------------
 */

const Database = require('better-sqlite3');
const fs = require('fs');
const path = require('path');
require('dotenv').config();

const DB_PATH = process.env.DB_PATH || path.join(__dirname, 'kvroomm.sqlite');

// Crée le dossier database/ si besoin (utile si DB_PATH pointe ailleurs)
const dbDir = path.dirname(DB_PATH);
if (!fs.existsSync(dbDir)) {
    fs.mkdirSync(dbDir, { recursive: true });
}

const db = new Database(DB_PATH);
db.pragma('journal_mode = WAL');
db.pragma('foreign_keys = ON');

/**
 * Exécute le fichier schema.sql (idempotent grâce à IF NOT EXISTS)
 */
function initSchema() {
    const schemaPath = path.join(__dirname, 'schema.sql');
    const schema = fs.readFileSync(schemaPath, 'utf8');
    db.exec(schema);

    // Initialise la ligne unique de statistiques si elle n'existe pas
    const statsRow = db.prepare('SELECT id FROM site_stats WHERE id = 1').get();
    if (!statsRow) {
        db.prepare(
            `INSERT INTO site_stats (id, total_artworks, total_artists, total_downloads, total_sales)
             VALUES (1, 0, 0, 0, 0)`
        ).run();
    }

    // Insère les pays autorisés pour ChatSAM si la table est vide
    const countryCount = db.prepare('SELECT COUNT(*) AS c FROM chatsam_allowed_countries').get().c;
    if (countryCount === 0) {
        const insertCountry = db.prepare(
            `INSERT INTO chatsam_allowed_countries (country_name, country_code, phone_prefix)
             VALUES (?, ?, ?)`
        );
        const countries = [
            ['Haiti', 'HT', '+509'],
            ['Etats-Unis', 'US', '+1'],
            ['Canada', 'CA', '+1'],
            ['France', 'FR', '+33'],
            ['Republique Dominicaine', 'DO', '+1809'],
            ['Bresil', 'BR', '+55'],
            ['Mexique', 'MX', '+52'],
        ];
        const insertMany = db.transaction((rows) => {
            for (const row of rows) insertCountry.run(...row);
        });
        insertMany(countries);
    }

    // Insère des catégories de base si la table est vide
    const catCount = db.prepare('SELECT COUNT(*) AS c FROM categories').get().c;
    if (catCount === 0) {
        const insertCat = db.prepare(
            `INSERT INTO categories (name, slug, description, icon) VALUES (?, ?, ?, ?)`
        );
        const categories = [
            ['Personnages 3D', 'personnages-3d', 'Modeles et rendus de personnages 3D', 'user'],
            ['Environnements', 'environnements', 'Scenes et environnements 3D', 'mountain'],
            ['Vehicules', 'vehicules', 'Voitures, vaisseaux et vehicules 3D', 'car'],
            ['Architecture', 'architecture', 'Rendus architecturaux 3D', 'building'],
            ['Abstrait', 'abstrait', 'Art 3D abstrait et experimental', 'shapes'],
            ['Animation', 'animation', 'Sequences et boucles animees 3D', 'film'],
            ['Sculpture Digitale', 'sculpture-digitale', 'Sculpture numerique detaillee', 'gem'],
            ['Textures & Materiaux', 'textures-materiaux', 'Textures PBR et materiaux 3D', 'layers'],
        ];
        const insertMany = db.transaction((rows) => {
            for (const row of rows) insertCat.run(...row);
        });
        insertMany(categories);
    }

    console.log('[Kvroomm] Base de donnees initialisee avec succes ->', DB_PATH);
}

module.exports = { db, initSchema };
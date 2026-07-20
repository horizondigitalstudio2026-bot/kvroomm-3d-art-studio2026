/**
 * database/seed-samples.js
 * -----------------------------------------------------------
 * Peuple la boutique avec les images d'exemple presentes dans
 * public/assets/images/samples/ afin que la grille Masonry ne
 * soit pas vide au premier lancement. A executer une seule fois :
 *
 *   npm run seed:samples
 *
 * Vous pourrez ensuite supprimer ces publications depuis le
 * tableau de bord administrateur, ou les laisser comme demo.
 * -----------------------------------------------------------
 */

const { v4: uuidv4 } = require('uuid');
require('dotenv').config();
const { db, initSchema } = require('./db');

function seedSamples() {
    initSchema();

    const founder = db.prepare("SELECT id FROM users WHERE role = 'founder' LIMIT 1").get();
    if (!founder) {
        console.log('[Kvroomm] Aucun fondateur trouve. Lancez d\'abord "npm run seed".');
        return;
    }

    const already = db.prepare("SELECT COUNT(*) AS c FROM images WHERE submitted_via_chatvroomm = 0 AND seller_email IS NULL AND author_id = ?").get(founder.id).c;
    if (already > 0) {
        console.log('[Kvroomm] Des images d\'exemple existent deja, aucune action necessaire.');
        return;
    }

    const categories = db.prepare('SELECT id FROM categories').all();
    const samples = [
        { file: 'sample-3d-01.jpg', title: 'Fragment cosmique', desc: 'Rendu abstrait de particules en suspension.', paid: 0 },
        { file: 'sample-3d-02.jpg', title: 'Portail violet', desc: 'Environnement 3D stylise, ambiance neon.', paid: 1, price: 12 },
        { file: 'sample-3d-03.jpg', title: 'Structure suspendue', desc: 'Architecture futuriste flottante.', paid: 0 },
        { file: 'sample-3d-04.jpg', title: 'Reseau lumineux', desc: 'Maillage geometrique anime en boucle.', paid: 1, price: 8 },
        { file: 'sample-3d-05.jpg', title: 'Horizon electrique', desc: 'Paysage numerique aux tons bleu/violet.', paid: 0 },
        { file: 'sample-3d-06.jpg', title: 'Noyau digital', desc: 'Sculpture 3D abstraite, rendu haute definition.', paid: 1, price: 15 },
        { file: 'sample-3d-07.jpg', title: 'Constellation fragmentee', desc: 'Composition de formes polygonales.', paid: 0 },
        { file: 'sample-3d-08.jpg', title: 'Vaisseau prototype', desc: 'Concept-art de vehicule futuriste.', paid: 1, price: 20 },
        { file: 'sample-3d-09.jpg', title: 'Matiere spectrale', desc: 'Texture procedurale animee.', paid: 0 },
        { file: 'sample-3d-10.jpg', title: 'Cite verticale', desc: 'Rendu architectural, skyline imaginaire.', paid: 0 },
        { file: 'sample-3d-11.jpg', title: 'Sculpture liquide', desc: 'Etude de formes organiques en 3D.', paid: 1, price: 10 },
        { file: 'sample-3d-12.jpg', title: 'Grille infinie', desc: 'Environnement minimaliste, esthetique wireframe.', paid: 0 },
    ];

    const insert = db.prepare(`
        INSERT INTO images (uuid, author_id, category_id, title, description, file_path, thumbnail_path, format, is_paid, price, status)
        VALUES (?, ?, ?, ?, ?, ?, ?, 'JPG', ?, ?, 'published')
    `);

    const insertMany = db.transaction((rows) => {
        rows.forEach((s, i) => {
            const category = categories[i % categories.length];
            insert.run(
                uuidv4(),
                founder.id,
                category ? category.id : null,
                s.title,
                s.desc,
                `/assets/images/samples/${s.file}`,
                `/assets/images/samples/${s.file}`,
                s.paid,
                s.price || 0
            );
        });
    });
    insertMany(samples);

    db.prepare(`
        UPDATE site_stats SET
            total_artworks = (SELECT COUNT(*) FROM images WHERE status = 'published'),
            total_artists = (SELECT COUNT(DISTINCT author_id) FROM images),
            updated_at = CURRENT_TIMESTAMP
        WHERE id = 1
    `).run();

    console.log(`[Kvroomm] ${samples.length} images d'exemple ajoutees a la boutique.`);
}

if (require.main === module) {
    seedSamples();
    process.exit(0);
} else {
    module.exports = seedSamples;
}
/**
 * controllers/apiController.js
 * -----------------------------------------------------------
 * Toutes les pages étant maintenant du HTML statique, ce
 * contrôleur expose les données dynamiques (statistiques,
 * galerie, catégories, boutique, session...) en JSON.
 * Le JavaScript front (public/js/*.js) consomme cette API
 * via fetch() et injecte le résultat dans le DOM.
 * -----------------------------------------------------------
 */

const { db } = require('../database/db');

/** GET /api/session - renvoie l'utilisateur connecté (ou null) */
function getSession(req, res) {
    const user = req.session && req.session.user ? req.session.user : null;
    res.json({ user });
}

/** GET /api/stats - statistiques globales du site */
function getStats(req, res) {
    const stats = db.prepare('SELECT * FROM site_stats WHERE id = 1').get();
    res.json(stats || { total_artworks: 0, total_artists: 0, total_downloads: 0, total_sales: 0 });
}

/** GET /api/categories - liste des catégories actives */
function getCategories(req, res) {
    const categories = db.prepare('SELECT * FROM categories WHERE is_active = 1 ORDER BY name ASC').all();
    res.json(categories);
}

/** GET /api/images/popular - galerie populaire pour la page d'accueil */
function getPopularImages(req, res) {
    const images = db.prepare(`
        SELECT images.*, users.username AS author_name, categories.name AS category_name
        FROM images
        JOIN users ON users.id = images.author_id
        LEFT JOIN categories ON categories.id = images.category_id
        WHERE images.status = 'published'
        ORDER BY images.views_count DESC, images.likes_count DESC
        LIMIT 12
    `).all();
    res.json(images);
}

/** GET /api/shop - liste filtrable des oeuvres (boutique, grille Masonry) */
function getShopImages(req, res) {
    const { category, type, q } = req.query;

    let query = `
        SELECT images.*, users.username AS author_name, categories.name AS category_name, categories.slug AS category_slug
        FROM images
        JOIN users ON users.id = images.author_id
        LEFT JOIN categories ON categories.id = images.category_id
        WHERE images.status = 'published'
    `;
    const params = [];

    if (category) {
        query += ' AND categories.slug = ?';
        params.push(category);
    }
    if (type === 'free') {
        query += ' AND images.is_paid = 0';
    } else if (type === 'paid') {
        query += ' AND images.is_paid = 1';
    }
    if (q) {
        query += ' AND (images.title LIKE ? OR images.description LIKE ?)';
        params.push(`%${q}%`, `%${q}%`);
    }

    query += ' ORDER BY images.created_at DESC';

    const images = db.prepare(query).all(...params);
    res.json(images);
}

/** GET /api/artwork/:uuid - detail d'une oeuvre + increment des vues */
function getArtwork(req, res) {
    const artwork = db.prepare(`
        SELECT images.*, users.username AS author_name, users.avatar_url AS author_avatar,
               categories.name AS category_name
        FROM images
        JOIN users ON users.id = images.author_id
        LEFT JOIN categories ON categories.id = images.category_id
        WHERE images.uuid = ? AND images.status = 'published'
    `).get(req.params.uuid);

    if (!artwork) {
        return res.status(404).json({ error: 'Oeuvre introuvable' });
    }

    db.prepare('UPDATE images SET views_count = views_count + 1 WHERE id = ?').run(artwork.id);
    artwork.views_count += 1;

    const comments = db.prepare(`
        SELECT comments.*, users.username, users.avatar_url
        FROM comments
        JOIN users ON users.id = comments.user_id
        WHERE image_id = ?
        ORDER BY comments.created_at DESC
    `).all(artwork.id);

    res.json({ artwork, comments });
}

module.exports = {
    getSession,
    getStats,
    getCategories,
    getPopularImages,
    getShopImages,
    getArtwork,
};
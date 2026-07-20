document.addEventListener('DOMContentLoaded', () => {
    loadStats();
    loadPopularImages();
    loadCategories();
});

async function loadStats() {
    try {
        const res = await fetch('/api/stats');
        const stats = await res.json();
        document.querySelectorAll('[data-stat]').forEach((el) => {
            const key = el.getAttribute('data-stat');
            el.textContent = (stats[key] || 0) + '+';
        });
    } catch (err) {
        console.error('[Kvroomm] Erreur chargement statistiques :', err);
    }
}

async function loadPopularImages() {
    const grid = document.getElementById('popularGrid');
    try {
        const res = await fetch('/api/images/popular');
        const images = await res.json();

        if (!images.length) {
            grid.innerHTML = '<p class="empty-state">Les premieres oeuvres apparaitront ici tres bientot.</p>';
            return;
        }

        grid.innerHTML = images.map((img) => `
            <a href="/artwork.html?uuid=${img.uuid}" class="popular-card">
                <img src="${img.thumbnail_path || img.file_path}" alt="${escapeHtml(img.title)}" loading="lazy">
                <div class="popular-overlay">
                    <span class="popular-title">${escapeHtml(img.title)}</span>
                    <span class="popular-author">par ${escapeHtml(img.author_name)}</span>
                </div>
                <span class="badge ${img.is_paid ? 'badge-paid' : 'badge-free'}">${img.is_paid ? 'Premium' : 'Gratuit'}</span>
            </a>
        `).join('');
    } catch (err) {
        grid.innerHTML = '<p class="empty-state">Impossible de charger la galerie pour le moment.</p>';
        console.error('[Kvroomm] Erreur chargement galerie :', err);
    }
}

async function loadCategories() {
    const grid = document.getElementById('categoriesGrid');
    try {
        const res = await fetch('/api/categories');
        const categories = await res.json();
        grid.innerHTML = categories.map((cat) => `
            <a href="/shop.html?category=${cat.slug}" class="category-chip"><span>${escapeHtml(cat.name)}</span></a>
        `).join('');
    } catch (err) {
        console.error('[Kvroomm] Erreur chargement categories :', err);
    }
}

/** Echappe le HTML pour eviter toute injection depuis les donnees affichees */
function escapeHtml(str) {
    if (!str) return '';
    return str.replace(/[&<>"']/g, (c) => ({
        '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;',
    }[c]));
}
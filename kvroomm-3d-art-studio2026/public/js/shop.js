document.addEventListener('DOMContentLoaded', () => {
    const params = new URLSearchParams(window.location.search);
    const currentFilters = {
        category: params.get('category') || '',
        type: params.get('type') || '',
        q: params.get('q') || '',
    };

    document.getElementById('shopSearchInput').value = currentFilters.q;

    document.getElementById('shopSearchForm').addEventListener('submit', (e) => {
        e.preventDefault();
        const q = document.getElementById('shopSearchInput').value.trim();
        const url = new URL(window.location.href);
        if (q) url.searchParams.set('q', q); else url.searchParams.delete('q');
        window.location.href = url.toString();
    });

    loadCategoryFilters(currentFilters);
    highlightActiveFilters(currentFilters);
    loadShopImages(currentFilters);
});

async function loadCategoryFilters(currentFilters) {
    const container = document.getElementById('categoryFilters');
    try {
        const res = await fetch('/api/categories');
        const categories = await res.json();
        container.innerHTML = categories.map((cat) => `
            <a href="/shop.html?category=${cat.slug}" class="filter-link ${currentFilters.category === cat.slug ? 'active' : ''}">${escapeHtml(cat.name)}</a>
        `).join('');
    } catch (err) {
        console.error('[Kvroomm] Erreur chargement categories :', err);
    }
}

function highlightActiveFilters(currentFilters) {
    document.querySelectorAll('[data-filter-type]').forEach((el) => {
        if (el.getAttribute('data-filter-type') === currentFilters.type) el.classList.add('active');
    });
    document.querySelectorAll('[data-filter-category]').forEach((el) => {
        if (el.getAttribute('data-filter-category') === currentFilters.category) el.classList.add('active');
    });
}

async function loadShopImages(filters) {
    const grid = document.getElementById('masonryGrid');
    const query = new URLSearchParams();
    if (filters.category) query.set('category', filters.category);
    if (filters.type) query.set('type', filters.type);
    if (filters.q) query.set('q', filters.q);

    try {
        const res = await fetch(`/api/shop?${query.toString()}`);
        const images = await res.json();

        if (!images.length) {
            grid.innerHTML = '<p class="empty-state">Aucune oeuvre ne correspond a votre recherche pour le moment.</p>';
            return;
        }

        grid.innerHTML = images.map((img) => `
            <article class="pin-card">
                <a href="/artwork.html?uuid=${img.uuid}" class="pin-media">
                    <img src="${img.thumbnail_path || img.file_path}" alt="${escapeHtml(img.title)}" loading="lazy">
                    <span class="badge ${img.is_paid ? 'badge-paid' : 'badge-free'}">${img.is_paid ? `Premium - ${img.price}$` : 'Gratuit'}</span>
                </a>
                <div class="pin-info">
                    <h3 class="pin-title">${escapeHtml(img.title)}</h3>
                    <div class="pin-meta">
                        <span class="pin-author">@${escapeHtml(img.author_name)}</span>
                        <span class="pin-category">${escapeHtml(img.category_name || 'Non classe')}</span>
                    </div>
                    <div class="pin-stats">
                        <span>&#128065; ${img.views_count}</span>
                        <span>&#8595; ${img.downloads_count}</span>
                    </div>
                    <div class="pin-actions">
                        ${img.is_paid
                            ? `<a href="/payment.html?buy=${img.uuid}" class="btn btn-primary btn-sm">Acheter</a>`
                            : `<a href="/api/download/${img.uuid}" class="btn btn-ghost btn-sm">Telecharger</a>`}
                        <a href="/chatas.html?artwork=${img.uuid}" class="btn btn-ghost btn-sm">Discuter</a>
                    </div>
                </div>
            </article>
        `).join('');

        animateCards();
    } catch (err) {
        grid.innerHTML = '<p class="empty-state">Impossible de charger la boutique pour le moment.</p>';
        console.error('[Kvroomm] Erreur chargement boutique :', err);
    }
}

/** Petite animation d'apparition progressive des cartes (grille Masonry en CSS pur) */
function animateCards() {
    const cards = document.querySelectorAll('.pin-card');
    cards.forEach((card, index) => {
        card.style.opacity = '0';
        card.style.transform = 'translateY(16px)';
        card.style.transition = `opacity 420ms ease ${index * 30}ms, transform 420ms ease ${index * 30}ms`;
        requestAnimationFrame(() => {
            card.style.opacity = '1';
            card.style.transform = 'translateY(0)';
        });
    });
}

function escapeHtml(str) {
    if (!str) return '';
    return str.replace(/[&<>"']/g, (c) => ({
        '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;',
    }[c]));
}
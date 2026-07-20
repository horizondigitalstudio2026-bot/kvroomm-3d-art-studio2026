document.addEventListener('DOMContentLoaded', () => {
    const params = new URLSearchParams(window.location.search);
    const uuid = params.get('uuid');
    const container = document.getElementById('artworkContent');

    if (!uuid) {
        container.innerHTML = '<div class="container"><p class="empty-state">Aucune oeuvre specifiee.</p></div>';
        return;
    }

    loadArtwork(uuid, container);
});

async function loadArtwork(uuid, container) {
    try {
        const res = await fetch(`/api/artwork/${uuid}`);
        if (!res.ok) {
            container.innerHTML = '<div class="container"><p class="empty-state">Cette oeuvre est introuvable ou a ete depubliee.</p></div>';
            return;
        }
        const { artwork, comments } = await res.json();

        document.getElementById('pageTitle').textContent = `${artwork.title} - Kvroomm 3D Art Studio`;

        container.innerHTML = `
            <div class="container artwork-layout">
                <div class="artwork-media">
                    <img src="${artwork.file_path}" alt="${escapeHtml(artwork.title)}">
                </div>
                <div class="artwork-info">
                    <span class="badge ${artwork.is_paid ? 'badge-paid' : 'badge-free'}">${artwork.is_paid ? `Premium - ${artwork.price}$` : 'Gratuit'}</span>
                    <h1>${escapeHtml(artwork.title)}</h1>
                    <p class="artwork-desc">${escapeHtml(artwork.description || '')}</p>
                    <div class="artwork-author">
                        <img src="${artwork.author_avatar || '/assets/images/icons/default-avatar.png'}" alt="">
                        <div>
                            <span class="artwork-author-name">${escapeHtml(artwork.author_name)}</span>
                            <span class="artwork-category">${escapeHtml(artwork.category_name || '')}</span>
                        </div>
                    </div>
                    <div class="artwork-stats">
                        <span>&#128065; ${artwork.views_count} vues</span>
                        <span>&#8595; ${artwork.downloads_count} telechargements</span>
                        <span>&#9825; ${artwork.likes_count} likes</span>
                    </div>
                    <div class="artwork-actions">
                        ${artwork.is_paid
                            ? `<a href="/payment.html?buy=${artwork.uuid}" class="btn btn-primary">Acheter</a>`
                            : `<a href="/api/download/${artwork.uuid}" class="btn btn-primary">Telecharger</a>`}
                        <a href="/chatas.html?artwork=${artwork.uuid}" class="btn btn-ghost">Discuter avec l'auteur</a>
                    </div>
                </div>
            </div>

            <div class="container comments-section">
                <h2>Commentaires (${comments.length})</h2>
                <div class="comments-list">
                    ${comments.map((c) => `
                        <div class="comment-item">
                            <img src="${c.avatar_url || '/assets/images/icons/default-avatar.png'}" alt="">
                            <div>
                                <span class="comment-author">${escapeHtml(c.username)}</span>
                                <p>${escapeHtml(c.content)}</p>
                            </div>
                        </div>
                    `).join('') || '<p class="empty-state">Aucun commentaire pour le moment.</p>'}
                </div>
            </div>
        `;
    } catch (err) {
        container.innerHTML = '<div class="container"><p class="empty-state">Erreur lors du chargement de l\'oeuvre.</p></div>';
        console.error('[Kvroomm] Erreur chargement oeuvre :', err);
    }
}

function escapeHtml(str) {
    if (!str) return '';
    return str.replace(/[&<>"']/g, (c) => ({
        '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;',
    }[c]));
}
document.addEventListener('DOMContentLoaded', () => {
    const navToggle = document.getElementById('navToggle');
    const navLinks = document.getElementById('navLinks');

    if (navToggle && navLinks) {
        navToggle.addEventListener('click', () => {
            navLinks.classList.toggle('open');
        });
    }

    const currentPath = window.location.pathname;
    document.querySelectorAll('.nav-links a').forEach((link) => {
        if (link.getAttribute('href') === currentPath) {
            link.classList.add('active');
        }
    });

    loadSession();
});

/** Recupere la session courante et met a jour l'affichage du header */
async function loadSession() {
    try {
        const res = await fetch('/api/session');
        const data = await res.json();

        if (data.user) {
            document.body.classList.add('is-authenticated');
            if (data.user.role === 'admin' || data.user.role === 'founder') {
                document.body.classList.add('is-admin');
            }
            document.querySelectorAll('[data-username]').forEach((el) => {
                el.textContent = data.user.username;
            });
        }
    } catch (err) {
        console.error('[Kvroomm] Impossible de recuperer la session :', err);
    }
}
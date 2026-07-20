const INTRO_DURATION_MS = 9000;
const progressBar = document.getElementById('introProgressBar');
const skipBtn = document.getElementById('introSkip');

let startTime = Date.now();
let redirected = false;

function goToHome() {
    if (redirected) return;
    redirected = true;
    window.location.href = '/index.html';
}

function animateProgress() {
    const elapsed = Date.now() - startTime;
    const percent = Math.min((elapsed / INTRO_DURATION_MS) * 100, 100);
    progressBar.style.width = percent + '%';
    if (percent < 100) {
        requestAnimationFrame(animateProgress);
    } else {
        goToHome();
    }
}
requestAnimationFrame(animateProgress);

skipBtn.addEventListener('click', goToHome);

// Securite : si la video de presentation echoue a charger, l'intro continue quand meme
const video = document.getElementById('introVideo');
video.addEventListener('error', () => {
    document.getElementById('introVideoWrap').classList.add('video-fallback');
});
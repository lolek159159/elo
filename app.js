// Odtwarzacz Google Drive - Logika aplikacji

function extractFileId(url) {
    // Format: https://drive.google.com/file/d/FILE_ID/view
    let match = url.match(/\/file\/d\/([a-zA-Z0-9_-]+)/);
    if (match) return match[1];

    // Format: https://drive.google.com/open?id=FILE_ID
    match = url.match(/[?&]id=([a-zA-Z0-9_-]+)/);
    if (match) return match[1];

    // Format: https://drive.google.com/uc?id=FILE_ID
    match = url.match(/\/uc\?.*id=([a-zA-Z0-9_-]+)/);
    if (match) return match[1];

    // Maybe it's just the file ID directly
    if (/^[a-zA-Z0-9_-]{20,}$/.test(url.trim())) {
        return url.trim();
    }

    return null;
}

function showError(message) {
    const errorEl = document.getElementById('errorMsg');
    errorEl.textContent = message;
    errorEl.style.display = 'block';

    setTimeout(() => {
        errorEl.style.display = 'none';
    }, 5000);
}

function loadVideo() {
    const input = document.getElementById('driveLink');
    const container = document.getElementById('videoContainer');
    const fullscreenBtn = document.getElementById('fullscreenBtn');
    const url = input.value.trim();

    if (!url) {
        showError('Proszę wkleić link do Google Drive');
        return;
    }

    const fileId = extractFileId(url);

    if (!fileId) {
        showError('Nieprawidłowy format linku Google Drive. Sprawdź instrukcje poniżej.');
        return;
    }

    // Create embed URL for Google Drive preview
    const embedUrl = `https://drive.google.com/file/d/${fileId}/preview`;

    container.innerHTML = `
        <iframe 
            src="${embedUrl}" 
            allow="autoplay; encrypted-media; fullscreen" 
            allowfullscreen>
        </iframe>
    `;

    // Show fullscreen button
    if (fullscreenBtn) {
        fullscreenBtn.style.display = 'block';
    }
}

// Enter fullscreen mode (like YouTube)
function enterFullscreen() {
    const wrapper = document.getElementById('videoWrapper');
    const iframe = document.querySelector('.video-container iframe');

    if (!wrapper || !iframe) return;

    // Try native fullscreen API first (best experience)
    const elem = wrapper;

    if (elem.requestFullscreen) {
        elem.requestFullscreen().then(() => {
            lockLandscape();
        }).catch(() => {
            // Fallback to CSS fullscreen
            useCSSFullscreen();
        });
    } else if (elem.webkitRequestFullscreen) {
        elem.webkitRequestFullscreen();
        lockLandscape();
    } else if (elem.msRequestFullscreen) {
        elem.msRequestFullscreen();
        lockLandscape();
    } else {
        // CSS fallback for browsers without fullscreen API
        useCSSFullscreen();
    }
}

// CSS-based fullscreen (fallback)
function useCSSFullscreen() {
    const wrapper = document.getElementById('videoWrapper');
    if (!wrapper) return;

    wrapper.classList.add('fullscreen');
    document.body.style.overflow = 'hidden';
    lockLandscape();

    // Add click listener to exit
    wrapper.addEventListener('click', exitFullscreenOnClick);
}

// Exit fullscreen on click/tap
function exitFullscreenOnClick(e) {
    // Don't exit if clicking on iframe controls
    if (e.target.tagName === 'IFRAME') return;

    exitFullscreen();
}

// Exit fullscreen
function exitFullscreen() {
    const wrapper = document.getElementById('videoWrapper');

    // Exit native fullscreen if active
    if (document.fullscreenElement || document.webkitFullscreenElement) {
        if (document.exitFullscreen) {
            document.exitFullscreen();
        } else if (document.webkitExitFullscreen) {
            document.webkitExitFullscreen();
        }
    }

    // Exit CSS fullscreen
    if (wrapper) {
        wrapper.classList.remove('fullscreen');
        wrapper.removeEventListener('click', exitFullscreenOnClick);
    }

    document.body.style.overflow = '';
    unlockOrientation();
}

// Lock to landscape orientation
function lockLandscape() {
    if (screen.orientation && screen.orientation.lock) {
        screen.orientation.lock('landscape').catch(() => { });
    }
}

// Unlock orientation
function unlockOrientation() {
    if (screen.orientation && screen.orientation.unlock) {
        screen.orientation.unlock();
    }
}

// Listen for fullscreen change events
document.addEventListener('fullscreenchange', handleFullscreenChange);
document.addEventListener('webkitfullscreenchange', handleFullscreenChange);

function handleFullscreenChange() {
    if (!document.fullscreenElement && !document.webkitFullscreenElement) {
        // Exited fullscreen
        const wrapper = document.getElementById('videoWrapper');
        if (wrapper) {
            wrapper.classList.remove('fullscreen');
        }
        document.body.style.overflow = '';
        unlockOrientation();
    }
}

// Event listeners
document.addEventListener('DOMContentLoaded', () => {
    const input = document.getElementById('driveLink');

    // Allow pressing Enter to load video
    input.addEventListener('keypress', (e) => {
        if (e.key === 'Enter') {
            loadVideo();
        }
    });

    // Auto-focus input on page load
    input.focus();

    // Check if URL contains a link parameter
    const urlParams = new URLSearchParams(window.location.search);
    const linkParam = urlParams.get('link');

    if (linkParam) {
        input.value = decodeURIComponent(linkParam);
        loadVideo();
    }

    // Handle Escape key to exit fullscreen
    document.addEventListener('keydown', (e) => {
        if (e.key === 'Escape') {
            exitFullscreen();
        }
    });

    // Handle back button on mobile to exit fullscreen
    window.addEventListener('popstate', () => {
        exitFullscreen();
    });
});

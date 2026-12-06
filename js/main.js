// 1. LIENS — appliquer les coordonnées définies dans config.js.
document.querySelectorAll('[data-link]').forEach(link => {
    const key = link.dataset.link;

    if (CONTACT[key]) {
        link.href = key === 'email' ? 'mailto:' + CONTACT[key] : CONTACT[key];
    } else if (!link.hasAttribute('href')) {
        link.title = 'Contact details to be completed';
    }
});

// 2. NAVIGATION — ouvrir les sites externes dans un nouvel onglet.
// Les liens internes, email et téléphone conservent leur comportement normal.
document.querySelectorAll('a[href]').forEach(link => {
    const href = link.getAttribute('href');
    if (/^(https?:\/\/|\/\/)/i.test(href) && new URL(link.href).origin !== window.location.origin) {
        link.target = '_blank';
        link.rel = 'noopener noreferrer';
    }
});

// 3. HORLOGES — heure locale du visiteur et heure de Paris.
function updateClocks() {
    const now = new Date();
    const clocks = [
        ['local', undefined],
        ['paris', 'Europe/Paris']
    ];

    for (const [id, zone] of clocks) {
        const element = document.getElementById(id);
        if (element) {
            element.textContent = new Intl.DateTimeFormat('en-GB', {
                hour: '2-digit',
                minute: '2-digit',
                second: '2-digit',
                hourCycle: 'h23',
                timeZone: zone
            }).format(now);
        }
    }
}

// Actualiser immédiatement, puis toutes les secondes.
updateClocks();
setInterval(updateClocks, 1000);

// 4. APERÇUS — un média du projet suit le pointeur sur ordinateur.
const projectRows = document.querySelectorAll('[data-project-list] a.project-row');
if (projectRows.length) {
    const previewCapability = matchMedia('(min-width: 651px) and (hover: hover) and (pointer: fine)');
    const previewReducedMotion = matchMedia('(prefers-reduced-motion: reduce)');
    const preview = document.createElement('div');
    preview.className = 'project-preview';
    preview.hidden = true;
    preview.setAttribute('aria-hidden', 'true');
    document.body.append(preview);
    let activeRow;
    let previewMedia;

    function hideProjectPreview() {
        if (activeRow) activeRow.classList.remove('has-preview');
        if (previewMedia instanceof HTMLVideoElement) previewMedia.pause();
        preview.replaceChildren();
        preview.hidden = true;
        previewMedia = null;
        activeRow = null;
    }

    function positionProjectPreview(event) {
        preview.style.transform = `translate3d(${event.clientX}px, ${event.clientY}px, 0)`;
    }

    function showProjectPreview(row, event) {
        hideProjectPreview();
        activeRow = row;
        positionProjectPreview(event);
        const root = row.closest('[data-project-list]').dataset.projectList;
        const id = decodeURIComponent(new URL(row.href).pathname.split('/').pop().replace(/\.html$/i, ''));
        const files = [...(GALLERIES[id] || [])];
        if (!files.length) {
            console.error('No media available for project preview:', id);
            return;
        }

        function tryNextMedia() {
            const index = Math.floor(Math.random() * files.length);
            const [file] = files.splice(index, 1);
            const isVideo = /\.(mp4|webm|mov|m4v)$/i.test(file);
            const media = document.createElement(isVideo ? 'video' : 'img');
            if (isVideo) {
                media.muted = true;
                media.loop = true;
                media.playsInline = true;
                media.autoplay = !previewReducedMotion.matches;
                media.preload = 'auto';
            } else {
                media.alt = '';
            }
            media.addEventListener(isVideo ? 'loadeddata' : 'load', () => {
                if (activeRow !== row || previewMedia !== media) return;
                preview.hidden = false;
                row.classList.add('has-preview');
            }, { once: true });
            media.addEventListener('error', () => {
                if (activeRow !== row || previewMedia !== media) return;
                console.error('Unable to load project preview:', media.src);
                if (files.length) tryNextMedia();
                else hideProjectPreview();
            }, { once: true });
            previewMedia = media;
            preview.replaceChildren(media);
            media.src = `${root}images/${encodeURIComponent(id)}/${encodeURIComponent(file)}`;
        }

        tryNextMedia();
    }

    projectRows.forEach(row => {
        row.addEventListener('pointerenter', event => {
            if (event.pointerType === 'mouse' && previewCapability.matches) showProjectPreview(row, event);
        });
        row.addEventListener('pointermove', event => {
            if (event.pointerType === 'mouse' && activeRow === row) positionProjectPreview(event);
        });
        row.addEventListener('pointerleave', () => {
            if (activeRow === row) hideProjectPreview();
        });
    });
    document.querySelectorAll('[data-sort]').forEach(button => button.addEventListener('click', hideProjectPreview));
    window.addEventListener('blur', hideProjectPreview);
    previewCapability.addEventListener('change', () => {
        if (!previewCapability.matches) hideProjectPreview();
    });
    previewReducedMotion.addEventListener('change', () => {
        if (!(previewMedia instanceof HTMLVideoElement)) return;
        if (previewReducedMotion.matches) {
            previewMedia.pause();
        } else {
            previewMedia.play().catch(error => console.error('Unable to play project preview:', error));
        }
    });
}

// 5. DÉFILEMENT — inertie à la molette, sans modifier les autres modes de navigation.
const scrollReducedMotion = matchMedia('(prefers-reduced-motion: reduce)');
let scrollFrame = 0;
let scrollTarget = 0;
let scrollPosition = 0;
let scrollVelocity = 0;
let scrollTimestamp = 0;

function stopSmoothWheel() {
    if (scrollFrame) cancelAnimationFrame(scrollFrame);
    scrollFrame = 0;
    scrollVelocity = 0;
    scrollTimestamp = 0;
}

function animateSmoothWheel(timestamp) {
    const elapsed = scrollTimestamp ? Math.min((timestamp - scrollTimestamp) / 1000, 0.05) : 1 / 60;
    scrollTimestamp = timestamp;
    const maximum = Math.max(0, document.documentElement.scrollHeight - document.documentElement.clientHeight);
    scrollTarget = Math.min(maximum, Math.max(0, scrollTarget));
    scrollVelocity += (scrollTarget - scrollPosition) * 90 * elapsed;
    scrollVelocity *= Math.exp(-19 * elapsed);
    scrollPosition = Math.min(maximum, Math.max(0, scrollPosition + scrollVelocity * elapsed));
    if (Math.abs(scrollTarget - scrollPosition) < 0.5 && Math.abs(scrollVelocity) < 5) {
        window.scrollTo({ top: scrollTarget, behavior: 'instant' });
        stopSmoothWheel();
    } else {
        window.scrollTo({ top: scrollPosition, behavior: 'instant' });
        scrollFrame = requestAnimationFrame(animateSmoothWheel);
    }
}

window.addEventListener('wheel', event => {
    if (scrollReducedMotion.matches || event.defaultPrevented || !event.cancelable ||
        event.ctrlKey || event.metaKey || event.shiftKey || !event.deltaY ||
        Math.abs(event.deltaX) > Math.abs(event.deltaY) ||
        document.documentElement.classList.contains('lightbox-open')) {
        stopSmoothWheel();
        return;
    }

    const nestedScroll = event.composedPath().some(element => {
        if (!(element instanceof HTMLElement) || element === document.body || element === document.documentElement) return false;
        if (element.matches('input, textarea, select') || element.isContentEditable) return true;
        const overflow = getComputedStyle(element).overflowY;
        return /^(auto|scroll|overlay)$/.test(overflow) && element.scrollHeight > element.clientHeight;
    });
    if (nestedScroll) {
        stopSmoothWheel();
        return;
    }

    const delta = event.deltaY * (event.deltaMode === WheelEvent.DOM_DELTA_LINE ? 16 :
        event.deltaMode === WheelEvent.DOM_DELTA_PAGE ? window.innerHeight : 1);
    if (!scrollFrame) {
        scrollPosition = window.scrollY;
        scrollTarget = scrollPosition;
    } else if (Math.sign(delta) !== Math.sign(scrollTarget - scrollPosition)) {
        scrollTarget = scrollPosition;
    }
    const maximum = Math.max(0, document.documentElement.scrollHeight - document.documentElement.clientHeight);
    const nextTarget = Math.min(maximum, Math.max(0, scrollTarget + delta));
    if (nextTarget === scrollTarget && !scrollFrame) return;
    event.preventDefault();
    scrollTarget = nextTarget;
    if (!scrollFrame) scrollFrame = requestAnimationFrame(animateSmoothWheel);
}, { passive: false });

['pointerdown', 'touchstart', 'keydown'].forEach(type => {
    window.addEventListener(type, stopSmoothWheel, { passive: true });
});
scrollReducedMotion.addEventListener('change', stopSmoothWheel);

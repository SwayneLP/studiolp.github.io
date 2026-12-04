// GALERIE JUSTIFIÉE — lignes indépendantes, proportions originales.
// Hauteur souhaitée en fraction de la largeur de la galerie.
const ROW_HEIGHT = 0.26;

let lightbox;
let lightboxMedia;
let lightboxOpener;
let lightboxItems;
let lightboxCurrent;
let lightboxPrevious;
let lightboxNext;

function lightboxButtons() {
    return lightboxItems
        .map(item => item.figure.querySelector('.tile-image-button, .tile-video-button'))
        .filter(button => button && button.isConnected);
}

function moveLightbox(direction) {
    const buttons = lightboxButtons();
    const index = buttons.indexOf(lightboxCurrent);
    const target = buttons[index + direction];
    if (index < 0 || !target) return;
    lightboxCurrent = target;
    showLightboxMedia(target.closest('.tile').querySelector('img, video'));
}

function openLightbox(media, opener, items) {
    if (!lightbox) {
        lightbox = document.createElement('dialog');
        lightbox.className = 'lightbox';

        const close = document.createElement('button');
        close.type = 'button';
        close.className = 'lightbox-close';
        close.setAttribute('aria-label', 'Close enlarged media');
        close.textContent = '×';
        close.addEventListener('click', () => lightbox.close());

        lightboxPrevious = document.createElement('button');
        lightboxPrevious.type = 'button';
        lightboxPrevious.className = 'lightbox-nav lightbox-previous';
        lightboxPrevious.setAttribute('aria-label', 'Previous media');
        lightboxPrevious.textContent = '‹';
        lightboxPrevious.addEventListener('click', () => moveLightbox(-1));

        lightboxNext = document.createElement('button');
        lightboxNext.type = 'button';
        lightboxNext.className = 'lightbox-nav lightbox-next';
        lightboxNext.setAttribute('aria-label', 'Next media');
        lightboxNext.textContent = '›';
        lightboxNext.addEventListener('click', () => moveLightbox(1));

        lightbox.append(close, lightboxPrevious, lightboxNext);
        lightbox.addEventListener('click', event => {
            if (event.target === lightbox) lightbox.close();
        });
        lightbox.addEventListener('keydown', event => {
            if (event.key === 'Escape') {
                event.preventDefault();
                lightbox.close();
            } else if (event.key === 'ArrowLeft' || event.key === 'ArrowRight') {
                event.preventDefault();
                moveLightbox(event.key === 'ArrowLeft' ? -1 : 1);
            }
        });
        lightbox.addEventListener('close', () => {
            if (lightbox.open) return;
            if (lightboxMedia instanceof HTMLVideoElement) lightboxMedia.pause();
            lightboxMedia.remove();
            document.documentElement.classList.remove('lightbox-open');
            if (lightboxOpener.isConnected) lightboxOpener.focus();
        });
        document.body.append(lightbox);
    }

    lightboxItems = items;
    lightboxCurrent = opener;
    lightboxOpener = opener;
    showLightboxMedia(media);
    document.documentElement.classList.add('lightbox-open');
    lightbox.showModal();
}

function showLightboxMedia(media) {
    if (lightboxMedia) {
        if (lightboxMedia instanceof HTMLVideoElement) lightboxMedia.pause();
        lightboxMedia.remove();
    }
    const buttons = lightboxButtons();
    const index = buttons.indexOf(lightboxCurrent);
    lightboxPrevious.hidden = lightboxNext.hidden = buttons.length < 2;
    lightboxPrevious.setAttribute('aria-disabled', String(index <= 0));
    lightboxNext.setAttribute('aria-disabled', String(index >= buttons.length - 1));
    const isVideo = media instanceof HTMLVideoElement;
    lightboxMedia = document.createElement(isVideo ? 'video' : 'img');
    lightbox.setAttribute('aria-label', `${isVideo ? 'Enlarged video' : 'Enlarged image'} ${index + 1} of ${buttons.length}`);
    if (isVideo) {
        lightboxMedia.setAttribute('aria-label', media.getAttribute('aria-label'));
        lightboxMedia.controls = true;
        lightboxMedia.muted = true;
        lightboxMedia.defaultMuted = true;
        lightboxMedia.loop = media.loop;
        lightboxMedia.playsInline = true;
        lightboxMedia.autoplay = !media.controls || !media.paused;
        const time = media.currentTime;
        const enlargedVideo = lightboxMedia;
        lightboxMedia.addEventListener('loadedmetadata', () => {
            if (time > 0) enlargedVideo.currentTime = time;
        }, { once: true });
        lightboxMedia.addEventListener('error', () => {
            if (lightboxMedia !== enlargedVideo) return;
            const message = document.createElement('p');
            message.textContent = 'Unable to play this video.';
            message.className = 'lightbox-error';
            console.error('Unable to play enlarged video:', enlargedVideo.error);
            enlargedVideo.replaceWith(message);
            lightboxMedia = message;
        }, { once: true });
    } else {
        lightboxMedia.alt = media.alt;
    }
    lightboxMedia.src = media.currentSrc || media.src;
    lightbox.append(lightboxMedia);
}

// Calcul pur : choisir les groupes de médias dans leur ordre d'affichage.
function groupRows(items, width, gap, target) {
    const rows = [];
    let row = [];
    let sum = 0;
    const height = (total, count) => (width - gap * (count - 1)) / total;

    for (const item of items) {
        // Fermer la ligne si l'ajout éloigne davantage de la hauteur cible.
        if (row.length && height(sum + item.ratio, row.length + 1) <= target) {
            const before = height(sum, row.length);
            const after = height(sum + item.ratio, row.length + 1);
            if (Math.abs(before - target) < Math.abs(after - target)) {
                rows.push(row);
                row = [];
                sum = 0;
            }
        }
        row.push(item);
        sum += item.ratio;
        if (height(sum, row.length) <= target) {
            rows.push(row);
            row = [];
            sum = 0;
        }
    }
    if (row.length) rows.push(row);
    return rows;
}

// Charger les dimensions des images et vidéos, puis composer les lignes.
document.querySelectorAll('[data-gallery]').forEach(gallery => {
    const id = gallery.dataset.gallery;
    const files = [...(GALLERIES[id] || [])];
    for (let i = files.length - 1; i > 0; i--) {
        const j = Math.floor(Math.random() * (i + 1));
        [files[i], files[j]] = [files[j], files[i]];
    }
    let frame = 0;
    let lastWidth = 0;
    const items = [];
    let rowElements = [];
    const mobileLayout = matchMedia('(max-width: 650px)');

    function layout() {
        const width = gallery.clientWidth;
        if (!width || !items.length) return;
        lastWidth = width;
        const gap = parseFloat(getComputedStyle(gallery).rowGap) || 0;
        const target = width * ROW_HEIGHT;
        const rows = mobileLayout.matches ? items.map(item => [item]) : groupRows(items, width, gap, target);

        // Réutiliser les éléments vidéo pour éviter de les recréer au redimensionnement.
        rows.forEach((row, index) => {
            let element = rowElements[index];
            if (!element) {
                element = document.createElement('div');
                element.className = 'bento-row';
                rowElements[index] = element;
                gallery.append(element);
            }
            const sum = row.reduce((total, item) => total + item.ratio, 0);
            const fullHeight = (width - gap * (row.length - 1)) / sum;
            // Dernière ligne : éviter d'agrandir démesurément un média isolé.
            const height = !mobileLayout.matches && index === rows.length - 1 ? Math.min(fullHeight, target * 1.35) : fullHeight;
            row.forEach((item, position) => {
                item.figure.style.width = `${height * item.ratio}px`;
                item.figure.style.height = `${height}px`;
                if (element.children[position] !== item.figure) {
                    element.insertBefore(item.figure, element.children[position] || null);
                }
            });
        });
        rowElements.slice(rows.length).forEach(element => element.remove());
        rowElements = rowElements.slice(0, rows.length);
    }

    function scheduleLayout() {
        cancelAnimationFrame(frame);
        frame = requestAnimationFrame(layout);
    }

    files.forEach(file => {
        const figure = document.createElement('figure');
        figure.className = 'tile';
        const isVideo = /\.(mp4|webm|mov|m4v)$/i.test(file);
        const media = document.createElement(isVideo ? 'video' : 'img');
        const label = file.replace(/\.[^.]+$/, '').replace(/[-_]/g, ' ');
        const item = { figure, ratio: 1 };
        items.push(item);

        function readDimensions() {
            const width = isVideo ? media.videoWidth : media.naturalWidth;
            const height = isVideo ? media.videoHeight : media.naturalHeight;
            if (width && height) {
                item.ratio = width / height;
                scheduleLayout();
            }
        }

        if (isVideo) {
            media.muted = true;
            media.defaultMuted = true;
            media.autoplay = true;
            media.loop = true;
            media.playsInline = true;
            media.preload = 'metadata';
            media.setAttribute('aria-label', label);
            media.addEventListener('loadedmetadata', readDimensions);
            if (matchMedia('(prefers-reduced-motion: reduce)').matches) {
                media.autoplay = false;
                media.controls = true;
            }
        } else {
            media.alt = label;
            media.decoding = 'async';
            media.addEventListener('load', readDimensions);
        }
        media.addEventListener('error', () => {
            figure.textContent = `Média illisible : ${file}`;
        });
        if (isVideo) {
            figure.classList.add('tile-video');
            figure.append(media);
            const button = document.createElement('button');
            button.type = 'button';
            button.className = 'tile-video-button';
            if (media.controls) button.classList.add('with-controls');
            button.setAttribute('aria-label', `View ${label} fullscreen`);
            button.textContent = '↗';
            button.addEventListener('click', () => openLightbox(media, button, items));
            figure.append(button);
        } else {
            const button = document.createElement('button');
            button.type = 'button';
            button.className = 'tile-image-button';
            button.setAttribute('aria-label', `View ${label} fullscreen`);
            button.addEventListener('click', () => openLightbox(media, button, items));
            button.append(media);
            figure.append(button);
        }
        media.src = `${siteRoot}images/${encodeURIComponent(id)}/${encodeURIComponent(file)}`;
    });

    layout();
    // Recalculer uniquement lorsque la largeur disponible change.
    new ResizeObserver(() => {
        if (gallery.clientWidth !== lastWidth) scheduleLayout();
    }).observe(gallery);
    mobileLayout.addEventListener('change', scheduleLayout);
});

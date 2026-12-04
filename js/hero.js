// Associer les catégories aux galeries ou aux médias précis qui les illustrent.
const heroCategories = {
    typography: { projects: ['arutext', 'bs-mono', 'jalleau'] },
    branding: { projects: ['cant-stop', 'delices', 'klei', 'marathon', 'sony', 'spark'] },
    motion: {
        files: {
            'cant-stop': ['LOGO SIZES.mp4'],
            klei: ['LOGO OSCILLATOR.mp4', 'NUMBERS.mp4'],
            marathon: ['Lettrage snapping.mp4', 'Lettrage.mp4'],
            sony: ['0001-0040.mp4', 'TEXTURED.mp4'],
            spark: ['LOGO SNAPPING.mp4', 'SPARK EXPE ANIM.mp4']
        }
    },
    web: { files: { spark: ['WEBSITE.mp4'] } },
    print: {
        files: {
            delices: ['CARTE.png', 'MOCKUP BOX.jpg'],
            marathon: ['back cover mockup.png', 'livret 1.png', 'livret 2.png', 'livret 3.png'],
            'nulle-part-ou-aller': ['DSCF4917.JPG', 'DSCF4919.JPG', 'DSCF4925.JPG', 'DSCF4926.JPG', 'DSCF4945.JPG', 'DSCF4946.JPG', 'DSCF4949.JPG', 'DSCF4955.JPG', 'DSCF4957.JPG', 'DSCF4964.JPG', 'IMG_9879.JPG']
        }
    },
    music: { projects: ['cant-stop', 'klei', 'marathon'] },
    technology: { projects: ['sony'] },
    sports: { projects: ['marathon'] },
    industry: { projects: ['sony'] },
    'food-and-beverages': { projects: ['delices'] },
    culture: { projects: [] },
    more: { projects: [] }
};

const heroMedia = document.querySelector('.hero-media');
const heroDefault = heroMedia.querySelector('video');
const heroReducedMotion = matchMedia('(prefers-reduced-motion: reduce)');
let heroVisible = heroDefault;
let heroPending;
let heroTransition;
let heroLayer = 0;

function heroMediaPath(project, file) {
    return `images/${encodeURIComponent(project)}/${encodeURIComponent(file)}`;
}

function isHeroVideo(file) {
    return /\.(mp4|webm|mov|m4v)$/i.test(file);
}

const heroDefaultCandidates = Object.entries(GALLERIES).flatMap(([project, files]) =>
    files.filter(isHeroVideo).map(file => ({ project, file }))
);

function loadRandomHeroVideo() {
    if (!heroDefaultCandidates.length) {
        console.error('No playable project video is available for the hero.');
        return;
    }
    const index = Math.floor(Math.random() * heroDefaultCandidates.length);
    const [selected] = heroDefaultCandidates.splice(index, 1);
    heroDefault.src = heroMediaPath(selected.project, selected.file);
}

heroDefault.addEventListener('error', () => {
    console.error('Unable to load hero video:', heroDefault.src);
    loadRandomHeroVideo();
});
heroDefault.autoplay = !heroReducedMotion.matches;
loadRandomHeroVideo();

function removeHeroPreview(media) {
    if (media instanceof HTMLVideoElement) media.pause();
    media.remove();
}

function cancelPendingHeroMedia() {
    if (!heroPending) return;
    removeHeroPreview(heroPending);
    heroPending = null;
}

function finishHeroTransition() {
    if (!heroTransition) return;
    const { animation, previous } = heroTransition;
    heroTransition = null;
    animation.cancel();
    if (previous === heroDefault) {
        heroDefault.pause();
    } else {
        removeHeroPreview(previous);
    }
}

function transitionHeroMedia(media) {
    if (media === heroVisible) return;
    finishHeroTransition();
    const previous = heroVisible;
    heroVisible = media;
    media.style.zIndex = ++heroLayer;

    if (heroReducedMotion.matches) {
        if (previous === heroDefault) heroDefault.pause();
        else removeHeroPreview(previous);
        return;
    }

    const animation = media.animate(
        [{ transform: 'translateY(100%)' }, { transform: 'translateY(0)' }],
        { duration: 200, easing: 'cubic-bezier(.16, 1, .3, 1)' }
    );
    const transition = { animation, previous };
    heroTransition = transition;
    animation.finished.then(() => {
        if (heroTransition === transition) finishHeroTransition();
    }, () => {
        if (heroTransition === transition) finishHeroTransition();
    });
}

function resetHeroMedia() {
    cancelPendingHeroMedia();
    if (heroVisible === heroDefault) return;
    finishHeroTransition();
    if (heroDefault.paused && !heroReducedMotion.matches) {
        heroDefault.play().catch(error => {
            if (error.name !== 'AbortError') console.error('Unable to play hero video:', error);
        });
    }
    transitionHeroMedia(heroDefault);
}

function showHeroMedia(category) {
    const config = heroCategories[category];
    const candidates = [];
    for (const project of config.projects || Object.keys(config.files)) {
        const files = config.files ? config.files[project] : (GALLERIES[project] || []);
        for (const file of files) {
            if (!(GALLERIES[project] || []).includes(file)) continue;
            const isVideo = isHeroVideo(file);
            if (heroReducedMotion.matches && isVideo) continue;
            candidates.push({ project, file, isVideo });
        }
    }
    if (!candidates.length) {
        resetHeroMedia();
        return;
    }

    cancelPendingHeroMedia();

    function tryNextMedia() {
        const index = Math.floor(Math.random() * candidates.length);
        const [selected] = candidates.splice(index, 1);
        const media = document.createElement(selected.isVideo ? 'video' : 'img');
        media.className = 'hero-image hero-preview';
        if (selected.isVideo) {
            media.muted = true;
            media.loop = true;
            media.autoplay = true;
            media.playsInline = true;
        } else {
            media.alt = '';
        }
        media.addEventListener(selected.isVideo ? 'loadeddata' : 'load', () => {
            if (heroPending !== media) return;
            heroPending = null;
            media.classList.add('is-ready');
            transitionHeroMedia(media);
        }, { once: true });
        media.addEventListener('error', () => {
            console.error('Unable to load hero media:', media.src);
            if (heroPending !== media) return;
            cancelPendingHeroMedia();
            if (candidates.length) {
                tryNextMedia();
            } else {
                resetHeroMedia();
            }
        }, { once: true });
        media.src = heroMediaPath(selected.project, selected.file);
        heroPending = media;
        heroMedia.append(media);
    }

    tryNextMedia();
}

document.querySelectorAll('[data-hero-category]').forEach(button => {
    button.addEventListener('pointerenter', event => {
        if (event.pointerType === 'mouse') showHeroMedia(button.dataset.heroCategory);
    });
    button.addEventListener('pointerleave', event => {
        if (event.pointerType === 'mouse' && !(event.relatedTarget instanceof Element && event.relatedTarget.closest('[data-hero-category]'))) resetHeroMedia();
    });
    button.addEventListener('focus', () => {
        if (button.matches(':focus-visible')) showHeroMedia(button.dataset.heroCategory);
    });
    button.addEventListener('blur', event => {
        if (!(event.relatedTarget instanceof Element && event.relatedTarget.closest('[data-hero-category]'))) resetHeroMedia();
    });
    button.addEventListener('click', () => showHeroMedia(button.dataset.heroCategory));
});

if (heroReducedMotion.matches) heroDefault.pause();
heroReducedMotion.addEventListener('change', () => {
    cancelPendingHeroMedia();
    finishHeroTransition();
    heroDefault.autoplay = !heroReducedMotion.matches;
    resetHeroMedia();
    if (heroReducedMotion.matches) {
        heroDefault.pause();
    } else {
        heroDefault.play().catch(error => {
            if (error.name !== 'AbortError') console.error('Unable to play hero video:', error);
        });
    }
});

// INTÉGRATION — remplacer les emplacements par les composants HTML.
// Aucun fetch : fonctionne aussi en ouvrant index.html directement.
const siteRoot = document.body.dataset.root;
const renderers = {
    header: renderHeader,
    footer: renderFooter,
    skip: () => '<a class="skip" href="#main">Skip to content</a>'
};

document.querySelectorAll('[data-component]').forEach(slot => {
    slot.outerHTML = renderers[slot.dataset.component](siteRoot);
});

document.querySelectorAll('[data-work]').forEach(slot => {
    slot.outerHTML = renderWork(siteRoot, slot.dataset.work);
});

// État actif : même page, ou rubrique Projects sur une fiche projet.
const currentPage = location.pathname.replace(/\/$/, '/index.html');
document.querySelectorAll('header a[href], footer a[href]').forEach(link => {
    const path = new URL(link.href).pathname;
    if (path === currentPage && !link.hash) {
        link.setAttribute('aria-current', 'page');
    } else if (currentPage.includes('/projets/') && path.endsWith('/projects.html')) {
        link.setAttribute('aria-current', 'location');
    }
});

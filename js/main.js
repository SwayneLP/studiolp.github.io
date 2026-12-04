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

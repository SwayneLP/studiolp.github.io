// COMPOSANT COMMUN — modifier le HTML ci-dessous.
function renderHeader(root) {
    return `
        <header class="header">
            <a class="brand" href="${root}index.html">
                <span>Lucas Pernet</span>
                <span>Freelance Art Director, Branding and Type Design</span>
            </a>
            <div class="header-links">
                <a href="${root}infos.html">Informations</a>
                <a data-link="email" href="mailto:contact@lucaspernet.fr">Email Me</a>
                <a href="${root}projects.html">Projects</a>
                <a data-link="instagram" href="https://www.instagram.com/pernet.lucas/" rel="noopener noreferrer" target="_blank">Instagram</a>
            </div>
        </header>
    `;
}

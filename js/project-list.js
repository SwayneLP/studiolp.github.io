// LISTE COMMUNE — modifier uniquement ce fichier pour toutes les pages.
// Ajouter, supprimer ou déplacer un bloc <a> pour modifier la liste.
// Les chemins sont relatifs à la racine du portfolio.
const projectListTemplate = `
    <div class="project-row labels">
        <span>Project</span>
        <span>Type</span>
        <span>Date</span>
    </div>
    <a class="project-row" href="projets/nulle-part-ou-aller.html">
        <span>Nulle Part Où Aller</span>
        <span>Editorial and Motion Design</span>
        <span>2026</span>
    </a>

    <a class="project-row" href="projets/delices.html">
        <span>Les Délices de La Rose</span>
        <span>Branding</span>
        <span>2026</span>
    </a>

    <a class="project-row" href="projets/cant-stop.html">
        <span>Can’t Stop</span>
        <span>Branding</span>
        <span>2026</span>
    </a>

    <a class="project-row" href="projets/sony.html">
        <span>SONY</span>
        <span>Branding</span>
        <span>2026</span>
    </a>

    <a class="project-row" href="projets/spark.html">
        <span>SPARK</span>
        <span>Branding</span>
        <span>2026</span>
    </a>

    <a class="project-row" href="projets/marathon.html">
        <span>MARATHON - Alpha Wann</span>
        <span>Branding</span>
        <span>2026</span>
    </a>

    <a class="project-row" href="projets/klei.html">
        <span>KLEI Modular</span>
        <span>Branding</span>
        <span>2026</span>
    </a>

    <a class="project-row" href="projets/bs-mono.html">
        <span>BS MONO</span>
        <span>Typeface</span>
        <span>2026</span>
    </a>

    <a class="project-row" href="projets/jalleau.html">
        <span>JALLEAU</span>
        <span>Typeface</span>
        <span>2025</span>
    </a>

    <a class="project-row" href="projets/arutext.html">
        <span>ARUTEXT</span>
        <span>Typeface</span>
        <span>2026</span>
    </a>

`;

// Intégration dans chaque page, avec correction des chemins relatifs.
document.querySelectorAll("[data-project-list]").forEach(container => {
    container.innerHTML = projectListTemplate;
    const root = container.dataset.projectList;

    container.querySelectorAll("a[href]").forEach(link => {
        link.setAttribute("href", root + link.getAttribute("href"));
        if (link.href === window.location.href.split(/[?#]/)[0]) {
            link.setAttribute("aria-current", "page");
        }
    });
});

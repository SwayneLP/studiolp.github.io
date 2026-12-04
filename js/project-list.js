// LISTE COMMUNE — modifier uniquement ce fichier pour toutes les pages.
// Ajouter, supprimer ou déplacer un bloc <a> pour modifier la liste.
// Les chemins sont relatifs à la racine du portfolio.
const projectListTemplate = `
    <div class="project-row labels">
        <button type="button" data-sort="0" aria-label="Sort by project name">Project</button>
        <button type="button" data-sort="1" aria-label="Sort by type">Type</button>
        <button type="button" data-sort="2" aria-label="Sort by date">Date</button>
    </div>
    <span class="sort-status" role="status" aria-atomic="true"></span>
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

    const buttons = [...container.querySelectorAll('[data-sort]')];
    const status = container.querySelector('.sort-status');
    const collator = new Intl.Collator(document.documentElement.lang || undefined, {
        numeric: true,
        sensitivity: 'base'
    });
    let activeColumn;
    let ascending;

    buttons.forEach(button => {
        button.addEventListener('click', () => {
            const column = Number(button.dataset.sort);
            ascending = activeColumn === column ? !ascending : column !== 2;
            activeColumn = column;

            const rows = [...container.querySelectorAll('a.project-row')];
            rows.sort((a, b) => {
                const first = a.children[column].textContent.trim();
                const second = b.children[column].textContent.trim();
                return collator.compare(first, second) * (ascending ? 1 : -1);
            });
            rows.forEach(row => container.append(row));

            buttons.forEach(item => {
                delete item.dataset.direction;
                item.setAttribute('aria-label', `Sort by ${item.dataset.sort === '0' ? 'project name' : item.textContent.trim().toLowerCase()}`);
            });
            const direction = ascending ? 'ascending' : 'descending';
            button.dataset.direction = direction;
            button.setAttribute('aria-label', `${button.textContent.trim()}, sorted ${direction}. Activate to sort ${ascending ? 'descending' : 'ascending'}.`);
            status.textContent = `Projects sorted by ${button.textContent.trim()}, ${direction}.`;
        });
    });
});

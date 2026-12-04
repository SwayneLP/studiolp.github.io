// SECTION PROJETS — titre et emplacement de la liste commune.
function renderWork(root, title) {
    return `
        <section class="work">
            <h2>${title}</h2>
            <div data-project-list="${root}"></div>
        </section>
    `;
}

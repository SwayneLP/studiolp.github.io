// COMPOSANT COMMUN — modifier le HTML ci-dessous.
function renderFooter(root) {
    return `
        <footer>
            <!-- Signature graphique non cliquable. -->
            <div class="signature">
                <span>LUCAS</span>
                <span>PERNET</span>
            </div>
            <nav aria-label="Footer">
                <a data-link="instagram" href="https://www.instagram.com/pernet.lucas/" rel="noopener noreferrer" target="_blank">Instagram</a>
                <a data-link="linkedin" href="https://www.linkedin.com/in/lucaspernetdg" rel="noopener noreferrer" target="_blank">LinkedIn</a>
                <br/>
                <a href="${root}index.html">Home</a>
                <a href="${root}infos.html">Infos</a>
                <br/>
                <a data-link="bstype" href="https://www.bstype.fr/" rel="noopener noreferrer" target="_blank">BS Type</a>
                <br/>
                <a class="legal-link" href="${root}mentions-legales.html" lang="fr">Mentions légales</a>
                <a class="legal-link" href="${root}confidentialite.html" lang="fr">Confidentialité</a>
            </nav>
            <!-- Horloges mises à jour par js/main.js. -->
            <div class="clocks">
                <div>Local Time <time id="local">--:--:--</time></div>
                <div>Paris <time id="paris">--:--:--</time></div>
            </div>
        </footer>
    `;
}

/*! WerbSavoir – Développé par @WerbHat */
/* Affichage du lecteur autonome : thèmes de lecture (mêmes thèmes que WerbMarkDown), menu de gauche réductible, logo en tête du menu.
   Rien ici ne modifie savoir.js (composant commun avec le portail WerbSMSI) : l'en-tête du menu est ajouté après chaque dessin.
   - <html data-theme> garde « clair » ou « sombre » (attendu par le socle) ; <html data-lecture> porte le nom du thème (palettes : style.css).
   - Thème et état du menu sont gardés dans ce navigateur (localStorage) ; si le stockage est refusé, le choix vaut pour la session. */
const WerbAffichage = (() => {
  const THEMES = [
    ["light", "Clair", "clair"], ["sepia", "Sépia", "clair"], ["solar-light", "Solarized clair", "clair"], ["sakura", "Sakura", "clair"],
    ["dark", "Sombre", "sombre"], ["obsidian", "Obsidian", "sombre"], ["minuit", "Minuit (noir pur)", "sombre"], ["nord", "Nord", "sombre"],
    ["dracula", "Dracula", "sombre"], ["gruvbox", "Gruvbox", "sombre"], ["solar-dark", "Solarized sombre", "sombre"], ["foret", "Forêt", "sombre"],
  ];
  const lire = (k, d) => { try { return localStorage.getItem("werbsavoir." + k) ?? d; } catch (e) { return d; } };
  const ecrire = (k, v) => { try { localStorage.setItem("werbsavoir." + k, v); } catch (e) { /* stockage refusé */ } };
  const trouver = id => THEMES.find(t => t[0] === id);
  const media = matchMedia("(prefers-color-scheme: dark)");
  const choix = document.getElementById("theme-lecture");
  let theme = lire("theme", "system"), reduit = lire("menu", "ouvert") === "reduit";
  if (!trouver(theme)) theme = "system";

  function appliquer() {
    const t = trouver(theme === "system" ? (media.matches ? "dark" : "light") : theme);
    WerbSocle.theme.choisir(theme === "system" ? "auto" : t[2]);
    document.documentElement.dataset.lecture = t[0];
    choix.value = theme;
  }
  function choisir(id) { if (id !== "system" && !trouver(id)) return; theme = id; ecrire("theme", id); appliquer(); }

  function menu() {
    document.body.classList.toggle("menu-reduit", reduit);
    const b = document.querySelector(".ws-reduire"); if (!b) return;
    const texte = reduit ? "Afficher le menu" : "Réduire le menu";
    b.textContent = reduit ? "»" : "«"; b.title = texte; b.setAttribute("aria-label", texte); b.setAttribute("aria-expanded", String(!reduit));
  }
  function basculer() { reduit = !reduit; ecrire("menu", reduit ? "reduit" : "ouvert"); menu(); }

  function entete(racine) {
    const nav = racine.querySelector(".sv-nav");
    if (!nav || nav.querySelector(".ws-tete")) return;
    const haut = nav.scrollTop, tete = document.createElement("div");
    tete.className = "ws-tete";
    tete.innerHTML = '<span class="werb-logo"></span><button type="button" class="ws-reduire"></button>';
    nav.prepend(tete); WerbSocle.afficherLogo(tete); menu();
    nav.scrollTop = haut;
  }
  function installer(racine) {
    const option = (id, nom) => Object.assign(document.createElement("option"), { value: id, textContent: nom });
    choix.append(option("system", "Automatique (système)"));
    [["clair", "Thèmes clairs"], ["sombre", "Thèmes sombres"]].forEach(([s, titre]) => {
      const g = Object.assign(document.createElement("optgroup"), { label: titre });
      THEMES.filter(t => t[2] === s).forEach(t => g.append(option(t[0], t[1]))); choix.append(g);
    });
    choix.addEventListener("change", () => choisir(choix.value));
    media.addEventListener("change", () => { if (theme === "system") appliquer(); });
    racine.addEventListener("click", e => { if (e.target.closest(".ws-reduire")) basculer(); });
    new MutationObserver(() => entete(racine)).observe(racine, { childList: true });
    appliquer(); menu(); entete(racine);
  }
  return Object.freeze({ THEMES, choisir, basculer, installer });
})();

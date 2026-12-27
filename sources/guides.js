/*! WerbSMSI guides 1.8.0 – Développé par @WerbHat */
/* Guides d'accompagnement des modules WerbSMSI (charte §7.4) : documents Markdown rangés dans le dossier guides/ du module,
   intégrés au livrable par le build (window.WERB_GUIDES = [{ fichier, texte }]) et affichés en mode lecture dans le menu ❓ Aide.
   Un fichier peut être rangé dans un sous-dossier (« 1-ANSSI/0-carte.md ») : les guides sont alors regroupés par dossier
   (dossiers(), entrees(dossier)) et la lecture enchaîne les pages du même dossier. Le dossier racine se nomme guides/ par
   défaut (window.WERB_GUIDES_RACINE sinon).
   Copier ce fichier tel quel dans sources/src/ : ne pas le modifier dans un module.
   Markdown pris en charge : titres, paragraphes, gras, italique, code, liens http(s)/mailto, listes (imbriquées, numérotées,
   cases à cocher), tableaux, citations, blocs de code, filets, liens relatifs vers une autre page .md du module (navigation
   interne, ancre ignorée). Tout le HTML du texte est échappé, sauf les commentaires
   <!-- … --> placés entre deux blocs, qui ne sont pas affichés ; le premier porte la signature du guide (charte §7.4).
   Thème clair / sombre (charte §7.5, 1.2.0) : fonds sur les variables communes (--card, --info-bg…, repli clair), valeurs sombres
   propres au lecteur à l'écran seulement ; titres sous texte blanc sur --navy-fond ; impression en clair.
   Images (1.3.0) : une ligne seule « ![légende](images/schema.svg) » affiche une figure légendée, agrandie au clic. L'image est
   rangée dans le dossier des guides (images/ par exemple) et intégrée au livrable par le build en data: URI
   (window.WERB_GUIDES_IMAGES = { "images/schema.svg": "data:image/svg+xml;base64,…" }) : rien n'est chargé hors de la page
   (CSP img-src data:). Seuls les formats SVG, PNG, JPEG et WebP sont acceptés ; une image absente est signalée à sa place.
   L'image porte son propre fond (opaque) : le lecteur n'en ajoute pas, et l'atténue légèrement en thème sombre.
   Images en Base64 dans le texte (1.5.0, fiches Markdown) : « ![légende](data:image/png;base64,…) » seule sur sa ligne (figure) ou dans
   une phrase (image en ligne) ; seuls les types image PNG, JPEG, WebP, GIF et SVG sont acceptés. Une image web (https) n'est jamais
   chargée (CSP) : elle devient un lien « image externe non affichée ».
   Blocs de code (1.6.0) : le langage indiqué après ``` est porté par l'attribut data-langue du bloc. Seul, ce lecteur affiche le texte
   simple ; le composant facultatif enrichir.js (charte/composants) colore le code et dessine les diagrammes « mermaid ».
   Syntaxe complétée (1.7.0) : listes numérotées qui gardent leur numéro de départ, lignes vides, paragraphes, code, citations et tableaux dans
   un élément de liste ; caractères échappés (\* \_ \[…, jamais dans un chemin Windows) ; liens avec titre, par référence ([texte][ref]), vers une
   section (#titre) et entre chevrons ; image avec titre, image cliquable ; ~~barré~~, ==surligné==, notes de bas de page ([^1]), encadrés
   « > [!NOTE] » (GitHub et Obsidian). Le HTML du texte reste échappé et les images web ne sont toujours pas chargées.
   Suite (1.8.0) : titres soulignés (=== ou ---), code en retrait de 4 espaces, listes de définitions (« : définition » sous le terme), saut de
   ligne par « \ » final, H~2~O, x^2^, :smile:, &copy;, <courriel>. Balises HTML admises, sans aucun attribut et par paire : u, mark, sub, sup, kbd,
   details et summary (charte §7.4) ; elles sont recréées par ce lecteur, tout autre HTML reste affiché en texte.
   Niveaux de lecture (1.4.0) : un guide s'adapte à son lecteur sans fichier séparé. Le texte de base est lisible par tous ; des zones
   repliables, écrites « :::debutant Titre », « :::plus Titre » ou « :::expert Titre » et fermées par « ::: », s'ouvrent selon le niveau
   choisi en haut du guide : 🌱 Découverte (zones « En termes simples » ouvertes), 🧭 Pratique (zones « Aller plus loin » ouvertes),
   🛡️ Expert (zones « Aller plus loin » et « Pour les experts » ouvertes). Le niveau est gardé pour la session ; à défaut, celui que le portail transmet (parcours de l'espace),
   sinon Pratique. Les titres d'une zone figurent au sommaire ; un lien du sommaire ouvre la zone qui le contient. */
const WerbGuides = Object.freeze((() => {
  const VERSION = "1.8.0";
  const esc = s => String(s).replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]);
  const sansAccent = s => s.normalize("NFD").replace(/[̀-ͯ]/g, "");

  /* ---------------------------------------------------------------- texte en ligne */
  let dossierCourant = "";                                   // dossier du guide en cours de rendu (liens relatifs)
  // Chemin d'une page .md citée par un lien relatif, à partir du dossier du guide (« ../2-NIST/0-carte.md »)
  function cheminRelatif(url) {
    let u = url.replace(/#.*$/, "");
    try { u = decodeURIComponent(u); } catch { /* adresse mal encodée : prise telle quelle */ }
    const parts = [];
    for (const p of ((dossierCourant ? dossierCourant + "/" : "") + u.replace(/^\.\//, "")).split("/")) {
      if (p === "..") parts.pop(); else if (p && p !== ".") parts.push(p);
    }
    return parts.join("/");
  }
  // Image d'un guide, intégrée par le build : data: URI d'une image (SVG, PNG, JPEG, WebP), sinon null
  const RE_IMAGE = /^data:image\/(?:svg\+xml|png|jpeg|webp|gif);base64,[A-Za-z0-9+/]+=*$/;
  function image(url) {
    if (RE_IMAGE.test(url)) return url;   // 1.5.0 : image en Base64 écrite dans le texte
    const imgs = globalThis.WERB_GUIDES_IMAGES && typeof globalThis.WERB_GUIDES_IMAGES === "object" ? globalThis.WERB_GUIDES_IMAGES : {};
    const v = Object.prototype.hasOwnProperty.call(imgs, cheminRelatif(url)) ? imgs[cheminRelatif(url)] : null;
    return typeof v === "string" && RE_IMAGE.test(v) ? v : null;
  }
  const RE_EXTERNE = /^(https?:|mailto:)/i;
  const CIBLE = String.raw`\(\s*(?:<([^<>\n]+)>|([^)\s]+))(?:\s+(?:"([^"]*)"|'([^']*)'))?\s*\)`;   // (adresse "titre") : 4 groupes
  const RE_IMG_LIGNE = new RegExp(String.raw`!\[([^\]]*)\]` + CIBLE, "g"), RE_LIEN = new RegExp(String.raw`\[([^\]]+)\]` + CIBLE, "g");
  const RE_IMG_LIEN = new RegExp(String.raw`\[!\[([^\]]*)\]` + CIBLE + String.raw`\]` + CIBLE, "g");
  const RE_IMG_SEULE = new RegExp(String.raw`^\s*!\[([^\]]*)\]` + CIBLE + String.raw`\s*$`), RE_IMG_LIEN_SEULE = new RegExp("^\\s*" + RE_IMG_LIEN.source + "\\s*$");
  const infobulle = t => (t ? ` title="${esc(t)}"` : "");
  // Balise ouvrante d'un lien accepté (web, courriel, page .md, section du document), sinon null
  function balise(url, titre) {
    if (RE_EXTERNE.test(url)) return `<a href="${esc(url)}"${infobulle(titre)} target="_blank" rel="noopener noreferrer">`;
    if (/^#./.test(url)) return `<a class="wg-sec" href="#" data-werb-ancre="@${cleSection(url.slice(1))}"${infobulle(titre)}>`;
    if (/^[^:]+\.md(#.*)?$/i.test(url)) return `<a class="wg-int" data-werb-page="${esc(cheminRelatif(url))}">`;
    return null;
  }
  // Section citée par « #titre » : comparaison sans accent ni ponctuation (écritures de GitHub, d'Obsidian et de ce lecteur)
  function cleSection(t) {
    try { t = decodeURIComponent(t); } catch { /* adresse mal encodée : prise telle quelle */ }
    return sansAccent(t).toLowerCase().replace(/[^\p{L}\d]+/gu, "");
  }
  function figure(lib, url, titre = "", lien = "") {
    const src = image(url), a = lien && RE_EXTERNE.test(lien) ? lien : "";
    if (!src && (a || /^https?:\/\//i.test(url))) return `<p class="wg-absent-img">🖼 <a href="${esc(a || url)}" target="_blank" rel="noopener noreferrer">${esc(lib || url)}</a> (image externe non affichée)</p>`;
    if (!src) return `<p class="wg-absent-img" title="Image absente : ${esc(cheminRelatif(url))}">🖼 ${esc(lib || cheminRelatif(url))} (image absente)</p>`;
    const img = a ? `<a href="${esc(a)}" target="_blank" rel="noopener noreferrer"><img src="${src}" alt="${esc(lib)}"${infobulle(titre)}></a>`
      : `<img src="${src}" alt="${esc(lib)}" data-werb-zoom title="${esc(titre || "Cliquer pour agrandir")}">`;
    return `<figure class="wg-fig">${img}${lib ? `<figcaption>${enLigne(lib)}</figcaption>` : ""}</figure>`;
  }
  let doc = null;                                            // document en cours : références, notes, sections (rempli par rendre)
  // Un « \ » dans un chemin Windows (C:\…, \\serveur\…, %TEMP%\…, ..\…) n'échappe rien
  const RE_CHEMIN = /(?:^|["'«(\[=])(?:[A-Za-z]:|\\\\|%[^%\s]+%|\.{1,2}\\|[\w$.-]+\\[\w$.-])\S*$/;
  // partage : morceaux déjà rendus, communs au texte et au libellé de ses liens (un code ou une image dans un lien)
  function enLigne(s, liens = true, partage = null) {
    const gardes = partage || [];
    const garder = (h, brut = "") => `\u0000${gardes.push({ h, brut }) - 1}\u0000`;
    const brut = t => t.replace(/\u0000(\d+)\u0000/g, (_, n) => gardes[+n].brut);   // texte d'origine, pour une adresse
    if (!partage) {
      s = s.replace(/\u0000/g, "");
      s = s.replace(/(?<![`\\])(`+)(?!`)([\s\S]*?[^`])\1(?!`)/g, (t, _, c) => garder(`<code>${esc(/^ .*[^ ].* $/.test(c) ? c.slice(1, -1) : c)}</code>`, t));
      s = s.replace(/(?<![\\\w:])\\\\(?![\\\w.$%])/g, () => garder("\\", "\\"));             // « \\ » isolé : une seule barre
      s = s.replace(/(?<!\\)\\([`*_{}[\]()#+\-.!~=|<>])/g, (t, c, pos, tout) => RE_CHEMIN.test(/\S*$/.exec(tout.slice(0, pos))[0] + t) ? t : garder(esc(c), c));
      s = s.replace(/<(https?:\/\/[^\s<>]+)>/gi, (_, u) => garder(`${balise(brut(u))}${esc(brut(u))}</a>`));
      s = s.replace(/<([\w.+-]+@[\w-]+(?:\.[\w-]+)+)>/g, (_, u) => garder(`${balise("mailto:" + u)}${esc(u)}</a>`));
      // Image cliquable : une image web devient le libellé du lien
      s = s.replace(RE_IMG_LIEN, (t, lib, u1, u2, t1, t2, l1, l2) => RE_IMAGE.test(u1 || u2) || !RE_EXTERNE.test(l1 || l2) ? t : garder(`🖼 ${balise(brut(l1 || l2))}${esc(brut(lib) || "image")}</a> (image externe non affichée)`));
    }
    // Image dans une phrase (1.5.0) : Base64 affichée en petit, agrandie au clic ; image web remplacée par un lien
    s = s.replace(RE_IMG_LIGNE, (t, lib, u1, u2, t1, t2) => { const url = u1 || u2, tit = t1 || t2;
      return RE_IMAGE.test(url) ? garder(`<img class="wg-img-ligne" src="${url}" alt="${esc(brut(lib))}" data-werb-zoom title="${esc(brut(tit || lib) || "Cliquer pour agrandir")}">`)
        : /^https?:\/\//i.test(url) ? garder(`🖼 <a href="${esc(brut(url))}" target="_blank" rel="noopener noreferrer">${esc(brut(lib) || "image")}</a> (image externe non affichée)`) : t; });
    if (liens) {
      const lier = (t, lib, url, titre) => { const a = balise(brut(url), titre && brut(titre)); return a ? garder(`${a}${enLigne(lib, false, gardes)}</a>`) : t; };
      s = s.replace(RE_LIEN, (t, lib, u1, u2, t1, t2) => lier(t, lib, u1 || u2, t1 || t2));
      if (doc && doc.notes.size) s = s.replace(/\[\^([^\]\s]+)\]/g, (t, id) => { const n = numeroNote(id); return n ? garder(`<sup class="wg-note"${n.premier ? ` id="ga-${n.n}"` : ""}><a href="#" data-werb-ancre="gn-${n.n}" title="Note ${n.n}">${n.n}</a></sup>`) : t; });
      if (doc && doc.refs.size) s = s.replace(/\[([^[\]]+)\](?:\[([^[\]]*)\])?/g, (t, lib, id) => { const d = doc.refs.get(cleRef(brut(id || lib))); return d ? lier(t, lib, d.url, d.titre) : t; });
      s = s.replace(/\bhttps?:\/\/[^\s<>()]+[^\s<>().,;:!?]/g, u => garder(`<a href="${esc(brut(u))}" target="_blank" rel="noopener noreferrer">${esc(brut(u))}</a>`));
    }
    s = esc(s);
    s = s.replace(/(?<!\*)\*\*\*(?=[^\s*])(.+?)(?<=[^\s*])\*\*\*(?!\*)/g, "<strong><em>$1</em></strong>");
    s = s.replace(/\*\*(?=\S)(.+?)\*\*/g, "<strong>$1</strong>").replace(/__(?=\S)(.+?)__(?![\p{L}\d])/gu, "<strong>$1</strong>");
    s = s.replace(/(^|[^*])\*(?=\S)([^*]+?)\*(?!\*)/g, "$1<em>$2</em>").replace(/(^|[^\p{L}\d_])_(?=\S)([^_]+?)_(?![\p{L}\d_])/gu, "$1<em>$2</em>");
    s = s.replace(/(?<!~)~~(?=[^\s~])(.+?)(?<=[^\s~])~~(?!~)/g, "<del>$1</del>").replace(/(?<![\p{L}\d=])==(?=[^\s=])(.+?)(?<=[^\s=])==(?![\p{L}\d=])/gu, "<mark>$1</mark>");
    s = s.replace(/(?<=[\p{L}\d)])~([\p{L}\d+\-]{1,10})~(?![~\p{L}])|(?<=[\p{L}\d)])~(\d{1,4})~/gu, (_, a, b) => `<sub>${a || b}</sub>`).replace(/(?<=[\p{L}\d)])\^([\p{L}\d+\-]{1,10})\^/gu, "<sup>$1</sup>");
    s = s.replace(/&amp;([a-z][a-z\d]{1,30}|#\d{1,6}|#x[\da-f]{1,5});/gi, "&$1;");   // entité : un caractère, jamais une balise
    s = s.replace(/(?<![\w:]):([a-z\d_+-]{2,30}):(?![\w:])/g, (t, n) => CODES_EMOJI[n] || t);
    for (let k = 0; k < 4 && s.includes("&lt;/"); k++) s = s.replace(RE_BALISE, (_, b, t) => `<${b.toLowerCase()}>${t}</${b.toLowerCase()}>`);
    if (partage) return s;
    while (s.includes("\u0000")) s = s.replace(/\u0000(\d+)\u0000/g, (_, n) => gardes[+n].h);
    return s;
  }
  const RE_BALISE = /&lt;(u|mark|sub|sup|kbd)&gt;((?:(?!&lt;\1&gt;).)*?)&lt;\/\1&gt;/gi;   // seules balises de texte admises, sans attribut
  const CODES_EMOJI = Object.assign(Object.create(null), Object.fromEntries(("smile 😄 smiley 😃 grin 😁 joy 😂 wink 😉 blush 😊 thinking 🤔 neutral_face 😐 worried 😟 cry 😢 scream 😱 sunglasses 😎 tada 🎉 rocket 🚀 fire 🔥 star ⭐ sparkles ✨ heart ❤️ "
    + "thumbsup 👍 +1 👍 thumbsdown 👎 -1 👎 clap 👏 wave 👋 pray 🙏 muscle 💪 eyes 👀 point_right 👉 point_left 👈 point_up ☝️ point_down 👇 ok_hand 👌 white_check_mark ✅ heavy_check_mark ✔️ x ❌ warning ⚠️ no_entry ⛔ stop_sign 🛑 rotating_light 🚨 "
    + "question ❓ exclamation ❗ information_source ℹ️ bulb 💡 memo 📝 pencil2 ✏️ book 📖 books 📚 bookmark 🔖 link 🔗 paperclip 📎 pushpin 📌 clipboard 📋 calendar 📅 chart_with_upwards_trend 📈 bar_chart 📊 file_folder 📁 open_file_folder 📂 package 📦 "
    + "lock 🔒 unlock 🔓 key 🔑 shield 🛡️ mag 🔍 bug 🐞 wrench 🔧 hammer 🔨 hammer_and_wrench 🛠️ gear ⚙️ computer 💻 desktop_computer 🖥️ printer 🖨️ floppy_disk 💾 electric_plug 🔌 satellite 📡 globe_with_meridians 🌐 cloud ☁️ zap ⚡ "
    + "hourglass ⏳ alarm_clock ⏰ stopwatch ⏱️ recycle ♻️ arrow_right ➡️ arrow_left ⬅️ arrow_up ⬆️ arrow_down ⬇️ red_circle 🔴 green_circle 🟢 yellow_circle 🟡 orange_circle 🟠 large_blue_circle 🔵 factory 🏭 office 🏢 house 🏠 email 📧 envelope ✉️ phone ☎️ telephone_receiver 📞 "
    + "busts_in_silhouette 👥 bust_in_silhouette 👤 construction 🚧 checkered_flag 🏁 trophy 🏆 dart 🎯 speech_balloon 💬 bell 🔔 trash 🗑️ wastebasket 🗑️").split(" ").reduce((l, x, k, t) => (k % 2 ? l : [...l, [x, t[k + 1]]]), [])));
  const cleRef = t => t.trim().replace(/\s+/g, " ").toLowerCase();
  // Numéro d'une note, dans l'ordre des appels ; premier : l'appel vers lequel la note renvoie
  function numeroNote(id) {
    if (!doc.notes.has(id)) return null;
    const premier = !doc.appels.includes(id); if (premier) doc.appels.push(id);
    return { n: doc.appels.indexOf(id) + 1, premier };
  }
  // Définitions « [ref]: adresse "titre" » et « [^note]: texte », relevées hors des blocs de code et retirées du texte affiché
  function definitions(lignes) {
    const refs = new Map(), notes = new Map(); let fin = "";
    for (let i = 0; i < lignes.length; i++) {
      const f = /^\s*(`{3,}|~{3,})/.exec(lignes[i]);
      if (fin) { if (lignes[i].trim().startsWith(fin)) fin = ""; continue; }
      if (f) { fin = f[1]; continue; }
      let m = /^ {0,3}\[\^([^\]\s]+)\]:\s+(.*)$/.exec(lignes[i]);
      if (m) {
        let t = m[2]; lignes[i] = "";
        while (i + 1 < lignes.length && /^\s{2,}\S/.test(lignes[i + 1])) { t += " " + lignes[++i].trim(); lignes[i] = ""; }
        if (!notes.has(m[1])) notes.set(m[1], t);
        continue;
      }
      m = /^ {0,3}\[([^\]^][^\]]*)\]:\s*<?([^\s<>]+)>?(?:\s+(?:"([^"]*)"|'([^']*)'|\(([^)]*)\)))?\s*$/.exec(lignes[i]);
      if (m && /^(https?:|mailto:|#.)|^[^:]+\.md(#.*)?$/i.test(m[2])) { if (!refs.has(cleRef(m[1]))) refs.set(cleRef(m[1]), { url: m[2], titre: m[3] || m[4] || m[5] || "" }); lignes[i] = ""; }
    }
    return { refs, notes, appels: [], sections: new Map() };
  }
  function pieds() {
    if (!doc.notes.size) return "";
    doc.notes.forEach((_, id) => { if (!doc.appels.includes(id)) doc.orphelines = (doc.orphelines || new Set()).add(id); });
    let h = "";
    const une = (id, n, retour) => { h += `<li${n ? ` id="gn-${n}"` : ""}>${enLigne(doc.notes.get(id))}${retour ? ` <a href="#" data-werb-ancre="ga-${n}" title="Revenir au texte" aria-label="Revenir au texte">↩</a>` : ""}</li>`; };
    for (let k = 0; k < doc.appels.length; k++) une(doc.appels[k], k + 1, true);          // une note peut en citer une autre
    (doc.orphelines || []).forEach(id => { if (!doc.appels.includes(id)) une(id, 0, false); });   // note jamais appelée : gardée visible
    return `\n<section class="wg-notes" aria-label="Notes"><ol>${h}</ol></section>`;
  }

  /* ---------------------------------------------------------------- blocs */
  const RE_LISTE = /^(\s*)([-*+]|\d+[.)])\s+(.*)$/;
  const cellules = l => l.trim().replace(/^\||\|$/g, "").split(/(?<!\\)\|/).map(c => c.trim().replace(/\\\|/g, "|"));
  const estSeparateur = l => (l.includes('|') || l.includes('--')) && /^\s*\|?\s*:?-+:?\s*(\|\s*:?-+:?\s*)*\|?\s*$/.test(l);   // un seul tiret suffit (1.8.0)

  const ZONES = { debutant: ["🌱", "En termes simples"], plus: ["🔎", "Aller plus loin"], expert: ["🛠️", "Pour les experts"] };
  const RE_ZONE = /^\s*:::\s*(debutant|plus|expert)\b[ \t]*(.*)$/i, RE_FIN_ZONE = /^\s*:::\s*$/;
  const ALERTES = { __proto__: null, note: ["ℹ️", "Note"], info: ["ℹ️", "Information"], abstract: ["📋", "Résumé"], todo: ["☑️", "À faire"], tip: ["💡", "Astuce"], success: ["✅", "Réussi"], question: ["❓", "Question"],
    important: ["📌", "Important"], warning: ["⚠️", "Attention"], caution: ["🛑", "Danger"], danger: ["🛑", "Danger"], failure: ["❌", "Échec"], bug: ["🐞", "Défaut"], example: ["🧪", "Exemple"], quote: ["❝", "Citation"] };
  const TON = { __proto__: null, tip: "ok", success: "ok", warning: "att", question: "att", todo: "att", caution: "ko", danger: "ko", failure: "ko", bug: "ko", important: "imp", example: "imp" };
  // Rendu d'un document entier : définitions relevées d'abord, notes et liens vers une section posés à la fin
  function rendre(md, ctx, zone = "") {
    const lignes = String(md || "").replace(/\r\n?/g, "\n").replace(/[\u0000\u0001]/g, "").split("\n");
    if (doc) return blocs(lignes, ctx, zone);
    doc = definitions(lignes);
    try {
      const r = blocs(lignes, ctx, zone), sections = doc.sections;
      r.html = (r.html + pieds()).replace(/<a class="wg-sec" href="#" data-werb-ancre="@([^"]*)"([^>]*)>([\s\S]*?)<\/a>/g, (_, cle, reste, lib) =>
        sections.has(cle) ? `<a class="wg-sec" href="#" data-werb-ancre="${sections.get(cle)}"${reste}>${lib}</a>` : `<span class="wg-absent" title="Section absente de ce document">${lib}</span>`);
      return r;
    } finally { doc = null; }
  }
  function blocs(lignes, ctx, zone) {
    const sommaire = ctx ? ctx.sommaire : [], ancres = ctx ? ctx.ancres : new Set();
    ctx = ctx || { sommaire, ancres };
    let titre = "", signature = "";
    const ancre = t => {
      const base = "g-" + (sansAccent(t).toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "") || "section");
      let a = base, n = 2;
      while (ancres.has(a)) a = `${base}-${n++}`;
      ancres.add(a);
      const cle = cleSection(t.replace(/[*_`]/g, ""));                              // « titre », puis « titre-1 » pour le suivant (GitHub)
      let c = cle, k = 1;
      while (doc.sections.has(c)) c = cle + k++;
      doc.sections.set(c, a);
      return a;
    };
    const html = [];
    const poserTitre = (niv, txt) => {
      const a = ancre(txt), nu = txt.replace(/[*_`]/g, "");
      if (!titre && niv <= 2) titre = nu;
      sommaire.push({ niv, texte: nu, ancre: a, zone });
      html.push(`<h${niv} id="${a}" class="wg-h${niv}">${enLigne(txt)}</h${niv}>`);
    };
    let i = 0;
    while (i < lignes.length) {
      const l = lignes[i];
      if (!l.trim()) { i++; continue; }
      if (colonnes(l) >= 4 && !RE_LISTE.test(l) && !RE_BLOC.test(l) && !/^\s*(?:\||!\[|\[!\[|:::|<\/?details>)/.test(l)) {   // code en retrait de 4 espaces
        const corps = [];
        while (i < lignes.length && (!lignes[i].trim() || colonnes(lignes[i]) >= 4)) corps.push(sansRetrait(lignes[i++], 4));
        while (!corps[corps.length - 1].trim()) corps.pop();
        html.push(`<pre class="wg-code"><code>${esc(corps.join("\n"))}</code></pre>`);
        continue;
      }
      if (RE_DETAILS.test(l)) {                                                     // <details> … </details>, sans attribut ; jamais refermé : du texte
        const fin = finDetails(lignes, i);
        if (fin >= 0) {
          let t = [l.replace(RE_DETAILS, ""), ...lignes.slice(i + 1, fin + 1)].join("\n"), lib = "Détails";
          t = t.slice(0, t.toLowerCase().lastIndexOf("</details>"));
          const x = /^\s*<summary>([\s\S]*?)<\/summary>/i.exec(t);
          if (x) { lib = x[1].replace(/\s+/g, " ").trim() || lib; t = t.slice(x[0].length); }
          html.push(`<details class="wg-det"><summary>${enLigne(lib, false)}</summary><div class="wg-nc">${rendre(t, ctx, zone).html}</div></details>`);
          i = fin + 1; continue;
        }
      }
      if (/^\s*<!--/.test(l)) {                                                     // commentaire : non affiché
        const debut = i;
        while (i < lignes.length && !lignes[i].includes("-->")) i++;
        const c = lignes.slice(debut, i + 1).join(" ").replace(/^\s*<!--|-->[\s\S]*$/g, "").trim();
        if (!signature && !html.length) signature = c;
        i++;
        continue;
      }
      let m;
      if ((m = l.match(RE_ZONE))) {                                                 // zone repliable selon le niveau de lecture
        const type = m[1].toLowerCase(), tit = m[2].trim(), corps = [];
        let prof = 1;
        i++;
        while (i < lignes.length) {
          if (RE_FIN_ZONE.test(lignes[i])) { if (--prof === 0) { i++; break; } }
          else if (RE_ZONE.test(lignes[i])) prof++;
          corps.push(lignes[i++]);
        }
        const [ico, lib] = ZONES[type];
        html.push(`<details class="wg-niv wg-n-${type}"><summary><span class="wg-ni">${ico}</span><b>${lib}</b>${tit ? `<span class="wg-nt">${enLigne(tit, false)}</span>` : ""}</summary>`
          + `<div class="wg-nc">${rendre(corps.join("\n"), ctx, type).html}</div></details>`);
        continue;
      }
      if ((m = l.match(/^\s*(`{3,}|~{3,})\s*([\w+#.-]*)/))) {                       // bloc de code
        const fin = m[1], corps = [];
        i++;
        const retrait = colonnes(l);                                                // bloc en retrait (dans une liste) : retrait ôté du code
        while (i < lignes.length && !lignes[i].trim().startsWith(fin)) corps.push(sansRetrait(lignes[i++], retrait));
        i++;
        html.push(`<pre class="wg-code"${m[2] ? ` data-langue="${esc(m[2])}"` : ""}><code>${esc(corps.join("\n"))}</code></pre>`);
        continue;
      }
      if ((m = l.match(/^(#{1,6})\s+(.*?)\s*#*\s*$/))) {                          // titre
        poserTitre(m[1].length, m[2]);
        i++;
        continue;
      }
      if (/^\s*([-*_])(\s*\1){2,}\s*$/.test(l)) { html.push("<hr>"); i++; continue; } // filet
      if ((m = l.match(RE_IMG_LIEN_SEULE))) { html.push(figure(m[1], m[2] || m[3], m[4] || m[5], m[6] || m[7])); i++; continue; } // image cliquable seule sur sa ligne
      if ((m = l.match(RE_IMG_SEULE))) { html.push(figure(m[1], m[2] || m[3], m[4] || m[5])); i++; continue; }                    // image seule sur sa ligne
      if (l.includes("|") && i + 1 < lignes.length && estSeparateur(lignes[i + 1])) { // tableau
        const tete = cellules(l), alig = cellules(lignes[i + 1]).map(c => c.endsWith(":") ? (c.startsWith(":") ? "center" : "right") : "");
        const st = k => alig[k] ? ` style="text-align:${alig[k]}"` : "";
        i += 2;
        const corps = [];
        while (i < lignes.length && lignes[i].includes("|") && lignes[i].trim()) corps.push(cellules(lignes[i++]));
        html.push(`<div class="wg-table"><table><thead><tr>${tete.map((c, k) => `<th${st(k)}>${enLigne(c)}</th>`).join("")}</tr></thead>`
          + `<tbody>${corps.map(r => `<tr>${tete.map((_, k) => `<td${st(k)}>${enLigne(r[k] || "")}</td>`).join("")}</tr>`).join("")}</tbody></table></div>`);
        continue;
      }
      if (/^\s*>/.test(l)) {                                                       // citation
        const corps = [];
        while (i < lignes.length && /^\s*>/.test(lignes[i])) corps.push(lignes[i++].replace(/^\s*>\s?/, ""));
        const al = /^\s*\[!([A-Za-z]+)\][+-]?\s*(.*)$/.exec(corps[0]);              // encadré « [!NOTE] Titre facultatif »
        if (al) {
          const type = al[1].toLowerCase(), [ico, lib] = ALERTES[type] || ["ℹ️", al[1]];
          html.push(`<div class="wg-alerte${TON[type] ? ` wg-al-${TON[type]}` : ""}" role="note"><p class="wg-al-t">${ico} ${al[2] ? enLigne(al[2]) : esc(lib)}</p>${rendre(corps.slice(1).join("\n")).html}</div>`);
        } else html.push(`<blockquote>${rendre(corps.join("\n")).html}</blockquote>`);
        continue;
      }
      if (RE_LISTE.test(l)) {                                                      // liste (imbrication par l'indentation)
        const r = liste(lignes, i, ctx, zone);
        html.push(r.html); i = r.fin;
        continue;
      }
      if (i + 1 < lignes.length && RE_DEF.test(lignes[i + 1]) && !RE_DEF.test(l)) {  // liste de définitions : un terme, puis « : définition »
        let h = "";
        while (i + 1 < lignes.length && lignes[i].trim() && !RE_DEF.test(lignes[i]) && RE_DEF.test(lignes[i + 1])) {
          h += `<dt>${enLigne(lignes[i++].trim())}</dt>`;
          while (i < lignes.length && RE_DEF.test(lignes[i])) {
            let t = RE_DEF.exec(lignes[i++])[1];
            while (i < lignes.length && lignes[i].trim() && colonnes(lignes[i]) >= 2 && !RE_DEF.test(lignes[i])) t += " " + lignes[i++].trim();
            h += `<dd>${enLigne(t)}</dd>`;
          }
          let k = i; while (k < lignes.length && !lignes[k].trim()) k++;
          if (k > i && k + 1 < lignes.length && RE_DEF.test(lignes[k + 1])) i = k;
        }
        html.push(`<dl>${h}</dl>`);
        continue;
      }
      const para = [];                                                             // paragraphe
      let souligne = "";
      while (i < lignes.length && lignes[i].trim() && !(para.length && ((souligne = (/^ {0,3}(=|-)\1+\s*$/.exec(lignes[i]) || [])[1]) || RE_FILET.test(lignes[i]) || RE_DETAILS.test(lignes[i]))) && !/^(#{1,6}\s|\s*>|\s*(`{3,}|~{3,})|\s*:::)/.test(lignes[i]) && !RE_LISTE.test(lignes[i])
        && !(lignes[i].includes("|") && i + 1 < lignes.length && estSeparateur(lignes[i + 1]))) para.push(lignes[i++]);
      if (!para.length) para.push(lignes[i++]);                                    // ligne qu'aucun bloc ne reconnaît (« ::: » isolé) : du texte
      if (souligne && (para.length === 1 || souligne === "=")) { poserTitre(souligne === "=" ? 1 : 2, para.map(p => p.trim()).join(" ")); i++; continue; }   // titre souligné ; « --- » sous plusieurs lignes : un filet
      if (/^\s*\$\$/.test(para[0])) { html.push(`<p>${esc(para.map(p => p.trim()).join(" "))}</p>`); continue; }   // formule LaTeX : non dessinée, texte laissé intact
      html.push(`<p>${para.map((p, k) => k < para.length - 1 && sautFinal(p) ? enLigne(p.trim().replace(/\\$/, "")) + "<br>" : enLigne(p.trim())).join(" ")}</p>`);
    }
    return { html: html.join("\n"), sommaire, titre, signature };
  }

  const RE_DEF = /^ {0,3}:\s+(\S.*)$/, RE_DETAILS = /^\s*<details>/i;
  // Fin de ligne qui va à la ligne : deux espaces, ou « \ » seul (jamais la fin d'un chemin Windows)
  const sautFinal = l => / {2,}$/.test(l) || (/(?<!\\)\\$/.test(l) && !RE_CHEMIN.test(/\S*$/.exec(l)[0]));
  // Ligne du </details> qui ferme celui de la ligne d (imbrication comprise, blocs de code ignorés), -1 sinon
  function finDetails(lignes, d) {
    let prof = 0, code = "";
    for (let k = d; k < lignes.length; k++) {
      const f = /^\s*(`{3,}|~{3,})/.exec(lignes[k]);
      if (code) { if (lignes[k].trim().startsWith(code)) code = ""; continue; }
      if (f) { code = f[1]; continue; }
      const nu = lignes[k].replace(/`[^`]*`/g, "");
      prof += (nu.match(/<details>/gi) || []).length - (nu.match(/<\/details>/gi) || []).length;
      if (prof <= 0) return k;
    }
    return -1;
  }
  const colonnes = l => { let n = 0; for (const c of l) { if (c === " ") n++; else if (c === "\t") n += 4; else break; } return n; };
  function sansRetrait(l, n) { let k = 0, c = 0; while (c < n && (l[k] === " " || l[k] === "\t")) { c += l[k] === "\t" ? 4 : 1; k++; } return l.slice(k); }
  const RE_FILET = /^\s*([-*_])(\s*\1){2,}\s*$/, RE_BLOC = /^\s*(?:`{3,}|~{3,}|>|#{1,6}\s|<!--|<details>)/;
  // Liste à partir de la ligne debut. Un élément garde les lignes en retrait qui le suivent, même après une ligne vide :
  // sous-liste, paragraphe, code, citation, tableau. Une ligne sans retrait ferme la liste ; le numéro de départ est conservé.
  function liste(lignes, debut, ctx, zone) {
    const m0 = RE_LISTE.exec(lignes[debut]), ind = colonnes(lignes[debut]), num = /\d/.test(m0[2]), depart = num ? parseInt(m0[2], 10) : 1;
    let i = debut, h = "";
    const element = l => { const x = RE_LISTE.exec(l); return x && !RE_FILET.test(l) ? x : null; };
    while (i < lignes.length) {
      const x = element(lignes[i]);
      if (!x || colonnes(lignes[i]) !== ind || /\d/.test(x[2]) !== num) break;
      const suite = [];
      let texte = x[3], j = i + 1, fin = /^(`{3,}|~{3,})/.exec(texte), enCode = fin ? fin[1] : "", marque = ind;
      if (enCode) { suite.push(" ".repeat(ind + 2) + texte); texte = ""; }
      for (; j < lignes.length; j++) {                                              // lignes qui appartiennent à l'élément
        const l = lignes[j];
        if (enCode) { suite.push(l); if (l.trim().startsWith(enCode)) enCode = ""; continue; }
        if (!l.trim()) {
          let k = j + 1; while (k < lignes.length && !lignes[k].trim()) k++;
          if (k < lignes.length && colonnes(lignes[k]) >= ind + 2) { suite.push(""); marque = -1; continue; }
          break;
        }
        const c = colonnes(l), avant = suite.length ? suite[suite.length - 1] : lignes[i];
        if (element(l)) marque = c;
        else if (RE_BLOC.test(l) || l.includes("|")) marque = -1;
        else if (c > 0 && c < marque + 2 && avant.trim() && !RE_BLOC.test(avant)) { suite.push(" ".repeat(marque + 2) + l.trim() + (/ {2,}$/.test(l) ? "  " : "")); continue; }   // suite du texte d'une sous-liste, moins en retrait qu'elle
        if (c >= ind + 2 || (c > ind && element(l))) { suite.push(l); const f = /^\s*(`{3,}|~{3,})/.exec(l); if (f) enCode = f[1]; continue; }
        break;
      }
      // Début de l'élément : ses lignes de texte, jusqu'à une ligne vide ou un autre bloc
      let n = 0;
      if (texte) while (n < suite.length && suite[n].trim() && !RE_BLOC.test(suite[n]) && !RE_LISTE.test(suite[n]) && !(suite[n].includes("|") && n + 1 < suite.length && estSeparateur(suite[n + 1]))) { const s = sautFinal(n ? suite[n - 1] : lignes[i]); texte = (s ? texte.replace(/\\$/, "") : texte) + (s ? "\u0001" : " ") + suite[n++].trim(); }
      const reste = suite.slice(n), base = Math.min(...reste.filter(l => l.trim()).map(colonnes));
      const dedans = reste.some(l => l.trim()) ? rendre(reste.map(l => sansRetrait(l, base)).join("\n"), ctx, zone).html : "";
      const c = /^\[([ xX])\]\s+(.*)$/.exec(texte), li = enLigne(c ? c[2] : texte).replace(/\u0001/g, "<br>");
      h += (c ? `<li class="wg-tache"><input type="checkbox" disabled${c[1] !== " " ? " checked" : ""}> <span class="wg-li">${li}</span>` : `<li>${li ? `<span class="wg-li">${li}</span>` : ""}`) + dedans + "</li>";
      i = j;
      let k = i; while (k < lignes.length && !lignes[k].trim()) k++;                // lignes vides entre deux éléments : même liste
      if (k > i && k < lignes.length) { const s = element(lignes[k]); if (s && colonnes(lignes[k]) === ind && /\d/.test(s[2]) === num) i = k; }
    }
    return { html: num ? `<ol${depart !== 1 ? ` start="${depart}"` : ""}>${h}</ol>` : `<ul>${h}</ul>`, fin: i };
  }

  /* ---------------------------------------------------------------- niveau de lecture */
  const NIVEAUX = [["decouverte", "🌱", "Découverte", "Les bases, sans jargon"], ["pratique", "🧭", "Pratique", "Le détail utile au quotidien"], ["expert", "🛡️", "Expert", "Tout, y compris le technique"]];
  const niveauValide = n => NIVEAUX.some(x => x[0] === n);
  let niveauMemoire = "", niveauSuggere = "";
  const prefs = () => (globalThis.WerbSocle && globalThis.WerbSocle.preference) || null;
  // Niveau courant : choix de l'utilisateur (session), sinon suggestion (parcours de l'espace), sinon celui du lien du portail, sinon Pratique
  function niveau() {
    const p = prefs(), choisi = p ? p.lire("guideNiveau", "") : niveauMemoire;
    if (niveauValide(choisi)) return choisi;
    if (niveauValide(niveauSuggere)) return niveauSuggere;
    const l = globalThis.WerbSocle && globalThis.WerbSocle.lien && typeof globalThis.WerbSocle.lien.niveau === "function" ? globalThis.WerbSocle.lien.niveau() : "";
    return niveauValide(l) ? l : "pratique";
  }
  const zoneOuverte = (type, n) => (type === "debutant" ? n === "decouverte" : type === "plus" ? n !== "decouverte" : n === "expert");
  function appliquerNiveau(racine = typeof document !== "undefined" ? document : null) {
    if (!racine) return;
    const n = niveau();
    racine.querySelectorAll("details.wg-niv").forEach(d => { d.open = zoneOuverte((/wg-n-(\w+)/.exec(d.className) || [])[1], n); });
    racine.querySelectorAll("[data-werb-niveau]").forEach(b => b.setAttribute("aria-pressed", String(b.dataset.werbNiveau === n)));
  }
  function definirNiveau(n) {
    if (!niveauValide(n)) return niveau();
    const p = prefs();
    if (p) p.ecrire("guideNiveau", n); else niveauMemoire = n;
    appliquerNiveau();
    return n;
  }
  // Niveau proposé par défaut (par exemple d'après le parcours de l'espace) : n'écrase jamais un choix fait dans la session
  function suggerer(n) { niveauSuggere = niveauValide(n) ? n : ""; }
  const selecteurNiveau = () => `<div class="wg-niveaux" role="group" aria-label="Niveau de lecture"><span class="wg-nv-t">Niveau de lecture</span>${NIVEAUX.map(([id, ico, lib, aide]) =>
    `<button type="button" class="wg-nv" data-werb-niveau="${id}" aria-pressed="${id === niveau()}" title="${esc(aide)}"><span>${ico}</span> ${esc(lib)}</button>`).join("")}</div>`;
  // Zones ouvertes selon le niveau courant (le HTML des guides est mis en cache, sans état)
  const zonesSelonNiveau = html => html.replace(/<details class="wg-niv wg-n-(\w+)">/g, (m, t) => (zoneOuverte(t, niveau()) ? m.replace(">", " open>") : m));

  /* ---------------------------------------------------------------- guides du module */
  const EMOJIS = [[/correspondance|tableau crois[ée]/i, "🔀"], [/^(\d+\s*[-_. ]\s*)?carte\b/i, "🧭"], [/^sources?\b/i, "🔗"], [/obligation/i, "⚖️"], [/industriel/i, "🏭"], [/checklist|contr[oô]le|audit/i, "✅"], [/plan|feuille de route|mise en [oœ]uvre|[ée]tape/i, "🗺️"],
    [/cadrage|p[ée]rim[eè]tre/i, "🎯"], [/matrice|atelier/i, "🧮"], [/socle|mesure/i, "🛡️"], [/rapport|synth[eè]se/i, "📑"],
    [/registre/i, "🗂️"], [/mod[eè]le|gabarit/i, "🧩"], [/guide|r[ée]f[ée]rentiel|m[ée]thode/i, "📘"]];
  let cache = null;
  function liste_guides() {
    if (cache) return cache;
    const src = Array.isArray(globalThis.WERB_GUIDES) ? globalThis.WERB_GUIDES : [];
    cache = src.map((g, n) => {
      const chemin = String(g.fichier || `guide-${n + 1}.md`).replace(/\\/g, "/");
      const dossier = chemin.includes("/") ? chemin.slice(0, chemin.lastIndexOf("/")) : "";
      dossierCourant = dossier;
      const r = rendre(g.texte);
      dossierCourant = "";
      const nom = chemin.slice(dossier ? dossier.length + 1 : 0).replace(/\.md$/i, "");
      // Titre : premier titre (# ou ##) du document, avant « — » ; trop long ou absent : nom du fichier sans numéro
      let titre = (r.sommaire.find(s => s.niv <= 2) || { texte: "" }).texte.replace(/[*_`]/g, "").split(/\s+[—–]\s+/)[0].trim();
      if (!titre || titre.length > 60) titre = nom.replace(/^\d+\s*[-_. ]\s*/, "").replace(/_/g, " ");
      titre = titre.charAt(0).toUpperCase() + titre.slice(1);
      const id = "guide:" + (sansAccent((dossier ? dossier + "/" : "") + nom).toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "") || n + 1);
      const mots = String(g.texte || "").split(/\s+/).filter(Boolean).length;
      // Sommaire : les deux plus hauts niveaux de titres, sans le titre du document
      const titres = r.sommaire.slice(1), niveaux = [...new Set(titres.map(s => s.niv))].sort();
      const som = titres.filter(s => niveaux.indexOf(s.niv) > -1 && niveaux.indexOf(s.niv) < 2).map(s => ({ ...s, rang: niveaux.indexOf(s.niv) + 1 }));
      const nbZones = (r.html.match(/<details class="wg-niv /g) || []).length;
      return Object.freeze({ id, fichier: chemin, dossier, titre, signature: r.signature, emoji: (EMOJIS.find(([re]) => re.test(titre) || re.test(nom)) || [, "📄"])[1],
        html: r.html, sommaire: som, zones: nbZones, minutes: Math.max(1, Math.round(mots / 200)) });
    });
    return cache;
  }
  const trouver = id => liste_guides().find(g => g.id === id) || null;
  const duDossier = dossier => liste_guides().filter(g => dossier === undefined || g.dossier === dossier);
  const racine = () => String(globalThis.WERB_GUIDES_RACINE || "guides");

  // Entrées du menu ❓ Aide : [[idVue, libellé], …] ; idVue commence par « guide: ». dossier : ceux d'un seul dossier ("" = racine)
  const entrees = dossier => duDossier(dossier).map(g => [g.id, `${g.emoji} ${g.titre}`]);

  // Dossiers des guides, dans l'ordre de leurs fichiers : [{ dossier, nom (sans numéro), guides }] ; "" = racine
  function dossiers() {
    const ds = [];
    for (const g of liste_guides()) {
      let d = ds.find(x => x.dossier === g.dossier);
      if (!d) ds.push(d = { dossier: g.dossier, nom: g.dossier.split("/").pop().replace(/^\d+\s*[-_. ]\s*/, "").replace(/_/g, " "), guides: [] });
      d.guides.push(g);
    }
    return ds;
  }

  // Liens relatifs du texte (data-werb-page) : navigation propre au module vers la page citée, ou texte simple si elle manque
  const liensInternes = (html, lien) => html.replace(/<a class="wg-int" data-werb-page="([^"]*)">([\s\S]*?)<\/a>/g, (_, chemin, lib) => {
    const cible = liste_guides().find(g => esc(g.fichier) === chemin);
    return cible ? `<a href="#" class="wg-int" ${lien(cible.id)}>${lib}</a>` : `<span class="wg-absent" title="Page absente : ${chemin}">${lib}</span>`;
  });

  // Cartes des guides, pour la page d'aide ou l'accueil. lien(id) : attributs HTML de navigation propres au module ; dossier : facultatif
  function cartes(lien, dossier) {
    const gs = duDossier(dossier);
    if (!gs.length) return "";
    return `<div class="wg-cartes">${gs.map((g, n) => `<button type="button" class="wg-carte" ${lien(g.id)}><span class="wg-etape">${n + 1}</span>`
      + `<span class="wg-ct"><b>${g.emoji} ${esc(g.titre)}</b><small>${g.sommaire.filter(s => s.rang === 1).length} sections · ≈ ${g.minutes} min de lecture</small></span></button>`).join("")}</div>`;
  }

  // Page de lecture d'un guide (étapes : les guides de son dossier). lien(id) : attributs HTML de navigation propres au module ;
  // retour : HTML d'un bouton facultatif ; mot : nom d'un document dans le bandeau (« Guide », « Page »…)
  function vue(id, { lien, retour = "", mot = "Guide" } = {}) {
    const g = trouver(id);
    if (!g) return `<div class="wg"><p>Guide introuvable.</p>${retour}</div>`;
    const gs = duDossier(g.dossier);
    const n = gs.indexOf(g), prec = gs[n - 1], suiv = gs[n + 1];
    const etapes = gs.map((x, k) => `<button type="button" class="wg-pas${x === g ? " actif" : ""}" ${lien(x.id)} title="${esc(x.titre)}"><span class="wg-etape">${k + 1}</span>${x.emoji} ${esc(x.titre)}</button>`).join("");
    const som = g.sommaire.map(s => `<a class="wg-s${s.rang}" data-werb-ancre="${s.ancre}">${s.zone ? `<span class="wg-sz">${ZONES[s.zone][0]}</span> ` : ""}${esc(s.texte)}</a>`).join("");
    const pied = `<div class="wg-pied">${prec ? `<button type="button" ${lien(prec.id)}>← ${esc(prec.titre)}</button>` : "<span></span>"}`
      + `${suiv ? `<button type="button" class="primary" ${lien(suiv.id)}>${esc(suiv.titre)} →</button>` : ""}</div>`;
    return `<div class="wg"><div class="wg-tete"><div class="wg-pas-liste">${etapes}</div>${retour}</div>${g.zones ? `<div class="wg-barre-niveau">${selecteurNiveau()}<span class="wg-nv-a">🌱 en termes simples · 🔎 aller plus loin · 🛠️ pour les experts : les zones s'ouvrent selon le niveau.</span></div>` : ""}
      <div class="wg-corps"><article class="wg-doc"><div class="wg-meta">${g.emoji} ${esc(mot)} ${n + 1} / ${gs.length} · ≈ ${g.minutes} min de lecture · <span class="wg-fichier">${esc(racine())}/${esc(g.fichier)}</span>${g.signature ? `<span class="wg-sig">${esc(g.signature)}</span>` : ""}</div>${liensInternes(zonesSelonNiveau(g.html), lien)}${pied}</article>
      ${som ? `<aside class="wg-som"><div class="wg-som-t">📑 Sommaire</div>${som}</aside>` : ""}</div></div>`;
  }

  /* ---------------------------------------------------------------- style et ancres */
  const CSS = `
.wg{--wg-a:var(--navy,#1f3864);--wg-b:var(--navy-2,#2e5090);--wg-l:var(--line,#dfe3ea);--wg-m:var(--muted,#5d6676);--wg-f:#f6f8fc;--wg-fond:var(--card,#fff);--wg-i:var(--info-bg,#e8eef9);--wg-h:var(--navy-fond,var(--navy,#1f3864));--wg-h2:#2e5090;--wg-code:#eef1f6;--wg-cit:#fff8e6;--wg-cit-b:#e0a100;--wg-th-b:#c9d5ea;--wg-pre:#1d2330;--wg-pre-t:#e8ecf3}
@media screen{:root[data-theme=sombre] .wg,:root[data-theme=sombre] .wg-cartes{--wg-f:#1b2533;--wg-h2:#2a4a7a;--wg-code:#243041;--wg-cit:#3a2d0c;--wg-cit-b:#c79a00;--wg-th-b:#2e4a75;--wg-pre:#0b0f14}}
.wg-tete{display:flex;gap:10px;align-items:flex-start;flex-wrap:wrap;margin-bottom:14px}
.wg-pas-liste{display:flex;gap:6px;flex-wrap:wrap;flex:1}
.wg-pas{display:inline-flex;align-items:center;gap:6px;border:1px solid var(--wg-l);background:var(--wg-fond);border-radius:999px;padding:5px 12px 5px 5px;cursor:pointer;font:inherit;font-size:13px;color:inherit}
.wg-pas:hover{border-color:var(--wg-b)}
.wg-pas.actif{background:var(--wg-h);border-color:var(--wg-h);color:#fff;font-weight:600}
.wg-etape{display:inline-grid;place-items:center;min-width:22px;height:22px;border-radius:50%;background:var(--wg-i);color:var(--wg-a);font-weight:700;font-size:12px}
.wg-pas.actif .wg-etape{background:rgba(255,255,255,.22);color:#fff}
.wg-corps{display:grid;grid-template-columns:minmax(0,1fr) 250px;gap:18px;align-items:start}
.wg-doc{background:var(--wg-fond);border:1px solid var(--wg-l);border-radius:10px;padding:26px 34px;max-width:900px;line-height:1.62;font-size:15px;min-width:0}
.wg-meta{font-size:12px;color:var(--wg-m);background:var(--wg-f);border-radius:6px;padding:6px 10px;margin-bottom:14px}
.wg-fichier{font-family:Consolas,monospace}
.wg-sig{float:right;font-style:italic}
.wg-doc h1,.wg-doc h2,.wg-doc h3{scroll-margin-top:14px;line-height:1.3}
.wg-doc h1{font-size:25px;color:var(--wg-a);border-bottom:3px solid var(--wg-a);padding-bottom:6px;margin:26px 0 12px}
.wg-doc h2{font-size:20px;color:#fff;background:linear-gradient(90deg,var(--wg-h),var(--wg-h2));border-radius:6px;padding:7px 12px;margin:26px 0 12px}
.wg-doc h3{font-size:16.5px;color:var(--wg-a);border-left:4px solid var(--wg-b);padding-left:9px;margin:20px 0 8px}
.wg-doc h4,.wg-doc h5,.wg-doc h6{font-size:15px;color:var(--wg-a);margin:16px 0 6px}
.wg-doc>:first-child+h1,.wg-doc>:first-child+h2{margin-top:4px}
.wg-doc p{margin:8px 0}
.wg-doc ul,.wg-doc ol{margin:6px 0 10px;padding-left:24px}
.wg-doc li{margin:3px 0}
.wg-doc li.wg-tache{list-style:none;margin-left:-20px}
.wg-doc li.wg-tache input{margin:0 6px 0 0;vertical-align:-2px;accent-color:var(--wg-b)}
.wg-doc code{font-family:Consolas,monospace;font-size:.9em;background:var(--wg-code);border-radius:4px;padding:1px 5px}
.wg-doc pre.wg-code{background:var(--wg-pre);color:var(--wg-pre-t);border-radius:8px;padding:14px 16px;overflow:auto;line-height:1.35;font-size:13px}
.wg-doc pre.wg-code code{background:none;padding:0;color:inherit;font-size:inherit}
.wg-doc blockquote{margin:12px 0;padding:8px 14px;border-left:4px solid var(--wg-cit-b);background:var(--wg-cit);border-radius:0 6px 6px 0}
.wg-doc blockquote p{margin:4px 0}
.wg-doc hr{border:0;border-top:1px dashed var(--wg-l);margin:22px 0}
.wg-doc a{color:var(--wg-b)}
.wg-doc a.wg-int{cursor:pointer;text-decoration:underline dotted}
.wg-doc a.wg-sec{text-decoration:underline dotted}
.wg-doc mark{background:#ffe58a;color:#1d2330;border-radius:3px;padding:0 3px}
.wg-doc li>p,.wg-doc li>.wg-table,.wg-doc li>pre.wg-code{margin:6px 0 8px}
.wg-doc .wg-note{font-size:.75em;line-height:0}.wg-doc .wg-note a{text-decoration:none;padding:0 2px}
.wg-notes{margin-top:26px;padding-top:10px;border-top:1px solid var(--wg-l);font-size:.92em}
.wg-alerte{--wg-z:#5b86d0;margin:12px 0;padding:8px 14px;border:1px solid var(--wg-z);border-left-width:5px;border-radius:6px}
.wg-al-ok{--wg-z:#5fae72}.wg-al-att{--wg-z:#e0a100}.wg-al-ko{--wg-z:#d9534f}.wg-al-imp{--wg-z:#9a7fd6}
.wg-doc .wg-alerte p{margin:4px 0}.wg-doc .wg-al-t{font-weight:700}
.wg-doc a>img{cursor:pointer}
.wg-doc kbd{font-family:Consolas,monospace;font-size:.85em;background:var(--wg-code);border:1px solid var(--wg-l);border-bottom-width:2px;border-radius:4px;padding:1px 6px}
.wg-doc :is(sub,sup){font-size:.75em;line-height:0}
.wg-doc dl{margin:8px 0}.wg-doc dt{font-weight:700}.wg-doc dd{margin:2px 0 8px 22px}
.wg-det{margin:12px 0;border:1px solid var(--wg-l);border-radius:8px}.wg-det>summary{cursor:pointer;padding:8px 14px;font-weight:600}
.wg-doc .wg-absent{color:var(--wg-m);text-decoration:line-through dotted}
.wg-table{overflow:auto;margin:10px 0 14px;border:1px solid var(--wg-l);border-radius:8px}
.wg-table table{border-collapse:collapse;width:100%;font-size:13.5px;line-height:1.45}
.wg-table th{background:var(--wg-i);color:var(--wg-a);text-align:left;padding:7px 10px;border-bottom:2px solid var(--wg-th-b);white-space:nowrap}
.wg-table td{padding:6px 10px;border-top:1px solid var(--wg-l);vertical-align:top}
.wg-table tbody tr:nth-child(even){background:var(--wg-f)}
.wg-table td:first-child{font-weight:600;color:var(--wg-a)}
.wg-som{position:sticky;top:0;max-height:calc(100vh - 110px);overflow:auto;background:var(--wg-fond);border:1px solid var(--wg-l);border-radius:10px;padding:10px 8px;font-size:13px}
.wg-som-t{font-weight:700;color:var(--wg-a);padding:0 6px 6px;border-bottom:1px solid var(--wg-l);margin-bottom:6px}
.wg-som a{display:block;padding:3px 6px;border-radius:5px;color:inherit;text-decoration:none;cursor:pointer;line-height:1.3}
.wg-som a:hover{background:var(--wg-i);color:var(--wg-a)}
.wg-som .wg-s1{font-weight:600;margin-top:3px}
.wg-som .wg-s2{padding-left:16px;color:var(--wg-m);font-size:12.5px}
.wg-pied{display:flex;justify-content:space-between;gap:10px;margin-top:28px;padding-top:14px;border-top:1px solid var(--wg-l)}
.wg-fig{margin:16px 0 18px;text-align:center}
.wg-fig img{max-width:100%;height:auto;border:1px solid var(--wg-l);border-radius:8px;cursor:zoom-in}
@media screen{:root[data-theme=sombre] .wg-fig img{filter:brightness(.88)}}
.wg-fig figcaption{font-size:13px;color:var(--wg-m);margin-top:6px;font-style:italic}
.wg-img-ligne{max-height:1.6em;vertical-align:middle;border-radius:3px;cursor:zoom-in}
.wg-absent-img{color:var(--wg-m);border:1px dashed var(--wg-l);border-radius:6px;padding:8px 10px}
.wg-zoom{position:fixed;inset:0;z-index:10000;background:rgba(10,14,20,.86);display:flex;align-items:center;justify-content:center;padding:2vh 2vw;cursor:zoom-out}
.wg-zoom img{max-width:100%;max-height:100%;background:#fff;border-radius:6px;box-shadow:0 8px 40px rgba(0,0,0,.5)}
.wg-cartes{display:grid;grid-template-columns:repeat(auto-fill,minmax(250px,1fr));gap:10px;margin:8px 0}
.wg-carte{display:flex;gap:10px;align-items:center;text-align:left;border:1px solid var(--line,#dfe3ea);border-left:5px solid var(--navy-2,#2e5090);background:var(--card,#fff);border-radius:8px;padding:10px 12px;cursor:pointer;font:inherit;color:inherit;white-space:normal}
.wg-carte:hover{background:var(--wg-f,#f6f8fc)}
.wg-carte .wg-etape{background:var(--info-bg,#e8eef9);color:var(--navy,#1f3864)}
.wg-ct{display:flex;flex-direction:column;gap:2px}
.wg-ct small{color:var(--muted,#5d6676)}
.wg-barre-niveau{display:flex;flex-wrap:wrap;align-items:center;gap:8px 16px;margin:0 0 12px}
.wg-niveaux{display:inline-flex;align-items:center;gap:4px;flex-wrap:wrap}
.wg-nv-t{font-size:12px;font-weight:700;color:var(--wg-m);margin-right:4px;text-transform:uppercase;letter-spacing:.04em}
.wg-nv{display:inline-flex;align-items:center;gap:5px;border:1px solid var(--wg-l);background:var(--wg-fond);color:inherit;border-radius:999px;padding:5px 13px;cursor:pointer;font:inherit;font-size:13px}
.wg-nv:hover{border-color:var(--wg-b)}
.wg-nv[aria-pressed=true]{background:var(--wg-h);border-color:var(--wg-h);color:#fff;font-weight:600}
.wg-nv-a{font-size:12px;color:var(--wg-m)}
.wg-niv{--wg-z:#6e94d6;margin:14px 0;border:1px solid var(--wg-z);border-left-width:5px;border-radius:10px;background:var(--wg-fond);overflow:hidden}
.wg-n-debutant{--wg-z:#5fae72}.wg-n-plus{--wg-z:#5b86d0}.wg-n-expert{--wg-z:#9a7fd6}
.wg-niv>summary{cursor:pointer;padding:9px 14px;display:flex;align-items:center;gap:8px;list-style:none;background:color-mix(in srgb,var(--wg-z) 13%,var(--wg-fond))}
.wg-niv>summary::-webkit-details-marker{display:none}
.wg-niv>summary::after{content:"▸";margin-left:auto;color:var(--wg-m);transition:transform .15s}
.wg-niv[open]>summary::after{transform:rotate(90deg)}
.wg-ni{font-size:17px}
.wg-nt{color:var(--wg-m);font-weight:400}
.wg-nt::before{content:"— "}
.wg-nc{padding:2px 18px 12px}
.wg-nc>:first-child{margin-top:10px}
.wg-doc .wg-nc h2{margin-top:18px}
.wg-sz{font-size:11px}
.wmenu .wm-it[data-wnav^="guide:"],.wmenu .wm-it[data-wnav^="guide:"] span{white-space:normal;line-height:1.3}
@media (max-width:1100px){.wg-corps{grid-template-columns:minmax(0,1fr)}.wg-som{position:static;max-height:none;order:-1}}
@media print{.wg-tete,.wg-som,.wg-pied,.wg-zoom,.wg-barre-niveau{display:none}.wg-niv{break-inside:auto;border-left-width:3px}.wg-doc{border:0;padding:0;max-width:none}.wg-fig{break-inside:avoid}.wg-fig img{border:0}}`;

  if (typeof document !== "undefined" && document.head && !document.getElementById("werb-guides-style")) {
    const st = document.createElement("style");
    st.id = "werb-guides-style";
    st.textContent = CSS;
    document.head.appendChild(st);
    // Sommaire : défilement vers la section sans toucher à l'adresse de la page
    document.addEventListener("click", e => {
      // Image agrandie : un clic l'ouvre en plein écran, un second clic (ou Échap) la referme
      const z = document.querySelector(".wg-zoom");
      if (z && (e.target === z || z.contains(e.target))) { z.remove(); return; }
      const im = e.target.closest && e.target.closest("img[data-werb-zoom]");
      if (im && !im.closest("a")) {   // image cliquable : le lien l'emporte
        const fond = document.createElement("div");
        fond.className = "wg-zoom";
        fond.setAttribute("role", "dialog");
        const grand = document.createElement("img");
        grand.src = im.src; grand.alt = im.alt;
        fond.appendChild(grand);
        document.body.appendChild(fond);
        return;
      }
      const nv = e.target.closest && e.target.closest("[data-werb-niveau]");
      if (nv) { e.preventDefault(); definirNiveau(nv.dataset.werbNiveau); return; }
      const a = e.target.closest && e.target.closest("[data-werb-ancre]");
      if (!a) return;
      e.preventDefault();
      const cible = document.getElementById(a.dataset.werbAncre);
      if (cible) {
        for (let p = cible.closest("details:is(.wg-niv,.wg-det)"); p; p = p.parentElement && p.parentElement.closest("details:is(.wg-niv,.wg-det)")) p.open = true;   // zone repliée : ouverte pour montrer la section
        cible.scrollIntoView({ behavior: "smooth", block: "start" });
      }
    });
    // Impression : toutes les zones sont ouvertes, puis rétablies selon le niveau
    window.addEventListener("beforeprint", () => document.querySelectorAll("details:is(.wg-niv,.wg-det)").forEach(d => { d.open = true; }));
    window.addEventListener("afterprint", () => appliquerNiveau());
    document.addEventListener("keydown", e => { if (e.key === "Escape") { const z = document.querySelector(".wg-zoom"); if (z) z.remove(); } });
  }

  return { VERSION, rendre, guides: liste_guides, trouver, entrees, dossiers, cartes, vue, NIVEAUX, niveau, definirNiveau, suggerer, appliquerNiveau };
})());

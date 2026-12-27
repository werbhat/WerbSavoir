/*! WerbSMSI enrichir 1.0.0 – Développé par @WerbHat */
/* Composant commun facultatif (charte §7.9) : code coloré et diagrammes Mermaid dans les textes Markdown rendus par guides.js (1.6.0 ou plus),
   sans connexion Internet. Analyse : docs_build/conception/Analyse_code_colore_mermaid.md, décisions du 2026-12-27.

   Il ne change pas le rendu : il complète après coup les blocs « pre.wg-code[data-langue] » qui apparaissent dans la page.
   - Code : Highlight.js (window.hljs, vendor/highlight.min.js et highlight-extra.min.js). Langage inconnu ou bibliothèque absente : texte simple.
   - Langage affiché en haut à droite du bloc, tel qu'il est écrit dans le texte (CSS seul : ni copié avec le code, ni exporté).
   - Mermaid : bibliothèque compressée (window.WERB_MERMAID_GZ, vendor/mermaid.gz.js), décompressée seulement au premier bloc « mermaid » affiché
     ou exporté. Le dessin se fait dans un cadre isolé (iframe sandbox sans accès à la page, CSP propre sans aucun réseau) ; seul le SVG
     en revient, affiché comme une image : aucun script d'une fiche ne peut s'exécuter. La CSP du module ne change pas.
   - Diagramme invalide : le code reste affiché avec le message d'erreur.
   API : WerbEnrichir = { VERSION, colorer(texte, langue) → HTML ou null, dessiner(code) → { src, w, h }, enImages(html rendu) → HTML dont les
   blocs mermaid sont des images JPEG (PDF et Word), enrichir(racine) }.
   Les JPEG d'enImages sont dessinés ×2 et l'annoncent dans leur en-tête (192 points par pouce) : l'export les affiche à leur taille réelle. */
const WerbEnrichir = (() => {
  const VERSION = "1.0.0", CODE_MAX = 200000, DELAI = 250, ATTENTE = 15000;
  const esc = s => String(s).replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]);

  /* ---------------------------------------------------------------- code coloré */
  const ALIAS = { "shell-session": "shell", console: "shell", zsh: "bash", ps: "powershell", bat: "dos", cmd: "dos", batch: "dos", conf: "ini", cfg: "ini", docker: "dockerfile" };
  const INVITE = /^[ \t]{0,3}[\w.@~/:[\]()-]*[$>%] /m;                     // « $ commande », « root@srv:~$ commande »
  function colorer(texte, langue) {
    const h = globalThis.hljs; let l = String(langue || "").toLowerCase(); l = ALIAS[l] || l;
    if (l === "shell" && !INVITE.test(texte)) l = "bash";                   // « shell » désigne le plus souvent un script, pas une session
    if (!h || !l || l === "plaintext" || texte.length > CODE_MAX || !h.getLanguage(l) || h.getLanguage(l).name === "Plain text") return null;
    try { return h.highlight(texte, { language: l, ignoreIllegals: true }).value; } catch (e) { return null; }
  }

  /* ---------------------------------------------------------------- diagrammes : cadre isolé */
  let cadre = null, file = Promise.resolve(), num = 0;
  const CACHE = new Map();                                                 // code → Promise({ src, w, h })
  const PRETS = new Map();                                                 // code → { src, w, h } déjà dessiné : remplacement immédiat, sans clignotement
  const disponible = () => typeof globalThis.WERB_MERMAID_GZ === "string" && typeof DecompressionStream !== "undefined";
  function attendre(f, voulu) {
    return new Promise((ok, ko) => {
      const fin = () => { removeEventListener("message", lire); clearTimeout(t); };
      const lire = e => { if (e.source === f.contentWindow && e.data && voulu(e.data)) { fin(); ok(e.data); } };
      const t = setTimeout(() => { fin(); ko(new Error("le dessin n'a pas répondu à temps")); }, ATTENTE);
      addEventListener("message", lire);
    });
  }
  async function ouvrirCadre() {
    const oct = Uint8Array.from(atob(globalThis.WERB_MERMAID_GZ), c => c.charCodeAt(0));
    const lib = await new Response(new Blob([oct]).stream().pipeThrough(new DecompressionStream("gzip"))).text();
    const f = document.createElement("iframe");
    f.setAttribute("sandbox", "allow-scripts"); f.setAttribute("aria-hidden", "true"); f.tabIndex = -1; f.title = "Dessin des diagrammes"; f.dataset.werbEnrichir = "";
    f.style.cssText = "position:fixed;left:-10000px;top:0;width:1200px;height:800px;border:0;visibility:hidden";
    const S = "script", pilote = `
const PALE=Object.fromEntries(["#dbe5f4","#e6eedb","#f5e6d3","#e8def2","#d9eceb","#f3dcdc","#eeeccd","#dfe3e8","#cfdcef","#dcead0","#efdcc4","#dfd2ec"].flatMap((c,i)=>[["cScale"+i,c],["cScaleLabel"+i,"#111827"]]));
// Teintes pâles à texte foncé, sauf pour Git (libellés blancs)
const regler=code=>mermaid.initialize({startOnLoad:false,securityLevel:"strict",htmlLabels:false,flowchart:{htmlLabels:false},theme:"neutral",themeVariables:/^\\s*gitGraph/m.test(code)?{}:PALE,fontFamily:"Segoe UI, Arial, sans-serif",suppressErrorRendering:true});
// Carte mentale : libellé recentré dans sa forme (sans HTML, Mermaid décale celui de la racine)
const centrer=z=>z.querySelectorAll(".mindmap-node").forEach(n=>{const t=n.querySelector("text"),s=[...n.children].find(x=>/^(rect|circle|path|polygon|ellipse)$/.test(x.tagName)||(x.tagName==="g"&&!x.contains(t)));
if(!t||!s)return;const a=t.getBoundingClientRect(),b=s.getBoundingClientRect(),m=t.getScreenCTM(),d=(b.left+b.right-a.left-a.right)/2/(m&&m.a||1);
if(Math.abs(d)>1){const g=document.createElementNS("http://www.w3.org/2000/svg","g");g.setAttribute("transform","translate("+d+" 0)");t.replaceWith(g);g.append(t)}});
addEventListener("message",async e=>{if(e.source!==parent)return;const {id,code}=e.data;
try{regler(code);const r=await mermaid.render("d"+id,code),z=document.createElement("div");z.innerHTML=r.svg;document.body.append(z);centrer(z);z.remove();parent.postMessage({id,svg:new XMLSerializer().serializeToString(z.firstElementChild)},"*")}
catch(x){parent.postMessage({id,err:String(x&&x.message||x)},"*")}});
parent.postMessage({pret:1},"*");`;
    f.srcdoc = `<!doctype html><meta charset="utf-8"><meta http-equiv="Content-Security-Policy" content="default-src 'none'; script-src 'unsafe-inline'; style-src 'unsafe-inline'"><body>`
      + `<${S}>${lib.replace(/<\/script/gi, "<\\/script")}</${S}><${S}>${pilote}</${S}>`;
    const pret = attendre(f, d => d.pret); document.body.appendChild(f);
    try { await pret; } catch (e) { f.remove(); throw e; }
    return f;
  }
  async function tracer(code) {
    if (!disponible()) throw new Error("bibliothèque Mermaid absente");
    if (!cadre || !cadre.isConnected) cadre = await ouvrirCadre();
    const id = ++num, rep = attendre(cadre, d => d.id === id);
    cadre.contentWindow.postMessage({ id, code }, "*");
    let r; try { r = await rep; } catch (e) { cadre.remove(); cadre = null; throw e; }   // cadre bloqué : remplacé au prochain dessin
    if (r.err !== undefined) throw new Error(r.err);
    // Taille réelle prise dans viewBox : sans elle, une image SVG n'a pas de dimensions fixes
    const d = new DOMParser().parseFromString(String(r.svg), "image/svg+xml").documentElement, vb = (d.getAttribute("viewBox") || "").trim().split(/[\s,]+/).map(Number);
    if (d.localName !== "svg" || vb.length !== 4 || !(vb[2] > 0) || !(vb[3] > 0)) throw new Error("dessin illisible");
    const w = Math.ceil(vb[2]), h = Math.ceil(vb[3]);
    d.setAttribute("width", w); d.setAttribute("height", h); d.style.maxWidth = "";
    let bin = ""; for (const o of new TextEncoder().encode(new XMLSerializer().serializeToString(d))) bin += String.fromCharCode(o);
    const src = "data:image/svg+xml;base64," + btoa(bin);
    await charger(src);
    return { src, w, h };
  }
  const charger = src => new Promise((ok, ko) => { const i = new Image(); i.onload = () => ok(i); i.onerror = () => ko(new Error("dessin illisible")); i.src = src; });
  function dessiner(code) {
    const c = String(code).replace(/\r\n?/g, "\n").trim();
    if (!CACHE.has(c)) {
      const p = file.then(() => tracer(c)); file = p.catch(() => {});       // un dessin à la fois
      CACHE.set(c, p); p.then(r => PRETS.set(c, r), () => CACHE.delete(c));
      if (CACHE.size > 200) { const a = CACHE.keys().next().value; CACHE.delete(a); PRETS.delete(a); }
    }
    return CACHE.get(c);
  }
  const message = e => String(e && e.message || e).replace(/\s+$/, "").slice(0, 600);

  /* ---------------------------------------------------------------- blocs affichés */
  const DERNIERS = new WeakMap();                                          // aperçu → derniers dessins : gardés pendant la frappe
  function figure(r, code, ancien) {
    const f = document.createElement("figure"); f.className = "wg-fig we-dia" + (ancien ? " we-ancien" : "");
    f.innerHTML = `<img src="${r.src}" width="${r.w}" height="${r.h}" alt="Diagramme (son code est donné dessous)" data-werb-zoom title="Cliquer pour agrandir"><details class="we-src"><summary>Code du diagramme</summary><pre class="wg-code"><code>${esc(code)}</code></pre></details>`;
    return f;
  }
  function mermaid(pre, rang) {
    const code = pre.textContent.trim(), doc = pre.closest(".wg-doc") || pre.parentElement;
    if (!code || !disponible()) return;
    const l = DERNIERS.get(doc) || []; DERNIERS.set(doc, l);
    let place = pre;
    const poser = n => { if (place.isConnected) { place.replaceWith(n); place = n; teinter(n); } };
    const pret = PRETS.get(code);
    if (pret) { l[rang] = pret; poser(figure(pret, code)); return; }
    if (l[rang] && doc.matches(".wm-apercu")) poser(figure(l[rang], code, true)); else pre.setAttribute("aria-busy", "true");
    setTimeout(async () => {
      if (!place.isConnected) return;                                       // texte déjà remplacé (frappe en cours)
      try { const r = await dessiner(code); if (place.isConnected) l[rang] = r; poser(figure(r, code)); }
      catch (e) {
        const z = document.createElement("div"); z.className = "we-erreur";
        z.innerHTML = `<p class="we-msg" role="note">⚠ Diagramme Mermaid non dessiné : ${esc(message(e))}</p><pre class="wg-code"><code>${esc(code)}</code></pre>`;
        poser(z);
      }
    }, doc.matches(".wm-apercu") ? DELAI : 0);
  }
  // Fond clair ou foncé réellement affiché (thèmes du module, thèmes de lecture) : la palette suit
  function teinter(racine) {
    const l = racine.matches && racine.matches("pre.wg-code") ? [racine] : racine.querySelectorAll("pre.wg-code");
    l.forEach(p => {
      const c = (getComputedStyle(p).backgroundColor.match(/[\d.]+/g) || [255, 255, 255]).map(Number);
      p.classList.toggle("we-clair", .2126 * c[0] + .7152 * c[1] + .0722 * c[2] > 128);
    });
  }
  function enrichir(racine) {
    const l = [...(racine.matches && racine.matches("pre.wg-code") ? [racine] : []), ...racine.querySelectorAll("pre.wg-code")];
    if (!l.length) return;
    const rangs = new Map();
    l.forEach(p => {
      const langue = p.dataset.langue; if (!langue || p.dataset.weFait !== undefined) return;
      p.dataset.weFait = "";
      if (langue.toLowerCase() === "mermaid") { const d = p.closest(".wg-doc"), n = rangs.get(d) || 0; rangs.set(d, n + 1); mermaid(p, n); return; }
      const c = p.querySelector("code"), h = c && colorer(c.textContent, langue);
      if (h) c.innerHTML = h;
    });
    l.forEach(p => { if (p.isConnected) teinter(p); });
  }

  /* ---------------------------------------------------------------- export : blocs mermaid en images */
  async function enJpeg(r) {
    const i = await charger(r.src), k = Math.min(2, 6000 / r.w, 6000 / r.h), c = document.createElement("canvas");
    c.width = Math.max(1, Math.round(r.w * k)); c.height = Math.max(1, Math.round(r.h * k));
    const g = c.getContext("2d"); g.fillStyle = "#fff"; g.fillRect(0, 0, c.width, c.height); g.drawImage(i, 0, 0, c.width, c.height);
    const o = atob(c.toDataURL("image/jpeg", .92).split(",")[1]);
    // En-tête JFIF : 192 points par pouce (unité 1), lu par l'export pour rendre la taille réelle
    const b = o.slice(6, 11) === "JFIF\0" ? o.slice(0, 13) + "\x01\x00\xC0\x00\xC0" + o.slice(18) : o;
    return "data:image/jpeg;base64," + btoa(b);
  }
  async function enImages(html) {
    const d = new DOMParser().parseFromString(`<body>${html ?? ""}</body>`, "text/html");
    if (disponible()) for (const p of d.querySelectorAll("pre.wg-code[data-langue]")) {
      if (p.dataset.langue.toLowerCase() !== "mermaid") continue;
      try {
        const f = d.createElement("figure"), i = d.createElement("img"); f.className = "wg-fig"; i.src = await enJpeg(await dessiner(p.textContent)); i.alt = "";
        f.append(i); p.replaceWith(f);
      } catch (e) { /* diagramme invalide : son code reste dans le document */ }
    }
    return d.body.innerHTML;
  }

  /* ---------------------------------------------------------------- couleurs et suivi de la page */
  const FONCE = "--we-c:#b3bfce;--we-k:#ff9da4;--we-s:#a8d8a0;--we-n:#ffc58f;--we-f:#8ec7ff;--we-t:#e6b8ff;--we-v:#7fe0d4";
  const CLAIR = "--we-c:#4b5563;--we-k:#a0111f;--we-s:#0b5a2a;--we-n:#7a3e00;--we-f:#0b4a9e;--we-t:#6b21a8;--we-v:#0b5561";
  const CSS = `
pre.wg-code{${FONCE}}pre.wg-code.we-clair{${CLAIR}}
.wg-doc pre.wg-code[data-langue]{position:relative;overflow:visible;padding:0}
.wg-doc pre.wg-code[data-langue]>code{display:block;overflow:auto;padding:28px 16px 14px}
.wg-doc pre.wg-code[data-langue]::before{content:attr(data-langue);position:absolute;top:6px;right:12px;font:11.5px/1.4 "Segoe UI",Arial,sans-serif;color:var(--we-c);pointer-events:none}
.wg-code :is(.hljs-comment,.hljs-quote){color:var(--we-c);font-style:italic}
.wg-code :is(.hljs-keyword,.hljs-selector-tag,.hljs-literal,.hljs-section,.hljs-doctag,.hljs-deletion){color:var(--we-k)}
.wg-code :is(.hljs-string,.hljs-regexp,.hljs-addition,.hljs-char){color:var(--we-s)}
.wg-code :is(.hljs-number,.hljs-symbol,.hljs-bullet,.hljs-link){color:var(--we-n)}
.wg-code :is(.hljs-title,.hljs-built_in,.hljs-name,.hljs-selector-id,.hljs-selector-class){color:var(--we-f)}
.wg-code :is(.hljs-type,.hljs-attr,.hljs-attribute,.hljs-meta,.hljs-property){color:var(--we-t)}
.wg-code :is(.hljs-variable,.hljs-template-variable,.hljs-params){color:var(--we-v)}
.wg-code .hljs-subst{color:inherit}.wg-code .hljs-emphasis{font-style:italic}.wg-code .hljs-strong{font-weight:700}
.wg-fig.we-dia img{background:#fff;padding:8px;box-sizing:content-box;max-width:calc(100% - 18px)}.wg-fig.we-ancien img{opacity:.55}
.we-src{font-size:12px;text-align:left;margin-top:4px}.we-src summary{cursor:pointer;color:var(--wg-m)}
.we-msg{white-space:pre-wrap;font-family:Consolas,monospace;font-size:12.5px;border-left:4px solid var(--wg-cit-b);background:var(--wg-cit);padding:8px 12px;margin:8px 0}
@media print{.we-src{display:none}.wg-doc pre.wg-code.wg-code{${CLAIR};background:#fff;color:#000;border:1px solid #999;white-space:pre-wrap;overflow-wrap:anywhere}}`;
  if (typeof document !== "undefined") {
    const depart = () => {
      document.head.appendChild(Object.assign(document.createElement("style"), { id: "werb-enrichir-style", textContent: CSS }));
      enrichir(document.body);
      new MutationObserver(l => {
        let theme = false; const ajouts = new Set();
        for (const m of l) { if (m.type === "attributes") theme = true; else m.addedNodes.forEach(n => { if (n.nodeType === 1) ajouts.add(n); }); }
        ajouts.forEach(n => { if (n.isConnected) enrichir(n); });
        if (theme) teinter(document.body);
      }).observe(document.documentElement, { childList: true, subtree: true, attributes: true, attributeFilter: ["data-theme", "data-lecture"] });
    };
    if (document.body) depart(); else document.addEventListener("DOMContentLoaded", depart);
  }
  return Object.freeze({ VERSION, colorer, dessiner, enImages, enrichir });
})();
if (typeof window !== "undefined") window.WerbEnrichir = WerbEnrichir;

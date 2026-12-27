/*! WerbSavoir – Développé par @WerbHat */
/* Identité du lecteur WerbSavoir (fichier autonome). Le recueil lui-même est décrit par savoir.json. */
const WERB = Object.freeze((() => {
  const bytes = [68, 195, 169, 118, 101, 108, 111, 112, 112, 195, 169, 32, 112, 97, 114, 32, 64, 87, 101, 114, 98, 72, 97, 116];
  const signature = new TextDecoder("utf-8").decode(new Uint8Array(bytes));
  const produit = "WerbSavoir", version = "0.1.0";
  return {
    id: "werbsavoir", produit, version, auteur: "@WerbHat", signature, integration: "",
    description: "Lecteur-éditeur du recueil de connaissances WerbSavoir",
    rubrique: "gouvernance", portees: ["groupe", "site"], charte: "1.0",
    get ligne() { return [`${produit} v${version}`, signature, this.integration].filter(Boolean).join(" – "); },
    format: "WERBSAVOIR", schema: 1, formatsLus: [], extension: ".md",
  };
})());
window.WERB = WERB;
console.info(`%c${WERB.produit}%c v${WERB.version} — ${WERB.signature}`, "font-weight:bold;color:#1f3864", "color:#595959");

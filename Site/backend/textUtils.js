/**
 * textUtils.js
 * ─────────────────────────────────────────────────────────────────────────────
 * Pipeline en deux phases :
 *
 *   Phase 1 — Import   : cleanText() uniquement (synchrone, pas de réseau)
 *   Phase 2 — Traduction : processField() / processProfession() (async, LibreTranslate)
 *
 * Logique de traduction dans processField :
 *   - locale === "fr"          → pas de traduction
 *   - franc détecte "fra"/"und" → pas de traduction
 *   - langue dans ISO3_TO_LIBRE → traduction avec code précis
 *   - langue inconnue           → tentative avec source "auto"
 *
 * Dépendances : npm install franc-min html-entities
 *
 * Variables d'environnement :
 *   LIBRETRANSLATE_URL    → ex: http://libretranslate:5000
 *   LIBRETRANSLATE_APIKEY → laisser vide si pas d'auth
 * ─────────────────────────────────────────────────────────────────────────────
 */

"use strict";

const { franc } = require("franc-min");
const { decode } = require("html-entities");
const fetch = global.fetch || require("node-fetch");

const LIBRE_URL    = (process.env.LIBRETRANSLATE_URL || "http://localhost:5000").replace(/\/$/, "");
const LIBRE_APIKEY = process.env.LIBRETRANSLATE_APIKEY || "";

// ─── Nettoyage (synchrone — utilisé pendant l'import) ────────────────────────

function cleanText(str) {
  if (!str || typeof str !== "string") return str ?? null;

  let out = str;

  // 1. Décoder les entités HTML (&amp; &nbsp; &#x27; …)
  out = decode(out);

  // 2. Remplacer les <br> / <br/> par un espace
  out = out.replace(/<br\s*\/?>/gi, " ");

  // 3. Supprimer toutes les balises HTML restantes
  out = out.replace(/<[^>]+>/g, "");

  // 4. Garder uniquement : lettres (dont accentuées), chiffres,
  //    espaces, sauts de ligne, tabulations, et la ponctuation . , ? : ; !
  out = out.replace(/[^a-zA-Z0-9\u00C0-\u024F\s.,?:;!]/gu, "");

  // 5. Normaliser les espaces multiples et sauts de ligne excessifs
  out = out.replace(/[ \t]+/g, " ").replace(/\n{3,}/g, "\n\n").trim();

  return out || null;
}

// ─── Table ISO 639-3 → ISO 639-1 (LibreTranslate) ────────────────────────────

const ISO3_TO_LIBRE = {
  eng: "en", spa: "es", deu: "de", nld: "nl", ita: "it",
  por: "pt", pol: "pl", ron: "ro", ces: "cs", slk: "sk",
  hun: "hu", swe: "sv", nor: "no", nob: "no", dan: "da", fin: "fi",
  fra: "fr",
};

// ─── Traduction via LibreTranslate (async) ────────────────────────────────────

async function translateToFr(text, sourceLang = "auto") {
  if (!text) return text;

  try {
    const body = {
      q: text,
      source: sourceLang,
      target: "fr",
      format: "text",
    };
    if (LIBRE_APIKEY) body.api_key = LIBRE_APIKEY;

    const response = await fetch(`${LIBRE_URL}/translate`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(body),
    });

    if (!response.ok) {
      const err = await response.text();
      console.warn(`⚠️  LibreTranslate HTTP ${response.status}: ${err.slice(0, 120)}`);
      return text;
    }

    const data = await response.json();
    return data.translatedText || text;

  } catch (err) {
    // console.warn(`⚠️  LibreTranslate indisponible (${err.message}) — texte original conservé`);
    return text;
  }
}

// ─── Pipeline complet (nettoyage + détection + traduction) ───────────────────
// À utiliser UNIQUEMENT dans la phase de traduction (translatePendingJobs),
// pas pendant l'import.

/**
 * @param {string|null} str
 * @param {string|null} locale  job.details.locale (ex: "fr", "en") — optionnel
 */
async function processField(str, locale) {
  if (!str || typeof str !== "string") return str ?? null;

  // Étape 1 — nettoyage (au cas où le texte brut serait passé directement)
  const cleaned = cleanText(str);
  if (!cleaned) return null;

  // Étape 2 — si la locale API indique déjà "fr", on s'arrête là
  const localeLang = locale ? locale.split("-")[0].toLowerCase() : null;
  if (localeLang === "fr") return cleaned;

  // Étape 3 — détection de langue via franc-min
  const lang3 = franc(cleaned, { minLength: 20 });

  // Texte trop court ou indéterminé → pas de traduction
  if (lang3 === "und") return cleaned;

  // Déjà en français (franc-min confirme) → pas de traduction
  if (lang3 === "fra") return cleaned;

  const sourceLang = ISO3_TO_LIBRE[lang3];
  if (!sourceLang) return cleaned; // langue non chargée dans LT → texte conservé
  return translateToFr(cleaned, sourceLang);
}

/**
 * @param {object|null} profession
 * @param {string|null} locale
 */
async function processProfession(profession, locale) {
  if (!profession) return profession;
  // mysql2 peut retourner le champ JSON déjà désérialisé en objet
  const obj = typeof profession === "string" ? JSON.parse(profession) : profession;
  if (typeof obj !== "object" || obj === null) return obj;

  const result = { ...obj };
  if (result.name)         result.name         = await processField(result.name, locale);
  if (result.categoryName) result.categoryName = await processField(result.categoryName, locale);
  return result;
}

// ─── Export ───────────────────────────────────────────────────────────────────

module.exports = {
  cleanText,          // Phase 1 — import   (synchrone)
  translateToFr,      // Brique bas niveau   (async)
  processField,       // Phase 2 — traduction (async)
  processProfession,  // Phase 2 — traduction (async)
};
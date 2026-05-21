

"use strict";

const { franc } = require("franc-min");
const { decode } = require("html-entities");
const fetch = global.fetch || require("node-fetch");

const LIBRE_URL    = (process.env.LIBRETRANSLATE_URL || "http://localhost:5000").replace(/\/$/, "");
const LIBRE_APIKEY = process.env.LIBRETRANSLATE_APIKEY || "";



function cleanText(str) {
  if (!str || typeof str !== "string") return str ?? null;

  let out = str;


  out = decode(out);


  out = out.replace(/<br\s*\/?>/gi, " ");


  out = out.replace(/<[^>]+>/g, "");


  out = out.replace(/[^a-zA-Z0-9\u00C0-\u024F\s.,?:;!]/gu, "");


  out = out.replace(/[ \t]+/g, " ").replace(/\n{3,}/g, "\n\n").trim();

  return out || null;
}



const ISO3_TO_LIBRE = {
  eng: "en", spa: "es", deu: "de", nld: "nl", ita: "it",
  por: "pt", pol: "pl", ron: "ro", ces: "cs", slk: "sk",
  hun: "hu", swe: "sv", nor: "no", nob: "no", dan: "da", fin: "fi",
  fra: "fr",
};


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


/**
 * @param {string|null} str
 * @param {string|null} locale
 */
async function processField(str, locale) {
  if (!str || typeof str !== "string") return str ?? null;

  const cleaned = cleanText(str);
  if (!cleaned) return null;


  const localeLang = locale ? locale.split("-")[0].toLowerCase() : null;
  if (localeLang === "fr") return cleaned;

  const lang3 = franc(cleaned, { minLength: 20 });


  if (lang3 === "und") return cleaned;


  if (lang3 === "fra") return cleaned;

  const sourceLang = ISO3_TO_LIBRE[lang3];
  if (!sourceLang) return cleaned;
  return translateToFr(cleaned, sourceLang);
}

/**
 * @param {object|null} profession
 * @param {string|null} locale
 */
async function processProfession(profession, locale) {
  if (!profession) return profession;

  const obj = typeof profession === "string" ? JSON.parse(profession) : profession;
  if (typeof obj !== "object" || obj === null) return obj;

  const result = { ...obj };
  if (result.name)         result.name         = await processField(result.name, locale);
  if (result.categoryName) result.categoryName = await processField(result.categoryName, locale);
  return result;
}


module.exports = {
  cleanText,
  translateToFr,
  processField,
  processProfession,
};
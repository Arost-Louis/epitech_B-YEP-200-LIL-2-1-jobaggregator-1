require("dotenv").config();
const readline = require("node:readline");
const mysql    = require("mysql2/promise");
const { filterJobs, buildSystemPrompt } = require("./filter");

// ── Config ───────────────────────────────────────────────────
const BASE_URL = process.env.LLM_BASE_URL || "http://host.docker.internal:1234/v1";
const MODEL    = process.env.LLM_MODEL    || "gemma-4-e4b";
const TOP_K    = parseInt(process.env.TOP_K || "5", 10);

// ── Connexion MySQL ──────────────────────────────────────────
async function getConnection() {
  return mysql.createConnection({
    host:      process.env.MYSQL_HOST,
    user:      process.env.MYSQL_USER,
    password:  process.env.MYSQL_PASSWORD,
    database:  process.env.MYSQL_DATABASE,
    charset:   "utf8mb4",
  });
}

// ── Helper JSON sécurisé ─────────────────────────────────────
// mysql2 retourne parfois déjà un objet pour les colonnes JSON
function safeJson(val, fallback) {
  if (val === null || val === undefined) return fallback;
  if (typeof val === "object") return val;           // déjà parsé par mysql2
  try { return JSON.parse(val); } catch { return fallback; }
}

// ── Chargement des jobs depuis la DB ─────────────────────────
// Reconstruit la structure attendue par filter.js
async function loadJobsFromDB(connection) {
  const [rows] = await connection.execute(`
    SELECT
      jo.id,
      jo.companyId,
      jo.contractTypes,
      jo.createdAt,
      jo.descriptionPreview,
      jo.globalId,
      jo.lastUpdate,
      jo.publishDate,
      jo.premium,
      jo.profession,
      jo.seoAlias,
      jo.status,
      jo.title,
      jo.latitude,
      jo.longitude,
      jo.formattedPlaces,
      jo.type,
      jo.application30Days,
      jo.reference,
      jo.ranking,

      -- details
      jod.remotePolicy     AS d_remotePolicy,
      jod.daysPerWeek      AS d_daysPerWeek,
      jod.requiredExperience AS d_requiredExperience,
      jod.salaryCurrency   AS d_salaryCurrency,
      jod.salaryMin        AS d_salaryMin,
      jod.salaryMax        AS d_salaryMax,
      jod.salaryRecurrence AS d_salaryRecurrence,
      jod.salaryMaxParYear AS d_salaryMaxParYear,
      jod.locale           AS d_locale,
      jod.professionId     AS d_professionId,

      -- smallCompany
      jsc.companyName      AS sc_companyName,
      jsc.companyHandle    AS sc_companyHandle,
      jsc.companyseoAlias  AS sc_seoAlias,
      jsc.companyType      AS sc_companyType,
      jsc.companyTypeExplicit AS sc_companyTypeExplicit,
      jsc.sector           AS sc_sector,

      -- analytics
      jan.visitsCount      AS a_visitsCount,
      jan.applications     AS a_applications,
      jan.totalApplications AS a_totalApplications,
      jan.ctr              AS a_ctr,
      jan.cta              AS a_cta

    FROM job_offer jo
    LEFT JOIN job_offer_details     jod ON jod.details_id     = jo.id
    LEFT JOIN job_offer_smallCompany jsc ON jsc.smallCompany_id = jo.id
    LEFT JOIN job_offer_analytics    jan ON jan.analytics_id   = jo.id
    WHERE jo.status = 'JOB_PUBLISHED'
  `);

  // Récupère les skills en une seule requête groupée
  const [skillRows] = await connection.execute(`
    SELECT skillList_id, name, value
    FROM job_offer_skillList
  `);

  // Map skills par job id
  const skillsByJob = {};
  for (const skill of skillRows) {
    if (!skillsByJob[skill.skillList_id]) skillsByJob[skill.skillList_id] = [];
    skillsByJob[skill.skillList_id].push({ name: skill.name, value: skill.value });
  }

  // Reconstruit la structure attendue par filter.js
  return rows.map((row) => ({
    id:                row.id,
    companyId:         row.companyId,
    contractTypes:     row.contractTypes ? [row.contractTypes] : [],
    createdAt:         row.createdAt,
    descriptionPreview: row.descriptionPreview,
    globalId:          row.globalId,
    lastUpdate:        row.lastUpdate,
    publishDate:       row.publishDate,
    premium:           !!row.premium,
    profession:        safeJson(row.profession, {}),
    seoAlias:          row.seoAlias,
    status:            row.status,
    title:             row.title,
    formattedPlaces:   row.formattedPlaces ? [row.formattedPlaces] : [],
    type:              row.type,
    reference:         row.reference,
    ranking:           row.ranking || 0,

    skillsList: skillsByJob[row.id] || [],

    details: {
      remotePolicy: {
        frequency:   row.d_remotePolicy  || null,
        daysPerWeek: row.d_daysPerWeek   || null,
      },
      requiredExperience: row.d_requiredExperience || 0,
      salary: {
        currency:   row.d_salaryCurrency  || "EUR",
        min:        row.d_salaryMin       || null,
        max:        row.d_salaryMax       || null,
        recurrence: row.d_salaryRecurrence || null,
        maxPerYear: row.d_salaryMaxParYear || null,
      },
      locale:      row.d_locale      || null,
      professionId: row.d_professionId || null,
    },

    smallCompany: {
      companyName:         row.sc_companyName         || null,
      handle:              row.sc_companyHandle       || null,
      seoAlias:            row.sc_seoAlias            || null,
      companyType:         row.sc_companyType         || null,
      companyTypeExplicit: row.sc_companyTypeExplicit || null,
      sectors:             safeJson(row.sc_sector, []),
    },

    analytics: {
      visitsCount:       row.a_visitsCount       || 0,
      applications:      row.a_applications      || 0,
      totalApplications: row.a_totalApplications || 0,
      ctr:               row.a_ctr               || 0,
      cta:               row.a_cta               || 0,
    },

    _geoloc: (row.latitude && row.longitude)
      ? [{ lat: row.latitude, lng: row.longitude }]
      : [],
  }));
}

// ── Main ─────────────────────────────────────────────────────
(async () => {
  const connection = await getConnection();

  try {
    console.log("📂 Chargement des offres depuis la base de données...");
    const startLoad = Date.now();
    const allJobs = await loadJobsFromDB(connection);
    console.log(`✅ ${allJobs.length.toLocaleString()} offres chargées en ${Date.now() - startLoad}ms`);

    if (allJobs.length === 0) {
      console.log("⚠️  Aucune offre trouvée en base. Lance d'abord l'import API.");
      return;
    }

    const rl = readline.createInterface({ input: process.stdin, output: process.stdout });

    rl.question("\n🔍 Pose ta question à l'IA : ", async (userPrompt) => {
      try {
        // ── Étape 1 : Pipeline de filtrage ────────────────────
        const t0 = Date.now();
        const { jobs, intents, keywords, fields } = filterJobs(allJobs, userPrompt, {
          limit:        TOP_K,
          preFilterMax: 2000,
        });
        console.log(`\n⚡ Filtrage : ${jobs.length} offres sélectionnées en ${Date.now() - t0}ms`);
        console.log(`   Intentions : ${JSON.stringify(intents)}`);
        console.log(`   Champs envoyés au LLM : ${fields.join(", ")}`);

        if (jobs.length === 0) {
          console.log("\n⚠️  Aucune offre correspondante. Essaie une autre formulation.");
          rl.close();
          return;
        }

        // ── Étape 2 : Construction du prompt ──────────────────
        const systemPrompt = buildSystemPrompt(jobs, intents, keywords, fields);

        // ── Étape 3 : Appel LLM ───────────────────────────────
        console.log("\n🤖 Envoi au LLM...");
        const response = await fetch(`${BASE_URL}/chat/completions`, {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            model: MODEL,
            messages: [
              { role: "system", content: systemPrompt },
              { role: "user",   content: userPrompt   },
            ],
            temperature: 0.3,
            max_tokens:  1800,
          }),
        });

        if (!response.ok) {
          console.error("❌ Erreur LLM :", await response.text());
          rl.close();
          return;
        }

        const data = await response.json();
        console.log("\n─────────────────────────────────────────");
        console.log(data.choices[0].message.content);
        console.log("─────────────────────────────────────────");

      } catch (err) {
        console.error("💥 ERREUR :", err.message);
      } finally {
        rl.close();
      }
    });

  } catch (err) {
    console.error("💥 ERREUR DB :", err.message);
  } finally {
    await connection.end();
  }
})();
const mysql = require("mysql2/promise");
const fetch = global.fetch || require("node-fetch");
const sleep = (ms) => new Promise((resolve) => setTimeout(resolve, ms));

const { cleanText, processField, processProfession } = require("./textUtils");

const API_KEY = process.env.API_KEY;
const BASE_URL = process.env.API_URL;
const IMPORT_INTERVAL_MINUTES = parseInt(process.env.IMPORT_INTERVAL_MINUTES || "30");

// Nombre d'offres traduites en parallèle — à ajuster selon les capacités de LibreTranslate
const TRANSLATION_BATCH_SIZE = parseInt(process.env.TRANSLATION_BATCH_SIZE || "10");

// ─── Patterns considérés comme du contenu invalide ────────────────────────────

const NOISE_PATTERN = /^[\s\-_=/|\\.*#]{3,}$|^\/{2,}[-=_*]{2,}\/{0,2}$/;

const TEMPLATE_PATTERNS = [
  /\\\[REPLACE\s*:/i,
  /\[REPLACE\s*:/i,
  /\[TODO\s*:/i,
  /\[INSERT\s*/i,
  /\[TBD\]/i,
  /\[N\/A\]/i,
  /\[\.{2,}\]/,
  /\{\{.+?\}\}/,
  /^\{[^}]+\}$/,
  /<REPLACE>/i,
  /<TODO>/i,
  /<INSERT>/i,
];

function isBlankOrPlaceholder(value) {
  if (!value) return true;
  const trimmed = String(value).trim();
  if (trimmed.length === 0) return true;
  if (NOISE_PATTERN.test(trimmed)) return true;
  if (TEMPLATE_PATTERNS.some((re) => re.test(trimmed))) return true;
  const noisy = trimmed.replace(/[a-zA-Z0-9\u00C0-\u024F]/g, "");
  if (noisy.length / trimmed.length > 0.6 && trimmed.length > 4) return true;
  return false;
}

function validateJob(job, cleanTitle, cleanDescription, companyName) {
  if (isBlankOrPlaceholder(cleanTitle)) return { valid: false, reason: "titre manquant ou invalide" };
  if (isBlankOrPlaceholder(cleanDescription)) return { valid: false, reason: "descriptionPreview manquante ou invalide" };
  if (isBlankOrPlaceholder(companyName)) return { valid: false, reason: "companyName manquant ou invalide" };
  return { valid: true };
}

// ─── Helpers ───────────────────────────────────────────────────────────────────

async function rowExists(connection, table, column, value) {
  const [[row]] = await connection.execute(
    `SELECT 1 FROM \`${table}\` WHERE \`${column}\` = ? LIMIT 1`,
    [value]
  );
  return !!row;
}

async function getInternalId(connection, globalId) {
  const [[row]] = await connection.execute(
    "SELECT id FROM job_offer WHERE globalId = ?",
    [globalId]
  );
  return row?.id ?? null;
}

// ─── Nettoyage des offres invalides déjà en base ──────────────────────────────

async function purgeInvalidJobsFromDB(connection) {
  console.log("🧹 Début du nettoyage des offres invalides en base…");

  const [rows] = await connection.execute(`
    SELECT jo.id, jo.globalId, jo.title, jo.descriptionPreview, jsc.companyName
    FROM job_offer jo
    LEFT JOIN job_offer_smallCompany jsc ON jsc.smallCompany_id = jo.id
  `);

  const toDelete = rows.filter((row) =>
    isBlankOrPlaceholder(row.title) ||
    isBlankOrPlaceholder(row.descriptionPreview) ||
    isBlankOrPlaceholder(row.companyName)
  );

  if (toDelete.length === 0) {
    console.log("✅ Aucune offre invalide trouvée en base.");
    return 0;
  }

  console.log(`🗑  ${toDelete.length} offre(s) invalide(s) à supprimer…`);

  let deleted = 0;
  for (const row of toDelete) {
    try {
      await connection.execute("DELETE FROM job_offer_skillList    WHERE skillList_id    = ?", [row.id]);
      await connection.execute("DELETE FROM job_offer_details      WHERE details_id      = ?", [row.id]);
      await connection.execute("DELETE FROM job_offer_smallCompany WHERE smallCompany_id = ?", [row.id]);
      await connection.execute("DELETE FROM job_offer_analytics    WHERE analytics_id    = ?", [row.id]);
      await connection.execute("DELETE FROM job_offer              WHERE id               = ?", [row.id]);
      console.log(`  🗑  Supprimé : [${row.globalId}] "${row.title || "(sans titre)"}"`);
      deleted++;
    } catch (err) {
      console.error(`  ❌ Échec suppression id=${row.id} :`, err.message);
    }
  }

  console.log(`🧹 Nettoyage terminé — ${deleted} offre(s) supprimée(s).`);
  return deleted;
}

// ─── Attente de la disponibilité de LibreTranslate ───────────────────────────

const LIBRE_URL = (process.env.LIBRETRANSLATE_URL || "http://localhost:5000").replace(/\/$/, "");

async function waitForLibreTranslate(timeoutMs = 5 * 60 * 1000, intervalMs = 5000) {
  const deadline = Date.now() + timeoutMs;
  console.log("⏳ Attente de LibreTranslate…");

  while (Date.now() < deadline) {
    try {
      const res = await fetch(`${LIBRE_URL}/languages`, { method: "GET" });
      if (res.ok) {
        console.log("✅ LibreTranslate est prêt.");
        return true;
      }
    } catch {
      // pas encore disponible
    }
    await sleep(intervalMs);
  }

  console.warn("⚠️  LibreTranslate indisponible après timeout — traduction reportée au prochain cycle.");
  return false;
}

// ─── Phase 2 : Traduction des offres non encore traduites ─────────────────────
//
// Récupère par batch les offres où translated = false,
// traduit title + descriptionPreview + profession,
// puis marque translated = true.
//
// La locale vient de job_offer_details.locale (JOIN).
// Si LibreTranslate est indisponible pour une offre, elle reste translated = false
// et sera retraitée au prochain passage.
//
// Note : on n'utilise pas de paramètre ? pour LIMIT dans execute() —
// mysql2 en mode prepared statements rejette les entiers JS pour LIMIT/OFFSET.
// On les interpole directement (valeur interne, pas d'injection possible).

async function translatePendingJobs(connection) {
  console.log("🌐 Début de la phase de traduction…");

  // Attendre que LibreTranslate soit prêt (jusqu'à 5 min)
  const ltReady = await waitForLibreTranslate();
  if (!ltReady) return 0;

  let totalTranslated = 0;
  const batchSize = Math.max(1, Math.floor(TRANSLATION_BATCH_SIZE)); // entier garanti

  while (true) {
    // LIMIT interpolé directement — valeur entière interne, sans risque d'injection
    const [rows] = await connection.execute(
      `SELECT jo.id, jo.title, jo.descriptionPreview, jo.profession, d.locale
       FROM job_offer jo
       LEFT JOIN job_offer_details d ON d.details_id = jo.id
       WHERE jo.translated = false
       LIMIT ${batchSize}`
    );

    if (rows.length === 0) break;

    console.log(`  📦 Batch traduction : ${rows.length} offre(s)`);

    // Traitement en parallèle dans le batch
    await Promise.all(rows.map(async (row) => {
      try {
        const locale = row.locale || null;

        const [translatedTitle, translatedDescription, translatedProfession] = await Promise.all([
          processField(row.title, locale),
          processField(row.descriptionPreview, locale),
          processProfession(
            row.profession
              ? (typeof row.profession === "string" ? JSON.parse(row.profession) : row.profession)
              : null,
            locale
          ),
        ]);

        await connection.execute(
          `UPDATE job_offer
           SET title = ?, descriptionPreview = ?, profession = ?, translated = true
           WHERE id = ?`,
          [
            translatedTitle,
            translatedDescription,
            JSON.stringify(translatedProfession || {}),
            row.id,
          ]
        );

        totalTranslated++;
      } catch (err) {
        // On ne marque pas translated = true : sera retenté au prochain cycle
        console.error(`  ❌ Échec traduction id=${row.id} :`, err.message);
      }
    }));

    // Petit délai pour ne pas saturer LibreTranslate entre les batchs
    await sleep(200);
  }

  console.log(`🌐 Traduction terminée — ${totalTranslated} offre(s) traduite(s).`);
  return totalTranslated;
}

// ─── Phase 1 : Import (nettoyage seul, pas de traduction) ─────────────────────

async function importFromAPI() {
  let page = 0;
  let totalInserted = 0;
  let totalUpdated = 0;
  let totalSkipped = 0;
  let totalInvalid = 0;

  const connection = await mysql.createConnection({
    host: process.env.MYSQL_HOST,
    user: process.env.MYSQL_USER,
    password: process.env.MYSQL_PASSWORD,
    database: process.env.MYSQL_DATABASE,
    charset: "utf8mb4",
  });

  try {
    await connection.execute("SET NAMES utf8mb4 COLLATE utf8mb4_unicode_ci");
    await connection.execute("SET CHARACTER SET utf8mb4");
    console.log("🚀 Import depuis API…");

    await purgeInvalidJobsFromDB(connection);

    // ── Requêtes SQL ───────────────────────────────────────────────────────

    // translated = false : sera mis à true par translatePendingJobs après l'import
    const sqlInsertJobOffer = `
      INSERT INTO job_offer (
        companyId, contractTypes, createdAt, creatorId, descriptionPreview,
        helmetHandle, globalId, lastUpdate, publishDate, premium,
        profession, seoAlias, status, title,
        latitude, longitude,
        objectID, formattedPlaces, type, application30Days, reference, ranking,
        translated
      )
      VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, false)
    `;

    // On ne réinitialise PAS translated lors d'un UPDATE :
    // si l'offre a déjà été traduite, on ne la remet pas en file d'attente
    // sauf si le contenu textuel a réellement changé (lastUpdate différent).
    const sqlUpdateJobOffer = `
      UPDATE job_offer SET
        lastUpdate = ?, ranking = ?, status = ?, descriptionPreview = ?,
        contractTypes = ?, premium = ?, formattedPlaces = ?,
        latitude = ?, longitude = ?, title = ?, profession = ?,
        translated = CASE
          WHEN lastUpdate != ? THEN false
          ELSE translated
        END
      WHERE globalId = ?
    `;

    const sqlInsertDetails = `
      INSERT INTO job_offer_details (
        details_id, acceptRemote, contracts, locale, placesPosition, placesPrecise,
        PlacesUpdatedAt, professionId, remotePolicy, daysPerWeek,
        requiredExperience, salaryCurrency, salaryMax, salaryMin,
        salaryRecurrence, salaryMaxParYear
      )
      VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
    `;

    const sqlUpdateDetails = `
      UPDATE job_offer_details SET
        remotePolicy = ?, salaryMax = ?, salaryMin = ?,
        acceptRemote = ?, daysPerWeek = ?, requiredExperience = ?
      WHERE details_id = ?
    `;

    const sqlInsertSkill = `
      INSERT INTO job_offer_skillList (skillList_id, name, value) VALUES (?, ?, ?)
    `;

    const sqlDeleteSkills = `DELETE FROM job_offer_skillList WHERE skillList_id = ?`;

    const sqlInsertSmallCompany = `
      INSERT INTO job_offer_smallCompany (
        smallCompany_id, companyName, companyHandle, companyseoAlias,
        galeryHandle, companyType, companyTypeExplicit, sector, fallbackGalleryUrl
      )
      VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)
    `;

    const sqlUpdateSmallCompany = `
      UPDATE job_offer_smallCompany SET
        companyName = ?, companyHandle = ?, galeryHandle = ?,
        companyType = ?, companyTypeExplicit = ?, sector = ?
      WHERE smallCompany_id = ?
    `;

    const sqlInsertAnalytics = `
      INSERT INTO job_offer_analytics (
        analytics_id, applications, applyBtnClicks, atsApplications,
        cta, ctr, remoteApplications, totalApplications, updatedAt, visitsCount
      )
      VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
    `;

    const sqlUpdateAnalytics = `
      UPDATE job_offer_analytics SET
        applications = ?, applyBtnClicks = ?, totalApplications = ?,
        visitsCount = ?, updatedAt = ?, cta = ?, ctr = ?
      WHERE analytics_id = ?
    `;

    // ── Boucle de pages ────────────────────────────────────────────────────

    while (true) {
      const params = new URLSearchParams({ page: page.toString(), size: "100" });

      const response = await fetch(`${BASE_URL}?${params}`, {
        headers: { "X-API-Key": API_KEY, Accept: "application/json" },
      });

      console.log(`📄 Page ${page} - Status: ${response.status}`);

      const buffer = await response.arrayBuffer();

      if (response.status !== 200) {
        const errorText = new TextDecoder("utf-8").decode(buffer);
        console.error("❌ Erreur API :", errorText);
        break;
      }

      const data = JSON.parse(new TextDecoder("utf-8").decode(buffer));
      const jobs = data.values || [];
      console.log(`📦 ${jobs.length} jobs récupérés`);

      if (jobs.length === 0) break;

      for (const job of jobs) {
        try {
          const geoloc = Array.isArray(job._geoloc) ? job._geoloc[0] : job._geoloc;
          const latitude = geoloc?.lat ?? null;
          const longitude = geoloc?.lng ?? null;
          const globalId = job.id || job.objectID;

          // ── Phase 1 : nettoyage uniquement (synchrone, pas de réseau) ──
          const cleanTitle = cleanText(job.title);
          const cleanDescription = cleanText(job.descriptionPreview);
          // profession : nettoyage des champs texte seulement
          const cleanProfession = job.profession
            ? {
              ...job.profession,
              name: cleanText(job.profession.name),
              categoryName: cleanText(job.profession.categoryName),
            }
            : null;

          const companyName = job.smallCompany?.companyName || null;

          // ── Validation ─────────────────────────────────────────────────
          const { valid, reason } = validateJob(job, cleanTitle, cleanDescription, companyName);
          if (!valid) {
            console.warn(`⏭  Offre ignorée [${globalId}] — ${reason}`);
            totalInvalid++;

            const existingId = await getInternalId(connection, globalId);
            if (existingId) {
              await connection.execute("DELETE FROM job_offer_skillList    WHERE skillList_id    = ?", [existingId]);
              await connection.execute("DELETE FROM job_offer_details      WHERE details_id      = ?", [existingId]);
              await connection.execute("DELETE FROM job_offer_smallCompany WHERE smallCompany_id = ?", [existingId]);
              await connection.execute("DELETE FROM job_offer_analytics    WHERE analytics_id    = ?", [existingId]);
              await connection.execute("DELETE FROM job_offer              WHERE id               = ?", [existingId]);
              console.warn(`  🗑  Offre [${globalId}] retirée de la base (données devenues invalides)`);
            }
            continue;
          }

          // ── 1. job_offer ───────────────────────────────────────────────

          const offerExists = await rowExists(connection, "job_offer", "globalId", globalId);
          let insertId;

          if (offerExists) {
            const newLastUpdate = job.lastUpdate || null;
            await connection.execute(sqlUpdateJobOffer, [
              newLastUpdate,
              job.ranking || 0,
              job.status || null,
              cleanDescription,
              job.contractTypes?.[0] || null,
              job.premium ? 1 : 0,
              job.formattedPlaces?.[0] || null,
              latitude,
              longitude,
              cleanTitle,
              JSON.stringify(cleanProfession || {}),
              // deuxième occurrence de lastUpdate pour la comparaison CASE WHEN
              newLastUpdate,
              globalId,
            ]);
            insertId = await getInternalId(connection, globalId);
            totalUpdated++;
          } else {
            const [result] = await connection.execute(sqlInsertJobOffer, [
              job.companyId || null,
              job.contractTypes?.[0] || null,
              job.createdAt || null,
              job.creatorId || null,
              cleanDescription,
              job.helmetHandle || null,
              globalId,
              job.lastUpdate || null,
              job.publishDate || null,
              job.premium ? 1 : 0,
              JSON.stringify(cleanProfession || {}),
              job.seoAlias || null,
              job.status || null,
              cleanTitle,
              latitude,
              longitude,
              job.objectID || null,
              job.formattedPlaces?.[0] || null,
              job.type || null,
              job.application30Days ? 1 : 0,
              job.reference || null,
              job.ranking || 0,
            ]);
            insertId = result.insertId;
            totalInserted++;
          }

          if (!insertId) {
            console.warn(`⚠️  Impossible de retrouver l'id pour ${cleanTitle}`);
            totalSkipped++;
            continue;
          }

          // ── 2. job_offer_details ───────────────────────────────────────

          if (job.details) {
            const d = job.details;
            const places = d.places ? Object.values(d.places)[0] : null;

            const detailsExists = await rowExists(connection, "job_offer_details", "details_id", insertId);

            if (detailsExists) {
              await connection.execute(sqlUpdateDetails, [
                d.remotePolicy?.frequency || null,
                d.salary?.max ?? null,
                d.salary?.min ?? null,
                d.acceptRemote || null,
                d.remotePolicy?.daysPerWeek ?? null,
                d.requiredExperience ?? null,
                insertId,
              ]);
            } else {
              await connection.execute(sqlInsertDetails, [
                insertId,
                d.acceptRemote || null,
                d.contracts?.permanent ? 1 : 0,
                d.locale || null,
                places?.position ?? null,
                places?.precise ? 1 : 0,
                places?.updatedAt || null,
                d.professionId || null,
                d.remotePolicy?.frequency || null,
                d.remotePolicy?.daysPerWeek ?? null,
                d.requiredExperience ?? null,
                d.salary?.currency || null,
                d.salary?.max ?? null,
                d.salary?.min ?? null,
                d.salary?.recurrence || null,
                d.salary?.maxPerYear ?? null,
              ]);
            }
          }

          // ── 3. job_offer_skillList ─────────────────────────────────────

          if (Array.isArray(job.skillsList) && job.skillsList.length > 0) {
            await connection.execute(sqlDeleteSkills, [insertId]);
            for (const skill of job.skillsList) {
              await connection.execute(sqlInsertSkill, [
                insertId,
                skill.name || null,
                skill.value ?? null,
              ]);
            }
          }

          // ── 4. job_offer_smallCompany ──────────────────────────────────

          if (job.smallCompany) {
            const sc = job.smallCompany;
            const scExists = await rowExists(connection, "job_offer_smallCompany", "smallCompany_id", insertId);

            if (scExists) {
              await connection.execute(sqlUpdateSmallCompany, [
                sc.companyName || null,
                sc.handle || null,
                sc.gallery?.handle || null,
                sc.companyType ?? null,
                sc.companyTypeExplicit || null,
                JSON.stringify(sc.sectors || []),
                insertId,
              ]);
            } else {
              await connection.execute(sqlInsertSmallCompany, [
                insertId,
                sc.companyName || null,
                sc.handle || null,
                sc.seoAlias || null,
                sc.gallery?.handle || null,
                sc.companyType ?? null,
                sc.companyTypeExplicit || null,
                JSON.stringify(sc.sectors || []),
                sc.fallbackGalleryUrl || null,
              ]);
            }
          }

          // ── 5. job_offer_analytics ─────────────────────────────────────

          if (job.analytics) {
            const a = job.analytics;
            const analyticsExists = await rowExists(connection, "job_offer_analytics", "analytics_id", insertId);

            if (analyticsExists) {
              await connection.execute(sqlUpdateAnalytics, [
                a.applications ?? null,
                a.applyBtnClicks ?? null,
                a.totalApplications ?? null,
                a.visitsCount ?? null,
                a.updatedAt || null,
                a.cta ?? null,
                a.ctr ?? null,
                insertId,
              ]);
            } else {
              await connection.execute(sqlInsertAnalytics, [
                insertId,
                a.applications ?? null,
                a.applyBtnClicks ?? null,
                a.atsApplications ?? null,
                a.cta ?? null,
                a.ctr ?? null,
                a.remoteApplications ?? null,
                a.totalApplications ?? null,
                a.updatedAt || null,
                a.visitsCount ?? null,
              ]);
            }
          }

        } catch (err) {
          console.error(`❌ Erreur insert/update (${job.title || "unknown"}) :`, err.message);
        }
      }

      page++;
      await sleep(2000);
    }

    console.log(
      `🎉 IMPORT TERMINÉ — insérés: ${totalInserted} | mis à jour: ${totalUpdated} | ignorés: ${totalSkipped} | invalides filtrés: ${totalInvalid}`
    );

    // ── Phase 2 : traduction de toutes les offres en attente ──────────────
    // Se lance juste après l'import, dans la même connexion.
    // Si LibreTranslate est down, les offres restent translated=false
    // et seront traitées au prochain cycle.
    await translatePendingJobs(connection);

  } catch (err) {
    console.error("💥 ERREUR FATALE :", err.message);
  } finally {
    await connection.end();
  }
}

// ─── Planificateur ─────────────────────────────────────────────────────────────

function msUntilMidnight() {
  const now = new Date();
  const next = new Date(now);
  next.setHours(14, 45, 0, 0);

  // Si l'heure cible est déjà passée aujourd'hui → viser demain
  if (next.getTime() <= now.getTime()) {
    next.setDate(next.getDate() + 1);
  }

  return next.getTime() - now.getTime();
}

async function runScheduler() {
  console.log("⏰ Scheduler démarré — exécution chaque nuit à minuit");

  // Lancement immédiat au démarrage
  console.log(`\n${"─".repeat(60)}`);
  console.log(`🕐 Lancement initial : ${new Date().toISOString()}`);
  await importFromAPI();

  while (true) {
    const waitMs = msUntilMidnight();
    const waitMins = Math.round(waitMs / 60000);

    console.log(`✅ Prochaine exécution dans ~${waitMins} min (à minuit)`);
    await sleep(waitMs);

    console.log(`\n${"─".repeat(60)}`);
    console.log(`🕐 Lancement : ${new Date().toISOString()}`);
    await importFromAPI();
  }
}

// ─── Entrée ────────────────────────────────────────────────────────────────────

if (require.main === module) {
  runScheduler().catch((err) => {
    console.error("💥 Scheduler crash :", err.message);
    process.exit(1);
  });
}

module.exports = { importFromAPI, runScheduler, purgeInvalidJobsFromDB, isBlankOrPlaceholder };
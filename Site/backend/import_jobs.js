const mysql = require("mysql2/promise");
const fetch = global.fetch || require("node-fetch");
const sleep = (ms) => new Promise((resolve) => setTimeout(resolve, ms));

const { processField, processProfession } = require("./textUtils");

const API_KEY  = process.env.API_KEY;
const BASE_URL = process.env.API_URL;
const IMPORT_INTERVAL_MINUTES = parseInt(process.env.IMPORT_INTERVAL_MINUTES || "30");

// ─── Patterns considérés comme du contenu invalide ────────────────────────────

// 1. Bruit visuel : //----//, ----, ===, ***, etc.
const NOISE_PATTERN = /^[\s\-_=/|\\.*#]{3,}$|^\/{2,}[-=_*]{2,}\/{0,2}$/;

// 2. Templates non remplis :
//    - [REPLACE: xxx], [TODO: xxx], [INSERT xxx], [TBD], [N/A], [...]
//    - \[REPLACE: xxx\]  (version échappée visible dans le DOM)
//    - {{placeholder}}, {placeholder}
//    - <REPLACE>, <TODO>, <INSERT>
//    - Chaînes qui COMMENCENT par un marqueur template et ne contiennent
//      que ce marqueur (cas : titre = "[REPLACE: role title]")
const TEMPLATE_PATTERNS = [
  /\\\[REPLACE\s*:/i,          // \[REPLACE: ...
  /\[REPLACE\s*:/i,            // [REPLACE: ...
  /\[TODO\s*:/i,               // [TODO: ...
  /\[INSERT\s*/i,              // [INSERT ...
  /\[TBD\]/i,                  // [TBD]
  /\[N\/A\]/i,                 // [N/A]
  /\[\.{2,}\]/,                // [...]
  /\{\{.+?\}\}/,               // {{placeholder}}
  /^\{[^}]+\}$/,               // {placeholder} seul
  /<REPLACE>/i,                // <REPLACE>
  /<TODO>/i,                   // <TODO>
  /<INSERT>/i,                 // <INSERT>
];

/**
 * Retourne true si la valeur est vide, nulle, du bruit visuel,
 * ou un template non rempli (ex: "[REPLACE: role title]").
 */
function isBlankOrPlaceholder(value) {
  if (!value) return true;
  const trimmed = String(value).trim();
  if (trimmed.length === 0) return true;

  // Bruit visuel (tirets, slashes répétés…)
  if (NOISE_PATTERN.test(trimmed)) return true;

  // Templates non remplis
  if (TEMPLATE_PATTERNS.some((re) => re.test(trimmed))) return true;

  // Chaîne composée à > 60 % de caractères non-alphanumériques → bruit
  const noisy = trimmed.replace(/[a-zA-Z0-9\u00C0-\u024F]/g, "");
  if (noisy.length / trimmed.length > 0.6 && trimmed.length > 4) return true;

  return false;
}

/**
 * Valide qu'une offre possède les trois champs obligatoires exploitables.
 * Renvoie { valid: false, reason } ou { valid: true }.
 */
function validateJob(job, cleanTitle, cleanDescription, companyName) {
  if (isBlankOrPlaceholder(cleanTitle)) {
    return { valid: false, reason: "titre manquant ou invalide" };
  }
  if (isBlankOrPlaceholder(cleanDescription)) {
    return { valid: false, reason: "descriptionPreview manquante ou invalide" };
  }
  if (isBlankOrPlaceholder(companyName)) {
    return { valid: false, reason: "companyName manquant ou invalide" };
  }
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

/**
 * Parcourt toutes les offres existantes et supprime celles dont le titre,
 * la descriptionPreview ou le companyName est vide / placeholder.
 * La suppression en cascade repose sur les FK avec ON DELETE CASCADE ;
 * sinon les tables liées sont purgées manuellement avant.
 */
async function purgeInvalidJobsFromDB(connection) {
  console.log("🧹 Début du nettoyage des offres invalides en base…");

  // On récupère les champs nécessaires + companyName via JOIN
  const [rows] = await connection.execute(`
    SELECT
      jo.id,
      jo.globalId,
      jo.title,
      jo.descriptionPreview,
      jsc.companyName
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
      // Suppression des tables enfants (au cas où pas de CASCADE côté FK)
      await connection.execute("DELETE FROM job_offer_skillList    WHERE skillList_id   = ?", [row.id]);
      await connection.execute("DELETE FROM job_offer_details      WHERE details_id     = ?", [row.id]);
      await connection.execute("DELETE FROM job_offer_smallCompany WHERE smallCompany_id = ?", [row.id]);
      await connection.execute("DELETE FROM job_offer_analytics    WHERE analytics_id   = ?", [row.id]);
      await connection.execute("DELETE FROM job_offer              WHERE id              = ?", [row.id]);

      console.log(`  🗑  Supprimé : [${row.globalId}] "${row.title || "(sans titre)"}"`);
      deleted++;
    } catch (err) {
      console.error(`  ❌ Échec suppression id=${row.id} :`, err.message);
    }
  }

  console.log(`🧹 Nettoyage terminé — ${deleted} offre(s) supprimée(s).`);
  return deleted;
}

// ─── Import ────────────────────────────────────────────────────────────────────

async function importFromAPI() {
  let page = 0;
  let totalInserted = 0;
  let totalUpdated  = 0;
  let totalSkipped  = 0;
  let totalInvalid  = 0;

  const connection = await mysql.createConnection({
    host:      process.env.MYSQL_HOST,
    user:      process.env.MYSQL_USER,
    password:  process.env.MYSQL_PASSWORD,
    database:  process.env.MYSQL_DATABASE,
    charset:   "utf8mb4",
    collation: "utf8mb4_unicode_ci",
  });

  try {
    await connection.execute("SET NAMES utf8mb4 COLLATE utf8mb4_unicode_ci");
    await connection.execute("SET CHARACTER SET utf8mb4");
    console.log("🚀 Import depuis API…");

    // ── Nettoyage préalable des entrées invalides ──────────────────────────
    await purgeInvalidJobsFromDB(connection);

    // ── Requêtes SQL ───────────────────────────────────────────────────────

    const sqlInsertJobOffer = `
      INSERT INTO job_offer (
        companyId, contractTypes, createdAt, creatorId, descriptionPreview,
        helmetHandle, globalId, lastUpdate, publishDate, premium,
        profession, seoAlias, status, title,
        latitude, longitude,
        objectID, formattedPlaces, type, application30Days, reference, ranking
      )
      VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
    `;

    const sqlUpdateJobOffer = `
      UPDATE job_offer SET
        lastUpdate = ?, ranking = ?, status = ?, descriptionPreview = ?,
        contractTypes = ?, premium = ?, formattedPlaces = ?,
        latitude = ?, longitude = ?, title = ?, profession = ?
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
      INSERT INTO job_offer_skillList (skillList_id, name, value)
      VALUES (?, ?, ?)
    `;

    const sqlDeleteSkills = `
      DELETE FROM job_offer_skillList WHERE skillList_id = ?
    `;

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
          const geoloc    = Array.isArray(job._geoloc) ? job._geoloc[0] : job._geoloc;
          const latitude  = geoloc?.lat ?? null;
          const longitude = geoloc?.lng ?? null;
          const globalId  = job.id || job.objectID;

          // ── Traitement des champs texte ────────────────────────────────
          const [
            cleanTitle,
            cleanDescription,
            cleanProfession,
          ] = await Promise.all([
            processField(job.title),
            processField(job.descriptionPreview),
            processProfession(job.profession),
          ]);

          // Le companyName est lu avant validation (pas besoin de traitement lourd)
          const companyName = job.smallCompany?.companyName || null;

          // ── Validation des champs obligatoires ─────────────────────────
          const { valid, reason } = validateJob(job, cleanTitle, cleanDescription, companyName);
          if (!valid) {
            console.warn(`⏭  Offre ignorée [${globalId}] — ${reason}`);
            totalInvalid++;

            // Si l'offre existait déjà en base avec des données invalides → on la supprime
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
            await connection.execute(sqlUpdateJobOffer, [
              job.lastUpdate                 || null,
              job.ranking                    || 0,
              job.status                     || null,
              cleanDescription,
              job.contractTypes?.[0]         || null,
              job.premium ? 1 : 0,
              job.formattedPlaces?.[0]       || null,
              latitude,
              longitude,
              cleanTitle,
              JSON.stringify(cleanProfession || {}),
              globalId,
            ]);
            insertId = await getInternalId(connection, globalId);
            totalUpdated++;
          } else {
            const [result] = await connection.execute(sqlInsertJobOffer, [
              job.companyId                  || null,
              job.contractTypes?.[0]         || null,
              job.createdAt                  || null,
              job.creatorId                  || null,
              cleanDescription,
              job.helmetHandle               || null,
              globalId,
              job.lastUpdate                 || null,
              job.publishDate                || null,
              job.premium ? 1 : 0,
              JSON.stringify(cleanProfession || {}),
              job.seoAlias                   || null,
              job.status                     || null,
              cleanTitle,
              latitude,
              longitude,
              job.objectID                   || null,
              job.formattedPlaces?.[0]       || null,
              job.type                       || null,
              job.application30Days ? 1 : 0,
              job.reference                  || null,
              job.ranking                    || 0,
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
            const d      = job.details;
            const places = d.places ? Object.values(d.places)[0] : null;

            const detailsExists = await rowExists(connection, "job_offer_details", "details_id", insertId);

            if (detailsExists) {
              await connection.execute(sqlUpdateDetails, [
                d.remotePolicy?.frequency   || null,
                d.salary?.max               ?? null,
                d.salary?.min               ?? null,
                d.acceptRemote              || null,
                d.remotePolicy?.daysPerWeek ?? null,
                d.requiredExperience        ?? null,
                insertId,
              ]);
            } else {
              await connection.execute(sqlInsertDetails, [
                insertId,
                d.acceptRemote                         || null,
                d.contracts?.permanent ? 1 : 0,
                d.locale                               || null,
                places?.position                       ?? null,
                places?.precise ? 1 : 0,
                places?.updatedAt                      || null,
                d.professionId                         || null,
                d.remotePolicy?.frequency              || null,
                d.remotePolicy?.daysPerWeek            ?? null,
                d.requiredExperience                   ?? null,
                d.salary?.currency                     || null,
                d.salary?.max                          ?? null,
                d.salary?.min                          ?? null,
                d.salary?.recurrence                   || null,
                d.salary?.maxPerYear                   ?? null,
              ]);
            }
          }

          // ── 3. job_offer_skillList (toujours reset + réinsert) ─────────

          if (Array.isArray(job.skillsList) && job.skillsList.length > 0) {
            await connection.execute(sqlDeleteSkills, [insertId]);
            for (const skill of job.skillsList) {
              await connection.execute(sqlInsertSkill, [
                insertId,
                skill.name  || null,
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
                sc.companyName           || null,
                sc.handle                || null,
                sc.gallery?.handle       || null,
                sc.companyType           ?? null,
                sc.companyTypeExplicit   || null,
                JSON.stringify(sc.sectors || []),
                insertId,
              ]);
            } else {
              await connection.execute(sqlInsertSmallCompany, [
                insertId,
                sc.companyName           || null,
                sc.handle                || null,
                sc.seoAlias              || null,
                sc.gallery?.handle       || null,
                sc.companyType           ?? null,
                sc.companyTypeExplicit   || null,
                JSON.stringify(sc.sectors || []),
                sc.fallbackGalleryUrl    || null,
              ]);
            }
          }

          // ── 5. job_offer_analytics ─────────────────────────────────────

          if (job.analytics) {
            const a = job.analytics;
            const analyticsExists = await rowExists(connection, "job_offer_analytics", "analytics_id", insertId);

            if (analyticsExists) {
              await connection.execute(sqlUpdateAnalytics, [
                a.applications       ?? null,
                a.applyBtnClicks     ?? null,
                a.totalApplications  ?? null,
                a.visitsCount        ?? null,
                a.updatedAt          || null,
                a.cta                ?? null,
                a.ctr                ?? null,
                insertId,
              ]);
            } else {
              await connection.execute(sqlInsertAnalytics, [
                insertId,
                a.applications       ?? null,
                a.applyBtnClicks     ?? null,
                a.atsApplications    ?? null,
                a.cta                ?? null,
                a.ctr                ?? null,
                a.remoteApplications ?? null,
                a.totalApplications  ?? null,
                a.updatedAt          || null,
                a.visitsCount        ?? null,
              ]);
            }
          }

        } catch (err) {
          console.error(`❌ Erreur insert/update (${job.title || "unknown"}) :`, err.message);
        }
      }

      page++;
      await sleep(1000);
    }

    console.log(
      `🎉 IMPORT TERMINÉ — insérés: ${totalInserted} | mis à jour: ${totalUpdated} | ignorés: ${totalSkipped} | invalides filtrés: ${totalInvalid}`
    );

  } catch (err) {
    console.error("💥 ERREUR FATALE :", err.message);
  } finally {
    await connection.end();
  }
}

// ─── Planificateur ─────────────────────────────────────────────────────────────

async function runScheduler() {
  console.log(`⏰ Scheduler démarré — relance toutes les ${IMPORT_INTERVAL_MINUTES} min`);

  while (true) {
    const start = Date.now();
    console.log(`\n${"─".repeat(60)}`);
    console.log(`🕐 Lancement : ${new Date().toISOString()}`);

    await importFromAPI();

    const elapsed  = Math.round((Date.now() - start) / 1000);
    const waitMs   = Math.max(0, IMPORT_INTERVAL_MINUTES * 5 * 1000 - elapsed * 1000);
    const waitMins = Math.round(waitMs / 60000);

    console.log(`✅ Durée : ${elapsed}s | Prochaine exécution dans ~${waitMins} min`);
    await sleep(waitMs);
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
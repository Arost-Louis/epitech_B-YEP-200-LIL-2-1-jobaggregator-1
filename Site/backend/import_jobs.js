const mysql = require("mysql2/promise");
const fetch = global.fetch || require("node-fetch");
const sleep = (ms) => new Promise((resolve) => setTimeout(resolve, ms));

const API_KEY = process.env.API_KEY;
const BASE_URL = process.env.API_URL;

async function importFromAPI() {
  let page = 0;

  const connection = await mysql.createConnection({
    host: process.env.MYSQL_HOST,
    user: process.env.MYSQL_USER,
    password: process.env.MYSQL_PASSWORD,
    database: process.env.MYSQL_DATABASE,
    charset: "utf8mb4",
    collation: "utf8mb4_unicode_ci",
  });

  try {
    await connection.execute("SET NAMES utf8mb4 COLLATE utf8mb4_unicode_ci");
    await connection.execute("SET CHARACTER SET utf8mb4");
    console.log("🚀 Import depuis API...");

    // ── job_offer ──────────────────────────────────────────────────────────
    const sqlJobOffer = `
      INSERT INTO job_offer (
        companyId, contractTypes, createdAt, creatorId, descriptionPreview,
        helmetHandle, globalId, lastUpdate, publishDate, premium,
        profession, seoAlias, status, title,
        latitude, longitude,
        objectID, formattedPlaces, type, application30Days, reference, ranking
      )
      VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
      ON DUPLICATE KEY UPDATE
        lastUpdate = VALUES(lastUpdate),
        ranking    = VALUES(ranking)
    `;

    // ── tables liées ───────────────────────────────────────────────────────
    const sqlDetails = `
      INSERT INTO job_offer_details (
        details_id, acceptRemote, contracts, locale, placesPosition, placesPrecise,
        PlacesUpdatedAt, professionId, remotePolicy, daysPerWeek,
        requiredExperience, salaryCurrency, salaryMax, salaryMin,
        salaryRecurrence, salaryMaxParYear
      )
      VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
      ON DUPLICATE KEY UPDATE
        remotePolicy = VALUES(remotePolicy),
        salaryMax    = VALUES(salaryMax),
        salaryMin    = VALUES(salaryMin)
    `;

    const sqlSkill = `
      INSERT INTO job_offer_skillList (skillList_id, name, value)
      VALUES (?, ?, ?)
    `;

    const sqlDeleteSkills = `
      DELETE FROM job_offer_skillList WHERE skillList_id = ?
    `;

    const sqlSmallCompany = `
      INSERT INTO job_offer_smallCompany (
        smallCompany_id, companyName, companyHandle, companyseoAlias,
        galeryHandle, companyType, companyTypeExplicit, sector, fallbackGalleryUrl
      )
      VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)
      ON DUPLICATE KEY UPDATE
        companyName = VALUES(companyName)
    `;

    const sqlAnalytics = `
      INSERT INTO job_offer_analytics (
        analytics_id, applications, applyBtnClicks, atsApplications,
        cta, ctr, remoteApplications, totalApplications, updatedAt, visitsCount
      )
      VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
      ON DUPLICATE KEY UPDATE
        applications      = VALUES(applications),
        applyBtnClicks    = VALUES(applyBtnClicks),
        totalApplications = VALUES(totalApplications),
        visitsCount       = VALUES(visitsCount),
        updatedAt         = VALUES(updatedAt)
    `;

    while (true) {
      const params = new URLSearchParams({
        page: page.toString(),
        size: "100",
      });

      const response = await fetch(`${BASE_URL}?${params}`, {
        headers: {
          "X-API-Key": API_KEY,
          Accept: "application/json",
        },
      });

      console.log(`📄 Page ${page} - Status: ${response.status}`);

      const buffer = await response.arrayBuffer();

      if (response.status !== 200) {
        const errorText = new TextDecoder("utf-8").decode(buffer);
        console.error("❌ Erreur API :", errorText);
        break;
      }

      const text = new TextDecoder("utf-8").decode(buffer);
      const data = JSON.parse(text);

      const jobs = data.values || [];
      console.log(`📦 ${jobs.length} jobs récupérés`);

      if (jobs.length === 0) break;

      for (const job of jobs) {
        try {
          // ── Géolocalisation ──────────────────────────────────────────────
          const geoloc = Array.isArray(job._geoloc) ? job._geoloc[0] : job._geoloc;
          const latitude  = geoloc?.lat ?? null;
          const longitude = geoloc?.lng ?? null;

          // ── 1. job_offer ─────────────────────────────────────────────────
          const [result] = await connection.execute(sqlJobOffer, [
            job.companyId                  || null,
            job.contractTypes?.[0]         || null,
            job.createdAt                  || null,
            job.creatorId                  || null,
            job.descriptionPreview         || null,
            job.helmetHandle               || null,
            job.id                         || null,
            job.lastUpdate                 || null,
            job.publishDate                || null,
            job.premium ? 1 : 0,
            JSON.stringify(job.profession  || {}),
            job.seoAlias                   || null,
            job.status                     || null,
            job.title                      || null,
            latitude,
            longitude,
            job.objectID                   || null,
            job.formattedPlaces?.[0]       || null,
            job.type                       || null,
            job.application30Days ? 1 : 0,
            job.reference                  || null,
            job.ranking                    || 0,
          ]);

          // Récupère l'id auto-incrémenté (ou celui existant en cas de duplicate)
          let insertId = result.insertId;
          if (!insertId) {
            const [[row]] = await connection.execute(
              "SELECT id FROM job_offer WHERE globalId = ?",
              [job.id || job.objectID]
            );
            insertId = row?.id;
          }

          if (!insertId) {
            console.warn(`⚠️  Impossible de retrouver l'id pour ${job.title}`);
            continue;
          }

          // ── 2. job_offer_details ─────────────────────────────────────────
          if (job.details) {
            const d = job.details;
            const places = d.places ? Object.values(d.places)[0] : null;

            await connection.execute(sqlDetails, [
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

          // ── 3. job_offer_skillList (reset + réinsert) ────────────────────
          if (Array.isArray(job.skillsList) && job.skillsList.length > 0) {
            await connection.execute(sqlDeleteSkills, [insertId]);
            for (const skill of job.skillsList) {
              await connection.execute(sqlSkill, [
                insertId,
                skill.name  || null,
                skill.value ?? null,
              ]);
            }
          }

          // ── 4. job_offer_smallCompany ────────────────────────────────────
          if (job.smallCompany) {
            const sc = job.smallCompany;
            await connection.execute(sqlSmallCompany, [
              insertId,
              sc.companyName                         || null,
              sc.handle                              || null,
              sc.seoAlias                            || null,
              sc.gallery?.handle                     || null,
              sc.companyType                         ?? null,
              sc.companyTypeExplicit                 || null,
              JSON.stringify(sc.sectors              || []),
              sc.fallbackGalleryUrl                  || null,
            ]);
          }

          // ── 5. job_offer_analytics ───────────────────────────────────────
          if (job.analytics) {
            const a = job.analytics;
            await connection.execute(sqlAnalytics, [
              insertId,
              a.applications        ?? null,
              a.applyBtnClicks      ?? null,
              a.atsApplications     ?? null,
              a.cta                 ?? null,
              a.ctr                 ?? null,
              a.remoteApplications  ?? null,
              a.totalApplications   ?? null,
              a.updatedAt           || null,
              a.visitsCount         ?? null,
            ]);
          }

        } catch (err) {
          console.error(`❌ Error insert (${job.title || "unknown"}) :`, err.message);
        }
      }

      page++;
      await sleep(1000);
    }

    console.log("🎉 IMPORT TERMINÉ");
  } catch (err) {
    console.error("💥 ERREUR :", err.message);
  } finally {
    await connection.end();
  }
}

if (require.main === module) {
  importFromAPI();
}

module.exports = importFromAPI;
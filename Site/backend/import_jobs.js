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

    const sql = `
      INSERT INTO job_offer (
        companyId, contractTypes, createdAt, creatorId, descriptionPreview,
        details, helmetHandle, globalId, lastUpdate, publishDate, premium,
        profession, seoAlias, skillList, status, title, smallCompany, geoloc,
        objectID, formattedPlaces, type, application30Days, reference, ranking, analytics
      )
      VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
      ON DUPLICATE KEY UPDATE
        lastUpdate = VALUES(lastUpdate),
        ranking = VALUES(ranking)
    `;

    while (true) {
      const params = new URLSearchParams({
        page: page.toString(),
        size: "100",
      });

      const response = await fetch(`${BASE_URL}?${params}`, {
        headers: {
          "X-API-Key": API_KEY,
          "Accept": "application/json",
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
          await connection.execute(sql, [
            job.companyId                          || null,
            job.contractTypes?.[0]                 || null,
            job.createdAt                          || null,
            job.creatorId                          || null,
            job.descriptionPreview                 || null,
            JSON.stringify(job.details             || {}),
            job.helmetHandle                       || null,
            job.id                                 || null,
            job.lastUpdate                         || null,
            job.publishDate                        || null,
            job.premium ? 1 : 0,
            JSON.stringify(job.profession          || {}),
            job.seoAlias                           || null,
            JSON.stringify(job.skillsList          || []),
            job.status                             || null,
            job.title                              || null,
            JSON.stringify(job.smallCompany        || {}),
            JSON.stringify(job._geoloc             || {}),
            job.objectID                           || null,
            job.formattedPlaces?.[0]               || null,
            job.type                               || null,
            job.application30Days ? 1 : 0,
            job.reference                          || null,
            job.ranking                            || 0,
            JSON.stringify(job.analytics           || {}),
          ]);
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
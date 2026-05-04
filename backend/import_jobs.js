const mysql = require("mysql2/promise");
const fetch = global.fetch || require("node-fetch");

const API_KEY = "3b193884-bac7-4ae4-9b4a-3a202613c14c";
const BASE_URL = "https://epi-api.welovedevs.com/v1";

const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

async function importFromAPI() {
  let connection;

  try {
    console.log("🚀 Import depuis API...");

    connection = await mysql.createConnection({
      host: "database",
      user: process.env.MYSQL_USER || "user",
      password: process.env.MYSQL_PASSWORD || "root",
      database: process.env.MYSQL_DATABASE || "JobAggregator",
    });

    const sql = `
      INSERT INTO job_offer (
        companyId, contractTypes, createdAt, creatorId,
        descriptionPreview, details, helmetHandle, globalId,
        lastUpdate, publishDate, premium, profession,
        seoAlias, skillList, status, title,
        smallCompany, geoloc, objectID, formattedPlaces,
        type, application30Days, reference, ranking, analytics
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
    `;

    let page = 0;
    let totalInserted = 0;
    let totalSkipped = 0;

    while (true) {
      console.log(`📄 Page ${page}`);

      const url = `${BASE_URL}?page=${page}&size=100`;

      const response = await fetch(url, {
        headers: {
          "X-API-Key": API_KEY,
        },
      });

      console.log(`➡️ Status: ${response.status}`);

      if (!response.ok) {
        const errText = await response.text();
        console.error("❌ Erreur API:", errText.slice(0, 300));
        break;
      }

      const data = await response.json();

      // 👉 DEBUG une seule fois si besoin
      if (page === 0) {
        console.log("🔎 Structure API:", Object.keys(data));
      }

      const jobs = data.values || [];

      if (!jobs.length) {
        console.log("🛑 Plus de jobs, fin.");
        break;
      }

      console.log(`📦 ${jobs.length} jobs`);

      for (const job of jobs) {
        // ❌ Skip si pas de companyId
        if (!job.companyId) {
          console.log(`⚠️ Skip (no companyId): ${job.title}`);
          totalSkipped++;
          continue;
        }

        try {
          await connection.execute(sql, [
            job.companyId,
            job.contractTypes?.[0] || "permanent",
            job.createdAt || null,
            job.creatorId || null,
            job.descriptionPreview || null,
            JSON.stringify(job.details || {}),
            job.helmetHandle || null,
            job.id || job.globalId || null,
            job.lastUpdate || null,
            job.publishDate || null,
            job.premium ? 1 : 0,
            JSON.stringify(job.profession || {}),
            job.seoAlias || null,
            JSON.stringify(job.skillList || []), // ✅ corrigé ici
            job.status || null,
            job.title || null,
            JSON.stringify(job.smallCompany || {}),
            JSON.stringify(job._geoloc || []),
            job.objectID || null,
            job.formattedPlaces?.[0] || "",
            job.type || null,
            job.application30Days ? 1 : 0,
            job.reference || null,
            job.ranking || 0,
            JSON.stringify(job.analytics || {}),
          ]);

          totalInserted++;
        } catch (err) {
          console.error(`❌ Error: ${job.title}`, err.message);
        }
      }

      // ✅ Gestion pagination robuste
      if (data.last === true) {
        console.log("🛑 Dernière page atteinte (API)");
        break;
      }

      page++;

      // ⏱️ pause pour éviter rate limit
      await sleep(1000);
    }

    console.log("\n🎉 IMPORT TERMINÉ");
    console.log(`✅ Insérés : ${totalInserted}`);
    console.log(`⚠️ Skippés : ${totalSkipped}`);
  } catch (err) {
    console.error("💥 ERREUR:", err.message);
  } finally {
    if (connection) await connection.end();
  }
}

if (require.main === module) {
  importFromAPI();
}

module.exports = importFromAPI;
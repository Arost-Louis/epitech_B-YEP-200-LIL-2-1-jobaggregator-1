const mysql = require("mysql2/promise");
 

const fetch = global.fetch || require("node-fetch");
 
API_KEY = process.env.API_KEY;
BASE_URL = process.env.API_URL;
 
async function importFromAPI() {
  let connection;
 
  try {
    console.log("🚀 Import depuis API...");
 
    connection = await mysql.createConnection({
      host: process.env.MYSQL_HOST,
      user: process.env.MYSQL_USER,
      password: process.env.MYSQL_PASSWORD,
      database: process.env.MYSQL_DATABASE,
    });
 
    const response = await fetch(BASE_URL, {
      headers: {
        "X-API-Key": API_KEY,
      },
    });
 
    const data = await response.json();
    const jobs = data.values || [];
 
    console.log(`📦 ${jobs.length} jobs récupérés depuis API`);
 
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
 
    for (const job of jobs) {
      try {
        await connection.execute(sql, [
          job.companyId || null,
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
          JSON.stringify(job.skillsList || []),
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
 
        console.log(`✅ Insert: ${job.title}`);
      } catch (err) {
        console.error(`❌ Error: ${job.title}`, err.message);
      }
    }
 
    console.log("🎉 IMPORT API TERMINÉ");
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
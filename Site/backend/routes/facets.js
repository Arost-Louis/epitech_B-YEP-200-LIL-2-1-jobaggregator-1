const express = require("express");
const router = express.Router();
const mysql = require("mysql2/promise");
const { auth: authMiddleware } = require("../middleware/auth.js");

// ta config db
const dbConfig = {
  host: process.env.DB_HOST,
  user: process.env.DB_USER,
  password: process.env.DB_PASSWORD,
  database: process.env.DB_NAME,
};

// GET /jobs/facets
router.get('/facets', authMiddleware, async (req, res) => {
  const connection = await mysql.createConnection({ ...dbConfig });
  try {
    const [[professions], [places], [companies], [skills]] = await Promise.all([
      connection.execute(`
        SELECT DISTINCT JSON_UNQUOTE(JSON_EXTRACT(profession, '$.algoliaKeyword')) as value
        FROM job_offer
        WHERE profession IS NOT NULL
          AND JSON_UNQUOTE(JSON_EXTRACT(profession, '$.algoliaKeyword')) IS NOT NULL
        ORDER BY value LIMIT 200
      `),
      connection.execute(`
        SELECT DISTINCT formattedPlaces as value
        FROM job_offer
        WHERE formattedPlaces IS NOT NULL
        ORDER BY value LIMIT 200
      `),
      connection.execute(`
        SELECT DISTINCT companyTypeExplicit as value
        FROM job_offer_smallCompany
        WHERE companyTypeExplicit IS NOT NULL
        ORDER BY value LIMIT 200
      `),
      connection.execute(`
        SELECT DISTINCT name as value
        FROM job_offer_skillList
        WHERE name IS NOT NULL
        ORDER BY value LIMIT 300
      `),
    ]);

    res.json({
      professions:  professions.map(r => r.value).filter(Boolean),
      places:       places.map(r => r.value).filter(Boolean),
      companies:    companies.map(r => r.value).filter(Boolean),
      skills:       skills.map(r => r.value).filter(Boolean),
    });
  } finally {
    await connection.end();
  }
});

module.exports = router;
const express = require("express");
const jwt = require("jsonwebtoken");
const fs = require("fs");
const path = require("path");
const { auth, internalAuth, optionalAuth } = require("../middleware/auth.js");
const { db } = require("../db.js");

const router = express.Router();

const RESUM_CACHE_DIR = path.join(__dirname, "../../../resum_cache");
console.log("[resum] cache dir:", RESUM_CACHE_DIR);

/* ===============================================================*/
/* ===============================================================*/
/* ===============================================================*/
/* ===============================================================*/

/* ===============================================================
 *                       GET ALL Job Offer
 * =============================================================== */
router.get("/", optionalAuth, async (req, res) => {
    const page = Math.max(1, parseInt(req.query.page) || 1);
    const limit = Math.min(100, Math.max(1, parseInt(req.query.limit) || 4));
    const offset = (page - 1) * limit;

    // ── Filtres de base (SearchBar) ──────────────────────────────
    const search   = req.query.search?.trim()   || null;
    const location = req.query.location?.trim() || null;
    const type     = req.query.type?.trim()     || null;


    const CONTRACT_MAP = {
        "CDI":          "permanent",
        "CDD":          "fixedTerm",
        "Stage":        "internship",
        "Alternance":   "apprenticeship",
        "Freelance":    "freelance",
        "Temps partiel":"partTime",
    };
    const REMOTE_MAP = {
        "Full remote":  "fulltime",
        "Hybride":      "partial",
        "Sur site":     "none",

        "Télétravail":  "fulltime",
        "Hybride":       "hybrid",
        "En présentiel":      "no",
    };

        const favorites = {
        "Full remote":  "fulltime",
        "Hybride":      "partial",
        "Sur site":     "none",

        "Télétravail":  "fulltime",
        "Hybride":       "hybrid",
        "En présentiel":      "no",
    };

    const contractRaw    = req.query.contractTypes?.trim() || null;
    const contractTypes  = contractRaw ? (CONTRACT_MAP[contractRaw] ?? contractRaw) : null;

    const remoteRaw      = req.query["details.remotePolicy"]?.trim() || null;
    const remotePolicy   = remoteRaw ? (REMOTE_MAP[remoteRaw] ?? remoteRaw) : null;

    const FavoriteRaw      = req.query["Favoris"]?.trim() || null;
    const Favoris   = FavoriteRaw ? (favorites[FavoriteRaw] ?? FavoriteRaw) : null;

    const requiredExpMin = req.query["details.requiredExperience"]
        ? parseInt(req.query["details.requiredExperience"]) : null;
    const salaryMin      = req.query["details.salary.min"]
        ? parseInt(req.query["details.salary.min"]) : null;
    const salaryMax      = req.query["details.salary.max"]
        ? parseInt(req.query["details.salary.max"]) : null;
    const companyType    = req.query["smallCompany.companyTypeExplicit"]?.trim() || null;
    const premium        = req.query.premium !== undefined && req.query.premium !== ""
        ? req.query.premium === "true" : null;
    const skillsList     = req.query.skillsList?.trim() || null;
    const professionKeyword = req.query["profession.algoliaKeyword"]?.trim() || null;

    // ── Filtre Favoris ────────────────────────────────────────────

    const favoritesOnly = req.query.Favoris === "true";


    const conditions = [];
    const params = [];

    if (search) {
        conditions.push("jo.title LIKE ?");
        params.push(`%${search}%`);
    }

    if (location) {
        conditions.push("jo.formattedPlaces LIKE ?");
        params.push(`%${location}%`);
    }


    if (type) {
        conditions.push("jo.contractTypes = ?");
        params.push(type);
    }


    if (contractTypes) {
        conditions.push("jo.contractTypes = ?");
        params.push(contractTypes);
    }

        if (type) {
        conditions.push("jo.contractTypes = ?");
        params.push(type);
    }


    if (contractTypes) {
        conditions.push("jo.contractTypes = ?");
        params.push(contractTypes);
    }

    if (remotePolicy) {
        conditions.push("d.remotePolicy = ?");
        params.push(remotePolicy);
    }

    if (Favoris) {
        conditions.push("d.Favoris = ?");
        params.push(Favoris);
    }

    if (requiredExpMin !== null && !isNaN(requiredExpMin)) {
        conditions.push("d.requiredExperience <= ?");
        params.push(requiredExpMin);
    }

    if (salaryMin !== null && !isNaN(salaryMin)) {
        conditions.push("d.salaryMin >= ?");
        params.push(salaryMin);
    }

    if (salaryMax !== null && !isNaN(salaryMax)) {
        conditions.push("d.salaryMax <= ?");
        params.push(salaryMax);
    }

    if (companyType) {
        conditions.push("sc.companyTypeExplicit = ?");
        params.push(companyType);
    }

    if (premium !== null) {
        conditions.push("jo.premium = ?");
        params.push(premium ? 1 : 0);
    }

    if (skillsList) {
        conditions.push("jo.skillsList LIKE ?");
        params.push(`%${skillsList}%`);
    }

    if (professionKeyword) {
        conditions.push("jo.professionKeyword LIKE ?");
        params.push(`%${professionKeyword}%`);
    }

    const whereClause = conditions.length > 0
        ? "WHERE " + conditions.join(" AND ")
        : "";

    try {
        const userId = req.user?.id ?? null;

        const favJoin = (favoritesOnly && userId)
            ? `INNER JOIN fav_job_offer fav ON fav.job_offer_id = jo.id AND fav.USER_ID = ${db.escape(userId)}`
            : "";

        const [[{ total }]] = await db.query(
            `SELECT COUNT(*) as total
             FROM job_offer jo
             LEFT JOIN job_offer_smallCompany sc ON sc.smallCompany_id = jo.id
             LEFT JOIN job_offer_details d ON d.details_id = jo.id
             ${favJoin}
             ${whereClause}`,
            params
        );

        const [job_offers] = await db.query(
            `SELECT jo.*,
                    sc.companyName, sc.companyHandle, sc.companyTypeExplicit,
                    d.acceptRemote, d.remotePolicy, d.requiredExperience,
                    d.salaryCurrency, d.salaryMax, d.salaryMin, d.salaryRecurrence, d.salaryMaxParYear
             FROM job_offer jo
             LEFT JOIN job_offer_smallCompany sc ON sc.smallCompany_id = jo.id
             LEFT JOIN job_offer_details d ON d.details_id = jo.id
             ${favJoin}
             ${whereClause}
             ORDER BY jo.premium DESC, jo.publishDate DESC
             LIMIT ? OFFSET ?`,
            [...params, limit, offset]
        );

        res.json({
            data: job_offers,
            total,
            page,
            limit,
            totalPages: Math.ceil(total / limit),
        });
    } catch (err) {
        console.error(err);
        res.status(500).json({ error: "Erreur serveur" });
    }
});


/* ===============================================================
 *                   GET Favoris de l'utilisateur
 * =============================================================== */
router.get("/favorites", auth, async (req, res) => {
    const userId = req.user.id;
    try {
        const [rows] = await db.query(
            `SELECT job_offer.* FROM job_offer
             INNER JOIN fav_job_offer ON fav_job_offer.job_offer_id = job_offer.id
             WHERE fav_job_offer.USER_ID = ?`,
            [userId]
        );
        res.json(rows);
    } catch (err) {
        console.error(err);
        res.status(500).json({ error: "Erreur serveur" });
    }
});


/* ===============================================================
 *              GET Job Offer by ID (interne/privée)
 * =============================================================== */
router.get("/internal/:id", internalAuth, async (req, res) => {
    const jobId = req.params.id;
    try {
        const [rows] = await db.query("SELECT * FROM job_offer WHERE id = ?", [jobId]);
        if (rows.length === 0) {
            return res.status(404).json({ error: "Offre introuvable" });
        }
        res.json(rows[0]);
    } catch (err) {
        console.error(err);
        res.status(500).json({ error: "Erreur serveur" });
    }
});


/* ===============================================================
 *               GET résumé en cache pour un job
 * =============================================================== */
router.get("/:id/resume", auth, (req, res) => {
    const jobId = parseInt(req.params.id, 10);
    if (isNaN(jobId)) return res.status(400).json({ error: "ID invalide" });

    const filePath = path.join(RESUM_CACHE_PATH, `${jobId}.txt`);
    if (!filePath.startsWith(RESUM_CACHE_PATH)) {
        return res.status(400).json({ error: "ID invalide" });
    }

    if (!fs.existsSync(filePath)) {
        return res.status(404).json({ error: "Résumé non disponible", debug_path: filePath });
    }

    const content = fs.readFileSync(filePath, "utf8").trim();
    res.json({ resume: content });
});


/* ===============================================================
 *               GET Job Offer by ID (public/user)
 * =============================================================== */
router.get("/:id", auth, async (req, res) => {
    const jobId = req.params.id;
    try {
        const [rows] = await db.query(
            `SELECT jo.*,
                    sc.companyName, sc.companyHandle, sc.companyTypeExplicit,
                    d.acceptRemote, d.remotePolicy, d.requiredExperience,
                    d.salaryCurrency, d.salaryMax, d.salaryMin, d.salaryRecurrence, d.salaryMaxParYear
             FROM job_offer jo
             LEFT JOIN job_offer_smallCompany sc ON sc.smallCompany_id = jo.id
             LEFT JOIN job_offer_details d ON d.details_id = jo.id
             WHERE jo.id = ?`,
            [jobId]
        );
        if (rows.length === 0) {
            return res.status(404).json({ error: "Offre introuvable" });
        }
        res.json(rows[0]);
    } catch (err) {
        console.error(err);
        res.status(500).json({ error: "Erreur serveur" });
    }
});


/* ===============================================================
 *                   Ajouter au Favoris Job Offer
 * =============================================================== */
router.post("/:id/favorite", auth, async (req, res) => {
    const jobId = req.params.id;
    const userId = req.user.id;

    try {
        const [job] = await db.query("SELECT id FROM job_offer WHERE id = ?", [jobId]);
        if (job.length === 0) {
            return res.status(404).json({ error: "Offre introuvable" });
        }

        const [existing] = await db.query(
            "SELECT * FROM fav_job_offer WHERE job_offer_id = ? AND USER_ID = ?",
            [jobId, userId]
        );
        if (existing.length > 0) {
            return res.status(409).json({ error: "Offre déjà en favoris" });
        }

        await db.query(
            "INSERT INTO fav_job_offer (job_offer_id, USER_ID) VALUES (?, ?)",
            [jobId, userId]
        );

        res.status(201).json({ success: true, message: "Offre ajoutée aux favoris" });
    } catch (err) {
        console.error(err);
        res.status(500).json({ error: "Erreur serveur" });
    }
});


/* ===============================================================
 *               Supprimer des Favoris Job Offer
 * =============================================================== */
router.delete("/:id/favorite", auth, async (req, res) => {
    const jobId = req.params.id;
    const userId = req.user.id;

    try {
        const [result] = await db.query(
            "DELETE FROM fav_job_offer WHERE job_offer_id = ? AND USER_ID = ?",
            [jobId, userId]
        );

        if (result.affectedRows === 0) {
            return res.status(404).json({ error: "Favori introuvable" });
        }

        res.json({ success: true, message: "Offre retirée des favoris" });
    } catch (err) {
        console.error(err);
        res.status(500).json({ error: "Erreur serveur" });
    }
});




/* ===============================================================*/
/* ===============================================================*/
/* ===============================================================*/
/* ===============================================================*/

module.exports = router;
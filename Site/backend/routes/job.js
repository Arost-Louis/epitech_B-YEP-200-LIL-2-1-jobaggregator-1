const express = require("express");
const jwt = require("jsonwebtoken");
const { auth, internalAuth } = require("../middleware/auth.js");
const { db } = require("../db.js");

const router = express.Router();

/* ===============================================================*/
/* ===============================================================*/
/* ===============================================================*/
/* ===============================================================*/

/* ===============================================================
 *                       GET ALL Job Offer
 * =============================================================== */
router.get("/", auth, async (req, res) => {
    const page = Math.max(1, parseInt(req.query.page) || 1);
    const limit = Math.min(100, Math.max(1, parseInt(req.query.limit) || 4));
    const offset = (page - 1) * limit;

    try {
        const [[{ total }]] = await db.query("SELECT COUNT(*) as total FROM job_offer");

        const [job_offers] = await db.query(
            `SELECT jo.*,
                    sc.companyName, sc.companyHandle,
                    d.acceptRemote, d.remotePolicy, d.requiredExperience,
                    d.salaryCurrency, d.salaryMax, d.salaryMin, d.salaryRecurrence, d.salaryMaxParYear
             FROM job_offer jo
             LEFT JOIN job_offer_smallCompany sc ON sc.smallCompany_id = jo.id
             LEFT JOIN job_offer_details d ON d.details_id = jo.id
             LIMIT ? OFFSET ?`,
            [limit, offset]
        );

        res.json({
            data: job_offers,
            total,
            page,
            limit,
            totalPages: Math.ceil(total / limit)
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
 *               GET Job Offer by ID (public/user)
 * =============================================================== */
router.get("/:id", auth, async (req, res) => {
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





/* ===============================================================
 *                          Job Offer
 * =============================================================== */























/* ===============================================================*/
/* ===============================================================*/
/* ===============================================================*/
/* ===============================================================*/

module.exports = router;
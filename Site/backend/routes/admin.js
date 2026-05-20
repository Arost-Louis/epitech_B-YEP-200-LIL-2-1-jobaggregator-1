const express = require("express");
const jwt = require("jsonwebtoken");
const { auth, adminAuth } = require("../middleware/auth.js");
const { db } = require("../db.js");
const { importFromAPI } = require("../import_jobs.js");

const router = express.Router();

/* ===============================================================*/
/* =====================   USER   ================================*/
/* ===============================================================*/
/* ===============================================================*/

/* ===============================================================
 *                Get all users for Admin interface
 * =============================================================== */

router.get("/users", auth, adminAuth, async (req, res) => {
    try {
        const [users] = await db.query("SELECT user.*, role.role FROM user LEFT JOIN role ON user.id = role.user_id");
        res.json(users);
    } catch (err) {
        console.error(err);
        res.status(500).json({ error: "Erreur serveur" });
    }
});

/* ===============================================================
 *                 Delete one User for Admin interface
 * =============================================================== */

router.delete("/users/:id", auth, adminAuth, async (req, res) => {
    try {
        const [result] = await db.query(
            "DELETE FROM user WHERE id = ?",
            [req.params.id]
        );

        if (result.affectedRows === 0) {
            return res.status(404).json({ error: "User introuvable" });
        }

        res.json({ success: true, message: "User supprimée" });

    } catch (err) {
        console.error(err);
        res.status(500).json({ error: "Erreur serveur" });
    }
});

/* ===============================================================
 *          Update role of one User for Admin interface
 * =============================================================== */

router.put("/users/:id/role", auth, adminAuth, async (req, res) => {
    try {
        const { role } = req.body;
        const [result] = await db.query(
            "UPDATE role SET role = ? WHERE user_id = ?",
            [role, req.params.id]
        );

        if (result.affectedRows === 0) {
            return res.status(404).json({ error: "User introuvable" });
        }

        res.json({ success: true, message: "Rôle mis à jour" });

    } catch (err) {
        console.error(err);
        res.status(500).json({ error: "Erreur serveur" });
    }
});

/* ===============================================================*/
/* =====================   JOBS   ================================*/
/* ===============================================================*/
/* ===============================================================*/

/* ===============================================================
 *             Get all Job for Admin interface
 * =============================================================== */

router.get("/jobs", auth, adminAuth, async (req, res) => {
    try {
        const [jobs] = await db.query("SELECT * FROM job_offer");
        res.json(jobs);
    } catch (err) {
        console.error(err);
        res.status(500).json({ error: "Erreur serveur" });
    }
});



/* ===============================================================
 *                 Delete one Job for Admin interface
 * =============================================================== */

router.delete("/jobs/:id", auth, adminAuth, async (req, res) => {
    try {
        const [result] = await db.query(
            "DELETE FROM job_offer WHERE id = ?",
            [req.params.id]
        );

        if (result.affectedRows === 0) {
            return res.status(404).json({ error: "Offre introuvable" });
        }

        res.json({ success: true, message: "Offre supprimée" });

    } catch (err) {
        console.error(err);
        res.status(500).json({ error: "Erreur serveur" });
    }
});



/* ===============================================================
 *         Trigger job import from API (admin only)
 * =============================================================== */

router.post("/import-jobs", auth, adminAuth, async (req, res) => {
    try {
        importFromAPI().catch((err) => console.error("Import error:", err.message));
        res.json({ success: true, message: "Import lancé en arrière-plan" });
    } catch (err) {
        console.error(err);
        res.status(500).json({ error: "Erreur serveur" });
    }
});


/* ===============================================================*/
/* =====================   ---   ================================*/
/* ===============================================================*/
/* ===============================================================*/
/* ===============================================================
 *                    Admin interface
 * =============================================================== */









/* ===============================================================
 *                    Admin interface
 * =============================================================== */









/* ===============================================================
 *                    Admin interface
 * =============================================================== */












/* ===============================================================*/
/* ===============================================================*/
/* ===============================================================*/
/* ===============================================================*/

module.exports = router;

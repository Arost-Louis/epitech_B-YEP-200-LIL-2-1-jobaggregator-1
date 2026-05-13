const express = require("express");
<<<<<<< route-admin-user
const jwt = require("jsonwebtoken");
const { auth, adminAuth } = require("../middleware/auth.js");
const { db } = require("../db.js");

const router = express.Router();

/* ===============================================================*/
/* =====================   USER   ================================*/
/* ===============================================================*/
/* ===============================================================*/

/* ===============================================================
 *                Get all users for Admin interface
 * =============================================================== */

router.get("/users", auth, async (req, res) => {
    try {
        const [users] = await db.query("SELECT user.*, role.role FROM user LEFT JOIN role ON user.id = role.user_id");
        res.json(users);
    } catch (err) {
        console.error(err);
=======
const { db } = require("../db.js");
const { auth } = require("../middleware/auth.js");

const router = express.Router();

router.get("/users", auth, async (req, res) => {
    try {
        const [users] = await db.query(
            "SELECT u.id, u.name, u.email, r.role FROM user u LEFT JOIN role r ON u.id = r.user_id"
        );
        res.json(users);
    } catch (err) {
>>>>>>> main
        res.status(500).json({ error: "Erreur serveur" });
    }
});

<<<<<<< route-admin-user
/* ===============================================================
 *                 Delete one User for Admin interface
 * =============================================================== */
=======
router.get("/jobs", auth, async (req, res) => {
    try {
        const [jobs] = await db.query("SELECT id, title, companyId, contractTypes, status FROM job_offer");
        res.json(jobs);
    } catch (err) {
        res.status(500).json({ error: "Erreur serveur" });
    }
});
>>>>>>> main

router.delete("/users/:id", auth, async (req, res) => {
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
<<<<<<< route-admin-user

/* ===============================================================
 *          Update role of one User for Admin interface
 * =============================================================== */

router.put("/users/:id/role", auth, async (req, res) => {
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

router.get("/jobs", auth, async (req, res) => {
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

router.delete("/jobs/:id", auth, async (req, res) => {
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
=======
>>>>>>> main

module.exports = router;
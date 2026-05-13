const express = require("express");
<<<<<<< HEAD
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
=======
const jwt = require("jsonwebtoken");
const { auth, adminAuth } = require("../middleware/auth.js");
const { db } = require("../db.js");

const router = express.Router();

/* ===============================================================*/
/* ===============================================================*/
/* ===============================================================*/
/* ===============================================================*/

/* ===============================================================
 *                Get all users for Admin interface
 * =============================================================== */
router.get("/users", auth, adminAuth, async (req, res) => {
    try {
        const [users] = await db.query(
            `SELECT user.id, user.name, user.real_name, user.usage_name, user.email, user.birthdate, user.created_at, role.role
             FROM user
             LEFT JOIN role ON role.user_id = user.id`
        );
        res.json(users);
    } catch (err) {
        console.error(err);
>>>>>>> 59bd6f4b639461bfe472eda5f77da6a3c88c3f24
        res.status(500).json({ error: "Erreur serveur" });
    }
});

<<<<<<< HEAD
router.get("/jobs", auth, async (req, res) => {
    try {
        const [jobs] = await db.query("SELECT id, title, companyId, contractTypes, status FROM job_offer");
        res.json(jobs);
    } catch (err) {
        res.status(500).json({ error: "Erreur serveur" });
    }
});

router.delete("/users/:id", auth, async (req, res) => {
    try {
        await db.query("DELETE FROM user WHERE id = ?", [req.params.id]);
        res.json({ success: true });
    } catch (err) {
        res.status(500).json({ error: "Erreur serveur" });
    }
});

router.delete("/jobs/:id", auth, async (req, res) => {
    try {
        await db.query("DELETE FROM job_offer WHERE id = ?", [req.params.id]);
        res.json({ success: true });
    } catch (err) {
        res.status(500).json({ error: "Erreur serveur" });
    }
});
=======







/* ===============================================================
 *                    Admin interface
 * =============================================================== */









/* ===============================================================
 *                    Admin interface
 * =============================================================== */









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
>>>>>>> 59bd6f4b639461bfe472eda5f77da6a3c88c3f24

module.exports = router;
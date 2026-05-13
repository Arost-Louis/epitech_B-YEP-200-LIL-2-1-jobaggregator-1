const express = require("express");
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
        res.status(500).json({ error: "Erreur serveur" });
    }
});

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

module.exports = router;
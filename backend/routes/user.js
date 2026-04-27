const express = require("express");
const bcrypt = require("bcryptjs");
const jwt = require("jsonwebtoken");
const { auth } = require("../middleware/auth.js");
const { db } = require("../db.js");
require("dotenv").config();

const router = express.Router();


router.options("/", (req, res) => res.sendStatus(200));

/* ===============================================================
 *                          REGISTER 
 * =============================================================== */
router.post("/register", async (req, res) => {
    const { name, real_name, email, birthdate, password } = req.body;

    if (!name || !real_name || !email || !birthdate || !password) {
        return res.status(400).json({ success: false, message: "Champs manquants" });
    }

    try {
        const [exists] = await db.query(
            "SELECT id FROM user WHERE email = ?",
            [email]
        );

        if (exists.length > 0) {
            return res.status(409).json({ success: false, message: "Email déjà utilisé" });
        }

        const hashed = await bcrypt.hash(password, 10);

        const [result] = await db.query(
            "INSERT INTO user (name, real_name, password, email, birthdate) VALUES (?, ?, ?, ?, ?)",
            [name, real_name, hashed, email, birthdate]
        );

// Permet de mettre le role user par défaut.
// On pourra modifié cela par la suite avec des demandes pour vérification.
        await db.query(
            "INSERT INTO role (user_id) VALUES (?)",
            [result.insertId]
        );
        return res.json({ success: true, message: "Utilisateur créé ! " });


    } catch (err) {
        console.error(err);
        return res.status(500).json({ success: false, message: "Erreur serveur" });
    }
});

/* ===============================================================
 *                           LOGIN 
 * =============================================================== */
router.post("/login", async (req, res) => {
    const { email, password } = req.body;

    if (!email || !password)
        return res.status(400).json({ error: "Champs manquants" });

    try {
        const [users] = await db.query("SELECT * FROM user WHERE email = ?", [email]);

        if (users.length === 0)
            return res.status(404).json({ error: "User not found" });

        const user = users[0];

        const valid = await bcrypt.compare(password, user.password);
        if (!valid)
            return res.status(400).json({ error: "Invalid password" });

        if (!process.env.JWT_SECRET)
            return res.status(500).json({ error: "JWT_SECRET manquant" });

        const token = jwt.sign(
            { id: user.id },
            process.env.JWT_SECRET,
            { expiresIn: "7d" }
        );

        res.json({ success: true, token });

    } catch (err) {
        console.error(err);
        res.status(500).json({ error: "Erreur serveur" });
    }
});

/* ===============================================================
 *                           GET USER CONNECTER
 * =============================================================== */
router.get("/user", auth, async (req, res) => {
    try {
        const [rows] = await db.query(
            "SELECT id, name, real_name, email, birthdate FROM user WHERE id = ?",
            [req.user.id]
        );

        if (rows.length === 0)
            return res.status(404).json({ error: "Utilisateur introuvable" });

        res.json(rows[0]);

    } catch (err) {
        console.error(err);
        res.status(500).json({ error: "Erreur serveur" });
    }
});


module.exports = router;
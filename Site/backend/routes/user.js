const nodemailer = require("nodemailer");// verification par mail
const crypto = require("crypto");// verification par mail
const express = require("express");
const bcrypt = require("bcryptjs");
const jwt = require("jsonwebtoken");
const { auth } = require("../middleware/auth.js");
const { db } = require("../db.js");
require("dotenv").config();

const router = express.Router();

/* ===============================================================*/
/* ===============================================================*/
/* ===============================================================*/
/* ===============================================================*/


// verification par mail

const transporter = nodemailer.createTransport({
  host: process.env.SMTP_HOST,
  port: Number(process.env.SMTP_PORT),
  secure: false,
  auth: {
    user: process.env.SMTP_USER,
    pass: process.env.SMTP_PASS,
  },
});

router.options("/", (req, res) => res.sendStatus(200));



/* ===============================================================*/
/* ===============================================================*/
/* ===============================================================*/
/* ===============================================================*/

/* ===============================================================
 *                          REGISTER 
 * =============================================================== */
router.post("/register", async (req, res) => {
    const { name, real_name, usage_name, email, birthdate, password } = req.body;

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


        
        if (password.length < 8)
            return res.status(400).json({ success: false, message: "Le mot de passe doit contenir au moins 8 caractères" });
        if (!/[A-Z]/.test(password))
            return res.status(400).json({ success: false, message: "Le mot de passe doit contenir au moins une majuscule" });
        if (!/[0-9]/.test(password))
            return res.status(400).json({ success: false, message: "Le mot de passe doit contenir au moins un chiffre" });
        if (!/[^a-zA-Z0-9]/.test(password))
            return res.status(400).json({ success: false, message: "Le mot de passe doit contenir au moins un caractère spécial" });




        const hashed = await bcrypt.hash(password, parseInt(process.env.COUNT));

        const verifyToken = crypto.randomBytes(parseInt(process.env.RANDOM)).toString("hex");
        const verifyExpires = new Date(Date.now() + 60 * 60 * 1000); // 1h

        const [result] = await db.query(
            `INSERT INTO user
            (name, real_name, usage_name, password, email, birthdate, email_verified, email_verify_token, email_verify_expires)
            VALUES (?, ?, ?, ?, ?, ?, false, ?, ?)`,
            [name, real_name, usage_name || null, hashed, email, birthdate, verifyToken, verifyExpires]
        );




// Permet de mettre le role user par défaut.
// On pourra modifié cela par la suite avec des demandes pour vérification.
        await db.query(
            "INSERT INTO role (user_id) VALUES (?)",
            [result.insertId]
        );


        const verifyLink = `${process.env.BACKEND_URL}/verify-email?token=${verifyToken}`;

        const prenom = usage_name || real_name; // Renvoie le prénom de la personne pour la vérification par mail

        await transporter.sendMail({
            from: `"EpiJob" <${process.env.SMTP_FROM}>`,
            to: email,
            subject: "Vérifie ton email",
            html: `
                <h2>Bienvenue ${name} ${prenom}</h2>
                <p>Clique sur ce lien pour vérifier ton compte :</p>
                <a href="${verifyLink}">${verifyLink}</a>
                <p>Ce lien expire dans 20 minutes.</p>
            `,
        });

        return res.json({
            success: true,
            message: "Utilisateur créé. Vérifie ton email pour activer ton compte."
        });


    } catch (err) {
        console.error(err);
        return res.status(500).json({ success: false, message: "Erreur serveur" });
    }
});




/* ===============================================================
 *                      VERIFICATION MAIL
 * =============================================================== */

router.get("/verify-email", async (req, res) => {
    const { token } = req.query;

    if (!token) {
        return res.status(400).send("Token manquant");
    }

    try {
        const [users] = await db.query(
            "SELECT id FROM user WHERE email_verify_token = ? AND email_verify_expires > NOW()",
            [token]
        );

        if (users.length === 0) {
            return res.status(400).send("Lien invalide ou expiré");
        }

        await db.query(
            `UPDATE user 
             SET email_verified = true, email_verify_token = NULL, email_verify_expires = NULL 
             WHERE id = ?`,
            [users[0].id]
        );

        return res.redirect(`${process.env.FRONTEND_URL}/login?verified=true`);

    } catch (err) {
        console.error(err);
        return res.status(500).send("Erreur serveur");
    }
});


/* ===============================================================*/
/* ===============================================================*/
/* ===============================================================*/
/* ===============================================================*/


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
            return res.status(404).json({ error: "Identifiants incorrects" });

        const user = users[0];

        if (!user.email_verified) {
            return res.status(403).json({
                error: "Tu dois vérifier ton email avant de te connecter, penses à regarder tes spams."
            });
        }

        const valid = await bcrypt.compare(password, user.password);
        if (!valid)
            return res.status(400).json({ error: "Identifiants incorrects" });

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


/* ===============================================================*/
/* ===============================================================*/
/* ===============================================================*/
/* ===============================================================*/


/* ===============================================================
 *                       MOT DE PASSE OUBLIÉ
 * =============================================================== */
router.post("/forgot-password", async (req, res) => {
    const { email } = req.body;

    if (!email)
        return res.status(400).json({ success: false, message: "Email manquant" });

    try {
        const [users] = await db.query("SELECT id, name, real_name, usage_name FROM user WHERE email = ?", [email]);

        if (users.length === 0)
            return res.json({ success: true, message: "Si cette adresse e-mail existe, un lien a été envoyé. Si vous ne le recevez pas, veuillez vérifier que l’adresse e-mail saisie est correcte." });

        const user = users[0];
        const resetToken = crypto.randomBytes(parseInt(process.env.RANDOM)).toString("hex");
        const resetExpires = new Date(Date.now() + 30 * 60 * 1000); // 30 min en ms

        await db.query(
            "UPDATE user SET reset_token = ?, reset_expires = ? WHERE id = ?",
            [resetToken, resetExpires, user.id]
        );

        const resetLink = `${process.env.FRONTEND_URL}/reset-password?token=${resetToken}`;
        const prenom = user.name;
        const nom = user.usage_name || user.real_name;

        await transporter.sendMail({
            from: `"EpiJob" <${process.env.SMTP_FROM}>`,
            to: email,
            subject: "Réinitialisation de ton mot de passe EpiJob",
            html: `
                <h2>Bonjour ${nom} ${prenom},</h2>
                <p>Tu as demandé à réinitialiser ton mot de passe.</p>
                <p>Cliquez sur le lien suivant si vous êtes à l’origine de cette demande afin de choisir un nouveau mot de passe :</p>
                <a href="${resetLink}">${resetLink}</a>
                <p>Ce lien expire dans 30 minutes.</p>
                <p>Cependant si tu n'es pas à l'origine de cette demande, ignore cet email.</p>
            `,
        });

        return res.json({ success: true, message: "Si cette adresse e-mail existe, un lien a été envoyé. Si vous ne le recevez pas, veuillez vérifier que l’adresse e-mail saisie est correcte." });

    } catch (err) {
        console.error(err);
        return res.status(500).json({ success: false, message: "Erreur serveur" });
    }
});


/* ===============================================================
 *                    RÉINITIALISATION MOT DE PASSE
 * =============================================================== */
router.post("/reset-password", async (req, res) => {
    const { token, password } = req.body;

    if (!token || !password)
        return res.status(400).json({ success: false, message: "Champs manquants" });

    if (password.length < 8)
        return res.status(400).json({ success: false, message: "Le mot de passe doit contenir au moins 8 caractères" });
    if (!/[A-Z]/.test(password))
        return res.status(400).json({ success: false, message: "Le mot de passe doit contenir au moins une majuscule" });
    if (!/[0-9]/.test(password))
        return res.status(400).json({ success: false, message: "Le mot de passe doit contenir au moins un chiffre" });
    if (!/[^a-zA-Z0-9]/.test(password))
        return res.status(400).json({ success: false, message: "Le mot de passe doit contenir au moins un caractère spécial" });

    try {
        const [users] = await db.query(
            "SELECT id FROM user WHERE reset_token = ? AND reset_expires > NOW()",
            [token]
        );

        if (users.length === 0)
            return res.status(400).json({ success: false, message: "Lien invalide ou expiré" });

        const hashed = await bcrypt.hash(password, parseInt(process.env.COUNT));

        await db.query(
            "UPDATE user SET password = ?, reset_token = NULL, reset_expires = NULL WHERE id = ?",
            [hashed, users[0].id]
        );

        return res.json({ success: true, message: "Mot de passe modifié avec succès" });

    } catch (err) {
        console.error(err);
        return res.status(500).json({ success: false, message: "Erreur serveur" });
    }
});


/* ===============================================================*/
/* ===============================================================*/
/* ===============================================================*/
/* ===============================================================*/


/* ===============================================================
 *                           LOGOUT
 * =============================================================== */
router.post("/logout", async (req, res) => {
    const token = req.body.token;
    if (!token) return res.status(400).json({ error: "Token manquant" });

    try {
        const decoded = jwt.verify(token, process.env.JWT_SECRET);
        const expiresAt = new Date(decoded.exp * 1000);

        await db.query(
            "INSERT INTO token_blacklist (token, expires_at) VALUES (?, ?)",
            [token, expiresAt]
        );
        await db.query("DELETE FROM token_blacklist WHERE expires_at < NOW()");

        res.json({ success: true });
    } catch {
        res.status(400).json({ error: "Token invalide" });
    }
});


/* ===============================================================
 *                           GET USER CONNECTER
 * =============================================================== */
router.get("/user", auth, async (req, res) => {
    try {
        const [rows] = await db.query(
            `SELECT user.id, user.name, user.real_name, user.usage_name, user.email, user.birthdate, role.role
             FROM user LEFT JOIN role ON user.id = role.user_id
             WHERE user.id = ?`,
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



/* ===============================================================
 *                           DELETE USER CONNECTER
 * =============================================================== */
router.delete("/user", auth, async (req, res) => {
    try {
        const { password } = req.body;
        if (!password)
            return res.status(400).json({ error: "Mot de passe requis" });

        const [rows] = await db.query(
            `SELECT user.id, user.name, user.real_name, user.usage_name, user.email, user.birthdate, user.password, role.role
             FROM user LEFT JOIN role ON user.id = role.user_id
             WHERE user.id = ?`,
            [req.user.id]
        );

        if (rows.length === 0)
            return res.status(404).json({ error: "Utilisateur introuvable" });

        const valid = await bcrypt.compare(password, rows[0].password);
        if (!valid)
            return res.status(401).json({ error: "Mot de passe incorrect" });

        await db.query(`DELETE FROM role WHERE user_id = ?`, [req.user.id]);
        await db.query(`DELETE FROM user WHERE id = ?`, [req.user.id]);

        const { password: _, ...userWithoutPassword } = rows[0];
        res.json(userWithoutPassword);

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
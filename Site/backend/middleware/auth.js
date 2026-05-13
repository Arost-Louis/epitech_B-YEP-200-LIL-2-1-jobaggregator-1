const jwt = require("jsonwebtoken");
const { db } = require("../db.js");
require("dotenv").config();




/* ========================================================================================
 *                       VERIFIER TOKEN D'AUTHENTIFICATION
 * ======================================================================================== */


function auth(req, res, next) {
    const token = req.headers.authorization?.split(" ")[1];
    if (!token) return res.status(401).json({ error: "Access denied" });

    try {
        const verified = jwt.verify(token, process.env.JWT_SECRET);
        req.user = verified;
        next();
    } catch (err) {
        res.status(400).json({ error: "Invalid token" });
    }
}


/* ========================================================================================
 *                       VERIFIER ROLE ADMIN
 * ======================================================================================== */

async function adminAuth(req, res, next) {
    try {
        const [rows] = await db.query(
            "SELECT role FROM role WHERE user_id = ? AND role = 'admin'",
            [req.user.id]
        );
        if (rows.length === 0)
            return res.status(403).json({ error: "Accès refusé : admin requis" });
        next();
    } catch (err) {
        res.status(500).json({ error: "Erreur serveur" });
    }
}

module.exports = { auth, adminAuth };
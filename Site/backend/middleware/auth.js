const jwt = require("jsonwebtoken");
const { db } = require("../db.js");
require("dotenv").config();




/* ========================================================================================
 *                       VERIFIER TOKEN D'AUTHENTIFICATION
 * ======================================================================================== */


async function auth(req, res, next) {
    const token = req.headers.authorization?.split(" ")[1];
    if (!token) return res.status(401).json({ error: "Access denied" });

    try {
        const verified = jwt.verify(token, process.env.JWT_SECRET);

        const [rows] = await db.query(
            "SELECT id FROM token_blacklist WHERE token = ? AND expires_at > NOW()",
            [token]
        );
        if (rows.length > 0) return res.status(401).json({ error: "Session expirée" });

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

/* ========================================================================================
 *                       VERIFIER CLÉ INTERNE (IA uniquement)
 * ======================================================================================== */

function internalAuth(req, res, next) {
    const key = req.headers["x-internal-key"];
    if (!key || key !== process.env.INTERNAL_API_KEY) {
        return res.status(403).json({ error: "Accès refusé" });
    }
    next();
}

async function optionalAuth(req, res, next) {
    const token = req.headers.authorization?.split(" ")[1];
    if (!token) return next();

    try {
        const verified = jwt.verify(token, process.env.JWT_SECRET);
        const [rows] = await db.query(
            "SELECT id FROM token_blacklist WHERE token = ? AND expires_at > NOW()",
            [token]
        );
        if (rows.length === 0) req.user = verified;
    } catch (_) {}

    next();
}

module.exports = { auth, adminAuth, internalAuth, optionalAuth };
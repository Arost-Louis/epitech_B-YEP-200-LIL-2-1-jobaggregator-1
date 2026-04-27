const jwt = require("jsonwebtoken");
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

module.exports = { auth };
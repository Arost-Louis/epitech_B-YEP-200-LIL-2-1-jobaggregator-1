const express = require("express");
const cors = require("cors");
const mysql = require("mysql2");

const app = express();
app.use(cors());
app.use(express.json());

const db = mysql.createConnection({
    host: process.env.MYSQL_HOST,
    user: process.env.MYSQL_USER,
    password: process.env.MYSQL_PASSWORD,
    database: process.env.MYSQL_DATABASE,
    port: Number(process.env.MYSQL_PORT),
});

db.connect(err => {
    if (err) {
        console.error("❌ Erreur MySQL :", err);
    } else {
        console.log("✅ Connecté à MySQL dans Docker !");
    }
});

app.get("/", (req, res) => {
    res.send("Backend API is running inside Docker !");
});

app.post("/register", (req, res) => {
    const { firstname, name, email, birthdate, password } = req.body;

    if (!firstname || !name || !email || !password || !birthdate) {
        return res.json({ success: false, message: "Champs manquants" });
    }

    const sql = `
        INSERT INTO user (firstname, name, password, email, birthdate)
        VALUES (?, ?, ?, ?, ?)
    `;

    db.query(sql, [firstname, name, password, email, birthdate], (err, result) => {
        if (err) {
            console.error("Erreur INSERT:", err);
            return res.json({ success: false, message: "Erreur serveur" });
        }

        res.json({ success: true, message: "Utilisateur créé !" });
    });
});

app.get("/users", (req, res) => {
    db.query("SELECT * FROM user", (err, results) => {
        if (err) {
            console.error(err);
            return res.json({ success: false });
        }
        res.json({ success: true, data: results });
    });
});

const PORT = Number(process.env.PORT);
app.listen(PORT, () => {
    console.log(`🚀 Backend Docker lancé sur http://localhost:${PORT}`);
});

const mysql = require("mysql2/promise");
const bcrypt = require("bcryptjs");
require("dotenv").config();

async function seedAdmin() {
    const db = await mysql.createConnection({
        host: process.env.MYSQL_HOST,
        port: Number(process.env.MYSQL_PORT),
        user: process.env.MYSQL_USER,
        password: process.env.MYSQL_PASSWORD,
        database: process.env.MYSQL_DATABASE,
    });

    const [rows] = await db.query("SELECT id FROM user WHERE email = ?", [process.env.ADMIN_EMAIL]);

    if (rows.length > 0) {
        console.log("Admin déjà présent, seed ignoré.");
        await db.end();
        return;
    }

    const hashed = await bcrypt.hash(process.env.ADMIN_PASSWORD, parseInt(process.env.COUNT));

    const [result] = await db.query(
        `INSERT INTO user (name, real_name, usage_name, password, email, birthdate, email_verified)
         VALUES (?, ?, ?, ?, ?, ?, true)`,
        [
            process.env.ADMIN_NAME,
            process.env.ADMIN_REAL_NAME,
            process.env.ADMIN_USAGE_NAME || null,
            hashed,
            process.env.ADMIN_EMAIL,
            process.env.ADMIN_BIRTHDATE,
        ]
    );

    await db.query("INSERT INTO role (user_id, role) VALUES (?, 'admin')", [result.insertId]);

    console.log("Admin créé avec succès.");
    await db.end();
}

seedAdmin().catch((err) => {
    console.error("Erreur seed admin :", err);
    process.exit(1);
});

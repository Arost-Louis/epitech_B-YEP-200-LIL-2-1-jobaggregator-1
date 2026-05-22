const express = require("express");
const cors = require("cors");
const path = require("path");
const mysql = require("mysql2");
const userRoutes = require("../routes/user.js");
const jobRoutes = require("../routes/job.js");
const adminRoutes = require("../routes/admin.js");
const chatbotRoutes = require("../routes/chatbot.js");
require("dotenv").config();

const app = express();

app.set('trust proxy', 1);


/* ========================================================================================
 *                       LIMITER LES REQUÊTES / EMPECHE LE BRUTEFORCE
 * ======================================================================================== */


const rateLimit = require("express-rate-limit");


const loginLimiter = rateLimit({
  windowMs: 5 * 1000,
  max: 3,
  message: { error: "Trop de tentatives, attendez 5 secondes" }
});



const registerLimiter = rateLimit({
  windowMs: 60 * 60 * 1000,
  max: 5,
  message: { error: "Trop d'inscriptions, attendez 1 heure" }
});



app.use(cors({
  origin: process.env.FRONTEND_URL,
  methods: ["GET", "POST", "PUT", "DELETE", "OPTIONS"],
  allowedHeaders: ["Content-Type", "Authorization"]
}));

app.use((req, res, next) => {
  if (req.method === "OPTIONS") return res.sendStatus(200);
  next();
});


app.use((req, res, next) => {
  res.setHeader("X-Frame-Options", "DENY");
  res.setHeader("X-Content-Type-Options", "nosniff");
  res.setHeader("X-XSS-Protection", "1; mode=block");
  res.setHeader("Referrer-Policy", "strict-origin-when-cross-origin");
  next();
});

app.use(express.json({ limit: "10kb" }));

app.use("/login", loginLimiter);
app.use("/register", registerLimiter);





const db = mysql.createPool({
  host: process.env.MYSQL_HOST,
  user: process.env.MYSQL_USER,
  password: process.env.MYSQL_PASSWORD,
  database: process.env.MYSQL_DATABASE,
  port: Number(process.env.MYSQL_PORT),
  waitForConnections: true,
  connectionLimit: 10,
});

db.getConnection((err, conn) => {
  if (err) console.error("Erreur MySQL :", err);
  else { console.log("Connecté à MySQL !"); conn.release(); }
});

module.exports.db = db;

app.get("/", (req, res) => {
  res.send("Backend is running");
});

app.get("/version", (req, res) => {
  res.json({ version: process.env.APP_VERSION || "unknown" });
});


const resumCacheDir = process.env.RESUM_CACHE_PATH || path.join(__dirname, "../../../resum_cache");
app.use("/resum-cache", express.static(resumCacheDir));

app.use("/", userRoutes);
app.use("/jobs", jobRoutes);
app.use("/admin", adminRoutes);
app.use("/chatbot", chatbotRoutes);


const PORT = Number(process.env.PORT);
app.listen(PORT, () => {
  console.log(`Backend lancé sur http://localhost:${PORT}`);
});

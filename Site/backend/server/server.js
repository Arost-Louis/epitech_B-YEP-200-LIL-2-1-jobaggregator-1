const express = require("express");
const cors = require("cors");
const mysql = require("mysql2");
const userRoutes = require("../routes/user.js");
require("dotenv").config();

const app = express();



/* ========================================================================================
 *                       LIMITER LES REQUÊTES / EMPECHE LE BRUTEFORCE
 * ======================================================================================== */


const rateLimit = require("express-rate-limit");


const loginLimiter = rateLimit({
  windowMs: 5 * 1000,
  max: 1,
  message: { error: "Trop de tentatives, attendez 5 secondes" }
});

app.use(cors({
  origin: "*",
  methods: ["GET", "POST", "PUT", "DELETE", "OPTIONS"],
  allowedHeaders: ["Content-Type", "Authorization"]
}));

app.use((req, res, next) => {
  if (req.method === "OPTIONS") return res.sendStatus(200);
  next();
});

app.use(express.json());



const db = mysql.createConnection({
  host: process.env.MYSQL_HOST,
  user: process.env.MYSQL_USER,
  password: process.env.MYSQL_PASSWORD,
  database: process.env.MYSQL_DATABASE,
  port: Number(process.env.MYSQL_PORT),
});

db.connect(err => {
  if (err) console.error("Erreur MySQL :", err);
  else console.log("Connecté à MySQL !");
});

module.exports.db = db;

app.get("/", (req, res) => {
  res.send("Backend is running");
});


app.use("/", userRoutes);

const PORT = Number(process.env.PORT);
app.listen(PORT, () => {
  console.log(`Backend lancé sur http://localhost:${PORT}`);
});
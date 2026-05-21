const express    = require("express");
const router     = express.Router();
const mysql      = require("mysql2/promise");
const rateLimit  = require("express-rate-limit");
const { filterJobs, buildSystemPrompt } = require("../filter");
const { loadJobsFromDB } = require("../bot");
require("dotenv").config();

const BASE_URL = process.env.LLM_BASE_URL || "http://host.docker.internal:1234/v1";
const API_KEY  = process.env.LLM_API_KEY  || "";
const MODEL    = process.env.LLM_MODEL    || "gemma-4-e4b";
const TOP_K    = parseInt(process.env.TOP_K || "10", 10);

const chatLimiter = rateLimit({
    windowMs:       60 * 1000,
    max:            10,
    standardHeaders: true,
    legacyHeaders:  false,
    keyGenerator:   (req) => req.headers["x-forwarded-for"] || req.ip,
    message: {
        response: "⏳ Trop de messages envoyés. Attends 1 minute avant de réessayer."
    },
});


let cachedJobs = null;

async function getJobs() {
    if (!cachedJobs) {
        const connection = await mysql.createConnection({
            host:     process.env.MYSQL_HOST,
            user:     process.env.MYSQL_USER,
            password: process.env.MYSQL_PASSWORD,
            database: process.env.MYSQL_DATABASE,
        });
        console.log("📂 Chargement des jobs IA...");
        cachedJobs = await loadJobsFromDB(connection);
        console.log(`✅ ${cachedJobs.length} jobs chargés en cache`);
        await connection.end();
    }
    return cachedJobs;
}


getJobs().catch(console.error);

router.post("/", chatLimiter, async (req, res) => {
    const { message } = req.body;

    if (!message) {
        return res.status(400).json({ response: "Message manquant." });
    }

    try {
        const allJobs = await getJobs();

        const { jobs, intents, keywords, fields } = filterJobs(allJobs, message, {
            limit:        TOP_K,
            preFilterMax: 2000,
        });

        if (jobs.length === 0) {
            return res.json({
                response: "Je n'ai trouvé aucune offre correspondant à ta recherche. Essaie avec d'autres mots-clés !",
            });
        }

        const systemPrompt = buildSystemPrompt(jobs, intents, keywords, fields);

        const llmResponse = await fetch(`${BASE_URL}/chat/completions`, {
            method:  "POST",
            headers: { "Content-Type": "application/json", "Authorization": "Bearer ${API_KEY}" },
            body: JSON.stringify({
                model:    MODEL,
                messages: [
                    { role: "system", content: systemPrompt },
                    { role: "user",   content: message },
                ],
                temperature: 0.3,
                max_tokens:  1800,
            }),
        });

        const data = await llmResponse.json();
        res.json({
            response: data?.choices?.[0]?.message?.content || "Pas de réponse du LLM.",
        });

    } catch (err) {
        console.error("💥 /chatbot error:", err.message);
        res.status(500).json({ response: "Erreur serveur." });
    }
});

module.exports = router;
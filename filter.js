// ─────────────────────────────────────────────────────────────
// 1. ANALYSE DE L'INTENTION UTILISATEUR
// ─────────────────────────────────────────────────────────────

const INTENT_PATTERNS = {
    salary: /salaire|salary|bien.pay|bien rémun|meilleur.pay|rémunér|paye|paie|combien/i,
    remote: /remote|télétravail|full.remote|à distance|distanciel/i,
    onsite: /présentiel|sur site|on.?site/i,
    junior: /junior|débutant|entry.?level|0.?an|sans expérience/i,
    senior: /senior|confirmé|expert|lead|expérimenté/i,
    backend: /back.?end|backend|api|serveur|server/i,
    frontend: /front.?end|frontend|\bui\b|\bux\b|\breact\b|\bvue\b|\bangular\b/i,
    fullstack: /full.?stack|fullstack/i,
    permanent: /cdi|permanent|temps plein|full.?time/i,
    freelance: /freelance|indépendant|mission|consultant/i,
    internship: /stage|intern|apprenti/i,
    urgent: /urgent|dès que possible|asap|immédiat/i,
    skills: /skill|compétence|techno|stack|technologie|langage|outil/i,
    location: /où|lieu|ville|région|localisation|paris|lyon|bordeaux|toulouse|nantes|marseille/i,
    company: /entreprise|société|boite|startup|compan/i,
    experience: /expérience|années?|ans?|niveau/i,
};

function detectIntent(prompt) {
    const intents = {};
    for (const [key, regex] of Object.entries(INTENT_PATTERNS)) {
        intents[key] = regex.test(prompt);
    }
    return intents;
}

// ─────────────────────────────────────────────────────────────
// 2. EXTRACTION DE MOTS-CLÉS TECHNIQUES
// ─────────────────────────────────────────────────────────────

const STOP_WORDS = new Set([
    "que", "qui", "quoi", "quel", "quelle", "quels", "quelles", "dans", "pour", "avec",
    "sans", "sur", "sous", "vers", "dont", "donc", "mais", "puis", "comme", "est",
    "les", "des", "une", "the", "and", "for", "with", "that", "this", "from", "have", "are",
    "offre", "offres", "emploi", "poste", "job", "jobs", "cherche", "trouve", "montre", "donne",
    "meilleur", "meilleure", "meilleurs", "meilleures", "liste", "voir", "besoin",
    "donnera", "donner", "salaires", "salaire", "salary", "vouloir", "voudrais", "veux",
    "avoir", "faire", "cette", "celui", "ceux", "entre", "aussi", "plus", "moins", "très",
    "bien", "quand", "comment", "pourquoi", "combien", "après", "avant", "depuis", "pendant",
    "quelle", "quel", "sera", "serait", "peut", "peux", "veut", "autre", "autres",
    "mois", "année", "euros", "euro", "brut", "net", "annuel", "mensuel", "gros", "grosse",
]);

const TECH_KEYWORDS = new Set([
    "react", "vue", "angular", "svelte", "nextjs", "nuxt",
    "node", "nodejs", "express", "fastapi", "django", "flask", "spring", "laravel",
    "python", "java", "javascript", "typescript", "golang", "rust", "php", "ruby", "scala",
    "docker", "kubernetes", "aws", "azure", "gcp", "terraform", "ansible",
    "mysql", "postgres", "postgresql", "mongodb", "redis", "elasticsearch", "kafka",
    "graphql", "restapi", "microservices", "devops", "cicd", "linux",
    "ios", "android", "flutter", "reactnative", "swift", "kotlin",
    "data", "datascience", "ml", "ai", "llm", "nlp",
    "cybersecurity", "blockchain", "web3", "fullstack", "backend", "frontend",
    "csharp", "dotnet", "net", "wpf", "sql", "nosql",
]);

function extractKeywords(prompt) {
    const words = prompt.toLowerCase().split(/[\s,;.!?()'']+/);
    const found = [];
    for (const word of words) {
        if (word.length < 2) continue;
        if (STOP_WORDS.has(word)) continue;
        for (const tech of TECH_KEYWORDS) {
            if (new RegExp(`^${tech}$`, "i").test(word)) {
                found.push(word);
                break;
            }
        }
    }
    return [...new Set(found)].slice(0, 8);
}

// ─────────────────────────────────────────────────────────────
// 3. SÉLECTION DYNAMIQUE DES COLONNES SELON L'INTENTION
// ─────────────────────────────────────────────────────────────

function selectFields(intents, keywords) {
    const fields = new Set(["title", "company"]);

    if (intents.salary) {
        fields.add("salaryMin");
        fields.add("salaryMax");
        fields.add("currency");
        fields.add("salaryRecurrence");
    }

    if (intents.remote || intents.onsite) {
        fields.add("remote");
        fields.add("location");
    }

    if (intents.junior || intents.senior || intents.experience) {
        fields.add("experience");
    }

    if (intents.permanent || intents.freelance || intents.internship) {
        fields.add("contract");
    }

    if (keywords.length > 0 || intents.skills || intents.backend || intents.frontend || intents.fullstack) {
        fields.add("skills");
        fields.add("profession");
    }

    if (intents.location) {
        fields.add("location");
    }

    if (intents.company) {
        fields.add("companyType");
        fields.add("description");
    }


    const hasSpecificIntent = Object.values(intents).some(Boolean);
    if (!hasSpecificIntent) {
        ["salaryMin", "salaryMax", "currency", "remote", "location",
            "contract", "experience", "skills", "description", "profession"].forEach(f => fields.add(f));
    }

    return [...fields];
}

// ─────────────────────────────────────────────────────────────
// 4. FILTRAGE DES LIGNES
// ─────────────────────────────────────────────────────────────

function jobPassesFilter(job, keywords, intents) {
    const corpus = [
        job.title,
        job.descriptionPreview,
        ...(job.formattedPlaces || []),
        ...(job.skillsList || []).map((s) => s.name),
        job.profession?.langContent?.en?.name,
        job.profession?.langContent?.fr?.name,
        job.profession?.algoliaKeyword,
    ]
        .filter(Boolean)
        .join(" ")
        .toLowerCase();

    // Filtre par type de contrat
    if (intents.permanent && !job.contractTypes?.includes("permanent")) return false;
    if (intents.freelance && !job.contractTypes?.includes("freelance")) return false;
    if (intents.internship && !job.contractTypes?.includes("internship")) return false;

    // Filtre remote / onsite
    const remoteFreq = job.details?.remotePolicy?.frequency;
    if (intents.remote && remoteFreq === "no") return false;
    if (intents.onsite && remoteFreq === "full") return false;

    // Filtre expérience
    const exp = Number(job.details?.requiredExperience) || 0;
    if (intents.junior && exp > 2) return false;
    if (intents.senior && exp < 3) return false;

    // Filtre par mots-clés techniques uniquement (pas les mots génériques)
    if (keywords.length > 0) {
        const hasMatch = keywords.some((kw) => corpus.includes(kw));
        if (!hasMatch) return false;
    }

    // Si l'utilisateur cherche un salaire, on garde uniquement les offres avec salaire renseigné
    if (intents.salary) {
        const salMax = job.details?.salary?.max ?? 0;
        const salMin = job.details?.salary?.min ?? 0;
        if (!salMax && !salMin) return false;
    }

    // Uniquement les offres publiées
    if (job.status && job.status !== "JOB_PUBLISHED") return false;

    return true;
}

// ─────────────────────────────────────────────────────────────
// 5. SCORING
// ─────────────────────────────────────────────────────────────

function scoreJob(job, keywords, intents) {
    let score = 0;

    score += (job.ranking || 0) * 0.5;

    const titleLower = (job.title || "").toLowerCase();
    for (const kw of keywords) {
        if (titleLower.includes(kw)) score += 30;
    }

    const skills = (job.skillsList || []).map((s) => s.name.toLowerCase());
    for (const kw of keywords) {
        if (skills.some((s) => s.includes(kw))) score += 10;
    }

    const salMax = job.details?.salary?.max ?? 0;
    const salMin = job.details?.salary?.min ?? 0;

    if (intents.salary && salMax > 0) {
        const recurrence = job.details?.salary?.recurrence ?? "year";
        let salMaxAnnual = salMax;
        if (recurrence === "year") salMaxAnnual = salMax * 1000;
        if (recurrence === "day") salMaxAnnual = salMax * 220;
        if (recurrence === "month") salMaxAnnual = salMax * 12 * 1000;
        if (recurrence === "hour") salMaxAnnual = salMax * 1600;
        score += Math.min((salMaxAnnual / 200000) * 200, 200);
    }
    if (salMax > 0 || salMin > 0) score += 5;

    const remoteFreq = job.details?.remotePolicy?.frequency;
    if (intents.remote && remoteFreq && remoteFreq !== "no") score += 20;

    const ageMs = Date.now() - (job.publishDate / 1000 || 0);
    const ageDays = ageMs / (1000 * 60 * 60 * 24);
    if (ageDays < 7) score += 15;
    else if (ageDays < 30) score += 8;
    else if (ageDays < 90) score += 3;

    score += Math.min((job.analytics?.visitsCount || 0) * 0.01, 10);

    return score;
}

// ─────────────────────────────────────────────────────────────
// 6. NORMALISATION — seulement les champs sélectionnés
// ─────────────────────────────────────────────────────────────

function normalizeJob(job, fields) {
    const salary = job.details?.salary;
    const fieldSet = new Set(fields);
    const result = {};

    result.title = job.title;
    result.company = job.smallCompany?.companyName ?? "N/A";

    if (fieldSet.has("companyType")) result.companyType = job.smallCompany?.companyTypeExplicit ?? null;
    if (fieldSet.has("location")) result.location = (job.formattedPlaces || []).join(", ") || "N/A";
    if (fieldSet.has("contract")) result.contract = (job.contractTypes || []).join(", ");
    if (fieldSet.has("remote")) result.remote = job.details?.remotePolicy?.frequency ?? "unknown";
    if (fieldSet.has("experience")) result.experience = job.details?.requiredExperience ?? 0;
    if (fieldSet.has("skills")) result.skills = (job.skillsList || []).slice(0, 8).map((s) => s.name);
    if (fieldSet.has("profession")) result.profession = job.profession?.langContent?.fr?.displayName
        ?? job.profession?.langContent?.en?.displayName
        ?? null;
    if (fieldSet.has("salaryMin")) result.salaryMin = salary?.min ?? null;
    if (fieldSet.has("salaryMax")) result.salaryMax = salary?.max ?? null;
    if (fieldSet.has("currency")) result.currency = salary?.currency ?? "€";
    if (fieldSet.has("salaryRecurrence")) result.salaryRecurrence = salary?.recurrence ?? null;
    if (fieldSet.has("description")) result.description = job.descriptionPreview?.slice(0, 300) ?? "";

    return result;
}

// ─────────────────────────────────────────────────────────────
// 7. PIPELINE PRINCIPAL
// ─────────────────────────────────────────────────────────────

function filterJobs(allJobs, userPrompt, { limit = 5, preFilterMax = 2000 } = {}) {
    const intents = detectIntent(userPrompt);
    const keywords = extractKeywords(userPrompt);
    const fields = selectFields(intents, keywords);

    // Passe 1 : filtrage rapide
    const filtered = [];
    for (const job of allJobs) {
        if (jobPassesFilter(job, keywords, intents)) {
            filtered.push(job);
            if (filtered.length >= preFilterMax) break;
        }
    }

    // Passe 2 : scoring + tri
    const scored = filtered
        .map((job) => ({ job, score: scoreJob(job, keywords, intents) }))
        .sort((a, b) => b.score - a.score)
        .slice(0, limit);

    // Passe 3 : normalisation avec seulement les champs utiles
    const jobs = scored.map(({ job }) => normalizeJob(job, fields));

    return { jobs, intents, keywords, fields };
}

// ─────────────────────────────────────────────────────────────
// 8. BUILDER DU SYSTEM PROMPT
// ─────────────────────────────────────────────────────────────

const REMOTE_LABELS = {
    hybrid: "Hybride",
    fullTime: "100% remote",
    no: "Présentiel",
    unknown: "Non précisé",
};

function buildSystemPrompt(jobs, intents, keywords, fields) {
    const fieldSet = new Set(fields || []);

    const jobList = jobs.map((j, i) => {
        const lines = [
            `[Offre ${i + 1}]`,
            `Titre      : ${j.title}`,
            `Entreprise : ${j.company}${j.companyType ? ` (${j.companyType})` : ""}`,
        ];

        if (fieldSet.has("location")) lines.push(`Lieu       : ${j.location}`);
        if (fieldSet.has("contract")) lines.push(`Contrat    : ${j.contract}`);
        if (fieldSet.has("remote")) lines.push(`Remote     : ${REMOTE_LABELS[j.remote] ?? j.remote}`);
        if (fieldSet.has("experience")) lines.push(`Expérience : ${j.experience} an(s) requis`);
        if (fieldSet.has("salaryMin") || fieldSet.has("salaryMax")) {
            const formatSalary = (min, max, currency, rec) => {
                if (!max && !min) return "Non renseigné";
                if (rec === "year") return `${min ?? "?"}k – ${max ?? "?"}k€ / an`;
                if (rec === "day") return `${min ?? "?"} – ${max ?? "?"}€ / jour`;
                if (rec === "month") return `${min ?? "?"}k – ${max ?? "?"}k€ / mois`;
                return `${min ?? "?"} – ${max ?? "?"} ${currency ?? "€"}`;
            };
            lines.push(`Salaire    : ${formatSalary(j.salaryMin, j.salaryMax, j.currency, j.salaryRecurrence)}`);
        }
        if (fieldSet.has("skills")) lines.push(`Skills     : ${(j.skills || []).join(", ")}`);
        if (fieldSet.has("profession")) lines.push(`Métier     : ${j.profession ?? "N/A"}`);
        if (fieldSet.has("description")) lines.push(`Desc       : ${j.description}`);

        return lines.join("\n");
    }).join("\n\n");

    const focusLines = [];
    if (intents.salary) focusLines.push("- L'utilisateur cherche le meilleur salaire — classe par salaire décroissant");
    if (intents.remote) focusLines.push("- L'utilisateur veut du remote/télétravail");
    if (intents.onsite) focusLines.push("- L'utilisateur veut du présentiel");
    if (intents.junior) focusLines.push("- L'utilisateur est junior (peu d'expérience)");
    if (intents.senior) focusLines.push("- L'utilisateur est senior");
    if (keywords.length) focusLines.push(`- Technologies recherchées : ${keywords.join(", ")}`);

    return `Tu es un assistant RH expert en recrutement tech.

CONTEXTE DE LA RECHERCHE :
${focusLines.length ? focusLines.join("\n") : "- Recherche générale"}

RÈGLES :
- Ne jamais inventer d'informations non présentes dans les offres
- Comparer les offres sur les critères pertinents à la demande
- Recommander clairement la meilleure offre et expliquer pourquoi en 2-3 phrases
- Si une info manque (salaire "?"), le signaler sans spéculer
- Sois concis (max 100 mots)
- Réponds en français

OFFRES PRÉSÉLECTIONNÉES (${jobs.length}) :
${jobList}`.trim();
}

// ─────────────────────────────────────────────────────────────
// EXPORTS
// ─────────────────────────────────────────────────────────────

module.exports = { filterJobs, buildSystemPrompt, detectIntent, extractKeywords, selectFields };
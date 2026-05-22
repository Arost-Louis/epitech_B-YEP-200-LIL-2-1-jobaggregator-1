const request = require("supertest");
const express = require("express");
const jwt = require("jsonwebtoken");

jest.mock("../../db.js", () => ({
    db: {
        query: jest.fn(),
        escape: jest.fn((val) => `'${val}'`),
    },
}));

const { db } = require("../../db.js");

jest.mock("../../middleware/auth.js", () => ({
    auth: (req, res, next) => {
        req.user = { id: 1, email: "test@epitech.eu" };
        next();
    },
    internalAuth: (req, res, next) => {
        const key = req.headers["x-internal-key"];
        if (!key || key !== "test-internal-key") {
            return res.status(403).json({ error: "Accès refusé" });
        }
        next();
    },
    adminAuth: (req, res, next) => next(),
    optionalAuth: (req, res, next) => next(),
}));

jest.mock("../../routes/admin.js", () => {
    const express = require("express");
    return express.Router();
});
jest.mock("../../import_jobs.js", () => ({}));
jest.mock("../../textUtils.js",   () => ({}));
jest.mock("franc-min",            () => ({ franc: () => "fra" }));
jest.mock("../../routes/facets.js", () => {
    const express = require("express");
    return express.Router();
});

const jobsRouter = require("../../routes/job.js");

const app = express();
app.use(express.json());
app.use("/jobs", jobsRouter);

// ══════════════════════════════════════════════════════════════
//  GET /jobs  — liste paginée
// ══════════════════════════════════════════════════════════════
describe("GET /jobs", () => {
    beforeEach(() => jest.clearAllMocks());

    test("200 — retourne les offres avec pagination", async () => {
        db.query
            .mockResolvedValueOnce([[{ total: 2 }]])
            .mockResolvedValueOnce([[
                { id: 1, title: "Développeur JS", contractTypes: "permanent" },
                { id: 2, title: "Data Engineer",  contractTypes: "internship" },
            ]]);

        const res = await request(app).get("/jobs?page=1&limit=10");

        expect(res.status).toBe(200);
        expect(res.body).toHaveProperty("data");
        expect(res.body.data).toHaveLength(2);
        expect(res.body).toMatchObject({ total: 2, page: 1, limit: 10 });
    });

    test("200 — retourne un tableau vide s'il n'y a aucune offre", async () => {
        db.query
            .mockResolvedValueOnce([[{ total: 0 }]])
            .mockResolvedValueOnce([[]])

        const res = await request(app).get("/jobs");

        expect(res.status).toBe(200);
        expect(res.body.data).toHaveLength(0);
        expect(res.body.total).toBe(0);
    });

    test("200 — filtre par search (titre)", async () => {
        db.query
            .mockResolvedValueOnce([[{ total: 1 }]])
            .mockResolvedValueOnce([[{ id: 1, title: "Développeur React" }]]);

        const res = await request(app).get("/jobs?search=React");

        expect(res.status).toBe(200);
        expect(res.body.data[0].title).toBe("Développeur React");
        const callArgs = db.query.mock.calls[0][1];
        expect(callArgs).toContain("%React%");
    });

    test("200 — filtre contractTypes CDI → permanent", async () => {
        db.query
            .mockResolvedValueOnce([[{ total: 1 }]])
            .mockResolvedValueOnce([[{ id: 3, contractTypes: "permanent" }]]);

        const res = await request(app).get("/jobs?contractTypes=CDI");

        expect(res.status).toBe(200);
        const countCallParams = db.query.mock.calls[0][1];
        expect(countCallParams).toContain("permanent");
    });

    test("200 — page et limit sont bornés (limit max = 100)", async () => {
        db.query
            .mockResolvedValueOnce([[{ total: 5 }]])
            .mockResolvedValueOnce([[]])

        const res = await request(app).get("/jobs?page=0&limit=9999");

        expect(res.status).toBe(200);
        expect(res.body.limit).toBe(100);
        expect(res.body.page).toBe(1);
    });

    test("500 — erreur base de données", async () => {
        db.query.mockRejectedValueOnce(new Error("DB crash"));

        const res = await request(app).get("/jobs");

        expect(res.status).toBe(500);
        expect(res.body).toHaveProperty("error", "Erreur serveur");
    });
});

// ══════════════════════════════════════════════════════════════
//  GET /jobs/favorites
// ══════════════════════════════════════════════════════════════
describe("GET /jobs/favorites", () => {
    beforeEach(() => jest.clearAllMocks());

    test("200 — retourne les favoris de l'utilisateur connecté", async () => {
        db.query.mockResolvedValueOnce([[
            { id: 10, title: "Stage DevOps" },
            { id: 11, title: "Alternance React" },
        ]]);

        const res = await request(app).get("/jobs/favorites");

        expect(res.status).toBe(200);
        expect(res.body).toHaveLength(2);
    });

    test("200 — retourne un tableau vide si aucun favori", async () => {
        db.query.mockResolvedValueOnce([[]]);

        const res = await request(app).get("/jobs/favorites");

        expect(res.status).toBe(200);
        expect(res.body).toHaveLength(0);
    });

    test("500 — erreur base de données", async () => {
        db.query.mockRejectedValueOnce(new Error("DB crash"));

        const res = await request(app).get("/jobs/favorites");

        expect(res.status).toBe(500);
        expect(res.body).toHaveProperty("error");
    });
});

// ══════════════════════════════════════════════════════════════
//  GET /jobs/:id
// ══════════════════════════════════════════════════════════════
describe("GET /jobs/:id", () => {
    beforeEach(() => jest.clearAllMocks());

    test("200 — retourne l'offre correspondante", async () => {
        db.query.mockResolvedValueOnce([[{
            id: 42,
            title: "Développeur Node.js",
            contractTypes: "permanent",
            companyName: "Acme",
        }]]);

        const res = await request(app).get("/jobs/42");

        expect(res.status).toBe(200);
        expect(res.body).toHaveProperty("id", 42);
        expect(res.body).toHaveProperty("title", "Développeur Node.js");
    });

    test("404 — offre inexistante", async () => {
        db.query.mockResolvedValueOnce([[]]);

        const res = await request(app).get("/jobs/9999");

        expect(res.status).toBe(404);
        expect(res.body).toHaveProperty("error", "Offre introuvable");
    });

    test("500 — erreur base de données", async () => {
        db.query.mockRejectedValueOnce(new Error("DB crash"));

        const res = await request(app).get("/jobs/1");

        expect(res.status).toBe(500);
    });
});

// ══════════════════════════════════════════════════════════════
//  GET /jobs/internal/:id  (internalAuth)
// ══════════════════════════════════════════════════════════════
describe("GET /jobs/internal/:id", () => {
    beforeEach(() => jest.clearAllMocks());

    test("403 — clé interne absente", async () => {
        const res = await request(app).get("/jobs/internal/1");
        expect(res.status).toBe(403);
    });

    test("403 — mauvaise clé interne", async () => {
        const res = await request(app)
            .get("/jobs/internal/1")
            .set("x-internal-key", "mauvaise-cle");
        expect(res.status).toBe(403);
    });

    test("200 — bonne clé, offre trouvée", async () => {
        db.query.mockResolvedValueOnce([[{ id: 1, title: "Job interne" }]]);

        const res = await request(app)
            .get("/jobs/internal/1")
            .set("x-internal-key", "test-internal-key");

        expect(res.status).toBe(200);
        expect(res.body).toHaveProperty("id", 1);
    });

    test("404 — bonne clé, offre inexistante", async () => {
        db.query.mockResolvedValueOnce([[]]);

        const res = await request(app)
            .get("/jobs/internal/9999")
            .set("x-internal-key", "test-internal-key");

        expect(res.status).toBe(404);
    });
});

// ══════════════════════════════════════════════════════════════
//  POST /jobs/:id/favorite
// ══════════════════════════════════════════════════════════════
describe("POST /jobs/:id/favorite", () => {
    beforeEach(() => jest.clearAllMocks());

    test("201 — ajout aux favoris réussi", async () => {
        db.query
            .mockResolvedValueOnce([[{ id: 5 }]])
            .mockResolvedValueOnce([[]])
            .mockResolvedValueOnce([{ affectedRows: 1 }]);

        const res = await request(app).post("/jobs/5/favorite");

        expect(res.status).toBe(201);
        expect(res.body).toHaveProperty("success", true);
    });

    test("404 — offre inexistante", async () => {
        db.query.mockResolvedValueOnce([[]]);

        const res = await request(app).post("/jobs/9999/favorite");

        expect(res.status).toBe(404);
    });

    test("409 — déjà en favoris", async () => {
        db.query
            .mockResolvedValueOnce([[{ id: 5 }]])
            .mockResolvedValueOnce([[{ job_offer_id: 5 }]]);

        const res = await request(app).post("/jobs/5/favorite");

        expect(res.status).toBe(409);
        expect(res.body).toHaveProperty("error", "Offre déjà en favoris");
    });
});

// ══════════════════════════════════════════════════════════════
//  DELETE /jobs/:id/favorite
// ══════════════════════════════════════════════════════════════
describe("DELETE /jobs/:id/favorite", () => {
    beforeEach(() => jest.clearAllMocks());

    test("200 — suppression réussie", async () => {
        db.query.mockResolvedValueOnce([{ affectedRows: 1 }]);

        const res = await request(app).delete("/jobs/5/favorite");

        expect(res.status).toBe(200);
        expect(res.body).toHaveProperty("success", true);
    });

    test("404 — favori inexistant", async () => {
        db.query.mockResolvedValueOnce([{ affectedRows: 0 }]);

        const res = await request(app).delete("/jobs/9999/favorite");

        expect(res.status).toBe(404);
        expect(res.body).toHaveProperty("error", "Favori introuvable");
    });
});

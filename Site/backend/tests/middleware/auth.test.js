jest.mock("franc-min", () => ({
    franc: () => "fra"
}));

jest.mock("trigram-utils", () => ({}));

const jwt = require("jsonwebtoken");

process.env.JWT_SECRET = "test-secret";
process.env.INTERNAL_API_KEY = "test-internal-key";

jest.mock("../../db.js", () => ({
    db: { query: jest.fn() },
}));

const { db } = require("../../db.js");
const { auth, adminAuth, internalAuth } = require("../../middleware/auth.js");
const { processField } = require("../../textUtils.js");

const makeRes = () => {
    const res = {};
    res.status = jest.fn().mockReturnValue(res);
    res.json   = jest.fn().mockReturnValue(res);
    return res;
};

const validToken = (payload = { id: 1, email: "test@epitech.eu" }) =>
    jwt.sign(payload, process.env.JWT_SECRET, { expiresIn: "1h" });

describe("middleware auth()", () => {
    beforeEach(() => jest.clearAllMocks());

    test("401 — aucun token dans les headers", async () => {
        const req  = { headers: {} };
        const res  = makeRes();
        const next = jest.fn();

        await auth(req, res, next);

        expect(res.status).toHaveBeenCalledWith(401);
        expect(res.json).toHaveBeenCalledWith({ error: "Access denied" });
        expect(next).not.toHaveBeenCalled();
    });

    test("400 — token invalide (signature incorrecte)", async () => {
        const req  = { headers: { authorization: "Bearer token.faux.invalide" } };
        const res  = makeRes();
        const next = jest.fn();

        await auth(req, res, next);

        expect(res.status).toHaveBeenCalledWith(400);
        expect(res.json).toHaveBeenCalledWith({ error: "Invalid token" });
        expect(next).not.toHaveBeenCalled();
    });

    test("401 — token présent dans la blacklist (session expirée)", async () => {
        const token = validToken();
        db.query.mockResolvedValueOnce([[{ token }]]);

        const req  = { headers: { authorization: `Bearer ${token}` } };
        const res  = makeRes();
        const next = jest.fn();

        await auth(req, res, next);

        expect(res.status).toHaveBeenCalledWith(401);
        expect(res.json).toHaveBeenCalledWith({ error: "Session expirée" });
        expect(next).not.toHaveBeenCalled();
    });

    test("✓ token valide, non blacklisté → next() appelé", async () => {
        const token = validToken({ id: 42, email: "ok@epitech.eu" });
        db.query.mockResolvedValueOnce([[]]);

        const req  = { headers: { authorization: `Bearer ${token}` } };
        const res  = makeRes();
        const next = jest.fn();

        await auth(req, res, next);

        expect(next).toHaveBeenCalledTimes(1);
        expect(req.user).toMatchObject({ id: 42, email: "ok@epitech.eu" });
    });
});

describe("middleware adminAuth()", () => {
    beforeEach(() => jest.clearAllMocks());

    test("403 — utilisateur sans rôle admin", async () => {
        db.query.mockResolvedValueOnce([[]]);

        const req  = { user: { id: 1 } };
        const res  = makeRes();
        const next = jest.fn();

        await adminAuth(req, res, next);

        expect(res.status).toHaveBeenCalledWith(403);
        expect(res.json).toHaveBeenCalledWith({ error: "Accès refusé : admin requis" });
        expect(next).not.toHaveBeenCalled();
    });

    test("✓ utilisateur avec rôle admin → next() appelé", async () => {
        db.query.mockResolvedValueOnce([[{ role: "admin" }]]);

        const req  = { user: { id: 1 } };
        const res  = makeRes();
        const next = jest.fn();

        await adminAuth(req, res, next);

        expect(next).toHaveBeenCalledTimes(1);
    });

    test("500 — erreur base de données", async () => {
        db.query.mockRejectedValueOnce(new Error("DB crash"));

        const req  = { user: { id: 1 } };
        const res  = makeRes();
        const next = jest.fn();

        await adminAuth(req, res, next);

        expect(res.status).toHaveBeenCalledWith(500);
        expect(res.json).toHaveBeenCalledWith({ error: "Erreur serveur" });
    });
});

describe("middleware internalAuth()", () => {
    test("403 — aucune clé dans les headers", () => {
        const req  = { headers: {} };
        const res  = makeRes();
        const next = jest.fn();

        internalAuth(req, res, next);

        expect(res.status).toHaveBeenCalledWith(403);
        expect(res.json).toHaveBeenCalledWith({ error: "Accès refusé" });
        expect(next).not.toHaveBeenCalled();
    });

    test("403 — clé incorrecte", () => {
        const req  = { headers: { "x-internal-key": "mauvaise-cle" } };
        const res  = makeRes();
        const next = jest.fn();

        internalAuth(req, res, next);

        expect(res.status).toHaveBeenCalledWith(403);
        expect(next).not.toHaveBeenCalled();
    });

    test("✓ clé correcte → next() appelé", () => {
        const req  = { headers: { "x-internal-key": "test-internal-key" } };
        const res  = makeRes();
        const next = jest.fn();

        internalAuth(req, res, next);

        expect(next).toHaveBeenCalledTimes(1);
    });
});

describe("textUtils - processField", () => {
    test("trim les espaces", async () => {
        expect(await processField("  hello  ")).toBe("hello");
    });

    test("convertit number en string", async () => {
        expect(await processField(123)).toBe("123");
    });

    test("null et undefined", async () => {
        expect(await processField(null)).toBe("");
        expect(await processField(undefined)).toBe("");
    });

    test("string vide ou espaces", async () => {
        expect(await processField("")).toBe("");
        expect(await processField("   ")).toBe("");
    });
});
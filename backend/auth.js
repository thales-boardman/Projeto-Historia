import { createHash, randomBytes, randomUUID, scrypt as scryptCallback, timingSafeEqual } from "node:crypto";
import { mkdir, readFile, rename, writeFile } from "node:fs/promises";
import { dirname, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import { promisify } from "node:util";
import { Router } from "express";
import { Pool } from "pg";

const scrypt = promisify(scryptCallback);
const databasePath = resolve(dirname(fileURLToPath(import.meta.url)), "database", "accounts.json");
const sessionDurationMs = 30 * 24 * 60 * 60 * 1000;
const initialState = { users: [], sessions: [] };
const pool = process.env.DATABASE_URL
    ? new Pool({ connectionString: process.env.DATABASE_URL, max: 5 })
    : null;
let statePromise;
let writeQueue = Promise.resolve();

export async function initializeAuthStore() {
    if (!pool) {
        if (process.env.NODE_ENV === "production") {
            throw new Error("DATABASE_URL é obrigatório em produção.");
        }
        return;
    }

    await pool.query(`
        CREATE TABLE IF NOT EXISTS users (
            id UUID PRIMARY KEY,
            email VARCHAR(254) NOT NULL UNIQUE,
            salt CHAR(32) NOT NULL,
            password_hash CHAR(128) NOT NULL,
            created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
        );
        CREATE TABLE IF NOT EXISTS sessions (
            token_hash CHAR(64) PRIMARY KEY,
            user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
            expires_at TIMESTAMPTZ NOT NULL
        );
        CREATE INDEX IF NOT EXISTS sessions_user_id_idx ON sessions(user_id);
        CREATE TABLE IF NOT EXISTS user_favorites (
            user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
            story_id INTEGER NOT NULL,
            PRIMARY KEY (user_id, story_id)
        );
    `);
}

function hashToken(token) {
    return createHash("sha256").update(token).digest("hex");
}

async function loadState() {
    if (!statePromise) {
        statePromise = readFile(databasePath, "utf8")
            .then((contents) => JSON.parse(contents))
            .catch((error) => {
                if (error.code === "ENOENT") return initialState;
                throw error;
            });
    }

    return statePromise;
}

async function persistState(state) {
    await mkdir(dirname(databasePath), { recursive: true });
    const temporaryPath = `${databasePath}.${process.pid}.tmp`;
    await writeFile(temporaryPath, JSON.stringify(state, null, 2), { mode: 0o600 });
    await rename(temporaryPath, databasePath);
}

function readState(operation) {
    const result = writeQueue.then(async () => operation(await loadState()));
    writeQueue = result.catch(() => {});
    return result;
}

function updateState(operation) {
    const result = writeQueue.then(async () => {
        const current = await loadState();
        const next = JSON.parse(JSON.stringify(current));
        const value = await operation(next);
        await persistState(next);
        statePromise = Promise.resolve(next);
        return value;
    });
    writeQueue = result.catch(() => {});
    return result;
}

function publicUser(user) {
    return { id: user.id, email: user.email };
}

function sendError(response, error) {
    if (error.status) {
        return response.status(error.status).json({ error: error.message });
    }

    console.error("Não foi possível concluir a operação de autenticação.", error);
    return response.status(500).json({ error: "Ocorreu um erro interno. Tente novamente." });
}

function requireText(value, label) {
    if (typeof value !== "string" || !value) {
        const error = new Error(`${label} é obrigatório.`);
        error.status = 400;
        throw error;
    }
    return value;
}

function newSession(userId) {
    const token = randomBytes(32).toString("base64url");
    return {
        token,
        tokenHash: hashToken(token),
        userId,
        expiresAt: new Date(Date.now() + sessionDurationMs),
    };
}

async function createSession(userId) {
    const session = newSession(userId);
    if (pool) {
        await pool.query("DELETE FROM sessions WHERE expires_at <= NOW()");
        await pool.query(
            "INSERT INTO sessions (token_hash, user_id, expires_at) VALUES ($1, $2, $3)",
            [session.tokenHash, userId, session.expiresAt],
        );
    } else {
        await updateState((state) => {
            state.sessions = state.sessions.filter((item) => item.expiresAt > Date.now());
            state.sessions.push({
                tokenHash: session.tokenHash,
                userId,
                expiresAt: session.expiresAt.getTime(),
            });
        });
    }
    return session.token;
}

async function registerAccount(email, password) {
    const salt = randomBytes(16).toString("hex");
    const passwordHash = (await scrypt(password, salt, 64)).toString("hex");
    const user = { id: randomUUID(), email, favorites: [] };

    if (!pool) {
        const savedUser = await updateState((state) => {
            if (state.users.some((item) => item.email === email)) {
                const error = new Error("Já existe uma conta com este e-mail.");
                error.status = 409;
                throw error;
            }
            state.users.push({ ...user, salt, passwordHash });
            return user;
        });
        return {
            token: await createSession(savedUser.id),
            user: publicUser(savedUser),
            favorites: savedUser.favorites,
        };
    }

    const session = newSession(user.id);
    const client = await pool.connect();
    try {
        await client.query("BEGIN");
        await client.query(
            "INSERT INTO users (id, email, salt, password_hash) VALUES ($1, $2, $3, $4)",
            [user.id, email, salt, passwordHash],
        );
        await client.query("DELETE FROM sessions WHERE expires_at <= NOW()");
        await client.query(
            "INSERT INTO sessions (token_hash, user_id, expires_at) VALUES ($1, $2, $3)",
            [session.tokenHash, user.id, session.expiresAt],
        );
        await client.query("COMMIT");
    } catch (error) {
        await client.query("ROLLBACK");
        if (error.code === "23505") {
            error.status = 409;
            error.message = "Já existe uma conta com este e-mail.";
        }
        throw error;
    } finally {
        client.release();
    }

    return { token: session.token, user: publicUser(user), favorites: [] };
}

async function loginAccount(email, password) {
    const user = pool
        ? (await pool.query(
            "SELECT id, email, salt, password_hash FROM users WHERE email = $1",
            [email],
        )).rows[0]
        : await readState((state) => state.users.find((item) => item.email === email));
    if (!user) return null;

    const attemptedHash = await scrypt(password, user.salt, 64);
    const savedHash = Buffer.from(pool ? user.password_hash : user.passwordHash, "hex");
    if (savedHash.length !== attemptedHash.length || !timingSafeEqual(savedHash, attemptedHash)) {
        return null;
    }

    let favorites;
    if (pool) {
        favorites = (await pool.query(
            "SELECT story_id FROM user_favorites WHERE user_id = $1 ORDER BY story_id",
            [user.id],
        )).rows.map((row) => row.story_id);
    } else {
        favorites = user.favorites;
    }

    return {
        token: await createSession(user.id),
        user: publicUser(user),
        favorites,
    };
}

async function getAuthenticatedUser(request) {
    const authorization = request.get("Authorization") || "";
    const match = authorization.match(/^Bearer ([A-Za-z0-9_-]+)$/);
    if (!match) return null;
    const tokenHash = hashToken(match[1]);

    if (pool) {
        const result = await pool.query(
            `SELECT u.id, u.email,
                COALESCE(
                    array_agg(f.story_id) FILTER (WHERE f.story_id IS NOT NULL),
                    ARRAY[]::INTEGER[]
                ) AS favorites
             FROM sessions s
             JOIN users u ON u.id = s.user_id
             LEFT JOIN user_favorites f ON f.user_id = u.id
             WHERE s.token_hash = $1 AND s.expires_at > NOW()
             GROUP BY u.id, u.email`,
            [tokenHash],
        );
        return result.rows[0] || null;
    }

    return readState((state) => {
        const session = state.sessions.find((item) => item.tokenHash === tokenHash);
        if (!session || session.expiresAt <= Date.now()) return null;
        return state.users.find((user) => user.id === session.userId) || null;
    });
}

async function saveFavorites(userId, favorites) {
    if (!pool) {
        return updateState((state) => {
            const user = state.users.find((item) => item.id === userId);
            if (!user) {
                const error = new Error("Conta não encontrada.");
                error.status = 401;
                throw error;
            }
            user.favorites = favorites;
            return user.favorites;
        });
    }

    const client = await pool.connect();
    try {
        await client.query("BEGIN");
        await client.query("DELETE FROM user_favorites WHERE user_id = $1", [userId]);
        if (favorites.length > 0) {
            await client.query(
                `INSERT INTO user_favorites (user_id, story_id)
                 SELECT $1, ids.story_id FROM UNNEST($2::INTEGER[]) AS ids(story_id)`,
                [userId, favorites],
            );
        }
        await client.query("COMMIT");
        return favorites;
    } catch (error) {
        await client.query("ROLLBACK");
        throw error;
    } finally {
        client.release();
    }
}

async function revokeSession(tokenHash) {
    if (pool) {
        await pool.query("DELETE FROM sessions WHERE token_hash = $1", [tokenHash]);
        return;
    }

    await updateState((state) => {
        state.sessions = state.sessions.filter((session) => session.tokenHash !== tokenHash);
    });
}

export function createAuthRouter({ getHistorias }) {
    const router = Router();

    router.post("/register", async (request, response) => {
        try {
            const email = requireText(request.body?.email, "E-mail").trim().toLowerCase();
            const password = requireText(request.body?.password, "Senha");
            if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email) || email.length > 254) {
                return response.status(400).json({ error: "Informe um e-mail válido." });
            }
            if (password.length < 8 || password.length > 128) {
                return response.status(400).json({ error: "A senha deve ter entre 8 e 128 caracteres." });
            }

            const account = await registerAccount(email, password);
            return response.status(201).json(account);
        } catch (error) {
            return sendError(response, error);
        }
    });

    router.post("/login", async (request, response) => {
        try {
            const email = requireText(request.body?.email, "E-mail").trim().toLowerCase();
            const password = requireText(request.body?.password, "Senha");
            const account = await loginAccount(email, password);
            if (!account) {
                return response.status(401).json({ error: "E-mail ou senha incorretos." });
            }
            return response.json(account);
        } catch (error) {
            return sendError(response, error);
        }
    });

    router.get("/me", async (request, response) => {
        try {
            const user = await getAuthenticatedUser(request);
            if (!user) return response.status(401).json({ error: "Sua sessão expirou. Entre novamente." });
            return response.json({ user: publicUser(user), favorites: user.favorites });
        } catch (error) {
            return sendError(response, error);
        }
    });

    router.put("/favorites", async (request, response) => {
        try {
            const user = await getAuthenticatedUser(request);
            if (!user) return response.status(401).json({ error: "Sua sessão expirou. Entre novamente." });
            if (!Array.isArray(request.body?.favorites)) {
                return response.status(400).json({ error: "Envie uma lista de favoritos válida." });
            }

            const historias = await getHistorias();
            const validIds = new Set(historias.map((historia) => historia.id));
            const favorites = [...new Set(request.body.favorites)];
            if (favorites.some((id) => !Number.isInteger(id) || !validIds.has(id))) {
                return response.status(400).json({ error: "A lista contém uma história inválida." });
            }

            const savedFavorites = await saveFavorites(user.id, favorites);
            return response.json({ favorites: savedFavorites });
        } catch (error) {
            return sendError(response, error);
        }
    });

    router.delete("/session", async (request, response) => {
        try {
            const authorization = request.get("Authorization") || "";
            const match = authorization.match(/^Bearer ([A-Za-z0-9_-]+)$/);
            if (match) await revokeSession(hashToken(match[1]));
            return response.sendStatus(204);
        } catch (error) {
            return sendError(response, error);
        }
    });

    return router;
}

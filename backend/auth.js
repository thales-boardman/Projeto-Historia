import { createHash, randomBytes, randomUUID, scrypt as scryptCallback, timingSafeEqual } from "node:crypto";
import { mkdir, readFile, rename, writeFile } from "node:fs/promises";
import { dirname, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import { promisify } from "node:util";
import { Router } from "express";

const scrypt = promisify(scryptCallback);
const databasePath = resolve(dirname(fileURLToPath(import.meta.url)), "database", "accounts.json");
const sessionDurationMs = 30 * 24 * 60 * 60 * 1000;
const initialState = { users: [], sessions: [] };
let statePromise;
let writeQueue = Promise.resolve();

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

async function createSession(userId) {
    const token = randomBytes(32).toString("base64url");
    const session = {
        tokenHash: hashToken(token),
        userId,
        expiresAt: Date.now() + sessionDurationMs,
    };

    await updateState((state) => {
        state.sessions = state.sessions.filter((item) => item.expiresAt > Date.now());
        state.sessions.push(session);
    });

    return token;
}

async function getAuthenticatedUser(request) {
    const authorization = request.get("Authorization") || "";
    const match = authorization.match(/^Bearer ([A-Za-z0-9_-]+)$/);
    if (!match) return null;

    return readState((state) => {
        const session = state.sessions.find((item) => item.tokenHash === hashToken(match[1]));
        if (!session || session.expiresAt <= Date.now()) return null;
        return state.users.find((user) => user.id === session.userId) || null;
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

            const user = await updateState(async (state) => {
                if (state.users.some((item) => item.email === email)) {
                    const error = new Error("Já existe uma conta com este e-mail.");
                    error.status = 409;
                    throw error;
                }

                const salt = randomBytes(16).toString("hex");
                const passwordHash = await scrypt(password, salt, 64);
                const newUser = {
                    id: randomUUID(),
                    email,
                    salt,
                    passwordHash: passwordHash.toString("hex"),
                    favorites: [],
                };
                state.users.push(newUser);
                return newUser;
            });
            const token = await createSession(user.id);
            return response.status(201).json({ token, user: publicUser(user), favorites: user.favorites });
        } catch (error) {
            return sendError(response, error);
        }
    });

    router.post("/login", async (request, response) => {
        try {
            const email = requireText(request.body?.email, "E-mail").trim().toLowerCase();
            const password = requireText(request.body?.password, "Senha");
            const user = await readState(async (state) => {
                const found = state.users.find((item) => item.email === email);
                if (!found) return null;
                const attemptedHash = await scrypt(password, found.salt, 64);
                const savedHash = Buffer.from(found.passwordHash, "hex");
                return savedHash.length === attemptedHash.length
                    && timingSafeEqual(savedHash, attemptedHash)
                    ? found
                    : null;
            });

            if (!user) {
                return response.status(401).json({ error: "E-mail ou senha incorretos." });
            }

            const token = await createSession(user.id);
            return response.json({ token, user: publicUser(user), favorites: user.favorites });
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

            const savedFavorites = await updateState((state) => {
                const account = state.users.find((item) => item.id === user.id);
                if (!account) {
                    const error = new Error("Conta não encontrada.");
                    error.status = 401;
                    throw error;
                }
                account.favorites = favorites;
                return account.favorites;
            });
            return response.json({ favorites: savedFavorites });
        } catch (error) {
            return sendError(response, error);
        }
    });

    router.delete("/session", async (request, response) => {
        try {
            const authorization = request.get("Authorization") || "";
            const match = authorization.match(/^Bearer ([A-Za-z0-9_-]+)$/);
            if (match) {
                const tokenHash = hashToken(match[1]);
                await updateState((state) => {
                    state.sessions = state.sessions.filter((session) => session.tokenHash !== tokenHash);
                });
            }
            return response.sendStatus(204);
        } catch (error) {
            return sendError(response, error);
        }
    });

    return router;
}

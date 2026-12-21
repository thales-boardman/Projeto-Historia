import { existsSync } from "node:fs";
import { readFile } from "node:fs/promises";
import { dirname, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import express from "express";
import { createAuthRouter, initializeAuthStore } from "./auth.js";

const serverDirectory = dirname(fileURLToPath(import.meta.url));
const projectDirectory = resolve(serverDirectory, "..");
const dataDirectory = [
    resolve(projectDirectory, "src", "data"),
    resolve(projectDirectory, "frontend", "src", "data"),
].find((path) => existsSync(path));

if (!dataDirectory) {
    throw new Error("Não foi possível localizar src/data ou frontend/src/data.");
}

const app = express();
app.use(express.json({ limit: "10kb" }));
const allowedOrigins = process.env.CORS_ORIGIN
    ?.split(",")
    .map((origin) => origin.trim())
    .filter(Boolean);

app.use((request, response, next) => {
    const origin = request.get("Origin");
    if (!allowedOrigins?.length || allowedOrigins.includes("*")) {
        response.setHeader("Access-Control-Allow-Origin", "*");
    } else if (origin && allowedOrigins.includes(origin)) {
        response.setHeader("Access-Control-Allow-Origin", origin);
        response.setHeader("Vary", "Origin");
    }

    response.setHeader("Access-Control-Allow-Methods", "GET, POST, PUT, DELETE, OPTIONS");
    response.setHeader("Access-Control-Allow-Headers", "Content-Type, Authorization");

    if (request.method === "OPTIONS") {
        return response.sendStatus(204);
    }
    return next();
});

async function lerJson(nomeArquivo) {
    const conteudo = await readFile(resolve(dataDirectory, nomeArquivo), "utf8");
    return JSON.parse(conteudo);
}

function enviarArquivoJson(nomeArquivo) {
    return async (_request, response) => {
        try {
            response.json(await lerJson(nomeArquivo));
        } catch (error) {
            console.error(`Não foi possível ler ${nomeArquivo}.`, error);
            response.status(500).json({ error: "Não foi possível carregar os dados solicitados." });
        }
    };
}

app.get("/api/health", (_request, response) => {
    response.json({ status: "ok" });
});

app.get("/api/historias", enviarArquivoJson("historias.json"));
app.get("/api/citacoes", enviarArquivoJson("citacoes.json"));
app.use("/api/auth", createAuthRouter({
    getHistorias: () => lerJson("historias.json"),
}));

app.get("/api/historias/:id", async (request, response) => {
    const id = Number(request.params.id);
    if (!Number.isInteger(id) || id < 1) {
        return response.status(400).json({ error: "O identificador da história deve ser um inteiro positivo." });
    }

    try {
        const historias = await lerJson("historias.json");
        const historia = historias.find((item) => item.id === id);
        if (!historia) {
            return response.status(404).json({ error: "História não encontrada." });
        }
        return response.json(historia);
    } catch (error) {
        console.error("Não foi possível carregar a história solicitada.", error);
        return response.status(500).json({ error: "Não foi possível carregar os dados solicitados." });
    }
});

app.use((_request, response) => {
    response.status(404).json({ error: "Rota não encontrada." });
});

app.use((error, _request, response, _next) => {
    console.error("Erro inesperado na API.", error);
    response.status(500).json({ error: "Ocorreu um erro interno. Tente novamente." });
});

const port = Number(process.env.PORT) || 3001;
await initializeAuthStore();
app.listen(port, () => {
    console.log(`História Hoje API disponível em http://localhost:${port}`);
});

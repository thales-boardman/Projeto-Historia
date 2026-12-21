const API_BASE_URL = import.meta.env.VITE_API_URL?.trim().replace(/\/+$/, "") || "";
const API_ROOT = API_BASE_URL || "/api";

export const isApiConfigured = Boolean(API_BASE_URL);

async function getJson(path) {
    return requestJson(`${API_BASE_URL}${path}`);
}

async function requestJson(url, options) {
    const response = await fetch(url, options);
    if (!response.ok) {
        let message = `A API respondeu com o status ${response.status}.`;
        try {
            const body = await response.json();
            if (typeof body.error === "string") message = body.error;
        } catch (error) {
            if (!(error instanceof SyntaxError)) throw error;
        }
        const apiError = new Error(message);
        apiError.status = response.status;
        throw apiError;
    }

    if (response.status === 204) return null;
    return response.json();
}

function authRequest(path, options = {}, token) {
    if (import.meta.env.PROD && !API_BASE_URL) {
        return Promise.reject(new Error("O login desta publicação ainda não está conectado à API. Configure VITE_API_URL."));
    }

    return requestJson(`${API_ROOT}/auth${path}`, {
        ...options,
        headers: {
            ...(options.body ? { "Content-Type": "application/json" } : {}),
            ...(token ? { Authorization: `Bearer ${token}` } : {}),
            ...options.headers,
        },
    });
}

export function registrarConta(email, password) {
    return authRequest("/register", {
        method: "POST",
        body: JSON.stringify({ email, password }),
    });
}

export function entrarNaConta(email, password) {
    return authRequest("/login", {
        method: "POST",
        body: JSON.stringify({ email, password }),
    });
}

export function carregarSessao(token) {
    return authRequest("/me", {}, token);
}

export function salvarFavoritos(favorites, token) {
    return authRequest("/favorites", {
        method: "PUT",
        body: JSON.stringify({ favorites }),
    }, token);
}

export function sairDaConta(token) {
    return authRequest("/session", { method: "DELETE" }, token);
}

export async function carregarConteudo() {
    const [historias, citacoes] = await Promise.all([
        getJson("/historias"),
        getJson("/citacoes"),
    ]);

    if (!Array.isArray(historias) || historias.length === 0) {
        throw new Error("A API não retornou uma lista válida de histórias.");
    }
    if (!Array.isArray(citacoes) || citacoes.length === 0) {
        throw new Error("A API não retornou uma lista válida de citações.");
    }

    return { historias, citacoes };
}

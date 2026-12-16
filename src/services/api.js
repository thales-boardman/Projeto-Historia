const API_BASE_URL = import.meta.env.VITE_API_URL?.trim().replace(/\/+$/, "") || "";

export const isApiConfigured = Boolean(API_BASE_URL);

async function getJson(path) {
    const response = await fetch(`${API_BASE_URL}${path}`);
    if (!response.ok) {
        throw new Error(`A API respondeu com o status ${response.status}.`);
    }

    return response.json();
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

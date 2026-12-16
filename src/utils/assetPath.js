export function caminhoImagem(imagem) {
    return `${import.meta.env.BASE_URL}${imagem.replace(/^\/+/, "")}`;
}

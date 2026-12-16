export function caminhoImagem(imagem) {
    if (/^https?:\/\//i.test(imagem)) {
        return imagem;
    }

    return `${import.meta.env.BASE_URL}${imagem.replace(/^\/+/, "")}`;
}

import { caminhoImagem } from "../utils/assetPath";

function TextParagraphs({ text, className }) {
    return text.split(/\n\n+/).map((paragraph, index) => (
        <p className={className} key={`${className || "text"}-${index}`}>
            {paragraph}
        </p>
    ));
}

function HistoryCard({
    historia,
    indice,
    quantidade,
    favorita,
    alternarFavorito,
    aoSelecionar,
    historiaAleatoria,
}) {
    return (
        <article className="featured-card">
            <div className="featured-image-wrap">
                <img className="featured-image" src={caminhoImagem(historia.imagem)} alt={historia.imagemDescricao || historia.titulo} />
                {historia.imagemFonte ? (
                    <div className="image-caption image-credit">
                        <a href={historia.imagemFonte} target="_blank" rel="noreferrer">
                            Imagem: {historia.imagemCredito}
                        </a>
                        {historia.imagemLicenca && (
                            <a className="image-license" href={historia.imagemLicenca} target="_blank" rel="noreferrer">
                                Licença {historia.imagemLicencaNome}
                            </a>
                        )}
                    </div>
                ) : (
                    <span className="image-caption">ARQUIVO HISTÓRICO</span>
                )}
                <button
                    className={`favorite-button${favorita ? " is-favorite" : ""}`}
                    type="button"
                    onClick={alternarFavorito}
                    aria-label={favorita ? "Remover dos favoritos" : "Adicionar aos favoritos"}
                    aria-pressed={favorita}
                >
                    <span aria-hidden="true">{favorita ? "♥" : "♡"}</span>
                </button>
            </div>
            <div className="featured-content">
                <div className="story-meta">
                    <span className="meta-date">{historia.data}</span>
                    <span className="meta-separator" aria-hidden="true">·</span>
                    <span>{historia.categoria}</span>
                    <span className="meta-reading">{historia.tempoLeitura} de leitura</span>
                </div>
                <h3 className="story-title">{historia.titulo}</h3>
                <p className="story-subtitle">{historia.subtitulo}</p>
                <TextParagraphs text={historia.descricao} className="story-description" />
                <div className="context-grid">
                    <div className="context-block">
                        <span className="context-label">O CONTEXTO</span>
                        <TextParagraphs text={historia.contexto} />
                    </div>
                    <div className="context-block importance-block">
                        <span className="context-label">POR QUE IMPORTA</span>
                        <TextParagraphs text={historia.importancia} />
                    </div>
                </div>
                {historia.fontes?.length > 0 && (
                    <div className="story-sources">
                        <span className="context-label">FONTES E LEITURA COMPLEMENTAR</span>
                        <ul>
                            {historia.fontes.map((fonte) => (
                                <li key={fonte.url}>
                                    <a href={fonte.url} target="_blank" rel="noreferrer">
                                        {fonte.nome}
                                        <span aria-hidden="true"> ↗</span>
                                    </a>
                                </li>
                            ))}
                        </ul>
                    </div>
                )}
                <div className="story-controls">
                    <button
                        className="arrow-button"
                        type="button"
                        onClick={() => aoSelecionar((indice - 1 + quantidade) % quantidade)}
                        aria-label="Acontecimento anterior"
                    >
                        ←
                    </button>
                    <button className="random-button" type="button" onClick={historiaAleatoria}>
                        <span aria-hidden="true">✳</span> Surpreenda-me
                    </button>
                    <button
                        className="arrow-button"
                        type="button"
                        onClick={() => aoSelecionar((indice + 1) % quantidade)}
                        aria-label="Próximo acontecimento"
                    >
                        →
                    </button>
                </div>
            </div>
        </article>
    );
}

export default HistoryCard;
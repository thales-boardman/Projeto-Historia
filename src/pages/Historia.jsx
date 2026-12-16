import { caminhoImagem } from "../utils/assetPath";

function Historia({ historias, favoritos, alternarFavorito, abrirHistoria }) {
    return (
        <main className="collection-page">
            <div className="collection-intro">
                <p className="eyebrow"><span className="eyebrow-line" /> O ACERVO</p>
                <h1>Histórias que<br /><em>atravessam o tempo.</em></h1>
                <p className="intro-copy">Explore acontecimentos de diferentes épocas e descubra como o passado continua presente.</p>
                <span className="collection-total">{String(historias.length).padStart(2, "0")} ACONTECIMENTOS</span>
            </div>
            <div className="story-grid">
                {historias.map((historia, index) => (
                    <article className="story-tile" key={historia.id}>
                        <button className="tile-image-button" type="button" onClick={() => abrirHistoria(historia.id)} aria-label={`Ler ${historia.titulo}`}>
                            <img src={caminhoImagem(historia.imagem)} alt="" loading="lazy" />
                            <span className="tile-index">{String(index + 1).padStart(2, "0")}</span>
                        </button>
                        <div className="tile-copy">
                            {historia.imagemFonte && (
                                <div className="tile-image-credit">
                                    <a href={historia.imagemFonte} target="_blank" rel="noreferrer">
                                        Imagem: {historia.imagemCredito}
                                    </a>
                                    {historia.imagemLicenca && (
                                        <a href={historia.imagemLicenca} target="_blank" rel="noreferrer">
                                            · Licença {historia.imagemLicencaNome}
                                        </a>
                                    )}
                                </div>
                            )}
                            <p className="tile-meta">{historia.data}<span>·</span>{historia.categoria}</p>
                            <button className="tile-title" type="button" onClick={() => abrirHistoria(historia.id)}>{historia.titulo}</button>
                            <p className="tile-subtitle">{historia.subtitulo}</p>
                            <div className="tile-footer">
                                <span>{historia.tempoLeitura} de leitura</span>
                                <button
                                    className={`tile-favorite${favoritos.includes(historia.id) ? " is-favorite" : ""}`}
                                    type="button"
                                    onClick={() => alternarFavorito(historia.id)}
                                    aria-label={favoritos.includes(historia.id) ? `Remover ${historia.titulo} dos favoritos` : `Adicionar ${historia.titulo} aos favoritos`}
                                    aria-pressed={favoritos.includes(historia.id)}
                                >
                                    {favoritos.includes(historia.id) ? "♥" : "♡"}
                                </button>
                            </div>
                        </div>
                    </article>
                ))}
            </div>
        </main>
    );
}

export default Historia;
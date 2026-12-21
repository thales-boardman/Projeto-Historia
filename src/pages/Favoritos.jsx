import { caminhoImagem } from "../utils/assetPath";

function Favoritos({ historias, favoritos, alternarFavorito, abrirHistoria, usuario, abrirLogin }) {
    const historiasFavoritas = historias.filter((historia) => favoritos.includes(historia.id));

    return (
        <main className="collection-page">
            <div className="collection-intro">
                <p className="eyebrow"><span className="eyebrow-line" /> SUA COLEÇÃO PESSOAL</p>
                <h1>Momentos para<br /><em>guardar por perto.</em></h1>
                <p className="intro-copy">
                    {usuario
                        ? `Favoritos salvos na conta ${usuario.email}. Entre em qualquer dispositivo para encontrá-los.`
                        : "As histórias que você marcou como favoritas ficam reunidas aqui, neste dispositivo."}
                </p>
                <span className="collection-total">{String(historiasFavoritas.length).padStart(2, "0")} FAVORITOS</span>
                {!usuario && (
                    <button className="random-button favorites-login" type="button" onClick={abrirLogin}>
                        Entre ou crie uma conta para sincronizar seus favoritos
                    </button>
                )}
            </div>
            {historiasFavoritas.length > 0 ? (
                <div className="story-grid">
                    {historiasFavoritas.map((historia, index) => (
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
                                        className="tile-favorite is-favorite"
                                        type="button"
                                        onClick={() => alternarFavorito(historia.id)}
                                        aria-label={`Remover ${historia.titulo} dos favoritos`}
                                        aria-pressed="true"
                                    >
                                        ♥
                                    </button>
                                </div>
                            </div>
                        </article>
                    ))}
                </div>
            ) : (
                <section className="empty-favorites">
                    <span aria-hidden="true">♡</span>
                    <h2>Sua coleção começa com uma história.</h2>
                    <p>Toque no coração de um acontecimento para guardá-lo aqui.</p>
                </section>
            )}
        </main>
    );
}

export default Favoritos;

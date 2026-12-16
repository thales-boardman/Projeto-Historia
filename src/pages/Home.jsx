import HistoryCard from "../components/HistoryCard";

function Home({ historia, indice, quantidade, favorita, alternarFavorito, aoSelecionar }) {
    function historiaAleatoria() {
        if (quantidade < 2) return;

        const opcoes = Array.from({ length: quantidade }, (_, index) => index)
            .filter((index) => index !== indice);
        const novoIndice = opcoes[Math.floor(Math.random() * opcoes.length)];
        aoSelecionar(novoIndice);
    }

    return (
        <main className="page-main" id="inicio">
            <section className="intro" aria-labelledby="intro-title">
                <p className="eyebrow"><span className="eyebrow-line" /> UMA JANELA PARA O PASSADO</p>
                <h1 id="intro-title">Toda data guarda<br />uma <em>grande história.</em></h1>
                <p className="intro-copy">
                    Descubra os acontecimentos que moldaram o mundo — um momento de cada vez.
                </p>
            </section>
            <section aria-label="Acontecimento em destaque">
                <div className="section-heading">
                    <div>
                        <p className="section-kicker">LEITURA EM DESTAQUE</p>
                        <h2>Um momento que mudou tudo</h2>
                    </div>
                    <span className="story-counter">{String(indice + 1).padStart(2, "0")} <i>/</i> {String(quantidade).padStart(2, "0")}</span>
                </div>
                <HistoryCard
                    historia={historia}
                    indice={indice}
                    quantidade={quantidade}
                    favorita={favorita}
                    alternarFavorito={() => alternarFavorito(historia.id)}
                    aoSelecionar={aoSelecionar}
                    historiaAleatoria={historiaAleatoria}
                />
            </section>
            <section className="reading-note" aria-label="Sobre o projeto">
                <span className="reading-note-mark" aria-hidden="true">“</span>
                <p>O passado não está distante. Ele vive nas ideias, nos lugares e nas escolhas que ainda fazem parte do nosso presente.</p>
                <span className="reading-note-caption">HISTÓRIA HOJE · CURIOSIDADE PARA TODOS OS DIAS</span>
            </section>
        </main>
    );
}

export default Home;
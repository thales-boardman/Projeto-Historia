

function HistoryCard({
    historia,
    proximaHistoria,
    historiaAnterior,
    historiaAleatoria,
}) {


  console.log(historia.titulo);
    return (

        

<div className="container">

    <div className="imagem">

        <img src={historia.imagem} alt={historia.titulo} />

        <div className="info">

            <p>{historia.data}</p>
            <p>{historia.categoria}</p>
            <p>Leitura: {historia.tempoLeitura}</p>

        </div>

    </div>

    <div className="texto">

        <h1>{historia.titulo}</h1>

        <h3>{historia.subtitulo}</h3>

        <p>{historia.descricao}</p>

        <p>

           Mudar

        </p>

        <div className="caixa">

            <h2>Por que isso importa?</h2>

            <p>

                Mudar

            </p>

        </div>

        <div className="botoes">
        <button onClick={historiaAnterior}>
    Anterior
        </button>

        <button>❤ Favoritar</button>

        <button onClick={proximaHistoria}>
    Próximo
        </button>

        <button onClick={historiaAleatoria}>
    🎲 Aleatória
        </button>

        </div>

    </div>

</div>

    );

}

export default HistoryCard;
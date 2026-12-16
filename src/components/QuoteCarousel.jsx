import { useEffect, useState } from "react";
import citacoes from "../data/citacoes.json";

function QuoteCarousel() {
    const [indice, setIndice] = useState(0);
    const citacao = citacoes[indice];

    useEffect(() => {
        const intervalo = window.setInterval(() => {
            setIndice((atual) => (atual + 1) % citacoes.length);
        }, 9000);

        return () => window.clearInterval(intervalo);
    }, []);

    function proximaCitacao() {
        setIndice((atual) => (atual + 1) % citacoes.length);
    }

    return (
        <section className="reading-note" aria-label="Frases que marcaram a história">
            <span className="reading-note-mark" aria-hidden="true">“</span>
            <blockquote className="historic-quote" aria-live="polite" aria-atomic="true">
                <p key={citacao.texto}>{citacao.texto}</p>
            </blockquote>
            <div className="quote-attribution">
                <strong>{citacao.autor}</strong>
                <span>{citacao.data}</span>
            </div>
            <div className="quote-footer">
                <a href={citacao.fonte} target="_blank" rel="noreferrer">
                    {citacao.creditoFonte}
                </a>
                <button className="next-quote-button" type="button" onClick={proximaCitacao}>
                    Outra frase <span aria-hidden="true">→</span>
                </button>
            </div>
        </section>
    );
}

export default QuoteCarousel;

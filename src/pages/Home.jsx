import { useState } from "react";
import historias from "../data/historias.json";
import HistoryCard from "../components/HistoryCard";





function Home() {

    const [indice, setIndice] = useState(0);

function proximaHistoria() {
        if (indice === historias.length - 1) {
            setIndice(0);
        } else {
            setIndice(indice + 1);
        }
    }

function historiaAnterior() {
    

    if (indice === 0) {

       setIndice(historias.length - 1);

    } else {

        setIndice(indice - 1);

    }
}

function historiaAleatoria(){ 
    let novaHistoria = Math.floor(Math.random() * historias.length);

    console.log(novaHistoria);

    setIndice(novaHistoria);
}

    return (

        <main>

          <HistoryCard

    historia={historias[indice]}

    proximaHistoria={proximaHistoria}

    historiaAnterior={historiaAnterior}

    historiaAleatoria={historiaAleatoria}

/>

        </main>

    );

}

export default Home;
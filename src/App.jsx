import { useEffect, useState } from "react";
import Navbar from "./components/Navbar";
import Footer from "./components/Footer";
import historias from "./data/historias.json";
import Home from "./pages/Home";
import Historia from "./pages/Historia";
import Favoritos from "./pages/Favoritos";
import "./App.css";

const STORAGE_KEY = "historia-hoje-favoritos";
const TEXT_SIZE_KEY = "historia-hoje-tamanho-texto";
const TEXT_SIZES = ["small", "medium", "large", "extra-large"];

function App() {
    const [pagina, setPagina] = useState("inicio");
    const [indice, setIndice] = useState(0);
    const [tamanhoTexto, setTamanhoTexto] = useState(() => {
        try {
            const salvo = window.localStorage.getItem(TEXT_SIZE_KEY);
            return TEXT_SIZES.includes(salvo) ? salvo : "medium";
        } catch (error) {
            console.error("Não foi possível carregar o tamanho do texto salvo.", error);
            return "medium";
        }
    });
    const [favoritos, setFavoritos] = useState(() => {
        try {
            const salvos = JSON.parse(window.localStorage.getItem(STORAGE_KEY) || "[]");
            return Array.isArray(salvos)
                ? salvos.filter((id) => historias.some((historia) => historia.id === id))
                : [];
        } catch (error) {
            console.error("Não foi possível carregar os favoritos salvos.", error);
            return [];
        }
    });

    useEffect(() => {
        try {
            window.localStorage.setItem(STORAGE_KEY, JSON.stringify(favoritos));
        } catch (error) {
            console.error("Não foi possível salvar os favoritos.", error);
        }
    }, [favoritos]);

    useEffect(() => {
        document.documentElement.dataset.textSize = tamanhoTexto;

        try {
            window.localStorage.setItem(TEXT_SIZE_KEY, tamanhoTexto);
        } catch (error) {
            console.error("Não foi possível salvar o tamanho do texto.", error);
        }
    }, [tamanhoTexto]);

    function alternarFavorito(id) {
        setFavoritos((atuais) =>
            atuais.includes(id)
                ? atuais.filter((favoritoId) => favoritoId !== id)
                : [...atuais, id],
        );
    }

    function navegarPagina(proximaPagina) {
        setPagina(proximaPagina);
        window.scrollTo({ top: 0, behavior: "smooth" });
    }

    function abrirHistoria(id) {
        setIndice(historias.findIndex((historia) => historia.id === id));
        navegarPagina("inicio");
    }

    const propriedadesLista = {
        historias,
        favoritos,
        alternarFavorito,
        abrirHistoria,
    };

    return (
        <div className="app-shell">
            <Navbar
                pagina={pagina}
                navegar={navegarPagina}
                quantidadeFavoritos={favoritos.length}
                tamanhoTexto={tamanhoTexto}
                definirTamanhoTexto={setTamanhoTexto}
            />
            {pagina === "inicio" && (
                <Home
                    historia={historias[indice]}
                    indice={indice}
                    quantidade={historias.length}
                    favorita={favoritos.includes(historias[indice].id)}
                    alternarFavorito={alternarFavorito}
                    aoSelecionar={setIndice}
                />
            )}
            {pagina === "historias" && <Historia {...propriedadesLista} />}
            {pagina === "favoritos" && <Favoritos {...propriedadesLista} />}
            <Footer navegar={navegarPagina} />
        </div>
    );
}

export default App;
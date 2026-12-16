import { useEffect, useState } from "react";
import Navbar from "./components/Navbar";
import Footer from "./components/Footer";
import historiasLocais from "./data/historias.json";
import citacoesLocais from "./data/citacoes.json";
import { carregarConteudo, isApiConfigured } from "./services/api";
import { getDailyStoryIndex } from "./utils/dailyStory";
import Home from "./pages/Home";
import Historia from "./pages/Historia";
import Favoritos from "./pages/Favoritos";
import "./App.css";

const STORAGE_KEY = "historia-hoje-favoritos";
const TEXT_SIZE_KEY = "historia-hoje-tamanho-texto";
const TEXT_SIZES = ["small", "medium", "large", "extra-large"];

function App() {
    const [pagina, setPagina] = useState("inicio");
    const [conteudo, setConteudo] = useState(() => (
        isApiConfigured
            ? null
            : { historias: historiasLocais, citacoes: citacoesLocais }
    ));
    const [erroApi, setErroApi] = useState("");
    const [tentativaApi, setTentativaApi] = useState(0);
    const [indice, setIndice] = useState(() => getDailyStoryIndex(historiasLocais.length));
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
                ? salvos.filter((id) => historiasLocais.some((historia) => historia.id === id))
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

    useEffect(() => {
        if (!isApiConfigured) return undefined;

        let ativo = true;
        setErroApi("");
        carregarConteudo()
            .then((dados) => {
                if (!ativo) return;
                setConteudo(dados);
                setIndice(getDailyStoryIndex(dados.historias.length));
            })
            .catch((error) => {
                if (!ativo) return;
                console.error("Não foi possível carregar o conteúdo da API.", error);
                setErroApi(error instanceof TypeError
                    ? "Não foi possível conectar à API configurada. Verifique se o servidor está ativo."
                    : error.message);
            });

        return () => {
            ativo = false;
        };
    }, [tentativaApi]);

    const historias = conteudo?.historias ?? historiasLocais;
    const citacoes = conteudo?.citacoes ?? citacoesLocais;

    useEffect(() => {
        if (!historias.length) return undefined;

        const agora = new Date();
        const proximaMeiaNoite = new Date(
            agora.getFullYear(),
            agora.getMonth(),
            agora.getDate() + 1,
        );
        const temporizador = window.setTimeout(
            () => setIndice(getDailyStoryIndex(historias.length)),
            proximaMeiaNoite.getTime() - agora.getTime(),
        );

        return () => window.clearTimeout(temporizador);
    }, [historias.length, tentativaApi]);

    useEffect(() => {
        setFavoritos((atuais) =>
            atuais.filter((id) => historias.some((historia) => historia.id === id)),
        );
    }, [historias]);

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
            {isApiConfigured && !conteudo && !erroApi && (
                <main className="page-main api-status" aria-live="polite">
                    <p>Carregando histórias...</p>
                </main>
            )}
            {erroApi && (
                <main className="page-main api-status" role="alert">
                    <h1>Não foi possível carregar as histórias.</h1>
                    <p>{erroApi}</p>
                    <button
                        className="random-button"
                        type="button"
                        onClick={() => {
                            setConteudo(null);
                            setTentativaApi((valor) => valor + 1);
                        }}
                    >
                        Tentar novamente
                    </button>
                </main>
            )}
            {!erroApi && (!isApiConfigured || conteudo) && pagina === "inicio" && (
                <Home
                    historia={historias[indice]}
                    indice={indice}
                    quantidade={historias.length}
                    isDailyStory={indice === getDailyStoryIndex(historias.length)}
                    favorita={favoritos.includes(historias[indice].id)}
                    alternarFavorito={alternarFavorito}
                    aoSelecionar={setIndice}
                    citacoes={citacoes}
                />
            )}
            {!erroApi && (!isApiConfigured || conteudo) && pagina === "historias" && <Historia {...propriedadesLista} />}
            {!erroApi && (!isApiConfigured || conteudo) && pagina === "favoritos" && <Favoritos {...propriedadesLista} />}
            <Footer navegar={navegarPagina} />
        </div>
    );
}

export default App;
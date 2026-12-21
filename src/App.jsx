import { useEffect, useRef, useState } from "react";
import Navbar from "./components/Navbar";
import Footer from "./components/Footer";
import AuthDialog from "./components/AuthDialog";
import historiasLocais from "./data/historias.json";
import citacoesLocais from "./data/citacoes.json";
import {
    carregarConteudo,
    carregarSessao,
    entrarNaConta,
    isApiConfigured,
    registrarConta,
    sairDaConta as encerrarSessao,
    salvarFavoritos as salvarFavoritosApi,
} from "./services/api";
import { getDailyStoryIndex } from "./utils/dailyStory";
import Home from "./pages/Home";
import Historia from "./pages/Historia";
import Favoritos from "./pages/Favoritos";
import "./App.css";

const STORAGE_KEY = "historia-hoje-favoritos";
const AUTH_TOKEN_KEY = "historia-hoje-token";
const TEXT_SIZE_KEY = "historia-hoje-tamanho-texto";
const TEXT_SIZES = ["small", "medium", "large", "extra-large"];

function App() {
    const [pagina, setPagina] = useState("inicio");
    const [auth, setAuth] = useState(() => {
        try {
            const token = window.localStorage.getItem(AUTH_TOKEN_KEY);
            return token
                ? { status: "loading", token, user: null }
                : { status: "guest", token: "", user: null };
        } catch (error) {
            console.error("Não foi possível carregar a sessão salva.", error);
            return { status: "guest", token: "", user: null };
        }
    });
    const [loginAberto, setLoginAberto] = useState(false);
    const [erroFavoritos, setErroFavoritos] = useState("");
    const guestFavorites = useRef([]);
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
        if (auth.status !== "loading") return undefined;
        let ativo = true;
        carregarSessao(auth.token)
            .then(async (sessao) => {
                if (!ativo) return;
                const mesclados = [...new Set([...sessao.favorites, ...guestFavorites.current])];
                if (mesclados.length !== sessao.favorites.length) {
                    await salvarFavoritosApi(mesclados, auth.token);
                }
                if (!ativo) return;
                setFavoritos(mesclados);
                setAuth({ status: "authenticated", token: auth.token, user: sessao.user });
            })
            .catch((error) => {
                if (!ativo) return;
                if (error.status === 401) {
                    try {
                        window.localStorage.removeItem(AUTH_TOKEN_KEY);
                    } catch (storageError) {
                        console.error("Não foi possível limpar a sessão expirada.", storageError);
                    }
                } else {
                    setErroFavoritos(`Não foi possível sincronizar sua conta: ${error.message}`);
                }
                setAuth({ status: "guest", token: "", user: null });
            });

        return () => {
            ativo = false;
        };
    }, [auth.status, auth.token]);

    useEffect(() => {
        if (auth.status === "authenticated" || auth.status === "loading") return;
        try {
            window.localStorage.setItem(STORAGE_KEY, JSON.stringify(favoritos));
        } catch (error) {
            console.error("Não foi possível salvar os favoritos.", error);
        }
    }, [favoritos, auth.status]);

    useEffect(() => {
        if (auth.status !== "authenticated") guestFavorites.current = favoritos;
    }, [favoritos, auth.status]);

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

    async function alternarFavorito(id) {
        const proximos = favoritos.includes(id)
            ? favoritos.filter((favoritoId) => favoritoId !== id)
            : [...favoritos, id];
        setFavoritos(proximos);
        setErroFavoritos("");
        if (auth.status === "authenticated") {
            try {
                await salvarFavoritosApi(proximos, auth.token);
            } catch (error) {
                setFavoritos(favoritos);
                setErroFavoritos(`Não foi possível salvar o favorito: ${error.message}`);
            }
        }
    }

    async function autenticar({ email, password, mode }) {
        const resposta = mode === "register"
            ? await registrarConta(email, password)
            : await entrarNaConta(email, password);
        const mesclados = [...new Set([...resposta.favorites, ...favoritos])];
        try {
            window.localStorage.setItem(AUTH_TOKEN_KEY, resposta.token);
        } catch (error) {
            console.error("Não foi possível salvar a sessão.", error);
            throw new Error("Não foi possível salvar sua sessão neste dispositivo.");
        }

        setFavoritos(mesclados);
        setAuth({ status: "authenticated", token: resposta.token, user: resposta.user });
        setLoginAberto(false);
        if (mesclados.length !== resposta.favorites.length) {
            try {
                await salvarFavoritosApi(mesclados, resposta.token);
            } catch (error) {
                setErroFavoritos(`Conta conectada, mas não foi possível sincronizar os favoritos locais: ${error.message}`);
            }
        }
    }

    async function sair() {
        const token = auth.token;
        setAuth({ status: "guest", token: "", user: null });
        setFavoritos(guestFavorites.current);
        setErroFavoritos("");
        try {
            window.localStorage.removeItem(AUTH_TOKEN_KEY);
        } catch (error) {
            console.error("Não foi possível limpar a sessão salva.", error);
        }
        try {
            await encerrarSessao(token);
        } catch (error) {
            setErroFavoritos(`A sessão foi encerrada neste dispositivo, mas não foi possível avisar o servidor: ${error.message}`);
        }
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
                usuario={auth.status === "authenticated" ? auth.user : null}
                abrirLogin={() => setLoginAberto(true)}
                sairDaConta={sair}
            />
            {erroFavoritos && <p className="auth-global-error" role="alert">{erroFavoritos}</p>}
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
            {!erroApi && (!isApiConfigured || conteudo) && pagina === "favoritos" && (
                <Favoritos
                    {...propriedadesLista}
                    usuario={auth.status === "authenticated" ? auth.user : null}
                    abrirLogin={() => setLoginAberto(true)}
                />
            )}
            <Footer navegar={navegarPagina} />
            {loginAberto && <AuthDialog onClose={() => setLoginAberto(false)} onSubmit={autenticar} />}
        </div>
    );
}

export default App;
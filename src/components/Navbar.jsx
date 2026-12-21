const links = [
    { id: "inicio", label: "Início" },
    { id: "historias", label: "Explorar" },
    { id: "favoritos", label: "Favoritos" },
];

const tamanhosTexto = [
    { id: "small", label: "Pequeno" },
    { id: "medium", label: "Médio" },
    { id: "large", label: "Grande" },
    { id: "extra-large", label: "Extra grande" },
];

function Navbar({ pagina, navegar, quantidadeFavoritos, tamanhoTexto, definirTamanhoTexto, usuario, abrirLogin, sairDaConta }) {
    return (
        <header className="site-header">
            <a className="brand" href="#inicio" onClick={() => navegar("inicio")} aria-label="História Hoje — página inicial">
                <span className="brand-mark" aria-hidden="true">H</span>
                <span className="brand-copy">
                    <strong>HISTÓRIA HOJE</strong>
                    <small>O passado em perspectiva</small>
                </span>
            </a>
            <nav className="main-nav" aria-label="Navegação principal">
                {links.map((link) => (
                    <button
                        className={`nav-link${pagina === link.id ? " active" : ""}`}
                        key={link.id}
                        type="button"
                        onClick={() => navegar(link.id)}
                        aria-current={pagina === link.id ? "page" : undefined}
                    >
                        {link.label}
                        {link.id === "favoritos" && quantidadeFavoritos > 0 && (
                            <span className="nav-count">{quantidadeFavoritos}</span>
                        )}
                    </button>
                ))}
            </nav>
            <div className="header-tools">
                {usuario ? (
                    <button className="account-button" type="button" onClick={sairDaConta} title={usuario.email}>
                        Sair
                    </button>
                ) : (
                    <button className="account-button" type="button" onClick={abrirLogin}>
                        Entrar
                    </button>
                )}
                <div className="text-size-control" role="group" aria-label="Tamanho do texto">
                    <span className="text-size-label">TEXTO</span>
                    {tamanhosTexto.map((tamanho, index) => (
                        <button
                            className={`text-size-button${tamanhoTexto === tamanho.id ? " active" : ""}`}
                            key={tamanho.id}
                            type="button"
                            onClick={() => definirTamanhoTexto(tamanho.id)}
                            aria-label={`Tamanho ${tamanho.label}`}
                            aria-pressed={tamanhoTexto === tamanho.id}
                            title={tamanho.label}
                        >
                            <span aria-hidden="true" style={{ fontSize: `${12 + index * 2}px` }}>A</span>
                        </button>
                    ))}
                </div>
                <span className="header-note"><span className="status-dot" /> UMA HISTÓRIA POR VEZ</span>
            </div>
        </header>
    );
}

export default Navbar;
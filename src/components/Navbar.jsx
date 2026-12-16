const links = [
    { id: "inicio", label: "Início" },
    { id: "historias", label: "Explorar" },
    { id: "favoritos", label: "Favoritos" },
];

function Navbar({ pagina, navegar, quantidadeFavoritos }) {
    return (
        <header className="site-header">
            <a className="brand" href="#inicio" onClick={() => navegar("inicio")} aria-label="História Hoje — página inicial">
                <span className="brand-mark" aria-hidden="true">H<span>.</span></span>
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
            <span className="header-note"><span className="status-dot" /> UMA HISTÓRIA POR VEZ</span>
        </header>
    );
}

export default Navbar;
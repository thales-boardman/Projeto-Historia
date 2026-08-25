function Navbar() {
    return (
        <header>

    <div className="logo">
        <h2>História Viva</h2>
        <span>Aprenda com o passado</span>
    </div>

    <nav>

        <a href="#">Início</a>
        <a href="#">Categorias</a>
        <a href="#">Linha do Tempo</a>
        <a href="#">Favoritos</a>

    </nav>

    <div className="login">
        Entrar / Criar conta
    </div>

</header>

    );
}

export default Navbar;
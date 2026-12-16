function Footer({ navegar }) {
    return (
        <footer className="site-footer">
            <a className="footer-brand" href="#inicio" onClick={() => navegar("inicio")}>HISTÓRIA HOJE<span>.</span></a>
            <p>Feito para quem acredita que conhecer o passado ajuda a entender o presente.</p>
            <span className="footer-mark">DESDE SEMPRE, HISTÓRIA.</span>
        </footer>
    );
}

export default Footer;
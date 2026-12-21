import { useState } from "react";

function AuthDialog({ onClose, onSubmit }) {
    const [modo, setModo] = useState("login");
    const [email, setEmail] = useState("");
    const [senha, setSenha] = useState("");
    const [erro, setErro] = useState("");
    const [enviando, setEnviando] = useState(false);

    async function enviarFormulario(event) {
        event.preventDefault();
        setErro("");
        setEnviando(true);
        try {
            await onSubmit({ email, password: senha, mode: modo });
        } catch (error) {
            setErro(error.message);
        } finally {
            setEnviando(false);
        }
    }

    return (
        <div className="auth-overlay" onMouseDown={(event) => {
            if (event.target === event.currentTarget) onClose();
        }}>
            <section className="auth-dialog" role="dialog" aria-modal="true" aria-labelledby="auth-title">
                <button className="auth-close" type="button" onClick={onClose} aria-label="Fechar">×</button>
                <p className="eyebrow"><span className="eyebrow-line" /> SUA CONTA</p>
                <h2 id="auth-title">{modo === "login" ? "Bom ter você de volta." : "Crie sua conta."}</h2>
                <p className="auth-description">Entre para manter suas histórias favoritas salvas na sua conta.</p>
                <form className="auth-form" onSubmit={enviarFormulario}>
                    <label htmlFor="auth-email">E-mail</label>
                    <input
                        id="auth-email"
                        type="email"
                        autoComplete="email"
                        value={email}
                        onChange={(event) => setEmail(event.target.value)}
                        maxLength={254}
                        required
                    />
                    <label htmlFor="auth-password">Senha</label>
                    <input
                        id="auth-password"
                        type="password"
                        autoComplete={modo === "login" ? "current-password" : "new-password"}
                        value={senha}
                        onChange={(event) => setSenha(event.target.value)}
                        minLength={8}
                        maxLength={128}
                        required
                    />
                    {modo === "register" && <small>A senha deve ter pelo menos 8 caracteres.</small>}
                    {erro && <p className="auth-error" role="alert">{erro}</p>}
                    <button className="auth-submit" type="submit" disabled={enviando}>
                        {enviando ? "Aguarde..." : modo === "login" ? "Entrar" : "Criar conta"}
                    </button>
                </form>
                <p className="auth-switch">
                    {modo === "login" ? "Ainda não tem uma conta?" : "Já tem uma conta?"}{" "}
                    <button type="button" onClick={() => {
                        setErro("");
                        setModo((atual) => atual === "login" ? "register" : "login");
                    }}>
                        {modo === "login" ? "Cadastre-se" : "Entrar"}
                    </button>
                </p>
            </section>
        </div>
    );
}

export default AuthDialog;

import { useState } from "react";
import { Eye, EyeOff } from "lucide-react";
import { BrandMark } from "../shell";

export function Login({ onEnter }) {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [show, setShow] = useState(false);
  const [notice, setNotice] = useState("");
  const [error, setError] = useState("");

  function submit(event) {
    event.preventDefault();
    if (!email.trim() || !password.trim()) {
      setError("Informe o e-mail e a senha.");
      return;
    }
    setError("");
    onEnter({ email: email.trim() });
  }

  return (
    <div className="login">
      <div className="login-bg" aria-hidden="true">
        <span className="login-blob one" />
        <span className="login-blob two" />
        <span className="login-blob three" />
        <span className="login-ring one" />
        <span className="login-ring two" />
        <span className="login-line" />
      </div>
      <main className="login-panel">
        <div className="login-box">
          <div className="login-brand">
            <BrandMark className="login-mark" />
            <span>Escola</span>
          </div>
          <h2>Entre na sua conta</h2>
          <p className="login-intro">Continue de onde parou.</p>

          <form onSubmit={submit}>
            <label className="login-field">
              <span>E-mail</span>
              <input
                aria-label="E-mail ou usuário"
                placeholder="seuemail@exemplo.com"
                value={email}
                onChange={(event) => setEmail(event.target.value)}
              />
            </label>
            <label className="login-field pass">
              <span>Senha</span>
              <input
                aria-label="Senha"
                placeholder="Digite sua senha"
                type={show ? "text" : "password"}
                value={password}
                onChange={(event) => setPassword(event.target.value)}
              />
              <button type="button" className="eye" aria-label="Mostrar senha" onClick={() => setShow((value) => !value)}>
                {show ? <EyeOff /> : <Eye />}
              </button>
            </label>
            <div className="login-options">
              <label><input type="checkbox" /> Manter conectado</label>
              <button type="button" onClick={() => setNotice("A recuperação de senha entra na próxima etapa. Neste protótipo, qualquer senha preenchida entra.")}>
                Esqueci minha senha
              </button>
            </div>
            {error && <p className="error">{error}</p>}
            {notice && <p className="login-notice">{notice}</p>}
            <button className="login-submit" type="submit">Entrar</button>
          </form>
        </div>
      </main>
    </div>
  );
}

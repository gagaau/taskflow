"use client";

import { useActionState, useState } from "react";
import Link from "next/link";
import ThemeToggle from "../ThemeToggle/ThemeToggle";
import { cadastrarAction, entrarAction, type AuthState } from "@/app/auth-actions";

const estadoInicial: AuthState = { error: "" };

export default function AuthPanel() {
  const [tela, setTela] = useState<"login" | "cadastro">("login");
  const [estadoLogin, enviarLogin, entrando] = useActionState(entrarAction, estadoInicial);
  const [estadoCadastro, enviarCadastro, cadastrando] = useActionState(cadastrarAction, estadoInicial);

  return (
    <main className="auth-screen">
      <section className="auth-intro">
        <Link className="auth-brand" href="/" aria-label="TaskFlow, página inicial"><span className="brand-mark">✓</span> task<span>flow</span></Link>
        <div className="auth-intro-body">
          <span className="auth-kicker">ORGANIZE COM INTENÇÃO</span>
          <h1>Menos bagunça.<br /><span>Mais progresso.</span></h1>
          <p>Um lugar para cuidar das suas tarefas, acompanhar prioridades e avançar no que realmente importa.</p>
          <div className="auth-features"><span>✓ Tarefas organizadas</span><span>✓ Prazos e prioridades</span><span>✓ Sua conta, seus dados</span></div>
        </div>
        <small>TaskFlow — uma experiência pessoal de produtividade.</small>
      </section>

      <section className="auth-area">
        <div className="auth-theme"><ThemeToggle /></div>
        <div className="auth-box">
          <span className="auth-tag">SEU ESPAÇO DE TRABALHO</span>
          <h2>{tela === "login" ? "Boas-vindas de volta" : "Crie sua conta"}</h2>
          <p>{tela === "login" ? "Entre para continuar de onde parou." : "Comece a organizar suas tarefas em poucos passos."}</p>

          <div className="auth-tabs" aria-label="Escolha entre entrar e cadastrar">
            <button type="button" className={tela === "login" ? "active" : ""} onClick={() => setTela("login")}>Entrar</button>
            <button type="button" className={tela === "cadastro" ? "active" : ""} onClick={() => setTela("cadastro")}>Criar conta</button>
          </div>

          {tela === "login" ? (
            <form action={enviarLogin} className="auth-form">
              <label htmlFor="login-email">E-mail</label>
              <input id="login-email" name="email" autoComplete="email" type="email" placeholder="voce@exemplo.com" required maxLength={254}/>
              <label htmlFor="login-password">Senha</label>
              <input id="login-password" name="password" type="password" autoComplete="current-password" placeholder="Sua senha" required />
              {estadoLogin.error && <p className="auth-alert" role="alert">{estadoLogin.error}</p>}
              <button type="submit" className="auth-submit" disabled={entrando}>{entrando ? "Entrando..." : "Entrar na minha conta"}</button>
            </form>
          ) : (
            <form action={enviarCadastro} className="auth-form">
              <label htmlFor="register-name">Seu nome</label>
              <input id="register-name" name="name" placeholder="Como podemos chamar você?" autoComplete="name" minLength={2} maxLength={80} required />
              <label htmlFor="register-email">E-mail</label>
              <input id="register-email" name="email" type="email" autoComplete="email" maxLength={254} placeholder="voce@exemplo.com" required />
              <label htmlFor="register-password">Senha</label>
              <input id="register-password" name="password" type="password" autoComplete="new-password" minLength={8} maxLength={128} placeholder="Pelo menos 8 caracteres" required />
              <p className="auth-hint">Use uma senha exclusiva. A recuperação de senha por e-mail ainda não está disponível.</p>
              {estadoCadastro.error && <p className="auth-alert" role="alert">{estadoCadastro.error}</p>}
              <button type="submit" className="auth-submit" disabled={cadastrando}>{cadastrando ? "Criando conta..." : "Criar minha conta"}</button>
            </form>
          )}
          <p className="auth-footnote">Seus dados ficam associados à sua conta. As tarefas são armazenadas no MySQL.</p>
        </div>
      </section>
    </main>
  );
}

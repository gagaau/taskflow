"use client";

import { useEffect, useSyncExternalStore } from "react";

const chaveTema = "taskflow-theme";
const eventoTema = "taskflow-theme-change";

type Tema = "light" | "dark";
let temaTemporario: Tema = "light";

function acompanharTema(atualizar: () => void) {
  window.addEventListener("storage", atualizar);
  window.addEventListener(eventoTema, atualizar);

  return () => {
    window.removeEventListener("storage", atualizar);
    window.removeEventListener(eventoTema, atualizar);
  };
}

function lerTema(): Tema {
  try {
    return localStorage.getItem(chaveTema) === "dark" ? "dark" : "light";
  }
  catch {
    return temaTemporario;
  }
}

function lerTemaServidor(): Tema {
  return "light";
}

export default function ThemeToggle() {
  const tema = useSyncExternalStore(acompanharTema, lerTema, lerTemaServidor);

  useEffect(() => {
    document.documentElement.dataset.theme = tema;
  }, [tema]);

  function alternarTema() {
    const novoTema = tema === "dark" ? "light" : "dark";
    temaTemporario = novoTema;
    document.documentElement.dataset.theme = novoTema;

    try {
      localStorage.setItem(chaveTema, novoTema);
    }
    catch {
      // O modo continua disponivel mesmo se o navegador bloquear o armazenamento.
    }

    window.dispatchEvent(new Event(eventoTema));
  }

  return (
    <button
      type="button"
      className="theme-toggle"
      onClick={alternarTema}
      aria-label={tema === "dark" ? "Ativar modo claro" : "Ativar modo escuro"}
      title={tema === "dark" ? "Ativar modo claro" : "Ativar modo escuro"}
    >
      <span aria-hidden="true">{tema === "dark" ? "☀" : "☾"}</span>
      {tema === "dark" ? "Modo claro" : "Modo escuro"}
    </button>
  );
}

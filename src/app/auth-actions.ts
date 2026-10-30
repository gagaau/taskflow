"use server";

import { redirect } from "next/navigation";
import { cadastrar, entrar, sair } from "@/lib/auth";

export type AuthState = { error: string };

export async function entrarAction(_estado: AuthState, dados: FormData): Promise<AuthState> {
  try {
    await entrar(String(dados.get("email") ?? ""), String(dados.get("password") ?? ""));
  }
  catch (error) {
    console.error("Falha no login:", error instanceof Error ? error.message : "erro inesperado");
    return { error: error instanceof Error && (error.message.includes("incorretos") || error.message.includes("tentativas") || error.message.includes("Preencha"))
      ? error.message : "Não foi possível entrar. Tente novamente." };
  }
  redirect("/");
}

export async function cadastrarAction(_estado: AuthState, dados: FormData): Promise<AuthState> {
  try {
    await cadastrar(
      String(dados.get("name") ?? ""),
      String(dados.get("email") ?? ""),
      String(dados.get("password") ?? "")
    );
  }
  catch (error) {
    console.error("Falha no cadastro:", error instanceof Error ? error.message : "erro inesperado");
    const mensagem = error instanceof Error ? error.message : "";
    return { error: /nome|e-mail|senha|cadastrado/.test(mensagem)
      ? mensagem : "Não foi possível criar a conta. Tente novamente." };
  }
  redirect("/");
}

export async function sairAction() {
  await sair();
  redirect("/");
}

"use server";

import { revalidatePath } from "next/cache";
import { exigirUsuario } from "@/lib/auth";
import { alterarStatus, criarTarefa, editarTarefa, excluirTarefa, importarTarefas, listarTarefas } from "@/lib/tasks";
import type { NewTaskData, Task, TaskActionResult, TaskStatus } from "@/types/task";

async function executar(operacao: (usuarioId: number) => Promise<void>, mensagem: string): Promise<TaskActionResult> {
  try {
    // Validar a sessao em CADA operacao, nunca confiar num ID enviado pelo navegador.
    const usuario = await exigirUsuario();
    await operacao(usuario.id);
    const tasks = await listarTarefas(usuario.id);
    revalidatePath("/");
    return { ok: true, tasks, message: mensagem };
  }
  catch (error) {
    console.error("TaskFlow - falha na operação:", error);
    const mensagemErro = error instanceof Error && (
      error.message.includes("Sessão expirada") ||
      error.message.includes("inválid") ||
      error.message.includes("não foi encontrada") ||
      error.message.includes("limites") ||
      error.message.includes("banco está vazio") ||
      error.message.includes("Importação disponível") ||
      error.message.includes("até 150")
    ) ? error.message : "Não foi possível salvar. Confira a conexão e tente novamente.";
    return { ok: false, error: mensagemErro };
  }
}

export async function criarTarefaAction(dados: NewTaskData): Promise<TaskActionResult> {
  return executar((usuarioId) => criarTarefa(usuarioId, dados), "Tarefa adicionada com sucesso.");
}

export async function editarTarefaAction(id: number, dados: NewTaskData): Promise<TaskActionResult> {
  return executar((usuarioId) => editarTarefa(usuarioId, id, dados), "Tarefa atualizada com sucesso.");
}

export async function excluirTarefaAction(id: number): Promise<TaskActionResult> {
  return executar((usuarioId) => excluirTarefa(usuarioId, id), "Tarefa excluída.");
}

export async function alterarStatusAction(id: number, status: TaskStatus): Promise<TaskActionResult> {
  return executar((usuarioId) => alterarStatus(usuarioId, id, status), "Status atualizado.");
}

export async function importarTarefasAction(tarefas: Task[]): Promise<TaskActionResult> {
  return executar((usuarioId) => importarTarefas(usuarioId, tarefas), "Tarefas antigas importadas com sucesso.");
}

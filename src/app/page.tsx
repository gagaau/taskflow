import TaskWorkspace from "@/components/TaskWorkspace/TaskWorkspace";
import AuthPanel from "@/components/AuthPanel/AuthPanel";
import { usuarioAtual } from "@/lib/auth";
import { listarTarefas } from "@/lib/tasks";
import type { Task } from "@/types/task";
import type { AuthUser } from "@/lib/auth";

export const dynamic = "force-dynamic";

export default async function Home() {
  let tarefas: Task[] = [];
  let usuario: AuthUser | null = null;
  let erroConexao = false;

  try {
    usuario = await usuarioAtual();
    if (usuario) tarefas = await listarTarefas(usuario.id);
  }
  catch (error) {
    console.error("TaskFlow - erro de conexão:", error);
    erroConexao = true;
  }

  if (erroConexao) {
    return (
      <main className="database-error">
        <div>
          <h1>Não foi possível conectar ao MySQL.</h1>
          <p>Verifique o serviço MySQL, as tabelas <strong>users</strong>, <strong>sessions</strong> e <strong>tasks</strong> e as configurações de <code>.env.local</code>.</p>
          <p>Depois de corrigir, atualize a página.</p>
        </div>
      </main>
    );
  }

  if (!usuario) return <AuthPanel />;
  return <TaskWorkspace key={usuario.id} initialTasks={tarefas} usuario={usuario} />;
}

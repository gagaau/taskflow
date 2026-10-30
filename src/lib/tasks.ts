import "server-only";
import type { ResultSetHeader, RowDataPacket } from "mysql2";
import { getPool } from "./db";
import type { NewTaskData, Task, TaskStatus } from "@/types/task";

interface TaskRow extends RowDataPacket {
  id: number;
  title: string;
  description: string;
  status: Task["status"];
  priority: Task["priority"];
  category: string;
  dueDate: string | null;
  createdAt: string;
  completedAt: string | null;
}

const selectTasks = `
  SELECT id, title, description, status, priority, category,
         DATE_FORMAT(due_date, '%Y-%m-%d') AS dueDate,
         DATE_FORMAT(created_at, '%Y-%m-%d') AS createdAt,
         DATE_FORMAT(completed_at, '%Y-%m-%d') AS completedAt
  FROM tasks
  WHERE user_id = ?
  ORDER BY id DESC
`;

function converterTarefa(linha: TaskRow): Task {
  return {
    id: linha.id,
    title: linha.title,
    description: linha.description,
    status: linha.status,
    priority: linha.priority,
    category: linha.category,
    dueDate: linha.dueDate ?? "",
    createdAt: linha.createdAt,
    completedAt: linha.completedAt ?? undefined,
  };
}

function dataValida(data: string) {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(data)) {
    return false;
  }

  const resultado = new Date(`${data}T00:00:00Z`);
  return !Number.isNaN(resultado.getTime()) && resultado.toISOString().slice(0, 10) === data;
}

function validarDados(dados: NewTaskData) {
  if (!dados || typeof dados.title !== "string" || typeof dados.description !== "string" ||
      typeof dados.category !== "string" || typeof dados.dueDate !== "string") {
    throw new Error("Os dados da tarefa são inválidos.");
  }

  const title = dados.title.trim();
  const description = dados.description.trim();
  const category = dados.category.trim() || "Geral";
  const priority = dados.priority;
  const dueDate = dados.dueDate;

  if (!title || title.length > 100 || description.length > 500 || category.length > 40) {
    throw new Error("Confira os limites do título, descrição e categoria.");
  }

  if (priority !== "low" && priority !== "medium" && priority !== "high") {
    throw new Error("Prioridade inválida.");
  }

  if (dueDate && !dataValida(dueDate)) {
    throw new Error("Data de vencimento inválida.");
  }

  return { title, description, priority, category, dueDate: dueDate || null };
}

function validarId(id: number) {
  if (!Number.isSafeInteger(id) || id <= 0) {
    throw new Error("Identificador de tarefa inválido.");
  }
}

export async function listarTarefas(usuarioId: number): Promise<Task[]> {
  const [linhas] = await getPool().execute<TaskRow[]>(selectTasks, [usuarioId]);
  return linhas.map(converterTarefa);
}

export async function criarTarefa(usuarioId: number, dados: NewTaskData) {
  const tarefa = validarDados(dados);

  await getPool().execute<ResultSetHeader>(
    `INSERT INTO tasks (title, description, priority, category, due_date, user_id)
     VALUES (?, ?, ?, ?, ?, ?)`,
    [tarefa.title, tarefa.description, tarefa.priority, tarefa.category, tarefa.dueDate, usuarioId]
  );
}

export async function editarTarefa(usuarioId: number, id: number, dados: NewTaskData) {
  validarId(id);
  const tarefa = validarDados(dados);

  const [resultado] = await getPool().execute<ResultSetHeader>(
    `UPDATE tasks SET title = ?, description = ?, priority = ?,
            category = ?, due_date = ? WHERE id = ? AND user_id = ?`,
    [tarefa.title, tarefa.description, tarefa.priority, tarefa.category, tarefa.dueDate, id, usuarioId]
  );

  if (resultado.affectedRows === 0) {
    throw new Error("Esta tarefa não foi encontrada.");
  }
}

export async function excluirTarefa(usuarioId: number, id: number) {
  validarId(id);
  const [resultado] = await getPool().execute<ResultSetHeader>("DELETE FROM tasks WHERE id = ? AND user_id = ?", [id, usuarioId]);

  if (resultado.affectedRows === 0) {
    throw new Error("Esta tarefa não foi encontrada.");
  }
}

export async function alterarStatus(usuarioId: number, id: number, status: TaskStatus) {
  validarId(id);

  if (!["pending", "progress", "completed", "cancelled"].includes(status)) {
    throw new Error("Status inválido.");
  }

  const [resultado] = await getPool().execute<ResultSetHeader>(
    `UPDATE tasks SET status = ?,
            completed_at = CASE
              WHEN ? = 'completed' THEN COALESCE(completed_at, CURRENT_DATE())
              ELSE NULL END
     WHERE id = ? AND user_id = ?`,
    [status, status, id, usuarioId]
  );

  if (resultado.affectedRows === 0) {
    throw new Error("Esta tarefa não foi encontrada.");
  }
}

export async function importarTarefas(usuarioId: number, tarefas: Task[]) {
  if (!Array.isArray(tarefas) || tarefas.length < 1 || tarefas.length > 150) {
    throw new Error("A importação aceita até 150 tarefas.");
  }

  const pool = getPool();
  const conexao = await pool.getConnection();

  try {
    await conexao.beginTransaction();
    const [existentes] = await conexao.execute<RowDataPacket[]>("SELECT id FROM tasks WHERE user_id = ? LIMIT 1", [usuarioId]);

    if (existentes.length > 0) {
      throw new Error("Importação disponível apenas quando o banco está vazio.");
    }

    for (const antiga of tarefas) {
      const dados = validarDados(antiga);
      const status = antiga.status;

      if (!["pending", "progress", "completed", "cancelled"].includes(status)) {
        throw new Error("Status inválido em uma tarefa antiga.");
      }

      const createdAt = dataValida(antiga.createdAt) ? antiga.createdAt : null;
      const completedAt = status === "completed" && antiga.completedAt && dataValida(antiga.completedAt)
        ? antiga.completedAt : null;

      await conexao.execute(
        `INSERT INTO tasks
         (title, description, status, priority, category, due_date, created_at, completed_at, user_id)
         VALUES (?, ?, ?, ?, ?, ?, COALESCE(?, CURRENT_TIMESTAMP()), ?, ?)`,
        [dados.title, dados.description, status, dados.priority, dados.category,
          dados.dueDate, createdAt, completedAt, usuarioId]
      );
    }

    await conexao.commit();
  }
  catch (error) {
    await conexao.rollback();
    throw error;
  }
  finally {
    conexao.release();
  }
}

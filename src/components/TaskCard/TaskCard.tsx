"use client";

import type { Task } from "../../types/task";

type TaskCardProps = {
  task: Task;
  onDelete: (id: number) => void;
  onComplete: (id: number) => void;
  onCancel: (id: number) => void;
  onReopen: (id: number) => void;
  onStart: (id: number) => void;
  onEdit: (task: Task) => void;
};

const statusText = { pending: "Pendente", progress: "Em andamento", completed: "Concluída", cancelled: "Cancelada" };
const priorityText = { low: "Baixa", medium: "Média", high: "Alta" };

function formatDate(date: string) {
  return date === "" ? "Sem prazo" : date.split("-").reverse().join("/");
}

function TaskCard({ task, onDelete, onComplete, onCancel, onReopen, onStart, onEdit }: TaskCardProps) {
  return (
    <article className={`task-card ${task.status === "completed" ? "task-card-completed" : ""}`}>
      <div className="task-card-header">
        <div className="task-card-title"><span className={`task-status-indicator status-dot-${task.status}`} aria-hidden="true" /><div><h3>{task.title}</h3><p>{task.description || "Sem descrição adicional."}</p></div></div>
        <div className="task-card-badges"><span className={`badge status-${task.status}`}>{statusText[task.status]}</span><span className={`badge priority-${task.priority}`}>{priorityText[task.priority]}</span></div>
      </div>
      <div className="task-card-info"><span>▤ {task.category}</span><span>◷ {formatDate(task.dueDate)}</span>{task.completedAt && <span>✓ Concluída em {formatDate(task.completedAt)}</span>}</div>
      <div className="task-card-actions">
        {task.status === "pending" && <button className="btn btn-action" onClick={() => onStart(task.id)}>Iniciar</button>}
        {(task.status === "pending" || task.status === "progress") && <><button className="btn btn-success" onClick={() => onComplete(task.id)}>✓ Concluir</button><button className="btn btn-ghost" onClick={() => onCancel(task.id)}>Cancelar</button></>}
        {(task.status === "completed" || task.status === "cancelled") && <button className="btn btn-action" onClick={() => onReopen(task.id)}>Reabrir</button>}
        <button className="btn btn-ghost" onClick={() => onEdit(task)}>Editar</button>
        <button className="btn btn-delete" onClick={() => onDelete(task.id)}>Excluir</button>
      </div>
    </article>
  );
}

export default TaskCard;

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

function TaskCard({
  task,
  onDelete,
  onCancel,
  onComplete,
  onReopen,
  onStart,
  onEdit,
}: TaskCardProps) {
  const statusText = {
    pending: "Pendente",
    progress: "Em andamento",
    completed: "Concluída",
    cancelled: "Cancelada",
  };

  const priorityText = {
    low: "Baixa",
    medium: "Média",
    high: "Alta",
  };

  function formatDate(date: string) {
    if (date === "") {
      return "Sem prazo";
    }

    return date.split("-").reverse().join("/");
  }

  return (
    <article className="task-card">
      <div className="task-card-header">
        <div>
          <h2>{task.title}</h2>
          <p>{task.description}</p>
        </div>

        <div className="task-card-badges">
          <span className={`badge status-${task.status}`}>
            {statusText[task.status]}
          </span>

          <span className={`badge priority-${task.priority}`}>
            {priorityText[task.priority]}
          </span>
        </div>
      </div>

      <div className="task-card-info">
        <p>Categoria: {task.category}</p>
        <p>Prazo: {formatDate(task.dueDate)}</p>
        <p>Criada em: {formatDate(task.createdAt)}</p>

        {task.completedAt && (
          <p>Concluída em: {formatDate(task.completedAt)}</p>
        )}
      </div>

      <div className="task-card-actions">
        {task.status === "pending" && (
          <button
            className="btn btn-primary"
            onClick={() => onStart(task.id)}
          >
            Iniciar
          </button>
        )}

        {(task.status === "pending" || task.status === "progress") && (
          <>
            <button
              className="btn btn-success"
              onClick={() => onComplete(task.id)}
            >
              Concluir
            </button>

            <button
              className="btn btn-warning"
              onClick={() => onCancel(task.id)}
            >
              Cancelar
            </button>
          </>
        )}

        {(task.status === "completed" || task.status === "cancelled") && (
          <button
            className="btn btn-primary"
            onClick={() => onReopen(task.id)}
          >
            Reabrir
          </button>
        )}

        <button
          className="btn btn-secondary"
          onClick={() => onEdit(task)}
        >
          Editar
        </button>

        <button
          className="btn btn-danger"
          onClick={() => onDelete(task.id)}
        >
          Excluir
        </button>
      </div>
    </article>
  );
}

export default TaskCard;
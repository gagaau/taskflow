import TaskCard from "../TaskCard/TaskCard";
import type { Task } from "../../types/task";

type TaskListProps = {
  tasks: Task[];
  onDelete: (id: number) => void;
  onComplete: (id: number) => void;
  onCancel: (id: number) => void;
  onReopen: (id: number) => void;
  onStart: (id: number) => void;
  onEdit: (task: Task) => void;
};

function TaskList({
  tasks,
  onDelete,
  onCancel,
  onComplete,
  onReopen,
  onStart,
  onEdit,
}: TaskListProps) {
  if (tasks.length === 0) {
    return <p className="empty-message">Nenhuma tarefa encontrada.</p>;
  }

  return (
    <section className="task-list">
      {tasks.map((task) => {
        return (
          <TaskCard
            key={task.id}
            task={task}
            onCancel={onCancel}
            onDelete={onDelete}
            onComplete={onComplete}
            onReopen={onReopen}
            onStart={onStart}
            onEdit={onEdit}
          />
        );
      })}
    </section>
  );
}

export default TaskList;
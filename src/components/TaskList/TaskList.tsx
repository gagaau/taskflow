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

function TaskList({ tasks, onDelete, onComplete, onCancel, onReopen, onStart, onEdit }: TaskListProps) {
  if (tasks.length === 0) {
    return <div className="empty-message"><div className="empty-icon">☑</div><h3>Nenhuma tarefa por aqui</h3><p>Altere os filtros ou adicione uma nova tarefa para começar.</p></div>;
  }

  return <div className="task-list">{tasks.map((task) => <TaskCard key={task.id} task={task} onDelete={onDelete} onComplete={onComplete} onCancel={onCancel} onReopen={onReopen} onStart={onStart} onEdit={onEdit} />)}</div>;
}

export default TaskList;

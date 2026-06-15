import { useEffect, useState } from "react";
import type { NewTaskData, Task, TaskPriority } from "../../types/task";

type TaskFormProps = {
  onAddTask: (newTaskData: NewTaskData) => void;
  onUpdateTask: (updatedTaskData: NewTaskData) => void;
  editingTask: Task | null;
  onCancelEdit: () => void;
};

function TaskForm({
  onAddTask,
  onUpdateTask,
  editingTask,
  onCancelEdit,
}: TaskFormProps) {
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [priority, setPriority] = useState<TaskPriority>("medium");
  const [category, setCategory] = useState("");
  const [dueDate, setDueDate] = useState("");

  useEffect(() => {
    if (editingTask !== null) {
      setTitle(editingTask.title);
      setDescription(editingTask.description);
      setPriority(editingTask.priority);
      setCategory(editingTask.category);
      setDueDate(editingTask.dueDate);
    }
  }, [editingTask]);

  function clearForm() {
    setTitle("");
    setDescription("");
    setPriority("medium");
    setCategory("");
    setDueDate("");
  }

  function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();

    if (title.trim() === "") {
      alert("Digite um título para a tarefa.");
      return;
    }

    const taskData: NewTaskData = {
      title: title.trim(),
      description: description.trim(),
      priority: priority,
      category: category.trim() === "" ? "Geral" : category.trim(),
      dueDate: dueDate,
    };

    if (editingTask !== null) {
      onUpdateTask(taskData);
    } else {
      onAddTask(taskData);
    }

    clearForm();
  }

  function handleCancelEdit() {
    onCancelEdit();
    clearForm();
  }

  return (
    <form className="task-form" onSubmit={handleSubmit}>
      <h2>{editingTask !== null ? "Editar tarefa" : "Adicionar tarefa"}</h2>

      <input
        type="text"
        placeholder="Título da tarefa"
        value={title}
        onChange={(event) => setTitle(event.target.value)}
      />

      <textarea
        placeholder="Descrição"
        value={description}
        onChange={(event) => setDescription(event.target.value)}
      />

      <select
        value={priority}
        onChange={(event) => setPriority(event.target.value as TaskPriority)}
      >
        <option value="low">Baixa</option>
        <option value="medium">Média</option>
        <option value="high">Alta</option>
      </select>

      <input
        type="text"
        placeholder="Categoria"
        value={category}
        onChange={(event) => setCategory(event.target.value)}
      />

      <input
        type="date"
        value={dueDate}
        onChange={(event) => setDueDate(event.target.value)}
      />

      <div className="form-actions">
        <button className="btn btn-primary" type="submit">
          {editingTask !== null ? "Salvar alterações" : "Adicionar tarefa"}
        </button>

        {editingTask !== null && (
          <button
            className="btn btn-secondary"
            type="button"
            onClick={handleCancelEdit}
          >
            Cancelar edição
          </button>
        )}
      </div>
    </form>
  );
}

export default TaskForm;
"use client";

import { useState } from "react";
import type { NewTaskData, Task, TaskPriority } from "../../types/task";

type TaskFormProps = {
  onAddTask: (task: NewTaskData) => void;
  salvando: boolean;
  onUpdateTask: (task: NewTaskData) => void;
  editingTask: Task | null;
  onCancelEdit: () => void;
};

function TaskForm({ onAddTask, onUpdateTask, editingTask, onCancelEdit, salvando }: TaskFormProps) {
  const [title, setTitle] = useState(editingTask?.title ?? "");
  const [description, setDescription] = useState(editingTask?.description ?? "");
  const [priority, setPriority] = useState<TaskPriority>(editingTask?.priority ?? "medium");
  const [category, setCategory] = useState(editingTask?.category ?? "");
  const [dueDate, setDueDate] = useState(editingTask?.dueDate ?? "");

  function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();

    if (title.trim() === "") {
      window.alert("Digite um título para a tarefa.");
      return;
    }

    const taskData: NewTaskData = {
      title: title.trim(),
      description: description.trim(),
      priority,
      category: category.trim() || "Geral",
      dueDate,
    };

    if (editingTask !== null) {
      onUpdateTask(taskData);
    }
    else {
      onAddTask(taskData);
    }
  }

  return (
    <form className="task-form" onSubmit={handleSubmit}>
      <label htmlFor="task-title">Nome da tarefa</label>
      <input id="task-title" autoFocus required maxLength={100} type="text" placeholder="Ex: Preparar apresentação" value={title} onChange={(event) => setTitle(event.target.value)} />

      <label htmlFor="task-description">Descrição <span>(opcional)</span></label>
      <textarea id="task-description" maxLength={500} placeholder="Detalhes que você não quer esquecer..." value={description} onChange={(event) => setDescription(event.target.value)} />

      <div className="form-row">
        <div><label htmlFor="task-priority">Prioridade</label><select id="task-priority" value={priority} onChange={(event) => setPriority(event.target.value as TaskPriority)}><option value="low">Baixa</option><option value="medium">Média</option><option value="high">Alta</option></select></div>
        <div><label htmlFor="task-due-date">Prazo <span>(opcional)</span></label><input id="task-due-date" type="date" value={dueDate} onChange={(event) => setDueDate(event.target.value)} /></div>
      </div>

      <label htmlFor="task-category">Categoria</label>
      <input id="task-category" maxLength={40} type="text" placeholder="Ex: Trabalho, pessoal..." value={category} onChange={(event) => setCategory(event.target.value)} />

      <div className="form-actions">
        <button type="submit" disabled={salvando} className="btn btn-primary">{salvando ? "Salvando..." : editingTask === null ? "+ Adicionar tarefa" : "Salvar alterações"}</button>
        {editingTask !== null && <button type="button" className="btn btn-secondary" disabled={salvando} onClick={onCancelEdit}>Cancelar edição</button>}
      </div>
    </form>
  );
}

export default TaskForm;

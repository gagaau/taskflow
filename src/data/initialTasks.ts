import type { Task } from "../types/task";

export const initialTasks: Task[] = [
  {
    id: 1,
    title: "Planejar a próxima semana",
    description: "Organizar prioridades e dividir entregas por dia.",
    status: "progress",
    priority: "high",
    category: "Planejamento",
    dueDate: "",
    createdAt: "2026-10-28",
  },
  {
    id: 2,
    title: "Revisar a documentação do projeto",
    description: "Conferir requisitos e pontos pendentes antes da entrega.",
    status: "pending",
    priority: "medium",
    category: "Projetos",
    dueDate: "",
    createdAt: "2026-10-28",
  },
  {
    id: 3,
    title: "Organizar o ambiente de trabalho",
    description: "Separar materiais e revisar a lista de tarefas.",
    status: "completed",
    priority: "low",
    category: "Rotina",
    dueDate: "",
    createdAt: "2026-10-27",
    completedAt: "2026-10-28",
  },
];

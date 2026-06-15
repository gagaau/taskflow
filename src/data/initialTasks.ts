import type { Task } from "../types/task";

export const initialTasks: Task[] = [
  {
    id: 1,
    title: "Estudar React",
    description: "Revisar componentes, props e useState.",
    status: "pending",
    priority: "high",
    category: "Estudo",
    dueDate: "2026-06-10",
    createdAt: "2026-06-07",
  },
  {
    id: 2,
    title: "Organizar portfólio",
    description: "Separar os projetos que vão entrar no currículo.",
    status: "progress",
    priority: "medium",
    category: "Carreira",
    dueDate: "2026-06-12",
    createdAt: "2026-06-07",
  },
  {
    id: 3,
    title: "Treinar TypeScript",
    description: "Praticar types, arrays e props tipadas.",
    status: "completed",
    priority: "low",
    category: "Estudo",
    dueDate: "2026-06-08",
    createdAt: "2026-06-06",
    completedAt: "2026-06-07",
  },
];
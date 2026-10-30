export type TaskStatus = "pending" | "progress" | "completed" | "cancelled";

export type TaskPriority = "low" | "medium" | "high";

export type Task = {
  id: number;
  title: string;
  description: string;
  status: TaskStatus;
  priority: TaskPriority;
  category: string;
  dueDate: string;
  createdAt: string;
  completedAt?: string;
};

export type NewTaskData = {
  title: string;
  description: string;
  priority: TaskPriority;
  category: string;
  dueDate: string;
};

export type TaskStatusFilter = TaskStatus | "all";

export type TaskPriorityFilter = TaskPriority | "all";
export type TaskActionResult =
  | { ok: true; tasks: Task[]; message: string }
  | { ok: false; error: string };

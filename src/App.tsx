import { useEffect, useState } from "react";
import { initialTasks } from "./data/initialTasks";
import TaskList from "./components/TaskList/TaskList";
import type {
  NewTaskData,
  Task,
  TaskPriorityFilter,
  TaskStatusFilter,
} from "./types/task";
import TaskForm from "./components/TaskForm/TaskForm";
import Dashboard from "./components/Dashboard/Dashboard";
import TaskFilters from "./components/TaskFilters/TaskFilters";

type SortBy =
  | "none"
  | "dueDateAsc"
  | "dueDateDesc"
  | "priorityHigh"
  | "priorityLow";

function App() {
  const [tasks, setTasks] = useState<Task[]>(() => {
    const savedTasks = localStorage.getItem("taskflow-tasks");

    if (savedTasks !== null) {
      return JSON.parse(savedTasks);
    }

    return initialTasks;
  });

  const [statusFilter, setStatusFilter] = useState<TaskStatusFilter>("all");
  const [priorityFilter, setPriorityFilter] =
    useState<TaskPriorityFilter>("all");
  const [searchTerm, setSearchTerm] = useState("");
  const [categoryFilter, setCategoryFilter] = useState("");
  const [sortBy, setSortBy] = useState<SortBy>("none");
  const [editingTask, setEditingTask] = useState<Task | null>(null);

  useEffect(() => {
    localStorage.setItem("taskflow-tasks", JSON.stringify(tasks));
  }, [tasks]);

  function addTask(taskData: NewTaskData) {
    const newTask: Task = {
      id: Date.now(),
      title: taskData.title,
      description: taskData.description,
      status: "pending",
      priority: taskData.priority,
      category: taskData.category,
      dueDate: taskData.dueDate,
      createdAt: new Date().toISOString().split("T")[0],
    };

    setTasks([...tasks, newTask]);
  }

  function deleteTask(id: number) {
    const confirmDelete = window.confirm("Tem certeza que deseja excluir esta tarefa?");

    if (confirmDelete === false) {
      return;
    }

    const updatedTasks = tasks.filter((task) => task.id !== id);

    setTasks(updatedTasks);
  }

  function completeTask(id: number) {
    const updatedTasks = tasks.map((task) => {
      if (task.id === id) {
        return {
          ...task,
          status: "completed" as const,
          completedAt: new Date().toISOString().split("T")[0],
        };
      }

      return task;
    });

    setTasks(updatedTasks);
  }

  function cancelTask(id: number) {
    const updatedTasks = tasks.map((task) => {
      if (task.id === id) {
        return {
          ...task,
          status: "cancelled" as const,
          completedAt: undefined,
        };
      }

      return task;
    });

    setTasks(updatedTasks);
  }

  function reopenTask(id: number) {
    const updatedTasks = tasks.map((task) => {
      if (task.id === id) {
        return {
          ...task,
          status: "pending" as const,
          completedAt: undefined,
        };
      }

      return task;
    });

    setTasks(updatedTasks);
  }

  function startTask(id: number) {
    const updatedTasks = tasks.map((task) => {
      if (task.id === id) {
        return {
          ...task,
          status: "progress" as const,
        };
      }

      return task;
    });

    setTasks(updatedTasks);
  }

  function clearFilters() {
    setStatusFilter("all");
    setPriorityFilter("all");
    setSearchTerm("");
    setCategoryFilter("");
    setSortBy("none");
  }

  function startEditingTask(task: Task) {
    setEditingTask(task);
  }

  function cancelEditingTask() {
    setEditingTask(null);
  }

  function updateTask(updatedTaskData: NewTaskData) {
    if (editingTask === null) {
      return;
    }

    const updatedTasks = tasks.map((task) => {
      if (task.id === editingTask.id) {
        return {
          ...task,
          ...updatedTaskData,
        };
      }

      return task;
    });

    setTasks(updatedTasks);
    setEditingTask(null);
  }

  const filteredTasks = tasks.filter((task) => {
    const matchesStatus =
      statusFilter === "all" || task.status === statusFilter;

    const matchesPriority =
      priorityFilter === "all" || task.priority === priorityFilter;

    const matchesSearch = task.title
      .toLowerCase()
      .includes(searchTerm.toLowerCase());

    const matchesCategory = task.category
      .toLowerCase()
      .includes(categoryFilter.toLowerCase());

    return matchesStatus && matchesPriority && matchesSearch && matchesCategory;
  });

  const priorityOrder = {
    high: 3,
    medium: 2,
    low: 1,
  };

  const visibleTasks = [...filteredTasks].sort((taskA, taskB) => {
    if (sortBy === "dueDateAsc") {
      return taskA.dueDate.localeCompare(taskB.dueDate);
    }

    if (sortBy === "dueDateDesc") {
      return taskB.dueDate.localeCompare(taskA.dueDate);
    }

    if (sortBy === "priorityHigh") {
      return priorityOrder[taskB.priority] - priorityOrder[taskA.priority];
    }

    if (sortBy === "priorityLow") {
      return priorityOrder[taskA.priority] - priorityOrder[taskB.priority];
    }

    return 0;
  });

  return (
    <main className="app">
      <header className="app-header">
        <h1>TaskFlow</h1>
        <p>Organize suas tarefas, acompanhe seu progresso e mantenha sua rotina sob controle.</p>
      </header>

      <Dashboard tasks={tasks} />

      <TaskForm
        onAddTask={addTask}
        onUpdateTask={updateTask}
        editingTask={editingTask}
        onCancelEdit={cancelEditingTask}
      />

      <TaskFilters
        statusFilter={statusFilter}
        priorityFilter={priorityFilter}
        searchTerm={searchTerm}
        categoryFilter={categoryFilter}
        onStatusChange={setStatusFilter}
        onPriorityChange={setPriorityFilter}
        onSearchChange={setSearchTerm}
        onCategoryChange={setCategoryFilter}
        onClearFilters={clearFilters}
        sortBy={sortBy}
        onSortChange={setSortBy}
      />

      <TaskList
        tasks={visibleTasks}
        onDelete={deleteTask}
        onComplete={completeTask}
        onCancel={cancelTask}
        onReopen={reopenTask}
        onStart={startTask}
        onEdit={startEditingTask}
      />
    </main>
  );
}

export default App;
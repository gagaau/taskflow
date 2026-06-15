import type { Task } from "../../types/task";

type DashboardProps = {
  tasks: Task[];
};

function Dashboard({ tasks }: DashboardProps) {
  const totalTasks = tasks.length;

  const pendingTasks = tasks.filter((task) => task.status === "pending").length;
  const progressTasks = tasks.filter((task) => task.status === "progress").length;
  const completedTasks = tasks.filter((task) => task.status === "completed").length;
  const cancelledTasks = tasks.filter((task) => task.status === "cancelled").length;

  const today = new Date().toISOString().split("T")[0];

  const overdueTasks = tasks.filter((task) => {
    const isActive = task.status === "pending" || task.status === "progress";
    const isOverdue = task.dueDate !== "" && task.dueDate < today;

    return isActive && isOverdue;
  }).length;

  const progressPercentage =
    totalTasks === 0 ? 0 : Math.round((completedTasks / totalTasks) * 100);

  return (
    <section className="dashboard">
      <h2>Resumo</h2>

      <div className="dashboard-grid">
        <article className="dashboard-card">
          <h3>Total</h3>
          <p>{totalTasks}</p>
        </article>

        <article className="dashboard-card">
          <h3>Pendentes</h3>
          <p>{pendingTasks}</p>
        </article>

        <article className="dashboard-card">
          <h3>Em andamento</h3>
          <p>{progressTasks}</p>
        </article>

        <article className="dashboard-card">
          <h3>Concluídas</h3>
          <p>{completedTasks}</p>
        </article>

        <article className="dashboard-card">
          <h3>Canceladas</h3>
          <p>{cancelledTasks}</p>
        </article>

        <article className="dashboard-card">
          <h3>Atrasadas</h3>
          <p>{overdueTasks}</p>
        </article>

        <article className="dashboard-card">
          <h3>Progresso</h3>
          <p>{progressPercentage}%</p>
        </article>
      </div>
    </section>
  );
}

export default Dashboard;
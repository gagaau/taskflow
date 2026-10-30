import type { Task } from "../../types/task";

type DashboardProps = {
  tasks: Task[];
};

function Dashboard({ tasks }: DashboardProps) {
  const totalTasks = tasks.length;
  const pendingTasks = tasks.filter((task) => task.status === "pending").length;
  const progressTasks = tasks.filter((task) => task.status === "progress").length;
  const completedTasks = tasks.filter((task) => task.status === "completed").length;

  const percentage = totalTasks > 0 ? Math.round(completedTasks / totalTasks * 100) : 0;

  return (
    <section className="dashboard" aria-label="Resumo das tarefas">
      <div className="dashboard-grid">
        <article className="dashboard-card total"><div className="kpi-top"><span>Total de tarefas</span><span className="kpi-icon">▦</span></div><strong>{totalTasks}</strong><small>Tarefas registradas</small></article>
        <article className="dashboard-card pending"><div className="kpi-top"><span>Pendentes</span><span className="kpi-icon">◷</span></div><strong>{pendingTasks}</strong><small>Aguardando início</small></article>
        <article className="dashboard-card ongoing"><div className="kpi-top"><span>Em andamento</span><span className="kpi-icon">↗</span></div><strong>{progressTasks}</strong><small>Em desenvolvimento</small></article>
        <article className="dashboard-card done"><div className="kpi-top"><span>Concluídas</span><span className="kpi-icon">✓</span></div><strong>{completedTasks}</strong><small>Entregas realizadas</small></article>
      </div>
      <div className="progress-panel"><div><div className="progress-heading"><strong>Seu progresso</strong><span>{percentage}% concluído</span></div><p>Cada tarefa finalizada é mais um passo na direção certa.</p></div><div className="progress-track" role="progressbar" aria-valuenow={percentage} aria-valuemin={0} aria-valuemax={100} aria-label="Percentual de tarefas concluídas"><div style={{ width: `${percentage}%` }} /></div></div>
    </section>
  );
}

export default Dashboard;

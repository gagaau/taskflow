"use client";

import { useEffect, useMemo, useRef, useState, useSyncExternalStore } from "react";
import Dashboard from "../Dashboard/Dashboard";
import ThemeToggle from "../ThemeToggle/ThemeToggle";
import { sairAction } from "@/app/auth-actions";
import type { AuthUser } from "@/lib/auth";
import TaskForm from "../TaskForm/TaskForm";
import TaskFilters from "../TaskFilters/TaskFilters";
import TaskList from "../TaskList/TaskList";
import {
  alterarStatusAction, criarTarefaAction, editarTarefaAction,
  excluirTarefaAction, importarTarefasAction,
} from "@/app/actions";
import type {
  NewTaskData,
  Task,
  TaskPriorityFilter,
  TaskStatusFilter,
  TaskActionResult,
} from "../../types/task";

type SortBy = "none" | "dueDateAsc" | "dueDateDesc" | "priorityHigh" | "priorityLow";

const storageKey = "taskflow-tasks";

type TaskWorkspaceProps = { initialTasks: Task[]; usuario: AuthUser };

function acompanharStorage(atualizar: () => void) {
  window.addEventListener("storage", atualizar);

  return () => window.removeEventListener("storage", atualizar);
}

function lerStorage() {
  try {
    return window.localStorage.getItem(storageKey) ?? "";
  }
  catch {
    return "";
  }
}

function lerStorageServidor() {
  return "";
}

export default function TaskWorkspace({ initialTasks, usuario }: TaskWorkspaceProps) {
  const [tasks, setTasks] = useState<Task[]>(initialTasks);
  const [importacaoConcluida, setImportacaoConcluida] = useState(false);
  const dadosLocais = useSyncExternalStore(acompanharStorage, lerStorage, lerStorageServidor);
  const tarefasAntigas = useMemo(() => {
    if (!dadosLocais || importacaoConcluida) {
      return [];
    }

    try {
      const dados: unknown = JSON.parse(dadosLocais);

      if (Array.isArray(dados) && dados.length > 0 && dados.length <= 150 && dados.every((tarefa) =>
        tarefa && typeof tarefa === "object" && typeof tarefa.id === "number" &&
        typeof tarefa.title === "string" && typeof tarefa.description === "string" &&
        typeof tarefa.category === "string" && typeof tarefa.dueDate === "string" &&
        typeof tarefa.createdAt === "string" && typeof tarefa.priority === "string" &&
        typeof tarefa.status === "string"
      )) {
        return dados as Task[];
      }
    }
    catch {
      // Dados locais inválidos não impedem a utilização do banco.
    }

    return [];
  }, [dadosLocais, importacaoConcluida]);
  const [salvando, setSalvando] = useState(false);
  const operacaoEmAndamento = useRef(false);
  const [erro, setErro] = useState(false);
  const [statusFilter, setStatusFilter] = useState<TaskStatusFilter>("all");
  const [priorityFilter, setPriorityFilter] = useState<TaskPriorityFilter>("all");
  const [searchTerm, setSearchTerm] = useState("");
  const [categoryFilter, setCategoryFilter] = useState("");
  const [sortBy, setSortBy] = useState<SortBy>("none");
  const [editingTask, setEditingTask] = useState<Task | null>(null);
  const [modalAberto, setModalAberto] = useState(false);
  const botaoAnterior = useRef<HTMLElement | null>(null);
  const [avisos, setAvisos] = useState("");

  useEffect(() => {
    if (!modalAberto) {
      return;
    }

    const overflowAnterior = document.body.style.overflow;
    document.body.style.overflow = "hidden";

    function aoPressionarTecla(event: KeyboardEvent) {
      if (event.key === "Escape" && !operacaoEmAndamento.current) {
        setModalAberto(false);
        setEditingTask(null);
        botaoAnterior.current?.focus();
      }
    }

    document.addEventListener("keydown", aoPressionarTecla);

    return () => {
      document.body.style.overflow = overflowAnterior;
      document.removeEventListener("keydown", aoPressionarTecla);
    };
  }, [modalAberto]);

  function abrirFormulario(tarefa: Task | null) {
    const elemento = document.activeElement;

    if (elemento instanceof HTMLElement) {
      botaoAnterior.current = elemento;
    }

    setEditingTask(tarefa);
    setModalAberto(true);
  }

  function fecharFormulario() {
    if (operacaoEmAndamento.current) return;
    setModalAberto(false);
    setEditingTask(null);
    botaoAnterior.current?.focus();
  }

  function controlarTab(event: React.KeyboardEvent<HTMLDivElement>) {
    if (event.key !== "Tab") {
      return;
    }

    const elementos = Array.from(event.currentTarget.querySelectorAll<HTMLElement>(
      'button:not([disabled]), input:not([disabled]), select:not([disabled]), textarea:not([disabled])'
    ));

    const primeiro = elementos[0];
    const ultimo = elementos[elementos.length - 1];

    if (!primeiro || !ultimo) {
      return;
    }

    if (event.shiftKey && document.activeElement === primeiro) {
      event.preventDefault();
      ultimo.focus();
    }
    else if (!event.shiftKey && document.activeElement === ultimo) {
      event.preventDefault();
      primeiro.focus();
    }
  }

  async function executarOperacao(operacao: () => Promise<TaskActionResult>, fecharAoSalvar = false) {
    if (operacaoEmAndamento.current) return;
    operacaoEmAndamento.current = true;
    setSalvando(true);
    setErro(false);
    setAvisos("");

    try {
      const resultado = await operacao();

      if (!resultado.ok) {
        setErro(true);
        setAvisos(resultado.error);
        return;
      }

      setTasks(resultado.tasks);
      setAvisos(resultado.message);
      if (fecharAoSalvar) {
        setModalAberto(false);
        setEditingTask(null);
        botaoAnterior.current?.focus();
      }
    }
    catch {
      setErro(true);
      setAvisos("Não foi possível concluir a operação. Tente novamente.");
    }
    finally {
      operacaoEmAndamento.current = false;
      setSalvando(false);
    }
  }

  function addTask(dados: NewTaskData) {
    void executarOperacao(() => criarTarefaAction(dados), true);
  }

  function deleteTask(id: number) {
    if (!window.confirm("Deseja realmente excluir esta tarefa?")) return;
    void executarOperacao(() => excluirTarefaAction(id));
  }

  function mudarStatus(id: number, novoStatus: Task["status"]) {
    void executarOperacao(() => alterarStatusAction(id, novoStatus));
  }

  function editarTarefa(task: Task) {
    abrirFormulario(task);
  }

  function updateTask(dados: NewTaskData) {
    if (editingTask === null) return;
    void executarOperacao(() => editarTarefaAction(editingTask.id, dados), true);
  }

  function importarDadosAntigos() {
    if (tasks.length > 0 || tarefasAntigas.length === 0) return;
    if (!window.confirm(`Importar ${tarefasAntigas.length} tarefas salvas neste navegador para o MySQL?`)) return;
    void executarOperacao(async () => {
      const resultado = await importarTarefasAction(tarefasAntigas);
      if (resultado.ok) setImportacaoConcluida(true);
      return resultado;
    });
  }

  function clearFilters() {
    setStatusFilter("all");
    setPriorityFilter("all");
    setSearchTerm("");
    setCategoryFilter("");
    setSortBy("none");
  }

  const filteredTasks = tasks.filter((task) => {
    const matchesStatus = statusFilter === "all" || task.status === statusFilter;
    const matchesPriority = priorityFilter === "all" || task.priority === priorityFilter;
    const texto = `${task.title} ${task.description}`.toLowerCase();
    const matchesSearch = texto.includes(searchTerm.trim().toLowerCase());
    const matchesCategory = task.category.toLowerCase().includes(categoryFilter.trim().toLowerCase());

    return matchesStatus && matchesPriority && matchesSearch && matchesCategory;
  });

  const priorityOrder = { high: 3, medium: 2, low: 1 };

  const visibleTasks = [...filteredTasks].sort((taskA, taskB) => {
    if (sortBy === "dueDateAsc" || sortBy === "dueDateDesc") {
      if (!taskA.dueDate) return 1;
      if (!taskB.dueDate) return -1;
      return sortBy === "dueDateAsc"
        ? taskA.dueDate.localeCompare(taskB.dueDate)
        : taskB.dueDate.localeCompare(taskA.dueDate);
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
    <div className="shell">
      <aside className="sidebar">
        <a href="#overview" className="brand" aria-label="TaskFlow, voltar ao resumo">
          <span className="brand-mark">✓</span>
          <span>task<span className="brand-accent">flow</span><small>WORKSPACE</small></span>
        </a>

        <div className="sidebar-label">ESPAÇO DE TRABALHO</div>
        <nav className="side-nav" aria-label="Navegação principal">
          <a className="nav-current" href="#overview"><span aria-hidden="true">▦</span> Visão geral</a>
          <a href="#tasks"><span aria-hidden="true">☷</span> Minhas tarefas</a>
          <button type="button" onClick={() => abrirFormulario(null)}><span aria-hidden="true">＋</span> Nova tarefa</button>
        </nav>

        <div className="sidebar-bottom">
          <div className="sidebar-note">
            <span className="note-icon">✦</span>
            <strong>Um passo de cada vez.</strong>
            <p>Planeje, acompanhe e conclua suas prioridades com mais clareza.</p>
          </div>
          <div className="sidebar-user"><span className="user-avatar">{usuario.name.slice(0, 2).toUpperCase()}</span><span><strong>{usuario.name}</strong><small>{usuario.email}</small></span></div>
          <form action={sairAction}><button type="submit" className="logout-button">Sair da conta</button></form>
        </div>
      </aside>

      <main id="overview" className="main-content">
        <div className="topbar"><span><span className="topbar-dot" /> Workspace de {usuario.name.split(" ")[0]}</span><div className="topbar-actions"><span className="topbar-mode">CONTA PROTEGIDA</span><ThemeToggle /></div></div>
        <header className="welcome">
          <div><p className="eyebrow">SUA CENTRAL DE PRODUTIVIDADE</p><h1>Organize seu dia.<br /><span>Faça acontecer.</span></h1><p>Um lugar para transformar planos em tarefas concluídas.</p></div>
          <button type="button" className="new-task-link" onClick={() => abrirFormulario(null)}>+ Nova tarefa</button>
        </header>

        {avisos !== "" && (
          <div className={`workspace-notice ${erro ? "workspace-notice-error" : ""}`} role="status" aria-live="polite">{avisos}</div>
        )}
        {tasks.length === 0 && tarefasAntigas.length > 0 && (
          <div className="import-notice">
            <span>Você tem {tarefasAntigas.length} tarefas da versão anterior salvas neste navegador.</span>
            <button type="button" disabled={salvando} onClick={importarDadosAntigos}>Importar para minha conta</button>
          </div>
        )}

        <Dashboard tasks={tasks} />

        <div className="workspace-columns">
          <section id="tasks" className="tasks-column" aria-busy={salvando} style={salvando ? { pointerEvents: "none", opacity: 0.8 } : undefined}>
            <div className="section-heading"><div><p className="eyebrow">ACOMPANHAMENTO</p><h2>Suas tarefas <span className="task-count">{visibleTasks.length}</span></h2></div><span className="section-hint">Organize suas prioridades</span></div>
            <TaskFilters
              statusFilter={statusFilter}
              priorityFilter={priorityFilter}
              searchTerm={searchTerm}
              categoryFilter={categoryFilter}
              sortBy={sortBy}
              onStatusChange={setStatusFilter}
              onPriorityChange={setPriorityFilter}
              onSearchChange={setSearchTerm}
              onCategoryChange={setCategoryFilter}
              onSortChange={setSortBy}
              onClearFilters={clearFilters}
            />
            <TaskList
              tasks={visibleTasks}
              onDelete={deleteTask}
              onComplete={(id) => mudarStatus(id, "completed")}
              onCancel={(id) => mudarStatus(id, "cancelled")}
              onReopen={(id) => mudarStatus(id, "pending")}
              onStart={(id) => mudarStatus(id, "progress")}
              onEdit={editarTarefa}
            />
          </section>

        </div>
        {modalAberto && (
          <div
            className="modal-overlay"
            onMouseDown={(event) => {
              if (event.target === event.currentTarget && !salvando) {
                fecharFormulario();
              }
            }}
          >
            <div
              className="task-modal"
              role="dialog"
              aria-modal="true"
              aria-labelledby="modal-title"
              onKeyDown={controlarTab}
            >
              <div className="modal-heading">
                <div>
                  <p className="eyebrow">GERENCIAMENTO DE TAREFAS</p>
                  <h2 id="modal-title">{editingTask === null ? "Nova tarefa" : "Editar tarefa"}</h2>
                  <p>{editingTask === null ? "Preencha os detalhes e adicione ao seu planejamento." : "Atualize os dados e salve as alterações."}</p>
                </div>
                <button type="button" className="modal-close" onClick={fecharFormulario} aria-label="Fechar formulário">×</button>
              </div>
              {erro && <p className="modal-error" role="alert">{avisos}</p>}
              <TaskForm
                key={editingTask?.id ?? "new"}
                editingTask={editingTask}
                salvando={salvando}
                onAddTask={addTask}
                onUpdateTask={updateTask}
                onCancelEdit={fecharFormulario}
              />
            </div>
          </div>
        )}

        <footer className="app-footer">TaskFlow <span>•</span> Organize melhor. Conquiste mais.</footer>

      </main>
    </div>
  );
}

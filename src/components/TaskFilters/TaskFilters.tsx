import type { TaskPriorityFilter, TaskStatusFilter } from "../../types/task";

type SortBy =
  | "none"
  | "dueDateAsc"
  | "dueDateDesc"
  | "priorityHigh"
  | "priorityLow";

type TaskFiltersProps = {
  statusFilter: TaskStatusFilter;
  priorityFilter: TaskPriorityFilter;
  searchTerm: string;
  categoryFilter: string;
  sortBy: SortBy;
  onStatusChange: (status: TaskStatusFilter) => void;
  onPriorityChange: (priority: TaskPriorityFilter) => void;
  onSearchChange: (search: string) => void;
  onCategoryChange: (category: string) => void;
  onSortChange: (sort: SortBy) => void;
  onClearFilters: () => void;
};

function TaskFilters({
  statusFilter,
  priorityFilter,
  searchTerm,
  categoryFilter,
  sortBy,
  onStatusChange,
  onPriorityChange,
  onSearchChange,
  onCategoryChange,
  onSortChange,
  onClearFilters,
}: TaskFiltersProps) {
  return (
    <section className="task-filters">
      <h2>Filtros</h2>

      <div className="filters-grid">
        <div className="filter-field">
          <label htmlFor="searchTerm">Buscar tarefa</label>
          <input
            id="searchTerm"
            type="text"
            placeholder="Digite o título da tarefa"
            value={searchTerm}
            onChange={(event) => onSearchChange(event.target.value)}
          />
        </div>

        <div className="filter-field">
          <label htmlFor="statusFilter">Status</label>
          <select
            id="statusFilter"
            value={statusFilter}
            onChange={(event) =>
              onStatusChange(event.target.value as TaskStatusFilter)
            }
          >
            <option value="all">Todos</option>
            <option value="pending">Pendente</option>
            <option value="progress">Em andamento</option>
            <option value="completed">Concluída</option>
            <option value="cancelled">Cancelada</option>
          </select>
        </div>

        <div className="filter-field">
          <label htmlFor="priorityFilter">Prioridade</label>
          <select
            id="priorityFilter"
            value={priorityFilter}
            onChange={(event) =>
              onPriorityChange(event.target.value as TaskPriorityFilter)
            }
          >
            <option value="all">Todas</option>
            <option value="low">Baixa</option>
            <option value="medium">Média</option>
            <option value="high">Alta</option>
          </select>
        </div>

        <div className="filter-field">
          <label htmlFor="categoryFilter">Categoria</label>
          <input
            id="categoryFilter"
            type="text"
            placeholder="Digite a categoria"
            value={categoryFilter}
            onChange={(event) => onCategoryChange(event.target.value)}
          />
        </div>

        <div className="filter-field">
          <label htmlFor="sortBy">Ordenar</label>
          <select
            id="sortBy"
            value={sortBy}
            onChange={(event) => onSortChange(event.target.value as SortBy)}
          >
            <option value="none">Sem ordenação</option>
            <option value="dueDateAsc">Prazo mais próximo</option>
            <option value="dueDateDesc">Prazo mais distante</option>
            <option value="priorityHigh">Prioridade alta primeiro</option>
            <option value="priorityLow">Prioridade baixa primeiro</option>
          </select>
        </div>
      </div>

      <button
        className="btn btn-secondary"
        type="button"
        onClick={onClearFilters}
      >
        Limpar filtros
      </button>
    </section>
  );
}

export default TaskFilters;
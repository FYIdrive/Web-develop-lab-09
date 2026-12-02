import TodoItem from './TodoItem.jsx'

const EMPTY_MESSAGES = {
  all: 'Список пока пуст. Добавьте первую задачу, чтобы начать.',
  active: 'Активных задач нет.',
  completed: 'Выполненных задач пока нет.',
}

function EmptyState({ icon = '✓', children, isError = false }) {
  return (
    <div
      className={`empty-state${isError ? ' error-state' : ''}`}
      role={isError ? 'alert' : undefined}
    >
      <div className="empty-icon">{icon}</div>
      <p>{children}</p>
    </div>
  )
}

function TodoList({
  todos,
  totalCount,
  filter,
  isSearchActive,
  searchError,
  highlight,
  onToggle,
  onDelete,
  onEdit,
}) {
  // приоритет состояний: ошибка поиска → пустой поиск → пустой фильтр
  if (searchError) {
    return (
      <EmptyState icon="!" isError>
        {searchError}
      </EmptyState>
    )
  }

  if (todos.length === 0) {
    if (isSearchActive) {
      return <EmptyState icon="?">По вашему запросу задачи не найдены</EmptyState>
    }
    const message =
      totalCount === 0 ? EMPTY_MESSAGES.all : (EMPTY_MESSAGES[filter] ?? EMPTY_MESSAGES.all)
    return <EmptyState>{message}</EmptyState>
  }

  return (
    <ul className="todo-list">
      {todos.map((todo) => (
        <TodoItem
          key={todo.id}
          todo={todo}
          highlight={highlight}
          onToggle={onToggle}
          onDelete={onDelete}
          onEdit={onEdit}
        />
      ))}
    </ul>
  )
}

export default TodoList

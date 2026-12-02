const OPTIONS = [
  ['all', 'Все'],
  ['active', 'Активные'],
  ['completed', 'Выполненные'],
]

function TodoFilters({ filter, onChange, counts }) {
  return (
    <div className="filters" role="group" aria-label="Фильтр задач">
      {OPTIONS.map(([key, label]) => (
        <button
          key={key}
          type="button"
          className={`filter ${filter === key ? 'selected' : ''}`}
          aria-pressed={filter === key}
          onClick={() => onChange(key)}
        >
          {label}
          <span>{counts[key]}</span>
        </button>
      ))}
    </div>
  )
}

export default TodoFilters

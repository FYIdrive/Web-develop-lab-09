import { useRef } from 'react'

function TodoSearch({ value, onChange, isSearching, history, onClearHistory }) {
  const inputRef = useRef(null)

  function handleClear() {
    onChange('')
    inputRef.current?.focus() // доп. задание: вернуть фокус в поле
  }

  function handleKeyDown(event) {
    if (event.key === 'Escape') {
      event.preventDefault()
      onChange('')
    }
  }

  function handlePickHistory(query) {
    onChange(query)
    inputRef.current?.focus()
  }

  return (
    <div className="todo-search-block">
      <div className="todo-search">
        <div className="todo-search-field">
          <input
            ref={inputRef}
            type="search"
            className="todo-input todo-search-input"
            value={value}
            onChange={(event) => onChange(event.target.value)}
            onKeyDown={handleKeyDown}
            placeholder="Поиск по задачам…"
            aria-label="Поиск по задачам"
          />
          <span className="search-status" aria-live="polite">
            {isSearching ? 'Поиск...' : ''}
          </span>
        </div>
        {value !== '' && (
          <button type="button" className="search-clear" onClick={handleClear}>
            Очистить
          </button>
        )}
      </div>

      {history.length > 0 && (
        <div className="search-history" aria-label="История поиска">
          <span className="search-history-label">Недавние:</span>
          {history.map((query) => (
            <button
              key={query}
              type="button"
              className="history-tag"
              onClick={() => handlePickHistory(query)}
            >
              {query}
            </button>
          ))}
          <button type="button" className="history-clear" onClick={onClearHistory}>
            Очистить историю
          </button>
        </div>
      )}
    </div>
  )
}

export default TodoSearch

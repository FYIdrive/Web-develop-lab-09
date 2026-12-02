import { useEffect, useMemo, useState } from 'react'
import './App.css'
import { STORAGE_KEY, readStoredTodos, searchTodos } from './api/todosApi.js'
import TodoFilters from './components/TodoFilters.jsx'
import TodoForm from './components/TodoForm.jsx'
import TodoList from './components/TodoList.jsx'
import TodoSearch from './components/TodoSearch.jsx'
import { useDebounce } from './hooks/useDebounce.js'

const HISTORY_KEY = 'searchHistory'
const HISTORY_LIMIT = 5

function readHistory() {
  try {
    const parsed = JSON.parse(localStorage.getItem(HISTORY_KEY) ?? '[]')
    return Array.isArray(parsed) ? parsed.filter((item) => typeof item === 'string') : []
  } catch {
    return []
  }
}

function App() {
  const [todos, setTodos] = useState(readStoredTodos)
  const [filter, setFilter] = useState('all')

  // поиск
  const [searchQuery, setSearchQuery] = useState('') // обновляется мгновенно
  const [searchResults, setSearchResults] = useState(null) // null — поиск не выполнялся
  const [isSearching, setIsSearching] = useState(false)
  const [searchError, setSearchError] = useState('')
  const [searchHistory, setSearchHistory] = useState(readHistory)

  // trim() до debounce: пробелы в конце строки не вызывают лишний запрос
  const trimmedQuery = searchQuery.trim()
  const debouncedQuery = useDebounce(trimmedQuery, 300)

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(todos))
    } catch {
      /* storage may be unavailable */
    }
  }, [todos])

  useEffect(() => {
    try {
      localStorage.setItem(HISTORY_KEY, JSON.stringify(searchHistory))
    } catch {
      /* storage may be unavailable */
    }
  }, [searchHistory])

  // Запрос уходит только когда меняется debouncedQuery (не чаще 1 раза за 300 мс паузы)
  useEffect(() => {
    if (!debouncedQuery) {
      setSearchResults(null)
      setIsSearching(false)
      setSearchError('')
      return undefined
    }

    const controller = new AbortController()
    setIsSearching(true)
    setSearchError('')

    searchTodos(debouncedQuery, { signal: controller.signal })
      .then((matched) => {
        setSearchResults(matched)
        setIsSearching(false)
        // доп. задание: история из 5 последних успешных запросов без повторов
        setSearchHistory((current) =>
          [debouncedQuery, ...current.filter((item) => item !== debouncedQuery)].slice(
            0,
            HISTORY_LIMIT,
          ),
        )
      })
      .catch((err) => {
        if (err.name === 'AbortError') return // устаревший запрос — игнорируем
        setSearchError(err.message || 'Не удалось выполнить поиск задач')
        setIsSearching(false)
      })

    // cleanup: при новом debouncedQuery старый запрос отменяется (защита от гонки)
    return () => controller.abort()
  }, [debouncedQuery])

  const isSearchActive = Boolean(trimmedQuery) && Boolean(debouncedQuery)

  // Результаты поиска синхронизируем с актуальным todos по id через Map
  const visibleBaseTodos = useMemo(() => {
    if (!isSearchActive || searchResults === null) return todos
    const todosById = new Map(todos.map((todo) => [todo.id, todo]))
    return searchResults.map((item) => todosById.get(item.id)).filter(Boolean)
  }, [isSearchActive, searchResults, todos])

  const counts = useMemo(
    () => ({
      all: todos.length,
      active: todos.filter((todo) => !todo.completed).length,
      completed: todos.filter((todo) => todo.completed).length,
    }),
    [todos],
  )

  const filteredTodos = useMemo(
    () =>
      visibleBaseTodos.filter(
        (todo) => filter === 'all' || (filter === 'active' ? !todo.completed : todo.completed),
      ),
    [visibleBaseTodos, filter],
  )

  const addTodo = (text) =>
    setTodos((current) => [
      ...current,
      { id: `${Date.now()}-${Math.random().toString(36).slice(2, 8)}`, text, completed: false },
    ])
  const toggleTodo = (id) =>
    setTodos((current) =>
      current.map((todo) => (todo.id === id ? { ...todo, completed: !todo.completed } : todo)),
    )
  const deleteTodo = (id) => setTodos((current) => current.filter((todo) => todo.id !== id))
  const editTodo = (id, text) =>
    setTodos((current) => current.map((todo) => (todo.id === id ? { ...todo, text } : todo)))
  const clearCompleted = () => setTodos((current) => current.filter((todo) => !todo.completed))

  return (
    <main className="app-shell">
      <header className="topbar">
        <a className="brand" href="#">
          <span className="brand-mark">✓</span>
          <span>
            дела<span className="brand-dot">.</span>
          </span>
        </a>
        <span className="top-note">Планируй проще</span>
      </header>

      <section className="workspace">
        <div className="intro">
          <span className="eyebrow">ТВОЁ ПРОСТРАНСТВО ДЛЯ ИДЕЙ</span>
          <h1>
            Дела под
            <br />
            <span>контролем.</span>
          </h1>
          <p>
            Небольшие шаги каждый день —
            <br />
            большие перемены со временем.
          </p>
        </div>

        <section className="todo-card" aria-label="Список задач">
          <div className="card-heading">
            <div>
              <span className="section-label">МОЙ СПИСОК</span>
              <h2>
                На сегодня <span className="sparkle">✳</span>
              </h2>
            </div>
            <div className="task-total">
              <strong>{counts.active}</strong>
              <span>осталось</span>
            </div>
          </div>

          <TodoForm onAdd={addTodo} />

          <TodoSearch
            value={searchQuery}
            onChange={setSearchQuery}
            isSearching={isSearching}
            history={searchHistory}
            onClearHistory={() => setSearchHistory([])}
          />

          <div className="list-toolbar">
            <TodoFilters filter={filter} onChange={setFilter} counts={counts} />
            <span className="list-count" aria-live="polite">
              {isSearchActive && searchResults !== null
                ? `Найдено: ${filteredTodos.length} из ${counts.all}`
                : `${counts.all} ${counts.all === 1 ? 'задача' : 'задач'}`}
            </span>
          </div>

          <TodoList
            todos={filteredTodos}
            totalCount={counts.all}
            filter={filter}
            isSearchActive={isSearchActive}
            searchError={isSearchActive ? searchError : ''}
            highlight={isSearchActive ? debouncedQuery : ''}
            onToggle={toggleTodo}
            onDelete={deleteTodo}
            onEdit={editTodo}
          />

          {counts.completed > 0 && (
            <button className="clear-button" onClick={clearCompleted}>
              Удалить выполненные <span>({counts.completed})</span>
            </button>
          )}
        </section>

        <footer className="footer">
          <span>ОДИН ДЕНЬ · ОДНА ЗАДАЧА · ОДИН ШАГ ВПЕРЁД</span>
          <span>ДАННЫЕ СОХРАНЯЮТСЯ АВТОМАТИЧЕСКИ</span>
        </footer>
      </section>
    </main>
  )
}

export default App

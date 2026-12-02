import { useState } from 'react'
import { validateTodoTitle } from '../utils/todoValidation.js'

// Доп. задание: подсветка совпадения тегом <mark> без RegExp
function highlightMatch(text, query) {
  const normalized = query.trim().toLowerCase()
  if (!normalized) return text

  const index = text.toLowerCase().indexOf(normalized)
  if (index === -1) return text

  const before = text.slice(0, index)
  const match = text.slice(index, index + normalized.length)
  const after = text.slice(index + normalized.length)

  return (
    <>
      {before}
      <mark>{match}</mark>
      {after}
    </>
  )
}

function TodoItem({ todo, onToggle, onDelete, onEdit, highlight = '' }) {
  const [isEditing, setIsEditing] = useState(false)
  const [draft, setDraft] = useState(todo.text)
  const [editError, setEditError] = useState('')

  const errorId = `todo-edit-error-${todo.id}`

  function startEditing() {
    setDraft(todo.text)
    setEditError('')
    setIsEditing(true)
  }

  function cancelEditing() {
    setDraft(todo.text)
    setEditError('')
    setIsEditing(false)
  }

  function finishEditing() {
    const error = validateTodoTitle(draft)
    if (error) {
      // сохранение заблокировано, показываем ошибку под полем
      setEditError(error)
      return
    }

    const value = draft.trim()
    if (value !== todo.text) onEdit(todo.id, value)
    setEditError('')
    setIsEditing(false)
  }

  function handleChange(event) {
    const value = event.target.value
    setDraft(value)
    // если ошибка уже показана — пересчитываем её при вводе
    if (editError) setEditError(validateTodoTitle(value))
  }

  function handleKeyDown(event) {
    if (event.key === 'Enter') finishEditing()
    if (event.key === 'Escape') cancelEditing()
  }

  const itemClass = [
    'todo-item',
    todo.completed ? 'is-complete' : '',
    isEditing ? 'is-editing' : '',
  ].join(' ')

  return (
    <li className={itemClass}>
      <label className="todo-check">
        <input
          type="checkbox"
          checked={todo.completed}
          onChange={() => onToggle(todo.id)}
          aria-label={`Отметить выполненной: ${todo.text}`}
        />
        <span className="custom-check" />
      </label>

      {isEditing ? (
        <div className="todo-edit-field">
          <input
            className={`todo-edit todo-edit-input${editError ? ' is-invalid' : ''}`}
            value={draft}
            onChange={handleChange}
            onBlur={finishEditing}
            onKeyDown={handleKeyDown}
            aria-label="Редактировать задачу"
            aria-invalid={Boolean(editError)}
            aria-describedby={editError ? errorId : undefined}
            autoFocus
            onFocus={(event) => event.target.select()}
          />
          {editError && (
            <p id={errorId} className="form-error edit-error" role="alert">
              {editError}
            </p>
          )}
        </div>
      ) : (
        <span
          className="todo-text"
          onDoubleClick={startEditing}
          title="Дважды кликните, чтобы изменить"
        >
          {highlightMatch(todo.text, highlight)}
        </span>
      )}

      <button
        className="delete-button"
        onClick={() => onDelete(todo.id)}
        aria-label={`Удалить: ${todo.text}`}
        title="Удалить задачу"
      >
        ×
      </button>
    </li>
  )
}

export default TodoItem

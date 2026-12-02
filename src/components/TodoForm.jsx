import { useRef, useState } from 'react'
import { MAX_TODO_LENGTH, validateTodoTitle } from '../utils/todoValidation.js'

function TodoForm({ onAdd }) {
  const [text, setText] = useState('')
  const [touched, setTouched] = useState(false) // поле теряло фокус
  const [hasSubmitted, setHasSubmitted] = useState(false) // была попытка отправки
  const inputRef = useRef(null)

  const error = validateTodoTitle(text)
  const isTooLong = text.length > MAX_TODO_LENGTH
  const isNearLimit = text.length >= MAX_TODO_LENGTH - 15 && !isTooLong
  // превышение лимита показываем сразу, пустое поле — только после blur или submit
  const showError = Boolean(error) && (isTooLong || touched || hasSubmitted)
  const describedBy = showError ? 'todo-form-error todo-form-counter' : 'todo-form-counter'

  function handleSubmit(event) {
    event.preventDefault()

    if (error) {
      setHasSubmitted(true)
      inputRef.current?.focus() // доп. задание: фокус обратно в поле
      return
    }

    onAdd(text.trim())
    setText('')
    setTouched(false)
    setHasSubmitted(false)
  }

  const counterClass = `char-counter${isTooLong ? ' is-over' : isNearLimit ? ' is-near' : ''}`

  return (
    <form className="todo-form-wrapper" onSubmit={handleSubmit} noValidate>
      <div className="todo-form">
        <input
          ref={inputRef}
          id="new-task"
          className={`todo-input${showError ? ' is-invalid' : ''}`}
          value={text}
          onChange={(event) => setText(event.target.value)}
          onBlur={() => setTouched(true)}
          placeholder="Например, подготовить отчёт…"
          aria-label="Текст новой задачи"
          aria-invalid={showError}
          aria-describedby={describedBy}
        />
        <button className="add-button" type="submit" disabled={isTooLong}>
          <span>＋</span> Добавить
        </button>
      </div>

      <div className="todo-form-meta">
        {showError ? (
          <p id="todo-form-error" className="form-error" role="alert">
            {error}
          </p>
        ) : (
          <span className="form-hint">Enter — добавить задачу</span>
        )}
        <span id="todo-form-counter" className={counterClass}>
          {text.length} / {MAX_TODO_LENGTH}
        </span>
      </div>
    </form>
  )
}

export default TodoForm

// Mock-API: имитирует сервер, но читает задачи из localStorage
export const STORAGE_KEY = 'todos'
const MOCK_DELAY_MS = 250

export function readStoredTodos() {
  try {
    const saved = localStorage.getItem(STORAGE_KEY)
    const parsed = saved ? JSON.parse(saved) : []
    if (!Array.isArray(parsed)) return []

    return parsed
      .filter((item) => item && typeof item.text === 'string' && item.id != null)
      .map((item) => ({ ...item, completed: Boolean(item.completed) }))
  } catch {
    // битый JSON или недоступный localStorage
    return []
  }
}

function createAbortError() {
  return new DOMException('Поиск отменён', 'AbortError')
}

/**
 * Асинхронный поиск задач по подстроке.
 * Поддерживает AbortSignal так же, как fetch(url, { signal }).
 */
export function searchTodos(query, { signal } = {}) {
  const normalized = query.trim().toLowerCase()

  return new Promise((resolve, reject) => {
    // запрос отменили ещё до старта
    if (signal?.aborted) {
      reject(createAbortError())
      return
    }

    console.info(`[API] searchTodos("${normalized}")`)

    const onAbort = () => {
      clearTimeout(timerId)
      reject(createAbortError())
    }

    const timerId = setTimeout(() => {
      signal?.removeEventListener('abort', onAbort)
      const todos = readStoredTodos()
      const matched = normalized
        ? todos.filter((todo) => todo.text.toLowerCase().includes(normalized))
        : todos
      resolve(matched)
    }, MOCK_DELAY_MS)

    signal?.addEventListener('abort', onAbort, { once: true })
  })
}

export const MAX_TODO_LENGTH = 100

/**
 * Проверяет название задачи.
 * Возвращает текст ошибки или пустую строку, если всё в порядке.
 * Чистая функция без React — используется в TodoForm и TodoItem.
 */
export function validateTodoTitle(rawValue) {
  const trimmed = rawValue.trim()

  // trim() отсекает и пустую строку, и строку из одних пробелов ("   ")
  if (!trimmed) {
    return 'Название задачи не может быть пустым'
  }

  // Длину считаем по исходной строке, чтобы она совпадала со счётчиком в UI
  if (rawValue.length > MAX_TODO_LENGTH) {
    return `Максимальная длина — ${MAX_TODO_LENGTH} символов (сейчас ${rawValue.length})`
  }

  return ''
}

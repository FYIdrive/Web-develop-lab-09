import { useEffect, useState } from 'react'

/**
 * Возвращает value с задержкой: новое значение появляется только
 * после того, как value не менялось delay миллисекунд.
 */
export function useDebounce(value, delay = 300) {
  const [debouncedValue, setDebouncedValue] = useState(value)

  useEffect(() => {
    const timerId = setTimeout(() => {
      setDebouncedValue(value)
    }, delay)

    // cleanup: при следующем изменении value старый таймер уничтожается
    return () => clearTimeout(timerId)
  }, [value, delay])

  return debouncedValue
}

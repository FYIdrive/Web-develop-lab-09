# Лабораторная работа №9

**Валидация формы создания задачи и оптимизация поиска с помощью debounce в React**

## Что сделано
- `src/utils/todoValidation.js` — `MAX_TODO_LENGTH = 100`, `validateTodoTitle()` (пустые строки и пробелы, мягкий лимит длины).
- `src/components/TodoForm.jsx` — управляемая форма, флаги `touched` / `hasSubmitted`, счётчик `N / 100`, `aria-invalid`, `aria-describedby`, `role="alert"`, `noValidate`.
- `src/components/TodoItem.jsx` — валидация inline-редактирования, подсветка совпадения `<mark>`.
- `src/hooks/useDebounce.js` — хук `useDebounce(value, 300)`.
- `src/api/todosApi.js` — mock-API `searchTodos(query, { signal })` с задержкой 250 мс и поддержкой `AbortSignal`.
- `src/components/TodoSearch.jsx` — поле поиска, кнопка «Очистить», индикатор «Поиск...», Escape, история поиска.
- `src/App.jsx` — `searchQuery` → `debouncedQuery` → запрос с `AbortController`, синхронизация результатов через `Map`.

## Дополнительные задания
- Счётчик «Найдено: X из Y» и подсветка совпадения тегом `<mark>` (без RegExp).
- Возврат фокуса через `useRef` (после «Очистить» и при невалидной отправке формы), сброс поиска по Escape.
- История из 5 последних успешных запросов в `localStorage`.

## Запуск
```bash
npm install
npm run dev
npm run lint
npm run build
```

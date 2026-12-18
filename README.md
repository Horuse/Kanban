# Kanban

Дошка задач на Next.js (App Router). Дані беруться з [DummyJSON](https://dummyjson.com) (`todos`, `users`).

- Демо: https://kanban-pi-lac.vercel.app/

## Запуск

```bash
npm install
cp .env.example .env.local
npm run dev
```

| Команда                | Що робить                  |
| ---------------------- | -------------------------- |
| `npm run dev`          | dev-сервер                 |
| `npm run build`        | production-збірка          |
| `npm run lint`         | ESLint                     |
| `npm run format:check` | перевірка Prettier         |
| `npm run typecheck`    | TypeScript (`strict`)      |
| `npm test`             | Vitest + React Testing Lib |

Змінна середовища: `NEXT_PUBLIC_API_URL` (за замовчуванням `https://dummyjson.com`).

## Можливості

- Дошка з колонками To do / In progress / In review / Done, перетягування карток у будь-яке місце колонки (`@dnd-kit/react`), пошук за назвою.
- Сторінка задачі `/tasks/[id]`: редактор Tiptap, панель властивостей (статус, виконавець, теги, дедлайн, пріоритет, складність), редагування й видалення.
- Форма створення й редагування: React Hook Form + Zod.
- Сторінка `/members`: навантаження команди (задачі за статусами, прострочені, термінові) і пошук за іменем.
- Стани loading, error (з повтором) і empty, сторінка `not-found`.

## Стек

Next.js, React, TypeScript (`strict`), Tailwind CSS, shadcn/ui, TanStack Query, Zustand, React Hook Form, Zod, Tiptap, dnd-kit, Vitest, React Testing Library.

## Дерево компонентів

```mermaid
graph TD
    Layout[RootLayout] --> Providers
    Providers --> Header
    Providers --> Pages

    Pages --> Board
    Pages --> TaskDetail
    Pages --> Members

    Board --> Column
    Column --> SortableTask
    SortableTask --> TaskCard
    Board --> TaskFormDialog
    TaskFormDialog --> TaskForm

    TaskDetail --> TaskEditor
    TaskDetail --> TaskSettings
    TaskDetail --> TaskFormDialog

    TaskForm --> OptionSelect
    TaskSettings --> OptionSelect
```

## Потік даних

```mermaid
flowchart LR
    API[(DummyJSON)] -->|fetch + signal| Api[lib/api.ts]
    Api --> Query[TanStack Query<br/>useQuery / useMutation]
    Store[(Zustand + localStorage<br/>overrides, created, removed, order)] --> Hooks[hooks/useTasks.ts]
    Query --> Hooks
    Hooks -->|buildTasks| UI[Components]
    UI -->|mutate| Query
    UI -->|setOrder, addTask, updateTask| Store
    Query -->|invalidateQueries| Query
```

DummyJSON не зберігає записи й має лише поля `todo`, `completed`, `userId`. Тому серверні дані зливаються з локальним шаром у Zustand: статус, пріоритет, складність, теги, дедлайн, опис, локально створені задачі, видалені id та порядок карток. Запити POST, PUT, DELETE усе одно виконуються, а відповідь сервера обробляється як справжня (успіх і помилка показуються у формі).

## Структура

```
src/
  app/            маршрути: /, /members, /tasks/[id], not-found
  components/     UI-компоненти, shadcn у ui/
  hooks/          useTasks (запити й мутації), useDocumentTitle
  lib/            api, store, types, tasks (злиття даних), board (dnd)
  test/           налаштування Vitest
```

## Відповідність вимогам

| Рівень | Що зроблено                                                                                                                                |
| ------ | ------------------------------------------------------------------------------------------------------------------------------------------ |
| E      | Компоненти з props, `useState`/`useEffect`, списки з `key`, контрольований пошук, lint і Prettier                                          |
| D      | Динамічний маршрут `[id]`, `not-found`, окремий модуль `lib/api.ts`, loading/error/empty, скасування через `signal`, `NEXT_PUBLIC_API_URL` |
| C      | Кастомні хуки (`useBoard`, `useAssigneeOptions`, `useDocumentTitle`), RHF + Zod з `aria-invalid` і `aria-describedby`, POST/PUT/DELETE     |
| B      | Zustand (`lib/store.ts`), патерн Compound Components (`TaskCard`)                                                                          |
| A      | TanStack Query (`queryKey`, мутації, інвалідація, optimistic update), `React.memo`, Vitest + RTL, `strict` без `any`                       |

### Compound Components: `TaskCard`

`TaskCard` дає контекст із задачею та виконавцем, а `TaskCard.Title`, `TaskCard.Badges` і `TaskCard.Footer` читають його без прокидання props. Картка використовується на дошці в `SortableTask`. Без патерна вийшов би один компонент із набором булевих props (`showFooter`, `compact`).

### Кастомні хуки

- `useBoard` тримає стан дошки: пошук, колонки, перетягування та збереження порядку. `Board` лишається лише розміткою.
- `useAssigneeOptions` будує список виконавців для двох форм.
- `useDocumentTitle` оновлює заголовок вкладки, використовується в трьох компонентах.

### Мемоізація

`SortableTask` обгорнутий у `React.memo`. Під час перетягування ререндериться лише картка, яка змінила місце, а не всі.

Вимірювання React Profiler (Board, перетягування однієї картки, 24 задачі):

| Варіант    | Commit duration | Кількість ререндерів карток |
| ---------- | --------------- | --------------------------- |
| Без `memo` | _TODO_          | _TODO_                      |
| З `memo`   | _TODO_          | _TODO_                      |

### Доступність

- axe DevTools: _TODO: результат, очікується 0 порушень_
- Сценарій лише з клавіатури (створити задачу, відкрити, змінити статус через Select, видалити): _TODO: результат_

### Тести

`npm test`. Перевіряються модуль API (мок `fetch`, передача `signal`, `ApiError`) і форма (`aria-invalid`, POST, помилка сервера).

## Використання AI

Для чого використовувався AI:

- Написання тестів і налаштування тестового середовища.
- Пошук і виправлення багів, наприклад перетягування карток у dnd-kit і розмітка списку завдань у Tiptap.
- Питання щодо роботи з бібліотеками та їхніми API.
- Markdown у README і діаграми Mermaid.

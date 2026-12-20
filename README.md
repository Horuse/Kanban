# Kanban

Дошка задач на Next.js (App Router). Дані беруться з [DummyJSON](https://dummyjson.com) (`todos`, `users`).

Заявлений рівень: **B** (вимоги рівнів E, D, C і B).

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

Змінна середовища `NEXT_PUBLIC_API_URL`, за замовчуванням `https://dummyjson.com`.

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
flowchart TD
    RootLayout --> Header
    RootLayout --> Providers
    Providers --> Board
    Providers --> TaskDetail
    Providers --> Members

    Board --> BoardSearch
    Board --> NewTaskButton
    Board --> BoardColumns
    NewTaskButton --> TaskFormDialog
    TaskFormDialog --> TaskForm
    TaskForm --> OptionSelect
    BoardColumns --> DragDropProvider
    DragDropProvider --> Column
    Column --> SortableTask
    SortableTask --> TaskCard
    TaskCard --> TitleBadgesFooter["TaskCard.Title, Badges, Footer"]

    TaskDetail --> TaskActions
    TaskDetail --> TaskEditor
    TaskDetail --> TaskSettings
    TaskActions --> TaskFormDialog2["TaskFormDialog"]
    TaskEditor --> EditorToolbar
    TaskSettings --> OptionSelect2["OptionSelect"]

    Members --> UserAvatar
```

_Рис. 1. Дерево компонентів застосунку (після рефакторингу)._

## Діаграма потоку даних

Діаграми показують, де живе стан і як дані рухаються між компонентами. Дошка показана до й після рефакторингу, решта екранів у поточному стані. Компоненти без стану (`Header`, `Loading`, `ErrorMessage`, `Empty`, `ui/`) пропущені.

| Позначення                               | Значення                                                                          |
| ---------------------------------------- | --------------------------------------------------------------------------------- |
| жовтий блок                              | компонент або хук зі станом                                                       |
| синій блок                               | читає дані через хук (`useUserMap`, `useUpdateTask`, `useAssigneeOptions`)        |
| червоний блок                            | проблемний: prop drilling або забагато обов'язків                                 |
| білий блок                               | простий презентаційний компонент                                                  |
| фіолетовий блок                          | зовнішнє джерело: Zustand (`localStorage`) і TanStack Query (запити до DummyJSON) |
| суцільна стрілка вниз                    | props від батьківського компонента до дочірнього                                  |
| пунктирна стрілка вгору з `↑`            | подія: колбек, який викликає дочірній компонент (`onChange`, `onOpenChange`)      |
| пунктирна стрілка вниз                   | значення через контекст React                                                     |
| двостороння стрілка до Zustand або Query | компонент читає дані зі сховища й пише в нього                                    |

### Екран дошки до рефакторингу (коміт `f68e59e`)

```mermaid
flowchart TB
    classDef problem fill:#fee2e2,stroke:#dc2626,color:#111
    classDef state fill:#fef3c7,stroke:#d97706,color:#111
    classDef hook fill:#dbeafe,stroke:#2563eb,color:#111
    classDef plain fill:#fff,stroke:#78716c,color:#111
    classDef ext fill:#ede9fe,stroke:#7c3aed,color:#111
    RootLayout["RootLayout<br/>layout.tsx"]:::plain
    RootLayout -->|children| Providers
    Providers["Providers<br/>QueryClientProvider, rehydrate Zustand"]:::state
    Providers -->|children| HomePage
    HomePage["HomePage<br/>page.tsx"]:::plain
    HomePage -->|"без props"| Board
    Board["Board<br/>useState: search, creating, dragged<br/>useTasksWithUsers(), useUpdateTask()<br/>saveOrder, DnD-обробники"]:::problem
    Board -->|"sensors, onDragOver, onDragEnd"| DDP
    DDP["DragDropProvider<br/>dnd-kit"]:::plain
    DDP -.->|"↑ onDragOver(event), onDragEnd(event)"| Board
    Board -->|"open, onOpenChange"| TaskFormDialog
    TaskFormDialog -.->|"↑ onOpenChange(false)"| Board
    DDP -->|"children: Column ×4 (props від Board: status, ids, tasks (Map), users (Map))"| Column
    Column["Column ×4<br/>useDroppable<br/>передає далі tasks, users"]:::problem
    Column -->|"task, assignee, status, index"| SortableTask
    SortableTask["SortableTask ×N<br/>useSortable, memo"]:::plain
    SortableTask -->|"task, assignee"| TaskCard
    TaskCard["TaskCard (Root)<br/>TaskCardContext: task, assignee"]:::state
    TaskCard -.->|TaskCardContext| TaskCardParts
    TaskCardParts["TaskCard.Title / Badges / Footer<br/>useTaskCard()"]:::plain
    TaskFormDialog["TaskFormDialog"]:::plain
    TaskFormDialog -->|"task?"| TaskForm
    TaskForm["TaskForm<br/>useForm (React Hook Form) + Zod<br/>useCreateTask(), useUpdateTask()<br/>useAssigneeOptions()"]:::state
    TaskForm -->|"id, value, options, onChange"| OptionSelect
    OptionSelect -.->|"↑ onChange(value)"| TaskForm
    OptionSelect["OptionSelect"]:::plain
    TaskForm -->|"addTask, updateTask"| Store
    TaskForm <-->|"читає users<br/>пише POST, PUT, invalidate todos"| Query
    Store[("Zustand kanban-tasks (localStorage)<br/>overrides, created, removed, order")]:::ext
    Query[("TanStack Query<br/>users, todos/list, todos/detail/id")]:::ext

    Board <-->|"читає overrides, created, removed, order<br/>пише setOrder, updateTask"| Store
    Board <-->|"читає todos/list, users<br/>пише PUT status, invalidate todos"| Query
```

_Рис. 2. Потік даних екрана дошки до рефакторингу (коміт `f68e59e`)._

**Знайдені проблеми**

1. `Board` робить забагато. Він завантажує дані, тримає пошук і перетягування, зберігає порядок і малює інтерфейс, тому будь-яка зміна стану перерендерює його весь.
2. `Column` лише передає далі дві `Map`, які потрібні тільки щоб знайти одну задачу й одного користувача. Це prop drilling.

### Рефакторинг

- `Board` став розміткою без стану. Пошук переїхав у `BoardSearch`, діалог створення в `NewTaskButton`, а решту логіки взяв `BoardColumns` через два хуки. `useBoardColumns` готує колонки, `useBoardDnd` керує перетягуванням.
- `Column` отримує готовий масив `tasks`, а `SortableTask` сам бере виконавця через `useUserMap`.
- У Zustand один шлях оновлення задачі, `useUpdateTask` спрощено.
- З `TaskDetail` виділено `TaskActions`, а опис зберігається через `useSaveDescription`.
- Панель редактора Tiptap описана таблицею замість 19 однакових кнопок.

### Екран дошки після рефакторингу

```mermaid
flowchart TB
    classDef problem fill:#fee2e2,stroke:#dc2626,color:#111
    classDef state fill:#fef3c7,stroke:#d97706,color:#111
    classDef hook fill:#dbeafe,stroke:#2563eb,color:#111
    classDef plain fill:#fff,stroke:#78716c,color:#111
    classDef ext fill:#ede9fe,stroke:#7c3aed,color:#111

    RootLayout["RootLayout<br/>layout.tsx"]:::plain
    RootLayout -->|children| Providers
    Providers["Providers<br/>QueryClientProvider, rehydrate Zustand"]:::state
    Providers -->|children| HomePage
    HomePage["HomePage<br/>page.tsx"]:::plain
    HomePage -->|"без props"| Board
    Board["Board<br/>без стану, лише розмітка"]:::plain
    Board -->|"без props"| BoardSearch
    Board -->|"без props"| NewTaskButton
    Board -->|"без props"| BoardColumns

    BoardSearch["BoardSearch<br/>читає й пише search"]:::hook
    NewTaskButton["NewTaskButton<br/>useState: open"]:::state
    NewTaskButton -->|"open, onOpenChange"| TaskFormDialog
    TaskFormDialog["TaskFormDialog"]:::plain
    TaskFormDialog -.->|"↑ onOpenChange(false)"| NewTaskButton
    TaskFormDialog -->|"task?"| TaskForm
    TaskForm["TaskForm<br/>useForm (React Hook Form) + Zod<br/>useCreateTask(), useUpdateTask()<br/>useAssigneeOptions()"]:::state
    TaskForm -->|"id, value, options, onChange"| OptionSelect
    OptionSelect["OptionSelect"]:::plain
    OptionSelect -.->|"↑ onChange(value)"| TaskForm

    BoardColumns["BoardColumns<br/>useBoardColumns(): пошук, групування<br/>useBoardDnd(): useState dragged,<br/>saveOrder, DnD-обробники<br/>loading, error, empty"]:::state
    BoardColumns -->|"sensors, onDragOver, onDragEnd"| DDP
    DDP["DragDropProvider<br/>dnd-kit"]:::plain
    DDP -.->|"↑ onDragOver(event), onDragEnd(event)"| BoardColumns
    DDP -->|"children: Column ×4 (props від BoardColumns: status, tasks (Task[]))"| Column
    Column["Column ×4<br/>useDroppable"]:::plain
    Column -->|"task, status, index"| SortableTask
    SortableTask["SortableTask ×N<br/>useSortable, memo<br/>useUserMap()"]:::hook
    SortableTask -->|"task, assignee"| TaskCard
    TaskCard["TaskCard (Root)<br/>TaskCardContext: task, assignee"]:::state
    TaskCard -.->|TaskCardContext| TaskCardParts
    TaskCardParts["TaskCard.Title / Badges / Footer<br/>useTaskCard()"]:::plain

    BoardStore[("Zustand board store<br/>search (без localStorage)")]:::ext
    Store[("Zustand kanban-tasks (localStorage)<br/>overrides, created, removed, order")]:::ext
    Query[("TanStack Query<br/>users, todos/list, todos/detail/id")]:::ext

    BoardSearch <-->|"читає й пише search"| BoardStore
    BoardStore -->|"search"| BoardColumns
    BoardColumns <-->|"читає overrides, created, removed, order<br/>пише setOrder, updateTask"| Store
    BoardColumns <-->|"читає todos/list<br/>пише PUT status, invalidate todos"| Query
    Query -->|"users"| SortableTask
    TaskForm -->|"addTask, updateTask"| Store
    TaskForm <-->|"читає users<br/>пише POST, PUT, invalidate todos"| Query
```

_Рис. 3. Потік даних екрана дошки після рефакторингу._

Червоних блоків на дошці було два (`Board` і `Column`), тепер немає. `Board` не підписаний на стан, тому не перерендерюється від пошуку чи перетягування, що перевірено в браузері.

### Сторінка задачі: опис і дії

```mermaid
flowchart TB
    classDef problem fill:#fee2e2,stroke:#dc2626,color:#111
    classDef state fill:#fef3c7,stroke:#d97706,color:#111
    classDef hook fill:#dbeafe,stroke:#2563eb,color:#111
    classDef plain fill:#fff,stroke:#78716c,color:#111
    classDef ext fill:#ede9fe,stroke:#7c3aed,color:#111

    RootLayout["RootLayout<br/>layout.tsx"]:::plain
    RootLayout -->|children| Providers
    Providers["Providers<br/>QueryClientProvider, rehydrate Zustand"]:::state
    Providers -->|children| TaskPage
    TaskPage["TaskPage<br/>tasks/[id]/page.tsx<br/>isTaskId(id) або notFound()"]:::plain
    TaskPage -->|"id (з params)"| TaskDetail
    TaskDetail["TaskDetail<br/>useTask(id), useSaveDescription()<br/>loading, error, notFound"]:::hook
    Store[("Zustand kanban-tasks (localStorage)<br/>overrides, created, removed, order")]:::ext
    Query[("TanStack Query<br/>users, todos/list, todos/detail/id")]:::ext

    TaskDetail -->|"task"| TaskActions
    TaskActions["TaskActions<br/>useState: editing<br/>useDeleteTask(), useRouter()"]:::state
    TaskActions -->|"open, onOpenChange, task"| TaskFormDialog
    TaskFormDialog["TaskFormDialog → TaskForm<br/>(як на Рис. 3)"]:::state
    TaskFormDialog -.->|"↑ onOpenChange(false)"| TaskActions
    TaskDetail -->|"value, onChange"| TaskEditor
    TaskEditor["TaskEditor<br/>Tiptap useEditor"]:::state
    TaskEditor -.->|"↑ onChange(html)"| TaskDetail

    Store -->|"overrides, created, removed"| TaskDetail
    TaskDetail -->|"updateTask (опис)"| Store
    Query -->|"todos/detail/id"| TaskDetail
    TaskActions -->|"removeTask"| Store
    TaskActions -->|"DELETE, invalidate todos"| Query
```

_Рис. 4. Потік даних сторінки задачі: опис і дії._

### Сторінка задачі: властивості

```mermaid
flowchart TB
    classDef problem fill:#fee2e2,stroke:#dc2626,color:#111
    classDef state fill:#fef3c7,stroke:#d97706,color:#111
    classDef hook fill:#dbeafe,stroke:#2563eb,color:#111
    classDef plain fill:#fff,stroke:#78716c,color:#111
    classDef ext fill:#ede9fe,stroke:#7c3aed,color:#111

    RootLayout["RootLayout<br/>layout.tsx"]:::plain
    RootLayout -->|children| Providers
    Providers["Providers<br/>QueryClientProvider, rehydrate Zustand"]:::state
    Providers -->|children| TaskPage
    TaskPage["TaskPage<br/>tasks/[id]/page.tsx<br/>isTaskId(id) або notFound()"]:::plain
    TaskPage -->|"id (з params)"| TaskDetail
    TaskDetail["TaskDetail<br/>useTask(id), useSaveDescription()<br/>loading, error, notFound"]:::hook
    Store[("Zustand kanban-tasks (localStorage)<br/>overrides, created, removed, order")]:::ext
    Query[("TanStack Query<br/>users, todos/list, todos/detail/id")]:::ext

    TaskDetail -->|"task"| TaskSettings
    TaskSettings["TaskSettings<br/>useUpdateTask(), useAssigneeOptions()"]:::hook
    TaskSettings -->|"id, value, options, onChange"| OptionSelect
    OptionSelect["OptionSelect"]:::plain
    OptionSelect -.->|"↑ onChange(value)"| TaskSettings

    Store -->|"overrides, created, removed"| TaskDetail
    Query -->|"todos/detail/id"| TaskDetail
    TaskSettings -->|"updateTask"| Store
    TaskSettings <-->|"читає users<br/>пише PUT, invalidate todos"| Query
```

_Рис. 5. Потік даних сторінки задачі: панель властивостей._

`TaskDetail` теж був проблемним, бо тримав діалог, видалення і сам писав опис у Zustand. Тепер це робить `TaskActions` та хук `useSaveDescription`. Невалідний id (наприклад `/tasks/abc`) дає справжній 404 ще на сервері.

### Members (без змін у рефакторингу)

```mermaid
flowchart TB
    classDef problem fill:#fee2e2,stroke:#dc2626,color:#111
    classDef state fill:#fef3c7,stroke:#d97706,color:#111
    classDef hook fill:#dbeafe,stroke:#2563eb,color:#111
    classDef plain fill:#fff,stroke:#78716c,color:#111
    classDef ext fill:#ede9fe,stroke:#7c3aed,color:#111

    RootLayout["RootLayout<br/>layout.tsx"]:::plain
    RootLayout -->|children| Providers
    Providers["Providers<br/>QueryClientProvider, rehydrate Zustand"]:::state
    Providers -->|children| MembersPage
    MembersPage["MembersPage<br/>members/page.tsx"]:::plain
    MembersPage -->|"без props"| Members
    Members["Members<br/>useState: search<br/>useTasks(), useUserMap()"]:::state
    Store[("Zustand kanban-tasks (localStorage)<br/>overrides, created, removed, order")]:::ext
    Query[("TanStack Query<br/>users, todos/list, todos/detail/id")]:::ext

    Store -->|"overrides, created, removed, order"| Members
    Query -->|"todos/list, users"| Members
```

_Рис. 6. Потік даних сторінки Members (без змін у рефакторингу)._

Створення, оновлення і видалення задачі скидають кеш запиту `todos`. Список користувачів не скидається, бо він не змінюється.

DummyJSON не зберігає зміни й має лише поля `todo`, `completed` і `userId`. Тому решта даних (статус, пріоритет, теги, дедлайн, опис, нові й видалені задачі, порядок карток) лежить у Zustand і накладається на відповіді сервера. Запити POST, PUT і DELETE все одно виконуються.

## Структура

```
src/
  app/            маршрути: /, /members, /tasks/[id], not-found
  components/     UI-компоненти, shadcn у ui/
  hooks/          useTasks (запити й мутації), useBoardColumns, useBoardDnd, useDocumentTitle
  lib/            api, store, types, tasks (злиття даних), board (dnd)
  test/           налаштування Vitest
```

## Відповідність вимогам

| Рівень | Що зроблено                                                                                                                                |
| ------ | ------------------------------------------------------------------------------------------------------------------------------------------ |
| E      | Компоненти з props, `useState`/`useEffect`, списки з `key`, контрольований пошук, lint і Prettier                                          |
| D      | Динамічний маршрут `[id]`, `not-found`, окремий модуль `lib/api.ts`, loading/error/empty, скасування через `signal`, `NEXT_PUBLIC_API_URL` |
| C      | Кастомні хуки, RHF + Zod з `aria-invalid` і `aria-describedby`, POST/PUT/DELETE                                                            |
| B      | Zustand (`lib/store.ts`), патерн Compound Components (`TaskCard`)                                                                          |

### Compound Components: `TaskCard`

`TaskCard` дає контекст із задачею та виконавцем, а `TaskCard.Title`, `Badges` і `Footer` читають його без прокидання props. Без патерна довелось би робити один компонент з булевими props.

### Кастомні хуки

- `useBoardColumns` і `useBoardDnd` розділяють дошку на дані та перетягування.
- `useAssigneeOptions` будує список виконавців для двох форм.
- `useDocumentTitle` ставить заголовок вкладки на трьох сторінках.

### Доступність

- Автоматичний тест `axe-core` для карток дає 0 порушень. Раніше `dnd-kit` ставив `role="button"` на `<li>`, тож виходили `nested-interactive` і `list`. Тепер `<li>` має явний `role="listitem"`.
- axe DevTools на `/` показує 0 автоматичних порушень (WCAG 2.1 AA). Guided і manual тести не проходились.
- Основний сценарій (створити задачу, відкрити, змінити статус, видалити) пройдено вручну лише з клавіатури, усе працює.

### Тести

`npm test` запускає тести модуля API, форми, підрахунку навантаження та доступності карток.

## Використання AI

Інструмент: Claude Code (Anthropic), асистент у терміналі.

Для чого використовувався AI:

- Написання тестів і налаштування тестового середовища.
- Пошук і виправлення багів, наприклад перетягування карток у dnd-kit і розмітка списку завдань у Tiptap.
- Питання щодо роботи з бібліотеками та їхніми API.
- Markdown у README і діаграми Mermaid.

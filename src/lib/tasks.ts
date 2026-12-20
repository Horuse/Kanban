import {
    DIFFICULTIES,
    PRIORITIES,
    type Status,
    type Task,
    type TaskPatch,
    type Todo,
} from "./types";

export const LOCAL_PREFIX = "local-";

export function isTaskId(id: string) {
    return /^[1-9]\d*$/.test(id) || new RegExp(`^${LOCAL_PREFIX}\\d+$`).test(id);
}

const OPEN_STATUSES = ["todo", "in-progress", "review"] as const;
const TAGS = ["frontend", "backend", "design", "bug", "docs", "research"];

export function taskFromTodo(todo: Todo): Task {
    return {
        id: String(todo.id),
        title: todo.todo,
        userId: todo.userId > 0 ? todo.userId : null,
        status: todo.completed ? "done" : OPEN_STATUSES[todo.id % 3],
        priority: PRIORITIES[todo.id % 4],
        difficulty: DIFFICULTIES[todo.id % 3],
        tags: [TAGS[todo.id % 6]],
        dueDate: todo.id % 3 === 0 ? `2026-12-${10 + (todo.id % 20)}` : null,
        description: "",
        local: false,
    };
}

export function buildTasks(
    todos: Todo[],
    overrides: Record<string, TaskPatch>,
    created: Task[],
    removed: string[],
    order: string[],
): Task[] {
    const rank = new Map(order.map((id, index) => [id, index]));
    return [...created, ...todos.map(taskFromTodo)]
        .filter((task) => !removed.includes(task.id))
        .map((task) => ({ ...task, ...overrides[task.id] }))
        .sort((a, b) => (rank.get(a.id) ?? order.length) - (rank.get(b.id) ?? order.length));
}

export function parseTags(value: string) {
    return [
        ...new Set(
            value
                .split(",")
                .map((tag) => tag.trim().toLowerCase())
                .filter(Boolean),
        ),
    ];
}

export function formatDate(iso: string) {
    return new Date(iso).toLocaleDateString("en-US", { month: "short", day: "numeric" });
}

export function isOverdue(task: Task) {
    return task.dueDate !== null && task.status !== "done" && task.dueDate < today();
}

function today() {
    return new Date().toISOString().slice(0, 10);
}

export interface Workload {
    userId: number;
    total: number;
    byStatus: Record<Status, number>;
    overdue: number;
    urgent: number;
}

export function summarizeWorkload(tasks: Task[]): Workload[] {
    const result = new Map<number, Workload>();
    for (const task of tasks) {
        if (task.userId === null) {
            continue;
        }
        const entry = result.get(task.userId) ?? {
            userId: task.userId,
            total: 0,
            byStatus: { todo: 0, "in-progress": 0, review: 0, done: 0 },
            overdue: 0,
            urgent: 0,
        };
        entry.total += 1;
        entry.byStatus[task.status] += 1;
        entry.overdue += isOverdue(task) ? 1 : 0;
        entry.urgent += task.priority === "urgent" && task.status !== "done" ? 1 : 0;
        result.set(task.userId, entry);
    }
    return [...result.values()].sort((a, b) => b.total - a.total);
}

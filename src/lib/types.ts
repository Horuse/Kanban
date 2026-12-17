export const STATUSES = ["todo", "in-progress", "review", "done"] as const;
export const PRIORITIES = ["low", "medium", "high", "urgent"] as const;
export const DIFFICULTIES = ["easy", "medium", "hard"] as const;

export type Status = (typeof STATUSES)[number];
export type Priority = (typeof PRIORITIES)[number];
export type Difficulty = (typeof DIFFICULTIES)[number];

export interface Todo {
    id: number;
    todo: string;
    completed: boolean;
    userId: number;
}

export interface User {
    id: number;
    firstName: string;
    lastName: string;
    image: string;
}

export interface Task {
    id: string;
    title: string;
    userId: number | null;
    status: Status;
    priority: Priority;
    difficulty: Difficulty;
    tags: string[];
    dueDate: string | null;
    description: string;
    local: boolean;
}

export type TaskFields = Omit<Task, "id" | "local">;
export type TaskPatch = Partial<TaskFields>;

export const STATUS_LABELS: Record<Status, string> = {
    todo: "To do",
    "in-progress": "In progress",
    review: "In review",
    done: "Done",
};

export const PRIORITY_LABELS: Record<Priority, string> = {
    low: "Low",
    medium: "Medium",
    high: "High",
    urgent: "Urgent",
};

export const PRIORITY_STYLES: Record<Priority, string> = {
    low: "bg-emerald-500/15 text-emerald-300",
    medium: "bg-sky-500/15 text-sky-300",
    high: "bg-amber-500/15 text-amber-300",
    urgent: "bg-rose-500/15 text-rose-300",
};

export const DIFFICULTY_LABELS: Record<Difficulty, string> = {
    easy: "Easy",
    medium: "Medium",
    hard: "Hard",
};

export const STATUS_OPTIONS = STATUSES.map((value) => ({ value, label: STATUS_LABELS[value] }));
export const PRIORITY_OPTIONS = PRIORITIES.map((value) => ({
    value,
    label: PRIORITY_LABELS[value],
}));
export const DIFFICULTY_OPTIONS = DIFFICULTIES.map((value) => ({
    value,
    label: DIFFICULTY_LABELS[value],
}));

function isOneOf<T extends string>(values: readonly T[], value: string): value is T {
    return values.some((item) => item === value);
}

export function isStatus(value: string): value is Status {
    return isOneOf(STATUSES, value);
}

export function isPriority(value: string): value is Priority {
    return isOneOf(PRIORITIES, value);
}

export function isDifficulty(value: string): value is Difficulty {
    return isOneOf(DIFFICULTIES, value);
}

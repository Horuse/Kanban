import type { Todo, User } from "./types";

const BASE_URL = process.env.NEXT_PUBLIC_API_URL ?? "https://dummyjson.com";

export class ApiError extends Error {
    status: number;

    constructor(status: number, message: string) {
        super(message);
        this.status = status;
    }
}

interface RequestOptions {
    method?: "GET" | "POST" | "PUT" | "DELETE";
    body?: unknown;
    signal?: AbortSignal;
}

async function request<T>(path: string, { method = "GET", body, signal }: RequestOptions = {}) {
    const response = await fetch(`${BASE_URL}${path}`, {
        method,
        headers: body ? { "Content-Type": "application/json" } : undefined,
        body: body ? JSON.stringify(body) : undefined,
        signal,
    });

    if (!response.ok) {
        const data: { message?: string } | null = await response.json().catch(() => null);
        throw new ApiError(response.status, data?.message ?? response.statusText);
    }

    const data: T = await response.json();
    return data;
}

export type TodoBody = Partial<Omit<Todo, "id">>;

export const api = {
    async getTodos(signal?: AbortSignal) {
        const data = await request<{ todos: Todo[] }>("/todos?limit=24", { signal });
        return data.todos;
    },

    getTodo(id: number, signal?: AbortSignal) {
        return request<Todo>(`/todos/${id}`, { signal });
    },

    addTodo(body: TodoBody) {
        return request<Todo>("/todos/add", { method: "POST", body });
    },

    updateTodo(id: number, body: TodoBody) {
        return request<Todo>(`/todos/${id}`, { method: "PUT", body });
    },

    deleteTodo(id: number) {
        return request<Todo>(`/todos/${id}`, { method: "DELETE" });
    },

    async getUsers(signal?: AbortSignal) {
        const data = await request<{ users: User[] }>(
            "/users?limit=0&select=firstName,lastName,image",
            { signal },
        );
        return data.users;
    },
};

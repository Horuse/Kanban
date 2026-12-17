import { useMemo } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { api } from "@/lib/api";
import { useTasksStore } from "@/lib/store";
import { buildTasks, LOCAL_PREFIX, taskFromTodo } from "@/lib/tasks";
import type { Task, TaskFields, TaskPatch } from "@/lib/types";

export function useUsers() {
    return useQuery({
        queryKey: ["users"],
        queryFn: ({ signal }) => api.getUsers(signal),
        staleTime: Infinity,
    });
}

export function useUserMap() {
    const { data } = useUsers();
    return useMemo(() => new Map((data ?? []).map((user) => [user.id, user])), [data]);
}

export function useAssigneeOptions() {
    const { data = [] } = useUsers();
    return useMemo(
        () => [
            { value: "none", label: "Unassigned" },
            ...data.map((user) => ({
                value: String(user.id),
                label: `${user.firstName} ${user.lastName}`,
            })),
        ],
        [data],
    );
}

export function useTasks() {
    const query = useQuery({
        queryKey: ["todos", "list"],
        queryFn: ({ signal }) => api.getTodos(signal),
    });
    const overrides = useTasksStore((state) => state.overrides);
    const created = useTasksStore((state) => state.created);
    const removed = useTasksStore((state) => state.removed);
    const order = useTasksStore((state) => state.order);
    const hydrated = useTasksStore((state) => state.hydrated);

    const tasks = useMemo(
        () => buildTasks(query.data ?? [], overrides, created, removed, order),
        [query.data, overrides, created, removed, order],
    );

    return {
        tasks,
        isLoading: query.isLoading || !hydrated,
        error: query.error,
        refetch: query.refetch,
    };
}

export function useTasksWithUsers() {
    const { tasks, isLoading, error, refetch } = useTasks();
    const users = useUserMap();
    return { tasks, users, isLoading, error, refetch };
}

export function useTask(id: string) {
    const overrides = useTasksStore((state) => state.overrides);
    const created = useTasksStore((state) => state.created);
    const removed = useTasksStore((state) => state.removed);
    const hydrated = useTasksStore((state) => state.hydrated);

    const isLocal = id.startsWith(LOCAL_PREFIX);
    const todoId = Number(id);
    const valid = isLocal || (Number.isInteger(todoId) && todoId > 0);

    const query = useQuery({
        queryKey: ["todos", "detail", todoId],
        queryFn: ({ signal }) => api.getTodo(todoId, signal),
        enabled: valid && !isLocal,
    });

    let task: Task | null = null;
    if (isLocal) {
        task = created.find((item) => item.id === id) ?? null;
    } else if (query.data) {
        task = { ...taskFromTodo(query.data), ...overrides[id] };
    }

    return {
        task,
        valid,
        isRemoved: removed.includes(id),
        isLoading: !hydrated || query.isLoading,
        error: query.error,
        refetch: query.refetch,
    };
}

export function useCreateTask() {
    const queryClient = useQueryClient();
    const addTask = useTasksStore((state) => state.addTask);

    return useMutation({
        mutationFn: (fields: TaskFields) =>
            api.addTodo({
                todo: fields.title,
                completed: fields.status === "done",
                userId: fields.userId ?? 0,
            }),
        onSuccess: (_todo, fields) => {
            addTask(fields);
            return queryClient.invalidateQueries({ queryKey: ["todos"] });
        },
    });
}

export function useUpdateTask() {
    const queryClient = useQueryClient();
    const updateTask = useTasksStore((state) => state.updateTask);

    return useMutation({
        mutationFn: async ({ task, patch }: { task: Task; patch: TaskPatch }) => {
            const changesServerData =
                patch.title !== undefined ||
                patch.status !== undefined ||
                patch.userId !== undefined;
            if (task.local || !changesServerData) {
                return;
            }
            await api.updateTodo(Number(task.id), {
                todo: patch.title,
                completed: patch.status === undefined ? undefined : patch.status === "done",
                userId: patch.userId === undefined ? undefined : (patch.userId ?? 0),
            });
        },
        onMutate: ({ task, patch }) => {
            updateTask(task.id, patch);
        },
        onError: (_error, { task, patch }) => {
            const previous: TaskPatch = {};
            for (const key of Object.keys(patch) as (keyof TaskPatch)[]) {
                Object.assign(previous, { [key]: task[key] });
            }
            updateTask(task.id, previous);
        },
        onSettled: () => queryClient.invalidateQueries({ queryKey: ["todos"] }),
    });
}

export function useDeleteTask() {
    const queryClient = useQueryClient();
    const removeTask = useTasksStore((state) => state.removeTask);

    return useMutation({
        mutationFn: async (task: Task) => {
            if (!task.local) {
                await api.deleteTodo(Number(task.id));
            }
        },
        onSuccess: (_result, task) => {
            removeTask(task.id);
            return queryClient.invalidateQueries({ queryKey: ["todos"] });
        },
    });
}

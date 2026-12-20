import { useMemo } from "react";
import { useShallow } from "zustand/react/shallow";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { api } from "@/lib/api";
import { useTasksStore } from "@/lib/store";
import { buildTasks, isTaskId, LOCAL_PREFIX, taskFromTodo } from "@/lib/tasks";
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

function useOverlay() {
    return useTasksStore(
        useShallow(({ overrides, created, removed, order, hydrated }) => ({
            overrides,
            created,
            removed,
            order,
            hydrated,
        })),
    );
}

export function useTasks() {
    const query = useQuery({
        queryKey: ["todos", "list"],
        queryFn: ({ signal }) => api.getTodos(signal),
    });
    const { overrides, created, removed, order, hydrated } = useOverlay();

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

export function useTask(id: string) {
    const { overrides, created, removed, hydrated } = useOverlay();

    const isLocal = id.startsWith(LOCAL_PREFIX);
    const todoId = Number(id);
    const valid = isTaskId(id);

    const query = useQuery({
        queryKey: ["todos", "detail", todoId],
        queryFn: ({ signal }) => api.getTodo(todoId, signal),
        enabled: valid && !isLocal,
    });

    const base = isLocal
        ? created.find((item) => item.id === id)
        : query.data && taskFromTodo(query.data);
    const task: Task | null = base ? { ...base, ...overrides[id] } : null;

    return {
        task,
        valid,
        isRemoved: removed.includes(id),
        isLoading: !hydrated || query.isLoading,
        error: query.error,
        refetch: query.refetch,
    };
}

export function useSaveDescription() {
    const updateTask = useTasksStore((state) => state.updateTask);
    return (id: string, description: string) => updateTask(id, { description });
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
            if (task.local) {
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
        onError: (_error, { task }) => updateTask(task.id, task),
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

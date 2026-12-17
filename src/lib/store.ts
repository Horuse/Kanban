import { create } from "zustand";
import { persist } from "zustand/middleware";
import { LOCAL_PREFIX } from "./tasks";
import type { Task, TaskFields, TaskPatch } from "./types";

interface TasksState {
    overrides: Record<string, TaskPatch>;
    created: Task[];
    removed: string[];
    order: string[];
    hydrated: boolean;
    setOrder: (order: string[]) => void;
    addTask: (fields: TaskFields) => void;
    updateTask: (id: string, patch: TaskPatch) => void;
    removeTask: (id: string) => void;
}

export const useTasksStore = create<TasksState>()(
    persist(
        (set) => ({
            overrides: {},
            created: [],
            removed: [],
            order: [],
            hydrated: false,

            setOrder: (order) => set({ order }),

            addTask: (fields) =>
                set((state) => ({
                    created: [
                        { ...fields, id: `${LOCAL_PREFIX}${Date.now()}`, local: true },
                        ...state.created,
                    ],
                })),

            updateTask: (id, patch) =>
                set((state) =>
                    id.startsWith(LOCAL_PREFIX)
                        ? {
                              created: state.created.map((task) =>
                                  task.id === id ? { ...task, ...patch } : task,
                              ),
                          }
                        : {
                              overrides: {
                                  ...state.overrides,
                                  [id]: { ...state.overrides[id], ...patch },
                              },
                          },
                ),

            removeTask: (id) =>
                set((state) => ({
                    removed: [...state.removed, id],
                    created: state.created.filter((task) => task.id !== id),
                })),
        }),
        {
            name: "kanban-tasks",
            skipHydration: true,
            partialize: ({ overrides, created, removed, order }) => ({
                overrides,
                created,
                removed,
                order,
            }),
        },
    ),
);

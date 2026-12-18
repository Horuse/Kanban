import { useMemo, useState, type ComponentProps } from "react";
import { move } from "@dnd-kit/helpers";
import type { DragDropProvider } from "@dnd-kit/react";
import { useTasks, useUpdateTask } from "@/hooks/useTasks";
import { groupByStatus, type Columns } from "@/lib/board";
import { useTasksStore } from "@/lib/store";
import { STATUSES } from "@/lib/types";

type ProviderProps = ComponentProps<typeof DragDropProvider>;

export function useBoard() {
    const { tasks, isLoading, error, refetch } = useTasks();
    const update = useUpdateTask();
    const setOrder = useTasksStore((state) => state.setOrder);
    const [search, setSearch] = useState("");
    const [dragged, setDragged] = useState<Columns | null>(null);

    const taskById = useMemo(() => new Map(tasks.map((task) => [task.id, task])), [tasks]);
    const columns = useMemo(() => {
        const query = search.trim().toLowerCase();
        return groupByStatus(tasks.filter((task) => task.title.toLowerCase().includes(query)));
    }, [tasks, search]);

    const current = dragged ?? columns;
    const view = STATUSES.map((status) => ({
        status,
        tasks: current[status].flatMap((id) => taskById.get(id) ?? []),
    }));

    function saveOrder(next: Columns) {
        const shown = new Set(STATUSES.flatMap((status) => next[status]));
        const hidden = tasks.map((task) => task.id).filter((id) => !shown.has(id));
        setOrder([...STATUSES.flatMap((status) => next[status]), ...hidden]);

        for (const status of STATUSES) {
            for (const id of next[status]) {
                const task = taskById.get(id);
                if (task && task.status !== status) {
                    update.mutate({ task, patch: { status } });
                }
            }
        }
    }

    const onDragOver: ProviderProps["onDragOver"] = (event) =>
        setDragged((previous) => move(previous ?? columns, event));

    const onDragEnd: ProviderProps["onDragEnd"] = (event) => {
        if (!event.canceled && dragged) {
            saveOrder(dragged);
        }
        setDragged(null);
    };

    return {
        view,
        isEmpty: view.every((column) => column.tasks.length === 0),
        isLoading,
        error,
        refetch,
        moveError: update.error,
        search,
        setSearch,
        onDragOver,
        onDragEnd,
    };
}

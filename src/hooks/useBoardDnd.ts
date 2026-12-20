import { useState, type ComponentProps } from "react";
import { move } from "@dnd-kit/helpers";
import type { DragDropProvider } from "@dnd-kit/react";
import { useUpdateTask } from "@/hooks/useTasks";
import type { Columns } from "@/lib/board";
import { useTasksStore } from "@/lib/store";
import { STATUSES, type Task } from "@/lib/types";

type ProviderProps = ComponentProps<typeof DragDropProvider>;

interface Source {
    tasks: Task[];
    taskById: Map<string, Task>;
    columns: Columns;
}

export function useBoardDnd({ tasks, taskById, columns }: Source) {
    const update = useUpdateTask();
    const setOrder = useTasksStore((state) => state.setOrder);
    const [dragged, setDragged] = useState<Columns | null>(null);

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

    return { view, moveError: update.error, onDragOver, onDragEnd };
}

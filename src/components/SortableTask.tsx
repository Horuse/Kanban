"use client";

import { memo } from "react";
import { useSortable } from "@dnd-kit/react/sortable";
import { TaskCard } from "@/components/TaskCard";
import { useUserMap } from "@/hooks/useTasks";
import type { Status, Task } from "@/lib/types";
import { cn } from "@/lib/utils";

interface SortableTaskProps {
    task: Task;
    status: Status;
    index: number;
}

export const SortableTask = memo(function SortableTask({ task, status, index }: SortableTaskProps) {
    const users = useUserMap();
    const { ref, isDragging } = useSortable({
        id: task.id,
        index,
        type: "item",
        accept: "item",
        group: status,
    });

    return (
        <li ref={ref} role="listitem" className={cn("cursor-grab", isDragging && "opacity-60")}>
            <TaskCard
                task={task}
                assignee={task.userId === null ? undefined : users.get(task.userId)}
            >
                <TaskCard.Title />
                <TaskCard.Badges />
                <TaskCard.Footer />
            </TaskCard>
        </li>
    );
});

"use client";

import { memo } from "react";
import { useSortable } from "@dnd-kit/react/sortable";
import { TaskCard } from "@/components/TaskCard";
import type { Status, Task, User } from "@/lib/types";
import { cn } from "@/lib/utils";

interface SortableTaskProps {
    task: Task;
    assignee: User | undefined;
    status: Status;
    index: number;
}

export const SortableTask = memo(function SortableTask({
    task,
    assignee,
    status,
    index,
}: SortableTaskProps) {
    const { ref, isDragging } = useSortable({
        id: task.id,
        index,
        type: "item",
        accept: "item",
        group: status,
    });

    return (
        <li ref={ref} className={cn("cursor-grab", isDragging && "opacity-60")}>
            <TaskCard task={task} assignee={assignee}>
                <TaskCard.Title />
                <TaskCard.Badges />
                <TaskCard.Footer />
            </TaskCard>
        </li>
    );
});

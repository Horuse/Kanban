"use client";

import { CollisionPriority } from "@dnd-kit/abstract";
import { useDroppable } from "@dnd-kit/react";
import { SortableTask } from "@/components/SortableTask";
import { STATUS_LABELS, type Status, type Task } from "@/lib/types";

interface ColumnProps {
    status: Status;
    tasks: Task[];
}

export function Column({ status, tasks }: ColumnProps) {
    const { ref } = useDroppable({
        id: status,
        type: "column",
        accept: "item",
        collisionPriority: CollisionPriority.Low,
    });

    return (
        <section
            ref={ref}
            aria-labelledby={`column-${status}`}
            className="w-72 shrink-0 rounded-xl border p-3"
        >
            <h2 id={`column-${status}`} className="mb-3 text-sm font-semibold">
                {STATUS_LABELS[status]}{" "}
                <span className="text-muted-foreground">{tasks.length}</span>
            </h2>
            <ul className="flex min-h-24 flex-col gap-2">
                {tasks.map((task, index) => (
                    <SortableTask key={task.id} task={task} status={status} index={index} />
                ))}
            </ul>
        </section>
    );
}

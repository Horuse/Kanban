"use client";

import { CollisionPriority } from "@dnd-kit/abstract";
import { useDroppable } from "@dnd-kit/react";
import { SortableTask } from "@/components/SortableTask";
import { STATUS_LABELS, type Status, type Task, type User } from "@/lib/types";

interface ColumnProps {
    status: Status;
    ids: string[];
    tasks: Map<string, Task>;
    users: Map<number, User>;
}

export function Column({ status, ids, tasks, users }: ColumnProps) {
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
                {STATUS_LABELS[status]} <span className="text-muted-foreground">{ids.length}</span>
            </h2>
            <ul className="flex min-h-24 flex-col gap-2">
                {ids.map((id, index) => {
                    const task = tasks.get(id);
                    if (!task) {
                        return null;
                    }
                    return (
                        <SortableTask
                            key={id}
                            task={task}
                            assignee={task.userId === null ? undefined : users.get(task.userId)}
                            status={status}
                            index={index}
                        />
                    );
                })}
            </ul>
        </section>
    );
}

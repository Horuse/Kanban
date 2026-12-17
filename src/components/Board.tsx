"use client";

import { memo, useMemo, useState } from "react";
import { CollisionPriority } from "@dnd-kit/abstract";
import { KeyboardSensor, PointerActivationConstraints, PointerSensor } from "@dnd-kit/dom";
import { move } from "@dnd-kit/helpers";
import { DragDropProvider, useDroppable } from "@dnd-kit/react";
import { useSortable } from "@dnd-kit/react/sortable";
import { Plus } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Empty, ErrorMessage, Loading } from "@/components/States";
import { TaskCard } from "@/components/TaskCard";
import { TaskFormDialog } from "@/components/TaskForm";
import { useDocumentTitle } from "@/hooks/useDocumentTitle";
import { useTasks, useUpdateTask, useUserMap } from "@/hooks/useTasks";
import { useTasksStore } from "@/lib/store";
import { STATUS_LABELS, STATUSES, type Status, type Task, type User } from "@/lib/types";
import { cn } from "@/lib/utils";

type Columns = Record<Status, string[]>;

const sensors = [
    PointerSensor.configure({
        activationConstraints: (event) =>
            event.pointerType === "touch"
                ? [new PointerActivationConstraints.Delay({ value: 250, tolerance: 5 })]
                : [new PointerActivationConstraints.Distance({ value: 5 })],
        preventActivation: () => false,
    }),
    KeyboardSensor,
];

function groupByStatus(tasks: Task[]): Columns {
    const columns: Columns = { todo: [], "in-progress": [], review: [], done: [] };
    for (const task of tasks) {
        columns[task.status].push(task.id);
    }
    return columns;
}

interface SortableTaskProps {
    task: Task;
    assignee: User | undefined;
    status: Status;
    index: number;
}

const SortableTask = memo(function SortableTask({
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

interface ColumnProps {
    status: Status;
    ids: string[];
    tasks: Map<string, Task>;
    users: Map<number, User>;
}

function Column({ status, ids, tasks, users }: ColumnProps) {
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

export function Board() {
    const { tasks, isLoading, error, refetch } = useTasks();
    const users = useUserMap();
    const update = useUpdateTask();
    const setOrder = useTasksStore((state) => state.setOrder);
    const [search, setSearch] = useState("");
    const [creating, setCreating] = useState(false);
    const [dragged, setDragged] = useState<Columns | null>(null);

    const taskById = useMemo(() => new Map(tasks.map((task) => [task.id, task])), [tasks]);
    const columns = useMemo(() => {
        const query = search.trim().toLowerCase();
        return groupByStatus(tasks.filter((task) => task.title.toLowerCase().includes(query)));
    }, [tasks, search]);
    const current = dragged ?? columns;

    useDocumentTitle("Board");

    if (isLoading) {
        return <Loading label="Loading board" />;
    }

    if (error) {
        return <ErrorMessage message={error.message} onRetry={() => refetch()} />;
    }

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

    const isEmpty = STATUSES.every((status) => current[status].length === 0);

    return (
        <div className="flex flex-col gap-5">
            <div className="flex flex-wrap items-end justify-between gap-3">
                <div className="grid gap-1.5">
                    <Label htmlFor="search">Search tasks</Label>
                    <Input
                        id="search"
                        type="search"
                        value={search}
                        onChange={(event) => setSearch(event.target.value)}
                        placeholder="Title"
                        className="w-72"
                    />
                </div>
                <Button onClick={() => setCreating(true)}>
                    <Plus aria-hidden />
                    New task
                </Button>
            </div>

            {update.isError && (
                <p role="alert" className="text-destructive text-sm">
                    Could not move the task: {update.error.message}
                </p>
            )}

            {isEmpty ? (
                <Empty text="No tasks found" />
            ) : (
                <DragDropProvider
                    sensors={sensors}
                    onDragOver={(event) =>
                        setDragged((previous) => move(previous ?? columns, event))
                    }
                    onDragEnd={(event) => {
                        if (!event.canceled && dragged) {
                            saveOrder(dragged);
                        }
                        setDragged(null);
                    }}
                >
                    <div className="flex gap-4 overflow-x-auto pb-4">
                        {STATUSES.map((status) => (
                            <Column
                                key={status}
                                status={status}
                                ids={current[status]}
                                tasks={taskById}
                                users={users}
                            />
                        ))}
                    </div>
                </DragDropProvider>
            )}

            <TaskFormDialog open={creating} onOpenChange={setCreating} />
        </div>
    );
}

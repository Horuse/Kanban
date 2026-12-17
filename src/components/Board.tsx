"use client";

import { memo, useState } from "react";
import {
    DndContext,
    DragOverlay,
    KeyboardSensor,
    PointerSensor,
    closestCorners,
    useDroppable,
    useSensor,
    useSensors,
    type DragEndEvent,
} from "@dnd-kit/core";
import { SortableContext, useSortable, verticalListSortingStrategy } from "@dnd-kit/sortable";
import { CSS } from "@dnd-kit/utilities";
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
import { isStatus, STATUS_LABELS, STATUSES, type Status, type Task, type User } from "@/lib/types";
import { cn } from "@/lib/utils";

interface CardProps {
    task: Task;
    assignee: User | undefined;
}

const DraggableTask = memo(function DraggableTask({ task, assignee }: CardProps) {
    const { listeners, setNodeRef, transform, transition, isDragging } = useSortable({
        id: task.id,
    });

    return (
        <li
            ref={setNodeRef}
            style={{ transform: CSS.Transform.toString(transform), transition }}
            className={cn("cursor-grab touch-none", isDragging && "opacity-40")}
            {...listeners}
        >
            <TaskCard task={task} assignee={assignee}>
                <TaskCard.Title />
                <TaskCard.Badges />
                <TaskCard.Footer />
            </TaskCard>
        </li>
    );
});

function Column({
    status,
    tasks,
    users,
}: {
    status: Status;
    tasks: Task[];
    users: Map<number, User>;
}) {
    const { setNodeRef, isOver } = useDroppable({ id: status });

    return (
        <section
            aria-labelledby={`column-${status}`}
            className={cn("w-72 shrink-0 rounded-xl border p-3", isOver && "border-ring")}
        >
            <h2 id={`column-${status}`} className="mb-3 text-sm font-semibold">
                {STATUS_LABELS[status]}{" "}
                <span className="text-muted-foreground">{tasks.length}</span>
            </h2>
            <SortableContext
                items={tasks.map((task) => task.id)}
                strategy={verticalListSortingStrategy}
            >
                <ul ref={setNodeRef} className="flex min-h-24 flex-col gap-2">
                    {tasks.map((task) => (
                        <DraggableTask
                            key={task.id}
                            task={task}
                            assignee={task.userId === null ? undefined : users.get(task.userId)}
                        />
                    ))}
                </ul>
            </SortableContext>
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
    const [activeId, setActiveId] = useState<string | null>(null);

    const sensors = useSensors(
        useSensor(PointerSensor, { activationConstraint: { distance: 6 } }),
        useSensor(KeyboardSensor),
    );

    useDocumentTitle("Board");

    if (isLoading) {
        return <Loading label="Loading board" />;
    }

    if (error) {
        return <ErrorMessage message={error.message} onRetry={() => refetch()} />;
    }

    const query = search.trim().toLowerCase();
    const visible = tasks.filter((task) => task.title.toLowerCase().includes(query));
    const activeTask = tasks.find((task) => task.id === activeId);

    function handleDragEnd({ active, over }: DragEndEvent) {
        setActiveId(null);
        const task = tasks.find((item) => item.id === active.id);
        if (!task || !over || over.id === task.id) {
            return;
        }

        const overId = String(over.id);
        const overTask = tasks.find((item) => item.id === overId);
        const status = overTask ? overTask.status : overId;
        if (!isStatus(status)) {
            return;
        }

        const sameColumn = tasks.filter((item) => item.status === status).map((item) => item.id);
        const column = sameColumn.filter((id) => id !== task.id);
        let index = column.length;
        if (overTask) {
            index = column.indexOf(overTask.id);
            if (
                sameColumn.indexOf(task.id) !== -1 &&
                sameColumn.indexOf(task.id) < sameColumn.indexOf(overTask.id)
            ) {
                index += 1;
            }
        }

        const ids = tasks.map((item) => item.id).filter((id) => id !== task.id);
        const before = column[index];
        const position =
            before !== undefined
                ? ids.indexOf(before)
                : column.length > 0
                  ? ids.indexOf(column[column.length - 1]) + 1
                  : ids.length;
        ids.splice(position, 0, task.id);
        setOrder(ids);

        if (task.status !== status) {
            update.mutate({ task, patch: { status } });
        }
    }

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

            {visible.length === 0 ? (
                <Empty text="No tasks found" />
            ) : (
                <DndContext
                    sensors={sensors}
                    collisionDetection={closestCorners}
                    onDragStart={({ active }) => setActiveId(String(active.id))}
                    onDragEnd={handleDragEnd}
                    onDragCancel={() => setActiveId(null)}
                >
                    <div className="flex gap-4 overflow-x-auto pb-4">
                        {STATUSES.map((status) => (
                            <Column
                                key={status}
                                status={status}
                                tasks={visible.filter((task) => task.status === status)}
                                users={users}
                            />
                        ))}
                    </div>
                    <DragOverlay>
                        {activeTask && (
                            <TaskCard
                                task={activeTask}
                                assignee={
                                    activeTask.userId === null
                                        ? undefined
                                        : users.get(activeTask.userId)
                                }
                            >
                                <TaskCard.Title />
                                <TaskCard.Badges />
                                <TaskCard.Footer />
                            </TaskCard>
                        )}
                    </DragOverlay>
                </DndContext>
            )}

            <TaskFormDialog open={creating} onOpenChange={setCreating} />
        </div>
    );
}

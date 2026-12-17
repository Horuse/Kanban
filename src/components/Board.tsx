"use client";

import { useMemo, useState } from "react";
import { move } from "@dnd-kit/helpers";
import { DragDropProvider } from "@dnd-kit/react";
import { Plus } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Empty, ErrorMessage, Loading } from "@/components/States";
import { Column } from "@/components/Column";
import { TaskFormDialog } from "@/components/TaskForm";
import { useDocumentTitle } from "@/hooks/useDocumentTitle";
import { useTasks, useUpdateTask, useUserMap } from "@/hooks/useTasks";
import { groupByStatus, sensors, type Columns } from "@/lib/board";
import { useTasksStore } from "@/lib/store";
import { STATUSES } from "@/lib/types";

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

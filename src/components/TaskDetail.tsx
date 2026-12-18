"use client";

import { useState } from "react";
import Link from "next/link";
import { notFound, useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";
import { Empty, ErrorMessage, Loading } from "@/components/States";
import { TaskEditor } from "@/components/editor/TaskEditor";
import { TaskFormDialog } from "@/components/TaskForm";
import { TaskSettings } from "@/components/TaskSettings";
import { useDocumentTitle } from "@/hooks/useDocumentTitle";
import { useDeleteTask, useTask } from "@/hooks/useTasks";
import { ApiError } from "@/lib/api";
import { useTasksStore } from "@/lib/store";

export function TaskDetail({ id }: { id: string }) {
    const router = useRouter();
    const { task, valid, isRemoved, isLoading, error, refetch } = useTask(id);
    const updateTask = useTasksStore((state) => state.updateTask);
    const remove = useDeleteTask();
    const [editing, setEditing] = useState(false);

    useDocumentTitle(task?.title ?? "Task");

    if (!valid || (error instanceof ApiError && error.status === 404)) {
        notFound();
    }

    if (isLoading) {
        return <Loading label="Loading task" />;
    }

    if (error) {
        return <ErrorMessage message={error.message} onRetry={() => refetch()} />;
    }

    if (isRemoved) {
        return <Empty text="This task was deleted" />;
    }

    if (!task) {
        notFound();
    }

    return (
        <div className="flex flex-col gap-5">
            <Link href="/" className="text-muted-foreground hover:text-foreground w-fit text-sm">
                ← Back to the board
            </Link>

            <div className="flex flex-wrap items-start justify-between gap-3">
                <h1 className="text-2xl font-semibold">{task.title}</h1>
                <div className="flex gap-2">
                    <Button variant="outline" onClick={() => setEditing(true)}>
                        Edit
                    </Button>
                    <Button
                        variant="destructive"
                        disabled={remove.isPending}
                        onClick={() => remove.mutate(task, { onSuccess: () => router.push("/") })}
                    >
                        Delete
                    </Button>
                </div>
            </div>

            {remove.isError && (
                <p role="alert" className="text-destructive text-sm">
                    Could not delete the task: {remove.error.message}
                </p>
            )}

            <div className="grid gap-6 lg:grid-cols-[1fr_18rem]">
                <TaskEditor
                    key={task.id}
                    value={task.description}
                    onChange={(description) => updateTask(task.id, { description })}
                />
                <TaskSettings task={task} />
            </div>

            <TaskFormDialog open={editing} onOpenChange={setEditing} task={task} />
        </div>
    );
}

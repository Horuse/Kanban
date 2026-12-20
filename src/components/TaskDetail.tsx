"use client";

import Link from "next/link";
import { notFound } from "next/navigation";
import { Empty, ErrorMessage, Loading } from "@/components/States";
import { TaskActions } from "@/components/TaskActions";
import { TaskEditor } from "@/components/editor/TaskEditor";
import { TaskSettings } from "@/components/TaskSettings";
import { useDocumentTitle } from "@/hooks/useDocumentTitle";
import { useSaveDescription, useTask } from "@/hooks/useTasks";
import { ApiError } from "@/lib/api";

export function TaskDetail({ id }: { id: string }) {
    const { task, valid, isRemoved, isLoading, error, refetch } = useTask(id);
    const saveDescription = useSaveDescription();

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
                <TaskActions task={task} />
            </div>

            <div className="grid gap-6 lg:grid-cols-[1fr_18rem]">
                <TaskEditor
                    key={task.id}
                    value={task.description}
                    onChange={(description) => saveDescription(task.id, description)}
                />
                <TaskSettings task={task} />
            </div>
        </div>
    );
}

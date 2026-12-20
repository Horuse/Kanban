"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";
import { TaskFormDialog } from "@/components/TaskForm";
import { useDeleteTask } from "@/hooks/useTasks";
import type { Task } from "@/lib/types";

export function TaskActions({ task }: { task: Task }) {
    const router = useRouter();
    const remove = useDeleteTask();
    const [editing, setEditing] = useState(false);

    return (
        <div className="flex flex-col items-end gap-2">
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
            {remove.isError && (
                <p role="alert" className="text-destructive text-sm">
                    Could not delete the task: {remove.error.message}
                </p>
            )}
            <TaskFormDialog open={editing} onOpenChange={setEditing} task={task} />
        </div>
    );
}

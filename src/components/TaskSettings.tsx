"use client";

import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { NativeSelect, NativeSelectOption } from "@/components/ui/native-select";
import { useUpdateTask, useUsers } from "@/hooks/useTasks";
import {
    isDifficulty,
    isPriority,
    isStatus,
    DIFFICULTIES,
    DIFFICULTY_LABELS,
    PRIORITIES,
    PRIORITY_LABELS,
    STATUS_LABELS,
    STATUSES,
    type Task,
    type TaskPatch,
} from "@/lib/types";

export function TaskSettings({ task }: { task: Task }) {
    const { data: users = [] } = useUsers();
    const update = useUpdateTask();

    function change(patch: TaskPatch) {
        update.mutate({ task, patch });
    }

    return (
        <aside aria-label="Task properties" className="grid content-start gap-4">
            <div className="grid gap-1.5">
                <Label htmlFor="status">Status</Label>
                <NativeSelect
                    id="status"
                    className="w-full"
                    value={task.status}
                    onChange={(event) => {
                        if (isStatus(event.target.value)) {
                            change({ status: event.target.value });
                        }
                    }}
                >
                    {STATUSES.map((status) => (
                        <NativeSelectOption key={status} value={status}>
                            {STATUS_LABELS[status]}
                        </NativeSelectOption>
                    ))}
                </NativeSelect>
            </div>

            <div className="grid gap-1.5">
                <Label htmlFor="assignee">Assignee</Label>
                <NativeSelect
                    id="assignee"
                    className="w-full"
                    value={task.userId ?? ""}
                    onChange={(event) =>
                        change({
                            userId: event.target.value === "" ? null : Number(event.target.value),
                        })
                    }
                >
                    <NativeSelectOption value="">Unassigned</NativeSelectOption>
                    {users.map((user) => (
                        <NativeSelectOption key={user.id} value={user.id}>
                            {user.firstName} {user.lastName}
                        </NativeSelectOption>
                    ))}
                </NativeSelect>
            </div>

            <div className="grid gap-1.5">
                <Label htmlFor="tags">Tags (comma separated)</Label>
                <Input
                    key={task.tags.join(",")}
                    id="tags"
                    defaultValue={task.tags.join(", ")}
                    onBlur={(event) =>
                        change({
                            tags: event.target.value
                                .split(",")
                                .map((tag) => tag.trim().toLowerCase())
                                .filter(Boolean),
                        })
                    }
                />
            </div>

            <div className="grid gap-1.5">
                <Label htmlFor="due">Due date</Label>
                <Input
                    id="due"
                    type="date"
                    value={task.dueDate ?? ""}
                    onChange={(event) => change({ dueDate: event.target.value || null })}
                />
            </div>

            <div className="grid gap-1.5">
                <Label htmlFor="priority">Priority</Label>
                <NativeSelect
                    id="priority"
                    className="w-full"
                    value={task.priority}
                    onChange={(event) => {
                        if (isPriority(event.target.value)) {
                            change({ priority: event.target.value });
                        }
                    }}
                >
                    {PRIORITIES.map((priority) => (
                        <NativeSelectOption key={priority} value={priority}>
                            {PRIORITY_LABELS[priority]}
                        </NativeSelectOption>
                    ))}
                </NativeSelect>
            </div>

            <div className="grid gap-1.5">
                <Label htmlFor="difficulty">Difficulty</Label>
                <NativeSelect
                    id="difficulty"
                    className="w-full"
                    value={task.difficulty}
                    onChange={(event) => {
                        if (isDifficulty(event.target.value)) {
                            change({ difficulty: event.target.value });
                        }
                    }}
                >
                    {DIFFICULTIES.map((difficulty) => (
                        <NativeSelectOption key={difficulty} value={difficulty}>
                            {DIFFICULTY_LABELS[difficulty]}
                        </NativeSelectOption>
                    ))}
                </NativeSelect>
            </div>

            {update.isError && (
                <p role="alert" className="text-destructive text-sm">
                    Could not save: {update.error.message}
                </p>
            )}
        </aside>
    );
}

"use client";

import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { OptionSelect } from "@/components/OptionSelect";
import { useAssigneeOptions, useUpdateTask } from "@/hooks/useTasks";
import {
    DIFFICULTY_OPTIONS,
    isDifficulty,
    isPriority,
    isStatus,
    PRIORITY_OPTIONS,
    STATUS_OPTIONS,
    type Task,
    type TaskPatch,
} from "@/lib/types";

export function TaskSettings({ task }: { task: Task }) {
    const assignees = useAssigneeOptions();
    const update = useUpdateTask();

    function change(patch: TaskPatch) {
        update.mutate({ task, patch });
    }

    return (
        <aside aria-label="Task properties" className="grid content-start gap-4">
            <div className="grid gap-1.5">
                <Label htmlFor="status">Status</Label>
                <OptionSelect
                    id="status"
                    value={task.status}
                    options={STATUS_OPTIONS}
                    onChange={(value) => isStatus(value) && change({ status: value })}
                />
            </div>

            <div className="grid gap-1.5">
                <Label htmlFor="assignee">Assignee</Label>
                <OptionSelect
                    id="assignee"
                    value={task.userId === null ? "none" : String(task.userId)}
                    options={assignees}
                    onChange={(value) =>
                        change({ userId: value === "none" ? null : Number(value) })
                    }
                />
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
                <OptionSelect
                    id="priority"
                    value={task.priority}
                    options={PRIORITY_OPTIONS}
                    onChange={(value) => isPriority(value) && change({ priority: value })}
                />
            </div>

            <div className="grid gap-1.5">
                <Label htmlFor="difficulty">Difficulty</Label>
                <OptionSelect
                    id="difficulty"
                    value={task.difficulty}
                    options={DIFFICULTY_OPTIONS}
                    onChange={(value) => isDifficulty(value) && change({ difficulty: value })}
                />
            </div>

            {update.isError && (
                <p role="alert" className="text-destructive text-sm">
                    Could not save: {update.error.message}
                </p>
            )}
        </aside>
    );
}

"use client";

import { Controller, useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { OptionSelect } from "@/components/OptionSelect";
import { useAssigneeOptions, useCreateTask, useUpdateTask } from "@/hooks/useTasks";
import {
    DIFFICULTIES,
    DIFFICULTY_OPTIONS,
    PRIORITIES,
    PRIORITY_OPTIONS,
    type Task,
} from "@/lib/types";

const schema = z.object({
    title: z
        .string()
        .trim()
        .min(3, "Title must be at least 3 characters")
        .max(100, "Title must be at most 100 characters"),
    userId: z.string(),
    priority: z.enum(PRIORITIES),
    difficulty: z.enum(DIFFICULTIES),
    dueDate: z.string(),
    tags: z.string().max(50, "Tags must be at most 50 characters"),
});

type FormValues = z.infer<typeof schema>;

const EMPTY: FormValues = {
    title: "",
    userId: "none",
    priority: "medium",
    difficulty: "medium",
    dueDate: "",
    tags: "",
};

function toFormValues(task: Task): FormValues {
    return {
        title: task.title,
        userId: task.userId === null ? "none" : String(task.userId),
        priority: task.priority,
        difficulty: task.difficulty,
        dueDate: task.dueDate ?? "",
        tags: task.tags.join(", "),
    };
}

function toFields(values: FormValues) {
    return {
        title: values.title,
        userId: values.userId === "none" ? null : Number(values.userId),
        priority: values.priority,
        difficulty: values.difficulty,
        dueDate: values.dueDate === "" ? null : values.dueDate,
        tags: [
            ...new Set(
                values.tags
                    .split(",")
                    .map((tag) => tag.trim().toLowerCase())
                    .filter(Boolean),
            ),
        ],
    };
}

export function TaskForm({ task }: { task?: Task }) {
    const assignees = useAssigneeOptions();
    const create = useCreateTask();
    const update = useUpdateTask();
    const mutation = task ? update : create;

    const {
        register,
        control,
        handleSubmit,
        reset,
        formState: { errors },
    } = useForm<FormValues>({
        resolver: zodResolver(schema),
        defaultValues: task ? toFormValues(task) : EMPTY,
    });

    const onSubmit = handleSubmit((values) => {
        const fields = toFields(values);
        if (task) {
            update.mutate({ task, patch: fields });
        } else {
            create.mutate(
                { ...fields, status: "todo", description: "" },
                { onSuccess: () => reset(EMPTY) },
            );
        }
    });

    return (
        <form onSubmit={onSubmit} noValidate className="grid gap-4">
            <div className="grid gap-1.5">
                <Label htmlFor="title">Title</Label>
                <Input
                    id="title"
                    aria-invalid={!!errors.title}
                    aria-describedby={errors.title ? "title-error" : undefined}
                    {...register("title")}
                />
                {errors.title && (
                    <p id="title-error" className="text-destructive text-sm">
                        {errors.title.message}
                    </p>
                )}
            </div>

            <div className="grid grid-cols-2 gap-4">
                <div className="grid gap-1.5">
                    <Label htmlFor="userId">Assignee</Label>
                    <Controller
                        control={control}
                        name="userId"
                        render={({ field }) => (
                            <OptionSelect
                                id="userId"
                                value={field.value}
                                options={assignees}
                                onChange={field.onChange}
                            />
                        )}
                    />
                </div>
                <div className="grid gap-1.5">
                    <Label htmlFor="dueDate">Due date</Label>
                    <Input id="dueDate" type="date" {...register("dueDate")} />
                </div>
                <div className="grid gap-1.5">
                    <Label htmlFor="priority">Priority</Label>
                    <Controller
                        control={control}
                        name="priority"
                        render={({ field }) => (
                            <OptionSelect
                                id="priority"
                                value={field.value}
                                options={PRIORITY_OPTIONS}
                                onChange={field.onChange}
                            />
                        )}
                    />
                </div>
                <div className="grid gap-1.5">
                    <Label htmlFor="difficulty">Difficulty</Label>
                    <Controller
                        control={control}
                        name="difficulty"
                        render={({ field }) => (
                            <OptionSelect
                                id="difficulty"
                                value={field.value}
                                options={DIFFICULTY_OPTIONS}
                                onChange={field.onChange}
                            />
                        )}
                    />
                </div>
            </div>

            <div className="grid gap-1.5">
                <Label htmlFor="tags">Tags (comma separated)</Label>
                <Input
                    id="tags"
                    aria-invalid={!!errors.tags}
                    aria-describedby={errors.tags ? "tags-error" : undefined}
                    {...register("tags")}
                />
                {errors.tags && (
                    <p id="tags-error" className="text-destructive text-sm">
                        {errors.tags.message}
                    </p>
                )}
            </div>

            {mutation.isError && (
                <p role="alert" className="text-destructive text-sm">
                    {mutation.error.message}
                </p>
            )}
            {mutation.isSuccess && (
                <p role="status" className="text-sm text-emerald-400">
                    {task ? "Task updated" : "Task created"}
                </p>
            )}

            <Button type="submit" disabled={mutation.isPending}>
                {task ? "Save changes" : "Create task"}
            </Button>
        </form>
    );
}

interface TaskFormDialogProps {
    open: boolean;
    onOpenChange: (open: boolean) => void;
    task?: Task;
}

export function TaskFormDialog({ open, onOpenChange, task }: TaskFormDialogProps) {
    return (
        <Dialog open={open} onOpenChange={onOpenChange}>
            <DialogContent>
                <DialogHeader>
                    <DialogTitle>{task ? "Edit task" : "New task"}</DialogTitle>
                </DialogHeader>
                <TaskForm task={task} />
            </DialogContent>
        </Dialog>
    );
}

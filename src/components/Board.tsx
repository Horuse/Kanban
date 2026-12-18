"use client";

import { useState } from "react";
import { DragDropProvider } from "@dnd-kit/react";
import { Plus } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Column } from "@/components/Column";
import { Empty, ErrorMessage, Loading } from "@/components/States";
import { TaskFormDialog } from "@/components/TaskForm";
import { useBoard } from "@/hooks/useBoard";
import { useDocumentTitle } from "@/hooks/useDocumentTitle";
import { sensors } from "@/lib/board";

export function Board() {
    const board = useBoard();
    const [creating, setCreating] = useState(false);

    useDocumentTitle("Board");

    if (board.isLoading) {
        return <Loading label="Loading board" />;
    }

    if (board.error) {
        return <ErrorMessage message={board.error.message} onRetry={() => board.refetch()} />;
    }

    return (
        <div className="flex flex-col gap-5">
            <div className="flex flex-wrap items-end justify-between gap-3">
                <div className="grid gap-1.5">
                    <Label htmlFor="search">Search tasks</Label>
                    <Input
                        id="search"
                        type="search"
                        value={board.search}
                        onChange={(event) => board.setSearch(event.target.value)}
                        placeholder="Title"
                        className="w-72"
                    />
                </div>
                <Button onClick={() => setCreating(true)}>
                    <Plus aria-hidden />
                    New task
                </Button>
            </div>

            {board.moveError && (
                <p role="alert" className="text-destructive text-sm">
                    Could not move the task: {board.moveError.message}
                </p>
            )}

            {board.isEmpty ? (
                <Empty text="No tasks found" />
            ) : (
                <DragDropProvider
                    sensors={sensors}
                    onDragOver={board.onDragOver}
                    onDragEnd={board.onDragEnd}
                >
                    <div className="flex gap-4 overflow-x-auto pb-4">
                        {board.view.map(({ status, tasks }) => (
                            <Column key={status} status={status} tasks={tasks} />
                        ))}
                    </div>
                </DragDropProvider>
            )}

            <TaskFormDialog open={creating} onOpenChange={setCreating} />
        </div>
    );
}

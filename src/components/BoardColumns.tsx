"use client";

import { DragDropProvider } from "@dnd-kit/react";
import { Column } from "@/components/Column";
import { Empty, ErrorMessage, Loading } from "@/components/States";
import { useBoardColumns } from "@/hooks/useBoardColumns";
import { useBoardDnd } from "@/hooks/useBoardDnd";
import { sensors } from "@/lib/board";

export function BoardColumns() {
    const board = useBoardColumns();
    const dnd = useBoardDnd(board);

    if (board.isLoading) {
        return <Loading label="Loading board" />;
    }

    if (board.error) {
        return <ErrorMessage message={board.error.message} onRetry={() => board.refetch()} />;
    }

    if (dnd.view.every((column) => column.tasks.length === 0)) {
        return <Empty text="No tasks found" />;
    }

    return (
        <>
            {dnd.moveError && (
                <p role="alert" className="text-destructive text-sm">
                    Could not move the task: {dnd.moveError.message}
                </p>
            )}
            <DragDropProvider
                sensors={sensors}
                onDragOver={dnd.onDragOver}
                onDragEnd={dnd.onDragEnd}
            >
                <div className="flex gap-4 overflow-x-auto pb-4">
                    {dnd.view.map(({ status, tasks }) => (
                        <Column key={status} status={status} tasks={tasks} />
                    ))}
                </div>
            </DragDropProvider>
        </>
    );
}

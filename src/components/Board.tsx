"use client";

import { BoardColumns } from "@/components/BoardColumns";
import { BoardSearch } from "@/components/BoardSearch";
import { NewTaskButton } from "@/components/NewTaskButton";
import { useDocumentTitle } from "@/hooks/useDocumentTitle";

export function Board() {
    useDocumentTitle("Board");

    return (
        <div className="flex flex-col gap-5">
            <div className="flex flex-wrap items-end justify-between gap-3">
                <BoardSearch />
                <NewTaskButton />
            </div>
            <BoardColumns />
        </div>
    );
}

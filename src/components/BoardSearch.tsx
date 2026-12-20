"use client";

import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { useBoardStore } from "@/lib/boardStore";

export function BoardSearch() {
    const search = useBoardStore((state) => state.search);
    const setSearch = useBoardStore((state) => state.setSearch);

    return (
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
    );
}

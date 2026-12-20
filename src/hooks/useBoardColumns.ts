import { useMemo } from "react";
import { useTasks } from "@/hooks/useTasks";
import { groupByStatus } from "@/lib/board";
import { useBoardStore } from "@/lib/boardStore";

export function useBoardColumns() {
    const { tasks, isLoading, error, refetch } = useTasks();
    const search = useBoardStore((state) => state.search);

    const taskById = useMemo(() => new Map(tasks.map((task) => [task.id, task])), [tasks]);
    const columns = useMemo(() => {
        const query = search.trim().toLowerCase();
        return groupByStatus(tasks.filter((task) => task.title.toLowerCase().includes(query)));
    }, [tasks, search]);

    return { tasks, taskById, columns, isLoading, error, refetch };
}

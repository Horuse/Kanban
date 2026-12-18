"use client";

import { useMemo, useState } from "react";
import { Card, CardContent } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Empty, ErrorMessage, Loading } from "@/components/States";
import { UserAvatar } from "@/components/TaskCard";
import { useDocumentTitle } from "@/hooks/useDocumentTitle";
import { useTasks, useUserMap } from "@/hooks/useTasks";
import { summarizeWorkload, type Workload } from "@/lib/tasks";
import { STATUS_LABELS, STATUSES, type Status } from "@/lib/types";
import { cn } from "@/lib/utils";

const STATUS_COLORS: Record<Status, string> = {
    todo: "bg-slate-400",
    "in-progress": "bg-sky-400",
    review: "bg-amber-400",
    done: "bg-emerald-400",
};

function WorkloadBar({ workload }: { workload: Workload }) {
    return (
        <>
            <div className="bg-muted flex h-2 overflow-hidden rounded-full" aria-hidden>
                {STATUSES.map((status) => (
                    <div
                        key={status}
                        className={STATUS_COLORS[status]}
                        style={{ width: `${(workload.byStatus[status] / workload.total) * 100}%` }}
                    />
                ))}
            </div>
            <ul className="text-muted-foreground flex flex-wrap gap-x-3 gap-y-1 text-xs">
                {STATUSES.map((status) => (
                    <li key={status} className="flex items-center gap-1.5">
                        <span
                            aria-hidden
                            className={cn("size-2 rounded-full", STATUS_COLORS[status])}
                        />
                        {STATUS_LABELS[status]}: {workload.byStatus[status]}
                    </li>
                ))}
            </ul>
        </>
    );
}

export function Members() {
    const { tasks, isLoading, error, refetch } = useTasks();
    const users = useUserMap();
    const [search, setSearch] = useState("");

    useDocumentTitle("Members");

    const workloads = useMemo(() => summarizeWorkload(tasks), [tasks]);

    if (isLoading) {
        return <Loading label="Loading members" />;
    }

    if (error) {
        return <ErrorMessage message={error.message} onRetry={() => refetch()} />;
    }

    const query = search.trim().toLowerCase();
    const visible = workloads.filter(({ userId }) => {
        const user = users.get(userId);
        const name = user ? `${user.firstName} ${user.lastName}` : `user ${userId}`;
        return name.toLowerCase().includes(query);
    });

    if (workloads.length === 0) {
        return <Empty text="Nobody has tasks yet" />;
    }

    return (
        <div className="flex flex-col gap-5">
            <div className="grid gap-1.5">
                <Label htmlFor="member-search">Search members</Label>
                <Input
                    id="member-search"
                    type="search"
                    value={search}
                    onChange={(event) => setSearch(event.target.value)}
                    placeholder="Name"
                    className="w-72"
                />
            </div>

            {visible.length === 0 ? (
                <Empty text="No members found" />
            ) : (
                <ul className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
                    {visible.map((workload) => {
                        const user = users.get(workload.userId);
                        return (
                            <li key={workload.userId}>
                                <Card>
                                    <CardContent className="grid gap-3">
                                        <h2 className="flex items-center gap-2 font-semibold">
                                            <UserAvatar user={user} size={32} />
                                            {user
                                                ? `${user.firstName} ${user.lastName}`
                                                : `User ${workload.userId}`}
                                            <span className="text-muted-foreground ml-auto text-sm font-normal">
                                                {workload.total}{" "}
                                                {workload.total === 1 ? "task" : "tasks"}
                                            </span>
                                        </h2>
                                        <WorkloadBar workload={workload} />
                                        <p className="flex gap-4 text-sm">
                                            <span
                                                className={cn(
                                                    workload.overdue > 0 && "text-red-400",
                                                )}
                                            >
                                                Overdue: {workload.overdue}
                                            </span>
                                            <span
                                                className={cn(
                                                    workload.urgent > 0 && "text-amber-400",
                                                )}
                                            >
                                                Urgent: {workload.urgent}
                                            </span>
                                        </p>
                                    </CardContent>
                                </Card>
                            </li>
                        );
                    })}
                </ul>
            )}
        </div>
    );
}

"use client";

import { Empty, ErrorMessage, Loading } from "@/components/States";
import { TaskCard, UserAvatar } from "@/components/TaskCard";
import { useDocumentTitle } from "@/hooks/useDocumentTitle";
import { useTasks, useUserMap } from "@/hooks/useTasks";

export function Members() {
    const { tasks, isLoading, error, refetch } = useTasks();
    const users = useUserMap();

    useDocumentTitle("Members");

    if (isLoading) {
        return <Loading label="Loading members" />;
    }

    if (error) {
        return <ErrorMessage message={error.message} onRetry={() => refetch()} />;
    }

    const assigneeIds = [...new Set(tasks.map((task) => task.userId))].filter(
        (id): id is number => id !== null,
    );

    if (assigneeIds.length === 0) {
        return <Empty text="Nobody has tasks yet" />;
    }

    return (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {assigneeIds.map((id) => {
                const user = users.get(id);
                const own = tasks.filter((task) => task.userId === id);
                return (
                    <section
                        key={id}
                        aria-labelledby={`member-${id}`}
                        className="grid content-start gap-3"
                    >
                        <h2 id={`member-${id}`} className="flex items-center gap-2 font-semibold">
                            <UserAvatar user={user} size={32} />
                            {user ? `${user.firstName} ${user.lastName}` : `User ${id}`}
                        </h2>
                        <ul className="grid gap-2">
                            {own.map((task) => (
                                <li key={task.id}>
                                    <TaskCard task={task} assignee={user}>
                                        <TaskCard.Title />
                                        <TaskCard.Badges />
                                    </TaskCard>
                                </li>
                            ))}
                        </ul>
                    </section>
                );
            })}
        </div>
    );
}

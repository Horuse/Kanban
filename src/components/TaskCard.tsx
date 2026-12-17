import { createContext, useContext, type ReactNode } from "react";
import Image from "next/image";
import Link from "next/link";
import { Calendar } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Card } from "@/components/ui/card";
import { formatDate, isOverdue } from "@/lib/tasks";
import { PRIORITY_LABELS, PRIORITY_STYLES, type Task, type User } from "@/lib/types";
import { cn } from "@/lib/utils";

interface TaskCardContext {
    task: Task;
    assignee: User | undefined;
}

const TaskCardContext = createContext<TaskCardContext | null>(null);

function useTaskCard() {
    const context = useContext(TaskCardContext);
    if (!context) {
        throw new Error("TaskCard parts must be used inside <TaskCard>");
    }
    return context;
}

export function UserAvatar({ user, size = 24 }: { user: User | undefined; size?: number }) {
    if (!user) {
        return <span className="text-muted-foreground text-xs">Unassigned</span>;
    }
    return (
        <Image
            src={user.image}
            alt={`${user.firstName} ${user.lastName}`}
            width={size}
            height={size}
            unoptimized
            className="bg-muted rounded-full"
        />
    );
}

function Root({ task, assignee, children }: TaskCardContext & { children: ReactNode }) {
    return (
        <TaskCardContext value={{ task, assignee }}>
            <Card size="sm" className="relative gap-2 px-3">
                {children}
            </Card>
        </TaskCardContext>
    );
}

function Title() {
    const { task } = useTaskCard();
    return (
        <Link
            href={`/tasks/${task.id}`}
            draggable={false}
            className="font-medium after:absolute after:inset-0 hover:underline"
        >
            {task.title}
        </Link>
    );
}

function Badges() {
    const { task } = useTaskCard();
    return (
        <div className="flex flex-wrap gap-1.5">
            <Badge className={PRIORITY_STYLES[task.priority]}>
                {PRIORITY_LABELS[task.priority]}
            </Badge>
            {task.tags.map((tag) => (
                <Badge key={tag} variant="outline">
                    {tag}
                </Badge>
            ))}
        </div>
    );
}

function Footer() {
    const { task, assignee } = useTaskCard();
    return (
        <div className="flex items-center justify-between">
            {task.dueDate ? (
                <span
                    className={cn(
                        "flex items-center gap-1 text-xs",
                        isOverdue(task) ? "text-destructive" : "text-muted-foreground",
                    )}
                >
                    <Calendar aria-hidden className="size-3" />
                    {formatDate(task.dueDate)}
                    {isOverdue(task) && <span className="sr-only">(overdue)</span>}
                </span>
            ) : (
                <span className="text-muted-foreground text-xs">No due date</span>
            )}
            <UserAvatar user={assignee} />
        </div>
    );
}

export const TaskCard = Object.assign(Root, { Title, Badges, Footer });

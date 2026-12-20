import { notFound } from "next/navigation";
import { TaskDetail } from "@/components/TaskDetail";
import { isTaskId } from "@/lib/tasks";

export default async function TaskPage({ params }: PageProps<"/tasks/[id]">) {
    const { id } = await params;

    if (!isTaskId(id)) {
        notFound();
    }

    return <TaskDetail id={id} />;
}

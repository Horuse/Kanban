import { TaskDetail } from "@/components/TaskDetail";

export default async function TaskPage({ params }: PageProps<"/tasks/[id]">) {
    const { id } = await params;
    return <TaskDetail id={id} />;
}

import { KeyboardSensor, PointerActivationConstraints, PointerSensor } from "@dnd-kit/dom";
import type { Status, Task } from "@/lib/types";

export type Columns = Record<Status, string[]>;

export const sensors = [
    PointerSensor.configure({
        activationConstraints: (event) =>
            event.pointerType === "touch"
                ? [new PointerActivationConstraints.Delay({ value: 250, tolerance: 5 })]
                : [new PointerActivationConstraints.Distance({ value: 5 })],
        preventActivation: () => false,
    }),
    KeyboardSensor,
];

export function groupByStatus(tasks: Task[]): Columns {
    const columns: Columns = { todo: [], "in-progress": [], review: [], done: [] };
    for (const task of tasks) {
        columns[task.status].push(task.id);
    }
    return columns;
}

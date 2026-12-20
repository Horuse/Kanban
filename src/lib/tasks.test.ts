import { describe, expect, it } from "vitest";
import { summarizeWorkload } from "./tasks";
import type { Task } from "./types";

function task(patch: Partial<Task>): Task {
    return {
        id: "1",
        title: "Task",
        userId: 1,
        status: "todo",
        priority: "medium",
        difficulty: "medium",
        tags: [],
        dueDate: null,
        description: "",
        local: false,
        ...patch,
    };
}

describe("summarizeWorkload", () => {
    it("groups tasks by assignee and counts statuses, overdue and urgent", () => {
        const result = summarizeWorkload([
            task({ id: "1", userId: 1, status: "todo", dueDate: "2000-01-01" }),
            task({ id: "2", userId: 1, status: "done", dueDate: "2000-01-01" }),
            task({ id: "3", userId: 1, priority: "urgent" }),
            task({ id: "4", userId: 2 }),
            task({ id: "5", userId: null }),
        ]);

        expect(result.map((item) => item.userId)).toEqual([1, 2]);
        expect(result[0]).toMatchObject({
            total: 3,
            byStatus: { todo: 2, "in-progress": 0, review: 0, done: 1 },
            overdue: 1,
            urgent: 1,
        });
    });
});

describe("isTaskId", () => {
    it("accepts server ids and local ids only", async () => {
        const { isTaskId } = await import("./tasks");
        expect(["5", "24", "local-1797537712995"].every(isTaskId)).toBe(true);
        expect(["abc", "0", "-1", "1e2", "5.5", "local-", "local-x", ""].some(isTaskId)).toBe(
            false,
        );
    });
});

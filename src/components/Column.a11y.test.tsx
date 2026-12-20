import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { DragDropProvider } from "@dnd-kit/react";
import { render, waitFor } from "@testing-library/react";
import axe from "axe-core";
import { afterEach, describe, expect, it, vi } from "vitest";
import { Column } from "@/components/Column";
import type { Task } from "@/lib/types";

function task(id: string, title: string): Task {
    return {
        id,
        title,
        userId: 1,
        status: "todo",
        priority: "medium",
        difficulty: "medium",
        tags: ["bug"],
        dueDate: null,
        description: "",
        local: false,
    };
}

afterEach(() => {
    vi.unstubAllGlobals();
});

describe("Column accessibility", () => {
    it("has no axe violations for the draggable cards", async () => {
        vi.stubGlobal(
            "fetch",
            vi.fn(async () => new Response(JSON.stringify({ users: [] }))),
        );
        const client = new QueryClient();
        const { container } = render(
            <QueryClientProvider client={client}>
                <DragDropProvider>
                    <Column status="todo" tasks={[task("1", "First"), task("2", "Second")]} />
                </DragDropProvider>
            </QueryClientProvider>,
        );

        await waitFor(() =>
            expect(container.querySelector("li")).toHaveAttribute("aria-roledescription"),
        );

        const result = await axe.run(container, {
            rules: { "color-contrast": { enabled: false } },
        });

        expect(result.violations.map((item) => `${item.id}: ${item.nodes.length}`)).toEqual([]);
    });
});

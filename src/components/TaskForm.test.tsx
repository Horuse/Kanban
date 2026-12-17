import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { TaskForm } from "@/components/TaskForm";

type Handler = (url: string, init?: RequestInit) => Response;

function mockApi(handler: Handler) {
    const fetchMock = vi.fn(async (url: string, init?: RequestInit) => handler(url, init));
    vi.stubGlobal("fetch", fetchMock);
    return fetchMock;
}

function json(status: number, body: unknown) {
    return new Response(JSON.stringify(body), {
        status,
        headers: { "Content-Type": "application/json" },
    });
}

function renderForm() {
    const client = new QueryClient({ defaultOptions: { queries: { retry: false } } });
    return render(
        <QueryClientProvider client={client}>
            <TaskForm />
        </QueryClientProvider>,
    );
}

beforeEach(() => {
    localStorage.clear();
});

afterEach(() => {
    vi.unstubAllGlobals();
});

describe("TaskForm", () => {
    it("shows an accessible validation error for a short title", async () => {
        const fetchMock = mockApi(() => json(200, { users: [] }));
        const user = userEvent.setup();
        renderForm();

        await user.type(screen.getByLabelText("Title"), "ab");
        await user.click(screen.getByRole("button", { name: "Create task" }));

        const input = screen.getByLabelText("Title");
        const error = await screen.findByText("Title must be at least 3 characters");
        expect(input).toHaveAttribute("aria-invalid", "true");
        expect(input).toHaveAttribute("aria-describedby", error.id);
        expect(fetchMock.mock.calls.some(([, init]) => init?.method === "POST")).toBe(false);
    });

    it("sends a POST request and shows success", async () => {
        const fetchMock = mockApi((_, init) =>
            init?.method === "POST"
                ? json(201, { id: 255, todo: "Write report", completed: false, userId: 1 })
                : json(200, { users: [] }),
        );
        const user = userEvent.setup();
        renderForm();

        await user.type(screen.getByLabelText("Title"), "Write report");
        await user.click(screen.getByRole("button", { name: "Create task" }));

        expect(await screen.findByRole("status")).toHaveTextContent("Task created");
        const post = fetchMock.mock.calls.find(([, init]) => init?.method === "POST");
        expect(post).toBeDefined();
        expect(JSON.parse(String(post?.[1]?.body)).todo).toBe("Write report");
    });

    it("shows the server error", async () => {
        mockApi((_, init) =>
            init?.method === "POST"
                ? json(500, { message: "Server is down" })
                : json(200, { users: [] }),
        );
        const user = userEvent.setup();
        renderForm();

        await user.type(screen.getByLabelText("Title"), "Write report");
        await user.click(screen.getByRole("button", { name: "Create task" }));

        await waitFor(() => expect(screen.getByRole("alert")).toHaveTextContent("Server is down"));
    });
});

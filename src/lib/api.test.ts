import { afterEach, describe, expect, it, vi } from "vitest";
import { api, ApiError } from "./api";

function mockFetch(status: number, body: unknown) {
    const fetchMock = vi.fn().mockResolvedValue(
        new Response(JSON.stringify(body), {
            status,
            headers: { "Content-Type": "application/json" },
        }),
    );
    vi.stubGlobal("fetch", fetchMock);
    return fetchMock;
}

afterEach(() => {
    vi.unstubAllGlobals();
});

describe("api", () => {
    it("returns todos and forwards the abort signal", async () => {
        const todo = { id: 1, todo: "Write tests", completed: false, userId: 2 };
        const fetchMock = mockFetch(200, { todos: [todo] });
        const controller = new AbortController();

        const todos = await api.getTodos(controller.signal);

        expect(todos).toEqual([todo]);
        expect(fetchMock.mock.calls[0][1].signal).toBe(controller.signal);
    });

    it("sends a POST request with a JSON body", async () => {
        const fetchMock = mockFetch(201, { id: 255, todo: "New", completed: false, userId: 1 });

        await api.addTodo({ todo: "New", completed: false, userId: 1 });

        const [url, init] = fetchMock.mock.calls[0];
        expect(url).toContain("/todos/add");
        expect(init.method).toBe("POST");
        expect(JSON.parse(init.body)).toEqual({ todo: "New", completed: false, userId: 1 });
    });

    it("throws ApiError with the server message", async () => {
        mockFetch(404, { message: "Todo with id '999' not found" });

        await expect(api.getTodo(999)).rejects.toMatchObject({
            name: "Error",
            status: 404,
            message: "Todo with id '999' not found",
        });
        await expect(api.getTodo(999)).rejects.toBeInstanceOf(ApiError);
    });
});

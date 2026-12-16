"use client";

import { useEffect, useState, type ReactNode } from "react";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { useTasksStore } from "@/lib/store";

export function Providers({ children }: { children: ReactNode }) {
    const [queryClient] = useState(() => new QueryClient());

    useEffect(() => {
        Promise.resolve(useTasksStore.persist.rehydrate()).then(() => {
            useTasksStore.setState({ hydrated: true });
        });
    }, []);

    return <QueryClientProvider client={queryClient}>{children}</QueryClientProvider>;
}

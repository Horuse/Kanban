"use client";

import { ErrorMessage } from "@/components/States";

export default function TaskError({ error, reset }: { error: Error; reset: () => void }) {
    return <ErrorMessage message={error.message} onRetry={reset} />;
}

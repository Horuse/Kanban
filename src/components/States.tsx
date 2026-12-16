import { Button } from "@/components/ui/button";

export function Loading({ label }: { label: string }) {
    return (
        <p role="status" className="text-muted-foreground py-16 text-center">
            {label}…
        </p>
    );
}

export function ErrorMessage({ message, onRetry }: { message: string; onRetry: () => void }) {
    return (
        <div role="alert" className="flex flex-col items-center gap-3 py-16 text-center">
            <p className="text-destructive">{message}</p>
            <Button variant="outline" onClick={onRetry}>
                Try again
            </Button>
        </div>
    );
}

export function Empty({ text }: { text: string }) {
    return <p className="text-muted-foreground py-16 text-center">{text}</p>;
}

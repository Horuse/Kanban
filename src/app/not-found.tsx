import Link from "next/link";

export default function NotFound() {
    return (
        <div className="flex flex-col items-center gap-3 py-16">
            <h1 className="text-2xl font-semibold">Page not found</h1>
            <Link href="/" className="text-muted-foreground underline">
                Back to the board
            </Link>
        </div>
    );
}

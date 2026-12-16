"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { cn } from "@/lib/utils";

const LINKS = [
    { href: "/", label: "Board" },
    { href: "/members", label: "Members" },
];

export function Header() {
    const pathname = usePathname();

    return (
        <header className="border-b">
            <nav aria-label="Main" className="mx-auto flex max-w-7xl items-center gap-2 px-4 py-3">
                <span className="mr-4 text-lg font-semibold">Kanban</span>
                {LINKS.map(({ href, label }) => {
                    const active = pathname === href;
                    return (
                        <Link
                            key={href}
                            href={href}
                            aria-current={active ? "page" : undefined}
                            className={cn(
                                "rounded-lg px-3 py-1.5 text-sm font-medium",
                                active
                                    ? "bg-muted text-foreground"
                                    : "text-muted-foreground hover:text-foreground",
                            )}
                        >
                            {label}
                        </Link>
                    );
                })}
            </nav>
        </header>
    );
}

import type { Metadata } from "next";
import { Geist } from "next/font/google";
import { Header } from "@/components/Header";
import { Providers } from "@/components/Providers";
import "./globals.css";

const geist = Geist({ subsets: ["latin"], variable: "--font-sans" });

export const metadata: Metadata = {
    title: { template: "%s · Kanban", default: "Kanban" },
    description: "Kanban board with tasks, assignees, tags and priorities",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
    return (
        <html lang="en" className={`${geist.variable} dark`}>
            <body className="min-h-screen font-sans antialiased">
                <Providers>
                    <Header />
                    <main className="mx-auto max-w-7xl px-4 py-6">{children}</main>
                </Providers>
            </body>
        </html>
    );
}

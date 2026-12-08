import { db } from "@/lib/db";
import { SiteHeader } from "@/components/site-header";
import { GuestbookCanvas } from "./guestbook-canvas";
import { Metadata } from "next";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
    title: "Guestbook",
    description: "Interactive infinite canvas guestbook — drag, zoom, and leave a note.",
    alternates: {
        canonical: "/guestbook",
    },
};

export default async function GuestbookPage() {
    const entries = await db.guestbookEntry.findMany({
        orderBy: { createdAt: "desc" },
    });

    const serialized = entries.map((e) => ({
        id: e.id,
        name: e.name,
        message: e.message,
        imageUrl: e.imageUrl,
        createdAt: e.createdAt.toISOString(),
    }));

    return (
        <div className="flex h-dvh flex-col overflow-hidden bg-background text-foreground">
            <SiteHeader />
            <main className="flex-1 min-h-0">
                <GuestbookCanvas entries={serialized} />
            </main>
        </div>
    );
}

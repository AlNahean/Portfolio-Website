import { Metadata } from "next";
import { ArrowLeft } from "lucide-react";
import { SiteHeader } from "@/components/site-header";
import { SiteFooter } from "@/components/site-footer";
import { PrefetchLink } from "@/components/prefetch-link";
import { Button } from "@/components/ui/button";
import { QrCodeGenerator } from "@/components/tools/qr-code-generator";

export const metadata: Metadata = {
    title: "QR Code Generator | Tools",
    description:
        "Generate customizable PNG and SVG QR codes for URLs, plain text, email, phone numbers, and Wi-Fi credentials directly in your browser.",
    alternates: {
        canonical: "/tools/qr-code-generator",
    },
};

export default function QrCodeGeneratorPage() {
    return (
        <div className="flex min-h-screen flex-col bg-background text-foreground">
            <SiteHeader />
            <main className="flex-1 container py-12">
                <div className="mb-8">
                    <Button
                        asChild
                        variant="outline"
                        size="sm"
                        className="rounded-xl border-2 border-secondary hover:border-secondary/80"
                    >
                        <PrefetchLink href="/tools" prefetchOnIdle>
                            <ArrowLeft className="mr-2 size-4" />
                            Back to Tools
                        </PrefetchLink>
                    </Button>
                </div>

                <div className="mb-10 space-y-3">
                    <p className="text-xs font-bold tracking-widest uppercase text-primary">
                        Utility Tool
                    </p>
                    <h1 className="font-heading text-4xl font-bold tracking-tight sm:text-5xl">
                        QR Code Generator
                    </h1>
                    <p className="text-muted-foreground max-w-2xl text-lg">
                        Create high-contrast QR codes for links, text, email, phone numbers, and Wi-Fi networks with custom colors, margins, and error correction.
                    </p>
                </div>

                <QrCodeGenerator />
            </main>
            <SiteFooter />
        </div>
    );
}

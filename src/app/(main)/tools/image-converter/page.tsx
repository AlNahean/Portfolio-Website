import { Metadata } from "next";
import { ArrowLeft } from "lucide-react";
import { SiteHeader } from "@/components/site-header";
import { SiteFooter } from "@/components/site-footer";
import { PrefetchLink } from "@/components/prefetch-link";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { ImageConverter } from "@/components/tools/image-converter";

export const metadata: Metadata = {
    title: "Image Converter (FFmpeg WASM) | Tools",
    description:
        "Convert JPG, PNG, WebP, AVIF, GIF, BMP, TIFF, TGA, PPM, SVG, ICO, and HEIC images locally in your browser using FFmpeg WASM. Zero server uploads.",
    alternates: {
        canonical: "/tools/image-converter",
    },
};

export default function ImageConverterPage() {
    return (
        <div className="flex min-h-screen flex-col bg-background text-foreground">
            <SiteHeader />
            <main className="flex-1 container px-4 sm:px-6 py-6 sm:py-8 space-y-5">
                <div className="flex flex-wrap items-center justify-between gap-3">
                    <div className="flex flex-wrap items-center gap-3">
                        <Button
                            asChild
                            variant="outline"
                            size="sm"
                            className="h-8 rounded-xl border-2 border-secondary hover:border-secondary/80"
                        >
                            <PrefetchLink href="/tools" prefetchOnIdle>
                                <ArrowLeft className="mr-1.5 size-3.5" />
                                Tools
                            </PrefetchLink>
                        </Button>
                        <h1 className="font-heading text-2xl font-bold tracking-tight sm:text-3xl">
                            Image Converter
                        </h1>
                        <Badge variant="secondary" className="rounded-full font-mono text-[11px]">
                            Local · FFmpeg WASM
                        </Badge>
                    </div>
                </div>

                <ImageConverter />
            </main>
            <SiteFooter />
        </div>
    );
}

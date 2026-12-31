import { Metadata } from "next";
import { ArrowLeft } from "lucide-react";
import { SiteHeader } from "@/components/site-header";
import { SiteFooter } from "@/components/site-footer";
import { PrefetchLink } from "@/components/prefetch-link";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { VideoConverter } from "@/components/tools/video-converter";

export const metadata: Metadata = {
    title: "Video Converter & GIF Maker (FFmpeg WASM) | Tools",
    description:
        "Convert MP4, WebM, MOV, MKV, create palette-optimized GIFs, trim clips, extract MP3/WAV audio, and snapshot frames locally in your browser using FFmpeg WASM.",
    alternates: {
        canonical: "/tools/video-converter",
    },
};

export default function VideoConverterPage() {
    return (
        <div className="flex min-h-screen flex-col bg-background text-foreground">
            <SiteHeader />
            <main className="flex-1 container px-4 sm:px-6 py-6 sm:py-8 space-y-5">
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
                        Video Converter
                    </h1>
                    <Badge variant="secondary" className="rounded-full font-mono text-[11px]">
                        Local · FFmpeg WASM
                    </Badge>
                </div>

                <VideoConverter />
            </main>
            <SiteFooter />
        </div>
    );
}

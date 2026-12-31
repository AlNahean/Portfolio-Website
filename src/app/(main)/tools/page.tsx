import { Metadata } from "next";
import {
    ArrowRight,
    Binary,
    Braces,
    Contrast,
    Dna,
    FileText,
    Film,
    ImageIcon,
    KeyRound,
    QrCode,
    Regex,
} from "lucide-react";
import { SiteHeader } from "@/components/site-header";
import { SiteFooter } from "@/components/site-footer";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { PrefetchLink } from "@/components/prefetch-link";

export const metadata: Metadata = {
    title: "Tools | Developer & Everyday Utilities",
    description:
        "Fast, privacy-first browser utilities including a QR Code Generator, BioToolbox, and upcoming developer tools.",
    alternates: {
        canonical: "/tools",
    },
};

interface ToolItem {
    name: string;
    description: string;
    category: string;
    status: "live" | "soon";
    href?: string;
    icon: React.ComponentType<{ className?: string }>;
}

const TOOLS: ToolItem[] = [
    {
        name: "QR Code Generator",
        description:
            "Generate customizable QR codes for URLs, plain text, email, phone, and Wi-Fi with PNG/SVG export and error correction.",
        category: "Generator",
        status: "live",
        href: "/tools/qr-code-generator",
        icon: QrCode,
    },
    {
        name: "Image Converter",
        description:
            "Convert JPG, PNG, WebP, AVIF, GIF, BMP, TIFF, TGA, PPM, SVG, ICO, and HEIC locally in your browser via FFmpeg WASM.",
        category: "Media",
        status: "live",
        href: "/tools/image-converter",
        icon: ImageIcon,
    },
    {
        name: "Video Converter",
        description:
            "Convert MP4, WebM, MOV, MKV, create palette-optimized GIFs, trim clips, extract MP3/WAV audio, and snapshot frames locally.",
        category: "Video",
        status: "live",
        href: "/tools/video-converter",
        icon: Film,
    },
    {
        name: "BioToolbox",
        description:
            "Interactive bioinformatics suite with sequence dashboards, FASTA formatter, VCF viewer, alignments, and 3D protein structures.",
        category: "Bioinformatics",
        status: "live",
        href: "/biotoolbox",
        icon: Dna,
    },
    {
        name: "JSON Formatter & Validator",
        description:
            "Pretty-print, minify, validate, and inspect JSON payloads with clear syntax error locations.",
        category: "Developer",
        status: "soon",
        icon: Braces,
    },
    {
        name: "Base64 Encoder / Decoder",
        description:
            "Encode and decode UTF-8 text or small assets to Base64 locally without leaving your browser.",
        category: "Encoding",
        status: "soon",
        icon: Binary,
    },
    {
        name: "UUID & Token Generator",
        description:
            "Generate bulk UUID v4 identifiers and cryptographically secure random tokens with one-click copy.",
        category: "Generator",
        status: "soon",
        icon: KeyRound,
    },
    {
        name: "Color Contrast Checker",
        description:
            "Verify WCAG AA and AAA contrast ratios between foreground and background colors before shipping UI.",
        category: "Design",
        status: "soon",
        icon: Contrast,
    },
    {
        name: "Markdown Previewer",
        description:
            "Draft and preview GitHub-flavored Markdown side by side with clean HTML export.",
        category: "Writing",
        status: "soon",
        icon: FileText,
    },
    {
        name: "Regex Tester",
        description:
            "Test regular expressions live with match highlighting, flags, and capture group inspection.",
        category: "Developer",
        status: "soon",
        icon: Regex,
    },
];

export default function ToolsPage() {
    const liveTools = TOOLS.filter((t) => t.status === "live");
    const plannedTools = TOOLS.filter((t) => t.status === "soon");

    return (
        <div className="flex min-h-screen flex-col bg-background text-foreground">
            <SiteHeader />
            <main className="flex-1 container py-12 space-y-14">
                {/* Header */}
                <div className="space-y-4">
                    <p className="text-xs font-bold tracking-widest uppercase text-primary">
                        Tools
                    </p>
                    <h1 className="font-heading text-4xl font-bold tracking-tight sm:text-5xl">
                        Browser utilities &amp; tools
                    </h1>
                    <p className="text-muted-foreground max-w-2xl text-lg">
                        Fast, client-side tools built for everyday engineering and research work. Everything runs locally in your browser.
                    </p>
                </div>

                {/* Featured Live Tool Banner */}
                <section className="rounded-3xl border-2 border-secondary bg-muted/20 hover:bg-card transition-colors p-6 md:p-8">
                    <div className="flex flex-col gap-6 md:flex-row md:items-center md:justify-between">
                        <div className="flex items-start gap-4">
                            <div className="flex size-12 shrink-0 items-center justify-center rounded-xl bg-secondary text-primary">
                                <QrCode className="size-6" />
                            </div>
                            <div className="space-y-1.5">
                                <div className="flex flex-wrap items-center gap-2">
                                    <Badge variant="secondary" className="rounded-full">
                                        Featured
                                    </Badge>
                                    <span className="text-xs font-medium text-muted-foreground">
                                        Client-side PNG &amp; SVG export
                                    </span>
                                </div>
                                <h2 className="text-2xl font-bold tracking-tight">
                                    QR Code Generator
                                </h2>
                                <p className="text-sm text-muted-foreground max-w-xl">
                                    Create clean, scannable QR codes for URLs, plain text, email, phone numbers, and Wi-Fi credentials with custom colors and error correction.
                                </p>
                            </div>
                        </div>

                        <Button
                            asChild
                            size="lg"
                            className="rounded-full border-2 border-primary bg-primary text-primary-foreground shrink-0"
                        >
                            <PrefetchLink href="/tools/qr-code-generator" prefetchOnIdle>
                                Open Generator
                                <ArrowRight className="ml-2 size-4" />
                            </PrefetchLink>
                        </Button>
                    </div>
                </section>

                {/* Live Tools Grid */}
                <section className="space-y-6">
                    <div className="flex items-center justify-between border-b border-border/60 pb-3">
                        <h2 className="text-xl font-bold tracking-tight">Available Now</h2>
                        <span className="text-xs font-mono text-muted-foreground">
                            {liveTools.length} tools
                        </span>
                    </div>

                    <div className="grid gap-6 md:grid-cols-2">
                        {liveTools.map((tool) => {
                            const Icon = tool.icon;
                            return (
                                <PrefetchLink
                                    key={tool.name}
                                    href={tool.href!}
                                    prefetchOnIdle
                                    className="group flex flex-col justify-between gap-6 rounded-3xl border-2 border-secondary bg-muted/20 hover:bg-card transition-colors p-6"
                                >
                                    <div className="space-y-4">
                                        <div className="flex items-start justify-between gap-4">
                                            <div className="flex size-11 items-center justify-center rounded-xl bg-secondary text-primary">
                                                <Icon className="size-5" />
                                            </div>
                                            <Badge variant="secondary" className="rounded-full">
                                                {tool.category}
                                            </Badge>
                                        </div>
                                        <div className="space-y-2">
                                            <h3 className="text-xl font-bold tracking-tight group-hover:text-primary transition-colors">
                                                {tool.name}
                                            </h3>
                                            <p className="text-sm text-muted-foreground leading-relaxed">
                                                {tool.description}
                                            </p>
                                        </div>
                                    </div>
                                    <div className="inline-flex items-center text-sm font-semibold text-primary">
                                        Launch tool
                                        <ArrowRight className="ml-1.5 size-4 transition-transform group-hover:translate-x-1" />
                                    </div>
                                </PrefetchLink>
                            );
                        })}
                    </div>
                </section>

                {/* Planned Tools Grid */}
                <section className="space-y-6">
                    <div className="flex items-center justify-between border-b border-border/60 pb-3">
                        <h2 className="text-xl font-bold tracking-tight">Planned Next</h2>
                        <span className="text-xs font-mono text-muted-foreground">
                            {plannedTools.length} upcoming
                        </span>
                    </div>

                    <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
                        {plannedTools.map((tool) => {
                            const Icon = tool.icon;
                            return (
                                <div
                                    key={tool.name}
                                    className="flex flex-col justify-between gap-4 rounded-3xl border-2 border-secondary bg-muted/20 p-6"
                                >
                                    <div className="space-y-4">
                                        <div className="flex items-start justify-between gap-4">
                                            <div className="flex size-10 items-center justify-center rounded-xl bg-secondary text-muted-foreground">
                                                <Icon className="size-5" />
                                            </div>
                                            <Badge variant="outline" className="rounded-full border-secondary text-muted-foreground">
                                                Coming soon
                                            </Badge>
                                        </div>
                                        <div className="space-y-1.5">
                                            <h3 className="text-lg font-bold tracking-tight">
                                                {tool.name}
                                            </h3>
                                            <p className="text-sm text-muted-foreground leading-relaxed">
                                                {tool.description}
                                            </p>
                                        </div>
                                    </div>
                                    <span className="text-xs font-mono uppercase tracking-wider text-muted-foreground">
                                        {tool.category}
                                    </span>
                                </div>
                            );
                        })}
                    </div>
                </section>
            </main>
            <SiteFooter />
        </div>
    );
}

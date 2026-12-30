"use client";

import { useEffect, useRef, useState } from "react";
import dynamic from "next/dynamic";
import {
    Search, Hexagon, AlignLeft, Calculator,
    LineChart, Table, AlignCenter, Network, FileCode
} from "lucide-react";

const SequenceDashboard = dynamic(() => import("@/app/(main)/biotoolbox/_components/sequence-dashboard"), {
    ssr: false,
    loading: () => <div className="h-[420px] w-full animate-pulse rounded-2xl bg-muted/40" />,
});

const SequenceViewer = dynamic(() => import("@/app/(main)/biotoolbox/_components/sequence-viewer"), { ssr: false });
const FastaFormatter = dynamic(() => import("@/app/(main)/biotoolbox/_components/fasta-formatter"), { ssr: false });
const VcfViewer = dynamic(() => import("@/app/(main)/biotoolbox/_components/vcf-viewer"), { ssr: false });
const PairwiseAlignment = dynamic(() => import("@/app/(main)/biotoolbox/_components/pairwise-alignment"), { ssr: false });
const VolcanoPlot = dynamic(() => import("@/app/(main)/biotoolbox/_components/volcano-plot"), { ssr: false });
const Protein3D = dynamic(() => import("@/app/(main)/biotoolbox/_components/protein-3d"), { ssr: false });
const GenomeBrowser = dynamic(() => import("@/app/(main)/biotoolbox/_components/genome-browser"), { ssr: false });
const NetworkBuilder = dynamic(() => import("@/app/(main)/biotoolbox/_components/network-builder"), { ssr: false });

// Notice: AlphaFold Colab is hidden as requested
const TOOLS = [
    { id: "dashboard", name: "Sequence Dashboard", icon: Calculator, Component: SequenceDashboard },
    { id: "viewer", name: "Sequence Viewer", icon: AlignLeft, Component: SequenceViewer },
    { id: "formatter", name: "FASTA Formatter", icon: FileCode, Component: FastaFormatter },
    { id: "vcf-viewer", name: "VCF Viewer", icon: Table, Component: VcfViewer },
    { id: "alignment", name: "Pairwise Alignment", icon: AlignCenter, Component: PairwiseAlignment },
    { id: "volcano", name: "Volcano Plot", icon: LineChart, Component: VolcanoPlot },
    { id: "structure", name: "3D Protein Structure", icon: Hexagon, Component: Protein3D },
    { id: "genome", name: "Genome Browser", icon: Search, Component: GenomeBrowser },
    { id: "network", name: "Network Builder", icon: Network, Component: NetworkBuilder },
];

export function BioToolboxSection() {
    const [activeTool, setActiveTool] = useState(TOOLS[0].id);
    const [inView, setInView] = useState(false);
    const sectionRef = useRef<HTMLElement>(null);
    const ActiveComponent = TOOLS.find((t) => t.id === activeTool)?.Component ?? SequenceDashboard;

    useEffect(() => {
        const el = sectionRef.current;
        if (!el) return;
        const observer = new IntersectionObserver(
            ([entry]) => {
                if (entry.isIntersecting) {
                    setInView(true);
                    observer.disconnect();
                }
            },
            { rootMargin: "300px" }
        );
        observer.observe(el);
        return () => observer.disconnect();
    }, []);

    return (
        <section ref={sectionRef} id="biotoolbox" className="py-24 container-wrapper 3xl:fixed:px-0 px-6 scroll-mt-16">
            <div className="3xl:fixed:container max-w-8xl mx-auto flex flex-col h-full">

                {/* Section Header */}
                <div className="mb-12">
                    <h2 className="text-3xl font-black uppercase tracking-tighter mb-2 text-foreground">
                        BioToolbox
                    </h2>
                    <p className="text-muted-foreground font-mono text-sm max-w-2xl">
                        Interactive web-based bioinformatics tools and research utilities.
                        Select a tool from the menu below to start analyzing data directly in your browser.
                    </p>
                </div>

                {/* Embedded Application Container */}
                <div className="flex flex-col md:flex-row gap-4 md:gap-6 min-h-[600px] h-[70vh] max-h-[850px]">

                    {/* Navigation: Horizontal scroll on mobile, Vertical on desktop */}
                    <div className="w-full md:w-64 bg-muted/20 hover:bg-card transition-colors border-2 border-secondary rounded-3xl p-2 md:p-4 flex flex-row md:flex-col gap-2 overflow-x-auto md:overflow-y-auto shrink-0 shadow-sm no-scrollbar">
                        <h2 className="hidden md:block text-[10px] font-bold tracking-widest uppercase text-muted-foreground mb-3 px-2 mt-2">
                            Tools Suite
                        </h2>
                        {TOOLS.map((tool) => (
                            <button
                                key={tool.id}
                                onClick={() => setActiveTool(tool.id)}
                                className={`flex items-center gap-2 md:gap-3 px-3 py-2 md:py-2.5 rounded-xl text-xs md:text-sm font-medium transition-colors text-left shrink-0 ${activeTool === tool.id
                                    ? "bg-primary/10 text-primary border-secondary border-2"
                                    : "bg-muted/30 md:bg-transparent border-2 border-transparent hover:bg-muted text-muted-foreground hover:text-foreground"
                                    }`}
                            >
                                <tool.icon className="size-3.5 md:size-4 shrink-0" />
                                <span className="whitespace-nowrap md:truncate">{tool.name}</span>
                            </button>
                        ))}
                    </div>

                    {/* Main Content Area */}
                    <div className="flex-1 bg-muted/20 hover:bg-card transition-colors border-2 border-secondary rounded-3xl p-4 md:p-6 overflow-y-auto shadow-sm relative min-h-[60vh] md:min-h-0">
                        {inView ? (
                            <ActiveComponent />
                        ) : (
                            <div className="h-[420px] w-full animate-pulse rounded-2xl bg-muted/40" />
                        )}
                    </div>

                </div>

                {/* Attribution Footer */}
                <div className="mt-8 text-center text-sm text-muted-foreground">
                    This BioToolbox section was inspired by the work of{" "}
                    <a
                        href="https://ayyucedemirbas.github.io/"
                        target="_blank"
                        rel="noopener noreferrer"
                        className="text-primary hover:underline font-semibold"
                    >
                        Ayyuce Demirbas
                    </a>.
                </div>

            </div>
        </section>
    );
}
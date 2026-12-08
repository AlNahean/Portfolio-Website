"use client";

import { useState } from "react";
import dynamic from "next/dynamic";
import { 
  Search, Hexagon, AlignLeft, Calculator, 
  LineChart, Table, AlignCenter, Network, FileCode 
} from "lucide-react";

import SequenceDashboard from "./sequence-dashboard";

const SequenceViewer = dynamic(() => import("./sequence-viewer"), { ssr: false });
const FastaFormatter = dynamic(() => import("./fasta-formatter"), { ssr: false });
const PairwiseAlignment = dynamic(() => import("./pairwise-alignment"), { ssr: false });
const VcfViewer = dynamic(() => import("./vcf-viewer"), { ssr: false });
const VolcanoPlot = dynamic(() => import("./volcano-plot"), { ssr: false });
const NetworkBuilder = dynamic(() => import("./network-builder"), { ssr: false });
const Protein3D = dynamic(() => import("./protein-3d"), { ssr: false });
const GenomeBrowser = dynamic(() => import("./genome-browser"), { ssr: false });

const TOOLS = [
  { id: "dashboard", name: "Sequence Dashboard", icon: Calculator, Component: SequenceDashboard },
  { id: "viewer", name: "Sequence Viewer", icon: AlignLeft, Component: SequenceViewer },
  { id: "formatter", name: "FASTA Formatter", icon: FileCode, Component: FastaFormatter },
  // { id: "alphafold", name: "AlphaFold Colab", icon: Dna, Component: AlphaFoldColab }, // Hidden
  { id: "vcf-viewer", name: "VCF Viewer", icon: Table, Component: VcfViewer },
  { id: "alignment", name: "Pairwise Alignment", icon: AlignCenter, Component: PairwiseAlignment },
  { id: "volcano", name: "Volcano Plot", icon: LineChart, Component: VolcanoPlot },
  { id: "structure", name: "3D Protein Structure", icon: Hexagon, Component: Protein3D },
  { id: "genome", name: "Genome Browser", icon: Search, Component: GenomeBrowser },
  { id: "network", name: "Network Builder", icon: Network, Component: NetworkBuilder },
];

export default function BioToolboxClient() {
  const [activeTool, setActiveTool] = useState(TOOLS[0].id);
  const ActiveComponent = TOOLS.find((t) => t.id === activeTool)?.Component ?? SequenceDashboard;

  return (
    <div className="3xl:fixed:container max-w-7xl mx-auto flex flex-col h-full">
      <div className="flex flex-col md:flex-row gap-4 md:gap-6 md:h-[calc(100vh-180px)] min-h-[600px]">
        
        {/* Navigation: Horizontal scroll on mobile, Vertical on desktop */}
        <div className="w-full md:w-64 bg-muted/20 hover:bg-card transition-colors border-2 border-secondary rounded-3xl p-2 md:p-4 flex flex-row md:flex-col gap-2 overflow-x-auto md:overflow-y-auto shrink-0 shadow-sm no-scrollbar">
          <h2 className="hidden md:block text-[10px] font-bold tracking-widest uppercase text-muted-foreground mb-3 px-2 mt-2">
            BioToolbox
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
          <ActiveComponent />
        </div>
      </div>

      {/* Attribution Footer */}
      <div className="mt-8 text-center text-sm text-muted-foreground">
        This BioToolbox section was inspired by the work of <a href="https://ayyucedemirbas.github.io/" target="_blank" rel="noopener noreferrer" className="text-primary hover:underline font-medium">Ayyuce Demirbas</a>.
      </div>
    </div>
  );
}

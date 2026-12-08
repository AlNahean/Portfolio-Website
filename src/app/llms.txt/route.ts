import { NextResponse } from "next/server";
import { siteConfig } from "@/lib/config";
import { getLlmsCollections } from "@/lib/llms";

export const revalidate = false;

export async function GET() {
  const collections = getLlmsCollections();

  const lines: string[] = [
    `# ${siteConfig.name}`,
    "",
    `> ${siteConfig.description}`,
    "",
    `Portfolio, technical blog, RAG curriculum, documentation, bioinformatics tools, and case studies by ${siteConfig.author.name}.`,
    "",
    `- Full content dump: [llms-full.txt](${siteConfig.url}/llms-full.txt)`,
    `- Sitemap: [sitemap.xml](${siteConfig.url}/sitemap.xml)`,
    `- BioToolbox: [BioToolbox](${siteConfig.url}/biotoolbox)`,
    "",
  ];

  for (const section of collections) {
    lines.push(`## ${section.title}`, "");
    for (const page of section.pages) {
      const desc = page.description ? `: ${page.description}` : "";
      lines.push(`- [${page.title}](${page.mdUrl})${desc}`);
    }
    lines.push("");
  }

  return new NextResponse(lines.join("\n"), {
    headers: {
      "Content-Type": "text/plain; charset=utf-8",
    },
  });
}

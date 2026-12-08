import { NextResponse } from "next/server";
import { siteConfig } from "@/lib/config";
import { getLlmsCollections } from "@/lib/llms";

export const revalidate = false;

export async function GET() {
  const collections = getLlmsCollections();

  const chunks: string[] = [
    `# ${siteConfig.name}`,
    "",
    `> ${siteConfig.description}`,
    "",
  ];

  for (const section of collections) {
    chunks.push(`# Section: ${section.title}`, "");
    for (const page of section.pages) {
      chunks.push(`## ${page.title}`);
      chunks.push(`URL: ${page.url}`);
      if (page.description) {
        chunks.push(`Description: ${page.description}`);
      }
      chunks.push("");
      if (page.content) {
        chunks.push(page.content.trim(), "");
      }
      chunks.push("---", "");
    }
  }

  return new NextResponse(chunks.join("\n"), {
    headers: {
      "Content-Type": "text/plain; charset=utf-8",
    },
  });
}

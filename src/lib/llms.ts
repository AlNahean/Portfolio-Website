import { siteConfig } from "@/lib/config";
import {
  source,
  blogSource,
  ragSource,
  guidesSource,
  projectSource,
  caseStudySource,
  publicationSource,
  reflectionSource,
  authorSource,
} from "@/lib/source";

export interface LlmsPageEntry {
  title: string;
  description?: string;
  url: string;
  mdUrl: string;
  content?: string;
}

export interface LlmsCollection {
  title: string;
  pages: LlmsPageEntry[];
}

function mapSourcePages(
  pages: ReturnType<typeof blogSource.getPages>
): LlmsPageEntry[] {
  return pages.map((page) => {
    const fullUrl = `${siteConfig.url}${page.url}`;
    const hasSlug = Array.isArray(page.slugs) && page.slugs.length > 0;
    return {
      title: page.data.title,
      description: page.data.description,
      url: fullUrl,
      mdUrl: hasSlug ? `${fullUrl}.md` : fullUrl,
      content: typeof page.data.content === "string" ? page.data.content : undefined,
    };
  });
}

export function getLlmsCollections(): LlmsCollection[] {
  return [
    { title: "Blog", pages: mapSourcePages(blogSource.getPages()) },
    { title: "RAG Curriculum", pages: mapSourcePages(ragSource.getPages()) },
    { title: "Docs", pages: mapSourcePages(source.getPages()) },
    { title: "Guides", pages: mapSourcePages(guidesSource.getPages()) },
    { title: "Projects", pages: mapSourcePages(projectSource.getPages()) },
    { title: "Case Studies", pages: mapSourcePages(caseStudySource.getPages()) },
    { title: "Publications", pages: mapSourcePages(publicationSource.getPages()) },
    { title: "Reflections", pages: mapSourcePages(reflectionSource.getPages()) },
    { title: "Authors", pages: mapSourcePages(authorSource.getPages()) },
  ].filter((section) => section.pages.length > 0);
}

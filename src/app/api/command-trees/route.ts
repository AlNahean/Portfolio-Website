import { NextResponse } from "next/server";
import { source, blogSource, studySource, guidesSource, ragSource } from "@/lib/source";

export const dynamic = "force-static";

export function GET() {
    return NextResponse.json([
        { name: "Docs", tree: source.pageTree },
        { name: "Blog", tree: blogSource.pageTree },
        { name: "Study", tree: studySource.pageTree },
        { name: "Guides", tree: guidesSource.pageTree },
        { name: "RAG", tree: ragSource.pageTree },
    ]);
}

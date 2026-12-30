import { blogSource, authorSource } from "@/lib/source";
import { SiteHeader } from "@/components/site-header";
import { SiteFooter } from "@/components/site-footer";
import { BlogList, type BlogListItem } from "@/components/blog-list";
import { Metadata } from "next";
import { siteConfig } from "@/lib/config";

function getSortedPosts() {
    return [...blogSource.getPages()].sort(
        (a, b) =>
            new Date(b.data.date ?? 0).getTime() - new Date(a.data.date ?? 0).getTime()
    );
}

type BlogPost = ReturnType<typeof getSortedPosts>[number];

function estimateReadTime(post: BlogPost): number {
    const structured = (
        post.data as {
            structuredData?: {
                headings?: Array<{ content?: string }>;
                contents?: Array<{ content?: string }>;
            };
        }
    ).structuredData;

    let words = 0;
    if (structured) {
        for (const h of structured.headings ?? []) {
            if (h.content) words += h.content.trim().split(/\s+/).filter(Boolean).length;
        }
        for (const c of structured.contents ?? []) {
            if (c.content) words += c.content.trim().split(/\s+/).filter(Boolean).length;
        }
    }

    if (words > 0) {
        return Math.max(1, Math.ceil(words / 200));
    }

    const fallback = `${post.data.title ?? ""} ${post.data.description ?? ""}`.trim();
    const fallbackWords = fallback ? fallback.split(/\s+/).length : 0;
    return Math.max(1, Math.ceil(fallbackWords / 200) || 3);
}

function getTopTags(posts: ReturnType<typeof getSortedPosts>, limit = 7) {
    const counts = new Map<string, { label: string; count: number }>();
    for (const post of posts) {
        for (const rawTag of post.data.tags ?? []) {
            const key = rawTag.trim().toLowerCase();
            if (!key) continue;
            const existing = counts.get(key);
            if (existing) {
                existing.count += 1;
            } else {
                counts.set(key, { label: rawTag.trim(), count: 1 });
            }
        }
    }
    return [...counts.entries()]
        .sort((a, b) => b[1].count - a[1].count)
        .slice(0, limit)
        .map(([slug, info]) => ({ slug, label: info.label }));
}

const TITLE = "Blog | Resources and Insights";
const DESCRIPTION =
    "The latest articles on full-stack engineering, AI systems, bioinformatics, and developer tooling.";

export const metadata: Metadata = {
    title: TITLE,
    description: DESCRIPTION,
    alternates: {
        canonical: "/blog",
    },
    robots: {
        index: true,
        follow: true,
    },
    openGraph: {
        title: TITLE,
        description: DESCRIPTION,
        url: "/blog",
        type: "website",
    },
    twitter: {
        card: "summary_large_image",
        title: TITLE,
        description: DESCRIPTION,
    },
};

export default function BlogPage() {
    const allPosts = getSortedPosts();
    const topTags = getTopTags(allPosts);

    const serializedPosts: BlogListItem[] = allPosts.map((post) => {
        const firstSlug = post.data.authors?.[0];
        const postAuthor = firstSlug ? authorSource.getPage([firstSlug]) : null;
        const dateObj = post.data.date ? new Date(post.data.date) : null;

        return {
            url: post.url,
            title: post.data.title,
            description: post.data.description ?? "",
            image: post.data.image,
            tags: post.data.tags ?? [],
            dateIso: dateObj ? dateObj.toISOString() : undefined,
            dateLabel: dateObj ? dateObj.toLocaleDateString("en-US") : "",
            readMinutes: estimateReadTime(post),
            authorName: postAuthor?.data.title ?? firstSlug ?? "Anonymous",
            authorAvatar: postAuthor?.data.avatar,
        };
    });

    const jsonLd = {
        "@context": "https://schema.org",
        "@type": "Blog",
        name: TITLE,
        description: DESCRIPTION,
        url: `${siteConfig.url}/blog`,
        author: {
            "@type": "Person",
            name: siteConfig.author.name,
            url: siteConfig.url,
        },
        blogPost: serializedPosts.slice(0, 7).map((post) => ({
            "@type": "BlogPosting",
            headline: post.title,
            description: post.description,
            url: `${siteConfig.url}${post.url}`,
            ...(post.dateIso ? { datePublished: post.dateIso } : {}),
        })),
    };

    return (
        <div className="flex min-h-screen flex-col bg-background text-foreground">
            <script
                type="application/ld+json"
                dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
            />
            <SiteHeader />
            <main className="flex-1 container py-12">
                {/* Header */}
                <div className="mb-12 space-y-4">
                    <p className="text-xs font-bold tracking-widest uppercase text-primary">
                        Blog
                    </p>
                    <h1 className="font-heading text-4xl font-bold tracking-tight sm:text-5xl">
                        Resources and insights
                    </h1>
                    <p className="text-muted-foreground max-w-2xl text-lg">
                        {DESCRIPTION}
                    </p>
                </div>

                <BlogList posts={serializedPosts} topTags={topTags} />
            </main>
            <SiteFooter />
        </div>
    );
}

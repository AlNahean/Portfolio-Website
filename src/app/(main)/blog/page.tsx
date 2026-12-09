import Link from "next/link";
import Image from "next/image";
import { blogSource, authorSource } from "@/lib/source";
import { SiteHeader } from "@/components/site-header";
import { SiteFooter } from "@/components/site-footer";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { ArrowLeft, ArrowRight } from "lucide-react";
import { Metadata } from "next";
import { siteConfig } from "@/lib/config";

const GRID_POSTS_PER_PAGE = 6;

interface BlogPageProps {
    searchParams: Promise<{ page?: string; tag?: string }>;
}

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

function buildBlogHref(page: number, tag?: string) {
    const params = new URLSearchParams();
    if (tag) params.set("tag", tag);
    if (page > 1) params.set("page", String(page));
    const qs = params.toString();
    return qs ? `/blog?${qs}` : "/blog";
}

export async function generateMetadata({
    searchParams,
}: BlogPageProps): Promise<Metadata> {
    const resolved = await searchParams;
    const currentPage = Math.max(1, Number.parseInt(resolved.page ?? "1", 10) || 1);
    const activeTag = resolved.tag?.trim() || undefined;

    const baseTitle = "Blog | Resources and Insights";
    const title = activeTag
        ? currentPage > 1
            ? `${activeTag} — Page ${currentPage} | Blog`
            : `${activeTag} | Blog`
        : currentPage > 1
          ? `Page ${currentPage} | ${baseTitle}`
          : baseTitle;

    const description =
        "The latest articles on full-stack engineering, AI systems, bioinformatics, and developer tooling.";

    const canonical = activeTag
        ? "/blog"
        : currentPage > 1
          ? `/blog?page=${currentPage}`
          : "/blog";

    return {
        title,
        description,
        alternates: {
            canonical,
        },
        robots: activeTag
            ? { index: false, follow: true }
            : { index: true, follow: true },
        openGraph: {
            title,
            description,
            url: canonical,
            type: "website",
        },
        twitter: {
            card: "summary_large_image",
            title,
            description,
        },
    };
}

export default async function BlogPage({ searchParams }: BlogPageProps) {
    const resolved = await searchParams;
    const allPosts = getSortedPosts();
    const topTags = getTopTags(allPosts);

    const activeTag = resolved.tag?.trim() || undefined;
    const activeTagKey = activeTag?.toLowerCase();

    const filteredPosts = activeTagKey
        ? allPosts.filter((post) =>
              (post.data.tags ?? []).some((t) => t.trim().toLowerCase() === activeTagKey)
          )
        : allPosts;

    // On page 1 without a tag filter, feature the newest post as the Hero + GRID_POSTS_PER_PAGE below it
    const showHero = !activeTagKey && filteredPosts.length > 0;
    const heroPostOnPageOne = showHero ? filteredPosts[0] : null;
    const listPool = showHero ? filteredPosts.slice(1) : filteredPosts;

    const totalPages = Math.max(1, Math.ceil(listPool.length / GRID_POSTS_PER_PAGE));
    const parsedPage = Number.parseInt(resolved.page ?? "1", 10) || 1;
    const currentPage = Math.min(Math.max(1, parsedPage), totalPages);

    const startIndex = (currentPage - 1) * GRID_POSTS_PER_PAGE;
    const paginatedPosts = listPool.slice(startIndex, startIndex + GRID_POSTS_PER_PAGE);
    const heroPost = currentPage === 1 ? heroPostOnPageOne : null;

    const jsonLd = {
        "@context": "https://schema.org",
        "@type": "Blog",
        name: "Blog | Resources and Insights",
        description:
            "The latest articles on full-stack engineering, AI systems, bioinformatics, and developer tooling.",
        url: `${siteConfig.url}${buildBlogHref(currentPage, activeTag)}`,
        author: {
            "@type": "Person",
            name: siteConfig.author.name,
            url: siteConfig.url,
        },
        blogPost: [
            ...(heroPost ? [heroPost] : []),
            ...paginatedPosts,
        ].map((post) => ({
            "@type": "BlogPosting",
            headline: post.data.title,
            description: post.data.description,
            url: `${siteConfig.url}${post.url}`,
            ...(post.data.date
                ? { datePublished: new Date(post.data.date).toISOString() }
                : {}),
        })),
    };

    const pageNumbers = Array.from({ length: totalPages }, (_, i) => i + 1);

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
                        The latest articles on full-stack engineering, AI systems, bioinformatics, and developer tooling.
                    </p>
                </div>

                {/* Featured Hero Post (Page 1, unfiltered) */}
                {heroPost && (
                    <Link href={heroPost.url} className="group block relative mb-16">
                        <div className="relative aspect-[2/1] w-full overflow-hidden rounded-3xl border-2 border-secondary bg-muted">
                            {heroPost.data.image && (
                                <Image
                                    src={heroPost.data.image}
                                    alt={heroPost.data.title}
                                    fill
                                    priority
                                    sizes="(max-width: 1280px) 100vw, 1280px"
                                    className="object-cover transition-transform duration-500 group-hover:scale-105"
                                />
                            )}
                            <div className="absolute inset-0 bg-gradient-to-t from-black/85 via-black/30 to-transparent" />
                            <div className="absolute bottom-0 left-0 p-6 md:p-10 text-white">
                                <div className="mb-4 flex flex-wrap gap-2">
                                    {heroPost.data.tags?.slice(0, 4).map((tag) => (
                                        <Badge
                                            key={tag}
                                            variant="secondary"
                                            className="bg-white/20 hover:bg-white/30 text-white border-none"
                                        >
                                            {tag}
                                        </Badge>
                                    ))}
                                </div>
                                <h2 className="mb-3 text-2xl font-bold leading-tight md:text-4xl text-balance">
                                    {heroPost.data.title}
                                </h2>
                                <p className="max-w-2xl text-sm md:text-lg text-white/85 line-clamp-2">
                                    {heroPost.data.description}
                                </p>
                                <div className="mt-5 flex flex-wrap items-center gap-3 text-sm font-medium text-white/80">
                                    {(() => {
                                        const firstAuthorSlug = heroPost.data.authors?.[0];
                                        const heroAuthor = firstAuthorSlug
                                            ? authorSource.getPage([firstAuthorSlug])
                                            : null;
                                        return heroAuthor ? (
                                            <span>{heroAuthor.data.title}</span>
                                        ) : null;
                                    })()}
                                    <span aria-hidden="true">•</span>
                                    <time dateTime={heroPost.data.date ? new Date(heroPost.data.date).toISOString() : undefined}>
                                        {new Date(heroPost.data.date ?? "").toLocaleDateString()}
                                    </time>
                                    <span aria-hidden="true">•</span>
                                    <span>{estimateReadTime(heroPost)} min read</span>
                                </div>
                            </div>
                        </div>
                    </Link>
                )}

                {/* Tag Filter Bar (Real Crawl-Friendly Links) */}
                <nav
                    aria-label="Blog category filter"
                    className="mb-10 flex flex-wrap items-center gap-2 border-b border-border/60 pb-4"
                >
                    <Button
                        asChild
                        variant={!activeTagKey ? "secondary" : "ghost"}
                        size="sm"
                        className="rounded-full"
                    >
                        <Link href="/blog" aria-current={!activeTagKey ? "page" : undefined}>
                            View all ({allPosts.length})
                        </Link>
                    </Button>
                    {topTags.map((tag) => {
                        const isActive = activeTagKey === tag.slug;
                        return (
                            <Button
                                key={tag.slug}
                                asChild
                                variant={isActive ? "secondary" : "ghost"}
                                size="sm"
                                className="rounded-full text-muted-foreground data-[active=true]:text-foreground"
                            >
                                <Link
                                    href={buildBlogHref(1, tag.label)}
                                    aria-current={isActive ? "page" : undefined}
                                    data-active={isActive}
                                >
                                    {tag.label}
                                </Link>
                            </Button>
                        );
                    })}
                </nav>

                {/* Posts Grid */}
                {paginatedPosts.length === 0 ? (
                    <div className="rounded-3xl border-2 border-secondary bg-muted/20 p-12 text-center space-y-3">
                        <h2 className="text-xl font-bold">No posts found</h2>
                        <p className="text-sm text-muted-foreground">
                            No articles matched the selected filter.
                        </p>
                        <Button asChild variant="outline" className="rounded-full border-2 border-secondary">
                            <Link href="/blog">View all posts</Link>
                        </Button>
                    </div>
                ) : (
                    <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
                        {paginatedPosts.map((post, idx) => {
                            const firstSlug = post.data.authors?.[0];
                            const postAuthor = firstSlug
                                ? authorSource.getPage([firstSlug])
                                : null;
                            const readMinutes = estimateReadTime(post);

                            return (
                                <Link
                                    key={post.url}
                                    href={post.url}
                                    className="group flex flex-col bg-muted/20 hover:bg-card border-2 border-secondary rounded-3xl p-2 transition-colors duration-300"
                                >
                                    <div className="relative aspect-video overflow-hidden rounded-2xl bg-muted">
                                        {post.data.image && (
                                            <Image
                                                src={post.data.image}
                                                alt={post.data.title}
                                                fill
                                                priority={!heroPost && idx === 0}
                                                sizes="(max-width: 768px) 100vw, (max-width: 1024px) 50vw, 33vw"
                                                className="object-cover transition-transform duration-300 group-hover:scale-105"
                                            />
                                        )}
                                    </div>
                                    <div className="flex flex-1 flex-col justify-between gap-4 p-4">
                                        <div className="space-y-2">
                                            <div className="flex items-center gap-2 text-xs">
                                                <span className="font-semibold text-primary">
                                                    {post.data.tags?.[0] || "Blog"}
                                                </span>
                                                <span aria-hidden="true" className="text-muted-foreground">
                                                    ·
                                                </span>
                                                <span className="text-muted-foreground">
                                                    {readMinutes} min read
                                                </span>
                                            </div>
                                            <h2 className="text-xl font-bold leading-tight group-hover:text-primary transition-colors">
                                                {post.data.title}
                                            </h2>
                                            <p className="text-muted-foreground line-clamp-2 text-sm">
                                                {post.data.description}
                                            </p>
                                        </div>

                                        <div className="flex items-center gap-3 pt-2">
                                            <div className="size-8 rounded-full bg-muted overflow-hidden relative border border-border shrink-0">
                                                {postAuthor?.data.avatar ? (
                                                    <Image
                                                        src={postAuthor.data.avatar}
                                                        alt={postAuthor.data.title}
                                                        fill
                                                        className="object-cover"
                                                        sizes="32px"
                                                    />
                                                ) : (
                                                    <div className="size-full bg-linear-to-br from-primary/20 to-primary/50" />
                                                )}
                                            </div>
                                            <div className="text-xs min-w-0">
                                                <p className="font-medium text-foreground truncate">
                                                    {postAuthor?.data.title ?? firstSlug ?? "Anonymous"}
                                                </p>
                                                <time
                                                    dateTime={
                                                        post.data.date
                                                            ? new Date(post.data.date).toISOString()
                                                            : undefined
                                                    }
                                                    className="text-muted-foreground block"
                                                >
                                                    {new Date(post.data.date ?? "").toLocaleDateString()}
                                                </time>
                                            </div>
                                        </div>
                                    </div>
                                </Link>
                            );
                        })}
                    </div>
                )}

                {/* Real SEO-Friendly Pagination */}
                {totalPages > 1 && (
                    <nav
                        aria-label="Blog pagination"
                        className="mt-16 flex items-center justify-between border-t border-border/60 pt-6"
                    >
                        {currentPage > 1 ? (
                            <Button
                                asChild
                                variant="outline"
                                className="rounded-full border-2 border-secondary hover:border-secondary/80"
                            >
                                <Link href={buildBlogHref(currentPage - 1, activeTag)} rel="prev">
                                    <ArrowLeft className="mr-2 size-4" />
                                    Previous
                                </Link>
                            </Button>
                        ) : (
                            <Button
                                variant="outline"
                                disabled
                                className="rounded-full border-2 border-secondary text-muted-foreground"
                            >
                                <ArrowLeft className="mr-2 size-4" />
                                Previous
                            </Button>
                        )}

                        <div className="flex items-center gap-1.5">
                            {pageNumbers.map((pageNum) => {
                                const isCurrent = pageNum === currentPage;
                                return (
                                    <Button
                                        key={pageNum}
                                        asChild
                                        variant={isCurrent ? "default" : "ghost"}
                                        size="icon"
                                        className="rounded-full size-9"
                                    >
                                        <Link
                                            href={buildBlogHref(pageNum, activeTag)}
                                            aria-label={`Page ${pageNum}`}
                                            aria-current={isCurrent ? "page" : undefined}
                                        >
                                            {pageNum}
                                        </Link>
                                    </Button>
                                );
                            })}
                        </div>

                        {currentPage < totalPages ? (
                            <Button
                                asChild
                                variant="outline"
                                className="rounded-full border-2 border-secondary hover:border-secondary/80"
                            >
                                <Link href={buildBlogHref(currentPage + 1, activeTag)} rel="next">
                                    Next
                                    <ArrowRight className="ml-2 size-4" />
                                </Link>
                            </Button>
                        ) : (
                            <Button
                                variant="outline"
                                disabled
                                className="rounded-full border-2 border-secondary text-muted-foreground"
                            >
                                Next
                                <ArrowRight className="ml-2 size-4" />
                            </Button>
                        )}
                    </nav>
                )}
            </main>
            <SiteFooter />
        </div>
    );
}

"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import Image from "next/image";
import { PrefetchLink } from "@/components/prefetch-link";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { ArrowLeft, ArrowRight } from "lucide-react";

const GRID_POSTS_PER_PAGE = 6;

export interface BlogListItem {
    url: string;
    title: string;
    description: string;
    image?: string;
    tags: string[];
    dateIso?: string;
    dateLabel: string;
    readMinutes: number;
    authorName: string;
    authorAvatar?: string;
}

export interface BlogTagItem {
    slug: string;
    label: string;
}

function buildBlogHref(page: number, tag?: string) {
    const params = new URLSearchParams();
    if (tag) params.set("tag", tag);
    if (page > 1) params.set("page", String(page));
    const qs = params.toString();
    return qs ? `/blog?${qs}` : "/blog";
}

export function BlogList({
    posts,
    topTags,
}: {
    posts: BlogListItem[];
    topTags: BlogTagItem[];
}) {
    const [activeTag, setActiveTag] = useState<string | undefined>(undefined);
    const [requestedPage, setRequestedPage] = useState<number>(1);

    useEffect(() => {
        const syncFromUrl = () => {
            const params = new URLSearchParams(window.location.search);
            const tag = params.get("tag")?.trim() || undefined;
            const page = Math.max(1, Number.parseInt(params.get("page") ?? "1", 10) || 1);
            setActiveTag(tag);
            setRequestedPage(page);
        };

        syncFromUrl();
        window.addEventListener("popstate", syncFromUrl);
        return () => window.removeEventListener("popstate", syncFromUrl);
    }, []);

    const navigate = (
        e: React.MouseEvent<HTMLAnchorElement>,
        page: number,
        tag?: string
    ) => {
        if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey || e.button !== 0) {
            return;
        }
        e.preventDefault();
        const nextUrl = buildBlogHref(page, tag);
        setActiveTag(tag);
        setRequestedPage(page);
        window.history.pushState(null, "", nextUrl);
    };

    const activeTagKey = activeTag?.toLowerCase();
    const filteredPosts = activeTagKey
        ? posts.filter((post) =>
              post.tags.some((t) => t.trim().toLowerCase() === activeTagKey)
          )
        : posts;

    const showHero = !activeTagKey && filteredPosts.length > 0;
    const heroPostOnPageOne = showHero ? filteredPosts[0] : null;
    const listPool = showHero ? filteredPosts.slice(1) : filteredPosts;

    const totalPages = Math.max(1, Math.ceil(listPool.length / GRID_POSTS_PER_PAGE));
    const currentPage = Math.min(Math.max(1, requestedPage), totalPages);

    const startIndex = (currentPage - 1) * GRID_POSTS_PER_PAGE;
    const paginatedPosts = listPool.slice(startIndex, startIndex + GRID_POSTS_PER_PAGE);
    const heroPost = currentPage === 1 ? heroPostOnPageOne : null;

    const pageNumbers = Array.from({ length: totalPages }, (_, i) => i + 1);

    return (
        <>
            {/* Featured Hero Post (Page 1, unfiltered) */}
            {heroPost && (
                <PrefetchLink href={heroPost.url} prefetchOnIdle className="group block relative mb-16">
                    <div className="relative aspect-[2/1] w-full overflow-hidden rounded-3xl border-2 border-secondary bg-muted">
                        {heroPost.image && (
                            <Image
                                src={heroPost.image}
                                alt={heroPost.title}
                                fill
                                priority
                                fetchPriority="high"
                                quality={60}
                                sizes="(max-width: 768px) 92vw, 1200px"
                                className="object-cover transition-transform duration-500 group-hover:scale-105"
                            />
                        )}
                        <div className="absolute inset-0 bg-gradient-to-t from-black/85 via-black/30 to-transparent" />
                        <div className="absolute bottom-0 left-0 p-6 md:p-10 text-white">
                            <div className="mb-4 flex flex-wrap gap-2">
                                {heroPost.tags.slice(0, 4).map((tag) => (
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
                                {heroPost.title}
                            </h2>
                            <p className="max-w-2xl text-sm md:text-lg text-white/85 line-clamp-2">
                                {heroPost.description}
                            </p>
                            <div className="mt-5 flex flex-wrap items-center gap-3 text-sm font-medium text-white/80">
                                {heroPost.authorName && <span>{heroPost.authorName}</span>}
                                <span aria-hidden="true">•</span>
                                <time dateTime={heroPost.dateIso}>
                                    {heroPost.dateLabel}
                                </time>
                                <span aria-hidden="true">•</span>
                                <span>{heroPost.readMinutes} min read</span>
                            </div>
                        </div>
                    </div>
                </PrefetchLink>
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
                    <Link
                        href="/blog"
                        prefetch={false}
                        aria-current={!activeTagKey ? "page" : undefined}
                        onClick={(e) => navigate(e, 1, undefined)}
                    >
                        View all ({posts.length})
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
                                prefetch={false}
                                aria-current={isActive ? "page" : undefined}
                                data-active={isActive}
                                onClick={(e) => navigate(e, 1, tag.label)}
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
                        <Link href="/blog" prefetch={false} onClick={(e) => navigate(e, 1, undefined)}>
                            View all posts
                        </Link>
                    </Button>
                </div>
            ) : (
                <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
                    {paginatedPosts.map((post, idx) => (
                        <PrefetchLink
                            key={post.url}
                            href={post.url}
                            className="group flex flex-col bg-muted/20 hover:bg-card border-2 border-secondary rounded-3xl p-2 transition-colors duration-300"
                        >
                            <div className="relative aspect-video overflow-hidden rounded-2xl bg-muted">
                                {post.image && (
                                    <Image
                                        src={post.image}
                                        alt={post.title}
                                        fill
                                        priority={!heroPost && idx === 0}
                                        quality={60}
                                        sizes="(max-width: 640px) 92vw, (max-width: 1024px) 46vw, 380px"
                                        className="object-cover transition-transform duration-300 group-hover:scale-105"
                                    />
                                )}
                            </div>
                            <div className="flex flex-1 flex-col justify-between gap-4 p-4">
                                <div className="space-y-2">
                                    <div className="flex items-center gap-2 text-xs">
                                        <span className="font-semibold text-primary">
                                            {post.tags[0] || "Blog"}
                                        </span>
                                        <span aria-hidden="true" className="text-muted-foreground">
                                            ·
                                        </span>
                                        <span className="text-muted-foreground">
                                            {post.readMinutes} min read
                                        </span>
                                    </div>
                                    <h2 className="text-xl font-bold leading-tight group-hover:text-primary transition-colors">
                                        {post.title}
                                    </h2>
                                    <p className="text-muted-foreground line-clamp-2 text-sm">
                                        {post.description}
                                    </p>
                                </div>

                                <div className="flex items-center gap-3 pt-2">
                                    <div className="size-8 rounded-full bg-muted overflow-hidden relative border border-border shrink-0">
                                        {post.authorAvatar ? (
                                            <Image
                                                src={post.authorAvatar}
                                                alt={post.authorName}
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
                                            {post.authorName}
                                        </p>
                                        <time
                                            dateTime={post.dateIso}
                                            className="text-muted-foreground block"
                                        >
                                            {post.dateLabel}
                                        </time>
                                    </div>
                                </div>
                            </div>
                        </PrefetchLink>
                    ))}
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
                            <Link
                                href={buildBlogHref(currentPage - 1, activeTag)}
                                prefetch={false}
                                rel="prev"
                                onClick={(e) => navigate(e, currentPage - 1, activeTag)}
                            >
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
                                        prefetch={false}
                                        aria-label={`Page ${pageNum}`}
                                        aria-current={isCurrent ? "page" : undefined}
                                        onClick={(e) => navigate(e, pageNum, activeTag)}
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
                            <Link
                                href={buildBlogHref(currentPage + 1, activeTag)}
                                prefetch={false}
                                rel="next"
                                onClick={(e) => navigate(e, currentPage + 1, activeTag)}
                            >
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
        </>
    );
}

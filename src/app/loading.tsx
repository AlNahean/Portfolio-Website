import { Skeleton } from "@/components/ui/skeleton";

export default function Loading() {
    return (
        <div className="flex min-h-screen flex-col bg-background text-foreground font-sans">
            {/* Header skeleton */}
            <header className="sticky top-0 z-50 w-full border-b bg-background/80 backdrop-blur-md">
                <div className="container-wrapper 3xl:fixed:px-0 px-6">
                    <div className="3xl:fixed:container flex h-[var(--header-height)] items-center gap-3">
                        <Skeleton className="size-7 rounded-md shrink-0" />
                        <div className="hidden lg:flex items-center gap-2 ml-2">
                            <Skeleton className="h-5 w-14 rounded-md" />
                            <Skeleton className="h-5 w-16 rounded-md" />
                            <Skeleton className="h-5 w-12 rounded-md" />
                            <Skeleton className="h-5 w-14 rounded-md" />
                            <Skeleton className="h-5 w-16 rounded-md" />
                        </div>
                        <div className="ml-auto flex items-center gap-2">
                            <Skeleton className="h-8 w-36 sm:w-52 rounded-md" />
                            <Skeleton className="size-8 rounded-md" />
                            <Skeleton className="hidden sm:block size-8 rounded-md" />
                            <Skeleton className="size-8 rounded-md" />
                        </div>
                    </div>
                </div>
            </header>

            <main className="flex-1">
                {/* Hero skeleton matching src/components/sections/hero.tsx */}
                <section className="relative w-full min-h-[calc(100vh_-_65px)] flex items-center overflow-hidden pb-8">
                    <div className="container-wrapper 3xl:fixed:px-0 px-6 w-full">
                        <div className="3xl:fixed:container max-w-8xl mx-auto">
                            <div className="grid grid-cols-1 lg:grid-cols-2 gap-12 items-center">
                                {/* Left column */}
                                <div className="space-y-8">
                                    <div className="space-y-3">
                                        <Skeleton className="h-12 lg:h-[72px] w-3/4 max-w-md rounded-xl" />
                                        <Skeleton className="h-7 w-2/3 max-w-sm rounded-lg" />
                                    </div>

                                    <div className="space-y-6 max-w-xl">
                                        <div className="rounded-3xl border-2 border-secondary bg-muted/20 p-5 space-y-3">
                                            <Skeleton className="h-4 w-36 rounded-md" />
                                            <Skeleton className="h-5 w-full rounded-md" />
                                            <Skeleton className="h-5 w-4/5 rounded-md" />
                                        </div>

                                        <div className="space-y-2.5">
                                            <Skeleton className="h-4 w-full rounded-md" />
                                            <Skeleton className="h-4 w-11/12 rounded-md" />
                                            <Skeleton className="h-4 w-3/4 rounded-md" />
                                        </div>
                                    </div>

                                    <div className="flex flex-wrap gap-4">
                                        <Skeleton className="h-12 w-32 rounded-full" />
                                        <Skeleton className="h-12 w-32 rounded-full" />
                                    </div>

                                    <div className="pt-6 space-y-4 border-t border-border/50 max-w-md">
                                        <Skeleton className="h-3 w-24 rounded-md" />
                                        <div className="space-y-3">
                                            <Skeleton className="h-4 w-64 rounded-md" />
                                            <Skeleton className="h-4 w-72 rounded-md" />
                                        </div>
                                    </div>
                                </div>

                                {/* Right column placeholder for desktop 3D badge */}
                                <div className="hidden lg:flex h-[600px] items-center justify-center">
                                    <Skeleton className="h-[460px] w-[320px] rounded-3xl" />
                                </div>
                            </div>
                        </div>
                    </div>
                </section>

                {/* Tech stack strip skeleton */}
                <section className="py-12 border-y bg-muted/10">
                    <div className="container-wrapper 3xl:fixed:px-0 px-6">
                        <div className="3xl:fixed:container max-w-8xl mx-auto flex flex-wrap items-center justify-center gap-6">
                            {Array.from({ length: 6 }).map((_, i) => (
                                <Skeleton key={i} className="h-8 w-24 rounded-lg" />
                            ))}
                        </div>
                    </div>
                </section>

                {/* Below-the-fold cards skeleton */}
                <section className="py-24">
                    <div className="container-wrapper 3xl:fixed:px-0 px-6">
                        <div className="3xl:fixed:container max-w-8xl mx-auto space-y-10">
                            <div className="space-y-3">
                                <Skeleton className="h-9 w-64 rounded-lg" />
                                <Skeleton className="h-5 w-full max-w-xl rounded-md" />
                            </div>
                            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
                                {Array.from({ length: 3 }).map((_, i) => (
                                    <div key={i} className="rounded-3xl border-2 border-secondary bg-muted/20 p-4 space-y-4">
                                        <Skeleton className="aspect-video w-full rounded-2xl" />
                                        <Skeleton className="h-6 w-3/4 rounded-md" />
                                        <Skeleton className="h-4 w-full rounded-md" />
                                        <Skeleton className="h-4 w-2/3 rounded-md" />
                                    </div>
                                ))}
                            </div>
                        </div>
                    </div>
                </section>
            </main>
        </div>
    );
}

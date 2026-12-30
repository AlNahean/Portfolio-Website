"use client";

import * as React from "react"
import { cn } from "@/lib/utils"
import { registryComponents } from "@/registry/components"

export function ComponentPreview({
    children,
    name,
    className,
    ...props
}: React.HTMLAttributes<HTMLDivElement> & { name?: string }) {
    const Component = name ? registryComponents[name] : null;
    const containerRef = React.useRef<HTMLDivElement>(null);
    const [inView, setInView] = React.useState(false);

    React.useEffect(() => {
        const el = containerRef.current;
        if (!el) return;
        const observer = new IntersectionObserver(
            ([entry]) => {
                if (entry.isIntersecting) {
                    setInView(true);
                    observer.disconnect();
                }
            },
            { rootMargin: "200px" }
        );
        observer.observe(el);
        return () => observer.disconnect();
    }, []);

    const skeleton = (
        <div className="flex h-full min-h-[260px] w-full flex-col items-center justify-center gap-3 rounded-md bg-muted/20 p-6 animate-pulse">
            <div className="h-6 w-36 rounded-md bg-muted" />
            <div className="h-32 w-full max-w-sm rounded-lg bg-muted/70" />
            <div className="h-4 w-48 rounded-md bg-muted" />
        </div>
    );

    return (
        <div
            ref={containerRef}
            className={cn(
                "my-6 flex min-h-[350px] w-full flex-col items-center justify-center rounded-lg border-2 bg-background/50 p-10 overflow-hidden",
                className
            )}
            {...props}
        >
            <div className="w-full flex items-center justify-center">
                {name && Component ? (
                    inView ? (
                        <React.Suspense fallback={skeleton}>
                            <Component />
                        </React.Suspense>
                    ) : (
                        skeleton
                    )
                ) : (
                    children
                )}
            </div>
        </div>
    )
}
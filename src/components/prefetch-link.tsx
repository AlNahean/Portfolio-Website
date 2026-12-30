"use client";

import * as React from "react";
import Link, { type LinkProps } from "next/link";
import { useRouter } from "next/navigation";

const prefetchedUrls = new Set<string>();

function resolveHref(href: LinkProps["href"]): string | null {
    if (typeof href === "string") return href;
    if (href && typeof href.pathname === "string") return href.pathname;
    return null;
}

export function triggerPrefetch(
    router: ReturnType<typeof useRouter>,
    href: string | null
) {
    if (!href || !href.startsWith("/") || prefetchedUrls.has(href)) return;
    prefetchedUrls.add(href);
    router.prefetch(href);
}

export type PrefetchLinkProps = Omit<
    React.ComponentProps<typeof Link>,
    "prefetch"
> & {
    prefetchOnIdle?: boolean;
    idleDelayMs?: number;
};

export function PrefetchLink({
    href,
    prefetchOnIdle = false,
    idleDelayMs = 2500,
    onMouseEnter,
    onFocus,
    onTouchStart,
    ...props
}: PrefetchLinkProps) {
    const router = useRouter();
    const target = resolveHref(href);

    React.useEffect(() => {
        if (!prefetchOnIdle || !target) return;
        const run = () => triggerPrefetch(router, target);
        const timer = window.setTimeout(() => {
            if ("requestIdleCallback" in window) {
                (window as Window & { requestIdleCallback: (cb: () => void) => number }).requestIdleCallback(run);
            } else {
                run();
            }
        }, idleDelayMs);
        return () => window.clearTimeout(timer);
    }, [prefetchOnIdle, idleDelayMs, router, target]);

    return (
        <Link
            href={href}
            prefetch={false}
            onMouseEnter={(e) => {
                triggerPrefetch(router, target);
                onMouseEnter?.(e);
            }}
            onFocus={(e) => {
                triggerPrefetch(router, target);
                onFocus?.(e);
            }}
            onTouchStart={(e) => {
                triggerPrefetch(router, target);
                onTouchStart?.(e);
            }}
            {...props}
        />
    );
}

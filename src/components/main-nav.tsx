"use client"

import { usePathname } from "next/navigation"

import { cn } from "@/lib/utils"
import { Button } from "@/components/ui/button"
import { PrefetchLink } from "@/components/prefetch-link"

export function MainNav({
    items,
    className,
    ...props
}: React.ComponentProps<"nav"> & {
    items: { href: string; label: string }[]
}) {
    const pathname = usePathname()

    return (
        <nav className={cn("items-center gap-0.5", className)} {...props}>
            {items.map((item) => (
                <Button key={item.href} variant="ghost" asChild size="sm">
                    <PrefetchLink
                        href={item.href}
                        prefetchOnIdle
                        className={cn(pathname === item.href && "text-primary")}
                    >
                        {item.label}
                    </PrefetchLink>
                </Button>
            ))}
        </nav>
    )
}

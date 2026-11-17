"use client"

import * as React from "react"
import { CheckIcon, ClipboardIcon } from "lucide-react"

// import { Event, trackEvent } from "@/lib/events"
import { cn } from "@/lib/utils"
import { Button } from "@/components/ui/button"
import {
    Tooltip,
    TooltipContent,
    TooltipTrigger,
} from "@/components/ui/tooltip"

export async function copyToClipboardWithMeta(value: string, event?: Event) {
    try {

        await navigator.clipboard.writeText(value)
    } catch (error) {
        console.error("Failed to copy to clipboard:", error)
    }
    // if (event) {
    //     trackEvent(event)
    // }
}

export function CopyButton({
    value,
    className,
    variant = "ghost",
    event,
    ...props
}: React.ComponentProps<typeof Button> & {
    value: string
    src?: string
    event?: Event["name"]
}) {
    const [hasCopied, setHasCopied] = React.useState(false)

    React.useEffect(() => {
        setTimeout(() => {
            setHasCopied(false)
        }, 2000)
    }, [hasCopied])

    return (
        <Tooltip>
            <TooltipTrigger asChild>
                <Button
                    data-slot="copy-button"
                    size="icon"
                    variant={variant}
                    className={cn(
                        "bg-code absolute top-[5px] right-2 z-10 size-7 hover:opacity-100 focus-visible:opacity-100",
                        className
                    )}
                    onClick={() => {
                        copyToClipboardWithMeta(
                            value,
                            event
                                ? {
                                    name: event,
                                    properties: {
                                        code: value,
                                    },
                                }
                                : undefined
                        )
                        setHasCopied(true)
                    }}
                    {...props}
                >
                    <span className="sr-only">Copy</span>
                    {hasCopied ? <CheckIcon /> : <ClipboardIcon />}
                </Button>
            </TooltipTrigger>
            <TooltipContent>
                {hasCopied ? "Copied" : "Copy to Clipboard"}
            </TooltipContent>
        </Tooltip>
    )
}

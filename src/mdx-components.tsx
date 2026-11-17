import Image from "next/image"
import Link from "next/link"
import * as React from "react"
import type { MDXComponents } from "mdx/types"

import { cn } from "@/lib/utils"
import { Callout } from "@/components/callout"
import { CodeBlockCommand } from "@/components/code-block-command"
import { CodeCollapsibleWrapper } from "@/components/code-collapsible-wrapper"
import { CodeTabs } from "@/components/code-tabs"
import { ComponentPreview } from "@/components/component-preview"
import { ComponentSource } from "@/components/component-source"
import { ComponentsList } from "@/components/components-list"
import { CopyButton } from "@/components/copy-button"
import { getIconForLanguageExtension } from "@/components/icons"
import {
    Accordion,
    AccordionContent,
    AccordionItem,
    AccordionTrigger,
} from "@/components/ui/accordion"
import { Alert, AlertTitle, AlertDescription } from "@/components/mdx-alert"
import { AspectRatio } from "@/components/ui/aspect-ratio"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardHeader, CardTitle, CardFooter } from "@/components/ui/card"
import { Checkbox } from "@/components/ui/checkbox"
import {
    Tabs,
    TabsContent,
    TabsList,
    TabsTrigger,
} from "@/components/ui/tabs"
import { CodeComponent } from "./components/code"
import { BlockPreview } from "@/components/block-preview"
import { json } from "stream/consumers"
import { Kbd, KbdGroup } from "@/components/ui/kbd"


// Helper function to extract raw code from children
function extractRawCode(children: React.ReactNode): string {
    if (typeof children === 'string') {
        return children;
    }

    if (Array.isArray(children)) {
        return children.map(child => extractRawCode(child)).join('');
    }

    if (React.isValidElement(children)) {
        // If it's a React element, extract text from its children
        const props = children.props as any;
        if (props && props.children) {
            return extractRawCode(props.children);
        }
    }

    return '';
}

export const mdxComponents: MDXComponents = {
    h1: ({ className, ...props }: React.ComponentProps<"h1">) => (
        <h1
            className={cn(
                "font-heading mt-2 scroll-m-28 text-3xl font-bold tracking-tight",
                className
            )}
            {...props}
        />
    ),
    h2: ({ className, ...props }: React.ComponentProps<"h2">) => {
        return (
            <h2
                id={props.children
                    ?.toString()
                    .replace(/ /g, "-")
                    .replace(/'/g, "")
                    .replace(/\?/g, "")
                    .toLowerCase()}
                className={cn(
                    "font-heading [&+]*:[code]:text-xl mt-10 mb-4 scroll-m-28 border-b pb-2 text-2xl font-semibold tracking-tight first:mt-0 lg:mt-16 [&+.steps]:!mt-0 [&+.steps>h3]:!mt-4 [&+h3]:!mt-6 [&+p]:!mt-4",
                    className
                )}
                {...props}
            />
        )
    },
    h3: ({ className, ...props }: React.ComponentProps<"h3">) => (
        <h3
            className={cn(
                "font-heading mt-12 scroll-m-28 text-xl font-medium tracking-tight [&+p]:!mt-4 *:[code]:text-xl",
                className
            )}
            {...props}
        />
    ),
    h4: ({ className, ...props }: React.ComponentProps<"h4">) => (
        <h4
            className={cn(
                "font-heading mt-8 scroll-m-28 text-lg font-medium tracking-tight",
                className
            )}
            {...props}
        />
    ),
    h5: ({ className, ...props }: React.ComponentProps<"h5">) => (
        <h5
            className={cn(
                "mt-8 scroll-m-28 text-base font-medium tracking-tight",
                className
            )}
            {...props}
        />
    ),
    h6: ({ className, ...props }: React.ComponentProps<"h6">) => (
        <h6
            className={cn(
                "mt-8 scroll-m-28 text-base font-medium tracking-tight",
                className
            )}
            {...props}
        />
    ),
    a: ({ className, ...props }: React.ComponentProps<"a">) => (
        <a
            className={cn("font-medium underline underline-offset-4", className)}
            {...props}
        />
    ),
    p: ({ className, ...props }: React.ComponentProps<"p">) => (
        <p
            className={cn("leading-relaxed [&:not(:first-child)]:mt-6", className)}
            {...props}
        />
    ),
    strong: ({ className, ...props }: React.HTMLAttributes<HTMLElement>) => (
        <strong className={cn("font-medium", className)} {...props} />
    ),
    ul: ({ className, ...props }: React.ComponentProps<"ul">) => (
        <>
            <ul className={cn("my-6 ml-6 list-disc", className)} {...props} />
        </>
    ),
    ol: ({ className, ...props }: React.ComponentProps<"ol">) => (
        <ol className={cn("my-6 ml-6 list-decimal", className)} {...props} />
    ),
    li: ({ className, ...props }: React.ComponentProps<"li">) => (
        <li className={cn("mt-2", className)} {...props} />
    ),
    blockquote: ({ className, ...props }: React.ComponentProps<"blockquote">) => (
        <blockquote
            className={cn("mt-6 border-l-2 pl-6 italic", className)}
            {...props}
        />
    ),
    img: ({ className, alt, ...props }: React.ComponentProps<"img">) => (
        // eslint-disable-next-line @next/next/no-img-element
        <img className={cn("rounded-md", className)} alt={alt} {...props} />
    ),
    hr: ({ ...props }: React.ComponentProps<"hr">) => (
        <hr className="my-4 md:my-8 pb-4" {...props} />
    ),
    table: ({ className, ...props }: React.ComponentProps<"table">) => (
        <div className="no-scrollbar my-6 w-full overflow-y-auto rounded-lg border max-w-[90vw] overflow-auto">
            <table
                className={cn(
                    "relative w-full overflow-hidden border-none text-sm [&_tbody_tr:last-child]:border-b-0",
                    className
                )}
                {...props}
            />
        </div>
    ),
    tr: ({ className, ...props }: React.ComponentProps<"tr">) => (
        <tr className={cn("m-0 border-b", className)} {...props} />
    ),
    th: ({ className, ...props }: React.ComponentProps<"th">) => (
        <th
            className={cn(
                "px-4 py-2 text-left font-bold [&[align=center]]:text-center [&[align=right]]:text-right",
                className
            )}
            {...props}
        />
    ),
    td: ({ className, ...props }: React.ComponentProps<"td">) => (
        <td
            className={cn(
                "px-4 py-2 text-left whitespace-nowrap [&[align=center]]:text-center [&[align=right]]:text-right",
                className
            )}
            {...props}
        />
    ),

    pre: ({ className, children, ...props }: React.ComponentProps<"pre">) => {
        return (
            <pre
                className={cn(
                    "no-scrollbar min-w-0 px-4 py-3.5 outline-none has-[[data-highlighted-line]]:px-0 has-[[data-line-numbers]]:px-0 has-[[data-slot=tabs]]:p-0",
                    className
                )}
                {...props}
            >
                {children}
            </pre>
        )
    },
    figure: ({ className, ...props }: React.ComponentProps<"figure">) => {
        return <figure className={cn("relative", className)} {...props} />
    },
    figcaption: ({
        className,
        children,
        ...props
    }: React.ComponentProps<"figcaption">) => {
        const iconExtension =
            "data-language" in props && typeof props["data-language"] === "string"
                ? getIconForLanguageExtension(props["data-language"])
                : null

        return (
            <figcaption
                className={cn(
                    "text-code-foreground [&_svg]:text-code-foreground flex items-center gap-2 [&_svg]:size-4 [&_svg]:opacity-70",
                    className
                )}
                {...props}
            >
                {iconExtension}
                {children}
            </figcaption>
        )
    },
    code: ({
        className,
        __raw__,
        __src__,
        __npm__,
        __yarn__,
        __pnpm__,
        __bun__,
        ...props
    }: React.ComponentProps<"code"> & {
        __raw__?: string
        __src__?: string
        __npm__?: string
        __yarn__?: string
        __pnpm__?: string
        __bun__?: string
    }) => {
        // Inline Code.
        if (typeof props.children === "string" && !__raw__) {
            return (
                <>
                    <code
                        className={cn(
                            "bg-muted relative rounded-md px-[0.3rem] py-[0.2rem] font-mono text-[0.8rem] break-words outline-none",
                            className
                        )}
                        {...props}
                    />
                </>
            )
        }

        // npm command.
        const isNpmCommand = __npm__ && __yarn__ && __pnpm__ && __bun__
        if (isNpmCommand) {
            return (
                <>
                    Code block command
                    <CodeBlockCommand
                        __npm__={__npm__}
                        __yarn__={__yarn__}
                        __pnpm__={__pnpm__}
                        __bun__={__bun__}
                    />
                </>
            )
        }

        const rawCode = extractRawCode(props.children);

        // Default codeblock. Using a larger offset for calc to ensure it fits beside the Steps counter and line
        return (
            <div className="max-w-[calc(100vw-120px)] md:max-w-full overflow-x-auto md:overflow-hidden">
                {/* {JSON.stringify(props)} */}
                {rawCode && <CopyButton value={rawCode} src={__src__} />}
                <code {...props} />
            </div>
        )
    },
    Steps: ({ className, ...props }: React.ComponentProps<"div">) => (
        <div
            className={cn("steps my-12", className)}
            {...props}
        />
    ),

    Step: ({ className, title, children, ...props }: any) => (
        <h3
            className={cn(
                "step font-heading scroll-m-28 text-xl font-semibold tracking-tight",
                className
            )}
            {...props}
        >
            <span className="block mb-2">{title}</span>
            <div className="font-normal text-base text-muted-foreground leading-relaxed overflow-x-auto w-full min-w-0 max-w[80vw]">
                {children}
            </div>
        </h3>
    ),
    Image: ({
        src,
        className,
        width,
        height,
        alt,
        fill,
        ...props
    }: React.ComponentProps<"img">) => (
        <Image
            className={cn("rounded-md border-2", className)}
            src={(src as string) || ""}
            width={fill ? undefined : Number(width)}
            height={fill ? undefined : Number(height)}
            alt={alt || ""}
            fill={!!fill}
            {...props}
        />
    ),
    Tabs: ({ className, ...props }: React.ComponentProps<typeof Tabs>) => {
        return <Tabs className={cn("relative mt-6 w-full", className)} {...props} />
    },
    TabsList: ({
        className,
        ...props
    }: React.ComponentProps<typeof TabsList>) => (
        <TabsList
            className={cn(
                "justify-start gap-4 rounded-none bg-transparent px-0",
                className
            )}
            {...props}
        />
    ),
    TabsTrigger: ({
        className,
        ...props
    }: React.ComponentProps<typeof TabsTrigger>) => (
        <TabsTrigger
            className={cn(
                "text-muted-foreground data-[state=active]:text-foreground data-[state=active]:border-primary dark:data-[state=active]:border-primary hover:text-primary rounded-none border-0 border-b-2 border-transparent bg-transparent px-0 pb-3 text-base data-[state=active]:bg-transparent data-[state=active]:shadow-none dark:data-[state=active]:bg-transparent",
                className
            )}
            {...props}
        />
    ),
    TabsContent: ({
        className,
        ...props
    }: React.ComponentProps<typeof TabsContent>) => (
        <TabsContent
            className={cn(
                "relative min-w-0 w-full [&_h3.font-heading]:text-base [&_h3.font-heading]:font-medium *:[figure]:first:mt-0 [&>.steps]:mt-6",
                className
            )}
            {...props}
        />
    ),
    Tab: ({ className, ...props }: React.ComponentProps<"div">) => (
        <div className={cn(className)} {...props} />
    ),
    Button,
    Callout,
    Accordion,
    AccordionContent,
    AccordionItem,
    AccordionTrigger,
    Alert,
    AlertTitle,
    AlertDescription,
    AspectRatio,
    Badge,
    Card,
    CardHeader,
    CardTitle,
    CardContent,
    CardFooter,
    Checkbox,
    CodeTabs,
    ComponentPreview,
    ComponentSource,
    CodeCollapsibleWrapper,
    ComponentsList,
    BlockPreview,
    Link: ({ className, ...props }: React.ComponentProps<typeof Link>) => (
        <Link
            className={cn("font-medium underline underline-offset-4", className)}
            {...props}
        />
    ),
    LinkedCard: ({ className, ...props }: React.ComponentProps<typeof Link>) => (
        <Link
            className={cn(
                "bg-surface text-surface-foreground hover:bg-surface/80 flex w-full flex-col items-center rounded-xl p-6 transition-colors sm:p-10",
                className
            )}
            {...props}
        />
    ),
    Kbd,
    KbdGroup,
}
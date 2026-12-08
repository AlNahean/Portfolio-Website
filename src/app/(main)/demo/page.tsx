import { SiteHeader } from "@/components/site-header";
import { SiteFooter } from "@/components/site-footer";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { ArrowUpRight, Code2, Github, Globe, Layers, Sparkles, Terminal } from "lucide-react";

const BORDER_TOKENS = [
  {
    name: "border-secondary",
    label: "Secondary (Current Standard)",
    borderClass: "border-secondary",
    recommended: true,
  },
  {
    name: "border-border",
    label: "Default Border",
    borderClass: "border-border",
  },
  {
    name: "border-muted",
    label: "Muted",
    borderClass: "border-muted",
  },
  {
    name: "border-accent",
    label: "Accent",
    borderClass: "border-accent",
  },
  {
    name: "border-primary/20",
    label: "Primary 20%",
    borderClass: "border-primary/20",
  },
  {
    name: "border-primary",
    label: "Primary (Full)",
    borderClass: "border-primary",
  },
  {
    name: "border-destructive/50",
    label: "Destructive 50%",
    borderClass: "border-destructive/50",
  },
];

export default function DemoPage() {
  return (
    <div className="flex min-h-screen flex-col bg-background text-foreground">
      <SiteHeader />

      <main className="flex-1 container-wrapper 3xl:fixed:px-0 px-6 py-16">
        <div className="3xl:fixed:container max-w-6xl mx-auto space-y-16">
          {/* Header */}
          <div className="space-y-3">
            <Badge variant="secondary" className="font-mono text-xs">
              /demo
            </Badge>
            <h1 className="font-heading text-4xl font-bold tracking-tight">
              Border &amp; Surface Token Playground
            </h1>
            <p className="text-muted-foreground max-w-2xl">
              Side-by-side comparison of Tailwind theme border tokens across cards, buttons, and icon containers.
            </p>
          </div>

          {/* 0. Final Verdict (card-design-system) */}
          <section className="space-y-6">
            <div>
              <h2 className="text-2xl font-bold tracking-tight">
                Final Verdict (<code>card-design-system</code>)
              </h2>
              <p className="text-sm text-muted-foreground mt-1">
                Unified <code>border-2 border-secondary</code>, consistent <code>rounded-3xl</code> / <code>rounded-xl</code> radii, and single-ring concentric icons.
              </p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              {/* Card */}
              <div className="group rounded-3xl border-2 border-secondary bg-muted/20 hover:bg-card p-6 transition-colors flex flex-col justify-between gap-6">
                <div className="space-y-1.5">
                  <code className="text-xs font-mono font-semibold">Card</code>
                  <p className="text-sm text-muted-foreground">
                    <code>rounded-3xl border-2 border-secondary bg-muted/20 hover:bg-card</code>
                  </p>
                </div>
                <div className="flex items-center justify-between text-xs text-muted-foreground">
                  <span>24px outer radius</span>
                  <ArrowUpRight className="size-4 transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
                </div>
              </div>

              {/* Buttons */}
              <div className="rounded-3xl border-2 border-secondary bg-muted/20 hover:bg-card p-6 transition-colors flex flex-col justify-between gap-4">
                <code className="text-xs font-mono font-semibold">Buttons</code>
                <div className="flex flex-wrap items-center gap-3">
                  <Button className="rounded-full border-2 border-primary bg-primary text-primary-foreground">
                    <Github className="mr-2 size-4" /> Primary Pill
                  </Button>
                  <Button variant="outline" className="rounded-xl border-2 border-secondary hover:border-secondary/80 bg-transparent hover:bg-muted/40">
                    Outline (rounded-xl)
                  </Button>
                </div>
              </div>

              {/* Icons */}
              <div className="rounded-3xl border-2 border-secondary bg-muted/20 hover:bg-card p-6 transition-colors flex flex-col justify-between gap-4">
                <code className="text-xs font-mono font-semibold">Icons (Single Ring)</code>
                <div className="flex items-center gap-4">
                  <div className="size-10 rounded-xl border-2 border-secondary bg-background flex items-center justify-center text-foreground">
                    <Terminal className="size-4" />
                  </div>
                  <div className="rounded-3xl border-2 border-secondary p-2 bg-background">
                    <div className="grid size-12 place-items-center rounded-2xl bg-secondary">
                      <Code2 className="size-5 text-sky-500" />
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </section>

          {/* 1. Cards: border-2 + bg-muted/20 hover:bg-card */}
          <section className="space-y-6">
            <div>
              <h2 className="text-2xl font-bold tracking-tight">
                1. Cards (<code>rounded-3xl border-2 bg-muted/20 hover:bg-card</code>)
              </h2>
              <p className="text-sm text-muted-foreground mt-1">
                Hover each card to preview the <code>bg-muted/20 → bg-card</code> transition.
              </p>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
              {BORDER_TOKENS.map((token) => (
                <div
                  key={token.name}
                  className={`group rounded-3xl border-2 ${token.borderClass} bg-muted/20 hover:bg-card p-6 transition-colors flex flex-col justify-between gap-6`}
                >
                  <div className="space-y-2">
                    <div className="flex items-center justify-between gap-2">
                      <code className="text-xs font-mono font-semibold text-foreground">
                        {token.name}
                      </code>
                      {token.recommended && (
                        <Badge variant="secondary" className="text-[10px]">
                          Standard
                        </Badge>
                      )}
                    </div>
                    <p className="text-sm text-muted-foreground">{token.label}</p>
                  </div>

                  <div className="flex items-center justify-between text-xs text-muted-foreground">
                    <span>rounded-3xl · border-2</span>
                    <ArrowUpRight className="size-4 transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
                  </div>
                </div>
              ))}
            </div>
          </section>

          {/* 2. Cards: border (1px) vs border-2 (2px) */}
          <section className="space-y-6">
            <div>
              <h2 className="text-2xl font-bold tracking-tight">
                2. Border Width Comparison (<code>border</code> vs <code>border-2</code>)
              </h2>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div className="rounded-3xl border border-secondary bg-muted/20 hover:bg-card p-6 transition-colors space-y-2">
                <code className="text-xs font-mono font-semibold">border (1px) · border-secondary</code>
                <p className="text-sm text-muted-foreground">
                  Subtle 1px hairline border with <code>bg-muted/20 hover:bg-card</code>.
                </p>
              </div>
              <div className="rounded-3xl border-2 border-secondary bg-muted/20 hover:bg-card p-6 transition-colors space-y-2">
                <code className="text-xs font-mono font-semibold">border-2 (2px) · border-secondary</code>
                <p className="text-sm text-muted-foreground">
                  2px card border with <code>bg-muted/20 hover:bg-card</code>.
                </p>
              </div>
            </div>
          </section>

          {/* 3. Buttons */}
          <section className="space-y-6">
            <div>
              <h2 className="text-2xl font-bold tracking-tight">3. Buttons</h2>
              <p className="text-sm text-muted-foreground mt-1">
                Outline &amp; ghost buttons with <code>border</code> and <code>border-2</code> across tokens.
              </p>
            </div>

            <div className="rounded-3xl border-2 border-secondary bg-muted/20 p-6 space-y-6">
              <div className="flex flex-wrap items-center gap-3">
                <Button size="lg" className="h-12 px-8 rounded-full">
                  <Github className="mr-2 size-4" /> Primary Pill
                </Button>
                <Button size="lg" variant="outline" className="h-12 px-8 rounded-full">
                  Outline Pill (bg-input/30 · border-input)
                </Button>
              </div>
              <div className="flex flex-wrap gap-3">
                {BORDER_TOKENS.map((token) => (
                  <Button
                    key={token.name}
                    variant="outline"
                    className={`border-2 ${token.borderClass} bg-background hover:bg-muted/40`}
                  >
                    {token.name}
                  </Button>
                ))}
              </div>
              <div className="flex flex-wrap gap-3">
                {BORDER_TOKENS.map((token) => (
                  <Button
                    key={`${token.name}-sm`}
                    variant="outline"
                    size="sm"
                    className={`rounded-full border ${token.borderClass} bg-transparent hover:bg-muted/40`}
                  >
                    <Github className="mr-2 size-3.5" />
                    {token.name}
                  </Button>
                ))}
              </div>
            </div>
          </section>

          {/* 4. Icon Containers */}
          <section className="space-y-6">
            <div>
              <h2 className="text-2xl font-bold tracking-tight">
                4. Icon Containers (Small &amp; Concentric Nested)
              </h2>
              <p className="text-sm text-muted-foreground mt-1">
                Comparing <code>size-9 rounded-xl</code> icon buttons and concentric <code>rounded-3xl → p-2 → rounded-2xl</code> boxes.
              </p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {/* Small icon buttons */}
              <div className="rounded-3xl border-2 border-secondary bg-muted/20 p-6 space-y-4">
                <h3 className="text-sm font-semibold">Small Icon Buttons (<code>size-10 rounded-xl</code>)</h3>
                <div className="flex flex-wrap gap-4">
                  {BORDER_TOKENS.map((token) => (
                    <div key={token.name} className="flex flex-col items-center gap-1.5">
                      <div
                        className={`size-10 rounded-xl border-2 ${token.borderClass} bg-background flex items-center justify-center text-muted-foreground hover:text-foreground transition-colors`}
                      >
                        <Terminal className="size-4" />
                      </div>
                      <span className="text-[10px] font-mono text-muted-foreground">
                        {token.name.replace("border-", "")}
                      </span>
                    </div>
                  ))}
                </div>
              </div>

              {/* Concentric nested icon boxes */}
              <div className="rounded-3xl border-2 border-secondary bg-muted/20 p-6 space-y-4">
                <h3 className="text-sm font-semibold">Concentric Nested Boxes (<code>rounded-3xl → p-2 → rounded-2xl</code>)</h3>
                <div className="flex flex-wrap gap-4">
                  {[
                    { token: BORDER_TOKENS[0], icon: <Code2 className="size-6 text-sky-500" /> },
                    { token: BORDER_TOKENS[1], icon: <Globe className="size-6 text-blue-500" /> },
                    { token: BORDER_TOKENS[3], icon: <Layers className="size-6 text-emerald-500" /> },
                    { token: BORDER_TOKENS[4], icon: <Sparkles className="size-6 text-amber-500" /> },
                  ].map(({ token, icon }) => (
                    <div key={token.name} className="flex flex-col items-center gap-1.5">
                      <div className={`rounded-3xl border-2 ${token.borderClass} p-2 bg-background`}>
                        <div className={`grid size-14 place-items-center rounded-2xl border-2 ${token.borderClass} bg-secondary`}>
                          {icon}
                        </div>
                      </div>
                      <span className="text-[10px] font-mono text-muted-foreground">
                        {token.name.replace("border-", "")}
                      </span>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </section>

          {/* 5. Matched Background & Border (Same Token) */}
          <section className="space-y-6">
            <div>
              <h2 className="text-2xl font-bold tracking-tight">
                5. Matched Background &amp; Border (Same Color / Tonal)
              </h2>
              <p className="text-sm text-muted-foreground mt-1">
                Cards, buttons, and icons where <code>bg-*</code> and <code>border-*</code> share the exact same token.
              </p>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
              {[
                { name: "secondary", classes: "bg-secondary border-secondary text-secondary-foreground" },
                { name: "secondary/50", classes: "bg-secondary/50 border-secondary/50 text-foreground" },
                { name: "muted", classes: "bg-muted border-muted text-foreground" },
                { name: "muted/40", classes: "bg-muted/40 border-muted/40 text-foreground" },
                { name: "accent", classes: "bg-accent border-accent text-accent-foreground" },
                { name: "card", classes: "bg-card border-card text-card-foreground" },
                { name: "primary/10", classes: "bg-primary/10 border-primary/10 text-foreground" },
                { name: "destructive/10", classes: "bg-destructive/10 border-destructive/10 text-foreground" },
              ].map((item) => (
                <div
                  key={item.name}
                  className={`rounded-3xl border-2 ${item.classes} p-6 flex flex-col justify-between gap-4`}
                >
                  <div className="space-y-2">
                    <code className="text-xs font-mono font-semibold">{item.name}</code>
                    <p className="text-xs text-muted-foreground">
                      <code>bg-{item.name}</code> + <code>border-{item.name}</code>
                    </p>
                  </div>
                  <div className="flex items-center gap-3">
                    <div className={`size-9 rounded-xl border-2 ${item.classes} flex items-center justify-center`}>
                      <Terminal className="size-4" />
                    </div>
                    <Button size="sm" variant="outline" className={`border-2 ${item.classes}`}>
                      Button
                    </Button>
                  </div>
                </div>
              ))}
            </div>
          </section>
        </div>
      </main>

      <SiteFooter />
    </div>
  );
}

"use client";

import * as React from "react";
import QRCode from "qrcode";
import {
    Check,
    Copy,
    Download,
    Link2,
    Mail,
    Phone,
    RotateCcw,
    Type,
    Wifi,
} from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Slider } from "@/components/ui/slider";
import { cn } from "@/lib/utils";

type ErrorCorrectionLevel = "L" | "M" | "Q" | "H";
type PresetMode = "url" | "text" | "email" | "phone" | "wifi";

const PRESETS: { id: PresetMode; label: string; icon: React.ComponentType<{ className?: string }>; sample: string }[] = [
    { id: "url", label: "URL", icon: Link2, sample: "https://nahean.vercel.app" },
    { id: "text", label: "Text", icon: Type, sample: "Hello from Nahean Fardous!" },
    { id: "email", label: "Email", icon: Mail, sample: "mailto:nahean.fardous@gmail.com?subject=Hello" },
    { id: "phone", label: "Phone", icon: Phone, sample: "tel:+1234567890" },
    { id: "wifi", label: "Wi-Fi", icon: Wifi, sample: "WIFI:T:WPA;S:MyNetwork;P:MyPassword;;" },
];

const ERROR_LEVELS: { value: ErrorCorrectionLevel; label: string; desc: string }[] = [
    { value: "L", label: "L (7%)", desc: "Smallest" },
    { value: "M", label: "M (15%)", desc: "Balanced" },
    { value: "Q", label: "Q (25%)", desc: "Reliable" },
    { value: "H", label: "H (30%)", desc: "Highest" },
];

const COLOR_SWATCHES = [
    { name: "Classic", fg: "#09090b", bg: "#ffffff" },
    { name: "Slate", fg: "#1e293b", bg: "#f8fafc" },
    { name: "Indigo", fg: "#312e81", bg: "#eef2ff" },
    { name: "Inverted", fg: "#fafafa", bg: "#09090b" },
];

export function QrCodeGenerator() {
    const [text, setText] = React.useState("https://nahean.vercel.app");
    const [preset, setPreset] = React.useState<PresetMode>("url");
    const [size, setSize] = React.useState(320);
    const [margin, setMargin] = React.useState(2);
    const [level, setLevel] = React.useState<ErrorCorrectionLevel>("M");
    const [fgColor, setFgColor] = React.useState("#09090b");
    const [bgColor, setBgColor] = React.useState("#ffffff");
    const [pngDataUrl, setPngDataUrl] = React.useState<string>("");
    const [svgMarkup, setSvgMarkup] = React.useState<string>("");
    const [error, setError] = React.useState<string | null>(null);
    const [copiedSvg, setCopiedSvg] = React.useState(false);

    React.useEffect(() => {
        const value = text.trim();
        if (!value) {
            setPngDataUrl("");
            setSvgMarkup("");
            setError(null);
            return;
        }

        let cancelled = false;
        const options = {
            errorCorrectionLevel: level,
            margin,
            width: size,
            color: {
                dark: fgColor,
                light: bgColor,
            },
        };

        Promise.all([
            QRCode.toDataURL(value, options),
            QRCode.toString(value, { ...options, type: "svg" }),
        ])
            .then(([dataUrl, svg]) => {
                if (cancelled) return;
                setPngDataUrl(dataUrl);
                setSvgMarkup(svg);
                setError(null);
            })
            .catch((err) => {
                if (cancelled) return;
                setError(err instanceof Error ? err.message : "Could not generate QR code.");
                setPngDataUrl("");
                setSvgMarkup("");
            });

        return () => {
            cancelled = true;
        };
    }, [text, size, margin, level, fgColor, bgColor]);

    const handlePresetSelect = (mode: PresetMode, sample: string) => {
        setPreset(mode);
        setText(sample);
    };

    const handleDownloadPng = () => {
        if (!pngDataUrl) return;
        const link = document.createElement("a");
        link.href = pngDataUrl;
        link.download = `qr-code-${size}px.png`;
        link.click();
        toast.success("Downloaded PNG QR code");
    };

    const handleDownloadSvg = () => {
        if (!svgMarkup) return;
        const blob = new Blob([svgMarkup], { type: "image/svg+xml;charset=utf-8" });
        const url = URL.createObjectURL(blob);
        const link = document.createElement("a");
        link.href = url;
        link.download = "qr-code.svg";
        link.click();
        URL.revokeObjectURL(url);
        toast.success("Downloaded SVG QR code");
    };

    const handleCopySvg = async () => {
        if (!svgMarkup) return;
        try {
            await navigator.clipboard.writeText(svgMarkup);
            setCopiedSvg(true);
            toast.success("SVG markup copied to clipboard");
            window.setTimeout(() => setCopiedSvg(false), 1800);
        } catch {
            toast.error("Failed to copy SVG markup");
        }
    };

    const handleReset = () => {
        setPreset("url");
        setText("https://nahean.vercel.app");
        setSize(320);
        setMargin(2);
        setLevel("M");
        setFgColor("#09090b");
        setBgColor("#ffffff");
    };

    return (
        <div className="grid grid-cols-1 gap-8 lg:grid-cols-12 items-start">
            {/* Controls Column */}
            <div className="lg:col-span-7 space-y-6 rounded-3xl border-2 border-secondary bg-muted/20 p-6 md:p-8">
                {/* Preset Tabs */}
                <div className="space-y-3">
                    <Label className="text-xs font-bold uppercase tracking-wider text-muted-foreground">
                        Content Type
                    </Label>
                    <div className="flex flex-wrap gap-2">
                        {PRESETS.map((item) => {
                            const Icon = item.icon;
                            const isActive = preset === item.id;
                            return (
                                <Button
                                    key={item.id}
                                    type="button"
                                    size="sm"
                                    variant={isActive ? "default" : "outline"}
                                    onClick={() => handlePresetSelect(item.id, item.sample)}
                                    className={cn(
                                        "rounded-xl border-2",
                                        isActive
                                            ? "border-primary bg-primary text-primary-foreground"
                                            : "border-secondary bg-background hover:border-secondary/80"
                                    )}
                                >
                                    <Icon className="mr-1.5 size-3.5" />
                                    {item.label}
                                </Button>
                            );
                        })}
                    </div>
                </div>

                {/* Content Input */}
                <div className="space-y-2">
                    <div className="flex items-center justify-between">
                        <Label htmlFor="qr-content-input" className="text-sm font-semibold">
                            Content / URL
                        </Label>
                        <span className="text-xs font-mono text-muted-foreground">
                            {text.length} chars
                        </span>
                    </div>
                    <Textarea
                        id="qr-content-input"
                        value={text}
                        onChange={(e) => setText(e.target.value)}
                        placeholder="Enter a URL, text, email, phone number, or Wi-Fi string..."
                        rows={4}
                        className="rounded-xl border-2 border-secondary bg-background font-mono text-sm resize-y"
                    />
                    {preset === "wifi" && (
                        <p className="text-xs text-muted-foreground font-mono">
                            Format: WIFI:T:WPA;S:NetworkName;P:Password;;
                        </p>
                    )}
                </div>

                {/* Size & Margin */}
                <div className="grid grid-cols-1 gap-6 sm:grid-cols-2">
                    <div className="space-y-3">
                        <div className="flex items-center justify-between">
                            <Label htmlFor="qr-size-slider" className="text-sm font-semibold">
                                Export Size
                            </Label>
                            <span className="text-xs font-mono text-muted-foreground">
                                {size} x {size} px
                            </span>
                        </div>
                        <Slider
                            id="qr-size-slider"
                            min={160}
                            max={512}
                            step={16}
                            value={[size]}
                            onValueChange={(v) => setSize(v[0] ?? 320)}
                        />
                    </div>

                    <div className="space-y-3">
                        <div className="flex items-center justify-between">
                            <Label htmlFor="qr-margin-slider" className="text-sm font-semibold">
                                Quiet Zone (Margin)
                            </Label>
                            <span className="text-xs font-mono text-muted-foreground">
                                {margin} modules
                            </span>
                        </div>
                        <Slider
                            id="qr-margin-slider"
                            min={0}
                            max={6}
                            step={1}
                            value={[margin]}
                            onValueChange={(v) => setMargin(v[0] ?? 2)}
                        />
                    </div>
                </div>

                {/* Error Correction */}
                <div className="space-y-3">
                    <Label className="text-sm font-semibold">Error Correction Level</Label>
                    <div className="grid grid-cols-2 gap-2 sm:grid-cols-4">
                        {ERROR_LEVELS.map((item) => {
                            const isActive = level === item.value;
                            return (
                                <button
                                    key={item.value}
                                    type="button"
                                    onClick={() => setLevel(item.value)}
                                    className={cn(
                                        "rounded-xl border-2 px-3 py-2 text-left transition-colors cursor-pointer",
                                        isActive
                                            ? "border-primary bg-primary text-primary-foreground"
                                            : "border-secondary bg-background hover:bg-card text-foreground"
                                    )}
                                >
                                    <div className="text-xs font-bold font-mono">{item.label}</div>
                                    <div
                                        className={cn(
                                            "text-[11px]",
                                            isActive ? "text-primary-foreground/90" : "text-muted-foreground"
                                        )}
                                    >
                                        {item.desc}
                                    </div>
                                </button>
                            );
                        })}
                    </div>
                </div>

                {/* Colors */}
                <div className="space-y-3">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                        <Label className="text-sm font-semibold">Colors</Label>
                        <div className="flex flex-wrap gap-1.5">
                            {COLOR_SWATCHES.map((swatch) => (
                                <button
                                    key={swatch.name}
                                    type="button"
                                    onClick={() => {
                                        setFgColor(swatch.fg);
                                        setBgColor(swatch.bg);
                                    }}
                                    className="inline-flex items-center gap-1.5 rounded-lg border-2 border-secondary bg-background px-2 py-1 text-xs font-medium hover:bg-card transition-colors cursor-pointer"
                                    aria-label={`Apply ${swatch.name} color theme`}
                                >
                                    <span
                                        className="size-3 rounded-sm border border-border"
                                        style={{ backgroundColor: swatch.fg }}
                                    />
                                    {swatch.name}
                                </button>
                            ))}
                        </div>
                    </div>

                    <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                        <div className="flex items-center gap-3 rounded-xl border-2 border-secondary bg-background p-2.5">
                            <input
                                id="qr-fg-color"
                                type="color"
                                value={fgColor}
                                onChange={(e) => setFgColor(e.target.value)}
                                className="h-8 w-10 cursor-pointer rounded-md border border-border bg-transparent p-0"
                                aria-label="Foreground color picker"
                            />
                            <div className="min-w-0 flex-1">
                                <Label htmlFor="qr-fg-hex" className="text-xs text-muted-foreground block">
                                    Foreground
                                </Label>
                                <Input
                                    id="qr-fg-hex"
                                    value={fgColor}
                                    onChange={(e) => setFgColor(e.target.value)}
                                    className="h-7 border-none p-0 font-mono text-xs shadow-none focus-visible:ring-0"
                                />
                            </div>
                        </div>

                        <div className="flex items-center gap-3 rounded-xl border-2 border-secondary bg-background p-2.5">
                            <input
                                id="qr-bg-color"
                                type="color"
                                value={bgColor}
                                onChange={(e) => setBgColor(e.target.value)}
                                className="h-8 w-10 cursor-pointer rounded-md border border-border bg-transparent p-0"
                                aria-label="Background color picker"
                            />
                            <div className="min-w-0 flex-1">
                                <Label htmlFor="qr-bg-hex" className="text-xs text-muted-foreground block">
                                    Background
                                </Label>
                                <Input
                                    id="qr-bg-hex"
                                    value={bgColor}
                                    onChange={(e) => setBgColor(e.target.value)}
                                    className="h-7 border-none p-0 font-mono text-xs shadow-none focus-visible:ring-0"
                                />
                            </div>
                        </div>
                    </div>
                </div>

                <div className="pt-2">
                    <Button
                        type="button"
                        variant="outline"
                        size="sm"
                        onClick={handleReset}
                        className="rounded-xl border-2 border-secondary hover:border-secondary/80"
                    >
                        <RotateCcw className="mr-2 size-3.5" />
                        Reset Defaults
                    </Button>
                </div>
            </div>

            {/* Preview & Export Column */}
            <div className="lg:col-span-5 rounded-3xl border-2 border-secondary bg-muted/20 p-4 space-y-4 lg:sticky lg:top-24">
                <div
                    className="relative flex aspect-square w-full items-center justify-center rounded-2xl bg-card p-6 overflow-hidden"
                    style={{ backgroundColor: bgColor }}
                >
                    {error ? (
                        <p className="text-center text-sm text-destructive px-4">
                            {error}
                        </p>
                    ) : !text.trim() ? (
                        <p className="text-center text-sm text-muted-foreground px-4">
                            Enter text or a URL to preview your QR code.
                        </p>
                    ) : pngDataUrl ? (
                        <img
                            src={pngDataUrl}
                            alt="Generated QR code preview"
                            className="h-full w-full max-h-[340px] max-w-[340px] object-contain"
                        />
                    ) : (
                        <div className="h-[260px] w-[260px] rounded-xl bg-muted animate-pulse" />
                    )}
                </div>

                <div className="grid grid-cols-1 gap-2 sm:grid-cols-2 px-1">
                    <Button
                        type="button"
                        onClick={handleDownloadPng}
                        disabled={!pngDataUrl}
                        className="rounded-xl border-2 border-primary bg-primary text-primary-foreground"
                    >
                        <Download className="mr-2 size-4" />
                        Download PNG
                    </Button>
                    <Button
                        type="button"
                        variant="outline"
                        onClick={handleDownloadSvg}
                        disabled={!svgMarkup}
                        className="rounded-xl border-2 border-secondary bg-background hover:border-secondary/80"
                    >
                        <Download className="mr-2 size-4" />
                        Download SVG
                    </Button>
                </div>

                <div className="px-1">
                    <Button
                        type="button"
                        variant="outline"
                        onClick={handleCopySvg}
                        disabled={!svgMarkup}
                        className="w-full rounded-xl border-2 border-secondary bg-background hover:border-secondary/80"
                    >
                        {copiedSvg ? (
                            <>
                                <Check className="mr-2 size-4 text-green-600 dark:text-green-400" />
                                Copied SVG
                            </>
                        ) : (
                            <>
                                <Copy className="mr-2 size-4" />
                                Copy SVG Markup
                            </>
                        )}
                    </Button>
                </div>

                <p className="px-2 pb-1 text-center text-xs text-muted-foreground">
                    Generated entirely in your browser. Nothing is sent to a server.
                </p>
            </div>
        </div>
    );
}

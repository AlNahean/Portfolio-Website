"use client";

import * as React from "react";
import {
    AlertCircle,
    ArrowRight,
    BookOpen,
    Check,
    CheckCircle2,
    ChevronDown,
    Clock,
    Dna,
    Download,
    Eye,
    FolderOpen,
    ImageIcon,
    Layers,
    LayoutGrid,
    Loader2,
    MoveHorizontal,
    Plus,
    QrCode,
    Trash2,
    Upload,
    X,
} from "lucide-react";
import { toast } from "sonner";
import { PrefetchLink } from "@/components/prefetch-link";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import {
    Dialog,
    DialogContent,
    DialogDescription,
    DialogHeader,
    DialogTitle,
} from "@/components/ui/dialog";
import {
    DropdownMenu,
    DropdownMenuContent,
    DropdownMenuItem,
    DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Slider } from "@/components/ui/slider";
import { cn } from "@/lib/utils";

type OutputFormat =
    | "jpg"
    | "png"
    | "webp"
    | "avif"
    | "gif"
    | "bmp"
    | "tiff"
    | "tga"
    | "ppm"
    | "svg"
    | "ico";

type StudioView = "convert" | "files" | "history" | "guide";

interface FormatSpec {
    id: OutputFormat;
    label: string;
    mime: string;
    ext: string;
    lossy: boolean;
    summary: string;
    bestFor: string;
}

const FORMATS: FormatSpec[] = [
    { id: "jpg", label: "JPG", mime: "image/jpeg", ext: "jpg", lossy: true, summary: "Widely compatible lossy compression with small file sizes.", bestFor: "Photos, banners, and email" },
    { id: "png", label: "PNG", mime: "image/png", ext: "png", lossy: false, summary: "Lossless compression with full alpha transparency.", bestFor: "Screenshots, logos, and UI assets" },
    { id: "webp", label: "WEBP", mime: "image/webp", ext: "webp", lossy: true, summary: "Modern web format supporting lossy, lossless, and alpha.", bestFor: "Fast sites replacing JPG/PNG" },
    { id: "avif", label: "AVIF", mime: "image/avif", ext: "avif", lossy: true, summary: "Next-gen compression with smaller sizes at high quality.", bestFor: "Hero and bandwidth-heavy media" },
    { id: "gif", label: "GIF", mime: "image/gif", ext: "gif", lossy: false, summary: "Legacy 256-color format supported everywhere.", bestFor: "Simple graphics and legacy sharing" },
    { id: "bmp", label: "BMP", mime: "image/bmp", ext: "bmp", lossy: false, summary: "Uncompressed Windows bitmap with raw pixel data.", bestFor: "Legacy Windows software" },
    { id: "tiff", label: "TIFF", mime: "image/tiff", ext: "tiff", lossy: false, summary: "High-fidelity archival format for print and imaging.", bestFor: "Scans, print, and microscopy" },
    { id: "tga", label: "TGA", mime: "image/x-tga", ext: "tga", lossy: false, summary: "Truevision raster format common in game pipelines.", bestFor: "Textures and 3D assets" },
    { id: "ppm", label: "PPM", mime: "image/x-portable-pixmap", ext: "ppm", lossy: false, summary: "Simple Netpbm portable pixmap format.", bestFor: "Academic tools and scripts" },
    { id: "svg", label: "SVG", mime: "image/svg+xml", ext: "svg", lossy: false, summary: "Wraps the raster image in an exact-dimension SVG container.", bestFor: "Templates expecting SVG" },
    { id: "ico", label: "ICO", mime: "image/x-icon", ext: "ico", lossy: false, summary: "Standard Windows and browser favicon container.", bestFor: "Favicons and app icons" },
];

interface QueueItem {
    id: string;
    file: File;
    inputExt: string;
    previewUrl: string;
    selected: boolean;
    targetFormat?: OutputFormat;
    status: "pending" | "converting" | "done" | "error";
    progress: number;
    outputUrl?: string;
    outputName?: string;
    outputSize?: number;
    outputExt?: OutputFormat;
    error?: string;
}

interface HistoryEntry {
    id: string;
    inputName: string;
    outputName: string;
    inputExt: string;
    outputExt: string;
    inputSize: number;
    outputSize: number;
    timestamp: number;
}

const NON_BROWSER_PREVIEW_FORMATS = new Set<string>(["tiff", "tif", "tga", "ppm"]);

const RECOMMENDED_TARGETS: Record<string, OutputFormat[]> = {
    jpg: ["webp", "avif", "png", "ico"],
    jpeg: ["webp", "avif", "png", "ico"],
    png: ["webp", "avif", "jpg", "ico"],
    webp: ["png", "avif", "jpg", "ico"],
    avif: ["png", "webp", "jpg"],
    heic: ["jpg", "png", "webp", "avif"],
    heif: ["jpg", "png", "webp", "avif"],
    tiff: ["png", "jpg", "webp", "avif"],
    tif: ["png", "jpg", "webp", "avif"],
    gif: ["png", "webp", "avif"],
    bmp: ["png", "jpg", "webp"],
    tga: ["png", "jpg", "webp"],
    ppm: ["png", "jpg", "webp"],
    svg: ["png", "ico", "webp", "jpg"],
    ico: ["png", "webp", "svg"],
};

const HISTORY_STORAGE_KEY = "convert-studio-history-v1";

function formatBytes(bytes: number): string {
    if (bytes === 0) return "0 B";
    const k = 1024;
    const sizes = ["B", "KB", "MB", "GB"];
    const i = Math.min(sizes.length - 1, Math.floor(Math.log(bytes) / Math.log(k)));
    return `${(bytes / Math.pow(k, i)).toFixed(i === 0 ? 0 : 1)} ${sizes[i]}`;
}

function getFileExtension(name: string): string {
    const parts = name.split(".");
    return parts.length > 1 ? parts.pop()!.toLowerCase() : "bin";
}

function normalizeInputExt(name: string): string {
    const ext = getFileExtension(name);
    if (ext === "jpeg") return "jpg";
    if (ext === "tif") return "tiff";
    if (ext === "heif") return "heic";
    return ext;
}

function stripExtension(name: string): string {
    const idx = name.lastIndexOf(".");
    return idx > 0 ? name.slice(0, idx) : name;
}

function uint8ToBase64(bytes: Uint8Array): string {
    let binary = "";
    const chunkSize = 0x8000;
    for (let i = 0; i < bytes.length; i += chunkSize) {
        binary += String.fromCharCode(...bytes.subarray(i, i + chunkSize));
    }
    return btoa(binary);
}

async function rasterizeSvgToPng(file: File): Promise<{ bytes: Uint8Array; width: number; height: number }> {
    const text = await file.text();
    const blob = new Blob([text], { type: "image/svg+xml;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    try {
        const img = await new Promise<HTMLImageElement>((resolve, reject) => {
            const el = new Image();
            el.onload = () => resolve(el);
            el.onerror = () => reject(new Error("Could not rasterize SVG file."));
            el.src = url;
        });
        const width = img.naturalWidth || 512;
        const height = img.naturalHeight || 512;
        const canvas = document.createElement("canvas");
        canvas.width = width;
        canvas.height = height;
        const ctx = canvas.getContext("2d");
        if (!ctx) throw new Error("Canvas 2D context unavailable.");
        ctx.drawImage(img, 0, 0, width, height);
        const pngBlob = await new Promise<Blob>((resolve, reject) => {
            canvas.toBlob((b) => (b ? resolve(b) : reject(new Error("SVG rasterization failed."))), "image/png");
        });
        return { bytes: new Uint8Array(await pngBlob.arrayBuffer()), width, height };
    } finally {
        URL.revokeObjectURL(url);
    }
}

async function getPngDimensions(bytes: Uint8Array): Promise<{ width: number; height: number }> {
    const blob = new Blob([new Uint8Array(bytes)], { type: "image/png" });
    const url = URL.createObjectURL(blob);
    try {
        const img = await new Promise<HTMLImageElement>((resolve, reject) => {
            const el = new Image();
            el.onload = () => resolve(el);
            el.onerror = () => reject(new Error("Could not read image dimensions."));
            el.src = url;
        });
        return { width: img.naturalWidth || 1, height: img.naturalHeight || 1 };
    } finally {
        URL.revokeObjectURL(url);
    }
}

function BeforeAfterSlider({
    beforeUrl,
    afterUrl,
    beforeLabel,
    afterLabel,
    onAfterError,
}: {
    beforeUrl: string;
    afterUrl: string;
    beforeLabel: string;
    afterLabel: string;
    onAfterError: () => void;
}) {
    const containerRef = React.useRef<HTMLDivElement>(null);
    const [position, setPosition] = React.useState(50);
    const draggingRef = React.useRef(false);

    const updatePosition = React.useCallback((clientX: number) => {
        const el = containerRef.current;
        if (!el) return;
        const rect = el.getBoundingClientRect();
        if (rect.width <= 0) return;
        const next = ((clientX - rect.left) / rect.width) * 100;
        setPosition(Math.max(2, Math.min(98, next)));
    }, []);

    return (
        <div
            ref={containerRef}
            onPointerDown={(e) => {
                draggingRef.current = true;
                e.currentTarget.setPointerCapture(e.pointerId);
                updatePosition(e.clientX);
            }}
            onPointerMove={(e) => {
                if (!draggingRef.current) return;
                updatePosition(e.clientX);
            }}
            onPointerUp={() => {
                draggingRef.current = false;
            }}
            onPointerCancel={() => {
                draggingRef.current = false;
            }}
            className="relative h-[280px] sm:h-[400px] w-full select-none touch-none overflow-hidden rounded-2xl border-2 border-secondary bg-muted/30 cursor-ew-resize"
            role="slider"
            aria-label="Before and after comparison slider"
            aria-valuemin={0}
            aria-valuemax={100}
            aria-valuenow={Math.round(position)}
            tabIndex={0}
            onKeyDown={(e) => {
                if (e.key === "ArrowLeft") setPosition((p) => Math.max(2, p - 4));
                if (e.key === "ArrowRight") setPosition((p) => Math.min(98, p + 4));
            }}
        >
            {/* After (Right / full base) */}
            <div className="absolute inset-0 flex items-center justify-center p-3">
                <img
                    src={afterUrl}
                    alt={afterLabel}
                    draggable={false}
                    onError={onAfterError}
                    className="max-h-full max-w-full rounded-lg object-contain pointer-events-none"
                />
            </div>

            {/* Before (Left / clipped overlay) */}
            <div
                className="absolute inset-0 flex items-center justify-center bg-muted/30 p-3"
                style={{ clipPath: `inset(0 ${100 - position}% 0 0)` }}
            >
                <img
                    src={beforeUrl}
                    alt={beforeLabel}
                    draggable={false}
                    className="max-h-full max-w-full rounded-lg object-contain pointer-events-none"
                />
            </div>

            {/* Divider line + draggable handle */}
            <div
                className="pointer-events-none absolute inset-y-0 w-0.5 bg-primary shadow-sm"
                style={{ left: `${position}%` }}
            >
                <div className="absolute left-1/2 top-1/2 flex size-10 -translate-x-1/2 -translate-y-1/2 items-center justify-center rounded-full border-2 border-background bg-primary text-primary-foreground shadow-lg">
                    <MoveHorizontal className="size-4" />
                </div>
            </div>

            {/* Corner labels */}
            <span className="pointer-events-none absolute bottom-3 left-3 rounded-lg bg-foreground/90 px-2.5 py-1 font-mono text-[10px] font-semibold uppercase tracking-wide text-background">
                {beforeLabel}
            </span>
            <span className="pointer-events-none absolute bottom-3 right-3 rounded-lg bg-foreground/90 px-2.5 py-1 font-mono text-[10px] font-semibold uppercase tracking-wide text-background">
                {afterLabel}
            </span>
        </div>
    );
}

export function ImageConverter() {
    const [studioView, setStudioView] = React.useState<StudioView>("convert");
    const [targetFormat, setTargetFormat] = React.useState<OutputFormat>("webp");
    const [quality, setQuality] = React.useState(82);
    const [maxWidth, setMaxWidth] = React.useState<string>("");
    const [icoSize, setIcoSize] = React.useState<number>(64);
    const [items, setItems] = React.useState<QueueItem[]>([]);
    const [history, setHistory] = React.useState<HistoryEntry[]>([]);
    const [isDragging, setIsDragging] = React.useState(false);
    const [engineState, setEngineState] = React.useState<"idle" | "loading" | "ready" | "error">("idle");
    const [isConverting, setIsConverting] = React.useState(false);
    const [previewItemId, setPreviewItemId] = React.useState<string | null>(null);
    const [previewMode, setPreviewMode] = React.useState<"slider" | "split" | "original" | "converted">("slider");
    const [previewFailed, setPreviewFailed] = React.useState(false);

    const fileInputRef = React.useRef<HTMLInputElement>(null);
    const ffmpegRef = React.useRef<import("@ffmpeg/ffmpeg").FFmpeg | null>(null);
    const itemsRef = React.useRef<QueueItem[]>([]);

    React.useEffect(() => {
        try {
            const raw = window.localStorage.getItem(HISTORY_STORAGE_KEY);
            if (raw) {
                const parsed = JSON.parse(raw) as HistoryEntry[];
                if (Array.isArray(parsed)) setHistory(parsed.slice(0, 20));
            }
        } catch {
            // ignore storage errors
        }
    }, []);

    React.useEffect(() => {
        itemsRef.current = items;
    }, [items]);

    React.useEffect(() => {
        return () => {
            for (const item of itemsRef.current) {
                URL.revokeObjectURL(item.previewUrl);
                if (item.outputUrl) URL.revokeObjectURL(item.outputUrl);
            }
        };
    }, []);

    const activeSpec = FORMATS.find((f) => f.id === targetFormat) ?? FORMATS[0];
    const selectedItems = React.useMemo(() => items.filter((i) => i.selected), [items]);
    const doneItems = React.useMemo(
        () => items.filter((i) => i.status === "done" && i.outputUrl && i.outputName),
        [items]
    );

    const totalSavedBytes = React.useMemo(
        () =>
            history.reduce(
                (acc, entry) => acc + Math.max(0, entry.inputSize - entry.outputSize),
                0
            ),
        [history]
    );

    const inputFormatSummary = React.useMemo(() => {
        const pool = selectedItems.length > 0 ? selectedItems : items;
        const counts = new Map<string, number>();
        for (const it of pool) {
            counts.set(it.inputExt, (counts.get(it.inputExt) ?? 0) + 1);
        }
        return [...counts.entries()].sort((a, b) => b[1] - a[1]);
    }, [items, selectedItems]);

    const recommendedFormats = React.useMemo(() => {
        const score = new Map<OutputFormat, number>();
        for (const [ext, count] of inputFormatSummary) {
            const recs = RECOMMENDED_TARGETS[ext] ?? ["webp", "png", "jpg", "avif"];
            recs.forEach((fmt, idx) => {
                score.set(fmt, (score.get(fmt) ?? 0) + count * (recs.length - idx));
            });
        }
        return [...score.entries()]
            .sort((a, b) => b[1] - a[1])
            .slice(0, 3)
            .map(([fmt]) => fmt);
    }, [inputFormatSummary]);

    const singleSharedInputExt =
        inputFormatSummary.length === 1 ? inputFormatSummary[0][0] : null;
    const allSelected = items.length > 0 && selectedItems.length === items.length;
    const previewItem = React.useMemo(
        () => items.find((i) => i.id === previewItemId) ?? null,
        [items, previewItemId]
    );

    const pushHistory = (entry: HistoryEntry) => {
        setHistory((prev) => {
            const next = [entry, ...prev].slice(0, 20);
            try {
                window.localStorage.setItem(HISTORY_STORAGE_KEY, JSON.stringify(next));
            } catch {
                // ignore
            }
            return next;
        });
    };

    const clearHistory = () => {
        setHistory([]);
        try {
            window.localStorage.removeItem(HISTORY_STORAGE_KEY);
        } catch {
            // ignore
        }
    };

    const openPreview = (item: QueueItem) => {
        setPreviewFailed(false);
        setPreviewMode(item.status === "done" && item.outputUrl ? "slider" : "original");
        setPreviewItemId(item.id);
    };

    const ensureFFmpeg = async () => {
        if (ffmpegRef.current && ffmpegRef.current.loaded) {
            return ffmpegRef.current;
        }
        setEngineState("loading");
        try {
            const [{ FFmpeg }, { toBlobURL }] = await Promise.all([
                import("@ffmpeg/ffmpeg"),
                import("@ffmpeg/util"),
            ]);
            const ffmpeg = new FFmpeg();
            await ffmpeg.load({
                coreURL: await toBlobURL("/ffmpeg/ffmpeg-core.js", "text/javascript"),
                wasmURL: await toBlobURL("/ffmpeg/ffmpeg-core.wasm", "application/wasm"),
            });
            ffmpegRef.current = ffmpeg;
            setEngineState("ready");
            return ffmpeg;
        } catch (err) {
            setEngineState("error");
            throw err;
        }
    };

    const addFiles = (fileList: FileList | File[]) => {
        const files = Array.from(fileList).filter(
            (f) => f.type.startsWith("image/") || /\.(heic|heif|avif|webp|tiff|tif|tga|ppm|bmp|ico|gif|png|jpe?g|svg)$/i.test(f.name)
        );
        if (files.length === 0) {
            toast.error("Please select supported image files.");
            return;
        }
        const next: QueueItem[] = files.map((file) => ({
            id: `${Date.now()}-${Math.random().toString(36).slice(2, 9)}`,
            file,
            inputExt: normalizeInputExt(file.name),
            previewUrl: URL.createObjectURL(file),
            selected: true,
            status: "pending",
            progress: 0,
        }));
        setItems((prev) => [...prev, ...next]);
        setStudioView("convert");

        if (itemsRef.current.length === 0) {
            const firstExt = normalizeInputExt(files[0].name);
            const recs = RECOMMENDED_TARGETS[firstExt];
            if (recs && recs.length > 0) {
                setTargetFormat(recs[0]);
            }
        }
    };

    const toggleSelectItem = (id: string) => {
        setItems((prev) =>
            prev.map((it) => (it.id === id ? { ...it, selected: !it.selected } : it))
        );
    };

    const toggleSelectAll = () => {
        const nextSelected = selectedItems.length !== items.length;
        setItems((prev) => prev.map((it) => ({ ...it, selected: nextSelected })));
    };

    const applyFormatToSelected = (format: OutputFormat) => {
        setTargetFormat(format);
        setItems((prev) =>
            prev.map((it) =>
                it.selected ? { ...it, targetFormat: format } : it
            )
        );
    };

    const setItemTargetFormat = (id: string, format: OutputFormat) => {
        setItems((prev) =>
            prev.map((it) => (it.id === id ? { ...it, targetFormat: format } : it))
        );
    };

    const removeItem = (id: string) => {
        setItems((prev) => {
            const found = prev.find((i) => i.id === id);
            if (found) {
                URL.revokeObjectURL(found.previewUrl);
                if (found.outputUrl) URL.revokeObjectURL(found.outputUrl);
            }
            return prev.filter((i) => i.id !== id);
        });
    };

    const clearQueue = () => {
        for (const item of items) {
            URL.revokeObjectURL(item.previewUrl);
            if (item.outputUrl) URL.revokeObjectURL(item.outputUrl);
        }
        setItems([]);
    };

    const convertSingle = async (
        ffmpeg: import("@ffmpeg/ffmpeg").FFmpeg,
        item: QueueItem,
        spec: FormatSpec
    ): Promise<{ url: string; name: string; size: number }> => {
        const { fetchFile } = await import("@ffmpeg/util");
        const inputExt = getFileExtension(item.file.name);
        const isSvgInput = inputExt === "svg" || item.file.type === "image/svg+xml";
        const safeId = item.id.replace(/[^a-zA-Z0-9]/g, "");
        const inputName = `in_${safeId}.${isSvgInput ? "png" : inputExt}`;
        const outExt = spec.id === "svg" ? "png" : spec.ext;
        const outputName = `out_${safeId}.${outExt}`;

        const inputData = isSvgInput
            ? (await rasterizeSvgToPng(item.file)).bytes
            : await fetchFile(item.file);

        await ffmpeg.writeFile(inputName, inputData);

        const parsedWidth = Number.parseInt(maxWidth, 10);
        const filters: string[] = [];

        if (spec.id === "ico") {
            filters.push(`scale=${icoSize}:${icoSize}:force_original_aspect_ratio=decrease,pad=${icoSize}:${icoSize}:(ow-iw)/2:(oh-ih)/2:color=0x00000000`);
        } else if (Number.isFinite(parsedWidth) && parsedWidth > 0) {
            filters.push(`scale='min(${parsedWidth},iw)':-2`);
        }

        const args: string[] = ["-i", inputName, "-frames:v", "1"];

        if (spec.id === "jpg") {
            const scaleExpr = filters.length > 0 ? `,${filters.join(",")}` : "";
            args.push(
                "-filter_complex",
                `color=white:s=1x1[bg];[bg][0:v]scale2ref[bg2][fg];[bg2][fg]overlay=shortest=1:format=auto${scaleExpr}[out]`,
                "-map",
                "[out]"
            );
            const qscale = Math.max(2, Math.min(31, Math.round(31 - (quality / 100) * 29)));
            args.push("-q:v", String(qscale));
        } else {
            if (filters.length > 0) {
                args.push("-vf", filters.join(","));
            }
            if (spec.id === "webp") {
                args.push("-quality", String(quality));
            } else if (spec.id === "avif") {
                const crf = Math.max(10, Math.min(50, Math.round(50 - (quality / 100) * 40)));
                args.push("-c:v", "libaom-av1", "-still-picture", "1", "-crf", String(crf), "-b:v", "0", "-cpu-used", "8");
            }
        }

        args.push("-y", outputName);

        const onProgress = ({ progress }: { progress: number }) => {
            const pct = Math.max(5, Math.min(98, Math.round(progress * 100)));
            setItems((prev) => prev.map((it) => (it.id === item.id ? { ...it, progress: pct } : it)));
        };

        ffmpeg.on("progress", onProgress);
        try {
            const code = await ffmpeg.exec(args);
            if (code !== 0) {
                if (spec.id === "jpg") {
                    const fallbackArgs = ["-i", inputName, "-frames:v", "1"];
                    if (filters.length > 0) fallbackArgs.push("-vf", filters.join(","));
                    const qscale = Math.max(2, Math.min(31, Math.round(31 - (quality / 100) * 29)));
                    fallbackArgs.push("-q:v", String(qscale), "-y", outputName);
                    const retryCode = await ffmpeg.exec(fallbackArgs);
                    if (retryCode !== 0) throw new Error("FFmpeg failed to convert this file.");
                } else {
                    throw new Error(`FFmpeg exited with code ${code}. This format pair may not be supported.`);
                }
            }

            const rawOutput = await ffmpeg.readFile(outputName);
            const rawBytes = rawOutput instanceof Uint8Array ? new Uint8Array(rawOutput) : new TextEncoder().encode(String(rawOutput));

            let finalBlob: Blob;
            if (spec.id === "svg") {
                const dims = await getPngDimensions(rawBytes);
                const b64 = uint8ToBase64(rawBytes);
                const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="${dims.width}" height="${dims.height}" viewBox="0 0 ${dims.width} ${dims.height}"><image href="data:image/png;base64,${b64}" width="${dims.width}" height="${dims.height}" /></svg>`;
                finalBlob = new Blob([svg], { type: "image/svg+xml;charset=utf-8" });
            } else {
                finalBlob = new Blob([rawBytes], { type: spec.mime });
            }

            return {
                url: URL.createObjectURL(finalBlob),
                name: `${stripExtension(item.file.name)}.${spec.ext}`,
                size: finalBlob.size,
            };
        } finally {
            ffmpeg.off("progress", onProgress);
            try {
                await ffmpeg.deleteFile(inputName);
            } catch {
                // ignore
            }
            try {
                await ffmpeg.deleteFile(outputName);
            } catch {
                // ignore
            }
        }
    };

    const handleConvertSelected = async () => {
        const candidates = itemsRef.current.filter((i) => i.selected);
        if (candidates.length === 0 || isConverting) return;
        setIsConverting(true);
        try {
            const ffmpeg = await ensureFFmpeg();
            let succeeded = 0;
            for (const item of candidates) {
                const effectiveFormat = item.targetFormat ?? targetFormat;
                const itemSpec = FORMATS.find((f) => f.id === effectiveFormat) ?? activeSpec;
                setItems((prev) =>
                    prev.map((it) =>
                        it.id === item.id
                            ? { ...it, status: "converting", progress: 10, error: undefined }
                            : it
                    )
                );
                try {
                    const result = await convertSingle(ffmpeg, item, itemSpec);
                    succeeded += 1;
                    setItems((prev) =>
                        prev.map((it) => {
                            if (it.id !== item.id) return it;
                            if (it.outputUrl) URL.revokeObjectURL(it.outputUrl);
                            return {
                                ...it,
                                status: "done",
                                progress: 100,
                                outputUrl: result.url,
                                outputName: result.name,
                                outputSize: result.size,
                                outputExt: itemSpec.id,
                            };
                        })
                    );
                    pushHistory({
                        id: `${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
                        inputName: item.file.name,
                        outputName: result.name,
                        inputExt: item.inputExt,
                        outputExt: itemSpec.id,
                        inputSize: item.file.size,
                        outputSize: result.size,
                        timestamp: Date.now(),
                    });
                } catch (err) {
                    setItems((prev) =>
                        prev.map((it) =>
                            it.id === item.id
                                ? {
                                      ...it,
                                      status: "error",
                                      progress: 0,
                                      error: err instanceof Error ? err.message : "Conversion failed.",
                                  }
                                : it
                        )
                    );
                }
            }
            if (succeeded > 0) {
                toast.success(`Converted ${succeeded} of ${candidates.length} image${candidates.length > 1 ? "s" : ""}`);
            }
        } catch (err) {
            toast.error(err instanceof Error ? err.message : "Failed to initialize FFmpeg WASM");
        } finally {
            setIsConverting(false);
        }
    };

    const handleDownloadItem = (item: QueueItem) => {
        if (!item.outputUrl || !item.outputName) return;
        const link = document.createElement("a");
        link.href = item.outputUrl;
        link.download = item.outputName;
        link.click();
    };

    const handleDownloadAll = () => {
        doneItems.forEach((item, idx) => {
            window.setTimeout(() => handleDownloadItem(item), idx * 180);
        });
    };

    const navItems: { id: StudioView; label: string; icon: React.ComponentType<{ className?: string }>; count?: number }[] = [
        { id: "convert", label: "Convert", icon: LayoutGrid },
        { id: "files", label: "All files", icon: FolderOpen, count: items.length || undefined },
        { id: "history", label: "History", icon: Clock, count: history.length || undefined },
        { id: "guide", label: "Formats", icon: BookOpen },
    ];

    return (
        <div className="space-y-4">
            <input
                ref={fileInputRef}
                type="file"
                multiple
                accept="image/*,.heic,.heif,.avif,.tiff,.tif,.tga,.ppm,.bmp,.ico,.svg"
                className="hidden"
                onChange={(e) => {
                    if (e.target.files?.length) addFiles(e.target.files);
                    e.target.value = "";
                }}
            />

            {/* Mobile horizontal studio nav */}
            <div className="flex lg:hidden items-center gap-2 overflow-x-auto pb-1 no-scrollbar">
                {navItems.map((nav) => {
                    const Icon = nav.icon;
                    const isActive = studioView === nav.id;
                    return (
                        <button
                            key={nav.id}
                            type="button"
                            onClick={() => setStudioView(nav.id)}
                            className={cn(
                                "inline-flex shrink-0 items-center gap-1.5 rounded-xl border-2 px-3 py-1.5 text-xs font-semibold transition-colors cursor-pointer",
                                isActive
                                    ? "border-primary bg-primary text-primary-foreground"
                                    : "border-secondary bg-muted/20 text-muted-foreground hover:bg-card hover:text-foreground"
                            )}
                        >
                            <Icon className="size-3.5" />
                            <span>{nav.label}</span>
                            {nav.count !== undefined && (
                                <span
                                    className={cn(
                                        "rounded-full px-1.5 py-0.5 font-mono text-[10px] leading-none",
                                        isActive ? "bg-primary-foreground/20 text-primary-foreground" : "bg-secondary text-foreground"
                                    )}
                                >
                                    {nav.count}
                                </span>
                            )}
                        </button>
                    );
                })}
            </div>

            {/* 3-Column Studio Shell (inspired by studio layout, using portfolio monochrome theme) */}
            <div className="grid grid-cols-1 gap-4 lg:grid-cols-12 items-start">
                {/* LEFT RAIL: Studio Sidebar (Desktop) */}
                <aside className="hidden lg:flex lg:col-span-2 flex-col gap-4 sticky top-20">
                    <div className="rounded-3xl border-2 border-secondary bg-muted/20 p-3 space-y-4">
                        <div className="flex items-center gap-2.5 px-2 pt-1">
                            <div className="flex size-8 items-center justify-center rounded-xl bg-primary text-primary-foreground shrink-0">
                                <Layers className="size-4" />
                            </div>
                            <div className="min-w-0">
                                <p className="truncate text-sm font-bold leading-tight">
                                    Convert Studio
                                </p>
                                <p className="truncate font-mono text-[10px] text-muted-foreground">
                                    FFmpeg WASM
                                </p>
                            </div>
                        </div>

                        <nav className="space-y-1" aria-label="Studio navigation">
                            {navItems.map((nav) => {
                                const Icon = nav.icon;
                                const isActive = studioView === nav.id;
                                return (
                                    <button
                                        key={nav.id}
                                        type="button"
                                        onClick={() => setStudioView(nav.id)}
                                        className={cn(
                                            "flex w-full items-center gap-2.5 rounded-xl px-3 py-2 text-xs font-semibold transition-colors cursor-pointer",
                                            isActive
                                                ? "bg-card text-foreground border-2 border-secondary"
                                                : "border-2 border-transparent text-muted-foreground hover:bg-card/60 hover:text-foreground"
                                        )}
                                    >
                                        <Icon className={cn("size-4 shrink-0", isActive && "text-primary")} />
                                        <span className="truncate">{nav.label}</span>
                                        {nav.count !== undefined && (
                                            <span className="ml-auto rounded-full bg-secondary px-1.5 py-0.5 font-mono text-[10px] text-foreground">
                                                {nav.count}
                                            </span>
                                        )}
                                    </button>
                                );
                            })}
                        </nav>
                    </div>

                    {/* Bottom Engine Status Card */}
                    <div className="rounded-3xl border-2 border-secondary bg-muted/20 p-4 space-y-3 text-center">
                        <div className="mx-auto flex size-10 items-center justify-center rounded-xl bg-secondary text-foreground">
                            {engineState === "loading" ? (
                                <Loader2 className="size-5 animate-spin text-primary" />
                            ) : engineState === "ready" ? (
                                <CheckCircle2 className="size-5 text-green-600 dark:text-green-400" />
                            ) : engineState === "error" ? (
                                <AlertCircle className="size-5 text-destructive" />
                            ) : (
                                <ImageIcon className="size-5 text-muted-foreground" />
                            )}
                        </div>
                        <div className="space-y-0.5">
                            <p className="text-xs font-bold">
                                {engineState === "ready"
                                    ? "Engine Ready"
                                    : engineState === "loading"
                                        ? "Loading WASM"
                                        : engineState === "error"
                                            ? "Load Error"
                                            : "100% Client-Side"}
                            </p>
                            <p className="text-[11px] text-muted-foreground">
                                {history.length} converted
                                {totalSavedBytes > 0 ? ` · ${formatBytes(totalSavedBytes)} saved` : ""}
                            </p>
                        </div>
                        <Button
                            type="button"
                            size="sm"
                            onClick={() => fileInputRef.current?.click()}
                            className="w-full rounded-xl border-2 border-primary bg-primary text-primary-foreground text-xs"
                        >
                            <Plus className="mr-1.5 size-3.5" />
                            Add Images
                        </Button>
                    </div>
                </aside>

                {/* CENTER STAGE: Active Studio Panel + Recommended Tools */}
                <div className="lg:col-span-7 space-y-4 min-w-0">
                    {(studioView === "convert" || studioView === "files") && (
                        <div className="rounded-3xl border-2 border-secondary bg-muted/20 p-4 sm:p-6 space-y-5">
                            {/* Stage Header */}
                            <div className="flex flex-wrap items-center justify-between gap-2">
                                <div className="space-y-0.5">
                                    <h2 className="text-lg font-bold tracking-tight">
                                        {studioView === "files"
                                            ? `All files (${items.length})`
                                            : `Convert images to ${activeSpec.label}`}
                                    </h2>
                                    {inputFormatSummary.length > 0 && (
                                        <p className="text-xs text-muted-foreground">
                                            Detected:{" "}
                                            <span className="font-mono text-foreground">
                                                {inputFormatSummary.map(([ext, c]) => `${c} ${ext.toUpperCase()}`).join(", ")}
                                            </span>
                                        </p>
                                    )}
                                </div>

                                <div className="flex items-center gap-2">
                                    {items.length > 0 && (
                                        <Button
                                            type="button"
                                            variant="outline"
                                            size="sm"
                                            onClick={toggleSelectAll}
                                            className="h-8 rounded-xl border-2 border-secondary bg-background text-xs"
                                        >
                                            {allSelected ? "Deselect all" : "Select all"}
                                        </Button>
                                    )}
                                    <Button
                                        type="button"
                                        variant="outline"
                                        size="sm"
                                        onClick={() => fileInputRef.current?.click()}
                                        className="h-8 rounded-xl border-2 border-secondary bg-background text-xs"
                                    >
                                        <Plus className="mr-1 size-3.5" />
                                        Add
                                    </Button>
                                </div>
                            </div>

                            {/* Dropzone (compact when files are present) */}
                            {studioView === "convert" && (
                                <div
                                    onDragOver={(e) => {
                                        e.preventDefault();
                                        setIsDragging(true);
                                    }}
                                    onDragLeave={() => setIsDragging(false)}
                                    onDrop={(e) => {
                                        e.preventDefault();
                                        setIsDragging(false);
                                        if (e.dataTransfer.files?.length) addFiles(e.dataTransfer.files);
                                    }}
                                    onClick={() => fileInputRef.current?.click()}
                                    role="button"
                                    tabIndex={0}
                                    onKeyDown={(e) => {
                                        if (e.key === "Enter" || e.key === " ") {
                                            e.preventDefault();
                                            fileInputRef.current?.click();
                                        }
                                    }}
                                    className={cn(
                                        "group rounded-2xl border-2 border-dashed text-center transition-colors cursor-pointer",
                                        items.length === 0 ? "px-6 py-12 sm:py-16" : "px-4 py-6",
                                        isDragging
                                            ? "border-primary bg-primary/5"
                                            : "border-secondary bg-card/50 hover:bg-card hover:border-secondary/80"
                                    )}
                                >
                                    <div className="mx-auto flex max-w-sm flex-col items-center gap-2">
                                        <div
                                            className={cn(
                                                "flex items-center justify-center rounded-xl bg-secondary text-primary transition-transform group-hover:scale-105",
                                                items.length === 0 ? "size-12" : "size-9"
                                            )}
                                        >
                                            <Upload className={items.length === 0 ? "size-5" : "size-4"} />
                                        </div>
                                        <p className={cn("font-semibold", items.length === 0 ? "text-base" : "text-sm")}>
                                            Click or drag your files here to convert
                                        </p>
                                        {items.length === 0 && (
                                            <p className="text-xs text-muted-foreground">
                                                Supports batch JPG, PNG, WebP, AVIF, GIF, BMP, TIFF, TGA, PPM, SVG, ICO, and HEIC. Zero server uploads.
                                            </p>
                                        )}
                                    </div>
                                </div>
                            )}

                            {/* File Rows */}
                            {items.length > 0 ? (
                                <div className="space-y-2">
                                    {items.map((item) => {
                                        const effTarget = item.targetFormat ?? targetFormat;
                                        const deltaPct =
                                            item.outputSize !== undefined && item.file.size > 0
                                                ? Math.round(((item.outputSize - item.file.size) / item.file.size) * 100)
                                                : null;

                                        return (
                                            <div
                                                key={item.id}
                                                className={cn(
                                                    "flex flex-col gap-3 rounded-2xl border-2 p-3 transition-colors sm:flex-row sm:items-center",
                                                    item.selected
                                                        ? "border-secondary bg-card/70 hover:bg-card"
                                                        : "border-secondary/50 bg-muted/10 opacity-60 hover:opacity-85"
                                                )}
                                            >
                                                <div className="flex items-center gap-3 min-w-0 flex-1">
                                                    <button
                                                        type="button"
                                                        onClick={() => toggleSelectItem(item.id)}
                                                        aria-label={`${item.selected ? "Deselect" : "Select"} ${item.file.name}`}
                                                        className={cn(
                                                            "flex size-5 shrink-0 items-center justify-center rounded-md border-2 transition-colors cursor-pointer",
                                                            item.selected
                                                                ? "border-primary bg-primary text-primary-foreground"
                                                                : "border-secondary bg-background"
                                                        )}
                                                    >
                                                        {item.selected && <Check className="size-3" />}
                                                    </button>

                                                    <button
                                                        type="button"
                                                        onClick={() => openPreview(item)}
                                                        aria-label={`Preview ${item.file.name}`}
                                                        className="group/thumb relative flex size-12 shrink-0 items-center justify-center overflow-hidden rounded-xl bg-secondary/70 cursor-pointer"
                                                    >
                                                        <img
                                                            src={
                                                                item.status === "done" &&
                                                                item.outputUrl &&
                                                                !NON_BROWSER_PREVIEW_FORMATS.has(item.outputExt ?? "")
                                                                    ? item.outputUrl
                                                                    : item.previewUrl
                                                            }
                                                            alt={item.file.name}
                                                            className="max-h-full max-w-full object-contain"
                                                        />
                                                        <span className="absolute inset-0 flex items-center justify-center bg-black/50 opacity-0 transition-opacity group-hover/thumb:opacity-100">
                                                            <Eye className="size-3.5 text-white" />
                                                        </span>
                                                    </button>

                                                    <div className="min-w-0 flex-1 space-y-0.5">
                                                        <p className="truncate text-sm font-semibold">
                                                            {item.file.name}
                                                        </p>
                                                        <div className="flex flex-wrap items-center gap-x-2 gap-y-0.5 font-mono text-[11px] text-muted-foreground">
                                                            <span>{formatBytes(item.file.size)}</span>
                                                            {item.status === "done" && item.outputSize !== undefined && (
                                                                <>
                                                                    <span className="inline-flex items-center gap-1 text-green-700 dark:text-green-400 font-semibold">
                                                                        <Check className="size-3" />
                                                                        Converted
                                                                    </span>
                                                                    <span className="text-foreground font-semibold">
                                                                        {formatBytes(item.outputSize)}
                                                                    </span>
                                                                    {deltaPct !== null && (
                                                                        <span>({deltaPct > 0 ? `+${deltaPct}%` : `${deltaPct}%`})</span>
                                                                    )}
                                                                </>
                                                            )}
                                                            {item.status === "converting" && (
                                                                <span className="inline-flex items-center gap-1 text-foreground">
                                                                    <Loader2 className="size-3 animate-spin text-primary" />
                                                                    Converting {item.progress}%
                                                                </span>
                                                            )}
                                                            {item.status === "error" && (
                                                                <span className="text-destructive">Failed</span>
                                                            )}
                                                        </div>
                                                        {item.status === "converting" && (
                                                            <div className="mt-1 h-1 w-full max-w-[200px] overflow-hidden rounded-full bg-secondary">
                                                                <div
                                                                    className="h-full bg-primary transition-all duration-200"
                                                                    style={{ width: `${item.progress}%` }}
                                                                />
                                                            </div>
                                                        )}
                                                        {item.status === "error" && item.error && (
                                                            <p className="text-[11px] text-destructive">{item.error}</p>
                                                        )}
                                                    </div>
                                                </div>

                                                <div className="flex items-center justify-end gap-1.5 shrink-0 pl-8 sm:pl-0">
                                                    <DropdownMenu>
                                                        <DropdownMenuTrigger asChild>
                                                            <Button
                                                                type="button"
                                                                variant="outline"
                                                                size="sm"
                                                                className="h-8 rounded-xl border-2 border-secondary bg-background px-2.5 font-mono text-[11px] font-semibold"
                                                                aria-label={`Change target format for ${item.file.name}`}
                                                            >
                                                                {item.inputExt.toUpperCase()} → {effTarget.toUpperCase()}
                                                                <ChevronDown className="ml-1 size-3 opacity-60" />
                                                            </Button>
                                                        </DropdownMenuTrigger>
                                                        <DropdownMenuContent align="end" className="min-w-[140px] rounded-xl">
                                                            {FORMATS.map((fmt) => (
                                                                <DropdownMenuItem
                                                                    key={fmt.id}
                                                                    onClick={() => setItemTargetFormat(item.id, fmt.id)}
                                                                    className="font-mono text-xs cursor-pointer justify-between"
                                                                >
                                                                    <span>{item.inputExt.toUpperCase()} → {fmt.label}</span>
                                                                    {effTarget === fmt.id && <Check className="size-3.5 text-primary" />}
                                                                </DropdownMenuItem>
                                                            ))}
                                                        </DropdownMenuContent>
                                                    </DropdownMenu>

                                                    <Button
                                                        type="button"
                                                        variant="outline"
                                                        size="icon"
                                                        onClick={() => openPreview(item)}
                                                        aria-label={`Preview ${item.file.name}`}
                                                        title="Compare / Preview"
                                                        className="size-8 rounded-xl border-2 border-secondary bg-background"
                                                    >
                                                        <Eye className="size-3.5" />
                                                    </Button>

                                                    {item.status === "done" && (
                                                        <Button
                                                            type="button"
                                                            size="icon"
                                                            onClick={() => handleDownloadItem(item)}
                                                            aria-label={`Download ${item.outputName ?? item.file.name}`}
                                                            title="Download"
                                                            className="size-8 rounded-xl border-2 border-primary bg-primary text-primary-foreground"
                                                        >
                                                            <Download className="size-3.5" />
                                                        </Button>
                                                    )}

                                                    <Button
                                                        type="button"
                                                        variant="ghost"
                                                        size="icon"
                                                        onClick={() => removeItem(item.id)}
                                                        aria-label={`Remove ${item.file.name}`}
                                                        title="Remove"
                                                        className="size-8 rounded-xl text-muted-foreground hover:text-destructive"
                                                    >
                                                        <X className="size-4" />
                                                    </Button>
                                                </div>
                                            </div>
                                        );
                                    })}
                                </div>
                            ) : (
                                studioView === "files" && (
                                    <div className="rounded-2xl border-2 border-dashed border-secondary py-12 text-center space-y-2">
                                        <FolderOpen className="mx-auto size-7 text-muted-foreground" />
                                        <p className="text-sm font-medium">No files in this session yet</p>
                                        <Button
                                            type="button"
                                            size="sm"
                                            variant="outline"
                                            onClick={() => fileInputRef.current?.click()}
                                            className="rounded-xl border-2 border-secondary"
                                        >
                                            Select images
                                        </Button>
                                    </div>
                                )
                            )}

                            {/* Footer action bar */}
                            {items.length > 0 && (
                                <div className="flex flex-wrap items-center justify-between gap-3 border-t border-border/60 pt-4">
                                    <div className="flex items-center gap-2 text-xs text-muted-foreground">
                                        <span>Total {items.length} file{items.length === 1 ? "" : "s"}</span>
                                        <button
                                            type="button"
                                            onClick={clearQueue}
                                            className="inline-flex items-center gap-1 text-muted-foreground hover:text-destructive cursor-pointer ml-2"
                                        >
                                            <Trash2 className="size-3.5" />
                                            Clear
                                        </button>
                                    </div>
                                    <div className="flex flex-wrap items-center gap-2 w-full sm:w-auto">
                                        {doneItems.length > 1 && (
                                            <Button
                                                type="button"
                                                variant="outline"
                                                onClick={handleDownloadAll}
                                                className="flex-1 sm:flex-none rounded-xl border-2 border-secondary bg-background"
                                            >
                                                <Download className="mr-2 size-4" />
                                                Download All ({doneItems.length})
                                            </Button>
                                        )}
                                        <Button
                                            type="button"
                                            onClick={handleConvertSelected}
                                            disabled={selectedItems.length === 0 || isConverting}
                                            className="flex-1 sm:flex-none rounded-xl border-2 border-primary bg-primary text-primary-foreground"
                                        >
                                            {isConverting ? (
                                                <>
                                                    <Loader2 className="mr-2 size-4 animate-spin" />
                                                    Converting...
                                                </>
                                            ) : (
                                                <>
                                                    Convert {selectedItems.length} file{selectedItems.length === 1 ? "" : "s"}
                                                    <ArrowRight className="ml-2 size-4" />
                                                </>
                                            )}
                                        </Button>
                                    </div>
                                </div>
                            )}
                        </div>
                    )}

                    {studioView === "history" && (
                        <div className="rounded-3xl border-2 border-secondary bg-muted/20 p-4 sm:p-6 space-y-4">
                            <div className="flex items-center justify-between gap-2">
                                <div>
                                    <h2 className="text-lg font-bold tracking-tight">Conversion History</h2>
                                    <p className="text-xs text-muted-foreground">Stored locally in your browser.</p>
                                </div>
                                {history.length > 0 && (
                                    <Button
                                        type="button"
                                        variant="outline"
                                        size="sm"
                                        onClick={clearHistory}
                                        className="rounded-xl border-2 border-secondary text-xs"
                                    >
                                        Clear history
                                    </Button>
                                )}
                            </div>
                            {history.length === 0 ? (
                                <div className="rounded-2xl border-2 border-dashed border-secondary py-12 text-center space-y-2">
                                    <Clock className="mx-auto size-7 text-muted-foreground" />
                                    <p className="text-sm font-medium">No conversions yet</p>
                                    <p className="text-xs text-muted-foreground">Completed files will appear here automatically.</p>
                                </div>
                            ) : (
                                <div className="space-y-2">
                                    {history.map((entry) => {
                                        const pct = entry.inputSize > 0
                                            ? Math.round(((entry.outputSize - entry.inputSize) / entry.inputSize) * 100)
                                            : 0;
                                        return (
                                            <div
                                                key={entry.id}
                                                className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border-2 border-secondary bg-card/70 px-4 py-3"
                                            >
                                                <div className="flex items-center gap-3 min-w-0">
                                                    <div className="flex size-9 shrink-0 items-center justify-center rounded-xl bg-secondary font-mono text-[10px] font-bold">
                                                        {entry.outputExt.toUpperCase()}
                                                    </div>
                                                    <div className="min-w-0">
                                                        <p className="truncate text-sm font-semibold">{entry.outputName}</p>
                                                        <p className="font-mono text-[11px] text-muted-foreground">
                                                            {entry.inputExt.toUpperCase()} ({formatBytes(entry.inputSize)}) → {entry.outputExt.toUpperCase()} ({formatBytes(entry.outputSize)})
                                                        </p>
                                                    </div>
                                                </div>
                                                <Badge
                                                    variant="secondary"
                                                    className={cn(
                                                        "rounded-full font-mono text-[11px]",
                                                        pct < 0 ? "text-green-700 dark:text-green-400" : "text-muted-foreground"
                                                    )}
                                                >
                                                    {pct > 0 ? `+${pct}%` : `${pct}%`}
                                                </Badge>
                                            </div>
                                        );
                                    })}
                                </div>
                            )}
                        </div>
                    )}

                    {studioView === "guide" && (
                        <div className="rounded-3xl border-2 border-secondary bg-muted/20 p-4 sm:p-6 space-y-4">
                            <div>
                                <h2 className="text-lg font-bold tracking-tight">Format Guide</h2>
                                <p className="text-xs text-muted-foreground">Pick the right format for quality, compatibility, and file size.</p>
                            </div>
                            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                                {FORMATS.map((fmt) => (
                                    <button
                                        key={fmt.id}
                                        type="button"
                                        onClick={() => {
                                            applyFormatToSelected(fmt.id);
                                            setStudioView("convert");
                                        }}
                                        className="rounded-2xl border-2 border-secondary bg-card/70 hover:bg-card p-4 text-left space-y-1.5 transition-colors cursor-pointer"
                                    >
                                        <div className="flex items-center justify-between gap-2">
                                            <span className="font-mono text-sm font-bold">{fmt.label}</span>
                                            <Badge variant="secondary" className="rounded-full text-[10px]">
                                                {fmt.lossy ? "Lossy" : "Lossless"}
                                            </Badge>
                                        </div>
                                        <p className="text-xs text-muted-foreground">{fmt.summary}</p>
                                        <p className="font-mono text-[10px] text-muted-foreground">
                                            Best for: {fmt.bestFor}
                                        </p>
                                    </button>
                                ))}
                            </div>
                        </div>
                    )}

                    {/* Compact Recommended Tools Row (matches studio layout) */}
                    <div className="rounded-3xl border-2 border-secondary bg-muted/20 p-4 sm:p-5 space-y-3">
                        <div className="flex items-center justify-between">
                            <h3 className="text-sm font-bold tracking-tight">Recommended tools</h3>
                            <PrefetchLink href="/tools" className="text-xs font-medium text-muted-foreground hover:text-foreground">
                                View all
                            </PrefetchLink>
                        </div>
                        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                            <PrefetchLink
                                href="/tools/qr-code-generator"
                                className="group flex items-center gap-3 rounded-2xl border-2 border-secondary bg-card/60 hover:bg-card p-3.5 transition-colors"
                            >
                                <div className="flex size-10 shrink-0 items-center justify-center rounded-xl bg-secondary text-primary">
                                    <QrCode className="size-5" />
                                </div>
                                <div className="min-w-0">
                                    <p className="truncate text-sm font-bold group-hover:text-primary transition-colors">
                                        QR Code Generator
                                    </p>
                                    <p className="truncate text-xs text-muted-foreground">
                                        Export PNG &amp; SVG codes locally
                                    </p>
                                </div>
                            </PrefetchLink>

                            <PrefetchLink
                                href="/biotoolbox"
                                className="group flex items-center gap-3 rounded-2xl border-2 border-secondary bg-card/60 hover:bg-card p-3.5 transition-colors"
                            >
                                <div className="flex size-10 shrink-0 items-center justify-center rounded-xl bg-secondary text-primary">
                                    <Dna className="size-5" />
                                </div>
                                <div className="min-w-0">
                                    <p className="truncate text-sm font-bold group-hover:text-primary transition-colors">
                                        BioToolbox
                                    </p>
                                    <p className="truncate text-xs text-muted-foreground">
                                        Sequence &amp; genomics utilities
                                    </p>
                                </div>
                            </PrefetchLink>
                        </div>
                    </div>
                </div>

                {/* RIGHT RAIL: Output Settings + Recent History */}
                <div className="lg:col-span-3 space-y-4 lg:sticky lg:top-20">
                    {/* Output Settings Card (matches featured right-top card in monochrome theme) */}
                    <div className="rounded-3xl border-2 border-secondary bg-muted/20 p-4 sm:p-5 space-y-4">
                        <div className="space-y-1">
                            <div className="flex items-center justify-between gap-2">
                                <span className="text-xs font-bold uppercase tracking-wider text-muted-foreground">
                                    Output Format
                                </span>
                                <Badge variant="secondary" className="rounded-full font-mono text-[10px]">
                                    {activeSpec.label}
                                </Badge>
                            </div>
                            {recommendedFormats.length > 0 && items.length > 0 && (
                                <p className="text-[11px] text-muted-foreground">
                                    Best:{" "}
                                    <span className="font-mono font-semibold text-foreground">
                                        {recommendedFormats.map((f) => f.toUpperCase()).join(", ")}
                                    </span>
                                </p>
                            )}
                        </div>

                        <div className="grid grid-cols-3 gap-1.5">
                            {FORMATS.map((fmt) => {
                                const isActive = targetFormat === fmt.id;
                                const isSame = singleSharedInputExt === fmt.id;
                                const isRec = items.length > 0 && recommendedFormats.includes(fmt.id);
                                return (
                                    <button
                                        key={fmt.id}
                                        type="button"
                                        onClick={() => applyFormatToSelected(fmt.id)}
                                        className={cn(
                                            "relative rounded-xl border-2 py-2 text-center font-mono text-[11px] font-semibold transition-colors cursor-pointer",
                                            isActive
                                                ? "border-primary bg-primary text-primary-foreground"
                                                : isSame
                                                    ? "border-secondary/50 bg-background/30 text-muted-foreground opacity-55 hover:opacity-100"
                                                    : isRec
                                                        ? "border-secondary bg-card text-foreground hover:border-primary/50"
                                                        : "border-secondary bg-background text-muted-foreground hover:bg-card hover:text-foreground"
                                        )}
                                    >
                                        {fmt.label}
                                        {!isActive && isRec && !isSame && (
                                            <span className="absolute right-1 top-1 size-1.5 rounded-full bg-primary" />
                                        )}
                                    </button>
                                );
                            })}
                        </div>

                        <div className="space-y-3 border-t border-border/60 pt-3">
                            <div className="space-y-2">
                                <div className="flex items-center justify-between">
                                    <Label htmlFor="img-quality" className="text-xs font-semibold">
                                        Quality
                                    </Label>
                                    <span className="font-mono text-xs text-muted-foreground">
                                        {activeSpec.lossy ? `${quality}%` : "Lossless"}
                                    </span>
                                </div>
                                <Slider
                                    id="img-quality"
                                    min={10}
                                    max={100}
                                    step={2}
                                    value={[quality]}
                                    disabled={!activeSpec.lossy}
                                    onValueChange={(v) => setQuality(v[0] ?? 82)}
                                />
                            </div>

                            {targetFormat === "ico" ? (
                                <div className="space-y-1.5">
                                    <Label className="text-xs font-semibold">Icon Size (px)</Label>
                                    <div className="grid grid-cols-3 gap-1.5">
                                        {[16, 32, 48, 64, 128, 256].map((sz) => (
                                            <button
                                                key={sz}
                                                type="button"
                                                onClick={() => setIcoSize(sz)}
                                                className={cn(
                                                    "rounded-lg border-2 py-1 font-mono text-[11px] font-semibold transition-colors cursor-pointer",
                                                    icoSize === sz
                                                        ? "border-primary bg-primary text-primary-foreground"
                                                        : "border-secondary bg-background hover:bg-card"
                                                )}
                                            >
                                                {sz}
                                            </button>
                                        ))}
                                    </div>
                                </div>
                            ) : (
                                <div className="space-y-1.5">
                                    <Label htmlFor="img-max-width" className="text-xs font-semibold">
                                        Max Width (px)
                                    </Label>
                                    <Input
                                        id="img-max-width"
                                        type="number"
                                        min={16}
                                        max={8192}
                                        value={maxWidth}
                                        onChange={(e) => setMaxWidth(e.target.value)}
                                        placeholder="Original"
                                        className="h-9 rounded-xl border-2 border-secondary bg-background font-mono text-xs"
                                    />
                                </div>
                            )}
                        </div>
                    </div>

                    {/* History Card (matches right-bottom card in studio layout) */}
                    <div className="rounded-3xl border-2 border-secondary bg-muted/20 p-4 sm:p-5 space-y-3">
                        <div className="flex items-center justify-between gap-2">
                            <h3 className="text-sm font-bold tracking-tight">History</h3>
                            {history.length > 0 && (
                                <button
                                    type="button"
                                    onClick={() => setStudioView("history")}
                                    className="text-[11px] font-medium text-muted-foreground hover:text-foreground cursor-pointer"
                                >
                                    See all
                                </button>
                            )}
                        </div>

                        {history.length === 0 ? (
                            <p className="py-4 text-center text-xs text-muted-foreground">
                                Converted files show up here.
                            </p>
                        ) : (
                            <div className="space-y-2">
                                {history.slice(0, 5).map((entry) => (
                                    <div
                                        key={entry.id}
                                        className="flex items-center gap-2.5 rounded-xl border border-border/60 bg-card/50 p-2"
                                    >
                                        <div className="flex size-8 shrink-0 items-center justify-center rounded-lg bg-secondary font-mono text-[9px] font-bold">
                                            {entry.outputExt.toUpperCase()}
                                        </div>
                                        <div className="min-w-0 flex-1">
                                            <p className="truncate text-xs font-medium">{entry.outputName}</p>
                                            <p className="font-mono text-[10px] text-muted-foreground">
                                                {formatBytes(entry.outputSize)}
                                            </p>
                                        </div>
                                    </div>
                                ))}
                            </div>
                        )}
                    </div>
                </div>
            </div>

            {/* Preview Modal with Draggable Before / After Slider */}
            <Dialog
                open={Boolean(previewItem)}
                onOpenChange={(open) => {
                    if (!open) setPreviewItemId(null);
                }}
            >
                <DialogContent className="max-w-[calc(100%-1.5rem)] sm:max-w-4xl rounded-3xl border-2 border-secondary bg-background p-4 sm:p-6 max-h-[92vh] overflow-y-auto">
                    {previewItem && (() => {
                        const hasOutput = previewItem.status === "done" && Boolean(previewItem.outputUrl);
                        const outputExt = previewItem.outputExt ?? getFileExtension(previewItem.outputName ?? "");
                        const inputExt = previewItem.inputExt;
                        const canPreviewOutput = !NON_BROWSER_PREVIEW_FORMATS.has(outputExt) && !previewFailed;
                        const deltaPct =
                            previewItem.outputSize !== undefined && previewItem.file.size > 0
                                ? Math.round(((previewItem.outputSize - previewItem.file.size) / previewItem.file.size) * 100)
                                : null;

                        return (
                            <div className="space-y-4">
                                <DialogHeader className="space-y-1.5 pr-8 text-left">
                                    <DialogTitle className="truncate text-base sm:text-lg font-bold">
                                        {previewItem.file.name}
                                    </DialogTitle>
                                    <DialogDescription className="flex flex-wrap items-center gap-2 font-mono text-xs">
                                        <span>{inputExt.toUpperCase()} ({formatBytes(previewItem.file.size)})</span>
                                        {hasOutput && previewItem.outputSize !== undefined && (
                                            <>
                                                <span>→</span>
                                                <span className="text-foreground font-semibold">
                                                    {outputExt.toUpperCase()} ({formatBytes(previewItem.outputSize)})
                                                </span>
                                                {deltaPct !== null && (
                                                    <Badge
                                                        variant="secondary"
                                                        className={cn(
                                                            "rounded-full text-[11px]",
                                                            deltaPct < 0
                                                                ? "text-green-700 dark:text-green-400"
                                                                : "text-muted-foreground"
                                                        )}
                                                    >
                                                        {deltaPct > 0 ? `+${deltaPct}%` : `${deltaPct}%`}
                                                    </Badge>
                                                )}
                                            </>
                                        )}
                                    </DialogDescription>
                                </DialogHeader>

                                {hasOutput && canPreviewOutput && (
                                    <div className="flex flex-wrap items-center gap-1.5">
                                        {(
                                            [
                                                { id: "slider", label: "Compare Slider" },
                                                { id: "split", label: "Side by Side" },
                                                { id: "original", label: "Original" },
                                                { id: "converted", label: `Converted (${outputExt.toUpperCase()})` },
                                            ] as const
                                        ).map((mode) => (
                                            <button
                                                key={mode.id}
                                                type="button"
                                                onClick={() => setPreviewMode(mode.id)}
                                                className={cn(
                                                    "rounded-full border-2 px-3 py-1 text-xs font-medium transition-colors cursor-pointer",
                                                    previewMode === mode.id
                                                        ? "border-primary bg-primary text-primary-foreground"
                                                        : "border-secondary bg-muted/20 text-muted-foreground hover:bg-card hover:text-foreground"
                                                )}
                                            >
                                                {mode.label}
                                            </button>
                                        ))}
                                    </div>
                                )}

                                {hasOutput && canPreviewOutput && previewMode === "slider" ? (
                                    <BeforeAfterSlider
                                        beforeUrl={previewItem.previewUrl}
                                        afterUrl={previewItem.outputUrl!}
                                        beforeLabel={`BEFORE (${inputExt.toUpperCase()} · ${formatBytes(previewItem.file.size)})`}
                                        afterLabel={`AFTER (${outputExt.toUpperCase()} · ${formatBytes(previewItem.outputSize ?? 0)})`}
                                        onAfterError={() => setPreviewFailed(true)}
                                    />
                                ) : (
                                    <div
                                        className={cn(
                                            "grid gap-4",
                                            hasOutput && previewMode === "split" ? "grid-cols-1 md:grid-cols-2" : "grid-cols-1"
                                        )}
                                    >
                                        {(!hasOutput || previewMode === "split" || previewMode === "original") && (
                                            <div className="space-y-1.5">
                                                <p className="text-[11px] font-mono uppercase tracking-wider text-muted-foreground">
                                                    Original ({inputExt.toUpperCase()})
                                                </p>
                                                <div className="flex h-[260px] sm:h-[360px] items-center justify-center overflow-hidden rounded-2xl border-2 border-secondary bg-muted/20 p-3">
                                                    <img
                                                        src={previewItem.previewUrl}
                                                        alt={`Original ${previewItem.file.name}`}
                                                        className="max-h-full max-w-full rounded-lg object-contain"
                                                    />
                                                </div>
                                            </div>
                                        )}

                                        {hasOutput && (previewMode === "split" || previewMode === "converted") && (
                                            <div className="space-y-1.5">
                                                <p className="text-[11px] font-mono uppercase tracking-wider text-muted-foreground">
                                                    Converted ({outputExt.toUpperCase()})
                                                </p>
                                                <div className="flex h-[260px] sm:h-[360px] items-center justify-center overflow-hidden rounded-2xl border-2 border-secondary bg-muted/20 p-3">
                                                    {canPreviewOutput ? (
                                                        <img
                                                            src={previewItem.outputUrl}
                                                            alt={`Converted ${previewItem.outputName ?? previewItem.file.name}`}
                                                            onError={() => setPreviewFailed(true)}
                                                            className="max-h-full max-w-full rounded-lg object-contain"
                                                        />
                                                    ) : (
                                                        <div className="text-center space-y-2 px-4">
                                                            <ImageIcon className="mx-auto size-8 text-muted-foreground" />
                                                            <p className="text-sm font-medium">
                                                                Inline preview is not supported for {outputExt.toUpperCase()}.
                                                            </p>
                                                            <p className="text-xs text-muted-foreground">
                                                                Click Download below to open it locally.
                                                            </p>
                                                        </div>
                                                    )}
                                                </div>
                                            </div>
                                        )}
                                    </div>
                                )}

                                <div className="flex flex-wrap items-center justify-end gap-2 pt-1">
                                    {hasOutput && (
                                        <Button
                                            type="button"
                                            onClick={() => handleDownloadItem(previewItem)}
                                            className="rounded-xl border-2 border-primary bg-primary text-primary-foreground"
                                        >
                                            <Download className="mr-2 size-4" />
                                            Download {outputExt.toUpperCase()}
                                        </Button>
                                    )}
                                    <Button
                                        type="button"
                                        variant="outline"
                                        onClick={() => setPreviewItemId(null)}
                                        className="rounded-xl border-2 border-secondary"
                                    >
                                        Close
                                    </Button>
                                </div>
                            </div>
                        );
                    })()}
                </DialogContent>
            </Dialog>
        </div>
    );
}

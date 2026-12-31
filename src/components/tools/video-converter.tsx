"use client";

import * as React from "react";
import {
    AlertCircle,
    ArrowRight,
    BookOpen,
    Camera,
    CheckCircle2,
    Clock,
    Dna,
    Download,
    Film,
    ImageIcon,
    Loader2,
    Plus,
    QrCode,
    Scissors,
    Trash2,
    Upload,
    Volume2,
    VolumeX,
} from "lucide-react";
import { toast } from "sonner";
import { PrefetchLink } from "@/components/prefetch-link";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Label } from "@/components/ui/label";
import { Slider } from "@/components/ui/slider";
import { cn } from "@/lib/utils";

type VideoOutputFormat = "mp4" | "webm" | "mov" | "mkv" | "gif" | "mp3" | "wav";
type StudioView = "convert" | "trim" | "history" | "guide";

interface FormatSpec {
    id: VideoOutputFormat;
    label: string;
    mime: string;
    ext: string;
    kind: "video" | "gif" | "audio";
    summary: string;
    bestFor: string;
}

const FORMATS: FormatSpec[] = [
    { id: "mp4", label: "MP4", mime: "video/mp4", ext: "mp4", kind: "video", summary: "H.264 video with universal playback across browsers and devices.", bestFor: "Sharing, web embeds, social posts" },
    { id: "webm", label: "WEBM", mime: "video/webm", ext: "webm", kind: "video", summary: "Lightweight open web video format (VP8/Opus).", bestFor: "Modern websites and fast loading" },
    { id: "mov", label: "MOV", mime: "video/quicktime", ext: "mov", kind: "video", summary: "QuickTime container favored in macOS and editing tools.", bestFor: "Apple workflows and editors" },
    { id: "mkv", label: "MKV", mime: "video/x-matroska", ext: "mkv", kind: "video", summary: "Flexible container supporting many codecs and streams.", bestFor: "Archiving and local playback" },
    { id: "gif", label: "GIF", mime: "image/gif", ext: "gif", kind: "gif", summary: "Animated palette-optimized GIF for looping clips.", bestFor: "Demos, docs, READMEs, and chat" },
    { id: "mp3", label: "MP3", mime: "audio/mpeg", ext: "mp3", kind: "audio", summary: "Extract the video's audio track as a compact MP3.", bestFor: "Podcasts, voice notes, audio clips" },
    { id: "wav", label: "WAV", mime: "audio/wav", ext: "wav", kind: "audio", summary: "Extract uncompressed PCM audio with zero quality loss.", bestFor: "Audio editing and mastering" },
];

interface HistoryEntry {
    id: string;
    inputName: string;
    outputName: string;
    outputExt: string;
    inputSize: number;
    outputSize: number;
    timestamp: number;
}

const HISTORY_STORAGE_KEY = "video-studio-history-v1";

function formatBytes(bytes: number): string {
    if (bytes === 0) return "0 B";
    const k = 1024;
    const sizes = ["B", "KB", "MB", "GB"];
    const i = Math.min(sizes.length - 1, Math.floor(Math.log(bytes) / Math.log(k)));
    return `${(bytes / Math.pow(k, i)).toFixed(i === 0 ? 0 : 1)} ${sizes[i]}`;
}

function formatTime(sec: number): string {
    if (!Number.isFinite(sec) || sec < 0) return "00:00.0";
    const mins = Math.floor(sec / 60);
    const rem = sec - mins * 60;
    return `${String(mins).padStart(2, "0")}:${rem.toFixed(1).padStart(4, "0")}`;
}

function getFileExtension(name: string): string {
    const parts = name.split(".");
    return parts.length > 1 ? parts.pop()!.toLowerCase() : "mp4";
}

function stripExtension(name: string): string {
    const idx = name.lastIndexOf(".");
    return idx > 0 ? name.slice(0, idx) : name;
}

export function VideoConverter() {
    const [studioView, setStudioView] = React.useState<StudioView>("convert");
    const [file, setFile] = React.useState<File | null>(null);
    const [previewUrl, setPreviewUrl] = React.useState<string>("");
    const [duration, setDuration] = React.useState(0);
    const [videoDims, setVideoDims] = React.useState<{ w: number; h: number } | null>(null);
    const [trimStart, setTrimStart] = React.useState(0);
    const [trimEnd, setTrimEnd] = React.useState(0);

    const [targetFormat, setTargetFormat] = React.useState<VideoOutputFormat>("mp4");
    const [quality, setQuality] = React.useState(75);
    const [resolution, setResolution] = React.useState<"original" | "1080" | "720" | "480">("original");
    const [speed, setSpeed] = React.useState<0.5 | 1 | 1.5 | 2>(1);
    const [muteAudio, setMuteAudio] = React.useState(false);
    const [fastCopy, setFastCopy] = React.useState(false);

    const [gifFps, setGifFps] = React.useState<8 | 12 | 15 | 24>(12);
    const [gifWidth, setGifWidth] = React.useState<320 | 480 | 640 | 720>(480);

    const [engineState, setEngineState] = React.useState<"idle" | "loading" | "ready" | "error">("idle");
    const [isConverting, setIsConverting] = React.useState(false);
    const [progress, setProgress] = React.useState(0);
    const [statusNote, setStatusNote] = React.useState<string>("");
    const [error, setError] = React.useState<string | null>(null);

    const [outputUrl, setOutputUrl] = React.useState<string>("");
    const [outputName, setOutputName] = React.useState<string>("");
    const [outputSize, setOutputSize] = React.useState<number>(0);
    const [outputExt, setOutputExt] = React.useState<VideoOutputFormat>("mp4");

    const [history, setHistory] = React.useState<HistoryEntry[]>([]);
    const [isDragging, setIsDragging] = React.useState(false);

    const fileInputRef = React.useRef<HTMLInputElement>(null);
    const videoRef = React.useRef<HTMLVideoElement>(null);
    const ffmpegRef = React.useRef<import("@ffmpeg/ffmpeg").FFmpeg | null>(null);

    React.useEffect(() => {
        try {
            const raw = window.localStorage.getItem(HISTORY_STORAGE_KEY);
            if (raw) {
                const parsed = JSON.parse(raw) as HistoryEntry[];
                if (Array.isArray(parsed)) setHistory(parsed.slice(0, 20));
            }
        } catch {
            // ignore
        }
    }, []);

    React.useEffect(() => {
        return () => {
            if (previewUrl) URL.revokeObjectURL(previewUrl);
            if (outputUrl) URL.revokeObjectURL(outputUrl);
        };
    }, [previewUrl, outputUrl]);

    const activeSpec = FORMATS.find((f) => f.id === targetFormat) ?? FORMATS[0];
    const inputExt = file ? getFileExtension(file.name) : "";
    const isTrimmed = duration > 0 && (trimStart > 0.05 || trimEnd < duration - 0.05);
    const clipLength = Math.max(0, trimEnd - trimStart);
    const canStreamCopy =
        activeSpec.kind === "video" &&
        inputExt === targetFormat &&
        resolution === "original" &&
        speed === 1 &&
        !muteAudio;

    const totalSavedBytes = React.useMemo(
        () => history.reduce((acc, e) => acc + Math.max(0, e.inputSize - e.outputSize), 0),
        [history]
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

    const ensureFFmpeg = async () => {
        if (ffmpegRef.current && ffmpegRef.current.loaded) {
            return ffmpegRef.current;
        }
        setEngineState("loading");
        setStatusNote("Loading local FFmpeg WASM engine (first run only)...");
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

    const loadVideoFile = (selected: File) => {
        if (!selected.type.startsWith("video/") && !/\.(mp4|webm|mov|mkv|avi|m4v|ogv)$/i.test(selected.name)) {
            toast.error("Please select a supported video file.");
            return;
        }
        if (previewUrl) URL.revokeObjectURL(previewUrl);
        if (outputUrl) URL.revokeObjectURL(outputUrl);
        setOutputUrl("");
        setOutputName("");
        setOutputSize(0);
        setError(null);
        setProgress(0);
        setStatusNote("");
        setFile(selected);
        setPreviewUrl(URL.createObjectURL(selected));
        setDuration(0);
        setTrimStart(0);
        setTrimEnd(0);
        setVideoDims(null);
        setStudioView("convert");
    };

    const clearVideo = () => {
        if (previewUrl) URL.revokeObjectURL(previewUrl);
        if (outputUrl) URL.revokeObjectURL(outputUrl);
        setFile(null);
        setPreviewUrl("");
        setOutputUrl("");
        setOutputName("");
        setOutputSize(0);
        setDuration(0);
        setTrimStart(0);
        setTrimEnd(0);
        setVideoDims(null);
        setError(null);
        setProgress(0);
        setStatusNote("");
    };

    const handleSnapshot = () => {
        const video = videoRef.current;
        if (!video || !file || video.videoWidth === 0) return;
        const canvas = document.createElement("canvas");
        canvas.width = video.videoWidth;
        canvas.height = video.videoHeight;
        const ctx = canvas.getContext("2d");
        if (!ctx) return;
        ctx.drawImage(video, 0, 0, canvas.width, canvas.height);
        canvas.toBlob((blob) => {
            if (!blob) return;
            const url = URL.createObjectURL(blob);
            const link = document.createElement("a");
            link.href = url;
            link.download = `${stripExtension(file.name)}-${Math.round(video.currentTime)}s.png`;
            link.click();
            window.setTimeout(() => URL.revokeObjectURL(url), 1000);
            toast.success("Saved current frame as PNG");
        }, "image/png");
    };

    const handleConvert = async () => {
        if (!file || isConverting) return;
        setIsConverting(true);
        setError(null);
        setProgress(5);
        setStatusNote("Preparing video...");

        const ext = getFileExtension(file.name);
        const safeId = `${Date.now()}`;
        const inputName = `vin_${safeId}.${ext}`;
        const outputFile = `vout_${safeId}.${activeSpec.ext}`;
        const paletteFile = `pal_${safeId}.png`;

        let ffmpeg: import("@ffmpeg/ffmpeg").FFmpeg | null = null;
        const onProgress = ({ progress: p }: { progress: number }) => {
            const pct = Math.max(5, Math.min(98, Math.round(p * 100)));
            setProgress(pct);
        };

        try {
            ffmpeg = await ensureFFmpeg();
            const { fetchFile } = await import("@ffmpeg/util");

            setStatusNote("Loading video into local memory...");
            await ffmpeg.writeFile(inputName, await fetchFile(file));

            ffmpeg.on("progress", onProgress);

            const trimArgs: string[] = [];
            if (isTrimmed) {
                trimArgs.push("-ss", trimStart.toFixed(2), "-to", trimEnd.toFixed(2));
            }

            if (activeSpec.id === "gif") {
                setStatusNote("Generating optimized GIF palette...");
                const vfBase = `fps=${gifFps},scale=${gifWidth}:-1:flags=lanczos${speed !== 1 ? `,setpts=${(1 / speed).toFixed(3)}*PTS` : ""}`;
                const palCode = await ffmpeg.exec([
                    ...trimArgs,
                    "-i", inputName,
                    "-vf", `${vfBase},palettegen=stats_mode=diff`,
                    "-y", paletteFile,
                ]);
                if (palCode !== 0) {
                    // Fallback single-pass GIF
                    setStatusNote("Encoding GIF...");
                    const fbCode = await ffmpeg.exec([
                        ...trimArgs,
                        "-i", inputName,
                        "-vf", vfBase,
                        "-loop", "0",
                        "-y", outputFile,
                    ]);
                    if (fbCode !== 0) throw new Error(`GIF encoding failed (exit ${fbCode}).`);
                } else {
                    setStatusNote("Encoding crisp palette GIF...");
                    const gifCode = await ffmpeg.exec([
                        ...trimArgs,
                        "-i", inputName,
                        "-i", paletteFile,
                        "-lavfi", `${vfBase} [x]; [x][1:v] paletteuse=dither=bayer:bayer_scale=5`,
                        "-loop", "0",
                        "-y", outputFile,
                    ]);
                    if (gifCode !== 0) throw new Error(`GIF encoding failed (exit ${gifCode}).`);
                }
            } else if (activeSpec.kind === "audio") {
                setStatusNote(`Extracting ${activeSpec.label} audio...`);
                const args = [...trimArgs, "-i", inputName, "-vn"];
                if (activeSpec.id === "mp3") {
                    args.push("-ab", "192k", "-ar", "44100");
                }
                args.push("-y", outputFile);
                const code = await ffmpeg.exec(args);
                if (code !== 0) throw new Error(`Audio extraction failed (exit ${code}).`);
            } else if (fastCopy && canStreamCopy) {
                setStatusNote("Fast stream-copy trimming (no re-encode)...");
                const code = await ffmpeg.exec([
                    ...trimArgs,
                    "-i", inputName,
                    "-c", "copy",
                    "-y", outputFile,
                ]);
                if (code !== 0) throw new Error(`Fast trim failed (exit ${code}). Try turning off Fast trim.`);
            } else {
                setStatusNote(`Encoding ${activeSpec.label} in browser...`);
                const vfParts: string[] = [];
                if (resolution !== "original") {
                    vfParts.push(`scale=-2:'min(${resolution},ih)'`);
                }
                if (speed !== 1) {
                    vfParts.push(`setpts=${(1 / speed).toFixed(3)}*PTS`);
                }

                const args = [...trimArgs, "-i", inputName];
                if (vfParts.length > 0) {
                    args.push("-vf", vfParts.join(","));
                }

                if (muteAudio) {
                    args.push("-an");
                } else if (speed !== 1) {
                    args.push("-filter:a", `atempo=${speed}`);
                }

                if (activeSpec.id === "webm") {
                    const crf = Math.max(18, Math.min(48, Math.round(48 - (quality / 100) * 30)));
                    args.push("-c:v", "libvpx", "-crf", String(crf), "-b:v", "1M");
                    if (!muteAudio) args.push("-c:a", "libvorbis");
                } else {
                    const crf = Math.max(18, Math.min(36, Math.round(36 - (quality / 100) * 18)));
                    args.push("-c:v", "libx264", "-preset", "ultrafast", "-crf", String(crf), "-pix_fmt", "yuv420p");
                    if (!muteAudio) args.push("-c:a", "aac", "-b:a", "128k");
                    if (activeSpec.id === "mp4" || activeSpec.id === "mov") {
                        args.push("-movflags", "+faststart");
                    }
                }

                args.push("-y", outputFile);
                const code = await ffmpeg.exec(args);
                if (code !== 0) {
                    throw new Error(`FFmpeg exited with code ${code}. Try MP4 or WebM, or disable fast trim.`);
                }
            }

            const raw = await ffmpeg.readFile(outputFile);
            const bytes = raw instanceof Uint8Array ? new Uint8Array(raw) : new TextEncoder().encode(String(raw));
            const blob = new Blob([bytes], { type: activeSpec.mime });
            const nextName = `${stripExtension(file.name)}.${activeSpec.ext}`;

            if (outputUrl) URL.revokeObjectURL(outputUrl);
            const nextUrl = URL.createObjectURL(blob);
            setOutputUrl(nextUrl);
            setOutputName(nextName);
            setOutputSize(blob.size);
            setOutputExt(activeSpec.id);
            setProgress(100);
            setStatusNote("Done");

            pushHistory({
                id: `${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
                inputName: file.name,
                outputName: nextName,
                outputExt: activeSpec.id,
                inputSize: file.size,
                outputSize: blob.size,
                timestamp: Date.now(),
            });
            toast.success(`Converted to ${activeSpec.label}`);
        } catch (err) {
            const msg = err instanceof Error ? err.message : "Video conversion failed.";
            setError(msg);
            setStatusNote("");
            setProgress(0);
            toast.error(msg);
        } finally {
            if (ffmpeg) {
                ffmpeg.off("progress", onProgress);
                for (const tmp of [inputName, outputFile, paletteFile]) {
                    try {
                        await ffmpeg.deleteFile(tmp);
                    } catch {
                        // ignore
                    }
                }
            }
            setIsConverting(false);
        }
    };

    const handleDownloadOutput = () => {
        if (!outputUrl || !outputName) return;
        const link = document.createElement("a");
        link.href = outputUrl;
        link.download = outputName;
        link.click();
    };

    const deltaPct =
        file && outputSize > 0 ? Math.round(((outputSize - file.size) / file.size) * 100) : null;

    const navItems: { id: StudioView; label: string; icon: React.ComponentType<{ className?: string }>; count?: number }[] = [
        { id: "convert", label: "Convert", icon: Film },
        { id: "trim", label: "Trim & GIF", icon: Scissors },
        { id: "history", label: "History", icon: Clock, count: history.length || undefined },
        { id: "guide", label: "Formats", icon: BookOpen },
    ];

    return (
        <div className="space-y-4">
            <input
                ref={fileInputRef}
                type="file"
                accept="video/*,.mp4,.webm,.mov,.mkv,.avi,.m4v,.ogv"
                className="hidden"
                onChange={(e) => {
                    const picked = e.target.files?.[0];
                    if (picked) loadVideoFile(picked);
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
                            onClick={() => {
                                setStudioView(nav.id);
                                if (nav.id === "trim") setTargetFormat("gif");
                            }}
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

            {/* 3-Column Studio Shell */}
            <div className="grid grid-cols-1 gap-4 lg:grid-cols-12 items-start">
                {/* LEFT RAIL */}
                <aside className="hidden lg:flex lg:col-span-2 flex-col gap-4 sticky top-20">
                    <div className="rounded-3xl border-2 border-secondary bg-muted/20 p-3 space-y-4">
                        <div className="flex items-center gap-2.5 px-2 pt-1">
                            <div className="flex size-8 items-center justify-center rounded-xl bg-primary text-primary-foreground shrink-0">
                                <Film className="size-4" />
                            </div>
                            <div className="min-w-0">
                                <p className="truncate text-sm font-bold leading-tight">
                                    Video Studio
                                </p>
                                <p className="truncate font-mono text-[10px] text-muted-foreground">
                                    FFmpeg WASM
                                </p>
                            </div>
                        </div>

                        <nav className="space-y-1" aria-label="Video studio navigation">
                            {navItems.map((nav) => {
                                const Icon = nav.icon;
                                const isActive = studioView === nav.id;
                                return (
                                    <button
                                        key={nav.id}
                                        type="button"
                                        onClick={() => {
                                            setStudioView(nav.id);
                                            if (nav.id === "trim") setTargetFormat("gif");
                                        }}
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

                    <div className="rounded-3xl border-2 border-secondary bg-muted/20 p-4 space-y-3 text-center">
                        <div className="mx-auto flex size-10 items-center justify-center rounded-xl bg-secondary text-foreground">
                            {engineState === "loading" ? (
                                <Loader2 className="size-5 animate-spin text-primary" />
                            ) : engineState === "ready" ? (
                                <CheckCircle2 className="size-5 text-green-600 dark:text-green-400" />
                            ) : engineState === "error" ? (
                                <AlertCircle className="size-5 text-destructive" />
                            ) : (
                                <Film className="size-5 text-muted-foreground" />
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
                                {totalSavedBytes > 0 ? ` · ${formatBytes(totalSavedBytes)}` : ""}
                            </p>
                        </div>
                        <Button
                            type="button"
                            size="sm"
                            onClick={() => fileInputRef.current?.click()}
                            className="w-full rounded-xl border-2 border-primary bg-primary text-primary-foreground text-xs"
                        >
                            <Plus className="mr-1.5 size-3.5" />
                            {file ? "Replace Video" : "Load Video"}
                        </Button>
                    </div>
                </aside>

                {/* CENTER STAGE */}
                <div className="lg:col-span-7 space-y-4 min-w-0">
                    {(studioView === "convert" || studioView === "trim") && (
                        <div className="rounded-3xl border-2 border-secondary bg-muted/20 p-4 sm:p-6 space-y-5">
                            <div className="flex flex-wrap items-center justify-between gap-2">
                                <div className="space-y-0.5 min-w-0">
                                    <h2 className="truncate text-lg font-bold tracking-tight">
                                        {studioView === "trim"
                                            ? "Trim clip & export GIF"
                                            : `Convert video to ${activeSpec.label}`}
                                    </h2>
                                    {file && (
                                        <p className="truncate font-mono text-xs text-muted-foreground">
                                            {file.name} · {formatBytes(file.size)}
                                            {videoDims ? ` · ${videoDims.w}×${videoDims.h}` : ""}
                                        </p>
                                    )}
                                </div>

                                {file && (
                                    <div className="flex items-center gap-1.5 shrink-0">
                                        <Button
                                            type="button"
                                            variant="outline"
                                            size="sm"
                                            onClick={handleSnapshot}
                                            className="h-8 rounded-xl border-2 border-secondary bg-background text-xs"
                                        >
                                            <Camera className="mr-1.5 size-3.5" />
                                            Frame
                                        </Button>
                                        <Button
                                            type="button"
                                            variant="ghost"
                                            size="icon"
                                            onClick={clearVideo}
                                            aria-label="Remove video"
                                            className="size-8 rounded-xl text-muted-foreground hover:text-destructive"
                                        >
                                            <Trash2 className="size-4" />
                                        </Button>
                                    </div>
                                )}
                            </div>

                            {!file ? (
                                <div
                                    onDragOver={(e) => {
                                        e.preventDefault();
                                        setIsDragging(true);
                                    }}
                                    onDragLeave={() => setIsDragging(false)}
                                    onDrop={(e) => {
                                        e.preventDefault();
                                        setIsDragging(false);
                                        const picked = e.dataTransfer.files?.[0];
                                        if (picked) loadVideoFile(picked);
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
                                        "group rounded-2xl border-2 border-dashed px-6 py-14 sm:py-20 text-center transition-colors cursor-pointer",
                                        isDragging
                                            ? "border-primary bg-primary/5"
                                            : "border-secondary bg-card/50 hover:bg-card hover:border-secondary/80"
                                    )}
                                >
                                    <div className="mx-auto flex max-w-sm flex-col items-center gap-3">
                                        <div className="flex size-12 items-center justify-center rounded-xl bg-secondary text-primary transition-transform group-hover:scale-105">
                                            <Upload className="size-5" />
                                        </div>
                                        <p className="text-base font-semibold">
                                            Click or drag a video here
                                        </p>
                                        <p className="text-xs text-muted-foreground">
                                            Convert MP4, WebM, MOV, MKV, create sharp GIFs, trim clips, and extract MP3/WAV audio. Best for short clips under 2 minutes.
                                        </p>
                                    </div>
                                </div>
                            ) : (
                                <div className="space-y-4">
                                    {/* Live Video Player */}
                                    <div className="overflow-hidden rounded-2xl border-2 border-secondary bg-black flex items-center justify-center">
                                        <video
                                            ref={videoRef}
                                            src={previewUrl}
                                            controls
                                            playsInline
                                            onLoadedMetadata={(e) => {
                                                const v = e.currentTarget;
                                                const d = Number.isFinite(v.duration) ? v.duration : 0;
                                                setDuration(d);
                                                setTrimStart(0);
                                                setTrimEnd(d);
                                                if (v.videoWidth && v.videoHeight) {
                                                    setVideoDims({ w: v.videoWidth, h: v.videoHeight });
                                                }
                                            }}
                                            className="max-h-[340px] w-full object-contain"
                                        />
                                    </div>

                                    {/* Cut / Trim Timeline */}
                                    {duration > 0 && (
                                        <div className="rounded-2xl border-2 border-secondary bg-card/60 p-4 space-y-3">
                                            <div className="flex flex-wrap items-center justify-between gap-2">
                                                <div className="flex items-center gap-2">
                                                    <Scissors className="size-4 text-primary" />
                                                    <span className="text-xs font-bold uppercase tracking-wider text-muted-foreground">
                                                        Cut &amp; Trim
                                                    </span>
                                                </div>
                                                <span className="font-mono text-xs text-foreground">
                                                    {formatTime(trimStart)} → {formatTime(trimEnd)} ({clipLength.toFixed(1)}s)
                                                </span>
                                            </div>

                                            <Slider
                                                min={0}
                                                max={Number(duration.toFixed(1))}
                                                step={0.1}
                                                value={[trimStart, trimEnd]}
                                                onValueChange={([s, e]) => {
                                                    if (s === undefined || e === undefined) return;
                                                    setTrimStart(Math.min(s, Math.max(0, e - 0.2)));
                                                    setTrimEnd(Math.max(e, Math.min(duration, s + 0.2)));
                                                }}
                                            />

                                            <div className="flex flex-wrap items-center justify-between gap-2">
                                                <div className="flex items-center gap-2">
                                                    <Button
                                                        type="button"
                                                        variant="outline"
                                                        size="sm"
                                                        onClick={() => {
                                                            const t = videoRef.current?.currentTime ?? 0;
                                                            setTrimStart(Math.min(t, Math.max(0, trimEnd - 0.2)));
                                                        }}
                                                        className="h-7 rounded-lg border-2 border-secondary text-[11px]"
                                                    >
                                                        Set start
                                                    </Button>
                                                    <Button
                                                        type="button"
                                                        variant="outline"
                                                        size="sm"
                                                        onClick={() => {
                                                            const t = videoRef.current?.currentTime ?? duration;
                                                            setTrimEnd(Math.max(t, Math.min(duration, trimStart + 0.2)));
                                                        }}
                                                        className="h-7 rounded-lg border-2 border-secondary text-[11px]"
                                                    >
                                                        Set end
                                                    </Button>
                                                </div>
                                                {isTrimmed && (
                                                    <button
                                                        type="button"
                                                        onClick={() => {
                                                            setTrimStart(0);
                                                            setTrimEnd(duration);
                                                        }}
                                                        className="text-[11px] font-medium text-muted-foreground hover:text-foreground cursor-pointer"
                                                    >
                                                        Reset trim
                                                    </button>
                                                )}
                                            </div>
                                        </div>
                                    )}

                                    {/* Conversion Progress / Error */}
                                    {isConverting && (
                                        <div className="rounded-2xl border-2 border-secondary bg-card/60 p-4 space-y-2">
                                            <div className="flex items-center justify-between gap-2 text-xs">
                                                <span className="inline-flex items-center gap-1.5 font-medium">
                                                    <Loader2 className="size-3.5 animate-spin text-primary" />
                                                    {statusNote || "Processing..."}
                                                </span>
                                                <span className="font-mono text-muted-foreground">{progress}%</span>
                                            </div>
                                            <div className="h-2 w-full overflow-hidden rounded-full bg-secondary">
                                                <div
                                                    className="h-full bg-primary transition-all duration-200"
                                                    style={{ width: `${progress}%` }}
                                                />
                                            </div>
                                        </div>
                                    )}

                                    {error && (
                                        <div className="rounded-2xl border-2 border-destructive/50 bg-destructive/10 p-3 text-xs text-destructive">
                                            {error}
                                        </div>
                                    )}

                                    {/* Output Preview */}
                                    {outputUrl && (
                                        <div className="rounded-2xl border-2 border-primary/50 bg-card p-4 space-y-3">
                                            <div className="flex flex-wrap items-center justify-between gap-2">
                                                <div className="space-y-0.5 min-w-0">
                                                    <p className="inline-flex items-center gap-1.5 text-xs font-bold text-green-700 dark:text-green-400">
                                                        <CheckCircle2 className="size-3.5" />
                                                        Ready to download
                                                    </p>
                                                    <p className="truncate font-mono text-xs text-muted-foreground">
                                                        {outputName} · {formatBytes(outputSize)}
                                                        {deltaPct !== null ? ` (${deltaPct > 0 ? `+${deltaPct}%` : `${deltaPct}%`})` : ""}
                                                    </p>
                                                </div>
                                                <Button
                                                    type="button"
                                                    size="sm"
                                                    onClick={handleDownloadOutput}
                                                    className="rounded-xl border-2 border-primary bg-primary text-primary-foreground"
                                                >
                                                    <Download className="mr-1.5 size-3.5" />
                                                    Download {outputExt.toUpperCase()}
                                                </Button>
                                            </div>

                                            {outputExt === "gif" ? (
                                                <div className="flex justify-center overflow-hidden rounded-xl bg-muted/30 p-2">
                                                    <img src={outputUrl} alt={outputName} className="max-h-[300px] rounded-lg object-contain" />
                                                </div>
                                            ) : outputExt === "mp3" || outputExt === "wav" ? (
                                                <audio src={outputUrl} controls className="w-full" />
                                            ) : (
                                                <video src={outputUrl} controls playsInline className="max-h-[280px] w-full rounded-xl bg-black object-contain" />
                                            )}
                                        </div>
                                    )}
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
                                                            {formatBytes(entry.inputSize)} → {formatBytes(entry.outputSize)}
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
                                <p className="text-xs text-muted-foreground">Click any format to select it in the studio.</p>
                            </div>
                            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                                {FORMATS.map((fmt) => (
                                    <button
                                        key={fmt.id}
                                        type="button"
                                        onClick={() => {
                                            setTargetFormat(fmt.id);
                                            setStudioView("convert");
                                        }}
                                        className="rounded-2xl border-2 border-secondary bg-card/70 hover:bg-card p-4 text-left space-y-1.5 transition-colors cursor-pointer"
                                    >
                                        <div className="flex items-center justify-between gap-2">
                                            <span className="font-mono text-sm font-bold">{fmt.label}</span>
                                            <Badge variant="secondary" className="rounded-full text-[10px] capitalize">
                                                {fmt.kind}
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

                    {/* Recommended tools */}
                    <div className="rounded-3xl border-2 border-secondary bg-muted/20 p-4 sm:p-5 space-y-3">
                        <div className="flex items-center justify-between">
                            <h3 className="text-sm font-bold tracking-tight">Recommended tools</h3>
                            <PrefetchLink href="/tools" className="text-xs font-medium text-muted-foreground hover:text-foreground">
                                View all
                            </PrefetchLink>
                        </div>
                        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                            <PrefetchLink
                                href="/tools/image-converter"
                                className="group flex items-center gap-3 rounded-2xl border-2 border-secondary bg-card/60 hover:bg-card p-3.5 transition-colors"
                            >
                                <div className="flex size-10 shrink-0 items-center justify-center rounded-xl bg-secondary text-primary">
                                    <ImageIcon className="size-5" />
                                </div>
                                <div className="min-w-0">
                                    <p className="truncate text-sm font-bold group-hover:text-primary transition-colors">
                                        Image Converter
                                    </p>
                                    <p className="truncate text-xs text-muted-foreground">
                                        Batch 11 image formats locally
                                    </p>
                                </div>
                            </PrefetchLink>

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
                        </div>
                    </div>
                </div>

                {/* RIGHT RAIL: Settings & History */}
                <div className="lg:col-span-3 space-y-4 lg:sticky lg:top-20">
                    <div className="rounded-3xl border-2 border-secondary bg-muted/20 p-4 sm:p-5 space-y-4">
                        <div className="flex items-center justify-between gap-2">
                            <span className="text-xs font-bold uppercase tracking-wider text-muted-foreground">
                                Output Format
                            </span>
                            <Badge variant="secondary" className="rounded-full font-mono text-[10px]">
                                {activeSpec.label}
                            </Badge>
                        </div>

                        <div className="grid grid-cols-3 gap-1.5">
                            {FORMATS.map((fmt) => {
                                const isActive = targetFormat === fmt.id;
                                return (
                                    <button
                                        key={fmt.id}
                                        type="button"
                                        onClick={() => setTargetFormat(fmt.id)}
                                        className={cn(
                                            "rounded-xl border-2 py-2 text-center font-mono text-[11px] font-semibold transition-colors cursor-pointer",
                                            isActive
                                                ? "border-primary bg-primary text-primary-foreground"
                                                : "border-secondary bg-background text-muted-foreground hover:bg-card hover:text-foreground"
                                        )}
                                    >
                                        {fmt.label}
                                    </button>
                                );
                            })}
                        </div>

                        <div className="space-y-3 border-t border-border/60 pt-3">
                            {activeSpec.kind === "gif" && (
                                <>
                                    <div className="space-y-1.5">
                                        <Label className="text-xs font-semibold">Frame Rate (FPS)</Label>
                                        <div className="grid grid-cols-4 gap-1.5">
                                            {([8, 12, 15, 24] as const).map((fps) => (
                                                <button
                                                    key={fps}
                                                    type="button"
                                                    onClick={() => setGifFps(fps)}
                                                    className={cn(
                                                        "rounded-lg border-2 py-1 font-mono text-[11px] font-semibold cursor-pointer",
                                                        gifFps === fps
                                                            ? "border-primary bg-primary text-primary-foreground"
                                                            : "border-secondary bg-background hover:bg-card"
                                                    )}
                                                >
                                                    {fps}
                                                </button>
                                            ))}
                                        </div>
                                    </div>

                                    <div className="space-y-1.5">
                                        <Label className="text-xs font-semibold">GIF Width (px)</Label>
                                        <div className="grid grid-cols-4 gap-1.5">
                                            {([320, 480, 640, 720] as const).map((w) => (
                                                <button
                                                    key={w}
                                                    type="button"
                                                    onClick={() => setGifWidth(w)}
                                                    className={cn(
                                                        "rounded-lg border-2 py-1 font-mono text-[11px] font-semibold cursor-pointer",
                                                        gifWidth === w
                                                            ? "border-primary bg-primary text-primary-foreground"
                                                            : "border-secondary bg-background hover:bg-card"
                                                    )}
                                                >
                                                    {w}
                                                </button>
                                            ))}
                                        </div>
                                    </div>
                                </>
                            )}

                            {activeSpec.kind === "video" && (
                                <>
                                    <div className="space-y-2">
                                        <div className="flex items-center justify-between">
                                            <Label htmlFor="vid-quality" className="text-xs font-semibold">
                                                Quality
                                            </Label>
                                            <span className="font-mono text-xs text-muted-foreground">
                                                {quality}%
                                            </span>
                                        </div>
                                        <Slider
                                            id="vid-quality"
                                            min={20}
                                            max={100}
                                            step={5}
                                            value={[quality]}
                                            disabled={fastCopy && canStreamCopy}
                                            onValueChange={(v) => setQuality(v[0] ?? 75)}
                                        />
                                    </div>

                                    <div className="space-y-1.5">
                                        <Label className="text-xs font-semibold">Resolution</Label>
                                        <div className="grid grid-cols-4 gap-1.5">
                                            {(
                                                [
                                                    { id: "original", label: "Orig" },
                                                    { id: "1080", label: "1080p" },
                                                    { id: "720", label: "720p" },
                                                    { id: "480", label: "480p" },
                                                ] as const
                                            ).map((res) => (
                                                <button
                                                    key={res.id}
                                                    type="button"
                                                    onClick={() => setResolution(res.id)}
                                                    className={cn(
                                                        "rounded-lg border-2 py-1 font-mono text-[10px] font-semibold cursor-pointer",
                                                        resolution === res.id
                                                            ? "border-primary bg-primary text-primary-foreground"
                                                            : "border-secondary bg-background hover:bg-card"
                                                    )}
                                                >
                                                    {res.label}
                                                </button>
                                            ))}
                                        </div>
                                    </div>
                                </>
                            )}

                            {activeSpec.kind !== "audio" && (
                                <div className="space-y-1.5">
                                    <Label className="text-xs font-semibold">Speed</Label>
                                    <div className="grid grid-cols-4 gap-1.5">
                                        {([0.5, 1, 1.5, 2] as const).map((spd) => (
                                            <button
                                                key={spd}
                                                type="button"
                                                onClick={() => setSpeed(spd)}
                                                className={cn(
                                                    "rounded-lg border-2 py-1 font-mono text-[11px] font-semibold cursor-pointer",
                                                    speed === spd
                                                        ? "border-primary bg-primary text-primary-foreground"
                                                        : "border-secondary bg-background hover:bg-card"
                                                )}
                                            >
                                                {spd}x
                                            </button>
                                        ))}
                                    </div>
                                </div>
                            )}

                            {activeSpec.kind === "video" && (
                                <div className="flex flex-wrap gap-2 pt-1">
                                    <button
                                        type="button"
                                        onClick={() => setMuteAudio((m) => !m)}
                                        className={cn(
                                            "inline-flex flex-1 items-center justify-center gap-1.5 rounded-xl border-2 px-2.5 py-1.5 text-xs font-medium cursor-pointer",
                                            muteAudio
                                                ? "border-primary bg-primary text-primary-foreground"
                                                : "border-secondary bg-background text-muted-foreground hover:bg-card"
                                        )}
                                    >
                                        {muteAudio ? <VolumeX className="size-3.5" /> : <Volume2 className="size-3.5" />}
                                        {muteAudio ? "Muted" : "Audio on"}
                                    </button>
                                    {canStreamCopy && (
                                        <button
                                            type="button"
                                            onClick={() => setFastCopy((f) => !f)}
                                            className={cn(
                                                "inline-flex flex-1 items-center justify-center rounded-xl border-2 px-2.5 py-1.5 text-xs font-medium cursor-pointer",
                                                fastCopy
                                                    ? "border-primary bg-primary text-primary-foreground"
                                                    : "border-secondary bg-background text-muted-foreground hover:bg-card"
                                            )}
                                        >
                                            Fast trim
                                        </button>
                                    )}
                                </div>
                            )}

                            {activeSpec.kind === "audio" && (
                                <p className="text-xs text-muted-foreground">
                                    {activeSpec.id === "mp3"
                                        ? "Extracts audio track at 192 kbps stereo MP3."
                                        : "Extracts uncompressed PCM WAV audio."}
                                </p>
                            )}

                            <Button
                                type="button"
                                size="lg"
                                onClick={handleConvert}
                                disabled={!file || isConverting}
                                className="w-full rounded-xl border-2 border-primary bg-primary text-primary-foreground"
                            >
                                {isConverting ? (
                                    <>
                                        <Loader2 className="mr-2 size-4 animate-spin" />
                                        Processing...
                                    </>
                                ) : (
                                    <>
                                        Convert to {activeSpec.label}
                                        <ArrowRight className="ml-2 size-4" />
                                    </>
                                )}
                            </Button>
                        </div>
                    </div>

                    {/* History Card */}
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
                                Converted videos show up here.
                            </p>
                        ) : (
                            <div className="space-y-2">
                                {history.slice(0, 4).map((entry) => (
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
        </div>
    );
}

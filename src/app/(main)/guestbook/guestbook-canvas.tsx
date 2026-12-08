"use client";

import React, { useRef, useState, useCallback, useEffect } from "react";
import Image from "next/image";
import { GuestbookForm } from "./guestbook-form";
import { Button } from "@/components/ui/button";
import {
    Dialog,
    DialogContent,
    DialogDescription,
    DialogHeader,
    DialogTitle,
} from "@/components/ui/dialog";
import { Minus, Plus, RotateCcw, Move, MessageSquareQuote } from "lucide-react";

export interface GuestbookEntryItem {
    id: string;
    name: string;
    message: string;
    imageUrl: string | null;
    createdAt: string;
}

function formatEntryDate(iso: string) {
    return new Date(iso).toLocaleDateString("en-US", {
        month: "short",
        day: "numeric",
        year: "numeric",
    });
}

function getInitials(name: string) {
    return (
        name
            .trim()
            .split(/\s+/)
            .slice(0, 2)
            .map((part) => part[0]?.toUpperCase() ?? "")
            .join("") || "?"
    );
}

function getCardPosition(index: number, id: string) {
    const cols = 4;
    const col = index % cols;
    const row = Math.floor(index / cols);

    const cellW = 340;
    const cellH = 290;

    const hash = id.split("").reduce((acc, ch) => acc + ch.charCodeAt(0), 0);
    const jitterX = (hash % 36) - 18;
    const jitterY = ((hash * 7) % 36) - 18 + (col % 2 === 1 ? 48 : 0);

    const offsetX = (col - 1.5) * cellW + jitterX;
    const offsetY = (row - 0.5) * cellH + jitterY;

    return { x: offsetX, y: offsetY };
}

export function GuestbookCanvas({ entries }: { entries: GuestbookEntryItem[] }) {
    const containerRef = useRef<HTMLDivElement>(null);
    const [offset, setOffset] = useState({ x: 0, y: 0 });
    const [zoom, setZoom] = useState(1);
    const [isPanning, setIsPanning] = useState(false);
    const [selectedEntry, setSelectedEntry] = useState<GuestbookEntryItem | null>(null);
    const [activeCardId, setActiveCardId] = useState<string | null>(null);
    const [draggingCardId, setDraggingCardId] = useState<string | null>(null);

    const [cardPositions, setCardPositions] = useState<Record<string, { x: number; y: number }>>(() => {
        const initial: Record<string, { x: number; y: number }> = {};
        entries.forEach((entry, idx) => {
            initial[entry.id] = getCardPosition(idx, entry.id);
        });
        return initial;
    });

    // Preserve dragged positions while adding any newly created entries
    useEffect(() => {
        setCardPositions((prev) => {
            let changed = false;
            const next = { ...prev };
            entries.forEach((entry, idx) => {
                if (!next[entry.id]) {
                    next[entry.id] = getCardPosition(idx, entry.id);
                    changed = true;
                }
            });
            return changed ? next : prev;
        });
    }, [entries]);

    const panStartRef = useRef<{ x: number; y: number; originX: number; originY: number } | null>(null);
    const cardDragRef = useRef<{
        id: string;
        startX: number;
        startY: number;
        originX: number;
        originY: number;
        moved: number;
    } | null>(null);

    const handleCanvasPointerDown = useCallback(
        (e: React.PointerEvent<HTMLDivElement>) => {
            if ((e.target as HTMLElement).closest("button, a, input, textarea, [role='dialog'], article[data-card]")) {
                return;
            }
            e.currentTarget.setPointerCapture(e.pointerId);
            setIsPanning(true);
            panStartRef.current = {
                x: e.clientX,
                y: e.clientY,
                originX: offset.x,
                originY: offset.y,
            };
        },
        [offset]
    );

    const handleCanvasPointerMove = useCallback((e: React.PointerEvent<HTMLDivElement>) => {
        if (!panStartRef.current) return;
        const dx = e.clientX - panStartRef.current.x;
        const dy = e.clientY - panStartRef.current.y;
        setOffset({
            x: panStartRef.current.originX + dx,
            y: panStartRef.current.originY + dy,
        });
    }, []);

    const handleCanvasPointerUp = useCallback((e: React.PointerEvent<HTMLDivElement>) => {
        if (panStartRef.current) {
            try {
                e.currentTarget.releasePointerCapture(e.pointerId);
            } catch {
                // ignore
            }
        }
        panStartRef.current = null;
        setIsPanning(false);
    }, []);

    const handleCardPointerDown = useCallback(
        (e: React.PointerEvent<HTMLElement>, entryId: string, fallbackPos: { x: number; y: number }) => {
            e.stopPropagation();
            e.currentTarget.setPointerCapture(e.pointerId);
            const currentPos = cardPositions[entryId] ?? fallbackPos;
            setActiveCardId(entryId);
            setDraggingCardId(entryId);
            cardDragRef.current = {
                id: entryId,
                startX: e.clientX,
                startY: e.clientY,
                originX: currentPos.x,
                originY: currentPos.y,
                moved: 0,
            };
        },
        [cardPositions]
    );

    const handleCardPointerMove = useCallback(
        (e: React.PointerEvent<HTMLElement>) => {
            const drag = cardDragRef.current;
            if (!drag) return;
            const dx = e.clientX - drag.startX;
            const dy = e.clientY - drag.startY;
            drag.moved = Math.max(drag.moved, Math.hypot(dx, dy));

            setCardPositions((prev) => ({
                ...prev,
                [drag.id]: {
                    x: drag.originX + dx / zoom,
                    y: drag.originY + dy / zoom,
                },
            }));
        },
        [zoom]
    );

    const handleCardPointerUp = useCallback((e: React.PointerEvent<HTMLElement>, entry: GuestbookEntryItem) => {
        const drag = cardDragRef.current;
        if (!drag || drag.id !== entry.id) return;

        try {
            e.currentTarget.releasePointerCapture(e.pointerId);
        } catch {
            // ignore
        }

        const wasClick = drag.moved < 6;
        cardDragRef.current = null;
        setDraggingCardId(null);

        if (wasClick) {
            setSelectedEntry(entry);
        }
    }, []);

    const handleWheel = useCallback((e: React.WheelEvent<HTMLDivElement>) => {
        if (e.ctrlKey || e.metaKey) {
            e.preventDefault();
            setZoom((z) => Math.min(1.6, Math.max(0.45, +(z - e.deltaY * 0.0015).toFixed(2))));
        } else {
            setOffset((prev) => ({
                x: prev.x - e.deltaX,
                y: prev.y - e.deltaY,
            }));
        }
    }, []);

    const resetView = () => {
        setOffset({ x: 0, y: 0 });
        setZoom(1);
    };

    const dotStep = 28 * zoom;

    return (
        <div
            ref={containerRef}
            onPointerDown={handleCanvasPointerDown}
            onPointerMove={handleCanvasPointerMove}
            onPointerUp={handleCanvasPointerUp}
            onPointerCancel={handleCanvasPointerUp}
            onWheel={handleWheel}
            className={`relative w-full h-[calc(100dvh-var(--header-height))] overflow-hidden bg-background select-none touch-none ${
                isPanning ? "cursor-grabbing" : "cursor-grab"
            }`}
        >
            {/* Subtle Infinite Dot Grid synchronized with pan & zoom */}
            <div
                aria-hidden="true"
                className="pointer-events-none absolute inset-0 opacity-40 dark:opacity-30"
                style={{
                    backgroundImage: `radial-gradient(circle, var(--border) 1.25px, transparent 1.25px)`,
                    backgroundSize: `${dotStep}px ${dotStep}px`,
                    backgroundPosition: `calc(50% + ${offset.x}px) calc(50% + ${offset.y}px)`,
                }}
            />

            {/* Top Floating HUD */}
            <div className="pointer-events-none absolute inset-x-0 top-0 z-20 p-4 md:p-6">
                <div className="3xl:fixed:container max-w-8xl mx-auto flex flex-wrap items-center justify-between gap-3">
                    <div className="pointer-events-auto inline-flex items-center gap-3 rounded-full border-2 border-secondary bg-card/85 backdrop-blur-md px-4 py-2 shadow-sm">
                        <span className="size-2 rounded-full bg-emerald-500" />
                        <h1 className="text-sm font-bold tracking-tight">Guestbook</h1>
                        <span className="text-muted-foreground text-xs font-mono">·</span>
                        <span className="text-xs font-mono text-muted-foreground">
                            {entries.length} {entries.length === 1 ? "note" : "notes"}
                        </span>
                        <span className="hidden sm:inline-flex items-center gap-1 text-xs text-muted-foreground pl-2 border-l border-border">
                            <Move className="size-3" /> Drag canvas or cards · Click to open
                        </span>
                    </div>

                    <div className="pointer-events-auto">
                        <GuestbookForm />
                    </div>
                </div>
            </div>

            {/* Canvas World Origin at Center */}
            <div
                className="absolute left-1/2 top-1/2 will-change-transform"
                style={{
                    transform: `translate3d(${offset.x}px, ${offset.y}px, 0) scale(${zoom})`,
                    transformOrigin: "0 0",
                }}
            >
                {entries.length === 0 ? (
                    <div className="w-80 -translate-x-1/2 -translate-y-1/2 rounded-3xl border-2 border-secondary bg-muted/20 hover:bg-card transition-colors p-8 text-center space-y-3 shadow-sm">
                        <div className="size-11 rounded-xl border-2 border-secondary bg-background mx-auto flex items-center justify-center text-muted-foreground">
                            <MessageSquareQuote className="size-5" />
                        </div>
                        <h2 className="text-lg font-bold">No notes yet</h2>
                        <p className="text-xs text-muted-foreground">
                            Click &ldquo;Write a Note&rdquo; to pin the first card onto this canvas.
                        </p>
                    </div>
                ) : (
                    entries.map((entry, idx) => {
                        const fallbackPos = getCardPosition(idx, entry.id);
                        const pos = cardPositions[entry.id] ?? fallbackPos;
                        const isCardDragging = draggingCardId === entry.id;
                        const isOnTop = activeCardId === entry.id;

                        return (
                            <article
                                key={entry.id}
                                data-card={entry.id}
                                onPointerDown={(e) => handleCardPointerDown(e, entry.id, fallbackPos)}
                                onPointerMove={handleCardPointerMove}
                                onPointerUp={(e) => handleCardPointerUp(e, entry)}
                                onPointerCancel={(e) => handleCardPointerUp(e, entry)}
                                style={{
                                    transform: `translate3d(${pos.x - 144}px, ${pos.y - 100}px, 0)`,
                                    zIndex: isOnTop ? 10 : 1,
                                }}
                                className={`absolute top-0 left-0 w-72 group rounded-3xl border-2 border-secondary bg-muted/20 hover:bg-card backdrop-blur-sm p-5 flex flex-col gap-4 shadow-md transition-colors ${
                                    isCardDragging ? "cursor-grabbing shadow-xl bg-card" : "cursor-grab"
                                }`}
                            >
                                {/* Author & Date */}
                                <div className="flex items-center gap-3 min-w-0">
                                    <div className="size-9 rounded-xl border-2 border-secondary bg-background flex items-center justify-center font-mono text-xs font-bold text-foreground shrink-0">
                                        {getInitials(entry.name)}
                                    </div>
                                    <div className="min-w-0">
                                        <h2 className="text-sm font-bold text-foreground truncate">
                                            {entry.name}
                                        </h2>
                                        <p className="text-[11px] font-mono text-muted-foreground uppercase tracking-wider">
                                            {formatEntryDate(entry.createdAt)}
                                        </p>
                                    </div>
                                </div>

                                {/* Optional Image */}
                                {entry.imageUrl && (
                                    <div className="relative aspect-video w-full overflow-hidden rounded-xl bg-muted">
                                        <Image
                                            src={entry.imageUrl}
                                            alt={`Upload by ${entry.name}`}
                                            fill
                                            unoptimized
                                            draggable={false}
                                            className="object-cover pointer-events-none transition-transform duration-500 group-hover:scale-105"
                                            sizes="288px"
                                        />
                                    </div>
                                )}

                                {/* Message */}
                                <p className="text-sm leading-relaxed text-muted-foreground group-hover:text-foreground transition-colors break-words">
                                    &ldquo;{entry.message}&rdquo;
                                </p>
                            </article>
                        );
                    })
                )}
            </div>

            {/* Bottom-Right Zoom & Reset Controls */}
            <div className="pointer-events-auto absolute bottom-5 right-5 z-20 inline-flex items-center gap-1 rounded-full border-2 border-secondary bg-card/90 backdrop-blur-md p-1 shadow-sm">
                <Button
                    type="button"
                    size="icon"
                    variant="ghost"
                    aria-label="Zoom out"
                    className="size-8 rounded-full"
                    onClick={() => setZoom((z) => Math.max(0.45, +(z - 0.15).toFixed(2)))}
                >
                    <Minus className="size-3.5" />
                </Button>
                <span className="px-2 text-xs font-mono text-muted-foreground min-w-12 text-center">
                    {Math.round(zoom * 100)}%
                </span>
                <Button
                    type="button"
                    size="icon"
                    variant="ghost"
                    aria-label="Zoom in"
                    className="size-8 rounded-full"
                    onClick={() => setZoom((z) => Math.min(1.6, +(z + 0.15).toFixed(2)))}
                >
                    <Plus className="size-3.5" />
                </Button>
                <div className="h-4 w-px bg-border mx-0.5" />
                <Button
                    type="button"
                    size="icon"
                    variant="ghost"
                    aria-label="Reset canvas view"
                    className="size-8 rounded-full"
                    onClick={resetView}
                >
                    <RotateCcw className="size-3.5" />
                </Button>
            </div>

            {/* Note Detail Modal */}
            <Dialog open={Boolean(selectedEntry)} onOpenChange={(open) => !open && setSelectedEntry(null)}>
                <DialogContent className="w-full max-w-[480px]! rounded-3xl border-2 border-secondary bg-card">
                    {selectedEntry && (
                        <>
                            <DialogHeader>
                                <div className="flex items-center gap-3">
                                    <div className="size-10 rounded-xl border-2 border-secondary bg-background flex items-center justify-center font-mono text-xs font-bold text-foreground shrink-0">
                                        {getInitials(selectedEntry.name)}
                                    </div>
                                    <div className="text-left min-w-0">
                                        <DialogTitle className="truncate">{selectedEntry.name}</DialogTitle>
                                        <DialogDescription className="font-mono text-xs uppercase tracking-wider">
                                            {formatEntryDate(selectedEntry.createdAt)}
                                        </DialogDescription>
                                    </div>
                                </div>
                            </DialogHeader>

                            <div className="space-y-4 pt-2">
                                {selectedEntry.imageUrl && (
                                    <div className="relative aspect-video w-full overflow-hidden rounded-2xl border-2 border-secondary bg-muted">
                                        <Image
                                            src={selectedEntry.imageUrl}
                                            alt={`Upload by ${selectedEntry.name}`}
                                            fill
                                            unoptimized
                                            className="object-contain bg-muted/40"
                                            sizes="440px"
                                        />
                                    </div>
                                )}

                                <p className="text-base leading-relaxed text-foreground break-words">
                                    &ldquo;{selectedEntry.message}&rdquo;
                                </p>
                            </div>
                        </>
                    )}
                </DialogContent>
            </Dialog>
        </div>
    );
}

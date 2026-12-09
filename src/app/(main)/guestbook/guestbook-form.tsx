"use client";

import { useState, useRef } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import {
    Dialog,
    DialogContent,
    DialogDescription,
    DialogTitle,
    DialogTrigger,
} from "@/components/ui/dialog";
import { Label } from "@/components/ui/label";
import { useUploadThing } from "@/lib/uploadthing";
import { createGuestbookEntry } from "./actions";
import { toast } from "sonner";
import {
    Loader2,
    X,
    Image as ImageIcon,
    PenLine,
    UploadCloud,
    Layers,
    MessageSquare,
} from "lucide-react";
import Image from "next/image";

export function GuestbookForm() {
    const [open, setOpen] = useState(false);
    const [imageUrl, setImageUrl] = useState<string>("");
    const [isSubmitting, setIsSubmitting] = useState(false);
    const [isDraggingFile, setIsDraggingFile] = useState(false);
    const formRef = useRef<HTMLFormElement>(null);
    const fileInputRef = useRef<HTMLInputElement>(null);

    const { startUpload, isUploading } = useUploadThing("imageUploader", {
        onClientUploadComplete: (res) => {
            if (res && res[0]) {
                const uploadedUrl = res[0].ufsUrl ?? res[0].url;
                setImageUrl(uploadedUrl);
                toast.success("Image attached");
            }
        },
        onUploadError: (error: Error) => {
            toast.error(`Upload failed: ${error.message}`);
        },
    });

    async function handleFiles(files: FileList | null) {
        if (!files || files.length === 0) return;
        const file = files[0];
        if (!file.type.startsWith("image/")) {
            toast.error("Please select an image file");
            return;
        }
        await startUpload([file]);
    }

    async function onSubmit(event: React.FormEvent<HTMLFormElement>) {
        event.preventDefault();
        if (isUploading) return;
        setIsSubmitting(true);

        const formData = new FormData(event.currentTarget);

        if (imageUrl) {
            formData.set("imageUrl", imageUrl);
        } else {
            formData.delete("imageUrl");
        }

        const result = await createGuestbookEntry(formData);

        if (result?.error) {
            toast.error(result.error);
        } else {
            toast.success("Note posted!");
            setOpen(false);
            setImageUrl("");
            formRef.current?.reset();
        }

        setIsSubmitting(false);
    }

    return (
        <Dialog open={open} onOpenChange={setOpen}>
            <DialogTrigger asChild>
                <Button
                    size="lg"
                    className="h-11 px-6 rounded-full border-2 border-primary bg-primary text-primary-foreground font-semibold shadow-sm transition-transform hover:scale-[1.02]"
                >
                    <PenLine className="mr-2 size-4" />
                    Write a Note
                </Button>
            </DialogTrigger>
            <DialogContent className="w-full max-w-[calc(100%-2rem)] md:max-w-3xl! p-0 overflow-hidden bg-transparent border-none shadow-none max-h-[90vh] overflow-y-auto no-scrollbar">
                <DialogTitle className="sr-only">Leave a Note</DialogTitle>
                <DialogDescription className="sr-only">
                    Sign the guestbook with your name, a message, and an optional image.
                </DialogDescription>

                <div className="w-full bg-card border-2 border-secondary text-card-foreground shadow-2xl rounded-3xl overflow-hidden backdrop-blur-xl">
                    <div className="grid grid-cols-1 md:grid-cols-12 divide-y md:divide-y-0 md:divide-x divide-border">
                        {/* Left Side: Cal.com-style Info Sidebar */}
                        <div className="col-span-1 md:col-span-5 p-6 md:p-8 flex flex-col justify-between bg-muted/15">
                            <div className="space-y-6">
                                <div className="flex items-center space-x-3">
                                    <div className="relative size-11 rounded-full overflow-hidden border-2 border-secondary bg-muted flex items-center justify-center shrink-0">
                                        <PenLine className="size-5 text-foreground" />
                                    </div>
                                    <div>
                                        <p className="text-sm font-semibold text-foreground">Nahean Fardous</p>
                                        <p className="text-xs text-muted-foreground">Portfolio Guestbook</p>
                                    </div>
                                </div>

                                <div className="space-y-3">
                                    <h2 className="text-2xl font-bold text-foreground tracking-tight">
                                        Leave a Note
                                    </h2>
                                    <p className="text-sm text-muted-foreground leading-relaxed">
                                        Pin a message, feedback, or snapshot onto the infinite canvas for everyone to explore.
                                    </p>
                                </div>

                                <div className="space-y-3 pt-2">
                                    <div className="flex items-center space-x-2.5 text-sm text-muted-foreground">
                                        <Layers className="size-4 text-primary shrink-0" />
                                        <span className="font-medium text-foreground">Pinned to Infinite Canvas</span>
                                    </div>
                                    <div className="flex items-center space-x-2.5 text-sm text-muted-foreground">
                                        <MessageSquare className="size-4 text-primary shrink-0" />
                                        <span className="font-medium text-foreground">Up to 200 characters</span>
                                    </div>
                                    <div className="flex items-center space-x-2.5 text-sm text-muted-foreground">
                                        <ImageIcon className="size-4 text-primary shrink-0" />
                                        <span className="font-medium text-foreground">Optional image (max 4MB)</span>
                                    </div>
                                </div>
                            </div>

                            <div className="pt-6 border-t border-border mt-6 hidden md:block">
                                <p className="text-[11px] font-mono uppercase tracking-wider text-muted-foreground">
                                    Public Board · Instant Publish
                                </p>
                            </div>
                        </div>

                        {/* Right Side: Form Panel */}
                        <div className="col-span-1 md:col-span-7 p-6 md:p-8">
                            <p className="text-xs font-mono font-semibold uppercase tracking-wider text-muted-foreground mb-5">
                                Your Note Details
                            </p>

                            <form ref={formRef} onSubmit={onSubmit} className="grid gap-4">
                                <div className="grid gap-2">
                                    <Label htmlFor="name">Name</Label>
                                    <Input
                                        id="name"
                                        name="name"
                                        placeholder="Your name"
                                        required
                                        disabled={isSubmitting}
                                        className="h-11 rounded-xl border-2 border-secondary bg-muted/20"
                                    />
                                </div>

                                <div className="grid gap-2">
                                    <Label htmlFor="message">Message</Label>
                                    <Textarea
                                        id="message"
                                        name="message"
                                        placeholder="Say something nice..."
                                        required
                                        maxLength={200}
                                        rows={3}
                                        disabled={isSubmitting}
                                        className="rounded-xl border-2 border-secondary bg-muted/20 resize-none"
                                    />
                                </div>

                                <div className="grid gap-2">
                                    <Label>Attachment (Optional)</Label>
                                    {imageUrl ? (
                                        <div className="relative aspect-video w-full overflow-hidden rounded-2xl border-2 border-secondary bg-muted group">
                                            <Image
                                                src={imageUrl}
                                                alt="Upload preview"
                                                fill
                                                unoptimized
                                                className="object-cover transition-opacity group-hover:opacity-90"
                                            />
                                            <button
                                                type="button"
                                                aria-label="Remove uploaded image"
                                                onClick={() => setImageUrl("")}
                                                className="absolute right-2 top-2 rounded-full bg-black/70 p-1.5 text-white hover:bg-destructive transition-colors"
                                            >
                                                <X className="size-4" />
                                            </button>
                                        </div>
                                    ) : (
                                        <div
                                            role="button"
                                            tabIndex={0}
                                            onClick={() => !isUploading && fileInputRef.current?.click()}
                                            onKeyDown={(e) => {
                                                if ((e.key === "Enter" || e.key === " ") && !isUploading) {
                                                    e.preventDefault();
                                                    fileInputRef.current?.click();
                                                }
                                            }}
                                            onDragOver={(e) => {
                                                e.preventDefault();
                                                setIsDraggingFile(true);
                                            }}
                                            onDragLeave={() => setIsDraggingFile(false)}
                                            onDrop={(e) => {
                                                e.preventDefault();
                                                setIsDraggingFile(false);
                                                void handleFiles(e.dataTransfer.files);
                                            }}
                                            className={`flex flex-col items-center justify-center gap-1.5 h-28 border-2 border-dashed rounded-2xl p-4 cursor-pointer transition-colors ${
                                                isDraggingFile
                                                    ? "border-primary bg-primary/10"
                                                    : "border-secondary bg-muted/20 hover:bg-muted/40"
                                            }`}
                                        >
                                            <input
                                                ref={fileInputRef}
                                                type="file"
                                                accept="image/*"
                                                className="hidden"
                                                disabled={isUploading || isSubmitting}
                                                onChange={(e) => void handleFiles(e.target.files)}
                                            />
                                            {isUploading ? (
                                                <>
                                                    <Loader2 className="size-5 animate-spin text-primary" />
                                                    <span className="text-xs font-medium text-muted-foreground">
                                                        Uploading image...
                                                    </span>
                                                </>
                                            ) : (
                                                <>
                                                    <UploadCloud className="size-5 text-muted-foreground" />
                                                    <span className="text-xs font-medium text-foreground">
                                                        Click to choose an image or drag &amp; drop
                                                    </span>
                                                    <span className="text-[11px] text-muted-foreground">
                                                        PNG, JPG, WebP up to 4MB
                                                    </span>
                                                </>
                                            )}
                                        </div>
                                    )}
                                </div>

                                <div className="pt-2">
                                    <Button
                                        type="submit"
                                        disabled={isSubmitting || isUploading}
                                        className="w-full h-11 rounded-full border-2 border-primary bg-primary text-primary-foreground font-semibold"
                                    >
                                        {isSubmitting ? (
                                            <>
                                                <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                                                Posting...
                                            </>
                                        ) : isUploading ? (
                                            <>
                                                <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                                                Waiting for upload...
                                            </>
                                        ) : (
                                            "Post Note"
                                        )}
                                    </Button>
                                </div>
                            </form>
                        </div>
                    </div>
                </div>
            </DialogContent>
        </Dialog>
    );
}

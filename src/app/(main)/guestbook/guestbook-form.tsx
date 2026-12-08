"use client";

import { useState, useRef } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import {
    Dialog,
    DialogContent,
    DialogDescription,
    DialogHeader,
    DialogTitle,
    DialogTrigger,
} from "@/components/ui/dialog";
import { Label } from "@/components/ui/label";
import { useUploadThing } from "@/lib/uploadthing";
import { createGuestbookEntry } from "./actions";
import { toast } from "sonner";
import { Loader2, X, Image as ImageIcon, PenLine, UploadCloud } from "lucide-react";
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
            <DialogContent className="w-full max-w-[440px]! rounded-3xl border-2 border-secondary bg-card">
                <DialogHeader>
                    <DialogTitle>Leave a Note</DialogTitle>
                    <DialogDescription>
                        Sign the guestbook with your name, a message, and an optional image.
                    </DialogDescription>
                </DialogHeader>

                <form ref={formRef} onSubmit={onSubmit} className="grid gap-4 pt-2">
                    <div className="grid gap-2">
                        <Label htmlFor="name">Name</Label>
                        <Input
                            id="name"
                            name="name"
                            placeholder="Your name"
                            required
                            disabled={isSubmitting}
                            className="rounded-xl border-2 border-secondary bg-muted/20"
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
                            disabled={isSubmitting}
                            className="rounded-xl border-2 border-secondary bg-muted/20 resize-none"
                        />
                    </div>

                    <div className="grid gap-2">
                        <Label>Add an Image (Optional)</Label>
                        {imageUrl ? (
                            <div className="relative aspect-video w-full overflow-hidden rounded-xl border-2 border-secondary bg-muted group">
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
                                className={`flex flex-col items-center justify-center gap-2 h-32 border-2 border-dashed rounded-2xl p-4 cursor-pointer transition-colors ${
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
                                        <Loader2 className="size-6 animate-spin text-primary" />
                                        <span className="text-xs font-medium text-muted-foreground">
                                            Uploading image...
                                        </span>
                                    </>
                                ) : (
                                    <>
                                        <UploadCloud className="size-6 text-muted-foreground" />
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
                </form>
            </DialogContent>
        </Dialog>
    );
}

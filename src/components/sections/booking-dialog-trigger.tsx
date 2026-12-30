"use client";

import dynamic from "next/dynamic";
import { Dialog, DialogContent, DialogDescription, DialogTitle, DialogTrigger } from "@/components/ui/dialog";

const BookingCalendar = dynamic(
    () => import("@/components/booking-calendar").then((m) => m.BookingCalendar),
    { ssr: false }
);

export function BookingDialogTrigger({ children }: { children: React.ReactNode }) {
    return (
        <Dialog>
            <DialogTrigger asChild>
                {children}
            </DialogTrigger>
            <DialogContent className="w-full max-w-[calc(100%-2rem)] md:max-w-[920px]! p-0 overflow-hidden bg-transparent border-none shadow-none max-h-[90vh] overflow-y-auto no-scrollbar">
                <DialogTitle className="sr-only">Book a Call</DialogTitle>
                <DialogDescription className="sr-only">Schedule a 30-minute call using the calendar.</DialogDescription>
                <BookingCalendar embedded />
            </DialogContent>
        </Dialog>
    );
}

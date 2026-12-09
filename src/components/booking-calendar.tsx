"use client";

import * as React from "react";
import Image from "next/image";
import {
  format,
  addMonths,
  subMonths,
  startOfMonth,
  endOfMonth,
  startOfWeek,
  endOfWeek,
  eachDayOfInterval,
  isBefore,
  isSameDay,
  isSameMonth,
  isToday,
  startOfDay,
} from "date-fns";
import {
  Calendar as CalendarIcon,
  Clock,
  Video,
  Globe,
  ChevronLeft,
  ChevronRight,
  CheckCircle2,
  ArrowLeft,
} from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";
import { getBookedSlots, createBooking } from "@/app/actions/booking";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { toast } from "sonner";
import { cn } from "@/lib/utils";

// Canonical daily slots persisted to the database
const TIME_SLOTS = [
  "09:00 AM", "09:30 AM", "10:00 AM", "10:30 AM",
  "11:00 AM", "11:30 AM", "01:00 PM", "01:30 PM",
  "02:00 PM", "02:30 PM", "03:00 PM", "03:30 PM",
  "04:00 PM", "04:30 PM",
];

const WEEKDAYS = ["SUN", "MON", "TUE", "WED", "THU", "FRI", "SAT"] as const;

function getInitialAvailableDate(): Date {
  const candidate = startOfDay(new Date());
  while (candidate.getDay() === 0 || candidate.getDay() === 6) {
    candidate.setDate(candidate.getDate() + 1);
  }
  return candidate;
}

function formatSlotLabel(slot: string, is24h: boolean): string {
  const [timePart, period] = slot.split(" ");
  const [hourStr, minuteStr] = timePart.split(":");
  let hour = parseInt(hourStr, 10);

  if (is24h) {
    if (period === "PM" && hour !== 12) hour += 12;
    if (period === "AM" && hour === 12) hour = 0;
    return `${String(hour).padStart(2, "0")}:${minuteStr}`;
  }

  return `${hour}:${minuteStr}${period.toLowerCase()}`;
}

interface BookingCalendarProps {
  embedded?: boolean;
  onSuccess?: () => void;
}

export function BookingCalendar({ embedded = false, onSuccess }: BookingCalendarProps) {
  const [selectedDate, setSelectedDate] = React.useState<Date | undefined>(() =>
    getInitialAvailableDate()
  );
  const [currentMonth, setCurrentMonth] = React.useState<Date>(() =>
    startOfMonth(getInitialAvailableDate())
  );
  const [selectedSlot, setSelectedSlot] = React.useState<string | undefined>(undefined);
  const [bookedSlots, setBookedSlots] = React.useState<string[]>([]);
  const [loadingSlots, setLoadingSlots] = React.useState(false);
  const [is24h, setIs24h] = React.useState(false);
  const [step, setStep] = React.useState<"select" | "details" | "success">("select");

  // Form state
  const [name, setName] = React.useState("");
  const [email, setEmail] = React.useState("");
  const [notes, setNotes] = React.useState("");
  const [submitting, setSubmitting] = React.useState(false);

  // Fetch booked slots whenever selectedDate changes
  React.useEffect(() => {
    if (!selectedDate) {
      setBookedSlots([]);
      return;
    }

    let cancelled = false;
    const fetchSlots = async () => {
      setLoadingSlots(true);
      const dateString = format(selectedDate, "yyyy-MM-dd");
      const res = await getBookedSlots(dateString);
      if (!cancelled) {
        if (res.success && res.bookedSlots) {
          setBookedSlots(res.bookedSlots);
        } else {
          setBookedSlots([]);
        }
        setLoadingSlots(false);
      }
    };

    fetchSlots();
    return () => {
      cancelled = true;
    };
  }, [selectedDate]);

  const today = startOfDay(new Date());
  const minMonth = startOfMonth(today);
  const canGoPrevMonth = isBefore(minMonth, startOfMonth(currentMonth));

  const isDateDisabled = (date: Date) => {
    if (isBefore(date, today)) return true;
    const day = date.getDay();
    return day === 0 || day === 6;
  };

  const calendarDays = React.useMemo(() => {
    const monthStart = startOfMonth(currentMonth);
    const monthEnd = endOfMonth(currentMonth);
    return eachDayOfInterval({
      start: startOfWeek(monthStart),
      end: endOfWeek(monthEnd),
    });
  }, [currentMonth]);

  const handleDateSelect = (date: Date) => {
    if (isDateDisabled(date)) return;
    setSelectedDate(date);
    setSelectedSlot(undefined);
  };

  const handleBookingSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedDate || !selectedSlot) return;

    setSubmitting(true);
    const dateString = format(selectedDate, "yyyy-MM-dd");

    const res = await createBooking({
      name,
      email,
      date: dateString,
      timeSlot: selectedSlot,
      notes,
    });

    setSubmitting(false);

    if (res.success) {
      setStep("success");
      toast.success("Call booked successfully!");
      if (onSuccess) {
        onSuccess();
      }
    } else {
      toast.error(res.error || "Failed to book call.");
    }
  };

  const timeZoneName = React.useMemo(() => {
    try {
      return Intl.DateTimeFormat().resolvedOptions().timeZone;
    } catch {
      return "UTC";
    }
  }, []);

  return (
    <div
      className={cn(
        "w-full bg-card border-2 border-secondary text-card-foreground rounded-3xl overflow-hidden",
        embedded ? "max-w-[920px]" : "max-w-[920px] mx-auto my-8"
      )}
    >
      {step === "success" ? (
        <motion.div
          key="success-step"
          initial={{ opacity: 0, scale: 0.98 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ duration: 0.25 }}
          className="p-6 md:p-10 flex flex-col items-center justify-center text-center min-h-[490px] space-y-6"
        >
          <div className="size-14 rounded-full bg-emerald-500/10 border border-emerald-500/25 flex items-center justify-center">
            <CheckCircle2 className="size-7 text-emerald-500" />
          </div>

          <div className="space-y-2 max-w-md">
            <h2 className="text-2xl font-bold text-foreground tracking-tight">
              This meeting is scheduled
            </h2>
            <p className="text-sm text-muted-foreground">
              We sent an email with a calendar invitation to{" "}
              <span className="text-foreground font-medium">{email || "your inbox"}</span>.
            </p>
          </div>

          <div className="w-full max-w-md rounded-2xl border-2 border-secondary bg-muted/20 p-5 text-left space-y-3 text-sm">
            <div className="grid grid-cols-[88px_1fr] gap-2 items-baseline">
              <span className="text-muted-foreground font-medium">What</span>
              <span className="font-semibold text-foreground">30 Min Intro Call</span>
            </div>
            <div className="grid grid-cols-[88px_1fr] gap-2 items-baseline">
              <span className="text-muted-foreground font-medium">When</span>
              <span className="text-foreground font-medium">
                {selectedDate && format(selectedDate, "EEEE, MMMM d, yyyy")}
                {selectedSlot && ` · ${formatSlotLabel(selectedSlot, is24h)}`} ({timeZoneName})
              </span>
            </div>
            <div className="grid grid-cols-[88px_1fr] gap-2 items-baseline">
              <span className="text-muted-foreground font-medium">Who</span>
              <span className="text-foreground">
                Nahean Fardous{name ? `, ${name}` : ""}
              </span>
            </div>
            <div className="grid grid-cols-[88px_1fr] gap-2 items-baseline">
              <span className="text-muted-foreground font-medium">Where</span>
              <span className="text-foreground">Google Meet</span>
            </div>
          </div>

          <Button
            onClick={() => {
              const initial = getInitialAvailableDate();
              setSelectedDate(initial);
              setCurrentMonth(startOfMonth(initial));
              setSelectedSlot(undefined);
              setName("");
              setEmail("");
              setNotes("");
              setStep("select");
            }}
            className="h-10 px-6 rounded-full border-2 border-primary bg-primary text-primary-foreground hover:bg-primary/90 font-semibold cursor-pointer"
          >
            Book Another Call
          </Button>
        </motion.div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-[260px_1fr] divide-y md:divide-y-0 md:divide-x divide-secondary md:min-h-[490px]">
          {/* Left Panel: Cal.com Host & Event Metadata */}
          <div className="p-6 flex flex-col justify-between bg-card">
            <div className="space-y-4">
              <div className="space-y-2.5">
                <div className="flex items-center gap-2.5">
                  <Image
                    src="/images/avatars/nahean.jpg"
                    alt="Nahean Fardous"
                    width={28}
                    height={28}
                    className="size-7 rounded-full object-cover border border-secondary bg-muted shrink-0"
                  />
                  <span className="text-sm font-medium text-muted-foreground">
                    Nahean Fardous
                  </span>
                </div>
                <h1 className="text-xl font-bold text-foreground tracking-tight">
                  30 Min Intro Call
                </h1>
              </div>

              <p className="text-sm text-muted-foreground leading-relaxed">
                Let&apos;s connect, talk about potential projects, collaboration, or just say hello!
              </p>

              <div className="space-y-3 pt-2 text-sm text-muted-foreground">
                {selectedDate && selectedSlot && step === "details" && (
                  <div className="flex items-start gap-2.5 text-foreground font-medium">
                    <CalendarIcon className="size-4 text-muted-foreground shrink-0 mt-0.5" />
                    <div>
                      <div>{format(selectedDate, "EEEE, MMMM d, yyyy")}</div>
                      <div className="text-xs text-muted-foreground mt-0.5">
                        {formatSlotLabel(selectedSlot, is24h)}
                      </div>
                    </div>
                  </div>
                )}
                <div className="flex items-center gap-2.5">
                  <Clock className="size-4 shrink-0" />
                  <span className="text-foreground/90 font-medium">30m</span>
                </div>
                <div className="flex items-center gap-2.5">
                  <Video className="size-4 shrink-0" />
                  <span className="text-foreground/90 font-medium">Google Meet</span>
                </div>
                <div className="flex items-center gap-2.5">
                  <Globe className="size-4 shrink-0" />
                  <span className="text-foreground/90 font-medium truncate">{timeZoneName}</span>
                </div>
              </div>
            </div>

            {step === "select" && selectedDate && selectedSlot && (
              <div className="pt-5 mt-5 border-t border-secondary text-xs text-muted-foreground">
                <div className="uppercase tracking-wider font-semibold text-[10px] mb-1">
                  Selected Time
                </div>
                <div className="text-sm font-medium text-foreground">
                  {format(selectedDate, "EEE, MMM d")} · {formatSlotLabel(selectedSlot, is24h)}
                </div>
              </div>
            )}
          </div>

          {/* Right Area: Calendar + Slots (Step 1) or Form (Step 2) */}
          <div className="flex flex-col min-w-0 bg-muted/10">
            <AnimatePresence mode="wait">
              {step === "select" && (
                <motion.div
                  key="select-step"
                  initial={{ opacity: 0, x: 12 }}
                  animate={{ opacity: 1, x: 0 }}
                  exit={{ opacity: 0, x: -12 }}
                  transition={{ duration: 0.16 }}
                  className="flex flex-col md:flex-row flex-1 divide-y md:divide-y-0 md:divide-x divide-secondary"
                >
                  {/* Middle Panel: Cal.com Flat Month Grid */}
                  <div className="flex-1 p-6 flex flex-col justify-start">
                    <div className="flex items-center justify-between mb-5">
                      <h2 className="text-base tracking-tight">
                        <span className="font-semibold text-foreground">
                          {format(currentMonth, "MMMM")}
                        </span>{" "}
                        <span className="font-normal text-muted-foreground">
                          {format(currentMonth, "yyyy")}
                        </span>
                      </h2>

                      <div className="flex items-center gap-1">
                        <button
                          type="button"
                          aria-label="Previous month"
                          disabled={!canGoPrevMonth}
                          onClick={() => setCurrentMonth((m) => subMonths(m, 1))}
                          className="size-8 rounded-lg flex items-center justify-center text-muted-foreground hover:text-foreground hover:bg-secondary/80 disabled:opacity-30 disabled:pointer-events-none transition-colors cursor-pointer"
                        >
                          <ChevronLeft className="size-4" />
                        </button>
                        <button
                          type="button"
                          aria-label="Next month"
                          onClick={() => setCurrentMonth((m) => addMonths(m, 1))}
                          className="size-8 rounded-lg flex items-center justify-center text-muted-foreground hover:text-foreground hover:bg-secondary/80 transition-colors cursor-pointer"
                        >
                          <ChevronRight className="size-4" />
                        </button>
                      </div>
                    </div>

                    <div className="grid grid-cols-7 gap-1.5 mb-2">
                      {WEEKDAYS.map((day) => (
                        <div
                          key={day}
                          className="text-center text-[11px] font-medium tracking-wider text-muted-foreground py-1 select-none"
                        >
                          {day}
                        </div>
                      ))}
                    </div>

                    <div className="grid grid-cols-7 gap-1.5">
                      {calendarDays.map((day) => {
                        const inMonth = isSameMonth(day, currentMonth);
                        if (!inMonth) {
                          return <div key={day.toISOString()} className="aspect-square" />;
                        }

                        const disabled = isDateDisabled(day);
                        const selected = selectedDate ? isSameDay(day, selectedDate) : false;
                        const todayDate = isToday(day);

                        return (
                          <button
                            key={day.toISOString()}
                            type="button"
                            disabled={disabled}
                            onClick={() => handleDateSelect(day)}
                            aria-label={format(day, "PPPP")}
                            aria-pressed={selected}
                            className={cn(
                              "relative aspect-square w-full rounded-lg text-sm flex flex-col items-center justify-center transition-colors select-none",
                              disabled
                                ? "text-muted-foreground/30 cursor-not-allowed"
                                : selected
                                  ? "bg-primary text-primary-foreground font-semibold cursor-pointer"
                                  : "bg-secondary/75 hover:border-foreground/50 border border-transparent text-foreground font-medium cursor-pointer"
                            )}
                          >
                            <span>{format(day, "d")}</span>
                            {todayDate && (
                              <span
                                className={cn(
                                  "absolute bottom-1.5 size-1 rounded-full",
                                  selected ? "bg-primary-foreground" : "bg-foreground"
                                )}
                              />
                            )}
                          </button>
                        );
                      })}
                    </div>
                  </div>

                  {/* Right Panel: Cal.com Time Slots & 12h/24h Switcher */}
                  <div className="w-full md:w-[260px] p-6 flex flex-col min-h-[340px] md:max-h-[490px]">
                    <div className={cn("flex items-center justify-between gap-2 mb-4 shrink-0", embedded && "pr-7")}>
                      <h2 className="text-sm tracking-tight truncate">
                        {selectedDate ? (
                          <>
                            <span className="font-semibold text-foreground">
                              {format(selectedDate, "EEE")}
                            </span>{" "}
                            <span className="font-normal text-muted-foreground">
                              {format(selectedDate, "dd")}
                            </span>
                          </>
                        ) : (
                          <span className="text-muted-foreground font-medium">Select a date</span>
                        )}
                      </h2>

                      <div
                        role="group"
                        aria-label="Time format"
                        className="inline-flex items-center rounded-lg border border-secondary bg-card p-0.5 text-[11px] font-medium shrink-0"
                      >
                        <button
                          type="button"
                          onClick={() => setIs24h(false)}
                          className={cn(
                            "px-2 py-0.5 rounded-md transition-colors cursor-pointer",
                            !is24h
                              ? "bg-secondary text-foreground"
                              : "text-muted-foreground hover:text-foreground"
                          )}
                        >
                          12h
                        </button>
                        <button
                          type="button"
                          onClick={() => setIs24h(true)}
                          className={cn(
                            "px-2 py-0.5 rounded-md transition-colors cursor-pointer",
                            is24h
                              ? "bg-secondary text-foreground"
                              : "text-muted-foreground hover:text-foreground"
                          )}
                        >
                          24h
                        </button>
                      </div>
                    </div>

                    {selectedDate ? (
                      loadingSlots ? (
                        <div className="flex-1 flex flex-col items-center justify-center gap-2.5 py-10">
                          <div className="size-5 border-2 border-foreground border-t-transparent rounded-full animate-spin" />
                          <span className="text-xs text-muted-foreground">Checking availability...</span>
                        </div>
                      ) : (
                        <div className="flex-1 overflow-y-auto no-scrollbar space-y-2 pr-0.5">
                          {TIME_SLOTS.map((slot) => {
                            const isBooked = bookedSlots.includes(slot);
                            const isSelected = selectedSlot === slot;
                            const displayTime = formatSlotLabel(slot, is24h);

                            if (isSelected && !isBooked) {
                              return (
                                <div key={slot} className="flex items-center gap-1.5">
                                  <button
                                    type="button"
                                    onClick={() => setSelectedSlot(undefined)}
                                    className="flex-1 py-2.5 px-2.5 rounded-lg border border-foreground/25 bg-secondary text-foreground text-sm font-medium text-center cursor-pointer transition-colors"
                                  >
                                    {displayTime}
                                  </button>
                                  <button
                                    type="button"
                                    onClick={() => setStep("details")}
                                    className="px-3.5 py-2.5 rounded-lg bg-primary text-primary-foreground hover:bg-primary/90 text-sm font-semibold transition-colors cursor-pointer shrink-0"
                                  >
                                    Confirm
                                  </button>
                                </div>
                              );
                            }

                            return (
                              <button
                                key={slot}
                                type="button"
                                disabled={isBooked}
                                onClick={() => setSelectedSlot(slot)}
                                className={cn(
                                  "w-full py-2.5 px-3 rounded-lg border text-sm font-medium transition-colors flex items-center justify-center gap-2",
                                  isBooked
                                    ? "bg-muted/20 border-secondary/50 text-muted-foreground/30 line-through cursor-not-allowed"
                                    : "bg-card/60 border-secondary hover:border-foreground/50 hover:bg-secondary/50 text-foreground cursor-pointer"
                                )}
                              >
                                {!isBooked && (
                                  <span className="size-1.5 rounded-full bg-emerald-500 shrink-0" />
                                )}
                                <span>{displayTime}</span>
                              </button>
                            );
                          })}
                        </div>
                      )
                    ) : (
                      <div className="flex-1 flex flex-col items-center justify-center text-center py-10">
                        <CalendarIcon className="size-7 text-muted-foreground/30 mb-2" />
                        <p className="text-xs text-muted-foreground">
                          Pick a date to view available times
                        </p>
                      </div>
                    )}
                  </div>
                </motion.div>
              )}

              {step === "details" && (
                <motion.div
                  key="details-step"
                  initial={{ opacity: 0, x: 12 }}
                  animate={{ opacity: 1, x: 0 }}
                  exit={{ opacity: 0, x: -12 }}
                  transition={{ duration: 0.16 }}
                  className="p-6 md:p-8 flex flex-col justify-between h-full"
                >
                  <div className="space-y-6">
                    <div className={cn("flex items-center justify-between", embedded && "pr-8")}>
                      <button
                        type="button"
                        onClick={() => setStep("select")}
                        className="text-xs font-medium text-muted-foreground hover:text-foreground inline-flex items-center gap-1.5 cursor-pointer transition-colors"
                      >
                        <ArrowLeft className="size-3.5" />
                        <span>Back</span>
                      </button>
                    </div>

                    <div className="space-y-1">
                      <h2 className="text-lg font-semibold text-foreground tracking-tight">
                        Confirm booking details
                      </h2>
                      <p className="text-xs text-muted-foreground">
                        Enter your name and email to schedule this 30-minute call.
                      </p>
                    </div>

                    <form onSubmit={handleBookingSubmit} className="space-y-4">
                      <div className="space-y-1.5">
                        <Label htmlFor="booking-name" className="text-xs font-medium text-foreground">
                          Your name *
                        </Label>
                        <Input
                          id="booking-name"
                          type="text"
                          required
                          placeholder="Jane Doe"
                          value={name}
                          onChange={(e) => setName(e.target.value)}
                          className="h-10 rounded-xl bg-muted/20 border-2 border-secondary focus-visible:border-foreground/40 focus-visible:ring-0"
                        />
                      </div>

                      <div className="space-y-1.5">
                        <Label htmlFor="booking-email" className="text-xs font-medium text-foreground">
                          Email address *
                        </Label>
                        <Input
                          id="booking-email"
                          type="email"
                          required
                          placeholder="jane@example.com"
                          value={email}
                          onChange={(e) => setEmail(e.target.value)}
                          className="h-10 rounded-xl bg-muted/20 border-2 border-secondary focus-visible:border-foreground/40 focus-visible:ring-0"
                        />
                      </div>

                      <div className="space-y-1.5">
                        <Label htmlFor="booking-notes" className="text-xs font-medium text-foreground">
                          Additional notes
                        </Label>
                        <Textarea
                          id="booking-notes"
                          placeholder="Please share anything that will help prepare for our meeting."
                          value={notes}
                          onChange={(e) => setNotes(e.target.value)}
                          rows={3}
                          className="rounded-xl bg-muted/20 border-2 border-secondary focus-visible:border-foreground/40 focus-visible:ring-0 resize-none"
                        />
                      </div>

                      <div className="pt-2 flex items-center justify-end gap-2.5">
                        <Button
                          type="button"
                          variant="ghost"
                          onClick={() => setStep("select")}
                          className="h-10 px-5 rounded-full cursor-pointer"
                        >
                          Back
                        </Button>
                        <Button
                          type="submit"
                          disabled={submitting}
                          className="h-10 px-6 rounded-full border-2 border-primary bg-primary text-primary-foreground hover:bg-primary/90 font-semibold cursor-pointer"
                        >
                          {submitting ? (
                            <span className="inline-flex items-center gap-2">
                              <span className="size-3.5 border-2 border-current border-t-transparent rounded-full animate-spin" />
                              <span>Scheduling...</span>
                            </span>
                          ) : (
                            <span>Confirm</span>
                          )}
                        </Button>
                      </div>
                    </form>
                  </div>
                </motion.div>
              )}
            </AnimatePresence>
          </div>
        </div>
      )}
    </div>
  );
}

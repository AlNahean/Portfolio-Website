"use client";

import { useEffect, useState } from "react";
import dynamic from "next/dynamic";

const PhysicsBadge = dynamic(() => import("@/registry/ui/physics-badge"), {
    ssr: false,
});

export function HeroBadgeClient() {
    const [showBadge, setShowBadge] = useState(false);

    useEffect(() => {
        if (!window.matchMedia("(min-width: 1024px)").matches) return;

        const activate = () => setShowBadge(true);
        const events = ["pointermove", "pointerdown", "keydown", "scroll"] as const;
        events.forEach((evt) => window.addEventListener(evt, activate, { once: true, passive: true }));

        return () => {
            events.forEach((evt) => window.removeEventListener(evt, activate));
        };
    }, []);

    if (!showBadge) return null;
    return <PhysicsBadge className="w-full h-full" anchorX={4} />;
}

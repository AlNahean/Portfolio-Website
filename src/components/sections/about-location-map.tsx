"use client";

import { MapPin } from "lucide-react";
import { Map, MapMarker, MarkerContent } from "@/components/ui/map";

export default function AboutLocationMap() {
    return (
        <Map
            zoom={11}
            center={[90.4125, 24.7471]}
            className="grayscale contrast-[1.2] brightness-[0.7] opacity-60 group-hover:opacity-90 transition-opacity duration-500"
            interactive={false}
        >
            <MapMarker longitude={90.4125} latitude={24.7471}>
                <MarkerContent>
                    <div className="relative flex h-12 w-12 items-center justify-center rounded-full bg-white/10 ring-8 ring-white/5 transition-transform duration-500 group-hover:-translate-y-2">
                        <MapPin className="size-6 text-white" />
                        <div className="absolute inset-0 rounded-full animate-ping opacity-20 bg-white"></div>
                    </div>
                </MarkerContent>
            </MapMarker>
        </Map>
    );
}

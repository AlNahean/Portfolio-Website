import { ImageResponse } from "next/og";
import { siteConfig } from "@/lib/config";

export const runtime = "edge";

export const size = {
    width: 32,
    height: 32,
};
export const contentType = "image/png";

export default function Icon() {
    return new ImageResponse(
        (
            <div
                style={{
                    background: "#0a0a0a",
                    width: "100%",
                    height: "100%",
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "center",
                    borderRadius: "8px",
                }}
            >
                <svg
                    xmlns="http://www.w3.org/2000/svg"
                    viewBox="0 0 24 24"
                    width="22"
                    height="22"
                    fill="none"
                >
                    <path d="M8.4 4.5L4 19.5H6.5L10.9 4.5H8.4Z" fill="#ffffff" />
                    <path
                        d="M17.5 4.5L13.1 19.5H15.6L20 4.5H17.5Z"
                        fill="#ffffff"
                        fillOpacity="0.5"
                    />
                </svg>
            </div>
        ),
        {
            ...size,
        }
    );
}
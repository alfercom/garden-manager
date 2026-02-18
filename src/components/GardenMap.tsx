"use client";

import { useEffect, useRef } from "react";

interface GardenMapProps {
    lat: number;
    lng: number;
    label?: string;
    height?: string;
    zoom?: number;
}

export default function GardenMap({
    lat,
    lng,
    label,
    height = "300px",
    zoom = 16,
}: GardenMapProps) {
    const mapRef = useRef<HTMLDivElement>(null);
    const mapInstanceRef = useRef<unknown>(null);

    useEffect(() => {
        if (!mapRef.current || mapInstanceRef.current) return;

        // Dynamically import leaflet to avoid SSR issues
        import("leaflet").then((L) => {
            if (!mapRef.current || mapInstanceRef.current) return;

            // Fix default icon
            const DefaultIcon = L.icon({
                iconUrl: "https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon.png",
                iconRetinaUrl: "https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon-2x.png",
                shadowUrl: "https://unpkg.com/leaflet@1.9.4/dist/images/marker-shadow.png",
                iconSize: [25, 41],
                iconAnchor: [12, 41],
                popupAnchor: [1, -34],
                shadowSize: [41, 41],
            });

            const map = L.map(mapRef.current!).setView([lat, lng], zoom);
            mapInstanceRef.current = map;

            L.tileLayer(
                "https://{s}.google.com/vt/lyrs=s&x={x}&y={y}&z={z}",
                {
                    maxZoom: 20,
                    subdomains: ["mt0", "mt1", "mt2", "mt3"],
                    attribution: "© Google",
                }
            ).addTo(map);

            L.marker([lat, lng], { icon: DefaultIcon })
                .addTo(map)
                .bindPopup(label || `${lat}, ${lng}`)
                .openPopup();
        });

        return () => {
            if (mapInstanceRef.current) {
                (mapInstanceRef.current as { remove: () => void }).remove();
                mapInstanceRef.current = null;
            }
        };
    }, [lat, lng, label, zoom]);

    return (
        <div
            ref={mapRef}
            style={{ height, width: "100%" }}
            className="rounded-xl overflow-hidden"
        />
    );
}

"use client";

import { useEffect, useRef } from "react";
import Link from "next/link";

type ClienteMarker = {
    id: number;
    nome: string;
    cognome: string;
    indirizzo: string | null;
    lat: number;
    lng: number;
};

interface MapViewProps {
    clienti: ClienteMarker[];
}

export default function MapView({ clienti }: MapViewProps) {
    const mapRef = useRef<HTMLDivElement>(null);
    const mapInstanceRef = useRef<unknown>(null);

    useEffect(() => {
        if (!mapRef.current || mapInstanceRef.current || clienti.length === 0) return;

        import("leaflet").then((L) => {
            if (!mapRef.current || mapInstanceRef.current) return;

            const DefaultIcon = L.icon({
                iconUrl: "https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon.png",
                iconRetinaUrl: "https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon-2x.png",
                shadowUrl: "https://unpkg.com/leaflet@1.9.4/dist/images/marker-shadow.png",
                iconSize: [25, 41],
                iconAnchor: [12, 41],
                popupAnchor: [1, -34],
                shadowSize: [41, 41],
            });

            // Center on first client or Italy
            const center: [number, number] =
                clienti.length > 0
                    ? [clienti[0].lat, clienti[0].lng]
                    : [41.9028, 12.4964];

            const map = L.map(mapRef.current!).setView(center, 10);
            mapInstanceRef.current = map;

            // Satellite layer
            L.tileLayer(
                "https://{s}.google.com/vt/lyrs=s&x={x}&y={y}&z={z}",
                {
                    maxZoom: 20,
                    subdomains: ["mt0", "mt1", "mt2", "mt3"],
                    attribution: "© Google",
                }
            ).addTo(map);

            // Add markers
            const markers: ReturnType<typeof L.marker>[] = [];
            clienti.forEach((c) => {
                const marker = L.marker([c.lat, c.lng], { icon: DefaultIcon })
                    .addTo(map)
                    .bindPopup(
                        `<div style="font-family: system-ui; min-width: 160px;">
              <strong style="font-size: 14px; color: #1c1917;">${c.nome} ${c.cognome}</strong>
              ${c.indirizzo ? `<p style="font-size: 12px; color: #78716c; margin: 4px 0 0;">${c.indirizzo}</p>` : ""}
              <a href="/clienti/${c.id}" style="display: inline-block; margin-top: 8px; font-size: 12px; color: #16a34a; font-weight: 600; text-decoration: none;">Vedi dettagli →</a>
            </div>`
                    );
                markers.push(marker);
            });

            // Fit bounds if multiple markers
            if (markers.length > 1) {
                const group = L.featureGroup(markers);
                map.fitBounds(group.getBounds().pad(0.1));
            }
        });

        return () => {
            if (mapInstanceRef.current) {
                (mapInstanceRef.current as { remove: () => void }).remove();
                mapInstanceRef.current = null;
            }
        };
    }, [clienti]);

    return (
        <div className="space-y-4">
            {/* Map */}
            <div className="bg-white rounded-2xl border border-stone-100 overflow-hidden shadow-sm">
                <div ref={mapRef} style={{ height: "600px", width: "100%" }} />
            </div>

            {/* Client list below map */}
            <div className="grid grid-cols-2 md:grid-cols-3 xl:grid-cols-4 gap-3">
                {clienti.map((c) => (
                    <Link
                        key={c.id}
                        href={`/clienti/${c.id}`}
                        className="bg-white rounded-xl border border-stone-100 p-4 hover:border-green-200 hover:shadow-sm transition-all"
                    >
                        <div className="flex items-center gap-3">
                            <div className="w-9 h-9 bg-green-100 rounded-full flex items-center justify-center shrink-0">
                                <span className="text-green-700 font-bold text-sm">
                                    {c.nome[0]}
                                    {c.cognome[0]}
                                </span>
                            </div>
                            <div className="min-w-0">
                                <p className="font-medium text-stone-800 text-sm truncate">
                                    {c.nome} {c.cognome}
                                </p>
                                {c.indirizzo && (
                                    <p className="text-xs text-stone-400 truncate">{c.indirizzo}</p>
                                )}
                            </div>
                        </div>
                    </Link>
                ))}
            </div>
        </div>
    );
}

import { db } from "@/db";
import { clienti } from "@/db/schema";
import { isNotNull } from "drizzle-orm";
import MapView from "@/components/MapView";
import { MapPin } from "lucide-react";

async function getClientiWithCoords() {
    try {
        const result = await db
            .select()
            .from(clienti)
            .where(isNotNull(clienti.lat));
        return result.filter((c) => c.lat !== null && c.lng !== null);
    } catch {
        return [];
    }
}

export default async function MappaPage() {
    const clientiConCoords = await getClientiWithCoords();

    return (
        <div className="p-8 animate-fade-in">
            {/* Header */}
            <div className="mb-6">
                <div className="flex items-center gap-3 mb-1">
                    <div className="w-8 h-8 bg-green-500 rounded-lg flex items-center justify-center">
                        <MapPin className="w-5 h-5 text-white" />
                    </div>
                    <h1 className="text-3xl font-bold text-stone-800">Mappa Giardini</h1>
                </div>
                <p className="text-stone-500 ml-11">
                    {clientiConCoords.length} giardino{clientiConCoords.length !== 1 ? "i" : ""} geolocalizzato{clientiConCoords.length !== 1 ? "i" : ""}
                </p>
            </div>

            {clientiConCoords.length === 0 ? (
                <div className="bg-white rounded-2xl border border-stone-100 py-16 text-center">
                    <MapPin className="w-12 h-12 text-stone-300 mx-auto mb-3" />
                    <p className="text-stone-500 font-medium">
                        Nessun giardino geolocalizzato
                    </p>
                    <p className="text-stone-400 text-sm mt-1">
                        Aggiungi latitudine e longitudine ai clienti per visualizzarli sulla mappa
                    </p>
                </div>
            ) : (
                <MapView clienti={clientiConCoords as { id: number; nome: string; cognome: string; indirizzo: string | null; lat: number; lng: number }[]} />
            )}
        </div>
    );
}

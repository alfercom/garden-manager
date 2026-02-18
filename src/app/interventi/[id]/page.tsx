"use client";

import { useState, useEffect, useCallback } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import {
    ArrowLeft,
    Edit2,
    Trash2,
    Calendar,
    Euro,
    FileText,
    Loader2,
    User,
    MapPin,
} from "lucide-react";
import dynamic from "next/dynamic";

const GardenMap = dynamic(() => import("@/components/GardenMap"), {
    ssr: false,
    loading: () => (
        <div className="h-48 bg-stone-100 rounded-xl flex items-center justify-center">
            <Loader2 className="w-6 h-6 text-green-500 animate-spin" />
        </div>
    ),
});

type InterventoDetail = {
    id: number;
    clienteId: number;
    data: string;
    tipo: string;
    descrizione: string;
    costo: string | null;
    note: string | null;
    createdAt: string;
    clienteNome: string | null;
    clienteCognome: string | null;
    clienteIndirizzo: string | null;
    clienteLat: number | null;
    clienteLng: number | null;
};

const tipoColors: Record<string, string> = {
    Manutenzione: "bg-blue-100 text-blue-700",
    Potatura: "bg-green-100 text-green-700",
    Irrigazione: "bg-cyan-100 text-cyan-700",
    Piantumazione: "bg-emerald-100 text-emerald-700",
    Trattamento: "bg-orange-100 text-orange-700",
    Altro: "bg-stone-100 text-stone-600",
};

export default function InterventoDetailPage({
    params,
}: {
    params: Promise<{ id: string }>;
}) {
    const router = useRouter();
    const [intervento, setIntervento] = useState<InterventoDetail | null>(null);
    const [loading, setLoading] = useState(true);
    const [deleting, setDeleting] = useState(false);
    const [interventoId, setInterventoId] = useState<string>("");

    useEffect(() => {
        params.then(({ id }) => setInterventoId(id));
    }, [params]);

    const fetchData = useCallback(async () => {
        if (!interventoId) return;
        setLoading(true);
        try {
            const res = await fetch(`/api/interventi/${interventoId}`);
            const data = await res.json();
            setIntervento(data);
        } catch (e) {
            console.error(e);
        } finally {
            setLoading(false);
        }
    }, [interventoId]);

    useEffect(() => {
        fetchData();
    }, [fetchData]);

    const handleDelete = async () => {
        if (!confirm("Sei sicuro di voler eliminare questo intervento?")) return;
        setDeleting(true);
        try {
            await fetch(`/api/interventi/${interventoId}`, { method: "DELETE" });
            router.push("/interventi");
        } catch (e) {
            console.error(e);
            setDeleting(false);
        }
    };

    if (loading) {
        return (
            <div className="flex items-center justify-center min-h-screen">
                <Loader2 className="w-8 h-8 text-green-500 animate-spin" />
            </div>
        );
    }

    if (!intervento) {
        return (
            <div className="p-8 text-center">
                <p className="text-stone-500">Intervento non trovato</p>
                <Link href="/interventi" className="text-green-600 hover:underline mt-2 inline-block">
                    Torna agli interventi
                </Link>
            </div>
        );
    }

    return (
        <div className="p-8 animate-fade-in">
            {/* Header */}
            <div className="flex items-start justify-between mb-8">
                <div className="flex items-center gap-4">
                    <Link
                        href="/interventi"
                        className="w-9 h-9 bg-white border border-stone-200 rounded-xl flex items-center justify-center hover:bg-stone-50 transition-colors"
                    >
                        <ArrowLeft className="w-4 h-4 text-stone-600" />
                    </Link>
                    <div>
                        <div className="flex items-center gap-3 mb-1">
                            <span
                                className={`text-sm px-3 py-1 rounded-full font-medium ${tipoColors[intervento.tipo] || tipoColors.Altro
                                    }`}
                            >
                                {intervento.tipo}
                            </span>
                        </div>
                        <h1 className="text-2xl font-bold text-stone-800">
                            {intervento.descrizione}
                        </h1>
                        <p className="text-stone-500 text-sm mt-0.5">
                            Intervento #{intervento.id}
                        </p>
                    </div>
                </div>
                <div className="flex items-center gap-2">
                    <Link
                        href={`/interventi/${interventoId}/modifica`}
                        className="flex items-center gap-2 bg-white border border-stone-200 text-stone-700 px-4 py-2 rounded-xl hover:bg-stone-50 transition-colors font-medium text-sm"
                    >
                        <Edit2 className="w-4 h-4" />
                        Modifica
                    </Link>
                    <button
                        onClick={handleDelete}
                        disabled={deleting}
                        className="flex items-center gap-2 bg-red-50 border border-red-200 text-red-600 px-4 py-2 rounded-xl hover:bg-red-100 transition-colors font-medium text-sm disabled:opacity-50"
                    >
                        {deleting ? <Loader2 className="w-4 h-4 animate-spin" /> : <Trash2 className="w-4 h-4" />}
                        Elimina
                    </button>
                </div>
            </div>

            <div className="grid grid-cols-1 xl:grid-cols-3 gap-6">
                {/* Details */}
                <div className="xl:col-span-2 space-y-5">
                    {/* Info Cards */}
                    <div className="grid grid-cols-2 gap-4">
                        <div className="bg-white rounded-2xl border border-stone-100 p-5">
                            <div className="flex items-center gap-2 mb-2">
                                <Calendar className="w-4 h-4 text-green-600" />
                                <span className="text-xs font-semibold text-stone-500 uppercase tracking-wide">Data</span>
                            </div>
                            <p className="text-lg font-bold text-stone-800">
                                {new Date(intervento.data).toLocaleDateString("it-IT", {
                                    day: "numeric",
                                    month: "long",
                                    year: "numeric",
                                })}
                            </p>
                        </div>
                        <div className="bg-white rounded-2xl border border-stone-100 p-5">
                            <div className="flex items-center gap-2 mb-2">
                                <Euro className="w-4 h-4 text-green-600" />
                                <span className="text-xs font-semibold text-stone-500 uppercase tracking-wide">Costo</span>
                            </div>
                            <p className="text-lg font-bold text-stone-800">
                                {intervento.costo
                                    ? `€ ${parseFloat(intervento.costo).toLocaleString("it-IT", { minimumFractionDigits: 2 })}`
                                    : "Non specificato"}
                            </p>
                        </div>
                    </div>

                    {/* Description */}
                    <div className="bg-white rounded-2xl border border-stone-100 p-6">
                        <div className="flex items-center gap-2 mb-3">
                            <FileText className="w-4 h-4 text-green-600" />
                            <h2 className="font-semibold text-stone-700 text-sm uppercase tracking-wide">Descrizione</h2>
                        </div>
                        <p className="text-stone-700 leading-relaxed">{intervento.descrizione}</p>
                    </div>

                    {/* Notes */}
                    {intervento.note && (
                        <div className="bg-white rounded-2xl border border-stone-100 p-6">
                            <div className="flex items-center gap-2 mb-3">
                                <FileText className="w-4 h-4 text-stone-400" />
                                <h2 className="font-semibold text-stone-700 text-sm uppercase tracking-wide">Note</h2>
                            </div>
                            <p className="text-stone-600 leading-relaxed">{intervento.note}</p>
                        </div>
                    )}
                </div>

                {/* Right column - Cliente */}
                <div className="space-y-5">
                    {/* Cliente Card */}
                    <div className="bg-white rounded-2xl border border-stone-100 p-6">
                        <div className="flex items-center gap-2 mb-4">
                            <User className="w-4 h-4 text-green-600" />
                            <h2 className="font-semibold text-stone-700 text-sm uppercase tracking-wide">Cliente</h2>
                        </div>
                        <Link
                            href={`/clienti/${intervento.clienteId}`}
                            className="flex items-center gap-3 group"
                        >
                            <div className="w-12 h-12 bg-green-100 rounded-full flex items-center justify-center shrink-0">
                                <span className="text-green-700 font-bold">
                                    {intervento.clienteNome?.[0]}
                                    {intervento.clienteCognome?.[0]}
                                </span>
                            </div>
                            <div>
                                <p className="font-semibold text-stone-800 group-hover:text-green-700 transition-colors">
                                    {intervento.clienteNome} {intervento.clienteCognome}
                                </p>
                                {intervento.clienteIndirizzo && (
                                    <div className="flex items-center gap-1 mt-0.5">
                                        <MapPin className="w-3 h-3 text-stone-400" />
                                        <p className="text-xs text-stone-400 truncate max-w-[180px]">
                                            {intervento.clienteIndirizzo}
                                        </p>
                                    </div>
                                )}
                            </div>
                        </Link>
                    </div>

                    {/* Map */}
                    {intervento.clienteLat && intervento.clienteLng && (
                        <div className="bg-white rounded-2xl border border-stone-100 p-4">
                            <div className="flex items-center gap-2 mb-3">
                                <MapPin className="w-4 h-4 text-green-600" />
                                <h2 className="font-semibold text-stone-700 text-sm uppercase tracking-wide">Mappa Giardino</h2>
                            </div>
                            <GardenMap
                                lat={intervento.clienteLat}
                                lng={intervento.clienteLng}
                                label={`${intervento.clienteNome} ${intervento.clienteCognome}`}
                                height="200px"
                            />
                        </div>
                    )}
                </div>
            </div>
        </div>
    );
}

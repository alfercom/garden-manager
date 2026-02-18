"use client";

import { useState, useEffect, useCallback } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import {
    ArrowLeft,
    Edit2,
    Trash2,
    Phone,
    Mail,
    MapPin,
    FileText,
    Plus,
    Wrench,
    Loader2,
    Calendar,
    Euro,
} from "lucide-react";
import type { Cliente } from "@/db/schema";
import dynamic from "next/dynamic";

const GardenMap = dynamic(() => import("@/components/GardenMap"), {
    ssr: false,
    loading: () => (
        <div className="h-64 bg-stone-100 rounded-xl flex items-center justify-center">
            <Loader2 className="w-6 h-6 text-green-500 animate-spin" />
        </div>
    ),
});

type InterventiRow = {
    id: number;
    data: string;
    tipo: string;
    descrizione: string;
    costo: string | null;
};

const tipoColors: Record<string, string> = {
    Manutenzione: "bg-blue-100 text-blue-700",
    Potatura: "bg-green-100 text-green-700",
    Irrigazione: "bg-cyan-100 text-cyan-700",
    Piantumazione: "bg-emerald-100 text-emerald-700",
    Trattamento: "bg-orange-100 text-orange-700",
    Altro: "bg-stone-100 text-stone-600",
};

export default function ClienteDetailPage({
    params,
}: {
    params: Promise<{ id: string }>;
}) {
    const router = useRouter();
    const [cliente, setCliente] = useState<Cliente | null>(null);
    const [interventi, setInterventi] = useState<InterventiRow[]>([]);
    const [loading, setLoading] = useState(true);
    const [deleting, setDeleting] = useState(false);
    const [clienteId, setClienteId] = useState<string>("");

    useEffect(() => {
        params.then(({ id }) => setClienteId(id));
    }, [params]);

    const fetchData = useCallback(async () => {
        if (!clienteId) return;
        setLoading(true);
        try {
            const [cRes, iRes] = await Promise.all([
                fetch(`/api/clienti/${clienteId}`),
                fetch(`/api/interventi?clienteId=${clienteId}`),
            ]);
            const cData = await cRes.json();
            const iData = await iRes.json();
            setCliente(cData?.id ? cData : null);
            setInterventi(Array.isArray(iData) ? iData : []);
        } catch (e) {
            console.error(e);
        } finally {
            setLoading(false);
        }
    }, [clienteId]);

    useEffect(() => {
        fetchData();
    }, [fetchData]);

    const handleDelete = async () => {
        if (!confirm("Sei sicuro di voler eliminare questo cliente? Tutti gli interventi associati verranno eliminati.")) return;
        setDeleting(true);
        try {
            await fetch(`/api/clienti/${clienteId}`, { method: "DELETE" });
            router.push("/clienti");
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

    if (!cliente) {
        return (
            <div className="p-8 text-center">
                <p className="text-stone-500">Cliente non trovato</p>
                <Link href="/clienti" className="text-green-600 hover:underline mt-2 inline-block">
                    Torna ai clienti
                </Link>
            </div>
        );
    }

    const totalFatturato = interventi.reduce(
        (sum, i) => sum + (i.costo ? parseFloat(i.costo) : 0),
        0
    );

    return (
        <div className="p-8 animate-fade-in">
            {/* Header */}
            <div className="flex items-start justify-between mb-8">
                <div className="flex items-center gap-4">
                    <Link
                        href="/clienti"
                        className="w-9 h-9 bg-white border border-stone-200 rounded-xl flex items-center justify-center hover:bg-stone-50 transition-colors"
                    >
                        <ArrowLeft className="w-4 h-4 text-stone-600" />
                    </Link>
                    <div className="flex items-center gap-4">
                        <div className="w-14 h-14 bg-green-100 rounded-full flex items-center justify-center">
                            <span className="text-green-700 font-bold text-xl">
                                {cliente.nome[0]}
                                {cliente.cognome[0]}
                            </span>
                        </div>
                        <div>
                            <h1 className="text-2xl font-bold text-stone-800">
                                {cliente.nome} {cliente.cognome}
                            </h1>
                            <p className="text-stone-500 text-sm mt-0.5">
                                Cliente dal{" "}
                                {new Date(cliente.createdAt).toLocaleDateString("it-IT", {
                                    day: "numeric",
                                    month: "long",
                                    year: "numeric",
                                })}
                            </p>
                        </div>
                    </div>
                </div>
                <div className="flex items-center gap-2">
                    <Link
                        href={`/clienti/${clienteId}/modifica`}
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
                        {deleting ? (
                            <Loader2 className="w-4 h-4 animate-spin" />
                        ) : (
                            <Trash2 className="w-4 h-4" />
                        )}
                        Elimina
                    </button>
                </div>
            </div>

            <div className="grid grid-cols-1 xl:grid-cols-3 gap-6">
                {/* Left column */}
                <div className="xl:col-span-1 space-y-5">
                    {/* Info Card */}
                    <div className="bg-white rounded-2xl border border-stone-100 p-6">
                        <h2 className="font-semibold text-stone-700 mb-4 text-sm uppercase tracking-wide">
                            Informazioni
                        </h2>
                        <div className="space-y-3">
                            {cliente.telefono && (
                                <div className="flex items-center gap-3 text-stone-600">
                                    <div className="w-8 h-8 bg-green-50 rounded-lg flex items-center justify-center">
                                        <Phone className="w-4 h-4 text-green-600" />
                                    </div>
                                    <span className="text-sm">{cliente.telefono}</span>
                                </div>
                            )}
                            {cliente.email && (
                                <div className="flex items-center gap-3 text-stone-600">
                                    <div className="w-8 h-8 bg-green-50 rounded-lg flex items-center justify-center">
                                        <Mail className="w-4 h-4 text-green-600" />
                                    </div>
                                    <span className="text-sm">{cliente.email}</span>
                                </div>
                            )}
                            {cliente.indirizzo && (
                                <div className="flex items-center gap-3 text-stone-600">
                                    <div className="w-8 h-8 bg-green-50 rounded-lg flex items-center justify-center">
                                        <MapPin className="w-4 h-4 text-green-600" />
                                    </div>
                                    <span className="text-sm">{cliente.indirizzo}</span>
                                </div>
                            )}
                            {cliente.note && (
                                <div className="flex items-start gap-3 text-stone-600">
                                    <div className="w-8 h-8 bg-green-50 rounded-lg flex items-center justify-center shrink-0">
                                        <FileText className="w-4 h-4 text-green-600" />
                                    </div>
                                    <span className="text-sm">{cliente.note}</span>
                                </div>
                            )}
                        </div>
                    </div>

                    {/* Stats */}
                    <div className="grid grid-cols-2 gap-3">
                        <div className="bg-white rounded-2xl border border-stone-100 p-4 text-center">
                            <div className="flex items-center justify-center gap-1 mb-1">
                                <Wrench className="w-4 h-4 text-green-500" />
                            </div>
                            <p className="text-2xl font-bold text-stone-800">{interventi.length}</p>
                            <p className="text-xs text-stone-500">Interventi</p>
                        </div>
                        <div className="bg-white rounded-2xl border border-stone-100 p-4 text-center">
                            <div className="flex items-center justify-center gap-1 mb-1">
                                <Euro className="w-4 h-4 text-green-500" />
                            </div>
                            <p className="text-2xl font-bold text-stone-800">
                                {totalFatturato.toLocaleString("it-IT", { minimumFractionDigits: 0 })}
                            </p>
                            <p className="text-xs text-stone-500">Fatturato €</p>
                        </div>
                    </div>

                    {/* Map */}
                    {cliente.lat && cliente.lng && (
                        <div className="bg-white rounded-2xl border border-stone-100 p-4">
                            <h2 className="font-semibold text-stone-700 mb-3 text-sm uppercase tracking-wide">
                                Mappa Giardino
                            </h2>
                            <GardenMap
                                lat={cliente.lat}
                                lng={cliente.lng}
                                label={`${cliente.nome} ${cliente.cognome}`}
                                height="200px"
                            />
                        </div>
                    )}
                </div>

                {/* Right column - Interventi */}
                <div className="xl:col-span-2">
                    <div className="bg-white rounded-2xl border border-stone-100 overflow-hidden">
                        <div className="flex items-center justify-between px-6 py-4 border-b border-stone-100">
                            <div className="flex items-center gap-2">
                                <Wrench className="w-5 h-5 text-green-600" />
                                <h2 className="font-semibold text-stone-800">
                                    Storico Interventi
                                </h2>
                            </div>
                            <Link
                                href={`/interventi/nuovo?clienteId=${clienteId}`}
                                className="flex items-center gap-2 bg-green-600 hover:bg-green-700 text-white px-4 py-2 rounded-xl text-sm font-medium transition-all"
                            >
                                <Plus className="w-4 h-4" />
                                Nuovo
                            </Link>
                        </div>

                        {interventi.length === 0 ? (
                            <div className="py-12 text-center">
                                <Wrench className="w-10 h-10 text-stone-300 mx-auto mb-3" />
                                <p className="text-stone-500 text-sm">Nessun intervento registrato</p>
                                <Link
                                    href={`/interventi/nuovo?clienteId=${clienteId}`}
                                    className="mt-3 inline-flex items-center gap-1 text-green-600 hover:text-green-700 text-sm font-medium"
                                >
                                    <Plus className="w-4 h-4" /> Aggiungi il primo intervento
                                </Link>
                            </div>
                        ) : (
                            <div className="divide-y divide-stone-50">
                                {interventi.map((int) => (
                                    <Link
                                        key={int.id}
                                        href={`/interventi/${int.id}`}
                                        className="flex items-center gap-4 px-6 py-4 hover:bg-stone-50 transition-colors"
                                    >
                                        <div className="w-10 h-10 bg-green-50 rounded-xl flex items-center justify-center shrink-0">
                                            <Wrench className="w-5 h-5 text-green-600" />
                                        </div>
                                        <div className="flex-1 min-w-0">
                                            <p className="font-medium text-stone-800 text-sm truncate">
                                                {int.descrizione}
                                            </p>
                                            <div className="flex items-center gap-2 mt-1">
                                                <Calendar className="w-3 h-3 text-stone-400" />
                                                <span className="text-xs text-stone-400">
                                                    {new Date(int.data).toLocaleDateString("it-IT")}
                                                </span>
                                            </div>
                                        </div>
                                        <div className="flex flex-col items-end gap-1 shrink-0">
                                            <span
                                                className={`text-xs px-2 py-0.5 rounded-full font-medium ${tipoColors[int.tipo] || tipoColors.Altro
                                                    }`}
                                            >
                                                {int.tipo}
                                            </span>
                                            {int.costo && (
                                                <span className="text-sm font-semibold text-stone-700">
                                                    € {parseFloat(int.costo).toLocaleString("it-IT", { minimumFractionDigits: 2 })}
                                                </span>
                                            )}
                                        </div>
                                    </Link>
                                ))}
                            </div>
                        )}
                    </div>
                </div>
            </div>
        </div>
    );
}

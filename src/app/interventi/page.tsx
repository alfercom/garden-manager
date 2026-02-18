"use client";

import { useState, useEffect, useCallback } from "react";
import Link from "next/link";
import { Wrench, Plus, Search, Calendar, Euro, Filter, Loader2, ArrowRight } from "lucide-react";

type InterventiRow = {
    id: number;
    clienteId: number;
    data: string;
    tipo: string;
    descrizione: string;
    costo: string | null;
    note: string | null;
    clienteNome: string | null;
    clienteCognome: string | null;
};

const tipoColors: Record<string, string> = {
    Manutenzione: "bg-blue-100 text-blue-700",
    Potatura: "bg-green-100 text-green-700",
    Irrigazione: "bg-cyan-100 text-cyan-700",
    Piantumazione: "bg-emerald-100 text-emerald-700",
    Trattamento: "bg-orange-100 text-orange-700",
    Altro: "bg-stone-100 text-stone-600",
};

const tipiIntervento = ["Tutti", "Manutenzione", "Potatura", "Irrigazione", "Piantumazione", "Trattamento", "Altro"];

export default function InterventiPage() {
    const [interventi, setInterventi] = useState<InterventiRow[]>([]);
    const [loading, setLoading] = useState(true);
    const [search, setSearch] = useState("");
    const [tipoFilter, setTipoFilter] = useState("Tutti");

    const fetchInterventi = useCallback(async () => {
        setLoading(true);
        try {
            const res = await fetch("/api/interventi");
            const data = await res.json();
            setInterventi(Array.isArray(data) ? data : []);
        } catch (e) {
            console.error(e);
        } finally {
            setLoading(false);
        }
    }, []);

    useEffect(() => {
        fetchInterventi();
    }, [fetchInterventi]);

    const filtered = interventi.filter((i) => {
        const matchSearch =
            i.descrizione.toLowerCase().includes(search.toLowerCase()) ||
            `${i.clienteNome} ${i.clienteCognome}`.toLowerCase().includes(search.toLowerCase());
        const matchTipo = tipoFilter === "Tutti" || i.tipo === tipoFilter;
        return matchSearch && matchTipo;
    });

    const totalFatturato = filtered.reduce(
        (sum, i) => sum + (i.costo ? parseFloat(i.costo) : 0),
        0
    );

    return (
        <div className="p-8 animate-fade-in">
            {/* Header */}
            <div className="flex items-center justify-between mb-8">
                <div>
                    <div className="flex items-center gap-3 mb-1">
                        <div className="w-8 h-8 bg-green-500 rounded-lg flex items-center justify-center">
                            <Wrench className="w-5 h-5 text-white" />
                        </div>
                        <h1 className="text-3xl font-bold text-stone-800">Interventi</h1>
                    </div>
                    <p className="text-stone-500 ml-11">
                        {filtered.length} intervento{filtered.length !== 1 ? "i" : ""} · Totale:{" "}
                        <span className="font-semibold text-green-700">
                            € {totalFatturato.toLocaleString("it-IT", { minimumFractionDigits: 2 })}
                        </span>
                    </p>
                </div>
                <Link
                    href="/interventi/nuovo"
                    className="flex items-center gap-2 bg-green-600 hover:bg-green-700 text-white px-5 py-2.5 rounded-xl font-medium transition-all duration-200 shadow-sm hover:shadow-md hover:-translate-y-0.5"
                >
                    <Plus className="w-4 h-4" />
                    Nuovo Intervento
                </Link>
            </div>

            {/* Filters */}
            <div className="flex flex-col sm:flex-row gap-3 mb-6">
                <div className="relative flex-1">
                    <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-stone-400" />
                    <input
                        type="text"
                        placeholder="Cerca per descrizione o cliente..."
                        value={search}
                        onChange={(e) => setSearch(e.target.value)}
                        className="w-full pl-11 pr-4 py-3 bg-white border border-stone-200 rounded-xl text-stone-800 placeholder-stone-400 focus:outline-none focus:ring-2 focus:ring-green-400 focus:border-transparent transition-all"
                    />
                </div>
                <div className="relative">
                    <Filter className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-stone-400" />
                    <select
                        value={tipoFilter}
                        onChange={(e) => setTipoFilter(e.target.value)}
                        className="pl-9 pr-8 py-3 bg-white border border-stone-200 rounded-xl text-stone-700 focus:outline-none focus:ring-2 focus:ring-green-400 focus:border-transparent transition-all appearance-none cursor-pointer"
                    >
                        {tipiIntervento.map((t) => (
                            <option key={t} value={t}>{t}</option>
                        ))}
                    </select>
                </div>
            </div>

            {/* Content */}
            {loading ? (
                <div className="flex items-center justify-center py-20">
                    <Loader2 className="w-8 h-8 text-green-500 animate-spin" />
                </div>
            ) : filtered.length === 0 ? (
                <div className="bg-white rounded-2xl border border-stone-100 py-16 text-center">
                    <Wrench className="w-12 h-12 text-stone-300 mx-auto mb-3" />
                    <p className="text-stone-500 font-medium">
                        {search || tipoFilter !== "Tutti" ? "Nessun intervento trovato" : "Nessun intervento registrato"}
                    </p>
                    {!search && tipoFilter === "Tutti" && (
                        <Link
                            href="/interventi/nuovo"
                            className="mt-4 inline-flex items-center gap-2 text-green-600 hover:text-green-700 font-medium text-sm"
                        >
                            <Plus className="w-4 h-4" /> Aggiungi il primo intervento
                        </Link>
                    )}
                </div>
            ) : (
                <div className="bg-white rounded-2xl border border-stone-100 overflow-hidden">
                    <div className="divide-y divide-stone-50">
                        {filtered.map((int) => (
                            <Link
                                key={int.id}
                                href={`/interventi/${int.id}`}
                                className="flex items-center gap-4 px-6 py-4 hover:bg-stone-50 transition-colors group"
                            >
                                <div className="w-10 h-10 bg-green-50 rounded-xl flex items-center justify-center shrink-0">
                                    <Wrench className="w-5 h-5 text-green-600" />
                                </div>
                                <div className="flex-1 min-w-0">
                                    <p className="font-medium text-stone-800 truncate">
                                        {int.descrizione}
                                    </p>
                                    <div className="flex items-center gap-3 mt-1">
                                        <span className="text-xs text-stone-400">
                                            {int.clienteNome} {int.clienteCognome}
                                        </span>
                                        <span className="text-stone-300">·</span>
                                        <div className="flex items-center gap-1 text-xs text-stone-400">
                                            <Calendar className="w-3 h-3" />
                                            {new Date(int.data).toLocaleDateString("it-IT")}
                                        </div>
                                    </div>
                                </div>
                                <div className="flex items-center gap-3 shrink-0">
                                    <span
                                        className={`text-xs px-2.5 py-1 rounded-full font-medium ${tipoColors[int.tipo] || tipoColors.Altro
                                            }`}
                                    >
                                        {int.tipo}
                                    </span>
                                    {int.costo && (
                                        <div className="flex items-center gap-1 text-stone-700 font-semibold text-sm">
                                            <Euro className="w-3.5 h-3.5 text-green-600" />
                                            {parseFloat(int.costo).toLocaleString("it-IT", { minimumFractionDigits: 2 })}
                                        </div>
                                    )}
                                    <ArrowRight className="w-4 h-4 text-stone-300 group-hover:text-green-500 group-hover:translate-x-1 transition-all duration-200" />
                                </div>
                            </Link>
                        ))}
                    </div>
                </div>
            )}
        </div>
    );
}

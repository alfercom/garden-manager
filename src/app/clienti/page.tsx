"use client";

import { useState, useEffect, useCallback } from "react";
import Link from "next/link";
import { Users, Plus, Search, Phone, Mail, MapPin, ArrowRight, Loader2 } from "lucide-react";
import type { Cliente } from "@/db/schema";

export default function ClientiPage() {
    const [clienti, setClienti] = useState<Cliente[]>([]);
    const [loading, setLoading] = useState(true);
    const [search, setSearch] = useState("");

    const fetchClienti = useCallback(async () => {
        setLoading(true);
        try {
            const res = await fetch("/api/clienti");
            const data = await res.json();
            setClienti(Array.isArray(data) ? data : []);
        } catch (e) {
            console.error(e);
        } finally {
            setLoading(false);
        }
    }, []);

    useEffect(() => {
        fetchClienti();
    }, [fetchClienti]);

    const filtered = clienti.filter(
        (c) =>
            `${c.nome} ${c.cognome}`.toLowerCase().includes(search.toLowerCase()) ||
            c.email?.toLowerCase().includes(search.toLowerCase()) ||
            c.telefono?.includes(search) ||
            c.indirizzo?.toLowerCase().includes(search.toLowerCase())
    );

    return (
        <div className="p-8 animate-fade-in">
            {/* Header */}
            <div className="flex items-center justify-between mb-8">
                <div>
                    <div className="flex items-center gap-3 mb-1">
                        <div className="w-8 h-8 bg-green-500 rounded-lg flex items-center justify-center">
                            <Users className="w-5 h-5 text-white" />
                        </div>
                        <h1 className="text-3xl font-bold text-stone-800">Clienti</h1>
                    </div>
                    <p className="text-stone-500 ml-11">
                        {clienti.length} cliente{clienti.length !== 1 ? "i" : ""} registrat{clienti.length !== 1 ? "i" : "o"}
                    </p>
                </div>
                <Link
                    href="/clienti/nuovo"
                    className="flex items-center gap-2 bg-green-600 hover:bg-green-700 text-white px-5 py-2.5 rounded-xl font-medium transition-all duration-200 shadow-sm hover:shadow-md hover:-translate-y-0.5"
                >
                    <Plus className="w-4 h-4" />
                    Nuovo Cliente
                </Link>
            </div>

            {/* Search */}
            <div className="relative mb-6">
                <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-stone-400" />
                <input
                    type="text"
                    placeholder="Cerca per nome, email, telefono o indirizzo..."
                    value={search}
                    onChange={(e) => setSearch(e.target.value)}
                    className="w-full pl-11 pr-4 py-3 bg-white border border-stone-200 rounded-xl text-stone-800 placeholder-stone-400 focus:outline-none focus:ring-2 focus:ring-green-400 focus:border-transparent transition-all"
                />
            </div>

            {/* Content */}
            {loading ? (
                <div className="flex items-center justify-center py-20">
                    <Loader2 className="w-8 h-8 text-green-500 animate-spin" />
                </div>
            ) : filtered.length === 0 ? (
                <div className="bg-white rounded-2xl border border-stone-100 py-16 text-center">
                    <Users className="w-12 h-12 text-stone-300 mx-auto mb-3" />
                    <p className="text-stone-500 font-medium">
                        {search ? "Nessun cliente trovato" : "Nessun cliente registrato"}
                    </p>
                    {!search && (
                        <Link
                            href="/clienti/nuovo"
                            className="mt-4 inline-flex items-center gap-2 text-green-600 hover:text-green-700 font-medium text-sm"
                        >
                            <Plus className="w-4 h-4" /> Aggiungi il primo cliente
                        </Link>
                    )}
                </div>
            ) : (
                <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
                    {filtered.map((cliente) => (
                        <Link
                            key={cliente.id}
                            href={`/clienti/${cliente.id}`}
                            className="group bg-white rounded-2xl border border-stone-100 p-6 hover:shadow-md hover:border-green-200 transition-all duration-200"
                        >
                            <div className="flex items-start gap-4">
                                <div className="w-12 h-12 bg-green-100 rounded-full flex items-center justify-center shrink-0 group-hover:bg-green-200 transition-colors">
                                    <span className="text-green-700 font-bold text-lg">
                                        {cliente.nome[0]}
                                        {cliente.cognome[0]}
                                    </span>
                                </div>
                                <div className="flex-1 min-w-0">
                                    <h3 className="font-semibold text-stone-800 text-lg leading-tight">
                                        {cliente.nome} {cliente.cognome}
                                    </h3>
                                    <div className="mt-2 space-y-1">
                                        {cliente.telefono && (
                                            <div className="flex items-center gap-2 text-stone-500 text-sm">
                                                <Phone className="w-3.5 h-3.5 text-stone-400 shrink-0" />
                                                <span>{cliente.telefono}</span>
                                            </div>
                                        )}
                                        {cliente.email && (
                                            <div className="flex items-center gap-2 text-stone-500 text-sm">
                                                <Mail className="w-3.5 h-3.5 text-stone-400 shrink-0" />
                                                <span className="truncate">{cliente.email}</span>
                                            </div>
                                        )}
                                        {cliente.indirizzo && (
                                            <div className="flex items-center gap-2 text-stone-500 text-sm">
                                                <MapPin className="w-3.5 h-3.5 text-stone-400 shrink-0" />
                                                <span className="truncate">{cliente.indirizzo}</span>
                                            </div>
                                        )}
                                    </div>
                                </div>
                                <ArrowRight className="w-4 h-4 text-stone-300 group-hover:text-green-500 group-hover:translate-x-1 transition-all duration-200 shrink-0 mt-1" />
                            </div>
                        </Link>
                    ))}
                </div>
            )}
        </div>
    );
}

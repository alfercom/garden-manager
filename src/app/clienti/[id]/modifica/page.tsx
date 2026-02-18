"use client";

import { useState, useEffect, useCallback } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { ArrowLeft, Save, Loader2, Edit2 } from "lucide-react";
import type { Cliente } from "@/db/schema";

export default function ModificaClientePage({
    params,
}: {
    params: Promise<{ id: string }>;
}) {
    const router = useRouter();
    const [loading, setLoading] = useState(false);
    const [fetching, setFetching] = useState(true);
    const [error, setError] = useState("");
    const [clienteId, setClienteId] = useState<string>("");
    const [form, setForm] = useState({
        nome: "",
        cognome: "",
        email: "",
        telefono: "",
        indirizzo: "",
        lat: "",
        lng: "",
        note: "",
    });

    useEffect(() => {
        params.then(({ id }) => setClienteId(id));
    }, [params]);

    const fetchCliente = useCallback(async () => {
        if (!clienteId) return;
        setFetching(true);
        try {
            const res = await fetch(`/api/clienti/${clienteId}`);
            const data: Cliente = await res.json();
            setForm({
                nome: data.nome || "",
                cognome: data.cognome || "",
                email: data.email || "",
                telefono: data.telefono || "",
                indirizzo: data.indirizzo || "",
                lat: data.lat?.toString() || "",
                lng: data.lng?.toString() || "",
                note: data.note || "",
            });
        } catch (e) {
            console.error(e);
        } finally {
            setFetching(false);
        }
    }, [clienteId]);

    useEffect(() => {
        fetchCliente();
    }, [fetchCliente]);

    const handleChange = (
        e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>
    ) => {
        setForm((prev) => ({ ...prev, [e.target.name]: e.target.value }));
    };

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        setLoading(true);
        setError("");

        try {
            const res = await fetch(`/api/clienti/${clienteId}`, {
                method: "PUT",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({
                    ...form,
                    lat: form.lat ? parseFloat(form.lat) : null,
                    lng: form.lng ? parseFloat(form.lng) : null,
                }),
            });

            if (!res.ok) {
                const data = await res.json();
                throw new Error(data.error || "Errore nell'aggiornamento");
            }

            router.push(`/clienti/${clienteId}`);
        } catch (err: unknown) {
            setError(err instanceof Error ? err.message : "Errore sconosciuto");
        } finally {
            setLoading(false);
        }
    };

    if (fetching) {
        return (
            <div className="flex items-center justify-center min-h-screen">
                <Loader2 className="w-8 h-8 text-green-500 animate-spin" />
            </div>
        );
    }

    return (
        <div className="p-8 animate-fade-in max-w-2xl">
            {/* Header */}
            <div className="flex items-center gap-4 mb-8">
                <Link
                    href={`/clienti/${clienteId}`}
                    className="w-9 h-9 bg-white border border-stone-200 rounded-xl flex items-center justify-center hover:bg-stone-50 transition-colors"
                >
                    <ArrowLeft className="w-4 h-4 text-stone-600" />
                </Link>
                <div>
                    <div className="flex items-center gap-2">
                        <Edit2 className="w-6 h-6 text-green-600" />
                        <h1 className="text-2xl font-bold text-stone-800">Modifica Cliente</h1>
                    </div>
                    <p className="text-stone-500 text-sm mt-0.5">
                        Aggiorna i dati del cliente
                    </p>
                </div>
            </div>

            <form onSubmit={handleSubmit} className="space-y-6">
                {error && (
                    <div className="bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded-xl text-sm">
                        {error}
                    </div>
                )}

                <div className="bg-white rounded-2xl border border-stone-100 p-6">
                    <h2 className="font-semibold text-stone-700 mb-4 text-sm uppercase tracking-wide">Anagrafica</h2>
                    <div className="grid grid-cols-2 gap-4">
                        <div>
                            <label className="block text-sm font-medium text-stone-700 mb-1.5">Nome <span className="text-red-500">*</span></label>
                            <input type="text" name="nome" value={form.nome} onChange={handleChange} required className="w-full px-4 py-2.5 border border-stone-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-green-400 focus:border-transparent text-stone-800 transition-all" />
                        </div>
                        <div>
                            <label className="block text-sm font-medium text-stone-700 mb-1.5">Cognome <span className="text-red-500">*</span></label>
                            <input type="text" name="cognome" value={form.cognome} onChange={handleChange} required className="w-full px-4 py-2.5 border border-stone-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-green-400 focus:border-transparent text-stone-800 transition-all" />
                        </div>
                    </div>
                </div>

                <div className="bg-white rounded-2xl border border-stone-100 p-6">
                    <h2 className="font-semibold text-stone-700 mb-4 text-sm uppercase tracking-wide">Contatti</h2>
                    <div className="space-y-4">
                        <div>
                            <label className="block text-sm font-medium text-stone-700 mb-1.5">Email</label>
                            <input type="email" name="email" value={form.email} onChange={handleChange} className="w-full px-4 py-2.5 border border-stone-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-green-400 focus:border-transparent text-stone-800 transition-all" />
                        </div>
                        <div>
                            <label className="block text-sm font-medium text-stone-700 mb-1.5">Telefono</label>
                            <input type="tel" name="telefono" value={form.telefono} onChange={handleChange} className="w-full px-4 py-2.5 border border-stone-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-green-400 focus:border-transparent text-stone-800 transition-all" />
                        </div>
                    </div>
                </div>

                <div className="bg-white rounded-2xl border border-stone-100 p-6">
                    <h2 className="font-semibold text-stone-700 mb-4 text-sm uppercase tracking-wide">Indirizzo Giardino</h2>
                    <div className="space-y-4">
                        <div>
                            <label className="block text-sm font-medium text-stone-700 mb-1.5">Indirizzo</label>
                            <input type="text" name="indirizzo" value={form.indirizzo} onChange={handleChange} className="w-full px-4 py-2.5 border border-stone-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-green-400 focus:border-transparent text-stone-800 transition-all" />
                        </div>
                        <div className="grid grid-cols-2 gap-4">
                            <div>
                                <label className="block text-sm font-medium text-stone-700 mb-1.5">Latitudine</label>
                                <input type="number" name="lat" value={form.lat} onChange={handleChange} step="any" className="w-full px-4 py-2.5 border border-stone-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-green-400 focus:border-transparent text-stone-800 transition-all" />
                            </div>
                            <div>
                                <label className="block text-sm font-medium text-stone-700 mb-1.5">Longitudine</label>
                                <input type="number" name="lng" value={form.lng} onChange={handleChange} step="any" className="w-full px-4 py-2.5 border border-stone-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-green-400 focus:border-transparent text-stone-800 transition-all" />
                            </div>
                        </div>
                    </div>
                </div>

                <div className="bg-white rounded-2xl border border-stone-100 p-6">
                    <h2 className="font-semibold text-stone-700 mb-4 text-sm uppercase tracking-wide">Note</h2>
                    <textarea name="note" value={form.note} onChange={handleChange} rows={3} className="w-full px-4 py-2.5 border border-stone-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-green-400 focus:border-transparent text-stone-800 transition-all resize-none" />
                </div>

                <div className="flex items-center gap-3">
                    <button type="submit" disabled={loading} className="flex items-center gap-2 bg-green-600 hover:bg-green-700 disabled:bg-green-400 text-white px-6 py-2.5 rounded-xl font-medium transition-all duration-200 shadow-sm hover:shadow-md">
                        {loading ? <Loader2 className="w-4 h-4 animate-spin" /> : <Save className="w-4 h-4" />}
                        {loading ? "Salvataggio..." : "Salva Modifiche"}
                    </button>
                    <Link href={`/clienti/${clienteId}`} className="px-6 py-2.5 rounded-xl font-medium text-stone-600 hover:bg-stone-100 transition-colors">
                        Annulla
                    </Link>
                </div>
            </form>
        </div>
    );
}

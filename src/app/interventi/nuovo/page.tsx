"use client";

import { useState, useEffect, useCallback } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import Link from "next/link";
import { ArrowLeft, Save, Loader2, PlusCircle } from "lucide-react";
import type { Cliente } from "@/db/schema";
import { Suspense } from "react";

const tipiIntervento = ["Manutenzione", "Potatura", "Irrigazione", "Piantumazione", "Trattamento", "Altro"];

function NuovoInterventoForm() {
    const router = useRouter();
    const searchParams = useSearchParams();
    const preselectedClienteId = searchParams.get("clienteId") || "";

    const [loading, setLoading] = useState(false);
    const [error, setError] = useState("");
    const [clienti, setClienti] = useState<Cliente[]>([]);
    const [form, setForm] = useState({
        clienteId: preselectedClienteId,
        data: new Date().toISOString().split("T")[0],
        descrizione: "",
        tipo: "Manutenzione",
        costo: "",
        note: "",
    });

    const fetchClienti = useCallback(async () => {
        try {
            const res = await fetch("/api/clienti");
            const data = await res.json();
            setClienti(data);
        } catch (e) {
            console.error(e);
        }
    }, []);

    useEffect(() => {
        fetchClienti();
    }, [fetchClienti]);

    const handleChange = (
        e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>
    ) => {
        setForm((prev) => ({ ...prev, [e.target.name]: e.target.value }));
    };

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        setLoading(true);
        setError("");

        try {
            const res = await fetch("/api/interventi", {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({
                    ...form,
                    costo: form.costo ? parseFloat(form.costo) : null,
                }),
            });

            if (!res.ok) {
                const data = await res.json();
                throw new Error(data.error || "Errore nella creazione");
            }

            const intervento = await res.json();
            router.push(`/interventi/${intervento.id}`);
        } catch (err: unknown) {
            setError(err instanceof Error ? err.message : "Errore sconosciuto");
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="p-8 animate-fade-in max-w-2xl">
            {/* Header */}
            <div className="flex items-center gap-4 mb-8">
                <Link
                    href={preselectedClienteId ? `/clienti/${preselectedClienteId}` : "/interventi"}
                    className="w-9 h-9 bg-white border border-stone-200 rounded-xl flex items-center justify-center hover:bg-stone-50 transition-colors"
                >
                    <ArrowLeft className="w-4 h-4 text-stone-600" />
                </Link>
                <div>
                    <div className="flex items-center gap-2">
                        <PlusCircle className="w-6 h-6 text-green-600" />
                        <h1 className="text-2xl font-bold text-stone-800">Nuovo Intervento</h1>
                    </div>
                    <p className="text-stone-500 text-sm mt-0.5">
                        Registra un nuovo intervento di manutenzione
                    </p>
                </div>
            </div>

            <form onSubmit={handleSubmit} className="space-y-6">
                {error && (
                    <div className="bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded-xl text-sm">
                        {error}
                    </div>
                )}

                {/* Cliente e Data */}
                <div className="bg-white rounded-2xl border border-stone-100 p-6">
                    <h2 className="font-semibold text-stone-700 mb-4 text-sm uppercase tracking-wide">
                        Riferimento
                    </h2>
                    <div className="space-y-4">
                        <div>
                            <label className="block text-sm font-medium text-stone-700 mb-1.5">
                                Cliente <span className="text-red-500">*</span>
                            </label>
                            <select
                                name="clienteId"
                                value={form.clienteId}
                                onChange={handleChange}
                                required
                                className="w-full px-4 py-2.5 border border-stone-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-green-400 focus:border-transparent text-stone-800 transition-all bg-white"
                            >
                                <option value="">Seleziona un cliente...</option>
                                {clienti.map((c) => (
                                    <option key={c.id} value={c.id}>
                                        {c.nome} {c.cognome}
                                    </option>
                                ))}
                            </select>
                        </div>
                        <div>
                            <label className="block text-sm font-medium text-stone-700 mb-1.5">
                                Data Intervento <span className="text-red-500">*</span>
                            </label>
                            <input
                                type="date"
                                name="data"
                                value={form.data}
                                onChange={handleChange}
                                required
                                className="w-full px-4 py-2.5 border border-stone-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-green-400 focus:border-transparent text-stone-800 transition-all"
                            />
                        </div>
                    </div>
                </div>

                {/* Dettagli */}
                <div className="bg-white rounded-2xl border border-stone-100 p-6">
                    <h2 className="font-semibold text-stone-700 mb-4 text-sm uppercase tracking-wide">
                        Dettagli Lavoro
                    </h2>
                    <div className="space-y-4">
                        <div>
                            <label className="block text-sm font-medium text-stone-700 mb-1.5">
                                Tipo di Intervento <span className="text-red-500">*</span>
                            </label>
                            <div className="grid grid-cols-3 gap-2">
                                {tipiIntervento.map((tipo) => (
                                    <button
                                        key={tipo}
                                        type="button"
                                        onClick={() => setForm((prev) => ({ ...prev, tipo }))}
                                        className={`py-2 px-3 rounded-xl text-sm font-medium border transition-all ${form.tipo === tipo
                                                ? "bg-green-600 text-white border-green-600 shadow-sm"
                                                : "bg-white text-stone-600 border-stone-200 hover:border-green-300 hover:text-green-700"
                                            }`}
                                    >
                                        {tipo}
                                    </button>
                                ))}
                            </div>
                        </div>
                        <div>
                            <label className="block text-sm font-medium text-stone-700 mb-1.5">
                                Descrizione <span className="text-red-500">*</span>
                            </label>
                            <textarea
                                name="descrizione"
                                value={form.descrizione}
                                onChange={handleChange}
                                required
                                rows={3}
                                placeholder="Descrivi il lavoro svolto..."
                                className="w-full px-4 py-2.5 border border-stone-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-green-400 focus:border-transparent text-stone-800 placeholder-stone-300 transition-all resize-none"
                            />
                        </div>
                        <div>
                            <label className="block text-sm font-medium text-stone-700 mb-1.5">
                                Costo (€)
                            </label>
                            <input
                                type="number"
                                name="costo"
                                value={form.costo}
                                onChange={handleChange}
                                min="0"
                                step="0.01"
                                placeholder="0.00"
                                className="w-full px-4 py-2.5 border border-stone-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-green-400 focus:border-transparent text-stone-800 placeholder-stone-300 transition-all"
                            />
                        </div>
                    </div>
                </div>

                {/* Note */}
                <div className="bg-white rounded-2xl border border-stone-100 p-6">
                    <h2 className="font-semibold text-stone-700 mb-4 text-sm uppercase tracking-wide">
                        Note
                    </h2>
                    <textarea
                        name="note"
                        value={form.note}
                        onChange={handleChange}
                        rows={3}
                        placeholder="Note aggiuntive sull'intervento..."
                        className="w-full px-4 py-2.5 border border-stone-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-green-400 focus:border-transparent text-stone-800 placeholder-stone-300 transition-all resize-none"
                    />
                </div>

                {/* Actions */}
                <div className="flex items-center gap-3">
                    <button
                        type="submit"
                        disabled={loading}
                        className="flex items-center gap-2 bg-green-600 hover:bg-green-700 disabled:bg-green-400 text-white px-6 py-2.5 rounded-xl font-medium transition-all duration-200 shadow-sm hover:shadow-md"
                    >
                        {loading ? (
                            <Loader2 className="w-4 h-4 animate-spin" />
                        ) : (
                            <Save className="w-4 h-4" />
                        )}
                        {loading ? "Salvataggio..." : "Salva Intervento"}
                    </button>
                    <Link
                        href="/interventi"
                        className="px-6 py-2.5 rounded-xl font-medium text-stone-600 hover:bg-stone-100 transition-colors"
                    >
                        Annulla
                    </Link>
                </div>
            </form>
        </div>
    );
}

export default function NuovoInterventoPage() {
    return (
        <Suspense fallback={<div className="flex items-center justify-center min-h-screen"><Loader2 className="w-8 h-8 text-green-500 animate-spin" /></div>}>
            <NuovoInterventoForm />
        </Suspense>
    );
}

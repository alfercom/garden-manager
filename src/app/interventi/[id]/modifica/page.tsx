"use client";

import { useState, useEffect, useCallback } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { ArrowLeft, Save, Loader2, Edit2 } from "lucide-react";

const tipiIntervento = ["Manutenzione", "Potatura", "Irrigazione", "Piantumazione", "Trattamento", "Altro"];

type InterventoData = {
    data: string;
    descrizione: string;
    tipo: string;
    costo: string | null;
    note: string | null;
};

export default function ModificaInterventoPage({
    params,
}: {
    params: Promise<{ id: string }>;
}) {
    const router = useRouter();
    const [loading, setLoading] = useState(false);
    const [fetching, setFetching] = useState(true);
    const [error, setError] = useState("");
    const [interventoId, setInterventoId] = useState<string>("");
    const [form, setForm] = useState({
        data: "",
        descrizione: "",
        tipo: "Manutenzione",
        costo: "",
        note: "",
    });

    useEffect(() => {
        params.then(({ id }) => setInterventoId(id));
    }, [params]);

    const fetchIntervento = useCallback(async () => {
        if (!interventoId) return;
        setFetching(true);
        try {
            const res = await fetch(`/api/interventi/${interventoId}`);
            const data: InterventoData = await res.json();
            setForm({
                data: new Date(data.data).toISOString().split("T")[0],
                descrizione: data.descrizione || "",
                tipo: data.tipo || "Manutenzione",
                costo: data.costo || "",
                note: data.note || "",
            });
        } catch (e) {
            console.error(e);
        } finally {
            setFetching(false);
        }
    }, [interventoId]);

    useEffect(() => {
        fetchIntervento();
    }, [fetchIntervento]);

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
            const res = await fetch(`/api/interventi/${interventoId}`, {
                method: "PUT",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({
                    ...form,
                    costo: form.costo ? parseFloat(form.costo) : null,
                }),
            });

            if (!res.ok) {
                const data = await res.json();
                throw new Error(data.error || "Errore nell'aggiornamento");
            }

            router.push(`/interventi/${interventoId}`);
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
            <div className="flex items-center gap-4 mb-8">
                <Link
                    href={`/interventi/${interventoId}`}
                    className="w-9 h-9 bg-white border border-stone-200 rounded-xl flex items-center justify-center hover:bg-stone-50 transition-colors"
                >
                    <ArrowLeft className="w-4 h-4 text-stone-600" />
                </Link>
                <div>
                    <div className="flex items-center gap-2">
                        <Edit2 className="w-6 h-6 text-green-600" />
                        <h1 className="text-2xl font-bold text-stone-800">Modifica Intervento</h1>
                    </div>
                    <p className="text-stone-500 text-sm mt-0.5">Aggiorna i dati dell&apos;intervento</p>
                </div>
            </div>

            <form onSubmit={handleSubmit} className="space-y-6">
                {error && (
                    <div className="bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded-xl text-sm">
                        {error}
                    </div>
                )}

                <div className="bg-white rounded-2xl border border-stone-100 p-6">
                    <h2 className="font-semibold text-stone-700 mb-4 text-sm uppercase tracking-wide">Data</h2>
                    <input
                        type="date"
                        name="data"
                        value={form.data}
                        onChange={handleChange}
                        required
                        className="w-full px-4 py-2.5 border border-stone-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-green-400 focus:border-transparent text-stone-800 transition-all"
                    />
                </div>

                <div className="bg-white rounded-2xl border border-stone-100 p-6">
                    <h2 className="font-semibold text-stone-700 mb-4 text-sm uppercase tracking-wide">Tipo di Intervento</h2>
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

                <div className="bg-white rounded-2xl border border-stone-100 p-6">
                    <h2 className="font-semibold text-stone-700 mb-4 text-sm uppercase tracking-wide">Dettagli</h2>
                    <div className="space-y-4">
                        <div>
                            <label className="block text-sm font-medium text-stone-700 mb-1.5">Descrizione <span className="text-red-500">*</span></label>
                            <textarea
                                name="descrizione"
                                value={form.descrizione}
                                onChange={handleChange}
                                required
                                rows={3}
                                className="w-full px-4 py-2.5 border border-stone-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-green-400 focus:border-transparent text-stone-800 transition-all resize-none"
                            />
                        </div>
                        <div>
                            <label className="block text-sm font-medium text-stone-700 mb-1.5">Costo (€)</label>
                            <input
                                type="number"
                                name="costo"
                                value={form.costo}
                                onChange={handleChange}
                                min="0"
                                step="0.01"
                                className="w-full px-4 py-2.5 border border-stone-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-green-400 focus:border-transparent text-stone-800 transition-all"
                            />
                        </div>
                    </div>
                </div>

                <div className="bg-white rounded-2xl border border-stone-100 p-6">
                    <h2 className="font-semibold text-stone-700 mb-4 text-sm uppercase tracking-wide">Note</h2>
                    <textarea
                        name="note"
                        value={form.note}
                        onChange={handleChange}
                        rows={3}
                        className="w-full px-4 py-2.5 border border-stone-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-green-400 focus:border-transparent text-stone-800 transition-all resize-none"
                    />
                </div>

                <div className="flex items-center gap-3">
                    <button
                        type="submit"
                        disabled={loading}
                        className="flex items-center gap-2 bg-green-600 hover:bg-green-700 disabled:bg-green-400 text-white px-6 py-2.5 rounded-xl font-medium transition-all duration-200 shadow-sm hover:shadow-md"
                    >
                        {loading ? <Loader2 className="w-4 h-4 animate-spin" /> : <Save className="w-4 h-4" />}
                        {loading ? "Salvataggio..." : "Salva Modifiche"}
                    </button>
                    <Link href={`/interventi/${interventoId}`} className="px-6 py-2.5 rounded-xl font-medium text-stone-600 hover:bg-stone-100 transition-colors">
                        Annulla
                    </Link>
                </div>
            </form>
        </div>
    );
}

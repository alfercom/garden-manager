"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { ArrowLeft, Save, Loader2, UserPlus } from "lucide-react";

export default function NuovoClientePage() {
    const router = useRouter();
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState("");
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
            const res = await fetch("/api/clienti", {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({
                    ...form,
                    lat: form.lat ? parseFloat(form.lat) : null,
                    lng: form.lng ? parseFloat(form.lng) : null,
                }),
            });

            if (!res.ok) {
                const data = await res.json();
                throw new Error(data.error || "Errore nella creazione");
            }

            const cliente = await res.json();
            router.push(`/clienti/${cliente.id}`);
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
                    href="/clienti"
                    className="w-9 h-9 bg-white border border-stone-200 rounded-xl flex items-center justify-center hover:bg-stone-50 transition-colors"
                >
                    <ArrowLeft className="w-4 h-4 text-stone-600" />
                </Link>
                <div>
                    <div className="flex items-center gap-2">
                        <UserPlus className="w-6 h-6 text-green-600" />
                        <h1 className="text-2xl font-bold text-stone-800">Nuovo Cliente</h1>
                    </div>
                    <p className="text-stone-500 text-sm mt-0.5">
                        Inserisci i dati del nuovo cliente
                    </p>
                </div>
            </div>

            <form onSubmit={handleSubmit} className="space-y-6">
                {error && (
                    <div className="bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded-xl text-sm">
                        {error}
                    </div>
                )}

                {/* Anagrafica */}
                <div className="bg-white rounded-2xl border border-stone-100 p-6">
                    <h2 className="font-semibold text-stone-700 mb-4 text-sm uppercase tracking-wide">
                        Anagrafica
                    </h2>
                    <div className="grid grid-cols-2 gap-4">
                        <div>
                            <label className="block text-sm font-medium text-stone-700 mb-1.5">
                                Nome <span className="text-red-500">*</span>
                            </label>
                            <input
                                type="text"
                                name="nome"
                                value={form.nome}
                                onChange={handleChange}
                                required
                                placeholder="Mario"
                                className="w-full px-4 py-2.5 border border-stone-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-green-400 focus:border-transparent text-stone-800 placeholder-stone-300 transition-all"
                            />
                        </div>
                        <div>
                            <label className="block text-sm font-medium text-stone-700 mb-1.5">
                                Cognome <span className="text-red-500">*</span>
                            </label>
                            <input
                                type="text"
                                name="cognome"
                                value={form.cognome}
                                onChange={handleChange}
                                required
                                placeholder="Rossi"
                                className="w-full px-4 py-2.5 border border-stone-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-green-400 focus:border-transparent text-stone-800 placeholder-stone-300 transition-all"
                            />
                        </div>
                    </div>
                </div>

                {/* Contatti */}
                <div className="bg-white rounded-2xl border border-stone-100 p-6">
                    <h2 className="font-semibold text-stone-700 mb-4 text-sm uppercase tracking-wide">
                        Contatti
                    </h2>
                    <div className="space-y-4">
                        <div>
                            <label className="block text-sm font-medium text-stone-700 mb-1.5">
                                Email
                            </label>
                            <input
                                type="email"
                                name="email"
                                value={form.email}
                                onChange={handleChange}
                                placeholder="mario.rossi@email.com"
                                className="w-full px-4 py-2.5 border border-stone-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-green-400 focus:border-transparent text-stone-800 placeholder-stone-300 transition-all"
                            />
                        </div>
                        <div>
                            <label className="block text-sm font-medium text-stone-700 mb-1.5">
                                Telefono
                            </label>
                            <input
                                type="tel"
                                name="telefono"
                                value={form.telefono}
                                onChange={handleChange}
                                placeholder="+39 333 1234567"
                                className="w-full px-4 py-2.5 border border-stone-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-green-400 focus:border-transparent text-stone-800 placeholder-stone-300 transition-all"
                            />
                        </div>
                    </div>
                </div>

                {/* Indirizzo e Mappa */}
                <div className="bg-white rounded-2xl border border-stone-100 p-6">
                    <h2 className="font-semibold text-stone-700 mb-4 text-sm uppercase tracking-wide">
                        Indirizzo Giardino
                    </h2>
                    <div className="space-y-4">
                        <div>
                            <label className="block text-sm font-medium text-stone-700 mb-1.5">
                                Indirizzo
                            </label>
                            <input
                                type="text"
                                name="indirizzo"
                                value={form.indirizzo}
                                onChange={handleChange}
                                placeholder="Via Roma 1, Milano"
                                className="w-full px-4 py-2.5 border border-stone-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-green-400 focus:border-transparent text-stone-800 placeholder-stone-300 transition-all"
                            />
                        </div>
                        <div className="grid grid-cols-2 gap-4">
                            <div>
                                <label className="block text-sm font-medium text-stone-700 mb-1.5">
                                    Latitudine
                                </label>
                                <input
                                    type="number"
                                    name="lat"
                                    value={form.lat}
                                    onChange={handleChange}
                                    placeholder="45.4642"
                                    step="any"
                                    className="w-full px-4 py-2.5 border border-stone-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-green-400 focus:border-transparent text-stone-800 placeholder-stone-300 transition-all"
                                />
                            </div>
                            <div>
                                <label className="block text-sm font-medium text-stone-700 mb-1.5">
                                    Longitudine
                                </label>
                                <input
                                    type="number"
                                    name="lng"
                                    value={form.lng}
                                    onChange={handleChange}
                                    placeholder="9.1900"
                                    step="any"
                                    className="w-full px-4 py-2.5 border border-stone-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-green-400 focus:border-transparent text-stone-800 placeholder-stone-300 transition-all"
                                />
                            </div>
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
                        placeholder="Note aggiuntive sul cliente o sul giardino..."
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
                        {loading ? "Salvataggio..." : "Salva Cliente"}
                    </button>
                    <Link
                        href="/clienti"
                        className="px-6 py-2.5 rounded-xl font-medium text-stone-600 hover:bg-stone-100 transition-colors"
                    >
                        Annulla
                    </Link>
                </div>
            </form>
        </div>
    );
}

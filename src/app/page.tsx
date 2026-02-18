import Link from "next/link";
import { db } from "@/db";
import { clienti, interventi } from "@/db/schema";
import { desc, count, sql } from "drizzle-orm";
import {
  Users,
  Wrench,
  TrendingUp,
  Calendar,
  ArrowRight,
  Leaf,
  Euro,
} from "lucide-react";

async function getDashboardData() {
  try {
    const [totalClienti] = await db.select({ count: count() }).from(clienti);
    const [totalInterventi] = await db.select({ count: count() }).from(interventi);
    const [totalFatturato] = await db
      .select({ sum: sql<string>`COALESCE(SUM(costo), 0)` })
      .from(interventi);

    const recentInterventi = await db
      .select({
        id: interventi.id,
        data: interventi.data,
        tipo: interventi.tipo,
        descrizione: interventi.descrizione,
        costo: interventi.costo,
        clienteNome: clienti.nome,
        clienteCognome: clienti.cognome,
      })
      .from(interventi)
      .leftJoin(clienti, sql`${interventi.clienteId} = ${clienti.id}`)
      .orderBy(desc(interventi.data))
      .limit(5);

    const recentClienti = await db
      .select()
      .from(clienti)
      .orderBy(desc(clienti.createdAt))
      .limit(4);

    return {
      totalClienti: totalClienti.count,
      totalInterventi: totalInterventi.count,
      totalFatturato: parseFloat(totalFatturato.sum || "0"),
      recentInterventi,
      recentClienti,
    };
  } catch {
    return {
      totalClienti: 0,
      totalInterventi: 0,
      totalFatturato: 0,
      recentInterventi: [],
      recentClienti: [],
    };
  }
}

const tipoColors: Record<string, string> = {
  Manutenzione: "bg-blue-100 text-blue-700",
  Potatura: "bg-green-100 text-green-700",
  Irrigazione: "bg-cyan-100 text-cyan-700",
  Piantumazione: "bg-emerald-100 text-emerald-700",
  Trattamento: "bg-orange-100 text-orange-700",
  Altro: "bg-stone-100 text-stone-600",
};

export default async function DashboardPage() {
  const data = await getDashboardData();

  const stats = [
    {
      label: "Clienti Totali",
      value: data.totalClienti,
      icon: Users,
      color: "bg-green-500",
      bg: "bg-green-50",
      href: "/clienti",
    },
    {
      label: "Interventi Totali",
      value: data.totalInterventi,
      icon: Wrench,
      color: "bg-emerald-500",
      bg: "bg-emerald-50",
      href: "/interventi",
    },
    {
      label: "Fatturato Totale",
      value: `€ ${data.totalFatturato.toLocaleString("it-IT", { minimumFractionDigits: 2 })}`,
      icon: Euro,
      color: "bg-green-700",
      bg: "bg-green-50",
      href: "/interventi",
    },
    {
      label: "Media per Intervento",
      value:
        data.totalInterventi > 0
          ? `€ ${(data.totalFatturato / data.totalInterventi).toLocaleString("it-IT", { minimumFractionDigits: 2 })}`
          : "€ 0,00",
      icon: TrendingUp,
      color: "bg-emerald-700",
      bg: "bg-emerald-50",
      href: "/interventi",
    },
  ];

  return (
    <div className="p-8 animate-fade-in">
      {/* Header */}
      <div className="mb-8">
        <div className="flex items-center gap-3 mb-2">
          <div className="w-8 h-8 bg-green-500 rounded-lg flex items-center justify-center">
            <Leaf className="w-5 h-5 text-white" />
          </div>
          <h1 className="text-3xl font-bold text-stone-800">Dashboard</h1>
        </div>
        <p className="text-stone-500 ml-11">
          Panoramica generale della tua attività di giardinaggio
        </p>
      </div>

      {/* Stats Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-4 gap-5 mb-8">
        {stats.map(({ label, value, icon: Icon, color, bg, href }) => (
          <Link
            key={label}
            href={href}
            className="group bg-white rounded-2xl p-6 shadow-sm border border-stone-100 hover:shadow-md hover:border-green-200 transition-all duration-200"
          >
            <div className="flex items-start justify-between mb-4">
              <div className={`w-12 h-12 ${bg} rounded-xl flex items-center justify-center`}>
                <Icon className={`w-6 h-6 ${color.replace("bg-", "text-")}`} />
              </div>
              <ArrowRight className="w-4 h-4 text-stone-300 group-hover:text-green-500 group-hover:translate-x-1 transition-all duration-200" />
            </div>
            <p className="text-2xl font-bold text-stone-800 mb-1">{value}</p>
            <p className="text-sm text-stone-500">{label}</p>
          </Link>
        ))}
      </div>

      <div className="grid grid-cols-1 xl:grid-cols-2 gap-6">
        {/* Recent Interventions */}
        <div className="bg-white rounded-2xl shadow-sm border border-stone-100 overflow-hidden">
          <div className="flex items-center justify-between px-6 py-4 border-b border-stone-100">
            <div className="flex items-center gap-2">
              <Calendar className="w-5 h-5 text-green-600" />
              <h2 className="font-semibold text-stone-800">Ultimi Interventi</h2>
            </div>
            <Link
              href="/interventi"
              className="text-sm text-green-600 hover:text-green-700 font-medium flex items-center gap-1 hover:gap-2 transition-all"
            >
              Vedi tutti <ArrowRight className="w-3 h-3" />
            </Link>
          </div>
          <div className="divide-y divide-stone-50">
            {data.recentInterventi.length === 0 ? (
              <div className="px-6 py-8 text-center text-stone-400">
                <Wrench className="w-8 h-8 mx-auto mb-2 opacity-40" />
                <p className="text-sm">Nessun intervento registrato</p>
              </div>
            ) : (
              data.recentInterventi.map((int) => (
                <Link
                  key={int.id}
                  href={`/interventi/${int.id}`}
                  className="flex items-center gap-4 px-6 py-4 hover:bg-stone-50 transition-colors"
                >
                  <div className="flex-1 min-w-0">
                    <p className="font-medium text-stone-800 text-sm truncate">
                      {int.clienteNome} {int.clienteCognome}
                    </p>
                    <p className="text-xs text-stone-400 truncate mt-0.5">
                      {int.descrizione}
                    </p>
                  </div>
                  <div className="flex flex-col items-end gap-1 shrink-0">
                    <span
                      className={`text-xs px-2 py-0.5 rounded-full font-medium ${tipoColors[int.tipo] || tipoColors.Altro
                        }`}
                    >
                      {int.tipo}
                    </span>
                    <span className="text-xs text-stone-400">
                      {new Date(int.data).toLocaleDateString("it-IT")}
                    </span>
                  </div>
                </Link>
              ))
            )}
          </div>
        </div>

        {/* Recent Clients */}
        <div className="bg-white rounded-2xl shadow-sm border border-stone-100 overflow-hidden">
          <div className="flex items-center justify-between px-6 py-4 border-b border-stone-100">
            <div className="flex items-center gap-2">
              <Users className="w-5 h-5 text-green-600" />
              <h2 className="font-semibold text-stone-800">Clienti Recenti</h2>
            </div>
            <Link
              href="/clienti"
              className="text-sm text-green-600 hover:text-green-700 font-medium flex items-center gap-1 hover:gap-2 transition-all"
            >
              Vedi tutti <ArrowRight className="w-3 h-3" />
            </Link>
          </div>
          <div className="divide-y divide-stone-50">
            {data.recentClienti.length === 0 ? (
              <div className="px-6 py-8 text-center text-stone-400">
                <Users className="w-8 h-8 mx-auto mb-2 opacity-40" />
                <p className="text-sm">Nessun cliente registrato</p>
              </div>
            ) : (
              data.recentClienti.map((cliente) => (
                <Link
                  key={cliente.id}
                  href={`/clienti/${cliente.id}`}
                  className="flex items-center gap-4 px-6 py-4 hover:bg-stone-50 transition-colors"
                >
                  <div className="w-10 h-10 bg-green-100 rounded-full flex items-center justify-center shrink-0">
                    <span className="text-green-700 font-bold text-sm">
                      {cliente.nome[0]}
                      {cliente.cognome[0]}
                    </span>
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="font-medium text-stone-800 text-sm">
                      {cliente.nome} {cliente.cognome}
                    </p>
                    <p className="text-xs text-stone-400 truncate mt-0.5">
                      {cliente.indirizzo || cliente.email || "—"}
                    </p>
                  </div>
                  <ArrowRight className="w-4 h-4 text-stone-300 shrink-0" />
                </Link>
              ))
            )}
          </div>
        </div>
      </div>
    </div>
  );
}

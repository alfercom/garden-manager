import { db } from "@/db";
import { interventi, clienti } from "@/db/schema";
import { eq, desc } from "drizzle-orm";
import { NextRequest, NextResponse } from "next/server";

export async function GET(req: NextRequest) {
    try {
        const { searchParams } = new URL(req.url);
        const clienteId = searchParams.get("clienteId");

        const query = db
            .select({
                id: interventi.id,
                clienteId: interventi.clienteId,
                data: interventi.data,
                descrizione: interventi.descrizione,
                tipo: interventi.tipo,
                costo: interventi.costo,
                note: interventi.note,
                createdAt: interventi.createdAt,
                clienteNome: clienti.nome,
                clienteCognome: clienti.cognome,
            })
            .from(interventi)
            .leftJoin(clienti, eq(interventi.clienteId, clienti.id))
            .orderBy(desc(interventi.data));

        if (clienteId) {
            const result = await query.where(eq(interventi.clienteId, parseInt(clienteId)));
            return NextResponse.json(result);
        }

        const result = await query;
        return NextResponse.json(result);
    } catch (error) {
        console.error(error);
        return NextResponse.json({ error: "Errore nel recupero degli interventi" }, { status: 500 });
    }
}

export async function POST(req: NextRequest) {
    try {
        const body = await req.json();
        const { clienteId, data, descrizione, tipo, costo, note } = body;

        if (!clienteId || !data || !descrizione || !tipo) {
            return NextResponse.json(
                { error: "clienteId, data, descrizione e tipo sono obbligatori" },
                { status: 400 }
            );
        }

        const [newIntervento] = await db
            .insert(interventi)
            .values({
                clienteId: parseInt(clienteId),
                data: new Date(data),
                descrizione,
                tipo,
                costo: costo ? costo.toString() : null,
                note,
            })
            .returning();

        return NextResponse.json(newIntervento, { status: 201 });
    } catch (error) {
        console.error(error);
        return NextResponse.json({ error: "Errore nella creazione dell'intervento" }, { status: 500 });
    }
}

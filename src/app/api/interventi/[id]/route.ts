import { db } from "@/db";
import { interventi, clienti } from "@/db/schema";
import { eq } from "drizzle-orm";
import { NextRequest, NextResponse } from "next/server";

export async function GET(
    _req: NextRequest,
    { params }: { params: Promise<{ id: string }> }
) {
    try {
        const { id } = await params;
        const [result] = await db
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
                clienteIndirizzo: clienti.indirizzo,
                clienteLat: clienti.lat,
                clienteLng: clienti.lng,
            })
            .from(interventi)
            .leftJoin(clienti, eq(interventi.clienteId, clienti.id))
            .where(eq(interventi.id, parseInt(id)));

        if (!result) {
            return NextResponse.json({ error: "Intervento non trovato" }, { status: 404 });
        }

        return NextResponse.json(result);
    } catch (error) {
        console.error(error);
        return NextResponse.json({ error: "Errore nel recupero dell'intervento" }, { status: 500 });
    }
}

export async function PUT(
    req: NextRequest,
    { params }: { params: Promise<{ id: string }> }
) {
    try {
        const { id } = await params;
        const body = await req.json();
        const { data, descrizione, tipo, costo, note } = body;

        const [updated] = await db
            .update(interventi)
            .set({
                data: data ? new Date(data) : undefined,
                descrizione,
                tipo,
                costo: costo ? costo.toString() : null,
                note,
            })
            .where(eq(interventi.id, parseInt(id)))
            .returning();

        if (!updated) {
            return NextResponse.json({ error: "Intervento non trovato" }, { status: 404 });
        }

        return NextResponse.json(updated);
    } catch (error) {
        console.error(error);
        return NextResponse.json({ error: "Errore nell'aggiornamento dell'intervento" }, { status: 500 });
    }
}

export async function DELETE(
    _req: NextRequest,
    { params }: { params: Promise<{ id: string }> }
) {
    try {
        const { id } = await params;
        await db.delete(interventi).where(eq(interventi.id, parseInt(id)));
        return NextResponse.json({ success: true });
    } catch (error) {
        console.error(error);
        return NextResponse.json({ error: "Errore nell'eliminazione dell'intervento" }, { status: 500 });
    }
}

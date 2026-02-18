import { db } from "@/db";
import { clienti } from "@/db/schema";
import { eq } from "drizzle-orm";
import { NextRequest, NextResponse } from "next/server";

export async function GET(
    _req: NextRequest,
    { params }: { params: Promise<{ id: string }> }
) {
    try {
        const { id } = await params;
        const [cliente] = await db
            .select()
            .from(clienti)
            .where(eq(clienti.id, parseInt(id)));

        if (!cliente) {
            return NextResponse.json({ error: "Cliente non trovato" }, { status: 404 });
        }

        return NextResponse.json(cliente);
    } catch (error) {
        console.error(error);
        return NextResponse.json({ error: "Errore nel recupero del cliente" }, { status: 500 });
    }
}

export async function PUT(
    req: NextRequest,
    { params }: { params: Promise<{ id: string }> }
) {
    try {
        const { id } = await params;
        const body = await req.json();
        const { nome, cognome, email, telefono, indirizzo, lat, lng, note } = body;

        const [updated] = await db
            .update(clienti)
            .set({ nome, cognome, email, telefono, indirizzo, lat, lng, note })
            .where(eq(clienti.id, parseInt(id)))
            .returning();

        if (!updated) {
            return NextResponse.json({ error: "Cliente non trovato" }, { status: 404 });
        }

        return NextResponse.json(updated);
    } catch (error) {
        console.error(error);
        return NextResponse.json({ error: "Errore nell'aggiornamento del cliente" }, { status: 500 });
    }
}

export async function DELETE(
    _req: NextRequest,
    { params }: { params: Promise<{ id: string }> }
) {
    try {
        const { id } = await params;
        await db.delete(clienti).where(eq(clienti.id, parseInt(id)));
        return NextResponse.json({ success: true });
    } catch (error) {
        console.error(error);
        return NextResponse.json({ error: "Errore nell'eliminazione del cliente" }, { status: 500 });
    }
}

import { db } from "@/db";
import { clienti } from "@/db/schema";
import { eq } from "drizzle-orm";
import { NextRequest, NextResponse } from "next/server";

export async function GET() {
    try {
        const result = await db.select().from(clienti).orderBy(clienti.cognome);
        return NextResponse.json(result);
    } catch (error) {
        console.error(error);
        return NextResponse.json({ error: "Errore nel recupero dei clienti" }, { status: 500 });
    }
}

export async function POST(req: NextRequest) {
    try {
        const body = await req.json();
        const { nome, cognome, email, telefono, indirizzo, lat, lng, note } = body;

        if (!nome || !cognome) {
            return NextResponse.json({ error: "Nome e cognome sono obbligatori" }, { status: 400 });
        }

        const [newCliente] = await db
            .insert(clienti)
            .values({ nome, cognome, email, telefono, indirizzo, lat, lng, note })
            .returning();

        return NextResponse.json(newCliente, { status: 201 });
    } catch (error) {
        console.error(error);
        return NextResponse.json({ error: "Errore nella creazione del cliente" }, { status: 500 });
    }
}

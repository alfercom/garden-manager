import {
  pgTable,
  serial,
  text,
  varchar,
  doublePrecision,
  timestamp,
  integer,
  decimal,
  pgEnum,
} from "drizzle-orm/pg-core";
import { relations } from "drizzle-orm";

export const tipoIntervento = pgEnum("tipo_intervento", [
  "Manutenzione",
  "Potatura",
  "Irrigazione",
  "Piantumazione",
  "Trattamento",
  "Altro",
]);

export const clienti = pgTable("clienti", {
  id: serial("id").primaryKey(),
  nome: varchar("nome", { length: 100 }).notNull(),
  cognome: varchar("cognome", { length: 100 }).notNull(),
  email: varchar("email", { length: 255 }),
  telefono: varchar("telefono", { length: 30 }),
  indirizzo: text("indirizzo"),
  lat: doublePrecision("lat"),
  lng: doublePrecision("lng"),
  note: text("note"),
  createdAt: timestamp("created_at").defaultNow().notNull(),
});

export const interventi = pgTable("interventi", {
  id: serial("id").primaryKey(),
  clienteId: integer("cliente_id")
    .notNull()
    .references(() => clienti.id, { onDelete: "cascade" }),
  data: timestamp("data").notNull(),
  descrizione: text("descrizione").notNull(),
  tipo: tipoIntervento("tipo").notNull(),
  costo: decimal("costo", { precision: 10, scale: 2 }),
  note: text("note"),
  createdAt: timestamp("created_at").defaultNow().notNull(),
});

export const clientiRelations = relations(clienti, ({ many }) => ({
  interventi: many(interventi),
}));

export const interventiRelations = relations(interventi, ({ one }) => ({
  cliente: one(clienti, {
    fields: [interventi.clienteId],
    references: [clienti.id],
  }),
}));

export type Cliente = typeof clienti.$inferSelect;
export type NewCliente = typeof clienti.$inferInsert;
export type Intervento = typeof interventi.$inferSelect;
export type NewIntervento = typeof interventi.$inferInsert;
export type TipoIntervento = (typeof tipoIntervento.enumValues)[number];

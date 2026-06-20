import { pgTable, text, boolean, timestamp, uuid, integer, date } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod/v4";
import { usersTable } from "./users";
import { templesTable } from "./temples";

export const pilgrimagePlansTable = pgTable("pilgrimage_plans", {
  id: uuid("id").primaryKey().defaultRandom(),
  userId: uuid("user_id").references(() => usersTable.id, { onDelete: "cascade" }).notNull(),
  name: text("name").notNull(),
  description: text("description"),
  startDate: date("start_date", { mode: "string" }),
  endDate: date("end_date", { mode: "string" }),
  transportMode: text("transport_mode"),
  status: text("status").notNull().default("PLANNED"),
  createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
});

export const insertPilgrimageSchema = createInsertSchema(pilgrimagePlansTable).omit({ id: true, createdAt: true });
export type InsertPilgrimage = z.infer<typeof insertPilgrimageSchema>;
export type Pilgrimage = typeof pilgrimagePlansTable.$inferSelect;

export const pilgrimageStopsTable = pgTable("pilgrimage_stops", {
  id: uuid("id").primaryKey().defaultRandom(),
  pilgrimageId: uuid("pilgrimage_id").references(() => pilgrimagePlansTable.id, { onDelete: "cascade" }).notNull(),
  templeId: uuid("temple_id").references(() => templesTable.id),
  stopOrder: integer("stop_order").notNull(),
  visitDate: date("visit_date", { mode: "string" }),
  notes: text("notes"),
  isVisited: boolean("is_visited").notNull().default(false),
  createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
});

export const insertStopSchema = createInsertSchema(pilgrimageStopsTable).omit({ id: true, createdAt: true });
export type InsertStop = z.infer<typeof insertStopSchema>;
export type PilgrimageStop = typeof pilgrimageStopsTable.$inferSelect;

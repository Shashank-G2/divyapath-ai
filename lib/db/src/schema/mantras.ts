import { pgTable, text, boolean, timestamp, uuid } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod/v4";

export const mantrasTable = pgTable("mantras", {
  id: uuid("id").primaryKey().defaultRandom(),
  title: text("title").notNull(),
  deity: text("deity"),
  category: text("category"),
  sanskritText: text("sanskrit_text").notNull(),
  transliteration: text("transliteration"),
  meaning: text("meaning"),
  benefits: text("benefits"),
  audioUrl: text("audio_url"),
  isDaily: boolean("is_daily").notNull().default(false),
  createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
});

export const insertMantraSchema = createInsertSchema(mantrasTable).omit({ id: true, createdAt: true });
export type InsertMantra = z.infer<typeof insertMantraSchema>;
export type Mantra = typeof mantrasTable.$inferSelect;

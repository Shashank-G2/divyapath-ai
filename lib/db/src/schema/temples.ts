import { pgTable, text, boolean, timestamp, uuid, integer, doublePrecision } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod/v4";
import { usersTable } from "./users";

export const templesTable = pgTable("temples", {
  id: uuid("id").primaryKey().defaultRandom(),
  name: text("name").notNull(),
  description: text("description"),
  deity: text("deity"),
  category: text("category").notNull().default("Hindu"),
  address: text("address"),
  city: text("city"),
  state: text("state").notNull(),
  pincode: text("pincode"),
  latitude: doublePrecision("latitude"),
  longitude: doublePrecision("longitude"),
  timings: text("timings"),
  entryFee: text("entry_fee"),
  website: text("website"),
  phone: text("phone"),
  imageUrl: text("image_url"),
  avgRating: doublePrecision("avg_rating").default(0),
  reviewCount: integer("review_count").notNull().default(0),
  isFeatured: boolean("is_featured").notNull().default(false),
  createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
});

export const insertTempleSchema = createInsertSchema(templesTable).omit({ id: true, createdAt: true, reviewCount: true });
export type InsertTemple = z.infer<typeof insertTempleSchema>;
export type Temple = typeof templesTable.$inferSelect;

export const templeReviewsTable = pgTable("temple_reviews", {
  id: uuid("id").primaryKey().defaultRandom(),
  templeId: uuid("temple_id").references(() => templesTable.id, { onDelete: "cascade" }).notNull(),
  userId: uuid("user_id").references(() => usersTable.id, { onDelete: "cascade" }).notNull(),
  rating: integer("rating").notNull(),
  comment: text("comment"),
  createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
});

export const insertReviewSchema = createInsertSchema(templeReviewsTable).omit({ id: true, createdAt: true });
export type InsertReview = z.infer<typeof insertReviewSchema>;
export type TempleReview = typeof templeReviewsTable.$inferSelect;

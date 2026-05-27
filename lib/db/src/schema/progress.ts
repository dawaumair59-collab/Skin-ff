import { pgTable, serial, text, integer, timestamp } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod/v4";
import { usersTable } from "./users";

export const progressEntriesTable = pgTable("progress_entries", {
  id: serial("id").primaryKey(),
  userId: integer("user_id").notNull().references(() => usersTable.id, { onDelete: "cascade" }),
  overallScore: integer("overall_score").notNull(),
  hydration: integer("hydration").notNull(),
  clarity: integer("clarity").notNull(),
  texture: integer("texture").notNull(),
  photoUrl: text("photo_url"),
  notes: text("notes").notNull().default(""),
  createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
});

export const insertProgressEntrySchema = createInsertSchema(progressEntriesTable).omit({ id: true, createdAt: true });
export type InsertProgressEntry = z.infer<typeof insertProgressEntrySchema>;
export type ProgressEntry = typeof progressEntriesTable.$inferSelect;

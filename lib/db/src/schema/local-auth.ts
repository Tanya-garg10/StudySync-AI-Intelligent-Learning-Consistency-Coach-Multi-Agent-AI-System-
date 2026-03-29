import { pgTable, serial, varchar, timestamp } from "drizzle-orm/pg-core";

export const localCredentialsTable = pgTable("local_credentials", {
  id: serial("id").primaryKey(),
  username: varchar("username", { length: 255 }).notNull().unique(),
  passwordHash: varchar("password_hash", { length: 255 }).notNull(),
  displayName: varchar("display_name", { length: 255 }),
  createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
  updatedAt: timestamp("updated_at", { withTimezone: true }).notNull().defaultNow(),
});

export type LocalCredential = typeof localCredentialsTable.$inferSelect;
export type InsertLocalCredential = typeof localCredentialsTable.$inferInsert;

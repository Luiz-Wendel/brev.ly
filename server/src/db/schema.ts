import { index, integer, pgTable, text, timestamp, uniqueIndex, uuid, varchar } from "drizzle-orm/pg-core"

export const linksTable = pgTable(
  "links",
  {
    id: uuid("id").defaultRandom().primaryKey(),
    originalUrl: text("original_url").notNull(),
    shortCode: varchar("short_code", { length: 24 }).notNull(),
    accessCount: integer("access_count").notNull().default(0),
    createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
  },
  (table) => {
    return {
      shortCodeUniqueIndex: uniqueIndex("links_short_code_unique").on(table.shortCode),
      createdAtIndex: index("links_created_at_index").on(table.createdAt),
    }
  },
)

export type Link = typeof linksTable.$inferSelect
export type NewLink = typeof linksTable.$inferInsert

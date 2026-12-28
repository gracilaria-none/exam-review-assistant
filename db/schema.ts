import { integer, sqliteTable, text } from "drizzle-orm/sqlite-core";
export const usage = sqliteTable("usage", {
  bucket: text("bucket").primaryKey(),
  calls: integer("calls").notNull(),
});

import {
  pgTable,
  serial,
  varchar,
  text,
  integer,
  boolean,
  timestamp,
  jsonb,
} from "drizzle-orm/pg-core";

export const categories = pgTable("categories", {
  id: serial("id").primaryKey(),
  slug: varchar("slug", { length: 80 }).notNull().unique(),
  nameTh: varchar("name_th", { length: 120 }).notNull(),
  nameEn: varchar("name_en", { length: 120 }).notNull(),
  description: text("description").notNull(),
  accentColor: varchar("accent_color", { length: 30 }).notNull().default("#1B3B6F"),
  sortOrder: integer("sort_order").notNull().default(0),
  createdAt: timestamp("created_at").defaultNow().notNull(),
});

export const posts = pgTable("posts", {
  id: serial("id").primaryKey(),
  postNumber: integer("post_number").notNull().unique(),
  slug: varchar("slug", { length: 180 }).notNull().unique(),
  title: varchar("title", { length: 255 }).notNull(),
  excerpt: text("excerpt").notNull(),
  content: text("content").notNull(),
  coverImage: varchar("cover_image", { length: 500 }),
  categoryId: integer("category_id").references(() => categories.id, {
    onDelete: "set null",
  }),
  level: varchar("level", { length: 30 }).notNull().default("ALL"),
  tags: jsonb("tags").$type<string[]>().default([]).notNull(),
  authorName: varchar("author_name", { length: 120 })
    .notNull()
    .default("บรรณาธิการ Eng4Thai"),
  isPinned: boolean("is_pinned").notNull().default(false),
  status: varchar("status", { length: 20 }).notNull().default("published"),
  viewsCount: integer("views_count").notNull().default(0),
  likesCount: integer("likes_count").notNull().default(0),
  publishedAt: timestamp("published_at").defaultNow().notNull(),
  createdAt: timestamp("created_at").defaultNow().notNull(),
  updatedAt: timestamp("updated_at").defaultNow().notNull(),
});

export const postResources = pgTable("post_resources", {
  id: serial("id").primaryKey(),
  postId: integer("post_id")
    .notNull()
    .references(() => posts.id, { onDelete: "cascade" }),
  title: varchar("title", { length: 255 }).notNull(),
  url: varchar("url", { length: 1000 }).notNull(),
  resourceType: varchar("resource_type", { length: 30 })
    .notNull()
    .default("website"),
  fileNote: varchar("file_note", { length: 160 }).notNull().default("ใช้งานฟรี"),
  clickCount: integer("click_count").notNull().default(0),
  sortOrder: integer("sort_order").notNull().default(0),
  createdAt: timestamp("created_at").defaultNow().notNull(),
});

export const comments = pgTable("comments", {
  id: serial("id").primaryKey(),
  postId: integer("post_id")
    .notNull()
    .references(() => posts.id, { onDelete: "cascade" }),
  authorName: varchar("author_name", { length: 120 }).notNull(),
  roleLabel: varchar("role_label", { length: 80 })
    .notNull()
    .default("ผู้อ่านทั่วไป"),
  content: text("content").notNull(),
  createdAt: timestamp("created_at").defaultNow().notNull(),
});

export const dailyExpressions = pgTable("daily_expressions", {
  id: serial("id").primaryKey(),
  phrase: varchar("phrase", { length: 200 }).notNull(),
  phonetic: varchar("phonetic", { length: 160 }).notNull(),
  meaningTh: text("meaning_th").notNull(),
  exampleEn: text("example_en").notNull(),
  exampleTh: text("example_th").notNull(),
  usageNote: text("usage_note").notNull(),
  isActive: boolean("is_active").notNull().default(true),
  createdAt: timestamp("created_at").defaultNow().notNull(),
});

export const adminUsers = pgTable("admin_users", {
  id: serial("id").primaryKey(),
  username: varchar("username", { length: 80 }).notNull().unique(),
  displayName: varchar("display_name", { length: 120 }).notNull(),
  passwordHash: varchar("password_hash", { length: 255 }).notNull(),
  role: varchar("role", { length: 30 }).notNull().default("curator"),
  createdAt: timestamp("created_at").defaultNow().notNull(),
});

export const adminSessions = pgTable("admin_sessions", {
  id: serial("id").primaryKey(),
  token: varchar("token", { length: 128 }).notNull().unique(),
  userId: integer("user_id")
    .notNull()
    .references(() => adminUsers.id, { onDelete: "cascade" }),
  expiresAt: timestamp("expires_at").notNull(),
  createdAt: timestamp("created_at").defaultNow().notNull(),
});

export type Category = typeof categories.$inferSelect;
export type Post = typeof posts.$inferSelect;
export type PostResource = typeof postResources.$inferSelect;
export type Comment = typeof comments.$inferSelect;
export type DailyExpression = typeof dailyExpressions.$inferSelect;
export type AdminUser = typeof adminUsers.$inferSelect;

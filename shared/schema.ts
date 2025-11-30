import { sql } from "drizzle-orm";
import { pgTable, text, varchar, integer, boolean, timestamp } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod";

// Users Table
export const users = pgTable("users", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  name: text("name").notNull(),
  handle: text("handle").notNull().unique(),
  email: text("email").notNull().unique(),
  password: text("password").notNull(),
  avatar: text("avatar"),
  bio: text("bio"),
  location: text("location"),
  rekoBalance: integer("reko_balance").notNull().default(0),
  isCreator: boolean("is_creator").notNull().default(false),
  createdAt: timestamp("created_at").notNull().defaultNow(),
});

export const insertUserSchema = createInsertSchema(users).omit({
  id: true,
  createdAt: true,
  rekoBalance: true,
});
export type InsertUser = z.infer<typeof insertUserSchema>;
export type User = typeof users.$inferSelect;

// Kits Table
export const kits = pgTable("kits", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  title: text("title").notNull(),
  description: text("description"),
  category: text("category"),
  creatorId: varchar("creator_id").notNull().references(() => users.id),
  tags: text("tags").array().notNull().default(sql`ARRAY[]::text[]`),
  likes: integer("likes").notNull().default(0),
  createdAt: timestamp("created_at").notNull().defaultNow(),
});

export const insertKitSchema = createInsertSchema(kits).omit({
  id: true,
  createdAt: true,
  likes: true,
});
export type InsertKit = z.infer<typeof insertKitSchema>;
export type Kit = typeof kits.$inferSelect;

// Kit Products Table
export const kitProducts = pgTable("kit_products", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  kitId: varchar("kit_id").notNull().references(() => kits.id, { onDelete: 'cascade' }),
  name: text("name").notNull(),
  productLink: text("product_link").notNull(),
  brand: text("brand"),
  price: integer("price").notNull(), // in cents
  rekoReward: integer("reko_reward").notNull().default(0),
  displayOrder: integer("display_order").notNull().default(0),
});

export const insertKitProductSchema = createInsertSchema(kitProducts).omit({
  id: true,
});
export type InsertKitProduct = z.infer<typeof insertKitProductSchema>;
export type KitProduct = typeof kitProducts.$inferSelect;

// GoatRanks Table
export const goatRanks = pgTable("goat_ranks", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  title: text("title").notNull(),
  description: text("description"),
  image: text("image"),
  creatorId: varchar("creator_id").notNull().references(() => users.id),
  createdAt: timestamp("created_at").notNull().defaultNow(),
});

export const insertGoatRankSchema = createInsertSchema(goatRanks).omit({
  id: true,
  createdAt: true,
});
export type InsertGoatRank = z.infer<typeof insertGoatRankSchema>;
export type GoatRank = typeof goatRanks.$inferSelect;

// Rank Options Table
export const rankOptions = pgTable("rank_options", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  rankId: varchar("rank_id").notNull().references(() => goatRanks.id, { onDelete: 'cascade' }),
  text: text("text").notNull(),
  votes: integer("votes").notNull().default(0),
});

export const insertRankOptionSchema = createInsertSchema(rankOptions).omit({
  id: true,
  votes: true,
});
export type InsertRankOption = z.infer<typeof insertRankOptionSchema>;
export type RankOption = typeof rankOptions.$inferSelect;

// User Votes Table (to prevent duplicate voting)
export const userVotes = pgTable("user_votes", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  userId: varchar("user_id").notNull().references(() => users.id),
  rankId: varchar("rank_id").notNull().references(() => goatRanks.id),
  optionId: varchar("option_id").notNull().references(() => rankOptions.id),
  createdAt: timestamp("created_at").notNull().defaultNow(),
});

export const insertUserVoteSchema = createInsertSchema(userVotes).omit({
  id: true,
  createdAt: true,
});
export type InsertUserVote = z.infer<typeof insertUserVoteSchema>;
export type UserVote = typeof userVotes.$inferSelect;

// Posts Table
export const posts = pgTable("posts", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  userId: varchar("user_id").notNull().references(() => users.id),
  content: text("content").notNull(),
  image: text("image"),
  type: text("type").notNull(), // 'post' | 'rank_challenge' | 'kit_promo'
  linkedKitId: varchar("linked_kit_id").references(() => kits.id),
  linkedRankId: varchar("linked_rank_id").references(() => goatRanks.id),
  likes: integer("likes").notNull().default(0),
  comments: integer("comments").notNull().default(0),
  createdAt: timestamp("created_at").notNull().defaultNow(),
});

export const insertPostSchema = createInsertSchema(posts).omit({
  id: true,
  createdAt: true,
  likes: true,
  comments: true,
});
export type InsertPost = z.infer<typeof insertPostSchema>;
export type Post = typeof posts.$inferSelect;

// REKO Transactions Table
export const rekoTransactions = pgTable("reko_transactions", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  userId: varchar("user_id").notNull().references(() => users.id),
  amount: integer("amount").notNull(), // positive for earn, negative for spend
  type: text("type").notNull(), // 'earn' | 'spend' | 'purchase' | 'shepherd_commission'
  description: text("description").notNull(),
  relatedPostId: varchar("related_post_id").references(() => posts.id),
  relatedKitId: varchar("related_kit_id").references(() => kits.id),
  createdAt: timestamp("created_at").notNull().defaultNow(),
});

export const insertRekoTransactionSchema = createInsertSchema(rekoTransactions).omit({
  id: true,
  createdAt: true,
});
export type InsertRekoTransaction = z.infer<typeof insertRekoTransactionSchema>;
export type RekoTransaction = typeof rekoTransactions.$inferSelect;

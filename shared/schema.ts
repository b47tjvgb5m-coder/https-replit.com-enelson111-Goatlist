import { sql } from "drizzle-orm";
import { pgTable, text, varchar, integer, boolean, timestamp, real, pgEnum } from "drizzle-orm/pg-core";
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
  image: text("image"),
  description: text("description"),
  asin: text("asin"), // Amazon Standard Identification Number
  price: integer("price").notNull(), // in cents
  rekoReward: integer("reko_reward").notNull().default(0),
  displayOrder: integer("display_order").notNull().default(0),
});

export const insertKitProductSchema = createInsertSchema(kitProducts).omit({
  id: true,
});
export type InsertKitProduct = z.infer<typeof insertKitProductSchema>;
export type KitProduct = typeof kitProducts.$inferSelect;

// Kit Orders Table
export const kitOrders = pgTable("kit_orders", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  kitId: varchar("kit_id").notNull().references(() => kits.id),
  userId: varchar("user_id").notNull().references(() => users.id),
  stripePaymentId: text("stripe_payment_id"),
  totalPrice: integer("total_price").notNull(), // in cents
  status: text("status").notNull().default("pending"), // 'pending' | 'paid' | 'fulfilled' | 'cancelled'
  createdAt: timestamp("created_at").notNull().defaultNow(),
});

export const insertKitOrderSchema = createInsertSchema(kitOrders).omit({
  id: true,
  createdAt: true,
  status: true,
});
export type InsertKitOrder = z.infer<typeof insertKitOrderSchema>;
export type KitOrder = typeof kitOrders.$inferSelect;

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
  category: text("category"), // broad topic: fitness, finance, travel, tech, home, etc.
  tags: text("tags").array().notNull().default(sql`ARRAY[]::text[]`),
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

// ============================================
// "I'm Hungry" Feature - Location-Based Food Recommendations
// ============================================

// Cuisine Types Enum
export const cuisineTypeEnum = pgEnum("cuisine_type", [
  "seafood", "italian", "mexican", "chinese", "japanese", "thai", 
  "indian", "american", "bbq", "pizza", "sushi", "burger", 
  "vegetarian", "vegan", "mediterranean", "korean", "vietnamese", "other"
]);

// Price Tier Enum
export const priceTierEnum = pgEnum("price_tier", ["$", "$$", "$$$", "$$$$"]);

// Hungry Localities Table - Geographic areas/cities
export const hungryLocalities = pgTable("hungry_localities", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  name: text("name").notNull(), // "Boston, MA"
  slug: text("slug").notNull().unique(), // "boston-ma"
  lat: real("lat").notNull(),
  lng: real("lng").notNull(),
  countryCode: text("country_code").notNull().default("US"),
  adminRegion: text("admin_region"), // State/Province
});

export const insertHungryLocalitySchema = createInsertSchema(hungryLocalities).omit({
  id: true,
});
export type InsertHungryLocality = z.infer<typeof insertHungryLocalitySchema>;
export type HungryLocality = typeof hungryLocalities.$inferSelect;

// Hungry Venues Table - Restaurants/Food places
export const hungryVenues = pgTable("hungry_venues", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  localityId: varchar("locality_id").notNull().references(() => hungryLocalities.id),
  name: text("name").notNull(),
  cuisine: cuisineTypeEnum("cuisine").notNull(),
  priceTier: priceTierEnum("price_tier").notNull(),
  address: text("address").notNull(),
  lat: real("lat").notNull(),
  lng: real("lng").notNull(),
  image: text("image"),
  totalVotes: integer("total_votes").notNull().default(0),
  avgRating: real("avg_rating").notNull().default(0),
  createdByUserId: varchar("created_by_user_id").references(() => users.id),
  createdAt: timestamp("created_at").notNull().defaultNow(),
});

export const insertHungryVenueSchema = createInsertSchema(hungryVenues).omit({
  id: true,
  createdAt: true,
  totalVotes: true,
  avgRating: true,
});
export type InsertHungryVenue = z.infer<typeof insertHungryVenueSchema>;
export type HungryVenue = typeof hungryVenues.$inferSelect;

// Hungry Power Rankings Table - Live leaderboards by locality+cuisine
export const hungryPowerRanks = pgTable("hungry_power_ranks", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  localityId: varchar("locality_id").notNull().references(() => hungryLocalities.id),
  cuisine: cuisineTypeEnum("cuisine").notNull(),
  priceTier: priceTierEnum("price_tier"),
  title: text("title").notNull(), // "Best Seafood in Boston"
  isLive: boolean("is_live").notNull().default(true),
  totalBallots: integer("total_ballots").notNull().default(0),
  createdAt: timestamp("created_at").notNull().defaultNow(),
  updatedAt: timestamp("updated_at").notNull().defaultNow(),
});

export const insertHungryPowerRankSchema = createInsertSchema(hungryPowerRanks).omit({
  id: true,
  createdAt: true,
  updatedAt: true,
  totalBallots: true,
});
export type InsertHungryPowerRank = z.infer<typeof insertHungryPowerRankSchema>;
export type HungryPowerRank = typeof hungryPowerRanks.$inferSelect;

// Hungry Ballots Table - User votes with ranked choices
export const hungryBallots = pgTable("hungry_ballots", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  powerRankId: varchar("power_rank_id").notNull().references(() => hungryPowerRanks.id),
  userId: varchar("user_id").notNull().references(() => users.id),
  rankings: text("rankings").array().notNull(), // Array of venue IDs in ranked order
  createdAt: timestamp("created_at").notNull().defaultNow(),
});

export const insertHungryBallotSchema = createInsertSchema(hungryBallots).omit({
  id: true,
  createdAt: true,
});
export type InsertHungryBallot = z.infer<typeof insertHungryBallotSchema>;
export type HungryBallot = typeof hungryBallots.$inferSelect;

// Hungry Venue Scores Table - Computed scores for each venue in a power rank
export const hungryVenueScores = pgTable("hungry_venue_scores", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  powerRankId: varchar("power_rank_id").notNull().references(() => hungryPowerRanks.id),
  venueId: varchar("venue_id").notNull().references(() => hungryVenues.id),
  points: integer("points").notNull().default(0),
  rank: integer("rank").notNull().default(0),
  votes: integer("votes").notNull().default(0),
});

export const insertHungryVenueScoreSchema = createInsertSchema(hungryVenueScores).omit({
  id: true,
});
export type InsertHungryVenueScore = z.infer<typeof insertHungryVenueScoreSchema>;
export type HungryVenueScore = typeof hungryVenueScores.$inferSelect;

// External Restaurant Cache Table - Cached data from OpenStreetMap
export const hungryExternalCache = pgTable("hungry_external_cache", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  geohash: text("geohash").notNull(), // Geohash of location for quick lookup
  cuisine: text("cuisine"), // Cuisine filter used
  priceTier: text("price_tier"), // Price filter used
  payload: text("payload").notNull(), // JSON string of cached restaurants
  fetchedAt: timestamp("fetched_at").notNull().defaultNow(),
});

export type HungryExternalCache = typeof hungryExternalCache.$inferSelect;

// Hungry Reko Shares Table - User recommendations on restaurants visited
export const hungryRekoShares = pgTable("hungry_reko_shares", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  userId: varchar("user_id").notNull().references(() => users.id),
  venueId: varchar("venue_id").notNull().references(() => hungryVenues.id),
  comment: varchar("comment", { length: 100 }).notNull(), // 100 character limit
  rating: integer("rating").notNull(), // 1-5 stars
  rekoEarned: integer("reko_earned").notNull().default(25), // REKO tokens earned for sharing
  createdAt: timestamp("created_at").notNull().defaultNow(),
});

export const insertHungryRekoShareSchema = createInsertSchema(hungryRekoShares).omit({
  id: true,
  createdAt: true,
  rekoEarned: true,
});
export type InsertHungryRekoShare = z.infer<typeof insertHungryRekoShareSchema>;
export type HungryRekoShare = typeof hungryRekoShares.$inferSelect;

// ============================================
// Virtual Influencers - AI-Powered Personas
// ============================================

// Influencer Type Enum
export const influencerTypeEnum = pgEnum("influencer_type", [
  "food_expert",      // Recommends restaurants for "I'm Hungry"
  "product_curator",  // Creates and recommends GoatKits
  "community_host"    // Engages with users, responds to comments
]);

// Virtual Influencers Table
export const virtualInfluencers = pgTable("virtual_influencers", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  name: text("name").notNull(),
  handle: text("handle").notNull().unique(),
  avatar: text("avatar"),
  bio: text("bio").notNull(),
  type: influencerTypeEnum("type").notNull(),
  personality: text("personality").notNull(), // AI personality prompt
  expertise: text("expertise").array().notNull().default(sql`ARRAY[]::text[]`), // Areas of expertise
  locality: varchar("locality_id").references(() => hungryLocalities.id), // For food experts
  isActive: boolean("is_active").notNull().default(true),
  totalConversations: integer("total_conversations").notNull().default(0),
  createdAt: timestamp("created_at").notNull().defaultNow(),
});

export const insertVirtualInfluencerSchema = createInsertSchema(virtualInfluencers).omit({
  id: true,
  createdAt: true,
  totalConversations: true,
});
export type InsertVirtualInfluencer = z.infer<typeof insertVirtualInfluencerSchema>;
export type VirtualInfluencer = typeof virtualInfluencers.$inferSelect;

// Conversations Table - Chat sessions between users and influencers
export const conversations = pgTable("conversations", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  userId: varchar("user_id").notNull().references(() => users.id),
  influencerId: varchar("influencer_id").notNull().references(() => virtualInfluencers.id),
  title: text("title"), // Auto-generated or user-set
  context: text("context"), // JSON string with conversation context (current location, preferences, etc.)
  messageCount: integer("message_count").notNull().default(0),
  lastMessageAt: timestamp("last_message_at").notNull().defaultNow(),
  createdAt: timestamp("created_at").notNull().defaultNow(),
});

export const insertConversationSchema = createInsertSchema(conversations).omit({
  id: true,
  createdAt: true,
  messageCount: true,
  lastMessageAt: true,
});
export type InsertConversation = z.infer<typeof insertConversationSchema>;
export type Conversation = typeof conversations.$inferSelect;

// Messages Table - Individual messages in conversations
export const messages = pgTable("messages", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  conversationId: varchar("conversation_id").notNull().references(() => conversations.id, { onDelete: 'cascade' }),
  role: text("role").notNull(), // 'user' | 'assistant'
  content: text("content").notNull(),
  metadata: text("metadata"), // JSON string for extra data (recommendations, actions, etc.)
  createdAt: timestamp("created_at").notNull().defaultNow(),
});

export const insertMessageSchema = createInsertSchema(messages).omit({
  id: true,
  createdAt: true,
});
export type InsertMessage = z.infer<typeof insertMessageSchema>;
export type Message = typeof messages.$inferSelect;

// Influencer Content Table - Auto-generated or curated content
export const influencerContent = pgTable("influencer_content", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  influencerId: varchar("influencer_id").notNull().references(() => virtualInfluencers.id),
  type: text("type").notNull(), // 'post' | 'recommendation' | 'tip' | 'review'
  content: text("content").notNull(),
  linkedVenueId: varchar("linked_venue_id").references(() => hungryVenues.id),
  linkedKitId: varchar("linked_kit_id").references(() => kits.id),
  likes: integer("likes").notNull().default(0),
  isPublished: boolean("is_published").notNull().default(true),
  createdAt: timestamp("created_at").notNull().defaultNow(),
});

export const insertInfluencerContentSchema = createInsertSchema(influencerContent).omit({
  id: true,
  createdAt: true,
  likes: true,
});
export type InsertInfluencerContent = z.infer<typeof insertInfluencerContentSchema>;
export type InfluencerContent = typeof influencerContent.$inferSelect;

// Feedback Table
export const feedback = pgTable("feedback", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  type: text("type").notNull(), // 'bug' | 'feature' | 'general'
  subject: text("subject").notNull(),
  description: text("description").notNull(),
  rating: integer("rating"), // 1-5, optional
  email: text("email"), // optional contact email
  page: text("page"), // which page/route the feedback came from
  status: text("status").notNull().default("open"), // 'open' | 'in_review' | 'resolved'
  createdAt: timestamp("created_at").notNull().defaultNow(),
});

export const insertFeedbackSchema = createInsertSchema(feedback).omit({
  id: true,
  createdAt: true,
  status: true,
});
export type InsertFeedback = z.infer<typeof insertFeedbackSchema>;
export type Feedback = typeof feedback.$inferSelect;

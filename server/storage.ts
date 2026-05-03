import { type User, type InsertUser, type Kit, type InsertKit, type KitProduct, type InsertKitProduct, type KitOrder, type InsertKitOrder, type GoatRank, type InsertGoatRank, type RankOption, type InsertRankOption, type UserVote, type InsertUserVote, type Post, type InsertPost, type RekoTransaction, type InsertRekoTransaction, type HungryLocality, type InsertHungryLocality, type HungryVenue, type InsertHungryVenue, type HungryPowerRank, type InsertHungryPowerRank, type HungryBallot, type InsertHungryBallot, type HungryRekoShare, type InsertHungryRekoShare, type HungryExternalCache, type VirtualInfluencer, type InsertVirtualInfluencer, type Conversation, type InsertConversation, type Message, type InsertMessage, type InfluencerContent, type InsertInfluencerContent, type Feedback, type InsertFeedback, users, kits, kitProducts, kitOrders, goatRanks, rankOptions, userVotes, posts, rekoTransactions, hungryLocalities, hungryVenues, hungryPowerRanks, hungryBallots, hungryVenueScores, hungryRekoShares, hungryExternalCache, virtualInfluencers, conversations, messages, influencerContent, feedback } from "@shared/schema";
import { db } from "./db";
import { eq, desc, and, sql } from "drizzle-orm";

export interface IStorage {
  // Search operations
  search(query: string): Promise<{
    kits: any[];
    users: any[];
    ranks: any[];
    venues: any[];
  }>;

  // User operations
  getUser(id: string): Promise<User | undefined>;
  getUserByHandle(handle: string): Promise<User | undefined>;
  getUserByEmail(email: string): Promise<User | undefined>;
  createUser(user: InsertUser): Promise<User>;
  updateUserReko(userId: string, amount: number): Promise<void>;

  // Kit operations
  getKit(id: string): Promise<Kit | undefined>;
  getKits(limit?: number, offset?: number): Promise<Kit[]>;
  getKitsByCreator(creatorId: string): Promise<Kit[]>;
  createKit(kit: InsertKit): Promise<Kit>;
  deleteKit(id: string): Promise<void>;
  likeKit(kitId: string): Promise<void>;

  // Kit Product operations
  getKitProducts(kitId: string): Promise<KitProduct[]>;
  createKitProduct(product: InsertKitProduct): Promise<KitProduct>;
  deleteKitProducts(kitId: string): Promise<void>;

  // Kit Order operations
  createKitOrder(order: InsertKitOrder): Promise<KitOrder>;
  getKitOrdersByUser(userId: string): Promise<KitOrder[]>;

  // GoatRank operations
  getGoatRank(id: string): Promise<GoatRank | undefined>;
  getGoatRanks(limit?: number): Promise<GoatRank[]>;
  createGoatRank(rank: InsertGoatRank): Promise<GoatRank>;
  
  // Rank Option operations
  getRankOptions(rankId: string): Promise<RankOption[]>;
  createRankOption(option: InsertRankOption): Promise<RankOption>;
  voteOnOption(userId: string, rankId: string, optionId: string): Promise<void>;
  getUserVote(userId: string, rankId: string): Promise<UserVote | undefined>;

  // Post operations
  getPost(id: string): Promise<Post | undefined>;
  getPosts(limit?: number, offset?: number): Promise<Post[]>;
  getPersonalizedFeed(userId?: string, limit?: number): Promise<any[]>;
  createPost(post: InsertPost): Promise<Post>;
  
  // REKO operations
  createRekoTransaction(transaction: InsertRekoTransaction): Promise<RekoTransaction>;
  getUserTransactions(userId: string, limit?: number): Promise<RekoTransaction[]>;

  // Hungry Feature operations
  getHungryLocalities(): Promise<HungryLocality[]>;
  getHungryLocalityBySlug(slug: string): Promise<HungryLocality | undefined>;
  createHungryLocality(locality: InsertHungryLocality): Promise<HungryLocality>;
  getHungryVenues(localityId: string, cuisine?: string, priceTier?: string): Promise<HungryVenue[]>;
  getHungryVenueById(id: string): Promise<HungryVenue | undefined>;
  createHungryVenue(venue: InsertHungryVenue): Promise<HungryVenue>;
  getHungryPowerRanks(localityId: string, cuisine?: string): Promise<HungryPowerRank[]>;
  getHungryPowerRank(id: string): Promise<HungryPowerRank | undefined>;
  createHungryPowerRank(powerRank: InsertHungryPowerRank): Promise<HungryPowerRank>;
  submitHungryBallot(ballot: InsertHungryBallot): Promise<HungryBallot>;
  getHungryLeaderboard(powerRankId: string): Promise<any[]>;

  // Reko Shares operations
  createRekoShare(share: InsertHungryRekoShare): Promise<HungryRekoShare>;
  getRekoSharesByVenue(venueId: string, limit?: number): Promise<any[]>;
  getRekoSharesByUser(userId: string, limit?: number): Promise<any[]>;
  getRecentRekoShares(limit?: number): Promise<any[]>;
  
  // External cache operations
  getExternalCache(geohash: string, cuisine?: string): Promise<HungryExternalCache | undefined>;
  setExternalCache(geohash: string, cuisine: string | undefined, payload: string): Promise<HungryExternalCache>;
  
  // Location-based operations
  findNearestLocality(lat: number, lng: number): Promise<HungryLocality | undefined>;
  getRecommendations(lat: number, lng: number, cuisine: string, priceTier?: string): Promise<any>;

  // Trending operations
  getTrending(): Promise<{
    kits: any[];
    ranks: any[];
    posts: any[];
  }>;

  // Virtual Influencer operations
  getVirtualInfluencers(type?: string): Promise<VirtualInfluencer[]>;
  getVirtualInfluencer(id: string): Promise<VirtualInfluencer | undefined>;
  getVirtualInfluencerByHandle(handle: string): Promise<VirtualInfluencer | undefined>;
  createVirtualInfluencer(influencer: InsertVirtualInfluencer): Promise<VirtualInfluencer>;
  
  // Conversation operations
  getConversation(id: string): Promise<Conversation | undefined>;
  getUserConversations(userId: string, limit?: number): Promise<any[]>;
  createConversation(conversation: InsertConversation): Promise<Conversation>;
  updateConversation(id: string, updates: Partial<Conversation>): Promise<void>;
  
  // Message operations
  getMessages(conversationId: string, limit?: number): Promise<Message[]>;
  createMessage(message: InsertMessage): Promise<Message>;
  
  // Influencer Content operations
  getInfluencerContent(influencerId: string, limit?: number): Promise<InfluencerContent[]>;
  createInfluencerContent(content: InsertInfluencerContent): Promise<InfluencerContent>;

  // Feedback operations
  createFeedback(item: InsertFeedback): Promise<Feedback>;
  getFeedback(limit?: number): Promise<Feedback[]>;
}

export class DatabaseStorage implements IStorage {
  // User operations
  async getUser(id: string): Promise<User | undefined> {
    const [user] = await db.select().from(users).where(eq(users.id, id)).limit(1);
    return user;
  }

  async getUserByHandle(handle: string): Promise<User | undefined> {
    const [user] = await db.select().from(users).where(eq(users.handle, handle)).limit(1);
    return user;
  }

  async getUserByEmail(email: string): Promise<User | undefined> {
    const [user] = await db.select().from(users).where(eq(users.email, email)).limit(1);
    return user;
  }

  async createUser(insertUser: InsertUser): Promise<User> {
    const [user] = await db.insert(users).values(insertUser).returning();
    return user;
  }

  async updateUserReko(userId: string, amount: number): Promise<void> {
    await db.update(users)
      .set({ rekoBalance: sql`${users.rekoBalance} + ${amount}` })
      .where(eq(users.id, userId));
  }

  // Kit operations
  async getKit(id: string): Promise<Kit | undefined> {
    const [kit] = await db.select().from(kits).where(eq(kits.id, id)).limit(1);
    return kit;
  }

  async getKits(limit: number = 50, offset: number = 0): Promise<any[]> {
    // Join kits with users to get creator information
    const results = await db
      .select({
        id: kits.id,
        title: kits.title,
        description: kits.description,
        category: kits.category,
        creatorId: kits.creatorId,
        tags: kits.tags,
        likes: kits.likes,
        createdAt: kits.createdAt,
        creator: {
          id: users.id,
          name: users.name,
          handle: users.handle,
          avatar: users.avatar,
          bio: users.bio,
          location: users.location,
          rekoBalance: users.rekoBalance,
          isCreator: users.isCreator,
        }
      })
      .from(kits)
      .leftJoin(users, eq(kits.creatorId, users.id))
      .orderBy(desc(kits.createdAt))
      .limit(limit)
      .offset(offset);

    return results;
  }

  async getKitsByCreator(creatorId: string): Promise<any[]> {
    const results = await db
      .select({
        id: kits.id,
        title: kits.title,
        description: kits.description,
        category: kits.category,
        creatorId: kits.creatorId,
        tags: kits.tags,
        likes: kits.likes,
        createdAt: kits.createdAt,
        creator: {
          id: users.id,
          name: users.name,
          handle: users.handle,
          avatar: users.avatar,
          bio: users.bio,
          location: users.location,
          rekoBalance: users.rekoBalance,
          isCreator: users.isCreator,
        }
      })
      .from(kits)
      .leftJoin(users, eq(kits.creatorId, users.id))
      .where(eq(kits.creatorId, creatorId))
      .orderBy(desc(kits.createdAt));

    return results;
  }

  async createKit(kit: InsertKit): Promise<Kit> {
    const [newKit] = await db.insert(kits).values(kit).returning();
    return newKit;
  }

  async deleteKit(id: string): Promise<void> {
    await db.delete(kits).where(eq(kits.id, id));
  }

  async likeKit(kitId: string): Promise<void> {
    await db.update(kits)
      .set({ likes: sql`${kits.likes} + 1` })
      .where(eq(kits.id, kitId));
  }

  // Kit Product operations
  async getKitProducts(kitId: string): Promise<KitProduct[]> {
    return db.select().from(kitProducts).where(eq(kitProducts.kitId, kitId));
  }

  async createKitProduct(product: InsertKitProduct): Promise<KitProduct> {
    const [newProduct] = await db.insert(kitProducts).values(product).returning();
    return newProduct;
  }

  async deleteKitProducts(kitId: string): Promise<void> {
    await db.delete(kitProducts).where(eq(kitProducts.kitId, kitId));
  }

  // Kit Order operations
  async createKitOrder(order: InsertKitOrder): Promise<KitOrder> {
    const [newOrder] = await db.insert(kitOrders).values({ ...order, status: "paid" }).returning();
    return newOrder;
  }

  async getKitOrdersByUser(userId: string): Promise<KitOrder[]> {
    return db.select().from(kitOrders).where(eq(kitOrders.userId, userId)).orderBy(desc(kitOrders.createdAt));
  }

  // GoatRank operations
  async getGoatRank(id: string): Promise<GoatRank | undefined> {
    const [rank] = await db.select().from(goatRanks).where(eq(goatRanks.id, id)).limit(1);
    return rank;
  }

  async getGoatRanks(limit: number = 50): Promise<GoatRank[]> {
    return db.select().from(goatRanks).orderBy(desc(goatRanks.createdAt)).limit(limit);
  }

  async createGoatRank(rank: InsertGoatRank): Promise<GoatRank> {
    const [newRank] = await db.insert(goatRanks).values(rank).returning();
    return newRank;
  }

  // Rank Option operations
  async getRankOptions(rankId: string): Promise<RankOption[]> {
    return db.select().from(rankOptions).where(eq(rankOptions.rankId, rankId));
  }

  async createRankOption(option: InsertRankOption): Promise<RankOption> {
    const [newOption] = await db.insert(rankOptions).values(option).returning();
    return newOption;
  }

  async voteOnOption(userId: string, rankId: string, optionId: string): Promise<void> {
    // Check if user has already voted
    const [existingVote] = await db.select().from(userVotes)
      .where(and(eq(userVotes.userId, userId), eq(userVotes.rankId, rankId)))
      .limit(1);
    
    if (existingVote) {
      throw new Error("User has already voted on this rank");
    }

    // Record the vote
    await db.insert(userVotes).values({ userId, rankId, optionId });
    
    // Increment vote count
    await db.update(rankOptions)
      .set({ votes: sql`${rankOptions.votes} + 1` })
      .where(eq(rankOptions.id, optionId));
  }

  async getUserVote(userId: string, rankId: string): Promise<UserVote | undefined> {
    const [vote] = await db.select().from(userVotes)
      .where(and(eq(userVotes.userId, userId), eq(userVotes.rankId, rankId)))
      .limit(1);
    return vote;
  }

  // Post operations
  async getPost(id: string): Promise<Post | undefined> {
    const [post] = await db.select().from(posts).where(eq(posts.id, id)).limit(1);
    return post;
  }

  async getPosts(limit: number = 50, offset: number = 0): Promise<any[]> {
    // Join posts with users to get author information
    const results = await db
      .select({
        id: posts.id,
        userId: posts.userId,
        content: posts.content,
        image: posts.image,
        type: posts.type,
        linkedKitId: posts.linkedKitId,
        linkedRankId: posts.linkedRankId,
        likes: posts.likes,
        comments: posts.comments,
        createdAt: posts.createdAt,
        author: {
          id: users.id,
          name: users.name,
          handle: users.handle,
          email: users.email,
          avatar: users.avatar,
          bio: users.bio,
          location: users.location,
          rekoBalance: users.rekoBalance,
          isCreator: users.isCreator,
          createdAt: users.createdAt,
        }
      })
      .from(posts)
      .leftJoin(users, eq(posts.userId, users.id))
      .orderBy(desc(posts.createdAt))
      .limit(limit)
      .offset(offset);

    return results;
  }

  async getPersonalizedFeed(userId?: string, limit: number = 50): Promise<any[]> {
    // Pull recent posts (last 90 days), up to 500
    const cutoff = new Date(Date.now() - 90 * 24 * 60 * 60 * 1000);
    const allPosts = await db
      .select({
        id: posts.id,
        userId: posts.userId,
        content: posts.content,
        image: posts.image,
        type: posts.type,
        category: posts.category,
        tags: posts.tags,
        linkedKitId: posts.linkedKitId,
        linkedRankId: posts.linkedRankId,
        likes: posts.likes,
        comments: posts.comments,
        createdAt: posts.createdAt,
        author: {
          id: users.id,
          name: users.name,
          handle: users.handle,
          email: users.email,
          avatar: users.avatar,
          bio: users.bio,
          location: users.location,
          rekoBalance: users.rekoBalance,
          isCreator: users.isCreator,
          createdAt: users.createdAt,
        },
      })
      .from(posts)
      .leftJoin(users, eq(posts.userId, users.id))
      .where(sql`${posts.createdAt} >= ${cutoff}`)
      .orderBy(desc(posts.createdAt))
      .limit(500);

    // Build user interest profile from their kits
    let userInterestTags: string[] = [];
    if (userId) {
      const userKits = await db.select({ category: kits.category, tags: kits.tags })
        .from(kits).where(eq(kits.creatorId, userId));
      for (const kit of userKits) {
        if (kit.category) userInterestTags.push(kit.category.toLowerCase());
        for (const tag of (kit.tags || [])) userInterestTags.push(tag.toLowerCase());
      }
      // Also pull categories from voted ranks
      const userVotesRows = await db.select({ rankId: userVotes.rankId })
        .from(userVotes).where(eq(userVotes.userId, userId)).limit(50);
      for (const v of userVotesRows) {
        const [rank] = await db.select({ title: goatRanks.title })
          .from(goatRanks).where(eq(goatRanks.id, v.rankId)).limit(1);
        if (rank?.title) {
          rank.title.toLowerCase().split(/\s+/).forEach(w => {
            if (w.length > 3) userInterestTags.push(w);
          });
        }
      }
    }

    const UTILITY_TAGS = ["tip", "how-to", "guide", "hack", "tutorial", "resource", "tool", "savings", "productivity", "how to", "checklist", "plan"];
    const hasUserHistory = userInterestTags.length > 0;

    // Score each post
    const now = Date.now();
    // Seed a stable shuffle factor per post using its id (prevents same order every call)
    const scored = allPosts.map(post => {
      const ageHours = (now - new Date(post.createdAt).getTime()) / (1000 * 60 * 60);

      // Recency: 7-day (168h) half-life; posts < 1h old get a freshness spike
      const recency = Math.exp(-ageHours / 168);

      // Engagement: log scale, normalized; diminishing returns above ~100 interactions
      const engagementRaw = (post.likes || 0) + (post.comments || 0) * 2;
      const engagement = Math.min(1, Math.log1p(engagementRaw) / Math.log1p(300));

      // Interest match: compare post tags + category vs user interest tags
      const postTags = [...(post.tags || []), post.category || ""].map(t => t.toLowerCase()).filter(Boolean);
      let interestMatch: number;
      if (hasUserHistory) {
        const matches = postTags.filter(t => userInterestTags.some(u => t.includes(u) || u.includes(t))).length;
        interestMatch = Math.min(1, (matches / Math.max(postTags.length, 1)) * 2);
      } else {
        // No history: use a deterministic pseudo-random spread based on post ID
        // so the feed has category variety rather than pure engagement ranking
        const idHash = post.id.split("").reduce((acc: number, c: string) => acc + c.charCodeAt(0), 0);
        interestMatch = 0.3 + (idHash % 50) / 100; // 0.30 – 0.79 spread
      }

      // Utility boost: actionable posts (tips, guides, how-tos) get a bonus
      const hasUtility = postTags.some(t => UTILITY_TAGS.some(u => t.includes(u)));
      const utilityBonus = hasUtility ? 0.10 : 0;

      // Raw score
      const rawScore = recency * 0.35 + interestMatch * 0.32 + engagement * 0.18 + utilityBonus + 0.05;

      return { ...post, _score: rawScore, _category: post.category || "general", _userId: post.userId };
    });

    // Sort by raw score
    scored.sort((a, b) => b._score - a._score);

    // Diversity pass: limit same creator AND same category to prevent echo chambers
    const creatorCounts = new Map<string, number>();
    const categoryCounts = new Map<string, number>();
    const result = [];

    for (const post of scored) {
      const creatorId = post._userId || "unknown";
      const cat = post._category;
      const creatorCount = creatorCounts.get(creatorId) || 0;
      const categoryCount = categoryCounts.get(cat) || 0;

      // Hard caps: max 2 per creator, max 6 per category in final feed
      if (creatorCount >= 2) continue;
      if (categoryCount >= 6) continue;

      // Diminishing penalty per repeat creator
      const diversityPenalty = creatorCount * 0.20;
      const finalScore = post._score * (1 - diversityPenalty);

      creatorCounts.set(creatorId, creatorCount + 1);
      categoryCounts.set(cat, categoryCount + 1);

      const { _score, _userId, _category, ...cleanPost } = post;
      result.push({ ...cleanPost, _feedScore: Math.round(finalScore * 100) / 100 });
      if (result.length >= limit) break;
    }

    return result;
  }

  async createPost(post: InsertPost): Promise<Post> {
    const [newPost] = await db.insert(posts).values(post).returning();
    return newPost;
  }

  // REKO operations
  async createRekoTransaction(transaction: InsertRekoTransaction): Promise<RekoTransaction> {
    const [newTransaction] = await db.insert(rekoTransactions).values(transaction).returning();
    
    // Update user's REKO balance
    await this.updateUserReko(transaction.userId, transaction.amount);
    
    return newTransaction;
  }

  async getUserTransactions(userId: string, limit: number = 50): Promise<RekoTransaction[]> {
    return db.select().from(rekoTransactions)
      .where(eq(rekoTransactions.userId, userId))
      .orderBy(desc(rekoTransactions.createdAt))
      .limit(limit);
  }

  // Hungry Feature operations
  async getHungryLocalities(): Promise<HungryLocality[]> {
    return db.select().from(hungryLocalities);
  }

  async getHungryLocalityBySlug(slug: string): Promise<HungryLocality | undefined> {
    const [locality] = await db.select().from(hungryLocalities)
      .where(eq(hungryLocalities.slug, slug))
      .limit(1);
    return locality;
  }

  async createHungryLocality(locality: InsertHungryLocality): Promise<HungryLocality> {
    const [newLocality] = await db.insert(hungryLocalities).values(locality).returning();
    return newLocality;
  }

  async getHungryVenues(localityId: string, cuisine?: string, priceTier?: string): Promise<HungryVenue[]> {
    const conditions = [eq(hungryVenues.localityId, localityId)];
    
    if (cuisine) {
      conditions.push(eq(hungryVenues.cuisine, cuisine as any));
    }
    if (priceTier) {
      conditions.push(eq(hungryVenues.priceTier, priceTier as any));
    }
    
    return db.select().from(hungryVenues)
      .where(and(...conditions))
      .orderBy(desc(hungryVenues.avgRating));
  }

  async createHungryVenue(venue: InsertHungryVenue): Promise<HungryVenue> {
    const [newVenue] = await db.insert(hungryVenues).values(venue).returning();
    return newVenue;
  }

  async getHungryPowerRanks(localityId: string, cuisine?: string): Promise<HungryPowerRank[]> {
    let conditions = [eq(hungryPowerRanks.localityId, localityId)];
    
    if (cuisine) {
      conditions.push(eq(hungryPowerRanks.cuisine, cuisine as any));
    }
    
    return db.select().from(hungryPowerRanks)
      .where(and(...conditions))
      .orderBy(desc(hungryPowerRanks.updatedAt));
  }

  async getHungryPowerRank(id: string): Promise<HungryPowerRank | undefined> {
    const [powerRank] = await db.select().from(hungryPowerRanks)
      .where(eq(hungryPowerRanks.id, id))
      .limit(1);
    return powerRank;
  }

  async createHungryPowerRank(powerRank: InsertHungryPowerRank): Promise<HungryPowerRank> {
    const [newPowerRank] = await db.insert(hungryPowerRanks).values(powerRank).returning();
    return newPowerRank;
  }

  async submitHungryBallot(ballot: InsertHungryBallot): Promise<HungryBallot> {
    const [newBallot] = await db.insert(hungryBallots).values(ballot).returning();
    
    // Update total ballots count
    await db.update(hungryPowerRanks)
      .set({ 
        totalBallots: sql`${hungryPowerRanks.totalBallots} + 1`,
        updatedAt: new Date()
      })
      .where(eq(hungryPowerRanks.id, ballot.powerRankId));
    
    // Update venue scores based on ranked-choice points
    // Position 1 = N points, Position 2 = N-1 points, etc.
    const rankings = ballot.rankings;
    for (let i = 0; i < rankings.length; i++) {
      const venueId = rankings[i];
      const points = rankings.length - i;
      
      // Upsert venue score
      const [existing] = await db.select().from(hungryVenueScores)
        .where(and(
          eq(hungryVenueScores.powerRankId, ballot.powerRankId),
          eq(hungryVenueScores.venueId, venueId)
        ))
        .limit(1);
      
      if (existing) {
        await db.update(hungryVenueScores)
          .set({ 
            points: sql`${hungryVenueScores.points} + ${points}`,
            votes: sql`${hungryVenueScores.votes} + 1`
          })
          .where(eq(hungryVenueScores.id, existing.id));
      } else {
        await db.insert(hungryVenueScores).values({
          powerRankId: ballot.powerRankId,
          venueId,
          points,
          votes: 1,
          rank: 0
        });
      }
    }
    
    return newBallot;
  }

  async getHungryLeaderboard(powerRankId: string): Promise<any[]> {
    const scores = await db
      .select({
        venueId: hungryVenueScores.venueId,
        points: hungryVenueScores.points,
        votes: hungryVenueScores.votes,
        venue: {
          id: hungryVenues.id,
          name: hungryVenues.name,
          cuisine: hungryVenues.cuisine,
          priceTier: hungryVenues.priceTier,
          address: hungryVenues.address,
          image: hungryVenues.image,
          lat: hungryVenues.lat,
          lng: hungryVenues.lng,
        }
      })
      .from(hungryVenueScores)
      .leftJoin(hungryVenues, eq(hungryVenueScores.venueId, hungryVenues.id))
      .where(eq(hungryVenueScores.powerRankId, powerRankId))
      .orderBy(desc(hungryVenueScores.points));
    
    return scores.map((s: typeof scores[0], index: number) => ({
      ...s,
      rank: index + 1
    }));
  }

  // Search across all content types
  async search(query: string): Promise<{
    kits: any[];
    users: any[];
    ranks: any[];
    venues: any[];
  }> {
    const searchTerm = `%${query.toLowerCase()}%`;
    
    // Search kits by title, description
    const kitResults = await db
      .select({
        id: kits.id,
        title: kits.title,
        description: kits.description,
        category: kits.category,
        type: sql<string>`'kit'`
      })
      .from(kits)
      .where(sql`LOWER(${kits.title}) LIKE ${searchTerm} OR LOWER(${kits.description}) LIKE ${searchTerm}`)
      .limit(5);
    
    // Search users/creators by name, handle
    const userResults = await db
      .select({
        id: users.id,
        name: users.name,
        handle: users.handle,
        avatar: users.avatar,
        isCreator: users.isCreator,
        type: sql<string>`'user'`
      })
      .from(users)
      .where(sql`LOWER(${users.name}) LIKE ${searchTerm} OR LOWER(${users.handle}) LIKE ${searchTerm}`)
      .limit(5);
    
    // Search goat ranks by title
    const rankResults = await db
      .select({
        id: goatRanks.id,
        title: goatRanks.title,
        description: goatRanks.description,
        type: sql<string>`'rank'`
      })
      .from(goatRanks)
      .where(sql`LOWER(${goatRanks.title}) LIKE ${searchTerm} OR LOWER(${goatRanks.description}) LIKE ${searchTerm}`)
      .limit(5);
    
    // Search hungry venues by name, cuisine
    const venueResults = await db
      .select({
        id: hungryVenues.id,
        name: hungryVenues.name,
        cuisine: hungryVenues.cuisine,
        address: hungryVenues.address,
        type: sql<string>`'venue'`
      })
      .from(hungryVenues)
      .where(sql`LOWER(${hungryVenues.name}) LIKE ${searchTerm} OR LOWER(${hungryVenues.cuisine}::text) LIKE ${searchTerm}`)
      .limit(5);
    
    return {
      kits: kitResults,
      users: userResults,
      ranks: rankResults,
      venues: venueResults,
    };
  }

  // Get venue by ID
  async getHungryVenueById(id: string): Promise<HungryVenue | undefined> {
    const [venue] = await db.select().from(hungryVenues)
      .where(eq(hungryVenues.id, id))
      .limit(1);
    return venue;
  }

  // Reko Share operations
  async createRekoShare(share: InsertHungryRekoShare): Promise<HungryRekoShare> {
    const [newShare] = await db.insert(hungryRekoShares).values(share).returning();
    return newShare;
  }

  async getRekoSharesByVenue(venueId: string, limit: number = 20): Promise<any[]> {
    return db
      .select({
        id: hungryRekoShares.id,
        comment: hungryRekoShares.comment,
        rating: hungryRekoShares.rating,
        rekoEarned: hungryRekoShares.rekoEarned,
        createdAt: hungryRekoShares.createdAt,
        user: {
          id: users.id,
          name: users.name,
          handle: users.handle,
          avatar: users.avatar,
        }
      })
      .from(hungryRekoShares)
      .leftJoin(users, eq(hungryRekoShares.userId, users.id))
      .where(eq(hungryRekoShares.venueId, venueId))
      .orderBy(desc(hungryRekoShares.createdAt))
      .limit(limit);
  }

  async getRekoSharesByUser(userId: string, limit: number = 20): Promise<any[]> {
    return db
      .select({
        id: hungryRekoShares.id,
        comment: hungryRekoShares.comment,
        rating: hungryRekoShares.rating,
        rekoEarned: hungryRekoShares.rekoEarned,
        createdAt: hungryRekoShares.createdAt,
        venue: {
          id: hungryVenues.id,
          name: hungryVenues.name,
          cuisine: hungryVenues.cuisine,
          address: hungryVenues.address,
          image: hungryVenues.image,
        }
      })
      .from(hungryRekoShares)
      .leftJoin(hungryVenues, eq(hungryRekoShares.venueId, hungryVenues.id))
      .where(eq(hungryRekoShares.userId, userId))
      .orderBy(desc(hungryRekoShares.createdAt))
      .limit(limit);
  }

  async getRecentRekoShares(limit: number = 20): Promise<any[]> {
    return db
      .select({
        id: hungryRekoShares.id,
        comment: hungryRekoShares.comment,
        rating: hungryRekoShares.rating,
        rekoEarned: hungryRekoShares.rekoEarned,
        createdAt: hungryRekoShares.createdAt,
        user: {
          id: users.id,
          name: users.name,
          handle: users.handle,
          avatar: users.avatar,
        },
        venue: {
          id: hungryVenues.id,
          name: hungryVenues.name,
          cuisine: hungryVenues.cuisine,
          address: hungryVenues.address,
          image: hungryVenues.image,
        }
      })
      .from(hungryRekoShares)
      .leftJoin(users, eq(hungryRekoShares.userId, users.id))
      .leftJoin(hungryVenues, eq(hungryRekoShares.venueId, hungryVenues.id))
      .orderBy(desc(hungryRekoShares.createdAt))
      .limit(limit);
  }

  // External cache operations
  async getExternalCache(geohash: string, cuisine?: string): Promise<HungryExternalCache | undefined> {
    const conditions = [eq(hungryExternalCache.geohash, geohash)];
    if (cuisine) {
      conditions.push(eq(hungryExternalCache.cuisine, cuisine));
    } else {
      conditions.push(sql`${hungryExternalCache.cuisine} IS NULL`);
    }
    
    const [cache] = await db.select().from(hungryExternalCache)
      .where(and(...conditions))
      .limit(1);
    
    // Check if cache is still valid (12 hours TTL)
    if (cache) {
      const cacheAge = Date.now() - new Date(cache.fetchedAt).getTime();
      const TTL = 12 * 60 * 60 * 1000; // 12 hours in ms
      if (cacheAge < TTL) {
        return cache;
      }
    }
    return undefined;
  }

  async setExternalCache(geohash: string, cuisine: string | undefined, payload: string): Promise<HungryExternalCache> {
    // Delete old cache entries for this geohash/cuisine combo
    const conditions = [eq(hungryExternalCache.geohash, geohash)];
    if (cuisine) {
      conditions.push(eq(hungryExternalCache.cuisine, cuisine));
    } else {
      conditions.push(sql`${hungryExternalCache.cuisine} IS NULL`);
    }
    await db.delete(hungryExternalCache).where(and(...conditions));
    
    const [cache] = await db.insert(hungryExternalCache).values({
      geohash,
      cuisine: cuisine || null,
      payload,
    }).returning();
    return cache;
  }

  // Find nearest locality using Haversine formula approximation
  async findNearestLocality(lat: number, lng: number): Promise<HungryLocality | undefined> {
    const localities = await this.getHungryLocalities();
    if (localities.length === 0) return undefined;
    
    let nearest = localities[0];
    let minDistance = Infinity;
    
    for (const loc of localities) {
      // Simple Euclidean approximation (good enough for small distances)
      const distance = Math.sqrt(
        Math.pow(loc.lat - lat, 2) + Math.pow(loc.lng - lng, 2)
      );
      if (distance < minDistance) {
        minDistance = distance;
        nearest = loc;
      }
    }
    
    // Only return if within reasonable distance (about 50km ~ 0.45 degrees)
    if (minDistance < 0.45) {
      return nearest;
    }
    return undefined;
  }

  // Get recommendations combining community rankings with external data
  async getRecommendations(lat: number, lng: number, cuisine: string, priceTier?: string): Promise<any> {
    // Try to find nearest locality with community data
    const nearestLocality = await this.findNearestLocality(lat, lng);
    
    let communityResults: any[] = [];
    let powerRankInfo = null;
    
    if (nearestLocality) {
      // Fetch community power rankings for this locality/cuisine
      const powerRanks = await this.getHungryPowerRanks(nearestLocality.id, cuisine);
      
      if (powerRanks.length > 0) {
        const activePowerRank = powerRanks[0];
        powerRankInfo = activePowerRank;
        const leaderboard = await this.getHungryLeaderboard(activePowerRank.id);
        
        // Filter by price tier if specified
        communityResults = leaderboard.filter(entry => {
          if (!priceTier) return true;
          return entry.venue?.priceTier === priceTier;
        }).map(entry => ({
          ...entry,
          source: 'community',
          locality: nearestLocality.name,
        }));
      }
    }
    
    return {
      locality: nearestLocality,
      powerRank: powerRankInfo,
      communityResults,
      hasCommunityData: communityResults.length > 0,
      lat,
      lng,
      cuisine,
      priceTier,
    };
  }

  // Virtual Influencer operations
  async getVirtualInfluencers(type?: string): Promise<VirtualInfluencer[]> {
    if (type) {
      return db.select().from(virtualInfluencers)
        .where(and(
          eq(virtualInfluencers.type, type as any),
          eq(virtualInfluencers.isActive, true)
        ))
        .orderBy(desc(virtualInfluencers.totalConversations));
    }
    return db.select().from(virtualInfluencers)
      .where(eq(virtualInfluencers.isActive, true))
      .orderBy(desc(virtualInfluencers.totalConversations));
  }

  async getVirtualInfluencer(id: string): Promise<VirtualInfluencer | undefined> {
    const [influencer] = await db.select().from(virtualInfluencers)
      .where(eq(virtualInfluencers.id, id)).limit(1);
    return influencer;
  }

  async getVirtualInfluencerByHandle(handle: string): Promise<VirtualInfluencer | undefined> {
    const [influencer] = await db.select().from(virtualInfluencers)
      .where(eq(virtualInfluencers.handle, handle)).limit(1);
    return influencer;
  }

  async createVirtualInfluencer(influencer: InsertVirtualInfluencer): Promise<VirtualInfluencer> {
    const [created] = await db.insert(virtualInfluencers).values(influencer).returning();
    return created;
  }

  // Conversation operations
  async getConversation(id: string): Promise<Conversation | undefined> {
    const [conv] = await db.select().from(conversations)
      .where(eq(conversations.id, id)).limit(1);
    return conv;
  }

  async getUserConversations(userId: string, limit: number = 20): Promise<any[]> {
    const results = await db.select({
      id: conversations.id,
      userId: conversations.userId,
      influencerId: conversations.influencerId,
      title: conversations.title,
      context: conversations.context,
      messageCount: conversations.messageCount,
      lastMessageAt: conversations.lastMessageAt,
      createdAt: conversations.createdAt,
      influencer: {
        id: virtualInfluencers.id,
        name: virtualInfluencers.name,
        handle: virtualInfluencers.handle,
        avatar: virtualInfluencers.avatar,
        type: virtualInfluencers.type,
      }
    })
    .from(conversations)
    .leftJoin(virtualInfluencers, eq(conversations.influencerId, virtualInfluencers.id))
    .where(eq(conversations.userId, userId))
    .orderBy(desc(conversations.lastMessageAt))
    .limit(limit);
    
    return results;
  }

  async createConversation(conversation: InsertConversation): Promise<Conversation> {
    const [created] = await db.insert(conversations).values(conversation).returning();
    
    // Increment influencer conversation count
    await db.update(virtualInfluencers)
      .set({ totalConversations: sql`${virtualInfluencers.totalConversations} + 1` })
      .where(eq(virtualInfluencers.id, conversation.influencerId));
    
    return created;
  }

  async updateConversation(id: string, updates: Partial<Conversation>): Promise<void> {
    await db.update(conversations).set(updates).where(eq(conversations.id, id));
  }

  // Message operations
  async getMessages(conversationId: string, limit: number = 50): Promise<Message[]> {
    return db.select().from(messages)
      .where(eq(messages.conversationId, conversationId))
      .orderBy(messages.createdAt)
      .limit(limit);
  }

  async createMessage(message: InsertMessage): Promise<Message> {
    const [created] = await db.insert(messages).values(message).returning();
    
    // Update conversation
    await db.update(conversations)
      .set({ 
        messageCount: sql`${conversations.messageCount} + 1`,
        lastMessageAt: new Date()
      })
      .where(eq(conversations.id, message.conversationId));
    
    return created;
  }

  // Influencer Content operations
  async getInfluencerContent(influencerId: string, limit: number = 20): Promise<InfluencerContent[]> {
    return db.select().from(influencerContent)
      .where(and(
        eq(influencerContent.influencerId, influencerId),
        eq(influencerContent.isPublished, true)
      ))
      .orderBy(desc(influencerContent.createdAt))
      .limit(limit);
  }

  async createInfluencerContent(content: InsertInfluencerContent): Promise<InfluencerContent> {
    const [created] = await db.insert(influencerContent).values(content).returning();
    return created;
  }

  async getTrending(): Promise<{ kits: any[]; ranks: any[]; posts: any[] }> {
    const trendingKits = await db
      .select({
        id: kits.id,
        title: kits.title,
        category: kits.category,
        likes: kits.likes,
        creator: {
          id: users.id,
          name: users.name,
          handle: users.handle,
          avatar: users.avatar,
        },
      })
      .from(kits)
      .leftJoin(users, eq(kits.creatorId, users.id))
      .orderBy(desc(kits.likes))
      .limit(5);

    const trendingRanks = await db
      .select({
        id: goatRanks.id,
        title: goatRanks.title,
        image: goatRanks.image,
        totalVotes: sql<number>`COALESCE(SUM(${rankOptions.votes}), 0)`,
      })
      .from(goatRanks)
      .leftJoin(rankOptions, eq(rankOptions.rankId, goatRanks.id))
      .groupBy(goatRanks.id, goatRanks.title, goatRanks.image)
      .orderBy(desc(sql`COALESCE(SUM(${rankOptions.votes}), 0)`))
      .limit(5);

    const trendingPosts = await db
      .select({
        id: posts.id,
        content: posts.content,
        type: posts.type,
        likes: posts.likes,
        comments: posts.comments,
        author: {
          id: users.id,
          name: users.name,
          handle: users.handle,
          avatar: users.avatar,
        },
      })
      .from(posts)
      .leftJoin(users, eq(posts.userId, users.id))
      .orderBy(desc(sql`${posts.likes} + ${posts.comments}`))
      .limit(5);

    return { kits: trendingKits, ranks: trendingRanks, posts: trendingPosts };
  }

  // Feedback operations
  async createFeedback(item: InsertFeedback): Promise<Feedback> {
    const [row] = await db.insert(feedback).values(item).returning();
    return row;
  }

  async getFeedback(limit = 50): Promise<Feedback[]> {
    return db.select().from(feedback).orderBy(desc(feedback.createdAt)).limit(limit);
  }
}

export const storage = new DatabaseStorage();

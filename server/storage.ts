import { type User, type InsertUser, type Kit, type InsertKit, type KitProduct, type InsertKitProduct, type GoatRank, type InsertGoatRank, type RankOption, type InsertRankOption, type UserVote, type InsertUserVote, type Post, type InsertPost, type RekoTransaction, type InsertRekoTransaction, users, kits, kitProducts, goatRanks, rankOptions, userVotes, posts, rekoTransactions } from "@shared/schema";
import { db } from "./db";
import { eq, desc, and, sql } from "drizzle-orm";

export interface IStorage {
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
  createPost(post: InsertPost): Promise<Post>;
  
  // REKO operations
  createRekoTransaction(transaction: InsertRekoTransaction): Promise<RekoTransaction>;
  getUserTransactions(userId: string, limit?: number): Promise<RekoTransaction[]>;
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
}

export const storage = new DatabaseStorage();

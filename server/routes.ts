import type { Express } from "express";
import { createServer, type Server } from "http";
import { storage } from "./storage";
import { insertKitSchema, insertKitProductSchema, insertGoatRankSchema, insertRankOptionSchema, insertPostSchema, insertHungryLocalitySchema, insertHungryVenueSchema, insertHungryPowerRankSchema, insertHungryBallotSchema } from "@shared/schema";
import { fromError } from "zod-validation-error";

export async function registerRoutes(
  httpServer: Server,
  app: Express
): Promise<Server> {
  
  // ========================================
  // KITS ROUTES
  // ========================================
  
  // Get all kits
  app.get("/api/kits", async (req, res) => {
    try {
      const limit = parseInt(req.query.limit as string) || 50;
      const offset = parseInt(req.query.offset as string) || 0;
      const kits = await storage.getKits(limit, offset);
      res.json(kits);
    } catch (error: any) {
      console.error("Error fetching kits:", error);
      res.status(500).json({ error: "Failed to fetch kits", details: error.message });
    }
  });

  // Get single kit with products
  app.get("/api/kits/:id", async (req, res) => {
    try {
      const kit = await storage.getKit(req.params.id);
      if (!kit) {
        return res.status(404).json({ error: "Kit not found" });
      }
      const products = await storage.getKitProducts(kit.id);
      res.json({ ...kit, products });
    } catch (error) {
      res.status(500).json({ error: "Failed to fetch kit" });
    }
  });

  // Get kits by creator
  app.get("/api/users/:userId/kits", async (req, res) => {
    try {
      const kits = await storage.getKitsByCreator(req.params.userId);
      res.json(kits);
    } catch (error) {
      res.status(500).json({ error: "Failed to fetch creator kits" });
    }
  });

  // Create kit with products
  app.post("/api/kits", async (req, res) => {
    try {
      const kitData = insertKitSchema.parse(req.body);
      const kit = await storage.createKit(kitData);
      
      // Add products if provided
      if (req.body.products && Array.isArray(req.body.products)) {
        for (let i = 0; i < req.body.products.length; i++) {
          const productData = insertKitProductSchema.parse({
            ...req.body.products[i],
            kitId: kit.id,
            displayOrder: i
          });
          await storage.createKitProduct(productData);
        }
      }

      // Award REKO for creating kit
      await storage.createRekoTransaction({
        userId: kit.creatorId,
        amount: 50,
        type: "earn",
        description: "Created GoatKit",
        relatedKitId: kit.id,
      });

      res.status(201).json(kit);
    } catch (error) {
      const validationError = fromError(error);
      res.status(400).json({ error: validationError.toString() });
    }
  });

  // Like a kit
  app.post("/api/kits/:id/like", async (req, res) => {
    try {
      await storage.likeKit(req.params.id);
      res.json({ success: true });
    } catch (error) {
      res.status(500).json({ error: "Failed to like kit" });
    }
  });

  // ========================================
  // GOATRANKS ROUTES
  // ========================================

  // Get all ranks
  app.get("/api/ranks", async (req, res) => {
    try {
      const limit = parseInt(req.query.limit as string) || 50;
      const ranks = await storage.getGoatRanks(limit);
      res.json(ranks);
    } catch (error) {
      res.status(500).json({ error: "Failed to fetch ranks" });
    }
  });

  // Get single rank with options
  app.get("/api/ranks/:id", async (req, res) => {
    try {
      const rank = await storage.getGoatRank(req.params.id);
      if (!rank) {
        return res.status(404).json({ error: "Rank not found" });
      }
      const options = await storage.getRankOptions(rank.id);
      
      // Calculate percentages
      const totalVotes = options.reduce((sum, opt) => sum + opt.votes, 0);
      const optionsWithPercentage = options.map(opt => ({
        ...opt,
        percentage: totalVotes > 0 ? Math.round((opt.votes / totalVotes) * 100) : 0
      }));

      res.json({ ...rank, options: optionsWithPercentage });
    } catch (error) {
      res.status(500).json({ error: "Failed to fetch rank" });
    }
  });

  // Create rank with options
  app.post("/api/ranks", async (req, res) => {
    try {
      const rankData = insertGoatRankSchema.parse(req.body);
      const rank = await storage.createGoatRank(rankData);

      // Add options if provided
      if (req.body.options && Array.isArray(req.body.options)) {
        for (const optionText of req.body.options) {
          await storage.createRankOption({
            rankId: rank.id,
            text: optionText
          });
        }
      }

      // Award REKO for creating rank
      await storage.createRekoTransaction({
        userId: rank.creatorId,
        amount: 50,
        type: "earn",
        description: "Created GoatRank Challenge",
      });

      res.status(201).json(rank);
    } catch (error) {
      const validationError = fromError(error);
      res.status(400).json({ error: validationError.toString() });
    }
  });

  // Vote on a rank option
  app.post("/api/ranks/:rankId/vote", async (req, res) => {
    try {
      const { userId, optionId } = req.body;
      
      if (!userId || !optionId) {
        return res.status(400).json({ error: "userId and optionId required" });
      }

      await storage.voteOnOption(userId, req.params.rankId, optionId);

      // Award REKO for voting
      await storage.createRekoTransaction({
        userId,
        amount: 10,
        type: "earn",
        description: "Voted on GoatRank",
      });

      res.json({ success: true });
    } catch (error: any) {
      if (error.message?.includes("already voted")) {
        return res.status(400).json({ error: error.message });
      }
      res.status(500).json({ error: "Failed to vote" });
    }
  });

  // Check if user has voted
  app.get("/api/ranks/:rankId/vote/:userId", async (req, res) => {
    try {
      const vote = await storage.getUserVote(req.params.userId, req.params.rankId);
      res.json({ voted: !!vote, optionId: vote?.optionId });
    } catch (error) {
      res.status(500).json({ error: "Failed to check vote" });
    }
  });

  // ========================================
  // POSTS/FEED ROUTES
  // ========================================

  // Get feed
  app.get("/api/feed", async (req, res) => {
    try {
      const limit = parseInt(req.query.limit as string) || 50;
      const offset = parseInt(req.query.offset as string) || 0;
      const posts = await storage.getPosts(limit, offset);
      res.json(posts);
    } catch (error: any) {
      console.error("Error fetching feed:", error);
      res.status(500).json({ error: "Failed to fetch feed", details: error.message });
    }
  });

  // Create post
  app.post("/api/posts", async (req, res) => {
    try {
      const postData = insertPostSchema.parse(req.body);
      const post = await storage.createPost(postData);

      // Award REKO for posting
      await storage.createRekoTransaction({
        userId: post.userId,
        amount: 50,
        type: "earn",
        description: "Created Post",
        relatedPostId: post.id,
      });

      res.status(201).json(post);
    } catch (error) {
      const validationError = fromError(error);
      res.status(400).json({ error: validationError.toString() });
    }
  });

  // ========================================
  // USER ROUTES
  // ========================================

  // Get user profile
  app.get("/api/users/:id", async (req, res) => {
    try {
      const user = await storage.getUser(req.params.id);
      if (!user) {
        return res.status(404).json({ error: "User not found" });
      }
      // Don't send password
      const { password, ...userWithoutPassword } = user;
      res.json(userWithoutPassword);
    } catch (error) {
      res.status(500).json({ error: "Failed to fetch user" });
    }
  });

  // Get user transactions
  app.get("/api/users/:id/transactions", async (req, res) => {
    try {
      const limit = parseInt(req.query.limit as string) || 50;
      const transactions = await storage.getUserTransactions(req.params.id, limit);
      res.json(transactions);
    } catch (error) {
      res.status(500).json({ error: "Failed to fetch transactions" });
    }
  });

  // ========================================
  // HUNGRY FEATURE ROUTES
  // ========================================

  // Get all localities
  app.get("/api/hungry/localities", async (req, res) => {
    try {
      const localities = await storage.getHungryLocalities();
      res.json(localities);
    } catch (error) {
      res.status(500).json({ error: "Failed to fetch localities" });
    }
  });

  // Get locality by slug
  app.get("/api/hungry/localities/:slug", async (req, res) => {
    try {
      const locality = await storage.getHungryLocalityBySlug(req.params.slug);
      if (!locality) {
        return res.status(404).json({ error: "Locality not found" });
      }
      res.json(locality);
    } catch (error) {
      res.status(500).json({ error: "Failed to fetch locality" });
    }
  });

  // Create locality
  app.post("/api/hungry/localities", async (req, res) => {
    try {
      const localityData = insertHungryLocalitySchema.parse(req.body);
      const locality = await storage.createHungryLocality(localityData);
      res.status(201).json(locality);
    } catch (error) {
      const validationError = fromError(error);
      res.status(400).json({ error: validationError.toString() });
    }
  });

  // Get venues by locality
  app.get("/api/hungry/localities/:localityId/venues", async (req, res) => {
    try {
      const cuisine = req.query.cuisine as string | undefined;
      const priceTier = req.query.priceTier as string | undefined;
      const venues = await storage.getHungryVenues(req.params.localityId, cuisine, priceTier);
      res.json(venues);
    } catch (error) {
      res.status(500).json({ error: "Failed to fetch venues" });
    }
  });

  // Create venue
  app.post("/api/hungry/venues", async (req, res) => {
    try {
      const venueData = insertHungryVenueSchema.parse(req.body);
      const venue = await storage.createHungryVenue(venueData);
      res.status(201).json(venue);
    } catch (error) {
      const validationError = fromError(error);
      res.status(400).json({ error: validationError.toString() });
    }
  });

  // Get power rankings for locality
  app.get("/api/hungry/localities/:localityId/powerranks", async (req, res) => {
    try {
      const cuisine = req.query.cuisine as string | undefined;
      const powerRanks = await storage.getHungryPowerRanks(req.params.localityId, cuisine);
      res.json(powerRanks);
    } catch (error) {
      res.status(500).json({ error: "Failed to fetch power rankings" });
    }
  });

  // Get single power ranking with leaderboard
  app.get("/api/hungry/powerranks/:id", async (req, res) => {
    try {
      const powerRank = await storage.getHungryPowerRank(req.params.id);
      if (!powerRank) {
        return res.status(404).json({ error: "Power ranking not found" });
      }
      const leaderboard = await storage.getHungryLeaderboard(powerRank.id);
      res.json({ ...powerRank, leaderboard });
    } catch (error) {
      res.status(500).json({ error: "Failed to fetch power ranking" });
    }
  });

  // Create power ranking
  app.post("/api/hungry/powerranks", async (req, res) => {
    try {
      const powerRankData = insertHungryPowerRankSchema.parse(req.body);
      const powerRank = await storage.createHungryPowerRank(powerRankData);
      res.status(201).json(powerRank);
    } catch (error) {
      const validationError = fromError(error);
      res.status(400).json({ error: validationError.toString() });
    }
  });

  // Submit ballot (vote)
  app.post("/api/hungry/powerranks/:id/vote", async (req, res) => {
    try {
      const ballotData = insertHungryBallotSchema.parse({
        ...req.body,
        powerRankId: req.params.id
      });
      const ballot = await storage.submitHungryBallot(ballotData);

      // Award REKO for voting
      await storage.createRekoTransaction({
        userId: ballotData.userId,
        amount: 15,
        type: "earn",
        description: "Voted on Live PowerRanking",
      });

      res.status(201).json(ballot);
    } catch (error) {
      const validationError = fromError(error);
      res.status(400).json({ error: validationError.toString() });
    }
  });

  // ========================================
  // SEED ROUTE (Development Only)
  // ========================================
  if (process.env.NODE_ENV === "development") {
    app.post("/api/seed", async (req, res) => {
      try {
        const { seed } = await import("./seed");
        await seed();
        res.json({ message: "Database seeded successfully" });
      } catch (error: any) {
        console.error("Seed error:", error);
        res.status(500).json({ error: error.message, stack: error.stack });
      }
    });
  }

  return httpServer;
}

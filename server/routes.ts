import type { Express } from "express";
import { createServer, type Server } from "http";
import { storage } from "./storage";
import { insertKitSchema, insertKitProductSchema, insertGoatRankSchema, insertRankOptionSchema, insertPostSchema, insertHungryLocalitySchema, insertHungryVenueSchema, insertHungryPowerRankSchema, insertHungryBallotSchema, insertVirtualInfluencerSchema, insertConversationSchema, insertMessageSchema, insertFeedbackSchema } from "@shared/schema";
import { fromError } from "zod-validation-error";
import { generateInfluencerResponse, generateWelcomeMessage, generateRecommendationResponse, enrichGoatRankOptions, generateLocationInsights, type InfluencerPersona, type ChatMessage, type ConversationContext } from "./ai";

export async function registerRoutes(
  httpServer: Server,
  app: Express
): Promise<Server> {
  
  // ========================================
  // MOCK AUTH - Returns first DB user as "current user"
  // ========================================
  app.get("/api/users/me", async (req, res) => {
    try {
      // Return the first seeded user as the mock current user
      const { db } = await import("./db");
      const { users } = await import("@shared/schema");
      const { desc } = await import("drizzle-orm");
      const [user] = await db.select().from(users).orderBy(desc(users.createdAt)).limit(1);
      if (!user) {
        return res.status(404).json({ error: "No users found. Run /api/seed first." });
      }
      res.json(user);
    } catch (error: any) {
      res.status(500).json({ error: "Failed to get current user", details: error.message });
    }
  });

  // ========================================
  // SEARCH ROUTES
  // ========================================
  
  // Global search across all content types
  app.get("/api/search", async (req, res) => {
    try {
      const query = req.query.q as string;
      
      if (!query || query.length < 2) {
        return res.json({ kits: [], users: [], ranks: [], venues: [] });
      }
      
      const results = await storage.search(query);
      res.json(results);
    } catch (error: any) {
      console.error("Search error:", error);
      res.status(500).json({ error: "Search failed", details: error.message });
    }
  });

  // ========================================
  // TRENDING ROUTE
  // ========================================
  app.get("/api/trending", async (req, res) => {
    try {
      const data = await storage.getTrending();
      res.json(data);
    } catch (error: any) {
      console.error("Trending error:", error);
      res.status(500).json({ error: "Failed to fetch trending data", details: error.message });
    }
  });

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

  // Get feed (chronological)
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

  // Get personalized feed (scored algorithm)
  app.get("/api/feed/personalized", async (req, res) => {
    try {
      const userId = req.query.userId as string | undefined;
      const limit = parseInt(req.query.limit as string) || 50;
      const posts = await storage.getPersonalizedFeed(userId, limit);
      res.json(posts);
    } catch (error: any) {
      console.error("Error fetching personalized feed:", error);
      res.status(500).json({ error: "Failed to fetch personalized feed", details: error.message });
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

  // Haversine distance in miles between two lat/lng points
  function haversineDistanceMiles(lat1: number, lng1: number, lat2: number, lng2: number): number {
    const R = 3958.8;
    const dLat = (lat2 - lat1) * Math.PI / 180;
    const dLng = (lng2 - lng1) * Math.PI / 180;
    const a =
      Math.sin(dLat / 2) * Math.sin(dLat / 2) +
      Math.cos(lat1 * Math.PI / 180) * Math.cos(lat2 * Math.PI / 180) *
      Math.sin(dLng / 2) * Math.sin(dLng / 2);
    return R * 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
  }

  // Main recommendations endpoint - location-based with fallback to external data
  app.post("/api/hungry/recommendations", async (req, res) => {
    try {
      const { lat, lng, cuisine, priceTier, radiusMiles } = req.body;
      
      if (typeof lat !== 'number' || typeof lng !== 'number') {
        return res.status(400).json({ error: "Valid lat and lng coordinates required" });
      }
      
      if (!cuisine) {
        return res.status(400).json({ error: "Cuisine type required" });
      }

      // Get community recommendations
      const recommendations = await storage.getRecommendations(lat, lng, cuisine, priceTier);
      
      // If we have community data, return it
      if (recommendations.hasCommunityData) {
        // Annotate each result with distance from user's exact location
        let results = recommendations.communityResults.map((r: any) => {
          const venueLat = r.venue?.lat;
          const venueLng = r.venue?.lng;
          const distanceMiles =
            venueLat != null && venueLng != null
              ? haversineDistanceMiles(lat, lng, venueLat, venueLng)
              : null;
          return {
            ...r,
            venue: r.venue ? { ...r.venue, distanceMiles } : r.venue,
          };
        });

        // Filter by proximity if requested
        if (typeof radiusMiles === 'number' && radiusMiles > 0) {
          results = results.filter((r: any) =>
            r.venue?.distanceMiles == null || r.venue.distanceMiles <= radiusMiles
          );
        }

        // Re-rank after filtering
        results = results.map((r: any, idx: number) => ({ ...r, rank: idx + 1 }));

        return res.json({
          source: 'community',
          locality: recommendations.locality?.name || 'Nearby',
          powerRank: recommendations.powerRank,
          results,
          totalVotes: recommendations.powerRank?.totalBallots || 0,
        });
      }
      
      // Fall back to external data sources
      const radius = 8047; // 5 miles radius
      const geohash = `${Math.round(lat * 10)}_${Math.round(lng * 10)}`;
      
      // Check cache first
      let cachedData = await storage.getExternalCache(geohash, cuisine);
      
      if (cachedData) {
        const restaurants = JSON.parse(cachedData.payload);
        const filtered = priceTier 
          ? restaurants.filter((r: any) => r.priceTier === priceTier)
          : restaurants;
        
        return res.json({
          source: 'external',
          locality: `Near ${lat.toFixed(2)}, ${lng.toFixed(2)}`,
          results: filtered.map((r: any, index: number) => ({
            rank: index + 1,
            venue: r,
            points: r.score || 0,
            votes: r.reviewCount || 0,
            source: r.dataSource || 'external',
          })),
          cached: true,
        });
      }
      
      // Cuisine mapping with keywords for matching
      const cuisineConfig: Record<string, { 
        osmTags: string[]; 
        otmKinds: string[];
        keywords: string[];
      }> = {
        seafood: { 
          osmTags: ["seafood", "fish", "fish_and_chips", "oyster", "crab", "lobster", "clam"],
          otmKinds: ["seafoods"],
          keywords: ["seafood", "fish", "oyster", "lobster", "crab", "shrimp", "clam", "mussel", "sushi"]
        },
        italian: { 
          osmTags: ["italian", "pasta"],
          otmKinds: ["italian_restaurants"],
          keywords: ["italian", "pasta", "trattoria", "ristorante", "osteria"]
        },
        mexican: { 
          osmTags: ["mexican", "tex-mex", "burrito", "taco", "taqueria"],
          otmKinds: ["mexican_restaurants"],
          keywords: ["mexican", "taco", "burrito", "enchilada", "taqueria", "cantina", "tortilla"]
        },
        chinese: { 
          osmTags: ["chinese", "dim_sum", "cantonese", "szechuan", "sichuan", "hunan"],
          otmKinds: ["chinese_restaurants"],
          keywords: ["chinese", "dim sum", "cantonese", "szechuan", "wok", "noodle"]
        },
        japanese: { 
          osmTags: ["japanese", "ramen", "izakaya", "tempura", "udon", "yakitori"],
          otmKinds: ["japanese_restaurants"],
          keywords: ["japanese", "ramen", "izakaya", "tempura", "udon", "yakitori", "teriyaki"]
        },
        thai: { 
          osmTags: ["thai"],
          otmKinds: ["thai_restaurants"],
          keywords: ["thai", "pad thai", "curry", "tom yum", "satay"]
        },
        indian: { 
          osmTags: ["indian", "curry", "tandoori", "biryani"],
          otmKinds: ["indian_restaurants"],
          keywords: ["indian", "curry", "tandoori", "biryani", "naan", "masala", "tikka"]
        },
        american: { 
          osmTags: ["american", "burger", "steak", "diner"],
          otmKinds: ["american_restaurants"],
          keywords: ["american", "burger", "steak", "grill", "diner", "bbq"]
        },
        bbq: { 
          osmTags: ["bbq", "barbecue", "grill", "smokehouse"],
          otmKinds: ["bbq_restaurants"],
          keywords: ["bbq", "barbecue", "smokehouse", "ribs", "brisket", "pulled pork"]
        },
        pizza: { 
          osmTags: ["pizza", "pizzeria"],
          otmKinds: ["pizzerias"],
          keywords: ["pizza", "pizzeria", "pie"]
        },
        sushi: { 
          osmTags: ["sushi", "japanese"],
          otmKinds: ["sushi_restaurants"],
          keywords: ["sushi", "sashimi", "maki", "omakase", "nigiri"]
        },
        vegetarian: { 
          osmTags: ["vegetarian", "vegan", "salad", "health_food"],
          otmKinds: ["vegetarian_restaurants"],
          keywords: ["vegetarian", "vegan", "plant-based", "salad", "organic", "health"]
        },
      };

      const config = cuisineConfig[cuisine.toLowerCase()] || { 
        osmTags: [cuisine], 
        otmKinds: [`${cuisine}_restaurants`],
        keywords: [cuisine]
      };
      
      // Helper: Calculate distance in meters
      const calculateDistance = (lat1: number, lng1: number, lat2: number, lng2: number): number => {
        const R = 6371e3;
        const φ1 = (lat1 * Math.PI) / 180;
        const φ2 = (lat2 * Math.PI) / 180;
        const Δφ = ((lat2 - lat1) * Math.PI) / 180;
        const Δλ = ((lng2 - lng1) * Math.PI) / 180;
        const a = Math.sin(Δφ / 2) ** 2 + Math.cos(φ1) * Math.cos(φ2) * Math.sin(Δλ / 2) ** 2;
        const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
        return Math.round(R * c);
      };
      
      // Helper: Calculate cuisine confidence based on name and tags
      const calculateCuisineConfidence = (name: string, cuisineTag: string | undefined, keywords: string[]): number => {
        const nameLower = name.toLowerCase();
        const cuisineLower = (cuisineTag || "").toLowerCase();
        
        // Check for exact cuisine tag match
        for (const tag of config.osmTags) {
          if (cuisineLower.includes(tag)) return 1.0;
        }
        
        // Check for keyword matches in name
        let keywordMatches = 0;
        for (const keyword of keywords) {
          if (nameLower.includes(keyword.toLowerCase())) {
            keywordMatches++;
          }
        }
        
        if (keywordMatches > 0) return 0.5 + (keywordMatches * 0.15);
        
        // No match found
        return 0;
      };
      
      // Helper: transform a raw OSM element into our venue shape
      const osmElementToVenue = (el: any, fallbackCuisine: string) => {
        const tags = el.tags || {};
        const elLat = el.lat || el.center?.lat;
        const elLng = el.lon || el.center?.lon;
        if (!tags.name || !elLat || !elLng) return null;
        const distance = calculateDistance(lat, lng, elLat, elLng);
        const confidence = calculateCuisineConfidence(tags.name, tags.cuisine, config.keywords);
        let derivedPriceTier = "$$";
        if (tags["price:range"]) {
          const p = tags["price:range"].toLowerCase();
          if (p.includes("cheap") || p.includes("budget")) derivedPriceTier = "$";
          else if (p.includes("expensive") || p.includes("upscale")) derivedPriceTier = "$$$";
          else if (p.includes("fine") || p.includes("luxury")) derivedPriceTier = "$$$$";
        }
        const distancePenalty = Math.min(30, distance / 300);
        return {
          id: `osm_${el.id}`,
          name: tags.name,
          cuisine: tags.cuisine || fallbackCuisine,
          priceTier: derivedPriceTier,
          address: [tags["addr:housenumber"], tags["addr:street"], tags["addr:city"]]
            .filter(Boolean).join(" ") || `${(distance / 1000).toFixed(1)}km away`,
          lat: elLat,
          lng: elLng,
          image: null,
          distance,
          phone: tags.phone || tags["contact:phone"],
          website: tags.website || tags["contact:website"],
          openingHours: tags.opening_hours,
          score: Math.round(50 - Math.min(30, distance / 300)),
          confidence,
          dataSource: 'openstreetmap',
        };
      };

      // Fetch from OpenStreetMap with TWO-STAGE strategy:
      // Stage 1 — strict cuisine tag filter (fast & precise)
      // Stage 2 — if < 8 results, fall back to broad all-restaurant query + name/tag scoring
      let osmRestaurants: any[] = [];
      try {
        const cuisineRegex = config.osmTags.join("|");

        // Stage 1: strict cuisine filter
        const strictQuery = `[out:json][timeout:20];(node["amenity"="restaurant"]["cuisine"~"${cuisineRegex}",i](around:${radius},${lat},${lng});way["amenity"="restaurant"]["cuisine"~"${cuisineRegex}",i](around:${radius},${lat},${lng}););out center;`;
        const strictResp = await fetch("https://overpass-api.de/api/interpreter", {
          method: "POST",
          headers: { "Content-Type": "application/x-www-form-urlencoded" },
          body: "data=" + encodeURIComponent(strictQuery),
          signal: AbortSignal.timeout(22000),
        });

        let strictResults: any[] = [];
        if (strictResp.ok) {
          const d = await strictResp.json();
          strictResults = (d.elements || [])
            .map((el: any) => osmElementToVenue(el, cuisine))
            .filter((r: any) => r && r.confidence >= 0.3);
        }

        if (strictResults.length >= 8) {
          // Enough tagged restaurants — use them
          osmRestaurants = strictResults;
        } else {
          // Stage 2: broad all-restaurant search, filter by name/tag scoring
          const broadQuery = `[out:json][timeout:25];(node["amenity"="restaurant"](around:${radius},${lat},${lng});way["amenity"="restaurant"](around:${radius},${lat},${lng}););out center;`;
          const broadResp = await fetch("https://overpass-api.de/api/interpreter", {
            method: "POST",
            headers: { "Content-Type": "application/x-www-form-urlencoded" },
            body: "data=" + encodeURIComponent(broadQuery),
            signal: AbortSignal.timeout(27000),
          });

          if (broadResp.ok) {
            const d = await broadResp.json();
            const broadResults = (d.elements || [])
              .map((el: any) => osmElementToVenue(el, cuisine))
              .filter((r: any) => r !== null);

            // Merge: include strict results (high confidence) + scored broad results
            const strictIds = new Set(strictResults.map((r: any) => r.id));
            const broadScored = broadResults
              .filter((r: any) => !strictIds.has(r.id))
              .map((r: any) => ({ ...r, confidence: calculateCuisineConfidence(r.name, r.cuisine, config.keywords) }))
              .filter((r: any) => r.confidence > 0);

            osmRestaurants = [...strictResults, ...broadScored];
          } else {
            osmRestaurants = strictResults;
          }
        }
      } catch (e) {
        console.error("Overpass API error:", e);
      }
      
      // Sort by confidence (descending), then score, then distance
      const sortedRestaurants = osmRestaurants
        .sort((a, b) => {
          // First by confidence (higher is better)
          if (b.confidence !== a.confidence) return b.confidence - a.confidence;
          // Then by score (higher is better)
          if (b.score !== a.score) return b.score - a.score;
          // Finally by distance (closer is better)
          return a.distance - b.distance;
        })
        .slice(0, 30);
      
      // Cache the results
      if (sortedRestaurants.length > 0) {
        await storage.setExternalCache(geohash, cuisine, JSON.stringify(sortedRestaurants));
      }
      
      // Filter by price if specified
      const filtered = priceTier 
        ? sortedRestaurants.filter((r: any) => r.priceTier === priceTier)
        : sortedRestaurants;
      
      res.json({
        source: 'external',
        locality: `Near ${lat.toFixed(2)}, ${lng.toFixed(2)}`,
        results: filtered.map((r: any, index: number) => ({
          rank: index + 1,
          venue: r,
          venueId: r.id,
          points: r.score || 0,
          votes: 0,
          source: r.dataSource || 'external',
        })),
        cached: false,
      });
    } catch (error: any) {
      console.error("Recommendations error:", error);
      res.status(500).json({ error: "Failed to get recommendations", details: error.message });
    }
  });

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
  // OpenStreetMap Integration (Free Restaurant Discovery)
  // ========================================

  // Search restaurants near a location using OpenStreetMap Overpass API
  app.get("/api/hungry/search/osm", async (req, res) => {
    try {
      const lat = parseFloat(req.query.lat as string);
      const lng = parseFloat(req.query.lng as string);
      const radius = parseInt(req.query.radius as string) || 2000; // meters, default 2km
      const rawCuisine = req.query.cuisine as string;

      if (isNaN(lat) || isNaN(lng)) {
        return res.status(400).json({ error: "Valid lat and lng coordinates required" });
      }

      // Validate and whitelist cuisine categories to prevent injection
      const validCuisines = ["seafood", "italian", "mexican", "chinese", "japanese", "thai", "indian", "american", "bbq", "sushi", "vegetarian"];
      const cuisine = rawCuisine && validCuisines.includes(rawCuisine.toLowerCase()) ? rawCuisine.toLowerCase() : null;

      // Build Overpass query to find restaurants
      let query = `
        [out:json][timeout:25];
        (
          node["amenity"="restaurant"](around:${radius},${lat},${lng});
          way["amenity"="restaurant"](around:${radius},${lat},${lng});
        );
        out center;
      `;

      // If valid cuisine filter is provided, add cuisine tag
      if (cuisine) {
        const cuisineMapping: Record<string, string[]> = {
          seafood: ["seafood", "fish", "fish_and_chips"],
          italian: ["italian", "pizza", "pasta"],
          mexican: ["mexican", "tex-mex", "burrito"],
          chinese: ["chinese", "dim_sum", "cantonese"],
          japanese: ["japanese", "ramen", "izakaya"],
          thai: ["thai"],
          indian: ["indian", "curry"],
          american: ["american", "burger", "steak"],
          bbq: ["bbq", "barbecue", "grill"],
          sushi: ["sushi"],
          vegetarian: ["vegetarian", "vegan", "salad"],
        };

        const cuisineTags = cuisineMapping[cuisine] || [cuisine];
        const cuisineRegex = cuisineTags.join("|");
        
        query = `
          [out:json][timeout:25];
          (
            node["amenity"="restaurant"]["cuisine"~"${cuisineRegex}",i](around:${radius},${lat},${lng});
            way["amenity"="restaurant"]["cuisine"~"${cuisineRegex}",i](around:${radius},${lat},${lng});
          );
          out center;
        `;
      }

      // Fetch from Overpass API
      const response = await fetch("https://overpass-api.de/api/interpreter", {
        method: "POST",
        headers: {
          "Content-Type": "application/x-www-form-urlencoded",
        },
        body: "data=" + encodeURIComponent(query),
      });

      if (!response.ok) {
        console.error("Overpass API error:", response.status, response.statusText);
        return res.status(500).json({ error: "Failed to fetch from OpenStreetMap" });
      }

      const data = await response.json();

      // Transform OSM data to our venue format
      const restaurants = data.elements.map((el: any, index: number) => {
        const tags = el.tags || {};
        const elLat = el.lat || el.center?.lat;
        const elLng = el.lon || el.center?.lon;

        return {
          osmId: el.id,
          name: tags.name || "Unknown Restaurant",
          cuisine: tags.cuisine || "restaurant",
          address: [tags["addr:street"], tags["addr:housenumber"], tags["addr:city"]]
            .filter(Boolean)
            .join(" ") || `Near ${lat.toFixed(4)}, ${lng.toFixed(4)}`,
          lat: elLat,
          lng: elLng,
          phone: tags.phone || tags["contact:phone"],
          website: tags.website || tags["contact:website"],
          openingHours: tags.opening_hours,
          distance: calculateDistance(lat, lng, elLat, elLng),
        };
      });

      // Sort by distance
      restaurants.sort((a: any, b: any) => a.distance - b.distance);

      res.json({
        count: restaurants.length,
        source: "OpenStreetMap",
        radius,
        restaurants: restaurants.slice(0, 50), // Limit to 50 results
      });
    } catch (error: any) {
      console.error("OSM search error:", error);
      res.status(500).json({ error: "Failed to search restaurants", details: error.message });
    }
  });

  // Helper function to calculate distance between two coordinates (Haversine formula)
  function calculateDistance(lat1: number, lon1: number, lat2: number, lon2: number): number {
    const R = 6371e3; // Earth radius in meters
    const φ1 = (lat1 * Math.PI) / 180;
    const φ2 = (lat2 * Math.PI) / 180;
    const Δφ = ((lat2 - lat1) * Math.PI) / 180;
    const Δλ = ((lon2 - lon1) * Math.PI) / 180;

    const a = Math.sin(Δφ / 2) * Math.sin(Δφ / 2) +
      Math.cos(φ1) * Math.cos(φ2) *
      Math.sin(Δλ / 2) * Math.sin(Δλ / 2);
    const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));

    return Math.round(R * c); // Distance in meters
  }

  // Import OSM restaurants to database
  app.post("/api/hungry/import/osm", async (req, res) => {
    try {
      const { localityId, osmRestaurants } = req.body;
      
      if (!localityId || !Array.isArray(osmRestaurants)) {
        return res.status(400).json({ error: "localityId and osmRestaurants array required" });
      }

      const imported = [];
      for (const restaurant of osmRestaurants) {
        // Check if venue already exists by name and locality
        const existing = await storage.getHungryVenues(localityId);
        const alreadyExists = existing.some(v => 
          v.name.toLowerCase() === restaurant.name.toLowerCase()
        );

        if (!alreadyExists) {
          const venue = await storage.createHungryVenue({
            localityId,
            name: restaurant.name,
            cuisine: mapOsmCuisine(restaurant.cuisine),
            priceTier: "$$", // Default, OSM doesn't have price data
            address: restaurant.address,
            lat: restaurant.lat,
            lng: restaurant.lng,
            image: null,
          });
          imported.push(venue);
        }
      }

      res.json({
        imported: imported.length,
        skipped: osmRestaurants.length - imported.length,
        venues: imported,
      });
    } catch (error: any) {
      console.error("OSM import error:", error);
      res.status(500).json({ error: "Failed to import restaurants", details: error.message });
    }
  });

  // Map OSM cuisine tags to our cuisine categories
  function mapOsmCuisine(osmCuisine: string): "seafood" | "italian" | "mexican" | "chinese" | "japanese" | "thai" | "indian" | "american" | "bbq" | "sushi" | "vegetarian" | "other" {
    if (!osmCuisine) return "other";
    const cuisine = osmCuisine.toLowerCase();
    
    if (cuisine.includes("seafood") || cuisine.includes("fish")) return "seafood";
    if (cuisine.includes("italian") || cuisine.includes("pizza") || cuisine.includes("pasta")) return "italian";
    if (cuisine.includes("mexican") || cuisine.includes("tex-mex")) return "mexican";
    if (cuisine.includes("chinese") || cuisine.includes("dim_sum")) return "chinese";
    if (cuisine.includes("japanese") || cuisine.includes("ramen") || cuisine.includes("izakaya")) return "japanese";
    if (cuisine.includes("sushi")) return "sushi";
    if (cuisine.includes("thai")) return "thai";
    if (cuisine.includes("indian") || cuisine.includes("curry")) return "indian";
    if (cuisine.includes("american") || cuisine.includes("burger") || cuisine.includes("steak")) return "american";
    if (cuisine.includes("bbq") || cuisine.includes("barbecue") || cuisine.includes("grill")) return "bbq";
    if (cuisine.includes("vegetarian") || cuisine.includes("vegan")) return "vegetarian";
    
    return "other";
  }

  // ========================================
  // REKO SHARES ROUTES
  // ========================================

  // Create a reko share (user recommendation)
  app.post("/api/reko-shares", async (req, res) => {
    try {
      const { userId, venueId, comment, rating } = req.body;
      
      if (!userId || !venueId || !comment || !rating) {
        return res.status(400).json({ error: "userId, venueId, comment, and rating required" });
      }

      // Validate comment length (100 char max)
      if (comment.length > 100) {
        return res.status(400).json({ error: "Comment must be 100 characters or less" });
      }

      // Validate rating (1-5)
      if (rating < 1 || rating > 5) {
        return res.status(400).json({ error: "Rating must be between 1 and 5" });
      }

      // Create the share
      const share = await storage.createRekoShare({
        userId,
        venueId,
        comment: comment.trim(),
        rating,
      });

      // Award REKO tokens for sharing
      await storage.createRekoTransaction({
        userId,
        amount: 25,
        type: "earn",
        description: "Shared restaurant recommendation",
      });

      // Update user's REKO balance
      await storage.updateUserReko(userId, 25);

      res.status(201).json(share);
    } catch (error: any) {
      console.error("Create reko share error:", error);
      res.status(500).json({ error: "Failed to create share", details: error.message });
    }
  });

  // Get shares for a specific venue
  app.get("/api/reko-shares/venue/:venueId", async (req, res) => {
    try {
      const limit = parseInt(req.query.limit as string) || 20;
      const shares = await storage.getRekoSharesByVenue(req.params.venueId, limit);
      res.json(shares);
    } catch (error: any) {
      console.error("Get venue shares error:", error);
      res.status(500).json({ error: "Failed to get shares" });
    }
  });

  // Get shares by a specific user
  app.get("/api/reko-shares/user/:userId", async (req, res) => {
    try {
      const limit = parseInt(req.query.limit as string) || 20;
      const shares = await storage.getRekoSharesByUser(req.params.userId, limit);
      res.json(shares);
    } catch (error: any) {
      console.error("Get user shares error:", error);
      res.status(500).json({ error: "Failed to get shares" });
    }
  });

  // Get recent shares (feed)
  app.get("/api/reko-shares/recent", async (req, res) => {
    try {
      const limit = parseInt(req.query.limit as string) || 20;
      const shares = await storage.getRecentRekoShares(limit);
      res.json(shares);
    } catch (error: any) {
      console.error("Get recent shares error:", error);
      res.status(500).json({ error: "Failed to get shares" });
    }
  });

  // Get venue details by ID
  app.get("/api/hungry/venues/:venueId", async (req, res) => {
    try {
      const venue = await storage.getHungryVenueById(req.params.venueId);
      if (!venue) {
        return res.status(404).json({ error: "Venue not found" });
      }
      res.json(venue);
    } catch (error: any) {
      console.error("Get venue error:", error);
      res.status(500).json({ error: "Failed to get venue" });
    }
  });

  // ========================================
  // VIRTUAL INFLUENCER ROUTES
  // ========================================

  // Get all virtual influencers
  app.get("/api/influencers", async (req, res) => {
    try {
      const type = req.query.type as string | undefined;
      const influencers = await storage.getVirtualInfluencers(type);
      res.json(influencers);
    } catch (error: any) {
      console.error("Get influencers error:", error);
      res.status(500).json({ error: "Failed to get influencers" });
    }
  });

  // Get single influencer by ID
  app.get("/api/influencers/:id", async (req, res) => {
    try {
      const influencer = await storage.getVirtualInfluencer(req.params.id);
      if (!influencer) {
        return res.status(404).json({ error: "Influencer not found" });
      }
      res.json(influencer);
    } catch (error: any) {
      console.error("Get influencer error:", error);
      res.status(500).json({ error: "Failed to get influencer" });
    }
  });

  // Get influencer by handle
  app.get("/api/influencers/handle/:handle", async (req, res) => {
    try {
      const influencer = await storage.getVirtualInfluencerByHandle(req.params.handle);
      if (!influencer) {
        return res.status(404).json({ error: "Influencer not found" });
      }
      res.json(influencer);
    } catch (error: any) {
      console.error("Get influencer error:", error);
      res.status(500).json({ error: "Failed to get influencer" });
    }
  });

  // Create virtual influencer (admin only in production)
  app.post("/api/influencers", async (req, res) => {
    try {
      const influencerData = insertVirtualInfluencerSchema.parse(req.body);
      const influencer = await storage.createVirtualInfluencer(influencerData);
      res.status(201).json(influencer);
    } catch (error) {
      const validationError = fromError(error);
      res.status(400).json({ error: validationError.toString() });
    }
  });

  // ========================================
  // CHAT/CONVERSATION ROUTES
  // ========================================

  // Get user's conversations
  app.get("/api/conversations", async (req, res) => {
    try {
      const userId = req.query.userId as string;
      if (!userId) {
        return res.status(400).json({ error: "userId required" });
      }
      const conversations = await storage.getUserConversations(userId);
      res.json(conversations);
    } catch (error: any) {
      console.error("Get conversations error:", error);
      res.status(500).json({ error: "Failed to get conversations" });
    }
  });

  // Get single conversation with messages
  app.get("/api/conversations/:id", async (req, res) => {
    try {
      const conversation = await storage.getConversation(req.params.id);
      if (!conversation) {
        return res.status(404).json({ error: "Conversation not found" });
      }
      const messages = await storage.getMessages(req.params.id);
      res.json({ ...conversation, messages });
    } catch (error: any) {
      console.error("Get conversation error:", error);
      res.status(500).json({ error: "Failed to get conversation" });
    }
  });

  // Start new conversation with an influencer
  app.post("/api/conversations", async (req, res) => {
    try {
      const { userId, influencerId, context } = req.body;
      
      if (!userId || !influencerId) {
        return res.status(400).json({ error: "userId and influencerId required" });
      }
      
      // Get the influencer
      const influencer = await storage.getVirtualInfluencer(influencerId);
      if (!influencer) {
        return res.status(404).json({ error: "Influencer not found" });
      }
      
      // Create the conversation
      const conversation = await storage.createConversation({
        userId,
        influencerId,
        context: context ? JSON.stringify(context) : undefined,
      });
      
      // Generate welcome message from the influencer
      const persona: InfluencerPersona = {
        name: influencer.name,
        handle: influencer.handle,
        bio: influencer.bio,
        type: influencer.type,
        personality: influencer.personality,
        expertise: influencer.expertise || [],
      };
      
      const welcomeMessage = await generateWelcomeMessage(persona);
      
      // Save the welcome message
      const message = await storage.createMessage({
        conversationId: conversation.id,
        role: 'assistant',
        content: welcomeMessage,
      });
      
      res.status(201).json({ 
        conversation, 
        messages: [message],
        influencer 
      });
    } catch (error: any) {
      console.error("Create conversation error:", error);
      res.status(500).json({ error: "Failed to create conversation", details: error.message });
    }
  });

  // Send message in conversation
  app.post("/api/conversations/:id/messages", async (req, res) => {
    try {
      const conversationId = req.params.id;
      const { content, userId } = req.body;
      
      if (!content || !userId) {
        return res.status(400).json({ error: "content and userId required" });
      }
      
      // Get conversation
      const conversation = await storage.getConversation(conversationId);
      if (!conversation) {
        return res.status(404).json({ error: "Conversation not found" });
      }
      
      // Get influencer
      const influencer = await storage.getVirtualInfluencer(conversation.influencerId);
      if (!influencer) {
        return res.status(404).json({ error: "Influencer not found" });
      }
      
      // Save user message
      const userMessage = await storage.createMessage({
        conversationId,
        role: 'user',
        content,
      });
      
      // Get conversation history
      const allMessages = await storage.getMessages(conversationId, 20);
      const chatHistory: ChatMessage[] = allMessages.slice(0, -1).map(m => ({
        role: m.role as 'user' | 'assistant',
        content: m.content,
      }));
      
      // Build persona
      const persona: InfluencerPersona = {
        name: influencer.name,
        handle: influencer.handle,
        bio: influencer.bio,
        type: influencer.type,
        personality: influencer.personality,
        expertise: influencer.expertise || [],
      };
      
      // Parse context if available
      let context: ConversationContext | undefined;
      if (conversation.context) {
        try {
          context = JSON.parse(conversation.context);
        } catch (e) {
          // Ignore parse errors
        }
      }
      
      // Check if this is a recommendation request
      let aiResponse: string;
      const isRecommendationQuery = /recommend|suggest|best|where should|what's good|looking for/i.test(content);
      
      if (isRecommendationQuery && influencer.type === 'food_expert' && context?.userLocation) {
        // Get recommendations from the API
        const recommendations = await storage.getRecommendations(
          context.userLocation.lat,
          context.userLocation.lng,
          context.currentCuisine || 'american',
          undefined
        );
        
        aiResponse = await generateRecommendationResponse(
          persona,
          content,
          recommendations.communityResults.map((r: any) => r.venue) || [],
          context
        );
      } else {
        // Generate regular response
        aiResponse = await generateInfluencerResponse(persona, chatHistory, content, context);
      }
      
      // Save AI response
      const assistantMessage = await storage.createMessage({
        conversationId,
        role: 'assistant',
        content: aiResponse,
      });
      
      res.json({
        userMessage,
        assistantMessage,
      });
    } catch (error: any) {
      console.error("Send message error:", error);
      res.status(500).json({ error: "Failed to send message", details: error.message });
    }
  });

  // ========================================
  // GOATRANKS AI ENRICHMENT
  // ========================================

  // Enrich a single GoatRank battle with AI-generated option insights
  app.post("/api/ranks/enrich", async (req, res) => {
    try {
      const { title, options, location } = req.body;
      if (!title || !Array.isArray(options)) {
        return res.status(400).json({ error: "title and options[] are required" });
      }
      const insights = await enrichGoatRankOptions(title, options, location);
      res.json({ insights });
    } catch (error: any) {
      console.error("Rank enrichment error:", error);
      res.status(500).json({ error: "Failed to enrich rank options" });
    }
  });

  // Generate location-level intelligence summary + per-battle insights
  app.post("/api/ranks/location-insights", async (req, res) => {
    try {
      const { location, battles } = req.body;
      if (!location || !Array.isArray(battles)) {
        return res.status(400).json({ error: "location and battles[] are required" });
      }
      const result = await generateLocationInsights(location, battles);
      res.json(result);
    } catch (error: any) {
      console.error("Location insights error:", error);
      res.status(500).json({ error: "Failed to generate location insights" });
    }
  });

  // ========================================
  // FEEDBACK ROUTES
  // ========================================

  // Submit feedback
  app.post("/api/feedback", async (req, res) => {
    try {
      const parsed = insertFeedbackSchema.safeParse(req.body);
      if (!parsed.success) {
        return res.status(400).json({ error: fromError(parsed.error).toString() });
      }
      const item = await storage.createFeedback(parsed.data);
      res.status(201).json(item);
    } catch (error: any) {
      res.status(500).json({ error: "Failed to submit feedback", details: error.message });
    }
  });

  // Get all feedback (admin/debug)
  app.get("/api/feedback", async (req, res) => {
    try {
      const limit = parseInt(req.query.limit as string) || 50;
      const items = await storage.getFeedback(limit);
      res.json(items);
    } catch (error: any) {
      res.status(500).json({ error: "Failed to get feedback", details: error.message });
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

    // Seed only virtual influencers (idempotent — skips existing handles)
    app.post("/api/seed/influencers", async (req, res) => {
      try {
        const { seedInfluencers } = await import("./seed-influencers");
        const result = await seedInfluencers();
        res.json({ message: "Virtual influencers seeded", ...result });
      } catch (error: any) {
        console.error("Influencer seed error:", error);
        res.status(500).json({ error: error.message, stack: error.stack });
      }
    });

    // Seed 50 new diverse influencers + 250 posts (idempotent)
    app.post("/api/seed/influencers-v2", async (req, res) => {
      try {
        const { seedInfluencersV2 } = await import("./seed-influencers-v2");
        const result = await seedInfluencersV2();
        res.json({ message: "V2 influencers + posts seeded", ...result });
      } catch (error: any) {
        console.error("Influencer v2 seed error:", error);
        res.status(500).json({ error: error.message, stack: error.stack });
      }
    });

    app.post("/api/seed/feedme", async (req, res) => {
      try {
        const { seedFeedMe } = await import("./seed-feedme");
        const result = await seedFeedMe();
        res.json({ message: "FEED ME expanded data seeded", ...result });
      } catch (error: any) {
        console.error("FEED ME seed error:", error);
        res.status(500).json({ error: error.message, stack: error.stack });
      }
    });
  }

  return httpServer;
}

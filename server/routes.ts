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

  // Purchase a full kit (Stripe-ready, currently simulated)
  app.post("/api/kits/:id/purchase", async (req, res) => {
    try {
      const kit = await storage.getKit(req.params.id);
      if (!kit) return res.status(404).json({ error: "Kit not found" });

      const products = await storage.getKitProducts(kit.id);
      const totalPrice = products.reduce((s, p) => s + (p.price || 0), 0);
      const totalReko = products.reduce((s, p) => s + (p.rekoReward || 0), 0);

      const { userId } = req.body;
      if (!userId) return res.status(400).json({ error: "userId required" });

      // Create order record
      const order = await storage.createKitOrder({
        kitId: kit.id,
        userId,
        totalPrice,
        stripePaymentId: `sim_${Date.now()}`,
      });

      // Award 2× REKO to buyer
      const rekoBonus = totalReko * 2;
      if (rekoBonus > 0) {
        await storage.updateUserReko(userId, rekoBonus);
        await storage.createRekoTransaction({
          userId,
          amount: rekoBonus,
          type: "purchase",
          description: `Bought GoatKit: ${kit.title} (2× REKO bonus)`,
          relatedKitId: kit.id,
        });
      }

      res.status(201).json({ order, rekoAwarded: rekoBonus });
    } catch (error: any) {
      res.status(500).json({ error: "Failed to process purchase", details: error.message });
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

  // Main recommendations endpoint — hybrid: community picks + live multi-source data always merged
  app.post("/api/hungry/recommendations", async (req, res) => {
    try {
      const { lat, lng, cuisine, priceTier, radiusMiles } = req.body;

      if (typeof lat !== 'number' || typeof lng !== 'number') {
        return res.status(400).json({ error: "Valid lat and lng coordinates required" });
      }
      if (!cuisine) {
        return res.status(400).json({ error: "Cuisine type required" });
      }

      // Search radius: honour user's proximity filter, else default to 10 miles
      const searchRadiusMeters = (typeof radiusMiles === 'number' && radiusMiles > 0)
        ? Math.round(radiusMiles * 1609.34)
        : 16093;

      // Expanded cuisine config — more OSM tags & richer keyword lists
      const cuisineConfig: Record<string, { osmTags: string[]; keywords: string[] }> = {
        seafood:    { osmTags: ["seafood","fish","fish_and_chips","oyster","crab","lobster","clam","shrimp","prawn","sushi"], keywords: ["seafood","fish","oyster","lobster","crab","shrimp","clam","mussel","chowder","catch","shore","harbor","pier","cod","halibut","tuna","salmon","scallop","squid","calamari"] },
        italian:    { osmTags: ["italian","pizza","pasta","pizzeria"], keywords: ["italian","pasta","pizza","trattoria","ristorante","osteria","romano","napoli","tuscano","sicilian","venetian","florentine","lasagna","carbonara","tiramisu","gelato"] },
        mexican:    { osmTags: ["mexican","tex-mex","burrito","taco","taqueria","tamale","salvadoran"], keywords: ["mexican","taco","burrito","enchilada","taqueria","cantina","tortilla","guacamole","tamale","fiesta","azteca","oaxacan","jalisco","quesadilla","nachos","salsa"] },
        chinese:    { osmTags: ["chinese","dim_sum","cantonese","szechuan","sichuan","hunan","mandarin","taiwanese"], keywords: ["chinese","dim sum","cantonese","szechuan","wok","noodle","dumpling","peking","shanghai","beijing","hong kong","taiwanese","chop suey","lo mein","fried rice","hot pot","bao","wontons"] },
        japanese:   { osmTags: ["japanese","ramen","izakaya","tempura","udon","yakitori","tonkotsu","sushi"], keywords: ["japanese","ramen","izakaya","tempura","udon","yakitori","teriyaki","tonkotsu","miso","shogun","sakura","tokyo","osaka","kyoto","matcha","katsu","onigiri","donburi"] },
        thai:       { osmTags: ["thai"], keywords: ["thai","pad thai","curry","tom yum","satay","basil","coconut","lemongrass","bangkok","phuket","chiang","siamese","papaya","galangal","sticky rice"] },
        indian:     { osmTags: ["indian","curry","tandoori","biryani","pakistani","bangladeshi","nepali"], keywords: ["indian","curry","tandoori","biryani","naan","masala","tikka","korma","vindaloo","dal","samosa","bollywood","mumbai","delhi","punjab","gujarat","bengal","kebab","chutney","dosa"] },
        american:   { osmTags: ["american","burger","steak","diner","southern","comfort_food","barbecue"], keywords: ["american","burger","steak","grill","diner","bbq","wings","mac","cheese","fried","classic","roadhouse","ranch","steakhouse","smokehouse","southern","comfort","biscuit","gravy"] },
        bbq:        { osmTags: ["bbq","barbecue","grill","smokehouse","southern"], keywords: ["bbq","barbecue","smokehouse","ribs","brisket","pulled pork","smoked","pitmaster","pit","hickory","mesquite","slaw","cornbread","burnt ends","pork belly","wood-fired"] },
        pizza:      { osmTags: ["pizza","pizzeria"], keywords: ["pizza","pizzeria","pie","slice","calzone","stromboli","margherita","neapolitan","sicilian","detroit","new york","chicago","flatbread"] },
        sushi:      { osmTags: ["sushi","japanese"], keywords: ["sushi","sashimi","maki","omakase","nigiri","roll","sake","unagi","toro","yellowtail","salmon","spicy tuna","dragon roll","rainbow roll","chirashi"] },
        vegetarian: { osmTags: ["vegetarian","vegan","salad","health_food","plant_based"], keywords: ["vegetarian","vegan","plant-based","plant based","salad","organic","health","green","sprout","harvest","roots","nourish","whole","raw","bowl","grain","falafel","hummus","tofu","tempeh"] },
      };

      const config = cuisineConfig[cuisine.toLowerCase()] ?? { osmTags: [cuisine], keywords: [cuisine] };

      // ── Helpers ─────────────────────────────────────────────────────────────

      const calcDistMeters = (lat1: number, lng1: number, lat2: number, lng2: number): number => {
        const R = 6371e3;
        const φ1 = lat1 * Math.PI / 180, φ2 = lat2 * Math.PI / 180;
        const Δφ = (lat2 - lat1) * Math.PI / 180, Δλ = (lng2 - lng1) * Math.PI / 180;
        const a = Math.sin(Δφ / 2) ** 2 + Math.cos(φ1) * Math.cos(φ2) * Math.sin(Δλ / 2) ** 2;
        return Math.round(R * 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a)));
      };

      const calcConfidence = (name: string, cuisineTag: string | undefined): number => {
        const nl = name.toLowerCase();
        const ct = (cuisineTag || "").toLowerCase();
        for (const tag of config.osmTags) { if (ct.includes(tag)) return 1.0; }
        let hits = 0;
        for (const kw of config.keywords) { if (nl.includes(kw.toLowerCase())) hits++; }
        // Any restaurant is a valid suggestion — floor at 0.15 so nothing is hidden
        return hits > 0 ? Math.min(0.95, 0.45 + hits * 0.18) : 0.15;
      };

      const osmToVenue = (el: any): any | null => {
        const tags = el.tags || {};
        const elLat = el.lat ?? el.center?.lat;
        const elLng = el.lon ?? el.center?.lon;
        if (!tags.name || elLat == null || elLng == null) return null;
        const distM  = calcDistMeters(lat, lng, elLat, elLng);
        const distMi = Math.round(haversineDistanceMiles(lat, lng, elLat, elLng) * 10) / 10;
        const confidence = calcConfidence(tags.name, tags.cuisine);
        let pt = "$$";
        const pr = (tags["price:range"] || "").toLowerCase();
        if (pr.includes("cheap") || pr.includes("budget")) pt = "$";
        else if (pr.includes("expensive") || pr.includes("upscale")) pt = "$$$";
        else if (pr.includes("fine") || pr.includes("luxury")) pt = "$$$$";
        const addr = [tags["addr:housenumber"], tags["addr:street"], tags["addr:city"]]
          .filter(Boolean).join(" ") || tags["addr:full"] || `${(distM / 1000).toFixed(1)} km away`;
        return {
          id: `osm_${el.type || 'n'}_${el.id}`,
          name: tags.name,
          cuisine: tags.cuisine || cuisine,
          priceTier: pt,
          address: addr,
          lat: elLat,
          lng: elLng,
          image: null,
          distance: distM,
          distanceMiles: distMi,
          phone: tags.phone || tags["contact:phone"],
          website: tags.website || tags["contact:website"],
          openingHours: tags.opening_hours,
          score: Math.round(60 - Math.min(40, distM / 250)),
          confidence,
          dataSource: 'openstreetmap',
          sourceType: 'live',
          amenity: tags.amenity,
        };
      };

      // ── Reverse geocode for location name at any coordinates ─────────────────
      const reverseGeocode = async (): Promise<string> => {
        try {
          const r = await fetch(
            `https://nominatim.openstreetmap.org/reverse?lat=${lat}&lon=${lng}&format=json&zoom=10`,
            { headers: { 'User-Agent': 'Goatlist-FeedMe/1.0' }, signal: AbortSignal.timeout(5000) }
          );
          if (!r.ok) return `Near ${lat.toFixed(2)}, ${lng.toFixed(2)}`;
          const d = await r.json();
          const a = d.address || {};
          const city  = a.city || a.town || a.village || a.suburb || a.county;
          const state = a.state_code || a.state;
          return city && state ? `${city}, ${state}` : (city || state || `Near ${lat.toFixed(2)}, ${lng.toFixed(2)}`);
        } catch {
          return `Near ${lat.toFixed(2)}, ${lng.toFixed(2)}`;
        }
      };

      // ── Live OSM fetch — multi-amenity, parallel queries ─────────────────────
      const fetchLiveOSM = async (): Promise<any[]> => {
        const cuisineRegex = config.osmTags.join("|");
        const amenities = `restaurant|cafe|fast_food|food_court`;
        const endpoint = "https://overpass-api.de/api/interpreter";

        // Helper to run one Overpass query with a timeout
        const runQuery = async (query: string, label: string): Promise<any[]> => {
          try {
            const controller = new AbortController();
            const timer = setTimeout(() => controller.abort(), 28000);
            const resp = await fetch(endpoint, {
              method: "POST",
              headers: {
                "Content-Type": "application/x-www-form-urlencoded",
                "Accept": "*/*",
                "User-Agent": "Goatlist-FeedMe/1.0",
              },
              body: "data=" + encodeURIComponent(query),
              signal: controller.signal,
            });
            clearTimeout(timer);
            if (!resp.ok) {
              console.error(`Overpass ${label} HTTP ${resp.status}`);
              return [];
            }
            const data = await resp.json();
            console.log(`OSM ${label}: ${data.elements?.length ?? 0} elements`);
            return data.elements || [];
          } catch (e: any) {
            console.error(`Overpass ${label} error:`, e?.message);
            return [];
          }
        };

        // Query A: cuisine-tagged venues across all food amenity types (precise)
        const taggedQ = `[out:json][timeout:25];(node["amenity"~"^(${amenities})$"]["cuisine"~"${cuisineRegex}",i](around:${searchRadiusMeters},${lat},${lng});way["amenity"~"^(${amenities})$"]["cuisine"~"${cuisineRegex}",i](around:${searchRadiusMeters},${lat},${lng}););out center 200;`;

        // Query B: ALL food venues in radius (for name/keyword scoring)
        const broadQ = `[out:json][timeout:28];(node["amenity"~"^(${amenities})$"](around:${searchRadiusMeters},${lat},${lng});way["amenity"~"^(${amenities})$"](around:${searchRadiusMeters},${lat},${lng}););out center 400;`;

        // Run both queries in parallel
        const [taggedEls, broadEls] = await Promise.all([
          runQuery(taggedQ, "tagged"),
          runQuery(broadQ, "broad"),
        ]);

        // Merge & deduplicate by OSM element identity
        const seenIds = new Set<string>();
        const allElements: any[] = [];
        for (const el of [...taggedEls, ...broadEls]) {
          const key = `${el.type}_${el.id}`;
          if (!seenIds.has(key)) { seenIds.add(key); allElements.push(el); }
        }

        console.log(`OSM: tagged=${taggedEls.length} broad=${broadEls.length} merged=${allElements.length}`);

        const venues = allElements.map(osmToVenue).filter((v): v is any => v !== null);

        // Apply proximity filter
        const nearby = (typeof radiusMiles === 'number' && radiusMiles > 0)
          ? venues.filter(v => v.distanceMiles <= radiusMiles)
          : venues;

        // Sort: exact cuisine match first → confidence → proximity
        return nearby
          .sort((a, b) => b.confidence !== a.confidence ? b.confidence - a.confidence : a.distance - b.distance)
          .slice(0, 80);
      };

      // ── Run everything in parallel ────────────────────────────────────────────
      const [communityResult, osmVenues, geoLocality] = await Promise.all([
        storage.getRecommendations(lat, lng, cuisine, priceTier)
          .catch(() => ({ hasCommunityData: false, communityResults: [], locality: null, powerRank: null })),
        fetchLiveOSM().catch(e => { console.error("OSM fetch error:", e); return []; }),
        reverseGeocode(),
      ]);

      // ── Build community result list ───────────────────────────────────────────
      let communityResults: any[] = [];
      if (communityResult.hasCommunityData) {
        communityResults = communityResult.communityResults.map((r: any) => {
          const vLat = r.venue?.lat, vLng = r.venue?.lng;
          const dMi = (vLat != null && vLng != null)
            ? Math.round(haversineDistanceMiles(lat, lng, vLat, vLng) * 10) / 10
            : null;
          return { ...r, venue: r.venue ? { ...r.venue, distanceMiles: dMi, sourceType: 'community' } : r.venue };
        });

        if (typeof radiusMiles === 'number' && radiusMiles > 0) {
          communityResults = communityResults.filter((r: any) =>
            r.venue?.distanceMiles == null || r.venue.distanceMiles <= radiusMiles
          );
        }
      }

      // ── Merge: community first, then unique OSM venues ────────────────────────
      const communityNameSet = new Set(
        communityResults.map((r: any) => r.venue?.name?.toLowerCase().trim()).filter(Boolean)
      );

      const filteredOSM = osmVenues.filter(v => {
        if (communityNameSet.has(v.name.toLowerCase().trim())) return false;
        if (priceTier && v.priceTier !== priceTier) return false;
        return true;
      });

      const liveResults = filteredOSM.map((v, idx) => ({
        rank: communityResults.length + idx + 1,
        venueId: v.id,
        venue: v,
        points: v.score || 0,
        votes: 0,
      }));

      const allResults = [
        ...communityResults.map((r: any, idx: number) => ({ ...r, rank: idx + 1 })),
        ...liveResults,
      ];

      const source = communityResult.hasCommunityData && liveResults.length > 0 ? 'hybrid'
        : communityResult.hasCommunityData ? 'community'
        : 'external';

      return res.json({
        source,
        locality: communityResult.locality?.name || geoLocality,
        powerRank: communityResult.powerRank ?? undefined,
        results: allResults,
        totalVotes: (communityResult.powerRank as any)?.totalBallots || 0,
        communityCount: communityResults.length,
        liveCount: liveResults.length,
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

    // Seed 10 rich influencer kits with images + ASINs (idempotent)
    app.post("/api/seed/kits", async (req, res) => {
      try {
        const { seedKits } = await import("./seed-kits");
        const result = await seedKits();
        res.json({ message: "Influencer kits seeded", ...result });
      } catch (error: any) {
        console.error("Kit seed error:", error);
        res.status(500).json({ error: error.message, stack: error.stack });
      }
    });
  }

  return httpServer;
}

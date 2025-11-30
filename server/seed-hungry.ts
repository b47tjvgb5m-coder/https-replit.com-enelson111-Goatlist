import { storage } from "./storage";
import { eq } from "drizzle-orm";
import { db } from "./db";
import { users, hungryLocalities, hungryVenues, hungryPowerRanks } from "@shared/schema";

async function seedHungry() {
  console.log("🍽️ Seeding Hungry feature data...");

  try {
    // Get existing users for voting
    const existingUsers = await db.select().from(users).limit(3);
    
    if (existingUsers.length === 0) {
      console.log("⚠️ No users found. Please run the main seed first.");
      return;
    }

    // Check if data already exists (idempotent check)
    const existingLocalities = await db.select().from(hungryLocalities).limit(1);
    if (existingLocalities.length > 0) {
      console.log("ℹ️ Hungry data already exists. Skipping seed.");
      return;
    }

    // Create Boston locality
    const boston = await storage.createHungryLocality({
      name: "Boston, MA",
      slug: "boston-ma",
      lat: 42.3601,
      lng: -71.0589,
      countryCode: "US",
      adminRegion: "Massachusetts",
    });

    // Create New York locality
    const nyc = await storage.createHungryLocality({
      name: "New York, NY",
      slug: "new-york-ny",
      lat: 40.7128,
      lng: -74.0060,
      countryCode: "US",
      adminRegion: "New York",
    });

    // Create San Francisco locality
    const sf = await storage.createHungryLocality({
      name: "San Francisco, CA",
      slug: "san-francisco-ca",
      lat: 37.7749,
      lng: -122.4194,
      countryCode: "US",
      adminRegion: "California",
    });

    console.log("✅ Created localities (Boston, NYC, SF)");

    // Real Boston Seafood Restaurants from crowdsourced rankings
    const bostonSeafoodVenues = [
      {
        name: "Neptune Oyster",
        cuisine: "seafood" as const,
        priceTier: "$$$" as const,
        address: "63 Salem St, North End, Boston",
        lat: 42.3636,
        lng: -71.0549,
        image: "https://images.unsplash.com/photo-1559339352-11d035aa65de?w=400",
      },
      {
        name: "Legal Sea Foods",
        cuisine: "seafood" as const,
        priceTier: "$$" as const,
        address: "255 State St, Boston",
        lat: 42.3593,
        lng: -71.0514,
        image: "https://images.unsplash.com/photo-1579631542720-3a87824fff86?w=400",
      },
      {
        name: "Row 34",
        cuisine: "seafood" as const,
        priceTier: "$$$" as const,
        address: "383 Congress St, Seaport, Boston",
        lat: 42.3512,
        lng: -71.0479,
        image: "https://images.unsplash.com/photo-1551248429-40975aa4de74?w=400",
      },
      {
        name: "Atlantic Fish Company",
        cuisine: "seafood" as const,
        priceTier: "$$$" as const,
        address: "761 Boylston St, Back Bay, Boston",
        lat: 42.3489,
        lng: -71.0804,
        image: "https://images.unsplash.com/photo-1565557623262-b51c2513a641?w=400",
      },
      {
        name: "James Hook & Co",
        cuisine: "seafood" as const,
        priceTier: "$" as const,
        address: "440 Atlantic Ave, Boston",
        lat: 42.3547,
        lng: -71.0512,
        image: "https://images.unsplash.com/photo-1553247407-23251ce81f59?w=400",
      },
      {
        name: "B&G Oysters",
        cuisine: "seafood" as const,
        priceTier: "$$$$" as const,
        address: "550 Tremont St, South End, Boston",
        lat: 42.3445,
        lng: -71.0714,
        image: "https://images.unsplash.com/photo-1519708227418-c8fd9a32b7a2?w=400",
      },
      {
        name: "Saltie Girl",
        cuisine: "seafood" as const,
        priceTier: "$$$$" as const,
        address: "281 Dartmouth St, Back Bay, Boston",
        lat: 42.3492,
        lng: -71.0768,
        image: "https://images.unsplash.com/photo-1504674900247-0877df9cc836?w=400",
      },
      {
        name: "The Daily Catch",
        cuisine: "seafood" as const,
        priceTier: "$$" as const,
        address: "323 Hanover St, North End, Boston",
        lat: 42.3645,
        lng: -71.0528,
        image: "https://images.unsplash.com/photo-1485921325833-c519f76c4927?w=400",
      },
    ];

    const createdVenues = [];
    for (const venue of bostonSeafoodVenues) {
      const created = await storage.createHungryVenue({
        ...venue,
        localityId: boston.id,
      });
      createdVenues.push(created);
    }

    console.log("✅ Created 8 Boston seafood venues");

    // Create Live PowerRank for Best Seafood in Boston
    const bostonSeafoodRank = await storage.createHungryPowerRank({
      localityId: boston.id,
      cuisine: "seafood",
      title: "Best Seafood in Boston",
      isLive: true,
    });

    // Seed initial votes (simulated crowdsourced rankings)
    const initialRankings = [
      createdVenues[0].id, // Neptune Oyster - #1
      createdVenues[5].id, // B&G Oysters - #2
      createdVenues[2].id, // Row 34 - #3
      createdVenues[6].id, // Saltie Girl - #4
      createdVenues[3].id, // Atlantic Fish - #5
    ];

    // Simulate multiple user votes to create realistic leaderboard
    for (let i = 0; i < 50; i++) {
      const shuffled = [...initialRankings].sort(() => Math.random() - 0.5);
      await storage.submitHungryBallot({
        powerRankId: bostonSeafoodRank.id,
        userId: existingUsers[i % existingUsers.length].id,
        rankings: shuffled.slice(0, 3 + Math.floor(Math.random() * 3)),
      });
    }

    console.log("✅ Created Boston Seafood PowerRank with 50 initial votes");

    // Add some Italian restaurants too
    const bostonItalianVenues = [
      {
        name: "Giacomo's Ristorante",
        cuisine: "italian" as const,
        priceTier: "$$" as const,
        address: "355 Hanover St, North End, Boston",
        lat: 42.3648,
        lng: -71.0526,
        image: "https://images.unsplash.com/photo-1498579150354-977475b7ea0b?w=400",
      },
      {
        name: "Mamma Maria",
        cuisine: "italian" as const,
        priceTier: "$$$" as const,
        address: "3 North Square, North End, Boston",
        lat: 42.3639,
        lng: -71.0542,
        image: "https://images.unsplash.com/photo-1551183053-bf91a1d81141?w=400",
      },
      {
        name: "Carmelina's",
        cuisine: "italian" as const,
        priceTier: "$$" as const,
        address: "307 Hanover St, North End, Boston",
        lat: 42.3644,
        lng: -71.0531,
        image: "https://images.unsplash.com/photo-1595295333158-4742f28fbd85?w=400",
      },
    ];

    for (const venue of bostonItalianVenues) {
      await storage.createHungryVenue({
        ...venue,
        localityId: boston.id,
      });
    }

    console.log("✅ Created 3 Boston Italian venues");

    console.log("🎉 Hungry seed completed successfully!");
    console.log("  - 3 localities (Boston, NYC, SF)");
    console.log("  - 11 Boston restaurants (8 seafood, 3 Italian)");
    console.log("  - 1 Live PowerRank with 50 crowdsourced votes");
    
  } catch (error) {
    console.error("❌ Hungry seed failed:", error);
    throw error;
  }
}

export { seedHungry };

// Run seed when executed directly
seedHungry().then(() => {
  process.exit(0);
}).catch((error) => {
  console.error(error);
  process.exit(1);
});

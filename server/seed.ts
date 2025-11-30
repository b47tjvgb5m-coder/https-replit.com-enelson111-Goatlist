import { storage } from "./storage";

async function seed() {
  console.log("🌱 Starting seed...");

  try {
    // Create sample users
    const users = [];
    
    const jordan = await storage.createUser({
      name: "Jordan Spieth",
      handle: "jordanspieth",
      email: "jordan@example.com",
      password: "password123",
      avatar: "https://images.unsplash.com/photo-1500648767791-00dcc994a43e?w=400&h=400&fit=crop",
      bio: "Pro golfer sharing my favorite gear",
      location: "Dallas, TX",
      isCreator: true,
    });
    users.push(jordan);

    const sarah = await storage.createUser({
      name: "Sarah Chen",
      handle: "sarahcooks",
      email: "sarah@example.com",
      password: "password123",
      avatar: "https://images.unsplash.com/photo-1494790108377-be9c29b29330?w=400&h=400&fit=crop",
      bio: "Home chef curating kitchen essentials",
      location: "San Francisco, CA",
      isCreator: true,
    });
    users.push(sarah);

    const mike = await storage.createUser({
      name: "Mike Johnson",
      handle: "techmikereviews",
      email: "mike@example.com",
      password: "password123",
      avatar: "https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=400&h=400&fit=crop",
      bio: "Tech reviewer and gadget enthusiast",
      location: "Austin, TX",
      isCreator: true,
    });
    users.push(mike);

    console.log("✅ Created users");

    // Create Golf Kit
    const golfKit = await storage.createKit({
      title: "Pro Golf Essentials 2024",
      description: "My go-to equipment that helped me win on tour. Premium gear for serious players.",
      category: "Golf",
      creatorId: jordan.id,
      tags: ["golf", "sports", "equipment"],
    });

    await storage.createKitProduct({
      kitId: golfKit.id,
      name: "Titleist Pro V1 Golf Balls",
      productLink: "https://amazon.com/titleist-pro-v1",
      brand: "Titleist",
      price: 5499,
      rekoReward: 110,
      displayOrder: 0,
    });

    await storage.createKitProduct({
      kitId: golfKit.id,
      name: "TaylorMade Stealth Driver",
      productLink: "https://amazon.com/taylormade-stealth",
      brand: "TaylorMade",
      price: 49999,
      rekoReward: 1000,
      displayOrder: 1,
    });

    await storage.createKitProduct({
      kitId: golfKit.id,
      name: "FootJoy Pro SL Golf Shoes",
      productLink: "https://amazon.com/footjoy-pro-sl",
      brand: "FootJoy",
      price: 17999,
      rekoReward: 360,
      displayOrder: 2,
    });

    console.log("✅ Created Golf Kit");

    // Create Kitchen Kit
    const kitchenKit = await storage.createKit({
      title: "Ultimate Home Chef Collection",
      description: "Everything you need to cook like a pro. These are the tools I use daily in my kitchen.",
      category: "Kitchen",
      creatorId: sarah.id,
      tags: ["cooking", "kitchen", "chef"],
    });

    await storage.createKitProduct({
      kitId: kitchenKit.id,
      name: "Wüsthof Classic Chef's Knife",
      productLink: "https://amazon.com/wusthof-classic",
      brand: "Wüsthof",
      price: 14999,
      rekoReward: 300,
      displayOrder: 0,
    });

    await storage.createKitProduct({
      kitId: kitchenKit.id,
      name: "Lodge Cast Iron Skillet",
      productLink: "https://amazon.com/lodge-cast-iron",
      brand: "Lodge",
      price: 3499,
      rekoReward: 70,
      displayOrder: 1,
    });

    await storage.createKitProduct({
      kitId: kitchenKit.id,
      name: "KitchenAid Stand Mixer",
      productLink: "https://amazon.com/kitchenaid-mixer",
      brand: "KitchenAid",
      price: 37999,
      rekoReward: 760,
      displayOrder: 2,
    });

    console.log("✅ Created Kitchen Kit");

    // Create Tech Kit
    const techKit = await storage.createKit({
      title: "Work From Home Tech Setup",
      description: "My ultimate productivity setup. Transform your home office with these game-changers.",
      category: "Tech",
      creatorId: mike.id,
      tags: ["tech", "wfh", "productivity"],
    });

    await storage.createKitProduct({
      kitId: techKit.id,
      name: "Sony WH-1000XM5 Headphones",
      productLink: "https://amazon.com/sony-wh1000xm5",
      brand: "Sony",
      price: 39999,
      rekoReward: 800,
      displayOrder: 0,
    });

    await storage.createKitProduct({
      kitId: techKit.id,
      name: "Logitech MX Master 3S Mouse",
      productLink: "https://amazon.com/logitech-mx-master",
      brand: "Logitech",
      price: 9999,
      rekoReward: 200,
      displayOrder: 1,
    });

    console.log("✅ Created Tech Kit");

    // Create GoatRanks
    const sneakerRank = await storage.createGoatRank({
      title: "Best Sneaker of All Time",
      description: "The eternal debate - which kicks reign supreme?",
      image: "https://images.unsplash.com/photo-1460353581641-37baddab0fa2?w=800&fit=crop",
      creatorId: mike.id,
    });

    await storage.createRankOption({
      rankId: sneakerRank.id,
      text: "Air Jordan 1",
    });

    await storage.createRankOption({
      rankId: sneakerRank.id,
      text: "Nike Air Max 1",
    });

    await storage.createRankOption({
      rankId: sneakerRank.id,
      text: "Adidas Stan Smith",
    });

    await storage.createRankOption({
      rankId: sneakerRank.id,
      text: "Converse Chuck Taylor",
    });

    console.log("✅ Created Sneaker GoatRank");

    const coffeeRank = await storage.createGoatRank({
      title: "Best Way to Brew Coffee",
      description: "Morning ritual showdown - how do you make your perfect cup?",
      image: "https://images.unsplash.com/photo-1447933601403-0c6688de566e?w=800&fit=crop",
      creatorId: sarah.id,
    });

    await storage.createRankOption({
      rankId: coffeeRank.id,
      text: "Pour Over",
    });

    await storage.createRankOption({
      rankId: coffeeRank.id,
      text: "French Press",
    });

    await storage.createRankOption({
      rankId: coffeeRank.id,
      text: "Espresso Machine",
    });

    await storage.createRankOption({
      rankId: coffeeRank.id,
      text: "Cold Brew",
    });

    console.log("✅ Created Coffee GoatRank");

    // Create some posts
    await storage.createPost({
      userId: jordan.id,
      content: "Just dropped my new golf kit! These are the exact tools I used at the Masters. Get the full kit and earn 2x REKO! 🏌️",
      type: "kit_promo",
      linkedKitId: golfKit.id,
    });

    await storage.createPost({
      userId: sarah.id,
      content: "New kitchen collection is live! From prep to plating, these are my must-haves. Full kit = 2x REKO tokens! 👩‍🍳",
      type: "kit_promo",
      linkedKitId: kitchenKit.id,
    });

    await storage.createPost({
      userId: mike.id,
      content: "The great sneaker debate is finally here! Vote for the GOAT and settle this once and for all 👟",
      type: "rank_challenge",
      linkedRankId: sneakerRank.id,
    });

    console.log("✅ Created posts");

    // Give some initial REKO to users
    await storage.createRekoTransaction({
      userId: jordan.id,
      amount: 500,
      type: "earn",
      description: "Welcome bonus",
    });

    await storage.createRekoTransaction({
      userId: sarah.id,
      amount: 500,
      type: "earn",
      description: "Welcome bonus",
    });

    await storage.createRekoTransaction({
      userId: mike.id,
      amount: 500,
      type: "earn",
      description: "Welcome bonus",
    });

    console.log("✅ Added REKO bonuses");

    // ============================================
    // HUNGRY FEATURE - Real Boston Restaurant Data
    // ============================================
    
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

    console.log("✅ Created Boston seafood venues");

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
        userId: users[i % users.length].id,
        rankings: shuffled.slice(0, 3 + Math.floor(Math.random() * 3)),
      });
    }

    console.log("✅ Created Boston Seafood PowerRank with initial votes");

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

    const createdItalianVenues = [];
    for (const venue of bostonItalianVenues) {
      const created = await storage.createHungryVenue({
        ...venue,
        localityId: boston.id,
      });
      createdItalianVenues.push(created);
    }

    console.log("✅ Created Boston Italian venues");

    // Create Italian PowerRank for Boston
    const bostonItalianRank = await storage.createHungryPowerRank({
      localityId: boston.id,
      cuisine: "italian",
      title: "Best Italian in Boston",
      isLive: true,
    });

    for (let i = 0; i < 40; i++) {
      const shuffled = [...createdItalianVenues].map(v => v.id).sort(() => Math.random() - 0.5);
      await storage.submitHungryBallot({
        powerRankId: bostonItalianRank.id,
        userId: users[i % users.length].id,
        rankings: shuffled.slice(0, 2 + Math.floor(Math.random() * 2)),
      });
    }

    console.log("✅ Created Boston Italian PowerRank");

    // NYC Restaurants
    const nycRestaurants = [
      { name: "Katz's Delicatessen", cuisine: "american" as const, priceTier: "$$" as const, address: "205 E Houston St, NYC", lat: 40.7223, lng: -73.9874, image: "https://images.unsplash.com/photo-1568901346375-23c9450c58cd?w=400" },
      { name: "Shake Shack", cuisine: "burger" as const, priceTier: "$$" as const, address: "Madison Square Park, NYC", lat: 40.7408, lng: -73.9881, image: "https://images.unsplash.com/photo-1550547660-d9450f859349?w=400" },
      { name: "Peter Luger Steak House", cuisine: "american" as const, priceTier: "$$$$" as const, address: "178 Broadway, Brooklyn", lat: 40.7099, lng: -73.9622, image: "https://images.unsplash.com/photo-1544025162-d76694265947?w=400" },
      { name: "Joe's Pizza", cuisine: "pizza" as const, priceTier: "$" as const, address: "7 Carmine St, NYC", lat: 40.7304, lng: -74.0023, image: "https://images.unsplash.com/photo-1574071318508-1cdbab80d002?w=400" },
      { name: "Di Fara Pizza", cuisine: "pizza" as const, priceTier: "$$" as const, address: "1424 Avenue J, Brooklyn", lat: 40.6250, lng: -73.9614, image: "https://images.unsplash.com/photo-1565299624946-b28f40a0ae38?w=400" },
      { name: "Prince Street Pizza", cuisine: "pizza" as const, priceTier: "$" as const, address: "27 Prince St, NYC", lat: 40.7232, lng: -73.9945, image: "https://images.unsplash.com/photo-1513104890138-7c749659a591?w=400" },
      { name: "Sushi Nakazawa", cuisine: "sushi" as const, priceTier: "$$$$" as const, address: "23 Commerce St, NYC", lat: 40.7326, lng: -74.0044, image: "https://images.unsplash.com/photo-1579871494447-9811cf80d66c?w=400" },
      { name: "Ichiran Ramen", cuisine: "japanese" as const, priceTier: "$$" as const, address: "374 Johnson Ave, Brooklyn", lat: 40.7065, lng: -73.9357, image: "https://images.unsplash.com/photo-1569718212165-3a8278d5f624?w=400" },
      { name: "Xi'an Famous Foods", cuisine: "chinese" as const, priceTier: "$" as const, address: "81 St Marks Pl, NYC", lat: 40.7280, lng: -73.9873, image: "https://images.unsplash.com/photo-1569718212165-3a8278d5f624?w=400" },
      { name: "Los Tacos No. 1", cuisine: "mexican" as const, priceTier: "$" as const, address: "75 9th Ave, NYC", lat: 40.7424, lng: -74.0061, image: "https://images.unsplash.com/photo-1551504734-5ee1c4a1479b?w=400" },
    ];

    const createdNycVenues: Record<string, any[]> = {};
    for (const venue of nycRestaurants) {
      const created = await storage.createHungryVenue({ ...venue, localityId: nyc.id });
      if (!createdNycVenues[venue.cuisine]) createdNycVenues[venue.cuisine] = [];
      createdNycVenues[venue.cuisine].push(created);
    }

    console.log("✅ Created NYC venues");

    // Create NYC PowerRanks
    for (const [cuisine, venues] of Object.entries(createdNycVenues)) {
      if (venues.length >= 2) {
        const cuisineNames: Record<string, string> = {
          american: "American", pizza: "Pizza", sushi: "Sushi", japanese: "Japanese",
          chinese: "Chinese", mexican: "Mexican", burger: "Burger"
        };
        const rank = await storage.createHungryPowerRank({
          localityId: nyc.id,
          cuisine: cuisine as any,
          title: `Best ${cuisineNames[cuisine] || cuisine} in NYC`,
          isLive: true,
        });
        for (let i = 0; i < 35; i++) {
          const shuffled = venues.map(v => v.id).sort(() => Math.random() - 0.5);
          await storage.submitHungryBallot({
            powerRankId: rank.id,
            userId: users[i % users.length].id,
            rankings: shuffled.slice(0, Math.min(venues.length, 2 + Math.floor(Math.random() * 2))),
          });
        }
      }
    }

    console.log("✅ Created NYC PowerRanks");

    // SF Restaurants
    const sfRestaurants = [
      { name: "Tartine Bakery", cuisine: "american" as const, priceTier: "$$" as const, address: "600 Guerrero St, SF", lat: 37.7614, lng: -122.4241, image: "https://images.unsplash.com/photo-1509440159596-0249088772ff?w=400" },
      { name: "Swan Oyster Depot", cuisine: "seafood" as const, priceTier: "$$$" as const, address: "1517 Polk St, SF", lat: 37.7903, lng: -122.4207, image: "https://images.unsplash.com/photo-1559339352-11d035aa65de?w=400" },
      { name: "Hog Island Oyster Co", cuisine: "seafood" as const, priceTier: "$$$" as const, address: "1 Ferry Building, SF", lat: 37.7955, lng: -122.3937, image: "https://images.unsplash.com/photo-1519708227418-c8fd9a32b7a2?w=400" },
      { name: "Anchor Oyster Bar", cuisine: "seafood" as const, priceTier: "$$$" as const, address: "579 Castro St, SF", lat: 37.7601, lng: -122.4350, image: "https://images.unsplash.com/photo-1551248429-40975aa4de74?w=400" },
      { name: "La Taqueria", cuisine: "mexican" as const, priceTier: "$" as const, address: "2889 Mission St, SF", lat: 37.7511, lng: -122.4181, image: "https://images.unsplash.com/photo-1551504734-5ee1c4a1479b?w=400" },
      { name: "El Farolito", cuisine: "mexican" as const, priceTier: "$" as const, address: "2779 Mission St, SF", lat: 37.7528, lng: -122.4181, image: "https://images.unsplash.com/photo-1565299585323-38d6b0865b47?w=400" },
      { name: "Taqueria Cancun", cuisine: "mexican" as const, priceTier: "$" as const, address: "2288 Mission St, SF", lat: 37.7601, lng: -122.4191, image: "https://images.unsplash.com/photo-1552332386-f8dd00dc2f85?w=400" },
      { name: "State Bird Provisions", cuisine: "american" as const, priceTier: "$$$" as const, address: "1529 Fillmore St, SF", lat: 37.7839, lng: -122.4330, image: "https://images.unsplash.com/photo-1504674900247-0877df9cc836?w=400" },
      { name: "Burma Superstar", cuisine: "thai" as const, priceTier: "$$" as const, address: "309 Clement St, SF", lat: 37.7827, lng: -122.4620, image: "https://images.unsplash.com/photo-1569718212165-3a8278d5f624?w=400" },
      { name: "R&G Lounge", cuisine: "chinese" as const, priceTier: "$$" as const, address: "631 Kearny St, SF", lat: 37.7937, lng: -122.4050, image: "https://images.unsplash.com/photo-1563245372-f21724e3856d?w=400" },
    ];

    const createdSfVenues: Record<string, any[]> = {};
    for (const venue of sfRestaurants) {
      const created = await storage.createHungryVenue({ ...venue, localityId: sf.id });
      if (!createdSfVenues[venue.cuisine]) createdSfVenues[venue.cuisine] = [];
      createdSfVenues[venue.cuisine].push(created);
    }

    console.log("✅ Created SF venues");

    // Create SF PowerRanks
    for (const [cuisine, venues] of Object.entries(createdSfVenues)) {
      if (venues.length >= 2) {
        const cuisineNames: Record<string, string> = {
          seafood: "Seafood", mexican: "Mexican", american: "American", thai: "Thai", chinese: "Chinese"
        };
        const rank = await storage.createHungryPowerRank({
          localityId: sf.id,
          cuisine: cuisine as any,
          title: `Best ${cuisineNames[cuisine] || cuisine} in San Francisco`,
          isLive: true,
        });
        for (let i = 0; i < 35; i++) {
          const shuffled = venues.map(v => v.id).sort(() => Math.random() - 0.5);
          await storage.submitHungryBallot({
            powerRankId: rank.id,
            userId: users[i % users.length].id,
            rankings: shuffled.slice(0, Math.min(venues.length, 2 + Math.floor(Math.random() * 2))),
          });
        }
      }
    }

    console.log("✅ Created SF PowerRanks");

    console.log("🎉 Seed completed successfully!");
    console.log(`Created ${users.length} users`);
    console.log("Created 3 kits with products");
    console.log("Created 2 GoatRanks with options");
    console.log("Created 3 posts");
    console.log("Created 3 localities with restaurants across multiple cuisines");
    console.log("Created PowerRanks with votes for each cuisine");
    
  } catch (error) {
    console.error("❌ Seed failed:", error);
    throw error;
  }
}

export { seed };

// Run seed when executed directly
seed().then(() => {
  process.exit(0);
}).catch((error) => {
  console.error(error);
  process.exit(1);
});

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

    console.log("🎉 Seed completed successfully!");
    console.log(`Created ${users.length} users`);
    console.log("Created 3 kits with products");
    console.log("Created 2 GoatRanks with options");
    console.log("Created 3 posts");
    
  } catch (error) {
    console.error("❌ Seed failed:", error);
    throw error;
  }
}

export { seed };

// Run seed if this file is executed directly
seed()
  .then(() => process.exit(0))
  .catch(() => process.exit(1));

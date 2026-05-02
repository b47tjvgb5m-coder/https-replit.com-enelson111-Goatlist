import { db } from "./db";
import { kits, kitProducts, users } from "@shared/schema";
import { eq } from "drizzle-orm";

const KIT_SEED_TITLE_MARKER = "__seeded_v1__";

const INFLUENCER_KITS = [
  {
    handle: "mavfitness",
    title: "Coach Mav's Home Gym Starter Kit",
    description: "Build a legit home gym without breaking the bank. These are the exact pieces I use with all my clients to get real results in a small space.",
    category: "Fitness",
    tags: ["fitness", "gym", "strength"],
    products: [
      {
        name: "Bowflex SelectTech 552 Adjustable Dumbbells",
        brand: "Bowflex",
        description: "Replace 15 sets of weights with one. Dial from 5–52 lbs in seconds. Best space-saver for home gyms.",
        image: "https://images.unsplash.com/photo-1583454110551-21f2fa2afe61?w=600&h=600&fit=crop",
        productLink: "https://amazon.com/s?k=bowflex+selecttech+552",
        asin: "B001ARYU58",
        price: 42999,
        rekoReward: 860,
      },
      {
        name: "TRX All-in-One Suspension Trainer",
        brand: "TRX",
        description: "Full-body workout anywhere. Anchors to any door. Used by pro athletes and coaches worldwide.",
        image: "https://images.unsplash.com/photo-1571019614242-c5c5dee9f50b?w=600&h=600&fit=crop",
        productLink: "https://amazon.com/s?k=trx+suspension+trainer",
        asin: "B002YRB33Y",
        price: 14999,
        rekoReward: 300,
      },
      {
        name: "Rogue Echo Slam Ball — 20 lb",
        brand: "Rogue",
        description: "No bounce slam balls for serious conditioning. These don't crack. Rogue quality that lasts for years.",
        image: "https://images.unsplash.com/photo-1517963879433-6ad2b056d712?w=600&h=600&fit=crop",
        productLink: "https://amazon.com/s?k=slam+ball+20lb",
        asin: "B07NDFB3YT",
        price: 7999,
        rekoReward: 160,
      },
      {
        name: "Lululemon The Mat 5mm",
        brand: "Lululemon",
        description: "The gold standard for workout mats. Non-slip, durable, and thick enough for floor work. Worth every penny.",
        image: "https://images.unsplash.com/photo-1544367567-0f2fcb009e0b?w=600&h=600&fit=crop",
        productLink: "https://amazon.com/s?k=lululemon+mat+5mm",
        asin: "B084GWXT49",
        price: 9800,
        rekoReward: 196,
      },
    ],
  },
  {
    handle: "veravest",
    title: "Vera's Elevated Morning Skincare Ritual",
    description: "The exact 5-step routine I swear by. Dermatologist-approved, luxury feels without the luxury price tags. My skin has never looked better.",
    category: "Beauty",
    tags: ["skincare", "beauty", "wellness"],
    products: [
      {
        name: "CeraVe Hydrating Facial Cleanser",
        brand: "CeraVe",
        description: "The cleanser derms actually recommend. Gentle on the barrier, removes everything. Step 1 for a reason.",
        image: "https://images.unsplash.com/photo-1570194065650-d99fb4bedf0a?w=600&h=600&fit=crop",
        productLink: "https://amazon.com/s?k=cerave+hydrating+cleanser",
        asin: "B01MSSDEPK",
        price: 1699,
        rekoReward: 34,
      },
      {
        name: "The Ordinary Niacinamide 10% + Zinc 1%",
        brand: "The Ordinary",
        description: "The cult serum that actually works. Minimizes pores, balances oil, fades dark spots. Nothing performs at this price.",
        image: "https://images.unsplash.com/photo-1556228578-8c89e6adf883?w=600&h=600&fit=crop",
        productLink: "https://amazon.com/s?k=the+ordinary+niacinamide",
        asin: "B07GG4P3G3",
        price: 599,
        rekoReward: 12,
      },
      {
        name: "EltaMD UV Clear SPF 46 Sunscreen",
        brand: "EltaMD",
        description: "The SPF I will never skip. Featherweight, no white cast, works under makeup. Non-negotiable every morning.",
        image: "https://images.unsplash.com/photo-1526045612212-70caf35c14df?w=600&h=600&fit=crop",
        productLink: "https://amazon.com/s?k=eltamd+uv+clear+spf46",
        asin: "B002MSN3QQ",
        price: 3699,
        rekoReward: 74,
      },
      {
        name: "Tatcha The Water Cream",
        brand: "Tatcha",
        description: "Japanese-inspired oil-free moisturizer that gives that glass-skin look. The splurge piece that ties the whole ritual together.",
        image: "https://images.unsplash.com/photo-1601049541601-f9f41f44b52b?w=600&h=600&fit=crop",
        productLink: "https://amazon.com/s?k=tatcha+water+cream",
        asin: "B00IHN9NN2",
        price: 6800,
        rekoReward: 136,
      },
    ],
  },
  {
    handle: "drkgains",
    title: "Dr. Kai's Evidence-Based Supplement Stack",
    description: "I'm tired of the BS in the supplement industry. These are the only things with solid clinical evidence. Save your money on the rest.",
    category: "Health",
    tags: ["supplements", "health", "nutrition"],
    products: [
      {
        name: "Thorne Creatine Monohydrate",
        brand: "Thorne",
        description: "The most researched supplement in history. Strength, power, brain function. NSF certified — actually pure.",
        image: "https://images.unsplash.com/photo-1550572017-edd951aa8f72?w=600&h=600&fit=crop",
        productLink: "https://amazon.com/s?k=thorne+creatine+monohydrate",
        asin: "B000F4LMF8",
        price: 3900,
        rekoReward: 78,
      },
      {
        name: "Nordic Naturals Ultimate Omega",
        brand: "Nordic Naturals",
        description: "Highest-quality fish oil on the market. Triglyceride form (actually absorbs), third-party tested, no fishy burps.",
        image: "https://images.unsplash.com/photo-1559757175-5700dde675bc?w=600&h=600&fit=crop",
        productLink: "https://amazon.com/s?k=nordic+naturals+ultimate+omega",
        asin: "B002CQU564",
        price: 4599,
        rekoReward: 92,
      },
      {
        name: "NOW Supplements Vitamin D3 5000 IU",
        brand: "NOW Foods",
        description: "Most people are deficient. This dose is what the research actually supports. Cheap, reliable, and works.",
        image: "https://images.unsplash.com/photo-1584308666744-24d5c474f2ae?w=600&h=600&fit=crop",
        productLink: "https://amazon.com/s?k=now+vitamin+d3+5000iu",
        asin: "B00GB85JR4",
        price: 1299,
        rekoReward: 26,
      },
    ],
  },
  {
    handle: "julespassport",
    title: "Jules' One-Bag Travel System",
    description: "I've traveled to 60+ countries with just this setup. No checked bags, no waiting, no BS. Everything fits in one carry-on.",
    category: "Travel",
    tags: ["travel", "packing", "minimalist"],
    products: [
      {
        name: "Osprey Farpoint 40 Travel Backpack",
        brand: "Osprey",
        description: "The only carry-on you'll ever need. Meets all airline size requirements, has a lockable zipper, and is bombproof durable.",
        image: "https://images.unsplash.com/photo-1553062407-98eeb64c6a62?w=600&h=600&fit=crop",
        productLink: "https://amazon.com/s?k=osprey+farpoint+40",
        asin: "B00J0S9OT0",
        price: 16000,
        rekoReward: 320,
      },
      {
        name: "Anker 735 GaN Prime 65W Charger",
        brand: "Anker",
        description: "Charges laptop, phone, and tablet simultaneously. Pocket-sized, runs cool, works in any country with a simple adapter.",
        image: "https://images.unsplash.com/photo-1609091839311-d5365f9ff1c5?w=600&h=600&fit=crop",
        productLink: "https://amazon.com/s?k=anker+735+gan+65w",
        asin: "B09W2JQH8Y",
        price: 4599,
        rekoReward: 92,
      },
      {
        name: "Cotopaxi Allpa 28L Travel Pack",
        brand: "Cotopaxi",
        description: "Secondary day pack that compresses into itself. Perfect for exploring once you drop your main bag at the hotel.",
        image: "https://images.unsplash.com/photo-1622560480605-d83c853bc5c3?w=600&h=600&fit=crop",
        productLink: "https://amazon.com/s?k=cotopaxi+allpa+28l",
        asin: "B08JQ17H2B",
        price: 13500,
        rekoReward: 270,
      },
      {
        name: "Pacsafe RFIDsafe Trifold Wallet",
        brand: "Pacsafe",
        description: "RFID blocking, slash-proof zipper, holds 12 cards. I never stress about pickpockets with this.",
        image: "https://images.unsplash.com/photo-1627123424574-724758594e93?w=600&h=600&fit=crop",
        productLink: "https://amazon.com/s?k=pacsafe+rfidsafe+wallet",
        asin: "B002SH3YEM",
        price: 3999,
        rekoReward: 80,
      },
    ],
  },
  {
    handle: "cashclover",
    title: "Cash Clover's Wealth-Building Desk Setup",
    description: "Every dollar I make started with removing friction from my workflow. This is the exact setup I use to manage my portfolio, track income, and stay focused.",
    category: "Finance",
    tags: ["finance", "productivity", "desk"],
    products: [
      {
        name: "LG 27UN850-W 27\" 4K USB-C Monitor",
        brand: "LG",
        description: "USB-C one-cable connection, 4K clarity for reading charts, IPS panel that doesn't lie to you about colors.",
        image: "https://images.unsplash.com/photo-1527443224154-c4a3942d3acf?w=600&h=600&fit=crop",
        productLink: "https://amazon.com/s?k=lg+27un850+4k+monitor",
        asin: "B08GWH3V4X",
        price: 59900,
        rekoReward: 1198,
      },
      {
        name: "Logitech MX Keys S Wireless Keyboard",
        brand: "Logitech",
        description: "The keyboard I've used every day for 4 years. Backlighting, quiet keys, pairs to 3 devices — zero fatigue during long sessions.",
        image: "https://images.unsplash.com/photo-1587829741301-dc798b83add3?w=600&h=600&fit=crop",
        productLink: "https://amazon.com/s?k=logitech+mx+keys+s",
        asin: "B09BKPB2HM",
        price: 11999,
        rekoReward: 240,
      },
      {
        name: "Herman Miller Aeron Chair — Size B",
        brand: "Herman Miller",
        description: "Expensive, yes. But I stopped having back pain after switching. Best investment per hour I've made. Your body will thank you.",
        image: "https://images.unsplash.com/photo-1567538096630-e0c55bd6374c?w=600&h=600&fit=crop",
        productLink: "https://amazon.com/s?k=herman+miller+aeron",
        asin: "B00407F5R6",
        price: 139500,
        rekoReward: 2790,
      },
    ],
  },
  {
    handle: "serenazen",
    title: "Serena's Mindful Morning Kit",
    description: "The products that turned my chaotic mornings into the most grounding hour of my day. No gimmicks — just tools that actually help you slow down.",
    category: "Wellness",
    tags: ["wellness", "mindfulness", "morning"],
    products: [
      {
        name: "Hatch Restore 2 Sunrise Alarm Clock",
        brand: "Hatch",
        description: "Wakes you with sunrise simulation so you never jolt awake again. Wind-down sounds at night too. Total sleep transformation.",
        image: "https://images.unsplash.com/photo-1541781774459-bb2af2f05b55?w=600&h=600&fit=crop",
        productLink: "https://amazon.com/s?k=hatch+restore+2",
        asin: "B09XG5H1XB",
        price: 19999,
        rekoReward: 400,
      },
      {
        name: "Manduka PRO Yoga Mat 6mm",
        brand: "Manduka",
        description: "The mat serious practitioners use. Dense, grippy when warm, lifetime guarantee. Once you use this you can't go back.",
        image: "https://images.unsplash.com/photo-1506126613408-eca07ce68773?w=600&h=600&fit=crop",
        productLink: "https://amazon.com/s?k=manduka+pro+yoga+mat",
        asin: "B000EDLE5M",
        price: 12000,
        rekoReward: 240,
      },
      {
        name: "Five Minute Journal — Original Edition",
        brand: "Intelligent Change",
        description: "Just 5 minutes of guided gratitude and intention-setting. The single most impactful habit tool I've ever used.",
        image: "https://images.unsplash.com/photo-1517842645767-c639042777db?w=600&h=600&fit=crop",
        productLink: "https://amazon.com/s?k=five+minute+journal",
        asin: "B01M1ADV6X",
        price: 2999,
        rekoReward: 60,
      },
      {
        name: "Fellow Stagg EKG Electric Kettle",
        brand: "Fellow",
        description: "Variable temperature for the perfect matcha or pour-over. The ritual of a beautiful kettle makes you actually look forward to mornings.",
        image: "https://images.unsplash.com/photo-1544787219-7f47ccb76574?w=600&h=600&fit=crop",
        productLink: "https://amazon.com/s?k=fellow+stagg+ekg+kettle",
        asin: "B07DTMK3R3",
        price: 16500,
        rekoReward: 330,
      },
    ],
  },
  {
    handle: "niconomad",
    title: "Nico's Remote Work Anywhere Kit",
    description: "I've worked from 40+ countries with this exact setup. Power, connectivity, and comfort — wherever the wifi takes me.",
    category: "Tech",
    tags: ["remote", "nomad", "tech"],
    products: [
      {
        name: "Apple MacBook Air M3 13\"",
        brand: "Apple",
        description: "18-hour battery. Silent. Featherlight. The M3 chip handles everything. The only laptop I've recommended for 2 years straight.",
        image: "https://images.unsplash.com/photo-1517336714731-489689fd1ca8?w=600&h=600&fit=crop",
        productLink: "https://amazon.com/s?k=macbook+air+m3",
        asin: "B0CXFP8WVR",
        price: 109900,
        rekoReward: 2198,
      },
      {
        name: "Roost Laptop Stand V3",
        brand: "Roost",
        description: "Folds to the size of a pen. Sets up in 3 seconds. Eliminates neck strain on long travel days. My #1 digital nomad essential.",
        image: "https://images.unsplash.com/photo-1593642632559-0c6d3fc62b89?w=600&h=600&fit=crop",
        productLink: "https://amazon.com/s?k=roost+laptop+stand+v3",
        asin: "B01C9KG8IG",
        price: 7500,
        rekoReward: 150,
      },
      {
        name: "Satechi 165W USB-C Charger",
        brand: "Satechi",
        description: "One charger to power laptop + iPad + phone. Works in any country. GaN means it runs cool in hot climates.",
        image: "https://images.unsplash.com/photo-1621319332247-ce870cdad56c?w=600&h=600&fit=crop",
        productLink: "https://amazon.com/s?k=satechi+165w+charger",
        asin: "B0C8LLXNLB",
        price: 7999,
        rekoReward: 160,
      },
    ],
  },
  {
    handle: "brockstrong",
    title: "Brock's BBQ Pitmaster Kit",
    description: "Stop buying trash grilling gear. These are the tools that actually make a difference between good BBQ and legendary BBQ.",
    category: "Food",
    tags: ["bbq", "grilling", "food"],
    products: [
      {
        name: "Weber Kettle Premium 22\" Charcoal Grill",
        brand: "Weber",
        description: "The only grill you need. Lid thermometer, ash catcher, one-touch cleaning system. The standard for a reason.",
        image: "https://images.unsplash.com/photo-1555939594-58d7cb561ad1?w=600&h=600&fit=crop",
        productLink: "https://amazon.com/s?k=weber+kettle+22+charcoal",
        asin: "B0014SSPG4",
        price: 23900,
        rekoReward: 478,
      },
      {
        name: "ThermoWorks Thermapen ONE",
        brand: "ThermoWorks",
        description: "1-second instant read. Never guess doneness again. Professional pitmasters use this. One of those tools you wonder how you lived without.",
        image: "https://images.unsplash.com/photo-1504674900247-0877df9cc836?w=600&h=600&fit=crop",
        productLink: "https://amazon.com/s?k=thermoworks+thermapen+one",
        asin: "B0796ZMFMZ",
        price: 9900,
        rekoReward: 198,
      },
      {
        name: "Jealous Devil Max XL Hardwood Lump Charcoal",
        brand: "Jealous Devil",
        description: "Burns hotter, longer, and cleaner than anything else out there. This is the charcoal brand pitmasters actually use.",
        image: "https://images.unsplash.com/photo-1529193591184-b1d58069ecdd?w=600&h=600&fit=crop",
        productLink: "https://amazon.com/s?k=jealous+devil+charcoal",
        asin: "B07MJBLJBX",
        price: 3499,
        rekoReward: 70,
      },
      {
        name: "GrillGrates Interlocking Grate Panels",
        brand: "GrillGrates",
        description: "Conducts heat evenly across the surface, creates restaurant-quality sear marks, easy to clean. Game changer for steak nights.",
        image: "https://images.unsplash.com/photo-1558618666-fcd25c85cd64?w=600&h=600&fit=crop",
        productLink: "https://amazon.com/s?k=grillgrates+panels",
        asin: "B001E29ZAY",
        price: 5999,
        rekoReward: 120,
      },
    ],
  },
  {
    handle: "priyawanders",
    title: "Priya's Sustainable Travel Essentials",
    description: "Travel the world without trashing it. I've curated eco-friendly gear that performs as good (or better) than conventional alternatives.",
    category: "Travel",
    tags: ["sustainable", "eco", "travel"],
    products: [
      {
        name: "S'well Teakwood 17oz Water Bottle",
        brand: "S'well",
        description: "Triple-insulated, keeps cold 24h / hot 12h. Replaces thousands of plastic bottles. One bottle for every trip.",
        image: "https://images.unsplash.com/photo-1602143407151-7111542de6e8?w=600&h=600&fit=crop",
        productLink: "https://amazon.com/s?k=swell+teakwood+water+bottle",
        asin: "B01NA1SKWJ",
        price: 3500,
        rekoReward: 70,
      },
      {
        name: "Pela Case Compostable iPhone 15 Case",
        brand: "Pela",
        description: "100% compostable phone case. Same drop protection as plastic, zero guilt. Pela plants a tree for each purchase.",
        image: "https://images.unsplash.com/photo-1601784551446-20c9e07cdbdb?w=600&h=600&fit=crop",
        productLink: "https://amazon.com/s?k=pela+case+compostable",
        asin: "B0C2DHTJSM",
        price: 4499,
        rekoReward: 90,
      },
      {
        name: "Bee's Wrap Reusable Food Wrap — 3 Pack",
        brand: "Bee's Wrap",
        description: "Beeswax-infused fabric wraps that replace plastic cling film. Keeps food fresh, washable, biodegradable. Perfect for airports.",
        image: "https://images.unsplash.com/photo-1542838132-92c53300491e?w=600&h=600&fit=crop",
        productLink: "https://amazon.com/s?k=bees+wrap+reusable+food",
        asin: "B01EUVGEAC",
        price: 1899,
        rekoReward: 38,
      },
    ],
  },
  {
    handle: "marcusmint",
    title: "Marcus's Ultimate Streaming & Gaming Setup",
    description: "Built my channel from zero to 200K with this gear. Every piece earns its spot — no fluff, no sponsorships (except the ones that deserve it).",
    category: "Gaming",
    tags: ["gaming", "streaming", "setup"],
    products: [
      {
        name: "Elgato Stream Deck MK.2",
        brand: "Elgato",
        description: "15 customizable LCD keys. Switch scenes, mute mic, trigger alerts — all without touching your keyboard. Non-negotiable for streaming.",
        image: "https://images.unsplash.com/photo-1593640408182-31c228b2f2b3?w=600&h=600&fit=crop",
        productLink: "https://amazon.com/s?k=elgato+stream+deck+mk2",
        asin: "B09738CV2G",
        price: 14999,
        rekoReward: 300,
      },
      {
        name: "Sony ZV-E10 Mirrorless Camera",
        brand: "Sony",
        description: "The camera that makes your stream look like a Netflix doc. Interchangeable lenses, clean HDMI out, autofocus that locks onto your face.",
        image: "https://images.unsplash.com/photo-1516035069371-29a1b244cc32?w=600&h=600&fit=crop",
        productLink: "https://amazon.com/s?k=sony+zv-e10+mirrorless",
        asin: "B09BBG3YMQ",
        price: 74900,
        rekoReward: 1498,
      },
      {
        name: "NZXT Capsule USB Microphone",
        brand: "NZXT",
        description: "Cardioid pattern, 24-bit audio, plug-and-play USB. Sounds like a studio mic at a fraction of the price. Your audience will notice.",
        image: "https://images.unsplash.com/photo-1590602847861-f357a9332bbc?w=600&h=600&fit=crop",
        productLink: "https://amazon.com/s?k=nzxt+capsule+microphone",
        asin: "B09S9MHKMF",
        price: 9999,
        rekoReward: 200,
      },
      {
        name: "Elgato Key Light Air",
        brand: "Elgato",
        description: "App-controlled, 1400 lumens, adjustable color temp. Single key light eliminates every shadow. First upgrade every streamer should make.",
        image: "https://images.unsplash.com/photo-1559135197-8a45ea74d367?w=600&h=600&fit=crop",
        productLink: "https://amazon.com/s?k=elgato+key+light+air",
        asin: "B082QHRZFW",
        price: 9999,
        rekoReward: 200,
      },
    ],
  },
];

export async function seedKits(): Promise<{ created: number; skipped: number }> {
  let created = 0;
  let skipped = 0;

  for (const kitData of INFLUENCER_KITS) {
    // Find the user by handle
    const [creator] = await db
      .select({ id: users.id, name: users.name })
      .from(users)
      .where(eq(users.handle, kitData.handle))
      .limit(1);

    if (!creator) {
      console.log(`Skipping kit "${kitData.title}" — user @${kitData.handle} not found`);
      skipped++;
      continue;
    }

    // Check if kit already seeded (idempotent by title + creatorId)
    const existing = await db
      .select({ id: kits.id })
      .from(kits)
      .where(eq(kits.title, kitData.title))
      .limit(1);

    if (existing.length > 0) {
      skipped++;
      continue;
    }

    // Create the kit
    const [kit] = await db.insert(kits).values({
      title: kitData.title,
      description: kitData.description,
      category: kitData.category,
      creatorId: creator.id,
      tags: kitData.tags,
    }).returning();

    // Create the products
    for (let i = 0; i < kitData.products.length; i++) {
      const p = kitData.products[i];
      await db.insert(kitProducts).values({
        kitId: kit.id,
        name: p.name,
        brand: p.brand,
        description: p.description,
        image: p.image,
        productLink: p.productLink,
        asin: p.asin,
        price: p.price,
        rekoReward: p.rekoReward,
        displayOrder: i,
      });
    }

    console.log(`✓ Created kit: "${kitData.title}" by @${kitData.handle}`);
    created++;
  }

  return { created, skipped };
}

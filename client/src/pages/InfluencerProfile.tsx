import { useState, useEffect } from "react";
import { useRoute, useLocation } from "wouter";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { motion, AnimatePresence } from "framer-motion";
import { Navbar } from "@/components/Navbar";
import { BottomNav } from "@/components/BottomNav";
import { Avatar, AvatarImage, AvatarFallback } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { useToast } from "@/hooks/use-toast";
import {
  ArrowLeft, Sparkles, HelpCircle, ChefHat, Package, Users, Trophy,
  Zap, MessageCircle, Loader2, Star, ShoppingBag, CheckCircle2,
  Clock, Share2, UserPlus, UserCheck, TrendingUp, Flame,
} from "lucide-react";
import { battles } from "@/data/battles";

// ── Types ────────────────────────────────────────────────────────────────────

interface VirtualInfluencer {
  id: string;
  name: string;
  handle: string;
  avatar: string | null;
  bio: string;
  type: "food_expert" | "product_curator" | "community_host";
  expertise: string[];
  totalConversations: number;
}

// ── Static helpers ────────────────────────────────────────────────────────────

const typeIcons: Record<string, typeof ChefHat> = {
  food_expert: ChefHat,
  product_curator: Package,
  community_host: Users,
};
const typeLabels: Record<string, string> = {
  food_expert: "Food Expert",
  product_curator: "Product Curator",
  community_host: "Community Host",
};
const typeColors: Record<string, string> = {
  food_expert: "bg-orange-500",
  product_curator: "bg-purple-500",
  community_host: "bg-blue-500",
};
const typeGradients: Record<string, string> = {
  food_expert: "from-orange-900/80 via-orange-700/60 to-amber-500/40",
  product_curator: "from-purple-900/80 via-purple-700/60 to-violet-400/40",
  community_host: "from-blue-900/80 via-blue-700/60 to-cyan-400/40",
};
const coverImages: Record<string, string> = {
  food_expert: "https://images.unsplash.com/photo-1504674900247-0877df9cc836?w=900&q=75",
  product_curator: "https://images.unsplash.com/photo-1556742049-0cfed4f6a45d?w=900&q=75",
  community_host: "https://images.unsplash.com/photo-1529156069898-49953e39b3ac?w=900&q=75",
};

// ── Deterministic hash ────────────────────────────────────────────────────────

function hashStr(s: string) {
  return s.split("").reduce((a, c) => (a * 31 + c.charCodeAt(0)) >>> 0, 7);
}

// ── Mock stats ────────────────────────────────────────────────────────────────

function mockStats(handle: string) {
  const n = hashStr(handle);
  return {
    tribeMembers: 900 + (n % 13100),
    rekoDistributed: 8000 + (n % 110000),
    kitsPublished: 3 + (n % 12),
    winRate: 54 + (n % 28),
    totalChats: 200 + (n % 4800),
  };
}

// ── Drop schedule (matches Chat.tsx logic) ────────────────────────────────────

const DROP_TITLES = [
  "Winter Streetwear Kit", "Best NYC Eats — Rank Battle", "Morning Glow Routine Drop",
  "Most Hyped Sneakers 2025", "Budget Tech Picks", "Travel Gems: Asia Edition", "Weekly Tribe Challenge",
];
const DROP_TYPES = ["Kit Drop", "Rank Battle", "Q&A Session"] as const;

function getNextDrop(handle: string) {
  const n = hashStr(handle);
  return {
    title: DROP_TITLES[n % DROP_TITLES.length],
    type: DROP_TYPES[n % DROP_TYPES.length],
    dropAt: Date.now() + ((n % 7) + 1) * 3_600_000,
  };
}

function formatCountdown(ms: number) {
  if (ms <= 0) return "LIVE NOW";
  const h = Math.floor(ms / 3_600_000);
  const m = Math.floor((ms % 3_600_000) / 60_000);
  const s = Math.floor((ms % 60_000) / 1_000);
  if (h > 0) return `${h}h ${m}m`;
  if (m > 0) return `${m}m ${s}s`;
  return `${s}s`;
}

// ── Unique tribe leaderboard per influencer ───────────────────────────────────

const FAN_POOL = [
  { name: "Jordan K.",  handle: "@jkwrites",  avatar: "https://i.pravatar.cc/100?img=4",  score: 4820 },
  { name: "Maya T.",    handle: "@mayat",      avatar: "https://i.pravatar.cc/100?img=10", score: 3610 },
  { name: "Chris B.",   handle: "@chrisb",     avatar: "https://i.pravatar.cc/100?img=18", score: 2990 },
  { name: "Anya R.",    handle: "@anyar",      avatar: "https://i.pravatar.cc/100?img=21", score: 2150 },
  { name: "Sam L.",     handle: "@saml",       avatar: "https://i.pravatar.cc/100?img=24", score: 1840 },
  { name: "Derek W.",   handle: "@derekw",     avatar: "https://i.pravatar.cc/100?img=28", score: 5200 },
  { name: "Priya M.",   handle: "@priyam",     avatar: "https://i.pravatar.cc/100?img=46", score: 4100 },
  { name: "Alex S.",    handle: "@alexs",      avatar: "https://i.pravatar.cc/100?img=49", score: 3370 },
  { name: "Liv C.",     handle: "@livc",       avatar: "https://i.pravatar.cc/100?img=67", score: 2880 },
  { name: "Marcus D.",  handle: "@marcusd",    avatar: "https://i.pravatar.cc/100?img=68", score: 2020 },
  { name: "Keisha L.",  handle: "@keishal",    avatar: "https://i.pravatar.cc/100?img=70", score: 6100 },
  { name: "Ryan P.",    handle: "@ryanp",      avatar: "https://i.pravatar.cc/100?img=9",  score: 4440 },
  { name: "Zoe H.",     handle: "@zoeh",       avatar: "https://i.pravatar.cc/100?img=12", score: 3800 },
  { name: "Nate G.",    handle: "@nateg",      avatar: "https://i.pravatar.cc/100?img=16", score: 2650 },
  { name: "Tara J.",    handle: "@taraj",      avatar: "https://i.pravatar.cc/100?img=22", score: 1990 },
  { name: "Luis V.",    handle: "@luisv",      avatar: "https://i.pravatar.cc/100?img=33", score: 5550 },
  { name: "Becca N.",   handle: "@beccan",     avatar: "https://i.pravatar.cc/100?img=25", score: 4210 },
  { name: "Tom H.",     handle: "@tomh",       avatar: "https://i.pravatar.cc/100?img=57", score: 3100 },
  { name: "Aisha F.",   handle: "@aishaf",     avatar: "https://i.pravatar.cc/100?img=48", score: 2440 },
  { name: "Devon C.",   handle: "@devonc",     avatar: "https://i.pravatar.cc/100?img=29", score: 1760 },
];

function getLeaderboard(handle: string) {
  const n = hashStr(handle);
  const shuffled = [...FAN_POOL].sort((a, b) => hashStr(handle + a.handle) - hashStr(handle + b.handle));
  const top5 = shuffled.slice(0, 5).sort((a, b) => {
    const sa = a.score + (hashStr(handle + a.handle) % 1200);
    const sb = b.score + (hashStr(handle + b.handle) % 1200);
    return sb - sa;
  });
  return top5.map((fan) => ({
    ...fan,
    score: fan.score + (hashStr(handle + fan.handle) % 1500),
  }));
}

// ── Kit data per handle / fallback by expertise ───────────────────────────────

interface KitItem { title: string; image: string; products: string[]; priceRange: string; saves: number; category: string }

const KITS_BY_HANDLE: Record<string, KitItem[]> = {
  miacoastal: [
    { title: "East Coast Seafood Essentials", image: "https://images.unsplash.com/photo-1565680018434-b513d5e5fd47?w=400&q=70", products: ["Lodge Cast Iron Skillet", "OXO Fish Spatula", "Taylor Thermometer", "Old Bay 6oz"], priceRange: "$12–$45", saves: 847, category: "Kitchen" },
    { title: "The Perfect Lobster Roll Kit", image: "https://images.unsplash.com/photo-1551183053-bf91798d9b34?w=400&q=70", products: ["New England Hot Dog Buns", "Duke's Mayo", "Old Bay", "Lemon Press"], priceRange: "$8–$22", saves: 613, category: "Food" },
    { title: "Coastal Kitchen Must-Haves", image: "https://images.unsplash.com/photo-1556909114-f6e7ad7d3136?w=400&q=70", products: ["Shun Chef's Knife", "OXO Cutting Board", "Lodge Dutch Oven", "Microplane Zester"], priceRange: "$28–$180", saves: 1024, category: "Kitchen" },
  ],
  marcofuego: [
    { title: "BBQ Pitmaster Starter Kit", image: "https://images.unsplash.com/photo-1544025162-d76694265947?w=400&q=70", products: ["Thermoworks Thermapen", "Traeger Drip Tray Liner", "Bear Paws Meat Claws", "Killer Hogs BBQ Rub"], priceRange: "$15–$110", saves: 1203, category: "Kitchen" },
    { title: "Marco's Hot Sauce Collection", image: "https://images.unsplash.com/photo-1574894709920-11b28e7367e3?w=400&q=70", products: ["Valentina Extra Hot", "Cholula Chipotle", "Tapatio 10oz", "El Yucateco XXX"], priceRange: "$4–$12", saves: 789, category: "Food" },
    { title: "Taco Night Perfection", image: "https://images.unsplash.com/photo-1565299585323-38d6b0865b47?w=400&q=70", products: ["Molcajete Mortar & Pestle", "Comal Griddle", "Masa Harina 4lb", "Tajín Clásico"], priceRange: "$10–$55", saves: 934, category: "Kitchen" },
  ],
  yukiumami: [
    { title: "Ramen At Home Essentials", image: "https://images.unsplash.com/photo-1569718212165-3a8278d5f624?w=400&q=70", products: ["Sun Noodle Fresh Ramen", "Nishiki Rice 15lb", "Kikkoman Soy Sauce", "Miso Master Organic"], priceRange: "$6–$30", saves: 1456, category: "Food" },
    { title: "Sushi Night Kit", image: "https://images.unsplash.com/photo-1617196034183-421b4040ed20?w=400&q=70", products: ["Bamboo Rolling Mat", "Seasoned Rice Vinegar", "Nori Sheets 50pk", "Wasabi Powder"], priceRange: "$8–$25", saves: 887, category: "Kitchen" },
    { title: "Izakaya Night Picks", image: "https://images.unsplash.com/photo-1547592180-85f173990554?w=400&q=70", products: ["Hakkaisan Nigori Sake", "Edamame (frozen)", "Chicken Karaage Mix", "Japanese Mayonnaise"], priceRange: "$5–$28", saves: 672, category: "Food" },
  ],
  sofiaharvest: [
    { title: "Farm-to-Table Kitchen Starters", image: "https://images.unsplash.com/photo-1490645935967-10de6ba17061?w=400&q=70", products: ["Lodge Enameled Dutch Oven", "OXO Salad Spinner", "Microplane Grater", "Beeswax Wraps 3pk"], priceRange: "$18–$120", saves: 1102, category: "Kitchen" },
    { title: "Sofia's Farmers Market Haul", image: "https://images.unsplash.com/photo-1488459716781-31db52582fe9?w=400&q=70", products: ["Heirloom Tomato Seeds", "Organic Olive Oil", "Fleur de Sel Salt", "Lemon Herb Infuser"], priceRange: "$10–$35", saves: 756, category: "Food" },
    { title: "Plant-Based Pantry Essentials", image: "https://images.unsplash.com/photo-1512621776951-a57141f2eefd?w=400&q=70", products: ["Nutritional Yeast 16oz", "Medjool Dates 2lb", "Cashew Butter", "Bob's Red Mill Chickpea Flour"], priceRange: "$5–$22", saves: 921, category: "Food" },
  ],
  rexdrop: [
    { title: "Rex's Winter Fits 2025", image: "https://images.unsplash.com/photo-1542291026-7eec264c27ff?w=400&q=70", products: ["Nike Tech Fleece Hoodie", "Jordan 1 Mid SE", "New Era 9FIFTY Cap", "Carhartt WIP Beanie"], priceRange: "$35–$175", saves: 2341, category: "Fashion" },
    { title: "Sneaker Care Essentials", image: "https://images.unsplash.com/photo-1520316587275-5e4f06f355e4?w=400&q=70", products: ["Crep Protect Spray", "Jason Markk Wipes", "Shoe Trees Cedar 3pk", "SNEAKERSAFE Sneaker Bags"], priceRange: "$8–$30", saves: 1567, category: "Fashion" },
    { title: "Budget Drip Under $200", image: "https://images.unsplash.com/photo-1523275335684-37898b6baf30?w=400&q=70", products: ["New Balance 574 Core", "Champion Reverse Weave Hoodie", "Dickies Carpenter Pant", "Vans Old Skool"], priceRange: "$30–$90", saves: 1893, category: "Fashion" },
  ],
  zaraluxe: [
    { title: "Zara's AM Skincare Routine", image: "https://images.unsplash.com/photo-1556228720-195a672e8a03?w=400&q=70", products: ["CeraVe Hydrating Cleanser", "The Ordinary Niacinamide", "Paula's Choice BHA", "Neutrogena SPF 50+"], priceRange: "$8–$30", saves: 3102, category: "Beauty" },
    { title: "Glow-Up Night Ritual", image: "https://images.unsplash.com/photo-1570194065650-d99fb4bedf0a?w=400&q=70", products: ["La Roche-Posay Toleriane", "Peach & Lily Glass Skin Serum", "Aquaphor Lip Repair", "Silk Pillowcase Queen"], priceRange: "$12–$55", saves: 2678, category: "Beauty" },
    { title: "Clean Beauty Starter Kit", image: "https://images.unsplash.com/photo-1522335789203-aabd1fc54bc9?w=400&q=70", products: ["ILIA Super Serum Skin Tint", "RMS Beauty Lip2Cheek", "Bite Beauty Agave Lip Mask", "Beautycounter Countertime Eye"], priceRange: "$22–$72", saves: 1455, category: "Beauty" },
  ],
  goathost: [
    { title: "New User REKO Starter Kit", image: "https://images.unsplash.com/photo-1551650975-87deedd944c3?w=400&q=70", products: ["Goatlist Premium Merch Tee", "REKO Token Rewards Guide", "GoatKit Creator Template", "Tribe Building Playbook"], priceRange: "FREE–$40", saves: 4201, category: "Community" },
    { title: "Content Creator Essentials", image: "https://images.unsplash.com/photo-1611532736597-de2d4265fba3?w=400&q=70", products: ["Ring Light 10in", "Blue Yeti Microphone", "Rode Wireless GO II", "Elgato Key Light Air"], priceRange: "$45–$250", saves: 2987, category: "Tech" },
    { title: "Work From Anywhere Setup", image: "https://images.unsplash.com/photo-1593642632559-0c6d3fc62b89?w=400&q=70", products: ["Anker PowerCore 26800", "Roost Laptop Stand", "MOFT Laptop Sleeve", "Logitech MX Anywhere 3"], priceRange: "$25–$90", saves: 1834, category: "Tech" },
  ],
};

function getKitsForInfluencer(inf: VirtualInfluencer): KitItem[] {
  if (KITS_BY_HANDLE[inf.handle]) return KITS_BY_HANDLE[inf.handle];
  // Fallback: generate from expertise
  const n = hashStr(inf.handle);
  const expertise = inf.expertise || [];
  return expertise.slice(0, 3).map((exp, i) => ({
    title: `${inf.name}'s ${exp} Picks`,
    image: `https://picsum.photos/seed/${inf.handle}${i}/400/280`,
    products: [`Top ${exp} Pick 1`, `Essential ${exp} Tool`, `${exp} Must-Have`, `${exp} Upgrade`],
    priceRange: `$${10 + (n % 20) * i}–$${60 + (n % 80) * (i + 1)}`,
    saves: 200 + (hashStr(inf.handle + exp) % 1800),
    category: exp.charAt(0).toUpperCase() + exp.slice(1),
  }));
}

// ── Pick battles relevant to this influencer ──────────────────────────────────

function pickBattles(inf: VirtualInfluencer) {
  const exp = (inf.expertise || []).map((e) => e.toLowerCase());
  const typeCats: Record<string, string[]> = {
    food_expert: ["Food", "Kitchen"],
    product_curator: ["Fashion", "Beauty", "Tech", "Sports"],
    community_host: ["Music", "Sports", "Tech"],
  };
  const preferred = typeCats[inf.type] || [];
  const scored = battles
    .filter((b) => !b.location)
    .map((b) => ({
      b,
      score:
        (preferred.includes(b.category) ? 2 : 0) +
        (exp.some((e) => b.category.toLowerCase().includes(e) || b.title.toLowerCase().includes(e)) ? 3 : 0),
    }));
  const sorted = [...scored].sort((a, b) => b.score - a.score || hashStr(inf.handle + a.b.id) - hashStr(inf.handle + b.b.id));
  return sorted.slice(0, 3).map((s) => s.b);
}

const MEDALS = ["🥇", "🥈", "🥉", "", ""];
const MEDAL_COLORS = ["text-amber-400", "text-slate-400", "text-amber-700", "text-muted-foreground", "text-muted-foreground"];

// ── Component ─────────────────────────────────────────────────────────────────

export default function InfluencerProfile() {
  const [, params] = useRoute("/creator/:handle");
  const [, setLocation] = useLocation();
  const handle = params?.handle || "";
  const queryClient = useQueryClient();
  const { toast } = useToast();

  const [askOpen, setAskOpen] = useState(false);
  const [askQuestion, setAskQuestion] = useState("");
  const [askSubmitting, setAskSubmitting] = useState(false);
  const [selectedTabIdx, setSelectedTabIdx] = useState(0);
  const [following, setFollowing] = useState(() => {
    try { return localStorage.getItem(`following:${handle}`) === "1"; } catch { return false; }
  });
  const [now, setNow] = useState(Date.now());

  useEffect(() => {
    const t = setInterval(() => setNow(Date.now()), 1000);
    return () => clearInterval(t);
  }, []);

  const { data: currentUser } = useQuery<{ id: string; name: string; handle: string }>({
    queryKey: ["/api/users/me"],
  });

  const { data: influencer, isLoading } = useQuery<VirtualInfluencer>({
    queryKey: [`/api/influencers/handle/${handle}`],
    queryFn: () => fetch(`/api/influencers/handle/${handle}`).then((r) => r.json()),
    enabled: !!handle,
  });

  const startChatMutation = useMutation({
    mutationFn: async (question?: string) => {
      const res = await fetch("/api/conversations", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ userId: currentUser?.id, influencerId: influencer?.id }),
      });
      const data = await res.json();
      if (question) {
        await fetch(`/api/conversations/${data.conversation.id}/messages`, {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ userId: currentUser?.id, content: question }),
        });
      }
      return data;
    },
    onSuccess: (data) => {
      queryClient.invalidateQueries({ queryKey: ["/api/conversations"] });
      setAskOpen(false);
      setAskQuestion("");
      setAskSubmitting(false);
      setLocation(`/chat/${data.conversation.id}`);
    },
  });

  const handleFollow = () => {
    const next = !following;
    setFollowing(next);
    try { localStorage.setItem(`following:${handle}`, next ? "1" : "0"); } catch {}
    if (next) {
      toast({ title: "+5 REKO earned!", description: `You're now following ${influencer?.name}` });
    }
  };

  const handleShare = async () => {
    const url = window.location.href;
    if (navigator.share) {
      await navigator.share({ title: influencer?.name, url });
    } else {
      await navigator.clipboard.writeText(url);
      toast({ title: "Link copied!", description: "Share the profile with your friends" });
    }
  };

  if (isLoading) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center">
        <Loader2 className="w-8 h-8 animate-spin text-primary" />
      </div>
    );
  }

  if (!influencer) {
    return (
      <div className="min-h-screen bg-background flex flex-col items-center justify-center gap-4">
        <p className="text-muted-foreground">Creator not found.</p>
        <Button variant="outline" onClick={() => setLocation("/chat")}>Back to AI Chat</Button>
      </div>
    );
  }

  const TypeIcon = typeIcons[influencer.type] || Users;
  const stats = mockStats(influencer.handle);
  const drop = getNextDrop(influencer.handle);
  const dropMs = drop.dropAt - now;
  const isLive = dropMs <= 0;
  const leaderboard = getLeaderboard(influencer.handle);
  const kits = getKitsForInfluencer(influencer);
  const featuredBattles = pickBattles(influencer);
  const coverImg = coverImages[influencer.type];

  return (
    <div className="min-h-screen bg-background pb-32 md:pb-8">
      <Navbar />

      {/* ── Cover + Hero ── */}
      <div className="relative overflow-hidden" style={{ height: 280 }}>
        {/* Cover image */}
        <img
          src={coverImg}
          alt=""
          className="absolute inset-0 w-full h-full object-cover"
        />
        {/* Gradient overlay */}
        <div className={`absolute inset-0 bg-gradient-to-b ${typeGradients[influencer.type]}`} />
        <div className="absolute inset-0 bg-gradient-to-b from-black/20 via-transparent to-black/70" />

        {/* Back button */}
        <div className="absolute top-4 left-4">
          <Button
            variant="ghost"
            size="sm"
            onClick={() => setLocation("/chat")}
            className="text-white/90 hover:text-white hover:bg-white/15 gap-1.5 backdrop-blur-sm bg-black/20 rounded-full px-3"
            data-testid="influencer-back"
          >
            <ArrowLeft className="w-4 h-4" /> All Creators
          </Button>
        </div>

        {/* Share button */}
        <div className="absolute top-4 right-4">
          <Button
            variant="ghost"
            size="icon"
            onClick={handleShare}
            className="text-white/90 hover:text-white hover:bg-white/15 backdrop-blur-sm bg-black/20 rounded-full w-9 h-9"
            data-testid="button-share-profile"
          >
            <Share2 className="w-4 h-4" />
          </Button>
        </div>

        {/* Identity — bottom of cover */}
        <div className="absolute bottom-4 left-4 right-4 flex items-end gap-4">
          <div className="relative flex-shrink-0">
            <Avatar className="w-20 h-20 ring-4 ring-white/40 shadow-2xl">
              <AvatarImage src={influencer.avatar || undefined} />
              <AvatarFallback className="text-2xl bg-white/20 text-white">{influencer.name[0]}</AvatarFallback>
            </Avatar>
            <div className={`absolute -bottom-1 -right-1 w-7 h-7 rounded-full ${typeColors[influencer.type]} flex items-center justify-center ring-2 ring-white shadow`}>
              <TypeIcon className="w-3.5 h-3.5 text-white" />
            </div>
          </div>
          <div className="flex-1 min-w-0 pb-0.5">
            <div className="flex items-center gap-2 flex-wrap">
              <h1 className="font-heading font-black text-xl text-white leading-tight">{influencer.name}</h1>
              <span className="inline-flex items-center gap-1 text-[10px] bg-white/20 backdrop-blur text-white px-2 py-0.5 rounded-full font-semibold">
                <CheckCircle2 className="w-3 h-3" /> AI Verified
              </span>
            </div>
            <p className="text-white/75 text-sm">@{influencer.handle}</p>
            <Badge className={`mt-1 text-[10px] ${typeColors[influencer.type]} text-white border-0`}>
              {typeLabels[influencer.type]}
            </Badge>
          </div>
        </div>
      </div>

      {/* ── Main content ── */}
      <div className="container mx-auto px-4 max-w-2xl pt-4 space-y-4">

        {/* ── Follow row ── */}
        <div className="flex items-center gap-3">
          <Button
            onClick={handleFollow}
            variant={following ? "outline" : "default"}
            size="sm"
            className={`gap-2 flex-1 ${following ? "border-primary text-primary" : ""}`}
            data-testid="button-follow"
          >
            {following ? (
              <><UserCheck className="w-4 h-4" /> Following</>
            ) : (
              <><UserPlus className="w-4 h-4" /> Follow · +5 REKO</>
            )}
          </Button>
          <Button
            onClick={() => startChatMutation.mutate(undefined)}
            disabled={startChatMutation.isPending && !askOpen}
            size="sm"
            className="gap-2 flex-1 bg-primary text-white"
            data-testid="button-inf-chat-top"
          >
            {startChatMutation.isPending && !askOpen ? <Loader2 className="w-4 h-4 animate-spin" /> : <><Sparkles className="w-4 h-4" /> Chat</>}
          </Button>
          <Button
            onClick={() => setAskOpen(true)}
            variant="outline"
            size="sm"
            className="gap-2"
            data-testid="button-inf-ask-top"
          >
            <HelpCircle className="w-4 h-4" /> Ask
          </Button>
        </div>

        {/* ── Bio & tags ── */}
        <div className="bg-card rounded-2xl border border-border p-4 space-y-3">
          <p className="text-sm leading-relaxed">{influencer.bio}</p>
          <div className="flex flex-wrap gap-1.5">
            {(influencer.expertise || []).map((exp) => (
              <Badge key={exp} variant="secondary" className="text-xs">{exp}</Badge>
            ))}
          </div>
        </div>

        {/* ── Stats strip ── */}
        <div className="grid grid-cols-4 gap-2">
          {[
            { label: "Tribe",      value: stats.tribeMembers >= 1000 ? `${(stats.tribeMembers / 1000).toFixed(1)}k` : `${stats.tribeMembers}`, icon: Users,        color: "text-blue-500" },
            { label: "Chats",      value: stats.totalChats >= 1000 ? `${(stats.totalChats / 1000).toFixed(1)}k` : `${stats.totalChats}`,         icon: MessageCircle, color: "text-purple-500" },
            { label: "REKO Out",   value: `${(stats.rekoDistributed / 1000).toFixed(0)}k`,                                                         icon: Zap,          color: "text-amber-500" },
            { label: "Rank Win%",  value: `${stats.winRate}%`,                                                                                      icon: TrendingUp,   color: "text-green-500" },
          ].map((s) => (
            <div key={s.label} className="bg-card rounded-xl border border-border p-2.5 text-center">
              <s.icon className={`w-4 h-4 ${s.color} mx-auto mb-1`} />
              <div className="font-bold text-sm">{s.value}</div>
              <div className="text-[10px] text-muted-foreground leading-tight">{s.label}</div>
            </div>
          ))}
        </div>

        {/* ── Upcoming Drop ── */}
        <motion.div
          initial={{ opacity: 0, y: 8 }}
          animate={{ opacity: 1, y: 0 }}
          className={`rounded-2xl border p-4 flex items-center gap-3 cursor-pointer ${
            isLive ? "bg-primary/10 border-primary/40" : "bg-card border-border"
          }`}
          onClick={() => startChatMutation.mutate(undefined)}
          data-testid="upcoming-drop"
        >
          <div className={`w-10 h-10 rounded-full flex items-center justify-center flex-shrink-0 ${isLive ? "bg-primary" : "bg-secondary"}`}>
            {isLive ? <Flame className="w-5 h-5 text-white" /> : <Clock className="w-5 h-5 text-muted-foreground" />}
          </div>
          <div className="flex-1 min-w-0">
            <p className="text-xs font-bold uppercase tracking-wider text-muted-foreground mb-0.5">
              {isLive ? "🔴 Live Now" : "Next Drop"}
            </p>
            <p className="text-sm font-semibold truncate">{drop.title}</p>
            <p className="text-xs text-muted-foreground">{drop.type}</p>
          </div>
          <div className={`text-sm font-bold font-mono tabular-nums flex-shrink-0 ${isLive ? "text-primary" : "text-muted-foreground"}`}>
            {formatCountdown(dropMs)}
          </div>
        </motion.div>

        {/* ── Tabs ── */}
        <div className="bg-card rounded-2xl border border-border overflow-hidden">
          <div className="flex border-b border-border">
            {[
              { label: "Kits", icon: ShoppingBag },
              { label: "GoatRanks", icon: Trophy },
              { label: "Tribe", icon: Users },
            ].map(({ label, icon: Icon }, i) => (
              <button
                key={label}
                onClick={() => setSelectedTabIdx(i)}
                className={`flex-1 py-3 text-sm font-semibold flex items-center justify-center gap-1.5 transition-colors ${
                  selectedTabIdx === i
                    ? "text-primary border-b-2 border-primary -mb-px bg-primary/5"
                    : "text-muted-foreground hover:text-foreground"
                }`}
                data-testid={`inf-tab-${label.toLowerCase()}`}
              >
                <Icon className="w-3.5 h-3.5" />
                {label}
              </button>
            ))}
          </div>

          <div className="p-4">
            {/* ── Kits Tab ── */}
            <AnimatePresence mode="wait">
              {selectedTabIdx === 0 && (
                <motion.div key="kits" initial={{ opacity: 0, y: 6 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }} className="space-y-3">
                  {kits.map((kit, i) => (
                    <motion.div
                      key={kit.title}
                      initial={{ opacity: 0, y: 8 }}
                      animate={{ opacity: 1, y: 0 }}
                      transition={{ delay: i * 0.06 }}
                      className="flex gap-3 rounded-xl overflow-hidden border border-border hover:border-primary/40 transition-colors cursor-pointer bg-secondary/20"
                      data-testid={`inf-kit-${i}`}
                    >
                      <img src={kit.image} alt="" className="w-20 h-20 object-cover flex-shrink-0" />
                      <div className="flex-1 min-w-0 py-2 pr-3">
                        <div className="flex items-start justify-between gap-1 mb-1">
                          <p className="text-sm font-semibold leading-snug line-clamp-1">{kit.title}</p>
                          <Badge variant="outline" className="text-[10px] flex-shrink-0 ml-1">{kit.category}</Badge>
                        </div>
                        <div className="space-y-0.5 mb-1.5">
                          {kit.products.slice(0, 2).map((p) => (
                            <p key={p} className="text-xs text-muted-foreground truncate">· {p}</p>
                          ))}
                          {kit.products.length > 2 && (
                            <p className="text-xs text-muted-foreground">+{kit.products.length - 2} more</p>
                          )}
                        </div>
                        <div className="flex items-center gap-2">
                          <span className="text-xs font-medium text-primary">{kit.priceRange}</span>
                          <span className="text-xs text-muted-foreground flex items-center gap-0.5 ml-auto">
                            <Star className="w-3 h-3 text-amber-400" />{kit.saves.toLocaleString()}
                          </span>
                        </div>
                      </div>
                    </motion.div>
                  ))}
                </motion.div>
              )}

              {/* ── GoatRanks Tab ── */}
              {selectedTabIdx === 1 && (
                <motion.div key="ranks" initial={{ opacity: 0, y: 6 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }} className="space-y-4">
                  {featuredBattles.map((battle, bi) => {
                    const total = battle.options.reduce((s, o) => s + o.votes, 0);
                    const sorted = [...battle.options].sort((a, b) => b.votes - a.votes);
                    return (
                      <motion.div
                        key={battle.id}
                        initial={{ opacity: 0, y: 8 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ delay: bi * 0.07 }}
                        className="rounded-xl border border-border p-4 bg-secondary/20"
                      >
                        <div className="flex items-start justify-between gap-2 mb-3">
                          <p className="text-sm font-bold leading-snug">{battle.title}</p>
                          <Badge variant="outline" className="text-[10px] flex-shrink-0">{battle.category}</Badge>
                        </div>
                        <div className="space-y-2">
                          {sorted.slice(0, 4).map((opt, rank) => {
                            const pct = total > 0 ? Math.round((opt.votes / total) * 100) : 0;
                            const isWinner = rank === 0;
                            return (
                              <div key={opt.id}>
                                <div className="flex items-center justify-between mb-1">
                                  <span className={`text-xs truncate ${isWinner ? "font-semibold text-foreground" : "text-muted-foreground"}`}>
                                    {isWinner && "🏆 "}{opt.name}
                                  </span>
                                  <span className={`text-xs font-mono font-bold tabular-nums ml-2 flex-shrink-0 ${isWinner ? "text-primary" : "text-muted-foreground"}`}>
                                    {pct}%
                                  </span>
                                </div>
                                <div className="h-1.5 bg-border rounded-full overflow-hidden">
                                  <motion.div
                                    className={`h-full rounded-full ${isWinner ? "bg-primary" : "bg-primary/40"}`}
                                    initial={{ width: 0 }}
                                    animate={{ width: `${pct}%` }}
                                    transition={{ duration: 0.7, delay: bi * 0.07 + rank * 0.05 }}
                                  />
                                </div>
                              </div>
                            );
                          })}
                        </div>
                        <p className="text-[10px] text-muted-foreground mt-3 flex items-center gap-1">
                          <Trophy className="w-3 h-3 text-amber-400" />
                          {total.toLocaleString()} votes · Hosted by {influencer.name}
                        </p>
                      </motion.div>
                    );
                  })}
                </motion.div>
              )}

              {/* ── Tribe Tab ── */}
              {selectedTabIdx === 2 && (
                <motion.div key="tribe" initial={{ opacity: 0, y: 6 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }} className="space-y-3">
                  <div className="flex items-center justify-between mb-2">
                    <div className="flex items-center gap-2">
                      <Trophy className="w-4 h-4 text-amber-400" />
                      <span className="text-sm font-bold">Top Tribe Members</span>
                    </div>
                    <Badge variant="outline" className="text-xs">{stats.tribeMembers.toLocaleString()} members</Badge>
                  </div>
                  {leaderboard.map((fan, rank) => (
                    <motion.div
                      key={fan.handle}
                      initial={{ opacity: 0, x: -8 }}
                      animate={{ opacity: 1, x: 0 }}
                      transition={{ delay: rank * 0.06 }}
                      className="flex items-center gap-3 p-3 rounded-xl bg-secondary/30 border border-border/50"
                    >
                      <span className={`text-base w-6 text-center flex-shrink-0 ${MEDAL_COLORS[rank]}`}>
                        {MEDALS[rank] || rank + 1}
                      </span>
                      <img src={fan.avatar} alt="" className="w-9 h-9 rounded-full flex-shrink-0 ring-1 ring-border" />
                      <div className="flex-1 min-w-0">
                        <p className="text-sm font-semibold truncate">{fan.name}</p>
                        <p className="text-xs text-muted-foreground">{fan.handle}</p>
                      </div>
                      <div className="text-right flex-shrink-0">
                        <p className="text-sm font-bold font-mono text-primary">{fan.score.toLocaleString()}</p>
                        <p className="text-[10px] text-muted-foreground">pts</p>
                      </div>
                    </motion.div>
                  ))}

                  {!following && (
                    <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 0.4 }}>
                      <Button
                        onClick={handleFollow}
                        className="w-full mt-1 gap-2 bg-primary text-white"
                        data-testid="button-join-tribe"
                      >
                        <UserPlus className="w-4 h-4" /> Join {influencer.name.split(" ")[0]}'s Tribe · +5 REKO
                      </Button>
                    </motion.div>
                  )}
                  {following && (
                    <p className="text-center text-xs text-primary font-semibold pt-1 flex items-center justify-center gap-1">
                      <UserCheck className="w-3.5 h-3.5" /> You're in the tribe
                    </p>
                  )}
                  <p className="text-[10px] text-muted-foreground text-center flex items-center justify-center gap-1 pt-1">
                    <Zap className="w-3 h-3 text-primary" /> Points from votes, purchases & co-signs
                  </p>
                </motion.div>
              )}
            </AnimatePresence>
          </div>
        </div>
      </div>

      <BottomNav />

      {/* ── Ask Bottom Sheet ── */}
      <AnimatePresence>
        {askOpen && (
          <>
            <motion.div
              key="ask-bg"
              initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
              className="fixed inset-0 z-50 bg-black/50 backdrop-blur-sm"
              onClick={() => { if (!askSubmitting) { setAskOpen(false); setAskQuestion(""); } }}
            />
            <motion.div
              key="ask-sheet"
              initial={{ opacity: 0, y: 60 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: 60 }}
              transition={{ type: "spring", stiffness: 380, damping: 38 }}
              className="fixed bottom-0 inset-x-0 z-50 bg-background rounded-t-2xl border-t border-border shadow-2xl"
              style={{ maxWidth: 640, margin: "0 auto" }}
            >
              <div className="flex justify-center pt-3 pb-1">
                <div className="w-10 h-1 rounded-full bg-border" />
              </div>
              <div className="px-5 pb-10 pt-3">
                <div className="flex items-center gap-3 mb-5">
                  <Avatar className="w-12 h-12">
                    <AvatarImage src={influencer.avatar || undefined} />
                    <AvatarFallback>{influencer.name[0]}</AvatarFallback>
                  </Avatar>
                  <div>
                    <h3 className="font-heading font-bold">Ask {influencer.name}</h3>
                    <p className="text-xs text-muted-foreground">AI-powered response · 24h Q&A window</p>
                  </div>
                </div>
                <textarea
                  autoFocus
                  value={askQuestion}
                  onChange={(e) => setAskQuestion(e.target.value.slice(0, 280))}
                  placeholder={`What do you want to ask ${influencer.name}?`}
                  rows={3}
                  className="w-full text-sm rounded-xl border border-border bg-secondary/30 px-4 py-3 focus:outline-none focus:ring-2 focus:ring-primary resize-none placeholder:text-muted-foreground/50 mb-3"
                  data-testid="input-inf-ask-question"
                />
                <div className="flex items-center justify-between">
                  <span className={`text-xs tabular-nums ${askQuestion.length >= 260 ? "text-amber-500" : "text-muted-foreground"}`}>
                    {askQuestion.length}/280
                  </span>
                  <div className="flex gap-2">
                    <Button variant="ghost" size="sm" disabled={askSubmitting}
                      onClick={() => { setAskOpen(false); setAskQuestion(""); }}>
                      Cancel
                    </Button>
                    <Button
                      size="sm"
                      disabled={!askQuestion.trim() || askSubmitting}
                      onClick={() => { setAskSubmitting(true); startChatMutation.mutate(askQuestion); }}
                      className="gap-2 bg-primary text-white"
                      data-testid="button-inf-submit-ask"
                    >
                      {askSubmitting ? <Loader2 className="w-4 h-4 animate-spin" /> : <><HelpCircle className="w-4 h-4" /> Ask the GOAT</>}
                    </Button>
                  </div>
                </div>
              </div>
            </motion.div>
          </>
        )}
      </AnimatePresence>
    </div>
  );
}

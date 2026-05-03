import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { Navbar } from "@/components/Navbar";
import { BottomNav } from "@/components/BottomNav";
import { KitCard } from "@/components/KitCard";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Skeleton } from "@/components/ui/skeleton";
import {
  ShoppingBag, Search, Sparkles, TrendingUp, Zap,
  Package, Star, ChevronRight, Crown
} from "lucide-react";
import { motion } from "framer-motion";
import { Link } from "wouter";
import rekoIcon from "@assets/generated_images/token_icon_for_reko_currency.png";

const CATEGORIES = [
  { value: "all",           label: "All" },
  { value: "fitness",       label: "Fitness" },
  { value: "finance",       label: "Finance" },
  { value: "travel",        label: "Travel" },
  { value: "tech",          label: "Tech" },
  { value: "home",          label: "Home" },
  { value: "parenting",     label: "Parenting" },
  { value: "entertainment", label: "Entertainment" },
  { value: "sustainability","label": "Eco" },
  { value: "gaming",        label: "Gaming" },
  { value: "business",      label: "Business" },
  { value: "pets",          label: "Pets" },
  { value: "wellness",      label: "Wellness" },
  { value: "food",          label: "Food" },
];

function KitCardSkeleton() {
  return (
    <div className="rounded-xl border border-border overflow-hidden">
      <Skeleton className="aspect-[4/3] w-full" />
      <div className="p-4 space-y-2">
        <Skeleton className="h-5 w-3/4" />
        <Skeleton className="h-3 w-full" />
        <Skeleton className="h-3 w-2/3" />
        <div className="flex justify-between pt-2">
          <Skeleton className="h-6 w-20 rounded-full" />
          <Skeleton className="h-6 w-16" />
        </div>
      </div>
    </div>
  );
}

export default function KitsPage() {
  const [search, setSearch] = useState("");
  const [category, setCategory] = useState("all");

  const { data: kits = [], isLoading } = useQuery<any[]>({
    queryKey: ["/api/kits", { limit: 100 }],
    queryFn: () => fetch("/api/kits?limit=100").then(r => r.json()),
  });

  const filtered = kits.filter(k => {
    const matchCat = category === "all" || k.category?.toLowerCase() === category;
    const q = search.toLowerCase();
    const matchSearch = !q || k.title?.toLowerCase().includes(q) ||
      k.description?.toLowerCase().includes(q) ||
      k.creator?.name?.toLowerCase().includes(q) ||
      (k.tags || []).some((t: string) => t.toLowerCase().includes(q));
    return matchCat && matchSearch;
  });

  // Top creators: unique creators sorted by number of kits
  const creatorMap = new Map<string, any>();
  kits.forEach(k => {
    if (!k.creator) return;
    const existing = creatorMap.get(k.creator.id);
    creatorMap.set(k.creator.id, {
      ...k.creator,
      kitCount: (existing?.kitCount || 0) + 1,
      totalLikes: (existing?.totalLikes || 0) + (k.likes || 0),
    });
  });
  const topCreators = Array.from(creatorMap.values())
    .sort((a, b) => b.kitCount - a.kitCount)
    .slice(0, 6);

  return (
    <div className="min-h-screen bg-background pb-20 md:pb-0">
      <Navbar />

      {/* Hero */}
      <div className="bg-gradient-to-br from-primary/10 via-background to-blue-500/5 border-b border-border">
        <div className="container mx-auto px-4 py-10">
          <div className="max-w-2xl">
            <div className="flex items-center gap-2 mb-3">
              <span className="flex items-center gap-1.5 bg-primary/10 text-primary text-xs font-bold px-3 py-1 rounded-full">
                <ShoppingBag className="w-3.5 h-3.5" /> GoatKits
              </span>
              <span className="flex items-center gap-1.5 bg-green-100 dark:bg-green-900/20 text-green-700 dark:text-green-400 text-xs font-bold px-3 py-1 rounded-full">
                <Zap className="w-3 h-3" /> Earn 2x REKO on purchases
              </span>
            </div>
            <h1 className="text-3xl sm:text-4xl font-heading font-bold mb-2 leading-tight">
              Curated collections by real creators
            </h1>
            <p className="text-muted-foreground text-base mb-6">
              Browse themed product bundles. Buy a full kit, earn 2× REKO, and support your favorite creators — they keep 100% affiliate revenue.
            </p>
            <div className="flex items-center gap-3 text-sm">
              <div className="flex items-center gap-1.5 font-medium">
                <Package className="w-4 h-4 text-primary" />
                <span><strong>{kits.length}</strong> Kits</span>
              </div>
              <div className="w-px h-4 bg-border" />
              <div className="flex items-center gap-1.5 font-medium">
                <Star className="w-4 h-4 text-yellow-500" />
                <span><strong>{topCreators.length}</strong> Creators</span>
              </div>
              <div className="w-px h-4 bg-border" />
              <div className="flex items-center gap-1.5 font-medium">
                <img src={rekoIcon} className="w-4 h-4" />
                <span>2× REKO on full kit</span>
              </div>
            </div>
          </div>
        </div>
      </div>

      <div className="container mx-auto px-4 py-8">
        <div className="flex flex-col lg:flex-row gap-8">

          {/* Main content */}
          <div className="flex-1 min-w-0">
            {/* Search + Category filters */}
            <div className="space-y-3 mb-6">
              <div className="relative">
                <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
                <Input
                  placeholder="Search kits, creators, products…"
                  className="pl-9"
                  value={search}
                  onChange={e => setSearch(e.target.value)}
                  data-testid="input-kit-search"
                />
              </div>
              <div className="flex gap-2 flex-wrap">
                {CATEGORIES.map(cat => (
                  <button
                    key={cat.value}
                    onClick={() => setCategory(cat.value)}
                    data-testid={`category-filter-${cat.value}`}
                    className={`text-xs px-3 py-1.5 rounded-full border-2 font-medium transition-all ${
                      category === cat.value
                        ? "border-primary bg-primary text-white"
                        : "border-border text-muted-foreground hover:border-primary/40 hover:text-foreground"
                    }`}
                  >
                    {cat.label}
                  </button>
                ))}
              </div>
            </div>

            {/* Results header */}
            <div className="flex items-center justify-between mb-4">
              <p className="text-sm text-muted-foreground">
                {isLoading ? "Loading…" : `${filtered.length} kit${filtered.length !== 1 ? "s" : ""}`}
                {search && ` for "${search}"`}
              </p>
              <div className="flex items-center gap-1.5 text-xs text-muted-foreground">
                <TrendingUp className="w-3.5 h-3.5" /> Trending first
              </div>
            </div>

            {/* Kits grid */}
            {isLoading ? (
              <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-5">
                {Array.from({ length: 6 }).map((_, i) => <KitCardSkeleton key={i} />)}
              </div>
            ) : filtered.length > 0 ? (
              <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-5">
                {filtered.map((kit, i) => (
                  <motion.div
                    key={kit.id}
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: i * 0.04 }}
                  >
                    <KitCard kit={kit} />
                  </motion.div>
                ))}
              </div>
            ) : (
              <div className="text-center py-20">
                <Package className="w-16 h-16 mx-auto text-muted-foreground/30 mb-4" />
                <h3 className="font-bold text-lg mb-1">No kits found</h3>
                <p className="text-muted-foreground text-sm mb-4">Try a different search or category</p>
                <Button variant="outline" onClick={() => { setSearch(""); setCategory("all"); }}>
                  Clear filters
                </Button>
              </div>
            )}
          </div>

          {/* Sidebar */}
          <div className="lg:w-72 space-y-6 flex-shrink-0">
            {/* Creator spotlight */}
            {topCreators.length > 0 && (
              <div className="bg-secondary/30 rounded-2xl p-5 border border-border">
                <h3 className="font-heading font-bold flex items-center gap-2 mb-4">
                  <Crown className="w-4 h-4 text-yellow-500" /> Top Creators
                </h3>
                <div className="space-y-3">
                  {topCreators.map((creator, i) => (
                    <div key={creator.id} className="flex items-center gap-3">
                      <span className="text-xs font-bold text-muted-foreground w-4">{i + 1}</span>
                      <Link
                        href={`/profile/${(creator.handle || creator.name || "creator").replace("@", "")}`}
                        className="flex items-center gap-3 flex-1 min-w-0 group hover:opacity-90 transition-opacity"
                        data-testid={`link-top-creator-${creator.id}`}
                      >
                        <Avatar className="h-8 w-8 ring-2 ring-transparent group-hover:ring-primary/40 transition-all flex-shrink-0">
                          <AvatarImage src={creator.avatar || undefined} />
                          <AvatarFallback className="text-xs font-bold">{creator.name?.[0]}</AvatarFallback>
                        </Avatar>
                        <div className="flex-1 min-w-0">
                          <p className="text-sm font-semibold truncate group-hover:text-primary transition-colors">{creator.name}</p>
                          <p className="text-xs text-muted-foreground">
                            {creator.kitCount} kit{creator.kitCount !== 1 ? "s" : ""} · {creator.totalLikes} likes
                          </p>
                        </div>
                      </Link>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* How it works */}
            <div className="rounded-2xl p-5 border border-border bg-gradient-to-br from-primary/5 to-background">
              <h3 className="font-heading font-bold flex items-center gap-2 mb-3">
                <Sparkles className="w-4 h-4 text-primary" /> How GoatKits Work
              </h3>
              <ol className="space-y-2.5 text-sm text-muted-foreground">
                <li className="flex gap-2">
                  <span className="w-5 h-5 rounded-full bg-primary/20 text-primary text-xs font-bold flex items-center justify-center flex-shrink-0 mt-0.5">1</span>
                  Creators curate themed bundles of Amazon products
                </li>
                <li className="flex gap-2">
                  <span className="w-5 h-5 rounded-full bg-primary/20 text-primary text-xs font-bold flex items-center justify-center flex-shrink-0 mt-0.5">2</span>
                  You browse and buy items or the full kit
                </li>
                <li className="flex gap-2">
                  <span className="w-5 h-5 rounded-full bg-primary/20 text-primary text-xs font-bold flex items-center justify-center flex-shrink-0 mt-0.5">3</span>
                  Amazon FBA handles fulfillment &amp; delivery
                </li>
                <li className="flex gap-2">
                  <span className="w-5 h-5 rounded-full bg-primary/20 text-primary text-xs font-bold flex items-center justify-center flex-shrink-0 mt-0.5">4</span>
                  You earn <strong>2× REKO</strong> on full kit purchase
                </li>
                <li className="flex gap-2">
                  <span className="w-5 h-5 rounded-full bg-primary/20 text-primary text-xs font-bold flex items-center justify-center flex-shrink-0 mt-0.5">5</span>
                  Creator earns <strong>100% affiliate fee</strong>
                </li>
              </ol>
            </div>

            {/* CTA */}
            <div className="rounded-2xl p-5 bg-foreground text-background">
              <p className="font-bold mb-1">Become a Kit Creator</p>
              <p className="text-sm opacity-70 mb-3">Curate your first GoatKit and start earning affiliate revenue.</p>
              <Link href="/create">
                <Button className="w-full bg-primary hover:bg-primary/90 text-white gap-2">
                  <ShoppingBag className="w-4 h-4" /> Create a Kit
                </Button>
              </Link>
            </div>
          </div>
        </div>
      </div>

      <BottomNav />
    </div>
  );
}

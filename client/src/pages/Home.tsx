import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Link } from "wouter";
import { useKits, useFeed } from "@/lib/hooks";
import { KitCard } from "@/components/KitCard";
import { FeedCard } from "@/components/FeedCard";
import { GoatBattle } from "@/components/GoatBattle";
import { BottomNav } from "@/components/BottomNav";
import { Navbar } from "@/components/Navbar";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import {
  Sparkles,
  Swords,
  ShoppingBag,
  Utensils,
  MapPin,
  ArrowRight,
  Loader2,
  PlusCircle,
  TrendingUp,
  Flame,
  FileText,
  Play,
} from "lucide-react";
import goatLogo from "@assets/official_logo.png";
import rekoIcon from "@assets/generated_images/token_icon_for_reko_currency.png";
import { currentUser } from "@/lib/mockData";
import { CreateDialog } from "@/components/CreateDialog";
import { ThemeToggle } from "@/components/ThemeToggle";
import { SearchBar } from "@/components/SearchBar";

type Tab = "goatnow" | "kits" | "battles";

const tabs: { id: Tab; label: string; icon: typeof Sparkles; color: string; activeColor: string }[] = [
  { id: "goatnow", label: "GoatNow", icon: Sparkles, color: "text-blue-500", activeColor: "bg-blue-500" },
  { id: "kits", label: "GoatKits", icon: ShoppingBag, color: "text-primary", activeColor: "bg-primary" },
  { id: "battles", label: "Battles", icon: Swords, color: "text-red-500", activeColor: "bg-red-500" },
];

const battles = [
  {
    id: "battle-1", title: "Best Running Shoe?", category: "Sports",
    optionA: { id: "a1", name: "Nike Air Zoom", votes: 127 },
    optionB: { id: "b1", name: "Adidas Ultraboost", votes: 98 },
  },
  {
    id: "battle-2", title: "Best Coffee Maker?", category: "Kitchen",
    optionA: { id: "c1", name: "Breville Barista", votes: 89 },
    optionB: { id: "c2", name: "Nespresso Vertuo", votes: 112 },
  },
  {
    id: "battle-3", title: "Best Wireless Earbuds?", category: "Tech",
    optionA: { id: "e1", name: "AirPods Pro", votes: 203 },
    optionB: { id: "e2", name: "Sony WF-1000XM5", votes: 187 },
  },
  {
    id: "battle-4", title: "GOAT of NBA All Time?", category: "Sports",
    optionA: { id: "f1", name: "Michael Jordan", votes: 341 },
    optionB: { id: "f2", name: "LeBron James", votes: 298 },
  },
];

export default function Home() {
  const [activeTab, setActiveTab] = useState<Tab>("goatnow");
  const { data: kits, isLoading: kitsLoading } = useKits();
  const { data: feed, isLoading: feedLoading } = useFeed();

  return (
    <div className="min-h-screen bg-background pb-20 md:pb-0">
      {/* ── Instagram-style compact top header ── */}
      <header className="sticky top-0 z-50 bg-background border-b border-border">
        {/* Row 1: Logo + actions */}
        <div className="flex items-center justify-between px-4 h-14">
          <Link href="/" className="flex items-center gap-2">
            <img src={goatLogo} alt="Goatlist" className="h-8 w-auto dark:invert" />
            <span className="font-heading font-black text-xl tracking-tighter hidden sm:block">Goatlist</span>
          </Link>

          <div className="flex items-center gap-1">
            <div className="hidden sm:flex items-center gap-1.5 bg-foreground text-background px-3 py-1.5 rounded-full text-xs font-mono font-bold">
              <img src={rekoIcon} alt="REKO" className="w-4 h-4" />
              {currentUser.rekoBalance}
            </div>
            <ThemeToggle />
            <Link href="/chat">
              <Button variant="ghost" size="icon" className="h-9 w-9" data-testid="nav-chat-header">
                <Sparkles className="w-5 h-5" />
              </Button>
            </Link>
            <CreateDialog />
          </div>
        </div>

        {/* Row 2: Tab switcher */}
        <div className="flex border-t border-border/50">
          {tabs.map((tab) => {
            const Icon = tab.icon;
            const isActive = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                onClick={() => setActiveTab(tab.id)}
                data-testid={`tab-${tab.id}`}
                className={`flex-1 flex items-center justify-center gap-2 py-3 text-sm font-semibold transition-all relative ${
                  isActive ? "text-foreground" : "text-muted-foreground hover:text-foreground"
                }`}
              >
                <Icon className={`w-4 h-4 ${isActive ? tab.color : ""}`} />
                <span className="hidden sm:inline">{tab.label}</span>
                <span className="sm:hidden">{tab.label.replace("Goat", "")}</span>
                {isActive && (
                  <motion.div
                    layoutId="activeTabIndicator"
                    className={`absolute bottom-0 left-0 right-0 h-0.5 ${tab.activeColor}`}
                    transition={{ type: "spring", stiffness: 500, damping: 40 }}
                  />
                )}
              </button>
            );
          })}
        </div>
      </header>

      {/* ── Tab Content ── */}
      <AnimatePresence mode="wait">
        <motion.main
          key={activeTab}
          initial={{ opacity: 0, y: 8 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: -8 }}
          transition={{ duration: 0.18 }}
        >

          {/* ═══ GoatNow Tab ═══ */}
          {activeTab === "goatnow" && (
            <div className="max-w-2xl mx-auto">
              {/* Stories-style horizontal row */}
              <div className="flex gap-3 px-4 py-4 overflow-x-auto scrollbar-hide border-b border-border/40">
                {/* I'm Hungry story bubble */}
                <Link href="/hungry" data-testid="story-hungry">
                  <div className="flex flex-col items-center gap-1.5 flex-shrink-0 group">
                    <div className="w-16 h-16 rounded-full bg-gradient-to-br from-primary via-orange-500 to-red-500 p-0.5 group-hover:scale-105 transition-transform">
                      <div className="w-full h-full rounded-full bg-background flex items-center justify-center">
                        <Utensils className="w-6 h-6 text-primary" />
                      </div>
                    </div>
                    <span className="text-[10px] text-muted-foreground font-medium w-16 text-center truncate">I'm Hungry</span>
                  </div>
                </Link>

                {/* Kit story bubbles */}
                {kitsLoading
                  ? Array.from({ length: 4 }).map((_, i) => (
                      <div key={i} className="flex flex-col items-center gap-1.5 flex-shrink-0">
                        <div className="w-16 h-16 rounded-full bg-secondary animate-pulse" />
                        <div className="w-12 h-2 bg-secondary rounded animate-pulse" />
                      </div>
                    ))
                  : kits?.map((kit: any) => (
                      <Link key={kit.id} href={`/kit/${kit.id}`} data-testid={`story-kit-${kit.id}`}>
                        <div className="flex flex-col items-center gap-1.5 flex-shrink-0 group">
                          <div className="w-16 h-16 rounded-full bg-gradient-to-br from-primary/40 to-blue-400/40 p-0.5 group-hover:scale-105 transition-transform">
                            <div className="w-full h-full rounded-full bg-secondary flex items-center justify-center overflow-hidden">
                              <span className="text-2xl">
                                {kit.category === "Golf" ? "⛳" : kit.category === "Kitchen" ? "🍳" : kit.category === "Tech" ? "💻" : "📦"}
                              </span>
                            </div>
                          </div>
                          <span className="text-[10px] text-muted-foreground font-medium w-16 text-center truncate">
                            @{kit.creator?.handle || "creator"}
                          </span>
                        </div>
                      </Link>
                    ))}
              </div>

              {/* Feed */}
              <div className="px-0 py-2">
                {feedLoading ? (
                  <div className="flex items-center justify-center py-16">
                    <Loader2 className="w-7 h-7 animate-spin text-primary" />
                  </div>
                ) : feed && feed.length > 0 ? (
                  <>
                    {feed.map((item: any) => (
                      <FeedCard key={item.id} item={item} />
                    ))}
                    <div className="text-center py-10 text-muted-foreground text-sm">
                      You're all caught up! <br />
                      <Button variant="link" className="text-primary text-sm">Refresh for more</Button>
                    </div>
                  </>
                ) : (
                  <div className="text-center py-20 text-muted-foreground">
                    <Sparkles className="w-10 h-10 mx-auto mb-3 text-blue-400" />
                    <p className="font-medium mb-1">Nothing here yet</p>
                    <p className="text-sm mb-4">Be the first to share with the community!</p>
                    <Button size="sm"><PlusCircle className="w-4 h-4 mr-2" /> Create a Post</Button>
                  </div>
                )}
              </div>
            </div>
          )}

          {/* ═══ GoatKits Tab ═══ */}
          {activeTab === "kits" && (
            <div className="max-w-5xl mx-auto px-4 py-4">
              {/* I'm Hungry banner — compact */}
              <Link href="/hungry" data-testid="link-hungry-kits">
                <motion.div
                  whileHover={{ scale: 1.01 }}
                  whileTap={{ scale: 0.99 }}
                  className="flex items-center justify-between rounded-2xl bg-gradient-to-r from-primary via-orange-500 to-red-500 px-5 py-3.5 mb-5 cursor-pointer"
                >
                  <div className="flex items-center gap-3">
                    <div className="w-10 h-10 rounded-full bg-white/20 flex items-center justify-center">
                      <Utensils className="w-5 h-5 text-white" />
                    </div>
                    <div>
                      <p className="font-bold text-white text-sm">I'm Hungry</p>
                      <p className="text-white/70 text-xs flex items-center gap-1">
                        <MapPin className="w-3 h-3" /> Find the best food near you
                      </p>
                    </div>
                  </div>
                  <ArrowRight className="w-5 h-5 text-white" />
                </motion.div>
              </Link>

              {/* Header */}
              <div className="flex items-center justify-between mb-5">
                <div>
                  <h2 className="text-2xl font-heading font-black flex items-center gap-2">
                    <ShoppingBag className="w-6 h-6 text-primary" /> Trending Kits
                  </h2>
                  <p className="text-sm text-muted-foreground mt-0.5">Curated collections from top creators</p>
                </div>
                <Badge variant="outline" className="gap-1">
                  <TrendingUp className="w-3 h-3" /> This Week
                </Badge>
              </div>

              {kitsLoading ? (
                <div className="flex items-center justify-center py-20">
                  <Loader2 className="w-7 h-7 animate-spin text-primary" />
                </div>
              ) : kits && kits.length > 0 ? (
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
                  {kits.map((kit: any) => (
                    <KitCard key={kit.id} kit={kit} />
                  ))}
                </div>
              ) : (
                <div className="text-center py-20 text-muted-foreground">
                  <ShoppingBag className="w-10 h-10 mx-auto mb-3 text-primary/40" />
                  <p className="font-medium mb-1">No kits yet</p>
                  <p className="text-sm mb-4">Create the first GoatKit!</p>
                  <Button size="sm"><PlusCircle className="w-4 h-4 mr-2" /> Create a Kit</Button>
                </div>
              )}
            </div>
          )}

          {/* ═══ GoatBattles Tab ═══ */}
          {activeTab === "battles" && (
            <div className="max-w-2xl mx-auto px-4 py-4">
              {/* Header */}
              <div className="text-center mb-6">
                <div className="inline-flex items-center gap-2 bg-gradient-to-r from-red-500 to-orange-500 text-white px-5 py-2 rounded-full font-bold text-sm mb-3">
                  <Swords className="w-4 h-4" /> GoatBattles
                </div>
                <h2 className="text-2xl font-heading font-black">Vote. Defend. Battle.</h2>
                <p className="text-muted-foreground text-sm mt-1">
                  Crowdsource the GOAT in any category — earn <span className="text-primary font-semibold">15 REKO</span> per vote
                </p>
              </div>

              {/* Category pills */}
              <div className="flex gap-2 overflow-x-auto scrollbar-hide mb-5 pb-1">
                {["All", "Sports", "Tech", "Kitchen", "Fashion", "Music"].map((cat) => (
                  <button
                    key={cat}
                    className="flex-shrink-0 px-4 py-1.5 rounded-full text-sm font-medium border border-border hover:border-primary hover:text-primary transition-colors first:bg-foreground first:text-background first:border-foreground"
                    data-testid={`battle-filter-${cat.toLowerCase()}`}
                  >
                    {cat}
                  </button>
                ))}
              </div>

              {/* Battle cards */}
              <div className="space-y-5">
                {battles.map((battle, i) => (
                  <motion.div
                    key={battle.id}
                    initial={{ opacity: 0, y: 15 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: i * 0.07 }}
                  >
                    <GoatBattle {...battle} />
                  </motion.div>
                ))}
              </div>

              <div className="text-center py-8">
                <Button variant="outline" size="sm" className="gap-2">
                  <Flame className="w-4 h-4 text-orange-500" /> Load More Battles
                </Button>
              </div>
            </div>
          )}

        </motion.main>
      </AnimatePresence>

      {/* Footer (desktop only) */}
      <footer className="bg-black text-white py-8 hidden md:block mt-16">
        <div className="container mx-auto px-4 flex flex-col md:flex-row justify-between items-center gap-4">
          <div className="font-heading font-bold text-xl tracking-tight">GOATLIST</div>
          <div className="flex items-center gap-5">
            <Link href="/whitepaper" className="flex items-center gap-1.5 text-sm text-gray-400 hover:text-white transition-colors">
              <FileText className="w-3.5 h-3.5" /> Whitepaper
            </Link>
            <Link href="/deck" className="flex items-center gap-1.5 text-sm text-gray-400 hover:text-white transition-colors">
              <Play className="w-3.5 h-3.5" /> Deck
            </Link>
          </div>
          <div className="text-xs text-gray-500">© 2025 Goatlist. All rights reserved.</div>
        </div>
      </footer>

      <BottomNav />
    </div>
  );
}

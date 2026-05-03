import { useState, useEffect } from "react";
import React from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Link } from "wouter";
import { useKits, usePersonalizedFeed } from "@/lib/hooks";
import { TrendingSection } from "@/components/TrendingSection";
import { KitCard } from "@/components/KitCard";
import { FeedCard } from "@/components/FeedCard";
import { GoatBattle } from "@/components/GoatBattle";
import { BottomNav } from "@/components/BottomNav";
import { Navbar } from "@/components/Navbar";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import {
  Sparkles,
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
  BarChart2,
  X,
  Globe,
  Navigation,
  ChevronDown,
  Check,
  Bell,
  Clock,
} from "lucide-react";
import { useStreak } from "@/lib/useStreak";
import { useDailyChallenge } from "@/lib/useDailyChallenge";
import { useActivityUnread } from "@/pages/ActivityFeed";
import { GoatRanksIcon } from "@/components/GoatRanksIcon";
import goatLogo from "@assets/official_logo.png";
import rekoIcon from "@assets/generated_images/token_icon_for_reko_currency.png";
import { currentUser } from "@/lib/mockData";
import { CreateDialog } from "@/components/CreateDialog";
import { ThemeToggle } from "@/components/ThemeToggle";
import { SearchBar } from "@/components/SearchBar";
import { battles, BATTLE_CATEGORIES, totalVotes, KNOWN_LOCATIONS } from "@/data/battles";
import { useUserLocation } from "@/lib/useUserLocation";
import { GoatNowContent } from "@/pages/GoatNow";
import { Tv } from "lucide-react";
import { useToast } from "@/hooks/use-toast";

type Tab = "feed" | "kits" | "battles" | "goatnow";

const tabs: { id: Tab; label: string; mobileLabel: string; icon: React.ComponentType<{ className?: string }>; color: string; activeColor: string }[] = [
  { id: "feed", label: "MyGoatlist", mobileLabel: "Feed", icon: Sparkles, color: "text-blue-500", activeColor: "bg-blue-500" },
  { id: "kits", label: "GoatKits", mobileLabel: "Kits", icon: ShoppingBag, color: "text-primary", activeColor: "bg-primary" },
  { id: "battles", label: "GoatRanks", mobileLabel: "Ranks", icon: GoatRanksIcon, color: "text-amber-500", activeColor: "bg-amber-500" },
  { id: "goatnow", label: "GoatNow", mobileLabel: "Now", icon: Tv, color: "text-purple-500", activeColor: "bg-purple-500" },
];


export default function Home() {
  const [activeTab, setActiveTab] = useState<Tab>("feed");
  const [battleCategory, setBattleCategory] = useState<string>("All");
  const [lprOpen, setLprOpen] = useState(false);
  const [lprLocationFilter, setLprLocationFilter] = useState(false);
  const [showLocationPicker, setShowLocationPicker] = useState(false);
  const [kitTimePeriod, setKitTimePeriod] = useState<"This Week" | "This Month" | "This Year" | "All Time">("This Week");
  const { location: userLocation, loading: locationLoading, error: locationError, requestLocation, setManualLocation } = useUserLocation();
  const { data: kits, isLoading: kitsLoading } = useKits();
  const { data: feed, isLoading: feedLoading } = usePersonalizedFeed(currentUser?.id);
  const { toast } = useToast();
  const streak = useStreak();
  const daily = useDailyChallenge();
  const activityUnread = useActivityUnread();

  function handleDailyVote() {
    daily.markVoted();
    const bonus = daily.isEarlyWindow ? 10 : 0;
    const base = 15;
    toast({
      title: `⚡ Daily Challenge voted!`,
      description: `+${base + bonus} REKO earned${bonus > 0 ? " (early voter bonus included)" : ""}. Come back tomorrow for a new challenge.`,
    });
  }

  const localBattles = userLocation ? battles.filter((b) => b.location?.slug === userLocation.slug) : [];

  const filteredBattles = (() => {
    let pool = battles;
    if (battleCategory !== "All") pool = pool.filter((b) => b.category === battleCategory);
    return pool.slice().sort((a, b) => totalVotes(b) - totalVotes(a));
  })();

  const filteredKits = (() => {
    if (!kits) return [];
    if (kitTimePeriod === "All Time") return kits;
    const now = new Date();
    const cutoff = new Date(now);
    if (kitTimePeriod === "This Week") cutoff.setDate(now.getDate() - 7);
    else if (kitTimePeriod === "This Month") cutoff.setMonth(now.getMonth() - 1);
    else if (kitTimePeriod === "This Year") cutoff.setFullYear(now.getFullYear() - 1);
    return kits.filter((k: any) => k.createdAt && new Date(k.createdAt) >= cutoff);
  })();

  const lprBattles = lprLocationFilter && userLocation
    ? localBattles.slice().sort((a, b) => totalVotes(b) - totalVotes(a))
    : filteredBattles;

  useEffect(() => {
    function handleKeyDown(e: KeyboardEvent) {
      if (e.metaKey || e.ctrlKey || e.altKey) return;
      const tag = document.activeElement?.tagName?.toLowerCase();
      const ce = (document.activeElement as HTMLElement)?.isContentEditable;
      if (tag === "input" || tag === "textarea" || tag === "select" || ce) return;

      if (e.key === "1") { setActiveTab("feed"); e.preventDefault(); }
      else if (e.key === "2") { setActiveTab("kits"); e.preventDefault(); }
      else if (e.key === "3") { setActiveTab("battles"); e.preventDefault(); }
      else if (e.key === "4") { setActiveTab("goatnow"); e.preventDefault(); }
      else if (e.key === "l" || e.key === "L") {
        if (activeTab === "battles") { setLprOpen((v) => !v); e.preventDefault(); }
        else { setActiveTab("battles"); setLprOpen(true); e.preventDefault(); }
      }
    }
    document.addEventListener("keydown", handleKeyDown);
    return () => document.removeEventListener("keydown", handleKeyDown);
  }, [activeTab]);

  return (
    <div className="min-h-screen bg-background pb-20 md:pb-0">
      {/* ── Instagram-style compact top header ── */}
      <header className="sticky top-0 z-50 bg-background border-b border-border">
        {/* Row 1: Logo | Create (center) | Actions */}
        <div className="relative flex items-center justify-between px-4 h-14">
          {/* Left: Logo */}
          <Link href="/" className="flex items-center gap-2">
            <img src={goatLogo} alt="Goatlist" className="h-8 w-auto dark:invert" />
            <span className="font-heading font-black text-xl tracking-tighter hidden sm:block">Goatlist</span>
          </Link>

          {/* Center: Create button (absolutely centered) */}
          <div className="absolute left-1/2 -translate-x-1/2">
            <CreateDialog />
          </div>

          {/* Right: REKO + actions */}
          <div className="flex items-center gap-1">
            {/* REKO balance */}
            <div className="hidden sm:flex items-center gap-1.5 bg-foreground text-background px-3 py-1.5 rounded-full text-xs font-mono font-bold">
              <img src={rekoIcon} alt="REKO" className="w-4 h-4" />
              {currentUser.rekoBalance}
            </div>

            {/* Streak flame */}
            {streak > 0 && (
              <div
                className="flex items-center gap-1 px-2 py-1 rounded-full bg-orange-500/10 border border-orange-500/20 cursor-default"
                title={`${streak}-day streak! Keep logging in daily.`}
                data-testid="streak-badge"
              >
                <Flame className="w-3.5 h-3.5 text-orange-500" />
                <span className="text-[11px] font-bold text-orange-500 tabular-nums">{streak}</span>
              </div>
            )}

            <ThemeToggle />

            {/* Activity bell */}
            <Link href="/activity">
              <Button variant="ghost" size="icon" className="h-9 w-9 relative" data-testid="nav-activity">
                <Bell className="w-5 h-5" />
                {activityUnread > 0 && (
                  <span className="absolute top-1 right-1 h-4 w-4 bg-primary text-primary-foreground text-[9px] font-bold rounded-full flex items-center justify-center">
                    {activityUnread > 9 ? "9+" : activityUnread}
                  </span>
                )}
              </Button>
            </Link>

            <Link href="/chat">
              <Button variant="ghost" size="icon" className="h-9 w-9" data-testid="nav-chat-header">
                <Sparkles className="w-5 h-5" />
              </Button>
            </Link>
          </div>
        </div>

        {/* Row 2: Tab switcher */}
        <div className="flex items-stretch border-t border-border/50">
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
                <span className="sm:hidden">{tab.mobileLabel}</span>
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

          {/* Far right: Live Rankings shortcut */}
          <button
            onClick={() => { setActiveTab("battles"); setLprOpen(true); }}
            data-testid="tab-live-rankings"
            className="flex items-center justify-center gap-1.5 px-3 py-2 text-xs font-bold text-amber-500 hover:bg-amber-500/10 transition-all border-l border-border/50 whitespace-nowrap"
          >
            <Flame className="w-3.5 h-3.5" />
            <span className="hidden sm:inline">Live Rankings</span>
            <span className="sm:hidden">Live</span>
          </button>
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

          {/* ═══ MyGoatlist Tab ═══ */}
          {activeTab === "feed" && (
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
                            <div className="w-full h-full rounded-full bg-secondary overflow-hidden">
                              {kit.creator?.avatar ? (
                                <img
                                  src={kit.creator.avatar}
                                  alt={kit.creator.name || kit.creator.handle}
                                  className="w-full h-full object-cover"
                                />
                              ) : (
                                <div className="w-full h-full flex items-center justify-center bg-gradient-to-br from-primary/20 to-blue-400/20">
                                  <span className="font-bold text-xl text-primary">
                                    {(kit.creator?.name || kit.creator?.handle || "?")[0].toUpperCase()}
                                  </span>
                                </div>
                              )}
                            </div>
                          </div>
                          <span className="text-[10px] text-muted-foreground font-medium w-16 text-center truncate">
                            @{kit.creator?.handle || "creator"}
                          </span>
                        </div>
                      </Link>
                    ))}
              </div>

              {/* Trending Section */}
              <TrendingSection />

              {/* Feed */}
              <div className="px-0 py-2">
                {/* For You header */}
                <div className="flex items-center justify-between px-4 pb-3 pt-1">
                  <div className="flex items-center gap-2">
                    <Sparkles className="w-4 h-4 text-blue-500" />
                    <span className="font-heading font-bold text-sm">For You</span>
                    <span className="text-[10px] text-muted-foreground bg-muted px-2 py-0.5 rounded-full">Personalized</span>
                  </div>
                  {feed && feed.length > 0 && (
                    <span className="text-[11px] text-muted-foreground">{feed.length} posts</span>
                  )}
                </div>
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
                <DropdownMenu>
                  <DropdownMenuTrigger asChild>
                    <Badge variant="outline" className="gap-1 cursor-pointer hover:bg-accent transition-colors select-none" data-testid="kit-period-toggle">
                      <TrendingUp className="w-3 h-3" /> {kitTimePeriod} <ChevronDown className="w-3 h-3 ml-0.5" />
                    </Badge>
                  </DropdownMenuTrigger>
                  <DropdownMenuContent align="end" className="w-36">
                    {(["This Week", "This Month", "This Year", "All Time"] as const).map((p) => (
                      <DropdownMenuItem key={p} onClick={() => setKitTimePeriod(p)} className="flex items-center justify-between gap-2" data-testid={`kit-period-${p.toLowerCase().replace(/ /g, "-")}`}>
                        {p}
                        {kitTimePeriod === p && <Check className="w-3.5 h-3.5 text-primary" />}
                      </DropdownMenuItem>
                    ))}
                  </DropdownMenuContent>
                </DropdownMenu>
              </div>

              {kitsLoading ? (
                <div className="flex items-center justify-center py-20">
                  <Loader2 className="w-7 h-7 animate-spin text-primary" />
                </div>
              ) : filteredKits.length > 0 ? (
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
                  {filteredKits.map((kit: any) => (
                    <KitCard key={kit.id} kit={kit} />
                  ))}
                </div>
              ) : (
                <div className="text-center py-20 text-muted-foreground">
                  <ShoppingBag className="w-10 h-10 mx-auto mb-3 text-primary/40" />
                  <p className="font-medium mb-1">No kits {kitTimePeriod === "All Time" ? "yet" : `from ${kitTimePeriod.toLowerCase()}`}</p>
                  <p className="text-sm mb-4">{kitTimePeriod === "All Time" ? "Create the first GoatKit!" : "Try a wider time range."}</p>
                  {kitTimePeriod === "All Time" && <Button size="sm"><PlusCircle className="w-4 h-4 mr-2" /> Create a Kit</Button>}
                </div>
              )}
            </div>
          )}

          {/* ═══ GoatNow Tab ═══ */}
          {activeTab === "goatnow" && <GoatNowContent />}

          {/* ═══ GoatRanks Tab ═══ */}
          {activeTab === "battles" && (
            <div className="max-w-2xl mx-auto px-4 py-4">

              {/* ── REKO Streak Banner ── */}
              {streak > 0 && (
                <div className="flex items-center gap-3 bg-gradient-to-r from-orange-500/10 via-amber-500/8 to-orange-500/5 border border-orange-500/25 rounded-2xl px-4 py-3 mb-4">
                  {/* Flame + count */}
                  <div className="flex flex-col items-center justify-center bg-orange-500/15 rounded-xl w-14 h-14 flex-shrink-0">
                    <Flame className="w-6 h-6 text-orange-500" />
                    <span className="text-lg font-black text-orange-500 leading-none tabular-nums">{streak}</span>
                  </div>
                  {/* Text */}
                  <div className="flex-1 min-w-0">
                    <p className="font-bold text-sm text-foreground">
                      {streak === 1 ? "Day 1 — great start!" : `${streak}-Day Streak 🔥`}
                    </p>
                    <p className="text-xs text-muted-foreground mt-0.5">
                      {streak < 3  && "Come back tomorrow to hit a 3-day streak and earn +15 bonus REKO."}
                      {streak >= 3  && streak < 7  && `${7 - streak} more day${7 - streak > 1 ? "s" : ""} to hit a 7-day streak milestone.`}
                      {streak >= 7  && streak < 14 && `${14 - streak} more day${14 - streak > 1 ? "s" : ""} to unlock the 14-day streak reward.`}
                      {streak >= 14 && streak < 30 && `${30 - streak} more day${30 - streak > 1 ? "s" : ""} to legendary 30-day status.`}
                      {streak >= 30 && "Legendary! You're in the top 1% of consistent Goatlisters."}
                    </p>
                  </div>
                  {/* Progress to next milestone */}
                  {(() => {
                    const next = streak < 3 ? 3 : streak < 7 ? 7 : streak < 14 ? 14 : streak < 30 ? 30 : 30;
                    const prev = streak < 3 ? 0 : streak < 7 ? 3 : streak < 14 ? 7 : 14;
                    const pct = streak >= 30 ? 100 : Math.round(((streak - prev) / (next - prev)) * 100);
                    return (
                      <div className="flex flex-col items-end gap-1 flex-shrink-0">
                        <span className="text-[10px] font-bold text-orange-500 uppercase tracking-wide">
                          {streak >= 30 ? "Max" : `→ Day ${next}`}
                        </span>
                        <div className="w-16 h-2 bg-orange-500/15 rounded-full overflow-hidden">
                          <div
                            className="h-full bg-gradient-to-r from-orange-400 to-amber-400 rounded-full transition-all"
                            style={{ width: `${pct}%` }}
                          />
                        </div>
                        <span className="text-[10px] text-muted-foreground tabular-nums">{pct}%</span>
                      </div>
                    );
                  })()}
                </div>
              )}

              {/* Header */}
              <div className="flex items-center justify-between mb-5">
                <div>
                  <div className="inline-flex items-center gap-2 bg-gradient-to-r from-gray-900 to-gray-800 text-white px-4 py-1.5 rounded-full font-bold text-sm mb-2 border border-amber-500/40 shadow-sm shadow-amber-500/10">
                    <GoatRanksIcon size={14} className="text-amber-400" />
                    <span className="bg-gradient-to-r from-amber-400 to-orange-400 bg-clip-text text-transparent tracking-wide">GoatRanks</span>
                  </div>
                  <h2 className="text-xl font-heading font-black">Settle the Debate. Vote <em>your</em> GOAT. 🐐</h2>
                  <p className="text-muted-foreground text-xs mt-0.5">
                    Earn <span className="text-primary font-semibold">15 REKO</span> per vote
                  </p>
                </div>
                <button
                  onClick={() => setLprOpen(true)}
                  className="flex-shrink-0 flex items-center gap-1.5 bg-gradient-to-r from-yellow-400 to-orange-500 text-white px-3.5 py-2 rounded-xl font-bold text-xs shadow-md hover:scale-105 active:scale-95 transition-transform"
                  data-testid="lpr-open-btn"
                >
                  <BarChart2 className="w-3.5 h-3.5" />
                  Live Rankings
                </button>
              </div>

              {/* Location strip */}
              {localBattles.length > 0 && userLocation && (
                <Link href={`/ranks/${userLocation.slug}`}>
                  <div className="flex items-center gap-2 bg-gradient-to-r from-amber-500/10 to-orange-500/5 border border-amber-500/20 rounded-xl px-3 py-2 mb-4 hover:border-amber-400/40 transition-colors cursor-pointer">
                    <MapPin className="w-3.5 h-3.5 text-amber-400 flex-shrink-0" />
                    <div className="flex-1 min-w-0">
                      <span className="text-xs font-semibold text-amber-600 dark:text-amber-400">{userLocation.name}</span>
                      <span className="text-xs text-muted-foreground ml-1.5">— {localBattles.length} local GoatRanks</span>
                    </div>
                    <span className="text-amber-400/60 text-xs flex-shrink-0">View all →</span>
                  </div>
                </Link>
              )}
              {!userLocation && (
                <button
                  onClick={requestLocation}
                  className="w-full flex items-center gap-2 bg-secondary/60 border border-dashed border-border hover:border-amber-400/40 rounded-xl px-3 py-2 mb-4 transition-colors group"
                  data-testid="detect-location-btn"
                >
                  {locationLoading ? <Loader2 className="w-3.5 h-3.5 animate-spin text-amber-400" /> : <Navigation className="w-3.5 h-3.5 text-muted-foreground group-hover:text-amber-400 transition-colors" />}
                  <span className="text-xs text-muted-foreground group-hover:text-foreground transition-colors">
                    {locationLoading ? "Detecting location…" : "Detect location for local GoatRanks"}
                  </span>
                </button>
              )}

              {/* Category pills */}
              <div className="flex gap-2 overflow-x-auto scrollbar-hide mb-5 pb-1">
                {BATTLE_CATEGORIES.map((cat) => {
                  const isActive = battleCategory === cat;
                  return (
                    <button
                      key={cat}
                      onClick={() => setBattleCategory(cat)}
                      className={`flex-shrink-0 px-4 py-1.5 rounded-full text-sm font-medium border transition-colors ${
                        isActive
                          ? "bg-foreground text-background border-foreground"
                          : "border-border hover:border-primary hover:text-primary"
                      }`}
                      data-testid={`battle-filter-${cat.toLowerCase()}`}
                    >
                      {cat}
                    </button>
                  );
                })}
              </div>

              {/* ── Daily GoatRank Challenge ── */}
              <div className="mb-5">
                {/* Header row */}
                <div className="flex items-center justify-between mb-3">
                  <div className="flex items-center gap-2">
                    <span className="text-[10px] font-black uppercase tracking-widest text-amber-500 bg-amber-500/10 border border-amber-500/20 px-2.5 py-1 rounded-full">
                      ⚡ Daily Challenge
                    </span>
                    {daily.isEarlyWindow && !daily.hasVoted && (
                      <span className="text-[10px] font-bold text-green-500 bg-green-500/10 border border-green-500/20 px-2 py-0.5 rounded-full animate-pulse">
                        +10 REKO early bonus
                      </span>
                    )}
                    {daily.hasVoted && (
                      <span className="text-[10px] font-bold text-blue-500 bg-blue-500/10 border border-blue-500/20 px-2 py-0.5 rounded-full">
                        ✓ Voted today
                      </span>
                    )}
                  </div>
                  {/* Countdown */}
                  <div className="flex items-center gap-1 text-xs text-muted-foreground">
                    <Clock className="w-3 h-3" />
                    <span className="font-mono tabular-nums">{daily.countdown}</span>
                  </div>
                </div>

                <GoatBattle
                  id={`daily-challenge-${daily.dayIndex}`}
                  title={daily.challenge.title}
                  category={daily.challenge.category}
                  influencerChallenge={{
                    name: "GoatList Daily",
                    avatar: "https://i.pravatar.cc/300?img=15",
                    handle: "@goatlist",
                  }}
                  options={daily.challenge.options.map(o => ({ ...o }))}
                  onVote={() => handleDailyVote()}
                />
              </div>

              {/* Battle cards */}
              <div className="space-y-5">
                {filteredBattles.map((battle, i) => (
                  <motion.div
                    key={battle.id}
                    initial={{ opacity: 0, y: 15 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: i * 0.05 }}
                  >
                    <GoatBattle {...battle} />
                  </motion.div>
                ))}
              </div>

              {filteredBattles.length === 0 && (
                <div className="text-center py-16 text-muted-foreground">
                  <GoatRanksIcon size={40} className="mx-auto mb-3 opacity-30" />
                  <p className="font-medium">No battles in this category yet</p>
                </div>
              )}

              <div className="text-center py-8">
                <Button variant="outline" size="sm" className="gap-2">
                  <Flame className="w-4 h-4 text-orange-500" /> Load More GoatRanks
                </Button>
              </div>
            </div>
          )}

        </motion.main>
      </AnimatePresence>

      {/* Footer (desktop only) */}
      <footer className="bg-foreground text-background py-8 hidden md:block mt-16">
        <div className="container mx-auto px-4 flex flex-col md:flex-row justify-between items-center gap-4">
          <div className="font-heading font-bold text-xl tracking-tight">GOATLIST</div>
          <div className="flex items-center gap-5">
            <Link href="/whitepaper" className="flex items-center gap-1.5 text-sm opacity-60 hover:opacity-100 transition-opacity">
              <FileText className="w-3.5 h-3.5" /> Whitepaper
            </Link>
            <Link href="/deck" className="flex items-center gap-1.5 text-sm opacity-60 hover:opacity-100 transition-opacity">
              <Play className="w-3.5 h-3.5" /> Deck
            </Link>
          </div>
          <div className="text-xs opacity-40">© 2025 Goatlist. All rights reserved.</div>
        </div>
      </footer>

      <BottomNav />

      {/* ── Live Power Rankings Modal ── */}
      <AnimatePresence>
        {lprOpen && (
          <>
            <motion.div
              key="lpr-backdrop"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="fixed inset-0 z-50 bg-black/60 backdrop-blur-sm"
              onClick={() => setLprOpen(false)}
            />
            <motion.div
              key="lpr-sheet"
              initial={{ opacity: 0, y: 80 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: 80 }}
              transition={{ type: "spring", stiffness: 380, damping: 38 }}
              className="fixed bottom-0 left-0 right-0 z-50 bg-background rounded-t-2xl border-t border-border shadow-2xl flex flex-col"
              style={{ maxWidth: 640, margin: "0 auto", maxHeight: "85vh" }}
            >
              {/* ── LPR Hero Header ── */}
              <div className="relative flex-shrink-0 overflow-hidden rounded-t-2xl bg-gradient-to-br from-gray-950 via-gray-900 to-black">
                {/* Close button */}
                <button
                  onClick={() => setLprOpen(false)}
                  className="absolute top-3 right-3 z-10 p-1.5 rounded-full bg-white/10 hover:bg-white/20 transition-colors"
                  data-testid="lpr-close-btn"
                >
                  <X className="w-4 h-4 text-white" />
                </button>

                {/* Animated grid background */}
                <div className="absolute inset-0 opacity-10"
                  style={{ backgroundImage: "repeating-linear-gradient(0deg,transparent,transparent 24px,rgba(255,255,255,0.4) 24px,rgba(255,255,255,0.4) 25px),repeating-linear-gradient(90deg,transparent,transparent 24px,rgba(255,255,255,0.4) 24px,rgba(255,255,255,0.4) 25px)" }}
                />

                <div className="relative px-5 pt-5 pb-4">
                  {/* LIVE badge */}
                  <div className="flex items-center gap-2 mb-3">
                    <span className="flex items-center gap-1.5 bg-red-500/90 text-white text-[10px] font-black tracking-widest px-2.5 py-1 rounded-full uppercase">
                      <span className="w-1.5 h-1.5 rounded-full bg-white animate-pulse" />
                      Live
                    </span>
                    <span className="text-white/40 text-[10px] tracking-widest uppercase">Power Rankings</span>
                  </div>

                  {/* Main title */}
                  <h2 className="font-heading font-black text-3xl text-white leading-tight tracking-tight mb-1">
                    Community<br />
                    <span className="bg-gradient-to-r from-yellow-400 via-orange-400 to-red-400 bg-clip-text text-transparent">
                      Intelligence
                    </span>
                  </h2>

                  {/* Subtitle */}
                  <p className="text-white/60 text-xs leading-relaxed mb-4 max-w-[320px]">
                    Crowdsourced preference data ranked in real-time — powering AI training, SEO, and location-aware discovery.
                  </p>

                  {/* Stats pills */}
                  <div className="flex flex-wrap gap-2 mb-4">
                    {[
                      { label: "Total Votes", value: battles.reduce((s, b) => s + totalVotes(b), 0).toLocaleString() },
                      { label: "Active Ranks", value: lprBattles.length.toString() },
                      { label: lprLocationFilter && userLocation ? "Local Ranks" : "Categories", value: lprLocationFilter && userLocation ? localBattles.length.toString() : (battleCategory === "All" ? "10" : "1") },
                    ].map((stat) => (
                      <div key={stat.label} className="flex items-center gap-1.5 bg-white/10 rounded-lg px-3 py-1.5">
                        <span className="text-white font-black text-sm tabular-nums">{stat.value}</span>
                        <span className="text-white/50 text-[10px] uppercase tracking-wide">{stat.label}</span>
                      </div>
                    ))}
                  </div>

                  {/* ── Active Location Layer ── */}
                  <div className="space-y-2">
                    {/* Global / Near Me toggle */}
                    <div className="flex items-center gap-2 bg-white/5 border border-white/10 rounded-xl p-1.5">
                      <button
                        onClick={() => setLprLocationFilter(false)}
                        className={`flex-1 flex items-center justify-center gap-1.5 py-1.5 px-3 rounded-lg text-xs font-semibold transition-all ${
                          !lprLocationFilter ? "bg-white/20 text-white shadow" : "text-white/50 hover:text-white/70"
                        }`}
                        data-testid="lpr-global-filter"
                      >
                        <Globe className="w-3 h-3" /> Global
                      </button>
                      <button
                        onClick={() => { if (!userLocation) requestLocation(); setLprLocationFilter(true); }}
                        className={`flex-1 flex items-center justify-center gap-1.5 py-1.5 px-3 rounded-lg text-xs font-semibold transition-all ${
                          lprLocationFilter ? "bg-yellow-500/30 text-yellow-300 shadow border border-yellow-400/30" : "text-white/50 hover:text-white/70"
                        }`}
                        data-testid="lpr-local-filter"
                      >
                        {locationLoading ? <Loader2 className="w-3 h-3 animate-spin" /> : <Navigation className="w-3 h-3" />}
                        Near Me
                      </button>
                    </div>

                    {/* Location status row */}
                    {lprLocationFilter && (
                      <div className="flex items-center justify-between bg-yellow-500/10 border border-yellow-400/20 rounded-xl px-3 py-2">
                        <div className="flex items-center gap-2 min-w-0">
                          <MapPin className="w-3.5 h-3.5 text-yellow-400 flex-shrink-0" />
                          {userLocation ? (
                            <span className="text-yellow-300 text-xs font-semibold truncate">{userLocation.name}</span>
                          ) : locationError ? (
                            <span className="text-red-400 text-xs">{locationError}</span>
                          ) : (
                            <span className="text-white/50 text-xs">Detecting location…</span>
                          )}
                        </div>
                        <div className="flex items-center gap-1.5 flex-shrink-0 ml-2">
                          {userLocation && (
                            <button
                              onClick={() => setShowLocationPicker((v) => !v)}
                              className="text-white/40 hover:text-yellow-300 text-[10px] underline"
                              data-testid="lpr-change-location"
                            >
                              change
                            </button>
                          )}
                          {userLocation && (
                            <Link href={`/ranks/${userLocation.slug}`}>
                              <button className="text-yellow-400/60 hover:text-yellow-300 text-[10px] underline" data-testid="lpr-view-all-local">
                                view all →
                              </button>
                            </Link>
                          )}
                        </div>
                      </div>
                    )}

                    {/* Manual location picker */}
                    <AnimatePresence>
                      {showLocationPicker && (
                        <motion.div
                          initial={{ opacity: 0, height: 0 }}
                          animate={{ opacity: 1, height: "auto" }}
                          exit={{ opacity: 0, height: 0 }}
                          className="overflow-hidden"
                        >
                          <div className="flex flex-wrap gap-1.5 pt-1">
                            {KNOWN_LOCATIONS.map((loc) => (
                              <button
                                key={loc.slug}
                                onClick={() => { setManualLocation({ name: loc.name, slug: loc.slug, lat: loc.lat, lng: loc.lng, city: loc.name.split(",")[0], state: loc.name.split(",")[1]?.trim() || "" }); setShowLocationPicker(false); }}
                                className={`text-[11px] px-2.5 py-1 rounded-full border transition-colors ${
                                  userLocation?.slug === loc.slug
                                    ? "bg-yellow-400/20 border-yellow-400/50 text-yellow-300"
                                    : "border-white/20 text-white/60 hover:border-yellow-400/50 hover:text-yellow-300"
                                }`}
                                data-testid={`loc-pick-${loc.slug}`}
                              >
                                {loc.name}
                              </button>
                            ))}
                          </div>
                        </motion.div>
                      )}
                    </AnimatePresence>
                  </div>
                </div>

                {/* Bottom divider shimmer */}
                <div className="h-px bg-gradient-to-r from-transparent via-yellow-400/60 to-transparent" />
              </div>

              {/* Scrollable leaderboard */}
              <div className="flex-1 overflow-y-auto px-4 py-3 space-y-4 min-h-0">
                {lprLocationFilter && userLocation && lprBattles.length === 0 && (
                  <div className="text-center py-10 text-white/40">
                    <MapPin className="w-8 h-8 mx-auto mb-3 opacity-40" />
                    <p className="text-sm font-medium">No GoatRanks for {userLocation.name} yet</p>
                    <Link href={`/ranks/${userLocation.slug}`}>
                      <button className="mt-3 text-yellow-400/70 text-xs underline">Browse location page →</button>
                    </Link>
                  </div>
                )}
                {lprBattles.map((battle, bi) => {
                  const tv = totalVotes(battle);
                  const ranked = [...battle.options]
                    .sort((a, b) => b.votes - a.votes)
                    .slice(0, 5);
                  return (
                    <div key={battle.id} className="rounded-xl border border-border overflow-hidden">
                      {/* Battle title bar */}
                      <div className="flex items-center justify-between bg-secondary/40 px-3 py-2">
                        <div className="flex items-center gap-2 min-w-0">
                          <span className="text-xs font-mono text-muted-foreground flex-shrink-0">#{bi + 1}</span>
                          <span className="font-heading font-bold text-sm truncate">{battle.title}</span>
                        </div>
                        <div className="flex items-center gap-1 flex-shrink-0 ml-2">
                          {battle.location && (
                            <span className="text-[10px] text-yellow-500 flex items-center gap-0.5">
                              <MapPin className="w-2.5 h-2.5" />{battle.location.name.split(",")[0]}
                            </span>
                          )}
                          <Badge variant="outline" className="text-[10px]">{battle.category}</Badge>
                        </div>
                      </div>

                      {/* Ranked options */}
                      <div className="divide-y divide-border/40">
                        {ranked.map((opt, rank) => {
                          const pct = tv > 0 ? Math.round((opt.votes / tv) * 100) : 0;
                          const isGoat = rank === 0;
                          return (
                            <div key={opt.id} className={`flex items-center gap-3 px-3 py-2 ${isGoat ? "bg-yellow-500/5" : ""}`}>
                              {/* Rank number / GOAT emoji */}
                              <div className="w-6 flex-shrink-0 text-center">
                                {isGoat ? (
                                  <span className="text-base">🐐</span>
                                ) : (
                                  <span className={`text-xs font-bold tabular-nums ${rank === 1 ? "text-muted-foreground" : "text-muted-foreground/50"}`}>
                                    {rank + 1}
                                  </span>
                                )}
                              </div>

                              {/* Option name + bar */}
                              <div className="flex-1 min-w-0">
                                <div className="flex items-center justify-between mb-0.5 gap-2">
                                  <span className={`text-xs font-medium truncate ${isGoat ? "text-yellow-600 dark:text-yellow-400 font-semibold" : ""}`}>
                                    {opt.name}
                                  </span>
                                  <div className="flex items-center gap-1.5 flex-shrink-0">
                                    <span className="text-[10px] text-muted-foreground tabular-nums">{opt.votes.toLocaleString()}</span>
                                    <span className={`text-xs font-bold tabular-nums min-w-[32px] text-right ${isGoat ? "text-yellow-600 dark:text-yellow-400" : "text-muted-foreground"}`}>
                                      {pct}%
                                    </span>
                                  </div>
                                </div>
                                {/* Progress bar */}
                                <div className="h-1.5 rounded-full bg-secondary overflow-hidden">
                                  <motion.div
                                    className={`h-full rounded-full ${isGoat ? "bg-gradient-to-r from-yellow-400 to-orange-500" : "bg-muted-foreground/30"}`}
                                    initial={{ width: 0 }}
                                    animate={{ width: `${pct}%` }}
                                    transition={{ duration: 0.6, delay: rank * 0.08, ease: "easeOut" }}
                                  />
                                </div>
                              </div>
                            </div>
                          );
                        })}
                      </div>
                    </div>
                  );
                })}
              </div>

              {/* Footer note */}
              <div className="px-4 py-3 border-t border-border flex-shrink-0 flex items-center justify-between">
                <span className="text-[11px] text-muted-foreground flex items-center gap-1">
                  <span className="w-1.5 h-1.5 rounded-full bg-green-500 animate-pulse inline-block" />
                  Updates live with every vote
                </span>
                <span className="text-[11px] text-muted-foreground">Top 5 per rank</span>
              </div>
            </motion.div>
          </>
        )}
      </AnimatePresence>
    </div>
  );
}

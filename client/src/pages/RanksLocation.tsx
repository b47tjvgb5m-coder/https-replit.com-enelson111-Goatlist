import { useParams, Link } from "wouter";
import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { ArrowLeft, MapPin, Sparkles, Share2, Loader2, Globe } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { GoatBattle } from "@/components/GoatBattle";
import { GoatRanksIcon } from "@/components/GoatRanksIcon";
import { battles, KNOWN_LOCATIONS, totalVotes, getBattlesForLocation } from "@/data/battles";
import { useToast } from "@/hooks/use-toast";
import { useQuery } from "@tanstack/react-query";

interface AiInsight {
  insights: Record<string, string>;
  locationSummary: string;
}

export default function RanksLocation() {
  const { locationSlug, category } = useParams<{ locationSlug: string; category?: string }>();
  const { toast } = useToast();
  const [activeCategory, setActiveCategory] = useState<string>(category || "All");
  const [enrichedBattle, setEnrichedBattle] = useState<string | null>(null);

  const knownLoc = KNOWN_LOCATIONS.find((l) => l.slug === locationSlug);
  const locationName = knownLoc?.name ?? locationSlug.split("-").map(w => w[0].toUpperCase() + w.slice(1)).join(" ");

  const localBattles = getBattlesForLocation(locationSlug);
  const categories = ["All", ...Array.from(new Set(localBattles.map((b) => b.category)))];

  const filtered = (activeCategory === "All" ? localBattles : localBattles.filter((b) => b.category === activeCategory))
    .slice()
    .sort((a, b) => totalVotes(b) - totalVotes(a));

  const totalLocalVotes = localBattles.reduce((s, b) => s + totalVotes(b), 0);

  const { data: insights, isLoading: insightsLoading, refetch: fetchInsights } = useQuery<AiInsight>({
    queryKey: ["/api/ranks/location-insights", locationSlug],
    queryFn: async () => {
      const topBattles = localBattles.slice(0, 3).map((b) => ({
        title: b.title,
        options: b.options.map((o) => o.name),
        leader: [...b.options].sort((a, z) => z.votes - a.votes)[0].name,
      }));
      const res = await fetch("/api/ranks/location-insights", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ location: locationName, battles: topBattles }),
      });
      if (!res.ok) throw new Error("Failed");
      return res.json();
    },
    enabled: false,
    retry: false,
  });

  const handleShare = () => {
    const url = `${window.location.origin}/ranks/${locationSlug}`;
    navigator.clipboard.writeText(url).then(() => {
      toast({ title: "Link copied!", description: `Share GoatRanks for ${locationName}` });
    });
  };

  if (localBattles.length === 0) {
    return (
      <div className="min-h-screen bg-background flex flex-col items-center justify-center p-8 text-center">
        <GoatRanksIcon size={48} className="text-amber-400 mx-auto mb-4" />
        <h2 className="font-heading font-black text-2xl mb-2">No GoatRanks yet for</h2>
        <p className="text-amber-500 font-semibold text-lg mb-6">{locationName}</p>
        <p className="text-muted-foreground text-sm mb-8">Be the first to create a GoatRank for this location.</p>
        <div className="flex gap-3">
          <Link href="/">
            <Button variant="outline"><ArrowLeft className="w-4 h-4 mr-2" /> Go Back</Button>
          </Link>
          <Link href="/create/rank">
            <Button><GoatRanksIcon size={14} className="mr-2" /> Create a Rank</Button>
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-background pb-20">
      {/* Hero Header */}
      <div className="relative overflow-hidden bg-gradient-to-br from-gray-950 via-gray-900 to-black">
        <div
          className="absolute inset-0 opacity-[0.07]"
          style={{ backgroundImage: "repeating-linear-gradient(0deg,transparent,transparent 24px,rgba(255,255,255,0.5) 24px,rgba(255,255,255,0.5) 25px),repeating-linear-gradient(90deg,transparent,transparent 24px,rgba(255,255,255,0.5) 24px,rgba(255,255,255,0.5) 25px)" }}
        />
        <div className="relative px-4 pt-4 pb-6 max-w-2xl mx-auto">
          <div className="flex items-center justify-between mb-5">
            <Link href="/">
              <button className="flex items-center gap-1.5 text-white/60 hover:text-white transition-colors text-sm">
                <ArrowLeft className="w-4 h-4" /> Back
              </button>
            </Link>
            <button
              onClick={handleShare}
              className="flex items-center gap-1.5 text-white/60 hover:text-white transition-colors text-sm"
              data-testid="share-location-ranks"
            >
              <Share2 className="w-4 h-4" /> Share
            </button>
          </div>

          {/* LIVE badge */}
          <div className="flex items-center gap-2 mb-3">
            <span className="flex items-center gap-1.5 bg-red-500/90 text-white text-[10px] font-black tracking-widest px-2.5 py-1 rounded-full uppercase">
              <span className="w-1.5 h-1.5 rounded-full bg-white animate-pulse" />
              Live
            </span>
            <span className="text-white/40 text-[10px] tracking-widest uppercase">Power Rankings</span>
          </div>

          <div className="flex items-start gap-2 mb-1">
            <MapPin className="w-5 h-5 text-yellow-400 flex-shrink-0 mt-1" />
            <div>
              <h1 className="font-heading font-black text-3xl text-white leading-tight">
                {locationName}
              </h1>
              <p className="text-white/50 text-sm mt-0.5">Community Intelligence • GoatRanks</p>
            </div>
          </div>

          {/* Stats */}
          <div className="flex flex-wrap gap-2 mt-4 mb-4">
            {[
              { label: "Total Votes", value: totalLocalVotes.toLocaleString() },
              { label: "GoatRanks", value: localBattles.length.toString() },
              { label: "Categories", value: (categories.length - 1).toString() },
            ].map((s) => (
              <div key={s.label} className="flex items-center gap-1.5 bg-white/10 rounded-lg px-3 py-1.5">
                <span className="text-white font-black text-sm tabular-nums">{s.value}</span>
                <span className="text-white/50 text-[10px] uppercase tracking-wide">{s.label}</span>
              </div>
            ))}
          </div>

          {/* AI Insights button */}
          <button
            onClick={() => { fetchInsights(); }}
            className="flex items-center gap-2 bg-gradient-to-r from-yellow-400/20 to-orange-500/20 border border-yellow-400/30 text-yellow-300 text-xs font-semibold px-4 py-2 rounded-xl hover:from-yellow-400/30 hover:to-orange-500/30 transition-colors"
            data-testid="ai-insights-btn"
          >
            {insightsLoading ? (
              <Loader2 className="w-3.5 h-3.5 animate-spin" />
            ) : (
              <Sparkles className="w-3.5 h-3.5" />
            )}
            {insights ? "AI Intelligence loaded" : "Load AI Intelligence"}
          </button>
        </div>
        <div className="h-px bg-gradient-to-r from-transparent via-yellow-400/60 to-transparent" />
      </div>

      {/* AI Insights panel */}
      <AnimatePresence>
        {insights && (
          <motion.div
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: "auto" }}
            exit={{ opacity: 0, height: 0 }}
            className="bg-gradient-to-b from-amber-500/5 to-transparent border-b border-amber-500/20 overflow-hidden"
          >
            <div className="max-w-2xl mx-auto px-4 py-4">
              <div className="flex items-center gap-2 mb-3">
                <Sparkles className="w-4 h-4 text-amber-400" />
                <span className="text-sm font-semibold text-amber-600 dark:text-amber-400">Goatlist Intelligence</span>
                <Badge variant="outline" className="text-[10px] border-amber-400/30 text-amber-500">AI-powered</Badge>
              </div>
              {insights.locationSummary && (
                <p className="text-sm text-muted-foreground leading-relaxed mb-3 italic">
                  "{insights.locationSummary}"
                </p>
              )}
              <div className="grid gap-2">
                {Object.entries(insights.insights ?? {}).map(([title, insight]) => (
                  <div key={title} className="bg-background/60 rounded-lg border border-border px-3 py-2">
                    <p className="text-[11px] font-semibold text-amber-600 dark:text-amber-400 mb-0.5">{title}</p>
                    <p className="text-xs text-muted-foreground">{insight}</p>
                  </div>
                ))}
              </div>
              <p className="text-[10px] text-muted-foreground/50 mt-2 flex items-center gap-1">
                <Globe className="w-3 h-3" /> AI-enriched from web context + community votes
              </p>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Content */}
      <div className="max-w-2xl mx-auto px-4 py-5">
        {/* Category filter */}
        {categories.length > 2 && (
          <div className="flex gap-2 overflow-x-auto scrollbar-hide mb-5 pb-1">
            {categories.map((cat) => (
              <button
                key={cat}
                onClick={() => setActiveCategory(cat)}
                data-testid={`loc-filter-${cat.toLowerCase()}`}
                className={`flex-shrink-0 px-4 py-1.5 rounded-full text-sm font-medium border transition-colors ${
                  activeCategory === cat
                    ? "bg-amber-500 text-white border-amber-500"
                    : "border-border hover:border-amber-400 hover:text-amber-500"
                }`}
              >
                {cat}
              </button>
            ))}
          </div>
        )}

        {/* Battle cards */}
        <div className="space-y-5">
          {filtered.map((battle, i) => (
            <motion.div
              key={battle.id}
              initial={{ opacity: 0, y: 15 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: i * 0.06 }}
            >
              <GoatBattle {...battle} />
            </motion.div>
          ))}
        </div>

        {filtered.length === 0 && (
          <div className="text-center py-16 text-muted-foreground">
            <GoatRanksIcon size={40} className="mx-auto mb-3 opacity-30" />
            <p className="font-medium">No GoatRanks in this category for {locationName}</p>
          </div>
        )}

        {/* Other locations */}
        <div className="mt-12 border-t border-border pt-8">
          <h3 className="font-heading font-bold text-sm text-muted-foreground uppercase tracking-wider mb-4 flex items-center gap-2">
            <Globe className="w-4 h-4" /> More Location Rankings
          </h3>
          <div className="flex flex-wrap gap-2">
            {KNOWN_LOCATIONS.filter((l) => l.slug !== locationSlug).map((loc) => (
              <Link key={loc.slug} href={`/ranks/${loc.slug}`}>
                <button
                  className="flex items-center gap-1.5 px-3 py-1.5 rounded-full border border-border hover:border-amber-400 hover:text-amber-500 text-sm transition-colors"
                  data-testid={`location-link-${loc.slug}`}
                >
                  <MapPin className="w-3 h-3" />
                  {loc.name}
                </button>
              </Link>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}

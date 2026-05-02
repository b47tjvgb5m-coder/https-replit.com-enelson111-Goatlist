import { useLocation } from "wouter";
import { Link } from "wouter";
import { motion } from "framer-motion";
import { Flame, TrendingUp, ShoppingBag, Trophy, FileText, ArrowRight, Loader2 } from "lucide-react";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { useTrending } from "@/lib/hooks";
import { battles, BATTLE_CATEGORIES, totalVotes } from "@/data/battles";
import { currentUser } from "@/lib/mockData";

const CATEGORY_COLORS: Record<string, string> = {
  Food: "bg-orange-500/10 text-orange-600 border-orange-200 dark:border-orange-800",
  Sports: "bg-green-500/10 text-green-600 border-green-200 dark:border-green-800",
  Tech: "bg-blue-500/10 text-blue-600 border-blue-200 dark:border-blue-800",
  Music: "bg-purple-500/10 text-purple-600 border-purple-200 dark:border-purple-800",
  Fashion: "bg-pink-500/10 text-pink-600 border-pink-200 dark:border-pink-800",
  Movies: "bg-red-500/10 text-red-600 border-red-200 dark:border-red-800",
  Travel: "bg-teal-500/10 text-teal-600 border-teal-200 dark:border-teal-800",
};

function formatCount(n: number): string {
  if (n >= 1000) return `${(n / 1000).toFixed(1)}k`;
  return String(n);
}

function categoryColor(cat: string) {
  return CATEGORY_COLORS[cat] ?? "bg-muted text-muted-foreground border-border";
}

export function TrendingSection() {
  const { data, isLoading } = useTrending();
  const [, navigate] = useLocation();

  const trendingTopics = BATTLE_CATEGORIES
    .filter((c) => c !== "All")
    .map((cat) => ({
      label: cat,
      count: battles.filter((b) => b.category === cat).reduce((s, b) => s + totalVotes(b), 0),
    }))
    .sort((a, b) => b.count - a.count)
    .slice(0, 8);

  const hasContent = data && (data.kits.length > 0 || data.ranks.length > 0 || data.posts.length > 0);

  return (
    <div className="border-b border-border/40 pb-4 mb-1" data-testid="trending-section">
      {/* Header */}
      <div className="flex items-center justify-between px-4 pt-3 pb-2">
        <div className="flex items-center gap-2">
          <div className="w-6 h-6 rounded-md bg-orange-500/10 flex items-center justify-center">
            <Flame className="w-3.5 h-3.5 text-orange-500" />
          </div>
          <span className="font-heading font-bold text-sm">Trending Now</span>
          <span className="inline-flex items-center gap-1 text-[10px] font-semibold text-green-600 bg-green-500/10 rounded-full px-1.5 py-0.5">
            <TrendingUp className="w-2.5 h-2.5" /> Live
          </span>
        </div>
        <Link href="/profile">
          <button
            className="flex items-center gap-2 rounded-full pl-2 pr-3 py-1 hover:bg-secondary/80 transition-colors group"
            data-testid="button-trending-user-profile"
            title={`@${currentUser.handle}`}
          >
            <Avatar className="h-7 w-7 border-2 border-border group-hover:ring-2 group-hover:ring-primary/40 transition-all">
              <AvatarImage src={currentUser.avatar} alt={currentUser.name} />
              <AvatarFallback className="text-[10px] font-bold">
                {currentUser.name.split(" ").map(n => n[0]).join("")}
              </AvatarFallback>
            </Avatar>
            <span className="text-xs font-semibold text-muted-foreground group-hover:text-foreground transition-colors hidden sm:block">
              {currentUser.handle}
            </span>
          </button>
        </Link>
      </div>

      {/* Trending cards — horizontal scroll */}
      {isLoading ? (
        <div className="flex items-center justify-center py-6">
          <Loader2 className="w-5 h-5 animate-spin text-muted-foreground" />
        </div>
      ) : hasContent ? (
        <div className="flex gap-3 px-4 overflow-x-auto scrollbar-hide pb-1">
          {/* Trending Kits */}
          {data.kits.map((kit: any, i: number) => (
            <motion.button
              key={`kit-${kit.id}`}
              initial={{ opacity: 0, x: 12 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ delay: i * 0.05 }}
              onClick={() => navigate(`/kit/${kit.id}`)}
              className="flex-shrink-0 w-44 rounded-xl border border-border bg-card hover:border-primary/40 hover:shadow-md transition-all text-left p-3 group"
              data-testid={`trending-kit-${kit.id}`}
            >
              <div className="flex items-center gap-1.5 mb-2">
                <div className="w-6 h-6 rounded-md bg-primary/10 flex items-center justify-center flex-shrink-0">
                  <ShoppingBag className="w-3 h-3 text-primary" />
                </div>
                <span className="text-[10px] font-semibold text-primary uppercase tracking-wide">Kit</span>
                {i === 0 && (
                  <span className="ml-auto text-[9px] font-bold text-orange-500 bg-orange-500/10 rounded-full px-1.5 py-0.5 flex items-center gap-0.5">
                    <Flame className="w-2 h-2" /> Hot
                  </span>
                )}
              </div>
              <p className="text-xs font-semibold leading-tight line-clamp-2 mb-2 group-hover:text-primary transition-colors">
                {kit.title}
              </p>
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-1">
                  <Avatar className="w-4 h-4">
                    <AvatarImage src={kit.creator?.avatar} />
                    <AvatarFallback className="text-[8px]">{kit.creator?.name?.[0]}</AvatarFallback>
                  </Avatar>
                  <span className="text-[10px] text-muted-foreground truncate max-w-[60px]">
                    @{kit.creator?.handle}
                  </span>
                </div>
                <span className="text-[10px] text-muted-foreground">
                  ♥ {formatCount(kit.likes)}
                </span>
              </div>
            </motion.button>
          ))}

          {/* Trending Ranks */}
          {data.ranks.map((rank: any, i: number) => (
            <motion.button
              key={`rank-${rank.id}`}
              initial={{ opacity: 0, x: 12 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ delay: (data.kits.length + i) * 0.05 }}
              onClick={() => navigate(`/`)}
              className="flex-shrink-0 w-44 rounded-xl border border-border bg-card hover:border-amber-400/60 hover:shadow-md transition-all text-left p-3 group overflow-hidden relative"
              data-testid={`trending-rank-${rank.id}`}
            >
              {rank.image && (
                <div
                  className="absolute inset-0 bg-cover bg-center opacity-5 group-hover:opacity-10 transition-opacity"
                  style={{ backgroundImage: `url(${rank.image})` }}
                />
              )}
              <div className="relative">
                <div className="flex items-center gap-1.5 mb-2">
                  <div className="w-6 h-6 rounded-md bg-amber-500/10 flex items-center justify-center flex-shrink-0">
                    <Trophy className="w-3 h-3 text-amber-500" />
                  </div>
                  <span className="text-[10px] font-semibold text-amber-500 uppercase tracking-wide">Rank</span>
                  {rank.totalVotes > 0 && i === 0 && (
                    <span className="ml-auto text-[9px] font-bold text-orange-500 bg-orange-500/10 rounded-full px-1.5 py-0.5 flex items-center gap-0.5">
                      <Flame className="w-2 h-2" /> Hot
                    </span>
                  )}
                </div>
                <p className="text-xs font-semibold leading-tight line-clamp-2 mb-2 group-hover:text-amber-500 transition-colors">
                  {rank.title}
                </p>
                <span className="text-[10px] text-muted-foreground">
                  {formatCount(Number(rank.totalVotes))} votes
                </span>
              </div>
            </motion.button>
          ))}

          {/* Trending Posts */}
          {data.posts.slice(0, 2).map((post: any, i: number) => (
            <motion.button
              key={`post-${post.id}`}
              initial={{ opacity: 0, x: 12 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ delay: (data.kits.length + data.ranks.length + i) * 0.05 }}
              className="flex-shrink-0 w-44 rounded-xl border border-border bg-card hover:border-blue-400/60 hover:shadow-md transition-all text-left p-3 group"
              data-testid={`trending-post-${post.id}`}
            >
              <div className="flex items-center gap-1.5 mb-2">
                <div className="w-6 h-6 rounded-md bg-blue-500/10 flex items-center justify-center flex-shrink-0">
                  <FileText className="w-3 h-3 text-blue-500" />
                </div>
                <span className="text-[10px] font-semibold text-blue-500 uppercase tracking-wide">Post</span>
              </div>
              <p className="text-xs font-semibold leading-tight line-clamp-2 mb-2 group-hover:text-blue-500 transition-colors">
                {post.content?.slice(0, 60)}{post.content?.length > 60 ? "…" : ""}
              </p>
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-1">
                  <Avatar className="w-4 h-4">
                    <AvatarImage src={post.author?.avatar} />
                    <AvatarFallback className="text-[8px]">{post.author?.name?.[0]}</AvatarFallback>
                  </Avatar>
                  <span className="text-[10px] text-muted-foreground truncate max-w-[55px]">
                    @{post.author?.handle}
                  </span>
                </div>
                <span className="text-[10px] text-muted-foreground">
                  ♥ {formatCount(post.likes)}
                </span>
              </div>
            </motion.button>
          ))}
        </div>
      ) : (
        <div className="px-4 py-3 text-xs text-muted-foreground">
          Activity will appear here as people vote and like content.
        </div>
      )}

      {/* Trending Topics chips */}
      <div className="px-4 pt-3">
        <p className="text-[10px] font-semibold text-muted-foreground uppercase tracking-widest mb-2">
          Trending Topics
        </p>
        <div className="flex flex-wrap gap-1.5">
          {trendingTopics.map(({ label, count }) => (
            <button
              key={label}
              onClick={() => navigate("/")}
              className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-[11px] font-semibold border transition-all hover:scale-105 active:scale-95 ${categoryColor(label)}`}
              data-testid={`trending-topic-${label.toLowerCase()}`}
            >
              {label}
              {count > 0 && (
                <span className="opacity-60 text-[9px]">{formatCount(count)}</span>
              )}
            </button>
          ))}
        </div>
      </div>
    </div>
  );
}

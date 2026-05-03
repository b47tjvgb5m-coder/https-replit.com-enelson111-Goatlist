import { useState } from "react";
import { useRoute, useLocation } from "wouter";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { motion, AnimatePresence } from "framer-motion";
import { Navbar } from "@/components/Navbar";
import { BottomNav } from "@/components/BottomNav";
import { Avatar, AvatarImage, AvatarFallback } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  ArrowLeft, Sparkles, HelpCircle, ChefHat, Package, Users, Trophy,
  Zap, MessageCircle, Loader2, Star, TrendingUp, ShoppingBag, ChevronDown, ChevronUp,
} from "lucide-react";
import { battles } from "@/data/battles";

// ── Types ───────────────────────────────────────────────────────────────────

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
  food_expert: "from-orange-600 via-orange-500 to-amber-500",
  product_curator: "from-purple-700 via-purple-500 to-violet-400",
  community_host: "from-blue-700 via-blue-500 to-cyan-400",
};

// Stable mock stats seeded by handle string
function hashHandle(h: string) {
  return h.split("").reduce((a, c) => a + c.charCodeAt(0), 0);
}
function mockStats(handle: string) {
  const n = hashHandle(handle);
  return {
    tribeMembers: 800 + (n % 14200),
    rekoDistributed: 5000 + (n % 120000),
    kitsPublished: 2 + (n % 14),
    winRate: 52 + (n % 32),
  };
}

// Pick 3 battles relevant to the influencer's expertise
function pickBattles(inf: VirtualInfluencer) {
  const exp = (inf.expertise || []).map((e) => e.toLowerCase());
  const scored = battles.map((b) => ({
    b,
    score: exp.some((e) => b.category.toLowerCase().includes(e) || b.title.toLowerCase().split(" ").some((w) => e.includes(w))) ? 1 : 0,
  }));
  const sorted = [...scored].sort((a, b) => b.score - a.score);
  return sorted.slice(0, 3).map((s) => s.b);
}

// Mock leaderboard
const LEADERBOARD_POOL = [
  { name: "Jordan K.", handle: "@jkwrites", avatar: "https://i.pravatar.cc/150?img=4",  score: 4820 },
  { name: "Maya T.",   handle: "@mayat",    avatar: "https://i.pravatar.cc/150?img=10", score: 3610 },
  { name: "Chris B.",  handle: "@chrisb",   avatar: "https://i.pravatar.cc/150?img=18", score: 2990 },
  { name: "Anya R.",   handle: "@anyar",    avatar: "https://i.pravatar.cc/150?img=21", score: 2150 },
  { name: "Sam L.",    handle: "@saml",     avatar: "https://i.pravatar.cc/150?img=24", score: 1840 },
];
const MEDALS = ["🥇", "🥈", "🥉", "", ""];
const MEDAL_COLORS = ["text-amber-400", "text-slate-400", "text-amber-700", "text-muted-foreground", "text-muted-foreground"];

// Mock featured kits
function mockKits(inf: VirtualInfluencer) {
  const cats = inf.expertise?.slice(0, 3) || ["Picks"];
  return cats.map((cat, i) => ({
    id: `inf-kit-${inf.handle}-${i}`,
    title: `${inf.name}'s Top ${cat} Picks`,
    products: 4 + i,
    likes: 120 + hashHandle(inf.handle + cat) % 880,
    image: `https://picsum.photos/seed/${inf.handle}${i}/400/240`,
  }));
}

// ── Component ─────────────────────────────────────────────────────────────────

export default function InfluencerProfile() {
  const [, params] = useRoute("/creator/:handle");
  const [, setLocation] = useLocation();
  const handle = params?.handle || "";
  const queryClient = useQueryClient();

  const [askOpen, setAskOpen] = useState(false);
  const [askQuestion, setAskQuestion] = useState("");
  const [askSubmitting, setAskSubmitting] = useState(false);
  const [leaderboardOpen, setLeaderboardOpen] = useState(false);
  const [selectedTabIdx, setSelectedTabIdx] = useState(0);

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
  const featuredBattles = pickBattles(influencer);
  const kits = mockKits(influencer);

  return (
    <div className="min-h-screen bg-background pb-28 md:pb-6">
      <Navbar />

      {/* ── Hero ── */}
      <div className={`relative bg-gradient-to-br ${typeGradients[influencer.type]} pt-6 pb-20`}>
        {/* Back */}
        <div className="container mx-auto px-4 mb-4">
          <Button
            variant="ghost"
            size="sm"
            onClick={() => setLocation("/chat")}
            className="text-white/80 hover:text-white hover:bg-white/10 gap-1.5"
            data-testid="influencer-back"
          >
            <ArrowLeft className="w-4 h-4" /> All Creators
          </Button>
        </div>

        {/* Avatar + identity */}
        <div className="container mx-auto px-4 flex items-end gap-5">
          <div className="relative flex-shrink-0">
            <Avatar className="w-24 h-24 ring-4 ring-white/30 shadow-xl">
              <AvatarImage src={influencer.avatar || undefined} />
              <AvatarFallback className="text-3xl bg-white/20 text-white">{influencer.name[0]}</AvatarFallback>
            </Avatar>
            <div className={`absolute -bottom-1 -right-1 w-8 h-8 rounded-full ${typeColors[influencer.type]} flex items-center justify-center ring-2 ring-background`}>
              <TypeIcon className="w-4 h-4 text-white" />
            </div>
          </div>
          <div className="pb-1">
            <div className="flex items-center gap-2 flex-wrap">
              <h1 className="font-heading font-black text-2xl text-white">{influencer.name}</h1>
              <span className="text-xs bg-white/20 text-white px-2 py-0.5 rounded-full font-semibold">
                {typeLabels[influencer.type]}
              </span>
            </div>
            <p className="text-white/70 text-sm mt-0.5">@{influencer.handle}</p>
          </div>
        </div>
      </div>

      {/* ── Content card ── */}
      <div className="container mx-auto px-4 max-w-2xl -mt-12 relative z-10">
        <div className="bg-background rounded-2xl border border-border shadow-xl p-5 space-y-5">

          {/* Bio */}
          <p className="text-sm leading-relaxed">{influencer.bio}</p>

          {/* Expertise tags */}
          <div className="flex flex-wrap gap-1.5">
            {(influencer.expertise || []).map((exp) => (
              <Badge key={exp} variant="secondary" className="text-xs">{exp}</Badge>
            ))}
          </div>

          {/* Stats row */}
          <div className="grid grid-cols-4 gap-3">
            {[
              { label: "Tribe",       value: stats.tribeMembers >= 1000 ? `${(stats.tribeMembers / 1000).toFixed(1)}k` : stats.tribeMembers.toString(), icon: Users,       color: "text-blue-500" },
              { label: "Chats",       value: `${influencer.totalConversations ?? stats.tribeMembers % 900 + 100}`,                                        icon: MessageCircle, color: "text-purple-500" },
              { label: "REKO Given",  value: `${(stats.rekoDistributed / 1000).toFixed(0)}k`,                                                            icon: Zap,         color: "text-amber-500" },
              { label: "Kits",        value: stats.kitsPublished.toString(),                                                                              icon: ShoppingBag, color: "text-primary" },
            ].map((s) => (
              <div key={s.label} className="bg-secondary/40 rounded-xl p-2.5 text-center">
                <s.icon className={`w-4 h-4 ${s.color} mx-auto mb-1`} />
                <div className="font-bold text-sm">{s.value}</div>
                <div className="text-[10px] text-muted-foreground">{s.label}</div>
              </div>
            ))}
          </div>

          {/* Tabs */}
          <div className="flex border-b border-border">
            {["Kits", "GoatRanks", "Tribe"].map((tab, i) => (
              <button
                key={tab}
                onClick={() => setSelectedTabIdx(i)}
                className={`flex-1 py-2.5 text-sm font-semibold transition-colors ${
                  selectedTabIdx === i
                    ? "text-primary border-b-2 border-primary -mb-px"
                    : "text-muted-foreground hover:text-foreground"
                }`}
                data-testid={`inf-tab-${tab.toLowerCase()}`}
              >
                {tab}
              </button>
            ))}
          </div>

          {/* ── Kits Tab ── */}
          {selectedTabIdx === 0 && (
            <div className="space-y-3">
              {kits.map((kit) => (
                <motion.div
                  key={kit.id}
                  initial={{ opacity: 0, y: 8 }}
                  animate={{ opacity: 1, y: 0 }}
                  className="flex items-center gap-3 bg-secondary/30 rounded-xl overflow-hidden border border-border hover:border-primary/30 transition-colors cursor-pointer"
                  data-testid={`inf-kit-${kit.id}`}
                >
                  <img src={kit.image} alt="" className="w-16 h-16 object-cover flex-shrink-0" />
                  <div className="flex-1 min-w-0 py-2">
                    <p className="text-sm font-semibold truncate">{kit.title}</p>
                    <p className="text-xs text-muted-foreground mt-0.5">{kit.products} products</p>
                  </div>
                  <div className="flex items-center gap-1 pr-3 text-xs text-muted-foreground flex-shrink-0">
                    <Star className="w-3 h-3 text-amber-400" />
                    {kit.likes}
                  </div>
                </motion.div>
              ))}
            </div>
          )}

          {/* ── GoatRanks Tab ── */}
          {selectedTabIdx === 1 && (
            <div className="space-y-3">
              {featuredBattles.map((battle) => {
                const leader = [...battle.options].sort((a, b) => b.votes - a.votes)[0];
                const total = battle.options.reduce((s, o) => s + o.votes, 0);
                return (
                  <div key={battle.id} className="bg-secondary/30 rounded-xl border border-border p-4">
                    <div className="flex items-start justify-between gap-2 mb-3">
                      <p className="text-sm font-semibold leading-snug">{battle.title}</p>
                      <Badge variant="outline" className="text-xs flex-shrink-0">{battle.category}</Badge>
                    </div>
                    <div className="space-y-1.5">
                      {battle.options.slice(0, 3).map((opt) => {
                        const pct = total > 0 ? Math.round((opt.votes / total) * 100) : 0;
                        return (
                          <div key={opt.id} className="flex items-center gap-2">
                            <div className="flex-1 bg-border rounded-full h-1.5 overflow-hidden">
                              <div className="h-full bg-primary/60 rounded-full" style={{ width: `${pct}%` }} />
                            </div>
                            <span className="text-xs text-muted-foreground w-8 text-right tabular-nums">{pct}%</span>
                            <span className="text-xs truncate w-28 text-muted-foreground">{opt.name}</span>
                          </div>
                        );
                      })}
                    </div>
                    <p className="text-[10px] text-muted-foreground mt-2">{total.toLocaleString()} votes · Hosted by {influencer.name}</p>
                  </div>
                );
              })}
            </div>
          )}

          {/* ── Tribe Tab ── */}
          {selectedTabIdx === 2 && (
            <div className="space-y-3">
              <div className="flex items-center gap-2 mb-1">
                <Trophy className="w-4 h-4 text-amber-400" />
                <span className="text-sm font-semibold">Top Tribe Members</span>
                <Badge variant="outline" className="text-xs ml-auto">{stats.tribeMembers.toLocaleString()} total</Badge>
              </div>
              {LEADERBOARD_POOL.map((fan, rank) => (
                <motion.div
                  key={fan.handle}
                  initial={{ opacity: 0, x: -8 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ delay: rank * 0.05 }}
                  className="flex items-center gap-3 p-2.5 rounded-xl bg-secondary/30"
                >
                  <span className={`text-base w-6 text-center ${MEDAL_COLORS[rank]}`}>{MEDALS[rank] || rank + 1}</span>
                  <img src={fan.avatar} alt="" className="w-8 h-8 rounded-full flex-shrink-0" />
                  <div className="flex-1 min-w-0">
                    <p className="text-sm font-medium truncate">{fan.name}</p>
                    <p className="text-xs text-muted-foreground">{fan.handle}</p>
                  </div>
                  <div className="text-right flex-shrink-0">
                    <p className="text-sm font-bold font-mono text-primary">{fan.score.toLocaleString()}</p>
                    <p className="text-[10px] text-muted-foreground">pts</p>
                  </div>
                </motion.div>
              ))}
              <p className="text-[10px] text-muted-foreground text-center pt-1 flex items-center justify-center gap-1">
                <Zap className="w-3 h-3 text-primary" /> Points from votes, purchases & co-signs
              </p>
            </div>
          )}
        </div>
      </div>

      <BottomNav />

      {/* ── Sticky CTA bar ── */}
      <div className="fixed bottom-16 md:bottom-0 inset-x-0 z-40 bg-background/95 backdrop-blur border-t border-border">
        <div className="container mx-auto px-4 max-w-2xl py-3 flex gap-3">
          <Button
            className="flex-1 gap-2 bg-primary text-white"
            disabled={startChatMutation.isPending && !askOpen}
            onClick={() => startChatMutation.mutate(undefined)}
            data-testid="button-inf-chat"
          >
            {startChatMutation.isPending && !askOpen ? (
              <Loader2 className="w-4 h-4 animate-spin" />
            ) : (
              <><Sparkles className="w-4 h-4" /> Chat with {influencer.name.split(" ")[0]}</>
            )}
          </Button>
          <Button
            variant="outline"
            className="gap-2"
            onClick={() => setAskOpen(true)}
            data-testid="button-inf-ask"
          >
            <HelpCircle className="w-4 h-4" /> Ask
          </Button>
        </div>
      </div>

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
                    <Button variant="ghost" size="sm" disabled={askSubmitting} onClick={() => { setAskOpen(false); setAskQuestion(""); }}>Cancel</Button>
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

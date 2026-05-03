import { useState, useEffect, useRef } from "react";
import { useRoute, useLocation, Link } from "wouter";
import { motion, AnimatePresence } from "framer-motion";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { Navbar } from "../components/Navbar";
import { BottomNav } from "../components/BottomNav";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card, CardContent } from "@/components/ui/card";
import { Avatar, AvatarImage, AvatarFallback } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import {
  MessageCircle,
  Send,
  Loader2,
  ArrowLeft,
  Sparkles,
  MapPin,
  ChefHat,
  Package,
  Users,
  Bot,
  Clock,
  Trophy,
  HelpCircle,
  ChevronDown,
  ChevronUp,
  Zap,
} from "lucide-react";

interface VirtualInfluencer {
  id: string;
  name: string;
  handle: string;
  avatar: string | null;
  bio: string;
  type: "food_expert" | "product_curator" | "community_host";
  personality: string;
  expertise: string[];
  totalConversations: number;
}

interface Message {
  id: string;
  conversationId: string;
  role: "user" | "assistant";
  content: string;
  createdAt: string;
}

interface Conversation {
  id: string;
  userId: string;
  influencerId: string;
  title: string | null;
  messageCount: number;
  lastMessageAt: string;
  messages?: Message[];
  influencer?: VirtualInfluencer;
}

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

// ── Drop schedule helpers ────────────────────────────────────────────────────

const DROP_TITLES = [
  "Winter Streetwear Kit",
  "Best NYC Eats — Rank Battle",
  "Morning Glow Routine Drop",
  "Most Hyped Sneakers 2025",
  "Budget Tech Picks",
  "Travel Gems: Asia Edition",
  "Weekly Tribe Challenge",
];

const DROP_TYPES = ["Kit Drop", "Rank Battle", "Q&A Session"] as const;

function getDropSchedule(infs: VirtualInfluencer[]) {
  return infs.map((inf, i) => ({
    influencer: inf,
    title: DROP_TITLES[i % DROP_TITLES.length],
    type: DROP_TYPES[i % DROP_TYPES.length],
    dropAt: Date.now() + (i + 1) * 3_600_000 + i * 720_000,
  }));
}

function formatCountdown(ms: number) {
  if (ms <= 0) return "LIVE";
  const h = Math.floor(ms / 3_600_000);
  const m = Math.floor((ms % 3_600_000) / 60_000);
  const s = Math.floor((ms % 60_000) / 1_000);
  if (h > 0) return `${h}h ${m}m`;
  if (m > 0) return `${m}m ${s}s`;
  return `${s}s`;
}

// ── Mock Tribe Leaderboard data ──────────────────────────────────────────────

const MOCK_LEADERBOARD = [
  [
    { name: "Jordan K.", handle: "@jkwrites", avatar: "https://i.pravatar.cc/300?img=4", score: 4820 },
    { name: "Maya T.", handle: "@mayat", avatar: "https://i.pravatar.cc/300?img=10", score: 3610 },
    { name: "Chris B.", handle: "@chrisb", avatar: "https://i.pravatar.cc/300?img=18", score: 2990 },
    { name: "Anya R.", handle: "@anyar", avatar: "https://i.pravatar.cc/300?img=21", score: 2150 },
    { name: "Sam L.", handle: "@saml", avatar: "https://i.pravatar.cc/300?img=24", score: 1840 },
  ],
  [
    { name: "Derek W.", handle: "@derekw", avatar: "https://i.pravatar.cc/300?img=28", score: 5200 },
    { name: "Priya M.", handle: "@priyam", avatar: "https://i.pravatar.cc/300?img=46", score: 4100 },
    { name: "Alex S.", handle: "@alexs", avatar: "https://i.pravatar.cc/300?img=49", score: 3370 },
    { name: "Liv C.", handle: "@livc", avatar: "https://i.pravatar.cc/300?img=67", score: 2880 },
    { name: "Marcus D.", handle: "@marcusd", avatar: "https://i.pravatar.cc/300?img=68", score: 2020 },
  ],
  [
    { name: "Keisha L.", handle: "@keishal", avatar: "https://i.pravatar.cc/300?img=70", score: 6100 },
    { name: "Ryan P.", handle: "@ryanp", avatar: "https://i.pravatar.cc/300?img=9", score: 4440 },
    { name: "Zoe H.", handle: "@zoeh", avatar: "https://i.pravatar.cc/300?img=12", score: 3800 },
    { name: "Nate G.", handle: "@nateg", avatar: "https://i.pravatar.cc/300?img=16", score: 2650 },
    { name: "Tara J.", handle: "@taraj", avatar: "https://i.pravatar.cc/300?img=22", score: 1990 },
  ],
];

function getMockLeaderboard(idx: number) {
  return MOCK_LEADERBOARD[idx % MOCK_LEADERBOARD.length];
}

const RANK_COLORS = ["text-amber-400", "text-slate-400", "text-amber-700", "text-muted-foreground", "text-muted-foreground"];
const RANK_MEDALS = ["🥇", "🥈", "🥉", "", ""];

// ─────────────────────────────────────────────────────────────────────────────

export default function Chat() {
  const [, setLocation] = useLocation();
  const [match, params] = useRoute("/chat/:conversationId");
  const conversationId = match ? params?.conversationId : null;

  const [messageInput, setMessageInput] = useState("");
  const [selectedInfluencer, setSelectedInfluencer] = useState<VirtualInfluencer | null>(null);
  const messagesEndRef = useRef<HTMLDivElement>(null);
  const queryClient = useQueryClient();

  // Ask the GOAT state
  const askQuestionRef = useRef<string>("");
  const [askInfluencer, setAskInfluencer] = useState<VirtualInfluencer | null>(null);
  const [askQuestion, setAskQuestion] = useState("");
  const [askSubmitting, setAskSubmitting] = useState(false);

  // Drops countdown state
  const [now, setNow] = useState(Date.now());
  const [dropSchedule, setDropSchedule] = useState<ReturnType<typeof getDropSchedule>>([]);

  // Tribe leaderboard per influencer
  const [expandedLeaderboard, setExpandedLeaderboard] = useState<string | null>(null);

  // Countdown ticker
  useEffect(() => {
    const timer = setInterval(() => setNow(Date.now()), 1000);
    return () => clearInterval(timer);
  }, []);

  // Fetch the real current user ID from the DB
  const { data: currentUser } = useQuery<{ id: string; name: string; handle: string }>({
    queryKey: ["/api/users/me"],
  });
  const currentUserId = currentUser?.id;

  const { data: influencers = [], isLoading: loadingInfluencers } = useQuery<VirtualInfluencer[]>({
    queryKey: ["/api/influencers"],
  });

  // Initialise drop schedule once influencers are loaded
  useEffect(() => {
    if (influencers.length > 0 && dropSchedule.length === 0) {
      setDropSchedule(getDropSchedule(influencers));
    }
  }, [influencers]);

  const { data: conversations = [] } = useQuery<Conversation[]>({
    queryKey: ["/api/conversations", currentUserId],
    queryFn: async () => {
      const res = await fetch(`/api/conversations?userId=${currentUserId}`);
      return res.json();
    },
    enabled: !!currentUserId,
  });

  const { data: activeConversation } = useQuery<Conversation>({
    queryKey: ["/api/conversations", conversationId],
    queryFn: async () => {
      const res = await fetch(`/api/conversations/${conversationId}`);
      return res.json();
    },
    enabled: !!conversationId,
  });

  const startConversationMutation = useMutation({
    mutationFn: async (influencerId: string) => {
      const res = await fetch("/api/conversations", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          userId: currentUserId,
          influencerId,
          context: {
            userLocation: { lat: 42.3601, lng: -71.0589, locality: "Boston" },
          },
        }),
      });
      return res.json();
    },
    onSuccess: async (data) => {
      queryClient.invalidateQueries({ queryKey: ["/api/conversations"] });
      const initialQ = askQuestionRef.current;
      if (initialQ) {
        askQuestionRef.current = "";
        try {
          await fetch(`/api/conversations/${data.conversation.id}/messages`, {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ userId: currentUserId, content: initialQ }),
          });
        } catch {}
        setAskInfluencer(null);
        setAskQuestion("");
        setAskSubmitting(false);
      }
      setLocation(`/chat/${data.conversation.id}`);
    },
  });

  const sendMessageMutation = useMutation({
    mutationFn: async ({ conversationId, content }: { conversationId: string; content: string }) => {
      const res = await fetch(`/api/conversations/${conversationId}/messages`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          userId: currentUserId,
          content,
        }),
      });
      return res.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/conversations", conversationId] });
      setMessageInput("");
    },
  });

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [activeConversation?.messages]);

  const handleSendMessage = () => {
    if (!messageInput.trim() || !conversationId) return;
    sendMessageMutation.mutate({ conversationId, content: messageInput });
  };

  const handleKeyPress = (e: React.KeyboardEvent) => {
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault();
      handleSendMessage();
    }
  };

  const handleStartChat = (influencer: VirtualInfluencer) => {
    setSelectedInfluencer(influencer);
    startConversationMutation.mutate(influencer.id);
  };

  const handleAskGoat = (influencer: VirtualInfluencer, question: string) => {
    if (!question.trim()) return;
    setAskSubmitting(true);
    askQuestionRef.current = question.trim();
    setSelectedInfluencer(influencer);
    startConversationMutation.mutate(influencer.id);
  };

  // ── Active conversation view ──────────────────────────────────────────────

  if (conversationId && activeConversation) {
    const influencer = influencers.find((i) => i.id === activeConversation.influencerId);
    const TypeIcon = influencer ? typeIcons[influencer.type] : Bot;

    return (
      <div className="min-h-screen bg-background flex flex-col">
        <div className="sticky top-0 z-50 bg-background border-b">
          <div className="container mx-auto px-4 py-3 flex items-center gap-3">
            <Button
              variant="ghost"
              size="icon"
              onClick={() => setLocation("/chat")}
              data-testid="button-back-to-chats"
            >
              <ArrowLeft className="w-5 h-5" />
            </Button>

            {influencer && (
              <div className="flex items-center gap-3 flex-1">
                <div className="relative">
                  <Avatar className="w-10 h-10">
                    <AvatarImage src={influencer.avatar || undefined} />
                    <AvatarFallback>{influencer.name[0]}</AvatarFallback>
                  </Avatar>
                  <div
                    className={`absolute -bottom-1 -right-1 w-4 h-4 rounded-full ${typeColors[influencer.type]} flex items-center justify-center`}
                  >
                    <TypeIcon className="w-2.5 h-2.5 text-white" />
                  </div>
                </div>
                <div>
                  <h2 className="font-semibold text-sm">{influencer.name}</h2>
                  <p className="text-xs text-muted-foreground">@{influencer.handle}</p>
                </div>
              </div>
            )}
          </div>
        </div>

        <div className="flex-1 overflow-y-auto px-4 py-4 pb-32">
          <div className="max-w-2xl mx-auto space-y-4">
            <AnimatePresence mode="popLayout">
              {activeConversation.messages?.map((message, index) => (
                <motion.div
                  key={message.id}
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: index * 0.05 }}
                  className={`flex ${message.role === "user" ? "justify-end" : "justify-start"}`}
                >
                  <div className={`flex gap-2 max-w-[85%] ${message.role === "user" ? "flex-row-reverse" : ""}`}>
                    {message.role === "assistant" && influencer && (
                      <Avatar className="w-8 h-8 flex-shrink-0">
                        <AvatarImage src={influencer.avatar || undefined} />
                        <AvatarFallback>{influencer.name[0]}</AvatarFallback>
                      </Avatar>
                    )}
                    <div
                      className={`rounded-2xl px-4 py-2 ${
                        message.role === "user"
                          ? "bg-primary text-primary-foreground rounded-tr-sm"
                          : "bg-secondary rounded-tl-sm"
                      }`}
                      data-testid={`message-${message.role}-${index}`}
                    >
                      <p className="text-sm whitespace-pre-wrap">{message.content}</p>
                    </div>
                  </div>
                </motion.div>
              ))}
            </AnimatePresence>

            {sendMessageMutation.isPending && (
              <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                className="flex justify-start"
              >
                <div className="flex gap-2 items-center">
                  <Avatar className="w-8 h-8">
                    <AvatarImage src={influencer?.avatar || undefined} />
                    <AvatarFallback>{influencer?.name[0]}</AvatarFallback>
                  </Avatar>
                  <div className="bg-secondary rounded-2xl rounded-tl-sm px-4 py-3">
                    <div className="flex gap-1">
                      <span className="w-2 h-2 bg-muted-foreground/50 rounded-full animate-bounce" style={{ animationDelay: "0ms" }} />
                      <span className="w-2 h-2 bg-muted-foreground/50 rounded-full animate-bounce" style={{ animationDelay: "150ms" }} />
                      <span className="w-2 h-2 bg-muted-foreground/50 rounded-full animate-bounce" style={{ animationDelay: "300ms" }} />
                    </div>
                  </div>
                </div>
              </motion.div>
            )}

            <div ref={messagesEndRef} />
          </div>
        </div>

        <div className="fixed bottom-0 left-0 right-0 bg-background border-t p-4 pb-20 md:pb-4">
          <div className="max-w-2xl mx-auto flex gap-2">
            <Input
              placeholder="Type a message..."
              value={messageInput}
              onChange={(e) => setMessageInput(e.target.value)}
              onKeyPress={handleKeyPress}
              disabled={sendMessageMutation.isPending}
              className="flex-1"
              data-testid="input-chat-message"
            />
            <Button
              onClick={handleSendMessage}
              disabled={!messageInput.trim() || sendMessageMutation.isPending}
              data-testid="button-send-message"
            >
              {sendMessageMutation.isPending ? (
                <Loader2 className="w-4 h-4 animate-spin" />
              ) : (
                <Send className="w-4 h-4" />
              )}
            </Button>
          </div>
        </div>
      </div>
    );
  }

  // ── Influencer selection view ─────────────────────────────────────────────

  return (
    <div className="min-h-screen bg-background pb-20 md:pb-0">
      <Navbar />

      <main className="container mx-auto px-4 py-6">
        <div className="max-w-2xl mx-auto">
          <div className="flex items-center gap-3 mb-6">
            <div className="w-12 h-12 rounded-full bg-gradient-to-br from-primary to-purple-500 flex items-center justify-center">
              <MessageCircle className="w-6 h-6 text-white" />
            </div>
            <div>
              <h1 className="text-2xl font-heading font-bold">Chat</h1>
              <p className="text-sm text-muted-foreground">Talk to our virtual influencers</p>
            </div>
          </div>

          {/* ── Upcoming Drops ── */}
          {dropSchedule.length > 0 && (
            <div className="mb-7">
              <div className="flex items-center gap-2 mb-3">
                <span className="w-2 h-2 rounded-full bg-primary animate-pulse" />
                <h2 className="text-xs font-bold uppercase tracking-widest text-muted-foreground">
                  Upcoming Drops
                </h2>
              </div>
              <div className="flex gap-3 overflow-x-auto pb-2 scrollbar-hide -mx-4 px-4">
                {dropSchedule.map((drop) => {
                  const ms = drop.dropAt - now;
                  const isLive = ms <= 0;
                  return (
                    <motion.div
                      key={drop.influencer.id}
                      whileHover={{ scale: 1.02 }}
                      whileTap={{ scale: 0.98 }}
                      className={`flex-shrink-0 w-52 rounded-2xl border p-3 cursor-pointer transition-colors ${
                        isLive
                          ? "bg-primary/10 border-primary/40"
                          : "bg-secondary/40 border-border hover:border-primary/30"
                      }`}
                      onClick={() => handleStartChat(drop.influencer)}
                      data-testid={`drop-card-${drop.influencer.id}`}
                    >
                      <div className="flex items-center gap-2 mb-2">
                        <Avatar className="w-8 h-8 flex-shrink-0">
                          <AvatarImage src={drop.influencer.avatar || undefined} />
                          <AvatarFallback>{drop.influencer.name[0]}</AvatarFallback>
                        </Avatar>
                        <div className="min-w-0 flex-1">
                          <p className="text-xs font-semibold truncate leading-tight">{drop.influencer.name}</p>
                          <Badge
                            variant="outline"
                            className={`text-[9px] px-1.5 py-0 leading-4 ${
                              isLive ? "text-primary border-primary/40" : "text-muted-foreground"
                            }`}
                          >
                            {isLive ? "🔴 LIVE" : drop.type}
                          </Badge>
                        </div>
                      </div>
                      <p className="text-xs font-medium text-foreground truncate mb-2 leading-tight">
                        {drop.title}
                      </p>
                      <div className="flex items-center gap-1">
                        <Clock className="w-3 h-3 text-muted-foreground flex-shrink-0" />
                        <span
                          className={`text-xs font-bold font-mono tracking-tight ${
                            isLive ? "text-primary" : "text-muted-foreground"
                          }`}
                        >
                          {isLive ? "NOW" : formatCountdown(ms)}
                        </span>
                      </div>
                    </motion.div>
                  );
                })}
              </div>
            </div>
          )}

          {/* ── Recent Conversations ── */}
          {conversations.length > 0 && (
            <div className="mb-8">
              <h2 className="text-lg font-semibold mb-3">Recent Conversations</h2>
              <div className="space-y-2">
                {conversations.map((conv) => {
                  const influencer = conv.influencer || influencers.find((i) => i.id === conv.influencerId);
                  const TypeIcon = influencer ? typeIcons[influencer.type] : Bot;

                  return (
                    <Card
                      key={conv.id}
                      className="cursor-pointer hover:bg-secondary/50 transition-colors"
                      onClick={() => setLocation(`/chat/${conv.id}`)}
                      data-testid={`conversation-${conv.id}`}
                    >
                      <CardContent className="p-4">
                        <div className="flex items-center gap-3">
                          <div className="relative">
                            <Avatar className="w-12 h-12">
                              <AvatarImage src={influencer?.avatar || undefined} />
                              <AvatarFallback>{influencer?.name?.[0] || "?"}</AvatarFallback>
                            </Avatar>
                            <div
                              className={`absolute -bottom-1 -right-1 w-5 h-5 rounded-full ${typeColors[influencer?.type || "community_host"]} flex items-center justify-center`}
                            >
                              <TypeIcon className="w-3 h-3 text-white" />
                            </div>
                          </div>
                          <div className="flex-1 min-w-0">
                            <h3 className="font-semibold">{influencer?.name || "Unknown"}</h3>
                            <p className="text-sm text-muted-foreground truncate">
                              {conv.messageCount} messages
                            </p>
                          </div>
                          <span className="text-xs text-muted-foreground">
                            {new Date(conv.lastMessageAt).toLocaleDateString()}
                          </span>
                        </div>
                      </CardContent>
                    </Card>
                  );
                })}
              </div>
            </div>
          )}

          {/* ── Influencer Cards ── */}
          <h2 className="text-lg font-semibold mb-3">
            {conversations.length > 0 ? "Start a New Chat" : "Choose an Influencer"}
          </h2>

          {loadingInfluencers ? (
            <div className="flex justify-center py-8">
              <Loader2 className="w-6 h-6 animate-spin text-primary" />
            </div>
          ) : (
            <div className="grid gap-4">
              {influencers.map((influencer, infIdx) => {
                const TypeIcon = typeIcons[influencer.type];
                const leaderboardExpanded = expandedLeaderboard === influencer.id;
                const leaderboard = getMockLeaderboard(infIdx);

                return (
                  <motion.div
                    key={influencer.id}
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    whileHover={{ scale: 1.005 }}
                  >
                    <Card className="overflow-hidden hover:border-primary/40 transition-all">
                      <CardContent className="p-4">
                        <div className="flex gap-4">
                          <Link
                            href={`/creator/${influencer.handle}`}
                            className="flex gap-4 flex-1 min-w-0 hover:opacity-90 transition-opacity"
                            data-testid={`link-inf-profile-${influencer.handle}`}
                          >
                            <div className="relative flex-shrink-0">
                              <Avatar className="w-16 h-16">
                                <AvatarImage src={influencer.avatar || undefined} />
                                <AvatarFallback className="text-lg">{influencer.name[0]}</AvatarFallback>
                              </Avatar>
                              <div
                                className={`absolute -bottom-1 -right-1 w-6 h-6 rounded-full ${typeColors[influencer.type]} flex items-center justify-center ring-2 ring-background`}
                              >
                                <TypeIcon className="w-3.5 h-3.5 text-white" />
                              </div>
                            </div>

                            <div className="flex-1 min-w-0">
                              <div className="flex items-center gap-2 mb-1">
                                <h3 className="font-semibold">{influencer.name}</h3>
                                <Badge variant="secondary" className="text-xs">
                                  {typeLabels[influencer.type]}
                                </Badge>
                              </div>
                              <p className="text-sm text-muted-foreground">@{influencer.handle}</p>
                              <p className="text-sm mt-2 line-clamp-2">{influencer.bio}</p>

                              <div className="flex flex-wrap gap-1 mt-2">
                                {influencer.expertise?.slice(0, 3).map((exp) => (
                                  <Badge key={exp} variant="outline" className="text-xs">
                                    {exp}
                                  </Badge>
                                ))}
                              </div>
                            </div>
                          </Link>

                          {/* Action buttons */}
                          <div className="flex-shrink-0 flex flex-col gap-2">
                            <Button
                              size="sm"
                              disabled={startConversationMutation.isPending}
                              onClick={() => handleStartChat(influencer)}
                              data-testid={`button-chat-${influencer.handle}`}
                            >
                              {startConversationMutation.isPending && selectedInfluencer?.id === influencer.id ? (
                                <Loader2 className="w-4 h-4 animate-spin" />
                              ) : (
                                <>
                                  <Sparkles className="w-4 h-4 mr-1" />
                                  Chat
                                </>
                              )}
                            </Button>
                            <Button
                              size="sm"
                              variant="outline"
                              disabled={startConversationMutation.isPending}
                              onClick={() => setAskInfluencer(influencer)}
                              className="gap-1 text-xs"
                              data-testid={`button-ask-${influencer.handle}`}
                            >
                              <HelpCircle className="w-3.5 h-3.5" />
                              Ask
                            </Button>
                          </div>
                        </div>

                        {/* ── Tribe Leaderboard ── */}
                        <div className="mt-3 pt-3 border-t border-border/50">
                          <button
                            onClick={() =>
                              setExpandedLeaderboard(leaderboardExpanded ? null : influencer.id)
                            }
                            className="flex items-center gap-2 text-xs text-muted-foreground hover:text-foreground transition-colors w-full"
                            data-testid={`leaderboard-toggle-${influencer.id}`}
                          >
                            <Trophy className="w-3.5 h-3.5 text-amber-400" />
                            <span className="font-semibold">Top Fans</span>
                            <span className="text-[10px] text-primary ml-1">
                              {leaderboard[0].score.toLocaleString()} pts leader
                            </span>
                            {leaderboardExpanded ? (
                              <ChevronUp className="w-3.5 h-3.5 ml-auto" />
                            ) : (
                              <ChevronDown className="w-3.5 h-3.5 ml-auto" />
                            )}
                          </button>

                          <AnimatePresence>
                            {leaderboardExpanded && (
                              <motion.div
                                initial={{ opacity: 0, height: 0 }}
                                animate={{ opacity: 1, height: "auto" }}
                                exit={{ opacity: 0, height: 0 }}
                                transition={{ duration: 0.2 }}
                                className="overflow-hidden"
                              >
                                <div className="pt-3 space-y-2.5">
                                  {leaderboard.map((fan, rank) => (
                                    <div key={fan.handle} className="flex items-center gap-2.5">
                                      <span className={`text-sm w-5 text-center ${RANK_COLORS[rank]}`}>
                                        {RANK_MEDALS[rank] || rank + 1}
                                      </span>
                                      <img
                                        src={fan.avatar}
                                        alt=""
                                        className="w-6 h-6 rounded-full flex-shrink-0"
                                      />
                                      <span className="text-xs font-medium flex-1 truncate">{fan.name}</span>
                                      <span className="text-xs font-mono font-bold text-primary">
                                        {fan.score.toLocaleString()}
                                      </span>
                                      <span className="text-[10px] text-muted-foreground">pts</span>
                                    </div>
                                  ))}
                                  <div className="pt-1 flex items-center gap-1.5 text-[10px] text-muted-foreground">
                                    <Zap className="w-3 h-3 text-primary" />
                                    <span>Points from votes, purchases & co-signs</span>
                                  </div>
                                </div>
                              </motion.div>
                            )}
                          </AnimatePresence>
                        </div>
                      </CardContent>
                    </Card>
                  </motion.div>
                );
              })}
            </div>
          )}
        </div>
      </main>

      <BottomNav />

      {/* ── Ask the GOAT Bottom Sheet ── */}
      <AnimatePresence>
        {askInfluencer && (
          <>
            <motion.div
              key="ask-backdrop"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="fixed inset-0 z-50 bg-black/50 backdrop-blur-sm"
              onClick={() => {
                if (!askSubmitting) {
                  setAskInfluencer(null);
                  setAskQuestion("");
                }
              }}
            />
            <motion.div
              key="ask-sheet"
              initial={{ opacity: 0, y: 60 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: 60 }}
              transition={{ type: "spring", stiffness: 380, damping: 38 }}
              className="fixed bottom-0 left-0 right-0 z-50 bg-background rounded-t-2xl border-t border-border shadow-2xl"
              style={{ maxWidth: 640, margin: "0 auto" }}
            >
              {/* Drag handle */}
              <div className="flex justify-center pt-3 pb-1">
                <div className="w-10 h-1 rounded-full bg-border" />
              </div>

              <div className="px-5 pb-8 pt-3">
                {/* Influencer info */}
                <div className="flex items-center gap-3 mb-5">
                  <div className="relative">
                    <Avatar className="w-14 h-14">
                      <AvatarImage src={askInfluencer.avatar || undefined} />
                      <AvatarFallback className="text-lg">{askInfluencer.name[0]}</AvatarFallback>
                    </Avatar>
                    <div className="absolute -bottom-1 -right-1 w-5 h-5 rounded-full bg-primary flex items-center justify-center ring-2 ring-background">
                      <HelpCircle className="w-3 h-3 text-white" />
                    </div>
                  </div>
                  <div>
                    <h3 className="font-heading font-bold text-lg">Ask {askInfluencer.name}</h3>
                    <p className="text-xs text-muted-foreground">
                      24h Q&A window · AI-powered response
                    </p>
                    <Badge variant="secondary" className="text-xs mt-1">
                      {typeLabels[askInfluencer.type]}
                    </Badge>
                  </div>
                </div>

                {/* Question input */}
                <textarea
                  autoFocus
                  value={askQuestion}
                  onChange={(e) => setAskQuestion(e.target.value.slice(0, 280))}
                  placeholder={`What do you want to ask ${askInfluencer.name}? Be specific for the best answer.`}
                  rows={3}
                  className="w-full text-sm rounded-xl border border-border bg-secondary/30 px-4 py-3 focus:outline-none focus:ring-2 focus:ring-primary resize-none placeholder:text-muted-foreground/50 mb-3"
                  data-testid="input-ask-question"
                />

                <div className="flex items-center justify-between">
                  <span
                    className={`text-xs tabular-nums ${
                      askQuestion.length >= 260 ? "text-amber-500" : "text-muted-foreground"
                    }`}
                  >
                    {askQuestion.length}/280
                  </span>
                  <div className="flex gap-2">
                    <Button
                      variant="ghost"
                      size="sm"
                      disabled={askSubmitting}
                      onClick={() => {
                        setAskInfluencer(null);
                        setAskQuestion("");
                      }}
                    >
                      Cancel
                    </Button>
                    <Button
                      size="sm"
                      disabled={!askQuestion.trim() || askSubmitting}
                      onClick={() => handleAskGoat(askInfluencer, askQuestion)}
                      className="gap-2 bg-primary text-white"
                      data-testid="button-submit-ask"
                    >
                      {askSubmitting ? (
                        <>
                          <Loader2 className="w-4 h-4 animate-spin" />
                          Connecting…
                        </>
                      ) : (
                        <>
                          <HelpCircle className="w-4 h-4" />
                          Ask the GOAT
                        </>
                      )}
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

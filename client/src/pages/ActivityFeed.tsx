import { useState, useEffect } from "react";
import { motion } from "framer-motion";
import { Navbar } from "@/components/Navbar";
import { BottomNav } from "@/components/BottomNav";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Link } from "wouter";
import {
  Heart, UserPlus, ShoppingBag, Zap, Trophy, MessageSquare,
  Bell, BellOff, Check, ArrowLeft,
} from "lucide-react";
import { currentUser } from "@/lib/mockData";

const READ_KEY = "goatlist_activity_read_v1";

type ActivityType = "co_sign" | "follow" | "kit_view" | "kit_purchase" | "rank_vote" | "reko_earned";

interface ActivityEvent {
  id: string;
  type: ActivityType;
  actor: { name: string; handle: string; avatar: string };
  subject?: string;
  rekoAmount?: number;
  ts: number;
}

const MOCK_ACTIVITIES: ActivityEvent[] = [
  {
    id: "act-1",
    type: "co_sign",
    actor: { name: "Jordan Reeves", handle: "@jordanr", avatar: "https://i.pravatar.cc/150?img=11" },
    subject: "Ultimate Home Office Setup",
    ts: Date.now() - 1000 * 60 * 5,
  },
  {
    id: "act-2",
    type: "follow",
    actor: { name: "Priya Kapoor", handle: "@priyak", avatar: "https://i.pravatar.cc/150?img=47" },
    ts: Date.now() - 1000 * 60 * 22,
  },
  {
    id: "act-3",
    type: "reko_earned",
    actor: { name: "Goatlist", handle: "@goatlist", avatar: "https://i.pravatar.cc/150?img=3" },
    subject: "Best Running Shoe? battle",
    rekoAmount: 25,
    ts: Date.now() - 1000 * 60 * 45,
  },
  {
    id: "act-4",
    type: "kit_purchase",
    actor: { name: "Marcus Webb", handle: "@marcusw", avatar: "https://i.pravatar.cc/150?img=57" },
    subject: "My Tech Stack 2025",
    rekoAmount: 50,
    ts: Date.now() - 1000 * 60 * 90,
  },
  {
    id: "act-5",
    type: "rank_vote",
    actor: { name: "Sofia Alves", handle: "@sofiaa", avatar: "https://i.pravatar.cc/150?img=25" },
    subject: "GOAT of NBA All Time?",
    ts: Date.now() - 1000 * 60 * 60 * 3,
  },
  {
    id: "act-6",
    type: "co_sign",
    actor: { name: "Tyler Chen", handle: "@tylerchen", avatar: "https://i.pravatar.cc/150?img=33" },
    subject: "Minimal Desk Setup",
    ts: Date.now() - 1000 * 60 * 60 * 5,
  },
  {
    id: "act-7",
    type: "follow",
    actor: { name: "Aaliyah Ross", handle: "@aaliyahr", avatar: "https://i.pravatar.cc/150?img=49" },
    ts: Date.now() - 1000 * 60 * 60 * 8,
  },
  {
    id: "act-8",
    type: "kit_view",
    actor: { name: "Devante Miles", handle: "@devante", avatar: "https://i.pravatar.cc/150?img=12" },
    subject: "Ultimate Home Office Setup",
    ts: Date.now() - 1000 * 60 * 60 * 22,
  },
  {
    id: "act-9",
    type: "reko_earned",
    actor: { name: "Goatlist", handle: "@goatlist", avatar: "https://i.pravatar.cc/150?img=3" },
    subject: "Daily login streak — Day 3",
    rekoAmount: 15,
    ts: Date.now() - 1000 * 60 * 60 * 24,
  },
  {
    id: "act-10",
    type: "co_sign",
    actor: { name: "Naomi Pascal", handle: "@naomip", avatar: "https://i.pravatar.cc/150?img=44" },
    subject: "Skincare Routine Essentials",
    ts: Date.now() - 1000 * 60 * 60 * 26,
  },
  {
    id: "act-11",
    type: "rank_vote",
    actor: { name: "Chris Vega", handle: "@chrisv", avatar: "https://i.pravatar.cc/150?img=17" },
    subject: "Best Wireless Earbuds?",
    ts: Date.now() - 1000 * 60 * 60 * 48,
  },
  {
    id: "act-12",
    type: "kit_purchase",
    actor: { name: "Isabelle Fontaine", handle: "@isabellef", avatar: "https://i.pravatar.cc/150?img=29" },
    subject: "Photography Essentials",
    rekoAmount: 50,
    ts: Date.now() - 1000 * 60 * 60 * 52,
  },
];

function typeConfig(type: ActivityType) {
  switch (type) {
    case "co_sign":      return { icon: MessageSquare, color: "bg-blue-500/10 text-blue-500",   label: "Co-Signed your kit" };
    case "follow":       return { icon: UserPlus,      color: "bg-purple-500/10 text-purple-500", label: "Started following you" };
    case "kit_view":     return { icon: ShoppingBag,   color: "bg-primary/10 text-primary",      label: "Viewed your kit" };
    case "kit_purchase": return { icon: Trophy,        color: "bg-amber-500/10 text-amber-500",  label: "Purchased from your kit" };
    case "rank_vote":    return { icon: Zap,           color: "bg-orange-500/10 text-orange-500",label: "Voted on your GoatRank" };
    case "reko_earned":  return { icon: Zap,           color: "bg-green-500/10 text-green-500",  label: "REKO earned" };
  }
}

function formatTime(ts: number) {
  const diff = Math.floor((Date.now() - ts) / 1000);
  if (diff < 60)   return `${diff}s ago`;
  if (diff < 3600) return `${Math.floor(diff / 60)}m ago`;
  if (diff < 86400) return `${Math.floor(diff / 3600)}h ago`;
  return `${Math.floor(diff / 86400)}d ago`;
}

function groupByDay(events: ActivityEvent[]) {
  const groups: { label: string; items: ActivityEvent[] }[] = [];
  const todayCutoff = new Date(); todayCutoff.setHours(0, 0, 0, 0);
  const yesterdayCutoff = new Date(todayCutoff.getTime() - 864e5);
  const weekCutoff = new Date(todayCutoff.getTime() - 6 * 864e5);

  const today    = events.filter(e => e.ts >= todayCutoff.getTime());
  const yesterday = events.filter(e => e.ts >= yesterdayCutoff.getTime() && e.ts < todayCutoff.getTime());
  const thisWeek  = events.filter(e => e.ts >= weekCutoff.getTime() && e.ts < yesterdayCutoff.getTime());
  const older     = events.filter(e => e.ts < weekCutoff.getTime());

  if (today.length)     groups.push({ label: "Today",     items: today });
  if (yesterday.length) groups.push({ label: "Yesterday", items: yesterday });
  if (thisWeek.length)  groups.push({ label: "This Week", items: thisWeek });
  if (older.length)     groups.push({ label: "Earlier",   items: older });
  return groups;
}

export default function ActivityFeed() {
  const [readIds, setReadIds] = useState<Set<string>>(new Set());
  const [dismissed, setDismissed] = useState(false);

  useEffect(() => {
    try {
      const stored: string[] = JSON.parse(localStorage.getItem(READ_KEY) || "[]");
      setReadIds(new Set(stored));
    } catch {}
  }, []);

  function markAllRead() {
    const allIds = MOCK_ACTIVITIES.map(a => a.id);
    setReadIds(new Set(allIds));
    localStorage.setItem(READ_KEY, JSON.stringify(allIds));
    setDismissed(true);
  }

  function markRead(id: string) {
    setReadIds(prev => {
      const next = new Set(prev);
      next.add(id);
      localStorage.setItem(READ_KEY, JSON.stringify([...next]));
      return next;
    });
  }

  const unreadCount = MOCK_ACTIVITIES.filter(a => !readIds.has(a.id)).length;
  const groups = groupByDay(MOCK_ACTIVITIES);

  return (
    <div className="min-h-screen bg-background pb-20 md:pb-0">
      <Navbar />

      <main className="container mx-auto px-4 py-6 max-w-2xl">
        {/* Header */}
        <div className="flex items-center gap-3 mb-6">
          <Link href="/">
            <Button variant="ghost" size="icon" className="h-9 w-9" data-testid="activity-back">
              <ArrowLeft className="w-4 h-4" />
            </Button>
          </Link>
          <div className="flex-1">
            <div className="flex items-center gap-2">
              <h1 className="font-heading font-bold text-xl">Activity</h1>
              {unreadCount > 0 && !dismissed && (
                <Badge className="bg-primary text-white text-xs px-2 h-5">
                  {unreadCount} new
                </Badge>
              )}
            </div>
            <p className="text-xs text-muted-foreground mt-0.5">
              What's happening around your content
            </p>
          </div>
          {unreadCount > 0 && !dismissed && (
            <Button
              variant="outline"
              size="sm"
              className="gap-1.5 text-xs"
              onClick={markAllRead}
              data-testid="button-mark-all-read"
            >
              <Check className="w-3.5 h-3.5" /> Mark all read
            </Button>
          )}
        </div>

        {/* Stats bar */}
        <div className="grid grid-cols-3 gap-3 mb-6">
          {[
            { label: "Co-Signs",     value: MOCK_ACTIVITIES.filter(a => a.type === "co_sign").length,     color: "text-blue-500" },
            { label: "New Followers",value: MOCK_ACTIVITIES.filter(a => a.type === "follow").length,      color: "text-purple-500" },
            { label: "REKO Earned",  value: MOCK_ACTIVITIES.filter(a => a.rekoAmount).reduce((s, a) => s + (a.rekoAmount || 0), 0), color: "text-green-500" },
          ].map(stat => (
            <div key={stat.label} className="bg-secondary/40 rounded-xl p-3 text-center">
              <div className={`font-heading font-bold text-xl ${stat.color}`}>{stat.value}</div>
              <div className="text-xs text-muted-foreground mt-0.5">{stat.label}</div>
            </div>
          ))}
        </div>

        {/* Activity groups */}
        {groups.map((group, gi) => (
          <div key={group.label} className="mb-6">
            <h2 className="text-xs font-bold uppercase tracking-widest text-muted-foreground mb-3 px-1">
              {group.label}
            </h2>
            <div className="space-y-1">
              {group.items.map((event, i) => {
                const config = typeConfig(event.type);
                const Icon = config.icon;
                const isRead = readIds.has(event.id);
                return (
                  <motion.div
                    key={event.id}
                    initial={{ opacity: 0, x: -10 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{ delay: gi * 0.05 + i * 0.03 }}
                    onClick={() => markRead(event.id)}
                    className={`flex items-start gap-3 p-3 rounded-xl cursor-pointer transition-colors hover:bg-secondary/40 ${
                      !isRead ? "bg-primary/4 border border-primary/10" : ""
                    }`}
                    data-testid={`activity-item-${event.id}`}
                  >
                    {/* Actor avatar */}
                    <div className="relative flex-shrink-0">
                      <Avatar className="h-10 w-10">
                        <AvatarImage src={event.actor.avatar} />
                        <AvatarFallback>{event.actor.name[0]}</AvatarFallback>
                      </Avatar>
                      <div className={`absolute -bottom-1 -right-1 w-5 h-5 rounded-full flex items-center justify-center ${config.color}`}>
                        <Icon className="w-2.5 h-2.5" />
                      </div>
                    </div>

                    {/* Content */}
                    <div className="flex-1 min-w-0">
                      <p className="text-sm leading-snug">
                        <span className="font-semibold">{event.actor.name}</span>
                        {" "}
                        <span className="text-muted-foreground">{config.label}</span>
                        {event.subject && (
                          <> <span className="font-medium text-foreground">"{event.subject}"</span></>
                        )}
                        {event.rekoAmount && event.type === "reko_earned" && (
                          <> — <span className="text-green-500 font-bold">+{event.rekoAmount} REKO</span></>
                        )}
                        {event.rekoAmount && event.type === "kit_purchase" && (
                          <> — <span className="text-amber-500 font-bold">+{event.rekoAmount} REKO earned</span></>
                        )}
                      </p>
                      <p className="text-xs text-muted-foreground mt-0.5">{formatTime(event.ts)}</p>
                    </div>

                    {/* Unread dot */}
                    {!isRead && (
                      <div className="w-2 h-2 rounded-full bg-primary flex-shrink-0 mt-1.5" />
                    )}
                  </motion.div>
                );
              })}
            </div>
          </div>
        ))}

        {MOCK_ACTIVITIES.length === 0 && (
          <div className="text-center py-20">
            <BellOff className="w-10 h-10 text-muted-foreground/30 mx-auto mb-3" />
            <p className="font-medium text-muted-foreground">No activity yet</p>
            <p className="text-sm text-muted-foreground/70 mt-1">Interactions with your content will show up here.</p>
          </div>
        )}
      </main>

      <BottomNav />
    </div>
  );
}

// Export unread count for use in nav badges
export function useActivityUnread(): number {
  const [count, setCount] = useState(0);
  useEffect(() => {
    function compute() {
      try {
        const stored: string[] = JSON.parse(localStorage.getItem(READ_KEY) || "[]");
        setCount(MOCK_ACTIVITIES.filter(a => !stored.includes(a.id)).length);
      } catch {
        setCount(MOCK_ACTIVITIES.length);
      }
    }
    compute();
    window.addEventListener("storage", compute);
    return () => window.removeEventListener("storage", compute);
  }, []);
  return count;
}

import { useState, useEffect, useRef } from "react";
import { Link } from "wouter";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import { motion, AnimatePresence } from "framer-motion";
import { currentUser } from "@/lib/mockData";
import { GoatRanksIcon } from "@/components/GoatRanksIcon";
import {
  Flame,
  Plus,
  MessageCircle,
  Send,
  X,
  Coins,
  Trophy,
  Radio,
  ExternalLink,
  Users,
  Swords,
} from "lucide-react";
import { ShareButton } from "./ShareButton";

const MAX_OPTIONS = 7;
const MAX_COMMENT = 150;
const WAGER_AMOUNTS = [10, 25, 50, 100];

const EMOJI_QUICK = ["🔥", "🐐", "👑", "💪", "🎯", "💯", "😤", "👏", "⚡", "🎉", "🤔", "❌"];

const DISCORD_INVITE = "https://discord.gg/goatlist";

const DEBATE_SEED: Array<{ user: string; handle: string; avatar: string; text: string; team: number }> = [
  { user: "Jordan K.", handle: "@jordank", avatar: "https://i.pravatar.cc/80?img=11", text: "This isn't even a debate lol 😂", team: 0 },
  { user: "Sam Rivera", handle: "@samriv", avatar: "https://i.pravatar.cc/80?img=21", text: "First option wins every time 🔥 not close", team: 0 },
  { user: "Alex M.", handle: "@alexm", avatar: "https://i.pravatar.cc/80?img=33", text: "Y'all really out here picking wrong 😭", team: 1 },
  { user: "Taylor B.", handle: "@taylorb", avatar: "https://i.pravatar.cc/80?img=44", text: "Second one by a MILE. This is not debatable.", team: 1 },
  { user: "Chris P.", handle: "@chrisp", avatar: "https://i.pravatar.cc/80?img=56", text: "Been saying this for years 💯", team: 0 },
  { user: "Morgan L.", handle: "@morganl", avatar: "https://i.pravatar.cc/80?img=22", text: "Respectfully, you are all cooked 😤", team: 1 },
  { user: "Riley T.", handle: "@rileyt", avatar: "https://i.pravatar.cc/80?img=37", text: "My guy really said that with confidence 😭", team: 0 },
  { user: "Casey W.", handle: "@caseyw", avatar: "https://i.pravatar.cc/80?img=48", text: "The data doesn't lie. Check the record.", team: 1 },
  { user: "Quinn R.", handle: "@quinnr", avatar: "https://i.pravatar.cc/80?img=13", text: "Grew up with this. No debate needed 🐐", team: 0 },
  { user: "Drew F.", handle: "@drewf", avatar: "https://i.pravatar.cc/80?img=29", text: "Anyone disagreeing is just trolling at this point", team: 1 },
  { user: "Blake N.", handle: "@blaken", avatar: "https://i.pravatar.cc/80?img=51", text: "GOATs don't lie. We know what it is 👑", team: 0 },
  { user: "Sage H.", handle: "@sageh", avatar: "https://i.pravatar.cc/80?img=16", text: "Switched sides after seeing the vote % 👀", team: 1 },
];

interface DebateMessage {
  id: string;
  user: string;
  handle: string;
  avatar: string;
  text: string;
  team: number;
  time: number;
}

interface Comment {
  user: string;
  handle: string;
  avatar: string;
  text: string;
}

export interface BattleOption {
  id: string;
  name: string;
  votes: number;
  comments?: Comment[];
}

export interface GoatBattleProps {
  id: string;
  title: string;
  category: string;
  options: BattleOption[];
  onVote?: (battleId: string, optionId: string) => void;
  influencerChallenge?: { name: string; avatar: string; handle: string };
}

export function GoatBattle({ id, title, category, options: initialOptions, onVote, influencerChallenge }: GoatBattleProps) {
  const [options, setOptions] = useState<BattleOption[]>(
    initialOptions.map((o) => ({ ...o, comments: o.comments ?? [] }))
  );
  const [votedId, setVotedId] = useState<string | null>(null);
  const [showAddChoice, setShowAddChoice] = useState(false);
  const [newChoice, setNewChoice] = useState("");

  // Arguments modal state
  const [argsOpen, setArgsOpen] = useState(false);
  const [argsOptId, setArgsOptId] = useState<string | null>(null);
  const [commentDraft, setCommentDraft] = useState("");

  // Wager state
  const [wagerAmount, setWagerAmount] = useState<number | null>(null);
  const [wagerResult, setWagerResult] = useState<"won" | "lost" | null>(null);
  const [wagerResolving, setWagerResolving] = useState(false);

  // Live Debate state
  const [debateOpen, setDebateOpen] = useState(false);
  const [debateMessages, setDebateMessages] = useState<DebateMessage[]>([]);
  const [debateDraft, setDebateDraft] = useState("");
  const [debateTeam, setDebateTeam] = useState<number | null>(null);
  const [liveCount, setLiveCount] = useState(() => Math.floor(Math.random() * 48) + 14);
  const [showDiscordBanner, setShowDiscordBanner] = useState(true);
  const seedIdxRef = useRef(0);
  const debateFeedRef = useRef<HTMLDivElement>(null);

  const totalVotes = options.reduce((s, o) => s + o.votes + (votedId === o.id ? 1 : 0), 0);

  const getPct = (opt: BattleOption) => {
    const v = opt.votes + (votedId === opt.id ? 1 : 0);
    return totalVotes > 0 ? Math.round((v / totalVotes) * 100) : 0;
  };

  const getVoteCount = (opt: BattleOption) => opt.votes + (votedId === opt.id ? 1 : 0);

  const leader = [...options].sort(
    (a, b) => (b.votes + (votedId === b.id ? 1 : 0)) - (a.votes + (votedId === a.id ? 1 : 0))
  )[0];

  const handleVote = (optId: string) => {
    if (votedId) return;
    setVotedId(optId);
    onVote?.(id, optId);
  };

  // Resolve wager after vote
  useEffect(() => {
    if (!votedId || wagerAmount === null) return;
    setWagerResolving(true);
    const currentLeader = [...options].sort(
      (a, b) =>
        (b.votes + (votedId === b.id ? 1 : 0)) -
        (a.votes + (votedId === a.id ? 1 : 0))
    )[0];
    const timer = setTimeout(() => {
      setWagerResult(currentLeader.id === votedId ? "won" : "lost");
      setWagerResolving(false);
    }, 1600);
    return () => clearTimeout(timer);
  }, [votedId]);

  // Live debate: seed initial messages + trickle in new ones
  useEffect(() => {
    if (!debateOpen) return;
    seedIdxRef.current = 0;
    setShowDiscordBanner(true);
    const initial = DEBATE_SEED.slice(0, 3).map((m, i) => ({
      ...m, id: `seed-${i}`, time: Date.now() - (3 - i) * 18000,
    }));
    setDebateMessages(initial);
    seedIdxRef.current = 3;

    const interval = setInterval(() => {
      if (seedIdxRef.current < DEBATE_SEED.length) {
        const next = DEBATE_SEED[seedIdxRef.current];
        setDebateMessages(prev => [...prev, { ...next, id: `seed-${seedIdxRef.current}`, time: Date.now() }]);
        seedIdxRef.current++;
        setTimeout(() => {
          debateFeedRef.current?.scrollTo({ top: debateFeedRef.current.scrollHeight, behavior: "smooth" });
        }, 60);
      }
      setLiveCount(prev => Math.max(8, prev + Math.floor(Math.random() * 7) - 3));
    }, 4800);

    return () => clearInterval(interval);
  }, [debateOpen]);

  const handleDebatePost = () => {
    const text = debateDraft.trim();
    if (!text) return;
    const myTeam = debateTeam ?? (votedId ? options.findIndex(o => o.id === votedId) : 0);
    const msg: DebateMessage = {
      id: `msg-${Date.now()}`,
      user: currentUser.name,
      handle: currentUser.handle,
      avatar: currentUser.avatar ?? "",
      text,
      team: myTeam,
      time: Date.now(),
    };
    setDebateMessages(prev => [...prev, msg]);
    setDebateDraft("");
    if (debateTeam === null) setDebateTeam(myTeam);
    setTimeout(() => {
      debateFeedRef.current?.scrollTo({ top: debateFeedRef.current.scrollHeight, behavior: "smooth" });
    }, 60);
  };

  const handleAddChoice = () => {
    const trimmed = newChoice.trim();
    if (!trimmed || options.length >= MAX_OPTIONS) return;
    const newOpt: BattleOption = {
      id: `custom-${id}-${Date.now()}`,
      name: trimmed,
      votes: 0,
      comments: [],
    };
    setOptions((prev) => [...prev, newOpt]);
    setNewChoice("");
    setShowAddChoice(false);
    if (!votedId) {
      setVotedId(newOpt.id);
      onVote?.(id, newOpt.id);
    }
  };

  const openArgs = (optId: string) => {
    setArgsOptId(optId);
    setCommentDraft("");
    setArgsOpen(true);
  };

  const handlePostComment = () => {
    const text = commentDraft.trim();
    if (!text || !argsOptId) return;
    const newComment: Comment = {
      user: currentUser.name,
      handle: currentUser.handle,
      avatar: currentUser.avatar ?? "",
      text,
    };
    setOptions((prev) =>
      prev.map((o) =>
        o.id === argsOptId
          ? { ...o, comments: [newComment, ...(o.comments ?? [])] }
          : o
      )
    );
    setCommentDraft("");
  };

  const insertEmoji = (emoji: string) => {
    if (commentDraft.length >= MAX_COMMENT) return;
    setCommentDraft((d) => (d + emoji).slice(0, MAX_COMMENT));
  };

  const totalComments = options.reduce((s, o) => s + (o.comments?.length ?? 0), 0);
  const argsOpt = options.find((o) => o.id === argsOptId);

  return (
    <>
      <div
        className="bg-card rounded-2xl border border-border overflow-hidden shadow-sm"
        data-testid={`battle-card-${id}`}
      >
        {/* Header */}
        <div className="bg-gradient-to-r from-gray-900 via-gray-800 to-gray-900 px-4 py-2.5 border-b border-amber-500/30">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <GoatRanksIcon size={16} className="text-amber-400" />
              <span className="font-heading font-bold text-white text-sm tracking-wide">GoatRank</span>
            </div>
            <Badge className="bg-amber-500/20 text-amber-300 border border-amber-500/30 text-xs">{category}</Badge>
          </div>
          {influencerChallenge && (
            <Link
              href={`/creator/${influencerChallenge.handle.replace("@", "")}`}
              onClick={(e) => e.stopPropagation()}
              className="flex items-center gap-1.5 mt-1.5 w-fit hover:opacity-80 transition-opacity"
            >
              <img
                src={influencerChallenge.avatar}
                alt=""
                className="w-4 h-4 rounded-full object-cover ring-1 ring-amber-400/50"
              />
              <span className="text-[11px] text-amber-300/90 font-medium">
                {influencerChallenge.name}'s Weekly Challenge
              </span>
              <Trophy className="w-3 h-3 text-amber-400 ml-0.5" />
            </Link>
          )}
        </div>

        <div className="p-4">
          {/* Title */}
          <h3 className="font-heading font-bold text-base mb-3">{title}</h3>

          {/* ── REKO Wager Strip ── */}
          {!votedId && (
            <div className="mb-4 p-3 rounded-xl bg-amber-500/10 border border-amber-500/20">
              <div className="flex items-center gap-2 mb-2">
                <Coins className="w-3.5 h-3.5 text-amber-400" />
                <span className="text-xs font-bold text-amber-400 uppercase tracking-wide">Wager REKO</span>
                {wagerAmount !== null && (
                  <span className="text-xs text-amber-300/80 ml-auto">{wagerAmount} REKO at stake</span>
                )}
              </div>
              <div className="flex gap-2">
                {WAGER_AMOUNTS.map((amt) => (
                  <button
                    key={amt}
                    onClick={() => setWagerAmount(wagerAmount === amt ? null : amt)}
                    className={cn(
                      "flex-1 py-1.5 rounded-lg text-xs font-bold border transition-all",
                      wagerAmount === amt
                        ? "bg-amber-500 text-white border-amber-500 shadow-md shadow-amber-500/25"
                        : "border-amber-500/30 text-amber-400 hover:border-amber-500/60 hover:bg-amber-500/10"
                    )}
                    data-testid={`wager-btn-${amt}-${id}`}
                  >
                    {amt}
                  </button>
                ))}
              </div>
              <p className="text-[10px] text-amber-400/60 mt-1.5 text-center">
                {wagerAmount === null ? "Pick an amount, then vote to wager" : "Now vote below to place your wager"}
              </p>
            </div>
          )}

          {/* Wager result */}
          <AnimatePresence>
            {votedId && wagerAmount !== null && (
              <motion.div
                key="wager-result"
                initial={{ opacity: 0, scale: 0.92 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0 }}
                className={cn(
                  "mb-4 p-3 rounded-xl border text-center",
                  wagerResolving
                    ? "bg-amber-500/10 border-amber-500/20"
                    : wagerResult === "won"
                    ? "bg-green-500/10 border-green-500/30"
                    : "bg-red-500/10 border-red-500/30"
                )}
              >
                {wagerResolving ? (
                  <span className="text-xs text-amber-400 animate-pulse font-medium">
                    ⏳ Resolving your {wagerAmount} REKO wager…
                  </span>
                ) : wagerResult === "won" ? (
                  <span className="text-sm font-bold text-green-400">
                    🔥 Wager Won! +{wagerAmount * 2} REKO
                  </span>
                ) : (
                  <span className="text-sm font-bold text-red-400">
                    😤 Wager Lost · -{wagerAmount} REKO
                  </span>
                )}
              </motion.div>
            )}
          </AnimatePresence>

          {/* Options */}
          <div className="space-y-2">
            {options.map((opt) => {
              const pct = getPct(opt);
              const vcount = getVoteCount(opt);
              const isVoted = votedId === opt.id;
              const isLeader = leader.id === opt.id && totalVotes > 0;
              const commentCount = opt.comments?.length ?? 0;

              return (
                <div key={opt.id}>
                  <motion.div
                    layout
                    className={cn(
                      "relative rounded-xl overflow-hidden border transition-all",
                      !votedId
                        ? "border-border hover:border-primary/60 cursor-pointer"
                        : isVoted
                        ? "border-primary bg-primary/5"
                        : "border-border/50 opacity-80"
                    )}
                    onClick={() => !votedId && handleVote(opt.id)}
                    whileHover={!votedId ? { scale: 1.005 } : {}}
                    whileTap={!votedId ? { scale: 0.995 } : {}}
                    data-testid={`battle-option-${opt.id}`}
                  >
                    {/* Progress bar fill */}
                    <motion.div
                      className={cn(
                        "absolute inset-y-0 left-0 rounded-xl",
                        isVoted ? "bg-primary/15" : votedId ? "bg-secondary/60" : "bg-secondary/30"
                      )}
                      initial={{ width: 0 }}
                      animate={{ width: `${pct}%` }}
                      transition={{ duration: 0.7, ease: "easeOut" }}
                    />

                    <div className="relative flex items-center px-3 py-2.5 gap-3">
                      {/* Vote dot */}
                      <div
                        className={cn(
                          "w-4 h-4 rounded-full border-2 flex-shrink-0 transition-all",
                          !votedId ? "border-border" : isVoted ? "border-primary bg-primary" : "border-border/40"
                        )}
                      >
                        {isVoted && (
                          <motion.div
                            initial={{ scale: 0 }}
                            animate={{ scale: 1 }}
                            className="w-full h-full rounded-full bg-primary"
                          />
                        )}
                      </div>

                      {/* Option name */}
                      <span className={cn("flex-1 text-sm font-medium truncate", isVoted && "text-primary font-semibold")}>
                        {opt.name}
                      </span>

                      {/* 🐐 for leader */}
                      {isLeader && (
                        <motion.span
                          initial={{ scale: 0, rotate: -20 }}
                          animate={{ scale: 1, rotate: 0 }}
                          className="text-base flex-shrink-0"
                          title="Current GOAT"
                        >
                          🐐
                        </motion.span>
                      )}

                      {/* Vote count + % */}
                      <div className="flex items-center gap-1.5 flex-shrink-0">
                        <span className="text-[11px] text-muted-foreground tabular-nums">
                          {vcount.toLocaleString()}
                        </span>
                        <motion.span
                          initial={{ opacity: 0 }}
                          animate={{ opacity: 1 }}
                          className={cn(
                            "text-sm font-bold tabular-nums min-w-[38px] text-right",
                            isVoted ? "text-primary" : "text-muted-foreground"
                          )}
                        >
                          {pct}%
                        </motion.span>
                      </div>

                      {/* Arguments bubble */}
                      <button
                        onClick={(e) => { e.stopPropagation(); openArgs(opt.id); }}
                        className="flex items-center gap-1 flex-shrink-0 rounded-full bg-secondary/60 hover:bg-primary/10 hover:text-primary px-2 py-0.5 transition-colors"
                        data-testid={`battle-args-btn-${opt.id}`}
                        title="View / add arguments"
                      >
                        <MessageCircle className="w-3 h-3" />
                        {commentCount > 0 && (
                          <span className="text-[10px] font-semibold">{commentCount}</span>
                        )}
                      </button>
                    </div>
                  </motion.div>
                </div>
              );
            })}
          </div>

          {/* Add your own choice */}
          {!votedId && options.length < MAX_OPTIONS && (
            <div className="mt-3">
              <AnimatePresence mode="wait">
                {showAddChoice ? (
                  <motion.div
                    key="input"
                    initial={{ opacity: 0, y: -6 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: -6 }}
                    className="flex gap-2 items-center"
                  >
                    <input
                      autoFocus
                      value={newChoice}
                      onChange={(e) => setNewChoice(e.target.value.slice(0, 60))}
                      onKeyDown={(e) => e.key === "Enter" && handleAddChoice()}
                      placeholder="Your choice…"
                      className="flex-1 text-sm rounded-lg border border-primary/40 bg-secondary/30 px-3 py-2 focus:outline-none focus:ring-1 focus:ring-primary"
                      data-testid={`battle-add-choice-input-${id}`}
                    />
                    <Button size="sm" onClick={handleAddChoice} disabled={!newChoice.trim()} className="h-9">
                      <Send className="w-3.5 h-3.5 mr-1.5" /> Add
                    </Button>
                    <Button
                      size="icon"
                      variant="ghost"
                      className="h-9 w-9 text-muted-foreground"
                      onClick={() => { setShowAddChoice(false); setNewChoice(""); }}
                    >
                      <X className="w-4 h-4" />
                    </Button>
                  </motion.div>
                ) : (
                  <motion.button
                    key="trigger"
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    exit={{ opacity: 0 }}
                    onClick={() => setShowAddChoice(true)}
                    className="w-full flex items-center justify-center gap-2 py-2 rounded-xl border border-dashed border-border text-sm text-muted-foreground hover:border-primary hover:text-primary transition-colors"
                    data-testid={`battle-add-choice-btn-${id}`}
                  >
                    <Plus className="w-4 h-4" />
                    Add your choice
                    <span className="text-xs opacity-60">({MAX_OPTIONS - options.length} spots left)</span>
                  </motion.button>
                )}
              </AnimatePresence>
            </div>
          )}

          {/* Footer */}
          <div className="mt-3 pt-3 border-t border-border/40 flex items-center justify-between">
            <div className="flex items-center gap-3">
              <button
                onClick={() => { setArgsOptId(options[0]?.id ?? null); setCommentDraft(""); setArgsOpen(true); }}
                className="flex items-center gap-1.5 text-xs text-muted-foreground hover:text-primary transition-colors"
                data-testid={`battle-args-pill-${id}`}
              >
                <MessageCircle className="w-3.5 h-3.5" />
                <span>{totalComments} argument{totalComments !== 1 ? "s" : ""}</span>
              </button>
              <button
                onClick={() => setDebateOpen(true)}
                className="flex items-center gap-1 text-xs font-bold text-red-500 hover:text-red-400 transition-colors"
                data-testid={`battle-live-debate-${id}`}
              >
                <span className="relative flex h-2 w-2 mr-0.5">
                  <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-red-400 opacity-75" />
                  <span className="relative inline-flex rounded-full h-2 w-2 bg-red-500" />
                </span>
                LIVE DEBATE
              </button>
            </div>
            <div className="flex items-center gap-3">
              {votedId ? (
                <div className="flex items-center gap-1.5 text-xs">
                  <Flame className="w-3.5 h-3.5 text-primary" />
                  <span className="text-muted-foreground">
                    Voted!{" "}
                    <span className="text-primary font-semibold">
                      +{wagerResult === "won" ? wagerAmount! * 2 + 15 : 15} REKO
                    </span>
                  </span>
                </div>
              ) : (
                <p className="text-xs text-muted-foreground">
                  Vote to earn <span className="text-primary font-semibold">+15 REKO</span>
                </p>
              )}
              <ShareButton
                url={`/`}
                title={`${title} — Vote on Goatlist!`}
                className="h-6 w-6 p-0 text-muted-foreground hover:text-foreground"
                size="icon"
              />
            </div>
          </div>
        </div>
      </div>

      {/* ── Live Debate Sheet ── */}
      <AnimatePresence>
        {debateOpen && (
          <>
            <motion.div
              key="debate-backdrop"
              initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
              className="fixed inset-0 z-50 bg-black/60 backdrop-blur-sm"
              onClick={() => setDebateOpen(false)}
            />
            <motion.div
              key="debate-sheet"
              initial={{ opacity: 0, y: 80 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: 80 }}
              transition={{ type: "spring", stiffness: 380, damping: 38 }}
              className="fixed bottom-0 left-0 right-0 z-50 bg-background rounded-t-2xl border-t border-border shadow-2xl flex flex-col"
              style={{ maxWidth: 640, margin: "0 auto", maxHeight: "82vh" }}
            >
              {/* Drag handle */}
              <div className="flex justify-center pt-3 pb-1 flex-shrink-0">
                <div className="w-10 h-1 rounded-full bg-border" />
              </div>

              {/* Header */}
              <div className="flex items-center justify-between px-4 pb-3 border-b border-border flex-shrink-0">
                <div className="flex items-center gap-2.5">
                  <div className="flex items-center gap-1.5 bg-red-500/10 border border-red-500/30 rounded-full px-2.5 py-1">
                    <span className="relative flex h-2 w-2">
                      <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-red-400 opacity-75" />
                      <span className="relative inline-flex rounded-full h-2 w-2 bg-red-500" />
                    </span>
                    <span className="text-[11px] font-bold text-red-500 uppercase tracking-wide">Live</span>
                  </div>
                  <div>
                    <h4 className="font-heading font-bold text-base flex items-center gap-1.5">
                      <Swords className="w-4 h-4 text-primary" /> Debate Room
                    </h4>
                    <p className="text-[11px] text-muted-foreground flex items-center gap-1">
                      <Users className="w-3 h-3" /> {liveCount} in here now
                    </p>
                  </div>
                </div>
                <button onClick={() => setDebateOpen(false)} className="p-1.5 rounded-full hover:bg-secondary transition-colors">
                  <X className="w-4 h-4" />
                </button>
              </div>

              {/* Discord CTA banner */}
              <AnimatePresence>
                {showDiscordBanner && (
                  <motion.div
                    initial={{ opacity: 0, height: 0 }} animate={{ opacity: 1, height: "auto" }} exit={{ opacity: 0, height: 0 }}
                    className="flex-shrink-0 overflow-hidden"
                  >
                    <div className="mx-4 mt-3 flex items-center justify-between bg-[#5865F2]/10 border border-[#5865F2]/30 rounded-xl px-3 py-2.5">
                      <div className="flex items-center gap-2 min-w-0">
                        <svg className="w-5 h-5 flex-shrink-0 fill-[#5865F2]" viewBox="0 0 24 24"><path d="M20.317 4.37a19.791 19.791 0 0 0-4.885-1.515.074.074 0 0 0-.079.037c-.21.375-.444.864-.608 1.25a18.27 18.27 0 0 0-5.487 0 12.64 12.64 0 0 0-.617-1.25.077.077 0 0 0-.079-.037A19.736 19.736 0 0 0 3.677 4.37a.07.07 0 0 0-.032.027C.533 9.046-.32 13.58.099 18.057a.082.082 0 0 0 .031.057 19.9 19.9 0 0 0 5.993 3.03.078.078 0 0 0 .084-.028 14.09 14.09 0 0 0 1.226-1.994.076.076 0 0 0-.041-.106 13.107 13.107 0 0 1-1.872-.892.077.077 0 0 1-.008-.128 10.2 10.2 0 0 0 .372-.292.074.074 0 0 1 .077-.01c3.928 1.793 8.18 1.793 12.062 0a.074.074 0 0 1 .078.01c.12.098.246.198.373.292a.077.077 0 0 1-.006.127 12.299 12.299 0 0 1-1.873.892.077.077 0 0 0-.041.107c.36.698.772 1.362 1.225 1.993a.076.076 0 0 0 .084.028 19.839 19.839 0 0 0 6.002-3.03.077.077 0 0 0 .032-.054c.5-5.177-.838-9.674-3.549-13.66a.061.061 0 0 0-.031-.03z"/></svg>
                        <p className="text-xs font-medium text-[#5865F2] truncate">Take this debate live with voice chat</p>
                      </div>
                      <div className="flex items-center gap-2 flex-shrink-0 ml-2">
                        <a
                          href={DISCORD_INVITE}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="flex items-center gap-1 text-[11px] font-bold text-white bg-[#5865F2] hover:bg-[#4752c4] rounded-lg px-2.5 py-1.5 transition-colors"
                          data-testid="debate-discord-join"
                        >
                          Join <ExternalLink className="w-3 h-3" />
                        </a>
                        <button onClick={() => setShowDiscordBanner(false)} className="text-muted-foreground hover:text-foreground transition-colors">
                          <X className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    </div>
                  </motion.div>
                )}
              </AnimatePresence>

              {/* Team labels */}
              <div className="flex gap-2 px-4 pt-3 pb-1 flex-shrink-0">
                {options.slice(0, 2).map((o, i) => (
                  <button
                    key={o.id}
                    onClick={() => setDebateTeam(i)}
                    className={cn(
                      "flex-1 py-1.5 rounded-lg text-xs font-semibold border transition-all",
                      debateTeam === i
                        ? i === 0
                          ? "bg-blue-500/15 border-blue-500/50 text-blue-600 dark:text-blue-400"
                          : "bg-orange-500/15 border-orange-500/50 text-orange-600 dark:text-orange-400"
                        : "border-border text-muted-foreground hover:border-primary/40"
                    )}
                    data-testid={`debate-team-${i}`}
                  >
                    {i === 0 ? "🔵" : "🟠"} {o.name}
                  </button>
                ))}
              </div>

              {/* Chat feed */}
              <div ref={debateFeedRef} className="flex-1 overflow-y-auto px-4 py-3 space-y-3 min-h-0">
                {debateMessages.map((msg) => {
                  const isMe = msg.handle === currentUser.handle;
                  const teamColor = msg.team === 0
                    ? "border-l-blue-500 bg-blue-500/5"
                    : "border-l-orange-500 bg-orange-500/5";
                  return (
                    <motion.div
                      key={msg.id}
                      initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }}
                      className={cn("flex gap-3 items-start", isMe && "flex-row-reverse")}
                    >
                      {msg.avatar ? (
                        <img src={msg.avatar} alt={msg.user} className="w-7 h-7 rounded-full flex-shrink-0 object-cover" />
                      ) : (
                        <div className="w-7 h-7 rounded-full bg-gradient-to-br from-primary/40 to-orange-400/40 flex items-center justify-center flex-shrink-0 text-[10px] font-bold text-primary">
                          {msg.user.slice(0, 2).toUpperCase()}
                        </div>
                      )}
                      <div className={cn("max-w-[75%] rounded-xl px-3 py-2 border-l-2 text-sm", teamColor)}>
                        <span className="text-[10px] font-semibold text-muted-foreground block mb-0.5">{isMe ? "You" : msg.user}</span>
                        {msg.text}
                      </div>
                    </motion.div>
                  );
                })}
                {debateMessages.length === 0 && (
                  <div className="text-center py-10 text-muted-foreground">
                    <Swords className="w-8 h-8 mx-auto mb-2 opacity-30" />
                    <p className="text-sm font-medium">The debate room is heating up…</p>
                  </div>
                )}
              </div>

              {/* Input */}
              <div className="px-4 pt-2 pb-6 border-t border-border flex-shrink-0 space-y-2">
                {debateTeam === null && (
                  <p className="text-[11px] text-muted-foreground text-center">Pick your team above before arguing 👆</p>
                )}
                <div className="flex gap-2 items-end">
                  <textarea
                    value={debateDraft}
                    onChange={(e) => setDebateDraft(e.target.value.slice(0, 200))}
                    onKeyDown={(e) => { if (e.key === "Enter" && !e.shiftKey) { e.preventDefault(); handleDebatePost(); } }}
                    placeholder={debateTeam !== null ? `Argue for ${options[debateTeam]?.name}…` : "Pick a side first…"}
                    rows={2}
                    disabled={debateTeam === null}
                    className="flex-1 text-sm rounded-xl border border-border bg-secondary/30 px-3 py-2.5 resize-none focus:outline-none focus:ring-1 focus:ring-primary placeholder:text-muted-foreground/60 disabled:opacity-50"
                    data-testid={`debate-input-${id}`}
                  />
                  <Button
                    size="icon"
                    className="h-10 w-10 flex-shrink-0"
                    disabled={!debateDraft.trim() || debateTeam === null}
                    onClick={handleDebatePost}
                    data-testid={`debate-send-${id}`}
                  >
                    <Send className="w-4 h-4" />
                  </Button>
                </div>
              </div>
            </motion.div>
          </>
        )}
      </AnimatePresence>

      {/* ── Arguments Modal ── */}
      <AnimatePresence>
        {argsOpen && (
          <>
            {/* Backdrop */}
            <motion.div
              key="backdrop"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="fixed inset-0 z-50 bg-black/50 backdrop-blur-sm"
              onClick={() => setArgsOpen(false)}
            />

            {/* Bottom sheet */}
            <motion.div
              key="sheet"
              initial={{ opacity: 0, y: 80 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: 80 }}
              transition={{ type: "spring", stiffness: 380, damping: 38 }}
              className="fixed bottom-0 left-0 right-0 z-50 bg-background rounded-t-2xl border-t border-border shadow-2xl flex flex-col"
              style={{ maxWidth: 640, margin: "0 auto", maxHeight: "78vh" }}
            >
              {/* Drag handle */}
              <div className="flex justify-center pt-3 pb-1 flex-shrink-0">
                <div className="w-10 h-1 rounded-full bg-border" />
              </div>

              {/* Modal header */}
              <div className="flex items-center justify-between px-4 pb-3 border-b border-border flex-shrink-0">
                <div>
                  <h4 className="font-heading font-bold text-base">Arguments</h4>
                  <p className="text-xs text-muted-foreground truncate max-w-[260px]">{title}</p>
                </div>
                <button
                  onClick={() => setArgsOpen(false)}
                  className="p-1.5 rounded-full hover:bg-secondary transition-colors"
                  data-testid="battle-args-close"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>

              {/* Option tabs */}
              <div className="flex gap-2 px-4 pt-3 pb-2 overflow-x-auto scrollbar-hide flex-shrink-0">
                {options.map((o) => (
                  <button
                    key={o.id}
                    onClick={() => { setArgsOptId(o.id); setCommentDraft(""); }}
                    className={cn(
                      "flex-shrink-0 px-3 py-1.5 rounded-full text-xs font-medium border transition-colors",
                      argsOptId === o.id
                        ? "bg-foreground text-background border-foreground"
                        : "border-border hover:border-primary hover:text-primary"
                    )}
                    data-testid={`battle-args-tab-${o.id}`}
                  >
                    {o.name}
                    {(o.comments?.length ?? 0) > 0 && (
                      <span className="ml-1.5 bg-primary/20 text-primary rounded-full px-1.5 py-0.5">
                        {o.comments!.length}
                      </span>
                    )}
                  </button>
                ))}
              </div>

              {/* Scrollable comments feed */}
              <div className="flex-1 overflow-y-auto px-4 py-2 space-y-3 min-h-0">
                {argsOpt && (argsOpt.comments ?? []).length > 0 ? (
                  (argsOpt.comments ?? []).map((c, i) => (
                    <div key={i} className="flex gap-3 items-start">
                      {c.avatar ? (
                        <img
                          src={c.avatar}
                          alt={c.user}
                          className="w-8 h-8 rounded-full flex-shrink-0 object-cover bg-secondary"
                        />
                      ) : (
                        <div className="w-8 h-8 rounded-full bg-gradient-to-br from-primary/40 to-orange-400/40 flex items-center justify-center flex-shrink-0 text-[10px] font-bold text-primary">
                          {c.user.slice(0, 2).toUpperCase()}
                        </div>
                      )}
                      <div className="flex-1 min-w-0">
                        <div className="flex items-baseline gap-1.5">
                          <span className="text-xs font-semibold text-foreground">{c.user}</span>
                          <span className="text-[10px] text-muted-foreground">{c.handle}</span>
                        </div>
                        <p className="text-sm text-foreground leading-snug mt-0.5 break-words">{c.text}</p>
                      </div>
                    </div>
                  ))
                ) : (
                  <div className="text-center py-10 text-muted-foreground">
                    <MessageCircle className="w-8 h-8 mx-auto mb-2 opacity-30" />
                    <p className="text-sm font-medium">No arguments yet</p>
                    <p className="text-xs mt-1">Be the first to make your case!</p>
                  </div>
                )}
              </div>

              {/* Emoji quick-pick + comment input */}
              <div className="px-4 pt-2 pb-6 border-t border-border flex-shrink-0 space-y-2">
                <div className="flex items-center gap-2">
                  <img
                    src={currentUser.avatar}
                    alt={currentUser.name}
                    className="w-7 h-7 rounded-full object-cover bg-secondary flex-shrink-0"
                  />
                  <span className="text-xs text-muted-foreground">
                    <span className="font-semibold text-foreground">{currentUser.name}</span>
                    {" · "}{currentUser.handle}
                  </span>
                </div>

                <div className="flex gap-1.5 overflow-x-auto scrollbar-hide pb-0.5">
                  {EMOJI_QUICK.map((e) => (
                    <button
                      key={e}
                      onClick={() => insertEmoji(e)}
                      className="flex-shrink-0 text-lg hover:scale-125 transition-transform leading-none"
                      data-testid={`emoji-${e}`}
                    >
                      {e}
                    </button>
                  ))}
                </div>

                <div className="relative">
                  <textarea
                    value={commentDraft}
                    onChange={(e) => setCommentDraft(e.target.value.slice(0, MAX_COMMENT))}
                    onKeyDown={(e) => {
                      if (e.key === "Enter" && !e.shiftKey) {
                        e.preventDefault();
                        handlePostComment();
                      }
                    }}
                    placeholder={argsOpt ? `Make your case for "${argsOpt.name}"…` : "Select an option above…"}
                    rows={2}
                    disabled={!argsOptId}
                    className="w-full text-sm rounded-xl border border-border bg-secondary/30 px-3 py-2.5 pr-20 resize-none focus:outline-none focus:ring-1 focus:ring-primary placeholder:text-muted-foreground/60 disabled:opacity-50"
                    data-testid={`battle-args-input-${id}`}
                  />
                  <div className="absolute bottom-2.5 right-2.5 flex items-center gap-2">
                    <span className={cn("text-[10px] tabular-nums", commentDraft.length >= MAX_COMMENT ? "text-red-400" : "text-muted-foreground/50")}>
                      {commentDraft.length}/{MAX_COMMENT}
                    </span>
                    <Button
                      size="icon"
                      className="h-7 w-7"
                      disabled={!commentDraft.trim() || !argsOptId}
                      onClick={handlePostComment}
                      data-testid={`battle-args-submit-${id}`}
                    >
                      <Send className="w-3 h-3" />
                    </Button>
                  </div>
                </div>
              </div>
            </motion.div>
          </>
        )}
      </AnimatePresence>
    </>
  );
}

import { useState, useEffect } from "react";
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
} from "lucide-react";
import { ShareButton } from "./ShareButton";

const MAX_OPTIONS = 7;
const MAX_COMMENT = 150;
const WAGER_AMOUNTS = [10, 25, 50, 100];

const EMOJI_QUICK = ["🔥", "🐐", "👑", "💪", "🎯", "💯", "😤", "👏", "⚡", "🎉", "🤔", "❌"];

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
            <button
              onClick={() => { setArgsOptId(options[0]?.id ?? null); setCommentDraft(""); setArgsOpen(true); }}
              className="flex items-center gap-1.5 text-xs text-muted-foreground hover:text-primary transition-colors"
              data-testid={`battle-args-pill-${id}`}
            >
              <MessageCircle className="w-3.5 h-3.5" />
              <span>{totalComments} argument{totalComments !== 1 ? "s" : ""}</span>
            </button>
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

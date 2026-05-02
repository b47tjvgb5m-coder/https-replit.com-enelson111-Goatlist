import { useState } from "react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import { motion, AnimatePresence } from "framer-motion";
import {
  Swords,
  Flame,
  Trophy,
  Plus,
  MessageCircle,
  ChevronDown,
  ChevronUp,
  Send,
  X,
} from "lucide-react";

const MAX_OPTIONS = 7;
const MAX_COMMENT = 150;

interface Comment {
  user: string;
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
}

const SAMPLE_USERS = ["@mikej", "@sarahc", "@jordansp", "@alex_r", "@goat_fan"];

export function GoatBattle({ id, title, category, options: initialOptions, onVote }: GoatBattleProps) {
  const [options, setOptions] = useState<BattleOption[]>(
    initialOptions.map((o) => ({
      ...o,
      comments: o.comments ?? [],
    }))
  );
  const [votedId, setVotedId] = useState<string | null>(null);
  const [openComment, setOpenComment] = useState<string | null>(null);
  const [commentDraft, setCommentDraft] = useState("");
  const [showAddChoice, setShowAddChoice] = useState(false);
  const [newChoice, setNewChoice] = useState("");

  const totalVotes = options.reduce((s, o) => s + o.votes + (votedId === o.id ? 1 : 0), 0);

  const getPct = (opt: BattleOption) => {
    const v = opt.votes + (votedId === opt.id ? 1 : 0);
    return totalVotes > 0 ? Math.round((v / totalVotes) * 100) : 0;
  };

  const leader = [...options].sort(
    (a, b) => (b.votes + (votedId === b.id ? 1 : 0)) - (a.votes + (votedId === a.id ? 1 : 0))
  )[0];

  const handleVote = (optId: string) => {
    if (votedId) return;
    setVotedId(optId);
    onVote?.(id, optId);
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
    // auto-vote for your own addition
    if (!votedId) {
      setVotedId(newOpt.id);
      onVote?.(id, newOpt.id);
    }
  };

  const handlePostComment = (optId: string) => {
    const text = commentDraft.trim();
    if (!text) return;
    const randomUser = SAMPLE_USERS[Math.floor(Math.random() * SAMPLE_USERS.length)];
    setOptions((prev) =>
      prev.map((o) =>
        o.id === optId
          ? { ...o, comments: [{ user: "@you", text }, ...(o.comments ?? [])] }
          : o
      )
    );
    setCommentDraft("");
  };

  return (
    <div
      className="bg-card rounded-2xl border border-border overflow-hidden shadow-sm"
      data-testid={`battle-card-${id}`}
    >
      {/* Header */}
      <div className="bg-gradient-to-r from-red-500 to-orange-500 px-4 py-2.5 flex items-center justify-between">
        <div className="flex items-center gap-2">
          <Swords className="w-4 h-4 text-white" />
          <span className="font-heading font-bold text-white text-sm">GoatBattle</span>
        </div>
        <Badge className="bg-white/20 text-white border-none text-xs">{category}</Badge>
      </div>

      <div className="p-4">
        {/* Title */}
        <h3 className="font-heading font-bold text-base mb-4">{title}</h3>

        {/* Options */}
        <div className="space-y-2">
          {options.map((opt) => {
            const pct = getPct(opt);
            const isVoted = votedId === opt.id;
            const isLeader = votedId && leader.id === opt.id;
            const commentCount = opt.comments?.length ?? 0;
            const isCommentOpen = openComment === opt.id;

            return (
              <div key={opt.id}>
                {/* Option row */}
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
                  {/* Progress bar fill (after voting) */}
                  {votedId && (
                    <motion.div
                      className={cn(
                        "absolute inset-y-0 left-0 rounded-xl",
                        isVoted ? "bg-primary/15" : "bg-secondary/60"
                      )}
                      initial={{ width: 0 }}
                      animate={{ width: `${pct}%` }}
                      transition={{ duration: 0.7, ease: "easeOut" }}
                    />
                  )}

                  <div className="relative flex items-center px-3 py-2.5 gap-3">
                    {/* Vote indicator */}
                    <div
                      className={cn(
                        "w-4 h-4 rounded-full border-2 flex-shrink-0 transition-all",
                        !votedId
                          ? "border-border"
                          : isVoted
                          ? "border-primary bg-primary"
                          : "border-border/40"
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

                    {/* Name */}
                    <span
                      className={cn(
                        "flex-1 text-sm font-medium truncate",
                        isVoted && "text-primary font-semibold"
                      )}
                    >
                      {opt.name}
                    </span>

                    {/* Trophy */}
                    {isLeader && (
                      <motion.div initial={{ scale: 0, rotate: -20 }} animate={{ scale: 1, rotate: 0 }}>
                        <Trophy className="w-4 h-4 text-yellow-500 flex-shrink-0" />
                      </motion.div>
                    )}

                    {/* Percentage — clickable after voting */}
                    {votedId ? (
                      <button
                        onClick={(e) => {
                          e.stopPropagation();
                          setOpenComment(isCommentOpen ? null : opt.id);
                          setCommentDraft("");
                        }}
                        className="flex items-center gap-1 flex-shrink-0 group"
                        data-testid={`battle-pct-${opt.id}`}
                        title="Click to argue your case"
                      >
                        <motion.span
                          initial={{ opacity: 0 }}
                          animate={{ opacity: 1 }}
                          className={cn(
                            "text-sm font-bold tabular-nums min-w-[36px] text-right",
                            isVoted ? "text-primary" : "text-muted-foreground"
                          )}
                        >
                          {pct}%
                        </motion.span>
                        <span className="text-[10px] text-muted-foreground group-hover:text-primary transition-colors">
                          {isCommentOpen ? <ChevronUp className="w-3 h-3" /> : <ChevronDown className="w-3 h-3" />}
                        </span>
                        {commentCount > 0 && (
                          <span className="text-[10px] bg-primary/10 text-primary rounded-full px-1.5 py-0.5 font-medium">
                            {commentCount}
                          </span>
                        )}
                      </button>
                    ) : null}
                  </div>
                </motion.div>

                {/* Comment section (inline, per option) */}
                <AnimatePresence>
                  {isCommentOpen && votedId && (
                    <motion.div
                      initial={{ opacity: 0, height: 0 }}
                      animate={{ opacity: 1, height: "auto" }}
                      exit={{ opacity: 0, height: 0 }}
                      transition={{ duration: 0.2 }}
                      className="overflow-hidden"
                    >
                      <div className="mt-1 ml-3 pl-3 border-l-2 border-primary/20 pb-2">
                        {/* Existing comments */}
                        {(opt.comments ?? []).length > 0 && (
                          <div className="space-y-1.5 mb-2 mt-1.5">
                            {(opt.comments ?? []).slice(0, 5).map((c, ci) => (
                              <div key={ci} className="flex gap-2 items-start">
                                <span className="text-[10px] font-bold text-primary flex-shrink-0 mt-0.5">
                                  {c.user}
                                </span>
                                <p className="text-xs text-muted-foreground leading-snug">{c.text}</p>
                              </div>
                            ))}
                          </div>
                        )}

                        {/* Comment input */}
                        <div className="flex items-end gap-2 mt-2">
                          <div className="flex-1 relative">
                            <textarea
                              value={commentDraft}
                              onChange={(e) =>
                                setCommentDraft(e.target.value.slice(0, MAX_COMMENT))
                              }
                              placeholder={`Make your case for ${opt.name}… (${MAX_COMMENT} chars max)`}
                              rows={2}
                              className="w-full text-xs rounded-lg border border-border bg-secondary/30 px-3 py-2 resize-none focus:outline-none focus:ring-1 focus:ring-primary placeholder:text-muted-foreground/60"
                              data-testid={`battle-comment-input-${opt.id}`}
                            />
                            <span
                              className={cn(
                                "absolute bottom-2 right-2 text-[10px] tabular-nums",
                                commentDraft.length >= MAX_COMMENT
                                  ? "text-red-400"
                                  : "text-muted-foreground/50"
                              )}
                            >
                              {commentDraft.length}/{MAX_COMMENT}
                            </span>
                          </div>
                          <Button
                            size="icon"
                            className="h-8 w-8 flex-shrink-0 mb-0.5"
                            disabled={!commentDraft.trim()}
                            onClick={() => handlePostComment(opt.id)}
                            data-testid={`battle-comment-submit-${opt.id}`}
                          >
                            <Send className="w-3.5 h-3.5" />
                          </Button>
                        </div>
                      </div>
                    </motion.div>
                  )}
                </AnimatePresence>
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
          <div className="flex items-center gap-1.5 text-xs text-muted-foreground">
            <MessageCircle className="w-3.5 h-3.5" />
            <span>{options.reduce((s, o) => s + (o.comments?.length ?? 0), 0)} arguments</span>
          </div>
          {votedId ? (
            <div className="flex items-center gap-1.5 text-xs">
              <Flame className="w-3.5 h-3.5 text-primary" />
              <span className="text-muted-foreground">Voted! <span className="text-primary font-semibold">+15 REKO</span></span>
            </div>
          ) : (
            <p className="text-xs text-muted-foreground">
              Vote to earn <span className="text-primary font-semibold">+15 REKO</span>
            </p>
          )}
        </div>
      </div>
    </div>
  );
}

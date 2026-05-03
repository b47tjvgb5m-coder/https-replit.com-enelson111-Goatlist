import { useState } from "react";
import { useLocation } from "wouter";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";
import { Heart, MessageCircle, MoreHorizontal, Globe, Send, ThumbsUp, UserPlus, UserCheck } from "lucide-react";
import { GoatRank } from "./GoatRank";
import { KitCard } from "./KitCard";
import { ShareButton } from "./ShareButton";
import { formatDistanceToNow } from "date-fns";
import { useKit, useGoatRank } from "@/lib/hooks";
import { mockPublicComments, PublicComment, currentUser, TribeMember } from "@/lib/mockData";
import { useTribeMembers, CATEGORY_FROM_POST } from "@/lib/useTribeMembers";
import { motion, AnimatePresence } from "framer-motion";
import { cn } from "@/lib/utils";

const CATEGORY_STYLES: Record<string, { label: string; color: string }> = {
  fitness:        { label: "Fitness",        color: "bg-orange-100 text-orange-700 dark:bg-orange-900/30 dark:text-orange-400" },
  finance:        { label: "Finance",        color: "bg-green-100 text-green-700 dark:bg-green-900/30 dark:text-green-400" },
  travel:         { label: "Travel",         color: "bg-sky-100 text-sky-700 dark:bg-sky-900/30 dark:text-sky-400" },
  tech:           { label: "Tech",           color: "bg-blue-100 text-blue-700 dark:bg-blue-900/30 dark:text-blue-400" },
  home:           { label: "Home",           color: "bg-yellow-100 text-yellow-700 dark:bg-yellow-900/30 dark:text-yellow-400" },
  parenting:      { label: "Parenting",      color: "bg-pink-100 text-pink-700 dark:bg-pink-900/30 dark:text-pink-400" },
  entertainment:  { label: "Entertainment",  color: "bg-purple-100 text-purple-700 dark:bg-purple-900/30 dark:text-purple-400" },
  sustainability: { label: "Sustainability", color: "bg-emerald-100 text-emerald-700 dark:bg-emerald-900/30 dark:text-emerald-400" },
  gaming:         { label: "Gaming",         color: "bg-indigo-100 text-indigo-700 dark:bg-indigo-900/30 dark:text-indigo-400" },
  business:       { label: "Business",       color: "bg-slate-100 text-slate-700 dark:bg-slate-900/30 dark:text-slate-400" },
  pets:           { label: "Pets",           color: "bg-amber-100 text-amber-700 dark:bg-amber-900/30 dark:text-amber-400" },
  wellness:       { label: "Wellness",       color: "bg-teal-100 text-teal-700 dark:bg-teal-900/30 dark:text-teal-400" },
  food:           { label: "Food",           color: "bg-red-100 text-red-700 dark:bg-red-900/30 dark:text-red-400" },
};

interface FeedCardProps {
  item: any;
}

export function FeedCard({ item }: FeedCardProps) {
  const [, navigate] = useLocation();
  const { data: linkedKit } = useKit(item.linkedKitId || "", { enabled: !!item.linkedKitId });
  const { data: linkedRank } = useGoatRank(item.linkedRankId || "", { enabled: !!item.linkedRankId });
  const [liked, setLiked] = useState(false);
  const [likeCount, setLikeCount] = useState<number>(item.likes || 0);
  const [commentsOpen, setCommentsOpen] = useState(false);
  const [comments, setComments] = useState<PublicComment[]>(mockPublicComments[item.id] || []);
  const [commentInput, setCommentInput] = useState("");
  const [justFollowed, setJustFollowed] = useState(false);
  const { isFollowing, follow } = useTribeMembers();

  const authorId = item.author?.id || item.author?.handle || "unknown";
  const isSelf = authorId === currentUser.id || item.author?.handle === currentUser.handle?.replace("@", "");
  const following = isFollowing(authorId);

  function handleFollow(e: React.MouseEvent) {
    e.stopPropagation();
    if (following || isSelf) return;
    const member: TribeMember = {
      id: authorId,
      name: item.author?.name || "User",
      handle: item.author?.handle ? `@${item.author.handle.replace("@", "")}` : "@user",
      avatar: item.author?.avatar || "",
      specialty: CATEGORY_FROM_POST[item.category] || "Health & Wellness",
      bio: "",
      kitsCount: 0,
      followersCount: "0",
    };
    follow(member);
    setJustFollowed(true);
    setTimeout(() => setJustFollowed(false), 2000);
  }

  const timestamp = item.createdAt
    ? formatDistanceToNow(new Date(item.createdAt), { addSuffix: true })
    : item.timestamp || 'recently';

  function handleLike() {
    setLiked(v => !v);
    setLikeCount(n => liked ? n - 1 : n + 1);
  }

  function submitComment() {
    const text = commentInput.trim();
    if (!text) return;
    setComments(prev => [...prev, {
      id: `new_${Date.now()}`,
      author: { name: currentUser.name, handle: currentUser.handle, avatar: currentUser.avatar },
      content: text,
      timestamp: 'Just now',
      likes: 0,
    }]);
    setCommentInput("");
  }

  return (
    <div className="bg-background border border-border rounded-xl overflow-hidden mb-6 shadow-sm hover:shadow-md transition-shadow">
      {/* Header */}
      <div className="p-4 flex items-center justify-between">
        <div className="flex items-center gap-3">
          <button
            onClick={() => navigate(`/profile/${(item.author?.handle || 'user').replace('@', '')}`)}
            data-testid={`link-author-avatar-${item.id}`}
            className="flex-shrink-0"
          >
            <Avatar className="cursor-pointer hover:opacity-80 transition-opacity">
              <AvatarImage src={item.author?.avatar || undefined} />
              <AvatarFallback>{item.author?.name?.[0] || 'U'}</AvatarFallback>
            </Avatar>
          </button>
          <div className="flex flex-col">
            <div className="flex items-center gap-2">
              <button
                onClick={() => navigate(`/profile/${(item.author?.handle || 'user').replace('@', '')}`)}
                className="font-bold text-sm hover:underline cursor-pointer text-left"
                data-testid={`link-author-name-${item.id}`}
              >
                {item.author?.name || 'User'}
              </button>
              {item.category && CATEGORY_STYLES[item.category] && (
                <span className={`text-[10px] font-semibold px-1.5 py-0.5 rounded-full leading-none ${CATEGORY_STYLES[item.category].color}`}>
                  {CATEGORY_STYLES[item.category].label}
                </span>
              )}
            </div>
            <span className="text-xs text-muted-foreground">
              @{item.author?.handle || 'user'} • {timestamp}
            </span>
          </div>
        </div>
        <div className="flex items-center gap-1">
          {!isSelf && (
            <button
              onClick={handleFollow}
              data-testid={`button-follow-${authorId}`}
              className={cn(
                "flex items-center gap-1 text-xs font-semibold px-2.5 py-1 rounded-full border transition-all",
                following || justFollowed
                  ? "border-primary/30 text-primary bg-primary/5"
                  : "border-border text-muted-foreground hover:border-primary hover:text-primary"
              )}
            >
              {following || justFollowed
                ? <><UserCheck className="w-3 h-3" /> Following</>
                : <><UserPlus className="w-3 h-3" /> Follow</>
              }
            </button>
          )}
          <Button variant="ghost" size="icon" className="text-muted-foreground">
            <MoreHorizontal className="w-5 h-5" />
          </Button>
        </div>
      </div>

      {/* Content Body */}
      <div className="px-4 pb-3">
        <p className="text-sm md:text-base mb-3 whitespace-pre-wrap">{item.content}</p>
      </div>

      {/* Media / Interactive Content */}
      <div className="mb-3">
        {item.type === 'post' && item.image && (
          <div className="w-full bg-secondary/20">
            <img src={item.image} alt="Post content" className="w-full h-auto max-h-[500px] object-cover" />
          </div>
        )}
        {item.type === 'rank_challenge' && linkedRank && (
          <div className="px-4">
            {linkedRank.image && (
              <div className="mb-4 rounded-lg overflow-hidden">
                <img src={linkedRank.image} alt="Rank context" className="w-full h-48 object-cover" />
              </div>
            )}
            <GoatRank title={linkedRank.title} options={linkedRank.options || []} rankId={linkedRank.id} />
          </div>
        )}
        {item.type === 'kit_promo' && linkedKit && (
          <div className="px-4">
            <KitCard kit={linkedKit} />
          </div>
        )}
      </div>

      {/* Actions */}
      <div className="px-4 py-3 border-t border-border flex items-center justify-between">
        <div className="flex items-center gap-4">
          <button
            onClick={handleLike}
            className={cn(
              "flex items-center gap-1.5 text-sm transition-colors",
              liked ? "text-red-500" : "text-muted-foreground hover:text-red-500"
            )}
            data-testid={`button-like-${item.id}`}
          >
            <Heart className={cn("w-5 h-5 transition-transform", liked && "fill-current scale-110")} />
            <span>{likeCount}</span>
          </button>
          <button
            onClick={() => setCommentsOpen(v => !v)}
            className={cn(
              "flex items-center gap-1.5 text-sm transition-colors",
              commentsOpen ? "text-primary" : "text-muted-foreground hover:text-primary"
            )}
            data-testid={`button-comments-${item.id}`}
          >
            <MessageCircle className="w-5 h-5" />
            <span>{comments.length}</span>
          </button>
        </div>
        <div className="flex items-center gap-2">
          {commentsOpen && (
            <div className="flex items-center gap-1 text-[10px] text-muted-foreground bg-secondary px-2 py-1 rounded-full">
              <Globe className="w-3 h-3" />
              <span>Public thread</span>
            </div>
          )}
          <ShareButton
            url={`/`}
            title={item.content?.slice(0, 80) || "Check this out on Goatlist"}
            text={item.content}
            className="text-muted-foreground hover:text-foreground px-0"
          />
        </div>
      </div>

      {/* Public Comments Panel */}
      <AnimatePresence>
        {commentsOpen && (
          <motion.div
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: "auto", opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            transition={{ duration: 0.22, ease: "easeInOut" }}
            className="overflow-hidden"
          >
            <div className="border-t border-border bg-secondary/20">
              {/* Header */}
              <div className="flex items-center gap-2 px-4 py-2 border-b border-border">
                <Globe className="w-3.5 h-3.5 text-muted-foreground" />
                <span className="text-xs font-semibold text-muted-foreground uppercase tracking-wide">Public Comments</span>
                <span className="text-xs text-muted-foreground">· visible to everyone</span>
              </div>

              {/* Comments list */}
              <div className="px-4 py-3 space-y-3 max-h-64 overflow-y-auto">
                <AnimatePresence>
                  {comments.map((c, i) => (
                    <motion.div
                      key={c.id}
                      initial={{ opacity: 0, y: 6 }}
                      animate={{ opacity: 1, y: 0 }}
                      transition={{ delay: i * 0.03 }}
                      className="flex gap-2.5"
                    >
                      <Avatar className="w-7 h-7 flex-shrink-0 mt-0.5">
                        <AvatarImage src={c.author.avatar} />
                        <AvatarFallback>{c.author.name[0]}</AvatarFallback>
                      </Avatar>
                      <div className="flex-1 min-w-0">
                        <div className="bg-background rounded-xl rounded-tl-sm px-3 py-2 border border-border">
                          <div className="flex items-center gap-1.5 mb-0.5">
                            <span className="font-semibold text-xs">{c.author.name}</span>
                            <span className="text-[10px] text-muted-foreground">{c.author.handle}</span>
                          </div>
                          <p className="text-xs text-foreground leading-relaxed">{c.content}</p>
                        </div>
                        <div className="flex items-center gap-3 mt-1 px-1">
                          <span className="text-[10px] text-muted-foreground">{c.timestamp}</span>
                          <button className="flex items-center gap-1 text-[10px] text-muted-foreground hover:text-primary transition-colors">
                            <ThumbsUp className="w-3 h-3" /> {c.likes}
                          </button>
                          <button className="text-[10px] text-muted-foreground hover:text-primary transition-colors font-medium">Reply</button>
                        </div>
                      </div>
                    </motion.div>
                  ))}
                </AnimatePresence>
                {comments.length === 0 && (
                  <p className="text-xs text-muted-foreground text-center py-4">Be the first to comment publicly</p>
                )}
              </div>

              {/* Comment input */}
              <div className="px-4 pb-4 pt-1 flex items-end gap-2">
                <Avatar className="w-7 h-7 flex-shrink-0">
                  <AvatarImage src={currentUser.avatar} />
                  <AvatarFallback>AR</AvatarFallback>
                </Avatar>
                <div className="flex-1 flex items-end gap-2 bg-background rounded-2xl border border-border px-3 py-2">
                  <input
                    value={commentInput}
                    onChange={e => setCommentInput(e.target.value)}
                    onKeyDown={e => e.key === 'Enter' && submitComment()}
                    placeholder="Add a public comment…"
                    className="flex-1 bg-transparent text-xs focus:outline-none"
                    data-testid={`input-public-comment-${item.id}`}
                  />
                  <button
                    onClick={submitComment}
                    disabled={!commentInput.trim()}
                    className="w-6 h-6 rounded-lg bg-primary flex items-center justify-center disabled:opacity-40 flex-shrink-0 hover:bg-primary/90 transition-colors"
                    data-testid={`button-submit-comment-${item.id}`}
                  >
                    <Send className="w-3 h-3 text-primary-foreground" />
                  </button>
                </div>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";
import { Heart, MessageCircle, MoreHorizontal } from "lucide-react";
import { GoatRank } from "./GoatRank";
import { KitCard } from "./KitCard";
import { ShareButton } from "./ShareButton";
import { formatDistanceToNow } from "date-fns";
import { useKit, useGoatRank } from "@/lib/hooks";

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
  // Fetch linked kit/rank if needed
  const { data: linkedKit } = useKit(item.linkedKitId || "", { enabled: !!item.linkedKitId });
  const { data: linkedRank } = useGoatRank(item.linkedRankId || "", { enabled: !!item.linkedRankId });

  const timestamp = item.createdAt 
    ? formatDistanceToNow(new Date(item.createdAt), { addSuffix: true })
    : item.timestamp || 'recently';

  return (
    <div className="bg-background border border-border rounded-xl overflow-hidden mb-6 shadow-sm hover:shadow-md transition-shadow">
      {/* Header */}
      <div className="p-4 flex items-center justify-between">
        <div className="flex items-center gap-3">
          <Avatar className="cursor-pointer">
            <AvatarImage src={item.author?.avatar || undefined} />
            <AvatarFallback>{item.author?.name?.[0] || 'U'}</AvatarFallback>
          </Avatar>
          <div className="flex flex-col">
            <div className="flex items-center gap-2">
              <span className="font-bold text-sm hover:underline cursor-pointer">
                {item.author?.name || 'User'}
              </span>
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
        <Button variant="ghost" size="icon" className="text-muted-foreground">
          <MoreHorizontal className="w-5 h-5" />
        </Button>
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
          <Button variant="ghost" size="sm" className="text-muted-foreground hover:text-red-500 gap-2 px-0">
            <Heart className="w-5 h-5" />
            <span>{item.likes || 0}</span>
          </Button>
          <Button variant="ghost" size="sm" className="text-muted-foreground hover:text-blue-500 gap-2 px-0">
            <MessageCircle className="w-5 h-5" />
            <span>{item.comments || 0}</span>
          </Button>
        </div>
        <ShareButton
          url={`/`}
          title={item.content?.slice(0, 80) || "Check this out on Goatlist"}
          text={item.content}
          className="text-muted-foreground hover:text-foreground px-0"
        />
      </div>
    </div>
  );
}

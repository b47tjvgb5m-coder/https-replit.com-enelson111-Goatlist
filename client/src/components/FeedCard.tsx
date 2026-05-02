import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";
import { Heart, MessageCircle, MoreHorizontal } from "lucide-react";
import { GoatRank } from "./GoatRank";
import { KitCard } from "./KitCard";
import { ShareButton } from "./ShareButton";
import { formatDistanceToNow } from "date-fns";
import { useKit, useGoatRank } from "@/lib/hooks";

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
            <span className="font-bold text-sm hover:underline cursor-pointer">
              {item.author?.name || 'User'}
            </span>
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

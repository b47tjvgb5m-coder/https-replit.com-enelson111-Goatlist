import { FeedItem } from "@/lib/mockData";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";
import { Heart, MessageCircle, Share2, MoreHorizontal } from "lucide-react";
import { GoatRank } from "./GoatRank";
import { KitCard } from "./KitCard";
import { cn } from "@/lib/utils";

interface FeedCardProps {
  item: FeedItem;
}

export function FeedCard({ item }: FeedCardProps) {
  return (
    <div className="bg-background border border-border rounded-xl overflow-hidden mb-6 shadow-sm hover:shadow-md transition-shadow">
      {/* Header */}
      <div className="p-4 flex items-center justify-between">
        <div className="flex items-center gap-3">
          <Avatar className="cursor-pointer">
            <AvatarImage src={item.author.avatar} />
            <AvatarFallback>{item.author.name[0]}</AvatarFallback>
          </Avatar>
          <div className="flex flex-col">
            <span className="font-bold text-sm hover:underline cursor-pointer">
              {item.author.name}
            </span>
            <span className="text-xs text-muted-foreground">
              {item.author.handle} • {item.timestamp}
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
        
        {item.type === 'rank_challenge' && item.rankOptions && item.rankTitle && (
          <div className="px-4">
             {item.image && (
               <div className="mb-4 rounded-lg overflow-hidden">
                 <img src={item.image} alt="Rank context" className="w-full h-48 object-cover" />
               </div>
             )}
             <GoatRank title={item.rankTitle} options={item.rankOptions} />
          </div>
        )}

        {item.type === 'kit_promo' && item.linkedKit && (
          <div className="px-4">
            <KitCard kit={item.linkedKit} />
          </div>
        )}
      </div>

      {/* Actions */}
      <div className="px-4 py-3 border-t border-border flex items-center justify-between">
        <div className="flex items-center gap-4">
          <Button variant="ghost" size="sm" className="text-muted-foreground hover:text-red-500 gap-2 px-0">
            <Heart className="w-5 h-5" />
            <span>{item.likes}</span>
          </Button>
          <Button variant="ghost" size="sm" className="text-muted-foreground hover:text-blue-500 gap-2 px-0">
            <MessageCircle className="w-5 h-5" />
            <span>{item.comments}</span>
          </Button>
        </div>
        <Button variant="ghost" size="sm" className="text-muted-foreground hover:text-foreground gap-2 px-0">
          <Share2 className="w-5 h-5" />
        </Button>
      </div>
    </div>
  );
}

import { useState } from "react";
import { motion } from "framer-motion";
import { useMutation, useQueryClient, useQuery } from "@tanstack/react-query";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { Badge } from "@/components/ui/badge";
import { Star, Sparkles, Loader2, Share2 } from "lucide-react";
import { apiRequest } from "../lib/queryClient";

interface RekoShareDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  venue: {
    id: string;
    name: string;
    cuisine: string;
    priceTier: string;
    address: string;
  };
  userId: string;
}

interface RekoShare {
  id: string;
  comment: string;
  rating: number;
  rekoEarned: number;
  createdAt: string;
  user: {
    id: string;
    name: string;
    handle: string;
    avatar: string;
  };
}

export function RekoShareDialog({ open, onOpenChange, venue, userId }: RekoShareDialogProps) {
  const [comment, setComment] = useState("");
  const [rating, setRating] = useState(0);
  const [hoverRating, setHoverRating] = useState(0);
  const queryClient = useQueryClient();

  const maxChars = 100;
  const remainingChars = maxChars - comment.length;

  const { data: existingShares = [], isLoading: sharesLoading } = useQuery<RekoShare[]>({
    queryKey: [`/api/reko-shares/venue/${venue.id}`],
    enabled: open,
  });

  const shareMutation = useMutation({
    mutationFn: async (data: { userId: string; venueId: string; comment: string; rating: number }) => {
      return apiRequest("POST", "/api/reko-shares", data);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: [`/api/reko-shares/venue/${venue.id}`] });
      queryClient.invalidateQueries({ queryKey: ["/api/reko-shares/recent"] });
      setComment("");
      setRating(0);
    },
  });

  const handleSubmit = () => {
    if (!comment.trim() || rating === 0) return;
    
    shareMutation.mutate({
      userId,
      venueId: venue.id,
      comment: comment.trim(),
      rating,
    });
  };

  const formatTimeAgo = (dateString: string) => {
    const date = new Date(dateString);
    const now = new Date();
    const diffMs = now.getTime() - date.getTime();
    const diffMins = Math.floor(diffMs / 60000);
    const diffHours = Math.floor(diffMs / 3600000);
    const diffDays = Math.floor(diffMs / 86400000);

    if (diffMins < 1) return "Just now";
    if (diffMins < 60) return `${diffMins}m ago`;
    if (diffHours < 24) return `${diffHours}h ago`;
    return `${diffDays}d ago`;
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2 font-heading">
            <Share2 className="w-5 h-5 text-primary" />
            Share Your Reko
          </DialogTitle>
          <DialogDescription>
            Share your recommendation for <span className="font-medium text-foreground">{venue.name}</span> and earn REKO tokens!
          </DialogDescription>
        </DialogHeader>

        <div className="space-y-4">
          <div className="p-3 rounded-lg bg-secondary/50 border">
            <div className="flex items-center gap-2">
              <Badge variant="secondary">{venue.cuisine}</Badge>
              <Badge variant="outline">{venue.priceTier}</Badge>
            </div>
            <p className="text-sm text-muted-foreground mt-1">{venue.address}</p>
          </div>

          <div>
            <label className="text-sm font-medium mb-2 block">Your Rating</label>
            <div className="flex gap-1">
              {[1, 2, 3, 4, 5].map((star) => (
                <button
                  key={star}
                  type="button"
                  onClick={() => setRating(star)}
                  onMouseEnter={() => setHoverRating(star)}
                  onMouseLeave={() => setHoverRating(0)}
                  className="p-1 transition-transform hover:scale-110"
                  data-testid={`button-rating-${star}`}
                >
                  <Star
                    className={`w-8 h-8 transition-colors ${
                      star <= (hoverRating || rating)
                        ? "fill-yellow-400 text-yellow-400"
                        : "text-muted-foreground"
                    }`}
                  />
                </button>
              ))}
            </div>
          </div>

          <div>
            <div className="flex items-center justify-between mb-2">
              <label className="text-sm font-medium">Your Comment</label>
              <span className={`text-xs ${remainingChars < 20 ? "text-orange-500" : "text-muted-foreground"}`}>
                {remainingChars} characters left
              </span>
            </div>
            <Textarea
              placeholder="Share what you loved about this place..."
              value={comment}
              onChange={(e) => setComment(e.target.value.slice(0, maxChars))}
              className="resize-none"
              rows={3}
              data-testid="input-share-comment"
            />
          </div>

          <Button
            onClick={handleSubmit}
            disabled={!comment.trim() || rating === 0 || shareMutation.isPending}
            className="w-full gap-2 bg-gradient-to-r from-primary to-orange-500"
            data-testid="button-submit-share"
          >
            {shareMutation.isPending ? (
              <Loader2 className="w-4 h-4 animate-spin" />
            ) : (
              <>
                <Sparkles className="w-4 h-4" />
                Share & Earn 25 REKO
              </>
            )}
          </Button>

          {shareMutation.isSuccess && (
            <motion.div
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              className="p-3 rounded-lg bg-green-500/10 border border-green-500/20 text-center"
            >
              <p className="text-sm text-green-600 font-medium">
                Thanks for sharing! +25 REKO earned
              </p>
            </motion.div>
          )}

          {existingShares.length > 0 && (
            <div className="border-t pt-4">
              <h4 className="text-sm font-medium mb-3 flex items-center gap-2">
                <span>Community Rekos</span>
                <Badge variant="secondary">{existingShares.length}</Badge>
              </h4>
              <div className="space-y-3 max-h-48 overflow-y-auto">
                {existingShares.map((share) => (
                  <div 
                    key={share.id} 
                    className="p-3 rounded-lg bg-secondary/30 border"
                    data-testid={`reko-share-${share.id}`}
                  >
                    <div className="flex items-center justify-between mb-1">
                      <div className="flex items-center gap-2">
                        <img
                          src={share.user?.avatar || "https://api.dicebear.com/7.x/avataaars/svg?seed=user"}
                          alt={share.user?.name}
                          className="w-6 h-6 rounded-full"
                        />
                        <span className="text-sm font-medium">{share.user?.name}</span>
                      </div>
                      <div className="flex items-center gap-1">
                        {Array.from({ length: share.rating }).map((_, i) => (
                          <Star key={i} className="w-3 h-3 fill-yellow-400 text-yellow-400" />
                        ))}
                      </div>
                    </div>
                    <p className="text-sm text-muted-foreground">{share.comment}</p>
                    <p className="text-xs text-muted-foreground mt-1">{formatTimeAgo(share.createdAt)}</p>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      </DialogContent>
    </Dialog>
  );
}

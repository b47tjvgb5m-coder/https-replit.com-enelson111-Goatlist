import { useState } from "react";
import { Card, CardContent, CardFooter, CardHeader } from "@/components/ui/card";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Heart, Package, UserPlus, UserCheck } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { motion } from "framer-motion";
import { useLocation, Link } from "wouter";
import { ShareButton } from "./ShareButton";
import rekoIcon from "@assets/generated_images/token_icon_for_reko_currency.png";
import { useTribeMembers } from "@/lib/useTribeMembers";
import { TribeMember } from "@/lib/mockData";

interface KitCardProps {
  kit: any;
}

export function KitCard({ kit }: KitCardProps) {
  const [, navigate] = useLocation();
  const { isFollowing, requestFollow } = useTribeMembers();
  const products = kit.products || [];
  const creator = kit.creator;
  const totalCents = products.reduce((s: number, p: any) => s + (p.price || 0), 0);
  const totalReko = products.reduce((s: number, p: any) => s + (p.rekoReward || 0), 0);

  const creatorId = creator?.id || creator?.handle || "creator";
  const following = isFollowing(creatorId);

  function handleFollow(e: React.MouseEvent) {
    e.stopPropagation();
    if (following) return;
    const member: TribeMember = {
      id: creatorId,
      name: creator?.name || "Creator",
      handle: `@${(creator?.handle || "creator").replace("@", "")}`,
      avatar: creator?.avatar || "",
      specialty: kit.category || "Health & Wellness",
      bio: kit.description || "",
      kitsCount: 1,
      followersCount: "0",
    };
    requestFollow(member);
  }

  return (
    <motion.div
      whileHover={{ y: -4 }}
      transition={{ duration: 0.2 }}
      onClick={() => navigate(`/kit/${kit.id}`)}
      className="cursor-pointer"
      data-testid={`card-kit-${kit.id}`}
    >
      <Card className="overflow-hidden border-border/50 h-full flex flex-col group hover:shadow-xl hover:shadow-primary/5 transition-all duration-300">

        {/* Image grid */}
        <div className="aspect-[4/3] grid grid-cols-2 gap-0.5 bg-secondary relative group-hover:opacity-95 transition-opacity">
          {products.length > 0 ? (
            <>
              {products.slice(0, 4).map((product: any, idx: number) => (
                <div key={product.id || idx}
                  className="relative overflow-hidden bg-gradient-to-br from-orange-100 to-orange-50 dark:from-orange-900/20 dark:to-orange-900/10 flex items-center justify-center">
                  {product.image ? (
                    <img src={product.image} alt={product.name} className="w-full h-full object-cover" />
                  ) : (
                    <div className="text-xs font-bold text-orange-300 p-2 text-center">
                      {product.brand || "Product"}
                    </div>
                  )}
                </div>
              ))}
              {products.length < 4 && Array.from({ length: 4 - products.length }).map((_, i) => (
                <div key={`empty-${i}`} className="bg-gradient-to-br from-secondary to-secondary/50" />
              ))}
            </>
          ) : (
            Array.from({ length: 4 }).map((_, i) => (
              <div key={i} className="bg-gradient-to-br from-orange-100 to-orange-50 dark:from-orange-900/20 dark:to-orange-800/10 flex items-center justify-center">
                {i === 0 && <Package className="w-8 h-8 text-orange-200 dark:text-orange-800" />}
              </div>
            ))
          )}

          {/* Item count badge */}
          <div className="absolute top-2 right-2 bg-black/60 backdrop-blur text-white px-2 py-1 rounded text-xs font-bold">
            {products.length} Items
          </div>
          {/* REKO badge */}
          {totalReko > 0 && (
            <div className="absolute top-2 left-2 flex items-center gap-1 bg-black/60 backdrop-blur text-white px-2 py-1 rounded text-xs font-bold">
              <img src={rekoIcon} className="w-3 h-3" />
              +{totalReko * 2}
            </div>
          )}
          {/* Creator avatar overlay — bottom left */}
          {creator && (
            <Link
              href={`/profile/${(creator.handle || "creator").replace("@", "")}`}
              onClick={e => e.stopPropagation()}
              className="absolute bottom-2 left-2 flex items-center gap-1.5 group/creator"
              data-testid={`link-creator-avatar-${kit.id}`}
            >
              <div className="ring-2 ring-white dark:ring-black/60 rounded-full shadow-md group-hover/creator:ring-primary transition-all">
                <Avatar className="h-8 w-8">
                  <AvatarImage src={creator.avatar || undefined} />
                  <AvatarFallback className="text-xs font-bold bg-primary text-white">
                    {(creator.name || creator.handle || "?")[0].toUpperCase()}
                  </AvatarFallback>
                </Avatar>
              </div>
              <span className="text-[10px] font-semibold text-white drop-shadow bg-black/40 backdrop-blur-sm px-1.5 py-0.5 rounded-full opacity-0 group-hover/creator:opacity-100 transition-opacity whitespace-nowrap">
                @{(creator.handle || "creator").replace("@", "")}
              </span>
            </Link>
          )}
        </div>

        <CardHeader className="p-4 pb-2">
          <div className="min-w-0">
            <h3 className="font-heading font-bold text-base leading-tight group-hover:text-primary transition-colors truncate">
              {kit.title}
            </h3>
            {/* Creator — directly under title */}
            {creator && (
              <Link
                href={`/profile/${(creator.handle || "creator").replace("@", "")}`}
                onClick={e => e.stopPropagation()}
                className="flex items-center gap-1.5 mt-1.5 group/creatortitle w-fit"
                data-testid={`link-creator-title-${kit.id}`}
              >
                <Avatar className="h-5 w-5 ring-1 ring-border">
                  <AvatarImage src={creator.avatar || undefined} />
                  <AvatarFallback className="text-[9px] font-bold bg-primary/10 text-primary">
                    {(creator.name || creator.handle || "?")[0].toUpperCase()}
                  </AvatarFallback>
                </Avatar>
                <span className="text-[11px] font-medium text-muted-foreground group-hover/creatortitle:text-primary group-hover/creatortitle:underline transition-colors">
                  @{(creator.handle || "creator").replace("@", "")}
                </span>
              </Link>
            )}
            <div className="flex flex-wrap gap-1 mt-1.5">
              {kit.category && (
                <Badge variant="secondary" className="text-[10px] px-1.5 py-0 h-4 bg-primary/10 text-primary">
                  {kit.category}
                </Badge>
              )}
              {(kit.tags || []).slice(0, 2).map((tag: string) => (
                <Badge key={tag} variant="secondary" className="text-[10px] px-1.5 py-0 h-4">
                  #{tag}
                </Badge>
              ))}
            </div>
          </div>
        </CardHeader>

        <CardContent className="p-4 pt-1 flex-grow">
          <p className="text-xs text-muted-foreground line-clamp-2">
            {kit.description || "A curated collection of products"}
          </p>
        </CardContent>

        <CardFooter className="p-4 pt-0 border-t border-border/50 mt-auto flex items-center justify-between bg-secondary/20">
          <button
            onClick={handleFollow}
            data-testid={`button-follow-kit-${kit.id}`}
            className={`flex items-center gap-0.5 text-[10px] font-semibold px-1.5 py-0.5 rounded-full border transition-all ${
              following
                ? "border-primary/30 text-primary bg-primary/5"
                : "border-border text-muted-foreground hover:border-primary hover:text-primary"
            }`}
          >
            {following
              ? <><UserCheck className="w-2.5 h-2.5" /> Following</>
              : <><UserPlus className="w-2.5 h-2.5" /> Follow</>
            }
          </button>

          <div className="flex items-center gap-2 text-muted-foreground" onClick={e => e.stopPropagation()}>
            {totalCents > 0 && (
              <span className="text-xs font-bold text-foreground">
                ${(totalCents / 100).toFixed(2)}
              </span>
            )}
            <div className="flex items-center gap-0.5 text-xs hover:text-red-500 transition-colors">
              <Heart className="w-3.5 h-3.5" />
              <span>{kit.likes || 0}</span>
            </div>
            <ShareButton
              url={`/kit/${kit.id}`}
              title={kit.title}
              text={kit.description}
              className="h-6 w-6 p-0 text-muted-foreground hover:text-foreground"
              size="icon"
            />
          </div>
        </CardFooter>
      </Card>
    </motion.div>
  );
}

import { useKits } from "@/lib/hooks";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { Loader2, Sparkles } from "lucide-react";
import { Link } from "wouter";

export function GoatNow() {
  const { data: kits, isLoading } = useKits();

  if (isLoading) {
    return (
      <div className="flex items-center justify-center py-8">
        <Loader2 className="w-6 h-6 animate-spin text-primary" />
      </div>
    );
  }

  if (!kits || kits.length === 0) {
    return null;
  }

  return (
    <section className="mb-8">
      <div className="flex items-center gap-2 mb-4">
        <Sparkles className="w-5 h-5 text-blue-500" />
        <h2 className="font-heading font-bold text-xl">GoatNow</h2>
        <Badge variant="secondary" className="text-xs">Trending</Badge>
      </div>
      
      <p className="text-sm text-muted-foreground mb-4">
        Discover content recommendations from your trusted Tribe
      </p>

      <div className="flex gap-4 overflow-x-auto pb-4 -mx-4 px-4 scrollbar-hide">
        {kits.map((kit: any) => (
          <Link key={kit.id} href={`/kit/${kit.id}`} data-testid={`link-goatnow-${kit.id}`}>
            <div 
              data-testid={`goatnow-card-${kit.id}`}
              className="flex-shrink-0 w-40 group cursor-pointer"
            >
              <div className="relative aspect-square rounded-xl overflow-hidden mb-2 bg-gradient-to-br from-primary/20 to-blue-500/20 border-2 border-transparent group-hover:border-primary transition-all">
                {kit.products && kit.products[0]?.image ? (
                  <img 
                    src={kit.products[0].image} 
                    alt={kit.title}
                    className="w-full h-full object-cover group-hover:scale-105 transition-transform"
                  />
                ) : (
                  <div className="w-full h-full flex items-center justify-center text-4xl">
                    {kit.category === 'Golf' ? '⛳' : kit.category === 'Kitchen' ? '🍳' : kit.category === 'Tech' ? '💻' : '📦'}
                  </div>
                )}
                
                <div className="absolute bottom-2 left-2">
                  <Avatar className="w-6 h-6 border-2 border-white">
                    <AvatarImage src={kit.creator?.avatar} />
                    <AvatarFallback className="text-[10px]">
                      {kit.creator?.name?.[0] || 'C'}
                    </AvatarFallback>
                  </Avatar>
                </div>
              </div>
              
              <h3 className="font-medium text-sm line-clamp-2 group-hover:text-primary transition-colors">
                {kit.title}
              </h3>
              <p className="text-xs text-muted-foreground">
                @{kit.creator?.handle || 'creator'}
              </p>
            </div>
          </Link>
        ))}
      </div>
    </section>
  );
}

import { useState } from "react";
import { Navbar } from "@/components/Navbar";
import { BottomNav } from "@/components/BottomNav";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Search as SearchIcon, TrendingUp, Users, Package, Flame } from "lucide-react";
import { useKits } from "@/lib/hooks";
import { KitCard } from "@/components/KitCard";

const trendingSearches = [
  "Golf gear",
  "Kitchen essentials",
  "Tech setup",
  "Fitness equipment",
  "Home office",
  "Fashion"
];

const categories = [
  { name: "Tech", icon: "💻", count: 42 },
  { name: "Kitchen", icon: "🍳", count: 38 },
  { name: "Sports", icon: "⚽", count: 65 },
  { name: "Fashion", icon: "👔", count: 89 },
  { name: "Home", icon: "🏠", count: 34 },
  { name: "Fitness", icon: "💪", count: 27 }
];

export default function SearchPage() {
  const [query, setQuery] = useState("");
  const { data: kits } = useKits();
  
  const filteredKits = kits?.filter((kit: any) => 
    query.length > 0 && (
      kit.title.toLowerCase().includes(query.toLowerCase()) ||
      kit.category?.toLowerCase().includes(query.toLowerCase()) ||
      kit.creator?.name?.toLowerCase().includes(query.toLowerCase())
    )
  );

  return (
    <div className="min-h-screen bg-background pb-20 md:pb-0">
      <Navbar />
      
      <main className="container mx-auto px-4 py-6">
        <div className="max-w-2xl mx-auto">
          <div className="relative mb-6">
            <SearchIcon className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-muted-foreground" />
            <Input
              placeholder="Search creators, products, kits..."
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              className="pl-12 h-12 text-lg rounded-full border-2 focus-visible:ring-primary"
              data-testid="input-search"
            />
          </div>

          {query.length > 0 && filteredKits && filteredKits.length > 0 ? (
            <div className="space-y-4">
              <h2 className="font-heading font-bold">Results for "{query}"</h2>
              <div className="grid gap-4">
                {filteredKits.map((kit: any) => (
                  <KitCard key={kit.id} kit={kit} />
                ))}
              </div>
            </div>
          ) : query.length > 0 ? (
            <div className="text-center py-12">
              <Package className="w-16 h-16 mx-auto text-muted-foreground mb-4" />
              <h3 className="font-heading font-bold text-lg mb-2">No results found</h3>
              <p className="text-muted-foreground">
                Try different keywords or browse categories below
              </p>
            </div>
          ) : (
            <>
              <section className="mb-8">
                <div className="flex items-center gap-2 mb-4">
                  <TrendingUp className="w-5 h-5 text-primary" />
                  <h2 className="font-heading font-bold">Trending Searches</h2>
                </div>
                <div className="flex flex-wrap gap-2">
                  {trendingSearches.map((term) => (
                    <Button
                      key={term}
                      variant="outline"
                      className="rounded-full"
                      onClick={() => setQuery(term)}
                      data-testid={`search-trending-${term.toLowerCase().replace(/\s/g, '-')}`}
                    >
                      <Flame className="w-3 h-3 mr-1 text-orange-500" />
                      {term}
                    </Button>
                  ))}
                </div>
              </section>

              <section className="mb-8">
                <div className="flex items-center gap-2 mb-4">
                  <Package className="w-5 h-5 text-blue-500" />
                  <h2 className="font-heading font-bold">Browse Categories</h2>
                </div>
                <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
                  {categories.map((category) => (
                    <Button
                      key={category.name}
                      variant="outline"
                      className="h-auto py-4 flex-col gap-1 hover:border-primary hover:bg-primary/5"
                      onClick={() => setQuery(category.name)}
                      data-testid={`search-category-${category.name.toLowerCase()}`}
                    >
                      <span className="text-2xl">{category.icon}</span>
                      <span className="font-medium">{category.name}</span>
                      <span className="text-xs text-muted-foreground">{category.count} kits</span>
                    </Button>
                  ))}
                </div>
              </section>

              <section>
                <div className="flex items-center gap-2 mb-4">
                  <Users className="w-5 h-5 text-green-500" />
                  <h2 className="font-heading font-bold">Top Creators</h2>
                </div>
                <div className="space-y-3">
                  {[
                    { name: "Jordan Spieth", handle: "jordanspieth", followers: "2.3M", category: "Golf" },
                    { name: "Sarah Chen", handle: "sarahcooks", followers: "890K", category: "Kitchen" },
                    { name: "Mike Johnson", handle: "techmikereviews", followers: "1.2M", category: "Tech" }
                  ].map((creator) => (
                    <button
                      key={creator.handle}
                      className="flex items-center justify-between p-3 rounded-lg border hover:bg-secondary/50 cursor-pointer transition-colors w-full text-left"
                      data-testid={`button-creator-${creator.handle}`}
                    >
                      <div className="flex items-center gap-3">
                        <div className="w-10 h-10 rounded-full bg-gradient-to-br from-primary to-orange-500 flex items-center justify-center text-white font-bold">
                          {creator.name[0]}
                        </div>
                        <div>
                          <p className="font-medium text-sm">{creator.name}</p>
                          <p className="text-xs text-muted-foreground">@{creator.handle}</p>
                        </div>
                      </div>
                      <div className="text-right">
                        <Badge variant="secondary">{creator.category}</Badge>
                        <p className="text-xs text-muted-foreground mt-1">{creator.followers}</p>
                      </div>
                    </button>
                  ))}
                </div>
              </section>
            </>
          )}
        </div>
      </main>

      <BottomNav />
    </div>
  );
}

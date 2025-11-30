import { Navbar } from "@/components/Navbar";
import { Hero } from "@/components/Hero";
import { KitCard } from "@/components/KitCard";
import { FeedCard } from "@/components/FeedCard";
import { useKits, useFeed } from "@/lib/hooks";
import { Button } from "@/components/ui/button";
import { ArrowRight, Flame, Compass, Loader2 } from "lucide-react";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";

export default function Home() {
  const { data: kits, isLoading: kitsLoading } = useKits();
  const { data: feed, isLoading: feedLoading } = useFeed();

  return (
    <div className="min-h-screen bg-background font-sans text-foreground selection:bg-primary/20">
      <Navbar />
      <main>
        <Hero />
        
        <div className="container mx-auto px-4 py-8">
          <Tabs defaultValue="mygoatlist" className="w-full">
            <div className="flex items-center justify-between mb-6 sticky top-16 z-40 bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/60 py-4 border-b border-border/40">
              <TabsList className="bg-secondary/50 p-1 rounded-full">
                <TabsTrigger value="mygoatlist" className="rounded-full px-6 gap-2 data-[state=active]:bg-background data-[state=active]:shadow-sm">
                  <Flame className="w-4 h-4 text-orange-500" /> MyGoatList
                </TabsTrigger>
                <TabsTrigger value="discover" className="rounded-full px-6 gap-2 data-[state=active]:bg-background data-[state=active]:shadow-sm">
                  <Compass className="w-4 h-4 text-blue-500" /> Discover Kits
                </TabsTrigger>
              </TabsList>
            </div>

            <TabsContent value="mygoatlist" className="mt-0">
              <div className="grid grid-cols-1 lg:grid-cols-[2fr_1fr] gap-8">
                {/* Main Feed Column */}
                <div className="max-w-2xl w-full mx-auto">
                  {feedLoading ? (
                    <div className="flex items-center justify-center py-12">
                      <Loader2 className="w-8 h-8 animate-spin text-primary" />
                    </div>
                  ) : feed && feed.length > 0 ? (
                    <>
                      {feed.map((item: any) => (
                        <FeedCard key={item.id} item={item} />
                      ))}
                      
                      <div className="text-center py-8 text-muted-foreground text-sm">
                        You've reached the end of the list!
                        <br/>
                        <Button variant="link" className="text-primary">Refresh for more</Button>
                      </div>
                    </>
                  ) : (
                    <div className="text-center py-12 text-muted-foreground">
                      <p className="mb-4">No posts yet. Be the first to share!</p>
                      <Button>Create a Post</Button>
                    </div>
                  )}
                </div>

                {/* Sidebar (Desktop Only) */}
                <div className="hidden lg:block space-y-6">
                  <div className="sticky top-24">
                    <div className="bg-card border border-border rounded-xl p-5 shadow-sm mb-6">
                      <h3 className="font-heading font-bold text-lg mb-4">Top Creators</h3>
                      <div className="space-y-4">
                        {[1, 2, 3].map(i => (
                          <div key={i} className="flex items-center justify-between">
                            <div className="flex items-center gap-3">
                              <div className="w-10 h-10 rounded-full bg-secondary animate-pulse" />
                              <div className="space-y-1">
                                <div className="h-3 w-24 bg-secondary rounded animate-pulse" />
                                <div className="h-2 w-16 bg-secondary/50 rounded animate-pulse" />
                              </div>
                            </div>
                            <Button variant="outline" size="sm" className="h-8 rounded-full">Follow</Button>
                          </div>
                        ))}
                      </div>
                    </div>

                    <div className="bg-gradient-to-br from-primary/10 to-blue-500/10 border border-primary/20 rounded-xl p-5">
                      <h3 className="font-heading font-bold text-lg mb-2 text-primary">Earn REKO</h3>
                      <p className="text-sm text-muted-foreground mb-4">
                        Create a GoatRank challenge or curate a kit to start earning today.
                      </p>
                      <Button className="w-full font-bold rounded-full">Start Earning</Button>
                    </div>
                  </div>
                </div>
              </div>
            </TabsContent>

            <TabsContent value="discover" className="mt-0">
               <div className="flex items-center justify-between mb-8">
                <div>
                  <h2 className="text-3xl font-heading font-bold mb-2">Trending Goatkits</h2>
                  <p className="text-muted-foreground">The most popular collections this week</p>
                </div>
                <Button variant="ghost" className="hidden sm:flex gap-2 text-primary hover:text-primary/80">
                  View All <ArrowRight className="w-4 h-4" />
                </Button>
              </div>
              
              {kitsLoading ? (
                <div className="flex items-center justify-center py-12">
                  <Loader2 className="w-8 h-8 animate-spin text-primary" />
                </div>
              ) : kits && kits.length > 0 ? (
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-8">
                  {kits.map((kit: any) => (
                    <KitCard key={kit.id} kit={kit} />
                  ))}
                </div>
              ) : (
                <div className="text-center py-12 text-muted-foreground">
                  <p className="mb-4">No kits yet. Create the first one!</p>
                  <Button>Create a Kit</Button>
                </div>
              )}
            </TabsContent>
          </Tabs>
        </div>

        {/* How it works section */}
        <section className="bg-secondary/30 py-20 border-y border-border">
          <div className="container mx-auto px-4">
            <div className="text-center max-w-2xl mx-auto mb-16">
              <h2 className="text-3xl md:text-4xl font-heading font-bold mb-4">Shop, Share, Earn</h2>
              <p className="text-muted-foreground text-lg">
                Goatlist isn't just a marketplace. It's a community where your taste pays off.
              </p>
            </div>

            <div className="grid md:grid-cols-3 gap-8">
              {[
                {
                  title: "Curate Kits",
                  desc: "Group your favorite products into themed Goatkits to share with your followers.",
                  icon: "🎨"
                },
                {
                  title: "Earn REKO",
                  desc: "Get rewarded with REKO tokens whenever someone shops from your lists.",
                  icon: "🪙"
                },
                {
                  title: "Asset-Lite",
                  desc: "We handle the logistics via FBA. You never have to touch inventory.",
                  icon: "📦"
                }
              ].map((item, i) => (
                <div key={i} className="bg-background p-8 rounded-2xl border border-border shadow-sm hover:shadow-md transition-shadow">
                  <div className="text-4xl mb-4">{item.icon}</div>
                  <h3 className="text-xl font-bold font-heading mb-2">{item.title}</h3>
                  <p className="text-muted-foreground">{item.desc}</p>
                </div>
              ))}
            </div>
          </div>
        </section>
      </main>
      
      <footer className="bg-black text-white py-12">
        <div className="container mx-auto px-4 flex flex-col md:flex-row justify-between items-center gap-6">
          <div className="font-heading font-bold text-2xl tracking-tight">GOATLIST</div>
          <div className="text-sm text-gray-400">© 2025 Goatlist. All rights reserved.</div>
        </div>
      </footer>
    </div>
  );
}

import { useState } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { Navbar } from "@/components/Navbar";
import { BottomNav } from "@/components/BottomNav";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import {
  Plus, X, Heart, Share2, ExternalLink, Sparkles, Package,
  ShoppingBag, TrendingUp, Zap, BarChart3, Eye, Star,
  Edit3, Trash2, ArrowUpRight, Trophy, Crown, BookOpen
} from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";
import { Link, useLocation } from "wouter";
import { KitCard } from "@/components/KitCard";
import { KitTutorialModal } from "@/components/KitTutorialModal";
import rekoIcon from "@assets/generated_images/token_icon_for_reko_currency.png";
import { currentUser } from "@/lib/mockData";
import { useToast } from "@/hooks/use-toast";

interface WishlistItem {
  id: string;
  name: string;
  brand?: string;
  price?: number;
  image?: string;
  category: string;
  productLink?: string;
}

const sampleWishlist: WishlistItem[] = [
  { id: "1", name: "Supreme Tentacle Shoes", brand: "Supreme", price: 14999, category: "Fashion" },
  { id: "2", name: "Noise-Cancelling Headphones Mk2", brand: "Alty Audio", price: 29999, category: "Tech" },
  { id: "3", name: "Casual Hats", brand: "New Era", price: 3999, category: "Fashion" },
  { id: "4", name: "American Poetic Bicycle", brand: "Trek", price: 89999, category: "Sports" },
];

// Mock analytics data
const MOCK_ANALYTICS = {
  totalRekoEarned: 850,
  affiliateRevenue: 47.20,
  totalKitViews: 1240,
  totalPurchases: 9,
  topKitTitle: "My Fitness Essentials",
  recentTransactions: [
    { date: "2 days ago", desc: "Kit purchase — someone bought your kit", reko: +100 },
    { date: "4 days ago", desc: "Published new GoatKit", reko: +50 },
    { date: "1 week ago", desc: "Kit purchase — someone bought your kit", reko: +100 },
    { date: "2 weeks ago", desc: "Published new GoatKit", reko: +50 },
  ],
};

function StatCard({ label, value, icon: Icon, color }: { label: string; value: string; icon: any; color: string }) {
  return (
    <div className="bg-secondary/30 rounded-xl p-4 border border-border flex items-center gap-3">
      <div className={`w-10 h-10 rounded-xl flex items-center justify-center ${color}`}>
        <Icon className="w-5 h-5" />
      </div>
      <div>
        <p className="text-xs text-muted-foreground">{label}</p>
        <p className="font-heading font-bold text-lg leading-tight">{value}</p>
      </div>
    </div>
  );
}

export default function MyGoatlistPage() {
  const [wishlist, setWishlist] = useState<WishlistItem[]>(sampleWishlist);
  const [showAddForm, setShowAddForm] = useState(false);
  const [newItemUrl, setNewItemUrl] = useState("");
  const [showTutorial, setShowTutorial] = useState(false);
  const [, navigate] = useLocation();
  const { toast } = useToast();

  const openTutorial = () => setShowTutorial(true);
  const handleStartBuilding = () => navigate("/create");

  const { data: myKits = [], isLoading: kitsLoading } = useQuery<any[]>({
    queryKey: [`/api/users/${currentUser.id}/kits`],
    queryFn: () => fetch(`/api/users/${currentUser.id}/kits`).then(r => r.json()),
  });

  const removeWishlistItem = (id: string) => {
    setWishlist(prev => prev.filter(item => item.id !== id));
    toast({ title: "Removed from wishlist" });
  };

  const handleAddItem = () => {
    if (!newItemUrl.trim()) return;
    let hostname = "";
    try { hostname = new URL(newItemUrl).hostname; } catch { hostname = "unknown"; }
    const newItem: WishlistItem = {
      id: Date.now().toString(),
      name: "Product from " + hostname,
      category: "Shopping",
      productLink: newItemUrl,
    };
    setWishlist(prev => [newItem, ...prev]);
    setNewItemUrl("");
    setShowAddForm(false);
    toast({ title: "Added to wishlist" });
  };

  const wishlistTotal = wishlist.reduce((s, i) => s + (i.price || 0), 0);

  return (
    <div className="min-h-screen bg-background pb-20 md:pb-0">
      <Navbar />

      <main className="container mx-auto px-4 py-6">
        <div className="max-w-4xl mx-auto">

          {/* Tutorial modal */}
          <KitTutorialModal
            open={showTutorial}
            onClose={() => setShowTutorial(false)}
            onStartBuilding={handleStartBuilding}
          />

          {/* Header */}
          <div className="flex items-start justify-between mb-6">
            <div>
              <h1 className="text-2xl font-heading font-bold flex items-center gap-2">
                My Goatlist <Sparkles className="w-5 h-5 text-primary" />
              </h1>
              <p className="text-sm text-muted-foreground mt-0.5">
                Your creator studio — manage kits, wishlist, and earnings
              </p>
            </div>
            <div className="flex items-center gap-2">
              <Button
                variant="outline"
                size="sm"
                onClick={openTutorial}
                className="rounded-full gap-1.5 hidden sm:flex"
                data-testid="button-kit-tutorial"
              >
                <BookOpen className="w-3.5 h-3.5" /> How it works
              </Button>
              <Button
                onClick={openTutorial}
                className="rounded-full gap-2 bg-primary text-white"
                data-testid="button-create-kit"
              >
                <Plus className="w-4 h-4" /> Create Kit
              </Button>
            </div>
          </div>

          <Tabs defaultValue="kits">
            <TabsList className="w-full mb-6">
              <TabsTrigger value="kits" className="flex-1 gap-1.5">
                <ShoppingBag className="w-4 h-4" /> My Kits
                {myKits.length > 0 && <Badge variant="secondary" className="ml-1">{myKits.length}</Badge>}
              </TabsTrigger>
              <TabsTrigger value="wishlist" className="flex-1 gap-1.5">
                <Heart className="w-4 h-4" /> Wishlist
                {wishlist.length > 0 && <Badge variant="secondary" className="ml-1">{wishlist.length}</Badge>}
              </TabsTrigger>
              <TabsTrigger value="analytics" className="flex-1 gap-1.5">
                <BarChart3 className="w-4 h-4" /> Analytics
              </TabsTrigger>
            </TabsList>

            {/* ── MY KITS TAB ── */}
            <TabsContent value="kits">
              {kitsLoading ? (
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
                  {Array.from({ length: 3 }).map((_, i) => (
                    <div key={i} className="rounded-xl border border-border overflow-hidden">
                      <Skeleton className="aspect-[4/3] w-full" />
                      <div className="p-4 space-y-2">
                        <Skeleton className="h-5 w-3/4" />
                        <Skeleton className="h-3 w-full" />
                        <Skeleton className="h-8 w-full mt-2 rounded-full" />
                      </div>
                    </div>
                  ))}
                </div>
              ) : myKits.length > 0 ? (
                <div className="space-y-6">
                  {/* Quick stats row */}
                  <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                    <StatCard label="Total Kits" value={String(myKits.length)} icon={ShoppingBag} color="bg-primary/10 text-primary" />
                    <StatCard label="Total Likes" value={String(myKits.reduce((s: number, k: any) => s + (k.likes || 0), 0))} icon={Heart} color="bg-red-100 dark:bg-red-900/20 text-red-500" />
                    <StatCard label="REKO Earned" value={`${MOCK_ANALYTICS.totalRekoEarned}`} icon={Zap} color="bg-yellow-100 dark:bg-yellow-900/20 text-yellow-600" />
                    <StatCard label="Kit Views" value={`${MOCK_ANALYTICS.totalKitViews.toLocaleString()}`} icon={Eye} color="bg-blue-100 dark:bg-blue-900/20 text-blue-600" />
                  </div>

                  {/* Kit grid */}
                  <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
                    {myKits.map((kit: any, i: number) => (
                      <motion.div key={kit.id}
                        initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }}
                        transition={{ delay: i * 0.06 }}
                        className="relative"
                      >
                        <KitCard kit={kit} />
                        {/* Edit overlay buttons */}
                        <div className="absolute top-2 left-2 flex gap-1.5">
                          <button className="w-7 h-7 rounded-full bg-white/90 dark:bg-black/80 shadow flex items-center justify-center hover:bg-white transition-colors"
                            title="Edit kit">
                            <Edit3 className="w-3 h-3" />
                          </button>
                        </div>
                      </motion.div>
                    ))}
                  </div>

                  {/* Creator tips */}
                  <div className="bg-gradient-to-r from-primary/10 to-orange-500/10 rounded-2xl p-5 border border-primary/20">
                    <h3 className="font-heading font-bold mb-2 flex items-center gap-2">
                      <Crown className="w-4 h-4 text-yellow-500" /> Creator Benefits
                    </h3>
                    <ul className="text-sm text-muted-foreground space-y-1.5">
                      <li className="flex items-center gap-2"><Zap className="w-3.5 h-3.5 text-primary flex-shrink-0" /> Earn 100% of Amazon affiliate commissions on kit sales</li>
                      <li className="flex items-center gap-2"><Zap className="w-3.5 h-3.5 text-primary flex-shrink-0" /> Your followers earn 2× REKO when they buy the full kit</li>
                      <li className="flex items-center gap-2"><Zap className="w-3.5 h-3.5 text-primary flex-shrink-0" /> Amazon FBA handles all fulfillment and delivery</li>
                    </ul>
                  </div>
                </div>
              ) : (
                <div className="text-center py-16">
                  <div className="w-20 h-20 rounded-2xl bg-secondary/50 flex items-center justify-center mx-auto mb-4">
                    <ShoppingBag className="w-10 h-10 text-muted-foreground/40" />
                  </div>
                  <h3 className="font-heading font-bold text-xl mb-2">No kits yet</h3>
                  <p className="text-muted-foreground mb-6 max-w-sm mx-auto">
                    Create your first GoatKit to start earning affiliate revenue and REKO rewards.
                  </p>
                  <div className="flex items-center justify-center gap-3 flex-wrap">
                    <Button
                      onClick={openTutorial}
                      className="rounded-full gap-2 bg-primary text-white px-8"
                      data-testid="button-create-first-kit"
                    >
                      <Plus className="w-4 h-4" /> Create Your First Kit
                    </Button>
                    <Button
                      variant="outline"
                      onClick={openTutorial}
                      className="rounded-full gap-2"
                      data-testid="button-how-it-works-empty"
                    >
                      <BookOpen className="w-4 h-4" /> How it works
                    </Button>
                  </div>
                </div>
              )}
            </TabsContent>

            {/* ── WISHLIST TAB ── */}
            <TabsContent value="wishlist">
              <div className="space-y-4">
                {/* Add item */}
                <div className="flex items-center justify-between">
                  <p className="text-sm text-muted-foreground">{wishlist.length} saved items · ${(wishlistTotal / 100).toFixed(2)} total value</p>
                  <Button size="sm" variant="outline" onClick={() => setShowAddForm(!showAddForm)}
                    className="rounded-full gap-1.5" data-testid="button-add-item">
                    <Plus className="w-3.5 h-3.5" /> Add Item
                  </Button>
                </div>

                <AnimatePresence>
                  {showAddForm && (
                    <motion.div initial={{ opacity: 0, height: 0 }} animate={{ opacity: 1, height: "auto" }} exit={{ opacity: 0, height: 0 }} className="overflow-hidden">
                      <Card>
                        <CardContent className="p-4">
                          <p className="text-sm font-medium mb-3">Paste an Amazon product link</p>
                          <div className="flex gap-2">
                            <Input placeholder="https://amazon.com/..." value={newItemUrl}
                              onChange={e => setNewItemUrl(e.target.value)}
                              onKeyDown={e => e.key === "Enter" && handleAddItem()}
                              data-testid="input-item-url" />
                            <Button onClick={handleAddItem} data-testid="button-confirm-add">Add</Button>
                          </div>
                          <p className="text-xs text-muted-foreground mt-2">
                            We'll automatically fetch the product details
                          </p>
                        </CardContent>
                      </Card>
                    </motion.div>
                  )}
                </AnimatePresence>

                <div className="grid gap-3">
                  <AnimatePresence mode="popLayout">
                    {wishlist.map((item, index) => (
                      <motion.div key={item.id} layout
                        initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }}
                        exit={{ opacity: 0, x: -100 }} transition={{ delay: index * 0.04 }}>
                        <Card className="overflow-hidden hover:shadow-md transition-shadow group">
                          <CardContent className="p-0">
                            <div className="flex items-stretch">
                              <div className="w-20 h-20 bg-gradient-to-br from-primary/10 to-blue-500/10 flex items-center justify-center flex-shrink-0">
                                {item.image ? (
                                  <img src={item.image} alt={item.name} className="w-full h-full object-cover" />
                                ) : (
                                  <Package className="w-7 h-7 text-muted-foreground/40" />
                                )}
                              </div>
                              <div className="flex-1 p-3 flex flex-col justify-between min-w-0">
                                <div className="flex items-start justify-between gap-2">
                                  <div className="min-w-0">
                                    <h3 className="font-medium text-sm line-clamp-1">{item.name}</h3>
                                    {item.brand && <p className="text-xs text-muted-foreground">{item.brand}</p>}
                                  </div>
                                  <Button variant="ghost" size="icon" className="h-6 w-6 opacity-0 group-hover:opacity-100 flex-shrink-0"
                                    onClick={() => removeWishlistItem(item.id)} data-testid={`button-remove-${item.id}`}>
                                    <X className="w-3.5 h-3.5" />
                                  </Button>
                                </div>
                                <div className="flex items-center justify-between mt-1.5">
                                  <Badge variant="secondary" className="text-xs">{item.category}</Badge>
                                  <div className="flex items-center gap-2">
                                    {item.price && <span className="font-bold text-sm">${(item.price / 100).toFixed(2)}</span>}
                                    {item.productLink && (
                                      <a href={item.productLink} target="_blank" rel="noopener noreferrer">
                                        <Button variant="ghost" size="icon" className="h-6 w-6 text-muted-foreground hover:text-primary">
                                          <ExternalLink className="w-3.5 h-3.5" />
                                        </Button>
                                      </a>
                                    )}
                                  </div>
                                </div>
                              </div>
                            </div>
                          </CardContent>
                        </Card>
                      </motion.div>
                    ))}
                  </AnimatePresence>
                </div>

                {wishlist.length > 0 && (
                  <div className="bg-gradient-to-r from-primary/10 to-orange-500/10 rounded-xl p-4 border border-primary/20">
                    <h3 className="font-heading font-bold mb-1">Turn your wishlist into a GoatKit</h3>
                    <p className="text-sm text-muted-foreground mb-3">
                      Share these {wishlist.length} items as a curated kit and earn REKO + affiliate fees.
                    </p>
                    <div className="flex gap-2">
                      <Link href="/create" className="flex-1">
                        <Button className="w-full gap-2 rounded-full" data-testid="button-create-from-wishlist">
                          <Heart className="w-4 h-4" /> Create Kit from Wishlist
                        </Button>
                      </Link>
                      <Button variant="outline" className="flex-1 gap-2 rounded-full" data-testid="button-share-list">
                        <Share2 className="w-4 h-4" /> Share List
                      </Button>
                    </div>
                  </div>
                )}

                {wishlist.length === 0 && (
                  <div className="text-center py-12">
                    <Package className="w-14 h-14 mx-auto text-muted-foreground/30 mb-4" />
                    <h3 className="font-bold text-lg mb-2">Your wishlist is empty</h3>
                    <p className="text-muted-foreground text-sm mb-4">Save Amazon products to share with your Tribe</p>
                    <Button onClick={() => setShowAddForm(true)} className="rounded-full gap-2">
                      <Plus className="w-4 h-4" /> Add Your First Item
                    </Button>
                  </div>
                )}
              </div>
            </TabsContent>

            {/* ── ANALYTICS TAB ── */}
            <TabsContent value="analytics">
              <div className="space-y-6">
                {/* Overview stats */}
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                  <StatCard label="REKO Earned" value={`${MOCK_ANALYTICS.totalRekoEarned}`} icon={Zap} color="bg-primary/10 text-primary" />
                  <StatCard label="Affiliate Revenue" value={`$${MOCK_ANALYTICS.affiliateRevenue.toFixed(2)}`} icon={TrendingUp} color="bg-green-100 dark:bg-green-900/20 text-green-600" />
                  <StatCard label="Kit Views" value={`${MOCK_ANALYTICS.totalKitViews.toLocaleString()}`} icon={Eye} color="bg-blue-100 dark:bg-blue-900/20 text-blue-600" />
                  <StatCard label="Purchases" value={String(MOCK_ANALYTICS.totalPurchases)} icon={ShoppingBag} color="bg-orange-100 dark:bg-orange-900/20 text-orange-600" />
                </div>

                {/* Top kit */}
                <div className="bg-gradient-to-br from-yellow-50 to-orange-50 dark:from-yellow-900/10 dark:to-orange-900/10 rounded-2xl p-5 border border-yellow-200 dark:border-yellow-800">
                  <p className="text-xs font-bold text-yellow-700 dark:text-yellow-400 flex items-center gap-1.5 mb-1">
                    <Trophy className="w-3.5 h-3.5" /> Top Performing Kit
                  </p>
                  <p className="font-heading font-bold text-lg">{MOCK_ANALYTICS.topKitTitle}</p>
                  <p className="text-sm text-muted-foreground">Highest views and purchases this month</p>
                </div>

                {/* REKO transactions */}
                <div>
                  <h3 className="font-heading font-bold mb-3 flex items-center gap-2">
                    <img src={rekoIcon} className="w-4 h-4" /> Recent REKO Activity
                  </h3>
                  <div className="space-y-2">
                    {MOCK_ANALYTICS.recentTransactions.map((tx, i) => (
                      <div key={i} className="flex items-center justify-between p-3 bg-secondary/30 rounded-xl border border-border">
                        <div>
                          <p className="text-sm font-medium">{tx.desc}</p>
                          <p className="text-xs text-muted-foreground">{tx.date}</p>
                        </div>
                        <span className={`font-bold font-mono text-sm ${tx.reko > 0 ? "text-green-600 dark:text-green-400" : "text-red-500"}`}>
                          {tx.reko > 0 ? "+" : ""}{tx.reko} REKO
                        </span>
                      </div>
                    ))}
                  </div>
                </div>

                {/* Upgrade CTA */}
                <div className="bg-foreground text-background rounded-2xl p-5">
                  <p className="font-heading font-bold text-lg mb-1">Unlock Full Analytics</p>
                  <p className="text-sm opacity-70 mb-4">
                    See conversion rates, referral sources, and per-product revenue breakdown.
                  </p>
                  <Button className="gap-2 bg-primary hover:bg-primary/90 text-white rounded-full">
                    <Sparkles className="w-4 h-4" /> Upgrade to Creator Pro
                  </Button>
                </div>
              </div>
            </TabsContent>
          </Tabs>
        </div>
      </main>

      <BottomNav />
    </div>
  );
}

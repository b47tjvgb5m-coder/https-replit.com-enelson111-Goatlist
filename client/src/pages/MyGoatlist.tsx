import { useState } from "react";
import { Navbar } from "@/components/Navbar";
import { BottomNav } from "@/components/BottomNav";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent } from "@/components/ui/card";
import { Plus, X, Heart, Share2, ExternalLink, Sparkles, Package } from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";
import { cn } from "@/lib/utils";

interface FavoriteItem {
  id: string;
  name: string;
  brand?: string;
  price?: number;
  image?: string;
  category: string;
  addedAt: Date;
}

const sampleFavorites: FavoriteItem[] = [
  {
    id: "1",
    name: "Supreme Tentacle Shoes",
    brand: "Supreme",
    price: 14999,
    category: "Fashion",
    addedAt: new Date()
  },
  {
    id: "2",
    name: "Noise-Cancelling Headphones Mk2 AirPods",
    brand: "Alty Audio",
    price: 29999,
    category: "Tech",
    addedAt: new Date()
  },
  {
    id: "3",
    name: "Casual Hats",
    brand: "New Era",
    price: 3999,
    category: "Fashion",
    addedAt: new Date()
  },
  {
    id: "4",
    name: "American Poetic Bicycle",
    brand: "Trek",
    price: 89999,
    category: "Sports",
    addedAt: new Date()
  }
];

export default function MyGoatlistPage() {
  const [favorites, setFavorites] = useState<FavoriteItem[]>(sampleFavorites);
  const [showAddForm, setShowAddForm] = useState(false);
  const [newItemUrl, setNewItemUrl] = useState("");

  const removeFavorite = (id: string) => {
    setFavorites(prev => prev.filter(item => item.id !== id));
  };

  const handleAddItem = () => {
    if (!newItemUrl.trim()) return;
    
    const newItem: FavoriteItem = {
      id: Date.now().toString(),
      name: "New Item from " + new URL(newItemUrl).hostname,
      category: "Shopping",
      addedAt: new Date()
    };
    
    setFavorites(prev => [newItem, ...prev]);
    setNewItemUrl("");
    setShowAddForm(false);
  };

  return (
    <div className="min-h-screen bg-background pb-20 md:pb-0">
      <Navbar />
      
      <main className="container mx-auto px-4 py-6">
        <div className="max-w-2xl mx-auto">
          <div className="flex items-center justify-between mb-6">
            <div>
              <h1 className="text-2xl font-heading font-bold flex items-center gap-2">
                My Goatlist <Sparkles className="w-5 h-5 text-primary" />
              </h1>
              <p className="text-sm text-muted-foreground">
                Create your personal list of favorites for your Tribe
              </p>
            </div>
            <Button 
              onClick={() => setShowAddForm(!showAddForm)}
              className="rounded-full gap-2"
              data-testid="button-add-item"
            >
              <Plus className="w-4 h-4" />
              Add New
            </Button>
          </div>

          <AnimatePresence>
            {showAddForm && (
              <motion.div
                initial={{ opacity: 0, height: 0 }}
                animate={{ opacity: 1, height: "auto" }}
                exit={{ opacity: 0, height: 0 }}
                className="mb-6 overflow-hidden"
              >
                <Card>
                  <CardContent className="p-4">
                    <p className="text-sm font-medium mb-3">Paste an Amazon product link</p>
                    <div className="flex gap-2">
                      <Input
                        placeholder="https://amazon.com/..."
                        value={newItemUrl}
                        onChange={(e) => setNewItemUrl(e.target.value)}
                        data-testid="input-item-url"
                      />
                      <Button onClick={handleAddItem} data-testid="button-confirm-add">
                        Add
                      </Button>
                    </div>
                    <p className="text-xs text-muted-foreground mt-2">
                      We'll automatically fetch the product details
                    </p>
                  </CardContent>
                </Card>
              </motion.div>
            )}
          </AnimatePresence>

          <div className="grid gap-4">
            <AnimatePresence mode="popLayout">
              {favorites.map((item, index) => (
                <motion.div
                  key={item.id}
                  layout
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, x: -100 }}
                  transition={{ delay: index * 0.05 }}
                >
                  <Card className="overflow-hidden hover:shadow-md transition-shadow group">
                    <CardContent className="p-0">
                      <div className="flex items-stretch">
                        <div className="w-24 h-24 bg-gradient-to-br from-primary/10 to-blue-500/10 flex items-center justify-center flex-shrink-0">
                          {item.image ? (
                            <img src={item.image} alt={item.name} className="w-full h-full object-cover" />
                          ) : (
                            <Package className="w-8 h-8 text-muted-foreground" />
                          )}
                        </div>
                        
                        <div className="flex-1 p-3 flex flex-col justify-between min-w-0">
                          <div>
                            <div className="flex items-start justify-between gap-2">
                              <h3 className="font-medium text-sm line-clamp-2">{item.name}</h3>
                              <Button
                                variant="ghost"
                                size="icon"
                                className="h-6 w-6 opacity-0 group-hover:opacity-100 transition-opacity flex-shrink-0"
                                onClick={() => removeFavorite(item.id)}
                                data-testid={`button-remove-${item.id}`}
                              >
                                <X className="w-4 h-4" />
                              </Button>
                            </div>
                            {item.brand && (
                              <p className="text-xs text-muted-foreground">{item.brand}</p>
                            )}
                          </div>
                          
                          <div className="flex items-center justify-between mt-2">
                            <Badge variant="secondary" className="text-xs">
                              {item.category}
                            </Badge>
                            {item.price && (
                              <span className="font-bold text-sm">
                                ${(item.price / 100).toFixed(2)}
                              </span>
                            )}
                          </div>
                        </div>
                      </div>
                    </CardContent>
                  </Card>
                </motion.div>
              ))}
            </AnimatePresence>
          </div>

          {favorites.length > 0 && (
            <div className="mt-8 space-y-4">
              <div className="bg-gradient-to-r from-primary/10 to-orange-500/10 rounded-xl p-4 border border-primary/20">
                <h3 className="font-heading font-bold mb-2">Share Your Goatlist</h3>
                <p className="text-sm text-muted-foreground mb-3">
                  Earn REKO when your Tribe shops from your list. Full kit = 2x rewards!
                </p>
                <div className="flex gap-2">
                  <Button className="flex-1 gap-2 rounded-full" data-testid="button-share-list">
                    <Share2 className="w-4 h-4" />
                    Share List
                  </Button>
                  <Button variant="outline" className="flex-1 gap-2 rounded-full" data-testid="button-create-kit">
                    <Heart className="w-4 h-4" />
                    Create Kit
                  </Button>
                </div>
              </div>

              <p className="text-center text-xs text-muted-foreground">
                {favorites.length} items in your Goatlist
              </p>
            </div>
          )}

          {favorites.length === 0 && (
            <div className="text-center py-12">
              <Package className="w-16 h-16 mx-auto text-muted-foreground mb-4" />
              <h3 className="font-heading font-bold text-lg mb-2">Your Goatlist is empty</h3>
              <p className="text-muted-foreground mb-4">
                Start adding your favorite products to share with your Tribe
              </p>
              <Button onClick={() => setShowAddForm(true)} className="rounded-full gap-2">
                <Plus className="w-4 h-4" />
                Add Your First Item
              </Button>
            </div>
          )}
        </div>
      </main>

      <BottomNav />
    </div>
  );
}

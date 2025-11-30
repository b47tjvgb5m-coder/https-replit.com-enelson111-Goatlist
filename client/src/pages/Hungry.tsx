import { useState, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { Navbar } from "../components/Navbar";
import { BottomNav } from "../components/BottomNav";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { 
  MapPin, 
  Navigation, 
  Utensils, 
  Trophy, 
  Flame, 
  Star, 
  ChevronRight,
  Loader2,
  Search,
  DollarSign,
  Users,
  Sparkles,
  TrendingUp,
  Clock
} from "lucide-react";

const cuisineCategories = [
  { id: "seafood", name: "Seafood", icon: "🦞", color: "bg-blue-500" },
  { id: "italian", name: "Italian", icon: "🍝", color: "bg-red-500" },
  { id: "mexican", name: "Mexican", icon: "🌮", color: "bg-yellow-500" },
  { id: "chinese", name: "Chinese", icon: "🥡", color: "bg-orange-500" },
  { id: "japanese", name: "Japanese", icon: "🍣", color: "bg-pink-500" },
  { id: "thai", name: "Thai", icon: "🍜", color: "bg-green-500" },
  { id: "indian", name: "Indian", icon: "🍛", color: "bg-amber-500" },
  { id: "american", name: "American", icon: "🍔", color: "bg-blue-600" },
  { id: "bbq", name: "BBQ", icon: "🍖", color: "bg-red-600" },
  { id: "pizza", name: "Pizza", icon: "🍕", color: "bg-orange-600" },
  { id: "sushi", name: "Sushi", icon: "🍱", color: "bg-indigo-500" },
  { id: "vegetarian", name: "Vegetarian", icon: "🥗", color: "bg-green-600" },
];

const priceTiers = [
  { id: "$", label: "$", description: "Budget-friendly" },
  { id: "$$", label: "$$", description: "Moderate" },
  { id: "$$$", label: "$$$", description: "Upscale" },
  { id: "$$$$", label: "$$$$", description: "Fine dining" },
];

// Mock data for initial demo
const mockLocalities = [
  { id: "1", name: "Boston, MA", slug: "boston-ma", lat: 42.3601, lng: -71.0589 },
  { id: "2", name: "New York, NY", slug: "new-york-ny", lat: 40.7128, lng: -74.0060 },
  { id: "3", name: "San Francisco, CA", slug: "san-francisco-ca", lat: 37.7749, lng: -122.4194 },
  { id: "4", name: "Los Angeles, CA", slug: "los-angeles-ca", lat: 34.0522, lng: -118.2437 },
  { id: "5", name: "Chicago, IL", slug: "chicago-il", lat: 41.8781, lng: -87.6298 },
];

const mockVenues = [
  { id: "v1", name: "Neptune Oyster", cuisine: "seafood", priceTier: "$$$", address: "63 Salem St, Boston", votes: 1247, rank: 1, image: "https://images.unsplash.com/photo-1559339352-11d035aa65de?w=400" },
  { id: "v2", name: "Legal Sea Foods", cuisine: "seafood", priceTier: "$$", address: "255 State St, Boston", votes: 982, rank: 2, image: "https://images.unsplash.com/photo-1579631542720-3a87824fff86?w=400" },
  { id: "v3", name: "Row 34", cuisine: "seafood", priceTier: "$$$", address: "383 Congress St, Boston", votes: 856, rank: 3, image: "https://images.unsplash.com/photo-1551248429-40975aa4de74?w=400" },
  { id: "v4", name: "Atlantic Fish Co", cuisine: "seafood", priceTier: "$$$", address: "761 Boylston St, Boston", votes: 743, rank: 4, image: "https://images.unsplash.com/photo-1565557623262-b51c2513a641?w=400" },
  { id: "v5", name: "James Hook Lobster", cuisine: "seafood", priceTier: "$", address: "440 Atlantic Ave, Boston", votes: 621, rank: 5, image: "https://images.unsplash.com/photo-1553247407-23251ce81f59?w=400" },
];

export default function Hungry() {
  const [step, setStep] = useState<"location" | "cuisine" | "results">("location");
  const [userLocation, setUserLocation] = useState<{ lat: number; lng: number } | null>(null);
  const [locationLoading, setLocationLoading] = useState(false);
  const [locationError, setLocationError] = useState<string | null>(null);
  const [selectedLocality, setSelectedLocality] = useState<typeof mockLocalities[0] | null>(null);
  const [selectedCuisine, setSelectedCuisine] = useState<string | null>(null);
  const [selectedPrice, setSelectedPrice] = useState<string | null>(null);
  const [searchQuery, setSearchQuery] = useState("");

  // Get user's geolocation
  const requestLocation = () => {
    setLocationLoading(true);
    setLocationError(null);

    if (!navigator.geolocation) {
      setLocationError("Geolocation is not supported by your browser");
      setLocationLoading(false);
      return;
    }

    navigator.geolocation.getCurrentPosition(
      (position) => {
        setUserLocation({
          lat: position.coords.latitude,
          lng: position.coords.longitude,
        });
        setLocationLoading(false);
        // For demo, default to Boston
        setSelectedLocality(mockLocalities[0]);
        setStep("cuisine");
      },
      (error) => {
        setLocationError("Unable to get your location. Please select a city manually.");
        setLocationLoading(false);
      },
      { enableHighAccuracy: true, timeout: 10000, maximumAge: 300000 }
    );
  };

  const handleSelectLocality = (locality: typeof mockLocalities[0]) => {
    setSelectedLocality(locality);
    setStep("cuisine");
  };

  const handleSelectCuisine = (cuisineId: string) => {
    setSelectedCuisine(cuisineId);
    setStep("results");
  };

  const filteredLocalities = mockLocalities.filter(l => 
    l.name.toLowerCase().includes(searchQuery.toLowerCase())
  );

  return (
    <div className="min-h-screen bg-background pb-20 md:pb-0">
      <Navbar />
      
      <main className="container mx-auto px-4 py-6">
        <AnimatePresence mode="wait">
          {step === "location" && (
            <motion.div
              key="location"
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -20 }}
              className="max-w-lg mx-auto"
            >
              {/* Hero Section */}
              <div className="text-center mb-8">
                <motion.div
                  initial={{ scale: 0 }}
                  animate={{ scale: 1 }}
                  transition={{ type: "spring", delay: 0.2 }}
                  className="w-24 h-24 mx-auto mb-4 bg-gradient-to-br from-primary to-orange-500 rounded-full flex items-center justify-center"
                >
                  <Utensils className="w-12 h-12 text-white" />
                </motion.div>
                <h1 className="text-3xl font-heading font-bold mb-2">I'm Hungry</h1>
                <p className="text-muted-foreground">
                  Find the best food near you, ranked by the Goatlist community
                </p>
              </div>

              {/* Location Button */}
              <Card className="mb-6">
                <CardContent className="p-6">
                  <Button
                    onClick={requestLocation}
                    disabled={locationLoading}
                    className="w-full h-14 text-lg gap-3 bg-gradient-to-r from-primary to-orange-500"
                    data-testid="button-use-location"
                  >
                    {locationLoading ? (
                      <>
                        <Loader2 className="w-5 h-5 animate-spin" />
                        Finding your location...
                      </>
                    ) : (
                      <>
                        <Navigation className="w-5 h-5" />
                        Use My Location
                      </>
                    )}
                  </Button>
                  {locationError && (
                    <p className="text-sm text-destructive mt-3 text-center">{locationError}</p>
                  )}
                </CardContent>
              </Card>

              {/* Or divider */}
              <div className="flex items-center gap-4 mb-6">
                <div className="flex-1 h-px bg-border" />
                <span className="text-sm text-muted-foreground">or choose a city</span>
                <div className="flex-1 h-px bg-border" />
              </div>

              {/* City Search */}
              <div className="relative mb-4">
                <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
                <Input
                  placeholder="Search cities..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="pl-10"
                  data-testid="input-city-search"
                />
              </div>

              {/* City List */}
              <div className="space-y-2">
                {filteredLocalities.map((locality) => (
                  <motion.button
                    key={locality.id}
                    whileHover={{ scale: 1.02 }}
                    whileTap={{ scale: 0.98 }}
                    onClick={() => handleSelectLocality(locality)}
                    className="w-full flex items-center justify-between p-4 rounded-xl border bg-card hover:bg-secondary/50 transition-colors"
                    data-testid={`button-locality-${locality.slug}`}
                  >
                    <div className="flex items-center gap-3">
                      <div className="w-10 h-10 rounded-full bg-primary/10 flex items-center justify-center">
                        <MapPin className="w-5 h-5 text-primary" />
                      </div>
                      <span className="font-medium">{locality.name}</span>
                    </div>
                    <ChevronRight className="w-5 h-5 text-muted-foreground" />
                  </motion.button>
                ))}
              </div>
            </motion.div>
          )}

          {step === "cuisine" && (
            <motion.div
              key="cuisine"
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -20 }}
              className="max-w-lg mx-auto"
            >
              {/* Header */}
              <div className="flex items-center gap-3 mb-6">
                <Button
                  variant="ghost"
                  size="icon"
                  onClick={() => setStep("location")}
                  data-testid="button-back-location"
                >
                  <ChevronRight className="w-5 h-5 rotate-180" />
                </Button>
                <div>
                  <h1 className="text-2xl font-heading font-bold">What are you craving?</h1>
                  <p className="text-sm text-muted-foreground flex items-center gap-1">
                    <MapPin className="w-3 h-3" /> {selectedLocality?.name}
                  </p>
                </div>
              </div>

              {/* Price Filter */}
              <div className="mb-6">
                <h3 className="text-sm font-medium mb-3 text-muted-foreground">Price Range (optional)</h3>
                <div className="flex gap-2">
                  {priceTiers.map((tier) => (
                    <Button
                      key={tier.id}
                      variant={selectedPrice === tier.id ? "default" : "outline"}
                      className="flex-1"
                      onClick={() => setSelectedPrice(selectedPrice === tier.id ? null : tier.id)}
                      data-testid={`button-price-${tier.id}`}
                    >
                      {tier.label}
                    </Button>
                  ))}
                </div>
              </div>

              {/* Cuisine Grid */}
              <h3 className="text-sm font-medium mb-3 text-muted-foreground">Cuisine Type</h3>
              <div className="grid grid-cols-3 gap-3">
                {cuisineCategories.map((cuisine, index) => (
                  <motion.button
                    key={cuisine.id}
                    initial={{ opacity: 0, scale: 0.8 }}
                    animate={{ opacity: 1, scale: 1 }}
                    transition={{ delay: index * 0.05 }}
                    whileHover={{ scale: 1.05 }}
                    whileTap={{ scale: 0.95 }}
                    onClick={() => handleSelectCuisine(cuisine.id)}
                    className="flex flex-col items-center gap-2 p-4 rounded-xl border bg-card hover:bg-secondary/50 hover:border-primary transition-all"
                    data-testid={`button-cuisine-${cuisine.id}`}
                  >
                    <span className="text-3xl">{cuisine.icon}</span>
                    <span className="text-sm font-medium">{cuisine.name}</span>
                  </motion.button>
                ))}
              </div>
            </motion.div>
          )}

          {step === "results" && (
            <motion.div
              key="results"
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -20 }}
              className="max-w-lg mx-auto"
            >
              {/* Header */}
              <div className="flex items-center gap-3 mb-4">
                <Button
                  variant="ghost"
                  size="icon"
                  onClick={() => setStep("cuisine")}
                  data-testid="button-back-cuisine"
                >
                  <ChevronRight className="w-5 h-5 rotate-180" />
                </Button>
                <div className="flex-1">
                  <div className="flex items-center gap-2">
                    <h1 className="text-xl font-heading font-bold">Best {cuisineCategories.find(c => c.id === selectedCuisine)?.name}</h1>
                    <Badge variant="secondary" className="bg-green-500/10 text-green-600 border-green-500/20">
                      <Flame className="w-3 h-3 mr-1" />
                      LIVE
                    </Badge>
                  </div>
                  <p className="text-sm text-muted-foreground flex items-center gap-1">
                    <MapPin className="w-3 h-3" /> {selectedLocality?.name}
                    {selectedPrice && <span className="ml-2">• {selectedPrice}</span>}
                  </p>
                </div>
              </div>

              {/* Stats Bar */}
              <Card className="mb-6 bg-gradient-to-r from-primary/5 to-orange-500/5 border-primary/20">
                <CardContent className="p-4">
                  <div className="flex items-center justify-between text-sm">
                    <div className="flex items-center gap-4">
                      <div className="flex items-center gap-1">
                        <Users className="w-4 h-4 text-primary" />
                        <span className="font-medium">4,892</span>
                        <span className="text-muted-foreground">votes</span>
                      </div>
                      <div className="flex items-center gap-1">
                        <Clock className="w-4 h-4 text-blue-500" />
                        <span className="text-muted-foreground">Updated 2m ago</span>
                      </div>
                    </div>
                    <Badge variant="outline" className="text-primary border-primary">
                      <TrendingUp className="w-3 h-3 mr-1" />
                      Live PowerRank
                    </Badge>
                  </div>
                </CardContent>
              </Card>

              {/* Leaderboard */}
              <div className="space-y-3">
                {mockVenues.map((venue, index) => (
                  <motion.div
                    key={venue.id}
                    initial={{ opacity: 0, x: -20 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{ delay: index * 0.1 }}
                  >
                    <Card 
                      className={`overflow-hidden ${index === 0 ? 'ring-2 ring-primary shadow-lg' : ''}`}
                      data-testid={`venue-card-${venue.id}`}
                    >
                      <CardContent className="p-0">
                        <div className="flex">
                          {/* Rank Badge */}
                          <div className={`w-16 flex-shrink-0 flex flex-col items-center justify-center ${
                            index === 0 ? 'bg-gradient-to-br from-yellow-400 to-yellow-600' :
                            index === 1 ? 'bg-gradient-to-br from-gray-300 to-gray-400' :
                            index === 2 ? 'bg-gradient-to-br from-amber-600 to-amber-800' :
                            'bg-secondary'
                          }`}>
                            {index < 3 ? (
                              <Trophy className={`w-6 h-6 ${index === 0 ? 'text-white' : index === 1 ? 'text-white' : 'text-white'}`} />
                            ) : (
                              <span className="text-2xl font-bold text-muted-foreground">#{venue.rank}</span>
                            )}
                            {index < 3 && (
                              <span className="text-xs font-bold text-white">#{venue.rank}</span>
                            )}
                          </div>

                          {/* Venue Info */}
                          <div className="flex-1 p-4">
                            <div className="flex items-start justify-between">
                              <div>
                                <h3 className="font-heading font-bold text-lg">{venue.name}</h3>
                                <p className="text-sm text-muted-foreground">{venue.address}</p>
                                <div className="flex items-center gap-2 mt-2">
                                  <Badge variant="secondary">{venue.priceTier}</Badge>
                                  <span className="text-xs text-muted-foreground">
                                    {venue.votes.toLocaleString()} votes
                                  </span>
                                </div>
                              </div>
                              {venue.image && (
                                <div className="w-16 h-16 rounded-lg overflow-hidden bg-secondary">
                                  <img src={venue.image} alt={venue.name} className="w-full h-full object-cover" />
                                </div>
                              )}
                            </div>
                          </div>
                        </div>
                      </CardContent>
                    </Card>
                  </motion.div>
                ))}
              </div>

              {/* Vote CTA */}
              <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.5 }}
                className="mt-6"
              >
                <Button 
                  className="w-full h-14 text-lg gap-2 bg-gradient-to-r from-primary to-orange-500"
                  data-testid="button-cast-vote"
                >
                  <Sparkles className="w-5 h-5" />
                  Cast Your Vote (+15 REKO)
                </Button>
                <p className="text-center text-sm text-muted-foreground mt-2">
                  Help the community by sharing your favorite spots
                </p>
              </motion.div>
            </motion.div>
          )}
        </AnimatePresence>
      </main>

      <BottomNav />
    </div>
  );
}

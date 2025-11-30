import { useState, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { Navbar } from "../components/Navbar";
import { BottomNav } from "../components/BottomNav";
import { RekoShareDialog } from "../components/RekoShareDialog";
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
  Clock,
  Share2,
  MessageSquare,
  ExternalLink,
  CalendarCheck,
  Car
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

interface Locality {
  id: string;
  name: string;
  slug: string;
  lat: number;
  lng: number;
}

interface Venue {
  id: string;
  name: string;
  cuisine: string;
  priceTier: string;
  address: string;
  image?: string;
  lat?: number;
  lng?: number;
}

interface LeaderboardEntry {
  venueId: string;
  points: number;
  votes: number;
  rank: number;
  venue: Venue;
}

interface PowerRank {
  id: string;
  title: string;
  cuisine: string;
  totalBallots: number;
  isLive: boolean;
  leaderboard: LeaderboardEntry[];
}

const MOCK_USER_ID = "user_1";

function generateOpenTableUrl(venueName: string, locality: string): string {
  const searchQuery = encodeURIComponent(`${venueName} ${locality}`);
  return `https://www.opentable.com/s/?q=${searchQuery}`;
}

function generateUberUrl(venue: Venue): string {
  if (venue.lat && venue.lng) {
    const nickname = encodeURIComponent(venue.name);
    return `https://m.uber.com/ul/?action=setPickup&pickup=my_location&dropoff[latitude]=${venue.lat}&dropoff[longitude]=${venue.lng}&dropoff[nickname]=${nickname}`;
  }
  const destination = encodeURIComponent(venue.address);
  return `https://m.uber.com/ul/?action=setPickup&pickup=my_location&dropoff[formatted_address]=${destination}`;
}

function generateLyftUrl(venue: Venue): string {
  if (venue.lat && venue.lng) {
    return `https://lyft.com/ride?id=lyft&destination[latitude]=${venue.lat}&destination[longitude]=${venue.lng}`;
  }
  const destination = encodeURIComponent(`${venue.name}, ${venue.address}`);
  return `https://www.google.com/maps/dir/?api=1&destination=${destination}&travelmode=driving`;
}

export default function Hungry() {
  const [step, setStep] = useState<"location" | "cuisine" | "results">("location");
  const [userLocation, setUserLocation] = useState<{ lat: number; lng: number } | null>(null);
  const [locationLoading, setLocationLoading] = useState(false);
  const [locationError, setLocationError] = useState<string | null>(null);
  const [selectedLocality, setSelectedLocality] = useState<Locality | null>(null);
  const [selectedCuisine, setSelectedCuisine] = useState<string | null>(null);
  const [selectedPrice, setSelectedPrice] = useState<string | null>(null);
  const [searchQuery, setSearchQuery] = useState("");
  const [shareDialogOpen, setShareDialogOpen] = useState(false);
  const [selectedVenueForShare, setSelectedVenueForShare] = useState<Venue | null>(null);

  // Fetch localities from API
  const { data: localities = [], isLoading: localitiesLoading } = useQuery<Locality[]>({
    queryKey: ["/api/hungry/localities"],
  });

  // Fetch power rankings for selected locality and cuisine
  const { data: powerRanks = [], isLoading: powerRanksLoading } = useQuery<PowerRank[]>({
    queryKey: [`/api/hungry/localities/${selectedLocality?.id}/powerranks?cuisine=${selectedCuisine}`],
    enabled: !!selectedLocality && !!selectedCuisine,
  });

  // Fetch leaderboard for the first power rank
  const activePowerRank = powerRanks[0];
  const { data: powerRankWithLeaderboard, isLoading: leaderboardLoading } = useQuery<PowerRank>({
    queryKey: [`/api/hungry/powerranks/${activePowerRank?.id}`],
    enabled: !!activePowerRank,
  });

  const leaderboard = powerRankWithLeaderboard?.leaderboard || [];

  // Get user's geolocation
  const requestLocation = async () => {
    setLocationLoading(true);
    setLocationError(null);

    if (!navigator.geolocation) {
      setLocationError("Geolocation is not supported by your browser");
      setLocationLoading(false);
      return;
    }

    try {
      // First fetch localities if not already loaded
      let availableLocalities = localities;
      if (availableLocalities.length === 0) {
        const response = await fetch("/api/hungry/localities");
        availableLocalities = await response.json();
      }

      navigator.geolocation.getCurrentPosition(
        (position) => {
          setUserLocation({
            lat: position.coords.latitude,
            lng: position.coords.longitude,
          });
          setLocationLoading(false);
          
          // Find nearest locality based on distance
          if (availableLocalities.length > 0) {
            const userLat = position.coords.latitude;
            const userLng = position.coords.longitude;
            
            let nearestLocality = availableLocalities[0];
            let minDistance = Infinity;
            
            for (const loc of availableLocalities) {
              const distance = Math.sqrt(
                Math.pow(loc.lat - userLat, 2) + Math.pow(loc.lng - userLng, 2)
              );
              if (distance < minDistance) {
                minDistance = distance;
                nearestLocality = loc;
              }
            }
            
            setSelectedLocality(nearestLocality);
            setStep("cuisine");
          } else {
            setLocationError("No cities available. Please try again.");
          }
        },
        (error) => {
          console.error("Geolocation error:", error);
          setLocationError("Unable to get your location. Please select a city manually.");
          setLocationLoading(false);
        },
        { enableHighAccuracy: true, timeout: 10000, maximumAge: 300000 }
      );
    } catch (error) {
      console.error("Error fetching localities:", error);
      setLocationError("Failed to load cities. Please try again.");
      setLocationLoading(false);
    }
  };

  const handleSelectLocality = (locality: Locality) => {
    setSelectedLocality(locality);
    setStep("cuisine");
  };

  const handleSelectCuisine = (cuisineId: string) => {
    setSelectedCuisine(cuisineId);
    setStep("results");
  };

  const filteredLocalities = localities.filter(l => 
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
                        <span className="font-medium">{powerRankWithLeaderboard?.totalBallots || 0}</span>
                        <span className="text-muted-foreground">votes</span>
                      </div>
                      <div className="flex items-center gap-1">
                        <Clock className="w-4 h-4 text-blue-500" />
                        <span className="text-muted-foreground">Updated live</span>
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
              {leaderboardLoading ? (
                <div className="flex items-center justify-center py-12">
                  <Loader2 className="w-8 h-8 animate-spin text-primary" />
                </div>
              ) : leaderboard.length > 0 ? (
                <div className="space-y-3">
                  {leaderboard.map((entry, index) => (
                    <motion.div
                      key={entry.venueId}
                      initial={{ opacity: 0, x: -20 }}
                      animate={{ opacity: 1, x: 0 }}
                      transition={{ delay: index * 0.1 }}
                    >
                      <Card 
                        className={`overflow-hidden ${index === 0 ? 'ring-2 ring-primary shadow-lg' : ''}`}
                        data-testid={`venue-card-${entry.venueId}`}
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
                                <Trophy className={`w-6 h-6 text-white`} />
                              ) : (
                                <span className="text-2xl font-bold text-muted-foreground">#{entry.rank}</span>
                              )}
                              {index < 3 && (
                                <span className="text-xs font-bold text-white">#{entry.rank}</span>
                              )}
                            </div>

                            {/* Venue Info */}
                            <div className="flex-1 p-4">
                              <div className="flex items-start justify-between">
                                <div className="flex-1">
                                  <h3 className="font-heading font-bold text-lg">{entry.venue?.name}</h3>
                                  <p className="text-sm text-muted-foreground">{entry.venue?.address}</p>
                                  <div className="flex items-center gap-2 mt-2">
                                    <Badge variant="secondary">{entry.venue?.priceTier}</Badge>
                                    <span className="text-xs text-muted-foreground">
                                      {entry.votes?.toLocaleString()} votes • {entry.points} pts
                                    </span>
                                  </div>
                                </div>
                                {entry.venue?.image && (
                                  <div className="w-16 h-16 rounded-lg overflow-hidden bg-secondary flex-shrink-0">
                                    <img src={entry.venue.image} alt={entry.venue.name} className="w-full h-full object-cover" />
                                  </div>
                                )}
                              </div>

                              {/* Action Buttons */}
                              <div className="flex flex-wrap gap-2 mt-3 pt-3 border-t">
                                <a
                                  href={generateOpenTableUrl(entry.venue?.name || "", selectedLocality?.name || "")}
                                  target="_blank"
                                  rel="noopener noreferrer"
                                  onClick={(e) => e.stopPropagation()}
                                  data-testid={`button-reserve-venue-${entry.venueId}`}
                                >
                                  <Button
                                    variant="outline"
                                    size="sm"
                                    className="gap-1.5 text-red-600 border-red-200 hover:bg-red-50 hover:border-red-300"
                                  >
                                    <CalendarCheck className="w-4 h-4" />
                                    Reservation
                                  </Button>
                                </a>

                                <a
                                  href={entry.venue ? generateUberUrl(entry.venue) : "#"}
                                  target="_blank"
                                  rel="noopener noreferrer"
                                  onClick={(e) => e.stopPropagation()}
                                  data-testid={`button-uber-venue-${entry.venueId}`}
                                >
                                  <Button
                                    variant="outline"
                                    size="sm"
                                    className="gap-1.5"
                                  >
                                    <Car className="w-4 h-4" />
                                    Uber
                                  </Button>
                                </a>

                                <a
                                  href={entry.venue ? generateLyftUrl(entry.venue) : "#"}
                                  target="_blank"
                                  rel="noopener noreferrer"
                                  onClick={(e) => e.stopPropagation()}
                                  data-testid={`button-lyft-venue-${entry.venueId}`}
                                >
                                  <Button
                                    variant="outline"
                                    size="sm"
                                    className="gap-1.5 text-pink-600 border-pink-200 hover:bg-pink-50 hover:border-pink-300"
                                  >
                                    <Car className="w-4 h-4" />
                                    Lyft
                                  </Button>
                                </a>

                                <Button
                                  variant="ghost"
                                  size="sm"
                                  className="gap-1.5 text-primary hover:text-primary hover:bg-primary/10 ml-auto"
                                  onClick={(e) => {
                                    e.stopPropagation();
                                    if (entry.venue) {
                                      setSelectedVenueForShare(entry.venue);
                                      setShareDialogOpen(true);
                                    }
                                  }}
                                  data-testid={`button-share-venue-${entry.venueId}`}
                                >
                                  <Share2 className="w-4 h-4" />
                                  Share
                                </Button>
                              </div>
                            </div>
                          </div>
                        </CardContent>
                      </Card>
                    </motion.div>
                  ))}
                </div>
              ) : (
                <div className="text-center py-12">
                  <Utensils className="w-16 h-16 mx-auto text-muted-foreground mb-4" />
                  <h3 className="font-heading font-bold text-lg mb-2">No rankings yet</h3>
                  <p className="text-muted-foreground">
                    Be the first to vote for {cuisineCategories.find(c => c.id === selectedCuisine)?.name} in {selectedLocality?.name}!
                  </p>
                </div>
              )}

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

      {selectedVenueForShare && (
        <RekoShareDialog
          open={shareDialogOpen}
          onOpenChange={setShareDialogOpen}
          venue={selectedVenueForShare}
          userId={MOCK_USER_ID}
        />
      )}
    </div>
  );
}

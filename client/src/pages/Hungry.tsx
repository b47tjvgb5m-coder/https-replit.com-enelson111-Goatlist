import { useState, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import cuisineSeafood from "@assets/generated_images/cuisine_seafood.png";
import cuisineItalian from "@assets/generated_images/cuisine_italian.png";
import cuisineMexican from "@assets/generated_images/cuisine_mexican.png";
import cuisineChinese from "@assets/generated_images/cuisine_chinese.png";
import cuisineJapanese from "@assets/generated_images/cuisine_japanese.png";
import cuisineThai from "@assets/generated_images/cuisine_thai.png";
import cuisineIndian from "@assets/generated_images/cuisine_indian.png";
import cuisineAmerican from "@assets/generated_images/cuisine_american.png";
import cuisineBbq from "@assets/generated_images/cuisine_bbq.png";
import cuisinePizza from "@assets/generated_images/cuisine_pizza.png";
import cuisineSushi from "@assets/generated_images/cuisine_sushi.png";
import cuisineVegetarian from "@assets/generated_images/cuisine_vegetarian.png";
import { useMutation, useQuery } from "@tanstack/react-query";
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
  Loader2,
  DollarSign,
  Users,
  TrendingUp,
  Clock,
  Share2,
  CalendarCheck,
  Car,
  ExternalLink,
  RefreshCw,
  MapPinOff,
  Globe,
  Search,
  ChevronRight,
  Radius
} from "lucide-react";

interface Locality {
  id: string;
  name: string;
  slug: string;
  lat: number;
  lng: number;
}

const cuisineCategories = [
  { id: "seafood",    name: "Seafood",    image: cuisineSeafood,    color: "bg-blue-500" },
  { id: "italian",   name: "Italian",    image: cuisineItalian,    color: "bg-red-500" },
  { id: "mexican",   name: "Mexican",    image: cuisineMexican,    color: "bg-yellow-500" },
  { id: "chinese",   name: "Chinese",    image: cuisineChinese,    color: "bg-orange-500" },
  { id: "japanese",  name: "Japanese",   image: cuisineJapanese,   color: "bg-pink-500" },
  { id: "thai",      name: "Thai",       image: cuisineThai,       color: "bg-green-500" },
  { id: "indian",    name: "Indian",     image: cuisineIndian,     color: "bg-amber-500" },
  { id: "american",  name: "American",   image: cuisineAmerican,   color: "bg-blue-600" },
  { id: "bbq",       name: "BBQ",        image: cuisineBbq,        color: "bg-red-600" },
  { id: "pizza",     name: "Pizza",      image: cuisinePizza,      color: "bg-orange-600" },
  { id: "sushi",     name: "Sushi",      image: cuisineSushi,      color: "bg-indigo-500" },
  { id: "vegetarian",name: "Vegetarian", image: cuisineVegetarian, color: "bg-green-600" },
];

const priceTiers = [
  { id: "$", label: "$", description: "Budget-friendly" },
  { id: "$$", label: "$$", description: "Moderate" },
  { id: "$$$", label: "$$$", description: "Upscale" },
  { id: "$$$$", label: "$$$$", description: "Fine dining" },
];

const proximityOptions = [
  { value: 0.5, label: "½ mi" },
  { value: 1,   label: "1 mi" },
  { value: 3,   label: "3 mi" },
  { value: 5,   label: "5 mi" },
  { value: 10,  label: "10 mi" },
];

interface Venue {
  id: string;
  name: string;
  cuisine: string;
  priceTier: string;
  address: string;
  image?: string;
  lat?: number;
  lng?: number;
  distance?: number;
  distanceMiles?: number;
  phone?: string;
  website?: string;
}

interface RecommendationResult {
  venueId: string;
  points: number;
  votes: number;
  rank: number;
  venue: Venue;
  source?: string;
}

interface RecommendationsResponse {
  source: 'community' | 'external' | 'hybrid';
  locality: string;
  powerRank?: { id: string; title: string; totalBallots: number };
  results: RecommendationResult[];
  totalVotes?: number;
  communityCount?: number;
  liveCount?: number;
  cached?: boolean;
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

function generateGoogleMapsUrl(venue: Venue): string {
  if (venue.lat && venue.lng) {
    return `https://www.google.com/maps/search/?api=1&query=${venue.lat},${venue.lng}`;
  }
  return `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(venue.name + ' ' + venue.address)}`;
}

export default function Hungry() {
  const [userLocation, setUserLocation] = useState<{ lat: number; lng: number } | null>(null);
  const [locationStatus, setLocationStatus] = useState<'idle' | 'loading' | 'success' | 'error'>('idle');
  const [locationError, setLocationError] = useState<string | null>(null);
  const [locationLabel, setLocationLabel] = useState<string | null>(null);
  const [locationPermDenied, setLocationPermDenied] = useState(false);
  const [selectedCuisine, setSelectedCuisine] = useState<string | null>(null);
  const [selectedPrice, setSelectedPrice] = useState<string | null>(null);
  const [selectedRadius, setSelectedRadius] = useState<number | null>(null);
  const [shareDialogOpen, setShareDialogOpen] = useState(false);
  const [selectedVenueForShare, setSelectedVenueForShare] = useState<Venue | null>(null);
  const [showCityPicker, setShowCityPicker] = useState(false);
  const [citySearchQuery, setCitySearchQuery] = useState("");
  const [selectedLocality, setSelectedLocality] = useState<Locality | null>(null);

  // Fetch localities for manual selection
  const { data: localities = [] } = useQuery<Locality[]>({
    queryKey: ["/api/hungry/localities"],
  });

  // Recommendations mutation
  const recommendationsMutation = useMutation({
    mutationFn: async (params: { lat: number; lng: number; cuisine: string; priceTier?: string; radiusMiles?: number }) => {
      const response = await fetch('/api/hungry/recommendations', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(params),
      });
      if (!response.ok) throw new Error('Failed to get recommendations');
      return response.json() as Promise<RecommendationsResponse>;
    },
  });

  // Request geolocation on mount
  useEffect(() => {
    requestLocation();
  }, []);

  // Fetch recommendations when location + cuisine are set
  useEffect(() => {
    if (userLocation && selectedCuisine) {
      recommendationsMutation.mutate({
        lat: userLocation.lat,
        lng: userLocation.lng,
        cuisine: selectedCuisine,
        priceTier: selectedPrice || undefined,
        radiusMiles: selectedRadius || undefined,
      });
    }
  }, [userLocation, selectedCuisine, selectedPrice, selectedRadius]);

  const requestLocation = async () => {
    // If already permanently denied, prompt user to check settings
    if (locationPermDenied) {
      setLocationError("Location blocked in your browser. To enable, open your browser's site settings and allow location for this page, then tap Use GPS again.");
      setLocationStatus('error');
      setShowCityPicker(true);
      return;
    }

    setLocationStatus('loading');
    setLocationError(null);

    if (!navigator.geolocation) {
      setLocationStatus('error');
      setLocationError("Geolocation is not supported by your browser. Please select a city below.");
      setShowCityPicker(true);
      return;
    }

    // Check permissions API first if available (prevents silent failures in deployed apps)
    if (navigator.permissions) {
      try {
        const result = await navigator.permissions.query({ name: 'geolocation' });
        if (result.state === 'denied') {
          setLocationPermDenied(true);
          setLocationStatus('error');
          setLocationError("Location access is blocked. Open your browser's site settings to allow it, then tap Use GPS.");
          setShowCityPicker(true);
          return;
        }
      } catch {
        // permissions API not available, fall through to getCurrentPosition
      }
    }

    navigator.geolocation.getCurrentPosition(
      async (position) => {
        const lat = position.coords.latitude;
        const lng = position.coords.longitude;
        setUserLocation({ lat, lng });
        setLocationStatus('success');
        setLocationPermDenied(false);
        setShowCityPicker(false);
        setSelectedLocality(null);
        // Reverse geocode to get human-readable town/state/zip
        try {
          const res = await fetch(
            `https://nominatim.openstreetmap.org/reverse?format=json&lat=${lat}&lon=${lng}&addressdetails=1`,
            { headers: { "Accept-Language": "en" } }
          );
          const data = await res.json();
          const a = data.address || {};
          const city = a.city || a.town || a.village || a.hamlet || a.county || "";
          const state = a.state || "";
          const zip = a.postcode || "";
          const parts = [city, state].filter(Boolean).join(", ");
          setLocationLabel(zip ? `${parts} ${zip}` : parts || null);
        } catch {
          setLocationLabel(null);
        }
      },
      (error) => {
        console.error("Geolocation error:", error.code, error.message);
        setLocationStatus('error');
        if (error.code === 1) {
          // PERMISSION_DENIED — won't auto-prompt again
          setLocationPermDenied(true);
          setLocationError("Location access was denied. You can allow it in your browser's site settings, or pick a city below.");
        } else if (error.code === 2) {
          // POSITION_UNAVAILABLE
          setLocationError("Your location couldn't be determined right now. Try again or pick a city.");
        } else {
          // TIMEOUT or other
          setLocationError("Location timed out. Check your connection and try again, or pick a city.");
        }
        setShowCityPicker(true);
      },
      { enableHighAccuracy: false, timeout: 12000, maximumAge: 60000 }
    );
  };

  const handleSelectLocality = (locality: Locality) => {
    setSelectedLocality(locality);
    setUserLocation({ lat: locality.lat, lng: locality.lng });
    setLocationStatus('success');
    setShowCityPicker(false);
  };

  const handleOpenShare = (venue: Venue) => {
    setSelectedVenueForShare(venue);
    setShareDialogOpen(true);
  };

  const filteredLocalities = localities.filter(l => 
    l.name.toLowerCase().includes(citySearchQuery.toLowerCase())
  );

  const results = recommendationsMutation.data?.results || [];
  const isLoading = recommendationsMutation.isPending;
  const dataSource = recommendationsMutation.data?.source;
  const locality = recommendationsMutation.data?.locality || (selectedLocality?.name || '');
  const communityCount = recommendationsMutation.data?.communityCount ?? 0;
  const liveCount = recommendationsMutation.data?.liveCount ?? 0;

  return (
    <div className="min-h-screen bg-background pb-20 md:pb-0">
      <Navbar />
      
      <main className="container mx-auto px-4 py-6">
        <div className="max-w-lg mx-auto">
          {/* Hero Section */}
          <div className="text-center mb-6">
            <motion.div
              initial={{ scale: 0 }}
              animate={{ scale: 1 }}
              transition={{ type: "spring", delay: 0.1 }}
              className="w-20 h-20 mx-auto mb-4 bg-gradient-to-br from-primary to-orange-500 rounded-full flex items-center justify-center"
            >
              <Utensils className="w-10 h-10 text-white" />
            </motion.div>
            <h1 className="text-3xl font-heading font-bold mb-2">I'm Hungry</h1>
            <p className="text-muted-foreground text-sm">
              Tell us — we'll take you there
            </p>
          </div>

          {/* Location Status */}
          <Card className="mb-4">
            <CardContent className="p-4">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-3">
                  {locationStatus === 'loading' && (
                    <>
                      <Loader2 className="w-5 h-5 animate-spin text-primary" />
                      <span className="text-sm">Finding your location...</span>
                    </>
                  )}
                  {locationStatus === 'success' && (
                    <>
                      <div className="w-8 h-8 rounded-full bg-green-100 dark:bg-green-900/30 flex items-center justify-center">
                        <Navigation className="w-4 h-4 text-green-600" />
                      </div>
                      <div>
                        <span className="text-sm font-medium">
                          {selectedLocality ? selectedLocality.name : 'Location active'}
                        </span>
                        <p className="text-xs text-muted-foreground">
                          {selectedLocality ? 'Manual selection' : (locationLabel ?? 'GPS active')}
                        </p>
                      </div>
                    </>
                  )}
                  {locationStatus === 'error' && !showCityPicker && (
                    <>
                      <div className="w-8 h-8 rounded-full bg-amber-100 dark:bg-amber-900/30 flex items-center justify-center">
                        <MapPinOff className="w-4 h-4 text-amber-600" />
                      </div>
                      <div>
                        <span className="text-sm font-medium text-amber-600">Select a city</span>
                        <p className="text-xs text-muted-foreground">{locationError}</p>
                      </div>
                    </>
                  )}
                  {locationStatus === 'idle' && (
                    <>
                      <div className="w-8 h-8 rounded-full bg-muted flex items-center justify-center">
                        <MapPin className="w-4 h-4 text-muted-foreground" />
                      </div>
                      <span className="text-sm">Enable location to continue</span>
                    </>
                  )}
                </div>
                <div className="flex gap-2">
                  {locationStatus === 'success' && (
                    <Button
                      variant="ghost"
                      size="sm"
                      onClick={() => {
                        setShowCityPicker(true);
                        setLocationStatus('error');
                      }}
                      data-testid="button-change-location"
                    >
                      Change
                    </Button>
                  )}
                  {(locationStatus === 'error' || locationStatus === 'idle') && (
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={requestLocation}
                      data-testid="button-retry-location"
                    >
                      <Navigation className="w-4 h-4 mr-1" />
                      Use GPS
                    </Button>
                  )}
                </div>
              </div>

              {/* City Picker (shown when geolocation fails or user wants to change) */}
              {(locationStatus === 'error' || showCityPicker) && (
                <div className="mt-4 pt-4 border-t">
                  <div className="relative mb-3">
                    <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
                    <Input
                      placeholder="Search cities..."
                      value={citySearchQuery}
                      onChange={(e) => setCitySearchQuery(e.target.value)}
                      className="pl-10"
                      data-testid="input-city-search"
                    />
                  </div>
                  <div className="space-y-1 max-h-48 overflow-y-auto">
                    {filteredLocalities.map((loc) => (
                      <button
                        key={loc.id}
                        onClick={() => handleSelectLocality(loc)}
                        className="w-full flex items-center justify-between p-3 rounded-lg hover:bg-secondary/50 transition-colors text-left"
                        data-testid={`button-locality-${loc.slug}`}
                      >
                        <div className="flex items-center gap-3">
                          <div className="w-8 h-8 rounded-full bg-primary/10 flex items-center justify-center">
                            <MapPin className="w-4 h-4 text-primary" />
                          </div>
                          <span className="text-sm font-medium">{loc.name}</span>
                        </div>
                        <ChevronRight className="w-4 h-4 text-muted-foreground" />
                      </button>
                    ))}
                    {filteredLocalities.length === 0 && (
                      <p className="text-sm text-muted-foreground text-center py-4">
                        No cities found. Try a different search.
                      </p>
                    )}
                  </div>
                </div>
              )}
            </CardContent>
          </Card>

          {/* Proximity Filter */}
          <div className="mb-4">
            <h3 className="text-sm font-medium mb-2 text-muted-foreground flex items-center gap-2">
              <Radius className="w-4 h-4" />
              How Close?
              {selectedRadius && (
                <span className="ml-auto text-xs font-normal text-primary">
                  within {selectedRadius < 1 ? "½" : selectedRadius} mile{selectedRadius !== 1 ? "s" : ""}
                </span>
              )}
            </h3>
            <div className="flex gap-2">
              <Button
                variant={selectedRadius === null ? "default" : "outline"}
                size="sm"
                className="flex-1"
                onClick={() => setSelectedRadius(null)}
                data-testid="button-radius-any"
              >
                Any
              </Button>
              {proximityOptions.map((opt) => (
                <Button
                  key={opt.value}
                  variant={selectedRadius === opt.value ? "default" : "outline"}
                  size="sm"
                  className="flex-1 px-0"
                  onClick={() => setSelectedRadius(selectedRadius === opt.value ? null : opt.value)}
                  data-testid={`button-radius-${opt.value}`}
                >
                  {opt.label}
                </Button>
              ))}
            </div>
          </div>

          {/* Price Filter */}
          <div className="mb-4">
            <h3 className="text-sm font-medium mb-2 text-muted-foreground flex items-center gap-1">
              <DollarSign className="w-4 h-4" />
              Price Range
            </h3>
            <div className="flex gap-2">
              <Button
                variant={selectedPrice === null ? "default" : "outline"}
                className="flex-1"
                onClick={() => setSelectedPrice(null)}
                data-testid="button-price-all"
              >
                All
              </Button>
              {priceTiers.map((tier) => (
                <Button
                  key={tier.id}
                  variant={selectedPrice === tier.id ? "default" : "outline"}
                  className="flex-1"
                  onClick={() => setSelectedPrice(tier.id)}
                  data-testid={`button-price-${tier.id}`}
                >
                  {tier.label}
                </Button>
              ))}
            </div>
          </div>

          {/* Cuisine Grid */}
          <div className="mb-6">
            <h3 className="text-sm font-medium mb-3 text-muted-foreground">What are you craving?</h3>
            <div className="grid grid-cols-4 gap-2">
              {cuisineCategories.map((cuisine, index) => (
                <motion.button
                  key={cuisine.id}
                  initial={{ opacity: 0, scale: 0.8 }}
                  animate={{ opacity: 1, scale: 1 }}
                  transition={{ delay: index * 0.03 }}
                  whileHover={{ scale: 1.05 }}
                  whileTap={{ scale: 0.95 }}
                  onClick={() => setSelectedCuisine(cuisine.id)}
                  className={`flex flex-col items-center gap-1 p-3 rounded-xl border transition-all ${
                    selectedCuisine === cuisine.id 
                      ? 'bg-primary/10 border-primary ring-2 ring-primary/20' 
                      : 'bg-card hover:bg-secondary/50 hover:border-primary/50'
                  }`}
                  disabled={locationStatus !== 'success'}
                  data-testid={`button-cuisine-${cuisine.id}`}
                >
                  <div className="w-12 h-12 rounded-xl overflow-hidden mb-0.5 shadow-sm">
                    <img src={cuisine.image} alt={cuisine.name} className="w-full h-full object-cover" />
                  </div>
                  <span className="text-xs font-medium">{cuisine.name}</span>
                </motion.button>
              ))}
            </div>
          </div>

          {/* Results Section */}
          <AnimatePresence mode="wait">
            {selectedCuisine && (
              <motion.div
                key="results"
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -20 }}
              >
                {/* Results Header */}
                <div className="flex items-center justify-between mb-4">
                  <div className="flex-1">
                    <div className="flex items-center gap-2 flex-wrap">
                      <h2 className="text-lg font-heading font-bold">
                        Best {cuisineCategories.find(c => c.id === selectedCuisine)?.name}
                      </h2>
                      {(dataSource === 'community' || dataSource === 'hybrid') && communityCount > 0 && (
                        <Badge variant="secondary" className="bg-green-500/10 text-green-600 border-green-500/20">
                          <Trophy className="w-3 h-3 mr-1" />
                          {communityCount} Ranked
                        </Badge>
                      )}
                      {(dataSource === 'external' || dataSource === 'hybrid') && liveCount > 0 && (
                        <Badge variant="secondary" className="bg-blue-500/10 text-blue-600 border-blue-500/20">
                          <Globe className="w-3 h-3 mr-1" />
                          {liveCount} Live
                        </Badge>
                      )}
                    </div>
                    <p className="text-sm text-muted-foreground flex items-center gap-1 flex-wrap">
                      <MapPin className="w-3 h-3" /> {locality}
                      {selectedRadius && (
                        <span className="ml-1 text-blue-600 dark:text-blue-400 font-medium">
                          • within {selectedRadius < 1 ? "½" : selectedRadius} mi
                        </span>
                      )}
                      {selectedPrice && <span className="ml-1">• {selectedPrice}</span>}
                    </p>
                  </div>
                </div>

                {/* Stats Bar (for community or hybrid data) */}
                {(dataSource === 'community' || dataSource === 'hybrid') && (recommendationsMutation.data?.totalVotes ?? 0) > 0 && (
                  <Card className="mb-4 bg-gradient-to-r from-primary/5 to-orange-500/5 border-primary/20">
                    <CardContent className="p-3">
                      <div className="flex items-center justify-between text-sm">
                        <div className="flex items-center gap-4">
                          <div className="flex items-center gap-1">
                            <Users className="w-4 h-4 text-primary" />
                            <span className="font-medium">{recommendationsMutation.data!.totalVotes}</span>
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
                )}

                {/* Loading State */}
                {isLoading && (
                  <div className="flex items-center justify-center py-12">
                    <Loader2 className="w-8 h-8 animate-spin text-primary" />
                  </div>
                )}

                {/* Results List */}
                {!isLoading && results.length > 0 && (
                  <div className="space-y-3">
                    {results.map((entry, index) => {
                      const isLiveVenue = (entry.venue as any)?.sourceType === 'live';
                      const isCommunityVenue = (entry.venue as any)?.sourceType === 'community';
                      const isFirstLive = isLiveVenue && index > 0 && (results[index - 1].venue as any)?.sourceType !== 'live';
                      const isFirstResult = index === 0;

                      return (
                        <div key={entry.venueId}>
                          {/* Section divider when switching from community → live */}
                          {isFirstLive && communityCount > 0 && (
                            <div className="flex items-center gap-3 py-2 px-1">
                              <div className="flex-1 h-px bg-border" />
                              <span className="text-xs font-medium text-muted-foreground flex items-center gap-1.5 whitespace-nowrap">
                                <Globe className="w-3.5 h-3.5 text-blue-500" />
                                Also nearby from OpenStreetMap
                              </span>
                              <div className="flex-1 h-px bg-border" />
                            </div>
                          )}

                          <motion.div
                            initial={{ opacity: 0, x: -20 }}
                            animate={{ opacity: 1, x: 0 }}
                            transition={{ delay: Math.min(index * 0.04, 1.2) }}
                          >
                            <Card
                              className={`overflow-hidden ${isFirstResult ? 'ring-2 ring-primary shadow-lg' : ''}`}
                              data-testid={`venue-card-${entry.venueId}`}
                            >
                              <CardContent className="p-0">
                                <div className="flex">
                                  {/* Rank Badge */}
                                  <div className={`w-14 flex-shrink-0 flex flex-col items-center justify-center py-3 ${
                                    isCommunityVenue && index === 0 ? 'bg-gradient-to-br from-yellow-400 to-yellow-600' :
                                    isCommunityVenue && index === 1 ? 'bg-gradient-to-br from-gray-300 to-gray-400' :
                                    isCommunityVenue && index === 2 ? 'bg-gradient-to-br from-amber-600 to-amber-800' :
                                    isCommunityVenue ? 'bg-secondary' :
                                    'bg-blue-50 dark:bg-blue-950/40'
                                  }`}>
                                    {isCommunityVenue && index < 3 ? (
                                      <>
                                        <Trophy className="w-5 h-5 text-white" />
                                        <span className="text-xs font-bold text-white">#{entry.rank}</span>
                                      </>
                                    ) : isLiveVenue ? (
                                      <>
                                        <Globe className="w-4 h-4 text-blue-400" />
                                        <span className="text-xs font-medium text-blue-500 mt-0.5">#{entry.rank}</span>
                                      </>
                                    ) : (
                                      <span className="text-xl font-bold text-muted-foreground">#{entry.rank}</span>
                                    )}
                                  </div>

                                  {/* Venue Info */}
                                  <div className="flex-1 p-3 min-w-0">
                                    <div className="flex items-start justify-between gap-2">
                                      <div className="flex-1 min-w-0">
                                        <div className="flex items-center gap-1.5 flex-wrap">
                                          <h3 className="font-heading font-bold text-base truncate">{entry.venue?.name}</h3>
                                          {isCommunityVenue && (
                                            <Badge variant="secondary" className="text-[10px] h-4 px-1.5 bg-green-500/10 text-green-600 border-green-500/20 shrink-0">
                                              Ranked
                                            </Badge>
                                          )}
                                          {isLiveVenue && (
                                            <Badge variant="secondary" className="text-[10px] h-4 px-1.5 bg-blue-500/10 text-blue-600 border-blue-500/20 shrink-0">
                                              Live
                                            </Badge>
                                          )}
                                        </div>
                                        <p className="text-sm text-muted-foreground truncate">{entry.venue?.address}</p>
                                        <div className="flex items-center gap-2 mt-1.5 flex-wrap">
                                          <Badge variant="secondary" className="text-xs">{entry.venue?.priceTier}</Badge>
                                          {isCommunityVenue && entry.votes > 0 && (
                                            <span className="text-xs text-muted-foreground">
                                              {entry.votes?.toLocaleString()} votes • {entry.points} pts
                                            </span>
                                          )}
                                          {entry.venue?.distanceMiles != null && (
                                            <span className="text-xs font-medium text-blue-600 dark:text-blue-400 flex items-center gap-0.5">
                                              <Radius className="w-3 h-3" />
                                              {entry.venue.distanceMiles < 0.1
                                                ? "< 0.1 mi"
                                                : entry.venue.distanceMiles < 10
                                                ? `${entry.venue.distanceMiles.toFixed(1)} mi`
                                                : `${Math.round(entry.venue.distanceMiles)} mi`}
                                            </span>
                                          )}
                                        </div>
                                      </div>
                                      {entry.venue?.image && (
                                        <div className="w-14 h-14 rounded-lg overflow-hidden bg-secondary flex-shrink-0">
                                          <img src={entry.venue.image} alt={entry.venue.name} className="w-full h-full object-cover" />
                                        </div>
                                      )}
                                    </div>

                                    {/* Action Buttons */}
                                    <div className="flex flex-wrap gap-1.5 mt-2.5 pt-2.5 border-t">
                                      <a
                                        href={generateGoogleMapsUrl(entry.venue)}
                                        target="_blank"
                                        rel="noopener noreferrer"
                                        onClick={(e) => e.stopPropagation()}
                                        data-testid={`button-directions-venue-${entry.venueId}`}
                                      >
                                        <Button variant="outline" size="sm" className="gap-1 h-8 text-xs">
                                          <MapPin className="w-3.5 h-3.5" />
                                          Directions
                                        </Button>
                                      </a>

                                      <a
                                        href={generateOpenTableUrl(entry.venue?.name || "", locality)}
                                        target="_blank"
                                        rel="noopener noreferrer"
                                        onClick={(e) => e.stopPropagation()}
                                        data-testid={`button-reserve-venue-${entry.venueId}`}
                                      >
                                        <Button
                                          variant="outline"
                                          size="sm"
                                          className="gap-1 h-8 text-xs text-red-600 border-red-200 hover:bg-red-50 hover:border-red-300 dark:border-red-900 dark:hover:bg-red-950"
                                        >
                                          <CalendarCheck className="w-3.5 h-3.5" />
                                          Reserve
                                        </Button>
                                      </a>

                                      <a
                                        href={entry.venue ? generateUberUrl(entry.venue) : "#"}
                                        target="_blank"
                                        rel="noopener noreferrer"
                                        onClick={(e) => e.stopPropagation()}
                                        data-testid={`button-uber-venue-${entry.venueId}`}
                                      >
                                        <Button variant="outline" size="sm" className="gap-1 h-8 text-xs">
                                          <Car className="w-3.5 h-3.5" />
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
                                        <Button variant="outline" size="sm" className="gap-1 h-8 text-xs">
                                          <Car className="w-3.5 h-3.5" />
                                          Lyft
                                        </Button>
                                      </a>

                                      {isCommunityVenue && (
                                        <Button
                                          variant="outline"
                                          size="sm"
                                          className="gap-1 h-8 text-xs text-primary border-primary/30 hover:bg-primary/10"
                                          onClick={() => entry.venue && handleOpenShare(entry.venue)}
                                          data-testid={`button-share-venue-${entry.venueId}`}
                                        >
                                          <Share2 className="w-3.5 h-3.5" />
                                          Share +25 REKO
                                        </Button>
                                      )}

                                      {entry.venue?.website && (
                                        <a
                                          href={entry.venue.website}
                                          target="_blank"
                                          rel="noopener noreferrer"
                                          onClick={(e) => e.stopPropagation()}
                                          data-testid={`button-website-venue-${entry.venueId}`}
                                        >
                                          <Button variant="ghost" size="sm" className="gap-1 h-8 text-xs">
                                            <ExternalLink className="w-3.5 h-3.5" />
                                            Website
                                          </Button>
                                        </a>
                                      )}
                                    </div>
                                  </div>
                                </div>
                              </CardContent>
                            </Card>
                          </motion.div>
                        </div>
                      );
                    })}
                  </div>
                )}

                {/* Empty State */}
                {!isLoading && results.length === 0 && (
                  <Card>
                    <CardContent className="p-8 text-center">
                      <div className="w-16 h-16 mx-auto mb-4 bg-muted rounded-full flex items-center justify-center">
                        <Utensils className="w-8 h-8 text-muted-foreground" />
                      </div>
                      <h3 className="font-heading font-bold mb-2">No restaurants found</h3>
                      <p className="text-sm text-muted-foreground mb-4">
                        We couldn't find any {cuisineCategories.find(c => c.id === selectedCuisine)?.name.toLowerCase()} restaurants near you.
                        Try a different cuisine or expand your search.
                      </p>
                      <Button
                        variant="outline"
                        onClick={() => setSelectedCuisine(null)}
                        data-testid="button-try-another-cuisine"
                      >
                        Try another cuisine
                      </Button>
                    </CardContent>
                  </Card>
                )}
              </motion.div>
            )}
          </AnimatePresence>

          {/* Prompt to select cuisine */}
          {locationStatus === 'success' && !selectedCuisine && (
            <Card className="bg-gradient-to-r from-primary/5 to-orange-500/5 border-primary/20">
              <CardContent className="p-6 text-center">
                <Utensils className="w-8 h-8 mx-auto mb-3 text-primary" />
                <p className="text-sm text-muted-foreground">
                  Select a cuisine above to see the best options near you
                </p>
              </CardContent>
            </Card>
          )}
        </div>
      </main>

      {/* Share Dialog */}
      {selectedVenueForShare && (
        <RekoShareDialog
          open={shareDialogOpen}
          onOpenChange={setShareDialogOpen}
          venue={selectedVenueForShare}
          userId={MOCK_USER_ID}
        />
      )}

      <BottomNav />
    </div>
  );
}

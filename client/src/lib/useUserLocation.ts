import { useState, useEffect, useCallback } from "react";
import { KNOWN_LOCATIONS } from "@/data/battles";

export interface UserLocation {
  name: string;
  slug: string;
  lat: number;
  lng: number;
  city: string;
  state: string;
}

const CACHE_KEY = "goatlist_user_location";
const CACHE_TTL_MS = 24 * 60 * 60 * 1000;

interface CachedLocation {
  location: UserLocation;
  cachedAt: number;
}

const STATE_ABBR: Record<string, string> = {
  Alabama: "AL", Alaska: "AK", Arizona: "AZ", Arkansas: "AR",
  California: "CA", Colorado: "CO", Connecticut: "CT", Delaware: "DE",
  Florida: "FL", Georgia: "GA", Hawaii: "HI", Idaho: "ID",
  Illinois: "IL", Indiana: "IN", Iowa: "IA", Kansas: "KS",
  Kentucky: "KY", Louisiana: "LA", Maine: "ME", Maryland: "MD",
  Massachusetts: "MA", Michigan: "MI", Minnesota: "MN", Mississippi: "MS",
  Missouri: "MO", Montana: "MT", Nebraska: "NE", Nevada: "NV",
  "New Hampshire": "NH", "New Jersey": "NJ", "New Mexico": "NM", "New York": "NY",
  "North Carolina": "NC", "North Dakota": "ND", Ohio: "OH", Oklahoma: "OK",
  Oregon: "OR", Pennsylvania: "PA", "Rhode Island": "RI", "South Carolina": "SC",
  "South Dakota": "SD", Tennessee: "TN", Texas: "TX", Utah: "UT",
  Vermont: "VT", Virginia: "VA", Washington: "WA", "West Virginia": "WV",
  Wisconsin: "WI", Wyoming: "WY",
};

function slugify(text: string): string {
  return text.toLowerCase().replace(/[^a-z0-9\s-]/g, "").replace(/\s+/g, "-").replace(/-+/g, "-").trim();
}

async function reverseGeocode(lat: number, lng: number): Promise<UserLocation | null> {
  try {
    const res = await fetch(
      `https://nominatim.openstreetmap.org/reverse?format=json&lat=${lat}&lon=${lng}&zoom=10`,
      { headers: { "Accept-Language": "en-US,en" } }
    );
    if (!res.ok) return null;
    const data = await res.json();
    const addr = data.address || {};
    const city = addr.city || addr.town || addr.village || addr.county || "";
    const state = addr.state || "";
    const stateAbbr = STATE_ABBR[state] || (state.length <= 3 ? state : state.slice(0, 2).toUpperCase());
    const name = stateAbbr ? `${city}, ${stateAbbr}` : city;
    const slug = slugify(name);
    return { name, slug, lat, lng, city, state };
  } catch {
    return null;
  }
}

function nearestKnownLocation(lat: number, lng: number): UserLocation | null {
  let best: (typeof KNOWN_LOCATIONS)[0] | null = null;
  let bestDist = Infinity;
  for (const loc of KNOWN_LOCATIONS) {
    const d = Math.hypot(loc.lat - lat, loc.lng - lng);
    if (d < bestDist) { bestDist = d; best = loc; }
  }
  if (best && bestDist < 3) {
    return { name: best.name, slug: best.slug, lat: best.lat, lng: best.lng, city: best.name.split(",")[0], state: best.name.split(",")[1]?.trim() || "" };
  }
  return null;
}

export function useUserLocation() {
  const [location, setLocation] = useState<UserLocation | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    try {
      const cached = localStorage.getItem(CACHE_KEY);
      if (cached) {
        const parsed: CachedLocation = JSON.parse(cached);
        if (Date.now() - parsed.cachedAt < CACHE_TTL_MS) {
          setLocation(parsed.location);
        }
      }
    } catch {}
  }, []);

  const requestLocation = useCallback(async () => {
    if (!navigator.geolocation) {
      setError("Geolocation not supported by your browser");
      return;
    }
    setLoading(true);
    setError(null);
    navigator.geolocation.getCurrentPosition(
      async (pos) => {
        const { latitude, longitude } = pos.coords;
        const known = nearestKnownLocation(latitude, longitude);
        const loc = known || (await reverseGeocode(latitude, longitude));
        if (loc) {
          setLocation(loc);
          localStorage.setItem(CACHE_KEY, JSON.stringify({ location: loc, cachedAt: Date.now() }));
        } else {
          setError("Could not determine your city");
        }
        setLoading(false);
      },
      (err) => {
        setError(err.code === 1 ? "Location access denied" : "Could not get location");
        setLoading(false);
      },
      { timeout: 10000 }
    );
  }, []);

  const setManualLocation = useCallback((loc: UserLocation) => {
    setLocation(loc);
    localStorage.setItem(CACHE_KEY, JSON.stringify({ location: loc, cachedAt: Date.now() }));
    setError(null);
  }, []);

  const clearLocation = useCallback(() => {
    setLocation(null);
    localStorage.removeItem(CACHE_KEY);
  }, []);

  return { location, loading, error, requestLocation, setManualLocation, clearLocation };
}

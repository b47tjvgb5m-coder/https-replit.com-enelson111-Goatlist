import { useState, useEffect, useRef } from "react";
import { useQuery } from "@tanstack/react-query";
import { useLocation } from "wouter";
import { Input } from "@/components/ui/input";
import { 
  Search, 
  Package, 
  User, 
  Trophy, 
  MapPin, 
  Loader2,
  X
} from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";

interface SearchResult {
  id: string;
  type: string;
  title?: string;
  name?: string;
  handle?: string;
  avatar?: string;
  cuisine?: string;
  address?: string;
  description?: string;
}

interface SearchResults {
  kits: SearchResult[];
  users: SearchResult[];
  ranks: SearchResult[];
  venues: SearchResult[];
}

export function SearchBar({ className = "" }: { className?: string }) {
  const [query, setQuery] = useState("");
  const [isOpen, setIsOpen] = useState(false);
  const [, navigate] = useLocation();
  const inputRef = useRef<HTMLInputElement>(null);
  const containerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const handler = () => {
      inputRef.current?.focus();
      inputRef.current?.select();
    };
    document.addEventListener("goatlist:focus-search", handler);
    return () => document.removeEventListener("goatlist:focus-search", handler);
  }, []);

  const { data: results, isLoading } = useQuery<SearchResults>({
    queryKey: ["search", query],
    queryFn: async () => {
      const response = await fetch(`/api/search?q=${encodeURIComponent(query)}`);
      if (!response.ok) throw new Error("Search failed");
      return response.json();
    },
    enabled: query.length >= 2,
    staleTime: 10000,
  });

  const hasResults = results && (
    results.kits.length > 0 || 
    results.users.length > 0 || 
    results.ranks.length > 0 || 
    results.venues.length > 0
  );

  useEffect(() => {
    function handleClickOutside(event: MouseEvent) {
      if (containerRef.current && !containerRef.current.contains(event.target as Node)) {
        setIsOpen(false);
      }
    }
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  useEffect(() => {
    if (query.length >= 2) {
      setIsOpen(true);
    }
  }, [query]);

  const handleSelect = (result: SearchResult) => {
    setQuery("");
    setIsOpen(false);
    
    switch (result.type) {
      case "kit":
        navigate(`/kit/${result.id}`);
        break;
      case "user":
        navigate(`/profile/${result.id}`);
        break;
      case "rank":
        navigate(`/ranks`);
        break;
      case "venue":
        navigate(`/hungry`);
        break;
    }
  };

  const handleClear = () => {
    setQuery("");
    setIsOpen(false);
    inputRef.current?.focus();
  };

  const getIcon = (type: string) => {
    switch (type) {
      case "kit":
        return <Package className="h-4 w-4 text-primary" />;
      case "user":
        return <User className="h-4 w-4 text-blue-500" />;
      case "rank":
        return <Trophy className="h-4 w-4 text-yellow-500" />;
      case "venue":
        return <MapPin className="h-4 w-4 text-red-500" />;
      default:
        return <Search className="h-4 w-4" />;
    }
  };

  const getDisplayText = (result: SearchResult) => {
    return result.title || result.name || "Unknown";
  };

  const getSubtext = (result: SearchResult) => {
    switch (result.type) {
      case "kit":
        return result.description?.slice(0, 50);
      case "user":
        return `@${result.handle}`;
      case "rank":
        return result.description?.slice(0, 50);
      case "venue":
        return `${result.cuisine} · ${result.address?.slice(0, 30)}`;
      default:
        return "";
    }
  };

  const allResults = [
    ...(results?.kits || []).map(r => ({ ...r, type: "kit" })),
    ...(results?.users || []).map(r => ({ ...r, type: "user" })),
    ...(results?.ranks || []).map(r => ({ ...r, type: "rank" })),
    ...(results?.venues || []).map(r => ({ ...r, type: "venue" })),
  ];

  return (
    <div ref={containerRef} className={`relative ${className}`}>
      <div className="relative">
        <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
        <Input
          ref={inputRef}
          placeholder="Search creators, kits, restaurants..."
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          onFocus={() => query.length >= 2 && setIsOpen(true)}
          className="pl-10 pr-10 bg-muted/50 dark:bg-muted border-none focus-visible:ring-2 focus-visible:ring-primary h-11 rounded-xl"
          data-testid="input-search"
        />
        {query && (
          <button
            onClick={handleClear}
            className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground"
            data-testid="button-clear-search"
          >
            <X className="h-4 w-4" />
          </button>
        )}
      </div>

      <AnimatePresence>
        {isOpen && query.length >= 2 && (
          <motion.div
            initial={{ opacity: 0, y: -10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -10 }}
            transition={{ duration: 0.15 }}
            className="absolute top-full left-0 right-0 mt-2 bg-background border border-border rounded-xl shadow-lg overflow-hidden z-50"
          >
            {isLoading ? (
              <div className="flex items-center justify-center py-8">
                <Loader2 className="h-5 w-5 animate-spin text-muted-foreground" />
              </div>
            ) : hasResults ? (
              <div className="max-h-[400px] overflow-y-auto">
                {results?.kits && results.kits.length > 0 && (
                  <div className="p-2">
                    <p className="text-xs font-medium text-muted-foreground px-2 py-1">Kits</p>
                    {results.kits.map((result) => (
                      <button
                        key={`kit-${result.id}`}
                        onClick={() => handleSelect({ ...result, type: "kit" })}
                        className="w-full flex items-center gap-3 px-3 py-2 hover:bg-muted rounded-lg transition-colors text-left"
                        data-testid={`search-result-kit-${result.id}`}
                      >
                        {getIcon("kit")}
                        <div className="flex-1 min-w-0">
                          <p className="font-medium text-sm truncate">{result.title}</p>
                          <p className="text-xs text-muted-foreground truncate">{result.description}</p>
                        </div>
                      </button>
                    ))}
                  </div>
                )}

                {results?.users && results.users.length > 0 && (
                  <div className="p-2 border-t border-border">
                    <p className="text-xs font-medium text-muted-foreground px-2 py-1">Creators</p>
                    {results.users.map((result) => (
                      <button
                        key={`user-${result.id}`}
                        onClick={() => handleSelect({ ...result, type: "user" })}
                        className="w-full flex items-center gap-3 px-3 py-2 hover:bg-muted rounded-lg transition-colors text-left"
                        data-testid={`search-result-user-${result.id}`}
                      >
                        {result.avatar ? (
                          <img src={result.avatar} alt="" className="h-6 w-6 rounded-full object-cover" />
                        ) : (
                          getIcon("user")
                        )}
                        <div className="flex-1 min-w-0">
                          <p className="font-medium text-sm truncate">{result.name}</p>
                          <p className="text-xs text-muted-foreground truncate">@{result.handle}</p>
                        </div>
                      </button>
                    ))}
                  </div>
                )}

                {results?.ranks && results.ranks.length > 0 && (
                  <div className="p-2 border-t border-border">
                    <p className="text-xs font-medium text-muted-foreground px-2 py-1">Rankings</p>
                    {results.ranks.map((result) => (
                      <button
                        key={`rank-${result.id}`}
                        onClick={() => handleSelect({ ...result, type: "rank" })}
                        className="w-full flex items-center gap-3 px-3 py-2 hover:bg-muted rounded-lg transition-colors text-left"
                        data-testid={`search-result-rank-${result.id}`}
                      >
                        {getIcon("rank")}
                        <div className="flex-1 min-w-0">
                          <p className="font-medium text-sm truncate">{result.title}</p>
                          <p className="text-xs text-muted-foreground truncate">{result.description}</p>
                        </div>
                      </button>
                    ))}
                  </div>
                )}

                {results?.venues && results.venues.length > 0 && (
                  <div className="p-2 border-t border-border">
                    <p className="text-xs font-medium text-muted-foreground px-2 py-1">Restaurants</p>
                    {results.venues.map((result) => (
                      <button
                        key={`venue-${result.id}`}
                        onClick={() => handleSelect({ ...result, type: "venue" })}
                        className="w-full flex items-center gap-3 px-3 py-2 hover:bg-muted rounded-lg transition-colors text-left"
                        data-testid={`search-result-venue-${result.id}`}
                      >
                        {getIcon("venue")}
                        <div className="flex-1 min-w-0">
                          <p className="font-medium text-sm truncate">{result.name}</p>
                          <p className="text-xs text-muted-foreground truncate">{result.cuisine} · {result.address}</p>
                        </div>
                      </button>
                    ))}
                  </div>
                )}
              </div>
            ) : (
              <div className="py-8 text-center">
                <Search className="h-8 w-8 mx-auto text-muted-foreground mb-2" />
                <p className="text-sm text-muted-foreground">No results found for "{query}"</p>
              </div>
            )}
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

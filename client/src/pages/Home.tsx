import { useState } from "react";
import React from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Link } from "wouter";
import { useKits, useFeed } from "@/lib/hooks";
import { KitCard } from "@/components/KitCard";
import { FeedCard } from "@/components/FeedCard";
import { GoatBattle } from "@/components/GoatBattle";
import { BottomNav } from "@/components/BottomNav";
import { Navbar } from "@/components/Navbar";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import {
  Sparkles,
  ShoppingBag,
  Utensils,
  MapPin,
  ArrowRight,
  Loader2,
  PlusCircle,
  TrendingUp,
  Flame,
  FileText,
  Play,
  BarChart2,
  X,
} from "lucide-react";
import { GoatRanksIcon } from "@/components/GoatRanksIcon";
import goatLogo from "@assets/official_logo.png";
import rekoIcon from "@assets/generated_images/token_icon_for_reko_currency.png";
import { currentUser } from "@/lib/mockData";
import { CreateDialog } from "@/components/CreateDialog";
import { ThemeToggle } from "@/components/ThemeToggle";
import { SearchBar } from "@/components/SearchBar";

type Tab = "goatnow" | "kits" | "battles";

const tabs: { id: Tab; label: string; icon: React.ComponentType<{ className?: string }>; color: string; activeColor: string }[] = [
  { id: "goatnow", label: "GoatNow", icon: Sparkles, color: "text-blue-500", activeColor: "bg-blue-500" },
  { id: "kits", label: "GoatKits", icon: ShoppingBag, color: "text-primary", activeColor: "bg-primary" },
  { id: "battles", label: "GoatRanks", icon: GoatRanksIcon, color: "text-amber-500", activeColor: "bg-amber-500" },
];

const battles = [
  // ── Sports ──────────────────────────────────────────────────────────────
  { id: "battle-1",  category: "Sports",  title: "Best Running Shoe?",        options: [{ id: "b1a", name: "Nike Air Zoom",        votes: 127 }, { id: "b1b", name: "Adidas Ultraboost",    votes: 98  }, { id: "b1c", name: "Brooks Ghost",          votes: 74  }, { id: "b1d", name: "HOKA Clifton",          votes: 61  }] },
  { id: "battle-4",  category: "Sports",  title: "GOAT of NBA All Time?",      options: [{ id: "b4a", name: "Michael Jordan",       votes: 341 }, { id: "b4b", name: "LeBron James",         votes: 298 }, { id: "b4c", name: "Kareem Abdul-Jabbar",   votes: 89  }, { id: "b4d", name: "Kobe Bryant",           votes: 201 }] },
  { id: "battle-5",  category: "Sports",  title: "Greatest NFL QB Ever?",      options: [{ id: "b5a", name: "Tom Brady",            votes: 412 }, { id: "b5b", name: "Patrick Mahomes",      votes: 389 }, { id: "b5c", name: "Joe Montana",           votes: 134 }, { id: "b5d", name: "Peyton Manning",        votes: 167 }] },
  { id: "battle-6",  category: "Sports",  title: "Best Soccer Player GOAT?",   options: [{ id: "b6a", name: "Lionel Messi",         votes: 531 }, { id: "b6b", name: "Cristiano Ronaldo",    votes: 498 }, { id: "b6c", name: "Pelé",                  votes: 212 }, { id: "b6d", name: "Zinedine Zidane",       votes: 156 }] },
  { id: "battle-7",  category: "Sports",  title: "Best Tennis GOAT?",          options: [{ id: "b7a", name: "Novak Djokovic",       votes: 277 }, { id: "b7b", name: "Rafael Nadal",         votes: 261 }, { id: "b7c", name: "Roger Federer",         votes: 389 }, { id: "b7d", name: "Serena Williams",       votes: 198 }] },
  { id: "battle-8",  category: "Sports",  title: "Best Gym Shoes?",            options: [{ id: "b8a", name: "Nike Metcon",          votes: 143 }, { id: "b8b", name: "Reebok Nano",           votes: 119 }, { id: "b8c", name: "New Balance Minimus",   votes: 87  }, { id: "b8d", name: "Inov-8 F-Lite",        votes: 62  }] },
  { id: "battle-9",  category: "Sports",  title: "Best Protein Powder?",       options: [{ id: "b9a", name: "Optimum Gold Standard",votes: 204 }, { id: "b9b", name: "Ghost Whey",           votes: 188 }, { id: "b9c", name: "Dymatize ISO100",       votes: 141 }, { id: "b9d", name: "Myprotein Impact",      votes: 97  }] },
  { id: "battle-10", category: "Sports",  title: "Best Sports Drink?",         options: [{ id: "b10a", name: "Gatorade",            votes: 317 }, { id: "b10b", name: "BODYARMOR",            votes: 289 }, { id: "b10c", name: "Pedialyte Sport",      votes: 112 }, { id: "b10d", name: "Liquid IV",            votes: 198 }] },
  { id: "battle-11", category: "Sports",  title: "Best Boxing GOAT?",          options: [{ id: "b11a", name: "Muhammad Ali",        votes: 445 }, { id: "b11b", name: "Floyd Mayweather",     votes: 322 }, { id: "b11c", name: "Sugar Ray Robinson",   votes: 178 }, { id: "b11d", name: "Mike Tyson",           votes: 267 }] },
  // ── Tech ────────────────────────────────────────────────────────────────
  { id: "battle-3",  category: "Tech",    title: "Best Wireless Earbuds?",     options: [{ id: "b3a", name: "AirPods Pro",          votes: 203 }, { id: "b3b", name: "Sony WF-1000XM5",      votes: 187 }, { id: "b3c", name: "Bose QuietComfort",     votes: 134 }, { id: "b3d", name: "Samsung Galaxy Buds2",  votes: 89  }] },
  { id: "battle-12", category: "Tech",    title: "iPhone vs Android?",         options: [{ id: "b12a", name: "iPhone 15 Pro",       votes: 489 }, { id: "b12b", name: "Samsung Galaxy S24",   votes: 421 }, { id: "b12c", name: "Google Pixel 8",       votes: 167 }, { id: "b12d", name: "OnePlus 12",           votes: 98  }] },
  { id: "battle-13", category: "Tech",    title: "Best Laptop for Creators?",  options: [{ id: "b13a", name: "MacBook Pro M3",      votes: 356 }, { id: "b13b", name: "Dell XPS 15",          votes: 278 }, { id: "b13c", name: "ASUS ProArt Studio",   votes: 134 }, { id: "b13d", name: "Surface Laptop Studio",votes: 112 }] },
  { id: "battle-14", category: "Tech",    title: "Best Smart Watch?",          options: [{ id: "b14a", name: "Apple Watch Ultra",   votes: 312 }, { id: "b14b", name: "Garmin Fenix 7",       votes: 241 }, { id: "b14c", name: "Samsung Galaxy Watch",  votes: 178 }, { id: "b14d", name: "Fitbit Sense",         votes: 89  }] },
  { id: "battle-15", category: "Tech",    title: "Best Gaming Console?",       options: [{ id: "b15a", name: "PlayStation 5",       votes: 534 }, { id: "b15b", name: "Xbox Series X",        votes: 467 }, { id: "b15c", name: "Nintendo Switch OLED",  votes: 389 }, { id: "b15d", name: "Steam Deck",           votes: 201 }] },
  { id: "battle-16", category: "Tech",    title: "Best Mechanical Keyboard?",  options: [{ id: "b16a", name: "Keychron Q1",         votes: 178 }, { id: "b16b", name: "Logitech MX Keys",     votes: 154 }, { id: "b16c", name: "Ducky One 3",          votes: 112 }, { id: "b16d", name: "Das Keyboard 4",       votes: 78  }] },
  { id: "battle-17", category: "Tech",    title: "Best Streaming Device?",     options: [{ id: "b17a", name: "Apple TV 4K",         votes: 221 }, { id: "b17b", name: "Roku Ultra",           votes: 198 }, { id: "b17c", name: "Fire TV Stick 4K",     votes: 167 }, { id: "b17d", name: "Chromecast 4K",        votes: 134 }] },
  { id: "battle-18", category: "Tech",    title: "Best Noise-Cancelling Headphones?", options: [{ id: "b18a", name: "Sony XM5",     votes: 389 }, { id: "b18b", name: "Bose QC45",            votes: 341 }, { id: "b18c", name: "Apple AirPods Max",    votes: 267 }, { id: "b18d", name: "Jabra Evolve2 85",    votes: 112 }] },
  // ── Kitchen ─────────────────────────────────────────────────────────────
  { id: "battle-2",  category: "Kitchen", title: "Best Coffee Maker?",         options: [{ id: "b2a", name: "Breville Barista",     votes: 89  }, { id: "b2b", name: "Nespresso Vertuo",      votes: 112 }, { id: "b2c", name: "De'Longhi Dinamica",    votes: 74  }, { id: "b2d", name: "Chemex Classic",        votes: 61  }] },
  { id: "battle-19", category: "Kitchen", title: "Best Air Fryer?",            options: [{ id: "b19a", name: "COSORI 5.8Qt",        votes: 267 }, { id: "b19b", name: "Ninja AF101",           votes: 241 }, { id: "b19c", name: "Philips XXL",          votes: 178 }, { id: "b19d", name: "Instant Vortex Plus",  votes: 134 }] },
  { id: "battle-20", category: "Kitchen", title: "Best Stand Mixer?",          options: [{ id: "b20a", name: "KitchenAid Artisan",  votes: 412 }, { id: "b20b", name: "Cuisinart SM-50",       votes: 198 }, { id: "b20c", name: "Bosch Universal",      votes: 134 }, { id: "b20d", name: "Ankarsrum Original",   votes: 89  }] },
  { id: "battle-21", category: "Kitchen", title: "Best Knife Brand?",          options: [{ id: "b21a", name: "Wüsthof Classic",     votes: 334 }, { id: "b21b", name: "Shun Premier",         votes: 289 }, { id: "b21c", name: "Global G-2",           votes: 156 }, { id: "b21d", name: "Victorinox Fibrox",    votes: 112 }] },
  { id: "battle-22", category: "Kitchen", title: "Best Cast Iron Pan?",        options: [{ id: "b22a", name: "Lodge",               votes: 445 }, { id: "b22b", name: "Le Creuset",           votes: 387 }, { id: "b22c", name: "Staub",                votes: 267 }, { id: "b22d", name: "Field Company",        votes: 134 }] },
  { id: "battle-23", category: "Kitchen", title: "Best Blender?",              options: [{ id: "b23a", name: "Vitamix 5200",        votes: 298 }, { id: "b23b", name: "Ninja Professional",    votes: 267 }, { id: "b23c", name: "Blendtec Total",       votes: 156 }, { id: "b23d", name: "KitchenAid KHBC",      votes: 98  }] },
  { id: "battle-24", category: "Kitchen", title: "Best Instant Pot?",          options: [{ id: "b24a", name: "Instant Pot Duo 6Qt", votes: 512 }, { id: "b24b", name: "Instant Pot Pro 8Qt",  votes: 341 }, { id: "b24c", name: "Ninja Foodi",          votes: 267 }, { id: "b24d", name: "Cuisinart Electric",   votes: 134 }] },
  // ── Fashion ─────────────────────────────────────────────────────────────
  { id: "battle-25", category: "Fashion", title: "Best Sneaker Brand GOAT?",   options: [{ id: "b25a", name: "Nike",                votes: 621 }, { id: "b25b", name: "Adidas",               votes: 543 }, { id: "b25c", name: "New Balance",          votes: 312 }, { id: "b25d", name: "Jordan Brand",         votes: 445 }] },
  { id: "battle-26", category: "Fashion", title: "Best Streetwear Brand?",     options: [{ id: "b26a", name: "Supreme",             votes: 389 }, { id: "b26b", name: "Off-White",            votes: 356 }, { id: "b26c", name: "Palace Skateboards",   votes: 198 }, { id: "b26d", name: "Stüssy",              votes: 267 }] },
  { id: "battle-27", category: "Fashion", title: "Best Denim Brand?",          options: [{ id: "b27a", name: "Levi's 501",          votes: 467 }, { id: "b27b", name: "AG Adriano",           votes: 312 }, { id: "b27c", name: "Nudie Jeans",          votes: 178 }, { id: "b27d", name: "Acne Studios",         votes: 134 }] },
  { id: "battle-28", category: "Fashion", title: "Best Luxury Bag?",           options: [{ id: "b28a", name: "LV Neverfull",        votes: 445 }, { id: "b28b", name: "Gucci Dionysus",       votes: 398 }, { id: "b28c", name: "Chanel Classic Flap",  votes: 512 }, { id: "b28d", name: "Hermès Birkin",        votes: 356 }] },
  { id: "battle-29", category: "Fashion", title: "Best Sunglasses Brand?",     options: [{ id: "b29a", name: "Ray-Ban Wayfarers",   votes: 534 }, { id: "b29b", name: "Oakley Frogskins",     votes: 421 }, { id: "b29c", name: "Warby Parker Haskell", votes: 267 }, { id: "b29d", name: "Persol 649",           votes: 189 }] },
  { id: "battle-30", category: "Fashion", title: "Best Everyday Watch?",       options: [{ id: "b30a", name: "Rolex Submariner",    votes: 389 }, { id: "b30b", name: "Omega Seamaster",      votes: 356 }, { id: "b30c", name: "Seiko SKX007",         votes: 278 }, { id: "b30d", name: "Tudor Black Bay",      votes: 201 }] },
  // ── Music ───────────────────────────────────────────────────────────────
  { id: "battle-31", category: "Music",   title: "Greatest Rapper Alive?",     options: [{ id: "b31a", name: "Kendrick Lamar",      votes: 512 }, { id: "b31b", name: "Drake",                votes: 478 }, { id: "b31c", name: "J. Cole",              votes: 312 }, { id: "b31d", name: "Lil Wayne",            votes: 234 }] },
  { id: "battle-32", category: "Music",   title: "Best Music Streaming App?",  options: [{ id: "b32a", name: "Spotify",             votes: 689 }, { id: "b32b", name: "Apple Music",          votes: 534 }, { id: "b32c", name: "Tidal",                votes: 198 }, { id: "b32d", name: "YouTube Music",        votes: 312 }] },
  { id: "battle-33", category: "Music",   title: "Best Turntable?",            options: [{ id: "b33a", name: "Audio-Technica LP120X", votes: 278 }, { id: "b33b", name: "Pro-Ject Debut Carbon", votes: 241 }, { id: "b33c", name: "Rega Planar 1",       votes: 156 }, { id: "b33d", name: "U-Turn Orbit Plus",    votes: 112 }] },
  { id: "battle-34", category: "Music",   title: "Greatest Album of All Time?",options: [{ id: "b34a", name: "Thriller — MJ",       votes: 612 }, { id: "b34b", name: "Dark Side of the Moon", votes: 589 }, { id: "b34c", name: "To Pimp a Butterfly",  votes: 445 }, { id: "b34d", name: "Abbey Road",           votes: 378 }] },
  { id: "battle-35", category: "Music",   title: "Best Live Act Ever?",        options: [{ id: "b35a", name: "Beyoncé",             votes: 534 }, { id: "b35b", name: "Bruce Springsteen",    votes: 412 }, { id: "b35c", name: "Prince",               votes: 478 }, { id: "b35d", name: "Radiohead",            votes: 267 }] },
  // ── Food ────────────────────────────────────────────────────────────────
  { id: "battle-36", category: "Food",    title: "Best Fast Food Burger?",     options: [{ id: "b36a", name: "In-N-Out Double Double", votes: 489 }, { id: "b36b", name: "Five Guys Bacon Burger", votes: 445 }, { id: "b36c", name: "Shake Shack ShackBurger", votes: 312 }, { id: "b36d", name: "Smashburger Classic", votes: 198 }] },
  { id: "battle-37", category: "Food",    title: "Best Energy Drink?",         options: [{ id: "b37a", name: "Red Bull",            votes: 412 }, { id: "b37b", name: "Monster Zero Ultra",   votes: 389 }, { id: "b37c", name: "Celsius",              votes: 267 }, { id: "b37d", name: "Ghost Energy",         votes: 178 }] },
  { id: "battle-38", category: "Food",    title: "Best Ice Cream Flavor?",     options: [{ id: "b38a", name: "Chocolate",           votes: 534 }, { id: "b38b", name: "Cookies & Cream",      votes: 512 }, { id: "b38c", name: "Mint Chocolate Chip",  votes: 378 }, { id: "b38d", name: "Cookie Dough",         votes: 445 }] },
  { id: "battle-39", category: "Food",    title: "Best Pizza Style?",          options: [{ id: "b39a", name: "NY Thin Crust",       votes: 621 }, { id: "b39b", name: "Chicago Deep Dish",    votes: 445 }, { id: "b39c", name: "Neapolitan",           votes: 389 }, { id: "b39d", name: "Detroit-Style",        votes: 234 }] },
  { id: "battle-40", category: "Food",    title: "Best Hot Sauce?",            options: [{ id: "b40a", name: "Cholula",             votes: 356 }, { id: "b40b", name: "Tabasco",              votes: 334 }, { id: "b40c", name: "Frank's RedHot",       votes: 445 }, { id: "b40d", name: "Valentina",            votes: 267 }] },
  { id: "battle-41", category: "Food",    title: "Best Breakfast Spot?",       options: [{ id: "b41a", name: "IHOP",                votes: 312 }, { id: "b41b", name: "Waffle House",         votes: 445 }, { id: "b41c", name: "Denny's",              votes: 198 }, { id: "b41d", name: "Cracker Barrel",       votes: 267 }] },
  // ── Beauty ──────────────────────────────────────────────────────────────
  { id: "battle-42", category: "Beauty",  title: "Best Skincare Brand?",       options: [{ id: "b42a", name: "CeraVe",              votes: 534 }, { id: "b42b", name: "La Roche-Posay",       votes: 489 }, { id: "b42c", name: "The Ordinary",         votes: 356 }, { id: "b42d", name: "Paula's Choice",       votes: 267 }] },
  { id: "battle-43", category: "Beauty",  title: "Best Hair Dryer?",           options: [{ id: "b43a", name: "Dyson Supersonic",    votes: 445 }, { id: "b43b", name: "GHD Helios",           votes: 312 }, { id: "b43c", name: "T3 Cura Luxe",         votes: 198 }, { id: "b43d", name: "BaBylissPRO Nano",     votes: 156 }] },
  { id: "battle-44", category: "Beauty",  title: "Best Foundation?",           options: [{ id: "b44a", name: "Charlotte Tilbury",   votes: 389 }, { id: "b44b", name: "NARS Sheer Glow",      votes: 356 }, { id: "b44c", name: "Fenty Pro Filt'r",     votes: 445 }, { id: "b44d", name: "Armani Luminous Silk",  votes: 267 }] },
  { id: "battle-45", category: "Beauty",  title: "Best Perfume House?",        options: [{ id: "b45a", name: "Maison Margiela",     votes: 312 }, { id: "b45b", name: "Le Labo",              votes: 289 }, { id: "b45c", name: "Creed",                votes: 356 }, { id: "b45d", name: "Byredo",               votes: 234 }] },
  // ── Travel ──────────────────────────────────────────────────────────────
  { id: "battle-46", category: "Travel",  title: "Best Carry-On Luggage?",     options: [{ id: "b46a", name: "Away The Carry-On",   votes: 467 }, { id: "b46b", name: "Samsonite Lite-Biz",   votes: 356 }, { id: "b46c", name: "Rimowa Essential",     votes: 289 }, { id: "b46d", name: "Travelpro Platinum",   votes: 178 }] },
  { id: "battle-47", category: "Travel",  title: "Best Travel Pillow?",        options: [{ id: "b47a", name: "Trtl Pillow",         votes: 289 }, { id: "b47b", name: "Cabeau Evolution S3",  votes: 267 }, { id: "b47c", name: "Ostrich Pillow Go",    votes: 134 }, { id: "b47d", name: "BCOZZY Chin Support",  votes: 98  }] },
  { id: "battle-48", category: "Travel",  title: "Best Travel Credit Card?",   options: [{ id: "b48a", name: "Chase Sapphire Reserve", votes: 512 }, { id: "b48b", name: "Amex Platinum",       votes: 489 }, { id: "b48c", name: "Capital One Venture X", votes: 312 }, { id: "b48d", name: "Citi Premier",        votes: 167 }] },
  { id: "battle-49", category: "Travel",  title: "Best Beach Destination?",    options: [{ id: "b49a", name: "Maldives",            votes: 634 }, { id: "b49b", name: "Bora Bora",            votes: 589 }, { id: "b49c", name: "Amalfi Coast",         votes: 445 }, { id: "b49d", name: "Tulum, Mexico",        votes: 378 }] },
  // ── Home ────────────────────────────────────────────────────────────────
  { id: "battle-50", category: "Home",    title: "Best Robot Vacuum?",         options: [{ id: "b50a", name: "Roomba j7+",          votes: 389 }, { id: "b50b", name: "Roborock S8",          votes: 356 }, { id: "b50c", name: "Shark Matrix",         votes: 234 }, { id: "b50d", name: "Eufy RoboVac X8",      votes: 178 }] },
  { id: "battle-51", category: "Home",    title: "Best Mattress Brand?",       options: [{ id: "b51a", name: "Purple Hybrid",       votes: 312 }, { id: "b51b", name: "Casper Original",      votes: 289 }, { id: "b51c", name: "Saatva Classic",       votes: 356 }, { id: "b51d", name: "Tempur-Pedic ProAdapt",votes: 267 }] },
  { id: "battle-52", category: "Home",    title: "Best Smart Speaker?",        options: [{ id: "b52a", name: "Amazon Echo Studio", votes: 334 }, { id: "b52b", name: "Sonos Era 100",        votes: 312 }, { id: "b52c", name: "Apple HomePod mini",   votes: 267 }, { id: "b52d", name: "Google Nest Audio",    votes: 198 }] },
  { id: "battle-53", category: "Home",    title: "Best Candle Brand?",         options: [{ id: "b53a", name: "Diptyque Baies",      votes: 445 }, { id: "b53b", name: "Byredo Bibliothèque",  votes: 398 }, { id: "b53c", name: "Boy Smells",           votes: 234 }, { id: "b53d", name: "Homesick",             votes: 178 }] },
  { id: "battle-54", category: "Home",    title: "Best Bed Sheets?",           options: [{ id: "b54a", name: "Brooklinen Luxe",     votes: 278 }, { id: "b54b", name: "Parachute Percale",    votes: 256 }, { id: "b54c", name: "Ettitude Bamboo",      votes: 189 }, { id: "b54d", name: "Boll & Branch",        votes: 212 }] },
];

const BATTLE_CATEGORIES = ["All", "Sports", "Tech", "Kitchen", "Fashion", "Music", "Food", "Beauty", "Travel", "Home"] as const;

const totalVotes = (b: typeof battles[number]) => b.options.reduce((s, o) => s + o.votes, 0);

export default function Home() {
  const [activeTab, setActiveTab] = useState<Tab>("goatnow");
  const [battleCategory, setBattleCategory] = useState<string>("All");
  const [lprOpen, setLprOpen] = useState(false);
  const { data: kits, isLoading: kitsLoading } = useKits();
  const { data: feed, isLoading: feedLoading } = useFeed();

  const filteredBattles = (battleCategory === "All" ? battles : battles.filter((b) => b.category === battleCategory))
    .slice()
    .sort((a, b) => totalVotes(b) - totalVotes(a));

  return (
    <div className="min-h-screen bg-background pb-20 md:pb-0">
      {/* ── Instagram-style compact top header ── */}
      <header className="sticky top-0 z-50 bg-background border-b border-border">
        {/* Row 1: Logo + actions */}
        <div className="flex items-center justify-between px-4 h-14">
          <Link href="/" className="flex items-center gap-2">
            <img src={goatLogo} alt="Goatlist" className="h-8 w-auto dark:invert" />
            <span className="font-heading font-black text-xl tracking-tighter hidden sm:block">Goatlist</span>
          </Link>

          <div className="flex items-center gap-1">
            <div className="hidden sm:flex items-center gap-1.5 bg-foreground text-background px-3 py-1.5 rounded-full text-xs font-mono font-bold">
              <img src={rekoIcon} alt="REKO" className="w-4 h-4" />
              {currentUser.rekoBalance}
            </div>
            <ThemeToggle />
            <Link href="/chat">
              <Button variant="ghost" size="icon" className="h-9 w-9" data-testid="nav-chat-header">
                <Sparkles className="w-5 h-5" />
              </Button>
            </Link>
            <CreateDialog />
          </div>
        </div>

        {/* Row 2: Tab switcher */}
        <div className="flex border-t border-border/50">
          {tabs.map((tab) => {
            const Icon = tab.icon;
            const isActive = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                onClick={() => setActiveTab(tab.id)}
                data-testid={`tab-${tab.id}`}
                className={`flex-1 flex items-center justify-center gap-2 py-3 text-sm font-semibold transition-all relative ${
                  isActive ? "text-foreground" : "text-muted-foreground hover:text-foreground"
                }`}
              >
                <Icon className={`w-4 h-4 ${isActive ? tab.color : ""}`} />
                <span className="hidden sm:inline">{tab.label}</span>
                <span className="sm:hidden">{tab.label.replace("Goat", "")}</span>
                {isActive && (
                  <motion.div
                    layoutId="activeTabIndicator"
                    className={`absolute bottom-0 left-0 right-0 h-0.5 ${tab.activeColor}`}
                    transition={{ type: "spring", stiffness: 500, damping: 40 }}
                  />
                )}
              </button>
            );
          })}
        </div>
      </header>

      {/* ── Tab Content ── */}
      <AnimatePresence mode="wait">
        <motion.main
          key={activeTab}
          initial={{ opacity: 0, y: 8 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: -8 }}
          transition={{ duration: 0.18 }}
        >

          {/* ═══ GoatNow Tab ═══ */}
          {activeTab === "goatnow" && (
            <div className="max-w-2xl mx-auto">
              {/* Stories-style horizontal row */}
              <div className="flex gap-3 px-4 py-4 overflow-x-auto scrollbar-hide border-b border-border/40">
                {/* I'm Hungry story bubble */}
                <Link href="/hungry" data-testid="story-hungry">
                  <div className="flex flex-col items-center gap-1.5 flex-shrink-0 group">
                    <div className="w-16 h-16 rounded-full bg-gradient-to-br from-primary via-orange-500 to-red-500 p-0.5 group-hover:scale-105 transition-transform">
                      <div className="w-full h-full rounded-full bg-background flex items-center justify-center">
                        <Utensils className="w-6 h-6 text-primary" />
                      </div>
                    </div>
                    <span className="text-[10px] text-muted-foreground font-medium w-16 text-center truncate">I'm Hungry</span>
                  </div>
                </Link>

                {/* Kit story bubbles */}
                {kitsLoading
                  ? Array.from({ length: 4 }).map((_, i) => (
                      <div key={i} className="flex flex-col items-center gap-1.5 flex-shrink-0">
                        <div className="w-16 h-16 rounded-full bg-secondary animate-pulse" />
                        <div className="w-12 h-2 bg-secondary rounded animate-pulse" />
                      </div>
                    ))
                  : kits?.map((kit: any) => (
                      <Link key={kit.id} href={`/kit/${kit.id}`} data-testid={`story-kit-${kit.id}`}>
                        <div className="flex flex-col items-center gap-1.5 flex-shrink-0 group">
                          <div className="w-16 h-16 rounded-full bg-gradient-to-br from-primary/40 to-blue-400/40 p-0.5 group-hover:scale-105 transition-transform">
                            <div className="w-full h-full rounded-full bg-secondary flex items-center justify-center overflow-hidden">
                              <span className="text-2xl">
                                {kit.category === "Golf" ? "⛳" : kit.category === "Kitchen" ? "🍳" : kit.category === "Tech" ? "💻" : "📦"}
                              </span>
                            </div>
                          </div>
                          <span className="text-[10px] text-muted-foreground font-medium w-16 text-center truncate">
                            @{kit.creator?.handle || "creator"}
                          </span>
                        </div>
                      </Link>
                    ))}
              </div>

              {/* Feed */}
              <div className="px-0 py-2">
                {feedLoading ? (
                  <div className="flex items-center justify-center py-16">
                    <Loader2 className="w-7 h-7 animate-spin text-primary" />
                  </div>
                ) : feed && feed.length > 0 ? (
                  <>
                    {feed.map((item: any) => (
                      <FeedCard key={item.id} item={item} />
                    ))}
                    <div className="text-center py-10 text-muted-foreground text-sm">
                      You're all caught up! <br />
                      <Button variant="link" className="text-primary text-sm">Refresh for more</Button>
                    </div>
                  </>
                ) : (
                  <div className="text-center py-20 text-muted-foreground">
                    <Sparkles className="w-10 h-10 mx-auto mb-3 text-blue-400" />
                    <p className="font-medium mb-1">Nothing here yet</p>
                    <p className="text-sm mb-4">Be the first to share with the community!</p>
                    <Button size="sm"><PlusCircle className="w-4 h-4 mr-2" /> Create a Post</Button>
                  </div>
                )}
              </div>
            </div>
          )}

          {/* ═══ GoatKits Tab ═══ */}
          {activeTab === "kits" && (
            <div className="max-w-5xl mx-auto px-4 py-4">
              {/* I'm Hungry banner — compact */}
              <Link href="/hungry" data-testid="link-hungry-kits">
                <motion.div
                  whileHover={{ scale: 1.01 }}
                  whileTap={{ scale: 0.99 }}
                  className="flex items-center justify-between rounded-2xl bg-gradient-to-r from-primary via-orange-500 to-red-500 px-5 py-3.5 mb-5 cursor-pointer"
                >
                  <div className="flex items-center gap-3">
                    <div className="w-10 h-10 rounded-full bg-white/20 flex items-center justify-center">
                      <Utensils className="w-5 h-5 text-white" />
                    </div>
                    <div>
                      <p className="font-bold text-white text-sm">I'm Hungry</p>
                      <p className="text-white/70 text-xs flex items-center gap-1">
                        <MapPin className="w-3 h-3" /> Find the best food near you
                      </p>
                    </div>
                  </div>
                  <ArrowRight className="w-5 h-5 text-white" />
                </motion.div>
              </Link>

              {/* Header */}
              <div className="flex items-center justify-between mb-5">
                <div>
                  <h2 className="text-2xl font-heading font-black flex items-center gap-2">
                    <ShoppingBag className="w-6 h-6 text-primary" /> Trending Kits
                  </h2>
                  <p className="text-sm text-muted-foreground mt-0.5">Curated collections from top creators</p>
                </div>
                <Badge variant="outline" className="gap-1">
                  <TrendingUp className="w-3 h-3" /> This Week
                </Badge>
              </div>

              {kitsLoading ? (
                <div className="flex items-center justify-center py-20">
                  <Loader2 className="w-7 h-7 animate-spin text-primary" />
                </div>
              ) : kits && kits.length > 0 ? (
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
                  {kits.map((kit: any) => (
                    <KitCard key={kit.id} kit={kit} />
                  ))}
                </div>
              ) : (
                <div className="text-center py-20 text-muted-foreground">
                  <ShoppingBag className="w-10 h-10 mx-auto mb-3 text-primary/40" />
                  <p className="font-medium mb-1">No kits yet</p>
                  <p className="text-sm mb-4">Create the first GoatKit!</p>
                  <Button size="sm"><PlusCircle className="w-4 h-4 mr-2" /> Create a Kit</Button>
                </div>
              )}
            </div>
          )}

          {/* ═══ GoatRanks Tab ═══ */}
          {activeTab === "battles" && (
            <div className="max-w-2xl mx-auto px-4 py-4">
              {/* Header */}
              <div className="flex items-center justify-between mb-5">
                <div>
                  <div className="inline-flex items-center gap-2 bg-gradient-to-r from-gray-900 to-gray-800 text-white px-4 py-1.5 rounded-full font-bold text-sm mb-2 border border-amber-500/40 shadow-sm shadow-amber-500/10">
                    <GoatRanksIcon size={14} className="text-amber-400" />
                    <span className="bg-gradient-to-r from-amber-400 to-orange-400 bg-clip-text text-transparent tracking-wide">GoatRanks</span>
                  </div>
                  <h2 className="text-xl font-heading font-black">Vote. Defend. Crown the GOAT. 🐐</h2>
                  <p className="text-muted-foreground text-xs mt-0.5">
                    Earn <span className="text-primary font-semibold">15 REKO</span> per vote
                  </p>
                </div>
                <button
                  onClick={() => setLprOpen(true)}
                  className="flex-shrink-0 flex items-center gap-1.5 bg-gradient-to-r from-yellow-400 to-orange-500 text-white px-3.5 py-2 rounded-xl font-bold text-xs shadow-md hover:scale-105 active:scale-95 transition-transform"
                  data-testid="lpr-open-btn"
                >
                  <BarChart2 className="w-3.5 h-3.5" />
                  Live Rankings
                </button>
              </div>

              {/* Category pills */}
              <div className="flex gap-2 overflow-x-auto scrollbar-hide mb-5 pb-1">
                {BATTLE_CATEGORIES.map((cat) => {
                  const isActive = battleCategory === cat;
                  return (
                    <button
                      key={cat}
                      onClick={() => setBattleCategory(cat)}
                      className={`flex-shrink-0 px-4 py-1.5 rounded-full text-sm font-medium border transition-colors ${
                        isActive
                          ? "bg-foreground text-background border-foreground"
                          : "border-border hover:border-primary hover:text-primary"
                      }`}
                      data-testid={`battle-filter-${cat.toLowerCase()}`}
                    >
                      {cat}
                    </button>
                  );
                })}
              </div>

              {/* Battle cards */}
              <div className="space-y-5">
                {filteredBattles.map((battle, i) => (
                  <motion.div
                    key={battle.id}
                    initial={{ opacity: 0, y: 15 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: i * 0.05 }}
                  >
                    <GoatBattle {...battle} />
                  </motion.div>
                ))}
              </div>

              {filteredBattles.length === 0 && (
                <div className="text-center py-16 text-muted-foreground">
                  <GoatRanksIcon size={40} className="mx-auto mb-3 opacity-30" />
                  <p className="font-medium">No battles in this category yet</p>
                </div>
              )}

              <div className="text-center py-8">
                <Button variant="outline" size="sm" className="gap-2">
                  <Flame className="w-4 h-4 text-orange-500" /> Load More GoatRanks
                </Button>
              </div>
            </div>
          )}

        </motion.main>
      </AnimatePresence>

      {/* Footer (desktop only) */}
      <footer className="bg-black text-white py-8 hidden md:block mt-16">
        <div className="container mx-auto px-4 flex flex-col md:flex-row justify-between items-center gap-4">
          <div className="font-heading font-bold text-xl tracking-tight">GOATLIST</div>
          <div className="flex items-center gap-5">
            <Link href="/whitepaper" className="flex items-center gap-1.5 text-sm text-gray-400 hover:text-white transition-colors">
              <FileText className="w-3.5 h-3.5" /> Whitepaper
            </Link>
            <Link href="/deck" className="flex items-center gap-1.5 text-sm text-gray-400 hover:text-white transition-colors">
              <Play className="w-3.5 h-3.5" /> Deck
            </Link>
          </div>
          <div className="text-xs text-gray-500">© 2025 Goatlist. All rights reserved.</div>
        </div>
      </footer>

      <BottomNav />

      {/* ── Live Power Rankings Modal ── */}
      <AnimatePresence>
        {lprOpen && (
          <>
            <motion.div
              key="lpr-backdrop"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="fixed inset-0 z-50 bg-black/60 backdrop-blur-sm"
              onClick={() => setLprOpen(false)}
            />
            <motion.div
              key="lpr-sheet"
              initial={{ opacity: 0, y: 80 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: 80 }}
              transition={{ type: "spring", stiffness: 380, damping: 38 }}
              className="fixed bottom-0 left-0 right-0 z-50 bg-background rounded-t-2xl border-t border-border shadow-2xl flex flex-col"
              style={{ maxWidth: 640, margin: "0 auto", maxHeight: "85vh" }}
            >
              {/* ── LPR Hero Header ── */}
              <div className="relative flex-shrink-0 overflow-hidden rounded-t-2xl bg-gradient-to-br from-gray-950 via-gray-900 to-black">
                {/* Close button */}
                <button
                  onClick={() => setLprOpen(false)}
                  className="absolute top-3 right-3 z-10 p-1.5 rounded-full bg-white/10 hover:bg-white/20 transition-colors"
                  data-testid="lpr-close-btn"
                >
                  <X className="w-4 h-4 text-white" />
                </button>

                {/* Animated grid background */}
                <div className="absolute inset-0 opacity-10"
                  style={{ backgroundImage: "repeating-linear-gradient(0deg,transparent,transparent 24px,rgba(255,255,255,0.4) 24px,rgba(255,255,255,0.4) 25px),repeating-linear-gradient(90deg,transparent,transparent 24px,rgba(255,255,255,0.4) 24px,rgba(255,255,255,0.4) 25px)" }}
                />

                <div className="relative px-5 pt-5 pb-4">
                  {/* LIVE badge */}
                  <div className="flex items-center gap-2 mb-3">
                    <span className="flex items-center gap-1.5 bg-red-500/90 text-white text-[10px] font-black tracking-widest px-2.5 py-1 rounded-full uppercase">
                      <span className="w-1.5 h-1.5 rounded-full bg-white animate-pulse" />
                      Live
                    </span>
                    <span className="text-white/40 text-[10px] tracking-widest uppercase">Power Rankings</span>
                  </div>

                  {/* Main title */}
                  <h2 className="font-heading font-black text-3xl text-white leading-tight tracking-tight mb-1">
                    Community<br />
                    <span className="bg-gradient-to-r from-yellow-400 via-orange-400 to-red-400 bg-clip-text text-transparent">
                      Intelligence
                    </span>
                  </h2>

                  {/* Subtitle */}
                  <p className="text-white/60 text-xs leading-relaxed mb-4 max-w-[320px]">
                    Crowdsourced preference data ranked in real-time — powering AI training, SEO, and location-aware discovery.
                  </p>

                  {/* Stats pills */}
                  <div className="flex flex-wrap gap-2 mb-4">
                    {[
                      { label: "Total Votes", value: battles.reduce((s, b) => s + totalVotes(b), 0).toLocaleString() },
                      { label: "Active Ranks", value: filteredBattles.length.toString() },
                      { label: "Categories", value: battleCategory === "All" ? "10" : "1" },
                    ].map((stat) => (
                      <div key={stat.label} className="flex items-center gap-1.5 bg-white/10 rounded-lg px-3 py-1.5">
                        <span className="text-white font-black text-sm tabular-nums">{stat.value}</span>
                        <span className="text-white/50 text-[10px] uppercase tracking-wide">{stat.label}</span>
                      </div>
                    ))}
                  </div>

                  {/* Location layer teaser */}
                  <div className="flex items-center gap-2 bg-white/5 border border-white/10 rounded-xl px-3 py-2">
                    <MapPin className="w-3.5 h-3.5 text-yellow-400 flex-shrink-0" />
                    <p className="text-white/60 text-[11px] leading-snug">
                      <span className="text-yellow-400 font-semibold">Location layer coming</span>
                      {" "}— e.g. <span className="text-white/80 italic">"Greatest Beaches in Cape Cod"</span> or <span className="text-white/80 italic">"Best BBQ in Austin"</span>. Searchable by place.
                    </p>
                  </div>
                </div>

                {/* Bottom divider shimmer */}
                <div className="h-px bg-gradient-to-r from-transparent via-yellow-400/60 to-transparent" />
              </div>

              {/* Scrollable leaderboard */}
              <div className="flex-1 overflow-y-auto px-4 py-3 space-y-4 min-h-0">
                {filteredBattles.map((battle, bi) => {
                  const tv = totalVotes(battle);
                  const ranked = [...battle.options]
                    .sort((a, b) => b.votes - a.votes)
                    .slice(0, 5);
                  return (
                    <div key={battle.id} className="rounded-xl border border-border overflow-hidden">
                      {/* Battle title bar */}
                      <div className="flex items-center justify-between bg-secondary/40 px-3 py-2">
                        <div className="flex items-center gap-2 min-w-0">
                          <span className="text-xs font-mono text-muted-foreground flex-shrink-0">#{bi + 1}</span>
                          <span className="font-heading font-bold text-sm truncate">{battle.title}</span>
                        </div>
                        <Badge variant="outline" className="text-[10px] flex-shrink-0 ml-2">{battle.category}</Badge>
                      </div>

                      {/* Ranked options */}
                      <div className="divide-y divide-border/40">
                        {ranked.map((opt, rank) => {
                          const pct = tv > 0 ? Math.round((opt.votes / tv) * 100) : 0;
                          const isGoat = rank === 0;
                          return (
                            <div key={opt.id} className={`flex items-center gap-3 px-3 py-2 ${isGoat ? "bg-yellow-500/5" : ""}`}>
                              {/* Rank number / GOAT emoji */}
                              <div className="w-6 flex-shrink-0 text-center">
                                {isGoat ? (
                                  <span className="text-base">🐐</span>
                                ) : (
                                  <span className={`text-xs font-bold tabular-nums ${rank === 1 ? "text-muted-foreground" : "text-muted-foreground/50"}`}>
                                    {rank + 1}
                                  </span>
                                )}
                              </div>

                              {/* Option name + bar */}
                              <div className="flex-1 min-w-0">
                                <div className="flex items-center justify-between mb-0.5 gap-2">
                                  <span className={`text-xs font-medium truncate ${isGoat ? "text-yellow-600 dark:text-yellow-400 font-semibold" : ""}`}>
                                    {opt.name}
                                  </span>
                                  <div className="flex items-center gap-1.5 flex-shrink-0">
                                    <span className="text-[10px] text-muted-foreground tabular-nums">{opt.votes.toLocaleString()}</span>
                                    <span className={`text-xs font-bold tabular-nums min-w-[32px] text-right ${isGoat ? "text-yellow-600 dark:text-yellow-400" : "text-muted-foreground"}`}>
                                      {pct}%
                                    </span>
                                  </div>
                                </div>
                                {/* Progress bar */}
                                <div className="h-1.5 rounded-full bg-secondary overflow-hidden">
                                  <motion.div
                                    className={`h-full rounded-full ${isGoat ? "bg-gradient-to-r from-yellow-400 to-orange-500" : "bg-muted-foreground/30"}`}
                                    initial={{ width: 0 }}
                                    animate={{ width: `${pct}%` }}
                                    transition={{ duration: 0.6, delay: rank * 0.08, ease: "easeOut" }}
                                  />
                                </div>
                              </div>
                            </div>
                          );
                        })}
                      </div>
                    </div>
                  );
                })}
              </div>

              {/* Footer note */}
              <div className="px-4 py-3 border-t border-border flex-shrink-0 flex items-center justify-between">
                <span className="text-[11px] text-muted-foreground flex items-center gap-1">
                  <span className="w-1.5 h-1.5 rounded-full bg-green-500 animate-pulse inline-block" />
                  Updates live with every vote
                </span>
                <span className="text-[11px] text-muted-foreground">Top 5 per rank</span>
              </div>
            </motion.div>
          </>
        )}
      </AnimatePresence>
    </div>
  );
}

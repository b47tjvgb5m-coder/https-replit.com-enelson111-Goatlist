export interface BattleOption {
  id: string;
  name: string;
  votes: number;
}

export interface BattleLocation {
  name: string;
  slug: string;
  lat: number;
  lng: number;
}

export interface Battle {
  id: string;
  category: string;
  title: string;
  location?: BattleLocation;
  options: BattleOption[];
}

export const battles: Battle[] = [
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

  // ═══════════════════════════════════════════════════════════════════════
  // LOCATION-SPECIFIC BATTLES — Living Data Layer
  // ═══════════════════════════════════════════════════════════════════════

  // ── Boston, MA ──────────────────────────────────────────────────────────
  {
    id: "loc-bos-1", category: "Food",
    location: { name: "Boston, MA", slug: "boston-ma", lat: 42.3601, lng: -71.0589 },
    title: "Best Seafood Restaurant in Boston?",
    options: [{ id: "lb1a", name: "Legal Sea Foods",       votes: 312 }, { id: "lb1b", name: "Neptune Oyster",        votes: 445 }, { id: "lb1c", name: "Row 34",               votes: 289 }, { id: "lb1d", name: "Island Creek Oyster Bar", votes: 367 }],
  },
  {
    id: "loc-bos-2", category: "Food",
    location: { name: "Boston, MA", slug: "boston-ma", lat: 42.3601, lng: -71.0589 },
    title: "Best Italian in the North End?",
    options: [{ id: "lb2a", name: "Giacomo's Ristorante",  votes: 389 }, { id: "lb2b", name: "Mamma Maria",           votes: 267 }, { id: "lb2c", name: "Carmelina's",          votes: 198 }, { id: "lb2d", name: "Bricco",               votes: 312 }],
  },
  {
    id: "loc-bos-3", category: "Food",
    location: { name: "Boston, MA", slug: "boston-ma", lat: 42.3601, lng: -71.0589 },
    title: "Best Brunch Spot in Boston?",
    options: [{ id: "lb3a", name: "Tatte Bakery",          votes: 421 }, { id: "lb3b", name: "Flour Bakery + Café",   votes: 378 }, { id: "lb3c", name: "The Paramount",        votes: 289 }, { id: "lb3d", name: "Mike & Patty's",       votes: 234 }],
  },
  {
    id: "loc-bos-4", category: "Travel",
    location: { name: "Boston, MA", slug: "boston-ma", lat: 42.3601, lng: -71.0589 },
    title: "Best Neighborhood to Stay in Boston?",
    options: [{ id: "lb4a", name: "Back Bay",              votes: 445 }, { id: "lb4b", name: "Beacon Hill",          votes: 398 }, { id: "lb4c", name: "South End",            votes: 312 }, { id: "lb4d", name: "Cambridge / Harvard Sq", votes: 267 }],
  },

  // ── Cape Cod, MA ─────────────────────────────────────────────────────────
  {
    id: "loc-cape-1", category: "Travel",
    location: { name: "Cape Cod, MA", slug: "cape-cod-ma", lat: 41.6688, lng: -70.2962 },
    title: "Greatest Beaches in Cape Cod?",
    options: [{ id: "lc1a", name: "Nauset Light Beach",    votes: 412 }, { id: "lc1b", name: "Race Point Beach",      votes: 389 }, { id: "lc1c", name: "Coast Guard Beach",    votes: 356 }, { id: "lc1d", name: "Mayflower Beach",      votes: 278 }],
  },
  {
    id: "loc-cape-2", category: "Food",
    location: { name: "Cape Cod, MA", slug: "cape-cod-ma", lat: 41.6688, lng: -70.2962 },
    title: "Best Lobster Roll on Cape Cod?",
    options: [{ id: "lc2a", name: "The Naked Oyster",      votes: 298 }, { id: "lc2b", name: "The Lobster Pot",       votes: 334 }, { id: "lc2c", name: "Mac's Seafood",        votes: 267 }, { id: "lc2d", name: "PB Boulangerie",       votes: 189 }],
  },

  // ── New York, NY ─────────────────────────────────────────────────────────
  {
    id: "loc-nyc-1", category: "Food",
    location: { name: "New York, NY", slug: "new-york-ny", lat: 40.7128, lng: -74.0060 },
    title: "Best Pizza in NYC?",
    options: [{ id: "ln1a", name: "Di Fara Pizza",         votes: 534 }, { id: "ln1b", name: "Lucali",               votes: 501 }, { id: "ln1c", name: "Joe's Pizza",          votes: 489 }, { id: "ln1d", name: "Prince Street Pizza",  votes: 378 }],
  },
  {
    id: "loc-nyc-2", category: "Food",
    location: { name: "New York, NY", slug: "new-york-ny", lat: 40.7128, lng: -74.0060 },
    title: "Best Bagel in New York?",
    options: [{ id: "ln2a", name: "Ess-a-Bagel",           votes: 467 }, { id: "ln2b", name: "Russ & Daughters",      votes: 412 }, { id: "ln2c", name: "Absolute Bagels",      votes: 389 }, { id: "ln2d", name: "Murray's Bagels",      votes: 312 }],
  },
  {
    id: "loc-nyc-3", category: "Travel",
    location: { name: "New York, NY", slug: "new-york-ny", lat: 40.7128, lng: -74.0060 },
    title: "Best NYC Neighborhood for First Timers?",
    options: [{ id: "ln3a", name: "Williamsburg",          votes: 423 }, { id: "ln3b", name: "West Village",         votes: 389 }, { id: "ln3c", name: "DUMBO",               votes: 298 }, { id: "ln3d", name: "Midtown / Times Sq",  votes: 267 }],
  },

  // ── Austin, TX ───────────────────────────────────────────────────────────
  {
    id: "loc-atx-1", category: "Food",
    location: { name: "Austin, TX", slug: "austin-tx", lat: 30.2672, lng: -97.7431 },
    title: "Best BBQ in Austin?",
    options: [{ id: "la1a", name: "Franklin Barbecue",     votes: 689 }, { id: "la1b", name: "La Barbecue",           votes: 534 }, { id: "la1c", name: "Terry Black's BBQ",    votes: 445 }, { id: "la1d", name: "Micklethwait Craft",   votes: 312 }],
  },
  {
    id: "loc-atx-2", category: "Food",
    location: { name: "Austin, TX", slug: "austin-tx", lat: 30.2672, lng: -97.7431 },
    title: "Best Tacos in Austin?",
    options: [{ id: "la2a", name: "Veracruz All Natural",  votes: 512 }, { id: "la2b", name: "Juan In a Million",     votes: 445 }, { id: "la2c", name: "Joe's Bakery",         votes: 312 }, { id: "la2d", name: "Tyson's Tacos",        votes: 267 }],
  },

  // ── San Francisco, CA ─────────────────────────────────────────────────────
  {
    id: "loc-sf-1", category: "Food",
    location: { name: "San Francisco, CA", slug: "san-francisco-ca", lat: 37.7749, lng: -122.4194 },
    title: "Best Burrito in the Mission?",
    options: [{ id: "ls1a", name: "La Taqueria",           votes: 612 }, { id: "ls1b", name: "El Farolito",           votes: 534 }, { id: "ls1c", name: "Pancho Villa",         votes: 389 }, { id: "ls1d", name: "Taqueria Cancún",      votes: 312 }],
  },
  {
    id: "loc-sf-2", category: "Food",
    location: { name: "San Francisco, CA", slug: "san-francisco-ca", lat: 37.7749, lng: -122.4194 },
    title: "Best Ramen in SF?",
    options: [{ id: "ls2a", name: "Mensho Tokyo",          votes: 489 }, { id: "ls2b", name: "Ramen Underground",     votes: 412 }, { id: "ls2c", name: "Marufuku Ramen",       votes: 378 }, { id: "ls2d", name: "Nojo Ramen Tavern",    votes: 267 }],
  },

  // ── Nashville, TN ─────────────────────────────────────────────────────────
  {
    id: "loc-nsh-1", category: "Food",
    location: { name: "Nashville, TN", slug: "nashville-tn", lat: 36.1627, lng: -86.7816 },
    title: "Best Hot Chicken in Nashville?",
    options: [{ id: "lv1a", name: "Prince's Hot Chicken",  votes: 712 }, { id: "lv1b", name: "Hattie B's",            votes: 634 }, { id: "lv1c", name: "Bolton's Spicy Chicken", votes: 489 }, { id: "lv1d", name: "Party Fowl",           votes: 312 }],
  },

  // ── New Orleans, LA ───────────────────────────────────────────────────────
  {
    id: "loc-nola-1", category: "Food",
    location: { name: "New Orleans, LA", slug: "new-orleans-la", lat: 29.9511, lng: -90.0715 },
    title: "Best Po'Boy in New Orleans?",
    options: [{ id: "lo1a", name: "Domilise's",            votes: 534 }, { id: "lo1b", name: "Parkway Bakery & Tavern", votes: 612 }, { id: "lo1c", name: "Johnny's Po-Boys",     votes: 389 }, { id: "lo1d", name: "Mahony's",             votes: 267 }],
  },

  // ── Miami, FL ─────────────────────────────────────────────────────────────
  {
    id: "loc-mia-1", category: "Travel",
    location: { name: "Miami, FL", slug: "miami-fl", lat: 25.7617, lng: -80.1918 },
    title: "Best Beach in Miami?",
    options: [{ id: "lm1a", name: "South Beach",           votes: 689 }, { id: "lm1b", name: "Crandon Park Beach",    votes: 445 }, { id: "lm1c", name: "Matheson Hammock",     votes: 312 }, { id: "lm1d", name: "Haulover Beach",       votes: 267 }],
  },
  {
    id: "loc-mia-2", category: "Food",
    location: { name: "Miami, FL", slug: "miami-fl", lat: 25.7617, lng: -80.1918 },
    title: "Best Cuban Food in Miami?",
    options: [{ id: "lm2a", name: "Versailles Restaurant", votes: 623 }, { id: "lm2b", name: "El Cristo",            votes: 445 }, { id: "lm2c", name: "La Carreta",           votes: 389 }, { id: "lm2d", name: "Islas Canarias",       votes: 312 }],
  },

  // ── Chicago, IL ───────────────────────────────────────────────────────────
  {
    id: "loc-chi-1", category: "Food",
    location: { name: "Chicago, IL", slug: "chicago-il", lat: 41.8781, lng: -87.6298 },
    title: "Best Deep Dish Pizza in Chicago?",
    options: [{ id: "lch1a", name: "Lou Malnati's",        votes: 712 }, { id: "lch1b", name: "Giordano's",          votes: 634 }, { id: "lch1c", name: "Pequod's Pizza",      votes: 534 }, { id: "lch1d", name: "Gino's East",         votes: 489 }],
  },
  {
    id: "loc-chi-2", category: "Food",
    location: { name: "Chicago, IL", slug: "chicago-il", lat: 41.8781, lng: -87.6298 },
    title: "Best Chicago-Style Hot Dog?",
    options: [{ id: "lch2a", name: "Portillo's",           votes: 623 }, { id: "lch2b", name: "Superdawg Drive-In",  votes: 445 }, { id: "lch2c", name: "Gene & Jude's",       votes: 389 }, { id: "lch2d", name: "Wiener's Circle",     votes: 312 }],
  },

  // ── Los Angeles, CA ───────────────────────────────────────────────────────
  {
    id: "loc-la-1", category: "Food",
    location: { name: "Los Angeles, CA", slug: "los-angeles-ca", lat: 34.0522, lng: -118.2437 },
    title: "Best Tacos al Pastor in LA?",
    options: [{ id: "ll1a", name: "Leo's Taco Truck",      votes: 567 }, { id: "ll1b", name: "Tire Shop Taqueria",   votes: 489 }, { id: "ll1c", name: "Mariscos Jalisco",     votes: 423 }, { id: "ll1d", name: "Tacos Los Poblanos",   votes: 312 }],
  },
  {
    id: "loc-la-2", category: "Travel",
    location: { name: "Los Angeles, CA", slug: "los-angeles-ca", lat: 34.0522, lng: -118.2437 },
    title: "Best Neighborhood in LA?",
    options: [{ id: "ll2a", name: "Silver Lake",           votes: 489 }, { id: "ll2b", name: "Venice Beach",         votes: 534 }, { id: "ll2c", name: "Los Feliz",            votes: 378 }, { id: "ll2d", name: "Highland Park",        votes: 312 }],
  },
];

export const BATTLE_CATEGORIES = ["All", "Sports", "Tech", "Kitchen", "Fashion", "Music", "Food", "Beauty", "Travel", "Home"] as const;
export type BattleCategory = typeof BATTLE_CATEGORIES[number];

export const KNOWN_LOCATIONS: BattleLocation[] = [
  { name: "Boston, MA",          slug: "boston-ma",          lat: 42.3601,  lng: -71.0589  },
  { name: "Cape Cod, MA",        slug: "cape-cod-ma",        lat: 41.6688,  lng: -70.2962  },
  { name: "New York, NY",        slug: "new-york-ny",        lat: 40.7128,  lng: -74.0060  },
  { name: "Austin, TX",          slug: "austin-tx",          lat: 30.2672,  lng: -97.7431  },
  { name: "San Francisco, CA",   slug: "san-francisco-ca",   lat: 37.7749,  lng: -122.4194 },
  { name: "Nashville, TN",       slug: "nashville-tn",       lat: 36.1627,  lng: -86.7816  },
  { name: "New Orleans, LA",     slug: "new-orleans-la",     lat: 29.9511,  lng: -90.0715  },
  { name: "Miami, FL",           slug: "miami-fl",           lat: 25.7617,  lng: -80.1918  },
  { name: "Chicago, IL",         slug: "chicago-il",         lat: 41.8781,  lng: -87.6298  },
  { name: "Los Angeles, CA",     slug: "los-angeles-ca",     lat: 34.0522,  lng: -118.2437 },
];

export function getBattlesForLocation(slug: string): Battle[] {
  return battles.filter((b) => b.location?.slug === slug);
}

export function totalVotes(b: Battle): number {
  return b.options.reduce((s, o) => s + o.votes, 0);
}

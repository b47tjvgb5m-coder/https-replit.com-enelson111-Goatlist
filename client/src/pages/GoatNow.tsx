import { useState, useRef, useCallback, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Navbar } from "@/components/Navbar";
import { BottomNav } from "@/components/BottomNav";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Heart, MessageCircle, Share2, ArrowLeft, Tv, Loader2, Plus, ChevronLeft, ChevronRight, X } from "lucide-react";

const CATEGORIES = [
  { id: "movies",   label: "Movies & TV",   emoji: "🎬", image: "https://images.unsplash.com/photo-1536440136628-849c177e76a1?w=600&h=600&fit=crop", picks: 42, color: "from-red-600/70 to-black/80" },
  { id: "books",    label: "Books",          emoji: "📚", image: "https://images.unsplash.com/photo-1512820790803-83ca734da794?w=600&h=600&fit=crop", picks: 31, color: "from-amber-600/70 to-black/80" },
  { id: "music",    label: "Music",          emoji: "🎵", image: "https://images.unsplash.com/photo-1493225457124-a3eb161ffa5f?w=600&h=600&fit=crop", picks: 58, color: "from-purple-600/70 to-black/80" },
  { id: "podcasts", label: "Podcasts",       emoji: "🎙️", image: "https://images.unsplash.com/photo-1598488035139-bdbb2231ce04?w=600&h=600&fit=crop", picks: 24, color: "from-blue-600/70 to-black/80" },
  { id: "travel",   label: "Travel",         emoji: "✈️", image: "https://images.unsplash.com/photo-1488646953014-85cb44e25828?w=600&h=600&fit=crop", picks: 37, color: "from-teal-600/70 to-black/80" },
  { id: "food",     label: "Food & Dining",  emoji: "🍽️", image: "https://images.unsplash.com/photo-1504674900247-0877df9cc836?w=600&h=600&fit=crop", picks: 63, color: "from-orange-600/70 to-black/80" },
  { id: "gaming",   label: "Gaming",         emoji: "🎮", image: "https://images.unsplash.com/photo-1542751371-adc38448a05e?w=600&h=600&fit=crop", picks: 29, color: "from-green-600/70 to-black/80" },
  { id: "fashion",  label: "Fashion",        emoji: "👗", image: "https://images.unsplash.com/photo-1483985988355-763728e1935b?w=600&h=600&fit=crop", picks: 45, color: "from-pink-600/70 to-black/80" },
  { id: "tech",     label: "Tech",           emoji: "💻", image: "https://images.unsplash.com/photo-1519389950473-47ba0277781c?w=600&h=600&fit=crop", picks: 51, color: "from-cyan-600/70 to-black/80" },
  { id: "fitness",  label: "Fitness",        emoji: "💪", image: "https://images.unsplash.com/photo-1517836357463-d25dfeac3438?w=600&h=600&fit=crop", picks: 33, color: "from-lime-600/70 to-black/80" },
  { id: "sports",   label: "Sports",         emoji: "⚽", image: "https://images.unsplash.com/photo-1461896836934-ffe607ba8211?w=600&h=600&fit=crop", picks: 40, color: "from-yellow-600/70 to-black/80" },
  { id: "finance",  label: "Finance",        emoji: "💰", image: "https://images.unsplash.com/photo-1611974789855-9c2a0a7236a3?w=600&h=600&fit=crop", picks: 22, color: "from-emerald-600/70 to-black/80" },
];

type Post = {
  id: string;
  author: { name: string; handle: string; avatar: string };
  title: string;
  body: string;
  rating: number;
  likes: number;
  comments: number;
  ts: number;
};

const now = Date.now();
const h = (n: number) => now - n * 3600 * 1000;

const ALL_POSTS: Record<string, Post[]> = {
  movies: [
    { id: "m1", ts: h(1),   author: { name: "Jules Passport", handle: "julespassport", avatar: "https://api.dicebear.com/7.x/avataaars/svg?seed=JulesPassport&backgroundColor=ffd5dc" }, title: "Dune: Part Two", body: "Cinematography is unreal. Villeneuve did it again — the sound design alone is worth the IMAX ticket. Best blockbuster of the decade so far.", rating: 5, likes: 84, comments: 12 },
    { id: "m2", ts: h(3),   author: { name: "Cash Clover", handle: "cashclover", avatar: "https://api.dicebear.com/7.x/avataaars/svg?seed=CashClover&backgroundColor=d1f4d0" }, title: "The Brutalist", body: "Three and a half hours and I'd watch it again tomorrow. Adrien Brody's performance is the best I've seen in 20 years.", rating: 5, likes: 61, comments: 9 },
    { id: "m3", ts: h(6),   author: { name: "Dev Diana", handle: "devdiana", avatar: "https://api.dicebear.com/7.x/avataaars/svg?seed=DevDiana&backgroundColor=d1f4d0" }, title: "Severance (S2)", body: "Apple TV dropped a masterpiece and nobody's talking about it enough. The workplace satire hits different if you've ever worked at a corporation.", rating: 5, likes: 129, comments: 27 },
    { id: "m4", ts: h(14),  author: { name: "Coach Mav", handle: "mavfitness", avatar: "https://api.dicebear.com/7.x/avataaars/svg?seed=MavFitness&backgroundColor=b6e3f4" }, title: "The Last of Us (S2)", body: "Naughty Dog's storytelling translated perfectly again. Bella Ramsey is carrying the whole show on her back.", rating: 4, likes: 95, comments: 18 },
    { id: "m5", ts: h(22),  author: { name: "AI Archer", handle: "aiarcher", avatar: "https://api.dicebear.com/7.x/avataaars/svg?seed=AIArcher&backgroundColor=ffdfbf" }, title: "Conclave", body: "A thriller set entirely in the Vatican? Yes. Edward Berger is criminally underrated. Twist at the end had me standing up.", rating: 5, likes: 73, comments: 14 },
    { id: "m6", ts: h(36),  author: { name: "Nico Nomad", handle: "niconws", avatar: "https://api.dicebear.com/7.x/avataaars/svg?seed=NicoNomad&backgroundColor=ffdfbf" }, title: "Shogun (FX)", body: "The most underrated show in years. Hiroyuki Sanada producing AND starring — his dedication is insane. Watch with subtitles, don't dub it.", rating: 5, likes: 142, comments: 31 },
    { id: "m7", ts: h(48),  author: { name: "Maya Runs", handle: "mayaruns", avatar: "https://api.dicebear.com/7.x/avataaars/svg?seed=MayaRuns&backgroundColor=ffd5dc" }, title: "Oppenheimer", body: "Nolan at the top of his game. The practical IMAX effects and the courtroom inversion structure are genius. A film for the history books.", rating: 5, likes: 198, comments: 44 },
    { id: "m8", ts: h(72),  author: { name: "Sam Sprint", handle: "samsprint", avatar: "https://api.dicebear.com/7.x/avataaars/svg?seed=SamSprint&backgroundColor=b6e3f4" }, title: "Poor Things", body: "Yorgos Lanthimos just does what he wants and I'm here for all of it. Emma Stone is otherworldly. Nothing else like it in theaters this year.", rating: 5, likes: 87, comments: 19 },
    { id: "m9", ts: h(96),  author: { name: "Vera Vibe", handle: "veravest", avatar: "https://api.dicebear.com/7.x/avataaars/svg?seed=VeraVibe&backgroundColor=ffd5dc" }, title: "All of Us Strangers", body: "The most quietly devastating film in years. Andrew Haigh just broke my heart with 90 minutes of cinema. Not for the faint of heart.", rating: 5, likes: 112, comments: 23 },
    { id: "m10", ts: h(120), author: { name: "Tony Tokens", handle: "tonytokens", avatar: "https://api.dicebear.com/7.x/avataaars/svg?seed=TonyTokens&backgroundColor=b6e3f4" }, title: "Zone of Interest", body: "Austere, unflinching, and unlike any Holocaust film ever made. Jonathan Glazer's decision to show the mundane is more disturbing than any horror.", rating: 5, likes: 76, comments: 15 },
  ],
  books: [
    { id: "b1", ts: h(2),   author: { name: "Dr. Kai Gains", handle: "drkgains", avatar: "https://api.dicebear.com/7.x/avataaars/svg?seed=DrKGains&backgroundColor=ffd5dc" }, title: "Outlive — Peter Attia", body: "The most important book I've read in a decade. Changed how I think about medicine, longevity, and what 'healthy' actually means. Required reading.", rating: 5, likes: 201, comments: 43 },
    { id: "b2", ts: h(5),   author: { name: "Cash Clover", handle: "cashclover", avatar: "https://api.dicebear.com/7.x/avataaars/svg?seed=CashClover&backgroundColor=d1f4d0" }, title: "The Psychology of Money", body: "Morgan Housel is the Hemingway of finance writing. Short chapters, devastating insights. I re-read chapters 1, 3 and 18 every January.", rating: 5, likes: 178, comments: 38 },
    { id: "b3", ts: h(10),  author: { name: "Jules Passport", handle: "julespassport", avatar: "https://api.dicebear.com/7.x/avataaars/svg?seed=JulesPassport&backgroundColor=ffd5dc" }, title: "Tomorrow, and Tomorrow, and Tomorrow", body: "A love story about two game developers. You don't need to know anything about games. One of the most emotionally complex novels I've ever read.", rating: 5, likes: 89, comments: 17 },
    { id: "b4", ts: h(18),  author: { name: "Dev Diana", handle: "devdiana", avatar: "https://api.dicebear.com/7.x/avataaars/svg?seed=DevDiana&backgroundColor=d1f4d0" }, title: "Same as Ever — Morgan Housel", body: "Better than The Psychology of Money? Possibly. Short essays on the things that never change. Read it once a year.", rating: 5, likes: 112, comments: 22 },
    { id: "b5", ts: h(30),  author: { name: "Parent Pete", handle: "parentpete", avatar: "https://api.dicebear.com/7.x/avataaars/svg?seed=ParentPete&backgroundColor=b6e3f4" }, title: "How to Talk So Kids Will Listen", body: "Every parent owes it to their kids to read this. Transformed how I communicate with my three. Less fighting, more connection.", rating: 5, likes: 94, comments: 20 },
    { id: "b6", ts: h(44),  author: { name: "Coach Mav", handle: "mavfitness", avatar: "https://api.dicebear.com/7.x/avataaars/svg?seed=MavFitness&backgroundColor=b6e3f4" }, title: "Can't Hurt Me — David Goggins", body: "Not a motivational book. A confession. Goggins is blunt about his trauma and transformation in a way that makes every excuse feel embarrassing.", rating: 5, likes: 267, comments: 58 },
    { id: "b7", ts: h(60),  author: { name: "AI Archer", handle: "aiarcher", avatar: "https://api.dicebear.com/7.x/avataaars/svg?seed=AIArcher&backgroundColor=ffdfbf" }, title: "The Almanack of Naval Ravikant", body: "Free PDF, zero fluff, the highest ROI reading of my year. Naval's frameworks on wealth and happiness are more useful than 99% of business books.", rating: 5, likes: 312, comments: 67 },
    { id: "b8", ts: h(84),  author: { name: "Maya Runs", handle: "mayaruns", avatar: "https://api.dicebear.com/7.x/avataaars/svg?seed=MayaRuns&backgroundColor=ffd5dc" }, title: "Demon Copperhead — Barbara Kingsolver", body: "Pulitzer Prize was right. David Copperfield set in Appalachia during the opioid crisis. The most important American novel in years.", rating: 5, likes: 134, comments: 28 },
  ],
  music: [
    { id: "mu1", ts: h(1),   author: { name: "Sam Sprint", handle: "samsprint", avatar: "https://api.dicebear.com/7.x/avataaars/svg?seed=SamSprint&backgroundColor=b6e3f4" }, title: "Brat — Charli XCX", body: "Album of the year conversation is over. The production on Von dutch alone. She's been ahead of the curve for a decade and people are just catching up.", rating: 5, likes: 234, comments: 51 },
    { id: "mu2", ts: h(4),   author: { name: "Maya Runs", handle: "mayaruns", avatar: "https://api.dicebear.com/7.x/avataaars/svg?seed=MayaRuns&backgroundColor=ffd5dc" }, title: "GNX — Kendrick Lamar", body: "The surprise drop format was itself a statement. 'tv off' goes harder than anything on the Drake beef. West Coast victory lap.", rating: 5, likes: 312, comments: 67 },
    { id: "mu3", ts: h(9),   author: { name: "AI Archer", handle: "aiarcher", avatar: "https://api.dicebear.com/7.x/avataaars/svg?seed=AIArcher&backgroundColor=ffdfbf" }, title: "Short n' Sweet — Sabrina Carpenter", body: "Honest pop songwriting is back. Every track is a hit. Espresso changed summer 2024. She earned this moment.", rating: 4, likes: 156, comments: 29 },
    { id: "mu4", ts: h(16),  author: { name: "Vera Vibe", handle: "veravest", avatar: "https://api.dicebear.com/7.x/avataaars/svg?seed=VeraVibe&backgroundColor=ffd5dc" }, title: "Manning Fireworks — MJ Lenderman", body: "Best indie rock album in years. 'Wristwatch' is an instant classic. If you liked early Springsteen mixed with Pavement, this is it.", rating: 5, likes: 67, comments: 11 },
    { id: "mu5", ts: h(28),  author: { name: "Dev Diana", handle: "devdiana", avatar: "https://api.dicebear.com/7.x/avataaars/svg?seed=DevDiana&backgroundColor=d1f4d0" }, title: "Radical Optimism — Dua Lipa", body: "She made the best pure pop album since her second record. Illusion and Houdini are instant classics. Disco-pop done right.", rating: 4, likes: 123, comments: 22 },
    { id: "mu6", ts: h(52),  author: { name: "Jules Passport", handle: "julespassport", avatar: "https://api.dicebear.com/7.x/avataaars/svg?seed=JulesPassport&backgroundColor=ffd5dc" }, title: "Bright Future — Adrianne Lenker", body: "Big Thief's frontwoman made the most intimate, devastating folk record of the year. 'Ruined' is a perfect song. Nearly impossible to not cry.", rating: 5, likes: 45, comments: 8 },
  ],
  podcasts: [
    { id: "p1", ts: h(2),   author: { name: "Dr. Kai Gains", handle: "drkgains", avatar: "https://api.dicebear.com/7.x/avataaars/svg?seed=DrKGains&backgroundColor=ffd5dc" }, title: "Huberman Lab", body: "Every episode is a college course. Ep #188 on sleep is the single best free piece of health content ever made. Non-negotiable listen.", rating: 5, likes: 287, comments: 54 },
    { id: "p2", ts: h(7),   author: { name: "Cash Clover", handle: "cashclover", avatar: "https://api.dicebear.com/7.x/avataaars/svg?seed=CashClover&backgroundColor=d1f4d0" }, title: "Acquired", body: "Six-hour deep dives on NVIDIA, Apple, Berkshire. The hosts have more preparation than most journalists. Required for anyone who invests.", rating: 5, likes: 198, comments: 41 },
    { id: "p3", ts: h(15),  author: { name: "Dev Diana", handle: "devdiana", avatar: "https://api.dicebear.com/7.x/avataaars/svg?seed=DevDiana&backgroundColor=d1f4d0" }, title: "Darknet Diaries", body: "True crime but for hackers. Every episode is a documentary. 'Operation Aurora' ep destroyed my sense of cybersecurity forever.", rating: 5, likes: 143, comments: 26 },
    { id: "p4", ts: h(27),  author: { name: "Jules Passport", handle: "julespassport", avatar: "https://api.dicebear.com/7.x/avataaars/svg?seed=JulesPassport&backgroundColor=ffd5dc" }, title: "My Favorite Murder", body: "True crime comedy that somehow works perfectly. Karen and Georgia have been covering cases for years with total compassion. SSDGM.", rating: 4, likes: 91, comments: 18 },
    { id: "p5", ts: h(40),  author: { name: "Sam Sprint", handle: "samsprint", avatar: "https://api.dicebear.com/7.x/avataaars/svg?seed=SamSprint&backgroundColor=b6e3f4" }, title: "The Diary of a CEO", body: "Steven Bartlett's interviews are long-form and genuinely probing. The episode with MrBeast and the one with Sam Altman are required listening for anyone building something.", rating: 4, likes: 167, comments: 35 },
  ],
  travel: [
    { id: "t1", ts: h(3),   author: { name: "Jules Passport", handle: "julespassport", avatar: "https://api.dicebear.com/7.x/avataaars/svg?seed=JulesPassport&backgroundColor=ffd5dc" }, title: "Kyoto in April", body: "Sakura season is worth every crowd. Stay in Gion, book a ryokan 6 months out, get up at 5am for Fushimi Inari before the tourists. Life-changing.", rating: 5, likes: 312, comments: 63 },
    { id: "t2", ts: h(8),   author: { name: "Nico Nomad", handle: "niconws", avatar: "https://api.dicebear.com/7.x/avataaars/svg?seed=NicoNomad&backgroundColor=ffdfbf" }, title: "Porto, Portugal", body: "Europe's most underrated city. Better food than Lisbon, half the tourists, incredible wine caves, and you can live like royalty on €80/day.", rating: 5, likes: 245, comments: 48 },
    { id: "t3", ts: h(20),  author: { name: "Vera Vibe", handle: "veravest", avatar: "https://api.dicebear.com/7.x/avataaars/svg?seed=VeraVibe&backgroundColor=ffd5dc" }, title: "Tbilisi, Georgia", body: "The most underrated city in the world right now. Ancient churches, incredible wine (oldest winemaking tradition on earth), and the most welcoming people.", rating: 5, likes: 178, comments: 35 },
    { id: "t4", ts: h(38),  author: { name: "Sam Sprint", handle: "samsprint", avatar: "https://api.dicebear.com/7.x/avataaars/svg?seed=SamSprint&backgroundColor=b6e3f4" }, title: "Cycling the Dolomites", body: "Hardest and most beautiful week of my life. Passo dello Stelvio is 48 switchbacks of pain and views that make you cry. Do it once.", rating: 5, likes: 134, comments: 27 },
    { id: "t5", ts: h(56),  author: { name: "Maya Runs", handle: "mayaruns", avatar: "https://api.dicebear.com/7.x/avataaars/svg?seed=MayaRuns&backgroundColor=ffd5dc" }, title: "Tokyo in a Week", body: "7 days is not enough but it's enough to understand why people move there. Shibuya at midnight, Tsukiji at 6am, Yanaka any afternoon. Perfect city.", rating: 5, likes: 289, comments: 61 },
    { id: "t6", ts: h(80),  author: { name: "AI Archer", handle: "aiarcher", avatar: "https://api.dicebear.com/7.x/avataaars/svg?seed=AIArcher&backgroundColor=ffdfbf" }, title: "Medellín, Colombia", body: "The transformation from the 90s to today is one of the most remarkable urban stories in history. Spring climate year-round, incredible food, and genuinely warm people.", rating: 5, likes: 201, comments: 43 },
  ],
  food: [
    { id: "f1", ts: h(1),   author: { name: "Brock BBQ", handle: "brockbbq", avatar: "https://api.dicebear.com/7.x/avataaars/svg?seed=BrockBBQ&backgroundColor=ffdfbf" }, title: "Franklin Barbecue, Austin", body: "Worth the 3-hour line, full stop. Get there at 7am. The brisket is not of this world — 14 hours of smoke at 250°F and it shows.", rating: 5, likes: 423, comments: 89 },
    { id: "f2", ts: h(5),   author: { name: "Jules Passport", handle: "julespassport", avatar: "https://api.dicebear.com/7.x/avataaars/svg?seed=JulesPassport&backgroundColor=ffd5dc" }, title: "Noma (Copenhagen)", body: "The most memorable meal I've ever had. 22 courses, 4 hours, fermentation and foraging taken to a spiritual level. Worth saving up for.", rating: 5, likes: 287, comments: 52 },
    { id: "f3", ts: h(11),  author: { name: "Vera Vibe", handle: "veravest", avatar: "https://api.dicebear.com/7.x/avataaars/svg?seed=VeraVibe&backgroundColor=ffd5dc" }, title: "Sichuan Hot Pot (home recipe)", body: "The key is making your own broth base with doubanjiang, tallow, and dried chilies. Pre-made bases are 20% as good.", rating: 5, likes: 198, comments: 41 },
    { id: "f4", ts: h(19),  author: { name: "Dr. Kai Gains", handle: "drkgains", avatar: "https://api.dicebear.com/7.x/avataaars/svg?seed=DrKGains&backgroundColor=ffd5dc" }, title: "Smash Burgers at home", body: "8oz split into two 4oz balls, cast iron screaming hot, smash immediately, don't touch for 90 seconds. American cheese only. That's the whole recipe.", rating: 5, likes: 356, comments: 74 },
    { id: "f5", ts: h(33),  author: { name: "Nico Nomad", handle: "niconws", avatar: "https://api.dicebear.com/7.x/avataaars/svg?seed=NicoNomad&backgroundColor=ffdfbf" }, title: "Osteria Francescana, Modena", body: "Best meal of my life. Massimo Bottura's 'Oops, I Dropped the Lemon Tart' is not just a dish — it's a story about courage and imperfection.", rating: 5, likes: 178, comments: 36 },
    { id: "f6", ts: h(55),  author: { name: "Sam Sprint", handle: "samsprint", avatar: "https://api.dicebear.com/7.x/avataaars/svg?seed=SamSprint&backgroundColor=b6e3f4" }, title: "Birria Tacos (recipe)", body: "The secret is the consommé. Braise chuck roast with guajillo, ancho, chipotle, cinnamon, cloves, bay leaf for 4 hours. Dip the tortilla before frying. Transformative.", rating: 5, likes: 312, comments: 68 },
  ],
  gaming: [
    { id: "g1", ts: h(2),   author: { name: "AI Archer", handle: "aiarcher", avatar: "https://api.dicebear.com/7.x/avataaars/svg?seed=AIArcher&backgroundColor=ffdfbf" }, title: "Elden Ring — Shadow of the Erdtree", body: "FromSoftware looked at their masterpiece and said 'let's make it bigger'. The DLC is harder than the whole base game. Messmer the Impaler will end you.", rating: 5, likes: 312, comments: 71 },
    { id: "g2", ts: h(6),   author: { name: "Dev Diana", handle: "devdiana", avatar: "https://api.dicebear.com/7.x/avataaars/svg?seed=DevDiana&backgroundColor=d1f4d0" }, title: "Balatro", body: "A card roguelike that shouldn't work this well. 'One more run' at 2am for three weeks straight. Possibly my GOTY of 2024.", rating: 5, likes: 234, comments: 48 },
    { id: "g3", ts: h(16),  author: { name: "Zoe Zero", handle: "zoezero", avatar: "https://api.dicebear.com/7.x/avataaars/svg?seed=ZoeZero&backgroundColor=b6e3f4" }, title: "EA FC 25 (Ultimate Team)", body: "Career mode is addictive, Ultimate Team economy is a money trap. UT tactics 4-3-3 with a false 9 is broken OP right now.", rating: 3, likes: 145, comments: 33 },
    { id: "g4", ts: h(30),  author: { name: "Sam Sprint", handle: "samsprint", avatar: "https://api.dicebear.com/7.x/avataaars/svg?seed=SamSprint&backgroundColor=b6e3f4" }, title: "Hades II (Early Access)", body: "Supergiant took everything great about Hades and said 'what if more?' The new cast of characters and the surface world are incredible additions.", rating: 5, likes: 189, comments: 40 },
    { id: "g5", ts: h(50),  author: { name: "Tony Tokens", handle: "tonytokens", avatar: "https://api.dicebear.com/7.x/avataaars/svg?seed=TonyTokens&backgroundColor=b6e3f4" }, title: "Helldivers 2", body: "The best co-op shooter in years. The live service meta-narrative where player actions affect the galactic map is genuinely brilliant game design.", rating: 5, likes: 267, comments: 57 },
  ],
  fashion: [
    { id: "fa1", ts: h(3),  author: { name: "Vera Vibe", handle: "veravest", avatar: "https://api.dicebear.com/7.x/avataaars/svg?seed=VeraVibe&backgroundColor=ffd5dc" }, title: "Loro Piana — Storm System Jacket", body: "Saved for six months. Worth every penny. Waterproof without looking technical, lightweight enough for travel, lasts a lifetime. The opposite of fast fashion.", rating: 5, likes: 167, comments: 29 },
    { id: "fa2", ts: h(8),  author: { name: "Jules Passport", handle: "julespassport", avatar: "https://api.dicebear.com/7.x/avataaars/svg?seed=JulesPassport&backgroundColor=ffd5dc" }, title: "Uniqlo U AW24 Collection", body: "Lemaire's direction at Uniqlo makes luxury minimalism accessible to everyone. The oversized coats at $99 look like €500. Crime is how good the value is.", rating: 5, likes: 289, comments: 56 },
    { id: "fa3", ts: h(20), author: { name: "Tony Tokens", handle: "tonytokens", avatar: "https://api.dicebear.com/7.x/avataaars/svg?seed=TonyTokens&backgroundColor=b6e3f4" }, title: "On Cloudmonster 2 (Running)", body: "Not just for runners. Most comfortable everyday sneaker I've worn. The cushioning is absurd and it doesn't look athletic like Hokas.", rating: 4, likes: 123, comments: 21 },
    { id: "fa4", ts: h(40), author: { name: "Maya Runs", handle: "mayaruns", avatar: "https://api.dicebear.com/7.x/avataaars/svg?seed=MayaRuns&backgroundColor=ffd5dc" }, title: "Arc'teryx Beta SL Jacket", body: "Best hardshell jacket on the planet for everyday use. Gore-Tex Pro, featherlight, and it folds into its own pocket. Zero compromises.", rating: 5, likes: 201, comments: 43 },
    { id: "fa5", ts: h(65), author: { name: "Nico Nomad", handle: "niconws", avatar: "https://api.dicebear.com/7.x/avataaars/svg?seed=NicoNomad&backgroundColor=ffdfbf" }, title: "Aesop Skin Care Routine", body: "Mandelic Facial Cleanser + Parsley Seed Anti-Oxidant Serum + Camellia Nut Moisturizer. A 3-step routine that actually works and takes 90 seconds.", rating: 5, likes: 145, comments: 31 },
  ],
  tech: [
    { id: "te1", ts: h(1),  author: { name: "Dev Diana", handle: "devdiana", avatar: "https://api.dicebear.com/7.x/avataaars/svg?seed=DevDiana&backgroundColor=d1f4d0" }, title: 'M4 MacBook Pro 14"', body: "Apple Silicon is now so fast that CPU is genuinely not a bottleneck for anything I do. Battery is offensive — 18 hours real-world. Buy this.", rating: 5, likes: 341, comments: 67 },
    { id: "te2", ts: h(5),  author: { name: "AI Archer", handle: "aiarcher", avatar: "https://api.dicebear.com/7.x/avataaars/svg?seed=AIArcher&backgroundColor=ffdfbf" }, title: "Claude Sonnet 3.7", body: "Anthropic quietly shipped the best reasoning model. Extended thinking mode on complex problems is genuinely mind-bending. Use it for code review and long-form analysis.", rating: 5, likes: 278, comments: 59 },
    { id: "te3", ts: h(12), author: { name: "Nico Nomad", handle: "niconws", avatar: "https://api.dicebear.com/7.x/avataaars/svg?seed=NicoNomad&backgroundColor=ffdfbf" }, title: "Starlink Mini", body: "40Mbps+ from a remote island. Weighs 1.1kg. Changed remote work forever. If you travel to places with bad internet, just get this.", rating: 5, likes: 212, comments: 44 },
    { id: "te4", ts: h(25), author: { name: "Dev Diana", handle: "devdiana", avatar: "https://api.dicebear.com/7.x/avataaars/svg?seed=DevDiana&backgroundColor=d1f4d0" }, title: "Obsidian (Note-taking)", body: "Switched from Notion a year ago. Local-first, markdown, bidirectional links. My second brain is finally working. The graph view is addictive.", rating: 5, likes: 189, comments: 37 },
    { id: "te5", ts: h(45), author: { name: "Sam Sprint", handle: "samsprint", avatar: "https://api.dicebear.com/7.x/avataaars/svg?seed=SamSprint&backgroundColor=b6e3f4" }, title: "Arc Browser", body: "The first browser in 20 years that made me rethink how browsers work. Spaces, Easels, and the command bar have changed my workflow permanently.", rating: 5, likes: 156, comments: 32 },
    { id: "te6", ts: h(70), author: { name: "AI Archer", handle: "aiarcher", avatar: "https://api.dicebear.com/7.x/avataaars/svg?seed=AIArcher&backgroundColor=ffdfbf" }, title: "Cursor (AI Code Editor)", body: "VSCode with GPT-4 level code completion baked in. Tab completion for entire functions. Pair programming with an AI that actually understands your codebase.", rating: 5, likes: 298, comments: 63 },
  ],
  fitness: [
    { id: "fi1", ts: h(2),  author: { name: "Coach Mav", handle: "mavfitness", avatar: "https://api.dicebear.com/7.x/avataaars/svg?seed=MavFitness&backgroundColor=b6e3f4" }, title: "5/3/1 Program (Jim Wendler)", body: "Been training 15 years. This is the only program I come back to. Simple, effective, never stalls. Start at 90% of your actual max.", rating: 5, likes: 312, comments: 64 },
    { id: "fi2", ts: h(7),  author: { name: "Maya Runs", handle: "mayaruns", avatar: "https://api.dicebear.com/7.x/avataaars/svg?seed=MayaRuns&backgroundColor=ffd5dc" }, title: "Zone 2 Cardio (Peter Attia method)", body: "3× 45min per week at a pace where you can hold a conversation. Six months later: resting HR dropped 12bpm, VO2max up 8 points. The boring stuff works.", rating: 5, likes: 245, comments: 51 },
    { id: "fi3", ts: h(14), author: { name: "Dr. Kai Gains", handle: "drkgains", avatar: "https://api.dicebear.com/7.x/avataaars/svg?seed=DrKGains&backgroundColor=ffd5dc" }, title: "Sleep — Dr. Matthew Walker", body: "The most underrated performance enhancer is free and you're already doing it. 7-9 hours isn't optional. Read this book and your gym progress will jump 30%.", rating: 5, likes: 389, comments: 81 },
    { id: "fi4", ts: h(28), author: { name: "Sam Sprint", handle: "samsprint", avatar: "https://api.dicebear.com/7.x/avataaars/svg?seed=SamSprint&backgroundColor=b6e3f4" }, title: "Running in Heart Rate Zones", body: "80/20 rule: 80% easy, 20% hard. I added 20 miles/week to my training by slowing down first. My marathon PR dropped by 18 minutes in a year.", rating: 5, likes: 198, comments: 42 },
    { id: "fi5", ts: h(48), author: { name: "AI Archer", handle: "aiarcher", avatar: "https://api.dicebear.com/7.x/avataaars/svg?seed=AIArcher&backgroundColor=ffdfbf" }, title: "Cold Plunge — Huberman Protocol", body: "11 min total per week, split across 3-4 sessions at under 60°F. Dopamine spike is real and lasting. Don't breathe your way through it — be uncomfortable.", rating: 4, likes: 167, comments: 38 },
  ],
  sports: [
    { id: "sp1", ts: h(1),  author: { name: "Zoe Zero", handle: "zoezero", avatar: "https://api.dicebear.com/7.x/avataaars/svg?seed=ZoeZero&backgroundColor=b6e3f4" }, title: "Nikola Jokić — 2024 Finals MVP", body: "There has never been a player like him. Every box score looks like a typo. Three MVPs before 30. The sport is evolving around what he does naturally.", rating: 5, likes: 423, comments: 89 },
    { id: "sp2", ts: h(8),  author: { name: "Tony Tokens", handle: "tonytokens", avatar: "https://api.dicebear.com/7.x/avataaars/svg?seed=TonyTokens&backgroundColor=b6e3f4" }, title: "The Open at Royal Troon", body: "Xander Schauffele is built different. Back nine on Sunday was the best golf I've watched in a decade. Also watch his pre-shot routine — it's perfection.", rating: 5, likes: 198, comments: 38 },
    { id: "sp3", ts: h(20), author: { name: "Sam Sprint", handle: "samsprint", avatar: "https://api.dicebear.com/7.x/avataaars/svg?seed=SamSprint&backgroundColor=b6e3f4" }, title: "2024 Tour de France", body: "Pogacar vs Vingegaard was supposed to be a duel and it became an ambush. The stage up Galibier where Pogi attacked three times in 10km was elite sport.", rating: 5, likes: 167, comments: 32 },
    { id: "sp4", ts: h(36), author: { name: "Coach Mav", handle: "mavfitness", avatar: "https://api.dicebear.com/7.x/avataaars/svg?seed=MavFitness&backgroundColor=b6e3f4" }, title: "Caitlin Clark Effect", body: "The attendance and viewership numbers for women's basketball in 2024 are not a fluke — they're a foundation. Clark is the best thing to happen to the WNBA ever.", rating: 5, likes: 312, comments: 71 },
    { id: "sp5", ts: h(60), author: { name: "Maya Runs", handle: "mayaruns", avatar: "https://api.dicebear.com/7.x/avataaars/svg?seed=MayaRuns&backgroundColor=ffd5dc" }, title: "Paris 2024 Olympics", body: "The opening ceremony on the Seine was surreal. Léon Marchand winning 4 individual golds in the pool was one of the most dominant Olympic performances ever.", rating: 5, likes: 256, comments: 54 },
  ],
  finance: [
    { id: "fn1", ts: h(3),  author: { name: "Cash Clover", handle: "cashclover", avatar: "https://api.dicebear.com/7.x/avataaars/svg?seed=CashClover&backgroundColor=d1f4d0" }, title: "Vanguard VTSAX / VTI", body: "After 12 years of individual stock picking, I moved 80% of my portfolio to index funds. Better returns, zero stress. Jack Bogle was right about everything.", rating: 5, likes: 512, comments: 103 },
    { id: "fn2", ts: h(9),  author: { name: "Dr. Kai Gains", handle: "drkgains", avatar: "https://api.dicebear.com/7.x/avataaars/svg?seed=DrKGains&backgroundColor=ffd5dc" }, title: "HSA — The Triple Tax Advantage", body: "Most people use their HSA wrong. Contribute max, invest it in index funds, pay medical bills out of pocket. In 30 years withdraw for anything tax-free.", rating: 5, likes: 389, comments: 78 },
    { id: "fn3", ts: h(18), author: { name: "AI Archer", handle: "aiarcher", avatar: "https://api.dicebear.com/7.x/avataaars/svg?seed=AIArcher&backgroundColor=ffdfbf" }, title: "NVIDIA (NVDA) — Thesis", body: "The GPU monopoly on AI training is the most durable competitive moat since Microsoft Office in 1995. The software stack (CUDA) is the real moat, not the chips.", rating: 4, likes: 267, comments: 56 },
    { id: "fn4", ts: h(35), author: { name: "Tony Tokens", handle: "tonytokens", avatar: "https://api.dicebear.com/7.x/avataaars/svg?seed=TonyTokens&backgroundColor=b6e3f4" }, title: "I-Bonds (2024 Rate)", body: "Still beating most HYSAs. Buy the $10k annual max in January every year. Not exciting. That's the point — boring wealth building beats exciting speculation.", rating: 4, likes: 234, comments: 49 },
    { id: "fn5", ts: h(58), author: { name: "Sam Sprint", handle: "samsprint", avatar: "https://api.dicebear.com/7.x/avataaars/svg?seed=SamSprint&backgroundColor=b6e3f4" }, title: "Backdoor Roth IRA", body: "Earns too much for Roth IRA direct contributions? Contribute to Traditional (no deduction), immediately convert. Totally legal. Every high-earner should do this.", rating: 5, likes: 345, comments: 73 },
    { id: "fn6", ts: h(90), author: { name: "Cash Clover", handle: "cashclover", avatar: "https://api.dicebear.com/7.x/avataaars/svg?seed=CashClover&backgroundColor=d1f4d0" }, title: "Rule of 72", body: "Divide 72 by your interest rate to get how many years to double your money. At 7% (S&P average) = 10.3 years. At 1% (savings account) = 72 years. Choose wisely.", rating: 5, likes: 456, comments: 97 },
  ],
};

function relativeTime(ts: number): string {
  const diff = Date.now() - ts;
  const mins = Math.floor(diff / 60000);
  if (mins < 60) return `${mins}m ago`;
  const hrs = Math.floor(mins / 60);
  if (hrs < 24) return `${hrs}h ago`;
  return `${Math.floor(hrs / 24)}d ago`;
}

const PAGE_SIZE = 5;

function PostCard({ post, index }: { post: Post; index: number }) {
  const [liked, setLiked] = useState(false);
  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: index * 0.04, duration: 0.25 }}
      className="bg-card border border-border rounded-2xl p-4"
      data-testid={`post-card-${post.id}`}
    >
      <div className="flex items-start gap-3">
        <Avatar className="w-9 h-9 flex-shrink-0 mt-0.5">
          <AvatarImage src={post.author.avatar} />
          <AvatarFallback>{post.author.name[0]}</AvatarFallback>
        </Avatar>
        <div className="flex-1 min-w-0">
          <div className="flex items-start justify-between gap-2 mb-0.5">
            <div className="min-w-0">
              <span className="font-semibold text-sm">{post.author.name}</span>
              <span className="text-xs text-muted-foreground ml-1.5">@{post.author.handle}</span>
            </div>
            <span className="text-[10px] text-muted-foreground flex-shrink-0">{relativeTime(post.ts)}</span>
          </div>
          <div className="flex items-center gap-1 mb-1.5">
            {Array.from({ length: 5 }).map((_, i) => (
              <span key={i} className={`text-xs leading-none ${i < post.rating ? "text-amber-400" : "text-muted-foreground/25"}`}>★</span>
            ))}
          </div>
          <p className="font-heading font-bold text-sm mb-1.5 leading-snug">{post.title}</p>
          <p className="text-sm text-muted-foreground leading-relaxed">{post.body}</p>
          <div className="flex items-center gap-4 mt-3 pt-3 border-t border-border/50">
            <button
              onClick={() => setLiked(v => !v)}
              className={`flex items-center gap-1.5 text-xs transition-colors ${liked ? "text-red-500" : "text-muted-foreground hover:text-red-400"}`}
              data-testid={`like-${post.id}`}
            >
              <Heart className={`w-3.5 h-3.5 ${liked ? "fill-red-500" : ""}`} />
              {post.likes + (liked ? 1 : 0)}
            </button>
            <button className="flex items-center gap-1.5 text-xs text-muted-foreground hover:text-foreground transition-colors">
              <MessageCircle className="w-3.5 h-3.5" />
              {post.comments}
            </button>
            <button className="flex items-center gap-1.5 text-xs text-muted-foreground hover:text-foreground transition-colors ml-auto">
              <Share2 className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>
      </div>
    </motion.div>
  );
}

function CategoryFeed({ category, onBack }: { category: typeof CATEGORIES[0]; onBack: () => void }) {
  const allPosts = (ALL_POSTS[category.id] || []).slice().sort((a, b) => b.ts - a.ts);
  const [page, setPage] = useState(1);
  const [loading, setLoading] = useState(false);
  const loaderRef = useRef<HTMLDivElement>(null);

  const visiblePosts = allPosts.slice(0, page * PAGE_SIZE);
  const hasMore = visiblePosts.length < allPosts.length;

  const loadMore = useCallback(() => {
    if (loading || !hasMore) return;
    setLoading(true);
    setTimeout(() => {
      setPage(p => p + 1);
      setLoading(false);
    }, 500);
  }, [loading, hasMore]);

  useEffect(() => {
    const el = loaderRef.current;
    if (!el) return;
    const obs = new IntersectionObserver(([entry]) => { if (entry.isIntersecting) loadMore(); }, { threshold: 0.1 });
    obs.observe(el);
    return () => obs.disconnect();
  }, [loadMore]);

  return (
    <motion.div
      key="feed"
      initial={{ opacity: 0, x: 30 }}
      animate={{ opacity: 1, x: 0 }}
      exit={{ opacity: 0, x: 30 }}
      transition={{ duration: 0.22, ease: "easeOut" }}
      className="max-w-2xl mx-auto px-4 py-4"
    >
      {/* Feed header */}
      <div className="flex items-center gap-3 mb-5">
        <button
          onClick={onBack}
          className="w-9 h-9 rounded-xl bg-secondary flex items-center justify-center hover:bg-secondary/80 transition-colors flex-shrink-0"
          data-testid="goatnow-back"
        >
          <ArrowLeft className="w-4 h-4" />
        </button>
        <div className="relative w-10 h-10 rounded-xl overflow-hidden flex-shrink-0">
          <img src={category.image} alt={category.label} className="w-full h-full object-cover" />
          <div className={`absolute inset-0 bg-gradient-to-br ${category.color} opacity-80`} />
          <span className="absolute inset-0 flex items-center justify-center text-base">{category.emoji}</span>
        </div>
        <div className="min-w-0">
          <h2 className="font-heading font-bold text-lg leading-tight">{category.label}</h2>
          <p className="text-xs text-muted-foreground">{allPosts.length} Tribe picks · newest first</p>
        </div>
        <Badge variant="secondary" className="ml-auto flex-shrink-0 text-xs">REKO Feed</Badge>
      </div>

      {/* Posts */}
      <div className="space-y-3">
        {visiblePosts.map((post, i) => (
          <PostCard key={post.id} post={post} index={i} />
        ))}
      </div>

      {/* Infinite scroll sentinel */}
      <div ref={loaderRef} className="py-6 flex items-center justify-center">
        {loading && <Loader2 className="w-5 h-5 animate-spin text-muted-foreground" />}
        {!hasMore && visiblePosts.length > 0 && (
          <p className="text-xs text-muted-foreground">All caught up in {category.label} ✓</p>
        )}
      </div>
    </motion.div>
  );
}

// ─── Types & helpers ────────────────────────────────────────────────────────
type Category = {
  id: string; label: string; emoji: string;
  image: string; picks: number; color: string; custom?: boolean;
};

const CUSTOM_STORAGE_KEY = "goatnow_custom_categories";
const PAGE_LIMIT = 12;

const EMOJI_OPTIONS = [
  "🎨","🏠","🌿","💊","🧠","🐾","🎭","🚀","🎓","🌊",
  "🎪","🍺","☕","🌙","🎸","🏖️","🧪","🤝","💎","🎤",
  "🌺","🐉","🛸","🦁","🌮","🎻","🏔️","🦋","🎡","🔬",
];

const GRADIENT_POOL = [
  "from-rose-600/70 to-black/80",
  "from-violet-600/70 to-black/80",
  "from-indigo-600/70 to-black/80",
  "from-sky-600/70 to-black/80",
  "from-emerald-600/70 to-black/80",
  "from-amber-600/70 to-black/80",
  "from-fuchsia-600/70 to-black/80",
  "from-slate-600/70 to-black/80",
];

function loadCustom(): Category[] {
  try { return JSON.parse(localStorage.getItem(CUSTOM_STORAGE_KEY) || "[]"); }
  catch { return []; }
}
function saveCustom(cats: Category[]) {
  localStorage.setItem(CUSTOM_STORAGE_KEY, JSON.stringify(cats));
}

// ─── Add-Category Sheet ──────────────────────────────────────────────────────
function AddCategorySheet({ onClose, onAdd }: { onClose: () => void; onAdd: (cat: Category) => void }) {
  const [name, setName] = useState("");
  const [emoji, setEmoji] = useState("🎨");

  function handleAdd() {
    const trimmed = name.trim();
    if (!trimmed) return;
    const id = `custom_${Date.now()}`;
    const color = GRADIENT_POOL[Math.floor(Math.random() * GRADIENT_POOL.length)];
    const image = `https://picsum.photos/seed/${encodeURIComponent(trimmed)}/600/600`;
    onAdd({ id, label: trimmed, emoji, image, picks: 0, color, custom: true });
    onClose();
  }

  return (
    <>
      {/* Backdrop */}
      <motion.div
        key="sheet-backdrop"
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        className="fixed inset-0 z-40 bg-black/50 backdrop-blur-sm"
        onClick={onClose}
      />
      {/* Sheet */}
      <motion.div
        key="sheet-panel"
        initial={{ y: "100%" }}
        animate={{ y: 0 }}
        exit={{ y: "100%" }}
        transition={{ type: "spring", stiffness: 380, damping: 38 }}
        className="fixed bottom-0 left-0 right-0 z-50 bg-background rounded-t-2xl border-t border-border shadow-2xl max-w-sm mx-auto pb-safe"
      >
        {/* Handle */}
        <div className="flex justify-center pt-3 pb-1">
          <div className="w-10 h-1 rounded-full bg-border" />
        </div>

        <div className="px-5 pt-2 pb-8">
          {/* Title row */}
          <div className="flex items-center justify-between mb-5">
            <h3 className="font-heading font-bold text-lg">Add Category</h3>
            <button onClick={onClose} className="w-7 h-7 rounded-full bg-secondary flex items-center justify-center">
              <X className="w-3.5 h-3.5" />
            </button>
          </div>

          {/* Name input */}
          <label className="block text-xs font-semibold text-muted-foreground uppercase tracking-wide mb-1.5">
            Category Name
          </label>
          <input
            autoFocus
            value={name}
            onChange={e => setName(e.target.value)}
            onKeyDown={e => e.key === "Enter" && handleAdd()}
            placeholder="e.g. Anime, Cooking, Crypto…"
            maxLength={32}
            className="w-full px-3 py-2.5 rounded-xl border border-border bg-secondary/40 text-sm focus:outline-none focus:ring-2 focus:ring-primary mb-4"
            data-testid="input-category-name"
          />

          {/* Emoji picker */}
          <label className="block text-xs font-semibold text-muted-foreground uppercase tracking-wide mb-2">
            Pick an Emoji
          </label>
          <div className="grid grid-cols-10 gap-1 mb-5">
            {EMOJI_OPTIONS.map(e => (
              <button
                key={e}
                onClick={() => setEmoji(e)}
                className={`text-lg h-8 w-8 rounded-lg flex items-center justify-center transition-all ${
                  emoji === e ? "bg-primary/20 ring-2 ring-primary scale-110" : "hover:bg-secondary"
                }`}
                data-testid={`emoji-option-${e}`}
              >
                {e}
              </button>
            ))}
          </div>

          {/* Preview */}
          <div className="flex items-center gap-3 mb-5 p-3 bg-secondary/40 rounded-xl border border-border">
            <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-purple-500 to-blue-600 flex items-center justify-center text-2xl flex-shrink-0">
              {emoji}
            </div>
            <div>
              <p className="font-semibold text-sm">{name || "Category name"}</p>
              <p className="text-xs text-muted-foreground">0 picks · just added</p>
            </div>
          </div>

          <Button
            onClick={handleAdd}
            disabled={!name.trim()}
            className="w-full h-11 font-bold"
            data-testid="button-add-category"
          >
            <Plus className="w-4 h-4 mr-2" /> Add to GoatNow
          </Button>
        </div>
      </motion.div>
    </>
  );
}

// ─── Main GoatNowContent ─────────────────────────────────────────────────────
export function GoatNowContent() {
  const [selected, setSelected] = useState<string | null>(null);
  const [customCats, setCustomCats] = useState<Category[]>(loadCustom);
  const [page, setPage] = useState(0);
  const [showAddSheet, setShowAddSheet] = useState(false);

  const allCategories: Category[] = [...CATEGORIES, ...customCats];
  const totalPages = Math.ceil(allCategories.length / PAGE_LIMIT);
  const pageCategories = allCategories.slice(page * PAGE_LIMIT, (page + 1) * PAGE_LIMIT);

  const category = allCategories.find(c => c.id === selected) ?? null;

  function handleAddCategory(cat: Category) {
    const updated = [...customCats, cat];
    setCustomCats(updated);
    saveCustom(updated);
    // flip to the page the new category lands on
    const newTotal = allCategories.length + 1;
    const newPage = Math.ceil(newTotal / PAGE_LIMIT) - 1;
    setPage(newPage);
  }

  function handleDeleteCustom(id: string) {
    const updated = customCats.filter(c => c.id !== id);
    setCustomCats(updated);
    saveCustom(updated);
    const newTotal = [...CATEGORIES, ...updated].length;
    const maxPage = Math.max(0, Math.ceil(newTotal / PAGE_LIMIT) - 1);
    if (page > maxPage) setPage(maxPage);
  }

  return (
    <>
      <AnimatePresence mode="wait">
        {category ? (
          <CategoryFeed key="feed" category={category} onBack={() => setSelected(null)} />
        ) : (
          <motion.div
            key={`grid-page-${page}`}
            initial={{ opacity: 0, x: 30 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: -30 }}
            transition={{ duration: 0.22, ease: "easeOut" }}
            className="px-4 py-5 max-w-md mx-auto"
          >
            {/* Header */}
            <div className="mb-3 px-1">
              <div className="flex items-center gap-2 mb-1">
                <div className="w-10 h-10 rounded-xl bg-purple-500/10 flex items-center justify-center flex-shrink-0">
                  <Tv className="w-5 h-5 text-purple-500" />
                </div>
                <h2 className="font-heading font-bold text-xl leading-tight flex-1">GoatNow</h2>
                {totalPages > 1 && (
                  <span className="text-xs text-muted-foreground font-mono flex-shrink-0">
                    {page + 1} / {totalPages}
                  </span>
                )}
              </div>
              <p className="text-sm text-muted-foreground italic leading-snug mt-1">
                Need a show? New pod? Beach read?{" "}
                <span className="not-italic font-medium text-foreground/70">Find the latest Rekos from your Tribe here.</span>
              </p>
            </div>

            {/* 3×4 grid */}
            <div className="grid grid-cols-3 gap-2">
              {pageCategories.map((cat, i) => (
                <motion.div
                  key={cat.id}
                  initial={{ opacity: 0, scale: 0.9 }}
                  animate={{ opacity: 1, scale: 1 }}
                  transition={{ delay: i * 0.03, duration: 0.18 }}
                  className="relative group"
                >
                  <button
                    onClick={() => setSelected(cat.id)}
                    className="relative w-full aspect-square rounded-2xl overflow-hidden focus:outline-none focus-visible:ring-2 focus-visible:ring-primary active:scale-95 transition-transform"
                    data-testid={`goatnow-category-${cat.id}`}
                  >
                    <img
                      src={cat.image}
                      alt={cat.label}
                      className="absolute inset-0 w-full h-full object-cover"
                      loading="lazy"
                    />
                    <div className={`absolute inset-0 bg-gradient-to-t ${cat.color}`} />
                    <div className="absolute inset-0 flex flex-col items-center justify-end pb-3.5 px-1 text-white">
                      <span className="text-2xl mb-1 drop-shadow">{cat.emoji}</span>
                      <span className="font-heading font-bold text-[13px] leading-tight text-center drop-shadow">{cat.label}</span>
                      <span className="text-[10px] text-white/70 mt-0.5">{cat.picks} picks</span>
                    </div>
                  </button>
                  {/* Delete button for custom categories */}
                  {cat.custom && (
                    <button
                      onClick={() => handleDeleteCustom(cat.id)}
                      className="absolute top-1.5 right-1.5 w-5 h-5 rounded-full bg-black/60 text-white flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity z-10"
                      data-testid={`delete-category-${cat.id}`}
                    >
                      <X className="w-2.5 h-2.5" />
                    </button>
                  )}
                </motion.div>
              ))}
            </div>

            {/* Pagination + Add Category */}
            <div className="mt-4 flex items-center justify-between gap-3">
              {/* Prev arrow */}
              <button
                onClick={() => setPage(p => p - 1)}
                disabled={page === 0}
                className="w-8 h-8 rounded-xl border border-border flex items-center justify-center disabled:opacity-30 hover:bg-secondary transition-colors flex-shrink-0"
                data-testid="goatnow-prev-page"
              >
                <ChevronLeft className="w-4 h-4" />
              </button>

              {/* Page dots */}
              {totalPages > 1 ? (
                <div className="flex items-center gap-1.5">
                  {Array.from({ length: totalPages }).map((_, i) => (
                    <button
                      key={i}
                      onClick={() => setPage(i)}
                      className={`rounded-full transition-all ${
                        i === page
                          ? "w-4 h-2 bg-purple-500"
                          : "w-2 h-2 bg-border hover:bg-muted-foreground/40"
                      }`}
                      data-testid={`goatnow-page-dot-${i}`}
                    />
                  ))}
                </div>
              ) : (
                <div className="flex-1" />
              )}

              {/* Next / Add */}
              {page < totalPages - 1 ? (
                <button
                  onClick={() => setPage(p => p + 1)}
                  className="w-8 h-8 rounded-xl border border-border flex items-center justify-center hover:bg-secondary transition-colors flex-shrink-0"
                  data-testid="goatnow-next-page"
                >
                  <ChevronRight className="w-4 h-4" />
                </button>
              ) : (
                <div className="flex-shrink-0 w-8" />
              )}
            </div>

            {/* Add Category button */}
            <button
              onClick={() => setShowAddSheet(true)}
              className="mt-3 w-full flex items-center justify-center gap-2 py-3 rounded-xl border-2 border-dashed border-border hover:border-purple-500/50 hover:bg-purple-500/5 text-muted-foreground hover:text-purple-500 transition-all text-sm font-medium"
              data-testid="button-open-add-category"
            >
              <Plus className="w-4 h-4" />
              Add Category
            </button>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Add Category Sheet */}
      <AnimatePresence>
        {showAddSheet && (
          <AddCategorySheet
            onClose={() => setShowAddSheet(false)}
            onAdd={handleAddCategory}
          />
        )}
      </AnimatePresence>
    </>
  );
}

export default function GoatNowPage() {
  return (
    <div className="min-h-screen bg-background pb-20 md:pb-0">
      <Navbar />
      <main>
        <GoatNowContent />
      </main>
      <BottomNav />
    </div>
  );
}

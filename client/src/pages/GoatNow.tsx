import { useState, useRef, useCallback } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Navbar } from "@/components/Navbar";
import { BottomNav } from "@/components/BottomNav";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Heart, MessageCircle, Share2, ChevronDown, ChevronUp, Sparkles, Users } from "lucide-react";
import { currentUser } from "@/lib/mockData";

const CATEGORIES = [
  {
    id: "movies",
    label: "Movies & TV",
    emoji: "🎬",
    image: "https://images.unsplash.com/photo-1536440136628-849c177e76a1?w=600&h=400&fit=crop",
    picks: 42,
    color: "from-red-500/80 to-black/60",
  },
  {
    id: "books",
    label: "Books",
    emoji: "📚",
    image: "https://images.unsplash.com/photo-1512820790803-83ca734da794?w=600&h=400&fit=crop",
    picks: 31,
    color: "from-amber-500/80 to-black/60",
  },
  {
    id: "music",
    label: "Music",
    emoji: "🎵",
    image: "https://images.unsplash.com/photo-1493225457124-a3eb161ffa5f?w=600&h=400&fit=crop",
    picks: 58,
    color: "from-purple-500/80 to-black/60",
  },
  {
    id: "podcasts",
    label: "Podcasts",
    emoji: "🎙️",
    image: "https://images.unsplash.com/photo-1598488035139-bdbb2231ce04?w=600&h=400&fit=crop",
    picks: 24,
    color: "from-blue-500/80 to-black/60",
  },
  {
    id: "travel",
    label: "Travel",
    emoji: "✈️",
    image: "https://images.unsplash.com/photo-1488646953014-85cb44e25828?w=600&h=400&fit=crop",
    picks: 37,
    color: "from-teal-500/80 to-black/60",
  },
  {
    id: "food",
    label: "Food & Dining",
    emoji: "🍽️",
    image: "https://images.unsplash.com/photo-1504674900247-0877df9cc836?w=600&h=400&fit=crop",
    picks: 63,
    color: "from-orange-500/80 to-black/60",
  },
  {
    id: "gaming",
    label: "Gaming",
    emoji: "🎮",
    image: "https://images.unsplash.com/photo-1542751371-adc38448a05e?w=600&h=400&fit=crop",
    picks: 29,
    color: "from-green-500/80 to-black/60",
  },
  {
    id: "fashion",
    label: "Fashion",
    emoji: "👗",
    image: "https://images.unsplash.com/photo-1483985988355-763728e1935b?w=600&h=400&fit=crop",
    picks: 45,
    color: "from-pink-500/80 to-black/60",
  },
  {
    id: "tech",
    label: "Tech",
    emoji: "💻",
    image: "https://images.unsplash.com/photo-1519389950473-47ba0277781c?w=600&h=400&fit=crop",
    picks: 51,
    color: "from-cyan-500/80 to-black/60",
  },
  {
    id: "fitness",
    label: "Fitness",
    emoji: "💪",
    image: "https://images.unsplash.com/photo-1517836357463-d25dfeac3438?w=600&h=400&fit=crop",
    picks: 33,
    color: "from-lime-500/80 to-black/60",
  },
  {
    id: "sports",
    label: "Sports",
    emoji: "⚽",
    image: "https://images.unsplash.com/photo-1461896836934-ffe607ba8211?w=600&h=400&fit=crop",
    picks: 40,
    color: "from-yellow-500/80 to-black/60",
  },
  {
    id: "finance",
    label: "Finance",
    emoji: "💰",
    image: "https://images.unsplash.com/photo-1611974789855-9c2a0a7236a3?w=600&h=400&fit=crop",
    picks: 22,
    color: "from-emerald-500/80 to-black/60",
  },
];

const TRIBE_POSTS: Record<string, Array<{
  id: string; author: { name: string; handle: string; avatar: string };
  title: string; body: string; rating: number; likes: number; comments: number;
}>> = {
  movies: [
    { id: "m1", author: { name: "Jules Passport", handle: "julespassport", avatar: "https://api.dicebear.com/7.x/avataaars/svg?seed=JulesPassport&backgroundColor=ffd5dc" }, title: "Dune: Part Two", body: "Cinematography is unreal. Villeneuve did it again — the sound design alone is worth the IMAX ticket. Best blockbuster of the decade so far.", rating: 5, likes: 84, comments: 12 },
    { id: "m2", author: { name: "Cash Clover", handle: "cashclover", avatar: "https://api.dicebear.com/7.x/avataaars/svg?seed=CashClover&backgroundColor=d1f4d0" }, title: "The Brutalist", body: "Three and a half hours and I'd watch it again tomorrow. Adrien Brody's performance is the best I've seen in 20 years.", rating: 5, likes: 61, comments: 9 },
    { id: "m3", author: { name: "Dev Diana", handle: "devdiana", avatar: "https://api.dicebear.com/7.x/avataaars/svg?seed=DevDiana&backgroundColor=d1f4d0" }, title: "Severance (S2)", body: "Apple TV dropped a masterpiece and nobody's talking about it enough. The workplace satire hits different if you've ever worked at a corporation.", rating: 5, likes: 129, comments: 27 },
    { id: "m4", author: { name: "Coach Mav", handle: "mavfitness", avatar: "https://api.dicebear.com/7.x/avataaars/svg?seed=MavFitness&backgroundColor=b6e3f4" }, title: "The Last of Us (S2)", body: "Naughty Dog's storytelling translated perfectly again. Bella Ramsey is carrying the whole show on her back.", rating: 4, likes: 95, comments: 18 },
    { id: "m5", author: { name: "AI Archer", handle: "aiarcher", avatar: "https://api.dicebear.com/7.x/avataaars/svg?seed=AIArcher&backgroundColor=ffdfbf" }, title: "Conclave", body: "A thriller set entirely in the Vatican? Yes. Edward Berger is criminally underrated. Twist at the end had me standing up.", rating: 5, likes: 73, comments: 14 },
    { id: "m6", author: { name: "Nico Nomad", handle: "niconws", avatar: "https://api.dicebear.com/7.x/avataaars/svg?seed=NicoNomad&backgroundColor=ffdfbf" }, title: "Shogun (FX)", body: "The most underrated show in years. Hiroyuki Sanada producing AND starring — his dedication is insane. Watch with subtitles, don't dub it.", rating: 5, likes: 142, comments: 31 },
  ],
  books: [
    { id: "b1", author: { name: "Dr. Kai Gains", handle: "drkgains", avatar: "https://api.dicebear.com/7.x/avataaars/svg?seed=DrKGains&backgroundColor=ffd5dc" }, title: "Outlive — Peter Attia", body: "The most important book I've read in a decade. Changed how I think about medicine, longevity, and what 'healthy' actually means. Required reading.", rating: 5, likes: 201, comments: 43 },
    { id: "b2", author: { name: "Cash Clover", handle: "cashclover", avatar: "https://api.dicebear.com/7.x/avataaars/svg?seed=CashClover&backgroundColor=d1f4d0" }, title: "The Psychology of Money", body: "Morgan Housel is the Hemingway of finance writing. Short chapters, devastating insights. I re-read chapters 1, 3 and 18 every January.", rating: 5, likes: 178, comments: 38 },
    { id: "b3", author: { name: "Jules Passport", handle: "julespassport", avatar: "https://api.dicebear.com/7.x/avataaars/svg?seed=JulesPassport&backgroundColor=ffd5dc" }, title: "Tomorrow, and Tomorrow, and Tomorrow", body: "A love story about two game developers. You don't need to know anything about games. One of the most emotionally complex novels I've ever read.", rating: 5, likes: 89, comments: 17 },
    { id: "b4", author: { name: "Dev Diana", handle: "devdiana", avatar: "https://api.dicebear.com/7.x/avataaars/svg?seed=DevDiana&backgroundColor=d1f4d0" }, title: "Same as Ever — Morgan Housel", body: "Better than The Psychology of Money? Possibly. Short essays on the things that never change. Read it once a year.", rating: 5, likes: 112, comments: 22 },
    { id: "b5", author: { name: "Parent Pete", handle: "parentpete", avatar: "https://api.dicebear.com/7.x/avataaars/svg?seed=ParentPete&backgroundColor=b6e3f4" }, title: "How to Talk So Kids Will Listen", body: "Every parent owes it to their kids to read this. Transformed how I communicate with my three. Less fighting, more connection.", rating: 5, likes: 94, comments: 20 },
  ],
  music: [
    { id: "mu1", author: { name: "Sam Sprint", handle: "samsprint", avatar: "https://api.dicebear.com/7.x/avataaars/svg?seed=SamSprint&backgroundColor=b6e3f4" }, title: "Brat — Charli XCX", body: "Album of the year conversation is over. The production on Von dutch alone. She's been ahead of the curve for a decade and people are just catching up.", rating: 5, likes: 234, comments: 51 },
    { id: "mu2", author: { name: "Maya Runs", handle: "mayaruns", avatar: "https://api.dicebear.com/7.x/avataaars/svg?seed=MayaRuns&backgroundColor=ffd5dc" }, title: "GNX — Kendrick Lamar", body: "The surprise drop format was itself a statement. 'tv off' goes harder than anything on the Drake beef. West Coast victory lap.", rating: 5, likes: 312, comments: 67 },
    { id: "mu3", author: { name: "AI Archer", handle: "aiarcher", avatar: "https://api.dicebear.com/7.x/avataaars/svg?seed=AIArcher&backgroundColor=ffdfbf" }, title: "Short n' Sweet — Sabrina Carpenter", body: "Honest pop songwriting is back. Every track is a hit. Espresso changed summer 2024. She earned this moment.", rating: 4, likes: 156, comments: 29 },
    { id: "mu4", author: { name: "Vera Vibe", handle: "veravest", avatar: "https://api.dicebear.com/7.x/avataaars/svg?seed=VeraVibe&backgroundColor=ffd5dc" }, title: "Manning Fireworks — MJ Lenderman", body: "Best indie rock album in years. 'Wristwatch' is an instant classic. If you liked early Springsteen mixed with Pavement, this is it.", rating: 5, likes: 67, comments: 11 },
  ],
  podcasts: [
    { id: "p1", author: { name: "Dr. Kai Gains", handle: "drkgains", avatar: "https://api.dicebear.com/7.x/avataaars/svg?seed=DrKGains&backgroundColor=ffd5dc" }, title: "Huberman Lab", body: "Every episode is a college course. Ep #188 on sleep is the single best free piece of health content ever made. Non-negotiable listen.", rating: 5, likes: 287, comments: 54 },
    { id: "p2", author: { name: "Cash Clover", handle: "cashclover", avatar: "https://api.dicebear.com/7.x/avataaars/svg?seed=CashClover&backgroundColor=d1f4d0" }, title: "Acquired", body: "Six-hour deep dives on NVIDIA, Apple, Berkshire. The hosts have more preparation than most journalists. Required for anyone who invests.", rating: 5, likes: 198, comments: 41 },
    { id: "p3", author: { name: "Dev Diana", handle: "devdiana", avatar: "https://api.dicebear.com/7.x/avataaars/svg?seed=DevDiana&backgroundColor=d1f4d0" }, title: "Darknet Diaries", body: "True crime but for hackers. Every episode is a documentary. 'Operation Aurora' ep destroyed my sense of cybersecurity forever.", rating: 5, likes: 143, comments: 26 },
    { id: "p4", author: { name: "Jules Passport", handle: "julespassport", avatar: "https://api.dicebear.com/7.x/avataaars/svg?seed=JulesPassport&backgroundColor=ffd5dc" }, title: "My Favorite Murder", body: "True crime comedy that somehow works perfectly. Karen and Georgia have been covering cases for years with total compassion. SSDGM.", rating: 4, likes: 91, comments: 18 },
  ],
  travel: [
    { id: "t1", author: { name: "Jules Passport", handle: "julespassport", avatar: "https://api.dicebear.com/7.x/avataaars/svg?seed=JulesPassport&backgroundColor=ffd5dc" }, title: "Kyoto in April", body: "Sakura season is worth every crowd. Stay in Gion, book a ryokan 6 months out, get up at 5am for Fushimi Inari before the tourists. Life-changing.", rating: 5, likes: 312, comments: 63 },
    { id: "t2", author: { name: "Nico Nomad", handle: "niconws", avatar: "https://api.dicebear.com/7.x/avataaars/svg?seed=NicoNomad&backgroundColor=ffdfbf" }, title: "Porto, Portugal", body: "Europe's most underrated city. Better food than Lisbon, half the tourists, incredible wine caves, and you can live like royalty on €80/day.", rating: 5, likes: 245, comments: 48 },
    { id: "t3", author: { name: "Vera Vibe", handle: "veravest", avatar: "https://api.dicebear.com/7.x/avataaars/svg?seed=VeraVibe&backgroundColor=ffd5dc" }, title: "Tbilisi, Georgia", body: "The most underrated city in the world right now. Ancient churches, incredible wine (oldest winemaking tradition on earth), and the most welcoming people.", rating: 5, likes: 178, comments: 35 },
    { id: "t4", author: { name: "Sam Sprint", handle: "samsprint", avatar: "https://api.dicebear.com/7.x/avataaars/svg?seed=SamSprint&backgroundColor=b6e3f4" }, title: "Cycling the Dolomites", body: "Hardest and most beautiful week of my life. Passo dello Stelvio is 48 switchbacks of pain and views that make you cry. Do it once.", rating: 5, likes: 134, comments: 27 },
  ],
  food: [
    { id: "f1", author: { name: "Brock BBQ", handle: "brockbbq", avatar: "https://api.dicebear.com/7.x/avataaars/svg?seed=BrockBBQ&backgroundColor=ffdfbf" }, title: "Franklin Barbecue, Austin", body: "Worth the 3-hour line, full stop. Get there at 7am. The brisket is not of this world — 14 hours of smoke at 250°F and it shows.", rating: 5, likes: 423, comments: 89 },
    { id: "f2", author: { name: "Jules Passport", handle: "julespassport", avatar: "https://api.dicebear.com/7.x/avataaars/svg?seed=JulesPassport&backgroundColor=ffd5dc" }, title: "Noma (Copenhagen)", body: "The most memorable meal I've ever had. 22 courses, 4 hours, fermentation and foraging taken to a spiritual level. Worth saving up for.", rating: 5, likes: 287, comments: 52 },
    { id: "f3", author: { name: "Vera Vibe", handle: "veravest", avatar: "https://api.dicebear.com/7.x/avataaars/svg?seed=VeraVibe&backgroundColor=ffd5dc" }, title: "Sichuan Hot Pot (home recipe)", body: "The key is making your own broth base with doubanjiang, tallow, and dried chilies. Pre-made bases are 20% as good. Share the recipe in comments.", rating: 5, likes: 198, comments: 41 },
    { id: "f4", author: { name: "Dr. Kai Gains", handle: "drkgains", avatar: "https://api.dicebear.com/7.x/avataaars/svg?seed=DrKGains&backgroundColor=ffd5dc" }, title: "Smash Burgers at home", body: "8oz split into two 4oz balls, cast iron screaming hot, smash immediately, don't touch for 90 seconds. American cheese only. That's the whole recipe.", rating: 5, likes: 356, comments: 74 },
  ],
  gaming: [
    { id: "g1", author: { name: "AI Archer", handle: "aiarcher", avatar: "https://api.dicebear.com/7.x/avataaars/svg?seed=AIArcher&backgroundColor=ffdfbf" }, title: "Elden Ring — Shadow of the Erdtree", body: "FromSoftware looked at their masterpiece and said 'let's make it bigger'. The DLC is harder than the whole base game. Messmer the Impaler will end you.", rating: 5, likes: 312, comments: 71 },
    { id: "g2", author: { name: "Dev Diana", handle: "devdiana", avatar: "https://api.dicebear.com/7.x/avataaars/svg?seed=DevDiana&backgroundColor=d1f4d0" }, title: "Balatro", body: "A card roguelike that shouldn't work this well. 'One more run' at 2am for three weeks straight. Possibly my GOTY of 2024.", rating: 5, likes: 234, comments: 48 },
    { id: "g3", author: { name: "Zoe Zero", handle: "zoezero", avatar: "https://api.dicebear.com/7.x/avataaars/svg?seed=ZoeZero&backgroundColor=b6e3f4" }, title: "EA FC 25 (Ultimate Team)", body: "Career mode is addictive, Ultimate Team economy is a money trap. UT tactics 4-3-3 with a false 9 is broken OP right now.", rating: 3, likes: 145, comments: 33 },
  ],
  fashion: [
    { id: "fa1", author: { name: "Vera Vibe", handle: "veravest", avatar: "https://api.dicebear.com/7.x/avataaars/svg?seed=VeraVibe&backgroundColor=ffd5dc" }, title: "Loro Piana — Storm System Jacket", body: "Saved for six months. Worth every penny. Waterproof without looking technical, lightweight enough for travel, lasts a lifetime. The opposite of fast fashion.", rating: 5, likes: 167, comments: 29 },
    { id: "fa2", author: { name: "Jules Passport", handle: "julespassport", avatar: "https://api.dicebear.com/7.x/avataaars/svg?seed=JulesPassport&backgroundColor=ffd5dc" }, title: "Uniqlo U AW24 Collection", body: "Lemaire's direction at Uniqlo makes luxury minimalism accessible to everyone. The oversized coats at $99 look like €500. Crime is how good the value is.", rating: 5, likes: 289, comments: 56 },
    { id: "fa3", author: { name: "Tony Tokens", handle: "tonytokens", avatar: "https://api.dicebear.com/7.x/avataaars/svg?seed=TonyTokens&backgroundColor=b6e3f4" }, title: "On Cloudmonster 2 (Running)", body: "Not just for runners. Most comfortable everyday sneaker I've worn. The cushioning is absurd and it doesn't look athletic like Hokas.", rating: 4, likes: 123, comments: 21 },
  ],
  tech: [
    { id: "te1", author: { name: "Dev Diana", handle: "devdiana", avatar: "https://api.dicebear.com/7.x/avataaars/svg?seed=DevDiana&backgroundColor=d1f4d0" }, title: "M4 MacBook Pro 14\"", body: "Apple Silicon is now so fast that CPU is genuinely not a bottleneck for anything I do. Battery is offensive — 18 hours real-world. Buy this.", rating: 5, likes: 341, comments: 67 },
    { id: "te2", author: { name: "AI Archer", handle: "aiarcher", avatar: "https://api.dicebear.com/7.x/avataaars/svg?seed=AIArcher&backgroundColor=ffdfbf" }, title: "Claude Sonnet 3.7", body: "Anthropic quietly shipped the best reasoning model. Extended thinking mode on complex problems is genuinely mind-bending. Use it for code review and long-form analysis.", rating: 5, likes: 278, comments: 59 },
    { id: "te3", author: { name: "Nico Nomad", handle: "niconws", avatar: "https://api.dicebear.com/7.x/avataaars/svg?seed=NicoNomad&backgroundColor=ffdfbf" }, title: "Starlink Mini", body: "40Mbps+ from a remote island. Weighs 1.1kg. Changed remote work forever. If you travel to places with bad internet, just get this.", rating: 5, likes: 212, comments: 44 },
    { id: "te4", author: { name: "Dev Diana", handle: "devdiana", avatar: "https://api.dicebear.com/7.x/avataaars/svg?seed=DevDiana&backgroundColor=d1f4d0" }, title: "Obsidian (Note-taking)", body: "Switched from Notion a year ago. Local-first, markdown, bidirectional links. My second brain is finally working. The graph view is addictive.", rating: 5, likes: 189, comments: 37 },
  ],
  fitness: [
    { id: "fi1", author: { name: "Coach Mav", handle: "mavfitness", avatar: "https://api.dicebear.com/7.x/avataaars/svg?seed=MavFitness&backgroundColor=b6e3f4" }, title: "5/3/1 Program (Jim Wendler)", body: "Been training 15 years. This is the only program I come back to. Simple, effective, never stalls. Start at 90% of your actual max.", rating: 5, likes: 312, comments: 64 },
    { id: "fi2", author: { name: "Maya Runs", handle: "mayaruns", avatar: "https://api.dicebear.com/7.x/avataaars/svg?seed=MayaRuns&backgroundColor=ffd5dc" }, title: "Zone 2 Cardio (Peter Attia method)", body: "3× 45min per week at a pace where you can hold a conversation. Six months later: resting HR dropped 12bpm, VO2max up 8 points. The boring stuff works.", rating: 5, likes: 245, comments: 51 },
    { id: "fi3", author: { name: "Dr. Kai Gains", handle: "drkgains", avatar: "https://api.dicebear.com/7.x/avataaars/svg?seed=DrKGains&backgroundColor=ffd5dc" }, title: "Sleep — Dr. Matthew Walker", body: "The most underrated performance enhancer is free and you're already doing it. 7-9 hours isn't optional. Read this book and your gym progress will jump 30%.", rating: 5, likes: 389, comments: 81 },
  ],
  sports: [
    { id: "sp1", author: { name: "Zoe Zero", handle: "zoezero", avatar: "https://api.dicebear.com/7.x/avataaars/svg?seed=ZoeZero&backgroundColor=b6e3f4" }, title: "Nikola Jokić — 2024 Finals MVP", body: "There has never been a player like him. Every box score looks like a typo. Three MVPs before 30. The sport is evolving around what he does naturally.", rating: 5, likes: 423, comments: 89 },
    { id: "sp2", author: { name: "Tony Tokens", handle: "tonytokens", avatar: "https://api.dicebear.com/7.x/avataaars/svg?seed=TonyTokens&backgroundColor=b6e3f4" }, title: "The Open at Royal Troon", body: "Xander Schauffele is built different. Back nine on Sunday was the best golf I've watched in a decade. Also watch his pre-shot routine — it's perfection.", rating: 5, likes: 198, comments: 38 },
    { id: "sp3", author: { name: "Sam Sprint", handle: "samsprint", avatar: "https://api.dicebear.com/7.x/avataaars/svg?seed=SamSprint&backgroundColor=b6e3f4" }, title: "2024 Tour de France", body: "Pogacar vs Vingegaard was supposed to be a duel and it became an ambush. The stage up Galibier where Pogi attacked three times in 10km was elite sport.", rating: 5, likes: 167, comments: 32 },
  ],
  finance: [
    { id: "fn1", author: { name: "Cash Clover", handle: "cashclover", avatar: "https://api.dicebear.com/7.x/avataaars/svg?seed=CashClover&backgroundColor=d1f4d0" }, title: "Vanguard VTSAX / VTI", body: "After 12 years of individual stock picking, I moved 80% of my portfolio to index funds. Better returns, zero stress. Jack Bogle was right about everything.", rating: 5, likes: 512, comments: 103 },
    { id: "fn2", author: { name: "Dr. Kai Gains", handle: "drkgains", avatar: "https://api.dicebear.com/7.x/avataaars/svg?seed=DrKGains&backgroundColor=ffd5dc" }, title: "HSA — The Triple Tax Advantage", body: "Most people use their HSA wrong. Contribute max, invest it in index funds, pay medical bills out of pocket. In 30 years withdraw for anything tax-free. Best account there is.", rating: 5, likes: 389, comments: 78 },
    { id: "fn3", author: { name: "AI Archer", handle: "aiarcher", avatar: "https://api.dicebear.com/7.x/avataaars/svg?seed=AIArcher&backgroundColor=ffdfbf" }, title: "NVIDIA (NVDA) — Thesis", body: "The GPU monopoly on AI training is the most durable competitive moat since Microsoft Office in 1995. The software stack (CUDA) is the real moat, not the chips.", rating: 4, likes: 267, comments: 56 },
  ],
};

const PAGE_SIZE = 3;

function TribePostCard({ post, index }: { post: typeof TRIBE_POSTS["movies"][0]; index: number }) {
  const [liked, setLiked] = useState(false);
  return (
    <motion.div
      initial={{ opacity: 0, y: 16 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: index * 0.06 }}
      className="bg-card border border-border rounded-2xl p-4"
      data-testid={`post-card-${post.id}`}
    >
      <div className="flex items-start gap-3">
        <Avatar className="w-9 h-9 flex-shrink-0">
          <AvatarImage src={post.author.avatar} />
          <AvatarFallback>{post.author.name[0]}</AvatarFallback>
        </Avatar>
        <div className="flex-1 min-w-0">
          <div className="flex items-center justify-between gap-2 mb-0.5">
            <div>
              <span className="font-semibold text-sm">{post.author.name}</span>
              <span className="text-xs text-muted-foreground ml-1.5">@{post.author.handle}</span>
            </div>
            <div className="flex gap-0.5">
              {Array.from({ length: 5 }).map((_, i) => (
                <span key={i} className={`text-xs ${i < post.rating ? "text-amber-400" : "text-muted-foreground/30"}`}>★</span>
              ))}
            </div>
          </div>
          <p className="font-heading font-bold text-sm mb-1.5">{post.title}</p>
          <p className="text-sm text-muted-foreground leading-relaxed">{post.body}</p>
          <div className="flex items-center gap-4 mt-3 pt-3 border-t border-border/50">
            <button
              onClick={() => setLiked(v => !v)}
              className={`flex items-center gap-1.5 text-xs transition-colors ${liked ? "text-red-500" : "text-muted-foreground hover:text-red-500"}`}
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

function CategorySection({ category, isOpen, onToggle }: {
  category: typeof CATEGORIES[0]; isOpen: boolean; onToggle: () => void;
}) {
  const posts = TRIBE_POSTS[category.id] || [];
  const [page, setPage] = useState(1);
  const visiblePosts = posts.slice(0, page * PAGE_SIZE);
  const hasMore = visiblePosts.length < posts.length;
  const loaderRef = useRef<HTMLDivElement | null>(null);

  return (
    <div className="rounded-2xl overflow-hidden border border-border bg-card" data-testid={`category-${category.id}`}>
      {/* Thumbnail header — always visible, clickable */}
      <button
        className="w-full text-left focus:outline-none focus-visible:ring-2 focus-visible:ring-primary"
        onClick={onToggle}
        data-testid={`category-toggle-${category.id}`}
      >
        <div className="relative h-32 sm:h-40 overflow-hidden">
          <img
            src={category.image}
            alt={category.label}
            className="w-full h-full object-cover transition-transform duration-500 hover:scale-105"
          />
          <div className={`absolute inset-0 bg-gradient-to-t ${category.color}`} />
          <div className="absolute inset-0 flex items-end justify-between p-4">
            <div>
              <div className="flex items-center gap-2 mb-1">
                <span className="text-2xl">{category.emoji}</span>
                <h3 className="font-heading font-bold text-white text-lg leading-tight drop-shadow">{category.label}</h3>
              </div>
              <div className="flex items-center gap-1.5">
                <Users className="w-3 h-3 text-white/70" />
                <span className="text-white/80 text-xs font-medium">{category.picks} Tribe picks</span>
              </div>
            </div>
            <div className={`w-8 h-8 rounded-full bg-white/20 backdrop-blur flex items-center justify-center transition-transform ${isOpen ? "rotate-180" : ""}`}>
              <ChevronDown className="w-4 h-4 text-white" />
            </div>
          </div>
        </div>
      </button>

      {/* Expanded posts */}
      <AnimatePresence>
        {isOpen && (
          <motion.div
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: "auto", opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            transition={{ duration: 0.25, ease: "easeInOut" }}
            className="overflow-hidden"
          >
            <div className="p-4 space-y-3 border-t border-border/50">
              {posts.length === 0 ? (
                <div className="text-center py-8 text-muted-foreground text-sm">
                  No Tribe picks yet for this category. Be first!
                </div>
              ) : (
                <>
                  {visiblePosts.map((post, i) => (
                    <TribePostCard key={post.id} post={post} index={i} />
                  ))}
                  {hasMore && (
                    <Button
                      variant="outline"
                      className="w-full rounded-xl"
                      onClick={() => setPage(p => p + 1)}
                      data-testid={`load-more-${category.id}`}
                    >
                      Load more picks
                    </Button>
                  )}
                </>
              )}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

export default function GoatNowPage() {
  const [openCategory, setOpenCategory] = useState<string | null>("movies");

  const toggle = (id: string) => setOpenCategory(prev => prev === id ? null : id);

  return (
    <div className="min-h-screen bg-background pb-20 md:pb-0">
      <Navbar />

      <main className="container mx-auto px-4 py-6">
        <div className="max-w-2xl mx-auto">

          {/* Header */}
          <div className="mb-6">
            <div className="flex items-center gap-2.5 mb-1">
              <div className="w-9 h-9 rounded-xl bg-primary/10 flex items-center justify-center">
                <Sparkles className="w-5 h-5 text-primary" />
              </div>
              <h1 className="font-heading font-bold text-2xl">GoatNow</h1>
              <Badge variant="secondary" className="text-xs">Tribe picks</Badge>
            </div>
            <p className="text-sm text-muted-foreground pl-11.5">
              What your Tribe is watching, reading, listening to, and loving right now.
            </p>
          </div>

          {/* Tribe following strip */}
          <div className="flex items-center gap-3 mb-6 p-3 bg-secondary/30 rounded-xl border border-border overflow-x-auto scrollbar-hide">
            <span className="text-xs text-muted-foreground font-medium flex-shrink-0">Your Tribe</span>
            {[
              { name: "Jules", avatar: "https://api.dicebear.com/7.x/avataaars/svg?seed=JulesPassport&backgroundColor=ffd5dc" },
              { name: "Cash", avatar: "https://api.dicebear.com/7.x/avataaars/svg?seed=CashClover&backgroundColor=d1f4d0" },
              { name: "Mav", avatar: "https://api.dicebear.com/7.x/avataaars/svg?seed=MavFitness&backgroundColor=b6e3f4" },
              { name: "Kai", avatar: "https://api.dicebear.com/7.x/avataaars/svg?seed=DrKGains&backgroundColor=ffd5dc" },
              { name: "Diana", avatar: "https://api.dicebear.com/7.x/avataaars/svg?seed=DevDiana&backgroundColor=d1f4d0" },
              { name: "Nico", avatar: "https://api.dicebear.com/7.x/avataaars/svg?seed=NicoNomad&backgroundColor=ffdfbf" },
              { name: "Maya", avatar: "https://api.dicebear.com/7.x/avataaars/svg?seed=MayaRuns&backgroundColor=ffd5dc" },
            ].map(({ name, avatar }) => (
              <div key={name} className="flex flex-col items-center gap-1 flex-shrink-0">
                <Avatar className="w-8 h-8 ring-2 ring-primary/20">
                  <AvatarImage src={avatar} />
                  <AvatarFallback className="text-xs">{name[0]}</AvatarFallback>
                </Avatar>
                <span className="text-[10px] text-muted-foreground">{name}</span>
              </div>
            ))}
          </div>

          {/* Category list */}
          <div className="space-y-3">
            {CATEGORIES.map((cat) => (
              <CategorySection
                key={cat.id}
                category={cat}
                isOpen={openCategory === cat.id}
                onToggle={() => toggle(cat.id)}
              />
            ))}
          </div>

        </div>
      </main>

      <BottomNav />
    </div>
  );
}

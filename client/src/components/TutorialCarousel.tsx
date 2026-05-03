import { useState, useEffect, useCallback } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { useLocation } from "wouter";
import {
  X, ChevronRight, ChevronLeft, Sparkles, ShoppingBag, Trophy,
  MessageCircle, MapPin, Zap, Tv, Star, Flame, Package, Check,
  TrendingUp, Users, DollarSign, Heart, Play
} from "lucide-react";
import { Button } from "@/components/ui/button";
import rekoIcon from "@assets/generated_images/token_icon_for_reko_currency.png";
import hungryIcon from "@assets/generated_images/hungry_emoji_icon.png";

const STORAGE_KEY = "goatlist_tutorial_v1";

// ─── Slide Definitions ─────────────────────────────────────────────────────

const SLIDES = [
  {
    id: "feed",
    gradient: "from-blue-600 via-blue-500 to-violet-500",
    accentBg: "bg-blue-500/15",
    accentBorder: "border-blue-500/30",
    accentText: "text-blue-500",
    icon: <Sparkles className="w-16 h-16 text-white drop-shadow-lg" />,
    label: "MyGoatlist",
    title: "Your Personalized Feed",
    subtitle: "Everything the community loves — curated for you",
    bullets: [
      { icon: <Flame className="w-4 h-4 text-orange-400" />, text: "Trending posts from top creators in your Tribes" },
      { icon: <Star className="w-4 h-4 text-yellow-400" />, text: "GoatKit recommendations tailored to your interests" },
      { icon: <TrendingUp className="w-4 h-4 text-green-400" />, text: "Live GoatRanks battles happening right now" },
    ],
    cta: { label: "Explore Feed", href: "/" },
    visual: <FeedVisual />,
  },
  {
    id: "kits",
    gradient: "from-emerald-600 via-green-500 to-teal-500",
    accentBg: "bg-green-500/15",
    accentBorder: "border-green-500/30",
    accentText: "text-green-500",
    icon: <ShoppingBag className="w-16 h-16 text-white drop-shadow-lg" />,
    label: "GoatKits",
    title: "Curated Product Collections",
    subtitle: "Expert picks from real creators — earn REKO when you buy",
    bullets: [
      { icon: <Package className="w-4 h-4 text-emerald-400" />, text: "Browse kits across Tech, Fashion, Fitness & more" },
      { icon: <DollarSign className="w-4 h-4 text-yellow-400" />, text: "Earn REKO tokens on every kit purchase" },
      { icon: <Heart className="w-4 h-4 text-rose-400" />, text: "Co-Sign kits you love and build your reputation" },
    ],
    cta: { label: "Browse Kits", href: "/kits" },
    visual: <KitsVisual />,
  },
  {
    id: "ranks",
    gradient: "from-amber-500 via-orange-500 to-red-500",
    accentBg: "bg-amber-500/15",
    accentBorder: "border-amber-500/30",
    accentText: "text-amber-500",
    icon: <Trophy className="w-16 h-16 text-white drop-shadow-lg" />,
    label: "GoatRanks",
    title: "Live Power Rankings",
    subtitle: "Vote, wager REKO, and crown the GOAT",
    bullets: [
      { icon: <Zap className="w-4 h-4 text-yellow-400" />, text: "Vote in head-to-head battles across every category" },
      { icon: <DollarSign className="w-4 h-4 text-amber-400" />, text: "Wager 10–100 REKO and double your tokens on a win" },
      { icon: <Trophy className="w-4 h-4 text-orange-400" />, text: "Weekly Challenge of the Week by your fav influencer" },
    ],
    cta: { label: "See Rankings", href: "/" },
    visual: <RanksVisual />,
  },
  {
    id: "chat",
    gradient: "from-purple-600 via-violet-500 to-indigo-500",
    accentBg: "bg-purple-500/15",
    accentBorder: "border-purple-500/30",
    accentText: "text-purple-500",
    icon: <MessageCircle className="w-16 h-16 text-white drop-shadow-lg" />,
    label: "AI Influencers",
    title: "Chat with Virtual Creators",
    subtitle: "7 AI personas ready to advise, recommend, and inspire",
    bullets: [
      { icon: <MessageCircle className="w-4 h-4 text-violet-400" />, text: "Ask anything — fitness, travel, food, money, tech" },
      { icon: <Users className="w-4 h-4 text-blue-400" />, text: "Join Tribes and climb each influencer's leaderboard" },
      { icon: <Zap className="w-4 h-4 text-yellow-400" />, text: "Get notified for Drops: Kits, Rank Battles, Q&As" },
    ],
    cta: { label: "Meet the Creators", href: "/chat" },
    visual: <ChatVisual />,
  },
  {
    id: "goatnow",
    gradient: "from-violet-600 via-purple-500 to-pink-500",
    accentBg: "bg-violet-500/15",
    accentBorder: "border-violet-500/30",
    accentText: "text-violet-500",
    icon: <Tv className="w-16 h-16 text-white drop-shadow-lg" />,
    label: "GoatNow",
    title: "Discover What's Trending",
    subtitle: "Community picks across Movies, Books, Music & 8 more categories",
    bullets: [
      { icon: <Play className="w-4 h-4 text-violet-400" />, text: "12 content categories — tap any to explore instantly" },
      { icon: <TrendingUp className="w-4 h-4 text-pink-400" />, text: "Infinite-scroll feed of Tribe recommendation posts" },
      { icon: <Star className="w-4 h-4 text-yellow-400" />, text: "Find the top picks for Gaming, Sports, Finance & more" },
    ],
    cta: { label: "Explore GoatNow", href: "/goatnow" },
    visual: <GoatNowVisual />,
  },
  {
    id: "hungry",
    gradient: "from-rose-500 via-orange-500 to-yellow-500",
    accentBg: "bg-rose-500/15",
    accentBorder: "border-rose-500/30",
    accentText: "text-rose-500",
    icon: <img src={hungryIcon} className="w-16 h-16 object-contain drop-shadow-lg" alt="hungry" />,
    label: "I'm Hungry",
    title: "Find the Best Local Spots",
    subtitle: "Community-powered food discovery near you",
    bullets: [
      { icon: <MapPin className="w-4 h-4 text-rose-400" />, text: "GPS-based picks from your city's top foodie Tribes" },
      { icon: <Star className="w-4 h-4 text-yellow-400" />, text: "PowerRank the best spots and earn REKO for reviews" },
      { icon: <Heart className="w-4 h-4 text-red-400" />, text: "Filter by cuisine, vibe, or community rating" },
    ],
    cta: { label: "Find Food", href: "/hungry" },
    visual: <HungryVisual />,
  },
  {
    id: "reko",
    gradient: "from-yellow-500 via-orange-400 to-primary",
    accentBg: "bg-yellow-500/15",
    accentBorder: "border-yellow-500/30",
    accentText: "text-yellow-600",
    icon: <img src={rekoIcon} className="w-16 h-16 object-contain drop-shadow-lg" alt="REKO" />,
    label: "REKO Rewards",
    title: "Earn Tokens for Everything",
    subtitle: "Your activity on Goatlist is worth real rewards",
    bullets: [
      { icon: <Zap className="w-4 h-4 text-yellow-400" />, text: "+10 REKO for every vote in a GoatRank battle" },
      { icon: <Check className="w-4 h-4 text-green-400" />, text: "+5 REKO for Co-Signing a Kit or leaving a review" },
      { icon: <Trophy className="w-4 h-4 text-amber-400" />, text: "Win wagers to double your tokens instantly" },
    ],
    cta: { label: "Start Earning", href: "/" },
    visual: <RekoVisual />,
  },
];

// ─── Visual Previews ────────────────────────────────────────────────────────

function FeedVisual() {
  return (
    <div className="space-y-2 w-full">
      {[
        { avatar: "15", name: "MavFitness", text: "Top 5 pre-workout stacks 🔥", likes: 142, hot: true },
        { avatar: "20", name: "DrKGains", text: "Weekly chest day routine", likes: 89, hot: false },
        { avatar: "27", name: "JulesPassport", text: "Best carry-on bags under $200", likes: 203, hot: true },
      ].map((p, i) => (
        <div key={i} className="flex items-center gap-2.5 bg-background/80 rounded-xl px-3 py-2 border border-border/60">
          <img src={`https://i.pravatar.cc/40?img=${p.avatar}`} className="w-8 h-8 rounded-full object-cover flex-shrink-0" />
          <div className="flex-1 min-w-0">
            <p className="text-xs font-semibold text-foreground truncate">@{p.name}</p>
            <p className="text-[11px] text-muted-foreground truncate">{p.text}</p>
          </div>
          <div className="flex items-center gap-1 text-[11px] text-muted-foreground flex-shrink-0">
            {p.hot && <span className="text-orange-500 text-[10px] font-bold bg-orange-500/10 px-1.5 py-0.5 rounded-full">🔥 HOT</span>}
            <Heart className="w-3 h-3" />
            <span>{p.likes}</span>
          </div>
        </div>
      ))}
    </div>
  );
}

function KitsVisual() {
  return (
    <div className="grid grid-cols-3 gap-2 w-full">
      {[
        { label: "Golf Essentials", emoji: "⛳", reko: "+50", color: "bg-green-500/10" },
        { label: "Home Office", emoji: "💻", reko: "+35", color: "bg-blue-500/10" },
        { label: "Gym Bag", emoji: "🏋️", reko: "+40", color: "bg-orange-500/10" },
      ].map((k, i) => (
        <div key={i} className={`${k.color} rounded-xl p-2.5 border border-border/50 flex flex-col items-center gap-1.5`}>
          <span className="text-2xl">{k.emoji}</span>
          <p className="text-[10px] font-semibold text-center text-foreground leading-tight">{k.label}</p>
          <span className="text-[10px] font-bold text-green-500 bg-green-500/10 px-1.5 rounded-full">{k.reko} REKO</span>
        </div>
      ))}
    </div>
  );
}

function RanksVisual() {
  return (
    <div className="w-full bg-background/80 rounded-xl border border-border/60 overflow-hidden">
      <div className="px-3 py-2 border-b border-border/40 flex items-center justify-between">
        <p className="text-xs font-bold">🏆 Best Running Shoe</p>
        <span className="text-[10px] text-muted-foreground font-medium">LIVE BATTLE</span>
      </div>
      <div className="p-3 flex items-center gap-2">
        <div className="flex-1 bg-blue-500/10 rounded-lg p-2 text-center border-2 border-blue-500/40">
          <p className="text-xs font-bold">Nike Pegasus</p>
          <div className="mt-1.5 h-1.5 bg-blue-500/20 rounded-full overflow-hidden">
            <div className="h-full bg-blue-500 rounded-full" style={{ width: "62%" }} />
          </div>
          <p className="text-[10px] text-blue-500 font-bold mt-1">62%</p>
        </div>
        <span className="text-lg font-black text-muted-foreground">VS</span>
        <div className="flex-1 bg-rose-500/10 rounded-lg p-2 text-center border border-rose-500/30">
          <p className="text-xs font-bold">HOKA Clifton</p>
          <div className="mt-1.5 h-1.5 bg-rose-500/20 rounded-full overflow-hidden">
            <div className="h-full bg-rose-500 rounded-full" style={{ width: "38%" }} />
          </div>
          <p className="text-[10px] text-rose-500 font-bold mt-1">38%</p>
        </div>
      </div>
      <div className="px-3 pb-2.5 flex gap-1.5">
        {["10", "25", "50"].map(amt => (
          <span key={amt} className="text-[10px] font-bold bg-amber-500/15 text-amber-600 border border-amber-500/30 px-2 py-0.5 rounded-full cursor-pointer">
            {amt} REKO
          </span>
        ))}
      </div>
    </div>
  );
}

function ChatVisual() {
  const influencers = [
    { img: "64", name: "MavFitness", tag: "Fitness" },
    { img: "68", name: "CashClover", tag: "Finance" },
    { img: "65", name: "JulesPassport", tag: "Travel" },
  ];
  return (
    <div className="space-y-2 w-full">
      {influencers.map((inf, i) => (
        <div key={i} className="flex items-center gap-2.5 bg-background/80 rounded-xl px-3 py-2.5 border border-border/60">
          <img src={`https://i.pravatar.cc/40?img=${inf.img}`} className="w-9 h-9 rounded-full object-cover border-2 border-violet-500/40" />
          <div className="flex-1">
            <p className="text-xs font-bold">{inf.name}</p>
            <p className="text-[10px] text-muted-foreground">{inf.tag} Expert</p>
          </div>
          <span className="text-[10px] font-semibold bg-violet-500/10 text-violet-500 px-2 py-0.5 rounded-full border border-violet-500/20">
            Chat →
          </span>
        </div>
      ))}
    </div>
  );
}

function GoatNowVisual() {
  const cats = [
    { emoji: "🎬", label: "Movies" },
    { emoji: "📚", label: "Books" },
    { emoji: "🎵", label: "Music" },
    { emoji: "✈️", label: "Travel" },
    { emoji: "🎮", label: "Gaming" },
    { emoji: "👟", label: "Fashion" },
  ];
  return (
    <div className="grid grid-cols-3 gap-2 w-full">
      {cats.map((c, i) => (
        <div key={i} className="bg-background/80 rounded-xl p-2.5 border border-border/60 flex flex-col items-center gap-1">
          <span className="text-xl">{c.emoji}</span>
          <p className="text-[10px] font-semibold text-foreground">{c.label}</p>
        </div>
      ))}
    </div>
  );
}

function HungryVisual() {
  return (
    <div className="w-full space-y-2">
      {[
        { name: "Taco Royale", tag: "Mexican · $$", rating: "4.8 ⭐", color: "bg-rose-500/10" },
        { name: "Smoke & Barrel", tag: "BBQ · $$$", rating: "4.9 ⭐", color: "bg-orange-500/10" },
        { name: "Pho Garden", tag: "Vietnamese · $", rating: "4.7 ⭐", color: "bg-yellow-500/10" },
      ].map((v, i) => (
        <div key={i} className={`${v.color} rounded-xl px-3 py-2 border border-border/50 flex items-center justify-between`}>
          <div>
            <p className="text-xs font-bold">{v.name}</p>
            <p className="text-[10px] text-muted-foreground">{v.tag}</p>
          </div>
          <span className="text-[10px] font-bold">{v.rating}</span>
        </div>
      ))}
    </div>
  );
}

function RekoVisual() {
  const actions = [
    { action: "Vote on GoatRank", reko: "+10", icon: "🗳️" },
    { action: "Co-Sign a Kit", reko: "+5", icon: "✍️" },
    { action: "Win a wager (25)", reko: "+50", icon: "🎯" },
    { action: "Share a Profile", reko: "+3", icon: "🔗" },
  ];
  return (
    <div className="w-full space-y-1.5">
      {actions.map((a, i) => (
        <div key={i} className="flex items-center justify-between bg-background/80 rounded-xl px-3 py-2 border border-border/60">
          <div className="flex items-center gap-2">
            <span className="text-base">{a.icon}</span>
            <p className="text-xs font-medium">{a.action}</p>
          </div>
          <span className="text-xs font-bold text-green-500 bg-green-500/10 px-2 py-0.5 rounded-full">{a.reko}</span>
        </div>
      ))}
    </div>
  );
}

// ─── Main Component ─────────────────────────────────────────────────────────

interface TutorialCarouselProps {
  forceOpen?: boolean;
  onClose?: () => void;
}

export function TutorialCarousel({ forceOpen, onClose }: TutorialCarouselProps = {}) {
  const [open, setOpen] = useState(false);
  const [step, setStep] = useState(0);
  const [direction, setDirection] = useState(1);
  const [, navigate] = useLocation();
  const total = SLIDES.length;

  useEffect(() => {
    if (forceOpen) {
      setOpen(true);
      return;
    }
    const seen = localStorage.getItem(STORAGE_KEY);
    if (seen) return;

    // Show after welcome modal has been dismissed
    function onWelcomeDone() {
      setTimeout(() => setOpen(true), 400);
    }
    document.addEventListener("goatlist:welcome-dismissed", onWelcomeDone);
    return () => document.removeEventListener("goatlist:welcome-dismissed", onWelcomeDone);
  }, [forceOpen]);

  const dismiss = useCallback(() => {
    localStorage.setItem(STORAGE_KEY, "1");
    setOpen(false);
    onClose?.();
  }, [onClose]);

  function goTo(idx: number) {
    setDirection(idx > step ? 1 : -1);
    setStep(idx);
  }

  function next() {
    if (step < total - 1) {
      goTo(step + 1);
    } else {
      handleFinish();
    }
  }

  function prev() {
    if (step > 0) goTo(step - 1);
  }

  function handleFinish() {
    dismiss();
    navigate(SLIDES[step].cta.href);
  }

  function handleCTA() {
    dismiss();
    navigate(SLIDES[step].cta.href);
  }

  const slide = SLIDES[step];

  const variants = {
    enter: (d: number) => ({ x: d > 0 ? 80 : -80, opacity: 0 }),
    center: { x: 0, opacity: 1 },
    exit: (d: number) => ({ x: d > 0 ? -80 : 80, opacity: 0 }),
  };

  return (
    <AnimatePresence>
      {open && (
        <>
          {/* Backdrop */}
          <motion.div
            key="tutorial-backdrop"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.25 }}
            className="fixed inset-0 z-[95] bg-black/70 backdrop-blur-sm"
            onClick={dismiss}
          />

          {/* Panel */}
          <motion.div
            key="tutorial-panel"
            initial={{ opacity: 0, scale: 0.93, y: 28 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.96, y: 16 }}
            transition={{ type: "spring", stiffness: 360, damping: 30, delay: 0.04 }}
            className="fixed inset-0 z-[96] flex items-center justify-center p-4 pointer-events-none"
          >
            <div
              className="pointer-events-auto w-full max-w-md bg-background rounded-2xl shadow-2xl border border-border overflow-hidden flex flex-col"
              style={{ maxHeight: "90vh" }}
              onClick={(e) => e.stopPropagation()}
              data-testid="tutorial-carousel"
            >
              {/* Progress bar */}
              <div className="h-1 bg-muted w-full flex-shrink-0">
                <motion.div
                  className="h-full bg-primary rounded-full"
                  animate={{ width: `${((step + 1) / total) * 100}%` }}
                  transition={{ type: "spring", stiffness: 300, damping: 30 }}
                />
              </div>

              {/* Header */}
              <div className="flex items-center justify-between px-4 pt-3 pb-1 flex-shrink-0">
                <div className="flex items-center gap-1.5">
                  {SLIDES.map((_, i) => (
                    <button
                      key={i}
                      onClick={() => goTo(i)}
                      data-testid={`tutorial-dot-${i}`}
                      className={`rounded-full transition-all duration-300 ${
                        i === step
                          ? "w-5 h-2 bg-primary"
                          : i < step
                          ? "w-2 h-2 bg-primary/50"
                          : "w-2 h-2 bg-muted-foreground/30"
                      }`}
                    />
                  ))}
                </div>
                <div className="flex items-center gap-2">
                  <span className="text-xs text-muted-foreground font-medium">
                    {step + 1} / {total}
                  </span>
                  <button
                    onClick={dismiss}
                    className="p-1.5 rounded-full hover:bg-muted transition-colors text-muted-foreground hover:text-foreground"
                    data-testid="tutorial-skip"
                    title="Skip tutorial"
                  >
                    <X className="w-4 h-4" />
                  </button>
                </div>
              </div>

              {/* Slide content */}
              <div className="flex-1 overflow-hidden relative" style={{ minHeight: 0 }}>
                <AnimatePresence custom={direction} mode="wait">
                  <motion.div
                    key={step}
                    custom={direction}
                    variants={variants}
                    initial="enter"
                    animate="center"
                    exit="exit"
                    transition={{ type: "tween", duration: 0.22, ease: "easeInOut" }}
                    className="flex flex-col h-full overflow-y-auto"
                  >
                    {/* Hero visual band */}
                    <div className={`relative bg-gradient-to-br ${slide.gradient} flex flex-col items-center justify-center py-6 px-4 overflow-hidden flex-shrink-0`}>
                      {/* decorative rings */}
                      <div className="absolute w-56 h-56 rounded-full bg-white/5 -top-16 -right-16" />
                      <div className="absolute w-40 h-40 rounded-full bg-black/10 -bottom-12 -left-8" />
                      <div className="relative flex flex-col items-center gap-3">
                        <div className="w-20 h-20 rounded-2xl bg-white/20 border border-white/30 backdrop-blur-sm flex items-center justify-center shadow-xl">
                          {slide.icon}
                        </div>
                        <span className="text-white/80 text-xs font-bold tracking-widest uppercase">{slide.label}</span>
                      </div>
                      {/* Preview */}
                      <div className="relative w-full mt-4 px-2">
                        {slide.visual}
                      </div>
                    </div>

                    {/* Text content */}
                    <div className="px-5 pt-4 pb-3 flex-shrink-0">
                      <h2 className="font-heading font-black text-xl text-foreground leading-tight">
                        {slide.title}
                      </h2>
                      <p className="text-sm text-muted-foreground mt-1 leading-snug">
                        {slide.subtitle}
                      </p>

                      <ul className="mt-3.5 space-y-2">
                        {slide.bullets.map((b, i) => (
                          <li key={i} className="flex items-center gap-2.5">
                            <div className={`w-6 h-6 rounded-lg ${slide.accentBg} border ${slide.accentBorder} flex items-center justify-center flex-shrink-0`}>
                              {b.icon}
                            </div>
                            <span className="text-sm text-foreground/90">{b.text}</span>
                          </li>
                        ))}
                      </ul>
                    </div>
                  </motion.div>
                </AnimatePresence>
              </div>

              {/* Navigation */}
              <div className="px-4 py-3 border-t border-border flex items-center gap-2 flex-shrink-0">
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={prev}
                  disabled={step === 0}
                  className="w-9 h-9 p-0 flex-shrink-0"
                  data-testid="tutorial-prev"
                >
                  <ChevronLeft className="w-5 h-5" />
                </Button>

                <Button
                  variant="outline"
                  size="sm"
                  className={`flex-1 font-semibold text-sm h-9 ${slide.accentText} border-current/30 hover:bg-current/5`}
                  onClick={handleCTA}
                  data-testid="tutorial-try-it"
                >
                  Try {slide.label} →
                </Button>

                <Button
                  size="sm"
                  className="flex-1 font-semibold text-sm h-9"
                  onClick={next}
                  data-testid="tutorial-next"
                >
                  {step === total - 1 ? (
                    <>
                      <Check className="w-4 h-4 mr-1" /> Done!
                    </>
                  ) : (
                    <>
                      Next <ChevronRight className="w-4 h-4 ml-1" />
                    </>
                  )}
                </Button>
              </div>
            </div>
          </motion.div>
        </>
      )}
    </AnimatePresence>
  );
}

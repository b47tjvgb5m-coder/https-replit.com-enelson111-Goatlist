import { useState, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { X, Sparkles, ShoppingBag, Trophy, MessageCircle, MapPin, Zap, Tv } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useLocation } from "wouter";
import goatLogo from "@assets/official_logo.png";
import rekoIcon from "@assets/generated_images/token_icon_for_reko_currency.png";

const STORAGE_KEY = "goatlist_welcomed_v3";

const FEATURES = [
  {
    icon: Sparkles,
    color: "text-blue-500",
    bg: "bg-blue-500/10",
    title: "MyGoatlist",
    desc: "Your personalized feed from top creators",
  },
  {
    icon: Tv,
    color: "text-violet-500",
    bg: "bg-violet-500/10",
    title: "GoatNow",
    desc: "Tribe picks for Movies, Books, Music & more",
  },
  {
    icon: ShoppingBag,
    color: "text-green-500",
    bg: "bg-green-500/10",
    title: "GoatKits",
    desc: "Curated product collections from real experts",
  },
  {
    icon: Trophy,
    color: "text-amber-500",
    bg: "bg-amber-500/10",
    title: "GoatRanks",
    desc: "Vote on the best in Live Power Rankings",
  },
  {
    icon: MessageCircle,
    color: "text-purple-500",
    bg: "bg-purple-500/10",
    title: "AI Influencers",
    desc: "Chat with 7 virtual creators for real advice",
  },
  {
    icon: MapPin,
    color: "text-rose-500",
    bg: "bg-rose-500/10",
    title: "I'm Hungry",
    desc: "Find the best local spots, powered by community",
  },
  {
    icon: Zap,
    color: "text-orange-500",
    bg: "bg-orange-500/10",
    title: "REKO Rewards",
    desc: "Earn tokens for every vote, review, and share",
  },
];

export function WelcomeModal() {
  const [open, setOpen] = useState(false);
  const [, navigate] = useLocation();

  useEffect(() => {
    const seen = localStorage.getItem(STORAGE_KEY);
    if (!seen) {
      const t = setTimeout(() => setOpen(true), 600);
      return () => clearTimeout(t);
    }
  }, []);

  function dismiss() {
    localStorage.setItem(STORAGE_KEY, "1");
    setOpen(false);
    document.dispatchEvent(new CustomEvent("goatlist:welcome-dismissed"));
  }

  function handleExplore() {
    dismiss();
    navigate("/");
  }

  function handleChat() {
    dismiss();
    navigate("/chat");
  }

  return (
    <AnimatePresence>
      {open && (
        <>
          <motion.div
            key="welcome-backdrop"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.2 }}
            className="fixed inset-0 z-[90] bg-black/60 backdrop-blur-sm"
            onClick={dismiss}
          />

          <motion.div
            key="welcome-panel"
            initial={{ opacity: 0, scale: 0.92, y: 24 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.95, y: 16 }}
            transition={{ type: "spring", stiffness: 380, damping: 32, delay: 0.05 }}
            className="fixed inset-0 z-[90] flex items-center justify-center p-4 pointer-events-none"
          >
            <div
              className="pointer-events-auto w-full max-w-lg bg-background border border-border rounded-2xl shadow-2xl overflow-hidden"
              onClick={(e) => e.stopPropagation()}
              data-testid="welcome-modal"
            >
              {/* Hero banner */}
              <div className="relative bg-gradient-to-br from-primary via-primary/90 to-amber-500 px-6 pt-8 pb-6 overflow-hidden">
                <button
                  onClick={dismiss}
                  className="absolute top-3 right-3 p-1.5 rounded-full bg-white/10 hover:bg-white/20 text-white transition-colors"
                  data-testid="welcome-close"
                >
                  <X className="w-4 h-4" />
                </button>

                {/* Decorative circles */}
                <div className="absolute -top-8 -right-8 w-40 h-40 rounded-full bg-white/5" />
                <div className="absolute -bottom-12 -left-6 w-48 h-48 rounded-full bg-black/10" />

                <div className="relative flex items-center gap-3 mb-4">
                  <div className="h-12 w-auto bg-white rounded-xl p-1.5 shadow-lg">
                    <img src={goatLogo} alt="Goatlist" className="h-full w-auto object-contain" />
                  </div>
                  <div>
                    <h1 className="font-heading font-black text-white text-2xl tracking-tight leading-none">
                      Welcome to Goatlist
                    </h1>
                    <p className="text-white/70 text-sm mt-0.5">The social commerce platform</p>
                  </div>
                </div>

                <p className="relative text-white/90 text-sm leading-relaxed">
                  Discover, vote, and earn rewards with the community's top creators, products, and rankings.
                </p>

                {/* REKO badge */}
                <div className="relative mt-4 inline-flex items-center gap-2 bg-white/15 rounded-full px-3 py-1.5">
                  <img src={rekoIcon} alt="REKO" className="w-4 h-4" />
                  <span className="text-white text-xs font-semibold">You start with 450 REKO tokens</span>
                </div>
              </div>

              {/* Feature grid */}
              <div className="px-6 py-5">
                <p className="text-xs font-semibold text-muted-foreground uppercase tracking-widest mb-3">
                  Everything you can do
                </p>
                <div className="grid grid-cols-2 gap-2.5">
                  {FEATURES.map((f) => {
                    const Icon = f.icon;
                    return (
                      <div
                        key={f.title}
                        className="flex items-start gap-2.5 p-2.5 rounded-xl bg-muted/40 hover:bg-muted/70 transition-colors"
                      >
                        <div className={`w-7 h-7 rounded-lg ${f.bg} flex items-center justify-center flex-shrink-0`}>
                          <Icon className={`w-3.5 h-3.5 ${f.color}`} />
                        </div>
                        <div>
                          <p className="font-semibold text-xs leading-tight">{f.title}</p>
                          <p className="text-[11px] text-muted-foreground leading-snug mt-0.5">{f.desc}</p>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>

              {/* Shortcut hint */}
              <div className="px-6 pb-1">
                <p className="text-[11px] text-muted-foreground text-center">
                  Tip: Press <kbd className="inline-flex items-center justify-center min-w-[20px] h-5 px-1 rounded bg-muted border border-border text-[10px] font-mono font-semibold">?</kbd> anytime for keyboard shortcuts
                </p>
              </div>

              {/* CTA buttons */}
              <div className="px-6 py-4 flex flex-col sm:flex-row gap-2.5">
                <Button
                  className="flex-1 font-semibold"
                  onClick={handleExplore}
                  data-testid="welcome-explore"
                >
                  <Sparkles className="w-4 h-4 mr-2" />
                  Explore Goatlist
                </Button>
                <Button
                  variant="outline"
                  className="flex-1 font-semibold"
                  onClick={handleChat}
                  data-testid="welcome-chat"
                >
                  <MessageCircle className="w-4 h-4 mr-2" />
                  Chat with AI
                </Button>
              </div>
            </div>
          </motion.div>
        </>
      )}
    </AnimatePresence>
  );
}

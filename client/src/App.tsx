import { Switch, Route, useLocation } from "wouter";
import { useState, useEffect, useRef } from "react";
import { queryClient } from "./lib/queryClient";
import { QueryClientProvider } from "@tanstack/react-query";
import { ThemeProvider } from "next-themes";
import { Toaster } from "@/components/ui/toaster";
import { TooltipProvider } from "@/components/ui/tooltip";
import NotFound from "@/pages/not-found";
import Home from "@/pages/Home";
import KitDetail from "@/pages/KitDetail";
import Kits from "@/pages/Kits";
import Profile from "@/pages/Profile";
import MyGoatlist from "@/pages/MyGoatlist";
import GoatNow from "@/pages/GoatNow";
import Search from "@/pages/Search";
import Create from "@/pages/Create";
import Hungry from "@/pages/Hungry";
import Chat from "@/pages/Chat";
import Messages from "@/pages/Messages";
import Whitepaper from "@/pages/Whitepaper";
import Deck from "@/pages/Deck";
import RanksLocation from "@/pages/RanksLocation";
import ActivityFeed from "@/pages/ActivityFeed";
import InfluencerProfile from "@/pages/InfluencerProfile";
import { KeyboardShortcutsModal } from "@/components/KeyboardShortcutsModal";
import { WelcomeModal } from "@/components/WelcomeModal";
import { TribeAssignSheet } from "@/components/TribeAssignSheet";
import { TutorialCarousel } from "@/components/TutorialCarousel";
import { KitTutorialModal } from "@/components/KitTutorialModal";

const WELCOME_KEY = "goatlist_welcomed_v3";

function AppTutorial() {
  const [showTutorial, setShowTutorial] = useState(false);
  const [showCreateKit, setShowCreateKit] = useState(false);

  useEffect(() => {
    const welcomeAlreadySeen = !!localStorage.getItem(WELCOME_KEY);

    if (welcomeAlreadySeen) {
      // Returning user — no welcome modal, show tutorial after short delay
      const t = setTimeout(() => setShowTutorial(true), 1000);
      return () => clearTimeout(t);
    } else {
      // First-time user — wait for welcome modal to be dismissed, then show tutorial
      const handler = () => {
        setTimeout(() => setShowTutorial(true), 500);
      };
      document.addEventListener("goatlist:welcome-dismissed", handler);
      return () => document.removeEventListener("goatlist:welcome-dismissed", handler);
    }
  }, []);

  return (
    <KitTutorialModal
      open={showTutorial}
      onClose={() => setShowTutorial(false)}
      onStartBuilding={() => { setShowTutorial(false); setShowCreateKit(false); }}
    />
  );
}

function isTyping(): boolean {
  const tag = document.activeElement?.tagName?.toLowerCase();
  const ce = (document.activeElement as HTMLElement)?.isContentEditable;
  return tag === "input" || tag === "textarea" || tag === "select" || !!ce;
}

function GlobalShortcuts() {
  const [shortcutsOpen, setShortcutsOpen] = useState(false);
  const [, navigate] = useLocation();
  const gPendingRef = useRef(false);
  const gTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => {
    function handleKeyDown(e: KeyboardEvent) {
      if (e.metaKey || e.ctrlKey || e.altKey) return;

      const key = e.key;

      if (key === "?" || (key === "/" && e.shiftKey)) {
        setShortcutsOpen((v) => !v);
        e.preventDefault();
        return;
      }

      if (key === "Escape") {
        setShortcutsOpen(false);
        return;
      }

      if (isTyping()) return;

      if (key === "/") {
        document.dispatchEvent(new CustomEvent("goatlist:focus-search"));
        e.preventDefault();
        return;
      }

      if (key === "c" || key === "C") {
        document.dispatchEvent(new CustomEvent("goatlist:open-create"));
        e.preventDefault();
        return;
      }

      if (key === "d" || key === "D") {
        document.dispatchEvent(new CustomEvent("goatlist:toggle-theme"));
        e.preventDefault();
        return;
      }

      if (key === "f" || key === "F") {
        document.dispatchEvent(new CustomEvent("goatlist:open-feedback"));
        e.preventDefault();
        return;
      }

      if (key === "b" || key === "B") {
        window.history.back();
        e.preventDefault();
        return;
      }

      if (key === "j" || key === "J") {
        const cards = Array.from(document.querySelectorAll<HTMLElement>("[data-feed-card]"));
        if (cards.length) {
          const next = cards.find(c => c.getBoundingClientRect().top > 100);
          if (next) next.scrollIntoView({ behavior: "smooth", block: "start" });
          else window.scrollBy({ top: 400, behavior: "smooth" });
        } else {
          window.scrollBy({ top: 400, behavior: "smooth" });
        }
        e.preventDefault();
        return;
      }

      if (key === "k" || key === "K") {
        const cards = Array.from(document.querySelectorAll<HTMLElement>("[data-feed-card]")).reverse();
        if (cards.length) {
          const prev = cards.find(c => c.getBoundingClientRect().bottom < window.innerHeight - 100);
          if (prev) prev.scrollIntoView({ behavior: "smooth", block: "start" });
          else window.scrollBy({ top: -400, behavior: "smooth" });
        } else {
          window.scrollBy({ top: -400, behavior: "smooth" });
        }
        e.preventDefault();
        return;
      }

      if (key === "g" || key === "G") {
        gPendingRef.current = true;
        if (gTimerRef.current) clearTimeout(gTimerRef.current);
        gTimerRef.current = setTimeout(() => { gPendingRef.current = false; }, 1500);
        e.preventDefault();
        return;
      }

      if (gPendingRef.current) {
        gPendingRef.current = false;
        if (gTimerRef.current) clearTimeout(gTimerRef.current);
        const nav: Record<string, string> = {
          h: "/", H: "/",
          f: "/hungry", F: "/hungry",
          t: "/chat", T: "/chat",
          p: "/profile", P: "/profile",
          s: "/search", S: "/search",
          n: "/goatnow", N: "/goatnow",
          m: "/messages", M: "/messages",
          k: "/kits",    K: "/kits",
          l: "/lists",   L: "/lists",
        };
        if (nav[key]) {
          navigate(nav[key]);
          e.preventDefault();
        }
        return;
      }
    }

    document.addEventListener("keydown", handleKeyDown);
    return () => {
      document.removeEventListener("keydown", handleKeyDown);
      if (gTimerRef.current) clearTimeout(gTimerRef.current);
    };
  }, [navigate]);

  return (
    <KeyboardShortcutsModal
      open={shortcutsOpen}
      onClose={() => setShortcutsOpen(false)}
    />
  );
}

function Router() {
  return (
    <Switch>
      <Route path="/" component={Home}/>
      <Route path="/profile" component={Profile}/>
      <Route path="/profile/:handle" component={Profile}/>
      <Route path="/kits" component={Kits} />
      <Route path="/kit/:id" component={KitDetail} />
      <Route path="/lists" component={MyGoatlist} />
      <Route path="/goatnow" component={GoatNow} />
      <Route path="/search" component={Search} />
      <Route path="/create" component={Create} />
      <Route path="/create/kit" component={Create} />
      <Route path="/create/rank" component={Create} />
      <Route path="/create/battle" component={Create} />
      <Route path="/hungry" component={Hungry} />
      <Route path="/chat" component={Chat} />
      <Route path="/chat/:conversationId" component={Chat} />
      <Route path="/messages" component={Messages} />
      <Route path="/messages/:conversationId" component={Messages} />
      <Route path="/whitepaper" component={Whitepaper} />
      <Route path="/deck" component={Deck} />
      <Route path="/ranks/:locationSlug/:category" component={RanksLocation} />
      <Route path="/ranks/:locationSlug" component={RanksLocation} />
      <Route path="/activity" component={ActivityFeed} />
      <Route path="/creator/:handle" component={InfluencerProfile} />
      <Route component={NotFound} />
    </Switch>
  );
}

function App() {
  return (
    <ThemeProvider attribute="class" defaultTheme="system" enableSystem>
      <QueryClientProvider client={queryClient}>
        <TooltipProvider>
          <Toaster />
          <GlobalShortcuts />
          <WelcomeModal />
          <AppTutorial />
          <TutorialCarousel />
          <TribeAssignSheet />
          <Router />
        </TooltipProvider>
      </QueryClientProvider>
    </ThemeProvider>
  );
}

export default App;

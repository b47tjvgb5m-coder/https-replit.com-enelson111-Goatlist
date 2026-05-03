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
import { KeyboardShortcutsModal } from "@/components/KeyboardShortcutsModal";
import { WelcomeModal } from "@/components/WelcomeModal";
import { TribeAssignSheet } from "@/components/TribeAssignSheet";
import { TutorialCarousel } from "@/components/TutorialCarousel";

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
          <TutorialCarousel />
          <TribeAssignSheet />
          <Router />
        </TooltipProvider>
      </QueryClientProvider>
    </ThemeProvider>
  );
}

export default App;

import { Link } from "wouter";
import { ShoppingBag, Menu, X, MessageCircle, Keyboard, MessageSquarePlus, MessageSquare, Utensils, Bell } from "lucide-react";
import { mockConversations } from "@/lib/mockData";
import { useState, useEffect } from "react";
import { Button } from "@/components/ui/button";
import { currentUser } from "@/lib/mockData";
import goatLogo from "@assets/official_logo.png";
import rekoIcon from "@assets/generated_images/token_icon_for_reko_currency.png";

import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { CreateDialog } from "./CreateDialog";
import { ThemeToggle } from "./ThemeToggle";
import { SearchBar } from "./SearchBar";
import { KeyboardShortcutsModal } from "./KeyboardShortcutsModal";
import { FeedbackModal } from "./FeedbackModal";
import { useActivityUnread } from "@/pages/ActivityFeed";

export function Navbar() {
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const [shortcutsOpen, setShortcutsOpen] = useState(false);
  const [feedbackOpen, setFeedbackOpen] = useState(false);
  const activityUnread = useActivityUnread();

  useEffect(() => {
    function handler() { setFeedbackOpen(true); }
    document.addEventListener("goatlist:open-feedback", handler);
    return () => document.removeEventListener("goatlist:open-feedback", handler);
  }, []);

  return (
    <nav className="sticky top-0 z-50 w-full border-b-2 border-border bg-background">
      <div className="container mx-auto px-4 h-24 flex items-center justify-between gap-4">
        {/* Logo */}
        <Link href="/" className="flex items-center gap-3 group">
          <div className="h-24 w-auto overflow-hidden group-hover:scale-105 transition-transform">
             <img src={goatLogo} alt="Goatlist" className="w-full h-full object-contain" />
          </div>
          <span className="font-heading font-bold text-2xl tracking-tighter text-foreground group-hover:text-primary transition-colors">
            Goatlist
          </span>
        </Link>

        {/* Search Bar - Desktop */}
        <SearchBar className="hidden md:block flex-1 max-w-md" />

        {/* Actions */}
        <div className="flex items-center gap-2 sm:gap-4">
          
          {/* Create Button - Desktop */}
          <div className="hidden sm:block">
            <CreateDialog />
          </div>

          {/* REKO Balance */}
          <div className="hidden sm:flex items-center gap-2 bg-foreground text-background px-4 py-2 rounded-full border border-border shadow-sm">
            <img src={rekoIcon} alt="REKO" className="w-5 h-5" />
            <span className="font-mono font-bold text-sm">{currentUser.rekoBalance} REKO</span>
          </div>

          {/* Feedback Button */}
          <Button
            variant="ghost"
            size="icon"
            className="hidden md:flex relative hover:bg-primary/10 hover:text-primary"
            onClick={() => setFeedbackOpen(true)}
            title="Share feedback"
            data-testid="button-feedback"
          >
            <MessageSquarePlus className="h-5 w-5" />
          </Button>

          {/* Keyboard Shortcuts hint */}
          <Button
            variant="ghost"
            size="icon"
            className="hidden md:flex relative hover:bg-primary/10 hover:text-primary"
            onClick={() => setShortcutsOpen(true)}
            title="Keyboard shortcuts (?)"
            data-testid="button-keyboard-shortcuts"
          >
            <Keyboard className="h-5 w-5" />
          </Button>

          {/* Theme Toggle */}
          <ThemeToggle />

          {/* Activity Feed Bell */}
          <Link href="/activity">
            <Button variant="ghost" size="icon" className="relative hover:bg-primary/10 hover:text-primary" data-testid="nav-activity">
              <Bell className="h-5 w-5" />
              {activityUnread > 0 && (
                <span className="absolute top-1 right-1 h-4 w-4 bg-primary text-primary-foreground text-[9px] font-bold rounded-full flex items-center justify-center">
                  {activityUnread > 9 ? "9+" : activityUnread}
                </span>
              )}
            </Button>
          </Link>

          {/* Direct Messages */}
          {(() => {
            const unread = mockConversations.reduce((n, c) => n + c.unreadCount, 0);
            return (
              <Link href="/messages">
                <Button variant="ghost" size="icon" className="relative hover:bg-primary/10 hover:text-primary" data-testid="nav-messages">
                  <MessageSquare className="h-5 w-5" />
                  {unread > 0 && (
                    <span className="absolute top-1 right-1 h-4 w-4 bg-primary text-primary-foreground text-[9px] font-bold rounded-full flex items-center justify-center">
                      {unread}
                    </span>
                  )}
                </Button>
              </Link>
            );
          })()}

          {/* Chat with AI */}
          <Link href="/chat">
            <Button variant="ghost" size="icon" className="relative hover:bg-primary/10 hover:text-primary" data-testid="nav-chat">
              <MessageCircle className="h-6 w-6" />
            </Button>
          </Link>

          {/* I'm Hungry */}
          <Link href="/hungry">
            <Button
              variant="ghost"
              size="icon"
              className="relative hover:bg-primary/10 hover:text-primary"
              title="I'm Hungry"
              data-testid="nav-hungry"
            >
              <Utensils className="h-5 w-5" />
            </Button>
          </Link>

          <Button variant="ghost" size="icon" className="relative hover:bg-primary/10 hover:text-primary">
            <ShoppingBag className="h-6 w-6" />
            <span className="absolute top-1 right-1 h-2.5 w-2.5 bg-primary border-2 border-background rounded-full"></span>
          </Button>

          {/* Mobile Menu Toggle */}
          <Button variant="ghost" size="icon" className="md:hidden" onClick={() => setIsMenuOpen(!isMenuOpen)}>
            {isMenuOpen ? <X className="h-6 w-6" /> : <Menu className="h-6 w-6" />}
          </Button>

          {/* Profile Avatar — always rightmost */}
          <Link href="/profile">
            <Avatar className="h-10 w-10 border-2 border-border cursor-pointer hover:ring-2 ring-primary transition-all" data-testid="nav-profile-avatar">
              <AvatarImage src={currentUser.avatar} />
              <AvatarFallback>AR</AvatarFallback>
            </Avatar>
          </Link>
        </div>
      </div>

      <KeyboardShortcutsModal open={shortcutsOpen} onClose={() => setShortcutsOpen(false)} />
      <FeedbackModal open={feedbackOpen} onClose={() => setFeedbackOpen(false)} />

      {/* Mobile Menu */}
      {isMenuOpen && (
        <div className="md:hidden p-4 border-t-2 border-border bg-background animate-in slide-in-from-top-5 absolute w-full shadow-xl z-50">
          <div className="flex flex-col gap-4">
            <SearchBar />
            <div className="flex items-center justify-between p-4 bg-foreground text-background rounded-lg">
               <div className="flex items-center gap-2">
                  <img src={rekoIcon} alt="REKO" className="w-6 h-6" />
                  <span className="font-bold">My Balance</span>
               </div>
               <span className="font-mono text-primary font-bold text-lg">{currentUser.rekoBalance} REKO</span>
            </div>
            <div className="w-full">
              <CreateDialog />
            </div>
          </div>
        </div>
      )}
    </nav>
  );
}

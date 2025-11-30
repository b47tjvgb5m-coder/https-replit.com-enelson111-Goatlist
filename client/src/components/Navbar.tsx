import { Link } from "wouter";
import { Search, ShoppingBag, Menu, X, Wallet } from "lucide-react";
import { useState } from "react";
import { Button } from "@/components/ui/button";
import { currentUser } from "@/lib/mockData";
import logoImg from "@assets/generated_images/minimalist_logo_icon_for_a_goat.png";
import rekoIcon from "@assets/generated_images/token_icon_for_reko_currency.png";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Input } from "@/components/ui/input";

import { CreateDialog } from "./CreateDialog";

export function Navbar() {
  const [isMenuOpen, setIsMenuOpen] = useState(false);

  return (
    <nav className="sticky top-0 z-50 w-full border-b bg-background/80 backdrop-blur-md">
      <div className="container mx-auto px-4 h-16 flex items-center justify-between gap-4">
        {/* Logo */}
        <Link href="/">
          <a className="flex items-center gap-2 group">
            <div className="h-8 w-8 bg-black rounded-full overflow-hidden p-1 group-hover:scale-105 transition-transform">
               <img src={logoImg} alt="Goatlist" className="w-full h-full object-contain invert" />
            </div>
            <span className="font-heading font-bold text-xl tracking-tight hidden sm:inline-block">
              GOATLIST
            </span>
          </a>
        </Link>

        {/* Search Bar - Desktop */}
        <div className="hidden md:flex flex-1 max-w-md relative">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
          <Input 
            placeholder="Search creators, products, kits..." 
            className="pl-10 bg-secondary/50 border-none focus-visible:ring-primary"
          />
        </div>

        {/* Actions */}
        <div className="flex items-center gap-2 sm:gap-4">
          
          {/* Create Button - Desktop */}
          <div className="hidden sm:block">
            <CreateDialog />
          </div>

          {/* REKO Balance */}
          <div className="hidden sm:flex items-center gap-2 bg-secondary/50 px-3 py-1.5 rounded-full border border-white/10">
            <img src={rekoIcon} alt="REKO" className="w-5 h-5" />
            <span className="font-mono font-bold text-sm text-primary">{currentUser.rekoBalance} REKO</span>
          </div>

          <Button variant="ghost" size="icon" className="relative">
            <ShoppingBag className="h-5 w-5" />
            <span className="absolute top-1 right-1 h-2 w-2 bg-primary rounded-full animate-pulse"></span>
          </Button>

          <div className="hidden sm:block">
             <Link href="/profile">
               <Avatar className="h-8 w-8 border border-border cursor-pointer hover:ring-2 ring-primary transition-all">
                  <AvatarImage src={currentUser.avatar} />
                  <AvatarFallback>AR</AvatarFallback>
               </Avatar>
             </Link>
          </div>

          {/* Mobile Menu Toggle */}
          <Button variant="ghost" size="icon" className="md:hidden" onClick={() => setIsMenuOpen(!isMenuOpen)}>
            {isMenuOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </Button>
        </div>
      </div>

      {/* Mobile Menu */}
      {isMenuOpen && (
        <div className="md:hidden p-4 border-t bg-background animate-in slide-in-from-top-5">
          <div className="flex flex-col gap-4">
             <div className="relative">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
              <Input 
                placeholder="Search..." 
                className="pl-10 bg-secondary/50"
              />
            </div>
            <div className="flex items-center justify-between p-3 bg-secondary/30 rounded-lg">
               <div className="flex items-center gap-2">
                  <img src={rekoIcon} alt="REKO" className="w-6 h-6" />
                  <span className="font-bold">My Balance</span>
               </div>
               <span className="font-mono text-primary font-bold">{currentUser.rekoBalance} REKO</span>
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

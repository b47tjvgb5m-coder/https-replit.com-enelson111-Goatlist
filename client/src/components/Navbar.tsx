import { Link } from "wouter";
import { Search, ShoppingBag, Menu, X, Wallet } from "lucide-react";
import { useState } from "react";
import { Button } from "@/components/ui/button";
import { currentUser } from "@/lib/mockData";
import goatLogo from "@assets/official_logo.png";
import rekoIcon from "@assets/generated_images/token_icon_for_reko_currency.png";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Input } from "@/components/ui/input";
import { CreateDialog } from "./CreateDialog";
import { ThemeToggle } from "./ThemeToggle";

export function Navbar() {
  const [isMenuOpen, setIsMenuOpen] = useState(false);

  return (
    <nav className="sticky top-0 z-50 w-full border-b-2 border-border bg-background">
      <div className="container mx-auto px-4 h-20 flex items-center justify-between gap-4">
        {/* Logo */}
        <Link href="/" className="flex items-center gap-3 group">
          <div className="h-12 w-auto overflow-hidden group-hover:scale-105 transition-transform">
             <img src={goatLogo} alt="Goatlist" className="w-full h-full object-contain dark:invert" />
          </div>
          <span className="font-heading font-bold text-2xl tracking-tighter text-foreground group-hover:text-primary transition-colors">
            Goatlist
          </span>
        </Link>

        {/* Search Bar - Desktop */}
        <div className="hidden md:flex flex-1 max-w-md relative">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-gray-400" />
          <Input 
            placeholder="Search creators, products, kits..." 
            className="pl-10 bg-gray-100 border-none focus-visible:ring-2 focus-visible:ring-primary h-11 rounded-lg"
          />
        </div>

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

          {/* Theme Toggle */}
          <ThemeToggle />

          <Button variant="ghost" size="icon" className="relative hover:bg-primary/10 hover:text-primary">
            <ShoppingBag className="h-6 w-6" />
            <span className="absolute top-1 right-1 h-2.5 w-2.5 bg-primary border-2 border-background rounded-full"></span>
          </Button>

          <div className="hidden sm:block">
             <Link href="/profile">
               <Avatar className="h-10 w-10 border-2 border-border cursor-pointer hover:ring-2 ring-primary transition-all">
                  <AvatarImage src={currentUser.avatar} />
                  <AvatarFallback>AR</AvatarFallback>
               </Avatar>
             </Link>
          </div>

          {/* Mobile Menu Toggle */}
          <Button variant="ghost" size="icon" className="md:hidden" onClick={() => setIsMenuOpen(!isMenuOpen)}>
            {isMenuOpen ? <X className="h-6 w-6" /> : <Menu className="h-6 w-6" />}
          </Button>
        </div>
      </div>

      {/* Mobile Menu */}
      {isMenuOpen && (
        <div className="md:hidden p-4 border-t-2 border-border bg-background animate-in slide-in-from-top-5 absolute w-full shadow-xl z-50">
          <div className="flex flex-col gap-4">
             <div className="relative">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
              <Input 
                placeholder="Search..." 
                className="pl-10 bg-muted h-11"
              />
            </div>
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

import { Link, useLocation } from "wouter";
import { Home, Tv, MessageSquare, User, PlusCircle } from "lucide-react";
import { cn } from "@/lib/utils";
import { mockConversations } from "@/lib/mockData";

const UNREAD = mockConversations.reduce((n, c) => n + c.unreadCount, 0);

const navItems = [
  { path: "/", icon: Home, label: "Home" },
  { path: "/goatnow", icon: Tv, label: "GoatNow" },
  { path: "/create", icon: PlusCircle, label: "Create", isCenter: true },
  { path: "/messages", icon: MessageSquare, label: "Messages", badge: UNREAD },
  { path: "/profile", icon: User, label: "Profile" },
];

export function BottomNav() {
  const [location] = useLocation();

  return (
    <nav className="fixed bottom-0 left-0 right-0 z-50 bg-background border-t-2 border-border md:hidden">
      <div className="flex items-center justify-around h-16 px-2">
        {navItems.map((item) => {
          const isActive = location === item.path;
          const Icon = item.icon;
          
          if (item.isCenter) {
            return (
              <Link key={item.path} href={item.path}>
                <button
                  data-testid={`nav-${item.label.toLowerCase()}`}
                  className="flex items-center justify-center w-14 h-14 -mt-6 bg-primary rounded-full border-4 border-white shadow-lg hover:bg-primary/90 transition-all hover:scale-105"
                >
                  <Icon className="w-6 h-6 text-white" />
                </button>
              </Link>
            );
          }
          
          return (
            <Link key={item.path} href={item.path}>
              <button
                data-testid={`nav-${item.label.toLowerCase()}`}
                className={cn(
                  "flex flex-col items-center justify-center gap-1 px-4 py-2 transition-colors",
                  isActive ? "text-primary" : "text-muted-foreground hover:text-foreground"
                )}
              >
                <div className="relative">
                  <Icon className={cn("w-5 h-5", isActive && "stroke-[2.5]")} />
                  {'badge' in item && item.badge > 0 && (
                    <span className="absolute -top-1.5 -right-1.5 w-4 h-4 bg-primary text-primary-foreground text-[9px] font-bold rounded-full flex items-center justify-center">
                      {item.badge}
                    </span>
                  )}
                </div>
                <span className="text-[10px] font-medium">{item.label}</span>
              </button>
            </Link>
          );
        })}
      </div>
    </nav>
  );
}

import { Switch, Route } from "wouter";
import { queryClient } from "./lib/queryClient";
import { QueryClientProvider } from "@tanstack/react-query";
import { ThemeProvider } from "next-themes";
import { Toaster } from "@/components/ui/toaster";
import { TooltipProvider } from "@/components/ui/tooltip";
import NotFound from "@/pages/not-found";
import Home from "@/pages/Home";
import KitDetail from "@/pages/KitDetail";
import Profile from "@/pages/Profile";
import MyGoatlist from "@/pages/MyGoatlist";
import Search from "@/pages/Search";
import Create from "@/pages/Create";
import Hungry from "@/pages/Hungry";
import Chat from "@/pages/Chat";
import Whitepaper from "@/pages/Whitepaper";
import Deck from "@/pages/Deck";
import RanksLocation from "@/pages/RanksLocation";

function Router() {
  return (
    <Switch>
      <Route path="/" component={Home}/>
      <Route path="/profile" component={Profile}/>
      <Route path="/kit/:id" component={KitDetail} />
      <Route path="/lists" component={MyGoatlist} />
      <Route path="/search" component={Search} />
      <Route path="/create" component={Create} />
      <Route path="/create/kit" component={Create} />
      <Route path="/create/rank" component={Create} />
      <Route path="/create/battle" component={Create} />
      <Route path="/hungry" component={Hungry} />
      <Route path="/chat" component={Chat} />
      <Route path="/chat/:conversationId" component={Chat} />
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
          <Router />
        </TooltipProvider>
      </QueryClientProvider>
    </ThemeProvider>
  );
}

export default App;

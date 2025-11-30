import { Navbar } from "@/components/Navbar";
import { Hero } from "@/components/Hero";
import { KitCard } from "@/components/KitCard";
import { kits } from "@/lib/mockData";
import { Button } from "@/components/ui/button";
import { ArrowRight } from "lucide-react";

export default function Home() {
  return (
    <div className="min-h-screen bg-background font-sans text-foreground selection:bg-primary/20">
      <Navbar />
      <main>
        <Hero />
        
        <div className="container mx-auto px-4 py-16">
          <div className="flex items-center justify-between mb-8">
            <div>
              <h2 className="text-3xl font-heading font-bold mb-2">Trending Goatkits</h2>
              <p className="text-muted-foreground">The most popular collections this week</p>
            </div>
            <Button variant="ghost" className="hidden sm:flex gap-2 text-primary hover:text-primary/80">
              View All <ArrowRight className="w-4 h-4" />
            </Button>
          </div>
          
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-8">
            {kits.map(kit => (
              <KitCard key={kit.id} kit={kit} />
            ))}
          </div>
        </div>

        {/* How it works section */}
        <section className="bg-secondary/30 py-20 border-y border-border">
          <div className="container mx-auto px-4">
            <div className="text-center max-w-2xl mx-auto mb-16">
              <h2 className="text-3xl md:text-4xl font-heading font-bold mb-4">Shop, Share, Earn</h2>
              <p className="text-muted-foreground text-lg">
                Goatlist isn't just a marketplace. It's a community where your taste pays off.
              </p>
            </div>

            <div className="grid md:grid-cols-3 gap-8">
              {[
                {
                  title: "Curate Kits",
                  desc: "Group your favorite products into themed Goatkits to share with your followers.",
                  icon: "🎨"
                },
                {
                  title: "Earn REKO",
                  desc: "Get rewarded with REKO tokens whenever someone shops from your lists.",
                  icon: "🪙"
                },
                {
                  title: "Asset-Lite",
                  desc: "We handle the logistics via FBA. You never have to touch inventory.",
                  icon: "📦"
                }
              ].map((item, i) => (
                <div key={i} className="bg-background p-8 rounded-2xl border border-border shadow-sm hover:shadow-md transition-shadow">
                  <div className="text-4xl mb-4">{item.icon}</div>
                  <h3 className="text-xl font-bold font-heading mb-2">{item.title}</h3>
                  <p className="text-muted-foreground">{item.desc}</p>
                </div>
              ))}
            </div>
          </div>
        </section>
      </main>
      
      <footer className="bg-black text-white py-12">
        <div className="container mx-auto px-4 flex flex-col md:flex-row justify-between items-center gap-6">
          <div className="font-heading font-bold text-2xl tracking-tight">GOATLIST</div>
          <div className="text-sm text-gray-400">© 2025 Goatlist. All rights reserved.</div>
        </div>
      </footer>
    </div>
  );
}

import { useRoute } from "wouter";
import { kits } from "@/lib/mockData";
import { Navbar } from "@/components/Navbar";
import { Button } from "@/components/ui/button";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { ArrowLeft, Heart, Share2, ShoppingCart, ExternalLink } from "lucide-react";
import { Link } from "wouter";
import rekoIcon from "@assets/generated_images/token_icon_for_reko_currency.png";
import { motion } from "framer-motion";

export default function KitDetail() {
  const [, params] = useRoute("/kit/:id");
  const kitId = params?.id;
  const kit = kits.find(k => k.id === kitId);

  if (!kit) {
    return <div className="p-8 text-center">Kit not found</div>;
  }

  return (
    <div className="min-h-screen bg-background font-sans text-foreground">
      <Navbar />
      
      <main className="container mx-auto px-4 py-8">
        {/* Back Button */}
        <Link href="/">
          <a className="inline-flex items-center text-sm text-muted-foreground hover:text-foreground mb-6 transition-colors">
            <ArrowLeft className="w-4 h-4 mr-1" /> Back to Kits
          </a>
        </Link>

        {/* Kit Header */}
        <div className="grid md:grid-cols-[2fr_1fr] gap-8 mb-12">
          <div>
            <div className="flex gap-2 mb-4">
              {kit.tags.map(tag => (
                <Badge key={tag} variant="outline" className="bg-background text-muted-foreground">
                  #{tag}
                </Badge>
              ))}
            </div>
            
            <h1 className="text-4xl md:text-5xl font-heading font-bold mb-4 leading-tight">
              {kit.title}
            </h1>
            <p className="text-xl text-muted-foreground mb-6 max-w-2xl">
              {kit.description}
            </p>

            <div className="flex items-center gap-4">
              <div className="flex items-center gap-3 p-2 pr-4 rounded-full bg-secondary/50 border border-border">
                <Avatar className="h-10 w-10">
                  <AvatarImage src={kit.creator.avatar} />
                  <AvatarFallback>CN</AvatarFallback>
                </Avatar>
                <div className="flex flex-col">
                  <span className="text-xs text-muted-foreground">Curated by</span>
                  <span className="font-bold text-sm">{kit.creator.name}</span>
                </div>
              </div>
              
              <div className="h-8 w-px bg-border" />
              
              <Button variant="outline" size="sm" className="gap-2 rounded-full">
                <Heart className="w-4 h-4" /> {kit.likes}
              </Button>
              <Button variant="outline" size="sm" className="gap-2 rounded-full">
                <Share2 className="w-4 h-4" /> Share
              </Button>
            </div>
          </div>
          
          {/* Kit Stats / Summary Card */}
          <div className="bg-secondary/20 rounded-2xl p-6 border border-border h-fit">
            <h3 className="font-heading font-bold text-lg mb-4">Kit Summary</h3>
            <div className="space-y-4">
              <div className="flex justify-between items-center">
                <span className="text-muted-foreground">Total Products</span>
                <span className="font-bold">{kit.products.length}</span>
              </div>
              <div className="flex justify-between items-center">
                 <span className="text-muted-foreground">Total Value</span>
                 <span className="font-bold">${kit.products.reduce((acc, p) => acc + p.price, 0)}</span>
              </div>
               <div className="flex justify-between items-center pt-4 border-t border-border">
                 <span className="text-muted-foreground flex items-center gap-2">
                    Potential Earnings 
                    <img src={rekoIcon} className="w-4 h-4" />
                 </span>
                 <span className="font-bold text-primary text-lg">
                    +{kit.products.reduce((acc, p) => acc + p.rekoReward, 0)} REKO
                 </span>
              </div>
            </div>
          </div>
        </div>

        {/* Products List */}
        <h2 className="text-2xl font-heading font-bold mb-6">Included Products</h2>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {kit.products.map((product, index) => (
            <motion.div 
              key={product.id}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: index * 0.1 }}
              className="group bg-card border border-border rounded-xl overflow-hidden hover:shadow-lg transition-all duration-300 flex flex-col"
            >
              <div className="aspect-square relative bg-white overflow-hidden p-6 flex items-center justify-center">
                 <img 
                  src={product.image} 
                  alt={product.name}
                  className="w-full h-full object-contain group-hover:scale-105 transition-transform duration-500"
                />
                <div className="absolute top-3 right-3 bg-black/80 backdrop-blur-md text-white text-xs font-bold px-2 py-1 rounded-md flex items-center gap-1">
                   <img src={rekoIcon} className="w-3 h-3" />
                   +{product.rekoReward}
                </div>
              </div>
              
              <div className="p-5 flex flex-col flex-grow">
                <div className="text-xs text-muted-foreground mb-1 font-medium uppercase tracking-wider">{product.brand}</div>
                <h3 className="font-heading font-bold text-lg mb-2 line-clamp-1">{product.name}</h3>
                <p className="text-sm text-muted-foreground mb-4 line-clamp-2 flex-grow">
                  {product.description}
                </p>
                
                <div className="flex items-center justify-between pt-4 border-t border-border mt-auto">
                  <span className="font-bold text-xl">${product.price}</span>
                  <Button size="sm" className="gap-2 rounded-full bg-orange-500 hover:bg-orange-600 text-white border-none">
                    Buy on Amazon <ExternalLink className="w-3 h-3" />
                  </Button>
                </div>
              </div>
            </motion.div>
          ))}
        </div>
      </main>
    </div>
  );
}

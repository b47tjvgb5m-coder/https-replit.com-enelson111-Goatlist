import { Button } from "@/components/ui/button";
import { ArrowRight, Sparkles } from "lucide-react";
import heroBg from "@assets/generated_images/modern_social_commerce_hero_banner_with_lifestyle_items.png";
import { motion } from "framer-motion";

export function Hero() {
  return (
    <section className="relative w-full h-[500px] md:h-[600px] overflow-hidden flex items-center">
      {/* Background Image with Overlay */}
      <div className="absolute inset-0 z-0">
        <img 
          src={heroBg} 
          alt="Hero Background" 
          className="w-full h-full object-cover"
        />
        <div className="absolute inset-0 bg-gradient-to-r from-black/80 via-black/50 to-transparent" />
      </div>

      {/* Content */}
      <div className="container mx-auto px-4 relative z-10 text-white">
        <motion.div 
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6 }}
          className="max-w-2xl"
        >
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-white/10 backdrop-blur-md border border-white/20 mb-6">
            <Sparkles className="w-4 h-4 text-yellow-400" />
            <span className="text-sm font-medium">Earn REKO tokens with every purchase</span>
          </div>
          
          <h1 className="text-5xl md:text-7xl font-heading font-bold leading-tight mb-6">
            Curate the <br />
            <span className="text-transparent bg-clip-text bg-gradient-to-r from-violet-400 to-indigo-400">
              Greatest of All Time
            </span>
          </h1>
          
          <p className="text-lg md:text-xl text-gray-300 mb-8 max-w-lg">
            Discover authentic recommendations from your favorite creators. 
            Shop the best gear, fashion, and tech—all in one place.
          </p>
          
          <div className="flex flex-col sm:flex-row gap-4">
            <Button size="lg" className="bg-white text-black hover:bg-gray-200 font-bold text-md h-12 px-8 rounded-full">
              Explore Kits
            </Button>
            <Button size="lg" variant="outline" className="bg-white/5 text-white border-white/20 hover:bg-white/10 h-12 px-8 rounded-full gap-2">
              Start Curating <ArrowRight className="w-4 h-4" />
            </Button>
          </div>
        </motion.div>
      </div>
    </section>
  );
}

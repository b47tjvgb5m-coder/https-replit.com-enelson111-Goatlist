import { Button } from "@/components/ui/button";
import { ArrowRight, Sparkles } from "lucide-react";
import heroBg from "@assets/generated_images/modern_social_commerce_hero_banner_with_lifestyle_items.png";
import { motion } from "framer-motion";

export function Hero() {
  return (
    <section className="relative w-full min-h-[600px] flex items-center bg-white border-b border-border overflow-hidden">
      {/* Orange Accent Shape */}
      <div className="absolute top-0 right-0 w-2/3 h-full bg-primary/10 -skew-x-12 translate-x-1/4 z-0" />
      
      <div className="container mx-auto px-4 relative z-10 grid md:grid-cols-2 gap-12 items-center">
        
        {/* Text Content */}
        <motion.div 
          initial={{ opacity: 0, x: -20 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ duration: 0.6 }}
          className="text-left"
        >
          <h1 className="text-6xl md:text-8xl font-heading font-bold leading-[0.9] mb-6 tracking-tighter text-black">
            POWER<br/> 
            TO THE<br/> 
            <span className="text-primary">PEOPLE</span>
          </h1>
          
          <div className="flex items-center gap-4 mb-8">
            <div className="h-1 w-12 bg-black" />
            <p className="text-2xl md:text-3xl font-bold text-black/80 uppercase tracking-wide">
              Reko, Post, Earn
            </p>
          </div>
          
          <p className="text-lg text-gray-600 mb-8 max-w-md leading-relaxed">
            The social commerce platform where your taste pays the bills. Join the revolution and start earning from your recommendations.
          </p>
          
          <div className="flex flex-col sm:flex-row gap-4">
            <Button size="lg" className="bg-black text-white hover:bg-black/80 font-bold text-lg h-14 px-10 rounded-none uppercase tracking-wider shadow-[4px_4px_0px_0px_rgba(250,126,30,1)] hover:translate-y-1 hover:shadow-none transition-all">
              Start Earning
            </Button>
            <Button size="lg" variant="outline" className="bg-transparent border-2 border-black text-black hover:bg-black/5 h-14 px-10 rounded-none uppercase font-bold tracking-wider">
              Explore Kits
            </Button>
          </div>
        </motion.div>

        {/* Hero Image/Graphic */}
        <motion.div 
          initial={{ opacity: 0, scale: 0.9 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ duration: 0.6, delay: 0.2 }}
          className="relative hidden md:block"
        >
           <div className="relative z-10 rounded-2xl overflow-hidden border-4 border-black shadow-[8px_8px_0px_0px_rgba(250,126,30,1)]">
             <img 
               src={heroBg} 
               alt="Goatlist Lifestyle" 
               className="w-full h-[500px] object-cover grayscale hover:grayscale-0 transition-all duration-500"
             />
             <div className="absolute bottom-0 left-0 right-0 bg-black/80 backdrop-blur-sm p-6 text-white">
                <div className="flex items-center justify-between">
                   <div>
                     <div className="text-xs text-primary font-bold uppercase mb-1">Trending Now</div>
                     <div className="font-heading font-bold text-xl">Streetwear Essentials</div>
                   </div>
                   <div className="bg-primary text-white font-bold px-3 py-1 text-sm rounded-full">
                     +50 REKO
                   </div>
                </div>
             </div>
           </div>
           
           {/* Decorative Elements */}
           <div className="absolute -top-6 -right-6 w-24 h-24 bg-primary rounded-full blur-2xl opacity-50" />
           <div className="absolute -bottom-8 -left-8 w-32 h-32 bg-black/5 rounded-full blur-xl" />
        </motion.div>

      </div>
    </section>
  );
}

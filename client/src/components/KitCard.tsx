import { Kit } from "@/lib/mockData";
import { Card, CardContent, CardFooter, CardHeader } from "@/components/ui/card";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Heart, Share2 } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { motion } from "framer-motion";

import { Link } from "wouter";

interface KitCardProps {
  kit: Kit;
}

export function KitCard({ kit }: KitCardProps) {
  return (
    <Link href={`/kit/${kit.id}`}>
      <motion.div
        whileHover={{ y: -5 }}
        transition={{ duration: 0.2 }}
      >
        <Card className="overflow-hidden border-border/50 h-full flex flex-col group cursor-pointer hover:shadow-xl hover:shadow-primary/5 transition-all duration-300">
        {/* Image Grid Preview */}
        <div className="aspect-[4/3] grid grid-cols-2 gap-0.5 bg-secondary relative group-hover:opacity-90 transition-opacity">
          {kit.products.slice(0, 4).map((product, idx) => (
            <div key={product.id} className="relative overflow-hidden bg-white">
               <img 
                src={product.image} 
                alt={product.name} 
                className="w-full h-full object-cover"
              />
            </div>
          ))}
          {/* If less than 4 products, fill with placeholder or color */}
          {kit.products.length < 4 && Array.from({ length: 4 - kit.products.length }).map((_, i) => (
             <div key={`empty-${i}`} className="bg-secondary/50" />
          ))}
          
          <div className="absolute top-3 right-3 bg-black/60 backdrop-blur-md text-white px-2 py-1 rounded text-xs font-bold">
            {kit.products.length} Items
          </div>
        </div>

        <CardHeader className="p-4 pb-2">
          <div className="flex items-start justify-between gap-2">
            <div>
              <h3 className="font-heading font-bold text-lg leading-tight group-hover:text-primary transition-colors">
                {kit.title}
              </h3>
              <div className="flex flex-wrap gap-1 mt-2">
                {kit.tags.map(tag => (
                  <Badge key={tag} variant="secondary" className="text-[10px] px-1.5 py-0 h-5 bg-secondary text-secondary-foreground">
                    #{tag}
                  </Badge>
                ))}
              </div>
            </div>
          </div>
        </CardHeader>

        <CardContent className="p-4 pt-2 flex-grow">
          <p className="text-sm text-muted-foreground line-clamp-2">
            {kit.description}
          </p>
        </CardContent>

        <CardFooter className="p-4 pt-0 border-t border-border/50 mt-auto flex items-center justify-between bg-secondary/20">
          <div className="flex items-center gap-2 mt-3 mb-3">
            <Avatar className="h-6 w-6">
              <AvatarImage src={kit.creator.avatar} />
              <AvatarFallback>{kit.creator.name[0]}</AvatarFallback>
            </Avatar>
            <span className="text-xs font-medium text-foreground/80">{kit.creator.handle}</span>
          </div>
          
          <div className="flex items-center gap-3 text-muted-foreground">
            <div className="flex items-center gap-1 text-xs hover:text-red-500 transition-colors">
              <Heart className="w-3.5 h-3.5" />
              <span>{kit.likes}</span>
            </div>
          </div>
        </CardFooter>
      </Card>
      </motion.div>
    </Link>
  );
}

import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { cn } from "@/lib/utils";
import { motion, AnimatePresence } from "framer-motion";
import { Swords, Flame, Trophy, Zap } from "lucide-react";

interface BattleOption {
  id: string;
  name: string;
  image?: string;
  votes: number;
}

interface GoatBattleProps {
  id: string;
  title: string;
  category: string;
  optionA: BattleOption;
  optionB: BattleOption;
  onVote?: (battleId: string, optionId: string) => void;
}

export function GoatBattle({ id, title, category, optionA, optionB, onVote }: GoatBattleProps) {
  const [selectedOption, setSelectedOption] = useState<string | null>(null);
  const [isAnimating, setIsAnimating] = useState(false);
  
  const totalVotes = optionA.votes + optionB.votes;
  const percentA = totalVotes > 0 ? Math.round((optionA.votes / totalVotes) * 100) : 50;
  const percentB = totalVotes > 0 ? Math.round((optionB.votes / totalVotes) * 100) : 50;

  const handleVote = (optionId: string) => {
    if (selectedOption) return;
    
    setIsAnimating(true);
    setSelectedOption(optionId);
    
    setTimeout(() => {
      setIsAnimating(false);
      onVote?.(id, optionId);
    }, 600);
  };

  return (
    <div className="bg-card rounded-2xl border-2 border-black overflow-hidden shadow-lg">
      <div className="bg-gradient-to-r from-red-500 to-orange-500 p-3 flex items-center justify-between">
        <div className="flex items-center gap-2">
          <Swords className="w-5 h-5 text-white" />
          <span className="font-heading font-bold text-white">GoatBattle</span>
        </div>
        <Badge className="bg-white/20 text-white border-none">
          {category}
        </Badge>
      </div>

      <div className="p-4">
        <h3 className="font-heading font-bold text-lg text-center mb-4">{title}</h3>
        
        <div className="flex items-center gap-4">
          <motion.button
            data-testid={`battle-option-${optionA.id}`}
            whileHover={!selectedOption ? { scale: 1.02 } : {}}
            whileTap={!selectedOption ? { scale: 0.98 } : {}}
            className={cn(
              "flex-1 p-4 rounded-xl border-2 transition-all relative overflow-hidden",
              selectedOption === optionA.id 
                ? "border-primary bg-primary/5 ring-2 ring-primary" 
                : selectedOption 
                  ? "border-gray-200 opacity-60"
                  : "border-gray-200 hover:border-primary/50 cursor-pointer"
            )}
            onClick={() => handleVote(optionA.id)}
            disabled={!!selectedOption}
          >
            <AnimatePresence>
              {selectedOption && (
                <motion.div
                  initial={{ width: 0 }}
                  animate={{ width: `${percentA}%` }}
                  className="absolute inset-y-0 left-0 bg-primary/10"
                  transition={{ duration: 0.6, ease: "easeOut" }}
                />
              )}
            </AnimatePresence>
            
            <div className="relative z-10">
              <div className="text-3xl mb-2 text-center">
                {optionA.image ? (
                  <img src={optionA.image} alt={optionA.name} className="w-12 h-12 mx-auto rounded-lg object-cover" />
                ) : (
                  "👟"
                )}
              </div>
              <p className="font-medium text-sm text-center">{optionA.name}</p>
              
              {selectedOption && (
                <motion.div 
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  className="mt-2 text-center"
                >
                  <span className="text-2xl font-bold text-primary">{percentA}%</span>
                  <p className="text-xs text-muted-foreground">{optionA.votes + (selectedOption === optionA.id ? 1 : 0)} votes</p>
                </motion.div>
              )}
            </div>
            
            {selectedOption === optionA.id && percentA >= percentB && (
              <motion.div
                initial={{ scale: 0 }}
                animate={{ scale: 1 }}
                className="absolute top-2 right-2"
              >
                <Trophy className="w-5 h-5 text-yellow-500" />
              </motion.div>
            )}
          </motion.button>

          <div className="flex flex-col items-center">
            <div className={cn(
              "w-12 h-12 rounded-full bg-gradient-to-br from-red-500 to-orange-500 flex items-center justify-center",
              isAnimating && "animate-pulse"
            )}>
              <Zap className="w-6 h-6 text-white" />
            </div>
            <span className="text-xs font-bold text-muted-foreground mt-1">VS</span>
          </div>

          <motion.button
            data-testid={`battle-option-${optionB.id}`}
            whileHover={!selectedOption ? { scale: 1.02 } : {}}
            whileTap={!selectedOption ? { scale: 0.98 } : {}}
            className={cn(
              "flex-1 p-4 rounded-xl border-2 transition-all relative overflow-hidden",
              selectedOption === optionB.id 
                ? "border-primary bg-primary/5 ring-2 ring-primary" 
                : selectedOption 
                  ? "border-gray-200 opacity-60"
                  : "border-gray-200 hover:border-primary/50 cursor-pointer"
            )}
            onClick={() => handleVote(optionB.id)}
            disabled={!!selectedOption}
          >
            <AnimatePresence>
              {selectedOption && (
                <motion.div
                  initial={{ width: 0 }}
                  animate={{ width: `${percentB}%` }}
                  className="absolute inset-y-0 left-0 bg-primary/10"
                  transition={{ duration: 0.6, ease: "easeOut" }}
                />
              )}
            </AnimatePresence>
            
            <div className="relative z-10">
              <div className="text-3xl mb-2 text-center">
                {optionB.image ? (
                  <img src={optionB.image} alt={optionB.name} className="w-12 h-12 mx-auto rounded-lg object-cover" />
                ) : (
                  "👟"
                )}
              </div>
              <p className="font-medium text-sm text-center">{optionB.name}</p>
              
              {selectedOption && (
                <motion.div 
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  className="mt-2 text-center"
                >
                  <span className="text-2xl font-bold text-primary">{percentB}%</span>
                  <p className="text-xs text-muted-foreground">{optionB.votes + (selectedOption === optionB.id ? 1 : 0)} votes</p>
                </motion.div>
              )}
            </div>
            
            {selectedOption === optionB.id && percentB >= percentA && (
              <motion.div
                initial={{ scale: 0 }}
                animate={{ scale: 1 }}
                className="absolute top-2 right-2"
              >
                <Trophy className="w-5 h-5 text-yellow-500" />
              </motion.div>
            )}
          </motion.button>
        </div>

        <div className="mt-4 text-center">
          {selectedOption ? (
            <div className="flex items-center justify-center gap-2 text-sm">
              <Flame className="w-4 h-4 text-primary" />
              <span className="text-muted-foreground">Your vote is in! +15 REKO earned</span>
            </div>
          ) : (
            <p className="text-sm text-muted-foreground">
              Vote. Defend. Battle. <span className="text-primary font-medium">Earn 15 REKO</span>
            </p>
          )}
        </div>
      </div>
    </div>
  );
}

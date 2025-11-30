import { useState } from "react";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import { motion } from "framer-motion";
import { Trophy } from "lucide-react";
import { useVoteOnRank } from "@/lib/hooks";

interface GoatRankOption {
  id: string;
  text: string;
  votes: number;
  percentage: number;
}

interface GoatRankProps {
  title: string;
  options: GoatRankOption[];
  rankId?: string;
}

// Temporary hardcoded user ID - in real app this would come from auth context
const CURRENT_USER_ID = "placeholder-user-id";

export function GoatRank({ title, options, rankId }: GoatRankProps) {
  const [votedOptionId, setVotedOptionId] = useState<string | null>(null);
  const [currentOptions, setCurrentOptions] = useState(options);
  const voteOnRank = useVoteOnRank();

  const handleVote = async (optionId: string) => {
    if (votedOptionId) return; // Prevent double voting

    setVotedOptionId(optionId);
    
    // Optimistic update
    setCurrentOptions(prev => {
      const newOptions = prev.map(opt => {
        if (opt.id === optionId) {
          return { ...opt, votes: opt.votes + 1 }; 
        }
        return opt;
      });
      
      // Recalculate percentages
      const totalVotes = newOptions.reduce((sum, opt) => sum + opt.votes, 0);
      return newOptions.map(opt => ({
        ...opt,
        percentage: totalVotes > 0 ? Math.round((opt.votes / totalVotes) * 100) : 0
      }));
    });

    // Send vote to backend if rankId is provided
    if (rankId) {
      try {
        await voteOnRank.mutateAsync({
          rankId,
          userId: CURRENT_USER_ID,
          optionId
        });
      } catch (error) {
        console.error("Failed to vote:", error);
        // Revert optimistic update on error
        setVotedOptionId(null);
        setCurrentOptions(options);
      }
    }
  };

  // Calculate max votes for scaling relative bars
  const maxVotes = Math.max(...currentOptions.map(o => o.votes), 1);

  return (
    <div className="w-full bg-card rounded-xl border border-border overflow-hidden">
      <div className="p-4 bg-secondary/30 border-b border-border flex items-center justify-between gap-2">
        <div className="flex items-center gap-2">
          <Trophy className="w-5 h-5 text-yellow-500" />
          <h3 className="font-heading font-bold text-lg">{title}</h3>
        </div>
        <span className="text-xs font-medium text-muted-foreground hidden sm:inline-block">Settle the Debate! Vote <span className="italic text-primary">your</span> Goat</span>
      </div>
      
      <div className="p-4 space-y-3">
        {currentOptions.map((option) => {
          const isSelected = votedOptionId === option.id;
          const isLeader = option.votes === maxVotes && option.votes > 0;
          
          return (
            <motion.div 
              key={option.id}
              whileHover={!votedOptionId ? { scale: 1.01 } : {}}
              whileTap={!votedOptionId ? { scale: 0.99 } : {}}
            >
              <Button
                variant="ghost"
                data-testid={`option-${option.id}`}
                className={cn(
                  "w-full h-auto p-0 hover:bg-transparent relative overflow-hidden flex flex-col items-stretch",
                  isSelected && "ring-2 ring-primary ring-offset-1"
                )}
                onClick={() => handleVote(option.id)}
                disabled={!!votedOptionId}
              >
                {/* Background Bar */}
                <div 
                  className={cn(
                    "absolute inset-0 bg-secondary/50 transition-all duration-1000 ease-out rounded-lg",
                     votedOptionId && isLeader && "bg-primary/10"
                  )}
                  style={{ 
                    width: votedOptionId ? `${(option.votes / maxVotes) * 100}%` : '0%',
                  }}
                />

                <div className="relative z-10 p-3 flex justify-between items-center w-full">
                  <span className="font-medium text-foreground">{option.text}</span>
                  
                  {votedOptionId && (
                    <motion.div 
                      initial={{ opacity: 0 }}
                      animate={{ opacity: 1 }}
                      className="flex flex-col items-end"
                    >
                      <span className="font-bold">{option.percentage}%</span>
                      <span className="text-xs text-muted-foreground">{option.votes} votes</span>
                    </motion.div>
                  )}
                </div>
              </Button>
            </motion.div>
          );
        })}
      </div>
      
      <div className="p-3 bg-secondary/10 text-center text-xs text-muted-foreground border-t border-border">
        {votedOptionId ? "Thanks for voting! +10 REKO earned" : "Vote to see results & earn REKO"}
      </div>
    </div>
  );
}

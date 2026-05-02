import { useState } from "react";
import { Navbar } from "@/components/Navbar";
import { BottomNav } from "@/components/BottomNav";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Package, Vote, ArrowRight, Sparkles, Zap, Trophy, FileEdit } from "lucide-react";
import { GoatRanksIcon } from "@/components/GoatRanksIcon";
import { Link } from "wouter";
import { motion } from "framer-motion";

const createOptions = [
  {
    id: "kit",
    title: "Create a GoatKit",
    description: "Curate up to 10 products from Amazon into a themed collection",
    icon: Package,
    color: "from-orange-500 to-red-500",
    reward: "100 REKO + 100% affiliate",
    badge: "Popular",
    href: "/create/kit"
  },
  {
    id: "rank",
    title: "Start a GoatRank",
    description: "Create a poll to settle debates and crowdsource the GOAT",
    icon: Vote,
    color: "from-blue-500 to-purple-500",
    reward: "50 REKO per challenge",
    badge: null,
    href: "/create/rank"
  },
  {
    id: "battle",
    title: "Launch a GoatRank",
    description: "Set up a multi-option showdown and let the community crown the GOAT",
    icon: GoatRanksIcon,
    color: "from-amber-500 to-orange-500",
    reward: "75 REKO per rank",
    badge: "New",
    href: "/create/rank"
  },
  {
    id: "post2earn",
    title: "Post2Earn",
    description: "Share tips, reviews, how-tos & more — earn REKO for every quality post",
    icon: FileEdit,
    color: "from-pink-500 to-rose-500",
    reward: "Up to 75 REKO per post",
    badge: "Earn",
    href: "/create/post"
  }
];

export default function CreatePage() {
  return (
    <div className="min-h-screen bg-background pb-20 md:pb-0">
      <Navbar />
      
      <main className="container mx-auto px-4 py-8">
        <div className="max-w-2xl mx-auto">
          <div className="text-center mb-8">
            <div className="inline-flex items-center gap-2 bg-primary/10 text-primary px-4 py-2 rounded-full text-sm font-medium mb-4">
              <Sparkles className="w-4 h-4" />
              Power to the Creators
            </div>
            <h1 className="text-3xl font-heading font-bold mb-2">What will you create?</h1>
            <p className="text-muted-foreground">
              Share your expertise, engage your Tribe, and earn REKO rewards
            </p>
          </div>

          <div className="space-y-4">
            {createOptions.map((option, index) => {
              const Icon = option.icon;
              
              return (
                <motion.div
                  key={option.id}
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: index * 0.1 }}
                >
                  <Link href={option.href}>
                    <Card 
                      className="cursor-pointer hover:shadow-lg transition-all group border-2 hover:border-primary/50"
                      data-testid={`create-option-${option.id}`}
                    >
                      <CardContent className="p-0">
                        <div className="flex items-stretch">
                          <div className={`w-24 sm:w-32 bg-gradient-to-br ${option.color} flex items-center justify-center`}>
                            <Icon className="w-10 h-10 text-white" />
                          </div>
                          
                          <div className="flex-1 p-4 flex flex-col justify-between">
                            <div>
                              <div className="flex items-center gap-2 mb-1">
                                <h3 className="font-heading font-bold text-lg group-hover:text-primary transition-colors">
                                  {option.title}
                                </h3>
                                {option.badge && (
                                  <Badge variant={option.badge === "New" ? "default" : "secondary"} className="text-xs">
                                    {option.badge}
                                  </Badge>
                                )}
                              </div>
                              <p className="text-sm text-muted-foreground mb-2">
                                {option.description}
                              </p>
                            </div>
                            
                            <div className="flex items-center justify-between">
                              <div className="flex items-center gap-1 text-xs font-medium text-primary">
                                <Zap className="w-3 h-3" />
                                {option.reward}
                              </div>
                              <ArrowRight className="w-5 h-5 text-muted-foreground group-hover:text-primary group-hover:translate-x-1 transition-all" />
                            </div>
                          </div>
                        </div>
                      </CardContent>
                    </Card>
                  </Link>
                </motion.div>
              );
            })}
          </div>

          <div className="mt-8 bg-gradient-to-br from-secondary to-secondary/50 rounded-2xl p-6 border">
            <div className="flex items-start gap-4">
              <div className="w-12 h-12 rounded-full bg-yellow-500/20 flex items-center justify-center flex-shrink-0">
                <Trophy className="w-6 h-6 text-yellow-500" />
              </div>
              <div>
                <h3 className="font-heading font-bold mb-1">Creator Benefits</h3>
                <ul className="text-sm text-muted-foreground space-y-1">
                  <li>• Earn 100% of Amazon affiliate commissions</li>
                  <li>• Your followers earn 2x REKO on full kit purchases</li>
                  <li>• Build your reputation in the Goatlist community</li>
                  <li>• Recruit Shepherds and earn referral bonuses</li>
                </ul>
              </div>
            </div>
          </div>

          <p className="text-center text-xs text-muted-foreground mt-6">
            All content is subject to our community guidelines
          </p>
        </div>
      </main>

      <BottomNav />
    </div>
  );
}

import { User, Kit, FeedItem, kits, feedItems, currentUser } from "@/lib/mockData";
import { Navbar } from "@/components/Navbar";
import { Button } from "@/components/ui/button";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Badge } from "@/components/ui/badge";
import { KitCard } from "@/components/KitCard";
import { FeedCard } from "@/components/FeedCard";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Settings, Share2, MapPin, Link as LinkIcon, TrendingUp, Users, DollarSign, Crown } from "lucide-react";
import profileCover from "@assets/generated_images/futuristic_abstract_profile_cover_background.png";
import rekoIcon from "@assets/generated_images/token_icon_for_reko_currency.png";
import { motion } from "framer-motion";
import { AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts';

const earningData = [
  { name: 'Mon', reko: 40 },
  { name: 'Tue', reko: 30 },
  { name: 'Wed', reko: 200 },
  { name: 'Thu', reko: 278 },
  { name: 'Fri', reko: 189 },
  { name: 'Sat', reko: 239 },
  { name: 'Sun', reko: 349 },
];

export default function Profile() {
  // Filter content for the current user (mock logic)
  // In a real app, this would fetch based on ID
  const userKits = kits; 
  const userPosts = feedItems;

  return (
    <div className="min-h-screen bg-background font-sans text-foreground">
      <Navbar />
      
      {/* Cover Image */}
      <div className="h-48 md:h-64 w-full relative overflow-hidden">
        <img src={profileCover} alt="Cover" className="w-full h-full object-cover" />
        <div className="absolute inset-0 bg-gradient-to-b from-transparent to-background/80" />
      </div>

      <main className="container mx-auto px-4 relative -mt-20 mb-20">
        
        {/* Profile Header */}
        <div className="flex flex-col md:flex-row items-start md:items-end gap-6 mb-8">
          <div className="relative">
            <div className="h-32 w-32 md:h-40 md:w-40 rounded-full border-4 border-background overflow-hidden bg-secondary">
              <Avatar className="h-full w-full">
                <AvatarImage src={currentUser.avatar} />
                <AvatarFallback>AR</AvatarFallback>
              </Avatar>
            </div>
            <div className="absolute bottom-2 right-2 bg-primary text-white text-xs font-bold px-2 py-1 rounded-full border-2 border-background flex items-center gap-1">
              <Crown className="w-3 h-3" /> PRO
            </div>
          </div>
          
          <div className="flex-1 pb-2">
            <h1 className="text-3xl font-heading font-bold">{currentUser.name}</h1>
            <div className="text-muted-foreground mb-4">{currentUser.handle}</div>
            
            <div className="flex flex-wrap gap-4 text-sm text-muted-foreground mb-4">
              <div className="flex items-center gap-1">
                <MapPin className="w-4 h-4" /> New York, NY
              </div>
              <div className="flex items-center gap-1">
                <LinkIcon className="w-4 h-4" /> goatlist.com/arivera
              </div>
            </div>

            <div className="flex gap-3">
              <Button className="rounded-full px-6 font-bold">Edit Profile</Button>
              <Button variant="outline" size="icon" className="rounded-full">
                <Share2 className="w-4 h-4" />
              </Button>
              <Button variant="outline" size="icon" className="rounded-full">
                <Settings className="w-4 h-4" />
              </Button>
            </div>
          </div>

          {/* Quick Stats */}
          <div className="flex gap-6 bg-card border border-border p-4 rounded-xl shadow-sm mb-2 md:mb-0 w-full md:w-auto justify-between md:justify-start">
            <div className="text-center">
              <div className="font-heading font-bold text-2xl">12.5k</div>
              <div className="text-xs text-muted-foreground uppercase tracking-wider">Followers</div>
            </div>
            <div className="w-px bg-border" />
            <div className="text-center">
              <div className="font-heading font-bold text-2xl">450</div>
              <div className="text-xs text-muted-foreground uppercase tracking-wider flex items-center gap-1 justify-center">
                REKO <img src={rekoIcon} className="w-3 h-3" />
              </div>
            </div>
            <div className="w-px bg-border" />
            <div className="text-center">
              <div className="font-heading font-bold text-2xl">12</div>
              <div className="text-xs text-muted-foreground uppercase tracking-wider">Kits</div>
            </div>
          </div>
        </div>

        {/* Tabs & Content */}
        <Tabs defaultValue="studio" className="w-full">
          <TabsList className="w-full justify-start border-b border-border rounded-none bg-transparent h-auto p-0 gap-6 mb-8 overflow-x-auto">
             <TabsTrigger value="studio" className="rounded-none border-b-2 border-transparent data-[state=active]:border-primary data-[state=active]:bg-transparent px-4 py-3 font-heading font-bold text-base">
               Creator Studio
             </TabsTrigger>
             <TabsTrigger value="kits" className="rounded-none border-b-2 border-transparent data-[state=active]:border-primary data-[state=active]:bg-transparent px-4 py-3 font-heading font-bold text-base">
               My Kits
             </TabsTrigger>
             <TabsTrigger value="posts" className="rounded-none border-b-2 border-transparent data-[state=active]:border-primary data-[state=active]:bg-transparent px-4 py-3 font-heading font-bold text-base">
               Posts & Ranks
             </TabsTrigger>
          </TabsList>

          <TabsContent value="studio" className="space-y-6 animate-in slide-in-from-bottom-4 fade-in duration-500">
            {/* Earnings Chart */}
            <div className="grid md:grid-cols-3 gap-6">
              <Card className="md:col-span-2 border-border shadow-sm">
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <TrendingUp className="w-5 h-5 text-green-500" /> Earnings Overview
                  </CardTitle>
                </CardHeader>
                <CardContent className="h-[300px]">
                  <ResponsiveContainer width="100%" height="100%">
                    <AreaChart data={earningData}>
                      <defs>
                        <linearGradient id="colorReko" x1="0" y1="0" x2="0" y2="1">
                          <stop offset="5%" stopColor="#8b5cf6" stopOpacity={0.3}/>
                          <stop offset="95%" stopColor="#8b5cf6" stopOpacity={0}/>
                        </linearGradient>
                      </defs>
                      <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="var(--border)" />
                      <XAxis dataKey="name" axisLine={false} tickLine={false} tick={{fontSize: 12}} dy={10} />
                      <YAxis axisLine={false} tickLine={false} tick={{fontSize: 12}} />
                      <Tooltip 
                        contentStyle={{ backgroundColor: 'var(--background)', borderRadius: '8px', border: '1px solid var(--border)' }}
                        itemStyle={{ color: 'var(--foreground)' }}
                      />
                      <Area type="monotone" dataKey="reko" stroke="#8b5cf6" strokeWidth={2} fillOpacity={1} fill="url(#colorReko)" />
                    </AreaChart>
                  </ResponsiveContainer>
                </CardContent>
              </Card>

              <div className="space-y-6">
                <Card className="border-border shadow-sm bg-gradient-to-br from-background to-secondary/20">
                  <CardHeader>
                    <CardTitle className="flex items-center gap-2">
                       <Users className="w-5 h-5 text-blue-500" /> Shepherd Stats
                    </CardTitle>
                  </CardHeader>
                  <CardContent>
                    <div className="space-y-4">
                      <div className="flex justify-between items-center">
                        <span className="text-muted-foreground">Creators Recruited</span>
                        <span className="font-heading font-bold text-xl">14</span>
                      </div>
                      <div className="flex justify-between items-center">
                        <span className="text-muted-foreground">Commission Rate</span>
                        <span className="font-heading font-bold text-xl text-green-500">5%</span>
                      </div>
                      <div className="pt-4 border-t border-border">
                        <div className="text-xs text-muted-foreground mb-1">This Month's Payout</div>
                        <div className="text-2xl font-bold font-heading flex items-center gap-2">
                          1,240 <span className="text-sm font-normal text-primary">REKO</span>
                        </div>
                      </div>
                    </div>
                  </CardContent>
                </Card>

                 <Card className="border-border shadow-sm">
                  <CardHeader>
                    <CardTitle className="flex items-center gap-2">
                       <DollarSign className="w-5 h-5 text-yellow-500" /> Balance
                    </CardTitle>
                  </CardHeader>
                  <CardContent>
                    <div className="text-3xl font-bold font-heading mb-2">{currentUser.rekoBalance} REKO</div>
                    <div className="flex gap-2">
                      <Button size="sm" className="w-full">Withdraw</Button>
                      <Button size="sm" variant="outline" className="w-full">History</Button>
                    </div>
                  </CardContent>
                </Card>
              </div>
            </div>
          </TabsContent>

          <TabsContent value="kits" className="animate-in slide-in-from-bottom-4 fade-in duration-500">
             <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-8">
                {userKits.map(kit => (
                  <KitCard key={kit.id} kit={kit} />
                ))}
                {/* Add New Placeholder */}
                <div className="border-2 border-dashed border-border rounded-xl flex flex-col items-center justify-center min-h-[300px] text-muted-foreground hover:text-primary hover:border-primary hover:bg-primary/5 transition-all cursor-pointer group">
                   <div className="w-16 h-16 rounded-full bg-secondary mb-4 flex items-center justify-center group-hover:scale-110 transition-transform">
                     <span className="text-3xl">+</span>
                   </div>
                   <span className="font-bold">Create New Kit</span>
                </div>
              </div>
          </TabsContent>

          <TabsContent value="posts" className="animate-in slide-in-from-bottom-4 fade-in duration-500">
            <div className="max-w-2xl mx-auto">
               {userPosts.map(item => (
                  <FeedCard key={item.id} item={item} />
                ))}
            </div>
          </TabsContent>
        </Tabs>

      </main>
    </div>
  );
}

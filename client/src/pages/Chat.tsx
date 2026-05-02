import { useState, useEffect, useRef } from "react";
import { useRoute, useLocation } from "wouter";
import { motion, AnimatePresence } from "framer-motion";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { Navbar } from "../components/Navbar";
import { BottomNav } from "../components/BottomNav";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card, CardContent } from "@/components/ui/card";
import { Avatar, AvatarImage, AvatarFallback } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { 
  MessageCircle, 
  Send, 
  Loader2, 
  ArrowLeft,
  Sparkles,
  MapPin,
  ChefHat,
  Package,
  Users,
  Bot
} from "lucide-react";

interface VirtualInfluencer {
  id: string;
  name: string;
  handle: string;
  avatar: string | null;
  bio: string;
  type: 'food_expert' | 'product_curator' | 'community_host';
  personality: string;
  expertise: string[];
  totalConversations: number;
}

interface Message {
  id: string;
  conversationId: string;
  role: 'user' | 'assistant';
  content: string;
  createdAt: string;
}

interface Conversation {
  id: string;
  userId: string;
  influencerId: string;
  title: string | null;
  messageCount: number;
  lastMessageAt: string;
  messages?: Message[];
  influencer?: VirtualInfluencer;
}

const typeIcons: Record<string, typeof ChefHat> = {
  food_expert: ChefHat,
  product_curator: Package,
  community_host: Users,
};

const typeLabels: Record<string, string> = {
  food_expert: "Food Expert",
  product_curator: "Product Curator",
  community_host: "Community Host",
};

const typeColors: Record<string, string> = {
  food_expert: "bg-orange-500",
  product_curator: "bg-purple-500",
  community_host: "bg-blue-500",
};

export default function Chat() {
  const [, setLocation] = useLocation();
  const [match, params] = useRoute("/chat/:conversationId");
  const conversationId = match ? params?.conversationId : null;
  
  const [messageInput, setMessageInput] = useState("");
  const [selectedInfluencer, setSelectedInfluencer] = useState<VirtualInfluencer | null>(null);
  const messagesEndRef = useRef<HTMLDivElement>(null);
  const queryClient = useQueryClient();

  // Fetch the real current user ID from the DB
  const { data: currentUser } = useQuery<{ id: string; name: string; handle: string }>({
    queryKey: ["/api/users/me"],
  });
  const currentUserId = currentUser?.id;

  const { data: influencers = [], isLoading: loadingInfluencers } = useQuery<VirtualInfluencer[]>({
    queryKey: ["/api/influencers"],
  });

  const { data: conversations = [] } = useQuery<Conversation[]>({
    queryKey: ["/api/conversations", currentUserId],
    queryFn: async () => {
      const res = await fetch(`/api/conversations?userId=${currentUserId}`);
      return res.json();
    },
    enabled: !!currentUserId,
  });

  const { data: activeConversation } = useQuery<Conversation>({
    queryKey: ["/api/conversations", conversationId],
    queryFn: async () => {
      const res = await fetch(`/api/conversations/${conversationId}`);
      return res.json();
    },
    enabled: !!conversationId,
  });

  const startConversationMutation = useMutation({
    mutationFn: async (influencerId: string) => {
      const res = await fetch("/api/conversations", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          userId: currentUserId,
          influencerId,
          context: {
            userLocation: { lat: 42.3601, lng: -71.0589, locality: "Boston" },
          },
        }),
      });
      return res.json();
    },
    onSuccess: (data) => {
      queryClient.invalidateQueries({ queryKey: ["/api/conversations"] });
      setLocation(`/chat/${data.conversation.id}`);
    },
  });

  const sendMessageMutation = useMutation({
    mutationFn: async ({ conversationId, content }: { conversationId: string; content: string }) => {
      const res = await fetch(`/api/conversations/${conversationId}/messages`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          userId: currentUserId,
          content,
        }),
      });
      return res.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/conversations", conversationId] });
      setMessageInput("");
    },
  });

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [activeConversation?.messages]);

  const handleSendMessage = () => {
    if (!messageInput.trim() || !conversationId) return;
    sendMessageMutation.mutate({ conversationId, content: messageInput });
  };

  const handleKeyPress = (e: React.KeyboardEvent) => {
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault();
      handleSendMessage();
    }
  };

  const handleStartChat = (influencer: VirtualInfluencer) => {
    setSelectedInfluencer(influencer);
    startConversationMutation.mutate(influencer.id);
  };

  if (conversationId && activeConversation) {
    const influencer = influencers.find(i => i.id === activeConversation.influencerId);
    const TypeIcon = influencer ? typeIcons[influencer.type] : Bot;
    
    return (
      <div className="min-h-screen bg-background flex flex-col">
        <div className="sticky top-0 z-50 bg-background border-b">
          <div className="container mx-auto px-4 py-3 flex items-center gap-3">
            <Button 
              variant="ghost" 
              size="icon"
              onClick={() => setLocation("/chat")}
              data-testid="button-back-to-chats"
            >
              <ArrowLeft className="w-5 h-5" />
            </Button>
            
            {influencer && (
              <div className="flex items-center gap-3 flex-1">
                <div className="relative">
                  <Avatar className="w-10 h-10">
                    <AvatarImage src={influencer.avatar || undefined} />
                    <AvatarFallback>{influencer.name[0]}</AvatarFallback>
                  </Avatar>
                  <div className={`absolute -bottom-1 -right-1 w-4 h-4 rounded-full ${typeColors[influencer.type]} flex items-center justify-center`}>
                    <TypeIcon className="w-2.5 h-2.5 text-white" />
                  </div>
                </div>
                <div>
                  <h2 className="font-semibold text-sm">{influencer.name}</h2>
                  <p className="text-xs text-muted-foreground">@{influencer.handle}</p>
                </div>
              </div>
            )}
          </div>
        </div>

        <div className="flex-1 overflow-y-auto px-4 py-4 pb-32">
          <div className="max-w-2xl mx-auto space-y-4">
            <AnimatePresence mode="popLayout">
              {activeConversation.messages?.map((message, index) => (
                <motion.div
                  key={message.id}
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: index * 0.05 }}
                  className={`flex ${message.role === 'user' ? 'justify-end' : 'justify-start'}`}
                >
                  <div className={`flex gap-2 max-w-[85%] ${message.role === 'user' ? 'flex-row-reverse' : ''}`}>
                    {message.role === 'assistant' && influencer && (
                      <Avatar className="w-8 h-8 flex-shrink-0">
                        <AvatarImage src={influencer.avatar || undefined} />
                        <AvatarFallback>{influencer.name[0]}</AvatarFallback>
                      </Avatar>
                    )}
                    <div
                      className={`rounded-2xl px-4 py-2 ${
                        message.role === 'user'
                          ? 'bg-primary text-primary-foreground rounded-tr-sm'
                          : 'bg-secondary rounded-tl-sm'
                      }`}
                      data-testid={`message-${message.role}-${index}`}
                    >
                      <p className="text-sm whitespace-pre-wrap">{message.content}</p>
                    </div>
                  </div>
                </motion.div>
              ))}
            </AnimatePresence>
            
            {sendMessageMutation.isPending && (
              <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                className="flex justify-start"
              >
                <div className="flex gap-2 items-center">
                  <Avatar className="w-8 h-8">
                    <AvatarImage src={influencer?.avatar || undefined} />
                    <AvatarFallback>{influencer?.name[0]}</AvatarFallback>
                  </Avatar>
                  <div className="bg-secondary rounded-2xl rounded-tl-sm px-4 py-3">
                    <div className="flex gap-1">
                      <span className="w-2 h-2 bg-muted-foreground/50 rounded-full animate-bounce" style={{ animationDelay: "0ms" }} />
                      <span className="w-2 h-2 bg-muted-foreground/50 rounded-full animate-bounce" style={{ animationDelay: "150ms" }} />
                      <span className="w-2 h-2 bg-muted-foreground/50 rounded-full animate-bounce" style={{ animationDelay: "300ms" }} />
                    </div>
                  </div>
                </div>
              </motion.div>
            )}
            
            <div ref={messagesEndRef} />
          </div>
        </div>

        <div className="fixed bottom-0 left-0 right-0 bg-background border-t p-4 pb-20 md:pb-4">
          <div className="max-w-2xl mx-auto flex gap-2">
            <Input
              placeholder="Type a message..."
              value={messageInput}
              onChange={(e) => setMessageInput(e.target.value)}
              onKeyPress={handleKeyPress}
              disabled={sendMessageMutation.isPending}
              className="flex-1"
              data-testid="input-chat-message"
            />
            <Button
              onClick={handleSendMessage}
              disabled={!messageInput.trim() || sendMessageMutation.isPending}
              data-testid="button-send-message"
            >
              {sendMessageMutation.isPending ? (
                <Loader2 className="w-4 h-4 animate-spin" />
              ) : (
                <Send className="w-4 h-4" />
              )}
            </Button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-background pb-20 md:pb-0">
      <Navbar />
      
      <main className="container mx-auto px-4 py-6">
        <div className="max-w-2xl mx-auto">
          <div className="flex items-center gap-3 mb-6">
            <div className="w-12 h-12 rounded-full bg-gradient-to-br from-primary to-purple-500 flex items-center justify-center">
              <MessageCircle className="w-6 h-6 text-white" />
            </div>
            <div>
              <h1 className="text-2xl font-heading font-bold">Chat</h1>
              <p className="text-sm text-muted-foreground">Talk to our virtual influencers</p>
            </div>
          </div>

          {conversations.length > 0 && (
            <div className="mb-8">
              <h2 className="text-lg font-semibold mb-3">Recent Conversations</h2>
              <div className="space-y-2">
                {conversations.map((conv) => {
                  const influencer = conv.influencer || influencers.find(i => i.id === conv.influencerId);
                  const TypeIcon = influencer ? typeIcons[influencer.type] : Bot;
                  
                  return (
                    <Card 
                      key={conv.id} 
                      className="cursor-pointer hover:bg-secondary/50 transition-colors"
                      onClick={() => setLocation(`/chat/${conv.id}`)}
                      data-testid={`conversation-${conv.id}`}
                    >
                      <CardContent className="p-4">
                        <div className="flex items-center gap-3">
                          <div className="relative">
                            <Avatar className="w-12 h-12">
                              <AvatarImage src={influencer?.avatar || undefined} />
                              <AvatarFallback>{influencer?.name?.[0] || '?'}</AvatarFallback>
                            </Avatar>
                            <div className={`absolute -bottom-1 -right-1 w-5 h-5 rounded-full ${typeColors[influencer?.type || 'community_host']} flex items-center justify-center`}>
                              <TypeIcon className="w-3 h-3 text-white" />
                            </div>
                          </div>
                          <div className="flex-1 min-w-0">
                            <h3 className="font-semibold">{influencer?.name || 'Unknown'}</h3>
                            <p className="text-sm text-muted-foreground truncate">
                              {conv.messageCount} messages
                            </p>
                          </div>
                          <span className="text-xs text-muted-foreground">
                            {new Date(conv.lastMessageAt).toLocaleDateString()}
                          </span>
                        </div>
                      </CardContent>
                    </Card>
                  );
                })}
              </div>
            </div>
          )}

          <h2 className="text-lg font-semibold mb-3">
            {conversations.length > 0 ? 'Start a New Chat' : 'Choose an Influencer'}
          </h2>
          
          {loadingInfluencers ? (
            <div className="flex justify-center py-8">
              <Loader2 className="w-6 h-6 animate-spin text-primary" />
            </div>
          ) : (
            <div className="grid gap-4">
              {influencers.map((influencer) => {
                const TypeIcon = typeIcons[influencer.type];
                
                return (
                  <motion.div
                    key={influencer.id}
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    whileHover={{ scale: 1.01 }}
                  >
                    <Card 
                      className="cursor-pointer hover:border-primary/50 transition-all"
                      onClick={() => handleStartChat(influencer)}
                      data-testid={`influencer-card-${influencer.handle}`}
                    >
                      <CardContent className="p-4">
                        <div className="flex gap-4">
                          <div className="relative flex-shrink-0">
                            <Avatar className="w-16 h-16">
                              <AvatarImage src={influencer.avatar || undefined} />
                              <AvatarFallback className="text-lg">{influencer.name[0]}</AvatarFallback>
                            </Avatar>
                            <div className={`absolute -bottom-1 -right-1 w-6 h-6 rounded-full ${typeColors[influencer.type]} flex items-center justify-center ring-2 ring-background`}>
                              <TypeIcon className="w-3.5 h-3.5 text-white" />
                            </div>
                          </div>
                          
                          <div className="flex-1 min-w-0">
                            <div className="flex items-center gap-2 mb-1">
                              <h3 className="font-semibold">{influencer.name}</h3>
                              <Badge variant="secondary" className="text-xs">
                                {typeLabels[influencer.type]}
                              </Badge>
                            </div>
                            <p className="text-sm text-muted-foreground">@{influencer.handle}</p>
                            <p className="text-sm mt-2 line-clamp-2">{influencer.bio}</p>
                            
                            <div className="flex flex-wrap gap-1 mt-2">
                              {influencer.expertise?.slice(0, 3).map((exp) => (
                                <Badge key={exp} variant="outline" className="text-xs">
                                  {exp}
                                </Badge>
                              ))}
                            </div>
                          </div>
                          
                          <div className="flex-shrink-0">
                            <Button 
                              size="sm"
                              disabled={startConversationMutation.isPending}
                            >
                              {startConversationMutation.isPending && selectedInfluencer?.id === influencer.id ? (
                                <Loader2 className="w-4 h-4 animate-spin" />
                              ) : (
                                <>
                                  <Sparkles className="w-4 h-4 mr-1" />
                                  Chat
                                </>
                              )}
                            </Button>
                          </div>
                        </div>
                      </CardContent>
                    </Card>
                  </motion.div>
                );
              })}
            </div>
          )}
        </div>
      </main>
      
      <BottomNav />
    </div>
  );
}

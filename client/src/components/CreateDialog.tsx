import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Plus, Trophy, ShoppingBag, Image as ImageIcon, X, Sparkles, Link as LinkIcon, Trash2 } from "lucide-react";
import { useState, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import rekoIcon from "@assets/generated_images/token_icon_for_reko_currency.png";
import studioBg from "@assets/generated_images/abstract_creative_background_for_creator_studio.png";
import { useToast } from "@/hooks/use-toast";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";

export function CreateDialog() {
  const [open, setOpen] = useState(false);
  const [step, setStep] = useState<'select' | 'form'>('select');
  const [type, setType] = useState<'rank' | 'kit' | 'post'>('post');
  const { toast } = useToast();

  useEffect(() => {
    const handler = () => setOpen(true);
    document.addEventListener("goatlist:open-create", handler);
    return () => document.removeEventListener("goatlist:open-create", handler);
  }, []);

  // Form states
  const [rankOptions, setRankOptions] = useState(['', '']);
  const [kitItems, setKitItems] = useState<{name: string, link: string}[]>([{name: '', link: ''}]);

  const handleSelect = (selectedType: 'rank' | 'kit' | 'post') => {
    setType(selectedType);
    setStep('form');
  };

  const addRankOption = () => {
    if (rankOptions.length < 5) {
      setRankOptions([...rankOptions, '']);
    }
  };

  const addKitItem = () => {
    if (kitItems.length < 10) {
      setKitItems([...kitItems, {name: '', link: ''}]);
    }
  };

  const removeKitItem = (index: number) => {
    if (kitItems.length > 1) {
      const newItems = [...kitItems];
      newItems.splice(index, 1);
      setKitItems(newItems);
    }
  };

  const handleSubmit = () => {
    setOpen(false);
    // Reset states after close animation
    setTimeout(() => {
      setStep('select');
      setRankOptions(['', '']);
      setKitItems([{name: '', link: ''}]);
    }, 300);

    // Show earning toast
    toast({
      title: "Published! 🎉",
      description: (
        <div className="flex items-center gap-2">
          You earned <span className="font-bold text-primary flex items-center gap-1">50 REKO <img src={rekoIcon} className="w-4 h-4"/></span>
        </div>
      ),
    });
  };

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>
        <Button className="gap-2 font-heading font-bold bg-primary hover:bg-primary/90 text-white rounded-full shadow-lg shadow-primary/20">
          <Plus className="w-4 h-4" /> Create
        </Button>
      </DialogTrigger>
      <DialogContent className="sm:max-w-[800px] p-0 overflow-hidden gap-0 bg-background border-border">
        
        {/* Header / Banner */}
        <div className="relative h-32 w-full overflow-hidden">
           <div className="absolute inset-0 bg-gradient-to-r from-primary/80 to-blue-600/80 mix-blend-multiply z-10" />
           <img src={studioBg} className="w-full h-full object-cover" alt="Studio" />
           <div className="absolute inset-0 z-20 flex flex-col justify-center px-6">
             <h2 className="text-2xl font-heading font-bold text-white flex items-center gap-2">
               Creator Studio <Sparkles className="w-5 h-5 text-yellow-400" />
             </h2>
             <p className="text-white/80 text-sm">Share your taste, earn REKO.</p>
           </div>
        </div>

        <div className="p-6 max-h-[80vh] overflow-y-auto">
          <AnimatePresence mode="wait">
            {step === 'select' ? (
              <motion.div 
                key="select"
                initial={{ opacity: 0, x: -20 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: 20 }}
                className="grid grid-cols-1 sm:grid-cols-3 gap-4"
              >
                <button 
                  onClick={() => handleSelect('rank')}
                  className="flex flex-col items-center justify-center p-6 rounded-xl border-2 border-dashed border-border hover:border-primary hover:bg-primary/5 transition-all group"
                >
                  <div className="w-12 h-12 rounded-full bg-yellow-100 dark:bg-yellow-900/20 flex items-center justify-center mb-3 group-hover:scale-110 transition-transform">
                    <Trophy className="w-6 h-6 text-yellow-600 dark:text-yellow-400" />
                  </div>
                  <span className="font-bold">GoatRank</span>
                  <span className="text-xs text-muted-foreground mt-1">Start a debate</span>
                </button>

                <button 
                  onClick={() => handleSelect('kit')}
                  className="flex flex-col items-center justify-center p-6 rounded-xl border-2 border-dashed border-border hover:border-primary hover:bg-primary/5 transition-all group"
                >
                  <div className="w-12 h-12 rounded-full bg-blue-100 dark:bg-blue-900/20 flex items-center justify-center mb-3 group-hover:scale-110 transition-transform">
                    <ShoppingBag className="w-6 h-6 text-blue-600 dark:text-blue-400" />
                  </div>
                  <span className="font-bold">GoatKit</span>
                  <span className="text-xs text-muted-foreground mt-1">Curate products</span>
                </button>

                <button 
                  onClick={() => handleSelect('post')}
                  className="flex flex-col items-center justify-center p-6 rounded-xl border-2 border-dashed border-border hover:border-primary hover:bg-primary/5 transition-all group"
                >
                  <div className="w-12 h-12 rounded-full bg-pink-100 dark:bg-pink-900/20 flex items-center justify-center mb-3 group-hover:scale-110 transition-transform">
                    <ImageIcon className="w-6 h-6 text-pink-600 dark:text-pink-400" />
                  </div>
                  <span className="font-bold">Post</span>
                  <span className="text-xs text-muted-foreground mt-1">Share an update</span>
                </button>
              </motion.div>
            ) : (
              <motion.div
                key="form"
                initial={{ opacity: 0, x: 20 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: -20 }}
                className="space-y-4"
              >
                <div className="flex items-center justify-between mb-4">
                  <Button variant="ghost" size="sm" onClick={() => setStep('select')} className="-ml-2">
                    Back to options
                  </Button>
                  <span className="text-xs font-bold text-primary bg-primary/10 px-2 py-1 rounded-full">
                    Potential: +50 REKO
                  </span>
                </div>

                {type === 'rank' && (
                  <div className="space-y-4">
                    <div className="space-y-2">
                      <Label>Rank Title</Label>
                      <Input placeholder="e.g. Best Pizza in NYC" />
                    </div>
                    <div className="space-y-2">
                      <Label>Options (Min 2)</Label>
                      {rankOptions.map((opt, idx) => (
                        <Input 
                          key={idx} 
                          placeholder={`Option ${idx + 1}`} 
                          value={opt}
                          onChange={(e) => {
                            const newOpts = [...rankOptions];
                            newOpts[idx] = e.target.value;
                            setRankOptions(newOpts);
                          }}
                        />
                      ))}
                      {rankOptions.length < 5 && (
                        <Button variant="outline" size="sm" onClick={addRankOption} className="w-full border-dashed">
                          <Plus className="w-4 h-4 mr-2" /> Add Option
                        </Button>
                      )}
                    </div>
                  </div>
                )}

                {type === 'kit' && (
                  <div className="space-y-4">
                    <div className="grid grid-cols-2 gap-4">
                        <div className="space-y-2">
                        <Label>Kit Name</Label>
                        <Input placeholder="e.g. Golf Kit by Jordan Spieth" />
                        </div>
                        <div className="space-y-2">
                        <Label>Category</Label>
                        <Input placeholder="e.g. Sports & Outdoors" />
                        </div>
                    </div>
                    <div className="space-y-2">
                      <Label>Description</Label>
                      <Textarea placeholder="What makes this collection special?" />
                    </div>

                    <div className="border rounded-lg overflow-hidden">
                        <Table>
                            <TableHeader>
                                <TableRow>
                                    <TableHead className="w-[40%]">Item Name</TableHead>
                                    <TableHead>Product Link (Amazon/E-comm)</TableHead>
                                    <TableHead className="w-[50px]"></TableHead>
                                </TableRow>
                            </TableHeader>
                            <TableBody>
                                {kitItems.map((item, idx) => (
                                    <TableRow key={idx}>
                                        <TableCell>
                                            <Input 
                                                placeholder="e.g. Titleist Pro V1" 
                                                value={item.name}
                                                onChange={(e) => {
                                                    const newItems = [...kitItems];
                                                    newItems[idx].name = e.target.value;
                                                    setKitItems(newItems);
                                                }}
                                                className="border-none shadow-none focus-visible:ring-0 px-0"
                                            />
                                        </TableCell>
                                        <TableCell>
                                            <div className="relative">
                                                <LinkIcon className="w-3 h-3 absolute left-0 top-1/2 -translate-y-1/2 text-muted-foreground" />
                                                <Input 
                                                    placeholder="https://..." 
                                                    value={item.link}
                                                    onChange={(e) => {
                                                        const newItems = [...kitItems];
                                                        newItems[idx].link = e.target.value;
                                                        setKitItems(newItems);
                                                    }}
                                                    className="border-none shadow-none focus-visible:ring-0 pl-5"
                                                />
                                            </div>
                                        </TableCell>
                                        <TableCell>
                                            <Button 
                                                variant="ghost" 
                                                size="icon" 
                                                className="h-8 w-8 text-muted-foreground hover:text-destructive"
                                                onClick={() => removeKitItem(idx)}
                                                disabled={kitItems.length === 1}
                                            >
                                                <Trash2 className="w-4 h-4" />
                                            </Button>
                                        </TableCell>
                                    </TableRow>
                                ))}
                            </TableBody>
                        </Table>
                        
                        <div className="p-2 border-t bg-secondary/10 flex justify-between items-center">
                             <Button 
                                variant="ghost" 
                                size="sm" 
                                onClick={addKitItem} 
                                disabled={kitItems.length >= 10}
                                className="text-primary hover:text-primary/80"
                            >
                                <Plus className="w-4 h-4 mr-2" /> Add Item ({kitItems.length}/10)
                            </Button>
                            <span className="text-xs text-muted-foreground">
                                {kitItems.length >= 10 && "Max items reached"}
                            </span>
                        </div>
                    </div>
                    
                    <div className="bg-blue-50 dark:bg-blue-900/10 border border-blue-100 dark:border-blue-800 rounded-lg p-3 text-sm text-blue-800 dark:text-blue-200 flex gap-3 items-start">
                        <div className="bg-blue-100 dark:bg-blue-800 p-1 rounded-full mt-0.5">
                            <Sparkles className="w-3 h-3" />
                        </div>
                        <div>
                            <p className="font-bold mb-1">Creator Incentives Active</p>
                            <ul className="list-disc list-inside space-y-0.5 text-xs opacity-90">
                                <li>Users earn <span className="font-bold">2x REKO</span> when purchasing the full kit.</li>
                                <li>You receive <span className="font-bold">100% affiliate fee</span> on all sales.</li>
                            </ul>
                        </div>
                    </div>
                  </div>
                )}

                {type === 'post' && (
                  <div className="space-y-4">
                    <div className="space-y-2">
                      <Label>Caption</Label>
                      <Textarea placeholder="What's on your mind?" className="min-h-[100px]" />
                    </div>
                    <div className="flex gap-2">
                      <Button variant="outline" size="icon">
                        <ImageIcon className="w-4 h-4" />
                      </Button>
                      <Button variant="outline" size="icon">
                        <ShoppingBag className="w-4 h-4" />
                      </Button>
                    </div>
                  </div>
                )}

                <div className="pt-4 flex justify-end gap-2">
                  <Button variant="ghost" onClick={() => setOpen(false)}>Cancel</Button>
                  <Button onClick={handleSubmit} className="bg-primary text-white">Post & Earn</Button>
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </DialogContent>
    </Dialog>
  );
}

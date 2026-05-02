import { Dialog, DialogContent, DialogTitle, DialogDescription, DialogTrigger } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import {
  Plus, Trophy, ShoppingBag, Image as ImageIcon, X, Sparkles,
  Link as LinkIcon, Trash2, FileText, Star, Lightbulb, ListChecks,
  Camera, Zap, Tag, TrendingUp, Video, Radio, Users, Globe
} from "lucide-react";
import { useState, useEffect, useMemo } from "react";
import { motion, AnimatePresence } from "framer-motion";
import rekoIcon from "@assets/generated_images/token_icon_for_reko_currency.png";
import studioBg from "@assets/generated_images/abstract_creative_background_for_creator_studio.png";
import { useToast } from "@/hooks/use-toast";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { VideoCapture } from "./VideoCapture";

// ── Post formats ──────────────────────────────────────────────────
const POST_FORMATS = [
  { id: "text",      label: "Text",      icon: FileText,   desc: "Share thoughts or a quick update",     utilityBonus: 0,  videoBased: false },
  { id: "photo",     label: "Photo",     icon: Camera,     desc: "Show something visual",                utilityBonus: 0,  videoBased: false },
  { id: "video",     label: "Video",     icon: Video,      desc: "Record a clip with your camera",       utilityBonus: 20, videoBased: true  },
  { id: "live",      label: "Go Live",   icon: Radio,      desc: "Broadcast live to your tribes",        utilityBonus: 30, videoBased: true  },
  { id: "review",    label: "Review",    icon: Star,       desc: "Rate & review a product or place",     utilityBonus: 0,  videoBased: false },
  { id: "tip",       label: "Tip",       icon: Lightbulb,  desc: "Share a useful insight",               utilityBonus: 10, videoBased: false },
  { id: "how-to",    label: "How-To",    icon: TrendingUp, desc: "Step-by-step guide",                   utilityBonus: 10, videoBased: false },
  { id: "checklist", label: "Checklist", icon: ListChecks, desc: "Curated list of must-haves",           utilityBonus: 10, videoBased: false },
] as const;

type PostFormat = typeof POST_FORMATS[number]["id"];

// ── Categories ────────────────────────────────────────────────────
const CATEGORIES = [
  { value: "fitness",        label: "Fitness" },
  { value: "finance",        label: "Finance" },
  { value: "travel",         label: "Travel" },
  { value: "tech",           label: "Tech" },
  { value: "home",           label: "Home" },
  { value: "parenting",      label: "Parenting" },
  { value: "entertainment",  label: "Entertainment" },
  { value: "sustainability", label: "Sustainability" },
  { value: "gaming",         label: "Gaming" },
  { value: "business",       label: "Business" },
  { value: "pets",           label: "Pets" },
  { value: "wellness",       label: "Wellness" },
  { value: "food",           label: "Food" },
];

// ── Tribes ────────────────────────────────────────────────────────
const TRIBES = [
  { id: "all",            label: "All Goatlist",    icon: Globe,   category: null },
  { id: "fitness",        label: "FitFam",          icon: Users,   category: "fitness" },
  { id: "finance",        label: "MoneyMoves",      icon: Users,   category: "finance" },
  { id: "travel",         label: "Wanderlust",      icon: Users,   category: "travel" },
  { id: "tech",           label: "TechHeads",       icon: Users,   category: "tech" },
  { id: "food",           label: "FoodieNation",    icon: Users,   category: "food" },
  { id: "gaming",         label: "GamersUnite",     icon: Users,   category: "gaming" },
  { id: "wellness",       label: "WellnessWave",    icon: Users,   category: "wellness" },
  { id: "entertainment",  label: "EntertainMe",     icon: Users,   category: "entertainment" },
  { id: "sustainability", label: "EcoWarriors",     icon: Users,   category: "sustainability" },
  { id: "business",       label: "BizBuilders",     icon: Users,   category: "business" },
  { id: "home",           label: "HomeGoals",       icon: Users,   category: "home" },
  { id: "parenting",      label: "ParentLife",      icon: Users,   category: "parenting" },
  { id: "pets",           label: "PetLovers",       icon: Users,   category: "pets" },
];

export function CreateDialog() {
  const [open, setOpen] = useState(false);
  const [step, setStep] = useState<"select" | "form">("select");
  const [type, setType] = useState<"rank" | "kit" | "post">("post");
  const { toast } = useToast();

  useEffect(() => {
    const handler = () => setOpen(true);
    document.addEventListener("goatlist:open-create", handler);
    return () => document.removeEventListener("goatlist:open-create", handler);
  }, []);

  // GoatRank state
  const [rankOptions, setRankOptions] = useState(["", "", "", ""]);

  // GoatKit state
  const [kitItems, setKitItems] = useState<{ name: string; link: string }[]>([{ name: "", link: "" }]);

  // Post2Earn state
  const [postFormat, setPostFormat] = useState<PostFormat>("text");
  const [postCaption, setPostCaption] = useState("");
  const [postImageUrl, setPostImageUrl] = useState("");
  const [postCategory, setPostCategory] = useState("");
  const [postTagInput, setPostTagInput] = useState("");
  const [postTags, setPostTags] = useState<string[]>([]);
  const [linkKit, setLinkKit] = useState(false);
  const [linkRank, setLinkRank] = useState(false);
  const [linkedKitId, setLinkedKitId] = useState("");
  const [linkedRankId, setLinkedRankId] = useState("");
  const [selectedTribes, setSelectedTribes] = useState<string[]>(["all"]);
  const [streamTitle, setStreamTitle] = useState("");
  const [videoRecorded, setVideoRecorded] = useState(false);
  const [liveEnded, setLiveEnded] = useState(false);

  const formatConfig = POST_FORMATS.find(f => f.id === postFormat)!;
  const isVideoMode = formatConfig.videoBased;

  // REKO breakdown
  const rekoBreakdown = useMemo(() => {
    const base = 50;
    const utilityBonus = formatConfig.utilityBonus;
    const imageBonus = !isVideoMode && postImageUrl.trim() ? 5 : 0;
    const videoBonus = postFormat === "video" && videoRecorded ? 5 : 0;
    const linkBonus = (linkKit && linkedKitId) || (linkRank && linkedRankId) ? 5 : 0;
    const tagsBonus = postTags.length >= 3 ? 5 : 0;
    const tribeBonus = selectedTribes.length > 1 && !selectedTribes.includes("all") ? 5 : 0;
    return { base, utilityBonus, imageBonus, videoBonus, linkBonus, tagsBonus, tribeBonus,
      total: base + utilityBonus + imageBonus + videoBonus + linkBonus + tagsBonus + tribeBonus };
  }, [formatConfig, isVideoMode, postImageUrl, postFormat, videoRecorded, linkKit, linkedKitId, linkRank, linkedRankId, postTags, selectedTribes]);

  const toggleTribe = (id: string) => {
    if (id === "all") { setSelectedTribes(["all"]); return; }
    setSelectedTribes(prev => {
      const without = prev.filter(t => t !== "all");
      return without.includes(id) ? without.filter(t => t !== id) || ["all"] : [...without, id];
    });
    if (selectedTribes.includes("all")) setSelectedTribes([id]);
  };

  const handleTagKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if ((e.key === "Enter" || e.key === ",") && postTagInput.trim()) {
      e.preventDefault();
      const newTag = postTagInput.trim().replace(/^#/, "").toLowerCase();
      if (newTag && !postTags.includes(newTag) && postTags.length < 8) {
        setPostTags([...postTags, newTag]);
      }
      setPostTagInput("");
    }
    if (e.key === "Backspace" && !postTagInput && postTags.length > 0) {
      setPostTags(postTags.slice(0, -1));
    }
  };

  const removeTag = (tag: string) => setPostTags(postTags.filter(t => t !== tag));

  const addRankOption = () => {
    if (rankOptions.length < 7) setRankOptions([...rankOptions, ""]);
  };
  const addKitItem = () => {
    if (kitItems.length < 10) setKitItems([...kitItems, { name: "", link: "" }]);
  };
  const removeKitItem = (idx: number) => {
    if (kitItems.length > 1) { const n = [...kitItems]; n.splice(idx, 1); setKitItems(n); }
  };

  const handleSelect = (selectedType: "rank" | "kit" | "post") => {
    setType(selectedType);
    setStep("form");
  };

  const resetPost = () => {
    setPostFormat("text"); setPostCaption(""); setPostImageUrl("");
    setPostCategory(""); setPostTags([]); setPostTagInput("");
    setLinkKit(false); setLinkRank(false); setLinkedKitId(""); setLinkedRankId("");
    setSelectedTribes(["all"]); setStreamTitle(""); setVideoRecorded(false); setLiveEnded(false);
  };

  const handleSubmit = () => {
    setOpen(false);
    setTimeout(() => {
      setStep("select");
      setRankOptions(["", ""]);
      setKitItems([{ name: "", link: "" }]);
      resetPost();
    }, 300);

    const earned = type === "post" ? rekoBreakdown.total : 50;
    toast({
      title: "Published! 🎉",
      description: (
        <div className="flex items-center gap-2">
          You earned{" "}
          <span className="font-bold text-primary flex items-center gap-1">
            {earned} REKO <img src={rekoIcon} className="w-4 h-4" />
          </span>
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
      <DialogContent className="sm:max-w-[840px] p-0 overflow-hidden gap-0 bg-background border-border">
        <DialogTitle className="sr-only">Creator Studio</DialogTitle>
        <DialogDescription className="sr-only">Create posts, GoatKits, GoatRanks, and more.</DialogDescription>

        {/* Banner */}
        <div className="relative h-28 w-full overflow-hidden flex-shrink-0">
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

            {/* ── Step 1: Type selector ── */}
            {step === "select" ? (
              <motion.div
                key="select"
                initial={{ opacity: 0, x: -20 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: 20 }}
                className="grid grid-cols-1 sm:grid-cols-3 gap-4"
              >
                <button onClick={() => handleSelect("rank")} data-testid="create-select-rank"
                  className="flex flex-col items-center justify-center p-6 rounded-xl border-2 border-dashed border-border hover:border-primary hover:bg-primary/5 transition-all group">
                  <div className="w-12 h-12 rounded-full bg-yellow-100 dark:bg-yellow-900/20 flex items-center justify-center mb-3 group-hover:scale-110 transition-transform">
                    <Trophy className="w-6 h-6 text-yellow-600 dark:text-yellow-400" />
                  </div>
                  <span className="font-bold">GoatRank</span>
                  <span className="text-xs text-muted-foreground mt-1">Goat of X? Settle the Debate</span>
                </button>

                <button onClick={() => handleSelect("kit")} data-testid="create-select-kit"
                  className="flex flex-col items-center justify-center p-6 rounded-xl border-2 border-dashed border-border hover:border-primary hover:bg-primary/5 transition-all group">
                  <div className="w-12 h-12 rounded-full bg-blue-100 dark:bg-blue-900/20 flex items-center justify-center mb-3 group-hover:scale-110 transition-transform">
                    <ShoppingBag className="w-6 h-6 text-blue-600 dark:text-blue-400" />
                  </div>
                  <span className="font-bold">GoatKit</span>
                  <span className="text-xs text-muted-foreground mt-1">Load Curated Kits, Earn Passive Income</span>
                </button>

                <button onClick={() => handleSelect("post")} data-testid="create-select-post2earn"
                  className="relative flex flex-col items-center justify-center p-6 rounded-xl border-2 border-dashed border-border hover:border-primary hover:bg-primary/5 transition-all group">
                  <div className="absolute -top-2 -right-2">
                    <span className="bg-primary text-white text-[9px] font-bold px-1.5 py-0.5 rounded-full">EARN</span>
                  </div>
                  <div className="w-12 h-12 rounded-full bg-pink-100 dark:bg-pink-900/20 flex items-center justify-center mb-3 group-hover:scale-110 transition-transform">
                    <Zap className="w-6 h-6 text-pink-600 dark:text-pink-400" />
                  </div>
                  <span className="font-bold">Post2Earn</span>
                  <span className="text-xs text-muted-foreground mt-1">Help your Tribe. Earn REKO today</span>
                </button>
              </motion.div>

            ) : (
              /* ── Step 2: Forms ── */
              <motion.div key="form"
                initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -20 }}
                className="space-y-5"
              >
                <div className="flex items-center justify-between">
                  <Button variant="ghost" size="sm" onClick={() => setStep("select")} className="-ml-2">
                    ← Back
                  </Button>
                  <span className="text-xs font-bold text-primary bg-primary/10 px-2 py-1 rounded-full flex items-center gap-1">
                    <img src={rekoIcon} className="w-3.5 h-3.5" />
                    Up to +{type === "post" ? rekoBreakdown.total : 50} REKO
                  </span>
                </div>

                {/* ══════════════ GOATRANK ══════════════ */}
                {type === "rank" && (
                  <div className="space-y-4">
                    <div className="space-y-2">
                      <Label>Settle the Debate. Vote your GOAT.</Label>
                      <Input placeholder="e.g. Best Pizza in NYC" data-testid="input-rank-title" />
                    </div>
                    <div className="space-y-2">
                      <Label>Options <span className="text-muted-foreground text-xs">(minimum 4)</span></Label>
                      {rankOptions.map((opt, idx) => (
                        <Input key={idx} placeholder={`Option ${idx + 1}`} value={opt}
                          data-testid={`input-rank-option-${idx}`}
                          onChange={e => { const n = [...rankOptions]; n[idx] = e.target.value; setRankOptions(n); }} />
                      ))}
                      {rankOptions.length < 7 && (
                        <Button variant="outline" size="sm" onClick={addRankOption} className="w-full border-dashed">
                          <Plus className="w-4 h-4 mr-2" /> Add Option
                        </Button>
                      )}
                    </div>
                  </div>
                )}

                {/* ══════════════ GOATKIT ══════════════ */}
                {type === "kit" && (
                  <div className="space-y-4">
                    <div className="grid grid-cols-2 gap-4">
                      <div className="space-y-2">
                        <Label>Kit Name</Label>
                        <Input placeholder="e.g. Golf Kit by Jordan Spieth" data-testid="input-kit-name" />
                      </div>
                      <div className="space-y-2">
                        <Label>Category</Label>
                        <Input placeholder="e.g. Sports & Outdoors" data-testid="input-kit-category" />
                      </div>
                    </div>
                    <div className="space-y-2">
                      <Label>Description</Label>
                      <Textarea placeholder="What makes this collection special?" data-testid="input-kit-description" />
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
                                <Input placeholder="e.g. Titleist Pro V1" value={item.name}
                                  data-testid={`input-kit-item-name-${idx}`}
                                  onChange={e => { const n = [...kitItems]; n[idx].name = e.target.value; setKitItems(n); }}
                                  className="border-none shadow-none focus-visible:ring-0 px-0" />
                              </TableCell>
                              <TableCell>
                                <div className="relative">
                                  <LinkIcon className="w-3 h-3 absolute left-0 top-1/2 -translate-y-1/2 text-muted-foreground" />
                                  <Input placeholder="https://..." value={item.link}
                                    data-testid={`input-kit-item-link-${idx}`}
                                    onChange={e => { const n = [...kitItems]; n[idx].link = e.target.value; setKitItems(n); }}
                                    className="border-none shadow-none focus-visible:ring-0 pl-5" />
                                </div>
                              </TableCell>
                              <TableCell>
                                <Button variant="ghost" size="icon" className="h-8 w-8 text-muted-foreground hover:text-destructive"
                                  onClick={() => removeKitItem(idx)} disabled={kitItems.length === 1}>
                                  <Trash2 className="w-4 h-4" />
                                </Button>
                              </TableCell>
                            </TableRow>
                          ))}
                        </TableBody>
                      </Table>
                      <div className="p-2 border-t bg-secondary/10 flex justify-between items-center">
                        <Button variant="ghost" size="sm" onClick={addKitItem} disabled={kitItems.length >= 10}
                          className="text-primary hover:text-primary/80">
                          <Plus className="w-4 h-4 mr-2" /> Add Item ({kitItems.length}/10)
                        </Button>
                        {kitItems.length >= 10 && <span className="text-xs text-muted-foreground">Max items reached</span>}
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

                {/* ══════════════ POST2EARN ══════════════ */}
                {type === "post" && (
                  <div className="space-y-5">

                    {/* Format picker */}
                    <div className="space-y-2">
                      <Label className="flex items-center gap-1.5 text-sm font-semibold">
                        Post Format
                      </Label>
                      <div className="grid grid-cols-4 sm:grid-cols-8 gap-2">
                        {POST_FORMATS.map(fmt => {
                          const Icon = fmt.icon;
                          const active = postFormat === fmt.id;
                          const isLive = fmt.id === "live";
                          return (
                            <button key={fmt.id} onClick={() => setPostFormat(fmt.id)}
                              data-testid={`post-format-${fmt.id}`} title={fmt.desc}
                              className={`flex flex-col items-center gap-1 p-2 rounded-lg border-2 text-[11px] font-semibold transition-all ${
                                active
                                  ? isLive ? "border-red-500 bg-red-50 dark:bg-red-900/20 text-red-600 dark:text-red-400"
                                           : "border-primary bg-primary/10 text-primary"
                                  : "border-border hover:border-primary/40 text-muted-foreground hover:text-foreground"
                              }`}>
                              <Icon className={`w-4 h-4 ${active && isLive ? "text-red-500" : ""}`} />
                              {fmt.label}
                              {fmt.utilityBonus > 0 && (
                                <span className="text-[9px] bg-green-100 dark:bg-green-900/30 text-green-700 dark:text-green-400 px-1 rounded-full leading-tight">
                                  +{fmt.utilityBonus}
                                </span>
                              )}
                            </button>
                          );
                        })}
                      </div>
                      <p className="text-xs text-muted-foreground">{formatConfig.desc}</p>
                    </div>

                    {/* ── Video capture (video mode) ── */}
                    {postFormat === "video" && (
                      <div className="space-y-2">
                        <Label className="flex items-center gap-1.5 text-sm font-semibold">
                          <Video className="w-3.5 h-3.5 text-muted-foreground" /> Camera Recording
                          <span className="text-[10px] text-green-600 dark:text-green-400 font-semibold ml-1">+20 REKO if recorded</span>
                        </Label>
                        <VideoCapture
                          mode="record"
                          onCapture={() => setVideoRecorded(true)}
                        />
                      </div>
                    )}

                    {/* ── Livestream (live mode) ── */}
                    {postFormat === "live" && (
                      <div className="space-y-3">
                        <div className="space-y-2">
                          <Label className="flex items-center gap-1.5 text-sm font-semibold">
                            <Radio className="w-3.5 h-3.5 text-red-500" />
                            <span className="text-red-600 dark:text-red-400">Live Stream</span>
                            <span className="text-[10px] bg-red-100 dark:bg-red-900/30 text-red-600 dark:text-red-400 px-1.5 py-0.5 rounded-full font-bold">+30 REKO</span>
                          </Label>
                          <Input
                            placeholder="Stream title — what are you showing today?"
                            value={streamTitle}
                            onChange={e => setStreamTitle(e.target.value)}
                            data-testid="input-stream-title"
                          />
                        </div>
                        <VideoCapture
                          mode="live"
                          streamTitle={streamTitle}
                          onLiveStateChange={state => { if (state === "ended") setLiveEnded(true); }}
                        />
                      </div>
                    )}

                    {/* ── Caption (non-video or caption for video) ── */}
                    {postFormat !== "live" && (
                      <div className="space-y-2">
                        <Label>
                          {postFormat === "review" ? "Your Review" :
                           postFormat === "how-to" ? "Steps / Instructions" :
                           postFormat === "checklist" ? "Your Checklist" :
                           postFormat === "tip" ? "Your Tip" :
                           postFormat === "video" ? "Caption (optional)" :
                           "Caption"}
                        </Label>
                        <Textarea
                          placeholder={
                            postFormat === "review" ? "Rate and describe your experience..." :
                            postFormat === "how-to" ? "Step 1: ...\nStep 2: ...\nStep 3: ..." :
                            postFormat === "checklist" ? "- Must-have item\n- Another essential\n- One more..." :
                            postFormat === "tip" ? "Here's something most people don't know..." :
                            postFormat === "video" ? "Add a caption to your clip..." :
                            "What's on your mind?"
                          }
                          className="min-h-[90px] resize-none"
                          value={postCaption}
                          onChange={e => setPostCaption(e.target.value)}
                          data-testid="input-post-caption"
                        />
                        <div className="flex justify-end">
                          <span className={`text-xs ${postCaption.length > 900 ? "text-destructive" : "text-muted-foreground"}`}>
                            {postCaption.length}/1000
                          </span>
                        </div>
                      </div>
                    )}

                    {/* ── Image URL (photo + optional for others) ── */}
                    {!isVideoMode && (postFormat === "photo" || postImageUrl) && (
                      <div className="space-y-2">
                        <Label className="flex items-center gap-1.5">
                          <ImageIcon className="w-3.5 h-3.5 text-muted-foreground" /> Image URL
                          {postFormat !== "photo" && <span className="text-[10px] text-muted-foreground font-normal">(optional)</span>}
                        </Label>
                        <div className="relative">
                          <Input placeholder="https://..." value={postImageUrl}
                            onChange={e => setPostImageUrl(e.target.value)}
                            data-testid="input-post-image-url" />
                          {postImageUrl && (
                            <button onClick={() => setPostImageUrl("")}
                              className="absolute right-2 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground">
                              <X className="w-3.5 h-3.5" />
                            </button>
                          )}
                        </div>
                        {postImageUrl && (
                          <img src={postImageUrl} alt="Preview"
                            className="w-full h-40 object-cover rounded-lg border"
                            onError={e => (e.currentTarget.style.display = "none")} />
                        )}
                      </div>
                    )}

                    {!isVideoMode && postFormat !== "photo" && !postImageUrl && (
                      <button onClick={() => setPostImageUrl(" ")}
                        className="flex items-center gap-2 text-xs text-muted-foreground hover:text-foreground transition-colors"
                        data-testid="button-add-image">
                        <ImageIcon className="w-3.5 h-3.5" />
                        Add an image <span className="text-green-600 dark:text-green-400 font-semibold">+5 REKO</span>
                      </button>
                    )}

                    {/* ── Category + Tags ── */}
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                      <div className="space-y-2">
                        <Label className="flex items-center gap-1.5">
                          <TrendingUp className="w-3.5 h-3.5 text-muted-foreground" /> Category
                        </Label>
                        <Select value={postCategory} onValueChange={setPostCategory}>
                          <SelectTrigger data-testid="select-post-category">
                            <SelectValue placeholder="Pick a category…" />
                          </SelectTrigger>
                          <SelectContent>
                            {CATEGORIES.map(c => (
                              <SelectItem key={c.value} value={c.value}>{c.label}</SelectItem>
                            ))}
                          </SelectContent>
                        </Select>
                      </div>

                      <div className="space-y-2">
                        <Label className="flex items-center gap-1.5">
                          <Tag className="w-3.5 h-3.5 text-muted-foreground" /> Tags
                          <span className="text-[10px] text-muted-foreground font-normal ml-1">3+ = +5 REKO</span>
                        </Label>
                        <div className="flex flex-wrap gap-1.5 min-h-[38px] px-3 py-2 rounded-md border border-input bg-transparent text-sm cursor-text"
                          onClick={e => (e.currentTarget.querySelector("input") as HTMLInputElement)?.focus()}>
                          {postTags.map(tag => (
                            <span key={tag} className="flex items-center gap-1 bg-secondary text-secondary-foreground text-xs px-2 py-0.5 rounded-full">
                              #{tag}
                              <button onClick={() => removeTag(tag)} className="hover:text-destructive"><X className="w-2.5 h-2.5" /></button>
                            </span>
                          ))}
                          <input className="flex-1 min-w-[80px] bg-transparent outline-none text-xs placeholder:text-muted-foreground"
                            placeholder={postTags.length === 0 ? "Type tag, press Enter…" : ""}
                            value={postTagInput}
                            onChange={e => setPostTagInput(e.target.value)}
                            onKeyDown={handleTagKeyDown}
                            data-testid="input-post-tags" />
                        </div>
                      </div>
                    </div>

                    {/* ── Tribe Targeting ── */}
                    <div className="space-y-2">
                      <Label className="flex items-center gap-1.5">
                        <Users className="w-3.5 h-3.5 text-muted-foreground" /> Reach Tribes
                        <span className="text-[10px] text-muted-foreground font-normal ml-1">
                          Target specific communities · multi-tribe = +5 REKO
                        </span>
                      </Label>
                      <div className="flex flex-wrap gap-2">
                        {TRIBES.map(tribe => {
                          const active = selectedTribes.includes(tribe.id);
                          const isAll = tribe.id === "all";
                          return (
                            <button key={tribe.id} onClick={() => toggleTribe(tribe.id)}
                              data-testid={`tribe-${tribe.id}`}
                              className={`flex items-center gap-1.5 text-xs px-3 py-1.5 rounded-full border-2 font-medium transition-all ${
                                active
                                  ? isAll
                                    ? "border-foreground bg-foreground text-background"
                                    : "border-primary bg-primary/10 text-primary"
                                  : "border-border text-muted-foreground hover:border-primary/40 hover:text-foreground"
                              }`}>
                              {isAll ? <Globe className="w-3 h-3" /> : <Users className="w-3 h-3" />}
                              {tribe.label}
                            </button>
                          );
                        })}
                      </div>
                      {selectedTribes.length > 0 && !selectedTribes.includes("all") && (
                        <p className="text-xs text-primary">
                          Posting to {selectedTribes.length} tribe{selectedTribes.length > 1 ? "s" : ""}
                          {selectedTribes.length > 1 ? " · +5 REKO bonus" : ""}
                        </p>
                      )}
                    </div>

                    {/* ── Link Kit / GoatRank ── */}
                    <div className="space-y-2">
                      <Label className="flex items-center gap-1.5">
                        <LinkIcon className="w-3.5 h-3.5 text-muted-foreground" /> Link Content
                        <span className="text-[10px] text-muted-foreground font-normal ml-1">+5 REKO</span>
                      </Label>
                      <div className="flex gap-2 flex-wrap">
                        <button onClick={() => { setLinkKit(!linkKit); setLinkRank(false); }}
                          data-testid="toggle-link-kit"
                          className={`flex items-center gap-1.5 text-xs px-3 py-1.5 rounded-full border-2 transition-all font-medium ${
                            linkKit ? "border-primary bg-primary/10 text-primary" : "border-border text-muted-foreground hover:border-primary/40"
                          }`}>
                          <ShoppingBag className="w-3.5 h-3.5" /> Link a GoatKit
                        </button>
                        <button onClick={() => { setLinkRank(!linkRank); setLinkKit(false); }}
                          data-testid="toggle-link-rank"
                          className={`flex items-center gap-1.5 text-xs px-3 py-1.5 rounded-full border-2 transition-all font-medium ${
                            linkRank ? "border-primary bg-primary/10 text-primary" : "border-border text-muted-foreground hover:border-primary/40"
                          }`}>
                          <Trophy className="w-3.5 h-3.5" /> Link a GoatRank
                        </button>
                      </div>
                      {linkKit && (
                        <Input placeholder="Paste Kit ID or URL…" value={linkedKitId}
                          onChange={e => setLinkedKitId(e.target.value)} data-testid="input-linked-kit-id" />
                      )}
                      {linkRank && (
                        <Input placeholder="Paste GoatRank ID or URL…" value={linkedRankId}
                          onChange={e => setLinkedRankId(e.target.value)} data-testid="input-linked-rank-id" />
                      )}
                    </div>

                    {/* ── REKO Earnings Breakdown ── */}
                    <div className="bg-gradient-to-br from-primary/5 to-primary/10 border border-primary/20 rounded-xl p-4 space-y-2">
                      <p className="text-xs font-bold text-primary flex items-center gap-1.5">
                        <img src={rekoIcon} className="w-3.5 h-3.5" /> REKO Earnings Preview
                      </p>
                      <div className="space-y-1 text-xs">
                        <div className="flex justify-between text-muted-foreground">
                          <span>Base reward</span>
                          <span className="font-mono font-semibold text-foreground">+{rekoBreakdown.base}</span>
                        </div>
                        {rekoBreakdown.utilityBonus > 0 && (
                          <div className="flex justify-between text-green-700 dark:text-green-400">
                            <span>
                              {postFormat === "video" ? "Video post" :
                               postFormat === "live" ? "Livestream" :
                               `Utility post (${postFormat})`} bonus
                            </span>
                            <span className="font-mono font-semibold">+{rekoBreakdown.utilityBonus}</span>
                          </div>
                        )}
                        {rekoBreakdown.videoBonus > 0 && (
                          <div className="flex justify-between text-green-700 dark:text-green-400">
                            <span>Video recorded</span>
                            <span className="font-mono font-semibold">+{rekoBreakdown.videoBonus}</span>
                          </div>
                        )}
                        {rekoBreakdown.imageBonus > 0 && (
                          <div className="flex justify-between text-green-700 dark:text-green-400">
                            <span>Image included</span>
                            <span className="font-mono font-semibold">+{rekoBreakdown.imageBonus}</span>
                          </div>
                        )}
                        {rekoBreakdown.tagsBonus > 0 && (
                          <div className="flex justify-between text-green-700 dark:text-green-400">
                            <span>3+ tags</span>
                            <span className="font-mono font-semibold">+{rekoBreakdown.tagsBonus}</span>
                          </div>
                        )}
                        {rekoBreakdown.tribeBonus > 0 && (
                          <div className="flex justify-between text-green-700 dark:text-green-400">
                            <span>Multi-tribe targeting</span>
                            <span className="font-mono font-semibold">+{rekoBreakdown.tribeBonus}</span>
                          </div>
                        )}
                        {rekoBreakdown.linkBonus > 0 && (
                          <div className="flex justify-between text-green-700 dark:text-green-400">
                            <span>Linked content</span>
                            <span className="font-mono font-semibold">+{rekoBreakdown.linkBonus}</span>
                          </div>
                        )}
                        <div className="flex justify-between font-bold text-foreground border-t border-primary/20 pt-1.5 mt-1.5">
                          <span>Total</span>
                          <span className="font-mono text-primary">{rekoBreakdown.total} REKO</span>
                        </div>
                      </div>
                    </div>
                  </div>
                )}

                {/* Submit row */}
                <div className="pt-2 flex justify-end gap-2">
                  <Button variant="ghost" onClick={() => setOpen(false)}>Cancel</Button>
                  <Button onClick={handleSubmit} className="bg-primary text-white gap-2" data-testid="button-submit-create">
                    <Zap className="w-4 h-4" />
                    {type === "post"
                      ? postFormat === "live"
                        ? liveEnded ? "Post Stream Recap" : "Schedule Stream"
                        : `Post & Earn ${rekoBreakdown.total} REKO`
                      : "Publish & Earn"}
                  </Button>
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </DialogContent>
    </Dialog>
  );
}

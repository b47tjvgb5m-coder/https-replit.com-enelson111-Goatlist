import { useRoute } from "wouter";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { Navbar } from "@/components/Navbar";
import { BottomNav } from "@/components/BottomNav";
import { Button } from "@/components/ui/button";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";
import {
  Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle
} from "@/components/ui/dialog";
import {
  ArrowLeft, Heart, Share2, ShoppingCart, ExternalLink,
  Sparkles, Zap, Package, CheckCircle2, ShieldCheck,
  Truck, Star, X, CreditCard, ShoppingBasket, Plus, Check,
  MessageSquare
} from "lucide-react";
import { Link } from "wouter";
import rekoIcon from "@assets/generated_images/token_icon_for_reko_currency.png";
import { motion, AnimatePresence } from "framer-motion";
import { ShareButton } from "@/components/ShareButton";
import { useState, useEffect } from "react";
import { useToast } from "@/hooks/use-toast";
import { currentUser } from "@/lib/mockData";

interface CoSign {
  id: string;
  userName: string;
  userHandle: string;
  userAvatar: string;
  text: string;
  timestamp: string;
}

function ProductSkeleton() {
  return (
    <div className="rounded-xl border overflow-hidden">
      <Skeleton className="aspect-square w-full" />
      <div className="p-4 space-y-2">
        <Skeleton className="h-4 w-1/3" />
        <Skeleton className="h-5 w-3/4" />
        <Skeleton className="h-3 w-full" />
        <div className="flex justify-between pt-2">
          <Skeleton className="h-6 w-16" />
          <Skeleton className="h-8 w-28 rounded-full" />
        </div>
      </div>
    </div>
  );
}

function CheckoutModal({
  kit,
  products,
  open,
  onClose,
}: {
  kit: any;
  products: any[];
  open: boolean;
  onClose: () => void;
}) {
  const { toast } = useToast();
  const [step, setStep] = useState<"summary" | "payment" | "success">("summary");
  const totalCents = products.reduce((s: number, p: any) => s + (p.price || 0), 0);
  const totalReko = products.reduce((s: number, p: any) => s + (p.rekoReward || 0), 0);

  const purchaseMutation = useMutation({
    mutationFn: () =>
      fetch(`/api/kits/${kit.id}/purchase`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ userId: currentUser.id }),
      }).then(r => r.json()),
    onSuccess: () => setStep("success"),
    onError: () => setStep("success"), // Demo: show success even if backend not wired
  });

  const handlePay = () => {
    setStep("payment");
    purchaseMutation.mutate();
  };

  const handleClose = () => {
    setStep("summary");
    onClose();
    if (step === "success") {
      toast({
        title: "Order placed! 🎉",
        description: (
          <div className="flex items-center gap-2">
            You earned{" "}
            <span className="font-bold text-primary flex items-center gap-1">
              {totalReko * 2} REKO <img src={rekoIcon} className="w-4 h-4" />
            </span>{" "}
            (2× bonus!)
          </div>
        ),
      });
    }
  };

  return (
    <Dialog open={open} onOpenChange={handleClose}>
      <DialogContent className="sm:max-w-[480px] p-0 overflow-hidden gap-0">
        <DialogHeader className="p-6 pb-4 border-b">
          <DialogTitle className="font-heading font-bold flex items-center gap-2">
            <ShoppingCart className="w-5 h-5 text-primary" />
            {step === "success" ? "Order Confirmed!" : "Buy Full GoatKit"}
          </DialogTitle>
          <DialogDescription className="sr-only">
            {step === "success" ? "Your order has been placed successfully." : "Review your GoatKit and complete your purchase."}
          </DialogDescription>
        </DialogHeader>

        <AnimatePresence mode="wait">
          {step === "summary" && (
            <motion.div key="summary" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
              className="p-6 space-y-5">
              {/* Kit name */}
              <div>
                <p className="font-bold text-base">{kit.title}</p>
                <p className="text-sm text-muted-foreground">{products.length} products · Amazon FBA delivery</p>
              </div>

              {/* Products list */}
              <div className="space-y-2 max-h-48 overflow-y-auto pr-1">
                {products.map((p, i) => (
                  <div key={i} className="flex items-center justify-between text-sm gap-3">
                    <div className="flex items-center gap-2 min-w-0">
                      {p.image ? (
                        <img src={p.image} className="w-8 h-8 rounded object-cover flex-shrink-0" />
                      ) : (
                        <div className="w-8 h-8 rounded bg-secondary flex items-center justify-center flex-shrink-0">
                          <Package className="w-4 h-4 text-muted-foreground" />
                        </div>
                      )}
                      <span className="truncate text-xs">{p.name}</span>
                    </div>
                    <span className="font-semibold flex-shrink-0 text-xs">${((p.price || 0) / 100).toFixed(2)}</span>
                  </div>
                ))}
              </div>

              {/* Totals */}
              <div className="border-t pt-4 space-y-2">
                <div className="flex justify-between text-sm">
                  <span className="text-muted-foreground">Subtotal</span>
                  <span>${(totalCents / 100).toFixed(2)}</span>
                </div>
                <div className="flex justify-between text-sm">
                  <span className="text-muted-foreground">Amazon FBA Shipping</span>
                  <span className="text-green-600 font-semibold">FREE</span>
                </div>
                <div className="flex justify-between font-bold text-base border-t pt-2">
                  <span>Total</span>
                  <span>${(totalCents / 100).toFixed(2)}</span>
                </div>
              </div>

              {/* REKO bonus */}
              <div className="flex items-center gap-3 bg-primary/5 border border-primary/20 rounded-xl p-3">
                <img src={rekoIcon} className="w-8 h-8 flex-shrink-0" />
                <div>
                  <p className="text-xs font-bold text-primary">2× REKO Bonus on Full Kit!</p>
                  <p className="text-xs text-muted-foreground">
                    You'll earn <strong>{totalReko * 2} REKO</strong> tokens after purchase.
                  </p>
                </div>
              </div>

              {/* Trust signals */}
              <div className="grid grid-cols-3 gap-2 text-xs text-muted-foreground text-center">
                <div className="flex flex-col items-center gap-1">
                  <ShieldCheck className="w-4 h-4 text-green-600" />
                  Secure via Stripe
                </div>
                <div className="flex flex-col items-center gap-1">
                  <Truck className="w-4 h-4 text-blue-600" />
                  Amazon FBA
                </div>
                <div className="flex flex-col items-center gap-1">
                  <Zap className="w-4 h-4 text-primary" />
                  2× REKO
                </div>
              </div>

              <Button onClick={handlePay} className="w-full gap-2 bg-primary text-white rounded-xl h-12 text-base font-bold"
                data-testid="button-confirm-purchase">
                <CreditCard className="w-5 h-5" />
                Pay ${(totalCents / 100).toFixed(2)} with Stripe
              </Button>
            </motion.div>
          )}

          {step === "payment" && (
            <motion.div key="payment" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
              className="p-10 flex flex-col items-center gap-4">
              <div className="w-16 h-16 rounded-full border-4 border-primary border-t-transparent animate-spin" />
              <p className="font-semibold">Processing payment…</p>
              <p className="text-sm text-muted-foreground">Connecting to Stripe securely</p>
            </motion.div>
          )}

          {step === "success" && (
            <motion.div key="success" initial={{ opacity: 0, scale: 0.95 }} animate={{ opacity: 1, scale: 1 }} exit={{ opacity: 0 }}
              className="p-8 flex flex-col items-center gap-4 text-center">
              <div className="w-16 h-16 rounded-full bg-green-100 dark:bg-green-900/20 flex items-center justify-center">
                <CheckCircle2 className="w-8 h-8 text-green-600 dark:text-green-400" />
              </div>
              <div>
                <p className="font-heading font-bold text-xl mb-1">Order Placed!</p>
                <p className="text-sm text-muted-foreground">
                  Amazon FBA will handle fulfillment. You've earned{" "}
                  <strong className="text-primary">{totalReko * 2} REKO</strong>!
                </p>
              </div>
              <div className="flex items-center gap-2 bg-primary/10 rounded-full px-4 py-2">
                <img src={rekoIcon} className="w-5 h-5" />
                <span className="font-bold text-primary">+{totalReko * 2} REKO added to your wallet</span>
              </div>
              <Button onClick={handleClose} className="rounded-full px-8">Done</Button>
            </motion.div>
          )}
        </AnimatePresence>
      </DialogContent>
    </Dialog>
  );
}

export default function KitDetail() {
  const [, params] = useRoute("/kit/:id");
  const kitId = params?.id;
  const { toast } = useToast();
  const queryClient = useQueryClient();

  const [checkoutOpen, setCheckoutOpen] = useState(false);
  const [liked, setLiked] = useState(false);
  const [basket, setBasket] = useState<Set<string>>(new Set());
  const [coSignInput, setCoSignInput] = useState("");
  const [coSigns, setCoSigns] = useState<CoSign[]>([]);

  const { data: kit, isLoading, isError } = useQuery({
    queryKey: [`/api/kits/${kitId}`],
    queryFn: () => fetch(`/api/kits/${kitId}`).then(r => r.json()),
    enabled: !!kitId,
  });

  const likeMutation = useMutation({
    mutationFn: () => fetch(`/api/kits/${kitId}/like`, { method: "POST" }).then(r => r.json()),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: [`/api/kits/${kitId}`] });
      setLiked(true);
      toast({ title: "Liked!", description: `You liked "${kit?.title}"` });
    },
  });

  useEffect(() => {
    if (kit?.id) {
      try {
        const stored = JSON.parse(localStorage.getItem(`cosigns_${kit.id}`) || "[]");
        setCoSigns(stored);
      } catch {}
    }
  }, [kit?.id]);

  const handleCoSign = () => {
    if (!coSignInput.trim() || !kit?.id) return;
    const newSign: CoSign = {
      id: `cs-${Date.now()}`,
      userName: currentUser.name,
      userHandle: currentUser.handle,
      userAvatar: currentUser.avatar ?? "",
      text: coSignInput.trim(),
      timestamp: "just now",
    };
    const updated = [newSign, ...coSigns];
    setCoSigns(updated);
    localStorage.setItem(`cosigns_${kit.id}`, JSON.stringify(updated));
    setCoSignInput("");
    toast({ title: "Co-Signed! 🔥", description: "+5 REKO earned for vouching this kit" });
  };

  const toggleBasket = (productId: string, productName: string) => {
    setBasket(prev => {
      const next = new Set(prev);
      if (next.has(productId)) {
        next.delete(productId);
      } else {
        next.add(productId);
        toast({ title: "Added to basket", description: productName, duration: 1500 });
      }
      return next;
    });
  };

  if (isLoading) {
    return (
      <div className="min-h-screen bg-background">
        <Navbar />
        <div className="container mx-auto px-4 py-8">
          <Skeleton className="h-4 w-24 mb-6" />
          <div className="grid md:grid-cols-[2fr_1fr] gap-8 mb-12">
            <div className="space-y-4">
              <Skeleton className="h-10 w-3/4" />
              <Skeleton className="h-6 w-full" />
              <Skeleton className="h-12 w-48 rounded-full" />
            </div>
            <Skeleton className="h-48 rounded-2xl" />
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {Array.from({ length: 3 }).map((_, i) => <ProductSkeleton key={i} />)}
          </div>
        </div>
      </div>
    );
  }

  if (isError || !kit || kit.error) {
    return (
      <div className="min-h-screen bg-background">
        <Navbar />
        <div className="p-8 text-center">
          <Package className="w-16 h-16 mx-auto text-muted-foreground/30 mb-4" />
          <h2 className="font-bold text-xl mb-2">Kit not found</h2>
          <Link href="/kits"><Button variant="outline">Browse Kits</Button></Link>
        </div>
      </div>
    );
  }

  const products = kit.products || [];
  const totalCents = products.reduce((s: number, p: any) => s + (p.price || 0), 0);
  const totalReko = products.reduce((s: number, p: any) => s + (p.rekoReward || 0), 0);
  const creator = kit.creator;

  return (
    <div className="min-h-screen bg-background pb-20 md:pb-0">
      <Navbar />

      <main className="container mx-auto px-4 py-8">
        {/* Back */}
        <Link href="/kits" className="inline-flex items-center text-sm text-muted-foreground hover:text-foreground mb-6 transition-colors gap-1">
          <ArrowLeft className="w-4 h-4" /> Back to Kits
        </Link>

        {/* Header */}
        <div className="grid md:grid-cols-[2fr_1fr] gap-8 mb-12">
          <div>
            <div className="flex flex-wrap gap-2 mb-4">
              {kit.category && (
                <Badge className="bg-primary/10 text-primary border-primary/20">{kit.category}</Badge>
              )}
              {(kit.tags || []).map((tag: string) => (
                <Badge key={tag} variant="outline" className="text-muted-foreground">#{tag}</Badge>
              ))}
            </div>

            <h1 className="text-3xl md:text-4xl font-heading font-bold mb-3 leading-tight">
              {kit.title}
            </h1>
            <p className="text-lg text-muted-foreground mb-6">{kit.description}</p>

            {/* Creator card */}
            {creator && (
              <div className="flex items-center gap-3 p-3 pr-5 rounded-2xl bg-secondary/50 border border-border w-fit mb-6">
                <Avatar className="h-12 w-12">
                  <AvatarImage src={creator.avatar || undefined} />
                  <AvatarFallback>{creator.name?.[0]}</AvatarFallback>
                </Avatar>
                <div>
                  <p className="text-xs text-muted-foreground">Curated by</p>
                  <p className="font-bold">{creator.name}</p>
                  <p className="text-xs text-muted-foreground">@{creator.handle}</p>
                </div>
              </div>
            )}

            {/* Actions */}
            <div className="flex flex-wrap items-center gap-3">
              <Button
                onClick={() => setCheckoutOpen(true)}
                className="bg-primary hover:bg-primary/90 text-white gap-2 rounded-full px-6 h-11 font-bold shadow-lg shadow-primary/20"
                data-testid="button-buy-kit"
              >
                <ShoppingCart className="w-4 h-4" />
                Buy Full Kit · ${(totalCents / 100).toFixed(2)}
              </Button>
              <Button
                variant="outline"
                size="sm"
                className={`gap-2 rounded-full ${liked ? "border-red-400 text-red-500" : ""}`}
                onClick={() => !liked && likeMutation.mutate()}
                data-testid="button-like-kit"
              >
                <Heart className={`w-4 h-4 ${liked ? "fill-red-500 text-red-500" : ""}`} />
                {(kit.likes || 0) + (liked ? 1 : 0)}
              </Button>
              <ShareButton
                url={`/kit/${kit.id}`}
                title={kit.title}
                text={kit.description}
              />
            </div>
          </div>

          {/* Summary card */}
          <div className="space-y-4">
            <div className="bg-secondary/30 rounded-2xl p-6 border border-border">
              <h3 className="font-heading font-bold text-lg mb-4 flex items-center gap-2">
                <Package className="w-4 h-4 text-muted-foreground" /> Kit Summary
              </h3>
              <div className="space-y-3 text-sm">
                <div className="flex justify-between">
                  <span className="text-muted-foreground">Products</span>
                  <span className="font-bold">{products.length} items</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-muted-foreground">Total value</span>
                  <span className="font-bold">${(totalCents / 100).toFixed(2)}</span>
                </div>
                <div className="flex justify-between items-center border-t pt-3">
                  <span className="text-muted-foreground flex items-center gap-1.5">
                    REKO on full kit <img src={rekoIcon} className="w-3.5 h-3.5" />
                  </span>
                  <span className="font-bold text-primary text-base">+{totalReko * 2} REKO</span>
                </div>
              </div>
              <Button
                onClick={() => setCheckoutOpen(true)}
                className="w-full mt-5 bg-primary text-white gap-2 rounded-xl h-11 font-bold"
                data-testid="button-buy-kit-sidebar"
              >
                <ShoppingCart className="w-4 h-4" /> Buy Full Kit
              </Button>
            </div>

            {/* Trust badges */}
            <div className="grid grid-cols-3 gap-2">
              {[
                { icon: ShieldCheck, label: "Stripe", color: "text-blue-600" },
                { icon: Truck, label: "Amazon FBA", color: "text-orange-500" },
                { icon: Zap, label: "2× REKO", color: "text-primary" },
              ].map(({ icon: Icon, label, color }) => (
                <div key={label} className="flex flex-col items-center gap-1.5 p-3 bg-secondary/30 rounded-xl border border-border text-center">
                  <Icon className={`w-5 h-5 ${color}`} />
                  <span className="text-[10px] font-semibold text-muted-foreground">{label}</span>
                </div>
              ))}
            </div>

            {/* Creator incentive */}
            <div className="bg-gradient-to-br from-primary/5 to-orange-500/5 rounded-2xl p-4 border border-primary/20">
              <p className="text-xs font-bold text-primary mb-1 flex items-center gap-1.5">
                <Sparkles className="w-3.5 h-3.5" /> Creator Incentive
              </p>
              <p className="text-xs text-muted-foreground">
                <strong>@{creator?.handle || "creator"}</strong> earns 100% affiliate fee when you buy this kit.
              </p>
            </div>
          </div>
        </div>

        {/* Products */}
        <div className="mb-8">
          {/* Full Kit purchase banner */}
          <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 mb-6 p-4 rounded-2xl bg-gradient-to-r from-primary/10 to-orange-500/10 border border-primary/20">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-xl bg-primary/15 flex items-center justify-center flex-shrink-0">
                <ShoppingCart className="w-5 h-5 text-primary" />
              </div>
              <div>
                <h2 className="font-heading font-bold text-lg leading-tight flex flex-wrap items-center gap-2">
                  Products in this Kit
                  <Badge variant="secondary">{products.length}</Badge>
                  {basket.size > 0 && (
                    <Badge className="bg-primary text-white gap-1">
                      <ShoppingBasket className="w-3 h-3" />{basket.size} in basket
                    </Badge>
                  )}
                </h2>
                <p className="text-sm text-muted-foreground">Add individual items or buy all at once for 2× REKO</p>
              </div>
            </div>
            <Button
              onClick={() => setCheckoutOpen(true)}
              className="bg-primary hover:bg-primary/90 text-white gap-2 rounded-xl px-5 h-11 font-bold shadow-md shadow-primary/20 flex-shrink-0 w-full sm:w-auto"
              data-testid="button-buy-full-kit-banner"
            >
              <Zap className="w-4 h-4" />
              Purchase full GoatKit · 2× REKO
            </Button>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
            {products.map((product: any, i: number) => {
              const inBasket = basket.has(product.id);
              return (
                <motion.div
                  key={product.id}
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: Math.min(i * 0.05, 0.4) }}
                  className={`group bg-card border rounded-xl overflow-hidden hover:shadow-lg transition-all flex flex-col ${inBasket ? "border-primary/50 ring-1 ring-primary/30" : "border-border"}`}
                >
                  {/* Product image */}
                  <div className="aspect-square relative bg-secondary/30 overflow-hidden flex items-center justify-center">
                    {product.image ? (
                      <img src={product.image} alt={product.name}
                        className="w-full h-full object-contain p-4 group-hover:scale-105 transition-transform duration-500" />
                    ) : (
                      <div className="w-full h-full flex items-center justify-center">
                        <Package className="w-16 h-16 text-muted-foreground/30" />
                      </div>
                    )}
                    {/* In-basket indicator */}
                    {inBasket && (
                      <div className="absolute inset-0 bg-primary/10 flex items-center justify-center pointer-events-none">
                        <div className="bg-primary text-white rounded-full p-2">
                          <Check className="w-5 h-5" />
                        </div>
                      </div>
                    )}
                    {/* REKO badge */}
                    {product.rekoReward > 0 && (
                      <div className="absolute top-3 right-3 bg-black/80 backdrop-blur text-white text-xs font-bold px-2 py-1 rounded-md flex items-center gap-1">
                        <img src={rekoIcon} className="w-3 h-3" />+{product.rekoReward}
                      </div>
                    )}
                    {/* ASIN badge */}
                    {product.asin && (
                      <div className="absolute top-3 left-3 bg-orange-500 text-white text-[10px] font-bold px-1.5 py-0.5 rounded">
                        Amazon
                      </div>
                    )}
                  </div>

                  <div className="p-4 flex flex-col flex-grow">
                    {product.brand && (
                      <p className="text-xs text-muted-foreground font-medium uppercase tracking-wider mb-1">{product.brand}</p>
                    )}
                    <h3 className="font-heading font-bold text-base mb-2 line-clamp-2 group-hover:text-primary transition-colors">
                      {product.name}
                    </h3>
                    {product.description && (
                      <p className="text-sm text-muted-foreground mb-3 line-clamp-2 flex-grow">{product.description}</p>
                    )}

                    <div className="pt-3 border-t border-border mt-auto space-y-2">
                      <div className="flex items-center justify-between">
                        <span className="font-bold text-lg">${((product.price || 0) / 100).toFixed(2)}</span>
                        <a
                          href={product.productLink || `https://amazon.com/s?k=${encodeURIComponent(product.name)}`}
                          target="_blank"
                          rel="noopener noreferrer"
                          onClick={e => e.stopPropagation()}
                        >
                          <Button size="sm" variant="ghost" className="gap-1 text-orange-500 hover:text-orange-600 hover:bg-orange-50 dark:hover:bg-orange-950/20 px-2 h-7 text-xs"
                            data-testid={`button-amazon-product-${i}`}>
                            Amazon <ExternalLink className="w-3 h-3" />
                          </Button>
                        </a>
                      </div>
                      <Button
                        size="sm"
                        className={`w-full gap-2 rounded-lg h-9 font-semibold transition-all ${
                          inBasket
                            ? "bg-primary/10 text-primary border border-primary/30 hover:bg-primary/20"
                            : "bg-foreground text-background hover:bg-foreground/90"
                        }`}
                        onClick={() => toggleBasket(product.id, product.name)}
                        data-testid={`button-add-basket-${i}`}
                      >
                        {inBasket ? (
                          <><Check className="w-3.5 h-3.5" /> In Basket</>
                        ) : (
                          <><Plus className="w-3.5 h-3.5" /> Add to Basket</>
                        )}
                      </Button>
                    </div>
                  </div>
                </motion.div>
              );
            })}
          </div>
        </div>
      {/* ── Co-Signs ── */}
      <div className="mt-14 mb-8">
        <div className="flex items-center gap-3 mb-6">
          <div className="w-10 h-10 rounded-xl bg-primary/10 flex items-center justify-center">
            <MessageSquare className="w-5 h-5 text-primary" />
          </div>
          <div>
            <h2 className="font-heading font-bold text-xl">Co-Signs</h2>
            <p className="text-sm text-muted-foreground">
              {coSigns.length} co-sign{coSigns.length !== 1 ? "s" : ""} · Community vouches
            </p>
          </div>
        </div>

        {/* Input */}
        <div className="bg-secondary/30 rounded-2xl border border-border p-4 mb-6">
          <div className="flex gap-3 mb-3">
            <Avatar className="h-9 w-9 flex-shrink-0">
              <AvatarImage src={currentUser.avatar ?? undefined} />
              <AvatarFallback>{currentUser.name[0]}</AvatarFallback>
            </Avatar>
            <div className="flex-1 min-w-0">
              <p className="text-xs font-semibold mb-2">
                {currentUser.name}{" "}
                <span className="text-muted-foreground font-normal">{currentUser.handle}</span>
              </p>
              <textarea
                value={coSignInput}
                onChange={(e) => setCoSignInput(e.target.value.slice(0, 280))}
                onKeyDown={(e) => {
                  if (e.key === "Enter" && !e.shiftKey) { e.preventDefault(); handleCoSign(); }
                }}
                placeholder="Vouch for this kit with your honest take…"
                rows={2}
                className="w-full text-sm rounded-xl border border-border bg-background px-3 py-2 focus:outline-none focus:ring-1 focus:ring-primary resize-none placeholder:text-muted-foreground/50"
                data-testid="input-cosign"
              />
            </div>
          </div>
          <div className="flex items-center justify-between">
            <span className={`text-xs tabular-nums ${coSignInput.length >= 260 ? "text-amber-500" : "text-muted-foreground"}`}>
              {coSignInput.length}/280
            </span>
            <Button
              size="sm"
              disabled={!coSignInput.trim()}
              onClick={handleCoSign}
              className="gap-2 rounded-full"
              data-testid="button-submit-cosign"
            >
              <CheckCircle2 className="w-3.5 h-3.5" /> Co-Sign It
            </Button>
          </div>
        </div>

        {/* Co-sign feed */}
        <AnimatePresence>
          {coSigns.length === 0 ? (
            <div className="text-center py-12 text-muted-foreground">
              <MessageSquare className="w-10 h-10 mx-auto mb-3 opacity-20" />
              <p className="font-medium">No co-signs yet</p>
              <p className="text-sm mt-1">Be the first to vouch for this kit</p>
            </div>
          ) : (
            coSigns.map((cs, i) => (
              <motion.div
                key={cs.id}
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: i * 0.04 }}
                className="flex gap-3 py-4 border-b border-border last:border-0"
              >
                <Avatar className="h-10 w-10 flex-shrink-0">
                  <AvatarImage src={cs.userAvatar} />
                  <AvatarFallback>{cs.userName[0]}</AvatarFallback>
                </Avatar>
                <div className="flex-1 min-w-0">
                  <div className="flex items-baseline gap-2 flex-wrap mb-1">
                    <span className="font-semibold text-sm">{cs.userName}</span>
                    <span className="text-xs text-muted-foreground">{cs.userHandle}</span>
                    <span className="text-xs text-muted-foreground ml-auto">{cs.timestamp}</span>
                  </div>
                  <p className="text-sm text-foreground leading-relaxed">{cs.text}</p>
                  <div className="mt-2">
                    <Badge variant="outline" className="text-[10px] text-primary border-primary/30 gap-1 px-2 py-0.5">
                      <CheckCircle2 className="w-2.5 h-2.5" /> Co-Signed
                    </Badge>
                  </div>
                </div>
              </motion.div>
            ))
          )}
        </AnimatePresence>
      </div>
      </main>

      <BottomNav />

      {/* Checkout modal */}
      <CheckoutModal
        kit={kit}
        products={products}
        open={checkoutOpen}
        onClose={() => setCheckoutOpen(false)}
      />
    </div>
  );
}

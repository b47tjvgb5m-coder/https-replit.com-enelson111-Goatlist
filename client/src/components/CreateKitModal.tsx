import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { X, Plus, Trash2, ShoppingBag, Zap, ChevronRight, ChevronLeft, Loader2, Check, Package } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Badge } from "@/components/ui/badge";
import { currentUser } from "@/lib/mockData";
import { useToast } from "@/hooks/use-toast";

const CATEGORIES = [
  { id: "Tech",       emoji: "💻" },
  { id: "Fitness",    emoji: "💪" },
  { id: "Kitchen",    emoji: "🍳" },
  { id: "Fashion",    emoji: "👗" },
  { id: "Gaming",     emoji: "🎮" },
  { id: "Travel",     emoji: "✈️" },
  { id: "Finance",    emoji: "💰" },
  { id: "Books",      emoji: "📚" },
  { id: "Beauty",     emoji: "✨" },
  { id: "Home",       emoji: "🏠" },
  { id: "Music",      emoji: "🎵" },
  { id: "Sports",     emoji: "⚽" },
  { id: "Health",     emoji: "🌿" },
  { id: "Other",      emoji: "📦" },
];

interface Product {
  name: string;
  productLink: string;
  brand: string;
  price: string;
}

const EMPTY_PRODUCT = (): Product => ({ name: "", productLink: "", brand: "", price: "" });

interface Props {
  open: boolean;
  onClose: () => void;
  onCreated?: () => void;
}

export function CreateKitModal({ open, onClose, onCreated }: Props) {
  const { toast } = useToast();
  const queryClient = useQueryClient();
  const [step, setStep] = useState<1 | 2>(1);

  // Step 1 fields
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [category, setCategory] = useState("");
  const [tagInput, setTagInput] = useState("");
  const [tags, setTags] = useState<string[]>([]);

  // Step 2 fields
  const [products, setProducts] = useState<Product[]>([EMPTY_PRODUCT()]);

  const createMutation = useMutation({
    mutationFn: async () => {
      const payload = {
        title: title.trim(),
        description: description.trim() || null,
        category: category || null,
        creatorId: currentUser.id,
        tags,
        products: products
          .filter(p => p.name.trim() && p.productLink.trim())
          .map(p => ({
            name: p.name.trim(),
            productLink: p.productLink.trim(),
            brand: p.brand.trim() || null,
            price: Math.round(parseFloat(p.price || "0") * 100),
            image: null,
          })),
      };
      const res = await fetch("/api/kits", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      if (!res.ok) throw new Error(await res.text());
      return res.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: [`/api/users/${currentUser.id}/kits`] });
      queryClient.invalidateQueries({ queryKey: ["/api/kits"] });
      toast({
        title: "Kit created! 🎉",
        description: `"${title}" is live. You earned 50 REKO!`,
      });
      handleClose();
      onCreated?.();
    },
    onError: (e: any) => {
      toast({ title: "Failed to create kit", description: e.message, variant: "destructive" });
    },
  });

  function handleClose() {
    setStep(1);
    setTitle(""); setDescription(""); setCategory(""); setTagInput(""); setTags([]);
    setProducts([EMPTY_PRODUCT()]);
    onClose();
  }

  function addTag() {
    const t = tagInput.trim().toLowerCase().replace(/\s+/g, "-");
    if (t && !tags.includes(t) && tags.length < 8) {
      setTags(prev => [...prev, t]);
      setTagInput("");
    }
  }

  function updateProduct(i: number, field: keyof Product, value: string) {
    setProducts(prev => prev.map((p, idx) => idx === i ? { ...p, [field]: value } : p));
  }

  function addProduct() {
    if (products.length < 10) setProducts(prev => [...prev, EMPTY_PRODUCT()]);
  }

  function removeProduct(i: number) {
    if (products.length > 1) setProducts(prev => prev.filter((_, idx) => idx !== i));
  }

  const step1Valid = title.trim().length >= 3;
  const step2Valid = products.some(p => p.name.trim() && p.productLink.trim());

  return (
    <AnimatePresence>
      {open && (
        <>
          {/* Backdrop */}
          <motion.div
            key="ckm-bg"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-[80] bg-black/60 backdrop-blur-sm"
            onClick={handleClose}
          />

          {/* Sheet */}
          <motion.div
            key="ckm-sheet"
            initial={{ opacity: 0, y: 40, scale: 0.97 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 40, scale: 0.97 }}
            transition={{ type: "spring", stiffness: 380, damping: 32 }}
            className="fixed inset-x-0 bottom-0 z-[80] md:inset-0 md:flex md:items-center md:justify-center md:p-6 pointer-events-none"
          >
            <div
              className="pointer-events-auto w-full md:max-w-2xl bg-background rounded-t-3xl md:rounded-2xl shadow-2xl border border-border overflow-hidden flex flex-col max-h-[92dvh]"
              onClick={e => e.stopPropagation()}
              data-testid="create-kit-modal"
            >
              {/* Header */}
              <div className="flex items-center justify-between px-5 py-4 border-b border-border flex-shrink-0">
                <div className="flex items-center gap-3">
                  <div className="w-9 h-9 rounded-xl bg-primary/10 flex items-center justify-center">
                    <Package className="w-5 h-5 text-primary" />
                  </div>
                  <div>
                    <h2 className="font-heading font-bold text-base">Create a GoatKit</h2>
                    <div className="flex items-center gap-1.5 mt-0.5">
                      <div className={`w-12 h-1 rounded-full transition-colors ${step >= 1 ? "bg-primary" : "bg-muted"}`} />
                      <div className={`w-12 h-1 rounded-full transition-colors ${step >= 2 ? "bg-primary" : "bg-muted"}`} />
                      <span className="text-xs text-muted-foreground ml-1">Step {step} of 2</span>
                    </div>
                  </div>
                </div>
                <button
                  onClick={handleClose}
                  className="p-2 rounded-lg hover:bg-secondary transition-colors text-muted-foreground"
                  data-testid="create-kit-close"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>

              {/* Body */}
              <div className="flex-1 overflow-y-auto px-5 py-5">
                <AnimatePresence mode="wait">
                  {step === 1 && (
                    <motion.div
                      key="step1"
                      initial={{ opacity: 0, x: -20 }}
                      animate={{ opacity: 1, x: 0 }}
                      exit={{ opacity: 0, x: -20 }}
                      className="space-y-5"
                    >
                      {/* Title */}
                      <div>
                        <label className="text-sm font-medium mb-1.5 block">
                          Kit name <span className="text-red-500">*</span>
                        </label>
                        <Input
                          placeholder="e.g. Ultimate Home Office Setup"
                          value={title}
                          onChange={e => setTitle(e.target.value)}
                          maxLength={80}
                          data-testid="input-kit-title"
                          autoFocus
                        />
                        <p className="text-xs text-muted-foreground mt-1">{title.length}/80</p>
                      </div>

                      {/* Description */}
                      <div>
                        <label className="text-sm font-medium mb-1.5 block">Description</label>
                        <Textarea
                          placeholder="Tell your Tribe what this kit is about and why you love these picks…"
                          value={description}
                          onChange={e => setDescription(e.target.value)}
                          maxLength={400}
                          rows={3}
                          data-testid="input-kit-description"
                        />
                        <p className="text-xs text-muted-foreground mt-1">{description.length}/400</p>
                      </div>

                      {/* Category */}
                      <div>
                        <label className="text-sm font-medium mb-2 block">Category</label>
                        <div className="grid grid-cols-4 sm:grid-cols-7 gap-2">
                          {CATEGORIES.map(c => (
                            <button
                              key={c.id}
                              onClick={() => setCategory(c.id === category ? "" : c.id)}
                              className={`flex flex-col items-center gap-1 py-2 px-1 rounded-xl border text-xs font-medium transition-all ${
                                category === c.id
                                  ? "bg-primary/10 border-primary ring-2 ring-primary/20 text-primary"
                                  : "border-border hover:border-primary/50 hover:bg-secondary/50"
                              }`}
                              data-testid={`button-category-${c.id}`}
                            >
                              <span className="text-lg">{c.emoji}</span>
                              <span className="truncate w-full text-center leading-tight">{c.id}</span>
                            </button>
                          ))}
                        </div>
                      </div>

                      {/* Tags */}
                      <div>
                        <label className="text-sm font-medium mb-1.5 block">Tags <span className="text-muted-foreground font-normal">(optional)</span></label>
                        <div className="flex gap-2">
                          <Input
                            placeholder="Add a tag…"
                            value={tagInput}
                            onChange={e => setTagInput(e.target.value)}
                            onKeyDown={e => { if (e.key === "Enter") { e.preventDefault(); addTag(); } }}
                            maxLength={20}
                            data-testid="input-kit-tag"
                          />
                          <Button variant="outline" size="sm" onClick={addTag} disabled={!tagInput.trim()} data-testid="button-add-tag">
                            Add
                          </Button>
                        </div>
                        {tags.length > 0 && (
                          <div className="flex flex-wrap gap-1.5 mt-2">
                            {tags.map(t => (
                              <Badge key={t} variant="secondary" className="gap-1 cursor-pointer" onClick={() => setTags(prev => prev.filter(x => x !== t))}>
                                #{t} <X className="w-2.5 h-2.5" />
                              </Badge>
                            ))}
                          </div>
                        )}
                      </div>

                      {/* REKO hint */}
                      <div className="flex items-center gap-2.5 bg-primary/5 border border-primary/20 rounded-xl p-3 text-sm">
                        <Zap className="w-4 h-4 text-primary flex-shrink-0" />
                        <span className="text-muted-foreground">Publishing earns you <strong className="text-foreground">50 REKO</strong> + 100% affiliate commission on sales.</span>
                      </div>
                    </motion.div>
                  )}

                  {step === 2 && (
                    <motion.div
                      key="step2"
                      initial={{ opacity: 0, x: 20 }}
                      animate={{ opacity: 1, x: 0 }}
                      exit={{ opacity: 0, x: 20 }}
                      className="space-y-4"
                    >
                      <p className="text-sm text-muted-foreground">
                        Add up to 10 products. Paste any product URL (Amazon works best).
                      </p>

                      {products.map((p, i) => (
                        <div key={i} className="border border-border rounded-xl p-4 space-y-3 relative">
                          <div className="flex items-center justify-between mb-1">
                            <span className="text-xs font-semibold text-muted-foreground uppercase tracking-wide">Product {i + 1}</span>
                            {products.length > 1 && (
                              <button
                                onClick={() => removeProduct(i)}
                                className="p-1 rounded hover:bg-destructive/10 text-muted-foreground hover:text-destructive transition-colors"
                                data-testid={`button-remove-product-${i}`}
                              >
                                <Trash2 className="w-3.5 h-3.5" />
                              </button>
                            )}
                          </div>

                          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                            <div>
                              <label className="text-xs font-medium text-muted-foreground mb-1 block">Product name <span className="text-red-500">*</span></label>
                              <Input
                                placeholder="e.g. LG 27-inch Monitor"
                                value={p.name}
                                onChange={e => updateProduct(i, "name", e.target.value)}
                                data-testid={`input-product-name-${i}`}
                              />
                            </div>
                            <div>
                              <label className="text-xs font-medium text-muted-foreground mb-1 block">Brand</label>
                              <Input
                                placeholder="e.g. LG"
                                value={p.brand}
                                onChange={e => updateProduct(i, "brand", e.target.value)}
                                data-testid={`input-product-brand-${i}`}
                              />
                            </div>
                          </div>

                          <div>
                            <label className="text-xs font-medium text-muted-foreground mb-1 block">Product URL <span className="text-red-500">*</span></label>
                            <Input
                              placeholder="https://amazon.com/…"
                              value={p.productLink}
                              onChange={e => updateProduct(i, "productLink", e.target.value)}
                              data-testid={`input-product-url-${i}`}
                            />
                          </div>

                          <div>
                            <label className="text-xs font-medium text-muted-foreground mb-1 block">Price (USD)</label>
                            <div className="relative">
                              <span className="absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground text-sm">$</span>
                              <Input
                                placeholder="0.00"
                                type="number"
                                min="0"
                                step="0.01"
                                value={p.price}
                                onChange={e => updateProduct(i, "price", e.target.value)}
                                className="pl-6"
                                data-testid={`input-product-price-${i}`}
                              />
                            </div>
                          </div>
                        </div>
                      ))}

                      {products.length < 10 && (
                        <button
                          onClick={addProduct}
                          className="w-full flex items-center justify-center gap-2 p-3 border-2 border-dashed border-border rounded-xl text-sm text-muted-foreground hover:text-primary hover:border-primary hover:bg-primary/5 transition-all"
                          data-testid="button-add-product"
                        >
                          <Plus className="w-4 h-4" />
                          Add another product ({products.length}/10)
                        </button>
                      )}
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>

              {/* Footer */}
              <div className="flex items-center justify-between px-5 py-4 border-t border-border bg-muted/20 flex-shrink-0">
                {step === 1 ? (
                  <>
                    <Button variant="ghost" onClick={handleClose} data-testid="button-cancel-kit">Cancel</Button>
                    <Button
                      onClick={() => setStep(2)}
                      disabled={!step1Valid}
                      className="gap-2"
                      data-testid="button-next-step"
                    >
                      Add Products <ChevronRight className="w-4 h-4" />
                    </Button>
                  </>
                ) : (
                  <>
                    <Button variant="ghost" onClick={() => setStep(1)} className="gap-1.5" data-testid="button-back-step">
                      <ChevronLeft className="w-4 h-4" /> Back
                    </Button>
                    <Button
                      onClick={() => createMutation.mutate()}
                      disabled={createMutation.isPending || !step2Valid}
                      className="gap-2 bg-primary text-white"
                      data-testid="button-publish-kit"
                    >
                      {createMutation.isPending ? (
                        <><Loader2 className="w-4 h-4 animate-spin" /> Publishing…</>
                      ) : (
                        <><Check className="w-4 h-4" /> Publish Kit</>
                      )}
                    </Button>
                  </>
                )}
              </div>
            </div>
          </motion.div>
        </>
      )}
    </AnimatePresence>
  );
}

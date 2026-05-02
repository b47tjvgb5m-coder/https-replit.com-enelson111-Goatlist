import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import {
  ShoppingBag, Link2, Type, Star, Rocket, ArrowRight,
  ArrowLeft, Check, Copy, ExternalLink, Package, Globe,
  Sparkles, Zap, Crown
} from "lucide-react";
import rekoIcon from "@assets/generated_images/token_icon_for_reko_currency.png";

const STEPS = [
  {
    id: "intro",
    icon: Crown,
    color: "text-yellow-500",
    bg: "bg-yellow-500/10",
    title: "Build your GoatKit",
    subtitle: "Curate products you actually use. Earn every time someone buys.",
    content: (
      <div className="space-y-4">
        <p className="text-sm text-muted-foreground leading-relaxed">
          A GoatKit is your personal product collection — the exact gear, tools, or products you recommend to your audience. When someone buys through your kit, you earn affiliate revenue and your followers earn 2× REKO.
        </p>
        <div className="grid grid-cols-3 gap-3">
          {[
            { icon: Package, label: "8–10 items", desc: "per kit" },
            { icon: Zap, label: "2× REKO", desc: "on full purchase" },
            { icon: Star, label: "100% affiliate", desc: "revenue to you" },
          ].map(({ icon: Icon, label, desc }) => (
            <div key={label} className="bg-secondary/40 rounded-xl p-3 text-center border border-border">
              <Icon className="w-5 h-5 mx-auto mb-1.5 text-primary" />
              <p className="font-bold text-sm leading-tight">{label}</p>
              <p className="text-[11px] text-muted-foreground">{desc}</p>
            </div>
          ))}
        </div>
        <div className="bg-primary/5 border border-primary/20 rounded-xl p-3 text-sm text-muted-foreground">
          Great kits are <strong className="text-foreground">focused and opinionated</strong> — your personal take on each product is what makes your audience trust your picks over a generic list.
        </div>
      </div>
    ),
  },
  {
    id: "name",
    icon: Type,
    color: "text-blue-500",
    bg: "bg-blue-500/10",
    title: "Name & categorise",
    subtitle: "Give your kit a strong, specific title.",
    content: (
      <div className="space-y-4">
        <p className="text-sm text-muted-foreground leading-relaxed">
          Specific titles perform better. Your audience should know exactly what they're getting before they open it.
        </p>
        <div className="space-y-2">
          <p className="text-xs font-semibold text-muted-foreground uppercase tracking-wider">Examples that work</p>
          {[
            { good: true, text: "Coach Mav's Home Gym Starter Kit" },
            { good: true, text: "My Tournament-Ready Golf Bag (2024)" },
            { good: true, text: "Everything I Pack for a 14-Day Trip" },
            { good: false, text: "My Favourite Products" },
            { good: false, text: "Cool Stuff" },
          ].map(({ good, text }) => (
            <div key={text} className={`flex items-center gap-2.5 p-2.5 rounded-lg text-sm ${good ? "bg-green-500/8 text-foreground" : "bg-red-500/8 text-muted-foreground line-through"}`}>
              <div className={`w-5 h-5 rounded-full flex items-center justify-center flex-shrink-0 ${good ? "bg-green-500/20" : "bg-red-500/20"}`}>
                {good ? <Check className="w-3 h-3 text-green-600" /> : <span className="text-red-500 text-xs font-bold">✗</span>}
              </div>
              {text}
            </div>
          ))}
        </div>
      </div>
    ),
  },
  {
    id: "amazon",
    icon: Link2,
    color: "text-orange-500",
    bg: "bg-orange-500/10",
    title: "Add products via Amazon",
    subtitle: "Copy any Amazon product URL — we handle the rest.",
    content: (
      <div className="space-y-4">
        <ol className="space-y-3">
          {[
            {
              step: 1,
              title: "Find the product on Amazon",
              detail: "Go to amazon.com and search for the product you want to add.",
            },
            {
              step: 2,
              title: "Copy the URL from your address bar",
              detail: (
                <span>
                  The URL looks like:{" "}
                  <code className="bg-secondary text-orange-500 px-1.5 py-0.5 rounded text-[11px] font-mono">
                    amazon.com/dp/<strong>B09N7VGXZ2</strong>
                  </code>
                  <br />
                  <span className="text-[11px] text-muted-foreground">The bold part is the ASIN — the product's unique ID.</span>
                </span>
              ),
            },
            {
              step: 3,
              title: "Paste it into the product URL field",
              detail: "We'll auto-fill the product name, price, and image from the ASIN.",
            },
            {
              step: 4,
              title: "Add your personal take",
              detail: "Write 1–2 sentences on why you recommend it. This is your edge over a regular product list.",
            },
          ].map(({ step, title, detail }) => (
            <div key={step} className="flex gap-3">
              <div className="w-6 h-6 rounded-full bg-orange-500/15 text-orange-500 text-xs font-bold flex items-center justify-center flex-shrink-0 mt-0.5">
                {step}
              </div>
              <div className="min-w-0">
                <p className="text-sm font-semibold">{title}</p>
                <p className="text-xs text-muted-foreground mt-0.5 leading-relaxed">{detail}</p>
              </div>
            </div>
          ))}
        </ol>
        <div className="flex items-center gap-2 bg-orange-500/8 border border-orange-200 dark:border-orange-900 rounded-lg p-3">
          <ExternalLink className="w-4 h-4 text-orange-500 flex-shrink-0" />
          <p className="text-xs text-muted-foreground">
            <strong className="text-foreground">Tip:</strong> Open Amazon in a new tab, find your product, then come back and paste. You can add up to 20 products per kit.
          </p>
        </div>
      </div>
    ),
  },
  {
    id: "other",
    icon: Globe,
    color: "text-purple-500",
    bg: "bg-purple-500/10",
    title: "Non-Amazon products",
    subtitle: "Any retailer works — Nike, YETI, Lululemon, Etsy, and beyond.",
    content: (
      <div className="space-y-4">
        <p className="text-sm text-muted-foreground leading-relaxed">
          Not everything you love is on Amazon. For products from any other retailer, just paste the product page URL and fill in the details manually.
        </p>
        <div className="space-y-2">
          <p className="text-xs font-semibold text-muted-foreground uppercase tracking-wider">Supported sources</p>
          {[
            { name: "Nike, Adidas, New Balance", note: "Direct brand stores" },
            { name: "YETI, Lululemon, Arc'teryx", note: "Premium gear brands" },
            { name: "Etsy, small makers, indie brands", note: "Unique finds" },
            { name: "Anywhere with a product page URL", note: "Any retailer worldwide" },
          ].map(({ name, note }) => (
            <div key={name} className="flex items-center gap-2.5 p-2.5 rounded-lg bg-secondary/40 border border-border text-sm">
              <Globe className="w-4 h-4 text-purple-500 flex-shrink-0" />
              <div>
                <span className="font-medium">{name}</span>
                <span className="text-muted-foreground text-xs ml-1.5">— {note}</span>
              </div>
            </div>
          ))}
        </div>
        <div className="bg-purple-500/8 border border-purple-200 dark:border-purple-900 rounded-lg p-3 text-xs text-muted-foreground">
          <strong className="text-foreground">Note:</strong> For non-Amazon links, you'll need to manually enter the product name and price. Image URL is optional but recommended.
        </div>
      </div>
    ),
  },
  {
    id: "publish",
    icon: Rocket,
    color: "text-green-500",
    bg: "bg-green-500/10",
    title: "Publish & earn",
    subtitle: "Go live in one click. Earn forever.",
    content: (
      <div className="space-y-4">
        <p className="text-sm text-muted-foreground leading-relaxed">
          Once your kit has 8–10 well-described products, you're ready to publish. Your kit will appear in GoatKits browse, your profile, and the trending feed.
        </p>
        <div className="space-y-2.5">
          {[
            { icon: Zap, color: "text-primary", bg: "bg-primary/10", title: "Earn REKO on publish", desc: "+50 REKO when your kit goes live" },
            { icon: Star, color: "text-yellow-500", bg: "bg-yellow-500/10", title: "Affiliate commissions", desc: "100% of Amazon affiliate revenue on kit purchases goes to you" },
            { icon: ShoppingBag, color: "text-blue-500", bg: "bg-blue-500/10", title: "Followers earn 2× REKO", desc: "When they buy your full kit, they get double reward tokens" },
            { icon: Crown, color: "text-orange-500", bg: "bg-orange-500/10", title: "Featured placement", desc: "Top kits get boosted in search and GoatNow feed" },
          ].map(({ icon: Icon, color, bg, title, desc }) => (
            <div key={title} className="flex items-start gap-3 p-3 rounded-xl border border-border bg-secondary/20">
              <div className={`w-8 h-8 rounded-lg ${bg} flex items-center justify-center flex-shrink-0`}>
                <Icon className={`w-4 h-4 ${color}`} />
              </div>
              <div>
                <p className="text-sm font-semibold">{title}</p>
                <p className="text-xs text-muted-foreground">{desc}</p>
              </div>
            </div>
          ))}
        </div>
      </div>
    ),
  },
];

interface KitTutorialModalProps {
  open: boolean;
  onClose: () => void;
  onStartBuilding: () => void;
}

export function KitTutorialModal({ open, onClose, onStartBuilding }: KitTutorialModalProps) {
  const [stepIndex, setStepIndex] = useState(0);
  const step = STEPS[stepIndex];
  const isFirst = stepIndex === 0;
  const isLast = stepIndex === STEPS.length - 1;
  const Icon = step.icon;

  const handleNext = () => {
    if (isLast) {
      onClose();
      onStartBuilding();
    } else {
      setStepIndex(i => i + 1);
    }
  };

  const handleBack = () => setStepIndex(i => i - 1);

  const handleOpenChange = (open: boolean) => {
    if (!open) { setStepIndex(0); onClose(); }
  };

  return (
    <Dialog open={open} onOpenChange={handleOpenChange}>
      <DialogContent className="sm:max-w-[500px] p-0 overflow-hidden gap-0">
        {/* Progress bar */}
        <div className="h-1 bg-secondary w-full">
          <div
            className="h-full bg-primary transition-all duration-500"
            style={{ width: `${((stepIndex + 1) / STEPS.length) * 100}%` }}
          />
        </div>

        {/* Step dots */}
        <div className="flex items-center justify-center gap-1.5 pt-4 px-6">
          {STEPS.map((s, i) => (
            <button
              key={s.id}
              onClick={() => setStepIndex(i)}
              className={`rounded-full transition-all ${i === stepIndex ? "w-5 h-2 bg-primary" : i < stepIndex ? "w-2 h-2 bg-primary/40" : "w-2 h-2 bg-border"}`}
            />
          ))}
        </div>

        <AnimatePresence mode="wait">
          <motion.div
            key={step.id}
            initial={{ opacity: 0, x: 20 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: -20 }}
            transition={{ duration: 0.2 }}
          >
            <DialogHeader className="px-6 pt-4 pb-3">
              <div className="flex items-center gap-3 mb-2">
                <div className={`w-10 h-10 rounded-xl ${step.bg} flex items-center justify-center`}>
                  <Icon className={`w-5 h-5 ${step.color}`} />
                </div>
                <Badge variant="outline" className="text-xs text-muted-foreground">
                  Step {stepIndex + 1} of {STEPS.length}
                </Badge>
              </div>
              <DialogTitle className="font-heading font-bold text-xl leading-tight">{step.title}</DialogTitle>
              <DialogDescription className="text-sm text-muted-foreground mt-0.5">{step.subtitle}</DialogDescription>
            </DialogHeader>

            <div className="px-6 pb-2 max-h-[340px] overflow-y-auto">
              {step.content}
            </div>
          </motion.div>
        </AnimatePresence>

        {/* Footer */}
        <div className="flex items-center justify-between px-6 py-4 border-t border-border bg-secondary/10">
          <Button
            variant="ghost"
            size="sm"
            onClick={isFirst ? onClose : handleBack}
            className="gap-1.5 text-muted-foreground"
          >
            {isFirst ? "Skip tutorial" : <><ArrowLeft className="w-3.5 h-3.5" /> Back</>}
          </Button>

          <Button
            onClick={handleNext}
            className="gap-2 bg-primary text-white rounded-xl px-5"
            data-testid={isLast ? "button-tutorial-start-building" : "button-tutorial-next"}
          >
            {isLast ? (
              <><Sparkles className="w-4 h-4" /> Start Building</>
            ) : (
              <>Next <ArrowRight className="w-3.5 h-3.5" /></>
            )}
          </Button>
        </div>
      </DialogContent>
    </Dialog>
  );
}

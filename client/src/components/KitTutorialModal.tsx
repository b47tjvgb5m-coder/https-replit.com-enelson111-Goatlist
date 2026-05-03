import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import {
  ShoppingBag, Link2, Type, Star, Rocket, ArrowRight,
  ArrowLeft, Check, ExternalLink, Package, Globe,
  Sparkles, Zap, Crown, DollarSign, Truck, TrendingUp, BadgePercent,
} from "lucide-react";

const STEPS = [
  {
    id: "intro",
    icon: Crown,
    color: "text-yellow-500",
    bg: "bg-yellow-500/10",
    title: "Your passive income machine",
    subtitle: "Curate products once. Earn affiliate commissions forever.",
    content: (
      <div className="space-y-4">
        <p className="text-sm text-muted-foreground leading-relaxed">
          A <strong className="text-foreground">GoatKit</strong> is your personal product collection — the gear, tools, and products you actually use and love. When a follower or stranger buys through your kit, <strong className="text-foreground">you earn</strong>. Amazon handles everything else.
        </p>

        <div className="bg-gradient-to-r from-primary/10 to-orange-400/10 border border-primary/20 rounded-xl p-4">
          <p className="text-xs font-bold uppercase tracking-wider text-muted-foreground mb-2">How the money flows</p>
          <div className="flex items-center gap-0 text-sm flex-wrap">
            <span className="px-2.5 py-1 bg-primary/20 text-primary rounded-lg font-semibold text-xs">You curate</span>
            <ArrowRight className="w-3.5 h-3.5 text-muted-foreground mx-1 flex-shrink-0" />
            <span className="px-2.5 py-1 bg-secondary rounded-lg text-xs font-semibold">Follower buys</span>
            <ArrowRight className="w-3.5 h-3.5 text-muted-foreground mx-1 flex-shrink-0" />
            <span className="px-2.5 py-1 bg-orange-500/15 text-orange-600 rounded-lg text-xs font-semibold">Amazon ships</span>
            <ArrowRight className="w-3.5 h-3.5 text-muted-foreground mx-1 flex-shrink-0" />
            <span className="px-2.5 py-1 bg-green-500/15 text-green-600 rounded-lg text-xs font-bold">💰 You earn</span>
          </div>
        </div>

        <div className="grid grid-cols-3 gap-2">
          {[
            { icon: Package, label: "No inventory", desc: "Amazon stocks it" },
            { icon: Truck, label: "No shipping", desc: "Amazon ships it" },
            { icon: DollarSign, label: "100% affiliate", desc: "revenue to you" },
          ].map(({ icon: Icon, label, desc }) => (
            <div key={label} className="bg-secondary/40 rounded-xl p-3 text-center border border-border">
              <Icon className="w-5 h-5 mx-auto mb-1.5 text-primary" />
              <p className="font-bold text-xs leading-tight">{label}</p>
              <p className="text-[11px] text-muted-foreground">{desc}</p>
            </div>
          ))}
        </div>
      </div>
    ),
  },
  {
    id: "fba",
    icon: Truck,
    color: "text-orange-500",
    bg: "bg-orange-500/10",
    title: "Amazon FBA does the heavy lifting",
    subtitle: "You never touch a product. Amazon stores, packs, and ships everything.",
    content: (
      <div className="space-y-4">
        <p className="text-sm text-muted-foreground leading-relaxed">
          <strong className="text-foreground">FBA = Fulfilled by Amazon.</strong> When a buyer clicks your kit link, Amazon handles the entire transaction — payment, packing, shipping, returns. You sit back and collect.
        </p>

        <div className="space-y-2.5">
          {[
            { icon: ShoppingBag, color: "text-blue-500", bg: "bg-blue-500/10", title: "Buyer clicks your kit link", desc: "Direct from your Goatlist profile or any share" },
            { icon: DollarSign, color: "text-green-500", bg: "bg-green-500/10", title: "Amazon processes the order", desc: "Checkout, payment, confirmation — Amazon's responsibility" },
            { icon: Truck, color: "text-orange-500", bg: "bg-orange-500/10", title: "Amazon ships to the buyer", desc: "Prime delivery, tracking, returns — all handled" },
            { icon: Zap, color: "text-primary", bg: "bg-primary/10", title: "You earn affiliate commission + REKO", desc: "Credited to your account automatically, every time" },
          ].map(({ icon: Icon, color, bg, title, desc }, i) => (
            <div key={title} className="flex items-start gap-3 p-3 rounded-xl border border-border bg-secondary/20">
              <div className={`w-8 h-8 rounded-lg ${bg} flex items-center justify-center flex-shrink-0`}>
                <Icon className={`w-4 h-4 ${color}`} />
              </div>
              <div>
                <p className="text-sm font-semibold">{i + 1}. {title}</p>
                <p className="text-xs text-muted-foreground">{desc}</p>
              </div>
            </div>
          ))}
        </div>

        <div className="bg-orange-500/8 border border-orange-200 dark:border-orange-900 rounded-lg p-3 text-xs text-muted-foreground">
          <strong className="text-foreground">Why this matters:</strong> Unlike dropshipping or running your own store, you have zero operational overhead. No supplier negotiations, no warehouse, no support tickets.
        </div>
      </div>
    ),
  },
  {
    id: "name",
    icon: Type,
    color: "text-blue-500",
    bg: "bg-blue-500/10",
    title: "Name & categorise your kit",
    subtitle: "A specific title earns 3× more clicks than a vague one.",
    content: (
      <div className="space-y-4">
        <p className="text-sm text-muted-foreground leading-relaxed">
          Your kit title is your first pitch. Specific, opinionated titles tell your audience exactly what they'll get — and signal credibility.
        </p>
        <div className="space-y-2">
          <p className="text-xs font-semibold text-muted-foreground uppercase tracking-wider">Examples that work</p>
          {[
            { good: true, text: "Coach Mav's Home Gym Starter Kit (under $300)" },
            { good: true, text: "Everything I Pack for a 14-Day Europe Trip" },
            { good: true, text: "My Tournament-Ready Golf Bag — 2025 Update" },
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
    title: "Add products via Amazon Associates",
    subtitle: "Paste any Amazon URL — we extract your affiliate tag automatically.",
    content: (
      <div className="space-y-4">
        <div className="bg-amber-500/10 border border-amber-300 dark:border-amber-800 rounded-xl p-3 flex gap-2.5">
          <BadgePercent className="w-4 h-4 text-amber-500 flex-shrink-0 mt-0.5" />
          <p className="text-xs text-muted-foreground leading-relaxed">
            <strong className="text-foreground">Amazon Associates</strong> is Amazon's affiliate program. You earn a commission (typically 1–10% depending on category) every time someone buys through your link. Goatlist generates your tagged links automatically.
          </p>
        </div>
        <ol className="space-y-3">
          {[
            { step: 1, title: "Find the product on Amazon", detail: "Go to amazon.com and search for the exact product you want to recommend." },
            {
              step: 2, title: "Copy the URL from your address bar",
              detail: (
                <span>
                  The URL looks like:{" "}
                  <code className="bg-secondary text-orange-500 px-1.5 py-0.5 rounded text-[11px] font-mono">amazon.com/dp/<strong>B09N7VGXZ2</strong></code>
                  <br /><span className="text-[11px] text-muted-foreground">The bold part is the product's unique ASIN.</span>
                </span>
              ),
            },
            { step: 3, title: "Paste it into the product URL field", detail: "We'll auto-fill the product name, price, and image — and attach your affiliate tag." },
            { step: 4, title: "Add your personal take", detail: "Write 1–2 sentences on why you recommend it. Your voice is what converts browsers into buyers." },
          ].map(({ step, title, detail }) => (
            <div key={step} className="flex gap-3">
              <div className="w-6 h-6 rounded-full bg-orange-500/15 text-orange-500 text-xs font-bold flex items-center justify-center flex-shrink-0 mt-0.5">{step}</div>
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
            <strong className="text-foreground">Tip:</strong> Open Amazon in a new tab, find your product, then come back and paste. Add up to 20 products per kit.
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
          Not everything you love is on Amazon. For other retailers, paste the product page URL and we'll walk you through adding the details manually. Your affiliate link still earns REKO even without Amazon commissions.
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
          <strong className="text-foreground">Note:</strong> For non-Amazon links, manually enter the product name and price. Adding an image URL is optional but boosts engagement significantly.
        </div>
      </div>
    ),
  },
  {
    id: "earnings",
    icon: TrendingUp,
    color: "text-green-500",
    bg: "bg-green-500/10",
    title: "What you can realistically earn",
    subtitle: "Real passive income examples from creators like you.",
    content: (
      <div className="space-y-4">
        <p className="text-sm text-muted-foreground leading-relaxed">
          Amazon affiliate commissions range from <strong className="text-foreground">1% to 10%</strong> depending on product category. Here's how that translates to real earnings:
        </p>

        <div className="space-y-2.5">
          {[
            {
              scenario: "Fitness Kit",
              products: "8 products · avg $45",
              kitValue: "$360",
              commission: "~4%",
              perSale: "$14.40",
              sales100: "$1,440",
              color: "text-blue-500",
              bg: "bg-blue-500/10",
            },
            {
              scenario: "Tech Desk Setup",
              products: "10 products · avg $90",
              kitValue: "$900",
              commission: "~3%",
              perSale: "$27",
              sales100: "$2,700",
              color: "text-purple-500",
              bg: "bg-purple-500/10",
            },
            {
              scenario: "Beauty Routine",
              products: "8 products · avg $28",
              kitValue: "$224",
              commission: "~6%",
              perSale: "$13.44",
              sales100: "$1,344",
              color: "text-pink-500",
              bg: "bg-pink-500/10",
            },
          ].map((s) => (
            <div key={s.scenario} className={`rounded-xl border border-border p-3 ${s.bg}`}>
              <div className="flex items-center justify-between mb-1.5">
                <p className={`text-sm font-bold ${s.color}`}>{s.scenario}</p>
                <Badge variant="outline" className="text-xs">{s.products}</Badge>
              </div>
              <div className="grid grid-cols-3 gap-2 text-center">
                <div>
                  <p className="font-bold text-sm">{s.perSale}</p>
                  <p className="text-[10px] text-muted-foreground">per sale</p>
                </div>
                <div>
                  <p className="font-bold text-sm">{s.commission}</p>
                  <p className="text-[10px] text-muted-foreground">avg rate</p>
                </div>
                <div>
                  <p className={`font-bold text-sm ${s.color}`}>{s.sales100}</p>
                  <p className="text-[10px] text-muted-foreground">100 buyers</p>
                </div>
              </div>
            </div>
          ))}
        </div>

        <div className="bg-primary/8 border border-primary/20 rounded-lg p-3 text-xs text-muted-foreground flex gap-2.5">
          <Zap className="w-4 h-4 text-primary flex-shrink-0 mt-0.5" />
          <p><strong className="text-foreground">Plus REKO rewards:</strong> You earn +50 REKO on publish and +10 REKO every time someone purchases your full kit — on top of all affiliate revenue.</p>
        </div>
      </div>
    ),
  },
  {
    id: "publish",
    icon: Rocket,
    color: "text-green-500",
    bg: "bg-green-500/10",
    title: "Publish & start earning",
    subtitle: "Go live in one tap. Your kit works for you 24/7.",
    content: (
      <div className="space-y-4">
        <p className="text-sm text-muted-foreground leading-relaxed">
          Once your kit has at least 3 well-described products, you can publish it. It'll appear on your creator profile, the GoatKits browse page, and trending feeds — reaching buyers around the clock.
        </p>
        <div className="space-y-2.5">
          {[
            { icon: Zap, color: "text-primary", bg: "bg-primary/10", title: "+50 REKO on publish", desc: "Instant reward the moment your kit goes live" },
            { icon: Star, color: "text-yellow-500", bg: "bg-yellow-500/10", title: "Affiliate commissions, forever", desc: "100% of Amazon affiliate revenue goes to you — every purchase, every day" },
            { icon: ShoppingBag, color: "text-blue-500", bg: "bg-blue-500/10", title: "Followers earn 2× REKO", desc: "When they buy your full kit, they get double reward tokens — incentivising them to buy" },
            { icon: Crown, color: "text-orange-500", bg: "bg-orange-500/10", title: "Featured placement", desc: "Top kits get boosted in search and GoatNow — more eyes = more passive income" },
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
          <motion.div
            className="h-full bg-primary"
            animate={{ width: `${((stepIndex + 1) / STEPS.length) * 100}%` }}
            transition={{ duration: 0.4 }}
          />
        </div>

        {/* Step dots */}
        <div className="flex items-center justify-center gap-1.5 pt-4 px-6">
          {STEPS.map((s, i) => (
            <button
              key={s.id}
              onClick={() => setStepIndex(i)}
              className={`rounded-full transition-all duration-200 ${
                i === stepIndex ? "w-5 h-2 bg-primary" : i < stepIndex ? "w-2 h-2 bg-primary/40" : "w-2 h-2 bg-border"
              }`}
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

            <div className="px-6 pb-2 max-h-[360px] overflow-y-auto">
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
            data-testid="button-tutorial-back"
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

import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Link } from "wouter";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import {
  ChevronLeft,
  ChevronRight,
  TrendingUp,
  Users,
  Target,
  Layers,
  Lightbulb,
  Smartphone,
  ShoppingBag,
  Eye,
  Mail,
  Phone,
  Globe,
  ArrowRight,
  X,
  Zap,
  DollarSign,
  BarChart3,
  Network,
} from "lucide-react";
import goatLogo from "@assets/official_logo.png";

interface Slide {
  id: string;
  component: React.FC;
}

// ─── Individual Slide Components ─────────────────────────────────────────────

function Slide1Cover() {
  return (
    <div className="h-full flex items-center justify-center relative overflow-hidden">
      <div className="absolute inset-0 bg-gradient-to-br from-zinc-900 via-neutral-900 to-black" />
      <div className="absolute top-0 left-0 w-[600px] h-[600px] bg-primary/15 rounded-full blur-3xl -translate-x-1/3 -translate-y-1/3" />
      <div className="absolute bottom-0 right-0 w-[500px] h-[500px] bg-purple-700/10 rounded-full blur-3xl translate-x-1/3 translate-y-1/3" />
      <div className="relative text-center px-8 max-w-3xl">
        <motion.div initial={{ scale: 0.85, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} transition={{ duration: 0.6 }}>
          <img src={goatLogo} alt="Goatlist" className="h-20 mx-auto mb-8 invert" />
          <h1 className="text-6xl md:text-8xl font-heading font-black tracking-tighter mb-5 text-white">Goatlist</h1>
          <p className="text-2xl md:text-3xl text-white/60 font-medium mb-3">Overview and Business Plan</p>
          <p className="text-white/40 text-lg mt-6 italic">"Power to the People"</p>
        </motion.div>
      </div>
    </div>
  );
}

function Slide2Mission() {
  const points = [
    {
      icon: Lightbulb,
      title: "A Healthier Digital Experience",
      desc: "Without the algorithmic controls and unnecessary intermediaries inherent to the Social 1.0 era, Goatlist is the only decentralized digital ecosystem built for authentic, real-time discovery in P2P fashion.",
      color: "bg-blue-500",
    },
    {
      icon: DollarSign,
      title: "Monetization Democratized",
      desc: "Goatlist is built for the small/medium creators largely ignored by incumbent social apps. With our proprietary Post2Earn model, ALL users can earn for their contributions.",
      color: "bg-green-500",
    },
    {
      icon: Users,
      title: "Social Commerce for All",
      desc: "Founded as a better way for Creators to engage and share recommendations with their trusted audience. The platform is designed so the value generated accrues to the users.",
      color: "bg-primary",
    },
  ];
  return (
    <div className="h-full flex items-center justify-center px-8 py-12">
      <div className="max-w-5xl w-full">
        <motion.div initial={{ opacity: 0, y: -10 }} animate={{ opacity: 1, y: 0 }} className="mb-10">
          <Badge className="mb-3 bg-white/10 text-white/60 border-white/20 text-xs uppercase tracking-widest">Who We Are</Badge>
          <h2 className="text-4xl md:text-5xl font-heading font-black text-white">Goatlist is…</h2>
        </motion.div>
        <div className="grid md:grid-cols-3 gap-5">
          {points.map((p, i) => {
            const Icon = p.icon;
            return (
              <motion.div key={i} initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.15 + i * 0.12 }}
                className="p-6 rounded-2xl border border-white/10 bg-white/5 backdrop-blur-sm flex flex-col gap-4">
                <div className={`w-11 h-11 rounded-xl ${p.color} flex items-center justify-center`}>
                  <Icon className="w-6 h-6 text-white" />
                </div>
                <h3 className="font-bold text-white text-lg leading-tight">{p.title}</h3>
                <p className="text-white/50 text-sm leading-relaxed">{p.desc}</p>
              </motion.div>
            );
          })}
        </div>
      </div>
    </div>
  );
}

function Slide3Market() {
  const stats = [
    { value: "$21B", label: "YE23 Influencer Marketing Spend" },
    { value: "50%", label: "Influencer Marketing Spend CAGR" },
    { value: "10M", label: "Number of US Influencers" },
    { value: "9.4M", label: "Small Creator Accounts" },
    { value: "~70%", label: "Brands Transitioning '24 Spend to Small Creators" },
    { value: "0.5x", label: "Small Creator Engagement Cost vs. Large Creators" },
  ];
  return (
    <div className="h-full flex items-center justify-center px-8 py-12">
      <div className="max-w-5xl w-full">
        <motion.div initial={{ opacity: 0, y: -10 }} animate={{ opacity: 1, y: 0 }} className="mb-10">
          <Badge className="mb-3 bg-white/10 text-white/60 border-white/20 text-xs uppercase tracking-widest">Market Opportunity</Badge>
          <h2 className="text-4xl md:text-5xl font-heading font-black text-white">Influencer Market<br />Quick Facts</h2>
        </motion.div>
        <div className="grid grid-cols-2 md:grid-cols-3 gap-4">
          {stats.map((s, i) => (
            <motion.div key={i} initial={{ opacity: 0, scale: 0.9 }} animate={{ opacity: 1, scale: 1 }} transition={{ delay: 0.1 + i * 0.08 }}
              className="p-5 rounded-2xl border border-white/10 bg-white/5">
              <div className="text-3xl md:text-4xl font-heading font-black text-primary mb-2">{s.value}</div>
              <p className="text-white/50 text-sm leading-snug">{s.label}</p>
            </motion.div>
          ))}
        </div>
      </div>
    </div>
  );
}

function Slide4Target() {
  return (
    <div className="h-full flex items-center justify-center px-8 py-12">
      <div className="max-w-5xl w-full">
        <motion.div initial={{ opacity: 0, y: -10 }} animate={{ opacity: 1, y: 0 }} className="mb-10">
          <Badge className="mb-3 bg-white/10 text-white/60 border-white/20 text-xs uppercase tracking-widest">Audience</Badge>
          <h2 className="text-4xl md:text-5xl font-heading font-black text-white">Target Market</h2>
        </motion.div>
        <div className="grid md:grid-cols-2 gap-6">
          <motion.div initial={{ opacity: 0, x: -20 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: 0.15 }}
            className="p-6 rounded-2xl border border-white/10 bg-white/5">
            <div className="text-5xl font-heading font-black text-primary mb-3">94%</div>
            <h3 className="font-bold text-white text-xl mb-3">of Creators Do Not Monetize</h3>
            <p className="text-white/50 text-sm leading-relaxed">Existing sponsorship platforms cater primarily to Creators with 100k+ followers, who total less than 6% of Creators. Goatlist was born for the 94%.</p>
          </motion.div>
          <motion.div initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: 0.25 }}
            className="p-6 rounded-2xl border border-white/10 bg-white/5">
            <div className="text-5xl font-heading font-black text-green-400 mb-3">~70%</div>
            <h3 className="font-bold text-white text-xl mb-3">of Brands Prefer Small Creators</h3>
            <p className="text-white/50 text-sm leading-relaxed">With large creators' massive fee schedules and low conversion rates, brands increasingly seek smaller partnerships. ROAS is nearly 3x better — and this market is growing at 50% CAGR totaling $23B in 2023.</p>
          </motion.div>
        </div>
        <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.35 }}
          className="mt-5 p-5 rounded-2xl border border-primary/30 bg-primary/10">
          <p className="text-white/70 text-sm leading-relaxed">
            <span className="text-white font-semibold">Goatlist gives small Creators</span> a sales channel with built-in engagement features, while servicing extreme brand demand for cost-efficient sponsorships with ~3x engagement potential vs. large Creators.
          </p>
        </motion.div>
      </div>
    </div>
  );
}

function Slide5Ecosystem() {
  const layers = [
    { icon: Globe, label: "Existing Social Channels", detail: "Instagram, TikTok, Twitter, ...", color: "from-blue-600 to-blue-800" },
    { icon: Network, label: "Goatlist Engagement Layer", detail: "MGL, GoatNow, GoatRanks", color: "from-primary to-orange-600" },
    { icon: ShoppingBag, label: "Monetization Layer", detail: "GoatKits, Commerce, Affiliates", color: "from-green-600 to-emerald-700" },
    { icon: BarChart3, label: "Analytics", detail: "Track engagement, sales, etc.", color: "from-purple-600 to-violet-700" },
  ];
  return (
    <div className="h-full flex items-center justify-center px-8 py-12">
      <div className="max-w-5xl w-full">
        <motion.div initial={{ opacity: 0, y: -10 }} animate={{ opacity: 1, y: 0 }} className="mb-10">
          <Badge className="mb-3 bg-white/10 text-white/60 border-white/20 text-xs uppercase tracking-widest">Platform Architecture</Badge>
          <h2 className="text-4xl md:text-5xl font-heading font-black text-white">Goatlist Ecosystem</h2>
        </motion.div>
        <div className="grid md:grid-cols-4 gap-4 mb-8">
          {layers.map((l, i) => {
            const Icon = l.icon;
            return (
              <motion.div key={i} initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.1 + i * 0.1 }}
                className={`p-5 rounded-2xl bg-gradient-to-br ${l.color} flex flex-col gap-3`}>
                <Icon className="w-7 h-7 text-white" />
                <div>
                  <p className="font-bold text-white text-sm">{l.label}</p>
                  <p className="text-white/60 text-xs mt-1">{l.detail}</p>
                </div>
              </motion.div>
            );
          })}
        </div>
        <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 0.5 }}
          className="p-5 rounded-2xl border border-white/10 bg-white/5">
          <p className="text-white/70 text-sm leading-relaxed text-center">
            Goatlist's social commerce ecosystem enables <span className="text-white font-semibold">P2P frictionless product discovery</span> and recommendations between users and creators in any category — from their trusted Tribe.
          </p>
        </motion.div>
      </div>
    </div>
  );
}

function Slide6WhyNow() {
  const reasons = [
    {
      icon: Zap,
      color: "bg-amber-500",
      title: "Unbiased Recs are a Thing of the Past",
      desc: "Goatlist's product recommendations come directly from the creators themselves, not those paid for by brands.",
    },
    {
      icon: TrendingUp,
      color: "bg-green-500",
      title: "Affiliate Marketing's Explosive Growth",
      desc: "With affiliate marketing spend expected to rise to $130B by 2030, we are building for the fastest-growing and most underserved segment of Creators.",
    },
    {
      icon: Users,
      color: "bg-blue-500",
      title: "Labor Dynamics",
      desc: "With mounting inflationary pressures and traditional wage labor displacement from AI and automation, workers of tomorrow will increasingly seek to monetize their digital audience.",
    },
  ];
  return (
    <div className="h-full flex items-center justify-center px-8 py-12">
      <div className="max-w-5xl w-full">
        <motion.div initial={{ opacity: 0, y: -10 }} animate={{ opacity: 1, y: 0 }} className="mb-10">
          <Badge className="mb-3 bg-white/10 text-white/60 border-white/20 text-xs uppercase tracking-widest">Timing</Badge>
          <h2 className="text-4xl md:text-5xl font-heading font-black text-white">Why Goatlist<br />is Needed Now</h2>
          <p className="text-white/50 mt-3 text-base">Capitalizing on multiple labor market tailwinds while growing the pie with the unserved Creator segment.</p>
        </motion.div>
        <div className="space-y-4">
          {reasons.map((r, i) => {
            const Icon = r.icon;
            return (
              <motion.div key={i} initial={{ opacity: 0, x: -20 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: 0.15 + i * 0.12 }}
                className="flex gap-4 p-5 rounded-2xl border border-white/10 bg-white/5">
                <div className={`w-11 h-11 rounded-xl ${r.color} flex items-center justify-center flex-shrink-0`}>
                  <Icon className="w-6 h-6 text-white" />
                </div>
                <div>
                  <h3 className="font-bold text-white mb-1">{r.title}</h3>
                  <p className="text-white/50 text-sm leading-relaxed">{r.desc}</p>
                </div>
              </motion.div>
            );
          })}
        </div>
      </div>
    </div>
  );
}

function Slide7POCApp() {
  return (
    <div className="h-full flex items-center justify-center px-8 py-12">
      <div className="max-w-5xl w-full">
        <motion.div initial={{ opacity: 0, y: -10 }} animate={{ opacity: 1, y: 0 }} className="mb-10">
          <Badge className="mb-3 bg-white/10 text-white/60 border-white/20 text-xs uppercase tracking-widest">Traction</Badge>
          <h2 className="text-4xl md:text-5xl font-heading font-black text-white">Proof of Concept<br />iOS App</h2>
        </motion.div>
        <div className="grid md:grid-cols-3 gap-5">
          <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.15 }}
            className="md:col-span-3 p-6 rounded-2xl border border-white/10 bg-white/5">
            <p className="text-white/70 leading-relaxed">
              In conceiving the Goatlist platform, we've built a number of applications — including a native iOS and React web app — to trial Goatlist in the real world.
            </p>
          </motion.div>
          <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.25 }}
            className="p-6 rounded-2xl border border-white/10 bg-white/5">
            <Smartphone className="w-8 h-8 text-primary mb-3" />
            <h3 className="font-bold text-white mb-2">Driving Engagement</h3>
            <p className="text-white/50 text-sm">Through three original features — GoatNow, GoatPolls, and MyGoatlist — deployed and tested with real users.</p>
          </motion.div>
          <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.35 }}
            className="p-6 rounded-2xl border border-white/10 bg-white/5">
            <Layers className="w-8 h-8 text-blue-400 mb-3" />
            <h3 className="font-bold text-white mb-2">Future Progress</h3>
            <p className="text-white/50 text-sm">Rebuilding the application to be cross-platform and inclusive of our proprietary social commerce feature: GoatKits.</p>
          </motion.div>
          <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.45 }}
            className="p-6 rounded-2xl bg-gradient-to-br from-primary/20 to-orange-600/10 border border-primary/30">
            <Zap className="w-8 h-8 text-primary mb-3" />
            <h3 className="font-bold text-white mb-2">Live Today</h3>
            <p className="text-white/50 text-sm">Explore the current platform at my.goatlist.com — fully functional with GoatRanks, GoatKits, and more.</p>
          </motion.div>
        </div>
      </div>
    </div>
  );
}

function Slide8POCCommerce() {
  return (
    <div className="h-full flex items-center justify-center px-8 py-12">
      <div className="max-w-5xl w-full">
        <motion.div initial={{ opacity: 0, y: -10 }} animate={{ opacity: 1, y: 0 }} className="mb-10">
          <Badge className="mb-3 bg-white/10 text-white/60 border-white/20 text-xs uppercase tracking-widest">Commerce</Badge>
          <h2 className="text-4xl md:text-5xl font-heading font-black text-white">Proof of Concept<br />Digital Commerce</h2>
        </motion.div>
        <div className="grid md:grid-cols-2 gap-6">
          <motion.div initial={{ opacity: 0, x: -20 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: 0.15 }}
            className="p-7 rounded-2xl border border-white/10 bg-white/5 flex flex-col gap-4">
            <ShoppingBag className="w-10 h-10 text-green-400" />
            <h3 className="font-bold text-white text-xl">GoatKits on Amazon</h3>
            <p className="text-white/50 text-sm leading-relaxed">
              Subscription application built for creators whose recommended items are found on Amazon. Creators build GoatKits — curated bundles — and earn affiliate commissions on every purchase.
            </p>
          </motion.div>
          <motion.div initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: 0.25 }}
            className="flex flex-col gap-4">
            <div className="p-5 rounded-2xl border border-white/10 bg-white/5">
              <h4 className="font-semibold text-white mb-2 flex items-center gap-2">
                <div className="w-2 h-2 rounded-full bg-primary" /> Current State
              </h4>
              <p className="text-white/50 text-sm">Amazon-native commerce with creator-curated product kits, affiliate tracking, and REKO token rewards for buyers and sellers.</p>
            </div>
            <div className="p-5 rounded-2xl border border-white/10 bg-white/5">
              <h4 className="font-semibold text-white mb-2 flex items-center gap-2">
                <div className="w-2 h-2 rounded-full bg-green-400" /> Roadmap
              </h4>
              <p className="text-white/50 text-sm">A "universal" commission key and a wider breadth of ecommerce platforms and retailers beyond Amazon.</p>
            </div>
          </motion.div>
        </div>
      </div>
    </div>
  );
}

function Slide9Vision() {
  const points = [
    {
      icon: Users,
      color: "from-primary to-orange-600",
      title: "Creator Economy Normalization",
      desc: "Everyone will have the opportunity to be an influencer and earn secondary income streams. Post2Earn and Play2Earn platforms will be normalized.",
    },
    {
      icon: BarChart3,
      color: "from-blue-600 to-indigo-700",
      title: "AI Data Licensing at Scale",
      desc: "Licensing revenue for platforms with large data repositories will be massive. Goatlist's Live Power Rank feature uniquely positions us for LLM training data.",
    },
    {
      icon: Zap,
      color: "from-amber-500 to-yellow-600",
      title: "Blockchain Economy Maturation",
      desc: "Maturation of blockchain-based digital economies will further unlock new revenue opportunities — native REKO tokens, digital tipping, and more.",
    },
    {
      icon: Globe,
      color: "from-teal-600 to-cyan-700",
      title: "Decentralized Media Growth",
      desc: "Decentralized media continues to grow at breakneck speed, creating greenfield opportunities for new digital social commerce players.",
    },
  ];
  return (
    <div className="h-full flex items-center justify-center px-8 py-12">
      <div className="max-w-5xl w-full">
        <motion.div initial={{ opacity: 0, y: -10 }} animate={{ opacity: 1, y: 0 }} className="mb-10">
          <Badge className="mb-3 bg-white/10 text-white/60 border-white/20 text-xs uppercase tracking-widest">The Future</Badge>
          <h2 className="text-4xl md:text-5xl font-heading font-black text-white">Vision</h2>
          <p className="text-white/40 mt-2 italic">Building for a Future where…</p>
        </motion.div>
        <div className="grid md:grid-cols-2 gap-4">
          {points.map((p, i) => {
            const Icon = p.icon;
            return (
              <motion.div key={i} initial={{ opacity: 0, y: 15 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.1 + i * 0.1 }}
                className="p-5 rounded-2xl border border-white/10 bg-white/5 flex gap-4">
                <div className={`w-11 h-11 rounded-xl bg-gradient-to-br ${p.color} flex items-center justify-center flex-shrink-0`}>
                  <Icon className="w-5 h-5 text-white" />
                </div>
                <div>
                  <h3 className="font-semibold text-white mb-1 text-sm">{p.title}</h3>
                  <p className="text-white/50 text-xs leading-relaxed">{p.desc}</p>
                </div>
              </motion.div>
            );
          })}
        </div>
      </div>
    </div>
  );
}

function Slide10Contact() {
  return (
    <div className="h-full flex items-center justify-center relative overflow-hidden">
      <div className="absolute inset-0 bg-gradient-to-br from-zinc-900 via-neutral-900 to-black" />
      <div className="absolute top-0 right-0 w-[500px] h-[500px] bg-primary/15 rounded-full blur-3xl translate-x-1/3 -translate-y-1/3" />
      <div className="absolute bottom-0 left-0 w-[400px] h-[400px] bg-purple-700/10 rounded-full blur-3xl -translate-x-1/3 translate-y-1/3" />
      <div className="relative text-center px-8 max-w-2xl w-full">
        <motion.div initial={{ scale: 0.9, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} transition={{ duration: 0.5 }}>
          <Badge className="mb-6 bg-primary/20 text-primary border-primary/30">Get In Touch</Badge>
          <h2 className="text-5xl md:text-6xl font-heading font-black text-white mb-4 leading-tight">
            Want to continue<br />the conversation?
          </h2>
          <p className="text-white/50 mb-10">We'd love to hear from you.</p>
          <div className="flex flex-col sm:flex-row items-center justify-center gap-4 mb-10">
            <a href="tel:+18137276776" className="flex items-center gap-2 px-5 py-3 rounded-xl border border-white/15 bg-white/5 text-white/70 hover:text-white hover:bg-white/10 transition-colors text-sm">
              <Phone className="w-4 h-4" /> +1 (813) 727-6776
            </a>
            <a href="mailto:hello@goatlist.com" className="flex items-center gap-2 px-5 py-3 rounded-xl border border-white/15 bg-white/5 text-white/70 hover:text-white hover:bg-white/10 transition-colors text-sm">
              <Mail className="w-4 h-4" /> hello@goatlist.com
            </a>
            <a href="https://www.goatlist.com" target="_blank" rel="noopener noreferrer" className="flex items-center gap-2 px-5 py-3 rounded-xl border border-white/15 bg-white/5 text-white/70 hover:text-white hover:bg-white/10 transition-colors text-sm">
              <Globe className="w-4 h-4" /> www.goatlist.com
            </a>
          </div>
          <Button size="lg" className="bg-primary hover:bg-primary/90 text-white font-bold px-8" asChild>
            <a href="https://my.goatlist.com/signup" target="_blank" rel="noopener noreferrer">
              Sign Up Today <ArrowRight className="w-4 h-4 ml-2" />
            </a>
          </Button>
        </motion.div>
      </div>
    </div>
  );
}

// ─── Slide Registry ───────────────────────────────────────────────────────────

const slides: Slide[] = [
  { id: "cover", component: Slide1Cover },
  { id: "mission", component: Slide2Mission },
  { id: "market", component: Slide3Market },
  { id: "target", component: Slide4Target },
  { id: "ecosystem", component: Slide5Ecosystem },
  { id: "why-now", component: Slide6WhyNow },
  { id: "poc-app", component: Slide7POCApp },
  { id: "poc-commerce", component: Slide8POCCommerce },
  { id: "vision", component: Slide9Vision },
  { id: "contact", component: Slide10Contact },
];

// ─── Deck Shell ───────────────────────────────────────────────────────────────

export default function Deck() {
  const [current, setCurrent] = useState(0);
  const [direction, setDirection] = useState(1);

  const goTo = (index: number) => {
    setDirection(index > current ? 1 : -1);
    setCurrent(index);
  };

  const next = () => current < slides.length - 1 && goTo(current + 1);
  const prev = () => current > 0 && goTo(current - 1);

  const progress = ((current + 1) / slides.length) * 100;
  const SlideComponent = slides[current].component;

  return (
    <div className="h-screen bg-black text-white flex flex-col overflow-hidden" data-testid="deck-page">
      {/* Top bar */}
      <div className="flex items-center justify-between px-5 py-3 border-b border-white/10 z-10 flex-shrink-0">
        <div className="flex items-center gap-3">
          <img src={goatLogo} alt="Goatlist" className="h-7 invert" />
          <span className="font-heading font-bold tracking-tighter hidden sm:block text-white">Goatlist</span>
        </div>
        <div className="flex items-center gap-4">
          <span className="text-white/40 text-sm tabular-nums">{current + 1} / {slides.length}</span>
          <Progress value={progress} className="w-24 h-1 bg-white/10" />
          <Button variant="ghost" size="icon" className="text-white/50 hover:text-white h-8 w-8" asChild>
            <Link href="/"><X className="w-4 h-4" /></Link>
          </Button>
        </div>
      </div>

      {/* Slide area */}
      <div className="flex-1 relative overflow-hidden min-h-0">
        <AnimatePresence mode="wait" custom={direction}>
          <motion.div
            key={slides[current].id}
            custom={direction}
            initial={{ opacity: 0, x: direction * 50 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: direction * -50 }}
            transition={{ duration: 0.28, ease: "easeInOut" }}
            className="absolute inset-0"
          >
            <SlideComponent />
          </motion.div>
        </AnimatePresence>
      </div>

      {/* Bottom navigation */}
      <div className="flex items-center justify-between px-5 py-3 border-t border-white/10 flex-shrink-0">
        {/* Dot navigation */}
        <div className="flex gap-1.5 flex-wrap max-w-xs">
          {slides.map((_, i) => (
            <button
              key={i}
              onClick={() => goTo(i)}
              aria-label={`Go to slide ${i + 1}`}
              className={`rounded-full transition-all duration-200 ${
                i === current ? "w-6 h-2 bg-primary" : "w-2 h-2 bg-white/25 hover:bg-white/50"
              }`}
              data-testid={`deck-dot-${i}`}
            />
          ))}
        </div>

        <div className="flex gap-2">
          <Button variant="outline" size="icon"
            onClick={prev} disabled={current === 0}
            className="bg-transparent border-white/20 text-white hover:bg-white/10 disabled:opacity-25 h-9 w-9"
            data-testid="deck-prev">
            <ChevronLeft className="w-5 h-5" />
          </Button>
          <Button variant="outline" size="icon"
            onClick={next} disabled={current === slides.length - 1}
            className="bg-transparent border-white/20 text-white hover:bg-white/10 disabled:opacity-25 h-9 w-9"
            data-testid="deck-next">
            <ChevronRight className="w-5 h-5" />
          </Button>
        </div>
      </div>
    </div>
  );
}

import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Link } from "wouter";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import {
  ChevronLeft,
  ChevronRight,
  Trophy,
  Tv2,
  ShoppingBag,
  Coins,
  Users,
  Heart,
  TrendingUp,
  Globe,
  Network,
  Database,
  DollarSign,
  Zap,
  ArrowRight,
  X,
  Maximize2,
} from "lucide-react";
import goatLogo from "@assets/official_logo.png";

interface Slide {
  id: string;
  type: "cover" | "stat" | "feature" | "grid" | "vision" | "close";
  data: any;
}

const slides: Slide[] = [
  {
    id: "cover",
    type: "cover",
    data: {
      title: "Goatlist",
      subtitle: "The Future of Social Commerce",
      tagline: "Where community, commerce, and creativity converge.",
      year: "2025",
    },
  },
  {
    id: "problem",
    type: "stat",
    data: {
      label: "The Problem",
      headline: "The creator economy is broken",
      body: "AI and automation are displacing traditional income streams. Social platforms extract value from creators without fair compensation. Users are overwhelmed with low-quality, algorithmically-driven content.",
      stats: [
        { value: "300M+", label: "Creators worldwide with no sustainable revenue" },
        { value: "$21B", label: "Creator economy market, largely untapped" },
        { value: "0%", label: "Most platforms share revenue with users" },
      ],
      accent: "from-red-500 to-orange-500",
    },
  },
  {
    id: "solution",
    type: "stat",
    data: {
      label: "The Solution",
      headline: "A platform that pays you to be yourself",
      body: "Goatlist is a decentralized, community-driven platform where users monetize their expertise through rankings, product curation, and recommendations — earning REKO tokens for every contribution.",
      stats: [
        { value: "REKO", label: "Token rewards for every engagement" },
        { value: "4+", label: "Diversified revenue streams" },
        { value: "100%", label: "Community-driven content and rankings" },
      ],
      accent: "from-primary to-purple-500",
    },
  },
  {
    id: "goatranks",
    type: "feature",
    data: {
      number: "01",
      icon: Trophy,
      color: "from-yellow-400 to-orange-500",
      title: "GoatRanks",
      tagline: "Live Power Rankings",
      description: "Users create and participate in live power rankings (LPR) based on community voting. Submit questions, vote on answers, and engage in healthy debates.",
      example: "Who is the GOAT of NFL Quarterbacks? Brady? Montana? Manning? Let the community decide.",
      bullets: [
        "Indefinite voting periods keep content evergreen",
        "User-driven — anyone can create a ranking",
        "Commentary and debate built in",
      ],
    },
  },
  {
    id: "goatnow",
    type: "feature",
    data: {
      number: "02",
      icon: Tv2,
      color: "from-cyan-500 to-blue-600",
      title: "GoatNow",
      tagline: "Real-Time Recommendations",
      description: "Crowdsourced real-time recommendations across streaming, podcasts, music, movies, and books.",
      example: "Find the best Netflix shows or top personal development podcasts — curated by real people, not algorithms.",
      bullets: [
        "Live-updated community recommendations",
        "Multi-category: shows, podcasts, music, books",
        "Personalized discovery through collective wisdom",
      ],
    },
  },
  {
    id: "goatshop",
    type: "feature",
    data: {
      number: "03",
      icon: ShoppingBag,
      color: "from-green-500 to-emerald-600",
      title: "GoatShop + GoatKits",
      tagline: "Creator Commerce",
      description: "Creators bundle their favorite products into GoatKits and earn affiliate commissions. Fulfilled through Amazon for reliable, trusted delivery.",
      example: "A fitness influencer builds a GoatKit with their top 5 workout gear picks. Followers buy the whole kit in one click.",
      bullets: [
        "Affiliate commissions for every sale",
        "Amazon fulfillment — zero logistics hassle",
        "GoatLive: sell kits in real-time via livestream",
      ],
    },
  },
  {
    id: "post2earn",
    type: "feature",
    data: {
      number: "04",
      icon: Coins,
      color: "from-amber-400 to-yellow-500",
      title: "Post2Earn + REKO Tokens",
      tagline: "Economic Incentive System",
      description: "Earn REKO tokens for posting, voting, sharing, and engaging. Redeem for discounts, purchases, or convert to crypto/USD.",
      example: "Post a GoatRank Challenge → earn REKO. Vote on a ranking → earn REKO. Share a GoatKit → earn REKO.",
      bullets: [
        "Fixed supply ensures scarcity and long-term value",
        "Distributed through engagement, not mining",
        "Ethereum blockchain: secure and transparent",
      ],
    },
  },
  {
    id: "shepherd",
    type: "feature",
    data: {
      number: "05",
      icon: Users,
      color: "from-violet-500 to-purple-600",
      title: "Shepherd Model",
      tagline: "Creator Recruitment",
      description: "Shepherds are independent contractors who recruit creators and earn REKO + a percentage of their recruits' income — forever.",
      example: "A beauty Shepherd recruits 50 makeup artists. Each artist earns $1,000/month. Shepherd earns a passive cut of $50,000/month in commissions.",
      bullets: [
        "Scalable growth with no internal hiring",
        "Vertical specialists recruit in their niche",
        "Passive recurring income for Shepherds",
      ],
    },
  },
  {
    id: "revenue",
    type: "grid",
    data: {
      label: "Business Model",
      headline: "4 Diversified Revenue Streams",
      items: [
        { icon: ShoppingBag, color: "bg-green-500", title: "GoatShop Commission", desc: "Commission on every purchase through GoatShop — individual items or full GoatKits." },
        { icon: Zap, color: "bg-blue-500", title: "CreatorAccess+", desc: "$9.99/year subscriptions for personalized creator coaching sessions." },
        { icon: Database, color: "bg-purple-500", title: "AI Data Licensing", desc: "License rank-order preference data to AI companies for LLM training." },
        { icon: DollarSign, color: "bg-amber-500", title: "Targeted Advertising", desc: "Contextual ads woven into the MyGoatList infinite scroll experience." },
      ],
    },
  },
  {
    id: "network",
    type: "grid",
    data: {
      label: "Infrastructure",
      headline: "Decentralized by Design",
      items: [
        { icon: Globe, color: "bg-teal-500", title: "User Autonomy", desc: "Users own their content and interactions. Minimal central control." },
        { icon: Network, color: "bg-indigo-500", title: "Blockchain-Backed", desc: "REKO tokens on Ethereum — secure, transparent, immutable." },
        { icon: Heart, color: "bg-rose-500", title: "Charity Integration", desc: "Creators direct a % of earnings to vetted charities. Tax incentives included." },
        { icon: TrendingUp, color: "bg-orange-500", title: "Mycelial Model", desc: "Like nature's networks, value flows where it's needed most in the community." },
      ],
    },
  },
  {
    id: "vision",
    type: "vision",
    data: {
      headline: "Why Now?",
      points: [
        { icon: TrendingUp, label: "Growing Market", desc: "AI disruption creates urgent demand for alternative income streams. Goatlist is a timely solution." },
        { icon: Globe, label: "Global Reach", desc: "Platform architecture scales to international markets from day one." },
        { icon: Network, label: "Strategic Partnerships", desc: "AI companies, publishers, and tech platforms as data licensing partners." },
        { icon: Users, label: "Community Moat", desc: "Network effects: more creators → more content → more users → more data." },
      ],
    },
  },
  {
    id: "close",
    type: "close",
    data: {
      headline: "Join the GOAT Movement",
      body: "Goatlist is transforming social commerce by putting creators and communities first. We're building the infrastructure for the next generation of the creator economy.",
      cta: "Start Exploring",
      ctaLink: "/",
    },
  },
];

const directions: Record<string, number> = {};

export default function Deck() {
  const [current, setCurrent] = useState(0);
  const [direction, setDirection] = useState(1);

  const goTo = (index: number) => {
    setDirection(index > current ? 1 : -1);
    setCurrent(index);
  };

  const next = () => current < slides.length - 1 && goTo(current + 1);
  const prev = () => current > 0 && goTo(current - 1);

  const slide = slides[current];
  const progress = ((current + 1) / slides.length) * 100;

  return (
    <div className="min-h-screen bg-black text-white flex flex-col" data-testid="deck-page">
      {/* Top bar */}
      <div className="flex items-center justify-between px-6 py-3 border-b border-white/10 z-10">
        <div className="flex items-center gap-3">
          <img src={goatLogo} alt="Goatlist" className="h-7 invert" />
          <span className="font-heading font-bold tracking-tighter hidden sm:block">Goatlist</span>
        </div>
        <div className="flex items-center gap-4">
          <span className="text-white/40 text-sm">{current + 1} / {slides.length}</span>
          <Progress value={progress} className="w-24 h-1 bg-white/20" />
          <Button variant="ghost" size="icon" className="text-white/60 hover:text-white" asChild>
            <Link href="/">
              <X className="w-5 h-5" />
            </Link>
          </Button>
        </div>
      </div>

      {/* Slide area */}
      <div className="flex-1 relative overflow-hidden">
        <AnimatePresence mode="wait" custom={direction}>
          <motion.div
            key={slide.id}
            custom={direction}
            initial={{ opacity: 0, x: direction * 60 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: direction * -60 }}
            transition={{ duration: 0.3, ease: "easeInOut" }}
            className="absolute inset-0"
          >
            {slide.type === "cover" && <CoverSlide data={slide.data} />}
            {slide.type === "stat" && <StatSlide data={slide.data} />}
            {slide.type === "feature" && <FeatureSlide data={slide.data} />}
            {slide.type === "grid" && <GridSlide data={slide.data} />}
            {slide.type === "vision" && <VisionSlide data={slide.data} />}
            {slide.type === "close" && <CloseSlide data={slide.data} />}
          </motion.div>
        </AnimatePresence>
      </div>

      {/* Navigation */}
      <div className="flex items-center justify-between px-6 py-4 border-t border-white/10">
        {/* Dot navigation */}
        <div className="flex gap-1.5">
          {slides.map((_, i) => (
            <button
              key={i}
              onClick={() => goTo(i)}
              className={`rounded-full transition-all ${i === current ? "w-6 h-2 bg-white" : "w-2 h-2 bg-white/30 hover:bg-white/60"}`}
              data-testid={`deck-dot-${i}`}
            />
          ))}
        </div>

        <div className="flex gap-2">
          <Button
            variant="outline"
            size="icon"
            onClick={prev}
            disabled={current === 0}
            className="bg-transparent border-white/20 text-white hover:bg-white/10 disabled:opacity-30"
            data-testid="deck-prev"
          >
            <ChevronLeft className="w-5 h-5" />
          </Button>
          <Button
            variant="outline"
            size="icon"
            onClick={next}
            disabled={current === slides.length - 1}
            className="bg-transparent border-white/20 text-white hover:bg-white/10 disabled:opacity-30"
            data-testid="deck-next"
          >
            <ChevronRight className="w-5 h-5" />
          </Button>
        </div>
      </div>
    </div>
  );
}

// ─── Slide Components ───────────────────────────────────────────────────────

function CoverSlide({ data }: { data: any }) {
  return (
    <div className="h-full flex items-center justify-center relative overflow-hidden">
      <div className="absolute inset-0 bg-gradient-to-br from-primary/20 via-purple-900/20 to-background" />
      <div className="absolute top-0 left-0 w-96 h-96 bg-primary/10 rounded-full blur-3xl -translate-x-1/2 -translate-y-1/2" />
      <div className="absolute bottom-0 right-0 w-96 h-96 bg-purple-600/10 rounded-full blur-3xl translate-x-1/2 translate-y-1/2" />
      <div className="relative text-center px-8 max-w-3xl">
        <motion.div initial={{ scale: 0.8, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} transition={{ delay: 0.1 }}>
          <Badge className="mb-6 bg-primary/20 text-primary border-primary/30 text-sm">Overview Deck · {data.year}</Badge>
          <h1 className="text-6xl md:text-8xl font-heading font-black tracking-tighter mb-4">{data.title}</h1>
          <p className="text-xl md:text-2xl text-white/70 font-medium mb-3">{data.subtitle}</p>
          <p className="text-white/40 text-lg">{data.tagline}</p>
        </motion.div>
      </div>
    </div>
  );
}

function StatSlide({ data }: { data: any }) {
  return (
    <div className="h-full flex items-center justify-center px-8">
      <div className="max-w-4xl w-full">
        <Badge className="mb-4 bg-white/10 text-white/70 border-white/20">{data.label}</Badge>
        <h2 className="text-4xl md:text-5xl font-heading font-black mb-6 leading-tight">{data.headline}</h2>
        <p className="text-white/60 text-lg mb-10 max-w-2xl leading-relaxed">{data.body}</p>
        <div className="grid grid-cols-3 gap-6">
          {data.stats.map((stat: any, i: number) => (
            <motion.div
              key={i}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.2 + i * 0.1 }}
              className="p-5 rounded-2xl border border-white/10 bg-white/5"
            >
              <div className={`text-3xl md:text-4xl font-heading font-black bg-gradient-to-r ${data.accent} bg-clip-text text-transparent mb-1`}>
                {stat.value}
              </div>
              <p className="text-white/50 text-sm">{stat.label}</p>
            </motion.div>
          ))}
        </div>
      </div>
    </div>
  );
}

function FeatureSlide({ data }: { data: any }) {
  const Icon = data.icon;
  return (
    <div className="h-full flex items-center justify-center px-8">
      <div className="max-w-4xl w-full grid md:grid-cols-2 gap-10 items-center">
        <motion.div initial={{ opacity: 0, x: -20 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: 0.1 }}>
          <div className="text-6xl font-black text-white/10 font-heading mb-2">{data.number}</div>
          <div className={`w-14 h-14 rounded-2xl bg-gradient-to-br ${data.color} flex items-center justify-center mb-5 shadow-lg`}>
            <Icon className="w-7 h-7 text-white" />
          </div>
          <h2 className="text-4xl md:text-5xl font-heading font-black mb-2">{data.title}</h2>
          <Badge className="mb-4 bg-white/10 border-white/20 text-white/70">{data.tagline}</Badge>
          <p className="text-white/60 leading-relaxed">{data.description}</p>
        </motion.div>

        <motion.div initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: 0.2 }} className="space-y-4">
          <div className="p-4 rounded-xl bg-white/5 border border-white/10">
            <p className="text-xs text-white/40 uppercase tracking-wider mb-2">Example</p>
            <p className="text-white/80 text-sm italic">{data.example}</p>
          </div>
          <div className="space-y-2">
            {data.bullets.map((bullet: string, i: number) => (
              <motion.div
                key={i}
                initial={{ opacity: 0, x: 10 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: 0.3 + i * 0.08 }}
                className="flex items-start gap-3"
              >
                <div className={`w-2 h-2 rounded-full bg-gradient-to-br ${data.color} mt-2 flex-shrink-0`} />
                <p className="text-white/70 text-sm">{bullet}</p>
              </motion.div>
            ))}
          </div>
        </motion.div>
      </div>
    </div>
  );
}

function GridSlide({ data }: { data: any }) {
  return (
    <div className="h-full flex items-center justify-center px-8">
      <div className="max-w-4xl w-full">
        <Badge className="mb-4 bg-white/10 text-white/70 border-white/20">{data.label}</Badge>
        <h2 className="text-4xl md:text-5xl font-heading font-black mb-8">{data.headline}</h2>
        <div className="grid grid-cols-2 gap-4">
          {data.items.map((item: any, i: number) => {
            const Icon = item.icon;
            return (
              <motion.div
                key={i}
                initial={{ opacity: 0, y: 15 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.1 + i * 0.08 }}
                className="p-5 rounded-2xl border border-white/10 bg-white/5 flex gap-4"
              >
                <div className={`w-10 h-10 rounded-xl ${item.color} flex items-center justify-center flex-shrink-0`}>
                  <Icon className="w-5 h-5 text-white" />
                </div>
                <div>
                  <h3 className="font-semibold mb-1">{item.title}</h3>
                  <p className="text-white/50 text-sm">{item.desc}</p>
                </div>
              </motion.div>
            );
          })}
        </div>
      </div>
    </div>
  );
}

function VisionSlide({ data }: { data: any }) {
  return (
    <div className="h-full flex items-center justify-center px-8">
      <div className="max-w-4xl w-full">
        <h2 className="text-4xl md:text-5xl font-heading font-black mb-8">{data.headline}</h2>
        <div className="grid md:grid-cols-2 gap-5">
          {data.points.map((point: any, i: number) => {
            const Icon = point.icon;
            return (
              <motion.div
                key={i}
                initial={{ opacity: 0, y: 15 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.1 + i * 0.1 }}
                className="p-5 rounded-2xl border border-white/10 bg-white/5"
              >
                <div className="flex items-center gap-3 mb-3">
                  <div className="w-9 h-9 rounded-xl bg-primary/20 flex items-center justify-center">
                    <Icon className="w-5 h-5 text-primary" />
                  </div>
                  <h3 className="font-semibold">{point.label}</h3>
                </div>
                <p className="text-white/50 text-sm leading-relaxed">{point.desc}</p>
              </motion.div>
            );
          })}
        </div>
      </div>
    </div>
  );
}

function CloseSlide({ data }: { data: any }) {
  return (
    <div className="h-full flex items-center justify-center relative overflow-hidden">
      <div className="absolute inset-0 bg-gradient-to-br from-primary/20 via-purple-900/20 to-black" />
      <div className="absolute top-0 right-0 w-96 h-96 bg-primary/10 rounded-full blur-3xl translate-x-1/2 -translate-y-1/2" />
      <div className="relative text-center px-8 max-w-2xl">
        <motion.div initial={{ scale: 0.9, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} transition={{ duration: 0.5 }}>
          <h2 className="text-5xl md:text-6xl font-heading font-black mb-6 leading-tight">{data.headline}</h2>
          <p className="text-white/60 text-lg leading-relaxed mb-8">{data.body}</p>
          <div className="flex flex-wrap justify-center gap-3">
            <Button size="lg" className="bg-primary hover:bg-primary/90" asChild>
              <Link href={data.ctaLink}>
                {data.cta} <ArrowRight className="w-4 h-4 ml-2" />
              </Link>
            </Button>
            <Button size="lg" variant="outline" className="border-white/20 text-white hover:bg-white/10" asChild>
              <Link href="/whitepaper">Read Whitepaper</Link>
            </Button>
          </div>
        </motion.div>
      </div>
    </div>
  );
}

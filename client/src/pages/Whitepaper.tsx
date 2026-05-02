import { motion } from "framer-motion";
import { Link } from "wouter";
import { Navbar } from "../components/Navbar";
import { BottomNav } from "../components/BottomNav";
import { Badge } from "@/components/ui/badge";
import { Separator } from "@/components/ui/separator";
import {
  FileText,
  Zap,
  ShoppingBag,
  Trophy,
  Tv2,
  Coins,
  Users,
  Heart,
  TrendingUp,
  Globe,
  Layers,
  ChevronRight,
  ArrowRight,
  Network,
  Database,
  DollarSign,
} from "lucide-react";
import { Button } from "@/components/ui/button";

const fadeIn = {
  hidden: { opacity: 0, y: 20 },
  visible: (i: number) => ({
    opacity: 1,
    y: 0,
    transition: { delay: i * 0.1, duration: 0.5 },
  }),
};

const sections = [
  {
    id: "executive-summary",
    icon: FileText,
    color: "from-blue-500 to-indigo-600",
    title: "Executive Summary",
    content:
      "Goatlist is an innovative platform designed to blend utility, entertainment, and economic opportunity, particularly in the context of the evolving job market influenced by AI. Goatlist empowers users to monetize their expertise and passions through a decentralized, community-driven platform. This whitepaper outlines Goatlist's core features, revenue streams, network architecture, and strategic vision to attract investment capital for its development.",
  },
  {
    id: "vision",
    icon: Globe,
    color: "from-purple-500 to-pink-600",
    title: "Vision",
    content:
      "To create a decentralized, community-driven platform that empowers users to monetize their expertise and passions, fostering meaningful interactions and economic opportunities.",
  },
  {
    id: "mission",
    icon: Heart,
    color: "from-rose-500 to-orange-500",
    title: "Mission",
    content:
      "Goatlist aims to provide a healthier online experience by promoting genuine connections, supporting charitable causes, and creating sustainable income streams for users, especially those displaced by AI and automation.",
  },
];

const features = [
  {
    id: "goatranks",
    icon: Trophy,
    color: "from-yellow-400 to-orange-500",
    title: "GoatRanks",
    tagline: "Live Power Rankings",
    description:
      "GoatRanks allows users to create and participate in live power rankings (LPR) based on user voting. Users submit questions, vote on the best answers, and engage in healthy debates.",
    example: 'Rank the "GOAT of NFL Quarterbacks" with options like Tom Brady, Joe Montana, and Peyton Manning.',
    benefits: [
      "Continuous engagement through indefinite voting periods",
      "User-driven content and rankings",
      "Commentary and additional selection requests from users",
    ],
  },
  {
    id: "goatnow",
    icon: Tv2,
    color: "from-cyan-500 to-blue-600",
    title: "GoatNow",
    tagline: "Real-Time Recommendations",
    description:
      "GoatNow provides real-time recommendations across various categories such as Netflix/Streaming Shows, Podcasts, Music, Movies, and Books. Users can add their recommendations, helping others discover top content.",
    example: "Top picks for Netflix shows or the best podcasts for personal development.",
    benefits: [
      "Crowdsourced recommendations for personalized content discovery",
      "Increased user engagement through real-time updates and interactions",
    ],
  },
  {
    id: "goatshop",
    icon: ShoppingBag,
    color: "from-green-500 to-emerald-600",
    title: "GoatShop",
    tagline: "Creator Commerce",
    description:
      "GoatShop allows creators to market products directly to their followers. Creators can create GoatKits — packages of recommended items — and earn commissions on sales. Orders are fulfilled by Amazon, ensuring reliable delivery.",
    example: "A fitness influencer packages their favorite workout equipment into a GoatKit for followers to purchase.",
    benefits: [
      "Monetization opportunities for creators",
      "Seamless e-commerce integration with Amazon",
      "Customizable purchases for users",
    ],
    secondary: {
      title: "GoatLive",
      points: [
        "Live Streaming Sales — showcase GoatKits with real-time purchasing",
        "User Notifications — followers alerted when creators go live",
        "Increased Engagement through real-time interaction and exclusive deals",
      ],
    },
  },
  {
    id: "post2earn",
    icon: Coins,
    color: "from-amber-400 to-yellow-500",
    title: "Post2Earn",
    tagline: "REKO Token Rewards",
    description:
      "Post2Earn is an economic incentive system where users earn REKO tokens for engaging with the platform. These tokens can be used for discounts, purchases, or converted to other cryptocurrencies or USD.",
    example: "Users earn REKO for posting GoatRank Challenges, voting, and sharing content.",
    benefits: [
      "Encourages user engagement and content creation",
      "Provides tangible rewards for participation",
      "Creates a localized economy within the Goatlist ecosystem",
    ],
    tokenomics: [
      "Fixed Supply — a limited supply of REKO ensures scarcity and value",
      "Distribution — majority distributed through user engagement, with portions for creator incentives and marketing",
    ],
  },
  {
    id: "shepherd",
    icon: Users,
    color: "from-violet-500 to-purple-600",
    title: "Creator Recruitment",
    tagline: "The Shepherd Model",
    description:
      "Shepherds are independent contractors who recruit creators to Goatlist. They earn REKO for each recruit and a percentage of recruits' income.",
    example:
      "A Shepherd specializing in beauty recruits makeup artists to Goatlist, earning REKO and a percentage of their sales.",
    benefits: [
      "Scalable recruitment with minimal internal resources",
      "Specialized verticals for effective recruitment",
      "Continuous income for Shepherds through passive earnings",
    ],
  },
];

const revenueStreams = [
  {
    icon: ShoppingBag,
    title: "GoatShop Revenue",
    description: "Goatlist earns a commission on every purchase made through GoatShop, whether individual items or entire GoatKits.",
    color: "bg-green-500",
  },
  {
    icon: Zap,
    title: "CreatorAccess+ Subscriptions",
    description: "Users subscribe for special access to creators, such as $9.99/year for personalized coaching sessions.",
    color: "bg-blue-500",
  },
  {
    icon: Database,
    title: "AI Data Licensing",
    description: "Goatlist aggregates rank-order data across categories, creating a valuable dataset licensable to AI companies training LLMs.",
    color: "bg-purple-500",
  },
  {
    icon: DollarSign,
    title: "Advertising Revenue",
    description: "Targeted advertising integrated into the MyGoatList infinite scroll, contextually relevant to user interests.",
    color: "bg-amber-500",
  },
];

export default function Whitepaper() {
  return (
    <div className="min-h-screen bg-background pb-20 md:pb-0">
      <Navbar />

      {/* Hero */}
      <section className="relative overflow-hidden bg-gradient-to-br from-background via-primary/5 to-background border-b">
        <div className="absolute inset-0 bg-grid-pattern opacity-5" />
        <div className="container mx-auto px-4 py-16 md:py-24">
          <motion.div
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6 }}
            className="max-w-3xl"
          >
            <Badge variant="outline" className="mb-4 text-sm font-medium">
              <FileText className="w-3.5 h-3.5 mr-1.5" />
              Goatlist Whitepaper
            </Badge>
            <h1 className="text-4xl md:text-6xl font-heading font-black tracking-tight mb-6 leading-tight">
              The Future of{" "}
              <span className="text-primary">Social Commerce</span>
            </h1>
            <p className="text-lg md:text-xl text-muted-foreground leading-relaxed mb-8 max-w-2xl">
              A decentralized, community-driven platform empowering users to
              monetize their expertise and passions while fostering meaningful
              connections in the AI era.
            </p>
            <div className="flex flex-wrap gap-3">
              <Button asChild>
                <Link href="/deck">
                  View Slide Deck <ArrowRight className="w-4 h-4 ml-2" />
                </Link>
              </Button>
              <Button variant="outline" asChild>
                <a href="#executive-summary">
                  Read Whitepaper <ChevronRight className="w-4 h-4 ml-1" />
                </a>
              </Button>
            </div>
          </motion.div>
        </div>
      </section>

      {/* Table of Contents */}
      <section className="border-b bg-secondary/30">
        <div className="container mx-auto px-4 py-6">
          <div className="flex flex-wrap gap-3 text-sm">
            {["Executive Summary", "Vision", "Mission", "Core Features", "Network", "Revenue", "Strategy"].map((item) => (
              <a
                key={item}
                href={`#${item.toLowerCase().replace(" ", "-")}`}
                className="flex items-center gap-1 text-muted-foreground hover:text-primary transition-colors"
              >
                <ChevronRight className="w-3.5 h-3.5" />
                {item}
              </a>
            ))}
          </div>
        </div>
      </section>

      <main className="container mx-auto px-4 py-12">
        <div className="max-w-4xl mx-auto space-y-20">

          {/* Executive Summary, Vision, Mission */}
          {sections.map((section, i) => (
            <motion.section
              key={section.id}
              id={section.id}
              custom={i}
              initial="hidden"
              whileInView="visible"
              viewport={{ once: true }}
              variants={fadeIn}
            >
              <div className="flex items-start gap-5">
                <div className={`w-12 h-12 rounded-2xl bg-gradient-to-br ${section.color} flex items-center justify-center flex-shrink-0 shadow-lg`}>
                  <section.icon className="w-6 h-6 text-white" />
                </div>
                <div>
                  <h2 className="text-2xl md:text-3xl font-heading font-bold mb-3">{section.title}</h2>
                  <p className="text-muted-foreground text-lg leading-relaxed">{section.content}</p>
                </div>
              </div>
            </motion.section>
          ))}

          <Separator />

          {/* Core Features */}
          <section id="core-features">
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
            >
              <Badge variant="outline" className="mb-3">Core Features</Badge>
              <h2 className="text-3xl md:text-4xl font-heading font-black mb-2">Platform Pillars</h2>
              <p className="text-muted-foreground text-lg mb-10">Five interconnected systems that power the Goatlist ecosystem.</p>
            </motion.div>

            <div className="space-y-12">
              {features.map((feature, i) => (
                <motion.div
                  key={feature.id}
                  id={feature.id}
                  custom={i}
                  initial="hidden"
                  whileInView="visible"
                  viewport={{ once: true }}
                  variants={fadeIn}
                  className="group"
                >
                  <div className="rounded-2xl border bg-card p-6 md:p-8 hover:border-primary/30 transition-colors">
                    <div className="flex items-start gap-4 mb-5">
                      <div className={`w-12 h-12 rounded-xl bg-gradient-to-br ${feature.color} flex items-center justify-center flex-shrink-0 shadow-md`}>
                        <feature.icon className="w-6 h-6 text-white" />
                      </div>
                      <div>
                        <div className="flex items-center gap-2 mb-1">
                          <h3 className="text-xl font-heading font-bold">{feature.title}</h3>
                          <Badge variant="secondary" className="text-xs">{feature.tagline}</Badge>
                        </div>
                        <p className="text-muted-foreground">{feature.description}</p>
                      </div>
                    </div>

                    {feature.example && (
                      <div className="mb-4 p-4 bg-secondary/50 rounded-xl border-l-4 border-primary/40">
                        <p className="text-sm font-medium text-muted-foreground mb-1">Example</p>
                        <p className="text-sm">{feature.example}</p>
                      </div>
                    )}

                    <div className="grid md:grid-cols-2 gap-4">
                      <div>
                        <p className="text-sm font-semibold mb-2">Benefits</p>
                        <ul className="space-y-1.5">
                          {feature.benefits.map((b) => (
                            <li key={b} className="flex items-start gap-2 text-sm text-muted-foreground">
                              <div className="w-1.5 h-1.5 rounded-full bg-primary mt-1.5 flex-shrink-0" />
                              {b}
                            </li>
                          ))}
                        </ul>
                      </div>

                      {feature.tokenomics && (
                        <div>
                          <p className="text-sm font-semibold mb-2">Tokenomics</p>
                          <ul className="space-y-1.5">
                            {feature.tokenomics.map((t) => (
                              <li key={t} className="flex items-start gap-2 text-sm text-muted-foreground">
                                <Coins className="w-3.5 h-3.5 mt-0.5 text-amber-500 flex-shrink-0" />
                                {t}
                              </li>
                            ))}
                          </ul>
                        </div>
                      )}

                      {feature.secondary && (
                        <div className="p-3 bg-secondary/50 rounded-xl">
                          <p className="text-sm font-semibold mb-2 flex items-center gap-1.5">
                            <Tv2 className="w-3.5 h-3.5" /> {feature.secondary.title}
                          </p>
                          <ul className="space-y-1.5">
                            {feature.secondary.points.map((p) => (
                              <li key={p} className="flex items-start gap-2 text-sm text-muted-foreground">
                                <div className="w-1.5 h-1.5 rounded-full bg-primary mt-1.5 flex-shrink-0" />
                                {p}
                              </li>
                            ))}
                          </ul>
                        </div>
                      )}
                    </div>
                  </div>
                </motion.div>
              ))}
            </div>
          </section>

          <Separator />

          {/* Network Architecture */}
          <section id="network">
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
            >
              <div className="flex items-start gap-5 mb-8">
                <div className="w-12 h-12 rounded-2xl bg-gradient-to-br from-teal-500 to-cyan-600 flex items-center justify-center flex-shrink-0 shadow-lg">
                  <Network className="w-6 h-6 text-white" />
                </div>
                <div>
                  <h2 className="text-2xl md:text-3xl font-heading font-bold mb-2">Network Architecture &amp; Charity Integration</h2>
                  <p className="text-muted-foreground">A decentralized, open ecosystem built on the Ethereum blockchain.</p>
                </div>
              </div>

              <div className="grid md:grid-cols-3 gap-5">
                {[
                  { title: "User Autonomy", desc: "Users control their content and interactions with minimal central authority.", icon: Users },
                  { title: "Blockchain Integration", desc: "REKO tokens are built on the Ethereum blockchain, ensuring secure and transparent transactions.", icon: Layers },
                  { title: "Charity Integration", desc: "Creators select charities from a vetted list. A percentage of GoatShop income is directed to their chosen cause, with tax incentives for creators.", icon: Heart },
                ].map((item, i) => (
                  <motion.div
                    key={item.title}
                    custom={i}
                    initial="hidden"
                    whileInView="visible"
                    viewport={{ once: true }}
                    variants={fadeIn}
                    className="p-5 rounded-xl border bg-card"
                  >
                    <item.icon className="w-6 h-6 text-primary mb-3" />
                    <h3 className="font-semibold mb-2">{item.title}</h3>
                    <p className="text-sm text-muted-foreground">{item.desc}</p>
                  </motion.div>
                ))}
              </div>

              <div className="mt-6 p-6 rounded-xl border bg-gradient-to-r from-secondary/50 to-secondary/20">
                <h3 className="font-bold text-lg mb-2">Mycelial Network Metaphor</h3>
                <p className="text-muted-foreground">
                  Like mycelial networks in nature, Goatlist distributes value where it's needed most within the community —
                  balancing growth, sustainability, and health across the entire ecosystem.
                </p>
              </div>
            </motion.div>
          </section>

          <Separator />

          {/* Revenue Streams */}
          <section id="revenue">
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
            >
              <Badge variant="outline" className="mb-3">Monetization</Badge>
              <h2 className="text-3xl md:text-4xl font-heading font-black mb-2">Revenue Streams</h2>
              <p className="text-muted-foreground text-lg mb-8">Diversified income built on community participation and data intelligence.</p>
            </motion.div>

            <div className="grid md:grid-cols-2 gap-5">
              {revenueStreams.map((stream, i) => (
                <motion.div
                  key={stream.title}
                  custom={i}
                  initial="hidden"
                  whileInView="visible"
                  viewport={{ once: true }}
                  variants={fadeIn}
                  className="p-5 rounded-xl border bg-card flex gap-4"
                >
                  <div className={`w-10 h-10 rounded-xl ${stream.color} flex items-center justify-center flex-shrink-0`}>
                    <stream.icon className="w-5 h-5 text-white" />
                  </div>
                  <div>
                    <h3 className="font-semibold mb-1">{stream.title}</h3>
                    <p className="text-sm text-muted-foreground">{stream.description}</p>
                  </div>
                </motion.div>
              ))}
            </div>
          </section>

          <Separator />

          {/* Strategic Vision */}
          <section id="strategy">
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
            >
              <div className="flex items-start gap-5 mb-8">
                <div className="w-12 h-12 rounded-2xl bg-gradient-to-br from-primary to-purple-600 flex items-center justify-center flex-shrink-0 shadow-lg">
                  <TrendingUp className="w-6 h-6 text-white" />
                </div>
                <div>
                  <h2 className="text-2xl md:text-3xl font-heading font-bold mb-2">Strategic Vision</h2>
                  <p className="text-muted-foreground">Why Goatlist is positioned for sustainable, scalable growth.</p>
                </div>
              </div>

              <div className="grid md:grid-cols-3 gap-5 mb-8">
                {[
                  { title: "Growing Market", desc: "AI creates a need for alternative income streams, positioning Goatlist as a timely and relevant solution." },
                  { title: "Scalable Model", desc: "Diverse revenue streams and decentralized architecture ensure sustainable growth and resilience." },
                  { title: "Community-First", desc: "Emphasis on meaningful interactions and charitable contributions differentiates Goatlist from traditional social platforms." },
                ].map((item, i) => (
                  <motion.div
                    key={item.title}
                    custom={i}
                    initial="hidden"
                    whileInView="visible"
                    viewport={{ once: true }}
                    variants={fadeIn}
                    className="p-5 rounded-xl border bg-card"
                  >
                    <h3 className="font-semibold mb-2">{item.title}</h3>
                    <p className="text-sm text-muted-foreground">{item.desc}</p>
                  </motion.div>
                ))}
              </div>

              <div className="p-6 rounded-2xl bg-gradient-to-br from-primary/10 to-purple-500/10 border border-primary/20">
                <h3 className="font-bold text-xl mb-3">Future Growth</h3>
                <div className="grid md:grid-cols-3 gap-4">
                  {[
                    { label: "Feature Expansion", desc: "Continuous enhancement of core features and new functionalities." },
                    { label: "Global Reach", desc: "Scaling to international markets for worldwide community participation." },
                    { label: "Strategic Partnerships", desc: "Collaborating with AI companies, publishers, and tech platforms for data licensing." },
                  ].map((item) => (
                    <div key={item.label}>
                      <p className="font-semibold text-sm mb-1">{item.label}</p>
                      <p className="text-sm text-muted-foreground">{item.desc}</p>
                    </div>
                  ))}
                </div>
              </div>
            </motion.div>
          </section>

          {/* CTA */}
          <motion.section
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            className="text-center py-8"
          >
            <h2 className="text-2xl md:text-3xl font-heading font-black mb-4">Ready to Explore Goatlist?</h2>
            <p className="text-muted-foreground mb-6 max-w-xl mx-auto">
              Goatlist represents a transformative approach to social engagement and e-commerce. Join us in realizing this vision.
            </p>
            <div className="flex flex-wrap justify-center gap-3">
              <Button size="lg" asChild>
                <Link href="/">Explore Platform <ArrowRight className="w-4 h-4 ml-2" /></Link>
              </Button>
              <Button size="lg" variant="outline" asChild>
                <Link href="/deck">View Slide Deck</Link>
              </Button>
            </div>
          </motion.section>

        </div>
      </main>

      <BottomNav />
    </div>
  );
}

import { useState, useRef } from "react";
import { useParams, useLocation } from "wouter";
import { User, Kit, FeedItem, kits, feedItems, currentUser, TribeMember, tribeMembersMock, currentUserTribe, TRIBE_CATEGORIES, creators } from "@/lib/mockData";
import { useTribeMembers } from "@/lib/useTribeMembers";
import { usePersonalizedFeed } from "@/lib/hooks";
import { Navbar } from "@/components/Navbar";
import { Button } from "@/components/ui/button";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Badge } from "@/components/ui/badge";
import { KitCard } from "@/components/KitCard";
import { FeedCard } from "@/components/FeedCard";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Settings, Share2, MapPin, Link as LinkIcon, TrendingUp, Users, DollarSign, Crown, CheckCircle2, ChevronRight, X, ExternalLink, Package, Info, Pencil, Check, ArrowLeft, Grid3X3, FileText, UserPlus, UserCheck, Sparkles, Loader2, PlusCircle, Lock, Globe, Star, Video, Zap, CalendarDays, MessageSquareDot, BadgeCheck, Camera, ImagePlus, Copy, MessageCircle, Twitter, Send } from "lucide-react";
import profileCover from "@assets/generated_images/futuristic_abstract_profile_cover_background.png";
import rekoIcon from "@assets/generated_images/token_icon_for_reko_currency.png";
import { motion, AnimatePresence } from "framer-motion";
import { AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts';

const earningData = [
  { name: 'Mon', reko: 40 },
  { name: 'Tue', reko: 30 },
  { name: 'Wed', reko: 200 },
  { name: 'Thu', reko: 278 },
  { name: 'Fri', reko: 189 },
  { name: 'Sat', reko: 239 },
  { name: 'Sun', reko: 349 },
];

const DUNBAR_LIMIT = 150;

const mockFollowing: TribeMember[] = tribeMembersMock.slice(0, 16);
const mockFollowers: TribeMember[] = tribeMembersMock;

const SPECIALTY_COLORS: Record<string, string> = {
  "Health & Wellness": "bg-emerald-500/10 text-emerald-600",
  "Strength Training": "bg-red-500/10 text-red-600",
  "Running": "bg-sky-500/10 text-sky-600",
  "Nutrition & Food": "bg-orange-500/10 text-orange-600",
  "Fashion & Style": "bg-pink-500/10 text-pink-600",
  "Tech & Gadgets": "bg-blue-500/10 text-blue-600",
  "Books & Learning": "bg-amber-500/10 text-amber-700",
  "Finance & Investing": "bg-green-500/10 text-green-700",
  "Travel": "bg-cyan-500/10 text-cyan-600",
  "Gaming": "bg-violet-500/10 text-violet-600",
  "Music": "bg-fuchsia-500/10 text-fuchsia-600",
  "Film & TV": "bg-rose-500/10 text-rose-600",
  "Mindfulness": "bg-teal-500/10 text-teal-600",
  "Entrepreneurship": "bg-yellow-500/10 text-yellow-700",
  "Sports": "bg-indigo-500/10 text-indigo-600",
  "Cycling": "bg-lime-500/10 text-lime-700",
  "Yoga & Pilates": "bg-purple-500/10 text-purple-600",
};

function specialtyColor(s: string) {
  return SPECIALTY_COLORS[s] ?? "bg-secondary text-muted-foreground";
}

// ─── Dunbar Number Popup ────────────────────────────────────────────────────
function DunbarPopup({ onClose }: { onClose: () => void }) {
  return (
    <AnimatePresence>
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-sm px-4"
        onClick={onClose}
      >
        <motion.div
          initial={{ scale: 0.9, opacity: 0, y: 20 }}
          animate={{ scale: 1, opacity: 1, y: 0 }}
          exit={{ scale: 0.9, opacity: 0 }}
          transition={{ type: "spring", stiffness: 400, damping: 30 }}
          className="bg-background rounded-2xl border border-border shadow-2xl max-w-sm w-full p-6"
          onClick={e => e.stopPropagation()}
        >
          <div className="flex items-start justify-between mb-4">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-xl bg-purple-500/10 flex items-center justify-center flex-shrink-0">
                <Users className="w-5 h-5 text-purple-500" />
              </div>
              <div>
                <h3 className="font-heading font-bold text-lg">The Dunbar Number</h3>
                <p className="text-xs text-muted-foreground">Robin Dunbar, 1992</p>
              </div>
            </div>
            <button onClick={onClose} className="w-7 h-7 rounded-full bg-secondary flex items-center justify-center flex-shrink-0">
              <X className="w-3.5 h-3.5" />
            </button>
          </div>

          <div className="space-y-3 text-sm text-muted-foreground leading-relaxed">
            <p>
              British anthropologist <span className="text-foreground font-semibold">Robin Dunbar</span> proposed that humans can cognitively maintain approximately <span className="text-purple-500 font-bold">150 stable social relationships</span> at any one time.
            </p>
            <p>
              Beyond 150, relationships become too thin to sustain meaningful trust and interaction — the same reason villages, military units, and early hunter-gatherer groups naturally stabilized around this number.
            </p>
            <div className="bg-secondary/60 rounded-xl p-3 border border-border">
              <p className="text-foreground font-semibold text-xs uppercase tracking-wide mb-1.5">The Circles</p>
              <div className="space-y-1 text-xs">
                <div className="flex justify-between"><span>Intimates (close friends)</span><span className="font-mono font-bold">~5</span></div>
                <div className="flex justify-between"><span>Trusted inner circle</span><span className="font-mono font-bold">~15</span></div>
                <div className="flex justify-between"><span>Active network</span><span className="font-mono font-bold">~50</span></div>
                <div className="flex justify-between text-purple-500 font-semibold"><span>Meaningful community</span><span className="font-mono font-bold">~150</span></div>
              </div>
            </div>
            <p className="text-xs">
              Goatlist recommends keeping your Tribe under 150 so every follow stays intentional and your feed stays signal-rich.
            </p>
          </div>

          <Button className="w-full mt-5" onClick={onClose} data-testid="button-close-dunbar">Got it</Button>
        </motion.div>
      </motion.div>
    </AnimatePresence>
  );
}

// ─── Member Detail Sheet ────────────────────────────────────────────────────
function MemberSheet({ member, onClose, onUnfollow }: { member: TribeMember; onClose: () => void; onUnfollow: () => void }) {
  const [, navigate] = useLocation();
  return (
    <>
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        className="fixed inset-0 z-40 bg-black/50 backdrop-blur-sm"
        onClick={onClose}
      />
      <motion.div
        initial={{ y: "100%" }}
        animate={{ y: 0 }}
        exit={{ y: "100%" }}
        transition={{ type: "spring", stiffness: 380, damping: 38 }}
        className="fixed bottom-0 left-0 right-0 z-50 bg-background rounded-t-2xl border-t border-border shadow-2xl max-w-lg mx-auto"
      >
        <div className="flex justify-center pt-3 pb-1">
          <div className="w-10 h-1 rounded-full bg-border" />
        </div>

        <div className="px-5 pt-2 pb-8">
          {/* Close */}
          <div className="flex justify-end mb-3">
            <button onClick={onClose} className="w-7 h-7 rounded-full bg-secondary flex items-center justify-center" data-testid="button-close-member-sheet">
              <X className="w-3.5 h-3.5" />
            </button>
          </div>

          {/* Profile header */}
          <div className="flex items-start gap-4 mb-5">
            <Avatar className="w-16 h-16 flex-shrink-0">
              <AvatarImage src={member.avatar} />
              <AvatarFallback>{member.name[0]}</AvatarFallback>
            </Avatar>
            <div className="flex-1 min-w-0">
              <div className="flex items-center gap-1.5 flex-wrap">
                <span className="font-heading font-bold text-lg leading-tight">{member.name}</span>
                {member.isVerified && <CheckCircle2 className="w-4 h-4 text-blue-500 flex-shrink-0" />}
              </div>
              <p className="text-sm text-muted-foreground">{member.handle}</p>
              <span className={`inline-block mt-1.5 text-xs font-semibold px-2 py-0.5 rounded-full ${specialtyColor(member.specialty)}`}>
                {member.specialty}
              </span>
            </div>
          </div>

          <p className="text-sm text-muted-foreground mb-5 leading-relaxed">{member.bio}</p>

          {/* Stats row */}
          <div className="flex gap-4 mb-5 bg-secondary/40 rounded-xl p-3 border border-border">
            <div className="flex-1 text-center">
              <div className="font-heading font-bold text-lg">{member.followersCount}</div>
              <div className="text-xs text-muted-foreground">Followers</div>
            </div>
            <div className="w-px bg-border" />
            <div className="flex-1 text-center">
              <div className="font-heading font-bold text-lg">{member.kitsCount}</div>
              <div className="text-xs text-muted-foreground">Kits</div>
            </div>
          </div>

          {/* Actions */}
          <div className="flex gap-2">
            <Button
              className="flex-1 font-bold"
              data-testid={`button-view-profile-${member.id}`}
              onClick={() => { onClose(); navigate(`/profile/${member.handle.replace('@', '')}`); }}
            >
              <ExternalLink className="w-4 h-4 mr-2" /> View Profile
            </Button>
            <Button
              variant="outline"
              className="flex-1 text-red-500 border-red-200 hover:bg-red-50 hover:border-red-400 font-semibold"
              onClick={() => { onUnfollow(); onClose(); }}
              data-testid={`button-unfollow-${member.id}`}
            >
              Unfollow
            </Button>
          </div>
        </div>
      </motion.div>
    </>
  );
}

// ─── Edit Profile Modal ───────────────────────────────────────────────────────
const PROFILE_STORAGE_KEY = "goatlist_profile_edits";

function loadProfileEdits() {
  try {
    const raw = localStorage.getItem(PROFILE_STORAGE_KEY);
    return raw ? JSON.parse(raw) : null;
  } catch { return null; }
}

function EditProfileModal({
  initial,
  onSave,
  onClose,
}: {
  initial: { name: string; bio: string; location: string; website: string; linktree: string; avatar: string; cover: string };
  onSave: (data: typeof initial) => void;
  onClose: () => void;
}) {
  const [form, setForm] = useState({ ...initial });
  const [saving, setSaving] = useState(false);
  const avatarInputRef = useRef<HTMLInputElement>(null);
  const coverInputRef = useRef<HTMLInputElement>(null);

  function handleImageFile(field: "avatar" | "cover", file: File | undefined) {
    if (!file) return;
    const url = URL.createObjectURL(file);
    setForm(f => ({ ...f, [field]: url }));
  }

  async function handleSave() {
    setSaving(true);
    await new Promise(r => setTimeout(r, 500));
    onSave(form);
    setSaving(false);
  }

  return (
    <>
      <motion.div
        initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
        className="fixed inset-0 z-40 bg-black/60 backdrop-blur-sm"
        onClick={onClose}
      />
      <motion.div
        initial={{ y: "100%" }} animate={{ y: 0 }} exit={{ y: "100%" }}
        transition={{ type: "spring", stiffness: 340, damping: 36 }}
        className="fixed bottom-0 left-0 right-0 z-50 bg-background rounded-t-3xl border-t border-border shadow-2xl max-w-lg mx-auto max-h-[95vh] flex flex-col overflow-hidden"
      >
        {/* Handle */}
        <div className="flex justify-center pt-3 pb-1 flex-shrink-0">
          <div className="w-10 h-1 rounded-full bg-border" />
        </div>

        {/* Header */}
        <div className="flex items-center justify-between px-5 py-3 flex-shrink-0 border-b border-border">
          <button onClick={onClose} className="text-sm text-muted-foreground hover:text-foreground transition-colors" data-testid="button-cancel-edit">Cancel</button>
          <h2 className="font-heading font-bold text-base">Edit Profile</h2>
          <Button size="sm" className="rounded-full px-4 text-sm" onClick={handleSave} disabled={saving} data-testid="button-save-profile">
            {saving ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : "Save"}
          </Button>
        </div>

        <div className="overflow-y-auto flex-1">
          {/* Cover + Avatar photo area */}
          <div className="relative mb-16 flex-shrink-0">
            {/* Cover */}
            <div className="h-36 w-full relative overflow-hidden bg-secondary">
              <img src={form.cover} alt="Cover" className="w-full h-full object-cover" />
              <div className="absolute inset-0 bg-black/30" />
              <button
                onClick={() => coverInputRef.current?.click()}
                className="absolute inset-0 flex flex-col items-center justify-center gap-1 text-white hover:bg-black/10 transition-colors"
                data-testid="button-upload-cover"
              >
                <div className="w-10 h-10 rounded-full bg-black/40 flex items-center justify-center">
                  <ImagePlus className="w-5 h-5" />
                </div>
                <span className="text-xs font-medium">Change cover</span>
              </button>
              <input
                ref={coverInputRef}
                type="file"
                accept="image/*"
                className="hidden"
                onChange={e => handleImageFile("cover", e.target.files?.[0])}
                data-testid="input-cover-upload"
              />
            </div>

            {/* Avatar overlapping cover */}
            <div className="absolute -bottom-12 left-5">
              <div className="relative w-24 h-24 rounded-full border-4 border-background overflow-hidden bg-secondary shadow-lg">
                <img src={form.avatar} alt="Avatar" className="w-full h-full object-cover" />
                <button
                  onClick={() => avatarInputRef.current?.click()}
                  className="absolute inset-0 flex items-center justify-center bg-black/40 hover:bg-black/50 transition-colors"
                  data-testid="button-upload-avatar"
                >
                  <Camera className="w-5 h-5 text-white" />
                </button>
                <input
                  ref={avatarInputRef}
                  type="file"
                  accept="image/*"
                  className="hidden"
                  onChange={e => handleImageFile("avatar", e.target.files?.[0])}
                  data-testid="input-avatar-upload"
                />
              </div>
            </div>
          </div>

          {/* Text fields */}
          <div className="px-5 pb-8 space-y-5">
            {/* Name */}
            <div>
              <label className="block text-xs font-semibold text-muted-foreground uppercase tracking-wider mb-1.5">Name</label>
              <input
                type="text"
                value={form.name}
                maxLength={50}
                onChange={e => setForm(f => ({ ...f, name: e.target.value }))}
                className="w-full bg-secondary/60 border border-border rounded-xl px-3 py-2.5 text-sm outline-none focus:ring-2 focus:ring-primary/40 transition-shadow"
                placeholder="Your display name"
                data-testid="input-edit-name"
              />
            </div>

            {/* Bio */}
            <div>
              <label className="block text-xs font-semibold text-muted-foreground uppercase tracking-wider mb-1.5">Bio</label>
              <textarea
                value={form.bio}
                maxLength={160}
                rows={3}
                onChange={e => setForm(f => ({ ...f, bio: e.target.value }))}
                className="w-full bg-secondary/60 border border-border rounded-xl px-3 py-2.5 text-sm outline-none focus:ring-2 focus:ring-primary/40 resize-none transition-shadow"
                placeholder="Tell the community about yourself..."
                data-testid="input-edit-bio"
              />
              <div className="text-right text-[11px] text-muted-foreground mt-1">{form.bio.length}/160</div>
            </div>

            {/* Location */}
            <div>
              <label className="block text-xs font-semibold text-muted-foreground uppercase tracking-wider mb-1.5">Location</label>
              <div className="relative">
                <MapPin className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
                <input
                  type="text"
                  value={form.location}
                  maxLength={60}
                  onChange={e => setForm(f => ({ ...f, location: e.target.value }))}
                  className="w-full bg-secondary/60 border border-border rounded-xl pl-9 pr-3 py-2.5 text-sm outline-none focus:ring-2 focus:ring-primary/40 transition-shadow"
                  placeholder="City, Country"
                  data-testid="input-edit-location"
                />
              </div>
            </div>

            {/* Website */}
            <div>
              <label className="block text-xs font-semibold text-muted-foreground uppercase tracking-wider mb-1.5">Website</label>
              <div className="relative">
                <LinkIcon className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
                <input
                  type="url"
                  value={form.website}
                  maxLength={100}
                  onChange={e => setForm(f => ({ ...f, website: e.target.value }))}
                  className="w-full bg-secondary/60 border border-border rounded-xl pl-9 pr-3 py-2.5 text-sm outline-none focus:ring-2 focus:ring-primary/40 transition-shadow"
                  placeholder="https://yoursite.com"
                  data-testid="input-edit-website"
                />
              </div>
            </div>

            {/* Linktree */}
            <div>
              <label className="block text-xs font-semibold text-muted-foreground uppercase tracking-wider mb-1.5">
                Linktree
              </label>
              <div className="relative">
                {/* Linktree leaf icon */}
                <svg className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 flex-shrink-0" viewBox="0 0 24 24" fill="none">
                  <path d="M13.11 4.36L16.9 0.57a.75.75 0 011.06 1.06l-3.79 3.79 4.95.7a.75.75 0 01-.21 1.48l-4.95-.7.7 4.95a.75.75 0 01-1.48.21l-.7-4.95-3.79 3.79a.75.75 0 01-1.06-1.06l3.79-3.79-4.95-.7a.75.75 0 01.21-1.48l4.95.7-.7-4.95a.75.75 0 011.48-.21l.7 4.95z" fill="#39E09B"/>
                  <path d="M11.25 13.5v9a.75.75 0 001.5 0v-9h-1.5z" fill="#39E09B"/>
                </svg>
                <input
                  type="url"
                  value={form.linktree}
                  maxLength={120}
                  onChange={e => setForm(f => ({ ...f, linktree: e.target.value }))}
                  className="w-full bg-secondary/60 border border-border rounded-xl pl-9 pr-3 py-2.5 text-sm outline-none focus:ring-2 focus:ring-[#39E09B]/40 transition-shadow"
                  placeholder="https://linktr.ee/yourname"
                  data-testid="input-edit-linktree"
                />
              </div>
              <p className="text-[11px] text-muted-foreground mt-1.5 flex items-center gap-1">
                Paste your Linktree URL to show all your links on your profile.
              </p>
            </div>
          </div>
        </div>
      </motion.div>
    </>
  );
}

// ─── Goatlist+ Modal ─────────────────────────────────────────────────────────
const PLUS_BENEFITS = [
  { icon: Star,             label: "Exclusive Creator Picks",    desc: "Access curated recs from top verified creators" },
  { icon: Video,            label: "Live Events & IRL Meetups",  desc: "Monthly livestreams and creator pop-up events" },
  { icon: Zap,              label: "Kit Drop Priority Access",   desc: "First in line for limited custom Kit drops" },
  { icon: MessageSquareDot, label: "Priority Chats & AMAs",      desc: "Jump the queue in AI influencer & creator AMAs" },
  { icon: CalendarDays,     label: "Members-Only Calendar",      desc: "Exclusive schedule of upcoming Goatlist events" },
];

function GoatlistPlusModal({ onClose, onSubscribe, isMember }: { onClose: () => void; onSubscribe: () => void; isMember: boolean }) {
  return (
    <>
      <motion.div
        initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
        className="fixed inset-0 z-40 bg-black/60 backdrop-blur-sm"
        onClick={onClose}
      />
      <motion.div
        initial={{ y: "100%" }} animate={{ y: 0 }} exit={{ y: "100%" }}
        transition={{ type: "spring", stiffness: 340, damping: 36 }}
        className="fixed bottom-0 left-0 right-0 z-50 bg-background rounded-t-3xl border-t border-border shadow-2xl max-w-lg mx-auto max-h-[92vh] flex flex-col overflow-hidden"
      >
        {/* Drag handle */}
        <div className="flex justify-center pt-3 pb-1 flex-shrink-0">
          <div className="w-10 h-1 rounded-full bg-border" />
        </div>

        {/* Hero gradient header */}
        <div className="relative flex-shrink-0 mx-4 mt-2 mb-5 rounded-2xl overflow-hidden bg-gradient-to-br from-amber-500 via-orange-500 to-yellow-400 p-6 text-white shadow-lg">
          <div className="absolute inset-0 opacity-20" style={{ backgroundImage: "radial-gradient(circle at 80% 20%, white 0%, transparent 50%)" }} />
          <button onClick={onClose} className="absolute top-3 right-3 w-7 h-7 rounded-full bg-black/20 flex items-center justify-center hover:bg-black/30 transition-colors" data-testid="button-close-plus-modal">
            <X className="w-3.5 h-3.5" />
          </button>
          <div className="flex items-center gap-2 mb-3">
            <div className="w-9 h-9 rounded-xl bg-white/20 flex items-center justify-center flex-shrink-0">
              <Star className="w-5 h-5 text-white fill-white" />
            </div>
            <div>
              <div className="font-heading font-black text-xl leading-tight tracking-tight">Goatlist+</div>
              <div className="text-white/80 text-xs">Premium membership</div>
            </div>
          </div>
          {isMember ? (
            <div className="flex items-center gap-2 bg-white/20 rounded-xl px-3 py-2 w-fit">
              <BadgeCheck className="w-4 h-4 text-white" />
              <span className="font-bold text-sm">Active Member</span>
            </div>
          ) : (
            <div>
              <div className="font-heading font-black text-4xl leading-none mb-1">$9.99<span className="text-xl font-semibold text-white/80">/year</span></div>
              <div className="text-white/70 text-xs">Less than $1 a month · Cancel anytime</div>
            </div>
          )}
        </div>

        {/* Benefits list */}
        <div className="overflow-y-auto flex-1 px-4">
          <p className="text-xs font-semibold text-muted-foreground uppercase tracking-wider mb-3">What you unlock</p>
          <div className="space-y-3 mb-6">
            {PLUS_BENEFITS.map(({ icon: Icon, label, desc }) => (
              <div key={label} className="flex items-start gap-3">
                <div className="w-9 h-9 rounded-xl bg-amber-500/10 flex items-center justify-center flex-shrink-0 mt-0.5">
                  <Icon className="w-4.5 h-4.5 text-amber-500" />
                </div>
                <div>
                  <div className="font-semibold text-sm">{label}</div>
                  <div className="text-xs text-muted-foreground">{desc}</div>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* CTA */}
        <div className="flex-shrink-0 px-4 pb-8 pt-3 border-t border-border bg-background">
          {isMember ? (
            <div className="text-center">
              <p className="text-sm text-muted-foreground mb-3">Your Goatlist+ membership is <span className="text-green-500 font-semibold">active</span> · Renews Jan 2027</p>
              <Button variant="outline" className="w-full rounded-xl" onClick={onClose} data-testid="button-manage-plus">Manage Membership</Button>
            </div>
          ) : (
            <>
              <Button
                className="w-full rounded-xl font-bold text-base py-6 bg-gradient-to-r from-amber-500 to-orange-500 hover:from-amber-400 hover:to-orange-400 text-white border-0 shadow-md shadow-amber-500/30"
                onClick={onSubscribe}
                data-testid="button-subscribe-plus"
              >
                <Star className="w-4 h-4 mr-2 fill-white" /> Unlock Goatlist+ — $9.99/yr
              </Button>
              <p className="text-center text-xs text-muted-foreground mt-2">Secure payment · Cancel anytime</p>
            </>
          )}
        </div>
      </motion.div>
    </>
  );
}

// ─── Follow List Sheet ────────────────────────────────────────────────────────
function FollowListSheet({
  type,
  isOwn,
  isPrivate,
  onTogglePrivacy,
  onClose,
}: {
  type: "followers" | "following";
  isOwn: boolean;
  isPrivate: boolean;
  onTogglePrivacy?: () => void;
  onClose: () => void;
}) {
  const [search, setSearch] = useState("");
  const list = type === "following" ? mockFollowing : mockFollowers;
  const filtered = list.filter(m =>
    m.name.toLowerCase().includes(search.toLowerCase()) ||
    m.handle.toLowerCase().includes(search.toLowerCase())
  );
  const count = type === "following" ? "847" : "12.5k";
  const title = type === "following" ? "Following" : "Followers";

  return (
    <>
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        className="fixed inset-0 z-40 bg-black/50 backdrop-blur-sm"
        onClick={onClose}
      />
      <motion.div
        initial={{ y: "100%" }}
        animate={{ y: 0 }}
        exit={{ y: "100%" }}
        transition={{ type: "spring", stiffness: 380, damping: 38 }}
        className="fixed bottom-0 left-0 right-0 z-50 bg-background rounded-t-2xl border-t border-border shadow-2xl max-w-lg mx-auto max-h-[80vh] flex flex-col"
      >
        <div className="flex justify-center pt-3 pb-1 flex-shrink-0">
          <div className="w-10 h-1 rounded-full bg-border" />
        </div>

        <div className="px-5 pt-2 pb-3 flex-shrink-0 border-b border-border">
          <div className="flex items-center justify-between mb-3">
            <div className="flex items-center gap-2">
              <h2 className="font-heading font-bold text-lg">{count} {title}</h2>
              {isOwn && onTogglePrivacy && (
                <button
                  onClick={onTogglePrivacy}
                  className={`flex items-center gap-1 text-[11px] px-2 py-0.5 rounded-full border transition-colors ${
                    isPrivate
                      ? "border-amber-400/50 text-amber-500 bg-amber-500/10 hover:bg-amber-500/20"
                      : "border-border text-muted-foreground hover:bg-accent"
                  }`}
                  data-testid={`toggle-privacy-${type}`}
                >
                  {isPrivate ? <><Lock className="w-3 h-3 mr-0.5" /> Private</> : <><Globe className="w-3 h-3 mr-0.5" /> Public</>}
                </button>
              )}
            </div>
            <button
              onClick={onClose}
              className="w-7 h-7 rounded-full bg-secondary flex items-center justify-center"
              data-testid="button-close-follow-sheet"
            >
              <X className="w-3.5 h-3.5" />
            </button>
          </div>
          <input
            type="text"
            placeholder={`Search ${title.toLowerCase()}...`}
            value={search}
            onChange={e => setSearch(e.target.value)}
            className="w-full bg-secondary/60 border border-border rounded-xl px-3 py-2 text-sm outline-none focus:ring-2 focus:ring-primary/40"
            data-testid={`input-search-${type}`}
          />
        </div>

        <div className="overflow-y-auto flex-1 py-2">
          {isPrivate && !isOwn ? (
            <div className="text-center py-16 text-muted-foreground">
              <Lock className="w-10 h-10 mx-auto mb-3 opacity-30" />
              <p className="font-semibold">This list is private</p>
              <p className="text-sm mt-1">Only the account owner can see it.</p>
            </div>
          ) : filtered.length === 0 ? (
            <div className="text-center py-16 text-muted-foreground text-sm">No results for "{search}"</div>
          ) : (
            filtered.map(member => (
              <div
                key={member.id}
                className="flex items-center gap-3 px-5 py-3 hover:bg-accent/40 transition-colors"
                data-testid={`row-follow-${member.id}`}
              >
                <Avatar className="w-10 h-10 flex-shrink-0">
                  <AvatarImage src={member.avatar} />
                  <AvatarFallback>{member.name[0]}</AvatarFallback>
                </Avatar>
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-1">
                    <span className="font-semibold text-sm truncate">{member.name}</span>
                    {member.isVerified && <CheckCircle2 className="w-3.5 h-3.5 text-blue-500 flex-shrink-0" />}
                  </div>
                  <div className="text-xs text-muted-foreground truncate">{member.handle}</div>
                </div>
                <Badge variant="outline" className="text-[10px] shrink-0 hidden sm:flex">{member.specialty}</Badge>
              </div>
            ))
          )}
        </div>
      </motion.div>
    </>
  );
}

// ─── Tribe Category Selector ────────────────────────────────────────────────
function CategorySelector({ value, onChange, onClose }: { value: string; onChange: (v: string) => void; onClose: () => void }) {
  return (
    <>
      <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="fixed inset-0 z-40 bg-black/50 backdrop-blur-sm" onClick={onClose} />
      <motion.div
        initial={{ y: "100%" }} animate={{ y: 0 }} exit={{ y: "100%" }}
        transition={{ type: "spring", stiffness: 380, damping: 38 }}
        className="fixed bottom-0 left-0 right-0 z-50 bg-background rounded-t-2xl border-t border-border shadow-2xl max-w-lg mx-auto max-h-[70vh] flex flex-col"
      >
        <div className="flex justify-center pt-3 pb-1 flex-shrink-0"><div className="w-10 h-1 rounded-full bg-border" /></div>
        <div className="px-5 pt-1 pb-3 flex-shrink-0 flex items-center justify-between">
          <h3 className="font-heading font-bold text-base">Tribe Category</h3>
          <button onClick={onClose} className="w-7 h-7 rounded-full bg-secondary flex items-center justify-center"><X className="w-3.5 h-3.5" /></button>
        </div>
        <div className="overflow-y-auto px-5 pb-8 space-y-1">
          {TRIBE_CATEGORIES.map(cat => (
            <button
              key={cat}
              onClick={() => { onChange(cat); onClose(); }}
              className={`w-full flex items-center justify-between px-4 py-3 rounded-xl text-sm font-medium transition-all ${value === cat ? "bg-primary text-primary-foreground" : "hover:bg-secondary"}`}
              data-testid={`tribe-category-${cat.replace(/\s+/g, "-").toLowerCase()}`}
            >
              {cat}
              {value === cat && <Check className="w-4 h-4" />}
            </button>
          ))}
        </div>
      </motion.div>
    </>
  );
}

// ─── Tribes Tab ─────────────────────────────────────────────────────────────
function TribesTab() {
  const { members, unfollow } = useTribeMembers();
  const [tribeCategory, setTribeCategory] = useState(currentUserTribe.category);
  const [selectedMember, setSelectedMember] = useState<TribeMember | null>(null);
  const [showDunbar, setShowDunbar] = useState(false);
  const [showCategoryPicker, setShowCategoryPicker] = useState(false);

  const count = members.length;
  const atLimit = count >= DUNBAR_LIMIT;
  const nearLimit = count >= DUNBAR_LIMIT * 0.85 && count < DUNBAR_LIMIT;

  const progressPct = Math.min((count / DUNBAR_LIMIT) * 100, 100);
  const progressColor = atLimit ? "bg-red-500" : nearLimit ? "bg-amber-500" : "bg-emerald-500";

  function handleUnfollow(id: string) {
    unfollow(id);
  }

  return (
    <div className="max-w-2xl mx-auto space-y-5">

      {/* Tribe Identity Card */}
      <Card className="border-border shadow-sm overflow-hidden">
        <div className="h-1.5 w-full bg-secondary">
          <motion.div
            initial={{ width: 0 }}
            animate={{ width: `${progressPct}%` }}
            transition={{ duration: 0.8, ease: "easeOut" }}
            className={`h-full rounded-full transition-colors ${progressColor}`}
          />
        </div>
        <CardContent className="pt-4 pb-4">
          <div className="flex items-center justify-between gap-3 flex-wrap">
            <div>
              <p className="text-xs text-muted-foreground uppercase tracking-wide font-semibold mb-1">Your Tribe</p>
              <button
                onClick={() => setShowCategoryPicker(true)}
                className="flex items-center gap-1.5 group"
                data-testid="button-edit-tribe-category"
              >
                <span className={`font-heading font-bold text-xl ${specialtyColor(tribeCategory).split(" ")[1]}`}>{tribeCategory}</span>
                <Pencil className="w-3.5 h-3.5 text-muted-foreground group-hover:text-foreground transition-colors" />
              </button>
            </div>

            {/* Member count + Dunbar */}
            <div className="text-right">
              <div className="flex items-center gap-1.5 justify-end">
                <span className={`font-heading font-bold text-2xl ${atLimit ? "text-red-500" : nearLimit ? "text-amber-500" : "text-foreground"}`}>
                  {count}
                </span>
                <span className="text-muted-foreground text-sm font-medium">/ </span>
                <button
                  onClick={() => setShowDunbar(true)}
                  className="text-muted-foreground text-sm underline decoration-dotted hover:text-foreground transition-colors font-medium"
                  data-testid="button-dunbar-info"
                >
                  150
                </button>
                <Info className="w-3.5 h-3.5 text-muted-foreground cursor-pointer hover:text-foreground transition-colors" onClick={() => setShowDunbar(true)} />
              </div>
              <p className="text-xs text-muted-foreground">
                {atLimit ? "Tribe is at capacity" : nearLimit ? `${DUNBAR_LIMIT - count} spots left` : "members"}
              </p>
            </div>
          </div>

          {atLimit && (
            <motion.div
              initial={{ opacity: 0, height: 0 }}
              animate={{ opacity: 1, height: "auto" }}
              className="mt-3 flex items-start gap-2 bg-red-500/10 border border-red-200 rounded-xl px-3 py-2.5 text-xs text-red-600"
            >
              <Info className="w-3.5 h-3.5 flex-shrink-0 mt-0.5" />
              Your Tribe has reached the recommended Dunbar limit of 150. Consider unfollowing some members to keep your feed meaningful.
            </motion.div>
          )}
        </CardContent>
      </Card>

      {/* Member List */}
      <div>
        <div className="flex items-center justify-between mb-3 px-1">
          <h3 className="font-heading font-semibold text-base">Following</h3>
          <span className="text-xs text-muted-foreground">{count} {count === 1 ? "person" : "people"}</span>
        </div>

        <div className="space-y-1">
          <AnimatePresence>
            {members.map((member, i) => (
              <motion.div
                key={member.id}
                initial={{ opacity: 0, x: -10 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: 20, height: 0, marginBottom: 0 }}
                transition={{ delay: i * 0.02, duration: 0.18 }}
              >
                <button
                  onClick={() => setSelectedMember(member)}
                  className="w-full flex items-center gap-3 px-4 py-3 rounded-xl hover:bg-secondary/60 active:bg-secondary transition-colors text-left group"
                  data-testid={`tribe-member-${member.id}`}
                >
                  <Avatar className="w-11 h-11 flex-shrink-0">
                    <AvatarImage src={member.avatar} />
                    <AvatarFallback>{member.name[0]}</AvatarFallback>
                  </Avatar>

                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-1.5">
                      <span className="font-semibold text-sm truncate">{member.name}</span>
                      {member.isVerified && <CheckCircle2 className="w-3.5 h-3.5 text-blue-500 flex-shrink-0" />}
                    </div>
                    <div className="flex items-center gap-2 mt-0.5">
                      <span className="text-xs text-muted-foreground">{member.handle}</span>
                      <span className={`text-[10px] font-semibold px-1.5 py-0.5 rounded-full ${specialtyColor(member.specialty)}`}>
                        {member.specialty}
                      </span>
                    </div>
                  </div>

                  <div className="flex items-center gap-2 flex-shrink-0">
                    <div className="text-right hidden sm:block">
                      <p className="text-xs font-semibold">{member.followersCount}</p>
                      <p className="text-[10px] text-muted-foreground">followers</p>
                    </div>
                    <ChevronRight className="w-4 h-4 text-muted-foreground group-hover:text-foreground transition-colors" />
                  </div>
                </button>
              </motion.div>
            ))}
          </AnimatePresence>

          {members.length === 0 && (
            <div className="text-center py-16 text-muted-foreground">
              <Users className="w-12 h-12 mx-auto mb-3 opacity-30" />
              <p className="font-semibold">Your Tribe is empty</p>
              <p className="text-sm mt-1">Start following creators to build your community</p>
            </div>
          )}
        </div>
      </div>

      {/* Member Sheet */}
      <AnimatePresence>
        {selectedMember && (
          <MemberSheet
            member={selectedMember}
            onClose={() => setSelectedMember(null)}
            onUnfollow={() => handleUnfollow(selectedMember.id)}
          />
        )}
      </AnimatePresence>

      {/* Dunbar Popup */}
      {showDunbar && <DunbarPopup onClose={() => setShowDunbar(false)} />}

      {/* Category Picker */}
      <AnimatePresence>
        {showCategoryPicker && (
          <CategorySelector
            value={tribeCategory}
            onChange={setTribeCategory}
            onClose={() => setShowCategoryPicker(false)}
          />
        )}
      </AnimatePresence>
    </div>
  );
}

// ─── Live tribe count badge ──────────────────────────────────────────────────
function TribeCountBadge() {
  const { members } = useTribeMembers();
  return (
    <span className="text-xs font-normal bg-secondary text-muted-foreground px-1.5 py-0.5 rounded-full">
      {members.length}
    </span>
  );
}

// ─── Public Profile View ─────────────────────────────────────────────────────
function PublicProfile({ handle }: { handle: string }) {
  const [, navigate] = useLocation();
  const { isFollowing, requestFollow, unfollow } = useTribeMembers();
  const [activeTab, setActiveTab] = useState<"posts" | "kits">("posts");
  const [followListOpen, setFollowListOpen] = useState<"followers" | "following" | null>(null);

  const clean = handle.replace("@", "").toLowerCase();

  // Find user across all data sources
  const tribeUser = tribeMembersMock.find(m => m.handle.replace("@", "").toLowerCase() === clean);
  const creatorUser = [...creators].find(c => c.handle.replace("@", "").toLowerCase() === clean);
  const isSelf = clean === (currentUser.handle.replace("@", "").toLowerCase());

  // Synthesise a profile object
  const profile = tribeUser
    ? { name: tribeUser.name, handle: tribeUser.handle, avatar: tribeUser.avatar, bio: tribeUser.bio, followers: tribeUser.followersCount, kitsCount: tribeUser.kitsCount, specialty: tribeUser.specialty, isVerified: tribeUser.isVerified ?? false, id: tribeUser.id }
    : creatorUser
    ? { name: creatorUser.name, handle: creatorUser.handle, avatar: creatorUser.avatar, bio: "Creator on Goatlist.", followers: "—", kitsCount: 0, specialty: "Creator", isVerified: false, id: creatorUser.id }
    : null;

  // Posts authored by this user
  const userPosts = feedItems.filter(f => {
    const fHandle = (f.author?.handle || "").replace("@", "").toLowerCase();
    return fHandle === clean;
  });

  // Kits created by this user
  const userKits = kits.filter(k => {
    const kHandle = (k.creator?.handle || "").replace("@", "").toLowerCase();
    return kHandle === clean;
  });

  const following = tribeUser ? isFollowing(tribeUser.id) : false;

  function handleFollow() {
    if (!tribeUser) return;
    if (following) {
      unfollow(tribeUser.id);
    } else {
      requestFollow({ id: tribeUser.id, name: tribeUser.name, handle: tribeUser.handle, avatar: tribeUser.avatar, specialty: tribeUser.specialty, bio: tribeUser.bio, kitsCount: tribeUser.kitsCount, followersCount: tribeUser.followersCount });
    }
  }

  if (!profile) {
    return (
      <div className="min-h-screen bg-background font-sans text-foreground">
        <Navbar />
        <div className="container mx-auto px-4 py-24 text-center">
          <div className="w-20 h-20 rounded-full bg-secondary flex items-center justify-center mx-auto mb-4">
            <Users className="w-8 h-8 text-muted-foreground" />
          </div>
          <h2 className="font-heading font-bold text-2xl mb-2">Profile not found</h2>
          <p className="text-muted-foreground mb-6">@{handle} doesn't exist yet on Goatlist.</p>
          <Button onClick={() => navigate(-1 as any)}>
            <ArrowLeft className="w-4 h-4 mr-2" /> Go back
          </Button>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-background font-sans text-foreground">
      <Navbar />

      {/* Cover */}
      <div className="h-40 md:h-52 w-full relative overflow-hidden">
        <img src={profileCover} alt="Cover" className="w-full h-full object-cover" />
        <div className="absolute inset-0 bg-gradient-to-b from-transparent to-background/80" />
        <button
          onClick={() => navigate(-1 as any)}
          className="absolute top-4 left-4 bg-black/40 backdrop-blur hover:bg-black/60 text-white rounded-full p-2 transition-colors"
          data-testid="button-back-public-profile"
        >
          <ArrowLeft className="w-4 h-4" />
        </button>
      </div>

      <main className="container mx-auto px-4 relative -mt-16 mb-24 max-w-2xl">
        {/* Header */}
        <div className="flex items-end gap-4 mb-6">
          <div className="h-28 w-28 rounded-full border-4 border-background overflow-hidden bg-secondary flex-shrink-0">
            <Avatar className="h-full w-full">
              <AvatarImage src={profile.avatar} />
              <AvatarFallback>{profile.name[0]}</AvatarFallback>
            </Avatar>
          </div>

          <div className="flex-1 pb-1 min-w-0">
            <div className="flex items-center gap-1.5 flex-wrap">
              <h1 className="font-heading font-bold text-2xl leading-tight">{profile.name}</h1>
              {profile.isVerified && <CheckCircle2 className="w-5 h-5 text-blue-500 flex-shrink-0" />}
            </div>
            <p className="text-muted-foreground text-sm">{profile.handle.startsWith("@") ? profile.handle : `@${profile.handle}`}</p>
            {profile.specialty && (
              <span className={`inline-block mt-1 text-xs font-semibold px-2 py-0.5 rounded-full ${specialtyColor(profile.specialty)}`}>
                {profile.specialty}
              </span>
            )}
          </div>

          {!isSelf && (
            <div className="flex-shrink-0 pb-1">
              <button
                onClick={handleFollow}
                data-testid={`button-follow-public-${profile.id}`}
                className={`flex items-center gap-1.5 text-sm font-bold px-4 py-2 rounded-full border-2 transition-all ${
                  following
                    ? "border-primary/30 text-primary bg-primary/5"
                    : "border-primary bg-primary text-primary-foreground hover:bg-primary/90"
                }`}
              >
                {following ? <><UserCheck className="w-4 h-4" /> Following</> : <><UserPlus className="w-4 h-4" /> Follow</>}
              </button>
            </div>
          )}
        </div>

        {/* Bio */}
        {profile.bio && (
          <p className="text-sm text-muted-foreground mb-5 leading-relaxed">{profile.bio}</p>
        )}

        {/* Stats */}
        <div className="flex gap-4 bg-card border border-border p-4 rounded-xl shadow-sm mb-6">
          <button
            onClick={() => setFollowListOpen("followers")}
            className="text-center flex-1 hover:opacity-75 transition-opacity"
            data-testid="btn-public-followers"
          >
            <div className="font-heading font-bold text-xl">{profile.followers}</div>
            <div className="text-xs text-muted-foreground uppercase tracking-wider">Followers</div>
          </button>
          <div className="w-px bg-border" />
          <button
            onClick={() => setFollowListOpen("following")}
            className="text-center flex-1 hover:opacity-75 transition-opacity"
            data-testid="btn-public-following"
          >
            <div className="font-heading font-bold text-xl">847</div>
            <div className="text-xs text-muted-foreground uppercase tracking-wider">Following</div>
          </button>
          <div className="w-px bg-border" />
          <div className="text-center flex-1">
            <div className="font-heading font-bold text-xl">{profile.kitsCount || userKits.length}</div>
            <div className="text-xs text-muted-foreground uppercase tracking-wider">Kits</div>
          </div>
          <div className="w-px bg-border" />
          <div className="text-center flex-1">
            <div className="font-heading font-bold text-xl">{userPosts.length || "—"}</div>
            <div className="text-xs text-muted-foreground uppercase tracking-wider">Posts</div>
          </div>
        </div>

        {/* Tabs */}
        <div className="flex border-b border-border mb-6">
          <button
            onClick={() => setActiveTab("posts")}
            className={`flex items-center gap-2 px-5 py-3 font-heading font-bold text-sm border-b-2 transition-colors ${activeTab === "posts" ? "border-primary text-primary" : "border-transparent text-muted-foreground hover:text-foreground"}`}
            data-testid="tab-public-posts"
          >
            <FileText className="w-4 h-4" /> Posts & Ranks
          </button>
          <button
            onClick={() => setActiveTab("kits")}
            className={`flex items-center gap-2 px-5 py-3 font-heading font-bold text-sm border-b-2 transition-colors ${activeTab === "kits" ? "border-primary text-primary" : "border-transparent text-muted-foreground hover:text-foreground"}`}
            data-testid="tab-public-kits"
          >
            <Grid3X3 className="w-4 h-4" /> Kits
          </button>
        </div>

        {/* Posts tab */}
        {activeTab === "posts" && (
          <div>
            {userPosts.length > 0 ? (
              userPosts.map(item => <FeedCard key={item.id} item={item} />)
            ) : (
              <div className="text-center py-16 text-muted-foreground">
                <FileText className="w-10 h-10 mx-auto mb-3 opacity-30" />
                <p className="font-semibold">No posts yet</p>
                <p className="text-sm mt-1">{profile.name} hasn't shared anything here yet.</p>
              </div>
            )}
          </div>
        )}

        {/* Kits tab */}
        {activeTab === "kits" && (
          <div>
            {userKits.length > 0 ? (
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
                {userKits.map(kit => <KitCard key={kit.id} kit={kit} />)}
              </div>
            ) : (
              <div className="text-center py-16 text-muted-foreground">
                <Package className="w-10 h-10 mx-auto mb-3 opacity-30" />
                <p className="font-semibold">No kits yet</p>
                <p className="text-sm mt-1">{profile.name} hasn't created any kits yet.</p>
              </div>
            )}
          </div>
        )}

        <AnimatePresence>
          {followListOpen && (
            <FollowListSheet
              type={followListOpen}
              isOwn={false}
              isPrivate={false}
              onClose={() => setFollowListOpen(null)}
            />
          )}
        </AnimatePresence>
      </main>
    </div>
  );
}

// ─── Share Profile Sheet ──────────────────────────────────────────────────────
function ShareProfileSheet({ handle, name, onClose }: { handle: string; name: string; onClose: () => void }) {
  const [copied, setCopied] = useState(false);
  const profileUrl = `${window.location.origin}/profile/${handle.replace("@", "")}`;
  const shareText = `Check out ${name}'s profile on Goatlist 🐐`;

  function copyLink() {
    navigator.clipboard.writeText(profileUrl).then(() => {
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    });
  }

  function shareViaSMS() {
    window.open(`sms:?body=${encodeURIComponent(`${shareText} ${profileUrl}`)}`, "_self");
  }

  function shareViaWhatsApp() {
    window.open(`https://wa.me/?text=${encodeURIComponent(`${shareText} ${profileUrl}`)}`, "_blank");
  }

  function shareViaTwitter() {
    window.open(`https://twitter.com/intent/tweet?text=${encodeURIComponent(shareText)}&url=${encodeURIComponent(profileUrl)}`, "_blank");
  }

  async function shareNative() {
    if (navigator.share) {
      try {
        await navigator.share({ title: `${name} on Goatlist`, text: shareText, url: profileUrl });
      } catch {}
    }
  }

  const hasNativeShare = typeof navigator !== "undefined" && !!navigator.share;

  return (
    <>
      <motion.div
        key="share-backdrop"
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        transition={{ duration: 0.2 }}
        className="fixed inset-0 z-50 bg-black/50 backdrop-blur-sm"
        onClick={onClose}
      />
      <motion.div
        key="share-sheet"
        initial={{ y: "100%" }}
        animate={{ y: 0 }}
        exit={{ y: "100%" }}
        transition={{ type: "spring", damping: 28, stiffness: 300 }}
        className="fixed bottom-0 left-0 right-0 z-50 bg-background border-t border-border rounded-t-2xl shadow-2xl"
      >
        {/* Handle */}
        <div className="flex justify-center pt-3 pb-1">
          <div className="w-10 h-1 rounded-full bg-border" />
        </div>

        {/* Header */}
        <div className="flex items-center justify-between px-5 py-3">
          <h2 className="font-heading font-bold text-lg">Share Profile</h2>
          <button
            onClick={onClose}
            className="w-8 h-8 rounded-full bg-secondary flex items-center justify-center hover:bg-secondary/80 transition-colors"
            data-testid="button-close-share-sheet"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Link preview */}
        <div className="mx-5 mb-4 flex items-center gap-3 bg-secondary/60 rounded-xl px-4 py-3 border border-border">
          <Globe className="w-4 h-4 text-muted-foreground flex-shrink-0" />
          <span className="text-sm text-muted-foreground truncate flex-1">{profileUrl}</span>
          <button
            onClick={copyLink}
            className={`flex items-center gap-1.5 text-xs font-semibold px-3 py-1.5 rounded-full transition-all ${copied ? "bg-green-500 text-white" : "bg-primary text-primary-foreground hover:bg-primary/90"}`}
            data-testid="button-copy-profile-link"
          >
            {copied ? <><Check className="w-3.5 h-3.5" /> Copied!</> : <><Copy className="w-3.5 h-3.5" /> Copy</>}
          </button>
        </div>

        {/* Share options */}
        <div className="grid grid-cols-4 gap-2 px-5 pb-8">
          <ShareOption icon={<MessageCircle className="w-6 h-6" />} label="SMS" color="bg-green-500" onClick={shareViaSMS} testId="share-sms" />
          <ShareOption icon={<svg className="w-6 h-6" viewBox="0 0 24 24" fill="currentColor"><path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 01-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 01-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 012.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0012.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L.057 24l6.305-1.654a11.882 11.882 0 005.683 1.448h.005c6.554 0 11.89-5.335 11.893-11.893a11.821 11.821 0 00-3.48-8.413z"/></svg>} label="WhatsApp" color="bg-[#25D366]" onClick={shareViaWhatsApp} testId="share-whatsapp" />
          <ShareOption icon={<Twitter className="w-6 h-6" />} label="X / Twitter" color="bg-black dark:bg-white dark:text-black" onClick={shareViaTwitter} testId="share-twitter" />
          {hasNativeShare && (
            <ShareOption icon={<Send className="w-6 h-6" />} label="More" color="bg-primary" onClick={shareNative} testId="share-native" />
          )}
        </div>
      </motion.div>
    </>
  );
}

function ShareOption({ icon, label, color, onClick, testId }: { icon: React.ReactNode; label: string; color: string; onClick: () => void; testId: string }) {
  return (
    <button
      onClick={onClick}
      data-testid={`button-${testId}`}
      className="flex flex-col items-center gap-2 group"
    >
      <div className={`w-14 h-14 rounded-2xl ${color} text-white flex items-center justify-center group-hover:scale-105 transition-transform shadow-md`}>
        {icon}
      </div>
      <span className="text-xs text-muted-foreground font-medium">{label}</span>
    </button>
  );
}

// ─── Profile Page ────────────────────────────────────────────────────────────
export default function Profile() {
  const params = useParams<{ handle?: string }>();

  const { data: feed, isLoading: feedLoading } = usePersonalizedFeed(currentUser?.id);
  const [followListOpen, setFollowListOpen] = useState<"followers" | "following" | null>(null);
  const [followersPrivate, setFollowersPrivate] = useState(() => localStorage.getItem("goatlist_followers_private") === "true");
  const [followingPrivate, setFollowingPrivate] = useState(() => localStorage.getItem("goatlist_following_private") === "true");
  const [plusModalOpen, setPlusModalOpen] = useState(false);
  const [isPlusMember, setIsPlusMember] = useState(() => localStorage.getItem("goatlist_plus_member") === "true");
  const [editOpen, setEditOpen] = useState(false);
  const [shareOpen, setShareOpen] = useState(false);
  const [profileData, setProfileData] = useState(() => {
    const saved = loadProfileEdits();
    return {
      name:     saved?.name     ?? currentUser.name,
      bio:      saved?.bio      ?? "",
      location: saved?.location ?? "New York, NY",
      website:  saved?.website  ?? "goatlist.com/arivera",
      linktree: saved?.linktree ?? "",
      avatar:   saved?.avatar   ?? currentUser.avatar,
      cover:    saved?.cover    ?? (profileCover as string),
    };
  });

  if (params.handle) return <PublicProfile handle={params.handle} />;

  const userKits = kits;
  const userPosts = feedItems;

  const toggleFollowersPrivacy = () => {
    const next = !followersPrivate;
    setFollowersPrivate(next);
    localStorage.setItem("goatlist_followers_private", String(next));
  };
  const toggleFollowingPrivacy = () => {
    const next = !followingPrivate;
    setFollowingPrivate(next);
    localStorage.setItem("goatlist_following_private", String(next));
  };

  return (
    <div className="min-h-screen bg-background font-sans text-foreground">
      <Navbar />

      {/* Cover Image */}
      <div className="h-48 md:h-64 w-full relative overflow-hidden">
        <img src={profileData.cover} alt="Cover" className="w-full h-full object-cover" />
        <div className="absolute inset-0 bg-gradient-to-b from-transparent to-background/80" />
      </div>

      <main className="container mx-auto px-4 relative -mt-20 mb-20">

        {/* Profile Header */}
        <div className="flex flex-col md:flex-row items-start md:items-end gap-6 mb-8">
          <div className="relative">
            <div className="h-32 w-32 md:h-40 md:w-40 rounded-full border-4 border-background overflow-hidden bg-secondary">
              <Avatar className="h-full w-full">
                <AvatarImage src={profileData.avatar} />
                <AvatarFallback>AR</AvatarFallback>
              </Avatar>
            </div>
            <div className="absolute bottom-2 right-2 bg-primary text-white text-xs font-bold px-2 py-1 rounded-full border-2 border-background flex items-center gap-1">
              <Crown className="w-3 h-3" /> PRO
            </div>
          </div>

          <div className="flex-1 pb-2">
            <h1 className="text-3xl font-heading font-bold">{profileData.name}</h1>
            <div className="text-muted-foreground mb-4">{currentUser.handle}</div>

            {profileData.bio && (
              <p className="text-sm text-muted-foreground mb-3 leading-relaxed max-w-md">{profileData.bio}</p>
            )}

            <div className="flex flex-wrap gap-4 text-sm text-muted-foreground mb-4">
              {profileData.location && (
                <div className="flex items-center gap-1">
                  <MapPin className="w-4 h-4" /> {profileData.location}
                </div>
              )}
              {profileData.website && (
                <a
                  href={profileData.website.startsWith("http") ? profileData.website : `https://${profileData.website}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex items-center gap-1 hover:text-primary transition-colors"
                  data-testid="link-profile-website"
                >
                  <LinkIcon className="w-4 h-4" />
                  <span className="truncate max-w-[160px]">{profileData.website.replace(/^https?:\/\//, "")}</span>
                </a>
              )}
              {profileData.linktree && (
                <a
                  href={profileData.linktree.startsWith("http") ? profileData.linktree : `https://${profileData.linktree}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex items-center gap-1.5 hover:opacity-80 transition-opacity"
                  data-testid="link-profile-linktree"
                >
                  <svg className="w-4 h-4 flex-shrink-0" viewBox="0 0 24 24" fill="none">
                    <path d="M13.11 4.36L16.9 0.57a.75.75 0 011.06 1.06l-3.79 3.79 4.95.7a.75.75 0 01-.21 1.48l-4.95-.7.7 4.95a.75.75 0 01-1.48.21l-.7-4.95-3.79 3.79a.75.75 0 01-1.06-1.06l3.79-3.79-4.95-.7a.75.75 0 01.21-1.48l4.95.7-.7-4.95a.75.75 0 011.48-.21l.7 4.95z" fill="#39E09B"/>
                    <path d="M11.25 13.5v9a.75.75 0 001.5 0v-9h-1.5z" fill="#39E09B"/>
                  </svg>
                  <span className="text-[#39E09B] font-medium truncate max-w-[160px]">
                    {profileData.linktree.replace(/^https?:\/\/(www\.)?/, "")}
                  </span>
                </a>
              )}
            </div>

            <div className="flex gap-3">
              <Button className="rounded-full px-6 font-bold" onClick={() => setEditOpen(true)} data-testid="button-edit-profile">Edit Profile</Button>
              <Button variant="outline" size="icon" className="rounded-full" onClick={() => setShareOpen(true)} data-testid="button-share-profile">
                <Share2 className="w-4 h-4" />
              </Button>
              <Button variant="outline" size="icon" className="rounded-full">
                <Settings className="w-4 h-4" />
              </Button>
            </div>
          </div>

          {/* Quick Stats */}
          <div className="flex gap-4 bg-card border border-border p-4 rounded-xl shadow-sm mb-2 md:mb-0 w-full md:w-auto justify-between md:justify-start">
            <button
              onClick={() => setFollowListOpen("followers")}
              className="text-center hover:opacity-75 transition-opacity"
              data-testid="btn-own-followers"
            >
              <div className="font-heading font-bold text-2xl">12.5k</div>
              <div className="flex items-center gap-1 justify-center">
                <span className="text-xs text-muted-foreground uppercase tracking-wider">Followers</span>
                {followersPrivate
                  ? <Lock className="w-3 h-3 text-amber-500" />
                  : <Globe className="w-3 h-3 text-muted-foreground/40" />}
              </div>
            </button>
            <div className="w-px bg-border" />
            <button
              onClick={() => setFollowListOpen("following")}
              className="text-center hover:opacity-75 transition-opacity"
              data-testid="btn-own-following"
            >
              <div className="font-heading font-bold text-2xl">847</div>
              <div className="flex items-center gap-1 justify-center">
                <span className="text-xs text-muted-foreground uppercase tracking-wider">Following</span>
                {followingPrivate
                  ? <Lock className="w-3 h-3 text-amber-500" />
                  : <Globe className="w-3 h-3 text-muted-foreground/40" />}
              </div>
            </button>
            <div className="w-px bg-border" />
            <div className="text-center">
              <div className="font-heading font-bold text-2xl">450</div>
              <div className="text-xs text-muted-foreground uppercase tracking-wider flex items-center gap-1 justify-center">
                REKO <img src={rekoIcon} className="w-3 h-3" />
              </div>
            </div>
            <div className="w-px bg-border" />
            <div className="text-center">
              <div className="font-heading font-bold text-2xl">12</div>
              <div className="text-xs text-muted-foreground uppercase tracking-wider">Kits</div>
            </div>
          </div>
        </div>

        {/* Goatlist+ Banner */}
        <motion.button
          whileHover={{ scale: 1.01 }}
          whileTap={{ scale: 0.98 }}
          onClick={() => setPlusModalOpen(true)}
          className={`w-full flex items-center justify-between rounded-2xl px-5 py-4 mb-6 shadow-sm border transition-colors ${
            isPlusMember
              ? "bg-gradient-to-r from-amber-500/10 to-orange-500/5 border-amber-400/30 hover:border-amber-400/50"
              : "bg-gradient-to-r from-amber-500/10 via-orange-400/10 to-yellow-400/10 border-amber-400/25 hover:border-amber-400/45"
          }`}
          data-testid="banner-goatlist-plus"
        >
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-amber-500 to-orange-500 flex items-center justify-center shadow-sm shadow-amber-500/30 flex-shrink-0">
              <Star className="w-5 h-5 text-white fill-white" />
            </div>
            <div className="text-left">
              <div className="flex items-center gap-1.5">
                <span className="font-heading font-bold text-sm">Goatlist+</span>
                {isPlusMember && (
                  <span className="flex items-center gap-0.5 text-[10px] font-bold px-1.5 py-0.5 rounded-full bg-amber-500/15 text-amber-600 border border-amber-400/30">
                    <BadgeCheck className="w-3 h-3" /> Active
                  </span>
                )}
              </div>
              <p className="text-xs text-muted-foreground">
                {isPlusMember
                  ? "Exclusive picks · Live events · Priority AMAs"
                  : "Unlock exclusive drops, events & priority access · $9.99/yr"}
              </p>
            </div>
          </div>
          <ChevronRight className="w-4 h-4 text-amber-500/60 flex-shrink-0" />
        </motion.button>

        {/* Tabs */}
        <Tabs defaultValue="studio" className="w-full">
          <TabsList className="w-full justify-start border-b border-border rounded-none bg-transparent h-auto p-0 gap-6 mb-8 overflow-x-auto">
            <TabsTrigger value="studio" className="rounded-none border-b-2 border-transparent data-[state=active]:border-primary data-[state=active]:bg-transparent px-4 py-3 font-heading font-bold text-base" data-testid="tab-creator-studio">
              Creator Studio
            </TabsTrigger>
            <TabsTrigger value="feed" className="rounded-none border-b-2 border-transparent data-[state=active]:border-primary data-[state=active]:bg-transparent px-4 py-3 font-heading font-bold text-base flex items-center gap-2" data-testid="tab-my-goatlist">
              <Sparkles className="w-4 h-4" /> MyGoatlist
            </TabsTrigger>
            <TabsTrigger value="tribe" className="rounded-none border-b-2 border-transparent data-[state=active]:border-primary data-[state=active]:bg-transparent px-4 py-3 font-heading font-bold text-base flex items-center gap-2" data-testid="tab-my-tribe">
              My Tribe
              <TribeCountBadge />
            </TabsTrigger>
            <TabsTrigger value="kits" className="rounded-none border-b-2 border-transparent data-[state=active]:border-primary data-[state=active]:bg-transparent px-4 py-3 font-heading font-bold text-base" data-testid="tab-my-kits">
              My Kits
            </TabsTrigger>
            <TabsTrigger value="posts" className="rounded-none border-b-2 border-transparent data-[state=active]:border-primary data-[state=active]:bg-transparent px-4 py-3 font-heading font-bold text-base" data-testid="tab-posts-ranks">
              Posts & Ranks
            </TabsTrigger>
          </TabsList>

          <TabsContent value="studio" className="space-y-6 animate-in slide-in-from-bottom-4 fade-in duration-500">
            <div className="grid md:grid-cols-3 gap-6">
              <Card className="md:col-span-2 border-border shadow-sm">
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <TrendingUp className="w-5 h-5 text-green-500" /> Earnings Overview
                  </CardTitle>
                </CardHeader>
                <CardContent className="h-[300px]">
                  <ResponsiveContainer width="100%" height="100%">
                    <AreaChart data={earningData}>
                      <defs>
                        <linearGradient id="colorReko" x1="0" y1="0" x2="0" y2="1">
                          <stop offset="5%" stopColor="#8b5cf6" stopOpacity={0.3} />
                          <stop offset="95%" stopColor="#8b5cf6" stopOpacity={0} />
                        </linearGradient>
                      </defs>
                      <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="var(--border)" />
                      <XAxis dataKey="name" axisLine={false} tickLine={false} tick={{ fontSize: 12 }} dy={10} />
                      <YAxis axisLine={false} tickLine={false} tick={{ fontSize: 12 }} />
                      <Tooltip
                        contentStyle={{ backgroundColor: 'var(--background)', borderRadius: '8px', border: '1px solid var(--border)' }}
                        itemStyle={{ color: 'var(--foreground)' }}
                      />
                      <Area type="monotone" dataKey="reko" stroke="#8b5cf6" strokeWidth={2} fillOpacity={1} fill="url(#colorReko)" />
                    </AreaChart>
                  </ResponsiveContainer>
                </CardContent>
              </Card>

              <div className="space-y-6">
                <Card className="border-border shadow-sm bg-gradient-to-br from-background to-secondary/20">
                  <CardHeader>
                    <CardTitle className="flex items-center gap-2">
                      <Users className="w-5 h-5 text-blue-500" /> Shepherd Stats
                    </CardTitle>
                  </CardHeader>
                  <CardContent>
                    <div className="space-y-4">
                      <div className="flex justify-between items-center">
                        <span className="text-muted-foreground">Creators Recruited</span>
                        <span className="font-heading font-bold text-xl">14</span>
                      </div>
                      <div className="flex justify-between items-center">
                        <span className="text-muted-foreground">Commission Rate</span>
                        <span className="font-heading font-bold text-xl text-green-500">5%</span>
                      </div>
                      <div className="pt-4 border-t border-border">
                        <div className="text-xs text-muted-foreground mb-1">This Month's Payout</div>
                        <div className="text-2xl font-bold font-heading flex items-center gap-2">
                          1,240 <span className="text-sm font-normal text-primary">REKO</span>
                        </div>
                      </div>
                    </div>
                  </CardContent>
                </Card>

                <Card className="border-border shadow-sm">
                  <CardHeader>
                    <CardTitle className="flex items-center gap-2">
                      <DollarSign className="w-5 h-5 text-yellow-500" /> Balance
                    </CardTitle>
                  </CardHeader>
                  <CardContent>
                    <div className="text-3xl font-bold font-heading mb-2">{currentUser.rekoBalance} REKO</div>
                    <div className="flex gap-2">
                      <Button size="sm" className="w-full">Withdraw</Button>
                      <Button size="sm" variant="outline" className="w-full">History</Button>
                    </div>
                  </CardContent>
                </Card>
              </div>
            </div>
          </TabsContent>

          <TabsContent value="feed" className="animate-in slide-in-from-bottom-4 fade-in duration-500">
            <div className="max-w-2xl mx-auto">
              <div className="flex items-center gap-2 mb-5 px-1">
                <Sparkles className="w-4 h-4 text-blue-500" />
                <span className="font-heading font-bold text-sm">For You</span>
                <span className="text-[10px] text-muted-foreground bg-muted px-2 py-0.5 rounded-full">Personalized</span>
                {feed && feed.length > 0 && (
                  <span className="text-[11px] text-muted-foreground ml-auto">{feed.length} posts</span>
                )}
              </div>
              {feedLoading ? (
                <div className="flex items-center justify-center py-20">
                  <Loader2 className="w-7 h-7 animate-spin text-primary" />
                </div>
              ) : feed && feed.length > 0 ? (
                <>
                  {feed.map((item: any) => (
                    <FeedCard key={item.id} item={item} />
                  ))}
                  <div className="text-center py-10 text-muted-foreground text-sm">
                    You're all caught up!
                  </div>
                </>
              ) : (
                <div className="text-center py-20 text-muted-foreground">
                  <Sparkles className="w-10 h-10 mx-auto mb-3 text-blue-400" />
                  <p className="font-medium mb-1">Nothing here yet</p>
                  <p className="text-sm mb-4">Be the first to share with the community!</p>
                  <Button size="sm"><PlusCircle className="w-4 h-4 mr-2" /> Create a Post</Button>
                </div>
              )}
            </div>
          </TabsContent>

          <TabsContent value="tribe" className="animate-in slide-in-from-bottom-4 fade-in duration-500">
            <TribesTab />
          </TabsContent>

          <TabsContent value="kits" className="animate-in slide-in-from-bottom-4 fade-in duration-500">
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-8">
              {userKits.map(kit => (
                <KitCard key={kit.id} kit={kit} />
              ))}
              <div
                onClick={() => navigate('/lists')}
                data-testid="button-create-new-kit"
                className="border-2 border-dashed border-border rounded-xl flex flex-col items-center justify-center min-h-[300px] text-muted-foreground hover:text-primary hover:border-primary hover:bg-primary/5 transition-all cursor-pointer group"
              >
                <div className="w-16 h-16 rounded-full bg-secondary mb-4 flex items-center justify-center group-hover:scale-110 transition-transform">
                  <span className="text-3xl">+</span>
                </div>
                <span className="font-bold">Create New Kit</span>
                <span className="text-xs mt-1 opacity-70">Opens Creator Studio</span>
              </div>
            </div>
          </TabsContent>

          <TabsContent value="posts" className="animate-in slide-in-from-bottom-4 fade-in duration-500">
            <div className="max-w-2xl mx-auto">
              {userPosts.map(item => (
                <FeedCard key={item.id} item={item} />
              ))}
            </div>
          </TabsContent>
        </Tabs>

        <AnimatePresence>
          {followListOpen && (
            <FollowListSheet
              type={followListOpen}
              isOwn={true}
              isPrivate={followListOpen === "followers" ? followersPrivate : followingPrivate}
              onTogglePrivacy={followListOpen === "followers" ? toggleFollowersPrivacy : toggleFollowingPrivacy}
              onClose={() => setFollowListOpen(null)}
            />
          )}
        </AnimatePresence>

        <AnimatePresence>
          {plusModalOpen && (
            <GoatlistPlusModal
              isMember={isPlusMember}
              onClose={() => setPlusModalOpen(false)}
              onSubscribe={() => {
                setIsPlusMember(true);
                localStorage.setItem("goatlist_plus_member", "true");
                setPlusModalOpen(false);
              }}
            />
          )}
        </AnimatePresence>

        <AnimatePresence>
          {editOpen && (
            <EditProfileModal
              initial={profileData}
              onClose={() => setEditOpen(false)}
              onSave={(data) => {
                setProfileData(data);
                try { localStorage.setItem(PROFILE_STORAGE_KEY, JSON.stringify(data)); } catch {}
                setEditOpen(false);
              }}
            />
          )}
        </AnimatePresence>

        <AnimatePresence>
          {shareOpen && (
            <ShareProfileSheet
              handle={currentUser.handle}
              name={profileData.name}
              onClose={() => setShareOpen(false)}
            />
          )}
        </AnimatePresence>
      </main>
    </div>
  );
}

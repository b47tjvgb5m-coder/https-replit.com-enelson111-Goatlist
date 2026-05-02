import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { X, Bug, Lightbulb, MessageSquare, Star, CheckCircle, ChevronDown } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useToast } from "@/hooks/use-toast";

interface FeedbackModalProps {
  open: boolean;
  onClose: () => void;
}

const TYPES = [
  { id: "bug", label: "Bug Report", icon: Bug, color: "text-red-500", bg: "bg-red-500/10 border-red-500/30", desc: "Something isn't working right" },
  { id: "feature", label: "Feature Request", icon: Lightbulb, color: "text-amber-500", bg: "bg-amber-500/10 border-amber-500/30", desc: "I'd love to see…" },
  { id: "general", label: "General Feedback", icon: MessageSquare, color: "text-blue-500", bg: "bg-blue-500/10 border-blue-500/30", desc: "Share your thoughts" },
] as const;

type FeedbackType = "bug" | "feature" | "general";

export function FeedbackModal({ open, onClose }: FeedbackModalProps) {
  const [type, setType] = useState<FeedbackType>("general");
  const [subject, setSubject] = useState("");
  const [description, setDescription] = useState("");
  const [rating, setRating] = useState<number | null>(null);
  const [email, setEmail] = useState("");
  const [hoveredStar, setHoveredStar] = useState<number | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const [submitted, setSubmitted] = useState(false);
  const { toast } = useToast();

  const selectedType = TYPES.find((t) => t.id === type)!;
  const TypeIcon = selectedType.icon;

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!subject.trim() || !description.trim()) return;
    setSubmitting(true);
    try {
      const res = await fetch("/api/feedback", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          type,
          subject: subject.trim(),
          description: description.trim(),
          rating: rating ?? undefined,
          email: email.trim() || undefined,
          page: window.location.pathname,
        }),
      });
      if (!res.ok) throw new Error("Failed to submit");
      setSubmitted(true);
    } catch {
      toast({ title: "Submission failed", description: "Please try again.", variant: "destructive" });
    } finally {
      setSubmitting(false);
    }
  }

  function handleClose() {
    onClose();
    setTimeout(() => {
      setSubmitted(false);
      setSubject("");
      setDescription("");
      setRating(null);
      setEmail("");
      setType("general");
    }, 300);
  }

  return (
    <AnimatePresence>
      {open && (
        <>
          <motion.div
            key="backdrop"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-50 bg-black/50 backdrop-blur-sm"
            onClick={handleClose}
          />
          <motion.div
            key="modal"
            initial={{ opacity: 0, scale: 0.94, y: 24 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.94, y: 24 }}
            transition={{ type: "spring", stiffness: 380, damping: 30 }}
            className="fixed inset-0 z-50 flex items-center justify-center p-4 pointer-events-none"
          >
            <div
              className="pointer-events-auto w-full max-w-md bg-background border border-border rounded-2xl shadow-2xl overflow-hidden"
              onClick={(e) => e.stopPropagation()}
              data-testid="feedback-modal"
            >
              {/* Header */}
              <div className="flex items-center justify-between px-5 py-4 border-b border-border bg-gradient-to-r from-primary/5 to-transparent">
                <div className="flex items-center gap-3">
                  <div className="h-8 w-8 rounded-xl bg-primary/15 flex items-center justify-center">
                    <MessageSquare className="w-4 h-4 text-primary" />
                  </div>
                  <div>
                    <h2 className="font-heading font-bold text-base">Share Feedback</h2>
                    <p className="text-xs text-muted-foreground">Help us improve Goatlist</p>
                  </div>
                </div>
                <button
                  onClick={handleClose}
                  className="p-1.5 rounded-lg hover:bg-muted text-muted-foreground hover:text-foreground transition-colors"
                  data-testid="feedback-close"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>

              <AnimatePresence mode="wait">
                {submitted ? (
                  <motion.div
                    key="success"
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: -10 }}
                    className="flex flex-col items-center justify-center gap-4 py-14 px-6 text-center"
                    data-testid="feedback-success"
                  >
                    <div className="h-16 w-16 rounded-full bg-green-500/15 flex items-center justify-center">
                      <CheckCircle className="w-8 h-8 text-green-500" />
                    </div>
                    <div>
                      <p className="font-heading font-bold text-lg">Thanks for the feedback!</p>
                      <p className="text-sm text-muted-foreground mt-1">Your input helps make Goatlist better for everyone.</p>
                    </div>
                    <Button onClick={handleClose} className="mt-2" data-testid="feedback-done-btn">
                      Done
                    </Button>
                  </motion.div>
                ) : (
                  <motion.form
                    key="form"
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    exit={{ opacity: 0 }}
                    onSubmit={handleSubmit}
                    className="p-5 space-y-4"
                  >
                    {/* Type selector */}
                    <div>
                      <label className="text-xs font-semibold text-muted-foreground uppercase tracking-wide mb-2 block">Type</label>
                      <div className="grid grid-cols-3 gap-2">
                        {TYPES.map((t) => {
                          const Icon = t.icon;
                          return (
                            <button
                              key={t.id}
                              type="button"
                              onClick={() => setType(t.id)}
                              className={`flex flex-col items-center gap-1.5 p-3 rounded-xl border transition-all text-center ${
                                type === t.id
                                  ? `${t.bg} border-current ${t.color}`
                                  : "border-border hover:border-primary/40 hover:bg-muted/50"
                              }`}
                              data-testid={`feedback-type-${t.id}`}
                            >
                              <Icon className={`w-4 h-4 ${type === t.id ? t.color : "text-muted-foreground"}`} />
                              <span className={`text-[11px] font-semibold leading-tight ${type === t.id ? t.color : "text-muted-foreground"}`}>
                                {t.label}
                              </span>
                            </button>
                          );
                        })}
                      </div>
                    </div>

                    {/* Subject */}
                    <div>
                      <label className="text-xs font-semibold text-muted-foreground uppercase tracking-wide mb-1.5 block" htmlFor="feedback-subject">
                        Subject
                      </label>
                      <input
                        id="feedback-subject"
                        type="text"
                        value={subject}
                        onChange={(e) => setSubject(e.target.value.slice(0, 100))}
                        placeholder={
                          type === "bug" ? "e.g. Share button not working on mobile"
                          : type === "feature" ? "e.g. Add dark mode for the kit viewer"
                          : "e.g. Love the GoatRanks feature!"
                        }
                        className="w-full rounded-xl border border-border bg-muted/30 px-3 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-primary/50 placeholder:text-muted-foreground/60"
                        required
                        data-testid="feedback-subject"
                      />
                    </div>

                    {/* Description */}
                    <div>
                      <label className="text-xs font-semibold text-muted-foreground uppercase tracking-wide mb-1.5 block" htmlFor="feedback-description">
                        Description
                      </label>
                      <textarea
                        id="feedback-description"
                        value={description}
                        onChange={(e) => setDescription(e.target.value.slice(0, 1000))}
                        placeholder={
                          type === "bug"
                            ? "Describe what happened, steps to reproduce, and what you expected…"
                            : type === "feature"
                            ? "Describe the feature and how it would help you…"
                            : "Tell us what's on your mind…"
                        }
                        rows={4}
                        className="w-full rounded-xl border border-border bg-muted/30 px-3 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-primary/50 resize-none placeholder:text-muted-foreground/60"
                        required
                        data-testid="feedback-description"
                      />
                      <p className="text-right text-[10px] text-muted-foreground mt-0.5">{description.length}/1000</p>
                    </div>

                    {/* Rating */}
                    <div>
                      <label className="text-xs font-semibold text-muted-foreground uppercase tracking-wide mb-2 block">
                        Overall experience <span className="normal-case font-normal">(optional)</span>
                      </label>
                      <div className="flex items-center gap-1.5" data-testid="feedback-rating">
                        {[1, 2, 3, 4, 5].map((star) => (
                          <button
                            key={star}
                            type="button"
                            onClick={() => setRating(rating === star ? null : star)}
                            onMouseEnter={() => setHoveredStar(star)}
                            onMouseLeave={() => setHoveredStar(null)}
                            className="transition-transform hover:scale-110"
                            data-testid={`feedback-star-${star}`}
                          >
                            <Star
                              className={`w-6 h-6 transition-colors ${
                                star <= (hoveredStar ?? rating ?? 0)
                                  ? "text-amber-400 fill-amber-400"
                                  : "text-border"
                              }`}
                            />
                          </button>
                        ))}
                        {rating && (
                          <span className="text-xs text-muted-foreground ml-1">
                            {["", "Poor", "Fair", "Good", "Great", "Excellent"][rating]}
                          </span>
                        )}
                      </div>
                    </div>

                    {/* Email */}
                    <div>
                      <label className="text-xs font-semibold text-muted-foreground uppercase tracking-wide mb-1.5 block" htmlFor="feedback-email">
                        Email <span className="normal-case font-normal">(optional — for follow-up)</span>
                      </label>
                      <input
                        id="feedback-email"
                        type="email"
                        value={email}
                        onChange={(e) => setEmail(e.target.value)}
                        placeholder="you@example.com"
                        className="w-full rounded-xl border border-border bg-muted/30 px-3 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-primary/50 placeholder:text-muted-foreground/60"
                        data-testid="feedback-email"
                      />
                    </div>

                    {/* Submit */}
                    <Button
                      type="submit"
                      className="w-full"
                      disabled={submitting || !subject.trim() || !description.trim()}
                      data-testid="feedback-submit"
                    >
                      {submitting ? "Sending…" : "Send Feedback"}
                    </Button>
                  </motion.form>
                )}
              </AnimatePresence>
            </div>
          </motion.div>
        </>
      )}
    </AnimatePresence>
  );
}

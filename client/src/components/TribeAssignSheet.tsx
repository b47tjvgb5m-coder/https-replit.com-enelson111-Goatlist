import { useState, useMemo } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { X, Check, Plus, Users } from "lucide-react";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";
import { usePendingAssignment, useTribeMembers } from "@/lib/useTribeMembers";
import { TRIBE_CATEGORIES } from "@/lib/mockData";

export function TribeAssignSheet() {
  const { pending, confirmFollow, cancelFollow } = usePendingAssignment();
  const { members } = useTribeMembers();
  const [selected, setSelected] = useState<string | null>(null);
  const [newTribeName, setNewTribeName] = useState("");
  const [showNewInput, setShowNewInput] = useState(false);

  // Count existing tribe members per category
  const tribeCounts = useMemo(() => {
    const counts: Record<string, number> = {};
    members.forEach(m => {
      counts[m.specialty] = (counts[m.specialty] || 0) + 1;
    });
    return counts;
  }, [members]);

  // Categories that already have members — shown first
  const existingTribes = Object.keys(tribeCounts).sort((a, b) => tribeCounts[b] - tribeCounts[a]);
  const otherCategories = TRIBE_CATEGORIES.filter(c => !tribeCounts[c]);

  function handleOpen() {
    // reset state each time sheet opens
    setSelected(null);
    setNewTribeName("");
    setShowNewInput(false);
  }

  function handleConfirm() {
    const category = showNewInput ? newTribeName.trim() : selected;
    if (!category) return;
    confirmFollow(category);
    setSelected(null);
    setNewTribeName("");
    setShowNewInput(false);
  }

  function handleCancel() {
    cancelFollow();
    setSelected(null);
    setNewTribeName("");
    setShowNewInput(false);
  }

  const activeCategory = showNewInput ? (newTribeName.trim() || null) : selected;
  const canConfirm = !!activeCategory;

  return (
    <AnimatePresence onExitComplete={handleOpen}>
      {pending && (
        <>
          {/* Backdrop */}
          <motion.div
            key="backdrop"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.2 }}
            className="fixed inset-0 z-50 bg-black/50 backdrop-blur-sm"
            onClick={handleCancel}
          />

          {/* Sheet */}
          <motion.div
            key="sheet"
            initial={{ y: "100%" }}
            animate={{ y: 0 }}
            exit={{ y: "100%" }}
            transition={{ type: "spring", damping: 28, stiffness: 300 }}
            className="fixed bottom-0 left-0 right-0 z-50 bg-background border-t border-border rounded-t-2xl shadow-2xl max-h-[85vh] flex flex-col"
          >
            {/* Handle */}
            <div className="flex justify-center pt-3 pb-1 flex-shrink-0">
              <div className="w-10 h-1 rounded-full bg-border" />
            </div>

            {/* Header */}
            <div className="flex items-center justify-between px-5 py-3 flex-shrink-0">
              <div className="flex items-center gap-3">
                <Avatar className="w-11 h-11 border-2 border-primary/20">
                  <AvatarImage src={pending.avatar} />
                  <AvatarFallback>{pending.name[0]}</AvatarFallback>
                </Avatar>
                <div>
                  <p className="font-semibold text-sm leading-tight">{pending.name}</p>
                  <p className="text-xs text-muted-foreground">{pending.handle}</p>
                </div>
              </div>
              <button
                onClick={handleCancel}
                className="w-8 h-8 rounded-full bg-secondary flex items-center justify-center hover:bg-secondary/80 transition-colors"
                data-testid="button-close-tribe-assign"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="px-5 pb-1 flex-shrink-0">
              <h2 className="font-heading font-bold text-lg leading-tight">Add to a Tribe</h2>
              <p className="text-xs text-muted-foreground mt-0.5">Organise {pending.name.split(" ")[0]} into one of your tribes</p>
            </div>

            {/* Tribe list */}
            <div className="overflow-y-auto flex-1 px-5 py-3 space-y-1.5">

              {/* Existing tribes */}
              {existingTribes.length > 0 && (
                <>
                  <p className="text-[11px] font-semibold text-muted-foreground uppercase tracking-wide mb-2 flex items-center gap-1">
                    <Users className="w-3 h-3" /> Your Tribes
                  </p>
                  {existingTribes.map(cat => (
                    <TribeRow
                      key={cat}
                      label={cat}
                      count={tribeCounts[cat]}
                      selected={selected === cat && !showNewInput}
                      onSelect={() => { setSelected(cat); setShowNewInput(false); }}
                    />
                  ))}
                  {otherCategories.length > 0 && (
                    <p className="text-[11px] font-semibold text-muted-foreground uppercase tracking-wide mt-3 mb-2">
                      Other Categories
                    </p>
                  )}
                </>
              )}

              {/* Other categories */}
              {otherCategories.map(cat => (
                <TribeRow
                  key={cat}
                  label={cat}
                  selected={selected === cat && !showNewInput}
                  onSelect={() => { setSelected(cat); setShowNewInput(false); }}
                />
              ))}

              {/* Create new tribe */}
              {showNewInput ? (
                <div className="mt-2">
                  <input
                    autoFocus
                    type="text"
                    placeholder="New tribe name…"
                    value={newTribeName}
                    onChange={e => setNewTribeName(e.target.value)}
                    maxLength={32}
                    className="w-full bg-secondary/60 border border-primary/40 rounded-xl px-4 py-3 text-sm outline-none focus:ring-2 focus:ring-primary/40"
                    data-testid="input-new-tribe-name"
                    onKeyDown={e => { if (e.key === "Enter" && newTribeName.trim()) handleConfirm(); }}
                  />
                </div>
              ) : (
                <button
                  onClick={() => { setShowNewInput(true); setSelected(null); }}
                  className="w-full flex items-center gap-3 px-4 py-3 rounded-xl border border-dashed border-border hover:border-primary/50 hover:bg-secondary/40 transition-all text-sm text-muted-foreground mt-2"
                  data-testid="button-create-new-tribe"
                >
                  <Plus className="w-4 h-4" />
                  Create a new tribe
                </button>
              )}
            </div>

            {/* Footer actions */}
            <div className="flex gap-3 px-5 py-4 border-t border-border flex-shrink-0">
              <Button
                variant="ghost"
                className="flex-1"
                onClick={handleCancel}
                data-testid="button-skip-tribe-assign"
              >
                Skip
              </Button>
              <Button
                className="flex-1"
                disabled={!canConfirm}
                onClick={handleConfirm}
                data-testid="button-confirm-tribe-assign"
              >
                <Check className="w-4 h-4 mr-1.5" />
                Add to Tribe
              </Button>
            </div>
          </motion.div>
        </>
      )}
    </AnimatePresence>
  );
}

function TribeRow({ label, count, selected, onSelect }: { label: string; count?: number; selected: boolean; onSelect: () => void }) {
  return (
    <button
      onClick={onSelect}
      className={`w-full flex items-center justify-between px-4 py-3 rounded-xl text-sm font-medium transition-all ${
        selected
          ? "bg-primary text-primary-foreground"
          : "hover:bg-secondary/70 text-foreground"
      }`}
      data-testid={`tribe-row-${label.replace(/\s+/g, "-").toLowerCase()}`}
    >
      <span>{label}</span>
      <div className="flex items-center gap-2">
        {count !== undefined && (
          <span className={`text-xs px-1.5 py-0.5 rounded-full ${selected ? "bg-white/20 text-white" : "bg-secondary text-muted-foreground"}`}>
            {count}
          </span>
        )}
        {selected && <Check className="w-4 h-4" />}
      </div>
    </button>
  );
}

import { useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { X, Keyboard } from "lucide-react";

interface ShortcutRow {
  key: string;
  description: string;
}

interface ShortcutGroup {
  group: string;
  shortcuts: ShortcutRow[];
}

const SHORTCUT_GROUPS: ShortcutGroup[] = [
  {
    group: "Navigation",
    shortcuts: [
      { key: "/", description: "Focus search bar" },
      { key: "C", description: "Open Create dialog" },
      { key: "G then H", description: "Go to Home" },
      { key: "G then N", description: "Go to GoatNow" },
      { key: "G then F", description: "Go to I'm Hungry" },
      { key: "G then T", description: "Go to Chat" },
      { key: "G then P", description: "Go to Profile" },
    ],
  },
  {
    group: "GoatRanks",
    shortcuts: [
      { key: "1", description: "Switch to MyGoatlist tab" },
      { key: "2", description: "Switch to GoatKits tab" },
      { key: "3", description: "Switch to GoatRanks tab" },
      { key: "L", description: "Open Live Power Rankings" },
    ],
  },
  {
    group: "General",
    shortcuts: [
      { key: "?", description: "Show this shortcuts help" },
      { key: "Esc", description: "Close dialogs / overlays" },
    ],
  },
];

interface Props {
  open: boolean;
  onClose: () => void;
}

export function KeyboardShortcutsModal({ open, onClose }: Props) {
  useEffect(() => {
    if (!open) return;
    const handler = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    document.addEventListener("keydown", handler);
    return () => document.removeEventListener("keydown", handler);
  }, [open, onClose]);

  return (
    <AnimatePresence>
      {open && (
        <>
          <motion.div
            key="ks-backdrop"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.15 }}
            className="fixed inset-0 z-[80] bg-black/50 backdrop-blur-sm"
            onClick={onClose}
          />
          <motion.div
            key="ks-panel"
            initial={{ opacity: 0, scale: 0.95, y: 10 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.95, y: 10 }}
            transition={{ type: "spring", stiffness: 400, damping: 35 }}
            className="fixed inset-0 z-[80] flex items-center justify-center p-4 pointer-events-none"
          >
            <div
              className="pointer-events-auto w-full max-w-md bg-background border border-border rounded-2xl shadow-2xl overflow-hidden"
              onClick={(e) => e.stopPropagation()}
              data-testid="keyboard-shortcuts-modal"
            >
              {/* Header */}
              <div className="flex items-center justify-between px-5 py-4 border-b border-border">
                <div className="flex items-center gap-2.5">
                  <div className="w-8 h-8 rounded-lg bg-primary/10 flex items-center justify-center">
                    <Keyboard className="w-4 h-4 text-primary" />
                  </div>
                  <div>
                    <h2 className="font-heading font-bold text-base">Keyboard Shortcuts</h2>
                    <p className="text-xs text-muted-foreground">Works when not typing in a field</p>
                  </div>
                </div>
                <button
                  onClick={onClose}
                  className="p-1.5 rounded-lg hover:bg-secondary transition-colors text-muted-foreground hover:text-foreground"
                  data-testid="keyboard-shortcuts-close"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>

              {/* Shortcut groups */}
              <div className="px-5 py-4 space-y-5 max-h-[70vh] overflow-y-auto">
                {SHORTCUT_GROUPS.map((group) => (
                  <div key={group.group}>
                    <p className="text-[11px] font-semibold text-muted-foreground uppercase tracking-widest mb-2.5">
                      {group.group}
                    </p>
                    <div className="space-y-1">
                      {group.shortcuts.map((s) => (
                        <div
                          key={s.key}
                          className="flex items-center justify-between py-1.5"
                        >
                          <span className="text-sm text-foreground/80">{s.description}</span>
                          <div className="flex items-center gap-1">
                            {s.key.includes(" then ") ? (
                              s.key.split(" then ").map((k, i, arr) => (
                                <span key={k} className="flex items-center gap-1">
                                  <kbd className="inline-flex items-center justify-center min-w-[28px] h-6 px-1.5 rounded-md bg-muted border border-border text-[11px] font-mono font-semibold shadow-sm">
                                    {k}
                                  </kbd>
                                  {i < arr.length - 1 && (
                                    <span className="text-muted-foreground text-[10px]">then</span>
                                  )}
                                </span>
                              ))
                            ) : (
                              <kbd className="inline-flex items-center justify-center min-w-[28px] h-6 px-1.5 rounded-md bg-muted border border-border text-[11px] font-mono font-semibold shadow-sm">
                                {s.key}
                              </kbd>
                            )}
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                ))}
              </div>

              {/* Footer hint */}
              <div className="px-5 py-3 border-t border-border bg-muted/30">
                <p className="text-xs text-muted-foreground text-center">
                  Press <kbd className="inline-flex items-center justify-center min-w-[20px] h-5 px-1 rounded bg-muted border border-border text-[10px] font-mono font-semibold">?</kbd> anytime to toggle this panel
                </p>
              </div>
            </div>
          </motion.div>
        </>
      )}
    </AnimatePresence>
  );
}

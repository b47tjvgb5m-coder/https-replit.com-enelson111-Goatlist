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
    group: "Navigate to…",
    shortcuts: [
      { key: "G then H", description: "Home feed" },
      { key: "G then N", description: "GoatNow" },
      { key: "G then K", description: "GoatKits" },
      { key: "G then F", description: "I'm Hungry" },
      { key: "G then T", description: "Chat with AI" },
      { key: "G then P", description: "Profile" },
      { key: "G then L", description: "Creator Studio (lists)" },
      { key: "G then M", description: "Messages" },
      { key: "G then S", description: "Search page" },
      { key: "B", description: "Go back" },
    ],
  },
  {
    group: "Home Tabs",
    shortcuts: [
      { key: "1", description: "MyGoatlist feed" },
      { key: "2", description: "GoatKits tab" },
      { key: "3", description: "GoatRanks tab" },
      { key: "4", description: "GoatNow tab" },
      { key: "L", description: "Open Live Power Rankings" },
    ],
  },
  {
    group: "Actions",
    shortcuts: [
      { key: "/", description: "Focus search bar" },
      { key: "C", description: "Create new kit / post" },
      { key: "D", description: "Toggle dark / light mode" },
      { key: "F", description: "Open feedback form" },
      { key: "J", description: "Scroll to next card" },
      { key: "K", description: "Scroll to previous card" },
    ],
  },
  {
    group: "General",
    shortcuts: [
      { key: "?", description: "Show / hide this panel" },
      { key: "Esc", description: "Close dialogs & overlays" },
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
              className="pointer-events-auto w-full max-w-lg bg-background border border-border rounded-2xl shadow-2xl overflow-hidden"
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

              {/* Shortcut groups — 2 column layout */}
              <div className="px-5 py-4 max-h-[70vh] overflow-y-auto">
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-x-6 gap-y-5">
                  {SHORTCUT_GROUPS.map((group) => (
                    <div key={group.group}>
                      <p className="text-[11px] font-semibold text-muted-foreground uppercase tracking-widest mb-2.5">
                        {group.group}
                      </p>
                      <div className="space-y-1">
                        {group.shortcuts.map((s) => (
                          <div
                            key={s.key}
                            className="flex items-center justify-between py-1"
                          >
                            <span className="text-sm text-foreground/80 pr-3">{s.description}</span>
                            <div className="flex items-center gap-1 flex-shrink-0">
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
              </div>

              {/* Footer */}
              <div className="px-5 py-3 border-t border-border bg-muted/30 flex items-center justify-between">
                <p className="text-xs text-muted-foreground">
                  Shortcuts are disabled while typing in any input field
                </p>
                <kbd className="inline-flex items-center justify-center min-w-[20px] h-5 px-1 rounded bg-muted border border-border text-[10px] font-mono font-semibold">?</kbd>
              </div>
            </div>
          </motion.div>
        </>
      )}
    </AnimatePresence>
  );
}

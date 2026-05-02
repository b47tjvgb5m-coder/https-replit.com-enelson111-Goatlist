import { useEffect, useCallback } from "react";

export type ShortcutHandler = () => void;

export interface Shortcut {
  key: string;
  description: string;
  group: string;
  handler: ShortcutHandler;
}

function isTyping(): boolean {
  const tag = document.activeElement?.tagName?.toLowerCase();
  const isContentEditable = (document.activeElement as HTMLElement)?.isContentEditable;
  return tag === "input" || tag === "textarea" || tag === "select" || !!isContentEditable;
}

export function useKeyboardShortcuts(shortcuts: Shortcut[]) {
  const handleKeyDown = useCallback(
    (e: KeyboardEvent) => {
      if (e.metaKey || e.ctrlKey || e.altKey) return;

      for (const shortcut of shortcuts) {
        if (e.key === shortcut.key) {
          if (shortcut.key === "Escape" || shortcut.key === "?") {
            shortcut.handler();
            e.preventDefault();
            return;
          }
          if (!isTyping()) {
            shortcut.handler();
            e.preventDefault();
            return;
          }
        }
      }
    },
    [shortcuts]
  );

  useEffect(() => {
    document.addEventListener("keydown", handleKeyDown);
    return () => document.removeEventListener("keydown", handleKeyDown);
  }, [handleKeyDown]);
}

export function dispatchShortcutEvent(name: string) {
  document.dispatchEvent(new CustomEvent(`goatlist:${name}`));
}

export function useShortcutEvent(name: string, handler: () => void) {
  useEffect(() => {
    const listener = () => handler();
    document.addEventListener(`goatlist:${name}`, listener);
    return () => document.removeEventListener(`goatlist:${name}`, listener);
  }, [name, handler]);
}

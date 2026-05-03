import { useState, useEffect } from "react";
import { useToast } from "@/hooks/use-toast";

const KEY = "goatlist_streak_v1";

interface StreakData {
  streak: number;
  lastVisitDate: string;
}

function toDateStr(d: Date) {
  return d.toISOString().slice(0, 10);
}

export function useStreak() {
  const { toast } = useToast();
  const [streak, setStreak] = useState(0);

  useEffect(() => {
    const today = toDateStr(new Date());
    const yesterday = toDateStr(new Date(Date.now() - 864e5));

    let data: StreakData;
    try {
      data = JSON.parse(localStorage.getItem(KEY) || "{}");
    } catch {
      data = { streak: 0, lastVisitDate: "" };
    }

    if (!data.lastVisitDate) data = { streak: 0, lastVisitDate: "" };

    if (data.lastVisitDate === today) {
      setStreak(data.streak || 1);
      return;
    }

    const isConsecutive = data.lastVisitDate === yesterday;
    const newStreak = isConsecutive ? (data.streak || 0) + 1 : 1;
    const isNewDay = data.lastVisitDate !== "";

    localStorage.setItem(KEY, JSON.stringify({ streak: newStreak, lastVisitDate: today }));
    setStreak(newStreak);

    if (isNewDay && newStreak > 1) {
      const milestones: Record<number, { title: string; desc: string }> = {
        3:  { title: "🔥 3-Day Streak!", desc: "+15 bonus REKO for staying consistent." },
        7:  { title: "🔥 7-Day Streak!", desc: "One week strong! +50 bonus REKO added." },
        14: { title: "🔥 14-Day Streak!", desc: "Two weeks on fire! +100 REKO bonus." },
        30: { title: "🔥 30-Day Streak!", desc: "Legendary status. +500 REKO unlocked." },
      };
      if (milestones[newStreak]) {
        toast({ title: milestones[newStreak].title, description: milestones[newStreak].desc });
      } else {
        toast({ title: `🔥 ${newStreak}-Day Streak!`, description: "Keep it up to hit your next milestone." });
      }
    }
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  return streak;
}

import { useState, useEffect } from "react";
import { battles } from "@/data/battles";

const VOTED_KEY = "goatlist_daily_voted_v1";

function getTodayStr() {
  return new Date().toISOString().slice(0, 10);
}

function getDayIndex() {
  const start = new Date("2025-01-01").getTime();
  const now = new Date();
  now.setHours(0, 0, 0, 0);
  return Math.floor((now.getTime() - start) / 864e5);
}

function getMsUntilMidnight() {
  const now = new Date();
  const midnight = new Date(now);
  midnight.setHours(24, 0, 0, 0);
  return midnight.getTime() - now.getTime();
}

function formatCountdown(ms: number) {
  const total = Math.max(0, Math.floor(ms / 1000));
  const h = Math.floor(total / 3600);
  const m = Math.floor((total % 3600) / 60);
  const s = total % 60;
  return `${String(h).padStart(2, "0")}:${String(m).padStart(2, "0")}:${String(s).padStart(2, "0")}`;
}

export function useDailyChallenge() {
  const dayIndex = getDayIndex();
  const challenge = battles[dayIndex % battles.length];

  const [countdown, setCountdown] = useState(getMsUntilMidnight());
  const [hasVoted, setHasVoted] = useState(false);

  // Check if today has been voted on
  useEffect(() => {
    const today = getTodayStr();
    let voted: Record<string, boolean> = {};
    try { voted = JSON.parse(localStorage.getItem(VOTED_KEY) || "{}"); } catch {}
    setHasVoted(!!voted[today]);
  }, []);

  // Countdown tick
  useEffect(() => {
    const id = setInterval(() => setCountdown(getMsUntilMidnight()), 1000);
    return () => clearInterval(id);
  }, []);

  function markVoted() {
    const today = getTodayStr();
    let voted: Record<string, boolean> = {};
    try { voted = JSON.parse(localStorage.getItem(VOTED_KEY) || "{}"); } catch {}
    voted[today] = true;
    localStorage.setItem(VOTED_KEY, JSON.stringify(voted));
    setHasVoted(true);
  }

  // "Early voter" = voted within first 6 hours of the day
  const nowHour = new Date().getHours();
  const isEarlyWindow = nowHour < 6;

  return {
    challenge,
    countdown: formatCountdown(countdown),
    countdownMs: countdown,
    hasVoted,
    markVoted,
    isEarlyWindow,
    dayIndex,
  };
}

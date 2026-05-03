import { useState, useCallback, useEffect } from "react";
import { TribeMember, tribeMembersMock } from "./mockData";

const STORAGE_KEY = "goatlist_tribe_v1";

function loadMembers(): TribeMember[] {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (raw) return JSON.parse(raw);
  } catch {}
  return [...tribeMembersMock];
}

function saveMembers(members: TribeMember[]) {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(members));
  } catch {}
}

let _members: TribeMember[] = loadMembers();
const _listeners = new Set<() => void>();

function setSharedMembers(members: TribeMember[]) {
  _members = members;
  saveMembers(members);
  _listeners.forEach(fn => fn());
}

// ── Pending assignment (tribe-picker flow) ──────────────────────────────────
let _pending: TribeMember | null = null;
const _pendingListeners = new Set<() => void>();

function setSharedPending(m: TribeMember | null) {
  _pending = m;
  _pendingListeners.forEach(fn => fn());
}

export const CATEGORY_FROM_POST: Record<string, string> = {
  fitness:        "Health & Wellness",
  finance:        "Finance & Investing",
  travel:         "Travel",
  tech:           "Tech & Gadgets",
  food:           "Nutrition & Food",
  gaming:         "Gaming",
  entertainment:  "Film & TV",
  wellness:       "Mindfulness",
  business:       "Entrepreneurship",
  parenting:      "Parenting",
  music:          "Music",
  sports:         "Sports",
};

export function useTribeMembers() {
  const [tick, setTick] = useState(0);

  useEffect(() => {
    const listener = () => setTick(n => n + 1);
    _listeners.add(listener);
    return () => { _listeners.delete(listener); };
  }, []);

  const isFollowing = useCallback((id: string) => {
    return _members.some(m => m.id === id);
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [tick]);

  /** Opens the tribe-assignment sheet instead of adding directly */
  const requestFollow = useCallback((member: TribeMember) => {
    if (_members.some(m => m.id === member.id)) return;
    if (_members.length >= 150) return;
    setSharedPending(member);
  }, []);

  /** Legacy direct-add (kept for internal use only) */
  const follow = useCallback((member: TribeMember) => {
    if (_members.some(m => m.id === member.id)) return;
    if (_members.length >= 150) return;
    setSharedMembers([..._members, member]);
  }, []);

  const unfollow = useCallback((id: string) => {
    setSharedMembers(_members.filter(m => m.id !== id));
  }, []);

  const updateMemberCategory = useCallback((id: string, specialty: string) => {
    setSharedMembers(_members.map(m => m.id === id ? { ...m, specialty } : m));
  }, []);

  return { members: _members, isFollowing, requestFollow, follow, unfollow, updateMemberCategory };
}

/** Hook used by the global TribeAssignSheet host */
export function usePendingAssignment() {
  const [tick, setTick] = useState(0);

  useEffect(() => {
    const listener = () => setTick(n => n + 1);
    _pendingListeners.add(listener);
    return () => { _pendingListeners.delete(listener); };
  }, []);

  const confirmFollow = useCallback((category: string) => {
    if (!_pending) return;
    const member: TribeMember = { ..._pending, specialty: category };
    setSharedMembers([..._members, member]);
    setSharedPending(null);
  }, [tick]);

  const cancelFollow = useCallback(() => {
    setSharedPending(null);
  }, []);

  return { pending: _pending as TribeMember | null, confirmFollow, cancelFollow };
}

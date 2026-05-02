import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import * as api from "./api";

// Kits hooks
export function useKits(limit?: number, offset?: number) {
  return useQuery({
    queryKey: ["kits", limit, offset],
    queryFn: () => api.fetchKits(limit, offset),
  });
}

export function useKit(id: string, options?: { enabled?: boolean }) {
  return useQuery({
    queryKey: ["kit", id],
    queryFn: () => api.fetchKit(id),
    enabled: options?.enabled !== false && !!id,
  });
}

export function useCreatorKits(creatorId: string) {
  return useQuery({
    queryKey: ["creatorKits", creatorId],
    queryFn: () => api.fetchCreatorKits(creatorId),
  });
}

export function useCreateKit() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: api.createKit,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["kits"] });
    },
  });
}

export function useLikeKit() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: api.likeKit,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["kits"] });
    },
  });
}

// GoatRanks hooks
export function useGoatRanks(limit?: number) {
  return useQuery({
    queryKey: ["ranks", limit],
    queryFn: () => api.fetchGoatRanks(limit),
  });
}

export function useGoatRank(id: string, options?: { enabled?: boolean }) {
  return useQuery({
    queryKey: ["rank", id],
    queryFn: () => api.fetchGoatRank(id),
    enabled: options?.enabled !== false && !!id,
  });
}

export function useCreateGoatRank() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: api.createGoatRank,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["ranks"] });
    },
  });
}

export function useVoteOnRank() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({ rankId, userId, optionId }: { rankId: string; userId: string; optionId: string }) =>
      api.voteOnRank(rankId, userId, optionId),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["ranks"] });
    },
  });
}

export function useUserVote(rankId: string, userId: string) {
  return useQuery({
    queryKey: ["vote", rankId, userId],
    queryFn: () => api.checkUserVote(rankId, userId),
  });
}

// Feed/Posts hooks
export function useFeed(limit?: number, offset?: number) {
  return useQuery({
    queryKey: ["feed", limit, offset],
    queryFn: () => api.fetchFeed(limit, offset),
  });
}

export function usePersonalizedFeed(userId?: string, limit?: number) {
  return useQuery({
    queryKey: ["feed-personalized", userId, limit],
    queryFn: () => api.fetchPersonalizedFeed(userId, limit),
    staleTime: 30000,
  });
}

export function useCreatePost() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: api.createPost,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["feed"] });
    },
  });
}

// Users hooks
export function useUser(id: string) {
  return useQuery({
    queryKey: ["user", id],
    queryFn: () => api.fetchUser(id),
  });
}

export function useTrending() {
  return useQuery({
    queryKey: ["trending"],
    queryFn: () => api.fetchTrending(),
    staleTime: 60000,
  });
}

export function useUserTransactions(userId: string, limit?: number) {
  return useQuery({
    queryKey: ["transactions", userId, limit],
    queryFn: () => api.fetchUserTransactions(userId, limit),
  });
}

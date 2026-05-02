import type { Kit, User, Post, GoatRank, RankOption, RekoTransaction } from "@shared/schema";

const API_URL = "/api";

// Extended types for API responses
export interface KitWithProducts extends Kit {
  products: Array<{
    id: string;
    kitId: string;
    name: string;
    productLink: string;
    brand: string | null;
    price: number;
    rekoReward: number;
    displayOrder: number;
  }>;
}

export interface GoatRankWithOptions extends GoatRank {
  options: Array<RankOption & { percentage: number }>;
}

// Kits API
export async function fetchKits(limit = 50, offset = 0): Promise<Kit[]> {
  const response = await fetch(`${API_URL}/kits?limit=${limit}&offset=${offset}`);
  if (!response.ok) throw new Error("Failed to fetch kits");
  return response.json();
}

export async function fetchKit(id: string): Promise<KitWithProducts> {
  const response = await fetch(`${API_URL}/kits/${id}`);
  if (!response.ok) throw new Error("Failed to fetch kit");
  return response.json();
}

export async function fetchCreatorKits(creatorId: string): Promise<Kit[]> {
  const response = await fetch(`${API_URL}/users/${creatorId}/kits`);
  if (!response.ok) throw new Error("Failed to fetch creator kits");
  return response.json();
}

export async function createKit(kit: {
  title: string;
  description?: string | null;
  category?: string | null;
  creatorId: string;
  tags: string[];
  products?: Array<{
    name: string;
    productLink: string;
    brand?: string | null;
    price: number;
    rekoReward: number;
  }>;
}): Promise<Kit> {
  const response = await fetch(`${API_URL}/kits`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(kit),
  });
  if (!response.ok) throw new Error("Failed to create kit");
  return response.json();
}

export async function likeKit(kitId: string): Promise<void> {
  const response = await fetch(`${API_URL}/kits/${kitId}/like`, {
    method: "POST",
  });
  if (!response.ok) throw new Error("Failed to like kit");
}

// GoatRanks API
export async function fetchGoatRanks(limit = 50): Promise<GoatRank[]> {
  const response = await fetch(`${API_URL}/ranks?limit=${limit}`);
  if (!response.ok) throw new Error("Failed to fetch ranks");
  return response.json();
}

export async function fetchGoatRank(id: string): Promise<GoatRankWithOptions> {
  const response = await fetch(`${API_URL}/ranks/${id}`);
  if (!response.ok) throw new Error("Failed to fetch rank");
  return response.json();
}

export async function createGoatRank(rank: {
  title: string;
  description?: string | null;
  image?: string | null;
  creatorId: string;
  options: string[];
}): Promise<GoatRank> {
  const response = await fetch(`${API_URL}/ranks`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(rank),
  });
  if (!response.ok) throw new Error("Failed to create rank");
  return response.json();
}

export async function voteOnRank(
  rankId: string,
  userId: string,
  optionId: string
): Promise<void> {
  const response = await fetch(`${API_URL}/ranks/${rankId}/vote`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ userId, optionId }),
  });
  if (!response.ok) {
    const error = await response.json();
    throw new Error(error.error || "Failed to vote");
  }
}

export async function checkUserVote(
  rankId: string,
  userId: string
): Promise<{ voted: boolean; optionId?: string }> {
  const response = await fetch(`${API_URL}/ranks/${rankId}/vote/${userId}`);
  if (!response.ok) throw new Error("Failed to check vote");
  return response.json();
}

// Posts/Feed API
export async function fetchFeed(limit = 50, offset = 0): Promise<Post[]> {
  const response = await fetch(`${API_URL}/feed?limit=${limit}&offset=${offset}`);
  if (!response.ok) throw new Error("Failed to fetch feed");
  return response.json();
}

export async function fetchPersonalizedFeed(userId?: string, limit = 50): Promise<Post[]> {
  const params = new URLSearchParams({ limit: String(limit) });
  if (userId) params.set("userId", userId);
  const response = await fetch(`${API_URL}/feed/personalized?${params}`);
  if (!response.ok) throw new Error("Failed to fetch personalized feed");
  return response.json();
}

export async function createPost(post: {
  userId: string;
  content: string;
  image?: string | null;
  type: string;
  linkedKitId?: string | null;
  linkedRankId?: string | null;
}): Promise<Post> {
  const response = await fetch(`${API_URL}/posts`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(post),
  });
  if (!response.ok) throw new Error("Failed to create post");
  return response.json();
}

// Users API
export async function fetchUser(id: string): Promise<Omit<User, "password">> {
  const response = await fetch(`${API_URL}/users/${id}`);
  if (!response.ok) throw new Error("Failed to fetch user");
  return response.json();
}

export async function fetchTrending(): Promise<{
  kits: any[];
  ranks: any[];
  posts: any[];
}> {
  const response = await fetch(`${API_URL}/trending`);
  if (!response.ok) throw new Error("Failed to fetch trending");
  return response.json();
}

export async function fetchUserTransactions(
  userId: string,
  limit = 50
): Promise<RekoTransaction[]> {
  const response = await fetch(`${API_URL}/users/${userId}/transactions?limit=${limit}`);
  if (!response.ok) throw new Error("Failed to fetch transactions");
  return response.json();
}

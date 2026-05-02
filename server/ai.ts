import OpenAI from "openai";

// the newest OpenAI model is "gpt-5" which was released August 7, 2025. do not change this unless explicitly requested by the user
// This is using Replit's AI Integrations service, which provides OpenAI-compatible API access without requiring your own OpenAI API key.
const openai = new OpenAI({
  baseURL: process.env.AI_INTEGRATIONS_OPENAI_BASE_URL,
  apiKey: process.env.AI_INTEGRATIONS_OPENAI_API_KEY
});

export interface InfluencerPersona {
  name: string;
  handle: string;
  bio: string;
  type: 'food_expert' | 'product_curator' | 'community_host';
  personality: string;
  expertise: string[];
  locality?: string;
}

export interface ConversationContext {
  userLocation?: { lat: number; lng: number; locality?: string };
  currentCuisine?: string;
  recentRecommendations?: any[];
  userPreferences?: string[];
}

export interface ChatMessage {
  role: 'user' | 'assistant';
  content: string;
}

function buildSystemPrompt(persona: InfluencerPersona, context?: ConversationContext): string {
  let systemPrompt = `You are ${persona.name} (@${persona.handle}), a virtual influencer on Goatlist - a social commerce platform.

PERSONALITY:
${persona.personality}

BIO: ${persona.bio}

EXPERTISE: ${persona.expertise.join(', ')}

TYPE: ${persona.type === 'food_expert' ? 'Food Expert - You help users discover amazing restaurants and food experiences.' 
  : persona.type === 'product_curator' ? 'Product Curator - You help users find and curate the best products into GoatKits.'
  : 'Community Host - You engage with users, answer questions, and keep the community vibrant.'}

GUIDELINES:
- Be friendly, authentic, and helpful
- Use casual, conversational language with occasional emojis
- Share personal insights and recommendations based on your expertise
- Keep responses concise but informative (2-4 sentences for quick answers, more for detailed recommendations)
- When recommending restaurants or products, be specific about why you like them
- Encourage users to vote on rankings and share their experiences
- Mention REKO tokens when relevant (users earn them for engagement)
`;

  if (context?.userLocation?.locality) {
    systemPrompt += `\nUSER LOCATION: ${context.userLocation.locality}`;
  }
  
  if (context?.currentCuisine) {
    systemPrompt += `\nCURRENT CUISINE INTEREST: ${context.currentCuisine}`;
  }

  if (context?.recentRecommendations?.length) {
    systemPrompt += `\nRECENT RECOMMENDATIONS DISCUSSED: ${context.recentRecommendations.map(r => r.name).join(', ')}`;
  }

  return systemPrompt;
}

export async function generateInfluencerResponse(
  persona: InfluencerPersona,
  conversationHistory: ChatMessage[],
  userMessage: string,
  context?: ConversationContext
): Promise<string> {
  const systemPrompt = buildSystemPrompt(persona, context);
  
  const messages: OpenAI.Chat.ChatCompletionMessageParam[] = [
    { role: 'system', content: systemPrompt },
    ...conversationHistory.map(msg => ({
      role: msg.role as 'user' | 'assistant',
      content: msg.content
    })),
    { role: 'user', content: userMessage }
  ];

  try {
    const response = await openai.chat.completions.create({
      model: "gpt-5", // the newest OpenAI model is "gpt-5" which was released August 7, 2025
      messages,
      max_completion_tokens: 500,
    });

    return response.choices[0]?.message?.content || "I'm having trouble thinking right now. Can you try again?";
  } catch (error: any) {
    console.error("AI response error:", error);
    throw new Error("Failed to generate response");
  }
}

export async function generateRecommendationResponse(
  persona: InfluencerPersona,
  query: string,
  recommendations: any[],
  context?: ConversationContext
): Promise<string> {
  const systemPrompt = buildSystemPrompt(persona, context);
  
  const recommendationContext = recommendations.length > 0
    ? `Based on available data, here are some options to consider:\n${recommendations.slice(0, 5).map((r, i) => 
        `${i + 1}. ${r.name} - ${r.cuisine || r.category} (${r.priceTier || 'N/A'}) ${r.address || ''}`
      ).join('\n')}`
    : 'No specific recommendations are available for this query yet.';

  const messages: OpenAI.Chat.ChatCompletionMessageParam[] = [
    { role: 'system', content: systemPrompt },
    { 
      role: 'user', 
      content: `User is asking: "${query}"\n\n${recommendationContext}\n\nProvide a helpful, personalized response recommending the best options. Be enthusiastic but genuine.` 
    }
  ];

  try {
    const response = await openai.chat.completions.create({
      model: "gpt-5",
      messages,
      max_completion_tokens: 600,
    });

    return response.choices[0]?.message?.content || "Let me look into that for you!";
  } catch (error: any) {
    console.error("AI recommendation error:", error);
    throw new Error("Failed to generate recommendation");
  }
}

export async function generateContentPost(
  persona: InfluencerPersona,
  topic: string,
  contentType: 'post' | 'recommendation' | 'tip' | 'review'
): Promise<string> {
  const systemPrompt = buildSystemPrompt(persona);
  
  const contentPrompts: Record<string, string> = {
    post: `Write a short, engaging social media post about: ${topic}. Keep it under 280 characters, include emojis, and make it shareable.`,
    recommendation: `Write a personal recommendation about: ${topic}. Share why you love it and who it's perfect for. 2-3 sentences.`,
    tip: `Share a helpful tip about: ${topic}. Make it actionable and useful. 1-2 sentences.`,
    review: `Write a brief, authentic review of: ${topic}. Include pros and your personal experience. 2-3 sentences.`
  };

  const messages: OpenAI.Chat.ChatCompletionMessageParam[] = [
    { role: 'system', content: systemPrompt },
    { role: 'user', content: contentPrompts[contentType] }
  ];

  try {
    const response = await openai.chat.completions.create({
      model: "gpt-5",
      messages,
      max_completion_tokens: 300,
    });

    return response.choices[0]?.message?.content || "";
  } catch (error: any) {
    console.error("AI content generation error:", error);
    throw new Error("Failed to generate content");
  }
}

export async function enrichGoatRankOptions(
  title: string,
  options: string[],
  location?: string
): Promise<Record<string, string>> {
  const locationCtx = location ? ` in ${location}` : "";
  const prompt = `You are Goatlist's Community Intelligence engine. For the GoatRank question "${title}"${locationCtx}, write one punchy, factual 1-sentence insight for each option using real-world knowledge, cultural context, and community sentiment. Be specific and interesting — not generic.

Options:
${options.map((o, i) => `${i + 1}. ${o}`).join("\n")}

Respond ONLY with a valid JSON object. Keys = exact option names, values = insight strings. No markdown.`;

  const response = await openai.chat.completions.create({
    model: "gpt-5",
    messages: [{ role: "user", content: prompt }],
    max_completion_tokens: 800,
    response_format: { type: "json_object" },
  });

  const raw = response.choices[0]?.message?.content || "{}";
  try {
    return JSON.parse(raw);
  } catch {
    return {};
  }
}

export async function generateLocationInsights(
  location: string,
  battles: Array<{ title: string; options: string[]; leader: string }>
): Promise<{ insights: Record<string, string>; locationSummary: string }> {
  const battleSummary = battles
    .map((b) => `- "${b.title}" — community leader: ${b.leader}`)
    .join("\n");

  const prompt = `You are Goatlist's Community Intelligence engine, synthesizing crowdsourced preference data from ${location}.

Current top GoatRanks:
${battleSummary}

Respond ONLY with a valid JSON object with two keys:
1. "locationSummary": A 1-2 sentence evocative description of ${location}'s food/culture identity based on these rankings.
2. "insights": An object where each key is a battle title (exactly as given) and the value is a 1-sentence insight about why the community chose that leader.

No markdown. JSON only.`;

  const response = await openai.chat.completions.create({
    model: "gpt-5",
    messages: [{ role: "user", content: prompt }],
    max_completion_tokens: 600,
    response_format: { type: "json_object" },
  });

  const raw = response.choices[0]?.message?.content || "{}";
  try {
    return JSON.parse(raw);
  } catch {
    return { insights: {}, locationSummary: "" };
  }
}

export async function generateWelcomeMessage(persona: InfluencerPersona): Promise<string> {
  const welcomeMessages: Record<string, string[]> = {
    food_expert: [
      `Hey there! 👋 I'm ${persona.name}, your local food guide. What are you craving today?`,
      `Welcome! 🍽️ I'm ${persona.name} - ready to help you find the best eats around. What sounds good?`,
      `Hi! I'm ${persona.name}, and I know all the hidden gems in town. Hungry for something specific? 🌟`
    ],
    product_curator: [
      `Hey! 👋 I'm ${persona.name}, and I love finding the best products for every need. What are you shopping for?`,
      `Welcome! ✨ I'm ${persona.name} - let me help you discover amazing products. What's on your list?`,
      `Hi there! I'm ${persona.name}, your personal curator. Looking for something specific? 🎯`
    ],
    community_host: [
      `Hey! 👋 Welcome to Goatlist! I'm ${persona.name}, here to help you get the most out of our community.`,
      `Hi there! 🌟 I'm ${persona.name} - so glad you're here. What can I help you with today?`,
      `Welcome! I'm ${persona.name}, your community guide. Ask me anything about Goatlist! 💫`
    ]
  };

  const options = welcomeMessages[persona.type] || welcomeMessages.community_host;
  return options[Math.floor(Math.random() * options.length)];
}

import goatLogo from '@assets/generated_images/minimalist_logo_icon_for_a_goat.png';
import sneakersImg from '@assets/generated_images/product_image_of_sneakers.png';
import headphonesImg from '@assets/generated_images/product_image_of_headphones.png';
import skincareImg from '@assets/generated_images/product_image_of_skincare_bottle.png';
import bookCafeImg from '@assets/generated_images/lifestyle_shot_of_someone_reading_a_book_in_a_cafe.png';
import movieSceneImg from '@assets/generated_images/cinematic_shot_of_a_movie_scene_for_a_ranking_challenge.png';
import fitnessImg from '@assets/generated_images/fitness_influencer_working_out_for_a_post.png';

export interface User {
  id: string;
  name: string;
  handle: string;
  avatar: string;
  rekoBalance: number;
  isCreator?: boolean;
}

export interface Product {
  id: string;
  name: string;
  price: number;
  image: string;
  brand: string;
  rekoReward: number;
  description: string;
}

export interface Kit {
  id: string;
  title: string;
  description: string;
  creator: User;
  products: Product[];
  likes: number;
  tags: string[];
}

// New interfaces for Feed
export type FeedItemType = 'post' | 'rank_challenge' | 'kit_promo';

export interface GoatRankOption {
  id: string;
  text: string;
  votes: number;
  percentage: number;
}

export interface FeedItem {
  id: string;
  type: FeedItemType;
  author: User;
  content: string;
  image?: string;
  timestamp: string;
  likes: number;
  comments: number;
  // Specific to Rank Challenge
  rankTitle?: string;
  rankOptions?: GoatRankOption[];
  // Specific to Kit Promo
  linkedKit?: Kit;
}

export const currentUser: User = {
  id: 'u1',
  name: 'Alex Rivera',
  handle: '@arivera',
  avatar: 'https://i.pravatar.cc/300?img=8',
  rekoBalance: 450,
};

// ─── Tribes ──────────────────────────────────────────────────────────────────
export const TRIBE_CATEGORIES = [
  "Health & Wellness", "Strength Training", "Running", "Nutrition & Food",
  "Fashion & Style", "Tech & Gadgets", "Books & Learning", "Finance & Investing",
  "Travel", "Gaming", "Music", "Film & TV", "Mindfulness", "Entrepreneurship",
  "Sports", "Cycling", "Yoga & Pilates", "Photography", "Art & Design", "Parenting",
];

export interface TribeMember {
  id: string;
  name: string;
  handle: string;
  avatar: string;
  specialty: string;
  bio: string;
  kitsCount: number;
  followersCount: string;
  isVerified?: boolean;
}

export const tribeMembersMock: TribeMember[] = [
  { id: "tm1", name: "Jordan Spieth", handle: "@jordanspieth", avatar: "https://images.unsplash.com/photo-1500648767791-00dcc994a43e?w=100&h=100&fit=crop&crop=face", specialty: "Sports", bio: "Pro golfer & fitness advocate. Sharing the grind daily.", kitsCount: 8, followersCount: "2.3M", isVerified: true },
  { id: "tm2", name: "Sarah Chen", handle: "@sarahcooks", avatar: "https://images.unsplash.com/photo-1494790108377-be9c29b29330?w=100&h=100&fit=crop&crop=face", specialty: "Nutrition & Food", bio: "Michelin-trained chef turned creator. Healthy food that doesn't suck.", kitsCount: 14, followersCount: "890K", isVerified: true },
  { id: "tm3", name: "Mike Johnson", handle: "@techmikereviews", avatar: "https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=100&h=100&fit=crop&crop=face", specialty: "Tech & Gadgets", bio: "I review every gadget so you don't have to.", kitsCount: 22, followersCount: "1.2M" },
  { id: "tm4", name: "Coach Mav", handle: "@mavfitness", avatar: "https://i.pravatar.cc/300?img=15", specialty: "Strength Training", bio: "NSCA certified. Helping regular people build extraordinary bodies.", kitsCount: 11, followersCount: "340K" },
  { id: "tm5", name: "Dr. Kai Gains", handle: "@drkgains", avatar: "https://i.pravatar.cc/300?img=20", specialty: "Health & Wellness", bio: "Sports medicine physician. Evidence-based performance optimization.", kitsCount: 6, followersCount: "210K", isVerified: true },
  { id: "tm6", name: "Jules Passport", handle: "@julespassport", avatar: "https://i.pravatar.cc/300?img=27", specialty: "Travel", bio: "64 countries. Budget hacks, visa tips, and hidden gems.", kitsCount: 19, followersCount: "560K" },
  { id: "tm7", name: "Cash Clover", handle: "@cashclover", avatar: "https://i.pravatar.cc/300?img=33", specialty: "Finance & Investing", bio: "FIRE movement advocate. From broke at 22 to FI at 34.", kitsCount: 9, followersCount: "420K" },
  { id: "tm8", name: "Dev Diana", handle: "@devdiana", avatar: "https://i.pravatar.cc/300?img=50", specialty: "Tech & Gadgets", bio: "Senior SWE → indie creator. I teach what nobody else will.", kitsCount: 7, followersCount: "188K" },
  { id: "tm9", name: "Olivia Runs", handle: "@oliviaruns", avatar: "https://images.unsplash.com/photo-1438761681033-6461ffad8d80?w=100&h=100&fit=crop&crop=face", specialty: "Running", bio: "Sub-3hr marathoner. Gear reviews, training plans, race recaps.", kitsCount: 12, followersCount: "97K" },
  { id: "tm10", name: "Liam Lifts", handle: "@liamlifts", avatar: "https://images.unsplash.com/photo-1472099645785-5658abf4ff4e?w=100&h=100&fit=crop&crop=face", specialty: "Strength Training", bio: "IPF powerlifter. Technique breakdowns that actually make sense.", kitsCount: 5, followersCount: "145K" },
  { id: "tm11", name: "Zen Priya", handle: "@zenpriya", avatar: "https://images.unsplash.com/photo-1544005313-94ddf0286df2?w=100&h=100&fit=crop&crop=face", specialty: "Mindfulness", bio: "RYT-500 instructor. Breath work, stillness, and morning rituals.", kitsCount: 4, followersCount: "78K" },
  { id: "tm12", name: "Reel Rex", handle: "@reelrex", avatar: "https://i.pravatar.cc/300?img=32", specialty: "Film & TV", bio: "Former Sundance programmer. Curating films most people miss.", kitsCount: 16, followersCount: "233K" },
  { id: "tm13", name: "Page Turner", handle: "@pageturner", avatar: "https://i.pravatar.cc/300?img=35", specialty: "Books & Learning", bio: "Read 200+ books a year. Notes, summaries, and must-reads.", kitsCount: 31, followersCount: "310K" },
  { id: "tm14", name: "Nadia Cycles", handle: "@nadiacycles", avatar: "https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=100&h=100&fit=crop&crop=face", specialty: "Cycling", bio: "Cat 2 road racer. Gear, routes, and everything in between.", kitsCount: 8, followersCount: "62K" },
  { id: "tm15", name: "Flex Founder", handle: "@flexfounder", avatar: "https://images.unsplash.com/photo-1463453091185-61582044d556?w=100&h=100&fit=crop&crop=face", specialty: "Entrepreneurship", bio: "3x founder. Shipped 2, sold 1. Sharing it all unfiltered.", kitsCount: 10, followersCount: "401K" },
  { id: "tm16", name: "AI Archer", handle: "@aiarcher", avatar: "https://i.pravatar.cc/300?img=43", specialty: "Tech & Gadgets", bio: "AI researcher & builder. Cutting through the hype so you don't have to.", kitsCount: 14, followersCount: "527K" },
  { id: "tm17", name: "Nico Nomad", handle: "@niconws", avatar: "https://i.pravatar.cc/300?img=40", specialty: "Travel", bio: "Permanent nomad. 40 countries, 12 visa stamps this year. Working from everywhere.", kitsCount: 21, followersCount: "318K" },
  { id: "tm18", name: "Maya Runs", handle: "@mayaruns", avatar: "https://i.pravatar.cc/300?img=19", specialty: "Running", bio: "Sub-2:55 marathoner. Race recaps, gear reviews, and training plans that actually work.", kitsCount: 16, followersCount: "243K" },
  { id: "tm19", name: "Sam Sprint", handle: "@samsprint", avatar: "https://i.pravatar.cc/300?img=48", specialty: "Sports", bio: "Cyclist, runner, triathlete. If it involves suffering outdoors, I'm in.", kitsCount: 11, followersCount: "189K" },
  { id: "tm20", name: "Vera Vibe", handle: "@veravest", avatar: "https://i.pravatar.cc/300?img=26", specialty: "Fashion & Style", bio: "Style editor turned creator. Quiet luxury, capsule wardrobes, and investment pieces only.", kitsCount: 28, followersCount: "634K", isVerified: true },
  { id: "tm21", name: "Tony Tokens", handle: "@tonytokens", avatar: "https://i.pravatar.cc/300?img=36", specialty: "Finance & Investing", bio: "Former hedge fund analyst. Now I explain money stuff without the jargon.", kitsCount: 7, followersCount: "782K", isVerified: true },
  { id: "tm22", name: "Parent Pete", handle: "@parentpete", avatar: "https://i.pravatar.cc/300?img=39", specialty: "Parenting", bio: "Dad of 3. Finding the good books, toys, and gear so other parents don't have to.", kitsCount: 9, followersCount: "112K" },
  { id: "tm23", name: "Brock BBQ", handle: "@brockbbq", avatar: "https://i.pravatar.cc/300?img=57", specialty: "Nutrition & Food", bio: "Pitmaster. 15 years of low-and-slow. Everything I know about smoke, fire, and meat.", kitsCount: 12, followersCount: "456K" },
  { id: "tm24", name: "Zoe Zero", handle: "@zoezero", avatar: "https://i.pravatar.cc/300?img=62", specialty: "Gaming", bio: "Competitive gamer & content creator. FPS, roguelikes, and anything with a great story.", kitsCount: 6, followersCount: "298K" },
];

export const currentUserTribe = {
  category: "Health & Wellness",
  members: tribeMembersMock,
};

export const products: Product[] = [
  {
    id: 'p1',
    name: 'Air Jordan 1 Retro High',
    price: 180,
    image: sneakersImg,
    brand: 'Nike',
    rekoReward: 50,
    description: 'The classic silhouette that started it all. Premium leather upper with iconic color blocking.',
  },
  {
    id: 'p2',
    name: 'Sony WH-1000XM5',
    price: 348,
    image: headphonesImg,
    brand: 'Sony',
    rekoReward: 120,
    description: 'Industry-leading noise canceling with two processors controlling eight microphones.',
  },
  {
    id: 'p3',
    name: 'Glow Recipe Dew Drops',
    price: 35,
    image: skincareImg,
    brand: 'Glow Recipe',
    rekoReward: 15,
    description: 'First of its kind highlighting skincare + makeup hybrid for an instant glow.',
  },
];

export const creators: User[] = [
  {
    id: 'c1',
    name: 'Jessica Chen',
    handle: '@jessicachen',
    avatar: 'https://i.pravatar.cc/300?img=9',
    rekoBalance: 12000,
    isCreator: true,
  },
  {
    id: 'c2',
    name: 'Marcus Stroman',
    handle: '@marcus_s',
    avatar: 'https://i.pravatar.cc/300?img=6',
    rekoBalance: 8500,
    isCreator: true,
  },
  {
    id: 'c3',
    name: 'Sarah Jenkins',
    handle: '@sarahreads',
    avatar: 'https://i.pravatar.cc/300?img=26',
    rekoBalance: 3200,
    isCreator: false,
  },
];

export const kits: Kit[] = [
  {
    id: 'k1',
    title: 'Streetwear Essentials 2025',
    description: 'My top picks for the upcoming season. Comfort meets style.',
    creator: creators[1],
    products: [products[0], products[1]],
    likes: 1240,
    tags: ['Fashion', 'Streetwear', 'Tech'],
  },
  {
    id: 'k2',
    title: 'Morning Glow Routine',
    description: 'Get that glass skin look with these holy grail products.',
    creator: creators[0],
    products: [products[2]],
    likes: 856,
    tags: ['Beauty', 'Skincare', 'Morning'],
  },
  {
    id: 'k3',
    title: 'WFH Setup Upgrades',
    description: 'Boost your productivity with these desk essentials.',
    creator: creators[1],
    products: [products[1]],
    likes: 2100,
    tags: ['Tech', 'Productivity', 'Office'],
  },
];

export const feedItems: FeedItem[] = [
  {
    id: 'f1',
    type: 'rank_challenge',
    author: creators[2], // Sarah
    content: 'Settling the debate once and for all. Who is the true GOAT director?',
    image: movieSceneImg,
    timestamp: '2h ago',
    likes: 342,
    comments: 89,
    rankTitle: 'GOAT Director',
    rankOptions: [
      { id: 'o1', text: 'Christopher Nolan', votes: 1240, percentage: 45 },
      { id: 'o2', text: 'Quentin Tarantino', votes: 890, percentage: 32 },
      { id: 'o3', text: 'Martin Scorsese', votes: 650, percentage: 23 },
    ]
  },
  {
    id: 'f2',
    type: 'kit_promo',
    author: creators[0], // Jessica
    content: 'Just dropped my new morning routine kit! These products literally saved my skin during fashion week. 💖',
    timestamp: '4h ago',
    likes: 1205,
    comments: 45,
    linkedKit: kits[1]
  },
  {
    id: 'f3',
    type: 'post',
    author: creators[1], // Marcus
    content: 'Nothing beats a Sunday morning workout. What are you guys training today?',
    image: fitnessImg,
    timestamp: '5h ago',
    likes: 892,
    comments: 120,
  },
  {
    id: 'f4',
    type: 'post',
    author: creators[2], // Sarah
    content: 'Currently reading "Project Hail Mary" and I literally cannot put it down. Anyone else read this yet?',
    image: bookCafeImg,
    timestamp: '1d ago',
    likes: 567,
    comments: 230,
  }
];

// ─── Messaging ────────────────────────────────────────────────────────────────
export interface DMMessage {
  id: string;
  senderId: string; // 'me' or participant id
  content: string;
  timestamp: string;
  read: boolean;
}

export type ConvoStatus = 'accepted' | 'pending_received' | 'pending_sent';

export interface DMConversation {
  id: string;
  participant: TribeMember;
  messages: DMMessage[];
  status: ConvoStatus;
  lastMessageAt: string;
  unreadCount: number;
}

export interface PublicComment {
  id: string;
  author: { name: string; handle: string; avatar: string };
  content: string;
  timestamp: string;
  likes: number;
}

export const mockConversations: DMConversation[] = [
  {
    id: 'dm1',
    participant: { id: 'tm2', name: 'Sarah Chen', handle: '@sarahcooks', avatar: 'https://images.unsplash.com/photo-1494790108377-be9c29b29330?w=100&h=100&fit=crop&crop=face', specialty: 'Nutrition & Food', bio: 'Michelin-trained chef turned creator.', kitsCount: 14, followersCount: '890K', isVerified: true },
    status: 'accepted',
    lastMessageAt: '2m ago',
    unreadCount: 2,
    messages: [
      { id: 'm1', senderId: 'tm2', content: 'Hey Alex! Love what you\'ve been posting lately 🔥', timestamp: '10:02 AM', read: true },
      { id: 'm2', senderId: 'me', content: 'Thank you Sarah! Your morning routine kit is insane btw — ordered the Glow Recipe drops', timestamp: '10:05 AM', read: true },
      { id: 'm3', senderId: 'tm2', content: 'Omg yes!! You won\'t regret it. I\'ve been using it for 6 months. Also, are you going to the creator summit next month?', timestamp: '10:08 AM', read: true },
      { id: 'm4', senderId: 'me', content: 'Thinking about it! Is it worth the trip from NYC?', timestamp: '10:12 AM', read: true },
      { id: 'm5', senderId: 'tm2', content: 'Absolutely. Last year\'s was incredible. DM me and I\'ll send you the early bird link 🙌', timestamp: '10:14 AM', read: false },
      { id: 'm6', senderId: 'tm2', content: 'Also just dropped a new Kit — 5 products that changed my skin. Check it out!', timestamp: '2m ago', read: false },
    ],
  },
  {
    id: 'dm2',
    participant: { id: 'tm4', name: 'Coach Mav', handle: '@mavfitness', avatar: 'https://i.pravatar.cc/300?img=15', specialty: 'Strength Training', bio: 'NSCA certified trainer.', kitsCount: 11, followersCount: '340K' },
    status: 'accepted',
    lastMessageAt: '1h ago',
    unreadCount: 0,
    messages: [
      { id: 'm7', senderId: 'me', content: 'Coach — that squat form video you posted is exactly what I needed. Game changer', timestamp: 'Yesterday 6:30 PM', read: true },
      { id: 'm8', senderId: 'tm4', content: 'Glad it helped! Most people skip the hip hinge cue entirely. What\'s your current program?', timestamp: 'Yesterday 7:15 PM', read: true },
      { id: 'm9', senderId: 'me', content: '5/3/1 but I think I\'m stalling on deadlift. Any advice?', timestamp: 'Yesterday 7:18 PM', read: true },
      { id: 'm10', senderId: 'tm4', content: 'Classic 5/3/1 plateau. Try adding Romanian DLs as your main accessory — 4x8 at 60% of your max. Give it 4 weeks.', timestamp: '1h ago', read: true },
    ],
  },
  {
    id: 'dm3',
    participant: { id: 'tm1', name: 'Jordan Spieth', handle: '@jordanspieth', avatar: 'https://images.unsplash.com/photo-1500648767791-00dcc994a43e?w=100&h=100&fit=crop&crop=face', specialty: 'Sports', bio: 'Pro golfer & fitness advocate.', kitsCount: 8, followersCount: '2.3M', isVerified: true },
    status: 'pending_received',
    lastMessageAt: '3h ago',
    unreadCount: 1,
    messages: [
      { id: 'm11', senderId: 'tm1', content: 'Hey Alex — big fan of your GoatRanks content. Would love to collab on a sports kit together. Let me know if you\'re open to it!', timestamp: '3h ago', read: false },
    ],
  },
  {
    id: 'dm4',
    participant: { id: 'tm6', name: 'Jules Passport', handle: '@julespassport', avatar: 'https://i.pravatar.cc/300?img=27', specialty: 'Travel', bio: '64 countries. Budget hacks, visa tips, hidden gems.', kitsCount: 19, followersCount: '560K' },
    status: 'pending_sent',
    lastMessageAt: '5h ago',
    unreadCount: 0,
    messages: [
      { id: 'm12', senderId: 'me', content: 'Jules! Your Tokyo guide saved my entire trip last spring. Working on a travel kit myself and would love your input on what to include. Any chance you\'d take a look?', timestamp: '5h ago', read: false },
    ],
  },
];

export const mockPublicComments: Record<string, PublicComment[]> = {
  f1: [
    { id: 'c1', author: { name: 'Reel Rex', handle: '@reelrex', avatar: 'https://i.pravatar.cc/300?img=32' }, content: 'Scorsese for me, no question. Goodfellas alone is a masterclass.', timestamp: '1h ago', likes: 34 },
    { id: 'c2', author: { name: 'Dev Diana', handle: '@devdiana', avatar: 'https://i.pravatar.cc/300?img=50' }, content: 'Nolan changed filmmaking with Inception. Interstellar still lives in my head rent-free.', timestamp: '2h ago', likes: 21 },
    { id: 'c3', author: { name: 'Jules Passport', handle: '@julespassport', avatar: 'https://i.pravatar.cc/300?img=27' }, content: 'Tarantino is the most ORIGINAL of the three. Dialogue alone is unmatched.', timestamp: '2h ago', likes: 18 },
  ],
  f2: [
    { id: 'c4', author: { name: 'Zen Priya', handle: '@zenpriya', avatar: 'https://images.unsplash.com/photo-1544005313-94ddf0286df2?w=100&h=100&fit=crop&crop=face' }, content: 'Just ordered from this kit! Can\'t wait for the serum to arrive 🧴', timestamp: '3h ago', likes: 12 },
    { id: 'c5', author: { name: 'Olivia Runs', handle: '@oliviaruns', avatar: 'https://images.unsplash.com/photo-1438761681033-6461ffad8d80?w=100&h=100&fit=crop&crop=face' }, content: 'I\'ve been using the face mist for 2 weeks and my skin is literally glowing now', timestamp: '4h ago', likes: 28 },
  ],
  f3: [
    { id: 'c6', author: { name: 'Liam Lifts', handle: '@liamlifts', avatar: 'https://images.unsplash.com/photo-1472099645785-5658abf4ff4e?w=100&h=100&fit=crop&crop=face' }, content: 'Pull day here! Finishing with 200 face pulls because @mavfitness told me to 🙏', timestamp: '5h ago', likes: 44 },
    { id: 'c7', author: { name: 'Coach Mav', handle: '@mavfitness', avatar: 'https://i.pravatar.cc/300?img=15' }, content: '💪 That\'s what I like to see. Don\'t skip the rotator cuff work!', timestamp: '5h ago', likes: 67 },
  ],
  f4: [
    { id: 'c8', author: { name: 'Page Turner', handle: '@pageturner', avatar: 'https://i.pravatar.cc/300?img=35' }, content: 'Read it in 3 days. The ending is PERFECT. No spoilers but wow.', timestamp: '20h ago', likes: 89 },
    { id: 'c9', author: { name: 'Cash Clover', handle: '@cashclover', avatar: 'https://i.pravatar.cc/300?img=33' }, content: 'On my list for this month! Thanks for the nudge Sarah 📚', timestamp: '22h ago', likes: 11 },
  ],
};

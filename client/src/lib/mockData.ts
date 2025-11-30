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
  avatar: 'https://api.dicebear.com/7.x/avataaars/svg?seed=Alex',
  rekoBalance: 450,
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
    avatar: 'https://api.dicebear.com/7.x/avataaars/svg?seed=Jessica',
    rekoBalance: 12000,
    isCreator: true,
  },
  {
    id: 'c2',
    name: 'Marcus Stroman',
    handle: '@marcus_s',
    avatar: 'https://api.dicebear.com/7.x/avataaars/svg?seed=Marcus',
    rekoBalance: 8500,
    isCreator: true,
  },
  {
    id: 'c3',
    name: 'Sarah Jenkins',
    handle: '@sarahreads',
    avatar: 'https://api.dicebear.com/7.x/avataaars/svg?seed=Sarah',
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

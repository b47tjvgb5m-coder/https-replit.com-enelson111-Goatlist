import goatLogo from '@assets/generated_images/minimalist_logo_icon_for_a_goat.png';
import sneakersImg from '@assets/generated_images/product_image_of_sneakers.png';
import headphonesImg from '@assets/generated_images/product_image_of_headphones.png';
import skincareImg from '@assets/generated_images/product_image_of_skincare_bottle.png';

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

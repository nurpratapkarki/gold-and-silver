export type Product = {
  id: string;
  name: string;
  metal: 'gold' | 'silver';
  category: 'Rings' | 'Necklaces' | 'Bracelets' | 'Earrings' | 'Coins' | 'Bars';
  image: any;
  weight: number; // in grams
  purity: 0.75 | 0.916 | 0.995 | 0.999; // 18K, 22K, 99.5, 99.9
  making: number; // making charges flat
  priceHint?: string;
};

export const products: Product[] = [
  {
    id: 'g-ring-1',
    name: '18K Classic Gold Ring',
    metal: 'gold',
    category: 'Rings',
    image: { uri: 'https://images.unsplash.com/photo-1515562141207-7a88fb7ce338?q=80&w=800&auto=format&fit=crop' },
    weight: 6.2,
    purity: 0.75,
    making: 120,
  },
  {
    id: 'g-neck-1',
    name: '22K Royal Necklace',
    metal: 'gold',
    category: 'Necklaces',
    image: { uri: 'https://images.unsplash.com/photo-1515562141207-7a88fb7ce338?q=80&w=800&auto=format&fit=crop' },
    weight: 24.8,
    purity: 0.916,
    making: 520,
  },
  {
    id: 's-ear-1',
    name: 'Sterling Silver Earrings',
    metal: 'silver',
    category: 'Earrings',
    image: { uri: 'https://images.unsplash.com/photo-1515562141207-7a88fb7ce338?q=80&w=800&auto=format&fit=crop' },
    weight: 4.1,
    purity: 0.995,
    making: 40,
  },
  {
    id: 's-brace-1',
    name: 'Silver Minimal Bracelet',
    metal: 'silver',
    category: 'Bracelets',
    image: { uri: 'https://images.unsplash.com/photo-1515562141207-7a88fb7ce338?q=80&w=800&auto=format&fit=crop' },
    weight: 10.2,
    purity: 0.995,
    making: 65,
  },
  {
    id: 'g-coin-1',
    name: '24K Gold Coin 10g',
    metal: 'gold',
    category: 'Coins',
    image: { uri: 'https://images.unsplash.com/photo-1515562141207-7a88fb7ce338?q=80&w=800&auto=format&fit=crop' },
    weight: 10,
    purity: 0.999,
    making: 30,
  },
  {
    id: 's-bar-1',
    name: 'Silver Bar 100g',
    metal: 'silver',
    category: 'Bars',
    image: { uri: 'https://images.unsplash.com/photo-1515562141207-7a88fb7ce338?q=80&w=800&auto=format&fit=crop' },
    weight: 100,
    purity: 0.995,
    making: 100,
  },
  {
    id: 'g-ring-2',
    name: '22K Floral Ring',
    metal: 'gold',
    category: 'Rings',
    image: { uri: 'https://images.unsplash.com/photo-1515562141207-7a88fb7ce338?q=80&w=800&auto=format&fit=crop' },
    weight: 7.4,
    purity: 0.916,
    making: 140,
  },
  {
    id: 'g-neck-2',
    name: '18K Diamond Pendant',
    metal: 'gold',
    category: 'Necklaces',
    image: { uri: 'https://images.unsplash.com/photo-1515562141207-7a88fb7ce338?q=80&w=800&auto=format&fit=crop' },
    weight: 12.2,
    purity: 0.75,
    making: 260,
  },
  {
    id: 'g-brace-1',
    name: '22K Heritage Bracelet',
    metal: 'gold',
    category: 'Bracelets',
    image: { uri: 'https://images.unsplash.com/photo-1522335789203-aabd1fc54bc9?q=80&w=800&auto=format&fit=crop' },
    weight: 18.5,
    purity: 0.916,
    making: 310,
  },
  {
    id: 'g-ear-1',
    name: '18K Hoop Earrings',
    metal: 'gold',
    category: 'Earrings',
    image: { uri: 'https://images.unsplash.com/photo-1520975916090-3105956dac38?q=80&w=800&auto=format&fit=crop' },
    weight: 5.3,
    purity: 0.75,
    making: 110,
  },
  {
    id: 'g-coin-2',
    name: '24K Gold Coin 20g',
    metal: 'gold',
    category: 'Coins',
    image: { uri: 'https://images.unsplash.com/photo-1621267984807-2637f7bfc88b?q=80&w=800&auto=format&fit=crop' },
    weight: 20,
    purity: 0.999,
    making: 45,
  },
  {
    id: 's-ring-1',
    name: 'Silver Halo Ring',
    metal: 'silver',
    category: 'Rings',
    image: { uri: 'https://images.unsplash.com/photo-1522335789203-aabd1fc54bc9?q=80&w=800&auto=format&fit=crop' },
    weight: 5.1,
    purity: 0.995,
    making: 55,
  },
  {
    id: 's-neck-1',
    name: 'Silver Pearl Necklace',
    metal: 'silver',
    category: 'Necklaces',
    image: { uri: 'https://images.unsplash.com/photo-1599643477972-ae3a0d1a9f89?q=80&w=800&auto=format&fit=crop' },
    weight: 16.4,
    purity: 0.995,
    making: 120,
  },
  {
    id: 's-ear-2',
    name: 'Silver Drop Earrings',
    metal: 'silver',
    category: 'Earrings',
    image: { uri: 'https://images.unsplash.com/photo-1523275335684-37898b6baf30?q=80&w=800&auto=format&fit=crop' },
    weight: 3.6,
    purity: 0.995,
    making: 45,
  },
  {
    id: 's-brace-2',
    name: 'Silver Cuff Bracelet',
    metal: 'silver',
    category: 'Bracelets',
    image: { uri: 'https://images.unsplash.com/photo-1577041247357-7b1b3921f07b?q=80&w=800&auto=format&fit=crop' },
    weight: 22.7,
    purity: 0.995,
    making: 95,
  },
  {
    id: 's-bar-2',
    name: 'Silver Bar 250g',
    metal: 'silver',
    category: 'Bars',
    image: { uri: 'https://images.unsplash.com/photo-1610375461246-b9d3a661d6a2?q=80&w=800&auto=format&fit=crop' },
    weight: 250,
    purity: 0.995,
    making: 180,
  },
];

export const categories = {
  gold: ['Rings', 'Necklaces', 'Bracelets', 'Earrings', 'Coins'] as const,
  silver: ['Rings', 'Necklaces', 'Bracelets', 'Earrings', 'Coins', 'Bars'] as const,
};

export type Metal = keyof typeof categories;


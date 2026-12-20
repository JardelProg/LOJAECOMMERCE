export type Gender = 'women' | 'men';

export type FlavourId =
  | 'pistachio'
  | 'strawberry'
  | 'lemon'
  | 'blueberry'
  | 'peach';

export type CategoryId =
  | 'outerwear'
  | 'knitwear'
  | 'tailoring'
  | 'bottoms'
  | 'shoes';

export type WardrobeSlot = 'top' | 'bottom' | 'shoes';

export type GarmentShape =
  | 'cable-knit'
  | 'boucle-jacket'
  | 'suede-bomber'
  | 'tailored-blazer'
  | 'corduroy-jacket'
  | 'overshirt'
  | 'knit-polo'
  | 'cardigan'
  | 'sweatshirt'
  | 'poplin-shirt'
  | 'blouse'
  | 'wool-coat'
  | 'wide-trousers'
  | 'pleated-trousers'
  | 'denim'
  | 'maxi-skirt'
  | 'mini-skirt'
  | 'slingback'
  | 'loafer'
  | 'ballet-flat'
  | 'derby'
  | 'mule'
  | 'sneaker';

export interface Product {
  id: string;
  name: string;
  category: CategoryId;
  slot: WardrobeSlot;
  genders: Gender[];
  price: number;
  colourName: string;
  colourHex: string;
  secondaryHex?: string;
  flavour: FlavourId;
  mill: string;
  composition: string;
  description: string;
  shape: GarmentShape;
  image?: string;
  isNew?: boolean;
  sizes: string[];
}

export interface FlavourTheme {
  id: FlavourId;
  label: string;
  bg: string;
  textAccent: string;
  wordmarkColor: string;
  description: string;
  pieceCountLabel: string;
}

export interface CategoryMeta {
  id: CategoryId;
  title: string;
  flavour: FlavourId;
  pieceCount: number;
  featuredProductId: string;
  origin: string;
}

export interface LookItem {
  id: FlavourId;
  title: string;
  description: string;
  flavour: FlavourId;
  productIds: [string, string, string];
  hotspotX: number; // percent
  hotspotY: number; // percent
}

export interface ReceiptReview {
  id: string;
  orderId: string;
  date: string;
  items: { name: string; price: number }[];
  quote: string;
  author: string;
  city: string;
}

export interface BagItem {
  productId: string;
  size: string;
  quantity: number;
}

export interface MillInfo {
  name: string;
  town: string;
  craft: string;
  since: string;
  generation: string;
}

export interface ColourSwatch {
  id: string;
  name: string;
  hex: string;
  piecesCount: number;
  note: string;
}

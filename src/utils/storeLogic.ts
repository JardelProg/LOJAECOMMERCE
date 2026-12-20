import type { BagItem, Gender, Product } from '../types/store';

export const FREE_DELIVERY_THRESHOLD = 200;

export function formatCurrency(amount: number): string {
  return `€${Math.round(amount).toLocaleString('en-IE')}`;
}

export function getWardrobePool(
  products: Product[],
  gender: Gender,
  slot: 'top' | 'bottom' | 'shoes'
): Product[] {
  return products.filter(
    (product) => product.slot === slot && product.genders.includes(gender)
  );
}

export function wrapIndex(index: number, length: number): number {
  if (length <= 0) return 0;
  return ((index % length) + length) % length;
}

export function calculateLookTotal(items: (Product | undefined)[]): number {
  return items.reduce((sum, item) => sum + (item ? item.price : 0), 0);
}

export function pickShuffledOutfit(
  topsCount: number,
  bottomsCount: number,
  shoesCount: number,
  current: { top: number; bottom: number; shoes: number },
  randomFn: () => number = Math.random
): { top: number; bottom: number; shoes: number } {
  const nextIndex = (count: number, avoid: number): number => {
    if (count <= 1) return 0;
    let candidate = Math.floor(randomFn() * count);
    if (candidate === avoid) {
      candidate = (candidate + 1) % count;
    }
    return candidate;
  };

  return {
    top: nextIndex(topsCount, current.top),
    bottom: nextIndex(bottomsCount, current.bottom),
    shoes: nextIndex(shoesCount, current.shoes),
  };
}

export function addItemToBag(
  bag: BagItem[],
  productId: string,
  size: string
): BagItem[] {
  const existingIndex = bag.findIndex(
    (item) => item.productId === productId && item.size === size
  );
  if (existingIndex === -1) {
    return [...bag, { productId, size, quantity: 1 }];
  }
  return bag.map((item, idx) =>
    idx === existingIndex ? { ...item, quantity: item.quantity + 1 } : item
  );
}

export function addLookToBag(
  bag: BagItem[],
  items: { productId: string; size: string }[]
): BagItem[] {
  return items.reduce(
    (acc, entry) => addItemToBag(acc, entry.productId, entry.size),
    bag
  );
}

export function updateBagQuantity(
  bag: BagItem[],
  productId: string,
  size: string,
  delta: number
): BagItem[] {
  return bag
    .map((item) => {
      if (item.productId === productId && item.size === size) {
        return { ...item, quantity: item.quantity + delta };
      }
      return item;
    })
    .filter((item) => item.quantity > 0);
}

export function removeBagItem(
  bag: BagItem[],
  productId: string,
  size: string
): BagItem[] {
  return bag.filter(
    (item) => !(item.productId === productId && item.size === size)
  );
}

export function calculateBagSummary(
  bag: BagItem[],
  products: Product[],
  freeDeliveryThreshold: number = FREE_DELIVERY_THRESHOLD
): {
  itemCount: number;
  subtotal: number;
  remainingForFreeDelivery: number;
  freeDeliveryProgress: number;
  qualifiesForFreeDelivery: boolean;
} {
  const productMap = new Map(products.map((p) => [p.id, p]));
  let itemCount = 0;
  let subtotal = 0;

  for (const entry of bag) {
    const product = productMap.get(entry.productId);
    if (!product) continue;
    itemCount += entry.quantity;
    subtotal += product.price * entry.quantity;
  }

  const remainingForFreeDelivery = Math.max(0, freeDeliveryThreshold - subtotal);
  const freeDeliveryProgress = Math.min(
    100,
    Math.round((subtotal / freeDeliveryThreshold) * 100)
  );

  return {
    itemCount,
    subtotal,
    remainingForFreeDelivery,
    freeDeliveryProgress,
    qualifiesForFreeDelivery: subtotal >= freeDeliveryThreshold && subtotal > 0,
  };
}

export function filterProducts(
  products: Product[],
  filters: {
    query?: string;
    gender?: Gender | 'all';
    category?: string;
    colour?: string;
    onlyNew?: boolean;
  }
): Product[] {
  const q = (filters.query ?? '').trim().toLowerCase();

  return products.filter((product) => {
    if (
      filters.gender &&
      filters.gender !== 'all' &&
      !product.genders.includes(filters.gender)
    ) {
      return false;
    }
    if (
      filters.category &&
      filters.category !== 'all' &&
      product.category !== filters.category
    ) {
      return false;
    }
    if (
      filters.colour &&
      filters.colour !== 'all' &&
      product.colourName.toLowerCase() !== filters.colour.toLowerCase()
    ) {
      return false;
    }
    if (filters.onlyNew && !product.isNew) {
      return false;
    }
    if (q) {
      const haystack = [
        product.name,
        product.colourName,
        product.category,
        product.mill,
        product.flavour,
        product.composition,
      ]
        .join(' ')
        .toLowerCase();
      return haystack.includes(q);
    }
    return true;
  });
}

export function validateNewsletterEmail(email: string): boolean {
  const trimmed = email.trim();
  if (!trimmed) return false;
  return /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(trimmed);
}

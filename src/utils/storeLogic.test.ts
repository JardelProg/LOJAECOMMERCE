import test from 'node:test';
import assert from 'node:assert/strict';
import {
  addItemToBag,
  addLookToBag,
  calculateBagSummary,
  calculateLookTotal,
  filterProducts,
  formatCurrency,
  pickShuffledOutfit,
  removeBagItem,
  updateBagQuantity,
  validateNewsletterEmail,
  wrapIndex,
} from './storeLogic';
import type { Product } from '../types/store';

const sampleProducts: Product[] = [
  {
    id: 'p1',
    name: 'Cable crewneck',
    category: 'knitwear',
    slot: 'top',
    genders: ['women', 'men'],
    price: 240,
    colourName: 'Ecru',
    colourHex: '#efe9dd',
    flavour: 'peach',
    mill: 'Malhas Vilar',
    composition: '100% Merino',
    description: 'Warm knit',
    shape: 'cable-knit',
    isNew: true,
    sizes: ['S', 'M', 'L'],
  },
  {
    id: 'p2',
    name: 'Pleated trousers',
    category: 'bottoms',
    slot: 'bottom',
    genders: ['women'],
    price: 195,
    colourName: 'Oat',
    colourHex: '#dfd5c5',
    flavour: 'lemon',
    mill: 'Confecções Lima',
    composition: 'Wool blend',
    description: 'Tailored drape',
    shape: 'pleated-trousers',
    isNew: false,
    sizes: ['36', '38', '40'],
  },
  {
    id: 'p3',
    name: 'Kitten slingback',
    category: 'shoes',
    slot: 'shoes',
    genders: ['women'],
    price: 290,
    colourName: 'Ink',
    colourHex: '#1d1e22',
    flavour: 'strawberry',
    mill: 'Atelier Douro',
    composition: 'Italian calfskin',
    description: 'Pointed flat heel',
    shape: 'slingback',
    isNew: true,
    sizes: ['37', '38', '39'],
  },
];

test('formatCurrency formats integer euro prices cleanly', () => {
  assert.equal(formatCurrency(240), '€240');
  assert.equal(formatCurrency(1250), '€1,250');
});

test('wrapIndex wraps positive and negative indices safely', () => {
  assert.equal(wrapIndex(0, 5), 0);
  assert.equal(wrapIndex(-1, 5), 4);
  assert.equal(wrapIndex(5, 5), 0);
  assert.equal(wrapIndex(7, 5), 2);
  assert.equal(wrapIndex(2, 0), 0);
});

test('calculateLookTotal sums present items', () => {
  assert.equal(calculateLookTotal(sampleProducts), 725);
  assert.equal(calculateLookTotal([sampleProducts[0], undefined, sampleProducts[2]]), 530);
});

test('pickShuffledOutfit avoids repeating current index when pool > 1', () => {
  const result = pickShuffledOutfit(
    4,
    3,
    2,
    { top: 0, bottom: 0, shoes: 0 },
    () => 0
  );
  assert.deepEqual(result, { top: 1, bottom: 1, shoes: 1 });
});

test('bag operations handle add, bundle look, qty update, remove, and summary', () => {
  let bag = addItemToBag([], 'p2', '38');
  assert.equal(bag.length, 1);
  assert.equal(bag[0].quantity, 1);

  // Under €200 threshold
  let summary = calculateBagSummary(bag, sampleProducts, 200);
  assert.equal(summary.itemCount, 1);
  assert.equal(summary.subtotal, 195);
  assert.equal(summary.remainingForFreeDelivery, 5);
  assert.equal(summary.qualifiesForFreeDelivery, false);

  // Adding same item increments quantity
  bag = addItemToBag(bag, 'p2', '38');
  assert.equal(bag[0].quantity, 2);

  // Bundle look adds all pieces
  bag = addLookToBag(bag, [
    { productId: 'p1', size: 'M' },
    { productId: 'p3', size: '38' },
  ]);
  summary = calculateBagSummary(bag, sampleProducts, 200);
  assert.equal(summary.itemCount, 4);
  assert.equal(summary.subtotal, 195 * 2 + 240 + 290);
  assert.equal(summary.qualifiesForFreeDelivery, true);
  assert.equal(summary.remainingForFreeDelivery, 0);

  // Quantity decrement to zero removes entry
  bag = updateBagQuantity(bag, 'p1', 'M', -1);
  assert.equal(bag.find((i) => i.productId === 'p1'), undefined);

  // Explicit remove
  bag = removeBagItem(bag, 'p3', '38');
  assert.equal(bag.length, 1);
});

test('filterProducts filters by gender, category, new flag, colour, and query', () => {
  assert.equal(filterProducts(sampleProducts, { gender: 'men' }).length, 1);
  assert.equal(filterProducts(sampleProducts, { category: 'shoes' }).length, 1);
  assert.equal(filterProducts(sampleProducts, { onlyNew: true }).length, 2);
  assert.equal(filterProducts(sampleProducts, { colour: 'ecru' }).length, 1);
  assert.equal(filterProducts(sampleProducts, { query: 'calfskin' }).length, 1);
  assert.equal(filterProducts(sampleProducts, { query: 'nonexistent' }).length, 0);
});

test('validateNewsletterEmail validates standard email syntax', () => {
  assert.equal(validateNewsletterEmail('amira@example.com'), true);
  assert.equal(validateNewsletterEmail('  sofia.m@halcy.pt  '), true);
  assert.equal(validateNewsletterEmail(''), false);
  assert.equal(validateNewsletterEmail('not-an-email'), false);
  assert.equal(validateNewsletterEmail('user@domain'), false);
});

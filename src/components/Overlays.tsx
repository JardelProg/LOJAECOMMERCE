import { Check, Minus, Plus, Search, Trash2, X } from 'lucide-react';
import { useEffect, useState } from 'react';
import { FLAVOUR_THEMES, PRODUCTS, getProductById } from '../data/catalog';
import type { BagItem, CategoryId, Gender, Product } from '../types/store';
import {
  FREE_DELIVERY_THRESHOLD,
  calculateBagSummary,
  filterProducts,
  formatCurrency,
} from '../utils/storeLogic';
import { GarmentVisual } from './GarmentVisual';

// --- BAG DRAWER ---
interface BagDrawerProps {
  open: boolean;
  bag: BagItem[];
  onClose: () => void;
  onUpdateQty: (productId: string, size: string, delta: number) => void;
  onRemoveItem: (productId: string, size: string) => void;
  onClearBag: () => void;
  onOpenCatalog: () => void;
}

export function BagDrawer({
  open,
  bag,
  onClose,
  onUpdateQty,
  onRemoveItem,
  onClearBag,
  onOpenCatalog,
}: BagDrawerProps) {
  const [orderConfirmed, setOrderConfirmed] = useState<string | null>(null);

  useEffect(() => {
    if (!open) {
      setOrderConfirmed(null);
    }
  }, [open]);

  if (!open) return null;

  const summary = calculateBagSummary(bag, PRODUCTS, FREE_DELIVERY_THRESHOLD);

  const handleCheckout = () => {
    const orderNum = `G-${2200 + bag.length * 17}`;
    setOrderConfirmed(orderNum);
    onClearBag();
  };

  return (
    <div
      className="fixed inset-0 z-50 flex justify-end"
      role="dialog"
      aria-modal="true"
      aria-label="Your bag"
    >
      <div
        className="absolute inset-0 bg-black/35 backdrop-blur-[2px]"
        onClick={onClose}
      />
      <aside className="relative z-10 w-full max-w-[440px] bg-[#faf9f5] h-full flex flex-col shadow-2xl">
        {/* Header */}
        <div className="px-6 py-5 border-b border-[#141416]/10 flex items-center justify-between">
          <h2
            className="text-[22px] font-bold tracking-[-0.03em] text-[#141416]"
            style={{ fontFamily: 'var(--font-display)' }}
          >
            Your bag ({summary.itemCount})
          </h2>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close bag"
            className="w-9 h-9 rounded-full hover:bg-[#141416]/6 flex items-center justify-center cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Free delivery meter */}
        <div className="px-6 py-3.5 bg-[#f2efe8] border-b border-[#141416]/8">
          <p className="text-[12.5px] font-medium text-[#141416]/80">
            {summary.qualifiesForFreeDelivery
              ? 'Free delivery unlocked.'
              : `${formatCurrency(summary.remainingForFreeDelivery)} away from free delivery`}
          </p>
          <div className="mt-2 h-1.5 w-full rounded-full bg-[#141416]/10 overflow-hidden">
            <div
              className="h-full bg-[#141416] transition-all duration-300"
              style={{ width: `${summary.freeDeliveryProgress}%` }}
            />
          </div>
        </div>

        {/* Content */}
        <div className="flex-1 overflow-y-auto px-6 py-5">
          {orderConfirmed ? (
            <div className="h-full flex flex-col items-center justify-center text-center py-12">
              <div className="w-12 h-12 rounded-full bg-[#d9e9c4] text-[#141416] flex items-center justify-center mb-4">
                <Check className="w-6 h-6" />
              </div>
              <h3
                className="text-[22px] font-bold tracking-[-0.03em]"
                style={{ fontFamily: 'var(--font-display)' }}
              >
                Order {orderConfirmed} confirmed
              </h3>
              <p className="mt-2 text-[14px] text-[#141416]/65 max-w-[280px]">
                Packed plastic-free in Porto & Milan. Estimated delivery in 2–4
                business days.
              </p>
              <button
                type="button"
                onClick={onClose}
                className="mt-6 px-6 py-2.5 rounded-full bg-[#141416] text-white text-[13px] font-semibold cursor-pointer"
              >
                Continue browsing
              </button>
            </div>
          ) : bag.length === 0 ? (
            <div className="h-full flex flex-col items-center justify-center text-center py-12">
              <p className="text-[15px] text-[#141416]/65">
                Nothing scooped yet.
              </p>
              <button
                type="button"
                onClick={() => {
                  onClose();
                  onOpenCatalog();
                }}
                className="mt-5 px-6 py-2.5 rounded-full bg-[#141416] text-white text-[13px] font-semibold hover:bg-[#2a2a30] transition-colors cursor-pointer"
              >
                Find something
              </button>
            </div>
          ) : (
            <ul className="space-y-4">
              {bag.map((entry) => {
                const product = getProductById(entry.productId);
                if (!product) return null;
                const theme = FLAVOUR_THEMES[product.flavour];

                return (
                  <li
                    key={`${entry.productId}-${entry.size}`}
                    className="flex gap-4 pb-4 border-b border-[#141416]/8"
                  >
                    <div
                      className="w-20 h-20 rounded-xl p-2 shrink-0 flex items-center justify-center"
                      style={{ backgroundColor: theme.bg }}
                    >
                      <GarmentVisual product={product} />
                    </div>
                    <div className="flex-1 min-w-0 flex flex-col justify-between">
                      <div className="flex items-start justify-between gap-2">
                        <div className="min-w-0">
                          <h3 className="text-[14px] font-semibold text-[#141416] truncate">
                            {product.name}
                          </h3>
                          <p className="text-[12px] text-[#141416]/60">
                            {product.colourName} · Size {entry.size}
                          </p>
                        </div>
                        <span className="text-[14px] font-semibold tabular-nums shrink-0">
                          {formatCurrency(product.price * entry.quantity)}
                        </span>
                      </div>
                      <div className="mt-2 flex items-center justify-between">
                        <div className="inline-flex items-center border border-[#141416]/15 rounded-full">
                          <button
                            type="button"
                            aria-label={`Decrease quantity of ${product.name}`}
                            onClick={() =>
                              onUpdateQty(entry.productId, entry.size, -1)
                            }
                            className="w-7 h-7 flex items-center justify-center hover:bg-[#141416]/5 rounded-l-full cursor-pointer"
                          >
                            <Minus className="w-3 h-3" />
                          </button>
                          <span className="px-2.5 text-[12.5px] font-semibold tabular-nums">
                            {entry.quantity}
                          </span>
                          <button
                            type="button"
                            aria-label={`Increase quantity of ${product.name}`}
                            onClick={() =>
                              onUpdateQty(entry.productId, entry.size, 1)
                            }
                            className="w-7 h-7 flex items-center justify-center hover:bg-[#141416]/5 rounded-r-full cursor-pointer"
                          >
                            <Plus className="w-3 h-3" />
                          </button>
                        </div>
                        <button
                          type="button"
                          aria-label={`Remove ${product.name}`}
                          onClick={() => onRemoveItem(entry.productId, entry.size)}
                          className="p-1.5 text-[#141416]/50 hover:text-[#6d1e2b] cursor-pointer"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                    </div>
                  </li>
                );
              })}
            </ul>
          )}
        </div>

        {/* Footer subtotal & checkout */}
        {!orderConfirmed && bag.length > 0 && (
          <div className="px-6 py-5 border-t border-[#141416]/10 bg-[#f6f5f2]">
            <div className="flex items-baseline justify-between mb-1">
              <span className="text-[14px] text-[#141416]/70">Subtotal</span>
              <span
                className="text-[22px] font-bold tabular-nums text-[#141416]"
                style={{ fontFamily: 'var(--font-display)' }}
              >
                {formatCurrency(summary.subtotal)}
              </span>
            </div>
            <p className="text-[12px] text-[#141416]/55 mb-4">
              {summary.qualifiesForFreeDelivery
                ? 'Complimentary express shipping included.'
                : 'Shipping calculated at checkout (€12 standard).'}
            </p>
            <button
              type="button"
              onClick={handleCheckout}
              className="w-full h-12 rounded-full bg-[#141416] text-white text-[14px] font-semibold hover:bg-[#2a2a30] transition-colors cursor-pointer"
            >
              Place demo order
            </button>
          </div>
        )}
      </aside>
    </div>
  );
}

// --- PRODUCT QUICK-VIEW / PDP MODAL ---
interface ProductModalProps {
  product: Product | null;
  onClose: () => void;
  onAddToBag: (product: Product, size: string) => void;
}

export function ProductModal({
  product,
  onClose,
  onAddToBag,
}: ProductModalProps) {
  const [selectedSize, setSelectedSize] = useState('');

  useEffect(() => {
    if (product) {
      setSelectedSize(product.sizes[Math.floor(product.sizes.length / 2)] ?? product.sizes[0]);
    }
  }, [product]);

  if (!product) return null;

  const theme = FLAVOUR_THEMES[product.flavour];

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4"
      role="dialog"
      aria-modal="true"
      aria-label={product.name}
    >
      <div
        className="absolute inset-0 bg-black/40 backdrop-blur-[2px]"
        onClick={onClose}
      />
      <div className="relative z-10 w-full max-w-[780px] rounded-[28px] overflow-hidden bg-[#faf9f5] grid grid-cols-1 md:grid-cols-2 shadow-2xl max-h-[90vh]">
        <button
          type="button"
          onClick={onClose}
          aria-label="Close product details"
          className="absolute top-4 right-4 z-20 w-9 h-9 rounded-full bg-white/85 hover:bg-white flex items-center justify-center shadow-sm cursor-pointer"
        >
          <X className="w-4 h-4" />
        </button>

        {/* Left: pastel product showcase */}
        <div
          className="p-8 md:p-10 flex items-center justify-center min-h-[260px]"
          style={{ backgroundColor: theme.bg }}
        >
          <div className="w-56 h-56 sm:w-64 sm:h-64">
            <GarmentVisual product={product} />
          </div>
        </div>

        {/* Right: contiguous purchase module */}
        <div className="p-6 md:p-8 flex flex-col justify-between overflow-y-auto">
          <div>
            <div className="text-[12px] text-[#141416]/55">
              {product.mill}
            </div>
            <h2
              className="mt-1 text-[28px] font-bold tracking-[-0.035em] text-[#141416] leading-tight"
              style={{ fontFamily: 'var(--font-display)' }}
            >
              {product.name}
            </h2>
            <div className="mt-1 text-[20px] font-bold tabular-nums text-[#141416]">
              {formatCurrency(product.price)}
            </div>

            <div className="mt-4 flex items-center gap-2 text-[13px] text-[#141416]/75">
              <span
                className="w-3.5 h-3.5 rounded-full border border-[#141416]/20"
                style={{ backgroundColor: product.colourHex }}
              />
              <span>{product.colourName}</span>
              <span aria-hidden="true">·</span>
              <span>{product.composition}</span>
            </div>

            <p className="mt-4 text-[13.5px] leading-[1.55] text-[#141416]/72">
              {product.description}
            </p>

            {/* Size picker */}
            <div className="mt-6">
              <div className="text-[12.5px] font-semibold text-[#141416] mb-2.5">
                Select size
              </div>
              <div className="flex flex-wrap gap-2">
                {product.sizes.map((size) => (
                  <button
                    key={size}
                    type="button"
                    onClick={() => setSelectedSize(size)}
                    className={`min-w-[44px] h-10 px-3 rounded-full text-[13px] font-semibold transition-colors cursor-pointer ${
                      selectedSize === size
                        ? 'bg-[#141416] text-white'
                        : 'bg-[#141416]/6 text-[#141416] hover:bg-[#141416]/12'
                    }`}
                  >
                    {size}
                  </button>
                ))}
              </div>
            </div>
          </div>

          <button
            type="button"
            onClick={() => {
              onAddToBag(product, selectedSize);
              onClose();
            }}
            className="mt-7 w-full h-12 rounded-full bg-[#141416] text-white text-[14px] font-semibold hover:bg-[#2a2a30] transition-colors cursor-pointer"
          >
            Add to bag · {formatCurrency(product.price)}
          </button>
        </div>
      </div>
    </div>
  );
}

// --- CATALOG DRAWER ---
interface CatalogDrawerProps {
  state: {
    open: boolean;
    title: string;
    gender: Gender | 'all';
    category: CategoryId | 'all';
    colour: string;
    onlyNew: boolean;
  };
  onClose: () => void;
  onUpdateFilter: (patch: Partial<CatalogDrawerProps['state']>) => void;
  onSelectProduct: (product: Product) => void;
}

export function CatalogDrawer({
  state,
  onClose,
  onUpdateFilter,
  onSelectProduct,
}: CatalogDrawerProps) {
  if (!state.open) return null;

  const filtered = filterProducts(PRODUCTS, {
    gender: state.gender,
    category: state.category,
    colour: state.colour,
    onlyNew: state.onlyNew,
  });

  return (
    <div
      className="fixed inset-0 z-50 flex justify-end"
      role="dialog"
      aria-modal="true"
      aria-label={state.title}
    >
      <div
        className="absolute inset-0 bg-black/35 backdrop-blur-[2px]"
        onClick={onClose}
      />
      <aside className="relative z-10 w-full max-w-[760px] bg-[#f7f3ec] h-full flex flex-col shadow-2xl">
        <div className="px-6 py-5 border-b border-[#141416]/10 flex items-center justify-between gap-4">
          <div>
            <h2
              className="text-[24px] font-bold tracking-[-0.03em] text-[#141416]"
              style={{ fontFamily: 'var(--font-display)' }}
            >
              {state.title}
            </h2>
            <p className="text-[12.5px] text-[#141416]/60 tabular-nums">
              {filtered.length} pieces
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close catalog"
            className="w-9 h-9 rounded-full hover:bg-[#141416]/6 flex items-center justify-center cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Interactive filter bar */}
        <div className="px-6 py-3.5 border-b border-[#141416]/8 flex flex-wrap items-center gap-2">
          {(['all', 'women', 'men'] as const).map((g) => (
            <button
              key={g}
              type="button"
              onClick={() => onUpdateFilter({ gender: g })}
              className={`px-3.5 py-1.5 rounded-full text-[12.5px] font-medium capitalize cursor-pointer ${
                state.gender === g
                  ? 'bg-[#141416] text-white'
                  : 'bg-white text-[#141416]/75 hover:text-[#141416]'
              }`}
            >
              {g === 'all' ? 'All' : g}
            </button>
          ))}
          <span className="w-px h-4 bg-[#141416]/15 mx-1" aria-hidden="true" />
          {(
            [
              ['all', 'Everything'],
              ['outerwear', 'Outerwear'],
              ['knitwear', 'Knitwear'],
              ['tailoring', 'Tailoring'],
              ['bottoms', 'Trousers & Skirts'],
              ['shoes', 'Shoes'],
            ] as const
          ).map(([id, label]) => (
            <button
              key={id}
              type="button"
              onClick={() =>
                onUpdateFilter({ category: id, colour: 'all', onlyNew: false })
              }
              className={`px-3.5 py-1.5 rounded-full text-[12.5px] font-medium cursor-pointer ${
                state.category === id && !state.onlyNew && state.colour === 'all'
                  ? 'bg-[#141416] text-white'
                  : 'bg-white text-[#141416]/75 hover:text-[#141416]'
              }`}
            >
              {label}
            </button>
          ))}
        </div>

        <div className="flex-1 overflow-y-auto p-6">
          {filtered.length === 0 ? (
            <div className="py-16 text-center">
              <p className="text-[15px] text-[#141416]/65">
                No pieces match those filters.
              </p>
              <button
                type="button"
                onClick={() =>
                  onUpdateFilter({
                    gender: 'all',
                    category: 'all',
                    colour: 'all',
                    onlyNew: false,
                    title: 'Shop everything',
                  })
                }
                className="mt-4 px-5 py-2 rounded-full bg-[#141416] text-white text-[13px] font-semibold cursor-pointer"
              >
                Reset filters
              </button>
            </div>
          ) : (
            <div className="grid grid-cols-2 sm:grid-cols-3 gap-4">
              {filtered.map((product) => {
                const theme = FLAVOUR_THEMES[product.flavour];
                return (
                  <button
                    key={product.id}
                    type="button"
                    onClick={() => {
                      onClose();
                      onSelectProduct(product);
                    }}
                    className="group text-left cursor-pointer"
                  >
                    <div
                      className="aspect-square rounded-[20px] p-4 flex items-center justify-center transition-transform duration-200 group-hover:-translate-y-0.5"
                      style={{ backgroundColor: theme.bg }}
                    >
                      <GarmentVisual product={product} />
                    </div>
                    <div className="mt-2 flex items-baseline justify-between gap-2 text-[13px]">
                      <span className="font-semibold text-[#141416] group-hover:underline truncate">
                        {product.name}
                      </span>
                      <span className="font-semibold tabular-nums shrink-0">
                        {formatCurrency(product.price)}
                      </span>
                    </div>
                    <div className="text-[12px] text-[#141416]/55">
                      {product.colourName}
                    </div>
                  </button>
                );
              })}
            </div>
          )}
        </div>
      </aside>
    </div>
  );
}

// --- SEARCH MODAL ---
interface SearchModalProps {
  open: boolean;
  onClose: () => void;
  onSelectProduct: (product: Product) => void;
}

export function SearchModal({
  open,
  onClose,
  onSelectProduct,
}: SearchModalProps) {
  const [query, setQuery] = useState('');

  useEffect(() => {
    if (!open) setQuery('');
  }, [open]);

  if (!open) return null;

  const matches = filterProducts(PRODUCTS, { query }).slice(0, 6);

  return (
    <div
      className="fixed inset-0 z-50 flex items-start justify-center pt-16 sm:pt-24 px-4"
      role="dialog"
      aria-modal="true"
      aria-label="Search store"
    >
      <div
        className="absolute inset-0 bg-black/40 backdrop-blur-[2px]"
        onClick={onClose}
      />
      <div className="relative z-10 w-full max-w-[620px] rounded-[24px] bg-[#faf9f5] shadow-2xl overflow-hidden">
        <div className="px-5 py-4 border-b border-[#141416]/10 flex items-center gap-3">
          <Search className="w-5 h-5 text-[#141416]/50 shrink-0" />
          <input
            type="text"
            autoFocus
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search knitwear, loafers, oxblood, Porto..."
            className="flex-1 bg-transparent text-[15px] text-[#141416] placeholder:text-[#141416]/40 focus:outline-none"
          />
          <button
            type="button"
            onClick={onClose}
            aria-label="Close search"
            className="p-1.5 hover:bg-[#141416]/6 rounded-full cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="p-4 max-h-[60vh] overflow-y-auto">
          {matches.length === 0 ? (
            <p className="py-10 text-center text-[14px] text-[#141416]/60">
              No pieces found for “{query}”.
            </p>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
              {matches.map((product) => {
                const theme = FLAVOUR_THEMES[product.flavour];
                return (
                  <button
                    key={product.id}
                    type="button"
                    onClick={() => {
                      onClose();
                      onSelectProduct(product);
                    }}
                    className="flex items-center gap-3 p-2.5 rounded-2xl hover:bg-[#141416]/5 text-left transition-colors cursor-pointer"
                  >
                    <div
                      className="w-14 h-14 rounded-xl p-1.5 shrink-0"
                      style={{ backgroundColor: theme.bg }}
                    >
                      <GarmentVisual product={product} />
                    </div>
                    <div className="min-w-0">
                      <div className="text-[13.5px] font-semibold text-[#141416] truncate">
                        {product.name}
                      </div>
                      <div className="text-[12px] text-[#141416]/60 tabular-nums">
                        {product.colourName} · {formatCurrency(product.price)}
                      </div>
                    </div>
                  </button>
                );
              })}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

// --- ACCOUNT DRAWER ---
interface AccountDrawerProps {
  open: boolean;
  onClose: () => void;
}

export function AccountDrawer({ open, onClose }: AccountDrawerProps) {
  if (!open) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex justify-end"
      role="dialog"
      aria-modal="true"
      aria-label="Account"
    >
      <div
        className="absolute inset-0 bg-black/35 backdrop-blur-[2px]"
        onClick={onClose}
      />
      <aside className="relative z-10 w-full max-w-[380px] bg-[#faf9f5] h-full p-6 flex flex-col justify-between shadow-2xl">
        <div>
          <div className="flex items-center justify-between pb-5 border-b border-[#141416]/10">
            <h2
              className="text-[22px] font-bold tracking-[-0.03em]"
              style={{ fontFamily: 'var(--font-display)' }}
            >
              Account
            </h2>
            <button
              type="button"
              onClick={onClose}
              aria-label="Close account"
              className="w-9 h-9 rounded-full hover:bg-[#141416]/6 flex items-center justify-center cursor-pointer"
            >
              <X className="w-5 h-5" />
            </button>
          </div>
          <p className="mt-6 text-[14px] text-[#141416]/72 leading-relaxed">
            Your bag and wardrobe selections save automatically in this browser.
            Sign in with your email when checking out for repair tracking and
            order history.
          </p>
          <div className="mt-6 p-4 rounded-2xl bg-[#f2efe8] text-[13px] space-y-2">
            <div className="font-semibold text-[#141416]">Lifetime knit care</div>
            <p className="text-[#141416]/68 leading-relaxed">
              Every merino-cotton piece knitted at Malhas Vilar includes free
              repairs for life.
            </p>
          </div>
        </div>
        <button
          type="button"
          onClick={onClose}
          className="w-full h-11 rounded-full bg-[#141416] text-white text-[13.5px] font-semibold cursor-pointer"
        >
          Back to store
        </button>
      </aside>
    </div>
  );
}

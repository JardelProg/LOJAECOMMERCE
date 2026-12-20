import { ArrowUpRight, ChevronLeft, ChevronRight } from 'lucide-react';
import { useRef } from 'react';
import { RAIL_PRODUCT_IDS, getProductById } from '../data/catalog';
import type { Product } from '../types/store';
import { formatCurrency } from '../utils/storeLogic';
import { GarmentVisual } from './GarmentVisual';

interface FreshOffTheRailProps {
  onSelectProduct: (product: Product) => void;
  onSeeAllNewIn: () => void;
}

const RAIL_CARD_BACKGROUNDS = [
  '#f7e9a3', // lemon
  '#c6d3fa', // blueberry
  '#c6d3fa', // blueberry
  '#d9e9c4', // pistachio
  '#f9dbc1', // peach
  '#c6d3fa', // blueberry
  '#f8c6d2', // strawberry
  '#d9e9c4', // pistachio
  '#f7e9a3', // lemon
  '#f8c6d2', // strawberry
  '#f9dbc1', // peach
  '#c6d3fa', // blueberry
  '#d9e9c4', // pistachio
];

export function FreshOffTheRail({
  onSelectProduct,
  onSeeAllNewIn,
}: FreshOffTheRailProps) {
  const scrollRef = useRef<HTMLDivElement>(null);

  const railProducts = RAIL_PRODUCT_IDS.map((id) => getProductById(id)).filter(
    (p): p is Product => Boolean(p)
  );

  const scrollByCards = (direction: -1 | 1) => {
    if (!scrollRef.current) return;
    scrollRef.current.scrollBy({
      left: direction * 520,
      behavior: 'smooth',
    });
  };

  return (
    <section
      id="fresh-rail"
      className="scroll-mt-14 w-full bg-[#f7f3ec] py-20 md:py-24 overflow-hidden"
    >
      {/* Header row matching Screenshot 4 */}
      <div className="max-w-[1280px] mx-auto px-5 md:px-8 flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-12 md:mb-14">
        <h2
          className="text-[clamp(2rem,4vw,3.4rem)] font-bold tracking-[-0.04em] text-[#141416] leading-none"
          style={{ fontFamily: 'var(--font-display)' }}
        >
          Fresh off the rail
        </h2>

        <div className="flex items-center gap-3 self-start sm:self-auto">
          <div className="hidden sm:flex items-center gap-1.5">
            <button
              type="button"
              aria-label="Scroll rail left"
              onClick={() => scrollByCards(-1)}
              className="w-9 h-9 rounded-full border border-[#141416]/15 hover:bg-[#141416] hover:text-white flex items-center justify-center transition-colors cursor-pointer"
            >
              <ChevronLeft className="w-4 h-4" />
            </button>
            <button
              type="button"
              aria-label="Scroll rail right"
              onClick={() => scrollByCards(1)}
              className="w-9 h-9 rounded-full border border-[#141416]/15 hover:bg-[#141416] hover:text-white flex items-center justify-center transition-colors cursor-pointer"
            >
              <ChevronRight className="w-4 h-4" />
            </button>
          </div>

          <button
            type="button"
            onClick={onSeeAllNewIn}
            className="inline-flex items-center gap-3 pl-5 pr-1.5 py-1.5 rounded-full bg-[#141416] text-[#f7f3ec] text-[13px] font-medium hover:bg-[#2a2a30] transition-colors cursor-pointer whitespace-nowrap"
          >
            See all new in
            <span className="w-8 h-8 rounded-full bg-[#f7f3ec] text-[#141416] flex items-center justify-center">
              <ArrowUpRight className="w-4 h-4" />
            </span>
          </button>
        </div>
      </div>

      {/* Horizontal Clothing Rail */}
      <div className="relative w-full">
        {/* Continuous brushed chrome hanging bar */}
        <div
          className="pointer-events-none absolute inset-x-0 top-[14px] h-[5px] z-10"
          style={{
            background:
              'linear-gradient(180deg, #b8b6b0 0%, #dcdad5 45%, #8f8e88 100%)',
          }}
          aria-hidden="true"
        />

        <div
          ref={scrollRef}
          className="rail-scroll flex gap-5 overflow-x-auto px-5 md:px-10 pt-[2px] pb-4 snap-x snap-mandatory"
          role="list"
          aria-label="New arrivals on the rail"
        >
          {railProducts.map((product, index) => {
            const cardBg =
              RAIL_CARD_BACKGROUNDS[index % RAIL_CARD_BACKGROUNDS.length];

            return (
              <div
                key={product.id}
                role="listitem"
                className="hanger-card shrink-0 w-[235px] sm:w-[255px] snap-start group"
              >
                <button
                  type="button"
                  onClick={() => onSelectProduct(product)}
                  className="w-full text-left cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#141416] rounded-2xl"
                >
                  {/* Chrome SVG wire hanger hooked onto the horizontal bar */}
                  <div className="relative z-20 flex justify-center h-[58px] -mb-[1px]">
                    <svg
                      viewBox="0 0 220 58"
                      className="w-[180px] h-[58px] overflow-visible"
                      aria-hidden="true"
                    >
                      <defs>
                        <linearGradient
                          id={`chrome-${index}`}
                          x1="0"
                          y1="0"
                          x2="0"
                          y2="1"
                        >
                          <stop offset="0%" stopColor="#c9c8c4" />
                          <stop offset="50%" stopColor="#85847e" />
                          <stop offset="100%" stopColor="#b9b8b2" />
                        </linearGradient>
                      </defs>
                      {/* Hook wrapping around the top bar */}
                      <path
                        d="M104 16 C104 6, 118 4, 118 14 C118 20, 110 21, 110 28"
                        fill="none"
                        stroke={`url(#chrome-${index})`}
                        strokeWidth="3.5"
                        strokeLinecap="round"
                      />
                      {/* Hanger shoulders */}
                      <path
                        d="M18 58 L110 28 L202 58"
                        fill="none"
                        stroke={`url(#chrome-${index})`}
                        strokeWidth="3.5"
                        strokeLinecap="round"
                        strokeLinejoin="round"
                      />
                      <circle cx="110" cy="28" r="2.2" fill="#6f6e69" />
                    </svg>
                  </div>

                  {/* Pastel rounded garment card */}
                  <div
                    className="w-full aspect-[4/4.35] rounded-[24px] p-5 flex items-center justify-center overflow-hidden transition-transform duration-300 group-hover:scale-[1.015]"
                    style={{ backgroundColor: cardBg }}
                  >
                    <GarmentVisual
                      product={product}
                      className="w-full h-full transition-transform duration-300 group-hover:scale-[1.05]"
                    />
                  </div>

                  {/* Single clean baseline metadata row matching Screenshot 4 */}
                  <div className="mt-3 px-1 flex items-baseline justify-between gap-3 text-[13.5px]">
                    <span className="font-medium text-[#141416] group-hover:underline truncate">
                      {product.name}
                    </span>
                    <span className="font-semibold text-[#141416] tabular-nums shrink-0">
                      {formatCurrency(product.price)}
                    </span>
                  </div>
                </button>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}

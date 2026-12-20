import { useState } from 'react';
import {
  HERO_CUTOUT_IMAGE,
  HERO_FALLBACK_IMAGE,
  HERO_LOOK_IDS,
  getProductById,
} from '../data/catalog';
import type { Product } from '../types/store';
import { calculateLookTotal, formatCurrency } from '../utils/storeLogic';
import { GarmentVisual } from './GarmentVisual';

interface HalcyHeroProps {
  onSelectProduct: (product: Product) => void;
  onAddLook: (products: Product[]) => void;
  onExploreWardrobe: () => void;
}

export function HalcyHero({
  onSelectProduct,
  onAddLook,
  onExploreWardrobe,
}: HalcyHeroProps) {
  const heroProducts = HERO_LOOK_IDS.map((id) => getProductById(id)).filter(
    (p): p is Product => Boolean(p)
  );
  const [activeIndex, setActiveIndex] = useState(2); // Oxblood Merino-cotton crew default
  const [useFallbackImg, setUseFallbackImg] = useState(false);

  const activeProduct = heroProducts[activeIndex] ?? heroProducts[0];
  const lookTotal = calculateLookTotal(heroProducts);

  return (
    <section
      id="top"
      className="relative w-full bg-[#f6f5f2] overflow-hidden min-h-[calc(100vh-3.5rem)] max-h-[960px] flex flex-col justify-between"
    >
      {/* Subtle natural studio light wash matching Halcy screenshot */}
      <div
        className="pointer-events-none absolute inset-0"
        style={{
          background:
            'radial-gradient(circle at 26% 18%, rgba(255,255,255,0.72) 0%, rgba(246,245,242,0) 48%), linear-gradient(180deg, #f3f1ed 0%, #f6f5f2 62%, #f1efe9 100%)',
        }}
        aria-hidden="true"
      />

      {/* Giant edge-to-edge lowercase 'halcy' wordmark behind the 5-person portrait */}
      <div
        className="pointer-events-none select-none absolute inset-x-0 top-[5%] md:top-[2%] lg:top-[-1%] flex items-center justify-center z-0 overflow-hidden hero-rise"
        aria-hidden="true"
      >
        <span
          className="font-bold text-[#141416] leading-[0.82] tracking-[-0.06em] whitespace-nowrap"
          style={{
            fontFamily: 'var(--font-display)',
            fontSize: 'clamp(145px, 34vw, 540px)',
          }}
        >
          halcy
        </span>
      </div>

      {/* Centered five-friends studio cutout positioned over the giant wordmark */}
      <div className="relative z-10 flex-1 flex items-end justify-center pt-16 md:pt-20 pointer-events-none">
        <div className="relative w-full max-w-[900px] px-4 flex justify-center items-end">
          <img
            src={useFallbackImg ? HERO_FALLBACK_IMAGE : HERO_CUTOUT_IMAGE}
            onError={() => setUseFallbackImg(true)}
            referrerPolicy="no-referrer"
            alt="Five friends wearing Halcy calm autumn pieces: grey marl sweatshirt, oat overshirt, oxblood merino crew, sage knitted polo, and chalk poplin shirt"
            className="w-auto h-[52vh] sm:h-[60vh] md:h-[72vh] lg:h-[76vh] max-h-[700px] object-contain object-bottom select-none"
            style={{
              WebkitMaskImage:
                'linear-gradient(to bottom, black 92%, transparent 100%)',
              maskImage:
                'linear-gradient(to bottom, black 92%, transparent 100%)',
            }}
          />
        </div>
      </div>

      {/* Bottom Corner Overlays — Left headline copy, Right Shop the look 5-piece strip */}
      <div className="relative md:absolute inset-x-0 bottom-0 z-20 px-5 md:px-8 pb-6 pt-4 md:py-7 flex flex-col md:flex-row md:items-end justify-between gap-6 bg-gradient-to-t from-[#f6f5f2] via-[#f6f5f2]/80 to-transparent md:bg-none">
        {/* Bottom-left: Exact Halcy headline & subtitle */}
        <div className="max-w-xs">
          <h1
            className="text-[32px] sm:text-[38px] lg:text-[42px] font-bold leading-[0.98] tracking-[-0.035em] text-[#141416]"
            style={{ fontFamily: 'var(--font-display)', textWrap: 'balance' }}
          >
            Good clothes,
            <br />
            calm colours
          </h1>
          <p className="mt-3 text-[13.5px] leading-[1.45] text-[#141416]/72 max-w-[260px]">
            Everyday pieces cut and sewn with family mills in northern Portugal.
          </p>
          <button
            type="button"
            onClick={onExploreWardrobe}
            className="mt-4 inline-flex items-center gap-2 text-[13px] font-semibold text-[#141416] border-b border-[#141416]/40 hover:border-[#141416] pb-0.5 transition-colors cursor-pointer"
          >
            Build the look in the wardrobe
            <span aria-hidden="true">↓</span>
          </button>
        </div>

        {/* Bottom-right: Shop the look · 5 pieces + 5 interactive garment thumbnails */}
        <div className="w-full md:w-auto flex flex-col md:items-end">
          <div className="w-full md:w-[324px] flex items-baseline justify-between gap-4 pb-2 border-b border-[#141416]/12">
            <span className="text-[12.5px] font-semibold text-[#141416]">
              Shop the look
            </span>
            <span className="text-[12.5px] text-[#141416]/65 tabular-nums">
              5 pieces · {formatCurrency(lookTotal)}
            </span>
          </div>

          <div
            className="mt-3 grid grid-cols-5 gap-2.5 w-full md:w-[324px]"
            role="tablist"
            aria-label="Hero look garments"
          >
            {heroProducts.map((product, idx) => {
              const isActive = idx === activeIndex;
              return (
                <button
                  key={product.id}
                  type="button"
                  role="tab"
                  aria-selected={isActive}
                  aria-label={`${product.name}, ${product.colourName}, ${formatCurrency(product.price)}`}
                  onClick={() => setActiveIndex(idx)}
                  onMouseEnter={() => setActiveIndex(idx)}
                  className="group relative flex flex-col items-center cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#141416]"
                >
                  <div
                    className={`w-full aspect-square rounded-md flex items-center justify-center p-1 transition-all duration-200 ${
                      isActive
                        ? 'scale-[1.06] bg-[#faf9f5]'
                        : 'opacity-80 hover:opacity-100 hover:bg-[#faf9f5]/70'
                    }`}
                  >
                    <GarmentVisual product={product} preferIllustration />
                  </div>
                  <span
                    className={`mt-1.5 h-[1.5px] w-full transition-all duration-200 ${
                      isActive ? 'bg-[#141416]' : 'bg-transparent'
                    }`}
                  />
                </button>
              );
            })}
          </div>

          {/* Active garment readout + quick actions */}
          {activeProduct && (
            <div className="mt-2.5 w-full md:w-[324px] flex items-center justify-between gap-3 text-[12.5px]">
              <button
                type="button"
                onClick={() => onSelectProduct(activeProduct)}
                className="text-left group cursor-pointer min-w-0"
              >
                <span className="font-semibold text-[#141416] group-hover:underline truncate block">
                  {activeProduct.name}
                </span>
                <span className="text-[#141416]/65 tabular-nums">
                  {activeProduct.colourName} · {formatCurrency(activeProduct.price)}
                </span>
              </button>
              <div className="flex items-center gap-3 shrink-0">
                <button
                  type="button"
                  onClick={() => onSelectProduct(activeProduct)}
                  className="text-[#141416]/80 hover:text-[#141416] underline underline-offset-4 cursor-pointer whitespace-nowrap"
                >
                  View piece
                </button>
                <button
                  type="button"
                  onClick={() => onAddLook(heroProducts)}
                  className="px-3 py-1.5 bg-[#141416] text-[#f6f5f2] rounded-full text-[11.5px] font-medium hover:bg-[#2a2a2f] transition-colors cursor-pointer whitespace-nowrap"
                >
                  Add all
                </button>
              </div>
            </div>
          )}
        </div>
      </div>
    </section>
  );
}

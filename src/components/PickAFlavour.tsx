import { ArrowUpRight } from 'lucide-react';
import { useState } from 'react';
import { CATEGORIES, FLAVOUR_THEMES, getProductById } from '../data/catalog';
import type { CategoryId } from '../types/store';
import { GarmentVisual } from './GarmentVisual';

interface PickAFlavourProps {
  onOpenCategory: (category: CategoryId, title: string) => void;
  onShopEverything: () => void;
}

export function PickAFlavour({
  onOpenCategory,
  onShopEverything,
}: PickAFlavourProps) {
  // Default to Shoes expanded to match reference Screenshot 3 exactly
  const [activeId, setActiveId] = useState<CategoryId>('shoes');

  return (
    <section
      id="pick-flavour"
      className="scroll-mt-14 w-full bg-[#f7f3ec] py-20 md:py-24 px-5 md:px-8"
    >
      <div className="max-w-[1280px] mx-auto">
        {/* Section header matching Screenshot 3 */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-10 md:mb-12">
          <h2
            className="text-[clamp(2rem,4vw,3.4rem)] font-bold tracking-[-0.04em] text-[#141416] leading-none"
            style={{ fontFamily: 'var(--font-display)' }}
          >
            Pick a flavour
          </h2>

          <button
            type="button"
            onClick={onShopEverything}
            className="self-start sm:self-auto inline-flex items-center gap-3 pl-5 pr-1.5 py-1.5 rounded-full bg-[#141416] text-[#f7f3ec] text-[13px] font-medium hover:bg-[#2a2a30] transition-colors cursor-pointer whitespace-nowrap"
          >
            Shop everything
            <span className="w-8 h-8 rounded-full bg-[#f7f3ec] text-[#141416] flex items-center justify-center">
              <ArrowUpRight className="w-4 h-4" />
            </span>
          </button>
        </div>

        {/* Desktop: 5-card horizontal expanding pastel accordion */}
        <div
          className="hidden md:flex items-stretch gap-3 h-[470px] lg:h-[510px]"
          role="list"
          aria-label="Shop by category"
        >
          {CATEGORIES.map((category) => {
            const theme = FLAVOUR_THEMES[category.flavour];
            const product = getProductById(category.featuredProductId);
            const isExpanded = activeId === category.id;

            return (
              <div
                key={category.id}
                role="listitem"
                onMouseEnter={() => setActiveId(category.id)}
                style={{
                  backgroundColor: theme.bg,
                  flexGrow: isExpanded ? 3.2 : 1,
                  flexBasis: 0,
                }}
                className="relative rounded-[28px] overflow-hidden transition-all duration-500 ease-[cubic-bezier(0.16,1,0.3,1)] cursor-pointer group"
              >
                <button
                  type="button"
                  onClick={() => {
                    if (isExpanded) {
                      onOpenCategory(category.id, category.title);
                    } else {
                      setActiveId(category.id);
                    }
                  }}
                  aria-label={`${category.title}, ${category.pieceCount} pieces`}
                  className="w-full h-full flex flex-col justify-between p-6 text-left cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-[-4px] focus-visible:outline-[#141416]"
                >
                  {/* Floating product photo / silhouette */}
                  <div className="flex-1 w-full flex items-center justify-center pt-4 pb-8 min-h-0">
                    <div
                      className={`transition-all duration-500 ease-[cubic-bezier(0.16,1,0.3,1)] flex items-center justify-center ${
                        isExpanded
                          ? 'w-[78%] h-[78%] scale-100 group-hover:scale-[1.04]'
                          : 'w-[125%] max-w-[140px] h-[68%] scale-95'
                      }`}
                    >
                      {product && <GarmentVisual product={product} />}
                    </div>
                  </div>

                  {/* Expanded footer: horizontal title + piece count */}
                  {isExpanded ? (
                    <div className="w-full flex items-center justify-between gap-4">
                      <div>
                        <h3
                          className="text-[22px] font-bold tracking-[-0.03em] text-[#141416]"
                          style={{ fontFamily: 'var(--font-display)' }}
                        >
                          {category.title}
                        </h3>
                        <p className="text-[12px] text-[#141416]/60 mt-0.5">
                          {category.origin}
                        </p>
                      </div>
                      <span className="px-3 py-1 rounded-full bg-white/85 text-[12px] font-medium text-[#141416] tabular-nums whitespace-nowrap">
                        {category.pieceCount} pieces
                      </span>
                    </div>
                  ) : (
                    /* Collapsed strip: vertical rotated label anchored bottom-left */
                    <span
                      className="absolute left-5 bottom-6 origin-bottom-left -rotate-90 text-[16px] font-bold tracking-[-0.02em] text-[#141416] whitespace-nowrap translate-x-4"
                      style={{ fontFamily: 'var(--font-display)' }}
                    >
                      {category.title}
                    </span>
                  )}
                </button>
              </div>
            );
          })}
        </div>

        {/* Mobile / tablet clean responsive grid */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 md:hidden">
          {CATEGORIES.map((category) => {
            const theme = FLAVOUR_THEMES[category.flavour];
            const product = getProductById(category.featuredProductId);
            return (
              <button
                key={category.id}
                type="button"
                onClick={() => onOpenCategory(category.id, category.title)}
                style={{ backgroundColor: theme.bg }}
                className="rounded-[24px] p-5 flex items-center justify-between gap-4 text-left cursor-pointer"
              >
                <div>
                  <h3
                    className="text-[20px] font-bold tracking-[-0.03em] text-[#141416]"
                    style={{ fontFamily: 'var(--font-display)' }}
                  >
                    {category.title}
                  </h3>
                  <p className="text-[12.5px] text-[#141416]/65 mt-1 tabular-nums">
                    {category.pieceCount} pieces · {category.origin}
                  </p>
                </div>
                <div className="w-24 h-24 shrink-0">
                  {product && <GarmentVisual product={product} />}
                </div>
              </button>
            );
          })}
        </div>
      </div>
    </section>
  );
}

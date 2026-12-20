import { ArrowUpRight } from 'lucide-react';
import { FEATURED_LOOKS, FLAVOUR_THEMES, getProductById } from '../data/catalog';
import type { Product } from '../types/store';
import { calculateLookTotal, formatCurrency } from '../utils/storeLogic';
import { GarmentVisual } from './GarmentVisual';

interface ShopTheLookProps {
  onSelectProduct: (product: Product) => void;
  onAddLook: (products: Product[]) => void;
}

export function ShopTheLook({ onSelectProduct, onAddLook }: ShopTheLookProps) {
  return (
    <section
      id="shop-looks"
      className="scroll-mt-14 w-full bg-[#f7f3ec] py-20 md:py-24 px-5 md:px-8"
    >
      <div className="max-w-[1280px] mx-auto">
        <h2
          className="text-[clamp(2rem,4vw,3.4rem)] font-bold tracking-[-0.04em] text-[#141416] leading-none mb-12"
          style={{ fontFamily: 'var(--font-display)' }}
        >
          Shop the look
        </h2>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {FEATURED_LOOKS.map((look) => {
            const theme = FLAVOUR_THEMES[look.flavour];
            const items = look.productIds
              .map((id) => getProductById(id))
              .filter((p): p is Product => Boolean(p));
            const total = calculateLookTotal(items);

            return (
              <article
                key={look.id}
                className="rounded-[28px] overflow-hidden bg-[#faf9f5] grid grid-cols-1 sm:grid-cols-12 items-stretch"
              >
                {/* Left: cohesive flat-lay look stack on flavour pastel backdrop */}
                <div
                  className="sm:col-span-5 p-6 flex flex-col items-center justify-center gap-2 min-h-[300px]"
                  style={{ backgroundColor: theme.bg }}
                >
                  {items.map((item, idx) => (
                    <button
                      key={item.id}
                      type="button"
                      onClick={() => onSelectProduct(item)}
                      aria-label={`View ${item.name}`}
                      className={`cursor-pointer transition-transform duration-200 hover:scale-[1.06] ${
                        idx === 0
                          ? 'w-32 h-28'
                          : idx === 1
                            ? 'w-28 h-28 -mt-3'
                            : 'w-28 h-16 -mt-2'
                      }`}
                    >
                      <GarmentVisual product={item} />
                    </button>
                  ))}
                </div>

                {/* Right: editorial title, description, 3 itemized rows, add look CTA */}
                <div className="sm:col-span-7 p-6 md:p-7 flex flex-col justify-between">
                  <div>
                    <h3
                      className="text-[28px] font-bold tracking-[-0.035em] text-[#141416] leading-tight"
                      style={{ fontFamily: 'var(--font-display)' }}
                    >
                      {look.title}
                    </h3>
                    <p className="mt-2 text-[13.5px] leading-[1.45] text-[#141416]/68">
                      {look.description}
                    </p>

                    <div className="mt-5 divide-y divide-[#141416]/8 border-t border-b border-[#141416]/8">
                      {items.map((item) => (
                        <button
                          key={item.id}
                          type="button"
                          onClick={() => onSelectProduct(item)}
                          className="w-full py-3 flex items-center justify-between gap-3 text-left group cursor-pointer"
                        >
                          <div className="min-w-0">
                            <div className="text-[13.5px] font-semibold text-[#141416] group-hover:underline truncate">
                              {item.name}
                            </div>
                            <div className="text-[12px] text-[#141416]/55">
                              {item.colourName}
                            </div>
                          </div>
                          <span className="text-[13.5px] font-semibold text-[#141416] tabular-nums shrink-0">
                            {formatCurrency(item.price)}
                          </span>
                        </button>
                      ))}
                    </div>
                  </div>

                  <div className="mt-5 flex items-center justify-between gap-4">
                    <span className="text-[13px] text-[#141416]/65 tabular-nums">
                      3 pieces · {formatCurrency(total)}
                    </span>
                    <button
                      type="button"
                      onClick={() => onAddLook(items)}
                      className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-[#141416] text-white text-[12.5px] font-semibold hover:bg-[#2a2a30] transition-colors cursor-pointer whitespace-nowrap"
                    >
                      Add look
                      <ArrowUpRight className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>
              </article>
            );
          })}
        </div>
      </div>
    </section>
  );
}

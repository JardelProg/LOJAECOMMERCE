import { ArrowUpRight } from 'lucide-react';
import { useState } from 'react';
import {
  COUNTER_EDITORIAL_IMAGE,
  COUNTER_LOOKS,
  FLAVOUR_THEMES,
  getProductById,
} from '../data/catalog';
import type { FlavourId, Product } from '../types/store';
import { calculateLookTotal, formatCurrency } from '../utils/storeLogic';

interface TodayAtCounterProps {
  onAddLook: (products: Product[]) => void;
}

export function TodayAtCounter({ onAddLook }: TodayAtCounterProps) {
  const [activeId, setActiveId] = useState<FlavourId>('lemon');

  const activeLook =
    COUNTER_LOOKS.find((l) => l.id === activeId) ?? COUNTER_LOOKS[0];
  const activeProducts = activeLook.productIds
    .map((id) => getProductById(id))
    .filter((p): p is Product => Boolean(p));
  const activeTotal = calculateLookTotal(activeProducts);
  const activeTheme = FLAVOUR_THEMES[activeLook.flavour];

  return (
    <section
      id="counter"
      className="scroll-mt-14 w-full bg-[#f7f3ec] py-16 md:py-20 px-5 md:px-8"
    >
      <div className="max-w-[1280px] mx-auto">
        <div className="mb-10 md:mb-12">
          <h2
            className="text-[clamp(2.25rem,4.5vw,3.8rem)] font-bold tracking-[-0.04em] text-[#141416] leading-[0.95]"
            style={{ fontFamily: 'var(--font-display)' }}
          >
            Today at
            <br />
            the counter
          </h2>
        </div>

        {/* Full-bleed editorial photo with interactive flavour hotspots */}
        <div className="relative w-full aspect-[4/3] md:aspect-auto md:h-[590px] rounded-[28px] overflow-hidden bg-[#ebe4d8]">
          <img
            src={COUNTER_EDITORIAL_IMAGE}
            alt="A woman in a butter-lemon cashmere cardigan sitting on a marble gelato counter in Milan"
            referrerPolicy="no-referrer"
            className="w-full h-full object-cover object-center"
          />

          {/* Subtle bottom scrim for clear contrast on mobile card */}
          <div
            className="pointer-events-none absolute inset-0 bg-gradient-to-t from-black/50 via-black/5 to-transparent"
            aria-hidden="true"
          />

          {/* Interactive flavour hotspot pins */}
          {COUNTER_LOOKS.map((look) => {
            const theme = FLAVOUR_THEMES[look.flavour];
            const isActive = look.id === activeId;
            return (
              <button
                key={look.id}
                type="button"
                aria-pressed={isActive}
                onClick={() => setActiveId(look.id)}
                style={{
                  left: `${look.hotspotX}%`,
                  top: `${look.hotspotY}%`,
                }}
                className={`hidden md:inline-flex items-center gap-2 -translate-x-1/2 -translate-y-1/2 absolute px-3.5 py-1.5 rounded-full text-[12.5px] font-semibold shadow-md transition-all cursor-pointer ${
                  isActive
                    ? 'bg-[#141416] text-white scale-105'
                    : 'bg-white/92 text-[#141416] hover:bg-white'
                }`}
              >
                <span
                  className="w-2.5 h-2.5 rounded-full border border-black/15"
                  style={{ backgroundColor: theme.bg }}
                />
                {look.title}
              </button>
            );
          })}

          {/* Mobile selector bar */}
          <div className="md:hidden absolute top-4 inset-x-4 flex items-center gap-1.5 overflow-x-auto rail-scroll">
            {COUNTER_LOOKS.map((look) => {
              const isActive = look.id === activeId;
              return (
                <button
                  key={look.id}
                  type="button"
                  onClick={() => setActiveId(look.id)}
                  className={`px-3 py-1.5 rounded-full text-[12px] font-semibold whitespace-nowrap cursor-pointer ${
                    isActive
                      ? 'bg-[#141416] text-white'
                      : 'bg-white/90 text-[#141416]'
                  }`}
                >
                  {look.title}
                </button>
              );
            })}
          </div>

          {/* Active Look detail card anchored cleanly bottom-right */}
          <div className="absolute bottom-4 left-4 right-4 md:left-auto md:bottom-6 md:right-6 md:w-[360px] rounded-[22px] bg-[#faf9f5]/95 backdrop-blur-md p-5 shadow-[0_18px_40px_rgba(20,20,22,0.16)]">
            <div className="flex items-start justify-between gap-4">
              <div>
                <div className="flex items-center gap-2">
                  <span
                    className="w-3 h-3 rounded-full border border-[#141416]/15"
                    style={{ backgroundColor: activeTheme.bg }}
                  />
                  <h3
                    className="text-[20px] font-bold tracking-[-0.03em] text-[#141416]"
                    style={{ fontFamily: 'var(--font-display)' }}
                  >
                    {activeLook.title}
                  </h3>
                </div>
                <p className="mt-1 text-[13px] text-[#141416]/70">
                  {activeLook.description}
                </p>
              </div>
              <span
                className="text-[18px] font-bold text-[#141416] tabular-nums shrink-0"
                style={{ fontFamily: 'var(--font-display)' }}
              >
                {formatCurrency(activeTotal)}
              </span>
            </div>

            <div className="mt-4 pt-3 border-t border-[#141416]/10 flex items-center justify-between gap-3">
              <span className="text-[12px] text-[#141416]/60 truncate">
                {activeProducts.map((p) => p.name).join(' · ')}
              </span>
              <button
                type="button"
                onClick={() => onAddLook(activeProducts)}
                className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-full bg-[#141416] text-white text-[12px] font-semibold hover:bg-[#2a2a30] transition-colors shrink-0 cursor-pointer"
              >
                Shop the look
                <ArrowUpRight className="w-3.5 h-3.5" />
              </button>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}

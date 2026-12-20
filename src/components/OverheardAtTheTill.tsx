import { Package, RotateCcw, Sparkles, Truck } from 'lucide-react';
import { RECEIPT_REVIEWS } from '../data/catalog';
import { formatCurrency } from '../utils/storeLogic';

export function OverheardAtTheTill() {
  const promises = [
    { icon: Truck, label: 'Free delivery over €200' },
    { icon: RotateCcw, label: '30-day easy returns' },
    { icon: Sparkles, label: 'Made in Portugal & Italy' },
    { icon: Package, label: 'Packed plastic-free' },
  ];

  return (
    <section className="w-full bg-[#f7f3ec] py-20 md:py-24 px-5 md:px-8 border-t border-[#141416]/8">
      <div className="max-w-[1280px] mx-auto">
        <h2
          className="text-[clamp(2rem,4vw,3.4rem)] font-bold tracking-[-0.04em] text-[#141416] leading-none mb-12"
          style={{ fontFamily: 'var(--font-display)' }}
        >
          Overheard at the till
        </h2>

        {/* 3 serrated thermal paper receipt cards */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-8 items-start">
          {RECEIPT_REVIEWS.map((review, idx) => {
            const total = review.items.reduce((sum, i) => sum + i.price, 0);
            const tiltClass =
              idx === 0
                ? 'md:-rotate-[1deg]'
                : idx === 1
                  ? 'md:rotate-[0.7deg] md:mt-5'
                  : 'md:-rotate-[0.6deg]';

            return (
              <figure
                key={review.id}
                className={`receipt-edge bg-[#fffdf9] px-6 pt-7 pb-8 shadow-[0_14px_30px_rgba(20,20,22,0.06)] transition-transform duration-300 hover:rotate-0 ${tiltClass}`}
              >
                {/* Receipt header */}
                <div className="flex items-baseline justify-between gap-2 pb-4 border-b border-dashed border-[#141416]/20">
                  <span
                    className="text-[18px] font-bold tracking-[-0.04em] text-[#141416]"
                    style={{ fontFamily: 'var(--font-display)' }}
                  >
                    halcy
                  </span>
                  <span className="text-[11px] font-mono text-[#141416]/55 tabular-nums">
                    {review.orderId} · {review.date}
                  </span>
                </div>

                {/* Line items */}
                <div className="py-4 space-y-2 text-[13px] font-mono">
                  {review.items.map((item) => (
                    <div
                      key={item.name}
                      className="flex items-baseline justify-between gap-3 text-[#141416]/85"
                    >
                      <span>{item.name}</span>
                      <span className="tabular-nums">
                        {formatCurrency(item.price)}
                      </span>
                    </div>
                  ))}
                  <div className="pt-2 mt-2 border-t border-dashed border-[#141416]/20 flex items-baseline justify-between gap-3 font-semibold text-[#141416]">
                    <span>Total</span>
                    <span className="tabular-nums">{formatCurrency(total)}</span>
                  </div>
                </div>

                {/* Customer quote */}
                <blockquote className="pt-4 border-t border-dashed border-[#141416]/20">
                  <p className="text-[14.5px] leading-[1.55] text-[#141416]">
                    {review.quote}
                  </p>
                  <footer className="mt-3 text-[12.5px] font-semibold text-[#141416]/65">
                    {review.author}, {review.city}
                  </footer>
                </blockquote>
              </figure>
            );
          })}
        </div>

        {/* 4-column quiet promise strip */}
        <div className="mt-20 pt-10 border-t border-[#141416]/10 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
          {promises.map(({ icon: Icon, label }) => (
            <div
              key={label}
              className="flex items-center gap-3 text-[14px] font-medium text-[#141416]"
            >
              <Icon className="w-4 h-4 text-[#141416]/65 shrink-0" />
              <span>{label}</span>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}

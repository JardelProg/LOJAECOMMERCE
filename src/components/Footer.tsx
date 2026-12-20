import { useState, type FormEvent } from 'react';
import { validateNewsletterEmail } from '../utils/storeLogic';

interface FooterProps {
  onOpenCatalog: (options: { title: string; onlyNew?: boolean }) => void;
  onScrollToSection: (id: string) => void;
}

export function Footer({ onOpenCatalog, onScrollToSection }: FooterProps) {
  const [email, setEmail] = useState('');
  const [status, setStatus] = useState<'idle' | 'error' | 'success'>('idle');

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    if (!validateNewsletterEmail(email)) {
      setStatus('error');
      return;
    }
    setStatus('success');
    setEmail('');
  };

  return (
    <footer className="w-full bg-[#141416] text-[#f6f5f2] pt-20 md:pt-24 pb-10 px-5 md:px-8 overflow-hidden">
      <div className="max-w-[1280px] mx-auto">
        {/* Newsletter block */}
        <div className="max-w-xl pb-16 border-b border-white/12">
          <h2
            className="text-[clamp(2rem,4vw,3.5rem)] font-bold tracking-[-0.04em] leading-none"
            style={{ fontFamily: 'var(--font-display)' }}
          >
            Get the first scoop
          </h2>
          <p className="mt-4 text-[14.5px] text-white/70 leading-relaxed">
            New drops, early access and the odd secret sale. One email a week,
            never more.
          </p>

          <form onSubmit={handleSubmit} className="mt-6" noValidate>
            <div className="flex flex-col sm:flex-row gap-2.5">
              <label htmlFor="newsletter-email" className="sr-only">
                Your email
              </label>
              <input
                id="newsletter-email"
                type="email"
                value={email}
                onChange={(e) => {
                  setEmail(e.target.value);
                  if (status !== 'idle') setStatus('idle');
                }}
                placeholder="Your email"
                className="flex-1 h-12 px-5 rounded-full bg-white/10 border border-white/15 text-[14px] text-white placeholder:text-white/45 focus:outline-none focus:border-white/50"
              />
              <button
                type="submit"
                className="h-12 px-7 rounded-full bg-[#f6f5f2] text-[#141416] text-[13.5px] font-semibold hover:bg-[#f9dbc1] transition-colors cursor-pointer shrink-0"
              >
                Subscribe
              </button>
            </div>
            {status === 'error' && (
              <p className="mt-2.5 text-[13px] text-[#f8c6d2]" role="alert">
                That email doesn’t look right
              </p>
            )}
            {status === 'success' && (
              <p className="mt-2.5 text-[13px] text-[#d9e9c4]" role="status">
                You’re on the list. Next letter arrives Friday morning.
              </p>
            )}
          </form>
        </div>

        {/* 4-column link grid */}
        <div className="py-14 grid grid-cols-2 md:grid-cols-4 gap-8 text-[13.5px]">
          <div>
            <div className="font-semibold text-white mb-4">Shop</div>
            <ul className="space-y-2.5 text-white/65">
              <li>
                <button
                  type="button"
                  onClick={() => onOpenCatalog({ title: 'Shop everything' })}
                  className="hover:text-white transition-colors cursor-pointer"
                >
                  Shop all
                </button>
              </li>
              <li>
                <button
                  type="button"
                  onClick={() =>
                    onOpenCatalog({ title: 'New in', onlyNew: true })
                  }
                  className="hover:text-white transition-colors cursor-pointer"
                >
                  New in
                </button>
              </li>
              <li>
                <button
                  type="button"
                  onClick={() => onScrollToSection('shop-looks')}
                  className="hover:text-white transition-colors cursor-pointer"
                >
                  Looks
                </button>
              </li>
            </ul>
          </div>

          <div>
            <div className="font-semibold text-white mb-4">Help</div>
            <ul className="space-y-2.5 text-white/65">
              <li>
                <button
                  type="button"
                  onClick={() => onScrollToSection('manifesto')}
                  className="hover:text-white transition-colors cursor-pointer"
                >
                  Our six mills
                </button>
              </li>
              <li>
                <span>Delivery & returns</span>
              </li>
              <li>
                <span>hello@halcy.store</span>
              </li>
            </ul>
          </div>

          <div>
            <div className="font-semibold text-white mb-4">Visit</div>
            <ul className="space-y-2.5 text-white/65">
              <li>Rua do Almada 214</li>
              <li>Porto & Via della Spiga 12, Milan</li>
              <li>Mon–Sat, 10–19</li>
            </ul>
          </div>

          <div>
            <div className="font-semibold text-white mb-4">Follow</div>
            <ul className="space-y-2.5 text-white/65">
              <li>Instagram</li>
              <li>TikTok</li>
              <li>Pinterest</li>
            </ul>
          </div>
        </div>

        {/* Bottom line */}
        <div className="pt-6 border-t border-white/10 flex flex-col sm:flex-row sm:items-center justify-between gap-4 text-[12.5px] text-white/50">
          <span>© 2026 halcy. Made in Portugal & Milan.</span>
          <span>Nine colours · Six family mills · Gelato archive</span>
        </div>

        {/* Oversized closing wordmark */}
        <div
          className="mt-10 select-none pointer-events-none leading-[0.76] tracking-[-0.06em] font-bold text-white/8 text-center"
          style={{
            fontFamily: 'var(--font-display)',
            fontSize: 'clamp(90px, 24vw, 310px)',
          }}
          aria-hidden="true"
        >
          halcy
        </div>
      </div>
    </footer>
  );
}

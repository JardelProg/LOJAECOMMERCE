import { ChevronDown, Menu, X } from 'lucide-react';
import { useState } from 'react';
import type { CategoryId, Gender } from '../types/store';

interface HeaderProps {
  bagCount: number;
  onOpenBag: () => void;
  onOpenSearch: () => void;
  onOpenAccount: () => void;
  onOpenCatalog: (options: {
    title: string;
    gender?: Gender | 'all';
    category?: CategoryId | 'all';
    colour?: string;
    onlyNew?: boolean;
  }) => void;
  onScrollToSection: (id: string) => void;
}

export function Header({
  bagCount,
  onOpenBag,
  onOpenSearch,
  onOpenAccount,
  onOpenCatalog,
  onScrollToSection,
}: HeaderProps) {
  const [openDropdown, setOpenDropdown] = useState<'women' | 'men' | 'colours' | null>(null);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const handleCloseDropdowns = () => setOpenDropdown(null);

  return (
    <header
      className="sticky top-0 z-40 w-full bg-[#f6f5f2]/95 backdrop-blur-md border-b border-[#141416]/6"
      onMouseLeave={handleCloseDropdowns}
    >
      <div className="w-full max-w-[1600px] mx-auto px-5 md:px-8 h-14 flex items-center justify-between gap-6">
        {/* Left: Wordmark + Primary Navigation */}
        <div className="flex items-center gap-8 lg:gap-10 min-w-0">
          <a
            href="#top"
            onClick={(e) => {
              e.preventDefault();
              window.scrollTo({ top: 0, behavior: 'smooth' });
            }}
            className="flex items-baseline gap-1 font-[var(--font-display)] text-[22px] font-bold tracking-[-0.04em] text-[#141416] whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#141416]"
            style={{ fontFamily: 'var(--font-display)' }}
            aria-label="halcy home"
          >
            halcy
            <span
              className="inline-block w-[6px] h-[6px] rounded-full bg-[#6d1e2b] -translate-y-[8px]"
              aria-hidden="true"
            />
          </a>

          <nav
            aria-label="Primary navigation"
            className="hidden md:flex items-center gap-6 text-[13.5px] font-medium text-[#141416]/85"
          >
            {/* Women */}
            <div className="relative">
              <button
                type="button"
                aria-expanded={openDropdown === 'women'}
                onClick={() =>
                  setOpenDropdown((prev) => (prev === 'women' ? null : 'women'))
                }
                onMouseEnter={() => setOpenDropdown('women')}
                className="flex items-center gap-1 py-2 hover:text-[#141416] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
              >
                Women
                <ChevronDown className="w-3 h-3 opacity-60" />
              </button>
              {openDropdown === 'women' && (
                <div className="absolute left-0 top-full pt-1 w-52">
                  <div className="bg-[#faf9f5] border border-[#141416]/10 rounded-xl shadow-[0_18px_40px_rgba(20,20,22,0.08)] p-2">
                    {[
                      { label: 'All Women', category: 'all' as const },
                      { label: 'Outerwear', category: 'outerwear' as const },
                      { label: 'Knitwear & Tops', category: 'knitwear' as const },
                      { label: 'Tailoring', category: 'tailoring' as const },
                      { label: 'Trousers & Skirts', category: 'bottoms' as const },
                      { label: 'Shoes', category: 'shoes' as const },
                    ].map((item) => (
                      <button
                        key={item.label}
                        type="button"
                        onClick={() => {
                          onOpenCatalog({
                            title: `Women · ${item.label}`,
                            gender: 'women',
                            category: item.category,
                          });
                          handleCloseDropdowns();
                        }}
                        className="w-full text-left px-3 py-2 text-[13px] text-[#141416]/85 hover:text-[#141416] hover:bg-[#141416]/5 rounded-lg transition-colors cursor-pointer"
                      >
                        {item.label}
                      </button>
                    ))}
                  </div>
                </div>
              )}
            </div>

            {/* Men */}
            <div className="relative">
              <button
                type="button"
                aria-expanded={openDropdown === 'men'}
                onClick={() =>
                  setOpenDropdown((prev) => (prev === 'men' ? null : 'men'))
                }
                onMouseEnter={() => setOpenDropdown('men')}
                className="flex items-center gap-1 py-2 hover:text-[#141416] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
              >
                Men
                <ChevronDown className="w-3 h-3 opacity-60" />
              </button>
              {openDropdown === 'men' && (
                <div className="absolute left-0 top-full pt-1 w-52">
                  <div className="bg-[#faf9f5] border border-[#141416]/10 rounded-xl shadow-[0_18px_40px_rgba(20,20,22,0.08)] p-2">
                    {[
                      { label: 'All Men', category: 'all' as const },
                      { label: 'Outerwear', category: 'outerwear' as const },
                      { label: 'Knitwear & Tops', category: 'knitwear' as const },
                      { label: 'Tailoring', category: 'tailoring' as const },
                      { label: 'Trousers', category: 'bottoms' as const },
                      { label: 'Shoes', category: 'shoes' as const },
                    ].map((item) => (
                      <button
                        key={item.label}
                        type="button"
                        onClick={() => {
                          onOpenCatalog({
                            title: `Men · ${item.label}`,
                            gender: 'men',
                            category: item.category,
                          });
                          handleCloseDropdowns();
                        }}
                        className="w-full text-left px-3 py-2 text-[13px] text-[#141416]/85 hover:text-[#141416] hover:bg-[#141416]/5 rounded-lg transition-colors cursor-pointer"
                      >
                        {item.label}
                      </button>
                    ))}
                  </div>
                </div>
              )}
            </div>

            <button
              type="button"
              onClick={() => onScrollToSection('fresh-rail')}
              className="py-2 hover:text-[#141416] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              New in
            </button>

            {/* Colours */}
            <div className="relative">
              <button
                type="button"
                aria-expanded={openDropdown === 'colours'}
                onClick={() =>
                  setOpenDropdown((prev) => (prev === 'colours' ? null : 'colours'))
                }
                onMouseEnter={() => setOpenDropdown('colours')}
                className="flex items-center gap-1 py-2 hover:text-[#141416] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
              >
                Colours
                <ChevronDown className="w-3 h-3 opacity-60" />
              </button>
              {openDropdown === 'colours' && (
                <div className="absolute left-0 top-full pt-1 w-60">
                  <div className="bg-[#faf9f5] border border-[#141416]/10 rounded-xl shadow-[0_18px_40px_rgba(20,20,22,0.08)] p-2.5 grid grid-cols-2 gap-1">
                    {[
                      { name: 'Oxblood', hex: '#6d1e2b' },
                      { name: 'Oat', hex: '#dfd5c5' },
                      { name: 'Ecru', hex: '#f1ede1' },
                      { name: 'Chalk', hex: '#faf9f5' },
                      { name: 'Stone', hex: '#b9b4ab' },
                      { name: 'Sage', hex: '#8d9a84' },
                      { name: 'Cocoa', hex: '#6b5344' },
                      { name: 'Harbour', hex: '#4a6274' },
                      { name: 'Ink', hex: '#1c1f24' },
                    ].map((swatch) => (
                      <button
                        key={swatch.name}
                        type="button"
                        onClick={() => {
                          onOpenCatalog({
                            title: `Colour · ${swatch.name}`,
                            colour: swatch.name,
                          });
                          handleCloseDropdowns();
                        }}
                        className="flex items-center gap-2 px-2.5 py-2 text-[12.5px] text-[#141416]/85 hover:bg-[#141416]/5 rounded-lg transition-colors cursor-pointer"
                      >
                        <span
                          className="w-3.5 h-3.5 rounded-full border border-[#141416]/15 shrink-0"
                          style={{ backgroundColor: swatch.hex }}
                        />
                        {swatch.name}
                      </button>
                    ))}
                  </div>
                </div>
              )}
            </div>

            <button
              type="button"
              onClick={() => onScrollToSection('manifesto')}
              className="py-2 hover:text-[#141416] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              Our mills
            </button>
          </nav>
        </div>

        {/* Right: Utility actions */}
        <div className="flex items-center gap-5 text-[13.5px] font-medium text-[#141416]/90 shrink-0">
          <button
            type="button"
            onClick={onOpenSearch}
            className="hover:text-[#141416] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
          >
            Search
          </button>
          <button
            type="button"
            onClick={onOpenAccount}
            className="hidden sm:inline-block hover:text-[#141416] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
          >
            Account
          </button>
          <button
            type="button"
            onClick={onOpenBag}
            aria-label={`Bag, ${bagCount} items`}
            className="flex items-center gap-1.5 hover:text-[#141416] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
          >
            <span>Bag</span>
            <span className="inline-flex items-center justify-center min-w-[20px] h-[20px] px-1 rounded-full bg-[#141416] text-[#f6f5f2] text-[11px] font-semibold tabular-nums">
              {bagCount}
            </span>
          </button>
          <button
            type="button"
            aria-label={mobileMenuOpen ? 'Close menu' : 'Open menu'}
            onClick={() => setMobileMenuOpen((v) => !v)}
            className="md:hidden p-1.5 text-[#141416] cursor-pointer"
          >
            {mobileMenuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
          </button>
        </div>
      </div>

      {/* Mobile slide-down nav */}
      {mobileMenuOpen && (
        <div className="md:hidden bg-[#f6f5f2] border-t border-[#141416]/10 px-5 py-4 flex flex-col gap-3 text-[15px] font-medium">
          <button
            type="button"
            onClick={() => {
              onOpenCatalog({ title: 'Women', gender: 'women' });
              setMobileMenuOpen(false);
            }}
            className="text-left py-1"
          >
            Women
          </button>
          <button
            type="button"
            onClick={() => {
              onOpenCatalog({ title: 'Men', gender: 'men' });
              setMobileMenuOpen(false);
            }}
            className="text-left py-1"
          >
            Men
          </button>
          <button
            type="button"
            onClick={() => {
              onScrollToSection('fresh-rail');
              setMobileMenuOpen(false);
            }}
            className="text-left py-1"
          >
            New in
          </button>
          <button
            type="button"
            onClick={() => {
              onScrollToSection('wardrobe');
              setMobileMenuOpen(false);
            }}
            className="text-left py-1"
          >
            Wardrobe Builder
          </button>
          <button
            type="button"
            onClick={() => {
              onScrollToSection('manifesto');
              setMobileMenuOpen(false);
            }}
            className="text-left py-1"
          >
            Our mills
          </button>
          <button
            type="button"
            onClick={() => {
              onOpenAccount();
              setMobileMenuOpen(false);
            }}
            className="text-left py-1"
          >
            Account
          </button>
        </div>
      )}
    </header>
  );
}

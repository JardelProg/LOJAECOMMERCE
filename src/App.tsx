import { useEffect, useState } from 'react';
import { Footer } from './components/Footer';
import { FreshOffTheRail } from './components/FreshOffTheRail';
import { HalcyHero } from './components/HalcyHero';
import { Header } from './components/Header';
import { ManifestoBand } from './components/ManifestoBand';
import {
  AccountDrawer,
  BagDrawer,
  CatalogDrawer,
  ProductModal,
  SearchModal,
} from './components/Overlays';
import { OverheardAtTheTill } from './components/OverheardAtTheTill';
import { PickAFlavour } from './components/PickAFlavour';
import { ScoopWardrobe } from './components/ScoopWardrobe';
import { ShopTheLook } from './components/ShopTheLook';
import { TodayAtCounter } from './components/TodayAtCounter';
import { PRODUCTS } from './data/catalog';
import type { BagItem, CategoryId, Gender, Product } from './types/store';
import {
  addItemToBag,
  addLookToBag,
  calculateBagSummary,
  removeBagItem,
  updateBagQuantity,
} from './utils/storeLogic';

const BAG_STORAGE_KEY = 'halcy_scoop_bag_v1';

export default function App() {
  const [bag, setBag] = useState<BagItem[]>(() => {
    try {
      const raw = localStorage.getItem(BAG_STORAGE_KEY);
      if (!raw) return [];
      const parsed = JSON.parse(raw);
      return Array.isArray(parsed) ? parsed : [];
    } catch {
      return [];
    }
  });

  const [bagOpen, setBagOpen] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);
  const [accountOpen, setAccountOpen] = useState(false);
  const [activeProduct, setActiveProduct] = useState<Product | null>(null);
  const [catalogState, setCatalogState] = useState<{
    open: boolean;
    title: string;
    gender: Gender | 'all';
    category: CategoryId | 'all';
    colour: string;
    onlyNew: boolean;
  }>({
    open: false,
    title: 'Shop everything',
    gender: 'all',
    category: 'all',
    colour: 'all',
    onlyNew: false,
  });

  useEffect(() => {
    try {
      localStorage.setItem(BAG_STORAGE_KEY, JSON.stringify(bag));
    } catch {
      // Ignore storage quota issues
    }
  }, [bag]);

  const bagSummary = calculateBagSummary(bag, PRODUCTS);

  const handleAddToBag = (product: Product, size: string) => {
    setBag((prev) => addItemToBag(prev, product.id, size));
    setBagOpen(true);
  };

  const handleAddLook = (items: Product[]) => {
    const entries = items.map((item) => ({
      productId: item.id,
      size: item.sizes[Math.floor(item.sizes.length / 2)] ?? item.sizes[0],
    }));
    setBag((prev) => addLookToBag(prev, entries));
    setBagOpen(true);
  };

  const handleScrollToSection = (id: string) => {
    const el = document.getElementById(id);
    if (el) {
      el.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  };

  const openCatalog = (options: {
    title: string;
    gender?: Gender | 'all';
    category?: CategoryId | 'all';
    colour?: string;
    onlyNew?: boolean;
  }) => {
    setCatalogState({
      open: true,
      title: options.title,
      gender: options.gender ?? 'all',
      category: options.category ?? 'all',
      colour: options.colour ?? 'all',
      onlyNew: options.onlyNew ?? false,
    });
  };

  return (
    <div className="min-h-screen w-full bg-[#f6f5f2] text-[#141416]">
      <Header
        bagCount={bagSummary.itemCount}
        onOpenBag={() => setBagOpen(true)}
        onOpenSearch={() => setSearchOpen(true)}
        onOpenAccount={() => setAccountOpen(true)}
        onOpenCatalog={openCatalog}
        onScrollToSection={handleScrollToSection}
      />

      <main>
        {/* 1. Exact Halcy Header + Hero Banner + 5-piece Bottom-Right Look Strip */}
        <HalcyHero
          onSelectProduct={(p) => setActiveProduct(p)}
          onAddLook={handleAddLook}
          onExploreWardrobe={() => handleScrollToSection('wardrobe')}
        />

        {/* 2. Exact Manifesto Text + 9 Calm Colours + 6 Family Mills */}
        <ManifestoBand
          onSelectColour={(colourName) =>
            openCatalog({
              title: `Colour · ${colourName}`,
              colour: colourName,
            })
          }
        />

        {/* 3. Exact Scoop Interactive Wardrobe Builder */}
        <ScoopWardrobe
          onAddLook={handleAddLook}
          onSelectProduct={(p) => setActiveProduct(p)}
        />

        {/* 4. Exact Scoop "Pick a flavour" 5-card Expanding Category Strip */}
        <PickAFlavour
          onOpenCategory={(category, title) =>
            openCatalog({ title, category })
          }
          onShopEverything={() => openCatalog({ title: 'Shop everything' })}
        />

        {/* 5. Exact Scoop "Fresh off the rail" Hanging Clothing Rack */}
        <FreshOffTheRail
          onSelectProduct={(p) => setActiveProduct(p)}
          onSeeAllNewIn={() => openCatalog({ title: 'New in', onlyNew: true })}
        />

        {/* 6. Scoop "Today at the counter" Editorial Lookbook Hotspots */}
        <TodayAtCounter onAddLook={handleAddLook} />

        {/* 7. Scoop "Shop the look" 4 Flavour Look Cards */}
        <ShopTheLook
          onSelectProduct={(p) => setActiveProduct(p)}
          onAddLook={handleAddLook}
        />

        {/* 8. Scoop "Overheard at the till" Receipts & Promise Strip */}
        <OverheardAtTheTill />
      </main>

      <Footer
        onOpenCatalog={openCatalog}
        onScrollToSection={handleScrollToSection}
      />

      {/* Interactive Overlays */}
      <BagDrawer
        open={bagOpen}
        bag={bag}
        onClose={() => setBagOpen(false)}
        onUpdateQty={(productId, size, delta) =>
          setBag((prev) => updateBagQuantity(prev, productId, size, delta))
        }
        onRemoveItem={(productId, size) =>
          setBag((prev) => removeBagItem(prev, productId, size))
        }
        onClearBag={() => setBag([])}
        onOpenCatalog={() => openCatalog({ title: 'Shop everything' })}
      />

      <ProductModal
        product={activeProduct}
        onClose={() => setActiveProduct(null)}
        onAddToBag={handleAddToBag}
      />

      <CatalogDrawer
        state={catalogState}
        onClose={() => setCatalogState((prev) => ({ ...prev, open: false }))}
        onUpdateFilter={(patch) =>
          setCatalogState((prev) => ({ ...prev, ...patch }))
        }
        onSelectProduct={(p) => setActiveProduct(p)}
      />

      <SearchModal
        open={searchOpen}
        onClose={() => setSearchOpen(false)}
        onSelectProduct={(p) => setActiveProduct(p)}
      />

      <AccountDrawer
        open={accountOpen}
        onClose={() => setAccountOpen(false)}
      />
    </div>
  );
}

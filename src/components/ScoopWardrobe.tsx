import { useEffect, useMemo, useRef, useState } from 'react';
import {
  FLAVOUR_ORDER,
  FLAVOUR_THEMES,
  MANIFESTO_LINES,
  WARDROBE_BOTTOM_IDS,
  WARDROBE_SHOE_IDS,
  WARDROBE_TOP_IDS,
  getProductById,
} from '../data/catalog';
import type { Gender, Product } from '../types/store';
import { calculateLookTotal, formatCurrency } from '../utils/storeLogic';
import {
  type WardrobeRow,
  clamp,
  computeDrumItem,
  computeRowLayout,
  darkenColour,
  easeOutBack,
  easeOutCubic,
  getRowZIndex,
  wrapDelta,
} from '../utils/wardrobeMath';

interface ScoopWardrobeProps {
  onAddLook: (items: Product[]) => void;
  onSelectProduct: (product: Product) => void;
}

const ROWS: WardrobeRow[] = ['tops', 'bottoms', 'shoes'];
const AUTO_SHUFFLE_SECONDS = 7;

interface RowTween {
  from: number;
  to: number;
  t0: number;
  dur: number;
  back: boolean;
}

interface RowMotionState {
  off: number;
  vel: number;
  drag: boolean;
  lastX: number;
  lastT: number;
  moved: number;
  pid: number;
  downTarget: EventTarget | null;
  tw: RowTween | null;
  spring: number | null;
}

function createInitialMotion(): Record<WardrobeRow, RowMotionState> {
  return {
    tops: {
      off: 0,
      vel: 0,
      drag: false,
      lastX: 0,
      lastT: 0,
      moved: 0,
      pid: -1,
      downTarget: null,
      tw: null,
      spring: null,
    },
    bottoms: {
      off: 0,
      vel: 0,
      drag: false,
      lastX: 0,
      lastT: 0,
      moved: 0,
      pid: -1,
      downTarget: null,
      tw: null,
      spring: null,
    },
    shoes: {
      off: 0,
      vel: 0,
      drag: false,
      lastX: 0,
      lastT: 0,
      moved: 0,
      pid: -1,
      downTarget: null,
      tw: null,
      spring: null,
    },
  };
}

function isProductForGender(product: Product, gender: Gender): boolean {
  return product.genders.includes(gender);
}

export function ScoopWardrobe({
  onAddLook,
  onSelectProduct,
}: ScoopWardrobeProps) {
  const [gender, setGender] = useState<Gender>('women');
  const genderRef = useRef<Gender>('women');
  genderRef.current = gender;

  const allRows = useMemo(() => {
    const pick = (ids: readonly string[]) =>
      ids
        .map((id) => getProductById(id))
        .filter((p): p is Product => Boolean(p && p.image));
    return {
      tops: pick(WARDROBE_TOP_IDS),
      bottoms: pick(WARDROBE_BOTTOM_IDS),
      shoes: pick(WARDROBE_SHOE_IDS),
    };
  }, []);

  const pools = useMemo(
    () => ({
      tops: allRows.tops.filter((p) => isProductForGender(p, gender)),
      bottoms: allRows.bottoms.filter((p) => isProductForGender(p, gender)),
      shoes: allRows.shoes.filter((p) => isProductForGender(p, gender)),
    }),
    [allRows, gender]
  );

  const poolsRef = useRef(pools);
  poolsRef.current = pools;

  const flavours = useMemo(
    () => FLAVOUR_ORDER.map((id) => FLAVOUR_THEMES[id]),
    []
  );

  const stageRef = useRef<HTMLDivElement | null>(null);
  const itemRefs = useRef<Record<WardrobeRow, (HTMLDivElement | null)[]>>({
    tops: [],
    bottoms: [],
    shoes: [],
  });
  const tagRefs = useRef<Record<WardrobeRow, HTMLButtonElement | null>>({
    tops: null,
    bottoms: null,
    shoes: null,
  });

  const [stageSize, setStageSize] = useState({ w: 1440, h: 844 });
  const [activeIndices, setActiveIndices] = useState<Record<WardrobeRow, number>>({
    tops: 0,
    bottoms: 0,
    shoes: 0,
  });
  const [settled, setSettled] = useState<Record<WardrobeRow, boolean>>({
    tops: true,
    bottoms: true,
    shoes: true,
  });
  const [flavourIndex, setFlavourIndex] = useState(0); // Pistachio default matching Scoop
  const [diceFlipped, setDiceFlipped] = useState(false);

  const motionRef = useRef<Record<WardrobeRow, RowMotionState>>(
    createInitialMotion()
  );
  const lastInteractionRef = useRef(0);
  const introPlayedRef = useRef(false);
  const onSelectProductRef = useRef(onSelectProduct);
  onSelectProductRef.current = onSelectProduct;

  const actionsRef = useRef<{
    shuffle: (isIntro?: boolean, immediate?: boolean) => void;
    go: (row: WardrobeRow, delta: number) => void;
    kick: () => void;
  }>({
    shuffle: () => {},
    go: () => {},
    kick: () => {},
  });

  // Track container dimensions smoothly for exact responsive arc geometry.
  useEffect(() => {
    const el = stageRef.current;
    if (!el) return;
    const measure = () => {
      const rect = el.getBoundingClientRect();
      setStageSize({
        w: Math.max(1, rect.width),
        h: Math.max(1, rect.height),
      });
    };
    measure();
    const ro = new ResizeObserver(measure);
    ro.observe(el);
    return () => ro.disconnect();
  }, []);

  // Main 60fps 3D drum carousel animation, spring settle, pointer drag & click engine.
  useEffect(() => {
    const el = stageRef.current;
    if (!el) return;

    const prefersReduced =
      typeof window !== 'undefined' &&
      window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;

    let rafId = 0;
    let idleTimer = 0;
    let destroyed = false;
    let isVisible = false;
    let dirtyLayout = true;
    let prevTime = performance.now();

    const motion = motionRef.current;

    const clearIdleTimer = () => {
      if (idleTimer) {
        window.clearTimeout(idleTimer);
        idleTimer = 0;
      }
    };

    const scheduleIdleShuffle = () => {
      clearIdleTimer();
      if (
        AUTO_SHUFFLE_SECONDS <= 0 ||
        destroyed ||
        !isVisible ||
        document.hidden ||
        prefersReduced
      ) {
        return;
      }
      idleTimer = window.setTimeout(() => {
        idleTimer = 0;
        if (!destroyed && isVisible && !document.hidden && !prefersReduced) {
          const anyBusy = ROWS.some((r) => {
            const st = motion[r];
            return st.drag || Boolean(st.tw) || st.spring !== null;
          });
          if (!anyBusy) {
            actionsRef.current.shuffle(false);
          } else {
            scheduleIdleShuffle();
          }
        }
      }, AUTO_SHUFFLE_SECONDS * 1000);
    };

    const startTween = (
      row: WardrobeRow,
      to: number,
      dur: number,
      back: boolean,
      delay = 0
    ) => {
      const st = motion[row];
      st.spring = null;
      st.tw = {
        from: st.off,
        to,
        t0: performance.now() + delay,
        dur,
        back,
      };
      dirtyLayout = true;
    };

    const getRoundedOff = (row: WardrobeRow) => Math.round(motion[row].off);

    const getCurrentIdx = (row: WardrobeRow) => {
      const len = poolsRef.current[row].length || 1;
      return ((Math.round(motion[row].off) % len) + len) % len;
    };

    const ensureLoop = () => {
      dirtyLayout = true;
      if (!rafId && isVisible && !document.hidden && !destroyed) {
        prevTime = performance.now();
        rafId = requestAnimationFrame(tick);
      }
    };

    actionsRef.current.kick = ensureLoop;

    actionsRef.current.go = (row: WardrobeRow, delta: number) => {
      if (!poolsRef.current[row].length) return;
      lastInteractionRef.current = performance.now();
      clearIdleTimer();
      startTween(
        row,
        getRoundedOff(row) + delta,
        prefersReduced ? 1 : 650 + Math.abs(delta) * 90,
        false
      );
      setSettled((prev) => ({ ...prev, [row]: false }));
      ensureLoop();
    };

    actionsRef.current.shuffle = (isIntro = false, immediate = false) => {
      clearIdleTimer();
      const dirs: Record<WardrobeRow, number> = {
        tops: 1,
        bottoms: -1,
        shoes: 1,
      };
      ROWS.forEach((row, rowIdx) => {
        const len = poolsRef.current[row].length;
        if (!len) return;
        const current = getCurrentIdx(row);
        const candidates: number[] = [];
        for (let i = 0; i < len; i++) {
          if (i !== current || len === 1) candidates.push(i);
        }
        const target = candidates.length
          ? candidates[Math.floor(Math.random() * candidates.length)]
          : current;
        const dir = dirs[row];
        const forwardSteps =
          dir > 0
            ? (((target - current) % len) + len) % len
            : (((current - target) % len) + len) % len;
        const extraTurns = isIntro ? 0 : Math.max(1, Math.ceil(6 / len)) * len;
        const to = getRoundedOff(row) + dir * (extraTurns + forwardSteps);
        if (isIntro) {
          motion[row].off = to - dir * (Math.max(8, len) + 3);
        }
        startTween(
          row,
          to,
          prefersReduced ? 1 : 1500 + rowIdx * 260,
          true,
          prefersReduced ? 0 : rowIdx * 140 + (isIntro && !immediate ? 150 : 0)
        );
      });

      if (!isIntro) {
        lastInteractionRef.current = performance.now();
        setFlavourIndex((prev) => (prev + 1) % flavours.length);
      }
      setDiceFlipped((prev) => !prev);
      setSettled({ tops: false, bottoms: false, shoes: false });
      ensureLoop();
    };

    let lastIndices: Record<WardrobeRow, number> = {
      tops: -1,
      bottoms: -1,
      shoes: -1,
    };
    let lastSettled: Record<WardrobeRow, boolean> = {
      tops: false,
      bottoms: false,
      shoes: false,
    };

    const renderFrame = (now: number): boolean => {
      const dt = Math.min(0.05, Math.max(0.001, (now - prevTime) / 1000));
      prevTime = now;

      const curPools = poolsRef.current;
      const rect = el.getBoundingClientRect();
      const width = Math.max(1, rect.width);
      const height = Math.max(1, rect.height);
      const centerX = width / 2;

      let anyMoving = false;
      const nextIndices: Record<WardrobeRow, number> = { ...lastIndices };
      const nextSettled: Record<WardrobeRow, boolean> = { ...lastSettled };

      for (const row of ROWS) {
        const st = motion[row];
        const items = curPools[row];
        const len = items.length;
        if (!len) continue;

        const prevOff = st.off;

        if (st.tw) {
          const progress = (now - st.tw.t0) / st.tw.dur;
          if (progress >= 0) {
            const p = clamp(progress, 0, 1);
            const eased = st.tw.back ? easeOutBack(p, 0.7) : easeOutCubic(p);
            st.off = st.tw.from + (st.tw.to - st.tw.from) * eased;
            if (progress >= 1) {
              st.off = st.tw.to;
              st.tw = null;
            }
          }
        } else if (st.spring !== null && !st.drag) {
          const accel = -90 * (st.off - st.spring) - 17 * st.vel;
          st.vel += accel * dt;
          st.off += st.vel * dt;
          if (Math.abs(st.off - st.spring) < 0.001 && Math.abs(st.vel) < 0.01) {
            st.off = st.spring;
            st.vel = 0;
            st.spring = null;
          }
        }

        const vel = st.drag ? st.vel : (st.off - prevOff) / dt;
        if (!st.drag && !st.tw && st.spring === null) {
          st.vel = 0;
        }

        const moving = st.drag || Boolean(st.tw) || st.spring !== null;
        if (moving) anyMoving = true;

        nextIndices[row] = ((Math.round(st.off) % len) + len) % len;
        nextSettled[row] = !moving;

        const layout = computeRowLayout(row, width, height);
        const nodes = itemRefs.current[row];

        for (let i = 0; i < len; i++) {
          const node = nodes[i];
          if (!node) continue;
          const delta = wrapDelta(i - st.off, len);
          const tr = computeDrumItem(delta, layout, vel);

          if (!tr.visible) {
            if (node.style.visibility !== 'hidden') {
              node.style.visibility = 'hidden';
            }
            continue;
          }

          node.style.visibility = 'visible';
          node.style.width = `${layout.w}px`;
          node.style.height = `${layout.h}px`;
          node.style.transform = `translate3d(${(centerX + tr.x - layout.w / 2).toFixed(2)}px, ${(layout.cy - layout.h / 2).toFixed(2)}px, 0) perspective(900px) rotateY(${tr.rot.toFixed(2)}deg) scale(${tr.scale.toFixed(4)})`;
          node.style.opacity = tr.op.toFixed(3);

          const blurRounded = Math.round(tr.blur * 2) / 2;
          const filterVal = blurRounded > 0.25 ? `blur(${blurRounded}px)` : 'none';
          if (node.style.filter !== filterVal) {
            node.style.filter = filterVal;
          }
          node.style.zIndex = String(getRowZIndex(row, tr.z));
        }

        const tagNode = tagRefs.current[row];
        if (tagNode) {
          const isMobile = width < 640;
          const tagW = tagNode.offsetWidth || 164;
          const tagX = Math.min(
            isMobile ? centerX + layout.w * 0.3 : centerX + layout.w * 0.52 + 14,
            width - tagW - 12
          );
          const tagY =
            row === 'tops' || row === 'bottoms'
              ? layout.cy - layout.h * 0.12
              : layout.cy - 6;

          if (isMobile) {
            tagNode.style.left = 'auto';
            tagNode.style.right = '14px';
            tagNode.style.transform = `translate3d(0px, ${tagY.toFixed(1)}px, 0)`;
          } else {
            tagNode.style.left = '0px';
            tagNode.style.right = 'auto';
            tagNode.style.transform = `translate3d(${tagX.toFixed(1)}px, ${tagY.toFixed(1)}px, 0)`;
          }
        }
      }

      const changed = ROWS.some(
        (r) =>
          nextIndices[r] !== lastIndices[r] ||
          nextSettled[r] !== lastSettled[r]
      );
      if (changed) {
        lastIndices = nextIndices;
        lastSettled = nextSettled;
        setActiveIndices(nextIndices);
        setSettled(nextSettled);
      }

      dirtyLayout = false;
      return anyMoving;
    };

    const tick = (now: number) => {
      rafId = 0;
      if (destroyed) return;
      const keepGoing = renderFrame(now);
      if ((keepGoing || dirtyLayout) && isVisible && !document.hidden) {
        rafId = requestAnimationFrame(tick);
      } else if (isVisible && !document.hidden) {
        scheduleIdleShuffle();
      }
    };

    // Initial synchronous placement so there is zero layout jump before first frame.
    renderFrame(performance.now());

    const ro = new ResizeObserver(() => {
      dirtyLayout = true;
      if (isVisible && !document.hidden) {
        ensureLoop();
      } else {
        renderFrame(performance.now());
      }
    });
    ro.observe(el);

    const onPointerDown = (e: PointerEvent) => {
      const target = e.target as HTMLElement | null;
      if (target?.closest('[data-controls]') || target?.closest('[data-tag]')) {
        return;
      }
      const rowEl = target?.closest<HTMLElement>('[data-row]');
      if (!rowEl) return;
      const row = rowEl.dataset.row as WardrobeRow;
      if (!poolsRef.current[row]?.length) return;

      clearIdleTimer();
      const st = motion[row];
      st.drag = true;
      st.tw = null;
      st.spring = null;
      st.lastX = e.clientX;
      st.lastT = performance.now();
      st.vel = 0;
      st.moved = 0;
      st.pid = e.pointerId;
      st.downTarget = e.target;
      lastInteractionRef.current = performance.now();
      setSettled((prev) => ({ ...prev, [row]: false }));
      ensureLoop();
    };

    const onPointerMove = (e: PointerEvent) => {
      const rect = el.getBoundingClientRect();
      for (const row of ROWS) {
        const st = motion[row];
        if (!st.drag || st.pid !== e.pointerId) continue;
        const layout = computeRowLayout(row, rect.width, rect.height);
        const dx = e.clientX - st.lastX;
        const now = performance.now();
        const dt = Math.max(1, now - st.lastT) / 1000;
        st.lastX = e.clientX;
        st.lastT = now;
        st.moved += Math.abs(dx);
        const dOff = -dx / layout.step;
        st.off += dOff;
        st.vel = st.vel * 0.6 + (dOff / dt) * 0.4;
        dirtyLayout = true;
        if (st.moved > 6) e.preventDefault();
      }
    };

    const onPointerUp = (e: PointerEvent) => {
      for (const row of ROWS) {
        const st = motion[row];
        if (!st.drag || st.pid !== e.pointerId) continue;
        st.drag = false;
        lastInteractionRef.current = performance.now();

        if (st.moved < 6) {
          const itemEl = (st.downTarget as HTMLElement | null)?.closest<HTMLElement>(
            '[data-idx]'
          );
          const len = poolsRef.current[row].length;
          if (itemEl && len) {
            const idx = parseInt(itemEl.dataset.idx || '0', 10);
            const delta = Math.round(wrapDelta(idx - st.off, len));
            if (delta !== 0) {
              actionsRef.current.go(row, delta);
              continue;
            }
            const product = poolsRef.current[row][idx];
            if (product) {
              onSelectProductRef.current(product);
              ensureLoop();
              continue;
            }
          }
        }

        const projected = st.off + clamp(st.vel, -30, 30) * 0.22;
        st.spring = Math.round(projected);
        ensureLoop();
      }
    };

    el.addEventListener('pointerdown', onPointerDown);
    window.addEventListener('pointermove', onPointerMove, { passive: false });
    window.addEventListener('pointerup', onPointerUp);
    window.addEventListener('pointercancel', onPointerUp);

    const observer = new IntersectionObserver(
      (entries) => {
        isVisible = entries[0]?.isIntersecting ?? false;
        if (isVisible) {
          lastInteractionRef.current = performance.now();
          if (!introPlayedRef.current && !prefersReduced) {
            introPlayedRef.current = true;
            actionsRef.current.shuffle(true, false);
          } else {
            ensureLoop();
          }
        } else {
          clearIdleTimer();
          if (rafId) {
            cancelAnimationFrame(rafId);
            rafId = 0;
          }
        }
      },
      { threshold: 0.2 }
    );
    observer.observe(el);

    const onVisChange = () => {
      if (document.hidden) {
        clearIdleTimer();
      } else if (isVisible) {
        ensureLoop();
      }
    };
    document.addEventListener('visibilitychange', onVisChange);

    return () => {
      destroyed = true;
      clearIdleTimer();
      cancelAnimationFrame(rafId);
      ro.disconnect();
      el.removeEventListener('pointerdown', onPointerDown);
      window.removeEventListener('pointermove', onPointerMove);
      window.removeEventListener('pointerup', onPointerUp);
      window.removeEventListener('pointercancel', onPointerUp);
      observer.disconnect();
      document.removeEventListener('visibilitychange', onVisChange);
    };
  }, [flavours.length]);

  // Spin cleanly to the new gender's pool when Women/Men toggle switches.
  const firstGenderRef = useRef(true);
  useEffect(() => {
    if (firstGenderRef.current) {
      firstGenderRef.current = false;
      return;
    }
    itemRefs.current = { tops: [], bottoms: [], shoes: [] };
    lastInteractionRef.current = performance.now();
    actionsRef.current.shuffle(true, true);
    actionsRef.current.kick();
  }, [gender]);

  const activeFlavour = flavours[flavourIndex % flavours.length];
  const isMobile = stageSize.w < 640;

  const selectedItems = useMemo(
    () => ({
      tops: pools.tops[activeIndices.tops % Math.max(1, pools.tops.length)],
      bottoms:
        pools.bottoms[activeIndices.bottoms % Math.max(1, pools.bottoms.length)],
      shoes: pools.shoes[activeIndices.shoes % Math.max(1, pools.shoes.length)],
    }),
    [pools, activeIndices]
  );

  const lookTotal = calculateLookTotal([
    selectedItems.tops,
    selectedItems.bottoms,
    selectedItems.shoes,
  ]);
  const allSettled = ROWS.every((r) => settled[r] || !pools[r].length);

  const handleAddLookClick = () => {
    const items = ROWS.map((r) => selectedItems[r]).filter(
      (item): item is Product => Boolean(item)
    );
    onAddLook(items);
  };

  return (
    <section
      id="wardrobe"
      ref={stageRef}
      aria-label="The Wardrobe interactive outfit builder"
      className="relative isolate z-0 scroll-mt-14 w-full h-[calc(100vh-3.5rem)] min-h-[680px] max-h-[920px] overflow-hidden select-none"
      style={{
        backgroundColor: activeFlavour.bg,
        color: 'rgb(23, 20, 15)',
        fontFamily: 'var(--font-scoop-sans)',
        transition: 'background-color 1.4s cubic-bezier(0.22, 1, 0.36, 1)',
        touchAction: 'pan-y',
      }}
    >
      {/* Subtle radial spotlight behind the center column (exact Scoop recipe) */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute rounded-full"
        style={{
          left: '50%',
          top: '52%',
          width: isMobile ? '120%' : '70%',
          aspectRatio: '1 / 1',
          transform: 'translate(-50%, -50%)',
          background:
            'radial-gradient(closest-side, rgba(255,255,255,0.75), rgba(255,255,255,0) 72%)',
        }}
      />

      {/* Quiet Porto manifesto note tucked cleanly into the upper sky band */}
      <div className="pointer-events-none absolute inset-x-0 top-5 md:top-7 z-20 flex flex-col items-center px-5 text-center">
        <span
          className="text-[11px] font-semibold uppercase tracking-[0.14em] text-[#17140f]/55"
          style={{ fontFamily: 'var(--font-scoop-sans)' }}
        >
          The Wardrobe
        </span>
        <p className="mt-1 max-w-[540px] text-[12px] sm:text-[13px] leading-[1.35] text-[#17140f]/68">
          {MANIFESTO_LINES.join(' ')}
        </p>
      </div>

      {/* Giant crossfading gelato flavour wordmarks behind the garments */}
      {flavours.map((flavour, idx) => {
        const isActive = idx === flavourIndex % flavours.length;
        return (
          <div
            key={flavour.id}
            aria-hidden="true"
            className="pointer-events-none absolute inset-x-0 text-center whitespace-nowrap leading-none"
            style={{
              fontFamily: 'var(--font-scoop-display)',
              fontWeight: 600,
              top: isMobile ? '40%' : '46%',
              fontSize: isMobile ? '27vw' : 'min(19vw, 30vh)',
              letterSpacing: '-0.05em',
              color: darkenColour(flavour.bg, 0.045),
              transform: `translateY(-50%) scale(${isActive ? 1 : 1.06})`,
              opacity: isActive ? 1 : 0,
              filter: isActive ? 'blur(0px)' : 'blur(14px)',
              transition:
                'opacity 1.1s ease, filter 1.1s ease, transform 1.4s cubic-bezier(0.22, 1, 0.36, 1)',
            }}
          >
            {flavour.label}
          </div>
        );
      })}

      {/* Invisible drag hit layers matching exact row geometry */}
      {ROWS.map((row) => {
        const layout = computeRowLayout(row, stageSize.w, stageSize.h);
        return (
          <div
            key={`hit-${row}`}
            data-row={row}
            className="absolute inset-x-0 cursor-grab active:cursor-grabbing"
            style={{
              top: layout.cy - layout.h / 2,
              height: layout.h,
              zIndex: row === 'tops' ? 3 : row === 'shoes' ? 2 : 1,
            }}
          />
        );
      })}

      {/* Curved 3D cylindrical garment reels (real transparent studio WebP cutouts) */}
      <div className="pointer-events-none absolute inset-0">
        {ROWS.map((row) =>
          pools[row].map((product, idx) => (
            <div
              key={`${gender}-${row}-${product.id}`}
              data-row={row}
              data-idx={idx}
              ref={(node) => {
                itemRefs.current[row][idx] = node;
              }}
              className="pointer-events-auto absolute left-0 top-0 cursor-grab active:cursor-grabbing will-change-[transform,opacity,filter]"
              style={{
                transformOrigin: '50% 50%',
                visibility: 'hidden',
              }}
            >
              <img
                src={product.image}
                alt={product.name}
                draggable={false}
                decoding="async"
                className="block w-full h-full object-contain pointer-events-none"
                style={{
                  objectPosition:
                    row === 'tops'
                      ? '50% 100%'
                      : row === 'bottoms'
                        ? '50% 0%'
                        : '50% 50%',
                  filter: 'drop-shadow(0 18px 22px rgba(40, 30, 20, 0.16))',
                }}
              />
            </div>
          ))
        )}
      </div>

      {/* Floating frosted-glass price pills (reveal after each row settles) */}
      {ROWS.map((row) => {
        const product = selectedItems[row];
        const showTag = Boolean(product && settled[row]);
        return (
          <button
            key={`tag-${row}`}
            type="button"
            data-tag={row}
            aria-label={
              product
                ? `View ${product.name}, ${formatCurrency(product.price)}`
                : undefined
            }
            onClick={() => product && onSelectProduct(product)}
            ref={(node) => {
              tagRefs.current[row] = node;
            }}
            className="absolute top-0 z-[400] cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#17140f] rounded-full"
            style={{
              left: isMobile ? 'auto' : 0,
              right: isMobile ? 14 : 'auto',
              pointerEvents: showTag ? 'auto' : 'none',
            }}
          >
            <div
              className="flex items-center gap-2.5 rounded-full whitespace-nowrap hover:bg-white/80 transition-colors"
              style={{
                padding: isMobile ? '7px 11px' : '9px 14px',
                backgroundColor: 'rgba(255, 255, 255, 0.62)',
                backdropFilter: 'blur(14px)',
                WebkitBackdropFilter: 'blur(14px)',
                boxShadow:
                  '0 1px 2px rgba(0, 0, 0, 0.06), 0 8px 24px rgba(40, 30, 20, 0.08)',
                fontSize: isMobile ? 12 : 14,
                lineHeight: 1.2,
                opacity: showTag ? 1 : 0,
                transform: showTag ? 'translateY(0px)' : 'translateY(8px)',
                filter: showTag ? 'blur(0px)' : 'blur(6px)',
                transition: showTag
                  ? 'opacity 0.7s ease 0.15s, transform 0.9s cubic-bezier(0.22, 1, 0.36, 1) 0.15s, filter 0.7s ease 0.15s'
                  : 'opacity 0.25s ease, transform 0.25s ease, filter 0.25s ease',
              }}
            >
              <span className="opacity-80 text-[#17140f]">{product?.name}</span>
              {product && (
                <span className="font-semibold tabular-nums text-[#17140f]">
                  {formatCurrency(product.price)}
                </span>
              )}
            </div>
          </button>
        );
      })}

      {/* Bottom controls bar matching Scoop live hero pixel-for-pixel */}
      <div
        data-controls="true"
        className="absolute z-[500] flex items-center justify-between gap-3"
        style={{
          left: isMobile ? 16 : 32,
          right: isMobile ? 16 : 32,
          bottom: isMobile ? 18 : 28,
          flexWrap: isMobile ? 'wrap' : 'nowrap',
        }}
      >
        {/* Left: Shuffle dice pill + Women/Men sliding toggle */}
        <div className="flex items-center gap-3.5">
          <button
            type="button"
            onClick={() => {
              actionsRef.current.shuffle(false);
              actionsRef.current.kick();
            }}
            aria-label="Shuffle"
            className="flex items-center gap-2.5 rounded-full border-0 cursor-pointer font-semibold active:scale-[0.98] transition-transform"
            style={{
              height: isMobile ? 46 : 52,
              padding: isMobile ? '0 18px 0 6px' : '0 22px 0 6px',
              backgroundColor: 'rgb(23, 20, 15)',
              color: 'rgb(251, 248, 242)',
              fontSize: isMobile ? 14 : 15,
              boxShadow: '0 10px 30px rgba(20, 16, 10, 0.18)',
            }}
          >
            <span
              className="rounded-full grid place-items-center shrink-0"
              style={{
                width: isMobile ? 34 : 40,
                height: isMobile ? 34 : 40,
                backgroundColor: activeFlavour.bg,
                color: 'rgb(23, 20, 15)',
                transition:
                  'background-color 1.4s ease, transform 0.9s cubic-bezier(0.22, 1, 0.36, 1)',
                transform: diceFlipped ? 'rotate(180deg)' : 'rotate(0deg)',
              }}
            >
              <svg
                width="20"
                height="20"
                viewBox="0 0 24 24"
                fill="none"
                aria-hidden="true"
              >
                <rect
                  x="3.5"
                  y="3.5"
                  width="17"
                  height="17"
                  rx="4.5"
                  stroke="currentColor"
                  strokeWidth="1.8"
                />
                <circle cx="8.5" cy="8.5" r="1.5" fill="currentColor" />
                <circle cx="15.5" cy="8.5" r="1.5" fill="currentColor" />
                <circle cx="12" cy="12" r="1.5" fill="currentColor" />
                <circle cx="8.5" cy="15.5" r="1.5" fill="currentColor" />
                <circle cx="15.5" cy="15.5" r="1.5" fill="currentColor" />
              </svg>
            </span>
            Shuffle
          </button>

          <div
            role="radiogroup"
            aria-label="Show looks for"
            className="relative flex items-center rounded-full"
            style={{
              height: isMobile ? 46 : 52,
              padding: 5,
              backgroundColor: 'rgba(255, 255, 255, 0.62)',
              backdropFilter: 'blur(14px)',
              WebkitBackdropFilter: 'blur(14px)',
              boxShadow:
                '0 1px 2px rgba(0, 0, 0, 0.06), 0 8px 24px rgba(40, 30, 20, 0.08)',
            }}
          >
            <span
              aria-hidden="true"
              className="absolute rounded-full"
              style={{
                top: 5,
                bottom: 5,
                left: 5,
                width: 'calc(50% - 5px)',
                backgroundColor: 'rgb(23, 20, 15)',
                transform:
                  gender === 'men' ? 'translateX(100%)' : 'translateX(0%)',
                transition: 'transform 0.7s cubic-bezier(0.22, 1, 0.36, 1)',
              }}
            />
            {(['women', 'men'] as const).map((g) => (
              <button
                key={g}
                type="button"
                role="radio"
                aria-checked={gender === g}
                onClick={() => setGender(g)}
                className="relative z-10 flex-1 h-full rounded-full border-0 bg-transparent font-semibold capitalize cursor-pointer"
                style={{
                  minWidth: isMobile ? 66 : 78,
                  padding: '0 14px',
                  fontSize: isMobile ? 14 : 15,
                  color:
                    gender === g ? 'rgb(251, 248, 242)' : 'rgb(23, 20, 15)',
                  transition: 'color 0.5s ease',
                }}
              >
                {g}
              </button>
            ))}
          </div>
        </div>

        {/* Right: Look total + frosted Add the look CTA */}
        <div
          className="flex items-center ml-auto"
          style={{ gap: isMobile ? 10 : 18 }}
        >
          <div className="flex flex-col items-end leading-[1.15]">
            <span
              className="text-[#17140f]/60"
              style={{ fontSize: isMobile ? 12 : 13 }}
            >
              The look
            </span>
            <span
              className="font-semibold tabular-nums text-[#17140f]"
              style={{
                fontSize: isMobile ? 18 : 22,
                opacity: allSettled ? 1 : 0.35,
                transition: 'opacity 0.4s ease',
              }}
            >
              {formatCurrency(lookTotal)}
            </span>
          </div>

          <button
            type="button"
            onClick={handleAddLookClick}
            className="flex items-center gap-2.5 rounded-full border-0 font-semibold cursor-pointer whitespace-nowrap hover:bg-white/90 transition-colors"
            style={{
              height: isMobile ? 46 : 52,
              padding: isMobile ? '0 18px' : '0 24px',
              backgroundColor: 'rgba(255, 255, 255, 0.7)',
              backdropFilter: 'blur(14px)',
              WebkitBackdropFilter: 'blur(14px)',
              color: 'rgb(23, 20, 15)',
              fontSize: isMobile ? 14 : 15,
              boxShadow:
                '0 1px 2px rgba(0, 0, 0, 0.06), 0 10px 30px rgba(40, 30, 20, 0.10)',
            }}
          >
            <svg
              width="18"
              height="18"
              viewBox="0 0 24 24"
              fill="none"
              aria-hidden="true"
            >
              <path
                d="M5 8h14l-1.2 11.2a2 2 0 0 1-2 1.8H8.2a2 2 0 0 1-2-1.8L5 8Z"
                stroke="currentColor"
                strokeWidth="1.8"
                strokeLinejoin="round"
              />
              <path
                d="M9 10V6.5a3 3 0 0 1 6 0V10"
                stroke="currentColor"
                strokeWidth="1.8"
                strokeLinecap="round"
              />
            </svg>
            Add the look
          </button>
        </div>
      </div>
    </section>
  );
}

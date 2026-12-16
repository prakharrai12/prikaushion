import React, { useEffect, useRef } from 'react';
import { gsap } from '../lib/gsap';
import { isReducedMotion } from '../lib/utils';

export const Marquee: React.FC = () => {
  const sectionRef = useRef<HTMLElement>(null);
  const row1Ref = useRef<HTMLDivElement>(null);
  const row2Ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const section = sectionRef.current;
    const row1El = row1Ref.current;
    const row2El = row2Ref.current;
    if (!section || !row1El || !row2El) return;

    let lastScroll = window.scrollY;
    let velocity = 0;
    let currentX1 = 0;
    let halfW1 = row1El.scrollWidth / 2;
    let halfW2 = row2El.scrollWidth / 2;
    let currentX2 = -halfW2 * 0.5;
    let isRow1Hovered = false;
    let isRow2Hovered = false;
    let isVisible = false;
    let tickerAttached = false;

    const measureWidths = () => {
      halfW1 = row1El.scrollWidth / 2;
      halfW2 = row2El.scrollWidth / 2;
    };

    const syncTicker = () => {
      const shouldRun =
        isVisible &&
        !document.hidden &&
        !isReducedMotion() &&
        !(isRow1Hovered && isRow2Hovered);

      if (shouldRun && !tickerAttached) {
        gsap.ticker.add(animate);
        tickerAttached = true;
      } else if (!shouldRun && tickerAttached) {
        gsap.ticker.remove(animate);
        tickerAttached = false;
      }
    };

    const onMouseEnter1 = () => { isRow1Hovered = true; syncTicker(); };
    const onMouseLeave1 = () => { isRow1Hovered = false; syncTicker(); };
    const onMouseEnter2 = () => { isRow2Hovered = true; syncTicker(); };
    const onMouseLeave2 = () => { isRow2Hovered = false; syncTicker(); };

    row1El.addEventListener('mouseenter', onMouseEnter1);
    row1El.addEventListener('mouseleave', onMouseLeave1);
    row2El.addEventListener('mouseenter', onMouseEnter2);
    row2El.addEventListener('mouseleave', onMouseLeave2);

    const onScroll = () => {
      const currentScroll = window.scrollY;
      velocity = currentScroll - lastScroll;
      lastScroll = currentScroll;
    };

    window.addEventListener('scroll', onScroll, { passive: true });

    const resizeObserver = new ResizeObserver(measureWidths);
    resizeObserver.observe(row1El);
    resizeObserver.observe(row2El);

    const intersectionObserver = new IntersectionObserver(
      (entries) => {
        isVisible = entries[0]?.isIntersecting ?? false;
        syncTicker();
      },
      { threshold: 0 }
    );
    intersectionObserver.observe(section);

    const onVisibilityChange = () => syncTicker();
    document.addEventListener('visibilitychange', onVisibilityChange);

    const animate = (_time: number, deltaTime: number) => {
      const dt = Math.min(deltaTime, 50) / 16.667;
      velocity *= Math.pow(0.92, dt);
      const speedMultiplier = Math.min(4, Math.max(1, 1 + Math.abs(velocity) * 0.04));
      const direction = velocity < -1 ? -1 : 1;

      if (!isRow1Hovered && halfW1 > 0) {
        currentX1 -= 1.2 * speedMultiplier * direction * dt;
        if (currentX1 < -halfW1) currentX1 += halfW1;
        else if (currentX1 > 0) currentX1 -= halfW1;
        row1El.style.transform = `translate3d(${currentX1.toFixed(2)}px, 0, 0)`;
      }

      if (!isRow2Hovered && halfW2 > 0) {
        currentX2 += 0.9 * speedMultiplier * direction * dt;
        if (currentX2 > 0) currentX2 -= halfW2;
        else if (currentX2 < -halfW2) currentX2 += halfW2;
        row2El.style.transform = `translate3d(${currentX2.toFixed(2)}px, 0, 0)`;
      }
    };

    syncTicker();

    return () => {
      window.removeEventListener('scroll', onScroll);
      document.removeEventListener('visibilitychange', onVisibilityChange);
      resizeObserver.disconnect();
      intersectionObserver.disconnect();
      if (tickerAttached) gsap.ticker.remove(animate);
      row1El.removeEventListener('mouseenter', onMouseEnter1);
      row1El.removeEventListener('mouseleave', onMouseLeave1);
      row2El.removeEventListener('mouseenter', onMouseEnter2);
      row2El.removeEventListener('mouseleave', onMouseLeave2);
    };
  }, []);

  const row1Phrases = [
    'FRONTEND DEVELOPMENT',
    'UI/UX DESIGN',
    'REACT',
    'INTERACTIVE WEB',
    'EDUCATION',
    'IoT TINKERING',
  ];

  const row2Phrases = [
    'PRIKAUSHION',
    'BUILT IN NEW DELHI',
    'OPEN FOR PROJECTS',
    'PRIKAUSHION',
    'CRAFTED NOT GENERATED',
  ];

  const renderRow1Chunk = (keyPrefix: string) => (
    <div key={keyPrefix} className="flex shrink-0 items-center gap-8 md:gap-14">
      {row1Phrases.map((phrase, idx) => (
        <span key={idx} className="flex items-center gap-8 md:gap-14">
          <span className="font-display font-extrabold text-[clamp(1.4rem,3vw,2.75rem)] text-bone uppercase tracking-tight whitespace-nowrap hover:text-crimson transition-colors duration-200">
            {phrase}
          </span>
          <svg viewBox="0 0 100 100" fill="#E01B24" className="w-5 h-5 md:w-6 md:h-6 shrink-0">
            <path d="M50 0 C50 32 68 50 100 50 C68 50 50 68 50 100 C50 68 32 50 0 50 C32 50 50 32 50 0 Z" />
          </svg>
        </span>
      ))}
    </div>
  );

  const renderRow2Chunk = (keyPrefix: string) => (
    <div key={keyPrefix} className="flex shrink-0 items-center gap-8 md:gap-14">
      {row2Phrases.map((phrase, idx) => (
        <span key={idx} className="flex items-center gap-8 md:gap-14">
          <span className="font-display font-light italic text-[clamp(1.25rem,2.5vw,2.25rem)] text-ghost uppercase tracking-wide whitespace-nowrap hover:text-crimson hover:[-webkit-text-stroke:0] transition-colors duration-200">
            {phrase}
          </span>
          <svg viewBox="0 0 100 100" fill="#F4EFE4" className="w-4 h-4 md:w-5 md:h-5 shrink-0 opacity-40">
            <path d="M50 0 C50 32 68 50 100 50 C68 50 50 68 50 100 C50 68 32 50 0 50 C32 50 50 32 50 0 Z" />
          </svg>
        </span>
      ))}
    </div>
  );

  return (
    <section
      ref={sectionRef}
      data-intentional-mask="true"
      className="relative w-full py-6 md:py-8 border-y border-bone-faint bg-ink/40 backdrop-blur-sm overflow-hidden select-none z-10"
      aria-label="Marquee highlighting frontend development and studio focus"
    >
      {/* Row 1 -> Left */}
      <div data-intentional-mask="true" className="w-full overflow-hidden flex items-center mb-3">
        <div ref={row1Ref} className="flex items-center gap-8 md:gap-14 will-change-transform">
          {renderRow1Chunk('r1-a')}
          {renderRow1Chunk('r1-b')}
          {renderRow1Chunk('r1-c')}
        </div>
      </div>

      {/* Row 2 -> Right */}
      <div data-intentional-mask="true" className="w-full overflow-hidden flex items-center">
        <div ref={row2Ref} className="flex items-center gap-8 md:gap-14 will-change-transform">
          {renderRow2Chunk('r2-a')}
          {renderRow2Chunk('r2-b')}
          {renderRow2Chunk('r2-c')}
        </div>
      </div>
    </section>
  );
};

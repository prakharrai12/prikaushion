import React, { useEffect, useRef, useState } from 'react';
import { gsap } from '../lib/gsap';
import { DUR, EASE } from '../lib/ease';
import { isReducedMotion } from '../lib/utils';

interface PreloaderProps {
  onComplete: () => void;
}

export const Preloader: React.FC<PreloaderProps> = ({ onComplete }) => {
  const [counter, setCounter] = useState(0);
  const curtainTopRef = useRef<HTMLDivElement>(null);
  const curtainBottomRef = useRef<HTMLDivElement>(null);
  const logoRef = useRef<HTMLDivElement>(null);
  const progressLineRef = useRef<HTMLDivElement>(null);
  const seamLineRef = useRef<HTMLDivElement>(null);
  const completedRef = useRef(false);

  const finish = () => {
    if (completedRef.current) return;
    completedRef.current = true;
    try {
      sessionStorage.setItem('prikaushion_seen', '1');
    } catch {
      // ignore storage restrictions
    }
    onComplete();
  };

  useEffect(() => {
    if (isReducedMotion()) {
      finish();
      return;
    }

    let isReturning = false;
    try {
      isReturning = sessionStorage.getItem('prikaushion_seen') === '1';
    } catch {
      isReturning = false;
    }

    const tl = gsap.timeline({
      onComplete: finish,
    });

    if (isReturning) {
      // Fast ~0.55s sequence for returning visitors
      const obj = { val: 0 };
      tl.to(obj, {
        val: 100,
        duration: 0.25,
        ease: EASE.out,
        onUpdate: () => setCounter(Math.floor(obj.val)),
      }, 0);
      tl.to(logoRef.current, { opacity: 0, scale: 1.03, duration: 0.18, ease: EASE.out }, 0.2);
      tl.to([curtainTopRef.current, curtainBottomRef.current], {
        yPercent: (i) => (i === 0 ? -100 : 100),
        duration: DUR.ui,
        ease: EASE.out,
      }, 0.22);
    } else {
      // Crisp ~1.25s sequence (under 1.5s) animating only transform & opacity
      tl.fromTo(
        logoRef.current,
        { opacity: 0, scale: 0.94 },
        { opacity: 1, scale: 1, duration: DUR.ui, ease: EASE.out },
        0
      );

      const counterObj = { val: 0 };
      tl.to(
        counterObj,
        {
          val: 100,
          duration: 0.65,
          ease: EASE.out,
          onUpdate: () => setCounter(Math.floor(counterObj.val)),
        },
        0.05
      );

      if (progressLineRef.current) {
        tl.fromTo(
          progressLineRef.current,
          { scaleX: 0 },
          { scaleX: 1, duration: 0.65, ease: EASE.out },
          0.05
        );
      }

      tl.to(
        logoRef.current,
        { scale: 1.05, opacity: 0, duration: DUR.hover, ease: EASE.out },
        0.72
      );

      if (seamLineRef.current) {
        tl.fromTo(
          seamLineRef.current,
          { opacity: 0, scaleX: 0 },
          { opacity: 1, scaleX: 1, duration: 0.18, ease: EASE.out },
          0.75
        );
        tl.to(seamLineRef.current, { opacity: 0, duration: DUR.hover, ease: EASE.out }, 0.95);
      }

      tl.to(
        [curtainTopRef.current, curtainBottomRef.current],
        {
          yPercent: (i) => (i === 0 ? -100 : 100),
          duration: 0.45,
          ease: EASE.out,
        },
        0.8
      );
    }

    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        tl.kill();
        finish();
      }
    };
    window.addEventListener('keydown', handleKeyDown);

    return () => {
      window.removeEventListener('keydown', handleKeyDown);
      tl.kill();
    };
  }, []);

  const handleSkip = () => {
    finish();
  };

  return (
    <div
      className="fixed inset-0 z-[120] pointer-events-auto select-none overflow-hidden"
      aria-label="Preloader animation"
    >
      {/* Top Half of Curtain */}
      <div
        ref={curtainTopRef}
        className="absolute top-0 left-0 right-0 h-1/2 bg-[#F4EFE4] will-change-transform z-10"
      />

      {/* Bottom Half of Curtain */}
      <div
        ref={curtainBottomRef}
        className="absolute bottom-0 left-0 right-0 h-1/2 bg-[#F4EFE4] will-change-transform z-10"
      />

      {/* Crimson Seam Line */}
      <div
        ref={seamLineRef}
        className="absolute top-1/2 left-0 right-0 h-[2px] bg-crimson -translate-y-1/2 z-30 opacity-0 pointer-events-none origin-center"
      />

      {/* Center Content Container */}
      <div className="absolute inset-0 z-20 flex flex-col items-center justify-center p-6">
        {/* Skip Button Top-Right — available immediately */}
        <button
          type="button"
          onClick={handleSkip}
          className="absolute top-6 right-6 min-h-[44px] px-4 py-2 font-mono text-xs uppercase tracking-widest text-[#0A0A0B]/75 hover:text-crimson transition-colors duration-200 z-30"
        >
          [ SKIP INTRO ↗ ]
        </button>

        {/* Logo */}
        <div ref={logoRef} className="relative flex flex-col items-center justify-center max-w-[340px] w-full px-6">
          <img
            src="./assets/brand/logo-original.webp"
            alt="PRIKAUSHION"
            width={340}
            height={340}
            className="w-full h-auto object-contain drop-shadow-sm"
          />
        </div>

        {/* Bottom Bar: Loading Count + EST Meta */}
        <div className="absolute bottom-8 left-6 right-6 flex flex-col sm:flex-row items-center justify-between gap-2 font-mono text-[11px] uppercase tracking-widest text-[#0A0A0B]/80 z-20 text-center sm:text-left">
          <div className="flex items-center gap-2 sm:gap-3">
            <span className="tabular-nums font-semibold text-crimson">
              {String(counter).padStart(3, '0')}
            </span>
            <span className="text-[#0A0A0B]/55">—</span>
            <span>LOADING THE EXPERIENCE</span>
          </div>
          <div>
            <span>EST. 2026 — NEW DELHI</span>
          </div>
        </div>

        {/* 1px Crimson Progress Line Bottom Edge */}
        <div
          ref={progressLineRef}
          className="absolute bottom-0 left-0 right-0 h-[2px] bg-crimson origin-left z-20"
        />
      </div>
    </div>
  );
};

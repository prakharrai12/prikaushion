import React, { useEffect, useRef, useState } from 'react';
import { isTouchDevice, isReducedMotion } from '../lib/utils';
import { gsap } from '../lib/gsap';

export type CursorMode = 'default' | 'link' | 'view' | 'drag' | 'open' | 'text' | 'play' | 'pause' | 'jump' | 'hidden';

export const CustomCursor: React.FC = () => {
  const dotRef = useRef<HTMLDivElement>(null);
  const ringRef = useRef<HTMLDivElement>(null);
  const [cursorMode, setCursorMode] = useState<CursorMode>('default');
  const [isVisible, setIsVisible] = useState(false);
  const [isTouch, setIsTouch] = useState(false);
  const isVisibleRef = useRef(false);

  useEffect(() => {
    if (isTouchDevice() || (typeof window !== 'undefined' && window.matchMedia('(pointer: coarse)').matches)) {
      setIsTouch(true);
      return;
    }

    let mouseX = -100;
    let mouseY = -100;
    let ringX = -100;
    let ringY = -100;
    let targetSnapX: number | null = null;
    let targetSnapY: number | null = null;
    let tickerAttached = false;
    let lastMode: CursorMode = 'default';

    const syncTicker = (run: boolean) => {
      const shouldRun = run && isVisibleRef.current && !document.hidden;
      if (shouldRun && !tickerAttached) {
        gsap.ticker.add(render);
        tickerAttached = true;
      } else if (!shouldRun && tickerAttached) {
        gsap.ticker.remove(render);
        tickerAttached = false;
      }
    };

    const render = (_time: number, deltaTime: number) => {
      const aimX = targetSnapX !== null ? targetSnapX : mouseX;
      const aimY = targetSnapY !== null ? targetSnapY : mouseY;

      if (isReducedMotion()) {
        ringX = aimX;
        ringY = aimY;
      } else {
        const dt = Math.min(deltaTime, 50) / 16.667;
        const baseFactor = targetSnapX !== null ? 0.28 : 0.16;
        const factor = 1 - Math.pow(1 - baseFactor, dt);
        ringX += (aimX - ringX) * factor;
        ringY += (aimY - ringY) * factor;
      }

      if (dotRef.current) {
        dotRef.current.style.transform = `translate3d(${mouseX}px, ${mouseY}px, 0) translate(-50%, -50%)`;
      }
      if (ringRef.current) {
        ringRef.current.style.transform = `translate3d(${ringX.toFixed(1)}px, ${ringY.toFixed(1)}px, 0) translate(-50%, -50%)`;
      }

      if (Math.abs(aimX - ringX) < 0.15 && Math.abs(aimY - ringY) < 0.15) {
        syncTicker(false);
      }
    };

    const setModeIfChanged = (next: CursorMode) => {
      if (next !== lastMode) {
        lastMode = next;
        setCursorMode(next);
      }
    };

    const onMouseMove = (e: MouseEvent) => {
      mouseX = e.clientX;
      mouseY = e.clientY;
      if (!isVisibleRef.current) {
        isVisibleRef.current = true;
        ringX = mouseX;
        ringY = mouseY;
        setIsVisible(true);
      }

      if (dotRef.current) {
        dotRef.current.style.transform = `translate3d(${mouseX}px, ${mouseY}px, 0) translate(-50%, -50%)`;
      }

      const target = e.target as HTMLElement | null;
      if (!target) {
        syncTicker(true);
        return;
      }

      const magneticEl = target.closest<HTMLElement>('.magnetic-snap, [data-magnetic="true"]');
      if (magneticEl) {
        const rect = magneticEl.getBoundingClientRect();
        const centerX = rect.left + rect.width / 2;
        const centerY = rect.top + rect.height / 2;
        const dist = Math.hypot(e.clientX - centerX, e.clientY - centerY);
        if (dist < 28) {
          targetSnapX = centerX;
          targetSnapY = centerY;
        } else {
          targetSnapX = null;
          targetSnapY = null;
        }
      } else {
        targetSnapX = null;
        targetSnapY = null;
      }

      syncTicker(true);

      const cursorAttr = target.closest('[data-cursor]')?.getAttribute('data-cursor');
      if (cursorAttr) {
        setModeIfChanged(cursorAttr as CursorMode);
        return;
      }

      if (
        target.tagName === 'INPUT' ||
        target.tagName === 'TEXTAREA' ||
        target.isContentEditable
      ) {
        setModeIfChanged('text');
        return;
      }

      if (
        target.closest('a') ||
        target.closest('button') ||
        target.getAttribute('role') === 'button'
      ) {
        setModeIfChanged('link');
        return;
      }

      setModeIfChanged('default');
    };

    const onMouseLeave = () => {
      isVisibleRef.current = false;
      setIsVisible(false);
      syncTicker(false);
    };

    const onMouseEnter = () => {
      isVisibleRef.current = true;
      setIsVisible(true);
    };

    const onVisibilityChange = () => {
      if (document.hidden) syncTicker(false);
    };

    window.addEventListener('mousemove', onMouseMove, { passive: true });
    document.addEventListener('mouseleave', onMouseLeave);
    document.addEventListener('mouseenter', onMouseEnter);
    document.addEventListener('visibilitychange', onVisibilityChange);

    return () => {
      window.removeEventListener('mousemove', onMouseMove);
      document.removeEventListener('mouseleave', onMouseLeave);
      document.removeEventListener('mouseenter', onMouseEnter);
      document.removeEventListener('visibilitychange', onVisibilityChange);
      if (tickerAttached) gsap.ticker.remove(render);
    };
  }, []);

  if (isTouch) return null;

  return (
    <div
      className={`fixed inset-0 pointer-events-none z-[100] transition-opacity duration-300 ${
        isVisible ? 'opacity-100' : 'opacity-0'
      }`}
      aria-hidden="true"
    >
      {/* 6px bone Dot */}
      <div
        ref={dotRef}
        className={`fixed top-0 left-0 w-1.5 h-1.5 rounded-full bg-bone mix-blend-difference pointer-events-none transition-[opacity,transform] duration-200 ${
          cursorMode === 'default' ? 'opacity-100 scale-100' : 'opacity-0 scale-50'
        }`}
      />

      {/* 32px Ring with smooth morphing (20% tighter across all states) */}
      <div
        ref={ringRef}
        style={{
          transition: 'width 0.25s cubic-bezier(0.22, 1, 0.36, 1), height 0.25s cubic-bezier(0.22, 1, 0.36, 1), background-color 0.2s ease, border-color 0.2s ease, border-radius 0.2s ease, opacity 0.2s ease',
        }}
        className={`fixed top-0 left-0 flex items-center justify-center pointer-events-none overflow-hidden ${
          cursorMode === 'default'
            ? 'w-8 h-8 rounded-full border border-bone/50 mix-blend-difference'
            : cursorMode === 'link'
            ? 'w-12 h-12 rounded-full border border-crimson mix-blend-difference'
            : cursorMode === 'view'
            ? 'w-[76px] h-[76px] rounded-full bg-crimson text-ink font-mono font-medium text-[11px] tracking-widest'
            : cursorMode === 'drag'
            ? 'w-[76px] h-[76px] rounded-full bg-crimson text-ink font-mono font-medium text-[11px] tracking-widest'
            : cursorMode === 'open'
            ? 'w-[88px] h-[88px] rounded-full bg-bone text-ink font-mono font-medium text-[11px] tracking-widest'
            : cursorMode === 'play'
            ? 'w-[76px] h-[76px] rounded-full bg-crimson text-ink font-mono font-bold text-[11px] tracking-widest'
            : cursorMode === 'pause'
            ? 'w-[76px] h-[76px] rounded-full bg-crimson text-ink font-mono font-bold text-[11px] tracking-widest'
            : cursorMode === 'jump'
            ? 'w-16 h-16 rounded-full bg-bone text-ink font-mono font-bold text-[11px] tracking-widest'
            : cursorMode === 'text'
            ? 'w-[2px] h-6 bg-crimson rounded-none mix-blend-difference'
            : 'w-8 h-8 rounded-full border border-bone/50 opacity-0'
        }`}
      >
        {cursorMode === 'view' && <span>VIEW</span>}
        {cursorMode === 'drag' && <span>DRAG</span>}
        {cursorMode === 'open' && <span>OPEN ↗</span>}
        {cursorMode === 'play' && <span>PLAY</span>}
        {cursorMode === 'pause' && <span>PAUSE</span>}
        {cursorMode === 'jump' && <span>JUMP</span>}
      </div>
    </div>
  );
};


import React, { useEffect, useRef, useState } from 'react';
import { gsap, ScrollTrigger } from '../lib/gsap';
import { DUR, EASE } from '../lib/ease';
import { isReducedMotion } from '../lib/utils';

interface SectionHeaderProps {
  index: string; // e.g. "01"
  metaName: string; // e.g. "ABOUT ME"
  ghostWord: string; // e.g. "ABOUT"
  line1: string; // e.g. "The person"
  line2: string; // e.g. "behind the *pixels*"
  intro?: string;
  theme?: 'dark' | 'paper';
  stickyMini?: boolean;
}

export const SectionHeader: React.FC<SectionHeaderProps> = ({
  index,
  metaName,
  ghostWord,
  line1,
  line2,
  intro,
  theme = 'dark',
  stickyMini = false,
}) => {
  const containerRef = useRef<HTMLDivElement>(null);
  const hairlineFillRef = useRef<HTMLDivElement>(null);
  const sparkleRef = useRef<HTMLDivElement>(null);
  const ghostRef = useRef<HTMLDivElement>(null);
  const titleRef = useRef<HTMLHeadingElement>(null);
  const introRef = useRef<HTMLParagraphElement>(null);
  const digitRollRef = useRef<HTMLSpanElement>(null);

  const [showStickyMini, setShowStickyMini] = useState(false);

  // Helper to parse line2 for *asterisks* (whisper italic word)
  const parseLineWithWhisper = (text: string) => {
    const parts = text.split(/(\*[^*]+\*)/g);
    return parts.map((part, pIdx) => {
      if (part.startsWith('*') && part.endsWith('*')) {
        const word = part.slice(1, -1);
        return (
          <span
            key={pIdx}
            className="whisper-word font-whisper font-normal text-crimson inline-block px-1 tracking-tight"
          >
            {word.split('').map((char, cIdx) => (
              <span key={cIdx} className="char inline-block will-change-transform">
                {char === ' ' ? '\u00A0' : char}
              </span>
            ))}
          </span>
        );
      }
      return (
        <span key={pIdx} className="inline-block">
          {part.split('').map((char, cIdx) => (
            <span key={cIdx} className="char inline-block will-change-transform">
              {char === ' ' ? '\u00A0' : char}
            </span>
          ))}
        </span>
      );
    });
  };

  useEffect(() => {
    const container = containerRef.current;
    if (!container) return;

    const revealImmediately = () => {
      if (hairlineFillRef.current) gsap.set(hairlineFillRef.current, { scaleX: 1 });
      if (sparkleRef.current) gsap.set(sparkleRef.current, { scale: 1, rotate: 0, opacity: 1 });
      const allChars = titleRef.current?.querySelectorAll('.char');
      if (allChars?.length) gsap.set(allChars, { yPercent: 0, opacity: 1 });
      if (introRef.current) gsap.set(introRef.current, { y: 0, opacity: 1 });
      if (digitRollRef.current) gsap.set(digitRollRef.current, { yPercent: 0, opacity: 1 });
    };

    if (isReducedMotion()) {
      revealImmediately();
      return;
    }

    let hasPlayed = false;

    const ctx = gsap.context(() => {
      // 1. Ghost word parallax scrub (transform only)
      if (ghostRef.current) {
        gsap.fromTo(
          ghostRef.current,
          { x: '6vw' },
          {
            x: '-6vw',
            ease: 'none',
            scrollTrigger: {
              trigger: container,
              start: 'top bottom',
              end: 'bottom top',
              scrub: 1,
            },
          }
        );
      }

      // 2. Section enter timeline (plays once, 700ms reveal, transform & opacity only)
      const tl = gsap.timeline({
        scrollTrigger: {
          trigger: container,
          start: 'top 90%',
          once: true,
          onEnter: () => {
            hasPlayed = true;
          },
        },
      });

      if (hairlineFillRef.current) {
        tl.fromTo(
          hairlineFillRef.current,
          { scaleX: 0 },
          { scaleX: 1, duration: DUR.reveal, ease: EASE.out },
          0
        );
      }

      if (sparkleRef.current) {
        tl.fromTo(
          sparkleRef.current,
          { scale: 0, rotate: -45, opacity: 0 },
          { scale: 1, rotate: 0, opacity: 1, duration: DUR.ui, ease: EASE.out },
          0.35
        );
      }

      const line1Chars = titleRef.current?.querySelectorAll('.line-1 .char');
      const line2Chars = titleRef.current?.querySelectorAll('.line-2 .char');

      if (line1Chars && line1Chars.length) {
        gsap.set(line1Chars, { yPercent: 105, opacity: 0 });
        tl.to(
          line1Chars,
          {
            yPercent: 0,
            opacity: 1,
            duration: DUR.reveal,
            ease: EASE.out,
            stagger: 0.015,
          },
          0.05
        );
      }

      if (line2Chars && line2Chars.length) {
        gsap.set(line2Chars, { yPercent: 105, opacity: 0 });
        tl.to(
          line2Chars,
          {
            yPercent: 0,
            opacity: 1,
            duration: DUR.reveal,
            ease: EASE.out,
            stagger: 0.015,
          },
          0.16
        );
      }

      if (introRef.current) {
        tl.fromTo(
          introRef.current,
          { y: 18, opacity: 0 },
          { y: 0, opacity: 1, duration: DUR.reveal, ease: EASE.out },
          0.25
        );
      }

      if (digitRollRef.current) {
        tl.fromTo(
          digitRollRef.current,
          { yPercent: 100, opacity: 0 },
          { yPercent: 0, opacity: 1, duration: DUR.ui, ease: EASE.out },
          0.05
        );
      }

      // Sticky mini header tracking for long sections
      if (stickyMini) {
        ScrollTrigger.create({
          trigger: container,
          start: 'bottom top+=100',
          endTrigger: container.closest('section') || undefined,
          end: 'bottom top+=160',
          onToggle: (self) => setShowStickyMini(self.isActive),
        });
      }
    }, containerRef);

    // Safety net: never leave important headings invisible if a ScrollTrigger misses
    const observer = new IntersectionObserver(
      (entries) => {
        if (entries[0]?.isIntersecting && !hasPlayed) {
          window.setTimeout(() => {
            if (!hasPlayed) {
              hasPlayed = true;
              revealImmediately();
            }
          }, 900);
        }
      },
      { threshold: 0.01 }
    );
    observer.observe(container);

    return () => {
      observer.disconnect();
      ctx.revert();
    };
  }, [line1, line2, stickyMini]);

  const isPaper = theme === 'paper';

  return (
    <div ref={containerRef} className="relative w-full mb-10 md:mb-14 select-none">
      {/* Sticky Mini Header for long sections */}
      {stickyMini && (
        <div
          className={`hidden md:flex fixed top-[84px] left-[max(var(--gutter),calc((100vw-var(--container-max))/2+var(--gutter)))] z-30 items-center gap-2.5 px-3 py-1.5 rounded-pill bg-obsidian/90 backdrop-blur-md border border-bone-faint font-mono text-[11px] uppercase tracking-widest text-bone shadow-2xl transition-[opacity,transform] duration-200 ${
            showStickyMini ? 'opacity-100 translate-y-0 visible pointer-events-auto' : 'opacity-0 -translate-y-2 invisible pointer-events-none'
          }`}
          aria-hidden="true"
        >
          <span className="w-1.5 h-1.5 rounded-full bg-crimson animate-pulse" />
          <span className="text-crimson font-medium">({index})</span>
          <span className="text-bone-dim">{metaName}</span>
        </div>
      )}

      {/* 1. Meta Row */}
      <div className="flex items-center justify-between w-full font-mono text-xs uppercase tracking-widest pb-3.5">
        <div className="flex items-center gap-3">
          <span className="text-crimson font-medium inline-flex items-center overflow-hidden h-4">
            <span>(</span>
            <span ref={digitRollRef} className="inline-block will-change-transform">
              {index}
            </span>
            <span>)</span>
          </span>
          <span className={isPaper ? 'text-ink/80' : 'text-bone/80'}>{metaName}</span>
        </div>
        <div className={`flex items-center gap-1.5 ${isPaper ? 'text-ink/75' : 'text-bone/75'}`}>
          <span>SCROLL</span>
          <span className="inline-block animate-bounce text-crimson">↓</span>
        </div>
      </div>

      {/* 2. Hairline Rule with Drawing Crimson Overlay & Sparkle */}
      <div className="relative w-full h-[1px] bg-bone-faint mb-6 md:mb-8">
        <div
          ref={hairlineFillRef}
          className="absolute inset-0 bg-crimson origin-left h-[1px]"
        />
        <div
          ref={sparkleRef}
          className="absolute right-0 top-1/2 -translate-y-1/2 translate-x-1/2 w-4 h-4 text-crimson pointer-events-none"
        >
          <svg viewBox="0 0 100 100" fill="currentColor" className="w-full h-full animate-[spin_14s_linear_infinite]">
            <path d="M50 0 C50 32 68 50 100 50 C68 50 50 68 50 100 C50 68 32 50 0 50 C32 50 50 32 50 0 Z" />
          </svg>
        </div>
      </div>

      {/* 3. Giant Ghost Word Parallax */}
      <div
        ref={ghostRef}
        aria-hidden="true"
        className={`absolute -top-8 md:-top-12 left-0 font-display font-black text-ghost pointer-events-none whitespace-nowrap text-[clamp(3.5rem,11vw,9.5rem)] leading-none -z-10 ${
          isPaper ? 'text-ghost-paper' : 'text-ghost'
        }`}
      >
        {ghostWord}
      </div>

      {/* 4. Two-Line Section Title */}
      <h2
        ref={titleRef}
        className={`font-display tracking-tight leading-[0.95] ${
          isPaper ? 'text-ink' : 'text-bone'
        }`}
        style={{ fontSize: 'var(--fs-title)' }}
      >
        <span className="title-line-mask line-1 font-light block">
          {line1.split('').map((char, idx) => (
            <span key={idx} className="char inline-block will-change-transform">
              {char === ' ' ? '\u00A0' : char}
            </span>
          ))}
        </span>
        <span className="title-line-mask line-2 font-extrabold block mt-1">
          {parseLineWithWhisper(line2)}
        </span>
      </h2>

      {/* 5. Intro line */}
      {intro && (
        <p
          ref={introRef}
          className={`mt-5 md:mt-6 font-sans text-[clamp(1rem,1.35vw,1.25rem)] leading-relaxed max-w-[48ch] ${
            isPaper ? 'text-ink/80' : 'text-bone-dim'
          }`}
        >
          {intro}
        </p>
      )}
    </div>
  );
};

import React, { useEffect, useRef, useState } from 'react';
import { Container } from '../components/Container';
import { MagneticButton } from '../components/MagneticButton';
import { scrollToTarget } from '../lib/lenis';
import { site } from '../config/site';
import { gsap } from '../lib/gsap';
import { isTouchDevice, isReducedMotion } from '../lib/utils';

export const Hero: React.FC = () => {
  const containerRef = useRef<HTMLElement>(null);
  const kickerRef = useRef<HTMLDivElement>(null);
  const line1Ref = useRef<HTMLDivElement>(null);
  const line2Ref = useRef<HTMLDivElement>(null);
  const line3Ref = useRef<HTMLDivElement>(null);
  const roleRef = useRef<HTMLParagraphElement>(null);
  const metaRef = useRef<HTMLDivElement>(null);
  const ctaRef = useRef<HTMLDivElement>(null);
  const theKRef = useRef<HTMLDivElement>(null);
  const starFieldRef = useRef<HTMLDivElement>(null);
  const cursorGlowRef = useRef<HTMLDivElement>(null);

  const [stars] = useState(() =>
    Array.from({ length: 42 }).map((_, i) => ({
      id: i,
      x: (i * 23.7) % 96 + 2,
      y: (i * 37.3) % 94 + 3,
      size: (i % 4) + 2,
      isCrimson: i % 7 === 0,
      duration: 2 + (i % 4) * 0.9,
      delay: (i % 5) * 0.4,
    }))
  );

  useEffect(() => {
    const isTouch = isTouchDevice();
    const reduced = isReducedMotion();
    const container = containerRef.current;

    type CachedChar = { el: HTMLElement; docCx: number; docCy: number };
    let cachedChars: CachedChar[] = [];
    let kCenter: { docCx: number; docCy: number } | null = null;

    const measurePositions = () => {
      const sy = window.scrollY;
      if (container) {
        const chars = container.querySelectorAll<HTMLElement>('.hero-name-char');
        cachedChars = Array.from(chars).map((el) => {
          const r = el.getBoundingClientRect();
          return {
            el,
            docCx: r.left + r.width / 2,
            docCy: r.top + sy + r.height / 2,
          };
        });
      }
      if (theKRef.current) {
        const kr = theKRef.current.getBoundingClientRect();
        kCenter = {
          docCx: kr.left + kr.width / 2,
          docCy: kr.top + sy + kr.height / 2,
        };
      }
    };

    // 1. Entrance timeline
    const tl = gsap.timeline({
      delay: reduced ? 0 : 0.15,
      onComplete: measurePositions,
    });

    if (reduced) {
      gsap.set(
        [kickerRef.current, line3Ref.current, roleRef.current, metaRef.current, ctaRef.current],
        { opacity: 1, y: 0, scale: 1 }
      );
      const chars = container?.querySelectorAll('.char');
      if (chars) gsap.set(chars, { yPercent: 0, rotateZ: 0, opacity: 1 });
      if (theKRef.current) gsap.set(theKRef.current, { scale: 1, opacity: 0.9, rotate: 0 });
      measurePositions();
    } else {
      tl.fromTo(kickerRef.current, { opacity: 0, y: -16 }, { opacity: 1, y: 0, duration: 0.7, ease: 'power3.out' }, 0);

      const chars1 = line1Ref.current?.querySelectorAll('.char');
      const chars2 = line2Ref.current?.querySelectorAll('.char');

      if (chars1) {
        tl.fromTo(
          chars1,
          { yPercent: 110, rotateZ: 4, opacity: 0 },
          { yPercent: 0, rotateZ: 0, opacity: 1, duration: 0.85, ease: 'power3.out', stagger: 0.02 },
          0.08
        );
      }

      if (chars2) {
        tl.fromTo(
          chars2,
          { yPercent: 110, rotateZ: 4, opacity: 0 },
          { yPercent: 0, rotateZ: 0, opacity: 1, duration: 0.85, ease: 'power3.out', stagger: 0.02 },
          0.2
        );
      }

      tl.fromTo(line3Ref.current, { opacity: 0, y: 20 }, { opacity: 1, y: 0, duration: 0.7, ease: 'power3.out' }, 0.35);
      tl.fromTo(roleRef.current, { opacity: 0, y: 24 }, { opacity: 1, y: 0, duration: 0.7, ease: 'power3.out' }, 0.45);
      tl.fromTo(metaRef.current, { opacity: 0, y: 16 }, { opacity: 1, y: 0, duration: 0.65, ease: 'power3.out' }, 0.55);
      tl.fromTo(ctaRef.current, { opacity: 0, scale: 0.96 }, { opacity: 1, scale: 1, duration: 0.7, ease: 'power3.out' }, 0.65);

      if (theKRef.current) {
        tl.fromTo(
          theKRef.current,
          { scale: 0.75, opacity: 0, rotate: -8 },
          { scale: 1, opacity: 0.9, rotate: 0, duration: 1.1, ease: 'power3.out' },
          0.15
        );
      }
    }

    // Touch device: gentle auto-oscillation weight wave (skipped if reduced motion)
    let touchOscillationTweens: gsap.core.Tween[] = [];
    if (isTouch && !reduced && container) {
      const allChars = container.querySelectorAll<HTMLElement>('.hero-name-char');
      touchOscillationTweens = Array.from(allChars).map((ch, idx) =>
        gsap.to(ch, {
          fontVariationSettings: "'opsz' 144, 'SOFT' 30, 'WONK' 1, 'wght' 800",
          duration: 2,
          ease: 'sine.inOut',
          yoyo: true,
          repeat: -1,
          delay: idx * 0.18,
        })
      );
    }

    // 2. The K idle sway (paused off-screen or reduced motion)
    let kSwayTween: gsap.core.Tween | null = null;
    if (theKRef.current && !reduced) {
      kSwayTween = gsap.to(theKRef.current, {
        rotate: '3deg',
        duration: 8,
        ease: 'sine.inOut',
        yoyo: true,
        repeat: -1,
      });
    }

    // 3. Mouse move interactions using cached positions + shared gsap.ticker for glow
    let targetGlowX = window.innerWidth * 0.7;
    let targetGlowY = window.innerHeight * 0.2;
    let currentGlowX = targetGlowX;
    let currentGlowY = targetGlowY;
    let isHeroVisible = true;
    let tickerAttached = false;
    let glowSettled = false;

    const syncAnimations = () => {
      const active = isHeroVisible && !document.hidden && !isReducedMotion();
      if (kSwayTween) {
        if (active) kSwayTween.play();
        else kSwayTween.pause();
      }
      touchOscillationTweens.forEach((tw) => {
        if (active) tw.play();
        else tw.pause();
      });

      const shouldTickGlow = active && !isTouch && !glowSettled;
      if (shouldTickGlow && !tickerAttached) {
        gsap.ticker.add(renderGlow);
        tickerAttached = true;
      } else if (!shouldTickGlow && tickerAttached) {
        gsap.ticker.remove(renderGlow);
        tickerAttached = false;
      }
    };

    const renderGlow = (_time: number, deltaTime: number) => {
      const dt = Math.min(deltaTime, 50) / 16.667;
      const factor = 1 - Math.pow(1 - 0.06, dt);
      currentGlowX += (targetGlowX - currentGlowX) * factor;
      currentGlowY += (targetGlowY - currentGlowY) * factor;

      if (cursorGlowRef.current) {
        cursorGlowRef.current.style.transform = `translate3d(${currentGlowX.toFixed(1)}px, ${currentGlowY.toFixed(1)}px, 0) translate(-50%, -50%)`;
      }

      if (Math.abs(targetGlowX - currentGlowX) < 0.25 && Math.abs(targetGlowY - currentGlowY) < 0.25) {
        glowSettled = true;
        syncAnimations();
      }
    };

    const onMouseMove = (e: MouseEvent) => {
      if (!isHeroVisible || isTouch || isReducedMotion()) return;

      targetGlowX = e.clientX;
      targetGlowY = e.clientY;
      glowSettled = false;
      syncAnimations();

      const sy = window.scrollY;

      if (theKRef.current && kCenter) {
        const tiltX = -((e.clientY + sy - kCenter.docCy) / window.innerHeight) * 16;
        const tiltY = ((e.clientX - kCenter.docCx) / window.innerWidth) * 16;

        gsap.to(theKRef.current, {
          rotateX: tiltX,
          rotateY: tiltY,
          duration: 0.4,
          ease: 'power2.out',
        });
      }

      // Name variable font weight reaction using cached coordinates (no getBoundingClientRect!)
      if (cachedChars.length > 0) {
        const cursorDocY = e.clientY + sy;
        for (let i = 0; i < cachedChars.length; i++) {
          const { el, docCx, docCy } = cachedChars[i];
          const dist = Math.hypot(e.clientX - docCx, cursorDocY - docCy);
          if (dist < 180) {
            const wght = Math.round(800 - (dist / 180) * 500);
            el.style.fontVariationSettings = `'opsz' 144, 'SOFT' 30, 'WONK' 1, 'wght' ${wght}`;
            const repelX = ((docCx - e.clientX) / 180) * 8;
            const repelY = ((docCy - cursorDocY) / 180) * 8;
            el.style.transform = `translate3d(${repelX.toFixed(1)}px, ${repelY.toFixed(1)}px, 0)`;
          } else if (el.style.fontVariationSettings !== '' || el.style.transform !== '') {
            el.style.fontVariationSettings = '';
            el.style.transform = '';
          }
        }
      }
    };

    if (!isTouch) {
      window.addEventListener('mousemove', onMouseMove, { passive: true });
    }

    const observer = new IntersectionObserver(
      (entries) => {
        isHeroVisible = entries[0]?.isIntersecting ?? false;
        if (isHeroVisible) measurePositions();
        syncAnimations();
      },
      { threshold: 0 }
    );
    if (container) observer.observe(container);

    const onResize = () => measurePositions();
    window.addEventListener('resize', onResize, { passive: true });
    window.visualViewport?.addEventListener('resize', onResize, { passive: true });
    const ro = container ? new ResizeObserver(onResize) : null;
    if (container && ro) ro.observe(container);
    document.addEventListener('visibilitychange', syncAnimations);
    if (document.fonts?.ready) {
      document.fonts.ready.then(measurePositions).catch(() => {});
    }

    // Set initial glow transform once
    if (cursorGlowRef.current) {
      cursorGlowRef.current.style.transform = `translate3d(${currentGlowX}px, ${currentGlowY}px, 0) translate(-50%, -50%)`;
    }
    syncAnimations();

    // 4. Scroll-out parallax
    let scrollTl: gsap.core.Timeline | null = null;
    if (container && !reduced) {
      scrollTl = gsap.timeline({
        scrollTrigger: {
          trigger: container,
          start: 'top top',
          end: 'bottom top',
          scrub: 1,
        },
      });

      if (line1Ref.current) scrollTl.to(line1Ref.current, { yPercent: -12, opacity: 0.4 }, 0);
      if (line2Ref.current) scrollTl.to(line2Ref.current, { yPercent: -20, opacity: 0.4 }, 0);
      if (line3Ref.current) scrollTl.to(line3Ref.current, { yPercent: -30, opacity: 0.4 }, 0);
      if (theKRef.current) {
        scrollTl.to(theKRef.current, { yPercent: -25, rotate: 18, scale: 1.15 }, 0);
      }
    }

    return () => {
      observer.disconnect();
      ro?.disconnect();
      window.removeEventListener('mousemove', onMouseMove);
      window.removeEventListener('resize', onResize);
      window.visualViewport?.removeEventListener('resize', onResize);
      document.removeEventListener('visibilitychange', syncAnimations);
      if (tickerAttached) gsap.ticker.remove(renderGlow);
      kSwayTween?.kill();
      touchOscillationTweens.forEach((tw) => tw.kill());
      scrollTl?.kill();
      tl.kill();
    };
  }, []);

  // Click on The K bursts 12 sparkles
  const handleKClick = (e: React.MouseEvent) => {
    if (!theKRef.current) return;

    gsap.fromTo(theKRef.current, { scale: 1 }, { scale: 1.08, duration: 0.15, yoyo: true, repeat: 1, ease: 'power2.out' });

    const rect = (e.currentTarget as HTMLElement).getBoundingClientRect();
    const originX = rect.left + rect.width / 2;
    const originY = rect.top + rect.height / 2;

    for (let i = 0; i < 12; i++) {
      const sparkle = document.createElement('div');
      sparkle.className = 'fixed pointer-events-none z-[110] w-4 h-4 text-crimson';
      sparkle.innerHTML = `<svg viewBox="0 0 100 100" fill="#E01B24"><path d="M50 0 C50 32 68 50 100 50 C68 50 50 68 50 100 C50 68 32 50 0 50 C32 50 50 32 50 0 Z" /></svg>`;
      document.body.appendChild(sparkle);

      const angle = (i * 30 * Math.PI) / 180;
      const distance = 70 + Math.random() * 80;
      const targetX = originX + Math.cos(angle) * distance;
      const targetY = originY + Math.sin(angle) * distance;

      gsap.fromTo(
        sparkle,
        { left: originX, top: originY, scale: 0.3, opacity: 1, rotate: 0 },
        {
          left: targetX,
          top: targetY,
          scale: 1.3,
          opacity: 0,
          rotate: 180,
          duration: 0.9,
          ease: 'power2.out',
          onComplete: () => sparkle.remove(),
        }
      );
    }
  };

  const isCvAvailable = site.resumeUrl && site.resumeUrl !== 'TODO_RESUME_PDF';

  return (
    <section
      id="home"
      ref={containerRef}
      data-bg="grad-void"
      data-accent-x="70%"
      data-accent-y="10%"
      data-intentional-mask="true"
      className="relative min-h-[100svh] w-full flex flex-col justify-end pt-24 pb-24 md:pb-16 overflow-hidden select-none"
      aria-label="Introduction and Hero"
    >
      {/* Laggy Atmospheric Crimson Glow (radial gradient, zero blur filter) */}
      <div
        ref={cursorGlowRef}
        className="absolute top-0 left-0 w-[60vw] h-[60vw] max-w-[800px] max-h-[800px] rounded-full pointer-events-none -z-10"
        style={{
          background:
            'radial-gradient(circle, rgba(224, 27, 36, 0.16) 0%, rgba(224, 27, 36, 0.05) 42%, transparent 72%)',
        }}
      />

      {/* Orbit Arc Background Line rotating 360deg / 60s */}
      <svg
        viewBox="0 0 1000 1000"
        fill="none"
        className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[140vw] h-[140vw] max-w-[1600px] max-h-[1600px] pointer-events-none opacity-25 animate-[spin_60s_linear_infinite] -z-10"
        aria-hidden="true"
      >
        <ellipse cx="500" cy="500" rx="460" ry="240" stroke="#E01B24" strokeWidth="1" strokeDasharray="4 8" />
        <ellipse cx="500" cy="500" rx="480" ry="260" stroke="#F4EFE4" strokeWidth="0.5" opacity="0.3" />
      </svg>

      {/* Ambient Star Field */}
      <div ref={starFieldRef} className="absolute inset-0 pointer-events-none -z-10" aria-hidden="true">
        {stars.map((s) => (
          <div
            key={s.id}
            className="absolute rounded-full"
            style={{
              left: `${s.x}%`,
              top: `${s.y}%`,
              width: `${s.size}px`,
              height: `${s.size}px`,
              backgroundColor: s.isCrimson ? '#E01B24' : '#F4EFE4',
              animation: `twinkle ${s.duration}s ease-in-out ${s.delay}s infinite alternate`,
            }}
          />
        ))}
      </div>

      {/* Right-Side Interactive Visual: THE K */}
      <div
        ref={theKRef}
        onClick={handleKClick}
        data-cursor="view"
        className="absolute right-[-6vw] top-[14vh] md:top-[12vh] w-[36vw] max-w-[480px] cursor-pointer z-10 select-none will-change-transform opacity-90"
        style={{ perspective: 1200 }}
        title="Click the starburst"
        aria-label="Interactive prikaushion K starburst"
      >
        <img
          src="./assets/brand/logo-mark-k.svg"
          alt="prikaushion red K starburst"
          className="w-full h-auto drop-shadow-[0_20px_50px_rgba(224,27,36,0.35)]"
        />
      </div>

      {/* Hero Content Block Anchored Bottom-Left inside Engineered Container */}
      <Container className="relative z-20 flex flex-col items-start">
        {/* Top-Left Mono Kicker with Pulsing Crimson Indicator */}
        <div
          ref={kickerRef}
          className="flex items-center gap-2.5 font-mono text-xs uppercase tracking-widest text-bone-dim mb-6"
        >
          <span className="relative flex h-2.5 w-2.5 items-center justify-center">
            <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-crimson opacity-75" />
            <span className="relative inline-flex rounded-full h-2 w-2 bg-crimson" />
          </span>
          <span className="text-bone font-medium">AVAILABLE FOR FREELANCE — 2026</span>
        </div>

        {/* Semantic H1: Stacked Name (Fraunces Fluid Mega) */}
        <h1 className="font-display leading-[0.9] tracking-[-0.035em] mb-4">
          {/* Line 1: PRAKHAR (Fraunces 300) */}
          <div ref={line1Ref} className="title-line-mask font-light text-bone" style={{ fontSize: 'var(--fs-mega)' }}>
            {'PRAKHAR'.split('').map((char, i) => (
              <span key={i} className="char hero-name-char inline-block will-change-transform">
                {char}
              </span>
            ))}
          </div>

          {/* Line 2: KAUSHIK (Fraunces 800 with red K) */}
          <div ref={line2Ref} className="title-line-mask font-extrabold text-bone mt-1" style={{ fontSize: 'var(--fs-mega)' }}>
            <span className="char hero-name-char inline-block text-crimson will-change-transform">K</span>
            {'AUSHIK'.split('').map((char, i) => (
              <span key={i} className="char hero-name-char inline-block will-change-transform">
                {char}
              </span>
            ))}
          </div>

          {/* Line 3: a.k.a. VishRim (Instrument Serif italic crimson) */}
          <span
            ref={line3Ref}
            className="font-whisper block text-[clamp(1.5rem,3.4vw,3.25rem)] text-crimson mt-2 tracking-tight"
          >
            a.k.a. VishRim
          </span>
        </h1>

        {/* Role Statement */}
        <p
          ref={roleRef}
          className="font-sans text-[var(--fs-lead)] text-bone-dim max-w-[54ch] leading-relaxed mb-5"
        >
          I design and build frontends that feel expensive — and teach the next generation to code.
        </p>

        {/* Meta Row (Mono caps with sparkle dividers) */}
        <div
          ref={metaRef}
          className="flex flex-wrap items-center gap-3 md:gap-4 font-mono text-xs uppercase tracking-widest text-bone-dim mb-7"
        >
          <span>NEW DELHI, IN</span>
          <svg viewBox="0 0 100 100" fill="#E01B24" className="w-3 h-3">
            <path d="M50 0 C50 32 68 50 100 50 C68 50 50 68 50 100 C50 68 32 50 0 50 C32 50 50 32 50 0 Z" />
          </svg>
          <span>FRONTEND DEV</span>
          <svg viewBox="0 0 100 100" fill="#E01B24" className="w-3 h-3">
            <path d="M50 0 C50 32 68 50 100 50 C68 50 50 68 50 100 C50 68 32 50 0 50 C32 50 50 32 50 0 Z" />
          </svg>
          <span>EDUCATOR</span>
        </div>

        {/* CTA Group */}
        <div ref={ctaRef} className="flex flex-wrap items-center gap-4">
          {/* Primary CTA: "See my work" */}
          <MagneticButton
            as="a"
            href="#projects"
            onClick={(e) => {
              e.preventDefault();
              scrollToTarget('#projects');
            }}
            strength={0.3}
            data-cursor="link"
            className="h-12 min-h-[44px] px-7 rounded-pill bg-crimson text-ink font-mono text-xs uppercase tracking-widest font-semibold hover:bg-bone transition-colors duration-200 shadow-[0_10px_30px_rgba(224,27,36,0.3)] group"
          >
            <span>See my work</span>
            <span className="ml-2 inline-block group-hover:translate-y-1 transition-transform duration-300">↓</span>
          </MagneticButton>

          {/* Secondary CTA: "Download CV" (shown only once resume PDF is configured) */}
          {isCvAvailable && (
            <MagneticButton
              as="a"
              href={site.resumeUrl}
              target="_blank"
              rel="noopener noreferrer"
              download="Prakhar_Rai_Resume.pdf"
              strength={0.3}
              data-cursor="link"
              className="h-12 min-h-[44px] px-7 rounded-pill border border-bone-faint font-mono text-xs uppercase tracking-widest transition-colors duration-200 text-bone hover:border-crimson hover:text-crimson"
            >
              <span>Download CV</span>
            </MagneticButton>
          )}
        </div>
      </Container>

      {/* Bottom-Right Scroll Cue */}
      <div className="hidden md:flex absolute right-8 bottom-12 flex-col items-center gap-3 font-mono text-[10px] tracking-widest text-bone-dim select-none pointer-events-none">
        <span className="rotate-[-90deg] origin-center translate-y-3">SCROLL</span>
        <div className="w-[1px] h-14 bg-bone-faint overflow-hidden">
          <div className="w-full h-full bg-crimson animate-[scrollCue_2s_ease-in-out_infinite]" />
        </div>
      </div>
    </section>
  );
};


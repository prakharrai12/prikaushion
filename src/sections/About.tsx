import React, { useEffect, useRef, useState } from 'react';
import { Container } from '../components/Container';
import { SectionHeader } from '../components/SectionHeader';
import { site } from '../config/site';
import { gsap, ScrollTrigger } from '../lib/gsap';
import { DUR, EASE } from '../lib/ease';
import { isReducedMotion, isTouchDevice } from '../lib/utils';

export const About: React.FC = () => {
  const containerRef = useRef<HTMLElement>(null);
  const portraitFrameRef = useRef<HTMLDivElement>(null);
  const portraitImgRef = useRef<HTMLImageElement>(null);
  const statsRef = useRef<HTMLDivElement>(null);
  const paragraphsRef = useRef<HTMLDivElement>(null);

  const [counterValues, setCounterValues] = useState<number[]>([0, 0, 0, 0]);

  useEffect(() => {
    if (!containerRef.current) return;

    if (isReducedMotion()) {
      setCounterValues([10, 8, 4, 2026]);
      return;
    }

    const ctx = gsap.context(() => {
      // 1. Portrait reveal (transform + opacity only, plays once) & subtle parallax
      if (portraitFrameRef.current && portraitImgRef.current) {
        gsap.fromTo(
          portraitFrameRef.current,
          { opacity: 0, y: 24 },
          {
            opacity: 1,
            y: 0,
            duration: DUR.reveal,
            ease: EASE.out,
            scrollTrigger: {
              trigger: portraitFrameRef.current,
              start: 'top 88%',
              once: true,
            },
          }
        );

        gsap.fromTo(
          portraitImgRef.current,
          { scale: 1.12, yPercent: -4 },
          {
            yPercent: 4,
            ease: 'none',
            scrollTrigger: {
              trigger: portraitFrameRef.current,
              start: 'top bottom',
              end: 'bottom top',
              scrub: 1,
            },
          }
        );
      }

      // 2. Paragraph reveal (one-shot, transform & opacity only)
      const paras = paragraphsRef.current?.querySelectorAll<HTMLElement>('.focus-para');
      paras?.forEach((para) => {
        gsap.fromTo(
          para,
          { opacity: 0.35, y: 16 },
          {
            opacity: 1,
            y: 0,
            duration: DUR.reveal,
            ease: EASE.out,
            scrollTrigger: {
              trigger: para,
              start: 'top 88%',
              once: true,
            },
          }
        );
      });

      // 3. Stats counter animation
      if (statsRef.current) {
        const statsTargets = [10, 8, 4, 2026];
        const dummy = { c0: 0, c1: 0, c2: 0, c3: 0 };

        ScrollTrigger.create({
          trigger: statsRef.current,
          start: 'top 88%',
          once: true,
          onEnter: () => {
            gsap.to(dummy, {
              c0: statsTargets[0],
              c1: statsTargets[1],
              c2: statsTargets[2],
              c3: statsTargets[3],
              duration: DUR.reveal,
              ease: EASE.out,
              onUpdate: () => {
                setCounterValues([
                  Math.floor(dummy.c0),
                  Math.floor(dummy.c1),
                  Math.floor(dummy.c2),
                  Math.floor(dummy.c3),
                ]);
              },
            });
          },
        });
      }
    }, containerRef);

    return () => ctx.revert();
  }, []);

  // Portrait 3D mouse tilt
  const handlePortraitMouseMove = (e: React.MouseEvent<HTMLDivElement>) => {
    if (!portraitFrameRef.current || isTouchDevice() || isReducedMotion()) return;
    const rect = portraitFrameRef.current.getBoundingClientRect();
    const x = ((e.clientX - rect.left) / rect.width - 0.5) * 8;
    const y = ((e.clientY - rect.top) / rect.height - 0.5) * -8;
    gsap.to(portraitFrameRef.current, {
      rotateY: x,
      rotateX: y,
      duration: DUR.ui,
      ease: EASE.out,
    });
  };

  const handlePortraitMouseLeave = () => {
    if (!portraitFrameRef.current || isTouchDevice() || isReducedMotion()) return;
    gsap.to(portraitFrameRef.current, {
      rotateY: 0,
      rotateX: 0,
      duration: DUR.ui,
      ease: EASE.out,
    });
  };

  return (
    <section
      id="about"
      ref={containerRef}
      data-bg="grad-ember-haze"
      data-accent-x="20%"
      data-accent-y="0%"
      className="relative w-full py-[var(--section-y)] select-none"
      aria-label="About Prakhar Kaushik"
    >
      <Container>
        <SectionHeader
          index="01"
          metaName="ABOUT ME"
          ghostWord="ABOUT"
          line1="The person"
          line2="behind the *pixels*"
        />

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-start mt-6">
        {/* Left Column (Cols 1-5): Sticky Arched Portrait */}
        <div className="lg:col-span-5 lg:sticky lg:top-[12vh]">
          <div className="mx-auto max-w-[340px] lg:max-w-[380px]">
            <div className="relative">
            {/* Echo Frame offset 14px outside with 1px bone border at 18% opacity */}
            <div
              className="absolute -inset-3.5 rounded-t-[999px] rounded-b-none border border-bone/18 pointer-events-none"
              aria-hidden="true"
            />

            {/* Arched Frame Doorway Shape */}
            <div
              ref={portraitFrameRef}
              onMouseMove={handlePortraitMouseMove}
              onMouseLeave={handlePortraitMouseLeave}
              data-cursor="view"
              className="relative w-full aspect-[4/5] rounded-t-[999px] rounded-b-none overflow-hidden bg-charcoal border border-bone-faint shadow-2xl group transition-transform duration-300 will-change-transform"
              style={{ perspective: 1000 }}
            >
              <img
                ref={portraitImgRef}
                src="./assets/images/prakhar-portrait.webp"
                srcSet="./assets/images/prakhar-portrait-700.webp 700w, ./assets/images/prakhar-portrait.webp 1400w"
                sizes="(max-width: 900px) 100vw, 420px"
                alt="Prakhar Kaushik smiling with both thumbs up in front of the Faraway International Hackathon Round 2 banner"
                loading="lazy"
                className="w-full h-full object-cover grayscale-[0.15] contrast-[1.08] saturate-[0.9] transition-transform duration-500 ease-out group-hover:scale-110"
              />

              {/* Bottom Dark-to-Transparent Gradient */}
              <div
                className="absolute inset-0 bg-gradient-to-t from-[#0A0A0B]/90 via-[#0A0A0B]/30 to-transparent pointer-events-none"
                aria-hidden="true"
              />

              {/* Red-tinted Multiply Layer on Hover (12% opacity) */}
              <div
                className="absolute inset-0 bg-crimson opacity-0 group-hover:opacity-[0.12] mix-blend-multiply transition-opacity duration-500 pointer-events-none"
                aria-hidden="true"
              />
            </div>

            {/* Rotating Stamp Badge overlapping bottom-right corner */}
            <div
              className="absolute -bottom-5 -right-5 md:-bottom-6 md:-right-6 w-20 h-20 md:w-24 md:h-24 z-20 pointer-events-none group-hover:[animation-play-state:paused]"
              aria-hidden="true"
            >
              <svg viewBox="0 0 200 200" className="w-full h-full animate-[spin_20s_linear_infinite]">
                <defs>
                  <path
                    id="stampCirclePath"
                    d="M 100, 100 m -70, 0 a 70,70 0 1,1 140,0 a 70,70 0 1,1 -140,0"
                  />
                </defs>
                <text className="font-mono text-[9px] uppercase tracking-[0.24em] fill-bone">
                  <textPath href="#stampCirclePath" startOffset="0%">
                    FARAWAY · INTERNATIONAL HACKATHON · ROUND 2 · AUG 2026 ·
                  </textPath>
                </text>
              </svg>
              {/* Center Crimson Sparkle */}
              <div className="absolute inset-0 flex items-center justify-center">
                <svg viewBox="0 0 100 100" fill="#E01B24" className="w-5 h-5">
                  <path d="M50 0 C50 32 68 50 100 50 C68 50 50 68 50 100 C50 68 32 50 0 50 C32 50 50 32 50 0 Z" />
                </svg>
              </div>
            </div>

            </div>

            {/* Caption Under Portrait */}
            <p className="mt-6 font-mono text-[11px] uppercase tracking-widest text-bone-dim">
              FIG. 01 — PRAKHAR, FARAWAY INTERNATIONAL HACKATHON, ROUND 2.
            </p>
          </div>
        </div>

        {/* Right Column (Cols 7-12): Scrolling Text Column */}
        <div ref={paragraphsRef} className="lg:col-span-7 flex flex-col gap-6">
          {/* Lead Paragraph */}
          <p className="focus-para font-display font-light text-[clamp(1.25rem,2vw,1.75rem)] text-bone leading-[1.3]">
            I'm Prakhar — a{' '}
            <span className="font-whisper text-crimson text-[1.12em] px-1 font-normal">builder</span> and{' '}
            <span className="font-whisper text-crimson text-[1.12em] px-1 font-normal">educator</span> from New Delhi,
            obsessed with making the web feel crafted, not generated.
          </p>

          {/* Body Paragraph 1 */}
          <p className="focus-para font-sans text-bone-dim text-base leading-[1.7]">
            I'm a diploma student in Computer Science Engineering at Amity University, Greater Noida, and I spend most
            of my days building frontend web applications — from student housing platforms and finance tools to hackathon
            websites and AI products. Everything I make starts with one question:{' '}
            <em className="text-bone italic">would someone pay for this because of how it feels?</em>
          </p>

          {/* Body Paragraph 2 */}
          <p className="focus-para font-sans text-bone-dim text-base leading-[1.7]">
            Alongside building, I teach. I've taught AI, coding, Scratch and prompt engineering to students from Grade 1 to 8,
            because the best way to understand something is to make a child understand it too.
          </p>

          {/* Body Paragraph 3 */}
          <p className="focus-para font-sans text-bone-dim text-base leading-[1.7]">
            I also tinker with hardware — ESP32 boards, sensors, a desktop AI companion robot — because the web is only
            half the world. Under <strong className="text-bone font-semibold">prikaushion</strong>, my umbrella brand, I
            take on freelance work, build products, and slowly turn ideas into companies.
          </p>

          {/* Pull-quote with Hairline and Crimson Sparkle */}
          <div className="pt-6 pb-2 border-t border-bone-faint relative">
            <svg viewBox="0 0 100 100" fill="#E01B24" className="w-4 h-4 mb-4">
              <path d="M50 0 C50 32 68 50 100 50 C68 50 50 68 50 100 C50 68 32 50 0 50 C32 50 50 32 50 0 Z" />
            </svg>
            <blockquote className="font-whisper text-[clamp(1.75rem,3vw,2.85rem)] text-crimson leading-[1.15]">
              “Classy over loud. Crafted over fast.”
            </blockquote>
          </div>

          {/* Stats Row (Animated Counters) */}
          <div
            ref={statsRef}
            className="grid grid-cols-2 md:grid-cols-4 gap-6 pt-6 border-t border-bone-faint"
          >
            <div className="flex flex-col">
              <span className="font-display font-bold text-3xl md:text-4xl text-bone tabular-nums">
                {counterValues[0]}+
              </span>
              <span className="font-mono text-[10px] uppercase tracking-widest text-bone-dim mt-2">
                PROJECTS SHIPPED
              </span>
            </div>

            <div className="flex flex-col">
              <span className="font-display font-bold text-3xl md:text-4xl text-bone tabular-nums">
                1–{counterValues[1]}
              </span>
              <span className="font-mono text-[10px] uppercase tracking-widest text-bone-dim mt-2">
                GRADES TAUGHT
              </span>
            </div>

            <div className="flex flex-col">
              <span className="font-display font-bold text-3xl md:text-4xl text-bone tabular-nums">
                {counterValues[2]}+
              </span>
              <span className="font-mono text-[10px] uppercase tracking-widest text-bone-dim mt-2">
                CLIENT &amp; EVENT SITES
              </span>
            </div>

            <div className="flex flex-col">
              <span className="font-display font-bold text-3xl md:text-4xl text-bone tabular-nums">
                {counterValues[3]}
              </span>
              <span className="font-mono text-[10px] uppercase tracking-widest text-bone-dim mt-2">
                YEAR I WENT FULL BUILDER
              </span>
            </div>
          </div>

          {/* Quick Facts List */}
          <div className="mt-4 pt-5 border-t border-bone-faint font-mono text-xs uppercase tracking-widest">
            <div className="text-crimson font-medium mb-3">QUICK FACTS</div>
            <div className="flex flex-col gap-2.5 text-bone-dim">
              {site.quickFacts.map((fact, idx) => (
                <div key={idx} className="flex flex-col sm:flex-row sm:items-baseline justify-between gap-1 sm:gap-2 group">
                  <div className="flex items-baseline grow">
                    <span className="text-bone group-hover:text-crimson transition-colors whitespace-nowrap">
                      {fact.label}
                    </span>
                    <span className="hidden sm:inline-block mx-2 grow border-b border-dotted border-bone-faint group-hover:border-crimson/50 transition-colors" />
                  </div>
                  <span className="text-bone/80 text-left sm:text-right whitespace-normal">
                    {fact.value}
                  </span>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
      </Container>
    </section>
  );
};


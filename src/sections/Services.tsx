import React, { useEffect, useRef, useState } from 'react';
import { Container } from '../components/Container';
import { SectionHeader } from '../components/SectionHeader';
import { MagneticButton } from '../components/MagneticButton';
import { scrollToTarget, scheduleScrollTriggerRefresh } from '../lib/lenis';
import { gsap } from '../lib/gsap';
import { isReducedMotion } from '../lib/utils';

interface ServicePanel {
  id: string;
  index: string;
  title: string;
  copy: string;
  deliverables: string[];
}

const SERVICES: ServicePanel[] = [
  {
    id: '01',
    index: '01',
    title: 'Websites for local business',
    copy: 'Most nearby businesses have no website — or a weak one. I build fast, brand-matched sites that make them look as good online as they are in person.',
    deliverables: ['Brand-matched design', 'Mobile-first build', 'SEO basics', 'Launch support'],
  },
  {
    id: '02',
    index: '02',
    title: 'Web apps & dashboards',
    copy: 'From calculators to full platforms — React frontends, clean APIs, secure by default.',
    deliverables: ['React / Vite', 'API integration', 'Auth & security pass', 'Deployment'],
  },
  {
    id: '03',
    index: '03',
    title: 'AI-powered products',
    copy: 'RAG assistants, sentiment tools and smart automations that turn raw data into decisions.',
    deliverables: ['RAG pipelines', 'FastAPI backends', 'Prompt engineering', 'Evaluation'],
  },
  {
    id: '04',
    index: '04',
    title: 'Workshops & teaching',
    copy: 'Hands-on AI, coding and prompt-engineering sessions for schools and student groups, ages 6 to 16.',
    deliverables: ['Lesson plans', 'Live sessions', 'Student projects', 'Certificates'],
  },
];

export const Services: React.FC = () => {
  const containerRef = useRef<HTMLElement>(null);
  const pinWrapperRef = useRef<HTMLDivElement>(null);
  const trackRef = useRef<HTMLDivElement>(null);
  const [currentPanelIdx, setCurrentPanelIdx] = useState(1);
  const [scrollProgress, setScrollProgress] = useState(0);

  useEffect(() => {
    const pinWrapper = pinWrapperRef.current;
    const track = trackRef.current;
    if (!pinWrapper || !track || isReducedMotion()) return;

    const mm = gsap.matchMedia();

    mm.add('(min-width: 1024px)', () => {
      const getScrollAmount = () => Math.max(0, track.scrollWidth - pinWrapper.clientWidth);

      const tween = gsap.to(track, {
        x: () => -getScrollAmount(),
        ease: 'none',
        scrollTrigger: {
          trigger: pinWrapper,
          start: 'top 96px',
          end: () => `+=${Math.round(getScrollAmount() * 0.72)}`,
          pin: true,
          scrub: 0.8,
          anticipatePin: 1,
          invalidateOnRefresh: true,
          onUpdate: (self) => {
            setScrollProgress(self.progress);
            const active = Math.min(4, Math.floor(self.progress * 4) + 1);
            setCurrentPanelIdx(active);
          },
        },
      });

      return () => {
        tween.scrollTrigger?.kill();
        tween.kill();
        gsap.set(track, { clearProps: 'transform' });
      };
    });

    const ro = new ResizeObserver(() => {
      scheduleScrollTriggerRefresh(120);
    });
    ro.observe(pinWrapper);
    ro.observe(track);

    return () => {
      ro.disconnect();
      mm.revert();
    };
  }, []);

  return (
    <section
      id="services"
      ref={containerRef}
      data-bg="grad-wine-spot"
      data-accent-x="85%"
      data-accent-y="40%"
      className="relative w-full py-[var(--section-y)] select-none"
      aria-label="Prikaushion Studio Services"
    >
      <Container>
        <SectionHeader
          index="04"
          metaName="PRIKAUSHION STUDIO"
          ghostWord="SERVICES"
          line1="What prikaushion"
          line2="can *build* for you"
          intro="prikaushion is my umbrella — web, apps, and finance tools — built for businesses that deserve better than a template."
        />

        {/* Pinning Area for Desktop Track */}
        <div ref={pinWrapperRef} className="relative w-full overflow-hidden mt-8">
          {/* Mobile Swipe Cue */}
          <div className="lg:hidden flex items-center justify-between font-mono text-[11px] uppercase tracking-widest text-bone-dim mb-4 px-1">
            <span className="text-crimson font-medium">0{currentPanelIdx} / 04 PANELS</span>
            <span>SCROLL TO EXPLORE ↓</span>
          </div>

          {/* Track Progress Indicator Bar (Desktop) */}
        <div className="hidden lg:flex items-center justify-between font-mono text-xs uppercase tracking-widest text-bone-dim mb-6">
          <div className="flex items-center gap-3">
            <span className="text-crimson font-semibold">
              0{currentPanelIdx}
            </span>
            <span>/ 04 PANELS</span>
          </div>

          <div className="w-48 h-[2px] bg-bone-faint relative overflow-hidden rounded-full">
            <div
              className="absolute inset-y-0 left-0 bg-crimson transition-transform duration-75 origin-left"
              style={{ transform: `scaleX(${scrollProgress})` }}
            />
          </div>
        </div>

        {/* Horizontal Track (Scrubbed on desktop, vertical stack on mobile) */}
        <div
          ref={trackRef}
          className="flex lg:flex-row flex-col gap-6 lg:gap-[3vw] will-change-transform lg:w-max overflow-x-auto lg:overflow-visible pb-2 lg:pb-0"
        >
          {SERVICES.map((srv) => (
            <div
              key={srv.id}
              className="group relative surface-card w-full lg:w-[58vw] lg:max-w-[680px] min-h-[280px] sm:min-h-[320px] lg:h-[48vh] lg:min-h-[350px] rounded-lg border border-bone-faint bg-obsidian p-6 md:p-8 shadow-2xl flex flex-col justify-between overflow-hidden shrink-0 transition-[border-color] duration-200 hover:border-bone/30"
            >
              {/* Crimson L-Shaped Corner Brackets expanding on hover */}
              <div
                className="absolute top-5 left-5 w-5 h-5 border-t-2 border-l-2 border-crimson origin-top-left transition-transform duration-200 group-hover:scale-125"
                aria-hidden="true"
              />
              <div
                className="absolute bottom-5 right-5 w-5 h-5 border-b-2 border-r-2 border-crimson origin-bottom-right transition-transform duration-200 group-hover:scale-125"
                aria-hidden="true"
              />

              {/* Huge Ghost Number behind the Title */}
              <div
                className="absolute -top-6 -right-4 font-display font-extrabold text-[clamp(5rem,12vw,10rem)] text-ghost pointer-events-none select-none -z-0"
                aria-hidden="true"
              >
                {srv.index}
              </div>

              {/* Panel Top: Category & Title */}
              <div className="relative z-10">
                <span className="font-mono text-xs uppercase tracking-widest text-crimson font-medium">
                  SERVICE ({srv.index})
                </span>
                <h3 className="font-display font-extrabold text-[clamp(1.6rem,2.8vw,2.5rem)] text-bone leading-[1.12] mt-2.5 max-w-[18ch]">
                  {srv.title}
                </h3>
              </div>

              {/* Panel Middle: Detailed Copy */}
              <p className="relative z-10 font-sans text-bone-dim text-base leading-[1.7] max-w-[54ch]">
                {srv.copy}
              </p>

              {/* Panel Bottom: Deliverables in Mono */}
              <div className="relative z-10 pt-6 border-t border-bone-faint flex flex-wrap items-center gap-x-6 gap-y-3 font-mono text-xs uppercase tracking-wider text-bone/80">
                {srv.deliverables.map((item, dIdx) => (
                  <div key={dIdx} className="flex items-center gap-2">
                    <svg viewBox="0 0 100 100" fill="#E01B24" className="w-2.5 h-2.5 shrink-0">
                      <path d="M50 0 C50 32 68 50 100 50 C68 50 50 68 50 100 C50 68 32 50 0 50 C32 50 50 32 50 0 Z" />
                    </svg>
                    <span>{item}</span>
                  </div>
                ))}
              </div>
            </div>
          ))}

          {/* Final Slim CTA Panel */}
          <div className="relative w-full lg:w-[38vw] lg:max-w-[440px] min-h-[260px] sm:min-h-[320px] lg:h-[48vh] lg:min-h-[350px] rounded-lg border border-bone-faint bg-charcoal/60 p-6 md:p-8 shadow-2xl flex flex-col justify-between shrink-0">
            <div>
              <span className="font-mono text-xs uppercase tracking-widest text-crimson font-medium">
                START A CONVERSATION
              </span>
              <h3 className="font-display font-light text-[clamp(1.6rem,2.6vw,2.4rem)] text-bone leading-[1.2] mt-3">
                Have a business that needs a better front door?
              </h3>
            </div>

            <div className="pt-6 border-t border-bone-faint">
              <MagneticButton
                as="a"
                href="#contact"
                onClick={(e) => {
                  e.preventDefault();
                  scrollToTarget('#contact');
                }}
                strength={0.35}
                data-cursor="link"
                className="h-11 min-h-[44px] px-6 rounded-pill bg-crimson text-ink font-mono text-xs uppercase tracking-widest font-semibold hover:bg-bone transition-colors duration-200 shadow-lg"
              >
                <span>Let's talk →</span>
              </MagneticButton>
            </div>
          </div>
        </div>
      </div>
      </Container>
    </section>
  );
};

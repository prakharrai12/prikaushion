import React, { useEffect, useRef, useState } from 'react';
import { Container } from '../components/Container';
import { SectionHeader } from '../components/SectionHeader';
import { MagneticButton } from '../components/MagneticButton';
import { site } from '../config/site';
import { isTouchDevice, isReducedMotion } from '../lib/utils';
import { gsap, ScrollTrigger } from '../lib/gsap';
import { Github, Linkedin, Instagram, Mail, ArrowUpRight } from 'lucide-react';

interface SocialItem {
  index: string;
  name: string;
  handle: string;
  url: string;
  gradient: string;
  textColor: string;
  subtitle: string;
  icon: React.ReactNode;
}

const SOCIAL_LIST: SocialItem[] = [
  {
    index: '01',
    name: 'GitHub',
    handle: site.socials.github.handle,
    url: site.socials.github.url,
    gradient: 'linear-gradient(135deg, #0D1117 0%, #30363D 50%, #F4EFE4 100%)',
    textColor: '#0A0A0B',
    subtitle: '11 REPOS · OPEN SOURCE BUILDS',
    icon: <Github className="w-6 h-6" />,
  },
  {
    index: '02',
    name: 'LinkedIn',
    handle: site.socials.linkedin.handle,
    url: site.socials.linkedin.url,
    gradient: 'linear-gradient(135deg, #0A66C2 0%, #004182 100%)',
    textColor: '#FFFFFF',
    subtitle: 'LET’S CONNECT PROFESSIONALLY',
    icon: <Linkedin className="w-6 h-6" />,
  },
  {
    index: '03',
    name: 'Instagram',
    handle: site.socials.instagram.handle,
    url: site.socials.instagram.url,
    gradient: 'linear-gradient(135deg, #F58529 0%, #DD2A7B 35%, #8134AF 70%, #515BD4 100%)',
    textColor: '#FFFFFF',
    subtitle: 'BEHIND THE BUILDS & HARDWARE',
    icon: <Instagram className="w-6 h-6" />,
  },
  {
    index: '04',
    name: 'Email',
    handle: site.socials.email.handle,
    url: site.socials.email.url,
    gradient: 'linear-gradient(110deg, #7A0F18 0%, #E01B24 60%, #FF3B3B 100%)',
    textColor: '#0A0A0B',
    subtitle: 'DIRECT INQUIRIES · REPLY IN 24H',
    icon: <Mail className="w-6 h-6" />,
  },
];

export const Socials: React.FC = () => {
  const containerRef = useRef<HTMLElement>(null);
  const [activeItem, setActiveItem] = useState<SocialItem | null>(null);
  const floatingCardRef = useRef<HTMLDivElement>(null);

  // Floating preview card mouse lerp — active only while a row is hovered
  useEffect(() => {
    if (!activeItem || isTouchDevice() || isReducedMotion()) return;

    let mouseX = -300;
    let mouseY = -300;
    let currentX = -300;
    let currentY = -300;
    let initialized = false;
    let tickerAttached = false;

    const syncTicker = (run: boolean) => {
      if (run && !document.hidden && !tickerAttached) {
        gsap.ticker.add(render);
        tickerAttached = true;
      } else if ((!run || document.hidden) && tickerAttached) {
        gsap.ticker.remove(render);
        tickerAttached = false;
      }
    };

    const render = (_time: number, deltaTime: number) => {
      const dt = Math.min(deltaTime, 50) / 16.667;
      const factor = 1 - Math.pow(1 - 0.16, dt);
      currentX += (mouseX - currentX) * factor;
      currentY += (mouseY - currentY) * factor;

      if (floatingCardRef.current) {
        floatingCardRef.current.style.transform = `translate3d(${(currentX + 28).toFixed(1)}px, ${(currentY - 80).toFixed(1)}px, 0)`;
      }

      if (Math.abs(mouseX - currentX) < 0.25 && Math.abs(mouseY - currentY) < 0.25) {
        syncTicker(false);
      }
    };

    const onMouseMove = (e: MouseEvent) => {
      mouseX = e.clientX;
      mouseY = e.clientY;
      if (!initialized) {
        currentX = mouseX;
        currentY = mouseY;
        initialized = true;
      }
      syncTicker(true);
    };

    const onVisibilityChange = () => {
      if (document.hidden) syncTicker(false);
    };

    window.addEventListener('mousemove', onMouseMove, { passive: true });
    document.addEventListener('visibilitychange', onVisibilityChange);

    return () => {
      window.removeEventListener('mousemove', onMouseMove);
      document.removeEventListener('visibilitychange', onVisibilityChange);
      if (tickerAttached) gsap.ticker.remove(render);
    };
  }, [activeItem]);

  // Touch devices: auto-flood rows as they scroll past viewport center
  useEffect(() => {
    if (!isTouchDevice() || !containerRef.current) return;

    const rows = containerRef.current.querySelectorAll<HTMLElement>('.social-row-link');
    rows.forEach((row, idx) => {
      ScrollTrigger.create({
        trigger: row,
        start: 'top 60%',
        end: 'bottom 40%',
        onEnter: () => {
          setActiveItem(SOCIAL_LIST[idx]);
          const flood = row.querySelector<HTMLElement>('.social-flood-layer');
          if (flood) flood.style.clipPath = 'circle(150% at 50% 50%)';
        },
        onLeave: () => {
          const flood = row.querySelector<HTMLElement>('.social-flood-layer');
          if (flood) flood.style.clipPath = 'circle(0% at 50% 50%)';
        },
        onEnterBack: () => {
          setActiveItem(SOCIAL_LIST[idx]);
          const flood = row.querySelector<HTMLElement>('.social-flood-layer');
          if (flood) flood.style.clipPath = 'circle(150% at 50% 50%)';
        },
        onLeaveBack: () => {
          const flood = row.querySelector<HTMLElement>('.social-flood-layer');
          if (flood) flood.style.clipPath = 'circle(0% at 50% 50%)';
        },
      });
    });
  }, []);

  const handlePointerEnter = (e: React.PointerEvent<HTMLAnchorElement>, item: SocialItem) => {
    setActiveItem(item);
    const rect = e.currentTarget.getBoundingClientRect();
    const x = e.clientX - rect.left;
    const y = e.clientY - rect.top;
    const floodEl = e.currentTarget.querySelector<HTMLElement>('.social-flood-layer');
    if (floodEl) {
      floodEl.style.setProperty('--mx', `${x}px`);
      floodEl.style.setProperty('--my', `${y}px`);
      floodEl.style.clipPath = `circle(150% at var(--mx) var(--my))`;
    }
  };

  const handlePointerLeave = (e: React.PointerEvent<HTMLAnchorElement>) => {
    setActiveItem(null);
    const rect = e.currentTarget.getBoundingClientRect();
    const x = e.clientX - rect.left;
    const y = e.clientY - rect.top;
    const floodEl = e.currentTarget.querySelector<HTMLElement>('.social-flood-layer');
    if (floodEl) {
      floodEl.style.setProperty('--mx', `${x}px`);
      floodEl.style.setProperty('--my', `${y}px`);
      floodEl.style.clipPath = `circle(0% at var(--mx) var(--my))`;
    }
  };

  const isUrlValid = (url: string) => url && !url.startsWith('TODO_');

  return (
    <section
      id="socials"
      ref={containerRef}
      data-bg="grad-void"
      className="relative w-full py-[var(--section-y)] select-none"
      aria-label="Social Profiles and Links"
    >
      <Container>
        <SectionHeader
          index="08"
          metaName="SOCIALS"
          ghostWord="SOCIAL"
          line1="Find me"
          line2="*elsewhere*"
          intro="Four places I actually show up. Pick one."
        />

        {/* Giant Interactive Social Rows */}
      <div className="flex flex-col border-y border-bone-faint mt-10">
        {SOCIAL_LIST.map((item) => {
          const valid = isUrlValid(item.url);
          const isHovered = activeItem?.name === item.name;

          return (
            <a
              key={item.name}
              href={valid ? item.url : undefined}
              target={item.url.startsWith('mailto:') ? undefined : '_blank'}
              rel="noopener noreferrer"
              onPointerEnter={(e) => handlePointerEnter(e, item)}
              onPointerLeave={handlePointerLeave}
              data-cursor="open"
              aria-disabled={!valid}
              className={`social-row-link group relative min-h-[88px] sm:min-h-[112px] md:h-[16vh] md:min-h-[120px] flex items-center justify-between px-4 sm:px-6 md:px-10 border-b border-bone-faint overflow-hidden transition-colors duration-300 focus:outline-none ${
                valid ? 'cursor-pointer' : 'cursor-not-allowed opacity-60'
              }`}
            >
              {/* Dynamic Expandable Flood Layer from Cursor Touch Point */}
              <div
                className="social-flood-layer absolute inset-0 pointer-events-none transition-[clip-path] duration-700 ease-[cubic-bezier(0.76,0,0.24,1)] z-0"
                style={{
                  background: item.gradient,
                  clipPath: 'circle(0% at 50% 50%)',
                }}
              />

              {/* Row Left: Mono Index + Giant Fraunces Platform Name */}
              <div className="relative z-10 flex items-baseline gap-4 md:gap-12">
                <span className="font-mono text-xs md:text-sm text-crimson font-medium">
                  {item.index}
                </span>
                <span
                  className="font-display font-extrabold text-[clamp(1.6rem,5.5vw,5.75rem)] leading-none tracking-[-0.04em] transition-colors duration-200"
                  style={{
                    color: isHovered ? item.textColor : 'var(--bone)',
                  }}
                >
                  {item.name}
                </span>
              </div>

              {/* Row Right: Handle + Circular Arrow Button */}
              <div className="relative z-10 flex items-center gap-6">
                <span
                  className="font-mono text-xs md:text-sm uppercase tracking-wider transition-[color,transform] duration-200 hidden sm:inline"
                  style={{
                    color: isHovered ? item.textColor : 'var(--bone-dim)',
                    transform: isHovered ? 'translateX(-8px)' : 'none',
                  }}
                >
                  {item.handle}
                </span>

                <div
                  className={`w-11 h-11 md:w-12 md:h-12 rounded-full border border-bone-faint flex items-center justify-center transition-[background-color,border-color,color,transform] duration-200 ${
                    isHovered
                      ? 'bg-bone text-ink rotate-0 border-bone shadow-xl'
                      : 'text-bone rotate-45'
                  }`}
                >
                  <ArrowUpRight className="w-5 h-5" />
                </div>
              </div>
            </a>
          );
        })}
      </div>

      {/* Floating Preview Card following Cursor (Desktop) */}
      <div
        ref={floatingCardRef}
        className={`fixed top-0 left-0 w-64 p-5 rounded-lg border border-bone-faint bg-obsidian/95 backdrop-blur-md shadow-2xl pointer-events-none z-[90] transition-opacity duration-300 hidden md:block ${
          activeItem ? 'opacity-100 scale-100' : 'opacity-0 scale-90'
        }`}
      >
        {activeItem && (
          <div className="flex flex-col gap-2">
            <div className="text-crimson mb-1">{activeItem.icon}</div>
            <div className="font-display font-bold text-lg text-bone">
              {activeItem.name}
            </div>
            <div className="font-mono text-xs text-bone-dim">
              {activeItem.handle}
            </div>
            <div className="font-mono text-[9px] uppercase tracking-widest text-crimson mt-2 pt-2 border-t border-bone-faint">
              {activeItem.subtitle}
            </div>
          </div>
        )}
      </div>

      {/* Magnetic Social Dock below the rows for quick access / mobile */}
      <div className="mt-10 md:mt-14 pt-6 border-t border-bone-faint flex flex-col md:flex-row items-center justify-between gap-6">
        <div>
          <span className="font-mono text-xs uppercase tracking-widest text-crimson font-medium">
            QUICK ACCESS DOCK
          </span>
          <p className="font-sans text-base text-bone-dim mt-1">
            Tap or hover any platform for instant contact.
          </p>
        </div>

        <div className="flex items-center gap-3 flex-wrap justify-center">
          {SOCIAL_LIST.map((item) => {
            const valid = isUrlValid(item.url);
            return (
              <MagneticButton
                key={item.name}
                as="a"
                href={valid ? item.url : undefined}
                target={item.url.startsWith('mailto:') ? undefined : '_blank'}
                rel="noopener noreferrer"
                strength={0.45}
                data-cursor="link"
                disabled={!valid}
                aria-label={`Open ${item.name}`}
                className={`w-12 h-12 md:w-14 md:h-14 rounded-full border border-bone-faint flex items-center justify-center text-bone transition-colors duration-200 hover:border-crimson hover:bg-crimson hover:text-ink ${
                  !valid ? 'opacity-40 cursor-not-allowed' : ''
                }`}
              >
                <div className="flex items-center justify-center">
                  {item.icon}
                </div>
              </MagneticButton>
            );
          })}
        </div>
      </div>
      </Container>
    </section>
  );
};


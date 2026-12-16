import React, { useEffect, useState } from 'react';
import { initLenis, getLenis } from './lib/lenis';
import { Grain } from './components/Grain';
import { CustomCursor } from './components/CustomCursor';
import { ScrollProgress } from './components/ScrollProgress';
import { BackgroundJourney } from './components/BackgroundJourney';
import { Preloader } from './components/Preloader';
import { Nav } from './components/Nav';
import { SectionBridge } from './components/SectionBridge';

import { Hero } from './sections/Hero';
import { Marquee } from './components/Marquee';
import { About } from './sections/About';
import { Work } from './sections/Work';
import { Projects } from './sections/Projects';
import { Services } from './sections/Services';
import { Toolkit } from './sections/Toolkit';
import { Education } from './sections/Education';
import { Socials } from './sections/Socials';
import { Contact } from './sections/Contact';
import { Footer } from './sections/Footer';

const CodersGoTo = React.lazy(() => import('./features/codersGoTo'));

export const App: React.FC = () => {
  const [preloaderActive, setPreloaderActive] = useState(true);
  const pathname = typeof window !== 'undefined' ? window.location.pathname : '/';
  const isNotFound = pathname !== '/' && pathname !== '/index.html';

  useEffect(() => {
    if (isNotFound) return;
    // Initialize Lenis Smooth Scroll
    const lenis = initLenis();

    if (preloaderActive) {
      lenis?.stop();
    } else {
      lenis?.start();
    }
  }, [preloaderActive, isNotFound]);

  const handlePreloaderComplete = () => {
    setPreloaderActive(false);
    const lenis = getLenis();
    lenis?.start();
  };

  if (isNotFound) {
    return (
      <div className="min-h-[100dvh] bg-ink text-bone flex items-center justify-center p-6 font-sans">
        <main className="max-w-[520px] w-full rounded-md border border-bone-faint bg-obsidian p-8 shadow-2xl">
          <p className="font-mono text-xs uppercase tracking-widest text-crimson font-medium">
            ERROR 404 — PAGE NOT FOUND
          </p>
          <h1 className="font-display font-extrabold text-3xl md:text-4xl text-bone mt-3 mb-3">
            Nothing lives at this address.
          </h1>
          <p className="text-base text-bone-dim leading-relaxed mb-6">
            The page <code className="text-bone font-mono text-sm">{pathname}</code> doesn’t exist. Head back to the portfolio.
          </p>
          <a
            href="/"
            className="inline-flex items-center justify-center min-h-[44px] px-6 rounded-pill bg-crimson text-ink font-mono text-xs uppercase tracking-widest font-semibold hover:bg-bone transition-colors duration-200"
          >
            ← Back to portfolio
          </a>
        </main>
      </div>
    );
  }

  return (
    <div className="relative min-h-[100dvh] bg-ink text-bone font-sans selection:bg-crimson selection:text-ink">
      {/* Preloader Sequence */}
      {preloaderActive && <Preloader onComplete={handlePreloaderComplete} />}

      {/* Global Grain Overlay (Mandatory) */}
      <Grain />

      {/* Whole-page Vignette for Cinematic Depth */}
      <div className="page-vignette" aria-hidden="true" />

      {/* Custom Desktop Cursor */}
      <CustomCursor />

      {/* Skip to Main Content Link for Keyboard / Screen Reader Accessibility */}
      <a
        href="#main-content"
        className="sr-only focus:not-sr-only focus:fixed focus:top-4 focus:left-4 z-[9999] px-5 py-2.5 bg-crimson text-ink font-mono text-xs uppercase tracking-widest font-bold rounded-pill shadow-2xl focus:outline-none focus:ring-2 focus:ring-bone"
      >
        Skip to content ↵
      </a>

      {/* Fixed Progress Top Bar & Right Edge Indicator */}
      <ScrollProgress />

      {/* Fixed Background Journey Color Drift */}
      <BackgroundJourney />

      {/* Navigation */}
      <Nav />

      {/* Main Content Sections */}
      <main id="main-content" className="relative z-10 w-full overflow-x-clip">
        {/* Section 01: Hero */}
        <Hero />

        {/* Section 02: Marquee Strip */}
        <Marquee />

        {/* Section Bridge 1: Home -> About */}
        <SectionBridge nextSection="ABOUT ME" />

        {/* Section 03: About Me */}
        <About />

        {/* Section 04: Work / Experience */}
        <Work />

        {/* Section Bridge 2: Work -> Projects */}
        <SectionBridge nextSection="SELECTED WORK" />

        {/* Section 05: Projects */}
        <Projects />

        {/* Section 06: Services */}
        <Services />

        {/* Section 07: Toolkit / Skills */}
        <Toolkit />

        {/* Section Bridge 3: Toolkit -> The Coder's Go-To */}
        <SectionBridge nextSection="THE CODER'S GO-TO" />

        {/* Section 08: The Coder's Go-To */}
        <React.Suspense fallback={<div className="min-h-[40vh]" />}>
          <CodersGoTo />
        </React.Suspense>

        {/* Section 09: Education */}
        <Education />

        {/* Section 10: Socials */}
        <Socials />

        {/* Section Bridge 4: Socials -> Contact */}
        <SectionBridge nextSection="CONTACT" />

        {/* Section 11: Contact (Inversion to Cream Paper) */}
        <Contact />
      </main>

      {/* Section 11: Footer (Back to Black) */}
      <Footer />
    </div>
  );
};

export default App;


import Lenis from "lenis";
import { gsap, ScrollTrigger } from "./gsap";
import { DUR, EASE } from "./ease";
import { isReducedMotion, isTouchDevice } from "./utils";

let lenisInstance: Lenis | null = null;
let refreshTimer: number | null = null;
let listenersBound = false;

export function scheduleScrollTriggerRefresh(delay = 120) {
  if (typeof window === "undefined") return;
  if (refreshTimer !== null) window.clearTimeout(refreshTimer);
  refreshTimer = window.setTimeout(() => {
    refreshTimer = null;
    ScrollTrigger.refresh();
  }, delay);
}

export function initLenis(): Lenis | null {
  if (typeof window === "undefined") return null;

  if (!listenersBound) {
    listenersBound = true;
    window.addEventListener("load", () => scheduleScrollTriggerRefresh(50), { passive: true });
    window.addEventListener("orientationchange", () => scheduleScrollTriggerRefresh(150), { passive: true });
    window.addEventListener(
      "resize",
      () => {
        lenisInstance?.resize();
        scheduleScrollTriggerRefresh(140);
      },
      { passive: true }
    );
    window.visualViewport?.addEventListener(
      "resize",
      () => {
        lenisInstance?.resize();
        scheduleScrollTriggerRefresh(140);
      },
      { passive: true }
    );

    if (document.fonts?.ready) {
      document.fonts.ready.then(() => scheduleScrollTriggerRefresh(50)).catch(() => {});
    }

    // Refresh ScrollTrigger when lazy-loaded images finish loading
    document.addEventListener(
      "load",
      (e) => {
        if ((e.target as HTMLElement | null)?.tagName === "IMG") {
          scheduleScrollTriggerRefresh(100);
        }
      },
      true
    );

    const mainEl = document.getElementById("main-content");
    if (mainEl && typeof ResizeObserver !== "undefined") {
      const ro = new ResizeObserver(() => scheduleScrollTriggerRefresh(180));
      ro.observe(mainEl);
    }
  }

  // Use native scroll on touch devices or when reduced motion is preferred
  if (isTouchDevice() || isReducedMotion()) {
    return null;
  }

  if (lenisInstance) return lenisInstance;

  lenisInstance = new Lenis({
    lerp: 0.09,
    wheelMultiplier: 0.9,
    touchMultiplier: 1.5,
  });

  lenisInstance.on("scroll", () => {
    ScrollTrigger.update();
  });

  const tickerCallback = (time: number) => {
    lenisInstance?.raf(time * 1000);
  };

  gsap.ticker.add(tickerCallback);
  gsap.ticker.lagSmoothing(0);

  return lenisInstance;
}

export function getLenis(): Lenis | null {
  return lenisInstance;
}

// Curtain flash: 2px crimson line sweeps across viewport top when nav target is clicked
export function triggerCurtainFlash() {
  if (typeof document === "undefined" || isReducedMotion()) return;
  const flash = document.createElement("div");
  flash.className =
    "fixed top-0 left-0 right-0 h-[2px] bg-crimson z-[120] origin-left pointer-events-none shadow-[0_0_12px_#E01B24]";
  document.body.appendChild(flash);
  gsap.fromTo(
    flash,
    { scaleX: 0, opacity: 1 },
    {
      scaleX: 1,
      duration: DUR.ui,
      ease: EASE.out,
      onComplete: () => {
        gsap.to(flash, {
          opacity: 0,
          duration: DUR.hover,
          ease: EASE.out,
          onComplete: () => flash.remove(),
        });
      },
    }
  );
}

export function scrollToTarget(target: string | HTMLElement, offset: number = -80) {
  ScrollTrigger.refresh();
  const el = typeof target === "string" ? document.querySelector<HTMLElement>(target) : target;
  if (!el) return;

  const targetY = Math.max(0, el.getBoundingClientRect().top + window.scrollY + offset);

  if (isReducedMotion()) {
    window.scrollTo({ top: targetY, behavior: "auto" });
    ScrollTrigger.update();
    return;
  }

  triggerCurtainFlash();

  if (lenisInstance) {
    lenisInstance.scrollTo(targetY, {
      duration: 1.1,
      easing: (t: number) => 1 - Math.pow(1 - t, 3),
      onComplete: () => {
        ScrollTrigger.update();
      },
    });
  } else {
    window.scrollTo({ top: targetY, behavior: "smooth" });
  }
}

import React, { useEffect, useRef, useState } from 'react';
import { Container } from '../components/Container';
import { SectionHeader } from '../components/SectionHeader';
import { skillGroups, constellationNodes } from '../config/skills';
import { gsap } from '../lib/gsap';
import { isReducedMotion } from '../lib/utils';

type EdgeDef = {
  key: string;
  aIdx: number;
  bIdx: number;
  aName: string;
  bName: string;
};

const CONSTELLATION_EDGES: EdgeDef[] = [];
const nodeIdxById = new Map(constellationNodes.map((n, idx) => [n.id, idx]));
constellationNodes.forEach((node, aIdx) => {
  node.connections.forEach((targetId) => {
    const bIdx = nodeIdxById.get(targetId);
    if (bIdx === undefined || targetId < node.id) return;
    CONSTELLATION_EDGES.push({
      key: `${node.id}-${targetId}`,
      aIdx,
      bIdx,
      aName: node.name,
      bName: constellationNodes[bIdx].name,
    });
  });
});

export const Toolkit: React.FC = () => {
  const containerRef = useRef<HTMLElement>(null);
  const svgRef = useRef<SVGSVGElement>(null);
  const constellationBoxRef = useRef<HTMLDivElement>(null);
  const [hoveredSkill, setHoveredSkill] = useState<string | null>(null);

  const circleRefs = useRef<(SVGCircleElement | null)[]>([]);
  const ringRefs = useRef<(SVGCircleElement | null)[]>([]);
  const textRefs = useRef<(SVGTextElement | null)[]>([]);
  const edgeRefs = useRef<(SVGLineElement | null)[]>([]);
  const posXRef = useRef<number[]>(constellationNodes.map((n) => n.x));
  const posYRef = useRef<number[]>(constellationNodes.map((n) => n.y));
  const svgRectRef = useRef<DOMRect | null>(null);
  const mouseSvgRef = useRef<{ x: number; y: number }>({ x: -1000, y: -1000 });
  const isVisibleRef = useRef(false);

  // Ref-based constellation animation via shared gsap.ticker, paused off-screen / hidden / reduced motion
  useEffect(() => {
    const box = constellationBoxRef.current;
    const svg = svgRef.current;
    if (!box || !svg) return;

    let t = 0;
    let tickerAttached = false;

    const syncTicker = () => {
      const shouldRun =
        isVisibleRef.current &&
        !document.hidden &&
        !isReducedMotion() &&
        window.innerWidth >= 1024;

      if (shouldRun && !tickerAttached) {
        gsap.ticker.add(tick);
        tickerAttached = true;
      } else if (!shouldRun && tickerAttached) {
        gsap.ticker.remove(tick);
        tickerAttached = false;
      }
    };

    const tick = (_time: number, deltaTime: number) => {
      const dt = Math.min(deltaTime, 50) / 16.667;
      t += 0.02 * dt;

      const mx = mouseSvgRef.current.x;
      const my = mouseSvgRef.current.y;
      const px = posXRef.current;
      const py = posYRef.current;

      for (let i = 0; i < constellationNodes.length; i++) {
        const node = constellationNodes[i];
        const driftX = Math.sin(t + i) * 2;
        const driftY = Math.cos(t * 0.8 + i * 1.5) * 2;
        let curX = node.x + driftX;
        let curY = node.y + driftY;

        const dx = curX - mx;
        const dy = curY - my;
        const dist = Math.hypot(dx, dy);
        if (dist < 18 && dist > 0) {
          const repelForce = (1 - dist / 18) * 8;
          curX += (dx / dist) * repelForce;
          curY += (dy / dist) * repelForce;
        }

        px[i] = curX;
        py[i] = curY;

        const cxStr = curX.toFixed(2);
        const cyStr = curY.toFixed(2);

        const circle = circleRefs.current[i];
        if (circle) {
          circle.setAttribute('cx', cxStr);
          circle.setAttribute('cy', cyStr);
        }
        const ring = ringRefs.current[i];
        if (ring) {
          ring.setAttribute('cx', cxStr);
          ring.setAttribute('cy', cyStr);
        }
        const label = textRefs.current[i];
        if (label) {
          label.setAttribute('x', cxStr);
          label.setAttribute('y', (curY - 3.5).toFixed(2));
        }
      }

      for (let eIdx = 0; eIdx < CONSTELLATION_EDGES.length; eIdx++) {
        const edge = CONSTELLATION_EDGES[eIdx];
        const line = edgeRefs.current[eIdx];
        if (line) {
          line.setAttribute('x1', px[edge.aIdx].toFixed(2));
          line.setAttribute('y1', py[edge.aIdx].toFixed(2));
          line.setAttribute('x2', px[edge.bIdx].toFixed(2));
          line.setAttribute('y2', py[edge.bIdx].toFixed(2));
        }
      }
    };

    const observer = new IntersectionObserver(
      (entries) => {
        isVisibleRef.current = entries[0]?.isIntersecting ?? false;
        if (isVisibleRef.current) {
          svgRectRef.current = svg.getBoundingClientRect();
        }
        syncTicker();
      },
      { threshold: 0.05 }
    );
    observer.observe(box);

    const onResize = () => {
      svgRectRef.current = svg.getBoundingClientRect();
      syncTicker();
    };

    const onVisibilityChange = () => syncTicker();

    const onMouseEnter = () => {
      svgRectRef.current = svg.getBoundingClientRect();
    };

    const onMouseMove = (e: MouseEvent) => {
      const rect = svgRectRef.current || svg.getBoundingClientRect();
      svgRectRef.current = rect;
      if (rect.width > 0 && rect.height > 0) {
        mouseSvgRef.current.x = ((e.clientX - rect.left) / rect.width) * 100;
        mouseSvgRef.current.y = ((e.clientY - rect.top) / rect.height) * 100;
      }
    };

    const onMouseLeave = () => {
      mouseSvgRef.current.x = -1000;
      mouseSvgRef.current.y = -1000;
    };

    box.addEventListener('mouseenter', onMouseEnter);
    box.addEventListener('mousemove', onMouseMove, { passive: true });
    box.addEventListener('mouseleave', onMouseLeave);
    window.addEventListener('resize', onResize, { passive: true });
    document.addEventListener('visibilitychange', onVisibilityChange);

    syncTicker();

    return () => {
      observer.disconnect();
      box.removeEventListener('mouseenter', onMouseEnter);
      box.removeEventListener('mousemove', onMouseMove);
      box.removeEventListener('mouseleave', onMouseLeave);
      window.removeEventListener('resize', onResize);
      document.removeEventListener('visibilitychange', onVisibilityChange);
      if (tickerAttached) {
        gsap.ticker.remove(tick);
      }
    };
  }, []);

  return (
    <section
      id="toolkit"
      ref={containerRef}
      data-bg="grad-void"
      data-accent-x="30%"
      data-accent-y="20%"
      className="relative w-full py-[var(--section-y)] select-none"
      aria-label="Toolkit and Technical Skills"
    >
      <Container>
        <SectionHeader
          index="05"
          metaName="TOOLKIT"
          ghostWord="TOOLKIT"
          line1="The tools"
          line2="of the *trade*"
        />

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 lg:gap-16 items-start mt-8">
        {/* Left Column: Interactive Constellation Star-Map (Desktop >= 1024px) */}
        <div
          ref={constellationBoxRef}
          className="hidden lg:flex lg:col-span-5 surface-card sticky top-[14vh] flex-col items-center justify-center p-6 border border-bone-faint rounded-lg bg-obsidian/60 shadow-2xl"
        >
          <div className="w-full flex items-center justify-between font-mono text-[10px] uppercase tracking-widest text-bone-dim mb-4">
            <span>SKILL CONSTELLATION</span>
            <span className="text-crimson">INTERACTIVE NODES</span>
          </div>

          <div className="relative w-full aspect-square max-w-[380px]">
            <svg
              ref={svgRef}
              id="constellation-svg"
              viewBox="0 0 100 100"
              className="w-full h-full overflow-visible"
              role="group"
              aria-label="Interactive skill constellation map"
            >
              {/* Edges connecting nodes */}
              {CONSTELLATION_EDGES.map((edge, eIdx) => {
                const nodeA = constellationNodes[edge.aIdx];
                const nodeB = constellationNodes[edge.bIdx];
                const isEdgeActive =
                  hoveredSkill &&
                  (edge.aName.toLowerCase().includes(hoveredSkill.toLowerCase()) ||
                    edge.bName.toLowerCase().includes(hoveredSkill.toLowerCase()));

                return (
                  <line
                    key={edge.key}
                    ref={(el) => {
                      edgeRefs.current[eIdx] = el;
                    }}
                    x1={nodeA.x}
                    y1={nodeA.y}
                    x2={nodeB.x}
                    y2={nodeB.y}
                    stroke={isEdgeActive ? '#E01B24' : '#F4EFE4'}
                    strokeWidth={isEdgeActive ? '1' : '0.4'}
                    strokeOpacity={isEdgeActive ? 0.9 : 0.22}
                    className="transition-colors duration-200"
                  />
                );
              })}

              {/* Node Dots & Labels */}
              {constellationNodes.map((node, idx) => {
                const isHovered =
                  hoveredSkill && node.name.toLowerCase().includes(hoveredSkill.toLowerCase());

                return (
                  <g
                    key={node.id}
                    tabIndex={0}
                    role="button"
                    aria-label={`${node.name}${node.core ? ' (Core skill)' : ''}`}
                    aria-pressed={Boolean(isHovered)}
                    onMouseEnter={() => setHoveredSkill(node.name)}
                    onMouseLeave={() => setHoveredSkill(null)}
                    onFocus={() => setHoveredSkill(node.name)}
                    onBlur={() => setHoveredSkill(null)}
                    onKeyDown={(e) => {
                      if (e.key === 'Enter' || e.key === ' ') {
                        e.preventDefault();
                        setHoveredSkill((prev) => (prev === node.name ? null : node.name));
                      }
                    }}
                    className="cursor-pointer group focus:outline-none"
                  >
                    {/* Pulsing ring on hover/focus */}
                    <circle
                      ref={(el) => {
                        ringRefs.current[idx] = el;
                      }}
                      cx={node.x}
                      cy={node.y}
                      r="4.5"
                      fill="none"
                      stroke="#E01B24"
                      strokeWidth="0.5"
                      opacity={isHovered ? 0.9 : 0}
                    />

                    {/* Node Circle */}
                    <circle
                      ref={(el) => {
                        circleRefs.current[idx] = el;
                      }}
                      cx={node.x}
                      cy={node.y}
                      r={isHovered ? 3.2 : node.core ? 2.2 : 1.6}
                      fill={isHovered ? '#E01B24' : node.core ? '#E01B24' : '#F4EFE4'}
                      className="transition-[fill,r] duration-200"
                    />

                    {/* Mono Label */}
                    <text
                      ref={(el) => {
                        textRefs.current[idx] = el;
                      }}
                      x={node.x}
                      y={node.y - 3.5}
                      textAnchor="middle"
                      className={`font-mono text-[4px] uppercase tracking-wider transition-opacity duration-200 ${
                        isHovered
                          ? 'fill-crimson opacity-100 font-semibold'
                          : 'fill-bone-dim opacity-80 group-hover:opacity-100'
                      }`}
                    >
                      {node.name}
                    </text>
                  </g>
                );
              })}
            </svg>
          </div>

          <span className="font-mono text-[10px] uppercase tracking-widest text-bone-dim mt-4">
            HOVER OR TAB NODES TO HIGHLIGHT CAPABILITIES
          </span>
        </div>

        {/* Right Column: Grouped Lists with Hairlines & Proficiency Tiers */}
        <div className="lg:col-span-7 flex flex-col gap-7">
          {skillGroups.map((group) => (
            <div key={group.id} className="flex flex-col border-b border-bone-faint pb-6">
              {/* Group Header */}
              <div className="flex items-center gap-3 font-mono text-xs uppercase tracking-widest mb-4">
                <span className="text-crimson font-medium">({group.index})</span>
                <span className="text-bone font-semibold">{group.category}</span>
              </div>

              {/* Group Items */}
              <div className="flex flex-col gap-2">
                {group.items.map((item, iIdx) => {
                  const isHovered =
                    hoveredSkill &&
                    (hoveredSkill.toLowerCase().includes(item.name.toLowerCase()) ||
                      item.name.toLowerCase().includes(hoveredSkill.toLowerCase()));

                  const tierClass =
                    item.tier === 'Core'
                      ? 'text-crimson border-crimson/40 bg-crimson/10'
                      : item.tier === 'Comfortable'
                      ? 'text-bone/85 border-bone-faint bg-charcoal/50'
                      : 'text-bone-dim border-bone-faint/70 bg-transparent';

                  return (
                    <button
                      key={iIdx}
                      type="button"
                      onMouseEnter={() => setHoveredSkill(item.name)}
                      onMouseLeave={() => setHoveredSkill(null)}
                      onFocus={() => setHoveredSkill(item.name)}
                      onBlur={() => setHoveredSkill(null)}
                      onClick={() => setHoveredSkill(hoveredSkill === item.name ? null : item.name)}
                      aria-pressed={Boolean(isHovered)}
                      className={`flex items-center justify-between gap-4 w-full text-left px-3 py-2.5 min-h-[44px] rounded transition-colors duration-200 cursor-pointer ${
                        isHovered ? 'bg-charcoal/70' : 'hover:bg-charcoal/40'
                      }`}
                    >
                      <span
                        className={`font-sans font-medium text-base transition-colors ${
                          isHovered ? 'text-crimson font-semibold' : 'text-bone'
                        }`}
                      >
                        {item.name}
                      </span>

                      {item.tier && (
                        <span
                          className={`font-mono text-[11px] uppercase tracking-wider px-3 py-1 rounded-pill border shrink-0 ${tierClass}`}
                        >
                          {item.tier}
                        </span>
                      )}
                    </button>
                  );
                })}
              </div>
            </div>
          ))}
        </div>
      </div>
      </Container>
    </section>
  );
};

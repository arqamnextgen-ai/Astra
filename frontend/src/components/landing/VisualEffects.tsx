'use client';

import React, { useEffect, useRef } from 'react';

/**
 * CSS 3D Rotating Globe with glowing university nodes
 * Pure CSS + SVG, zero dependencies
 */
export const Globe3D: React.FC<{ className?: string }> = ({ className = '' }) => {
  const globeRef = useRef<HTMLDivElement>(null);

  // Nodes: [lat%, lon%, label, color]
  const nodes: [number, number, string, string][] = [
    [25, 15,  'North Campus',   '#38bdf8'],
    [55, 45,  'Engineering',    '#818cf8'],
    [40, 70,  'Medical School', '#34d399'],
    [70, 30,  'Business Hub',   '#fb923c'],
    [15, 55,  'Research Lab',   '#f472b6'],
    [60, 75,  'Admin Block',    '#a78bfa'],
    [35, 90,  'Library Net',    '#22d3ee'],
    [80, 60,  'Sports Complex', '#4ade80'],
  ];

  return (
    <div className={`relative flex items-center justify-center ${className}`}>
      {/* Glow behind globe */}
      <div className="absolute inset-0 flex items-center justify-center pointer-events-none">
        <div
          className="rounded-full blur-3xl opacity-30"
          style={{
            width: '70%',
            height: '70%',
            background: 'radial-gradient(circle, #38bdf8 0%, #818cf8 50%, transparent 80%)',
          }}
        />
      </div>

      {/* Globe container */}
      <div
        ref={globeRef}
        style={{
          width: '280px',
          height: '280px',
          position: 'relative',
          transformStyle: 'preserve-3d',
          animation: 'globeSpin 18s linear infinite',
        }}
      >
        {/* Sphere rings (CSS 3D) */}
        {[0, 30, 60, 90, 120, 150].map((angle) => (
          <div
            key={angle}
            style={{
              position: 'absolute',
              inset: 0,
              borderRadius: '50%',
              border: '1px solid rgba(148,163,184,0.18)',
              transformStyle: 'preserve-3d',
              transform: `rotateY(${angle}deg)`,
            }}
          />
        ))}
        {/* Latitude rings */}
        {[-60, -30, 0, 30, 60].map((lat) => (
          <div
            key={lat}
            style={{
              position: 'absolute',
              left: '10%',
              right: '10%',
              top: '50%',
              height: '1px',
              background: 'rgba(148,163,184,0.15)',
              transform: `translateY(-50%) rotateX(${lat}deg)`,
              transformOrigin: 'center',
              borderRadius: '50%',
            }}
          />
        ))}

        {/* Nodes */}
        {nodes.map(([lat, lon, label, color], idx) => {
          const phi = (lat / 100) * Math.PI;
          const theta = (lon / 100) * 2 * Math.PI;
          const r = 130;
          const x = r * Math.sin(phi) * Math.cos(theta);
          const y = -r * Math.cos(phi);
          const z = r * Math.sin(phi) * Math.sin(theta);

          return (
            <div
              key={idx}
              style={{
                position: 'absolute',
                left: '50%',
                top: '50%',
                width: '10px',
                height: '10px',
                marginLeft: '-5px',
                marginTop: '-5px',
                transformStyle: 'preserve-3d',
                transform: `translate3d(${x}px, ${y}px, ${z}px)`,
              }}
            >
              {/* Node dot */}
              <div
                style={{
                  width: '10px',
                  height: '10px',
                  borderRadius: '50%',
                  background: color,
                  boxShadow: `0 0 8px 3px ${color}88`,
                  animation: `nodePulse 2.5s ease-in-out ${idx * 0.3}s infinite`,
                  position: 'relative',
                }}
              />
            </div>
          );
        })}
      </div>

      {/* Outer orbit ring */}
      <div
        className="absolute inset-0 flex items-center justify-center pointer-events-none"
        style={{ animation: 'globeOrbitRing 12s linear infinite reverse' }}
      >
        <div
          style={{
            width: '310px',
            height: '310px',
            borderRadius: '50%',
            border: '1px dashed rgba(56,189,248,0.25)',
          }}
        />
      </div>

      {/* Keyframes injected inline */}
      <style>{`
        @keyframes globeSpin {
          from { transform: rotateY(0deg) rotateX(12deg); }
          to   { transform: rotateY(360deg) rotateX(12deg); }
        }
        @keyframes nodePulse {
          0%, 100% { opacity: 0.7; transform: scale(1); }
          50%       { opacity: 1;   transform: scale(1.6); }
        }
        @keyframes globeOrbitRing {
          from { transform: rotate(0deg); }
          to   { transform: rotate(360deg); }
        }
      `}</style>
    </div>
  );
};


interface DataFlowLinesProps {
  stages?: number;
  className?: string;
}

/**
 * Animated data flow lines between pipeline stages
 * Dots travel left→right along connector lines
 */
export const DataFlowLines: React.FC<DataFlowLinesProps> = ({
  stages = 4,
  className = '',
}) => {
  const colors = ['#38bdf8', '#818cf8', '#fb923c', '#34d399'];
  const connections = Array.from({ length: stages - 1 }, (_, i) => i);

  return (
    <div
      className={`relative flex items-center justify-between ${className}`}
      style={{ height: '24px', overflow: 'visible' }}
    >
      {connections.map((i) => (
        <div
          key={i}
          className="relative flex-1 mx-2"
          style={{ height: '2px' }}
        >
          {/* Base line */}
          <div
            className="absolute inset-0 rounded-full"
            style={{
              background: `linear-gradient(90deg, ${colors[i]}33, ${colors[i + 1]}33)`,
            }}
          />
          {/* Animated traveling dot */}
          <div
            style={{
              position: 'absolute',
              top: '50%',
              left: 0,
              transform: 'translateY(-50%)',
              width: '6px',
              height: '6px',
              borderRadius: '50%',
              background: colors[i],
              boxShadow: `0 0 6px 2px ${colors[i]}88`,
              animation: `flowDot 1.8s cubic-bezier(0.4,0,0.6,1) ${i * 0.45}s infinite`,
            }}
          />
          {/* Second dot with offset */}
          <div
            style={{
              position: 'absolute',
              top: '50%',
              left: 0,
              transform: 'translateY(-50%)',
              width: '4px',
              height: '4px',
              borderRadius: '50%',
              background: colors[i + 1],
              boxShadow: `0 0 4px 2px ${colors[i + 1]}66`,
              animation: `flowDot 1.8s cubic-bezier(0.4,0,0.6,1) ${i * 0.45 + 0.9}s infinite`,
            }}
          />
        </div>
      ))}
      <style>{`
        @keyframes flowDot {
          0%   { left: 0%;   opacity: 0; }
          5%   { opacity: 1; }
          95%  { opacity: 1; }
          100% { left: 100%; opacity: 0; }
        }
      `}</style>
    </div>
  );
};


interface ParallaxLayerProps {
  children: React.ReactNode;
  speed?: number; /* -1 to 1, negative = opposite direction */
  className?: string;
}

/** Scroll parallax layer — elements move at different speed than scroll */
export const ParallaxLayer: React.FC<ParallaxLayerProps> = ({
  children,
  speed = 0.3,
  className = '',
}) => {
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;

    const onScroll = () => {
      if (!el) return;
      const rect = el.getBoundingClientRect();
      const viewH = window.innerHeight;
      // Only animate when near viewport
      if (rect.bottom < -200 || rect.top > viewH + 200) return;
      const centerY = rect.top + rect.height / 2 - viewH / 2;
      const translateY = centerY * speed;
      el.style.transform = `translateY(${translateY}px)`;
    };

    window.addEventListener('scroll', onScroll, { passive: true });
    onScroll();
    return () => window.removeEventListener('scroll', onScroll);
  }, [speed]);

  return (
    <div
      ref={ref}
      className={className}
      style={{ willChange: 'transform', transition: 'transform 0.1s linear' }}
    >
      {children}
    </div>
  );
};

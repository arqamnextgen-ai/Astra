'use client';

import React, { useRef, useState, useCallback } from 'react';

interface TiltCard3DProps {
  children: React.ReactNode;
  className?: string;
  intensity?: number; /* deg max tilt, default 10 */
  glare?: boolean;
  scale?: number;
}

/**
 * 3D Perspective Tilt Card — mouse-tracking CSS transform
 * Zero dependencies, ultra-smooth 60fps via requestAnimationFrame
 */
export const TiltCard3D: React.FC<TiltCard3DProps> = ({
  children,
  className = '',
  intensity = 10,
  glare = true,
  scale = 1.03,
}) => {
  const cardRef = useRef<HTMLDivElement>(null);
  const rafRef = useRef<number>(0);
  const [tilt, setTilt] = useState({ rotX: 0, rotY: 0, glareX: 50, glareY: 50, active: false });

  const handleMouseMove = useCallback((e: React.MouseEvent<HTMLDivElement>) => {
    const card = cardRef.current;
    if (!card) return;
    const rect = card.getBoundingClientRect();
    const x = e.clientX - rect.left;
    const y = e.clientY - rect.top;
    const cx = rect.width / 2;
    const cy = rect.height / 2;
    const rotX = ((y - cy) / cy) * -intensity;
    const rotY = ((x - cx) / cx) * intensity;
    const glareX = (x / rect.width) * 100;
    const glareY = (y / rect.height) * 100;

    cancelAnimationFrame(rafRef.current);
    rafRef.current = requestAnimationFrame(() => {
      setTilt({ rotX, rotY, glareX, glareY, active: true });
    });
  }, [intensity]);

  const handleMouseLeave = useCallback(() => {
    cancelAnimationFrame(rafRef.current);
    rafRef.current = requestAnimationFrame(() => {
      setTilt({ rotX: 0, rotY: 0, glareX: 50, glareY: 50, active: false });
    });
  }, []);

  return (
    <div
      ref={cardRef}
      className={`relative ${className}`}
      onMouseMove={handleMouseMove}
      onMouseLeave={handleMouseLeave}
      style={{
        perspective: '900px',
        transformStyle: 'preserve-3d',
      }}
    >
      <div
        style={{
          transform: `rotateX(${tilt.rotX}deg) rotateY(${tilt.rotY}deg) scale(${tilt.active ? scale : 1})`,
          transition: tilt.active
            ? 'transform 0.1s ease-out'
            : 'transform 0.5s cubic-bezier(0.16,1,0.3,1)',
          transformStyle: 'preserve-3d',
          willChange: 'transform',
        }}
      >
        {children}
        {/* Glare overlay */}
        {glare && (
          <div
            className="pointer-events-none absolute inset-0 rounded-[inherit] overflow-hidden"
            style={{ transformStyle: 'preserve-3d' }}
          >
            <div
              style={{
                position: 'absolute',
                inset: 0,
                background: `radial-gradient(circle at ${tilt.glareX}% ${tilt.glareY}%, rgba(255,255,255,0.18) 0%, transparent 60%)`,
                opacity: tilt.active ? 1 : 0,
                transition: 'opacity 0.3s ease',
                borderRadius: 'inherit',
              }}
            />
          </div>
        )}
      </div>
    </div>
  );
};

interface MagneticButtonProps {
  children: React.ReactNode;
  className?: string;
  strength?: number;
  onClick?: () => void;
  as?: 'button' | 'a';
  href?: string;
}

/** Magnetic pull effect — button follows mouse cursor slightly */
export const MagneticButton: React.FC<MagneticButtonProps> = ({
  children,
  className = '',
  strength = 0.35,
  onClick,
  as: Tag = 'button',
}) => {
  const ref = useRef<HTMLButtonElement | null>(null);
  const rafRef = useRef<number>(0);
  const [pos, setPos] = useState({ x: 0, y: 0 });

  const handleMouseMove = useCallback((e: React.MouseEvent) => {
    const el = ref.current;
    if (!el) return;
    const rect = el.getBoundingClientRect();
    const cx = rect.left + rect.width / 2;
    const cy = rect.top + rect.height / 2;
    const dx = (e.clientX - cx) * strength;
    const dy = (e.clientY - cy) * strength;
    cancelAnimationFrame(rafRef.current);
    rafRef.current = requestAnimationFrame(() => setPos({ x: dx, y: dy }));
  }, [strength]);

  const handleMouseLeave = useCallback(() => {
    cancelAnimationFrame(rafRef.current);
    rafRef.current = requestAnimationFrame(() => setPos({ x: 0, y: 0 }));
  }, []);

  const style = {
    transform: `translate(${pos.x}px, ${pos.y}px)`,
    transition: pos.x === 0 && pos.y === 0
      ? 'transform 0.5s cubic-bezier(0.16,1,0.3,1)'
      : 'transform 0.12s ease-out',
    willChange: 'transform',
    display: 'inline-flex',
  };

  if (Tag === 'button') {
    return (
      <button
        ref={ref}
        className={className}
        onClick={onClick}
        onMouseMove={handleMouseMove}
        onMouseLeave={handleMouseLeave}
        style={style}
      >
        {children}
      </button>
    );
  }

  return (
    <a
      className={className}
      onMouseMove={handleMouseMove}
      onMouseLeave={handleMouseLeave}
      style={style}
    >
      {children}
    </a>
  );
};
